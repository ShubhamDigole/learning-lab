// A look-alike of PySpark 4.1 (DataFrame API, functions, windows, readers and writers, a small SELECT parser) and of
// AWS Glue (GlueContext, DynamicFrame, Job bookmarks, crawlers, Data Catalog, jobs and triggers through boto3),
// written in plain Python so real PySpark and Glue scripts run unchanged inside the Pyodide lab.
//
// Rules this file keeps:
//  - transformations are lazy, actions run; nulls, casts and errors follow Spark 4.1 with ANSI mode on (as in Glue 6.0)
//  - anything that is not simulated raises NotInThisLab; it never returns a guessed answer
//  - "parquet" files are readable text here (marker, schema, JSON lines), only their names and folders look real
//  - the source is a JS raw string: no backticks and no dollar-brace inside the Python (BT holds a backtick)
export const SPARK_SHIM = String.raw`
import sys, types, json, io, os, re, csv, glob, math, datetime, decimal, fnmatch, shutil, copy, time
D = decimal.Decimal
BT = "\x60"
TODAY = datetime.date(2026, 11, 24)
VERSION = "4.1.1"

class NotInThisLab(NotImplementedError):
    pass

def lab(what, tip=""):
    raise NotInThisLab(what + " is not simulated in this practice lab." + (" " + tip if tip else " It may exist in the real tool; use one of the functions from the lessons here."))

class PySparkException(Exception):
    pass
class AnalysisException(PySparkException):
    pass
class ParseException(AnalysisException):
    pass
class PySparkTypeError(PySparkException, TypeError):
    pass
class PySparkValueError(PySparkException, ValueError):
    pass
class PySparkAttributeError(PySparkException, AttributeError):
    pass
class SparkRuntimeException(PySparkException):
    pass
class NumberFormatException(SparkRuntimeException):
    pass
class DateTimeException(SparkRuntimeException):
    pass
class ArithmeticException(SparkRuntimeException):
    pass
class SparkException(SparkRuntimeException):
    pass
for _c in (PySparkException, AnalysisException, ParseException, PySparkTypeError, PySparkValueError, PySparkAttributeError, SparkRuntimeException, NumberFormatException, DateTimeException, ArithmeticException, SparkException):
    _c.__module__ = "pyspark.errors"
NotInThisLab.__module__ = "builtins"      # shown without a module name

class _St:
    def reset(self, aws=None):
        self.session = None
        self.conf = {}
        self.ids = 0
        self.reads = []       # every data file scanned by an action
        self.jobs = 0
        self.views = {}
        self.catalog = {}
        self.glue = None
ST = _St()
ST.reset()

def ansi():
    return ST.conf.get("spark.sql.ansi.enabled", "true") == "true"

# ---------------------------------------------------------------- types
class DataType:
    name = "?"
    @classmethod
    def typeName(cls):
        return cls.name
    def simpleString(self):
        return self.name
    def tree(self):
        return self.name
    def sql(self):
        return self.simpleString().upper()
    def __eq__(self, o):
        return type(self) is type(o) and self.__dict__ == o.__dict__
    def __ne__(self, o):
        return not self == o
    def __hash__(self):
        return hash(self.simpleString())
    def __repr__(self):
        return type(self).__name__ + "()"
def _mk(cls, name, simple=None):
    c = type(cls, (DataType,), {"name": name})
    if simple:
        c.simpleString = lambda self: simple
    return c
StringType = _mk("StringType", "string")
BooleanType = _mk("BooleanType", "boolean")
IntegerType = _mk("IntegerType", "integer", "int")
LongType = _mk("LongType", "long", "bigint")
FloatType = _mk("FloatType", "float")
DoubleType = _mk("DoubleType", "double")
DateType = _mk("DateType", "date")
TimestampType = _mk("TimestampType", "timestamp")
NullType = _mk("NullType", "void")
class DecimalType(DataType):
    name = "decimal"
    def __init__(self, precision=10, scale=0):
        self.precision, self.scale = precision, scale
    def simpleString(self):
        return "decimal(%d,%d)" % (self.precision, self.scale)
    tree = simpleString
    def __repr__(self):
        return "DecimalType(%d,%d)" % (self.precision, self.scale)
class ArrayType(DataType):
    name = "array"
    def __init__(self, elementType, containsNull=True):
        self.elementType, self.containsNull = elementType, containsNull
    def simpleString(self):
        return "array<%s>" % self.elementType.simpleString()
    def __repr__(self):
        return "ArrayType(%r, %r)" % (self.elementType, self.containsNull)
class StructField(DataType):
    def __init__(self, name, dataType, nullable=True, metadata=None):
        if not isinstance(dataType, (DataType, str)):
            raise PySparkTypeError("[NOT_DATATYPE_OR_STR] Argument " + BT + "dataType" + BT + " should be a DataType or str, got %s. Did you forget the brackets, like StringType()?" % (dataType.__name__ if isinstance(dataType, type) else type(dataType).__name__))
        self.name = name
        self.dataType = parse_type(dataType) if isinstance(dataType, str) else dataType
        self.nullable = nullable
    def simpleString(self):
        return "%s:%s" % (self.name, self.dataType.simpleString())
    def __repr__(self):
        return "StructField('%s', %r, %r)" % (self.name, self.dataType, self.nullable)
class StructType(DataType):
    name = "struct"
    def __init__(self, fields=None):
        self.fields = list(fields or [])
        for f in self.fields:
            if not isinstance(f, StructField):
                raise PySparkTypeError("StructType needs a list of StructField, got %s" % type(f).__name__)
    def add(self, field, data_type=None, nullable=True, metadata=None):
        self.fields.append(field if isinstance(field, StructField) else StructField(field, data_type, nullable))
        return self
    @property
    def names(self):
        return [f.name for f in self.fields]
    fieldNames = lambda self: self.names
    def simpleString(self):
        return "struct<%s>" % ",".join(f.simpleString() for f in self.fields)
    def __iter__(self):
        return iter(self.fields)
    def __len__(self):
        return len(self.fields)
    def __getitem__(self, k):
        if isinstance(k, str):
            for f in self.fields:
                if f.name == k:
                    return f
            raise KeyError("No StructField named %s" % k)
        return self.fields[k]
    def __repr__(self):
        return "StructType([%s])" % ", ".join(repr(f) for f in self.fields)
    def treeString(self):
        return tree_string([(f.name, f.dataType, f.nullable) for f in self.fields])

def tree_string(fields):
    out = ["root"]
    def walk(fs, pre):
        for n, t, nul in fs:
            out.append("%s |-- %s: %s (nullable = %s)" % (pre, n, t.tree(), "true" if nul else "false"))
            inner(t, pre + " |   ")
    def inner(t, pre):
        if isinstance(t, StructType):
            walk([(f.name, f.dataType, f.nullable) for f in t.fields], pre)
        elif isinstance(t, ArrayType):
            out.append("%s |-- element: %s (containsNull = %s)" % (pre, t.elementType.tree(), "true" if t.containsNull else "false"))
            inner(t.elementType, pre + " |   ")
    walk(fields, "")
    return "\n".join(out) + "\n"

STR, BOOL, INT, LONG, FLOAT, DBL, DATE, TS, NULL = StringType(), BooleanType(), IntegerType(), LongType(), FloatType(), DoubleType(), DateType(), TimestampType(), NullType()
TYPES = {"string": STR, "boolean": BOOL, "bool": BOOL, "int": INT, "integer": INT, "bigint": LONG, "long": LONG, "float": FLOAT, "real": FLOAT, "double": DBL, "date": DATE, "timestamp": TS}
def split_top(s, sep=","):
    out, depth, cur = [], 0, ""
    for ch in s:
        if ch in "(<":
            depth += 1
        elif ch in ")>":
            depth -= 1
        if ch == sep and depth == 0:
            out.append(cur)
            cur = ""
        else:
            cur += ch
    return out + ([cur] if cur.strip() else [])
def parse_type(s):
    if isinstance(s, DataType):
        return s
    if not isinstance(s, str):
        raise PySparkTypeError("[NOT_DATATYPE_OR_STR] A data type must be a DataType or str, got %s." % type(s).__name__)
    t = s.strip().lower()
    if t in TYPES:
        return TYPES[t]
    if t in ("decimal", "numeric"):
        return DecimalType(10, 0)
    m = re.fullmatch(r"(?:decimal|numeric)\(\s*(\d+)\s*(?:,\s*(\d+)\s*)?\)", t)
    if m:
        return DecimalType(int(m.group(1)), int(m.group(2) or 0))
    m = re.fullmatch(r"array<(.+)>", s.strip(), re.I)
    if m:
        return ArrayType(parse_type(m.group(1)))
    m = re.fullmatch(r"struct<(.+)>", s.strip(), re.I)
    if m:
        return StructType([StructField(p.partition(":")[0].strip(), parse_type(p.partition(":")[2])) for p in split_top(m.group(1))])
    if t in ("tinyint", "smallint", "byte", "short", "binary", "timestamp_ntz", "variant") or t.startswith(("map<", "char(", "varchar(")):
        lab("The type '%s'" % s)
    raise ParseException("[UNSUPPORTED_DATATYPE] Unsupported data type \"%s\". SQLSTATE: 0A000" % s.upper())
def parse_schema(s):
    if isinstance(s, StructType):
        return s
    fs = []
    for part in split_top(s):
        bits = part.strip().replace(BT, "").split(None, 1)
        if len(bits) != 2:
            raise ParseException("[PARSE_SYNTAX_ERROR] Syntax error in the schema string near '%s'. Write it like 'order_id INT, city STRING'. SQLSTATE: 42601" % part.strip())
        ty, nul = bits[1], True
        m = re.fullmatch(r"(.+?)\s+not\s+null", ty, re.I)
        if m:
            ty, nul = m.group(1), False
        fs.append(StructField(bits[0].rstrip(":"), parse_type(ty), nul))
    return StructType(fs)

# ---------------------------------------------------------------- rows and values
class Row(tuple):
    def __new__(cls, *args, **kw):
        if kw:
            r = tuple.__new__(cls, kw.values())
            r.__fields__ = list(kw)
            return r
        r = tuple.__new__(cls, args)
        return r
    @staticmethod
    def make(names, vals):
        r = tuple.__new__(Row, vals)
        r.__fields__ = list(names)
        return r
    def __call__(self, *vals):
        return Row.make(list(self), vals)
    def asDict(self, recursive=False):
        if "__fields__" not in self.__dict__:
            raise PySparkTypeError("[CANNOT_CONVERT_TYPE] Cannot convert a Row class into dict.")
        return {k: (v.asDict(True) if recursive and isinstance(v, Row) else v) for k, v in zip(self.__fields__, self)}
    def __getitem__(self, k):
        if isinstance(k, str):
            f = self.__dict__.get("__fields__", [])
            if k not in f:
                raise PySparkValueError(k)
            return tuple.__getitem__(self, f.index(k))
        return tuple.__getitem__(self, k)
    def __getattr__(self, k):
        if k.startswith("__"):
            raise AttributeError(k)
        f = self.__dict__.get("__fields__", [])
        if k not in f:
            raise PySparkAttributeError("[ATTRIBUTE_NOT_SUPPORTED] Attribute " + BT + k + BT + " is not supported.")
        return tuple.__getitem__(self, f.index(k))
    def __contains__(self, k):
        f = self.__dict__.get("__fields__")
        return (k in f) if f else tuple.__contains__(self, k)
    def __repr__(self):
        f = self.__dict__.get("__fields__")
        return "Row(%s)" % ", ".join("%s=%r" % p for p in zip(f, self)) if f else "<Row(%s)>" % ", ".join(repr(x) for x in self)

def jdouble(x):
    if x != x:
        return "NaN"
    if x in (float("inf"), float("-inf")):
        return "Infinity" if x > 0 else "-Infinity"
    if x == 0:
        return "-0.0" if math.copysign(1, x) < 0 else "0.0"
    if 1e-3 <= abs(x) < 1e7:
        s = repr(x)
        return s if "e" not in s else format(D(s), "f")
    sign, digits, exp = D(repr(x)).as_tuple()
    ds = "".join(map(str, digits))
    e = len(ds) - 1 + exp
    ds = ds[0] + "." + (ds[1:].rstrip("0") or "0")
    return ("-" if sign else "") + ds + "E" + str(e)
def ts_str(v):
    s = v.strftime("%Y-%m-%d %H:%M:%S")
    return s + (("%.6f" % (v.microsecond / 1e6))[1:].rstrip("0") if v.microsecond else "")
def to_s(v):
    """How Spark turns a value into text (casts, show, CSV)."""
    if v is None:
        return None
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, float):
        return jdouble(v)
    if isinstance(v, D):
        return format(v, "f")
    if isinstance(v, datetime.datetime):
        return ts_str(v)
    if isinstance(v, datetime.date):
        return v.isoformat()
    if isinstance(v, list):
        return "[" + ", ".join("NULL" if x is None else to_s(x) for x in v) + "]"
    if isinstance(v, Row):
        return "{" + ", ".join("NULL" if x is None else to_s(x) for x in v) + "}"
    return str(v)
def quant(v, s):
    with decimal.localcontext() as c:
        c.prec = 60
        return v.quantize(D(1).scaleb(-s), rounding=decimal.ROUND_HALF_UP)
def fits(v, t):
    return v is not None and abs(v) < D(10) ** (t.precision - t.scale)

def infer_py(v):
    if v is None:
        return NULL
    if isinstance(v, bool):
        return BOOL
    if isinstance(v, int):
        return LONG
    if isinstance(v, float):
        return DBL
    if isinstance(v, str):
        return STR
    if isinstance(v, D):
        return DecimalType(38, 18)
    if isinstance(v, datetime.datetime):
        return TS
    if isinstance(v, datetime.date):
        return DATE
    if isinstance(v, Row) and "__fields__" in v.__dict__:
        return StructType([StructField(n, infer_py(x)) for n, x in zip(v.__fields__, v)])
    if isinstance(v, (list,)):
        t = NULL
        for x in v:
            t = merge_py(t, infer_py(x))
        return ArrayType(t)
    if isinstance(v, dict):
        lab("A map column (a Python dict inside a row)")
    raise PySparkTypeError("[UNSUPPORTED_DATA_TYPE] Unsupported DataType " + BT + type(v).__name__ + BT + ".")
def merge_py(a, b):
    if a == NULL or a == b:
        return b
    if b == NULL:
        return a
    if isinstance(a, ArrayType) and isinstance(b, ArrayType):
        return ArrayType(merge_py(a.elementType, b.elementType))
    s, o = (a, b) if a.name == "string" else (b, a)
    if s.name == "string" and o.name in ("long", "double", "boolean"):
        return s
    if s.name == "string" and o.name not in ("array", "struct"):
        lab("A column that mixes text with %s values" % o.name)
    raise PySparkTypeError("[CANNOT_MERGE_TYPE] Can not merge type " + BT + type(a).__name__ + BT + " and " + BT + type(b).__name__ + BT + ".")
PYT = {"string": (str,), "boolean": (bool,), "integer": (int,), "long": (int,), "float": (float,), "double": (float,), "decimal": (D,), "date": (datetime.date,), "timestamp": (datetime.datetime,), "array": (list, tuple), "struct": (tuple, dict, list)}
def verify(v, t, nullable, where):
    if v is None:
        if not nullable:
            raise PySparkValueError("[FIELD_NOT_NULLABLE_WITH_NAME] field %s: This field is not nullable, but got None." % where)
        return None
    if not isinstance(v, PYT.get(t.name, (object,))) or (isinstance(v, bool) and t.name != "boolean"):
        if t == STR:
            return to_s(v)
        raise PySparkTypeError("[FIELD_DATA_TYPE_UNACCEPTABLE_WITH_NAME] field %s: " % where + BT + repr(t) + BT + " can not accept object " + BT + repr(v) + BT + " in type " + BT + type(v).__name__ + BT + ".")
    if t == INT and not -2147483648 <= v <= 2147483647:
        raise PySparkValueError("[VALUE_OUT_OF_BOUNDS] field %s: object of IntegerType out of range, got %r" % (where, v))
    if isinstance(t, DecimalType):
        v = quant(v, t.scale)
        return v if fits(v, t) else None
    if isinstance(t, StructType):
        vals = [v.get(f.name) for f in t.fields] if isinstance(v, dict) else list(v)
        return Row.make(t.names, [verify(x, f.dataType, f.nullable, where + "." + f.name) for x, f in zip(vals, t.fields)])
    if isinstance(t, ArrayType):
        return [verify(x, t.elementType, True, where) for x in v]
    if t == DATE and isinstance(v, datetime.datetime):
        return v.date()
    return v

# ---------------------------------------------------------------- casts
def bad_cast(v, src, dst):
    s = "[CAST_INVALID_INPUT] The value %s of the type \"%s\" cannot be cast to \"%s\" because it is malformed. Correct the value as per the syntax, or change its target type. Use " % ("'%s'" % v if isinstance(v, str) else to_s(v), src.sql(), dst.sql()) + BT + "try_cast" + BT + " to tolerate malformed input and return NULL instead. SQLSTATE: 22018"
    raise (DateTimeException if dst in (DATE, TS) else NumberFormatException)(s)
def overflow(v, src, dst):
    raise ArithmeticException("[CAST_OVERFLOW] The value %s of the type \"%s\" cannot be cast to \"%s\" due to an overflow. Use " % (to_s(v), src.sql(), dst.sql()) + BT + "try_cast" + BT + " to tolerate overflow and return NULL instead. SQLSTATE: 22003")
def s2date(s):
    m = re.fullmatch(r"(\d{4,7})(?:-(\d{1,2})(?:-(\d{1,2})(?:[ T].*)?)?)?", s.strip())
    try:
        return datetime.date(int(m.group(1)), int(m.group(2) or 1), int(m.group(3) or 1)) if m else None
    except ValueError:
        return None
def s2ts(s):
    m = re.fullmatch(r"(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2})(?:\.(\d{1,6})\d*)?)?(Z)?)?", s.strip())
    if not m:
        return None
    g = m.groups()
    try:
        return datetime.datetime(int(g[0]), int(g[1]), int(g[2]), int(g[3] or 0), int(g[4] or 0), int(g[5] or 0), int((g[6] or "0").ljust(6, "0")))
    except ValueError:
        return None
NUMRE = re.compile(r"[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?")
def caster(src, dst, strict):
    """Returns f(v). strict = ANSI: malformed values raise; otherwise they become None."""
    if src == dst or src == NULL:
        return lambda v: v
    def bad(v):
        if strict:
            bad_cast(v, src, dst)
        return None
    def over(v):
        if strict:
            overflow(v, src, dst)
        return None
    n = dst.name
    if n == "string":
        return to_s
    if isinstance(src, (ArrayType, StructType)) or isinstance(dst, (ArrayType, StructType)):
        if isinstance(src, ArrayType) and isinstance(dst, ArrayType):
            inner = caster(src.elementType, dst.elementType, strict)
            return lambda v: None if v is None else [None if x is None else inner(x) for x in v]
        raise AnalysisException("[DATATYPE_MISMATCH.CAST_WITHOUT_SUGGESTION] Cannot cast \"%s\" to \"%s\". SQLSTATE: 42K09" % (src.sql(), dst.sql()))
    lo, hi = (-2 ** 31, 2 ** 31 - 1) if n == "integer" else (-2 ** 63, 2 ** 63 - 1)
    def to_int(v):
        if isinstance(v, bool):
            return int(v)
        if isinstance(v, str):
            s = v.strip()
            if re.fullmatch(r"[+-]?\d+", s) or (not strict and re.fullmatch(r"[+-]?\d*\.\d*", s) and re.search(r"\d", s)):
                r = int(s.split(".")[0] or 0) if s.split(".")[0] not in ("+", "-") else 0
                return r if lo <= r <= hi else bad(v)
            return bad(v)
        if isinstance(v, float) and (v != v or abs(v) == float("inf")):
            return over(v)
        if isinstance(v, datetime.datetime):
            return int(v.replace(tzinfo=datetime.timezone.utc).timestamp())
        if isinstance(v, datetime.date):
            return bad(v)
        r = int(v)
        return r if lo <= r <= hi else over(v)
    def to_dbl(v):
        if isinstance(v, str):
            s = v.strip()
            return float(s) if NUMRE.fullmatch(s) else bad(v)
        return float(v)
    def to_dec(v):
        if isinstance(v, str):
            if not NUMRE.fullmatch(v.strip()):
                return bad(v)
            v = D(v.strip())
        r = quant(D(repr(v)) if isinstance(v, float) else D(int(v)) if isinstance(v, bool) else D(v), dst.scale)
        if not fits(r, dst):
            if strict:
                raise ArithmeticException("[NUMERIC_VALUE_OUT_OF_RANGE.WITH_SUGGESTION] %s cannot be represented as Decimal(%d, %d). SQLSTATE: 22003" % (v, dst.precision, dst.scale))
            return None
        return r
    def to_date(v):
        if isinstance(v, datetime.datetime):
            return v.date()
        if isinstance(v, str):
            r = s2date(v)
            return r if r is not None else bad(v)
        raise AnalysisException("[DATATYPE_MISMATCH.CAST_WITHOUT_SUGGESTION] Cannot cast \"%s\" to \"DATE\". SQLSTATE: 42K09" % src.sql())
    def to_ts(v):
        if isinstance(v, str):
            r = s2ts(v)
            return r if r is not None else bad(v)
        if isinstance(v, datetime.date):
            return datetime.datetime(v.year, v.month, v.day)
        return datetime.datetime.fromtimestamp(float(v), datetime.timezone.utc).replace(tzinfo=None)
    def to_bool(v):
        if isinstance(v, str):
            s = v.strip().lower()
            return True if s in ("t", "true", "y", "yes", "1") else False if s in ("f", "false", "n", "no", "0") else bad(v)
        return v != 0
    f = {"integer": to_int, "long": to_int, "double": to_dbl, "float": to_dbl, "decimal": to_dec, "date": to_date, "timestamp": to_ts, "boolean": to_bool}.get(n)
    if f is None:
        lab("Casting to %s" % dst.simpleString())
    return lambda v: None if v is None else f(v)

def soft(c):
    """try_cast: the strict rules, but NULL instead of an error."""
    def f(v):
        try:
            return c(v)
        except SparkRuntimeException:
            return None
    return f
def is_int(t): return t in (INT, LONG)
def is_num(t): return is_int(t) or t in (FLOAT, DBL) or isinstance(t, DecimalType)
def as_dec(t):
    return t if isinstance(t, DecimalType) else DecimalType(10, 0) if t == INT else DecimalType(20, 0)
def dec(p, s):
    return DecimalType(min(p, 38), min(s, 38))
def common(a, b, why="this expression"):
    """Least common type under ANSI rules (a string next to a number is turned into the number)."""
    if a == b or b == NULL:
        return a
    if a == NULL:
        return b
    if is_num(a) and is_num(b):
        if DBL in (a, b) or FLOAT in (a, b):
            return DBL
        if is_int(a) and is_int(b):
            return LONG
        x, y = as_dec(a), as_dec(b)
        s = max(x.scale, y.scale)
        return dec(max(x.precision - x.scale, y.precision - y.scale) + s, s)
    if {a.name, b.name} == {"date", "timestamp"}:
        return TS
    for x, y in ((a, b), (b, a)):
        if x == STR:
            if is_int(y):
                return LONG if ansi() else STR
            if is_num(y):
                return DBL if ansi() else STR
            if y in (DATE, TS, BOOL):
                return y if ansi() else STR
    if isinstance(a, ArrayType) and isinstance(b, ArrayType):
        return ArrayType(common(a.elementType, b.elementType, why))
    raise AnalysisException("[DATATYPE_MISMATCH.DATA_DIFF_TYPES] Cannot resolve \"%s\" due to data type mismatch: the inputs have different types (\"%s\" and \"%s\"). SQLSTATE: 42K09" % (why, a.sql(), b.sql()))

# ---------------------------------------------------------------- hashing (Spark's Murmur3, so partitions look real)
M32 = 0xFFFFFFFF
def _rot(x, r): return ((x << r) | (x >> (32 - r))) & M32
def _k1(k): return (_rot((k * 0xcc9e2d51) & M32, 15) * 0x1b873593) & M32
def _h1(h, k): return (_rot(h ^ k, 13) * 5 + 0xe6546b64) & M32
def _fin(h, n):
    h ^= n
    h = ((h ^ (h >> 16)) * 0x85ebca6b) & M32
    h = ((h ^ (h >> 13)) * 0xc2b2ae35) & M32
    return h ^ (h >> 16)
def _hlong(v, seed):
    v &= 0xFFFFFFFFFFFFFFFF
    return _fin(_h1(_h1(seed, _k1(v & M32)), _k1(v >> 32)), 8)
def hash_one(v, t, seed):
    if v is None:
        return seed
    if isinstance(v, bool):
        return _fin(_h1(seed, _k1(1 if v else 0)), 4)
    if t == LONG or t == TS:
        return _hlong(v if t == LONG else int(v.timestamp() * 1e6), seed)
    if t == INT:
        return _fin(_h1(seed, _k1(v & M32)), 4)
    if t == DATE:
        return _fin(_h1(seed, _k1((v - datetime.date(1970, 1, 1)).days & M32)), 4)
    if isinstance(v, float):
        import struct
        return _hlong(struct.unpack(">q", struct.pack(">d", v))[0], seed)
    if isinstance(v, D) and t.precision <= 18:
        return _hlong(int(v.scaleb(t.scale)), seed)
    b = to_s(v).encode("utf-8")
    h, n = seed, len(b) - len(b) % 4
    for i in range(0, n, 4):
        h = _h1(h, _k1(int.from_bytes(b[i:i + 4], "little")))
    for x in b[n:]:
        h = _h1(h, _k1((x if x < 128 else x - 256) & M32))
    return _fin(h, len(b))
def hash_row(vals, tys):
    h = 42
    for v, t in zip(vals, tys):
        h = hash_one(v, t, h)
    return h - (1 << 32) if h >= 1 << 31 else h

def hkey(v):
    return tuple(map(hkey, v)) if isinstance(v, (list, Row)) else v
def cmpv(v):
    return tuple(cmpv(x) if x is not None else () for x in v) if isinstance(v, (list, Row)) else v

# ---------------------------------------------------------------- expressions
class Attr:
    __slots__ = ("name", "dt", "nul", "id", "quals")
    def __init__(self, name, dt, nul=True, id=None, quals=()):
        if id is None:
            ST.ids += 1
            id = ST.ids
        self.name, self.dt, self.nul, self.id, self.quals = name, dt, nul, id, tuple(quals)
class Bound:
    __slots__ = ("dt", "nul", "f", "attr")
    def __init__(self, dt, nul, f, attr=None):
        self.dt, self.nul, self.f, self.attr = dt, nul, f, attr
class Ctx:
    def __init__(self, attrs, replace=None, where="Project"):
        self.attrs, self.replace, self.refs, self.where = attrs, replace, set(), where

def unresolved(name, attrs):
    import difflib
    names = []
    for a in attrs:
        if a.name not in names:
            names.append(a.name)
    names.sort(key=lambda n: -difflib.SequenceMatcher(None, n.lower(), name.lower()).ratio())
    q = BT + name.replace(".", BT + "." + BT) + BT
    if not names:
        raise AnalysisException("[UNRESOLVED_COLUMN.WITHOUT_SUGGESTION] A column, variable, or function parameter with name %s cannot be resolved. SQLSTATE: 42703" % q)
    raise AnalysisException("[UNRESOLVED_COLUMN.WITH_SUGGESTION] A column, variable, or function parameter with name %s cannot be resolved. Did you mean one of the following? [%s]. SQLSTATE: 42703" % (q, ", ".join(BT + n + BT for n in names[:5])))
def find_attr(name, attrs):
    """Index of a column by name, 'alias.name' or 'struct.field'. Returns (index, [struct path])."""
    raw = name.replace(BT, "") if name.startswith(BT) else name
    parts = [raw] if name.startswith(BT) and name.count(BT) == 2 else name.replace(BT, "").split(".")
    low = [p.lower() for p in parts]
    def uniq(hits):
        if len(hits) > 1:
            opts = [(".".join(BT + q + BT for q in attrs[i].quals[:1]) + "." if attrs[i].quals else "") + BT + attrs[i].name + BT for i in hits]
            raise AnalysisException("[AMBIGUOUS_REFERENCE] Reference " + BT + name + BT + " is ambiguous, could be: [%s]. SQLSTATE: 42704" % ", ".join(opts))
        return hits[0]
    if len(parts) > 1:
        hits = [i for i, a in enumerate(attrs) if low[0] in [q.lower() for q in a.quals] and a.name.lower() == low[1]]
        if hits:
            return uniq(hits), parts[2:]
    hits = [i for i, a in enumerate(attrs) if a.name.lower() == low[0]]
    if hits and (len(parts) == 1 or isinstance(attrs[hits[0]].dt, (StructType, ArrayType))):
        return uniq(hits), parts[1:]
    hits = [i for i, a in enumerate(attrs) if a.name.lower() == name.lower()]
    if len(parts) > 1 and hits:
        raise AnalysisException("[UNRESOLVED_COLUMN.WITH_SUGGESTION] A column with name %s cannot be resolved. The column name contains a dot: write it inside backticks." % name)
    unresolved(name, attrs)

class Ex:
    kids = ()
    def bind(self, ctx):
        if ctx.replace:
            r = ctx.replace(self)
            if r is not None:
                return r
        return self._bind(ctx)
    def walk(self):
        yield self
        for k in self.kids:
            yield from k.walk()
    def out_name(self):
        return self.name()
class ColRef(Ex):
    def __init__(self, n, id=None):
        self.n, self.id = n, id
    def name(self):
        return self.n.replace(BT, "").split(".")[-1] if self.id is None else self.n
    def index(self, attrs):
        if self.id is not None:
            hits = [i for i, a in enumerate(attrs) if a.id == self.id]
            if len(hits) == 1:
                return hits[0], []
            if len(hits) > 1:
                raise AnalysisException("[AMBIGUOUS_REFERENCE] Column " + BT + self.n + BT + " is ambiguous: both sides of the join come from the same DataFrame. Use .alias('a') and .alias('b'), then F.col('a.%s'). SQLSTATE: 42702" % self.n)
        return find_attr(self.n, attrs)
    def _bind(self, ctx):
        i, path = self.index(ctx.attrs)
        a = ctx.attrs[i]
        ctx.refs.add(a.id)
        b = Bound(a.dt, a.nul, lambda r: r[i], a)
        for p in path:
            b = field_of(b, p)
        return b
def field_of(b, p):
    f = b.f
    if isinstance(b.dt, StructType):
        names = [n.lower() for n in b.dt.names]
        if p.lower() not in names:
            raise AnalysisException("[FIELD_NOT_FOUND] No such struct field " + BT + p + BT + " in %s. SQLSTATE: 42704" % ", ".join(BT + n + BT for n in b.dt.names))
        k = names.index(p.lower())
        return Bound(b.dt.fields[k].dataType, True, lambda r: None if f(r) is None else f(r)[k])
    if isinstance(b.dt, ArrayType) and isinstance(b.dt.elementType, StructType):
        inner = field_of(Bound(b.dt.elementType, True, lambda x: x), p)
        return Bound(ArrayType(inner.dt), True, lambda r: None if f(r) is None else [None if x is None else inner.f(x) for x in f(r)])
    raise AnalysisException("[INVALID_EXTRACT_BASE_FIELD_TYPE] Can't extract a value from \"%s\". Need a complex type [STRUCT, ARRAY, MAP] but got \"%s\". SQLSTATE: 42000" % (p, b.dt.sql()))
class Lit(Ex):
    def __init__(self, v, dt=None):
        if dt is None:
            if v is None:
                dt = NULL
            elif isinstance(v, bool):
                dt = BOOL
            elif isinstance(v, int):
                dt = INT if -2 ** 31 <= v < 2 ** 31 else LONG
            elif isinstance(v, D):
                t = v.as_tuple()
                s = max(0, -t.exponent)
                dt = DecimalType(max(len(t.digits), s, 1), s)
            elif isinstance(v, (list, tuple, set)):
                raise AnalysisException("[UNSUPPORTED_FEATURE.LITERAL_TYPE] A list cannot be used as one literal value here. For membership use col.isin([...]). SQLSTATE: 0A000")
            else:
                dt = infer_py(v)
        self.v, self.dt = v, dt
    def name(self):
        return "NULL" if self.v is None else to_s(self.v)
    def _bind(self, ctx):
        v = self.v
        return Bound(self.dt, v is None, lambda r: v)
class Alias(Ex):
    def __init__(self, k, n):
        self.kids, self.n = (k,), n
    def name(self):
        return self.kids[0].name() + " AS " + self.n
    def out_name(self):
        return self.n
    def _bind(self, ctx):
        b = self.kids[0].bind(ctx)
        return Bound(b.dt, b.nul, b.f)
class CastEx(Ex):
    def __init__(self, k, dt, tr=False):
        self.kids, self.dt, self.tr = (k,), dt, tr
    def name(self):
        return "%s(%s AS %s)" % ("TRY_CAST" if self.tr else "CAST", self.kids[0].name(), self.dt.sql())
    def out_name(self):
        k = self.kids[0]
        return k.out_name() if isinstance(k, (ColRef, CastEx)) else self.name()
    def _bind(self, ctx):
        b = self.kids[0].bind(ctx)
        c, f = caster(b.dt, self.dt, ansi() or self.tr), b.f
        if self.tr:
            c = soft(c)
        return Bound(self.dt, b.nul or self.tr or not ansi(), lambda r: c(f(r)))
def coerce(b, t, strict=None):
    if b.dt == t:
        return b.f
    c, f = caster(b.dt, t, ansi() if strict is None else strict), b.f
    return lambda r: c(f(r))
def div0(f="try_divide"):
    if not ansi():
        return None
    raise ArithmeticException("[DIVIDE_BY_ZERO] Division by zero. Use " + BT + f + BT + " to tolerate divisor being 0 and return NULL instead. If necessary set \"spark.sql.ansi.enabled\" to \"false\" to bypass this error. SQLSTATE: 22012")
class Bin(Ex):
    def __init__(self, op, a, b):
        self.op, self.kids = op, (a, b)
    def name(self):
        return "(%s %s %s)" % (self.kids[0].name(), {"==": "=", "!=": "!=", "&": "AND", "|": "OR"}.get(self.op, self.op), self.kids[1].name())
    def _bind(self, ctx):
        op = self.op
        if op == "!=":
            return Un("not", Bin("==", *self.kids))._bind(ctx)
        a, b = self.kids[0].bind(ctx), self.kids[1].bind(ctx)
        nul = a.nul or b.nul
        def mism(need):
            raise AnalysisException("[DATATYPE_MISMATCH.BINARY_OP_WRONG_TYPE] Cannot resolve \"%s\" due to data type mismatch: the binary operator requires the input type %s, not \"%s\". SQLSTATE: 42K09" % (self.name(), need, (a.dt if a.dt != BOOL else b.dt).sql()))
        if op in "&|":
            for x in (a, b):
                if x.dt not in (BOOL, NULL):
                    raise AnalysisException("[DATATYPE_MISMATCH.BINARY_OP_DIFF_TYPES] Cannot resolve \"%s\" due to data type mismatch: the left and right operands of the binary operator have incompatible types (\"%s\" and \"%s\"). Did you forget brackets? Write (a > 1) & (b == 2). SQLSTATE: 42K09" % (self.name(), a.dt.sql(), b.dt.sql()))
            fa, fb = a.f, b.f
            if op == "&":
                def f(r):
                    x = fa(r)
                    if x is False:
                        return False
                    y = fb(r)
                    return False if y is False else None if x is None or y is None else True
            else:
                def f(r):
                    x = fa(r)
                    if x is True:
                        return True
                    y = fb(r)
                    return True if y is True else None if x is None or y is None else False
            return Bound(BOOL, nul, f)
        if op in ("==", "<", ">", "<=", ">=", "<=>"):
            t = common(a.dt, b.dt, self.name())
            if t == STR and (is_num(a.dt) or is_num(b.dt)):
                t = DBL
            fa, fb = coerce(a, t), coerce(b, t)
            if op == "<=>":
                return Bound(BOOL, False, lambda r: fa(r) == fb(r))
            import operator
            o = {"==": operator.eq, "<": operator.lt, ">": operator.gt, "<=": operator.le, ">=": operator.ge}[op]
            def f(r):
                x, y = fa(r), fb(r)
                return None if x is None or y is None else o(cmpv(x), cmpv(y))
            return Bound(BOOL, nul, f)
        # arithmetic
        da, db = a.dt, b.dt
        if da == DATE or db == DATE:
            if op == "-" and da == DATE and db == DATE:
                lab("Subtracting two dates with -", "Use F.datediff(end, start).")
            if op in "+-" and da == DATE and is_int(db):
                fa, fb, k = a.f, b.f, 1 if op == "+" else -1
                return Bound(DATE, nul, lambda r: None if fa(r) is None or fb(r) is None else fa(r) + datetime.timedelta(days=k * fb(r)))
            mism("\"NUMERIC\"")
        for x in (da, db):
            if not (is_num(x) or x in (STR, NULL)):
                mism("\"NUMERIC\" or \"INTERVAL\"")
        if da in (STR, NULL) or db in (STR, NULL):
            o = db if da in (STR, NULL) else da
            t = LONG if is_int(o) and op != "/" and ansi() else DBL
            da = t if da in (STR, NULL) else da
            db = t if db in (STR, NULL) else db
        fa, fb = coerce(a, da), coerce(b, db)
        isdec = (isinstance(da, DecimalType) or isinstance(db, DecimalType)) and not {DBL, FLOAT} & {da, db}
        if isdec:
            def lit_dec(k, t):
                return DecimalType(max(1, len(str(abs(k.v)))), 0) if isinstance(k, Lit) and is_int(t) else as_dec(t)
            x, y = lit_dec(self.kids[0], da), lit_dec(self.kids[1], db)
            p1, s1, p2, s2 = x.precision, x.scale, y.precision, y.scale
            if op in "+-":
                s = max(s1, s2)
                p = max(p1 - s1, p2 - s2) + s + 1
            elif op == "*":
                p, s = p1 + p2 + 1, s1 + s2
            elif op == "/":
                s = max(6, s1 + p2 + 1)
                p = p1 - s1 + s2 + s
            else:
                s = max(s1, s2)
                p = min(p1 - s1, p2 - s2) + s
            if p > 38:
                s = max(38 - (p - s), min(s, 6))
                p = 38
            t = DecimalType(p, s)
            nul = nul or op in "/%" and not ansi()
        elif op == "/":
            t = DBL
        else:
            t = DBL if {DBL, FLOAT} & {da, db} else LONG if LONG in (da, db) else INT
        lo, hi = (-2 ** 31, 2 ** 31 - 1) if t == INT else (-2 ** 63, 2 ** 63 - 1)
        def f(r):
            x, y = fa(r), fb(r)
            if x is None or y is None:
                return None
            if isdec:
                x, y = D(x), D(y)
            elif t == DBL:
                x, y = float(x), float(y)
            if op in "/%" and y == 0:
                return div0("try_mod" if op == "%" else "try_divide")
            with decimal.localcontext() as c:
                c.prec = 60
                v = x + y if op == "+" else x - y if op == "-" else x * y if op == "*" else x / y if op == "/" else (math.fmod(x, y) if t == DBL else x % y if isdec else int(math.fmod(x, y)) if abs(x) < 2 ** 53 else (abs(x) % abs(y)) * (1 if x >= 0 else -1))
            if isdec:
                return quant(v, t.scale)
            if t in (INT, LONG) and not lo <= v <= hi:
                if ansi():
                    raise ArithmeticException("[ARITHMETIC_OVERFLOW] %s overflow. If necessary set \"spark.sql.ansi.enabled\" to \"false\" to bypass this error. SQLSTATE: 22003" % t.name)
                n = hi - lo + 1
                return (v - lo) % n + lo
            return v
        return Bound(t, nul or (op in "/%" and not ansi()), f)
class Un(Ex):
    def __init__(self, op, a):
        self.op, self.kids = op, (a,)
    def name(self):
        k = self.kids[0].name()
        return {"not": "(NOT %s)", "neg": "(- %s)", "negcol": "negative(%s)", "isnull": "(%s IS NULL)", "notnull": "(%s IS NOT NULL)"}[self.op] % k
    def _bind(self, ctx):
        b = self.kids[0].bind(ctx)
        f = b.f
        if self.op == "isnull":
            return Bound(BOOL, False, lambda r: f(r) is None)
        if self.op == "notnull":
            return Bound(BOOL, False, lambda r: f(r) is not None)
        if self.op == "not":
            if b.dt not in (BOOL, NULL):
                raise AnalysisException("[DATATYPE_MISMATCH.UNEXPECTED_INPUT_TYPE] Cannot resolve \"%s\" due to data type mismatch: The first parameter requires the \"BOOLEAN\" type, however \"%s\" has the type \"%s\". SQLSTATE: 42K09" % (self.name(), self.kids[0].name(), b.dt.sql()))
            return Bound(BOOL, b.nul, lambda r: None if f(r) is None else not f(r))
        t = DBL if b.dt == STR else b.dt
        f = coerce(b, t)
        return Bound(t, b.nul, lambda r: None if f(r) is None else -f(r))
class In(Ex):
    def __init__(self, a, items):
        self.kids = (a,) + tuple(items)
    def name(self):
        return "(%s IN (%s))" % (self.kids[0].name(), ", ".join(k.name() for k in self.kids[1:]))
    def _bind(self, ctx):
        bs = [k.bind(ctx) for k in self.kids]
        t = bs[0].dt
        for b in bs[1:]:
            t = common(t, b.dt, self.name())
        fs = [coerce(b, t) for b in bs]
        def f(r):
            x = fs[0](r)
            if x is None:
                return None
            null = False
            for g in fs[1:]:
                y = g(r)
                if y is None:
                    null = True
                elif y == x:
                    return True
            return None if null else False
        return Bound(BOOL, any(b.nul for b in bs), f)
class Case(Ex):
    def __init__(self, pairs, other=None):
        self.pairs, self.other = pairs, other
        self.kids = tuple(x for p in pairs for x in p) + ((other,) if other else ())
    def name(self):
        return "CASE " + " ".join("WHEN %s THEN %s" % (c.name(), v.name()) for c, v in self.pairs) + (" ELSE " + self.other.name() if self.other else "") + " END"
    def _bind(self, ctx):
        cs = []
        for c, _ in self.pairs:
            b = c.bind(ctx)
            if b.dt not in (BOOL, NULL):
                raise AnalysisException("[DATATYPE_MISMATCH.UNEXPECTED_INPUT_TYPE] WHEN needs a BOOLEAN condition, but \"%s\" has the type \"%s\". SQLSTATE: 42K09" % (c.name(), b.dt.sql()))
            cs.append(b.f)
        vs = [v.bind(ctx) for _, v in self.pairs]
        o = self.other.bind(ctx) if self.other else Bound(NULL, True, lambda r: None)
        t = o.dt
        for v in vs:
            t = common(t, v.dt, self.name())
        fs, fo = [coerce(v, t) for v in vs], coerce(o, t)
        def f(r):
            for c, v in zip(cs, fs):
                if c(r) is True:
                    return v(r)
            return fo(r)
        return Bound(t, o.nul or any(v.nul for v in vs), f)
class Fn(Ex):
    """A row function: types = list of argument types to cast to (None = leave), body gets the values."""
    def __init__(self, nm, kids, body, ret, types=None, nullsafe=False, label=None, nul=None):
        self.nm, self.kids, self.body, self.ret, self.types, self.nullsafe, self.label, self.nuls = nm, tuple(kids), body, ret, types, nullsafe, label, nul
    def name(self):
        return self.label or "%s(%s)" % (self.nm, ", ".join(k.name() for k in self.kids))
    def _bind(self, ctx):
        bs = [k.bind(ctx) for k in self.kids]
        fs = []
        for i, b in enumerate(bs):
            t = self.types[min(i, len(self.types) - 1)] if self.types else None
            if t is not None and isinstance(b.dt, (ArrayType, StructType)):
                raise AnalysisException("[DATATYPE_MISMATCH.UNEXPECTED_INPUT_TYPE] Cannot resolve \"%s\" due to data type mismatch: the parameter requires the \"%s\" type, however \"%s\" has the type \"%s\". SQLSTATE: 42K09" % (self.name(), t.sql(), self.kids[i].name(), b.dt.sql()))
            fs.append(coerce(b, t) if t is not None else b.f)
        ret = self.ret(*[b.dt for b in bs]) if callable(self.ret) else self.ret
        body, ns = self.body, self.nullsafe
        def f(r):
            vs = [g(r) for g in fs]
            if not ns and any(v is None for v in vs):
                return None
            return body(*vs)
        return Bound(ret, any(b.nul for b in bs) if self.nuls is None else self.nuls, f)
class Coalesce(Ex):
    def __init__(self, kids):
        self.kids = tuple(kids)
    def name(self):
        return "coalesce(%s)" % ", ".join(k.name() for k in self.kids)
    def _bind(self, ctx):
        bs = [k.bind(ctx) for k in self.kids]
        t = NULL
        for b in bs:
            t = common(t, b.dt, self.name())
        fs = [coerce(b, t) for b in bs]
        def f(r):
            for g in fs:
                v = g(r)
                if v is not None:
                    return v
            return None
        return Bound(t, all(b.nul for b in bs), f)
class Agg(Ex):
    def __init__(self, nm, kids, distinct=False, label=None):
        self.nm, self.kids, self.distinct, self.label = nm, tuple(kids), distinct, label
    def name(self):
        if self.label:
            return self.label
        return "%s(%s%s)" % (self.nm, "DISTINCT " if self.distinct else "", ", ".join(k.name() for k in self.kids))
    def _bind(self, ctx):
        raise AnalysisException("[INVALID_WHERE_CONDITION] The WHERE condition \"%s\" contains invalid expressions. An aggregate cannot be used in filter. Use it inside groupBy(...).agg(...), or add .over(window). SQLSTATE: 42903" % self.name() if ctx.where == "Filter" else "[UNSUPPORTED_EXPR_FOR_OPERATOR] The aggregate \"%s\" can only be used in agg(...), select(...) or with .over(window). SQLSTATE: 42K0E" % self.name())
    def prepare(self, ctx):
        """Returns (type, nullable, function(rows) -> value)."""
        for k in self.kids:
            if any(isinstance(x, Agg) for x in k.walk()):
                raise AnalysisException("[NESTED_AGGREGATE_FUNCTION] It is not allowed to use an aggregate function in the argument of another aggregate function. SQLSTATE: 42607")
        bs = [k.bind(ctx) for k in self.kids]
        nm, dist = self.nm, self.distinct
        fs = [b.f for b in bs]
        dt = bs[0].dt if bs else LONG
        def vals(rows):
            f = fs[0]
            vs = [v for v in map(f, rows) if v is not None]
            if dist:
                vs = list({hkey(v): v for v in vs}.values())
            return vs
        if nm == "count":
            if dist or len(fs) > 1:
                def cnt(rows):
                    vs = [t for t in (tuple(hkey(f(r)) for f in fs) for r in rows) if None not in t]
                    return len(set(vs)) if dist else len(vs)
                return LONG, False, cnt
            f = fs[0]
            return LONG, False, lambda rows: sum(1 for r in rows if f(r) is not None)
        if nm in ("min", "max"):
            fn = min if nm == "min" else max
            return dt, True, lambda rows: fn(vals(rows), default=None, key=cmpv)
        if nm in ("first", "last"):
            i, f, ign = (0 if nm == "first" else -1), fs[0], getattr(self, "ignorenulls", False)
            return dt, True, lambda rows: (lambda vs: vs[i] if vs else None)(vals(rows) if ign else [f(r) for r in rows])
        if nm in ("collect_list", "collect_set"):
            return ArrayType(dt, False), False, lambda rows: list({hkey(v): v for v in vals(rows)}.values()) if nm == "collect_set" else vals(rows)
        if nm in ("max_by", "min_by"):
            fn = max if nm == "max_by" else min
            def by(rows):
                c = [r for r in rows if fs[1](r) is not None]
                return fs[0](fn(c, key=lambda r: cmpv(fs[1](r)))) if c else None
            return dt, True, by
        # sum / avg / stddev
        if not (is_num(dt) or dt in (STR, NULL)):
            raise AnalysisException("[DATATYPE_MISMATCH.UNEXPECTED_INPUT_TYPE] Cannot resolve \"%s\" due to data type mismatch: The first parameter requires the \"NUMERIC\" type, however \"%s\" has the type \"%s\". SQLSTATE: 42K09" % (self.name(), self.kids[0].name(), dt.sql()))
        if dt == STR or dt == NULL:
            fs[0], dt = coerce(bs[0], DBL), DBL
        isd = isinstance(dt, DecimalType)
        if nm == "sum":
            t = dec(dt.precision + 10, dt.scale) if isd else LONG if is_int(dt) else DBL
            return t, True, lambda rows: (lambda vs: sum(vs[1:], vs[0]) if vs else None)(vals(rows))
        if nm == "avg":
            t = dec(dt.precision + 4, dt.scale + 4) if isd else DBL
            def avg(rows):
                vs = vals(rows)
                if not vs:
                    return None
                return quant(sum(vs) / len(vs), t.scale) if isd else float(sum(vs)) / len(vs)
            return t, True, avg
        def sd(rows):
            vs = [float(v) for v in vals(rows)]
            if len(vs) < 2:
                return None
            m = sum(vs) / len(vs)
            return math.sqrt(sum((v - m) ** 2 for v in vs) / (len(vs) - 1))
        return DBL, True, sd
class WinFn(Ex):
    def __init__(self, nm, kids=(), extra=None):
        self.nm, self.kids, self.extra = nm, tuple(kids), extra
    def name(self):
        return "%s(%s)" % (self.nm.upper() if self.nm in ("rank", "dense_rank") else self.nm, ", ".join([k.name() for k in self.kids] + [str(x) for x in (self.extra or [])]))
    def _bind(self, ctx):
        raise AnalysisException("[WINDOW_FUNCTION_WITHOUT_OVER_CLAUSE] Window function \"%s\" requires an OVER clause. Add .over(Window.partitionBy(...).orderBy(...)). SQLSTATE: 42601" % self.name())
class SortEx(Ex):
    def __init__(self, k, desc=False, nulls_first=None):
        self.kids, self.desc = (k,), desc
        self.nf = (not desc) if nulls_first is None else nulls_first
    def name(self):
        return "%s %s NULLS %s" % (self.kids[0].name(), "DESC" if self.desc else "ASC", "FIRST" if self.nf else "LAST")
    def _bind(self, ctx):
        raise AnalysisException("[INVALID_USAGE] desc() and asc() can only be used inside orderBy(...).")
class Over(Ex):
    def __init__(self, fn, spec):
        self.fn, self.spec = fn, spec
        self.kids = (fn,) + tuple(spec.parts) + tuple(spec.orders)
    def name(self):
        s = self.spec
        bits = (["PARTITION BY " + ", ".join(k.name() for k in s.parts)] if s.parts else []) + (["ORDER BY " + ", ".join(k.name() for k in s.orders)] if s.orders else [])
        fr = s.frame
        if fr:
            def b(x):
                return "CURRENT ROW" if x == 0 else "UNBOUNDED PRECEDING" if x <= Window.unboundedPreceding else "UNBOUNDED FOLLOWING" if x >= Window.unboundedFollowing else "%d FOLLOWING" % x
            bits.append("%s BETWEEN %s AND %s" % (fr[0], b(fr[1]), b(fr[2])))
        elif isinstance(self.fn, WinFn) and self.fn.nm in ("lag", "lead"):
            k = -self.fn.extra[0] if self.fn.nm == "lag" else self.fn.extra[0]
            bits.append("ROWS BETWEEN %d FOLLOWING AND %d FOLLOWING" % (k, k))
        elif isinstance(self.fn, WinFn):
            bits.append("ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW")
        else:
            bits.append("RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW" if s.orders else "ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING")
        return "%s OVER (%s)" % (self.fn.name(), " ".join(bits))
    def _bind(self, ctx):
        raise AnalysisException("[UNSUPPORTED_EXPR_FOR_OPERATOR] It is not allowed to use window functions inside WHERE or filter. Add the window column with withColumn first, then filter on it. SQLSTATE: 42K0E")
class Explode(Ex):
    def __init__(self, k, outer=False):
        self.kids, self.outer = (k,), outer
    def name(self):
        return "col"
    def _bind(self, ctx):
        raise AnalysisException("[UNSUPPORTED_GENERATOR.OUTSIDE_SELECT] The generator is not supported outside the SELECT clause, but got: \"explode\". SQLSTATE: 42K0E")
class Star(Ex):
    def __init__(self, q=None):
        self.q = q
    def name(self):
        return "*"
    def _bind(self, ctx):
        raise AnalysisException("[INVALID_USAGE_OF_STAR_OR_REGEX] Invalid usage of '*' here. SQLSTATE: 42000")

def ex(v):
    return v.e if isinstance(v, Column) else Lit(v)
def cx(v):
    """Function arguments: a str means a column name."""
    if isinstance(v, Column):
        return v.e
    if isinstance(v, str):
        return Star() if v == "*" else ColRef(v)
    if v is None or isinstance(v, (int, float, D, datetime.date)):
        raise PySparkTypeError("[NOT_COLUMN_OR_STR] Argument " + BT + "col" + BT + " should be a Column or str, got %s. For a fixed value use F.lit(%r)." % (type(v).__name__, v))
    raise PySparkTypeError("[NOT_COLUMN_OR_STR] Argument " + BT + "col" + BT + " should be a Column or str, got %s." % type(v).__name__)
def like_re(p):
    out, i = "", 0
    while i < len(p):
        c = p[i]
        if c == "\\" and i + 1 < len(p):
            out += re.escape(p[i + 1])
            i += 1
        else:
            out += ".*" if c == "%" else "." if c == "_" else re.escape(c)
        i += 1
    return re.compile(out, re.S)

class Column:
    def __init__(self, e):
        self.e = e
    def __bool__(self):
        raise PySparkValueError("[CANNOT_CONVERT_COLUMN_INTO_BOOL] Cannot convert column into bool: please use '&' for 'and', '|' for 'or', '~' for 'not' when building DataFrame boolean expressions.")
    def __iter__(self):
        raise PySparkTypeError("[NOT_ITERABLE] Column is not iterable.")
    def __contains__(self, x):
        raise PySparkValueError("[CANNOT_APPLY_IN_FOR_COLUMN] Cannot apply 'in' operator against a column: please use 'contains' in a string column or 'array_contains' function for an array column.")
    __hash__ = object.__hash__
    def cast(self, dataType):
        return Column(CastEx(self.e, parse_type(dataType)))
    astype = cast
    def try_cast(self, dataType):
        return Column(CastEx(self.e, parse_type(dataType), True))
    def alias(self, *names, **kw):
        if len(names) != 1:
            lab("alias with several names")
        return Column(Alias(self.e, names[0]))
    name = alias
    def isNull(self): return Column(Un("isnull", self.e))
    def isNotNull(self): return Column(Un("notnull", self.e))
    def __invert__(self): return Column(Un("not", self.e))
    def __neg__(self): return Column(Un("negcol", self.e))
    def eqNullSafe(self, o): return Column(Bin("<=>", self.e, ex(o)))
    def isin(self, *vals):
        if len(vals) == 1 and isinstance(vals[0], (list, set, tuple)):
            vals = vals[0]
        return Column(In(self.e, [ex(v) for v in vals]))
    def between(self, a, b): return (self >= a) & (self <= b)
    def _s(self, nm, o, body, label=None):
        o = ex(o)
        return Column(Fn(nm, [self.e, o], body, BOOL, [STR], label=label))
    def contains(self, o): return self._s("contains", o, lambda a, b: b in a)
    def startswith(self, o): return self._s("startswith", o, lambda a, b: a.startswith(b))
    def endswith(self, o): return self._s("endswith", o, lambda a, b: a.endswith(b))
    def like(self, o):
        r = like_re(o)
        return self._s("like", o, lambda a, b: bool(r.fullmatch(a)), "%s LIKE %s" % (self.e.name(), o))
    def ilike(self, o):
        r = re.compile(like_re(o).pattern, re.S | re.I)
        return self._s("ilike", o, lambda a, b: bool(r.fullmatch(a)), "ilike(%s, %s)" % (self.e.name(), o))
    def rlike(self, o):
        r = re.compile(o)
        return self._s("rlike", o, lambda a, b: bool(r.search(a)), "RLIKE(%s, %s)" % (self.e.name(), o))
    def substr(self, pos, ln): return F.substring(self, pos, ln)
    def when(self, c, v):
        if not isinstance(self.e, Case) or self.e.other:
            raise PySparkTypeError("when() can only be applied on a Column previously generated by when() function")
        return Column(Case(self.e.pairs + [(c.e, ex(v))]))
    def otherwise(self, v):
        if not isinstance(self.e, Case) or self.e.other:
            raise PySparkTypeError("otherwise() can only be applied on a Column previously generated by when() and once otherwise() is applied it cannot be applied again")
        return Column(Case(self.e.pairs, ex(v)))
    def over(self, w):
        if not isinstance(w, WindowSpec):
            raise PySparkTypeError("[NOT_WINDOWSPEC] Argument " + BT + "window" + BT + " should be a WindowSpec, got %s." % type(w).__name__)
        if not isinstance(self.e, (Agg, WinFn)):
            raise AnalysisException("[UNSUPPORTED_EXPR_FOR_WINDOW] Expression \"%s\" not supported within a window function. Put .over(w) directly after the aggregate, like F.sum('x').over(w). SQLSTATE: 42P20" % self.e.name())
        return Column(Over(self.e, w))
    def asc(self): return Column(SortEx(self.e))
    def desc(self): return Column(SortEx(self.e, True))
    def asc_nulls_first(self): return Column(SortEx(self.e, False, True))
    def asc_nulls_last(self): return Column(SortEx(self.e, False, False))
    def desc_nulls_first(self): return Column(SortEx(self.e, True, True))
    def desc_nulls_last(self): return Column(SortEx(self.e, True, False))
    def getItem(self, k):
        if isinstance(k, str):
            return self.getField(k)
        e = self.e
        def pick(a):
            if 0 <= k < len(a):
                return a[k]
            if ansi():
                raise SparkRuntimeException("[INVALID_ARRAY_INDEX] The index %d is out of bounds. The array has %d elements. Use the SQL function " % (k, len(a)) + BT + "get()" + BT + " to tolerate accessing element at invalid index and return NULL instead. SQLSTATE: 22003")
            return None
        def ret(t):
            if not isinstance(t, ArrayType):
                raise AnalysisException("[INVALID_EXTRACT_BASE_FIELD_TYPE] Can't extract a value from \"%s\". Need a complex type [STRUCT, ARRAY, MAP] but got \"%s\". SQLSTATE: 42000" % (e.name(), t.sql()))
            return t.elementType
        return Column(Fn("getItem", [e], pick, ret, label="%s[%d]" % (e.name(), k), nul=True))
    def getField(self, k):
        class G(Ex):
            def __init__(s, e): s.kids = (e,)
            def name(s): return "%s.%s" % (s.kids[0].name(), k)
            def out_name(s): return k
            def _bind(s, ctx): return field_of(s.kids[0].bind(ctx), k)
        return Column(G(self.e))
    __getitem__ = getItem
    def __getattr__(self, k):
        if k.startswith("__"):
            raise AttributeError(k)
        if k in ("bitwiseAND", "bitwiseOR", "withField", "dropFields", "isNaN", "transform", "outer"):
            lab("Column.%s" % k)
        return self.getField(k)
    def __repr__(self):
        return "Column<'%s'>" % self.e.name()
def _bop(op, rev=False):
    if rev:
        return lambda s, o: Column(Bin(op, ex(o), s.e))
    return lambda s, o: Column(Bin(op, s.e, ex(o)))
for _n, _o in (("add", "+"), ("sub", "-"), ("mul", "*"), ("truediv", "/"), ("mod", "%"), ("and", "&"), ("or", "|")):
    setattr(Column, "__%s__" % _n, _bop(_o))
    setattr(Column, "__r%s__" % _n, _bop(_o, True))
for _n, _o in (("eq", "=="), ("ne", "!="), ("lt", "<"), ("gt", ">"), ("le", "<="), ("ge", ">=")):
    setattr(Column, "__%s__" % _n, _bop(_o))
Column.__pow__ = lambda s, o: Column(Fn("POWER", [s.e, ex(o)], lambda a, b: a ** b, DBL, [DBL]))

class WindowSpec:
    def __init__(self, parts=(), orders=(), frame=None):
        self.parts, self.orders, self.frame = tuple(parts), tuple(orders), frame
    def partitionBy(self, *c): return WindowSpec([cx(x) for x in flat(c)], self.orders, self.frame)
    def orderBy(self, *c): return WindowSpec(self.parts, sort_list(c), self.frame)
    def rowsBetween(self, a, b): return WindowSpec(self.parts, self.orders, ("ROWS", a, b))
    def rangeBetween(self, a, b): return WindowSpec(self.parts, self.orders, ("RANGE", a, b))
class Window:
    unboundedPreceding = -(1 << 63)
    unboundedFollowing = (1 << 63) - 1
    currentRow = 0
    partitionBy = staticmethod(lambda *c: WindowSpec().partitionBy(*c))
    orderBy = staticmethod(lambda *c: WindowSpec().orderBy(*c))
    rowsBetween = staticmethod(lambda a, b: WindowSpec().rowsBetween(a, b))
    rangeBetween = staticmethod(lambda a, b: WindowSpec().rangeBetween(a, b))
def flat(c):
    return list(c[0]) if len(c) == 1 and isinstance(c[0], (list, tuple)) else list(c)
def sort_list(c, ascending=None):
    c = [cx(x) for x in flat(c)]
    out = [x if isinstance(x, SortEx) else SortEx(x) for x in c]
    if ascending is not None:
        a = ascending if isinstance(ascending, (list, tuple)) else [ascending] * len(out)
        out = [SortEx(x.kids[0], not up) for x, up in zip(out, a)]
    return out
# ---------------------------------------------------------------- date patterns
MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
DAY = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
def pat_tokens(p):
    out, i = [], 0
    while i < len(p):
        c = p[i]
        if c == "'":
            j = p.find("'", i + 1)
            out.append(("lit", p[i + 1:j] or "'"))
            i = j + 1
        elif c.isalpha():
            j = i
            while j < len(p) and p[j] == c:
                j += 1
            t = p[i:j]
            if t not in ("yyyy", "yy", "y", "MMMM", "MMM", "MM", "M", "dd", "d", "HH", "H", "hh", "h", "mm", "ss", "a", "E", "EEE", "EEEE", "SSS"):
                if c in "YDm" or t in ("DD", "YYYY"):
                    raise SparkRuntimeException("[INCONSISTENT_BEHAVIOR_CROSS_VERSION.DATETIME_PATTERN_RECOGNITION] Fail to recognize the pattern '%s'. Year is yyyy, month is MM, day is dd, minutes are mm. SQLSTATE: 42K0B" % p)
                lab("The date pattern letter '%s'" % t)
            out.append(("f", t))
            i = j
        else:
            out.append(("lit", c))
            i += 1
    return out
def fmt_date(v, p):
    if not isinstance(v, datetime.datetime):
        v = datetime.datetime(v.year, v.month, v.day)
    o = ""
    for k, t in pat_tokens(p):
        if k == "lit":
            o += t
        else:
            h = v.hour % 12 or 12
            o += {"yyyy": "%04d" % v.year, "yy": "%02d" % (v.year % 100), "y": str(v.year), "MMMM": MON[v.month - 1], "MMM": MON[v.month - 1][:3], "MM": "%02d" % v.month, "M": str(v.month), "dd": "%02d" % v.day, "d": str(v.day), "HH": "%02d" % v.hour, "H": str(v.hour), "hh": "%02d" % h, "h": str(h), "mm": "%02d" % v.minute, "ss": "%02d" % v.second, "a": "AM" if v.hour < 12 else "PM", "E": DAY[v.weekday()][:3], "EEE": DAY[v.weekday()][:3], "EEEE": DAY[v.weekday()], "SSS": "%03d" % (v.microsecond // 1000)}[t]
    return o
def parse_pat(s, p):
    rx, keys = "", []
    for k, t in pat_tokens(p):
        if k == "lit":
            rx += re.escape(t)
            continue
        rx += "(" + {"yyyy": r"\d{4}", "yy": r"\d{2}", "y": r"\d{1,4}", "MMMM": "|".join(MON), "MMM": "|".join(m[:3] for m in MON), "a": "AM|PM", "E": "|".join(d[:3] for d in DAY), "EEE": "|".join(d[:3] for d in DAY), "EEEE": "|".join(DAY), "SSS": r"\d{3}"}.get(t, r"\d{2}" if len(t) == 2 else r"\d{1,2}") + ")"
        keys.append(t)
    m = re.fullmatch(rx, s)
    if not m:
        return None
    y, mo, d, h, mi, se, pm = 1970, 1, 1, 0, 0, 0, None
    for k, v in zip(keys, m.groups()):
        if k == "yy":
            y = 2000 + int(v)
        elif k[0] == "y":
            y = int(v)
        elif k == "MMMM":
            mo = MON.index(v) + 1
        elif k == "MMM":
            mo = [x[:3] for x in MON].index(v) + 1
        elif k[0] == "M":
            mo = int(v)
        elif k[0] == "d":
            d = int(v)
        elif k[0] in "Hh":
            h = int(v)
        elif k == "mm":
            mi = int(v)
        elif k == "ss":
            se = int(v)
        elif k == "a":
            pm = v == "PM"
    if pm is not None:
        h = h % 12 + (12 if pm else 0)
    try:
        return datetime.datetime(y, mo, d, h, mi, se)
    except ValueError:
        return None

# ---------------------------------------------------------------- pyspark.sql.functions
F = types.ModuleType("pyspark.sql.functions")
FN = {}
def fdef(*names):
    def w(f):
        for n in names or (f.__name__.lstrip("_"),):
            FN[n] = f
        return f
    return w
FN["col"] = FN["column"] = lambda n: n if isinstance(n, Column) else Column(Star() if n == "*" else Star(n[:-2]) if n.endswith(".*") else ColRef(n))
FN["lit"] = lambda v: v if isinstance(v, Column) else Column(Lit(v))
FN["when"] = lambda c, v: Column(Case([(cond_of(c), ex(v))]))
def cond_of(c):
    if not isinstance(c, Column):
        raise PySparkTypeError("[NOT_COLUMN] Argument " + BT + "condition" + BT + " should be a Column, got %s." % type(c).__name__)
    return c.e
def _agg(nm, sql=None):
    FN[nm] = lambda c: Column(Agg(sql or nm, [cx(c)]))
for _n in ("min", "max", "avg", "collect_list", "collect_set"):
    _agg(_n)
_agg("mean", "avg")
_agg("sum")
_agg("stddev")
_agg("stddev_samp")
FN["count"] = lambda c: Column(Agg("count", [Lit(1)])) if (isinstance(c, str) and c == "*") or (isinstance(c, Column) and isinstance(c.e, Star)) else Column(Agg("count", [cx(c)]))
FN["countDistinct"] = FN["count_distinct"] = lambda c, *cs: Column(Agg("count", [cx(x) for x in (c,) + cs], True))
FN["sum_distinct"] = FN["sumDistinct"] = lambda c: Column(Agg("sum", [cx(c)], True))
FN["max_by"] = lambda a, b: Column(Agg("max_by", [cx(a), cx(b)]))
FN["min_by"] = lambda a, b: Column(Agg("min_by", [cx(a), cx(b)]))
def _firstlast(nm):
    def f(c, ignorenulls=False):
        a = Agg(nm, [cx(c)])
        a.ignorenulls = ignorenulls
        return Column(a)
    return f
FN["first"], FN["last"] = _firstlast("first"), _firstlast("last")
for _n in ("row_number", "rank", "dense_rank"):
    FN[_n] = (lambda n: lambda: Column(WinFn(n)))(_n)
FN["ntile"] = lambda n: Column(WinFn("ntile", [], [n]))
FN["lag"] = lambda c, offset=1, default=None: Column(WinFn("lag", [cx(c)], [offset, "NULL" if default is None else default]))
FN["lead"] = lambda c, offset=1, default=None: Column(WinFn("lead", [cx(c)], [offset, "NULL" if default is None else default]))
FN["asc"] = lambda c: Column(SortEx(cx(c)))
FN["desc"] = lambda c: Column(SortEx(cx(c), True))
for _n in ("asc_nulls_first", "asc_nulls_last", "desc_nulls_first", "desc_nulls_last"):
    FN[_n] = (lambda n: lambda c: getattr(Column(cx(c)), n)())(_n)
def _sfn(nm, body, ret=STR, ty=STR):
    FN[nm] = lambda c: Column(Fn(nm, [cx(c)], body, ret, [ty] if ty else None))
SP = " "
_sfn("upper", str.upper)
_sfn("lower", str.lower)
_sfn("trim", lambda s: s.strip(SP))
_sfn("ltrim", lambda s: s.lstrip(SP))
_sfn("rtrim", lambda s: s.rstrip(SP))
_sfn("initcap", lambda s: SP.join(w[:1].upper() + w[1:].lower() for w in s.split(SP)))
_sfn("length", len, INT)
_sfn("reverse", lambda s: s[::-1])
_sfn("year", lambda d: d.year, INT, DATE)
_sfn("month", lambda d: d.month, INT, DATE)
_sfn("dayofmonth", lambda d: d.day, INT, DATE)
_sfn("day", lambda d: d.day, INT, DATE)
_sfn("quarter", lambda d: (d.month + 2) // 3, INT, DATE)
_sfn("dayofweek", lambda d: d.isoweekday() % 7 + 1, INT, DATE)
_sfn("weekofyear", lambda d: d.isocalendar()[1], INT, DATE)
_sfn("last_day", lambda d: (d.replace(day=28) + datetime.timedelta(days=4)).replace(day=1) - datetime.timedelta(days=1), DATE, DATE)
_sfn("hour", lambda d: d.hour, INT, TS)
_sfn("minute", lambda d: d.minute, INT, TS)
_sfn("isnull", lambda v: False, BOOL, None)
FN["isnull"] = lambda c: Column(Un("isnull", cx(c)))
FN["isnotnull"] = lambda c: Column(Un("notnull", cx(c)))
_sfn("abs", abs, lambda t: t if t != STR else DBL, None)
_sfn("sqrt", lambda x: math.sqrt(x) if x >= 0 else float("nan"), DBL, DBL)
FN["negate"] = lambda c: -Column(cx(c))
_sfn("size", len, INT, None)
_sfn("array_distinct", lambda a: list({hkey(v): v for v in a}.values()), lambda t: t, None)
_sfn("sort_array", lambda a: sorted(a, key=cmpv), lambda t: t, None)
def _ceil(nm, fn):
    FN[nm] = lambda c: Column(Fn(nm.upper(), [cx(c)], lambda v: int(fn(v)), LONG))
_ceil("floor", math.floor)
_ceil("ceil", math.ceil)
@fdef("round")
def _round(c, scale=0):
    if not isinstance(scale, int):
        lab("round with a column as scale")
    def body(v):
        if isinstance(v, D):
            return quant(v, max(scale, 0))
        if isinstance(v, int):
            return v if scale >= 0 else int(quant(D(v).scaleb(scale), 0).scaleb(-scale))
        return v if v != v or abs(v) == float("inf") else float(quant(D(repr(v)), scale)) if scale >= 0 else float(quant(D(repr(v)).scaleb(scale), 0).scaleb(-scale))
    def ret(t):
        if isinstance(t, DecimalType):
            s = min(t.scale, max(scale, 0))
            return DecimalType(min(38, t.precision - t.scale + s + 1), s)
        return t if is_num(t) else DBL
    k = cx(c)
    class R(Fn):
        def _bind(self, ctx):
            b = self.kids[0].bind(ctx)
            if not (is_num(b.dt) or b.dt in (STR, NULL)):
                raise AnalysisException("[DATATYPE_MISMATCH.UNEXPECTED_INPUT_TYPE] Cannot resolve \"%s\": round needs a NUMERIC value, not \"%s\". SQLSTATE: 42K09" % (self.name(), b.dt.sql()))
            self.types = [DBL] if b.dt == STR else None
            if isinstance(b.dt, DecimalType) and scale > b.dt.scale:
                s = b.dt.scale
                return Bound(ret(b.dt), b.nul, lambda r: None if b.f(r) is None else quant(b.f(r), s))
            return Fn._bind(self, ctx)
    return Column(R("round", [k], body, ret, None, label="round(%s, %d)" % (k.name(), scale)))
FN["coalesce"] = lambda *cs: Column(Coalesce([cx(c) for c in flat(cs)]))
FN["ifnull"] = FN["nvl"] = lambda a, b: Column(Coalesce([cx(a), cx(b)]))
FN["nullif"] = lambda a, b: Column(Case([(Bin("==", cx(a), cx(b)), Lit(None))], cx(a)))
FN["concat"] = lambda *cs: Column(Fn("concat", [cx(c) for c in flat(cs)], lambda *v: "".join(v), STR, [STR]))
def _cws(sep, *cs):
    ks = [cx(c) for c in flat(cs)]
    class W(Fn):
        def _bind(self, ctx):
            bs = [k.bind(ctx) for k in self.kids]
            fs = [b.f if isinstance(b.dt, ArrayType) else coerce(b, STR) for b in bs]
            def f(r):
                out = []
                for g in fs:
                    v = g(r)
                    out += [to_s(x) for x in v if x is not None] if isinstance(v, list) else [] if v is None else [v]
                return sep.join(out)
            return Bound(STR, False, f)
    return Column(W("concat_ws", ks, None, STR, label="concat_ws(%s)" % ", ".join([sep] + [k.name() for k in ks])))
FN["concat_ws"] = _cws
def _arg(v):
    return Lit(v) if not isinstance(v, Column) else v.e
@fdef("substring", "substr")
def _substring(c, pos, len=None):
    n = len
    def body(s, p, l=None):
        L = s.__len__()
        a = p - 1 if p > 0 else 0 if p == 0 else L + p
        z = L if l is None else a + l
        return s[max(a, 0):max(z, 0)]
    return Column(Fn("substring", [cx(c), _arg(pos)] + ([] if n is None else [_arg(n)]), body, STR, [STR, INT]))
FN["lpad"] = lambda c, n, p: Column(Fn("lpad", [cx(c), _arg(n), _arg(p)], lambda s, n, p: s[:n] if len(s) >= n else ((p * n)[:n - len(s)] + s), STR, [STR, INT, STR]))
FN["rpad"] = lambda c, n, p: Column(Fn("rpad", [cx(c), _arg(n), _arg(p)], lambda s, n, p: s[:n] if len(s) >= n else (s + (p * n)[:n - len(s)]), STR, [STR, INT, STR]))
def _jrep(r):
    return re.sub(r"\$(\d)", r"\\g<\1>", r)
FN["regexp_replace"] = lambda c, p, r: Column(Fn("regexp_replace", [cx(c), _arg(p), _arg(r)], lambda s, p, r: re.sub(p, _jrep(r), s), STR, [STR], label="regexp_replace(%s, %s, %s, 1)" % (cx(c).name(), _arg(p).name(), _arg(r).name())))
FN["regexp_extract"] = lambda c, p, i: Column(Fn("regexp_extract", [cx(c), Lit(p), Lit(i)], lambda s, p, i: (lambda m: (m.group(i) or "") if m else "")(re.search(p, s)), STR, [STR, STR, INT]))
FN["replace"] = lambda c, a, b=None: Column(Fn("replace", [cx(c), cx(a), cx(b) if b is not None else Lit("")], lambda s, a, b: s.replace(a, b) if a else s, STR, [STR]))
def _split(c, pattern, limit=-1):
    return Column(Fn("split", [cx(c), Lit(pattern), Lit(limit)], lambda s, p, l: re.split(p, s, maxsplit=max(l - 1, 0)) if l != 1 else [s], ArrayType(STR, False), [STR, STR, INT]))
FN["split"] = _split
FN["array_contains"] = lambda c, v: Column(Fn("array_contains", [cx(c), _arg(v)], lambda a, v: True if v in a else None if None in a else False, BOOL))
FN["array_join"] = lambda c, d: Column(Fn("array_join", [cx(c), Lit(d)], lambda a, d: d.join(to_s(x) for x in a if x is not None), STR))
FN["array"] = lambda *cs: Column(Fn("array", [cx(c) for c in flat(cs)], lambda *v: list(v), lambda *t: ArrayType(t[0]), nullsafe=True, nul=False))
def _struct(*cs):
    ks = [cx(c) for c in flat(cs)]
    ns = [k.out_name() for k in ks]
    return Column(Fn("struct", ks, lambda *v: Row.make(ns, v), lambda *t: StructType([StructField(n, x) for n, x in zip(ns, t)]), nullsafe=True, nul=False))
FN["struct"] = _struct
FN["explode"] = lambda c: Column(Explode(cx(c)))
FN["explode_outer"] = lambda c: Column(Explode(cx(c), True))
def _greatest(nm, fn):
    def f(*cs):
        ks = [cx(c) for c in cs]
        class G(Fn):
            def _bind(self, ctx):
                bs = [k.bind(ctx) for k in self.kids]
                t = NULL
                for b in bs:
                    t = common(t, b.dt, self.name())
                fs = [coerce(b, t) for b in bs]
                return Bound(t, all(b.nul for b in bs), lambda r: fn([v for v in (g(r) for g in fs) if v is not None], default=None))
        return Column(G(nm, ks, None, None))
    FN[nm] = f
_greatest("greatest", max)
_greatest("least", min)
def _todate(kind, nm, safe=False):
    def f(c, format=None):
        k = cx(c)
        dst = DATE if kind == "date" else TS
        if isinstance(format, Column):
            if not isinstance(format.e, Lit):
                lab("A format that comes from a column")
            format = format.e.v
        if format is None:
            return Column(Fn(nm, [CastEx(k, dst, safe)], lambda v: v, dst, label="%s(%s)" % (nm, k.name()), nul=True))
        def body(s):
            if isinstance(s, datetime.date):
                s = s if isinstance(s, datetime.datetime) else datetime.datetime(s.year, s.month, s.day)
                return s.date() if kind == "date" else s
            r = parse_pat(s, format)
            if r is None:
                if ansi() and not safe:
                    raise DateTimeException("[CANNOT_PARSE_TIMESTAMP] Text '%s' could not be parsed with the pattern '%s'. Use " % (s, format) + BT + "try_to_timestamp" + BT + " to tolerate invalid input string and return NULL instead. SQLSTATE: 22007")
                return None
            return r.date() if kind == "date" else r
        return Column(Fn(nm, [k], body, dst, label="%s(%s, %s)" % (nm, k.name(), format), nul=True))
    return f
FN["to_date"], FN["to_timestamp"] = _todate("date", "to_date"), _todate("ts", "to_timestamp")
FN["try_to_timestamp"] = _todate("ts", "try_to_timestamp", True)
FN["date_format"] = lambda c, format: Column(Fn("date_format", [cx(c), Lit(format)], fmt_date, STR, [TS, STR]))
FN["datediff"] = FN["date_diff"] = lambda end, start: Column(Fn("datediff", [cx(end), cx(start)], lambda a, b: (a - b).days, INT, [DATE]))
FN["date_add"] = lambda c, n: Column(Fn("date_add", [cx(c), Lit(n) if isinstance(n, int) else cx(n)], lambda d, n: d + datetime.timedelta(days=n), DATE, [DATE, INT]))
FN["date_sub"] = lambda c, n: Column(Fn("date_sub", [cx(c), Lit(n) if isinstance(n, int) else cx(n)], lambda d, n: d - datetime.timedelta(days=n), DATE, [DATE, INT]))
FN["trunc"] = lambda c, format: Column(Fn("trunc", [cx(c), Lit(format)], lambda d, f: d.replace(day=1) if f.lower() in ("month", "mon", "mm") else d.replace(day=1, month=1) if f.lower() in ("year", "yyyy", "yy") else d - datetime.timedelta(days=d.weekday()) if f.lower() == "week" else None, DATE, [DATE, STR]))
FN["current_date"] = FN["curdate"] = lambda: Column(Fn("current_date", [], lambda: TODAY, DATE))
FN["current_timestamp"] = FN["now"] = lambda: Column(Fn("current_timestamp", [], lambda: datetime.datetime(2026, 11, 24, 2, 0, 0), TS))
def _try_divide(a, b):
    a, b = cx(a), cx(b)
    return Column(Case([(Bin("==", b, Lit(0)), Lit(None))], Bin("/", a, b)))
def _named(col, label):
    class N(Ex):
        def __init__(s, k): s.kids = (k,)
        def name(s): return label
        def _bind(s, ctx): return s.kids[0].bind(ctx)
    return Column(N(col.e))
FN["try_divide"] = lambda a, b: _named(_try_divide(a, b), "try_divide(%s, %s)" % (cx(a).name(), cx(b).name()))
FN["hash"] = lambda *cs: Column(HashEx([cx(c) for c in cs]))
class HashEx(Ex):
    def __init__(self, ks): self.kids = tuple(ks)
    def name(self): return "hash(%s)" % ", ".join(k.name() for k in self.kids)
    def _bind(self, ctx):
        bs = [k.bind(ctx) for k in self.kids]
        ts = [b.dt for b in bs]
        return Bound(INT, False, lambda r: hash_row([b.f(r) for b in bs], ts))
FN["pmod"] = lambda a, b: Column(Fn("pmod", [cx(a) if not isinstance(a, int) else Lit(a), cx(b) if not isinstance(b, int) else Lit(b)], lambda x, y: x % y if y > 0 else div0(), lambda a, b: a if a == b else LONG))
class PartId(Ex):
    def __init__(self, nm): self.nm = nm
    def name(self): return self.nm + "()"
    def _bind(self, ctx):
        n = [0, 0]
        if self.nm == "SPARK_PARTITION_ID":
            return Bound(INT, False, lambda r: ST.pid)
        def f(r):
            n[0], n[1] = (n[0] + 1, n[1]) if n[1] == ST.pid else (1, ST.pid)
            return (ST.pid << 33) + n[0] - 1
        return Bound(LONG, False, f)
ST.pid = 0
FN["spark_partition_id"] = lambda: Column(PartId("SPARK_PARTITION_ID"))
FN["monotonically_increasing_id"] = lambda: Column(PartId("monotonically_increasing_id"))
FN["input_file_name"] = lambda: lab("input_file_name()", "Read the path from your own variable, or use a partition folder such as dt=2026-11-24.")
def _broadcast(df):
    return DataFrame(Hint(df._p), df.sparkSession)
FN["broadcast"] = _broadcast
def _udf(f=None, returnType=STR):
    if f is None or isinstance(f, (DataType, str)):
        rt = f or returnType
        return lambda g: _udf(g, rt)
    t = parse_type(returnType)
    def call(*cs):
        def body(*v):
            try:
                r = f(*v)
            except Exception as e:
                raise SparkRuntimeException("An exception was thrown from the Python worker. Please see the stack trace below. %s: %s (inside your UDF %s)" % (type(e).__name__, e, f.__name__))
            return r if r is None or (isinstance(r, PYT[t.name]) and not (isinstance(r, bool) and t != BOOL)) else None
        return Column(Fn(f.__name__, [cx(c) for c in cs], body, t, nullsafe=True, nul=True))
    call.__name__ = getattr(f, "__name__", "udf")
    return call
FN["udf"] = _udf
FN["expr"] = lambda s: Column(parse_expr(s))
F.__dict__.update({k: v for k, v in FN.items()})
F.Column = Column
F.__all__ = list(FN)
def _f_missing(n):
    if n.startswith("__"):
        raise AttributeError(n)
    raise NotInThisLab("F.%s is not in this practice lab (or the name is misspelled). Functions here: %s" % (n, ", ".join(sorted(FN))))
F.__getattr__ = _f_missing

# ---------------------------------------------------------------- small SQL (expressions, and one SELECT)
TOK = re.compile(r"\s*(?:(\d+\.\d+|\.\d+|\d+)|('(?:[^'\\]|\\.|'')*'|\"(?:[^\"\\]|\\.)*\")|(\x60[^\x60]+\x60|[A-Za-z_][A-Za-z_0-9]*)|(<=>|<>|!=|<=|>=|==|\|\||[-+*/%(),.<>=\[\]]))")
KW = {"AND", "OR", "NOT", "IN", "IS", "NULL", "LIKE", "RLIKE", "BETWEEN", "CASE", "WHEN", "THEN", "ELSE", "END", "AS", "FROM", "WHERE", "GROUP", "BY", "HAVING", "ORDER", "LIMIT", "JOIN", "ON", "INNER", "LEFT", "RIGHT", "FULL", "OUTER", "CROSS", "SEMI", "ANTI", "SELECT", "DISTINCT", "ASC", "DESC", "TRUE", "FALSE", "UNION", "OVER", "USING", "NULLS"}
class Sql:
    def __init__(self, s):
        self.s, self.t, i = s, [], 0
        s = re.sub(r"--[^\n]*", "", s).strip().rstrip(";").rstrip()
        while i < len(s):
            m = TOK.match(s, i)
            if not m:
                self.err(s[i:i + 12].strip())
            i = m.end()
            num, st, idn, op = m.groups()
            if num:
                self.t.append(("num", num))
            elif st:
                q = st[1:-1]
                self.t.append(("str", re.sub(r"\\(.)", r"\1", q.replace("''", "'") if st[0] == "'" else q)))
            elif idn:
                self.t.append(("kw", idn.upper()) if idn.upper() in KW else ("id", idn))
            else:
                self.t.append(("op", {"<>": "!=", "=": "=="}.get(op, op)))
        self.i = 0
    def err(self, near=None):
        if near is None:
            near = self.t[self.i][1] if self.i < len(self.t) else "end of input"
        raise ParseException("[PARSE_SYNTAX_ERROR] Syntax error at or near '%s'. SQLSTATE: 42601\n== SQL ==\n%s" % (near, self.s.strip()))
    def peek(self, *v):
        return self.i < len(self.t) and self.t[self.i][0] in ("kw", "op") and self.t[self.i][1] in v
    def take(self, *v):
        if self.peek(*v):
            self.i += 1
            return self.t[self.i - 1][1]
        return None
    def need(self, v):
        return self.take(v) or self.err()
    def ident(self):
        if self.i < len(self.t) and self.t[self.i][0] == "id":
            self.i += 1
            return self.t[self.i - 1][1]
        self.err()
    def expr(self):
        e = self.conj()
        while self.take("OR"):
            e = Bin("|", e, self.conj())
        return e
    def conj(self):
        e = self.neg()
        while self.take("AND"):
            e = Bin("&", e, self.neg())
        return e
    def neg(self):
        return Un("not", self.neg()) if self.take("NOT") else self.comp()
    def comp(self):
        a = self.add()
        while True:
            op = self.take("==", "!=", "<", ">", "<=", ">=", "<=>")
            if op:
                a = Bin(op, a, self.add())
                continue
            if self.take("IS"):
                n = self.take("NOT")
                self.need("NULL")
                a = Un("notnull" if n else "isnull", a)
                continue
            n = self.peek("NOT") and self.t[self.i + 1:self.i + 2] and self.t[self.i + 1][1] in ("IN", "LIKE", "RLIKE", "BETWEEN") and self.take("NOT")
            if self.take("IN"):
                self.need("(")
                if self.peek("SELECT"):
                    lab("A subquery in SQL", "Use a join, or left_semi / left_anti.")
                xs = [self.expr()]
                while self.take(","):
                    xs.append(self.expr())
                self.need(")")
                e = In(a, xs)
            elif self.take("BETWEEN"):
                lo = self.add()
                self.need("AND")
                e = Bin("&", Bin(">=", a, lo), Bin("<=", a, self.add()))
            elif self.peek("LIKE", "RLIKE"):
                k = self.take("LIKE", "RLIKE")
                p = self.add()
                if not isinstance(p, Lit):
                    lab("LIKE with a pattern from a column")
                e = getattr(Column(a), k.lower())(p.v).e
            else:
                return a
            a = Un("not", e) if n else e
    def add(self):
        e = self.mul()
        while True:
            op = self.take("+", "-", "||")
            if not op:
                return e
            r = self.mul()
            e = FN["concat"](Column(e), Column(r)).e if op == "||" else Bin(op, e, r)
    def mul(self):
        e = self.un()
        while True:
            op = self.take("*", "/", "%")
            if not op:
                return e
            e = Bin(op, e, self.un())
    def un(self):
        if self.take("-"):
            k = self.un()
            return Lit(-k.v) if isinstance(k, Lit) and is_num(k.dt) else Un("neg", k)
        e = self.atom()
        while self.take("["):
            k = self.expr()
            self.need("]")
            e = Column(e).getItem(k.v).e
        return e
    def atom(self):
        if self.i >= len(self.t):
            self.err()
        k, v = self.t[self.i]
        self.i += 1
        if k == "num":
            return Lit(int(v) if "." not in v else D(v))
        if k == "str":
            return Lit(v)
        if (k, v) == ("op", "("):
            if self.peek("SELECT"):
                lab("A subquery in SQL", "Make a temp view for the inner query first.")
            e = self.expr()
            self.need(")")
            return e
        if (k, v) == ("op", "*"):
            return Star()
        if k == "kw":
            if v in ("TRUE", "FALSE", "NULL"):
                return Lit({"TRUE": True, "FALSE": False, "NULL": None}[v])
            if v == "CASE":
                base = None if self.peek("WHEN") else self.expr()
                ps, o = [], None
                while self.take("WHEN"):
                    c = self.expr()
                    self.need("THEN")
                    ps.append((Bin("==", base, c) if base else c, self.expr()))
                if self.take("ELSE"):
                    o = self.expr()
                self.need("END")
                return Case(ps, o)
            if v not in ("LEFT", "RIGHT"):
                self.i -= 1
                self.err()
        if k == "id" and v.lower() == "date" and self.i < len(self.t) and self.t[self.i][0] == "str":
            self.i += 1
            return CastEx(Lit(self.t[self.i - 1][1]), DATE)
        if self.take("("):
            return self.call(v)
        if k != "id":
            self.i -= 1
            self.err()
        while self.take("."):
            if self.take("*"):
                return Star(v)
            v += "." + self.ident()
        return ColRef(v)
    def call(self, name):
        n = name.lower()
        if n in ("cast", "try_cast"):
            e = self.expr()
            self.need("AS")
            ty = self.t[self.i][1]
            self.i += 1
            if self.take("("):
                ty += "(" + self.t[self.i][1]
                self.i += 1
                if self.take(","):
                    ty += "," + self.t[self.i][1]
                    self.i += 1
                self.need(")")
                ty += ")"
            self.need(")")
            return CastEx(e, parse_type(ty), n == "try_cast")
        dist = self.take("DISTINCT")
        args = []
        if not self.peek(")"):
            args.append(self.expr())
            while self.take(","):
                args.append(self.expr())
        self.need(")")
        if n == "count" and dist:
            e = FN["countDistinct"](*[Column(a) for a in args]).e
        elif dist:
            lab("%s(DISTINCT ...)" % name)
        elif n in ("explode", "broadcast", "udf", "expr", "col", "lit", "when") and n != "explode" or n not in FN:
            raise AnalysisException("[UNRESOLVED_ROUTINE] Cannot resolve routine " + BT + name + BT + " on search path [" + BT + "system" + BT + "." + BT + "builtin" + BT + "]. (Or this lab does not have it.) SQLSTATE: 42883")
        else:
            plain = {"round": (1,), "substring": (1, 2), "substr": (1, 2), "lpad": (1, 2), "rpad": (1, 2), "regexp_replace": (1, 2), "regexp_extract": (1, 2), "split": (1, 2), "to_date": (1,), "to_timestamp": (1,), "try_to_timestamp": (1,), "date_format": (1,), "date_add": (1,), "date_sub": (1,), "trunc": (1,), "concat_ws": (0,), "lag": (1, 2), "lead": (1, 2), "ntile": (0,), "array_contains": (1,)}.get(n, ())
            e = FN[n](*[(a.v if isinstance(a, Lit) else Column(a)) if i in plain else Column(a) for i, a in enumerate(args)]).e
        if self.take("OVER"):
            self.need("(")
            ps, os = [], []
            if self.i < len(self.t) and self.t[self.i][1].upper() == "PARTITION":
                self.i += 1
                self.need("BY")
                ps.append(self.expr())
                while self.take(","):
                    ps.append(self.expr())
            if self.take("ORDER"):
                self.need("BY")
                os = self.orders()
            if not self.peek(")"):
                lab("ROWS/RANGE BETWEEN inside SQL text", "Use Window...rowsBetween(...) in the DataFrame API.")
            self.need(")")
            return Over(e, WindowSpec(ps, os))
        return e
    def orders(self):
        out = []
        while True:
            e = self.expr()
            d = self.take("ASC", "DESC") == "DESC"
            nf = None
            if self.take("NULLS"):
                nf = self.ident().upper() == "FIRST"
            out.append(SortEx(e, d, nf))
            if not self.take(","):
                return out
    def done(self):
        if self.i < len(self.t):
            self.err()
    def table(self, sp):
        if self.peek("("):
            lab("A subquery in FROM", "Make a temp view for the inner query first.")
        n = self.ident()
        while self.take("."):
            n += "." + self.ident()
        df = sp.table(n)
        self.take("AS")
        al = self.ident() if self.i < len(self.t) and self.t[self.i][0] == "id" else n.split(".")[-1]
        return df.alias(al)
    def aliased(self):
        e = self.expr()
        if self.take("AS") or (self.i < len(self.t) and self.t[self.i][0] == "id"):
            return Alias(e, self.ident().replace(BT, ""))
        return e
    def select(self, sp):
        if not self.take("SELECT"):
            lab("SQL that does not start with SELECT (WITH, CREATE, INSERT, SHOW...)", "Write one SELECT, or use the DataFrame API.")
        dist = self.take("DISTINCT")
        items = [self.aliased()]
        while self.take(","):
            items.append(self.aliased())
        if not self.take("FROM"):
            lab("SELECT without FROM")
        df = self.table(sp)
        while True:
            how = None
            if self.take("INNER"):
                how = "inner"
            elif self.take("CROSS"):
                how = "cross"
            elif self.peek("LEFT", "RIGHT", "FULL"):
                how = self.take("LEFT", "RIGHT", "FULL").lower()
                if how == "left" and self.peek("SEMI", "ANTI"):
                    how = "left_" + self.take("SEMI", "ANTI").lower()
                self.take("OUTER")
            if not self.take("JOIN"):
                if how:
                    self.err()
                break
            r = self.table(sp)
            if self.take("ON"):
                df = df.join(r, Column(self.expr()), how or "inner")
            elif self.take("USING"):
                self.need("(")
                ks = [self.ident()]
                while self.take(","):
                    ks.append(self.ident())
                self.need(")")
                df = df.join(r, ks, how or "inner")
            else:
                df = df.crossJoin(r)
        if self.take("WHERE"):
            df = df.filter(Column(self.expr()))
        groups, having, orders = None, None, None
        if self.take("GROUP"):
            self.need("BY")
            groups = [self.expr()]
            while self.take(","):
                groups.append(self.expr())
        if self.take("HAVING"):
            having = self.expr()
        if self.take("ORDER"):
            self.need("BY")
            orders = self.orders()
        lim = None
        if self.take("LIMIT"):
            lim = int(self.t[self.i][1])
            self.i += 1
        if self.peek("UNION"):
            lab("UNION in SQL text", "Use df1.unionByName(df2).")
        self.done()
        def pos(e):
            return (lambda k: k.kids[0] if isinstance(k, Alias) else k)(items[e.v - 1]) if isinstance(e, Lit) and isinstance(e.v, int) and not isinstance(e.v, bool) and 1 <= e.v <= len(items) else e
        has_agg = any(is_agg(e) for e in items + ([having] if having else []))
        if groups is not None or has_agg:
            als = {e.n.lower(): e.kids[0] for e in items if isinstance(e, Alias)}
            groups = [als.get(g.n.lower(), g) if isinstance(g, ColRef) and g.n.lower() not in [a.name.lower() for a in df._p.attrs] else g for g in map(pos, groups or [])]
            extra = []
            if having:
                having = sub_alias(having, als)
                extra.append(Alias(having, "__having"))
            names = [e.out_name().lower() for e in items]
            os2 = []
            for o in orders or []:
                k = pos(o.kids[0])
                if isinstance(o.kids[0], Lit):
                    k = ColRef(BT + items[o.kids[0].v - 1].out_name() + BT)
                elif not (isinstance(k, ColRef) and k.n.lower() in names):
                    extra.append(Alias(sub_alias(k, als), "__o%d" % len(extra)))
                    k = ColRef(extra[-1].n)
                os2.append(SortEx(k, o.desc, o.nf))
            out = DataFrame(Aggregate(df._p, groups, items + extra), sp)
            if having:
                out = out.filter(FN["col"]("__having"))
            if orders:
                out = DataFrame(Sort(out._p, os2), sp)
            out = out.drop(*[e.n for e in extra])
        else:
            out = df._sel(items)
            if orders:
                orders = [SortEx(ColRef(BT + items[o.kids[0].v - 1].out_name() + BT) if isinstance(o.kids[0], Lit) else o.kids[0], o.desc, o.nf) for o in orders]
                try:
                    out = DataFrame(Sort(out._p, orders), sp)
                except AnalysisException:
                    out = DataFrame(Sort(df._p, orders), sp)._sel(items)
        if dist:
            out = out.distinct()
        return out.limit(lim) if lim is not None else out
def sub_alias(e, als):
    if isinstance(e, ColRef) and e.n.lower() in als:
        return als[e.n.lower()]
    e = copy.copy(e)
    if isinstance(e, Case):
        return Case([(sub_alias(a, als), sub_alias(b, als)) for a, b in e.pairs], sub_alias(e.other, als) if e.other else None)
    if e.kids:
        e.kids = tuple(sub_alias(k, als) for k in e.kids)
    return e
def parse_expr(s):
    if not isinstance(s, str):
        raise PySparkTypeError("[NOT_STR] Argument should be a str, got %s." % type(s).__name__)
    q = Sql(s)
    e = q.aliased()
    q.done()
    return e
def is_agg(e):
    if isinstance(e, Over):
        return False
    return isinstance(e, Agg) or any(is_agg(k) for k in e.kids)

# ---------------------------------------------------------------- plans (lazy)
def sig(e, attrs):
    if isinstance(e, ColRef):
        i, path = e.index(attrs)
        return "#%d%s" % (attrs[i].id, "".join("." + p for p in path))
    if isinstance(e, Alias):
        return sig(e.kids[0], attrs)
    if isinstance(e, Lit):
        return "L" + repr(e.v)
    extra = [type(e).__name__] + [str(getattr(e, k, "")) for k in ("op", "nm", "distinct", "label", "tr")] + ([e.dt.simpleString()] if isinstance(e, CastEx) else [])
    return "|".join(extra) + "(" + ",".join(sig(k, attrs) for k in e.kids) + ")"
def aqe():
    return ST.conf.get("spark.sql.adaptive.enabled", "true") == "true" and ST.conf.get("spark.sql.adaptive.coalescePartitions.enabled", "true") == "true"
def nshuf():
    return int(ST.conf.get("spark.sql.shuffle.partitions", "200"))
def spread(parts, fs, ts, n=None):
    """Hash shuffle. Without an explicit n, adaptive execution merges the tiny partitions into one."""
    k = n or nshuf()
    if n is None and aqe() and not fs:
        return [[r for p in parts for r in p]]
    out = [[] for _ in range(k)]
    for p in parts:
        for r in p:
            out[hash_row([f(r) for f in fs], ts) % k if fs else 0].append(r)
    return [[r for p in out for r in p]] if n is None and aqe() else out
def run_parts(parts, f):
    out = []
    for i, p in enumerate(parts):
        ST.pid = i
        out.append(f(p))
    ST.pid = 0
    return out
def sorter(orders, ctx):
    ks = [(o.kids[0].bind(ctx).f, o.desc, o.nf) for o in orders]
    def go(rows):
        rows = list(rows)
        for f, d, nf in reversed(ks):
            vals = [(f(r), r) for r in rows]
            nulls = [r for v, r in vals if v is None]
            rest = [(cmpv(v), r) for v, r in vals if v is not None]
            rest.sort(key=lambda t: t[0], reverse=d)
            rows = nulls + [r for _, r in rest] if nf else [r for _, r in rest] + nulls
        return rows
    return go
class Plan:
    kids = ()
    cache = None      # None, "asked" or the materialised partitions
    dist = None       # (attr ids, partitions) when already hash-distributed
    def parts(self, prune=()):
        if self.cache is None:
            return self.compute(prune)
        if self.cache == "asked":
            self.cache = self.compute(())
        return self.cache
    def compute(self, prune=()):
        raise NotImplementedError
    def size(self):
        s = [k.size() for k in self.kids]
        return None if None in s else sum(s)
    def ptree(self, depth=0, root=True):
        if self.cache is not None:
            return [(0, "InMemoryTableScan [%s]" % cols(self.attrs)), (1, "InMemoryRelation [%s], StorageLevel(disk, memory, deserialized, 1 replicas)" % cols(self.attrs))] + shift(self.phys(), 2)
        return self.phys()
    def phys(self):
        return [(0, type(self).__name__)] + shift(self.kids[0].ptree(), 1)
def shift(ls, n):
    return [(d + n, t) for d, t in ls]
def cols(attrs):
    return ", ".join("%s#%d" % (a.name, a.id) for a in attrs)
def scans(p):
    if isinstance(p, Scan):
        yield p
    for k in p.kids:
        yield from scans(k)
class Local(Plan):
    def __init__(self, attrs, rows, n):
        self.attrs = attrs
        n = max(1, n)
        L = len(rows)
        self.ps = [rows[i * L // n:(i + 1) * L // n] for i in range(n)]
    def compute(self, prune=()):
        return self.ps
    def size(self):
        return None
    def phys(self):
        return [(0, "Scan ExistingRDD[%s]" % ",".join("%s#%d" % (a.name, a.id) for a in self.attrs))]
class Scan(Plan):
    def __init__(self, files, fmt, load, attrs, partvals, npart, path):
        self.files, self.fmt, self.load, self.attrs, self.partvals, self.npart, self.path = files, fmt, load, attrs, partvals, npart, path
    def size(self):
        return sum(s for _, s in self.files)
    def keep(self, prune):
        nd = len(self.attrs) - self.npart
        ids = {a.id: i - nd for i, a in enumerate(self.attrs) if i >= nd}
        out = []
        for i, (f, s) in enumerate(self.files):
            pv = self.partvals[i]
            if all(fn(tuple(pv[ids[a.id]] if a.id in ids else None for a in at)) is True for at, refs, fn, _ in prune if refs and refs <= set(ids)):
                out.append((f, s, pv))
        return out
    def compute(self, prune=()):
        files = self.keep(prune)
        cores = ST.session.sparkContext.defaultParallelism
        MB = 1 << 20
        total = sum(s + 4 * MB for _, s, _ in files)
        mx = min(128 * MB, max(4 * MB, total // cores))
        out, cur, sz = [], [], 0
        for f, s, pv in sorted(files, key=lambda t: -t[1]):
            if cur and sz + s > mx:
                out.append(cur)
                cur, sz = [], 0
            sz += s + 4 * MB
            cur.append((f, pv))
        if cur:
            out.append(cur)
        ps = []
        for group in out:
            rows = []
            for f, pv in group:
                ST.reads.append(f)
                rows += [tuple(r) + tuple(pv) for r in self.load(f)]
            ps.append(rows)
        return ps
    def phys(self, filters=()):
        nd = len(self.attrs) - self.npart
        pids = {a.id for a in self.attrs[nd:]}
        pf = [n for _, refs, _, n in filters if refs and refs <= pids]
        of = [n for _, refs, _, n in filters if refs and not refs & pids]
        return [(0, "FileScan %s [%s] Batched: %s, Format: %s, Location: InMemoryFileIndex(1 paths)[%s], PartitionFilters: [%s], PushedFilters: [%s], ReadSchema: struct<%s>" % (self.fmt, ",".join("%s#%d" % (a.name, a.id) for a in self.attrs), "true" if self.fmt == "parquet" else "false", {"csv": "CSV", "json": "JSON", "parquet": "Parquet"}[self.fmt], self.path, ", ".join(pf), ", ".join(of), ",".join("%s:%s" % (a.name, a.dt.simpleString()) for a in self.attrs[:nd])))]
class Filter(Plan):
    def __init__(self, c, cond):
        self.kids, self.attrs = (c,), c.attrs
        ctx = Ctx(c.attrs, where="Filter")
        b = cond.bind(ctx)
        if b.dt not in (BOOL, NULL):
            raise AnalysisException("[DATATYPE_MISMATCH.FILTER_NOT_BOOLEAN] Cannot resolve \"%s\" due to data type mismatch: Filter expression \"%s\" of type \"%s\" is not a boolean. SQLSTATE: 42K09" % (cond.name(), cond.name(), b.dt.sql()))
        self.cond, self.f = cond, b.f
        self.conj = []
        def split(e):
            if isinstance(e, Bin) and e.op == "&":
                split(e.kids[0])
                split(e.kids[1])
            else:
                cc = Ctx(c.attrs, where="Filter")
                f = e.bind(cc).f
                self.conj.append((c.attrs, cc.refs, f, e.name()))
        split(cond)
        self.dist = c.dist
    def compute(self, prune=()):
        f = self.f
        return run_parts(self.kids[0].parts(tuple(prune) + tuple(self.conj)), lambda p: [r for r in p if f(r) is True])
    def phys(self):
        k = self.kids[0]
        conj = list(self.conj)
        while isinstance(k, Filter) and k.cache is None:
            conj += k.conj
            k = k.kids[0]
        ch = k.phys(conj) if isinstance(k, Scan) and k.cache is None else k.ptree()
        if isinstance(k, Scan):
            pids = {a.id for a in k.attrs[len(k.attrs) - k.npart:]}
            conj = [c for c in conj if not (c[1] and c[1] <= pids)]
        return ([(0, "Filter (%s)" % " AND ".join(c[3] for c in conj))] + shift(ch, 1)) if conj else ch
class Project(Plan):
    def __init__(self, c, exs):
        self.kids = (c,)
        self.exs = exs
        ctx = Ctx(c.attrs)
        bs = [(e, e.bind(ctx)) for e in exs]
        self.fs = [b.f for _, b in bs]
        self.attrs = [b.attr if b.attr is not None and isinstance(e, ColRef) else Attr(e.out_name(), b.dt, b.nul) for e, b in bs]
        ids = {a.id for a in self.attrs}
        self.dist = c.dist if c.dist and set(c.dist[0]) <= ids else None
    def compute(self, prune=()):
        fs = self.fs
        return run_parts(self.kids[0].parts(prune), lambda p: [tuple([f(r) for f in fs]) for r in p])
    def phys(self):
        return [(0, "Project [%s]" % ", ".join("%s#%d" % (a.name, a.id) if isinstance(e, ColRef) else "%s AS %s#%d" % (e.kids[0].name() if isinstance(e, Alias) else e.name(), a.name, a.id) for e, a in zip(self.exs, self.attrs)))] + shift(self.kids[0].ptree(), 1)
class Requal(Plan):
    def __init__(self, c, name):
        self.kids = (c,)
        self.attrs = [Attr(a.name, a.dt, a.nul, a.id, (name,)) for a in c.attrs]
        self.dist = c.dist
    def compute(self, prune=()):
        return self.kids[0].parts(prune)
    def phys(self):
        return self.kids[0].ptree()
class Hint(Requal):
    def __init__(self, c):
        self.kids, self.attrs, self.dist = (c,), c.attrs, c.dist
class Generate(Plan):
    def __init__(self, c, e, name):
        b = e.kids[0].bind(Ctx(c.attrs))
        if not isinstance(b.dt, ArrayType):
            raise AnalysisException("[DATATYPE_MISMATCH.UNEXPECTED_INPUT_TYPE] Cannot resolve \"explode(%s)\" due to data type mismatch: The first parameter requires the (\"ARRAY\" or \"MAP\") type, however \"%s\" has the type \"%s\". SQLSTATE: 42K09" % (e.kids[0].name(), e.kids[0].name(), b.dt.sql()))
        self.kids, self.f, self.outer = (c,), b.f, e.outer
        self.attrs = c.attrs + [Attr(name, b.dt.elementType, True)]
        self.e = e
    def compute(self, prune=()):
        f, o = self.f, self.outer
        return [[r + (x,) for r in p for x in (f(r) or ([None] if o else []))] for p in self.kids[0].parts(prune)]
    def phys(self):
        return [(0, "Generate explode(%s)" % self.e.kids[0].name())] + shift(self.kids[0].ptree(), 1)
def grouped(c, ids):
    """True when the child is already distributed by a subset of these columns, so no new shuffle is needed."""
    return c.dist is not None and set(c.dist[0]) <= set(ids) and c.dist[0]
def attr_ids(es, attrs):
    out = []
    for e in es:
        e = e.kids[0] if isinstance(e, Alias) else e
        if not isinstance(e, ColRef):
            return None
        i, p = e.index(attrs)
        if p:
            return None
        out.append(attrs[i].id)
    return out
class Aggregate(Plan):
    def __init__(self, c, groups, outs):
        self.kids, self.groups, self.outs = (c,), groups, outs
        A = c.attrs
        gctx = Ctx(A)
        for g in groups:
            if is_agg(g):
                raise AnalysisException("[GROUP_BY_AGGREGATE] Aggregate functions are not allowed in GROUP BY, but found \"%s\". SQLSTATE: 42903" % g.name())
        gb = [g.bind(gctx) for g in groups]
        self.gf, self.gt = [b.f for b in gb], [b.dt for b in gb]
        gs = {sig(g, A): i for i, g in enumerate(groups)}
        self.aggs, slots = [], {}
        ng = len(groups)
        def rep(e):
            if isinstance(e, Over):
                lab("A window function inside agg()", "Aggregate first, then add the window column with withColumn.")
            if isinstance(e, Agg):
                s = sig(e, A)
                if s not in slots:
                    slots[s] = (len(self.aggs),) + e.prepare(Ctx(A))[:2]
                    self.aggs.append(e.prepare(Ctx(A))[2])
                i, t, n = slots[s]
                return Bound(t, n if groups or t == LONG and e.nm == "count" else True, lambda r: r[ng + i])
            if isinstance(e, (Lit, Alias)):
                return None
            s = sig(e, A)
            if s in gs:
                i = gs[s]
                b = gb[i]
                return Bound(b.dt, b.nul, lambda r: r[i], b.attr if isinstance(e, ColRef) else None)
            if isinstance(e, ColRef):
                raise AnalysisException("[MISSING_AGGREGATION] The non-aggregating expression \"%s\" is based on columns which are not participating in the GROUP BY clause. Add the columns or the expression to the GROUP BY, aggregate the expression, or use \"any_value(%s)\" if you do not care which of the values within a group is returned. SQLSTATE: 42803" % (e.name(), e.name()))
            return None
        ctx = Ctx(A, rep)
        bs = [(e, e.bind(ctx)) for e in outs]
        self.of = [b.f for _, b in bs]
        self.attrs = [b.attr if b.attr is not None and isinstance(e, ColRef) else Attr(e.out_name(), b.dt, b.nul) for e, b in bs]
        ids = attr_ids(groups, A)
        self.noshuf = ids is not None and groups and grouped(c, ids)
        self.dist = c.dist if self.noshuf else ((tuple(ids), None) if ids else None)
    def compute(self, prune=()):
        ps = self.kids[0].parts()
        if not self.groups:
            rows = [r for p in ps for r in p]
            r = tuple(a(rows) for a in self.aggs)
            return [[tuple(f(r) for f in self.of)]]
        if not self.noshuf:
            ps = spread(ps, self.gf, self.gt)
        out = []
        for p in ps:
            d = {}
            for r in p:
                k = tuple(f(r) for f in self.gf)
                d.setdefault(tuple(map(hkey, k)), (k, []))[1].append(r)
            out.append([tuple(f(k + tuple(a(rs) for a in self.aggs)) for f in self.of) for k, rs in d.values()])
        return out
    def phys(self):
        g = ", ".join(x.name() for x in self.groups)
        fn = ", ".join(sorted({a.name() for e in self.outs for a in e.walk() if isinstance(a, Agg)}))
        ch = self.kids[0].ptree()
        top = "HashAggregate(keys=[%s], functions=[%s])" % (g, fn)
        part = "HashAggregate(keys=[%s], functions=[%s])" % (g, ", ".join("partial_" + x for x in fn.split(", ")) if fn else "")
        if self.noshuf:
            return [(0, top), (1, part)] + shift(ch, 2)
        return [(0, top), (1, "Exchange hashpartitioning(%s, %d), ENSURE_REQUIREMENTS" % (g, nshuf()) if g else "Exchange SinglePartition, ENSURE_REQUIREMENTS"), (2, part)] + shift(ch, 3)
class Dedup(Plan):
    def __init__(self, c, idx):
        self.kids, self.attrs, self.idx = (c,), c.attrs, idx
        ids = [c.attrs[i].id for i in idx]
        self.noshuf = grouped(c, ids)
        self.dist = c.dist if self.noshuf else (tuple(ids), None)
    def compute(self, prune=()):
        ps, idx = self.kids[0].parts(prune), self.idx
        if not self.noshuf:
            ps = spread(ps, [(lambda i: lambda r: r[i])(i) for i in idx], [self.attrs[i].dt for i in idx])
        return [list({tuple(hkey(r[i]) for i in idx): r for r in reversed(p)}.values())[::-1] for p in ps]
    def phys(self):
        g = cols([self.attrs[i] for i in self.idx])
        ch = self.kids[0].ptree()
        t = "HashAggregate(keys=[%s], functions=[])" % g
        return [(0, t), (1, "Exchange hashpartitioning(%s, %d), ENSURE_REQUIREMENTS" % (g, nshuf())), (2, t)] + shift(ch, 3)
class Sort(Plan):
    def __init__(self, c, orders):
        self.kids, self.attrs, self.orders = (c,), c.attrs, orders
        for o in orders:
            if any(isinstance(x, (Over,)) for x in o.walk()):
                lab("A window function inside orderBy", "Add it with withColumn first.")
        self.go = sorter(orders, Ctx(c.attrs))
    def compute(self, prune=()):
        rows = self.go(r for p in self.kids[0].parts() for r in p)
        n = 1 if aqe() else min(nshuf(), max(1, len(rows)))
        return [rows[i * len(rows) // n:(i + 1) * len(rows) // n] for i in range(n)]
    def phys(self):
        o = ", ".join(x.name() for x in self.orders)
        return [(0, "Sort [%s], true, 0" % o), (1, "Exchange rangepartitioning(%s, %d), ENSURE_REQUIREMENTS" % (o, nshuf()))] + shift(self.kids[0].ptree(), 2)
class Limit(Plan):
    def __init__(self, c, n):
        self.kids, self.attrs, self.n = (c,), c.attrs, n
    def compute(self, prune=()):
        return [[r for p in self.kids[0].parts() for r in p][:self.n]]
    def phys(self):
        return [(0, "CollectLimit %d" % self.n)] + shift(self.kids[0].ptree(), 1)
class Repart(Plan):
    def __init__(self, c, n, es, kind="repartition"):
        self.kids, self.attrs, self.n, self.es, self.kind = (c,), c.attrs, n, es, kind
        bs = [e.bind(Ctx(c.attrs)) for e in es]
        self.fs, self.ts = [b.f for b in bs], [b.dt for b in bs]
        ids = attr_ids(es, c.attrs) if es else None
        self.dist = (tuple(ids), n) if ids else None
    def compute(self, prune=()):
        ps = self.kids[0].parts(prune)
        if self.kind == "coalesce":
            k = min(self.n, len(ps)) or 1
            return [[r for p in ps[i * len(ps) // k:(i + 1) * len(ps) // k] for r in p] for i in range(k)]
        if self.fs:
            return spread(ps, self.fs, self.ts, self.n)
        out, i = [[] for _ in range(self.n)], 0
        for p in ps:
            for r in p:
                out[i % self.n].append(r)
                i += 1
        return out
    def phys(self):
        ch = self.kids[0].ptree()
        if self.kind == "coalesce":
            return [(0, "Coalesce %d" % self.n)] + shift(ch, 1)
        k = "hashpartitioning(%s, %d)" % (", ".join(e.name() for e in self.es), self.n or nshuf()) if self.es else "RoundRobinPartitioning(%d)" % self.n
        return [(0, "Exchange %s, %s" % (k, "REPARTITION_BY_NUM" if self.n else "REPARTITION_BY_COL"))] + shift(ch, 1)
class Union(Plan):
    def __init__(self, a, b):
        if len(a.attrs) != len(b.attrs):
            raise AnalysisException("[NUM_COLUMNS_MISMATCH] UNION can only be performed on inputs with the same number of columns, but the first input has %d columns and the second input has %d columns. SQLSTATE: 42826" % (len(a.attrs), len(b.attrs)))
        self.kids = (a, b)
        ts = [common(x.dt, y.dt, x.name) for x, y in zip(a.attrs, b.attrs)]
        self.attrs = [Attr(x.name, t, x.nul or y.nul) for x, y, t in zip(a.attrs, b.attrs, ts)]
        self.cs = [[None if x.dt == t else caster(x.dt, t, ansi()) for x, t in zip(k.attrs, ts)] for k in self.kids]
    def compute(self, prune=()):
        return [[tuple(v if c is None or v is None else c(v) for v, c in zip(r, cs)) for r in p] if any(cs) else p for k, cs in zip(self.kids, self.cs) for p in k.parts()]
    def phys(self):
        return [(0, "Union")] + shift(self.kids[0].ptree(), 1) + shift(self.kids[1].ptree(), 1)
class WindowPlan(Plan):
    def __init__(self, c, overs):
        self.kids, self.overs = (c,), overs
        ctx = Ctx(c.attrs)
        self.work, new = [], []
        for o in overs:
            s, fn = o.spec, o.fn
            for k in list(s.parts) + [x.kids[0] for x in s.orders] + list(fn.kids):
                if any(isinstance(x, Over) for x in k.walk()):
                    lab("A window function inside another window function", "Add the first one with withColumn, then use its column.")
            pb = [p.bind(ctx) for p in s.parts]
            go = sorter(s.orders, ctx) if s.orders else None
            okf = [x.kids[0].bind(ctx).f for x in s.orders]
            if isinstance(fn, WinFn):
                if not s.orders:
                    raise AnalysisException("[WINDOW_FUNCTION_REQUIRES_ORDER] Window function %s requires window to be ordered, please add ORDER BY clause. For example SELECT %s(value_expr) OVER (PARTITION BY window_partition ORDER BY window_ordering) from table; SQLSTATE: 42601" % (fn.name(), fn.nm))
                if s.frame:
                    lab("rowsBetween with %s" % fn.nm)
                b = fn.kids[0].bind(ctx) if fn.kids else None
                t, n = (INT, False) if b is None else (b.dt, True)
                self.work.append((pb, go, okf, self.winfn(fn, b), s))
            else:
                t, n, f = fn.prepare(ctx)
                self.work.append((pb, go, okf, self.aggfn(f, s), s))
            new.append(Attr(o.name(), t, n))
        self.attrs = c.attrs + new
        ids = attr_ids(overs[0].spec.parts, c.attrs)
        self.noshuf = bool(ids) and bool(grouped(c, ids))
        self.dist = c.dist if self.noshuf else ((tuple(ids), None) if ids else None)
    @staticmethod
    def winfn(fn, b):
        nm = fn.nm
        def go(rows, keys):
            n = len(rows)
            if nm == "row_number":
                return list(range(1, n + 1))
            if nm in ("rank", "dense_rank"):
                out, r, d = [], 0, 0
                for i in range(n):
                    if i == 0 or keys[i] != keys[i - 1]:
                        r, d = i + 1, d + 1
                    out.append(r if nm == "rank" else d)
                return out
            if nm == "ntile":
                k = fn.extra[0]
                q, m = divmod(n, k)
                return [i // (q + 1) + 1 if i < m * (q + 1) else (i - m * (q + 1)) // max(q, 1) + m + 1 for i in range(n)]
            off, de = fn.extra
            off, de = (off if nm == "lag" else -off), (None if de == "NULL" else de)
            return [b.f(rows[i - off]) if 0 <= i - off < n else de for i in range(n)]
        return go
    @staticmethod
    def aggfn(f, s):
        UP, UF = Window.unboundedPreceding, Window.unboundedFollowing
        fr = s.frame or (("RANGE", UP, 0) if s.orders else ("ROWS", UP, UF))
        kind, lo, hi = fr
        if kind == "RANGE" and not (lo <= UP or lo == 0) or kind == "RANGE" and not (hi >= UF or hi == 0):
            lab("rangeBetween with numbers", "Use rowsBetween.")
        def go(rows, keys):
            n = len(rows)
            if lo <= UP and hi >= UF:
                v = f(rows)
                return [v] * n
            out = []
            for i in range(n):
                if kind == "ROWS":
                    a, z = (0 if lo <= UP else max(0, i + lo)), (n if hi >= UF else min(n, i + hi + 1))
                else:
                    a = 0 if lo <= UP else next(j for j in range(n) if keys[j] == keys[i])
                    z = n if hi >= UF else next((j for j in range(i, n) if keys[j] != keys[i]), n)
                out.append(f(rows[a:max(a, z)]))
            return out
        return go
    def compute(self, prune=()):
        ps = self.kids[0].parts()
        base = len(self.kids[0].attrs)
        for wi, (pb, go, okf, calc, s) in enumerate(self.work):
            if not (wi == 0 and self.noshuf):
                ps = spread(ps, [b.f for b in pb], [b.dt for b in pb]) if pb else [[r for p in ps for r in p]]
            out = []
            for p in ps:
                d = {}
                for r in p:
                    d.setdefault(tuple(hkey(b.f(r)) for b in pb), []).append(r)
                res = []
                for rows in d.values():
                    if go:
                        rows = go(rows)
                    keys = [tuple(hkey(f(r)) for f in okf) for r in rows]
                    res += [r + (v,) for r, v in zip(rows, calc(rows, keys))]
                out.append(res)
            ps = out
        return ps
    def phys(self):
        s = self.overs[0].spec
        p = ", ".join(x.name() for x in s.parts)
        return [(0, "Window [%s]" % ", ".join(o.name() for o in self.overs)), (1, "Sort [%s], false, 0" % ", ".join([x.name() + " ASC NULLS FIRST" for x in s.parts] + [x.name() for x in s.orders])), (2, "Exchange hashpartitioning(%s, %d), ENSURE_REQUIREMENTS" % (p, nshuf()) if p else "Exchange SinglePartition, ENSURE_REQUIREMENTS")] + shift(self.kids[0].ptree(), 3)
HOW = {"inner": "inner", "cross": "cross", "left": "left", "leftouter": "left", "left_outer": "left", "right": "right", "rightouter": "right", "right_outer": "right", "outer": "full", "full": "full", "fullouter": "full", "full_outer": "full", "semi": "semi", "leftsemi": "semi", "left_semi": "semi", "anti": "anti", "leftanti": "anti", "left_anti": "anti"}
class Join(Plan):
    def __init__(self, l, r, on, how):
        self.kids = (l, r)
        if how not in HOW:
            raise AnalysisException("[UNSUPPORTED_JOIN_TYPE] Unsupported join type '%s'. Supported join types include: 'inner', 'cross', 'outer', 'full', 'left', 'right', 'left_semi', 'left_anti'. SQLSTATE: 0A000" % how)
        self.how = how = HOW[how]
        both = l.attrs + r.attrs
        pairs, rest = [], []
        self.using = None
        if isinstance(on, list) and on and isinstance(on[0], str):
            self.using = []
            for k in on:
                for side, nm in ((l, "left"), (r, "right")):
                    if k.lower() not in [a.name.lower() for a in side.attrs]:
                        raise AnalysisException("[UNRESOLVED_USING_COLUMN_FOR_JOIN] USING column " + BT + k + BT + " cannot be resolved on the %s side of the join. The %s-side columns: [%s]. SQLSTATE: 42703" % (nm, nm, ", ".join(BT + a.name + BT for a in side.attrs)))
                i, j = find_attr(BT + k + BT, l.attrs)[0], find_attr(BT + k + BT, r.attrs)[0]
                self.using.append((i, j))
                pairs.append((ColRef(k, l.attrs[i].id), ColRef(k, r.attrs[j].id)))
        elif on is not None:
            c = None
            for x in on if isinstance(on, list) else [on]:
                if not isinstance(x, Column):
                    raise PySparkTypeError("[NOT_COLUMN_OR_STR] on should be Column or str")
                c = x.e if c is None else Bin("&", c, x.e)
            b = c.bind(Ctx(both, where="Join"))
            if b.dt not in (BOOL, NULL):
                raise AnalysisException("[JOIN_CONDITION_IS_NOT_BOOLEAN_TYPE] The join condition \"%s\" has the invalid type \"%s\", expected \"BOOLEAN\". SQLSTATE: 42K0E" % (c.name(), b.dt.sql()))
            lids, rids = {a.id for a in l.attrs}, {a.id for a in r.attrs}
            def refs(e):
                k = set()
                for x in e.walk():
                    if isinstance(x, ColRef):
                        i = x.index(both)[0]
                        k.add("l" if i < len(l.attrs) else "r")
                return k
            def split(e):
                if isinstance(e, Bin) and e.op == "&":
                    split(e.kids[0])
                    split(e.kids[1])
                    return
                if isinstance(e, Bin) and e.op == "==":
                    a, z = refs(e.kids[0]), refs(e.kids[1])
                    if a == {"l"} and z == {"r"}:
                        return pairs.append(e.kids)
                    if a == {"r"} and z == {"l"}:
                        return pairs.append((e.kids[1], e.kids[0]))
                rest.append(e)
            split(c)
        self.pairs = pairs
        self.lf, self.rf, self.kt = [], [], []
        for a, z in pairs:
            ba, bz = a.bind(Ctx(l.attrs)), z.bind(Ctx(r.attrs))
            t = common(ba.dt, bz.dt, "%s = %s" % (a.name(), z.name()))
            self.lf.append(coerce(ba, t))
            self.rf.append(coerce(bz, t))
            self.kt.append(t)
        self.rest = [e.bind(Ctx(both)).f for e in rest]
        ln, rn = how in ("right", "full"), how in ("left", "full")
        LA = [Attr(a.name, a.dt, a.nul or ln, a.id, a.quals) for a in l.attrs]
        RA = [Attr(a.name, a.dt, a.nul or rn, a.id, a.quals) for a in r.attrs]
        nl = len(LA)
        if how in ("semi", "anti"):
            self.attrs, self.pick = LA, None
        elif self.using is not None:
            li, ri = [i for i, _ in self.using], [j for _, j in self.using]
            pick, at = [], []
            for i, j in self.using:
                if how == "full":
                    pick.append((lambda i, j: lambda r: r[i] if r[i] is not None else r[nl + j])(i, j))
                    at.append(Attr(LA[i].name, common(LA[i].dt, RA[j].dt), True))
                else:
                    k = nl + j if how == "right" else i
                    pick.append((lambda k: lambda r: r[k])(k))
                    at.append(RA[j] if how == "right" else LA[i])
            for k in [i for i in range(nl) if i not in li] + [nl + j for j in range(len(RA)) if j not in ri]:
                pick.append((lambda k: lambda r: r[k])(k))
                at.append((LA + RA)[k])
            self.attrs, self.pick = at, pick
        else:
            self.attrs, self.pick = LA + RA, None
        lim = ST.conf.get("spark.sql.autoBroadcastJoinThreshold", "10485760")
        m = re.fullmatch(r"(-?\d+)\s*([kmg]?)b?", lim.lower())
        self.lim = int(m.group(1)) * {"": 1, "k": 1 << 10, "m": 1 << 20, "g": 1 << 30}[m.group(2)]
    def strategy(self):
        l, r = self.kids
        okr, okl = self.how in ("inner", "cross", "left", "semi", "anti"), self.how in ("inner", "cross", "right")
        if okr and isinstance(r, Hint):
            return "R"
        if okl and isinstance(l, Hint):
            return "L"
        sr, sl = r.size(), l.size()
        cr = okr and sr is not None and sr <= self.lim
        cl = okl and sl is not None and sl <= self.lim
        if cr and cl:
            return "R" if sr <= sl else "L"
        return "R" if cr else "L" if cl else "S"
    def compute(self, prune=()):
        l, r = self.kids
        how = "inner" if self.how == "cross" else self.how
        lp, rp = l.parts(), r.parts()
        st = self.strategy()
        nr, nl = len(r.attrs), len(l.attrs)
        rest, pick = self.rest, self.pick
        def ok(row):
            return all(f(row) is True for f in rest)
        def joinp(L, R, bl):
            """Joins two row lists. bl: the left side is the lookup table, so the output follows the right side."""
            out = []
            def key(fs, row):
                k = tuple(hkey(f(row)) for f in fs)
                return None if None in k else k
            if bl:
                d = {}
                for x in L:
                    d.setdefault(key(self.lf, x), []).append(x)
                for y in R:
                    k = key(self.rf, y)
                    hits = [x + y for x in (d.get(k, []) if k is not None else []) if ok(x + y)]
                    out += hits or ([(None,) * nl + y] if how == "right" else [])
                return out
            d, used = {}, set()
            for j, y in enumerate(R):
                d.setdefault(key(self.rf, y), []).append((j, y))
            for x in L:
                k = key(self.lf, x)
                hits = [(j, y) for j, y in (d.get(k, []) if k is not None else []) if ok(x + y)]
                if how == "semi":
                    out += [x] if hits else []
                elif how == "anti":
                    out += [] if hits else [x]
                else:
                    used.update(j for j, _ in hits)
                    out += [x + y for _, y in hits]
                    if not hits and how in ("left", "full"):
                        out.append(x + (None,) * nr)
            if how in ("right", "full"):
                out += [(None,) * nl + y for j, y in enumerate(R) if j not in used]
            return out
        if st == "R" or (st == "S" and not self.pairs):
            R = [y for p in rp for y in p]
            if how in ("right", "full"):
                lp = [[x for p in lp for x in p]]
            ps = [joinp(p, R, False) for p in lp]
        elif st == "L":
            L = [x for p in lp for x in p]
            ps = [joinp(L, p, True) for p in rp]
        else:
            n = nshuf()
            A, B = spread(lp, self.lf, self.kt, n), spread(rp, self.rf, self.kt, n)
            ps = []
            for a, b in zip(A, B):
                srt = lambda fs: lambda x: tuple((v is not None, 0 if v is None else cmpv(v)) for v in (f(x) for f in fs))
                ps.append(joinp(sorted(a, key=srt(self.lf)), sorted(b, key=srt(self.rf)), False))
            if aqe():
                ps = [[x for p in ps for x in p]]
        return [[tuple(f(x) for f in pick) for x in p] for p in ps] if pick else ps
    def phys(self):
        st = self.strategy()
        lk, rk = ", ".join(a.name() for a, _ in self.pairs), ", ".join(b.name() for _, b in self.pairs)
        kind = {"inner": "Inner", "cross": "Cross", "left": "LeftOuter", "right": "RightOuter", "full": "FullOuter", "semi": "LeftSemi", "anti": "LeftAnti"}[self.how]
        l, r = self.kids[0].ptree(), self.kids[1].ptree()
        if not self.pairs:
            return [(0, "BroadcastNestedLoopJoin BuildRight, %s" % kind if st != "S" else "CartesianProduct")] + shift(l, 1) + [(1, "BroadcastExchange IdentityBroadcastMode")] + shift(r, 2)
        if st == "S":
            ex_ = lambda k: "Exchange hashpartitioning(%s, %d), ENSURE_REQUIREMENTS" % (k, nshuf())
            return [(0, "SortMergeJoin [%s], [%s], %s" % (lk, rk, kind)), (1, "Sort [%s ASC NULLS FIRST], false, 0" % lk), (2, ex_(lk))] + shift(l, 3) + [(1, "Sort [%s ASC NULLS FIRST], false, 0" % rk), (2, ex_(rk))] + shift(r, 3)
        b = (1, "BroadcastExchange HashedRelationBroadcastMode")
        top = [(0, "BroadcastHashJoin [%s], [%s], %s, Build%s" % (lk, rk, kind, "Right" if st == "R" else "Left"))]
        return top + (shift(l, 1) + [b] + shift(r, 2) if st == "R" else [b] + shift(l, 2) + shift(r, 1))
# ---------------------------------------------------------------- DataFrame
NOT_HERE = {"toPandas", "describe", "summary", "sample", "sampleBy", "randomSplit", "foreach", "foreachPartition", "mapInPandas", "mapInArrow", "rollup", "cube", "groupingSets", "checkpoint", "localCheckpoint", "writeStream", "writeTo", "withWatermark", "toJSON", "observe", "approxQuantile", "corr", "cov", "crosstab", "freqItems", "colRegex", "unpivot", "melt", "offset", "repartitionByRange", "sortWithinPartitions", "exceptAll", "intersectAll", "toLocalIterator", "pandas_api", "withMetadata", "plot", "mergeInto", "asTable", "lateralJoin", "dropDuplicatesWithinWatermark", "createGlobalTempView", "createOrReplaceGlobalTempView", "to", "semanticHash", "sameSemantics", "toArrow", "tail"}
class DataFrame:
    def __init__(self, p, sp):
        self._p, self.sparkSession = p, sp
    # ---- plan building
    def _new(self, p):
        return DataFrame(p, self.sparkSession)
    def _expand(self, exs):
        out = []
        for e in exs:
            if isinstance(e, Star):
                at = [a for a in self._p.attrs if e.q is None or e.q.lower() in [q.lower() for q in a.quals]]
                if not at:
                    if e.q is not None:
                        i, pth = find_attr(e.q, self._p.attrs)
                        if isinstance(self._p.attrs[i].dt, StructType):
                            out += [Column(ColRef(self._p.attrs[i].name, self._p.attrs[i].id)).getField(n).e for n in self._p.attrs[i].dt.names]
                            continue
                    raise AnalysisException("[CANNOT_RESOLVE_STAR_EXPAND] Cannot resolve %s.* given input columns. SQLSTATE: 42704" % e.q)
                out += [ColRef(a.name, a.id) if [b.id for b in self._p.attrs].count(a.id) == 1 else ColRef((a.quals[0] + "." if a.quals else "") + a.name) for a in at]
            else:
                out.append(e)
        return out
    def _sel(self, exs):
        p = self._p
        exs = self._expand(exs)
        if any(is_agg(e) for e in exs):
            return self._new(Aggregate(p, [], exs))
        for e in exs:
            for x in e.walk():
                if isinstance(x, SortEx) and not any(isinstance(o, Over) for o in e.walk()):
                    x.bind(Ctx(p.attrs))
        gens = [x for e in exs for x in e.walk() if isinstance(x, Explode)]
        if len(gens) > 1:
            raise AnalysisException("[UNSUPPORTED_GENERATOR.MULTI_GENERATOR] The generator is not supported: only one generator allowed per SELECT clause but found %d. SQLSTATE: 42K0E" % len(gens))
        if gens:
            p = Generate(p, gens[0], "__gen")
            gid = p.attrs[-1].id
            def fix(e):
                if isinstance(e, Explode):
                    return Alias(ColRef("__gen", gid), "col")
                if isinstance(e, Alias) and isinstance(e.kids[0], Explode):
                    return Alias(ColRef("__gen", gid), e.n)
                if any(isinstance(x, Explode) for x in e.walk()):
                    raise AnalysisException("[UNSUPPORTED_GENERATOR.NESTED_IN_EXPRESSIONS] The generator is not supported: nested in expressions. Explode into its own column first. SQLSTATE: 42K0E")
                return e
            exs = [fix(e) for e in exs]
        overs = []
        def find(e):
            if isinstance(e, Over):
                if all(o is not e for o in overs):
                    overs.append(e)
                return
            for k in e.kids:
                find(k)
        for e in exs:
            find(e)
        if overs:
            base = len(p.attrs)
            w = WindowPlan(p, overs)
            slot = {id(o): base + i for i, o in enumerate(overs)}
            def rep(e):
                e.kids = tuple(rep(k) for k in e.kids) if e.kids else e.kids
                return e
            class WRef(ColRef):
                pass
            def sub(e):
                if isinstance(e, Over):
                    a = w.attrs[slot[id(e)]]
                    r = ColRef(e.name(), a.id)
                    return r
                e = copy.copy(e)
                if isinstance(e, Case):
                    return Case([(sub(a), sub(b)) for a, b in e.pairs], sub(e.other) if e.other else None)
                if e.kids:
                    lab_ = e.name() if isinstance(e, Fn) else None
                    e.kids = tuple(sub(k) for k in e.kids)
                return e
            exs = [sub(e) for e in exs]
            p = w
        return self._new(Project(p, exs))
    def select(self, *c):
        c = flat(c)
        return self._sel([Star(x.split(".")[0]) if isinstance(x, str) and x.endswith(".*") else cx(x) for x in c])
    def selectExpr(self, *c):
        return self._sel([parse_expr(x) for x in flat(c)])
    def filter(self, condition):
        if isinstance(condition, str):
            e = parse_expr(condition)
        elif isinstance(condition, Column):
            e = condition.e
        else:
            raise PySparkTypeError("[NOT_COLUMN_OR_STR] Argument " + BT + "condition" + BT + " should be a Column or str, got %s." % type(condition).__name__)
        return self._new(Filter(self._p, e))
    where = filter
    def withColumns(self, colsMap):
        for v in colsMap.values():
            if not isinstance(v, Column):
                raise PySparkTypeError("[NOT_COLUMN] Argument " + BT + "col" + BT + " should be a Column, got %s. For a fixed value use F.lit(...)." % type(v).__name__)
        low = {k.lower(): (k, v) for k, v in colsMap.items()}
        out, seen = [], set()
        for a in self._p.attrs:
            if a.name.lower() in low:
                k, v = low[a.name.lower()]
                out.append(Alias(v.e, k))
                seen.add(k.lower())
            else:
                out.append(ColRef(a.name, a.id))
        out += [Alias(v.e, k) for k, v in colsMap.items() if k.lower() not in seen]
        return self._sel(out)
    def withColumn(self, colName, col):
        return self.withColumns({colName: col})
    def withColumnRenamed(self, existing, new):
        return self.withColumnsRenamed({existing: new})
    def withColumnsRenamed(self, m):
        low = {k.lower(): v for k, v in m.items()}
        return self._sel([Alias(ColRef(a.name, a.id), low[a.name.lower()]) if a.name.lower() in low else ColRef(a.name, a.id) for a in self._p.attrs])
    def toDF(self, *names):
        names = flat(names)
        if len(names) != len(self._p.attrs):
            raise PySparkValueError("requirement failed: The number of columns doesn't match. Old column names (%d): %s New column names (%d): %s" % (len(self.columns), ", ".join(self.columns), len(names), ", ".join(names)))
        return self._sel([Alias(ColRef(a.name, a.id), n) for a, n in zip(self._p.attrs, names)])
    def drop(self, *c):
        ids, names = set(), set()
        for x in c:
            if isinstance(x, Column):
                try:
                    ids.add(self._p.attrs[x.e.index(self._p.attrs)[0]].id)
                except AnalysisException:
                    pass
            else:
                names.add(x.lower())
        keep = [a for a in self._p.attrs if a.id not in ids and a.name.lower() not in names]
        return self._sel([ColRef(a.name, a.id) for a in keep]) if len(keep) < len(self._p.attrs) else self
    def alias(self, name):
        return self._new(Requal(self._p, name))
    def distinct(self):
        return self._new(Dedup(self._p, list(range(len(self._p.attrs)))))
    def dropDuplicates(self, subset=None):
        if not subset:
            return self.distinct()
        if isinstance(subset, str):
            raise PySparkTypeError("[NOT_LIST_OR_TUPLE] Argument " + BT + "subset" + BT + " should be a list or tuple, got str.")
        return self._new(Dedup(self._p, [find_attr(BT + s + BT, self._p.attrs)[0] for s in subset]))
    drop_duplicates = dropDuplicates
    def orderBy(self, *c, ascending=None):
        return self._new(Sort(self._p, sort_list(c, ascending)))
    sort = orderBy
    def limit(self, num):
        return self._new(Limit(self._p, num))
    def groupBy(self, *c):
        return GroupedData(self, [cx(x) for x in flat(c)])
    groupby = groupBy
    def agg(self, *e):
        return self.groupBy().agg(*e)
    def join(self, other, on=None, how="inner"):
        if not isinstance(other, DataFrame):
            raise PySparkTypeError("[NOT_DATAFRAME] Argument " + BT + "other" + BT + " should be a DataFrame, got %s." % type(other).__name__)
        return self._new(Join(self._p, other._p, [on] if isinstance(on, str) else on, how.lower()))
    def crossJoin(self, other):
        return self._new(Join(self._p, other._p, None, "cross"))
    def union(self, other):
        return self._new(Union(self._p, other._p))
    unionAll = union
    def unionByName(self, other, allowMissingColumns=False):
        mine, theirs = [a.name.lower() for a in self._p.attrs], {a.name.lower(): a for a in other._p.attrs}
        miss = [a.name for a in self._p.attrs if a.name.lower() not in theirs] + [a.name for k, a in theirs.items() if k not in mine]
        if miss and not allowMissingColumns:
            a, b = (self, other) if miss[0].lower() in mine else (other, self)
            raise AnalysisException("Cannot resolve column name \"%s\" among (%s)." % (miss[0], ", ".join(b.columns)))
        l = self
        for k, a in theirs.items():
            if k not in mine:
                l = l.withColumn(a.name, Column(CastEx(Lit(None), a.dt)))
        r = other._sel([ColRef(theirs[a.name.lower()].name, theirs[a.name.lower()].id) if a.name.lower() in theirs else Alias(CastEx(Lit(None), a.dt), a.name) for a in l._p.attrs])
        return l.union(r)
    def intersect(self, other):
        return self.distinct()._setop(other, True)
    def subtract(self, other):
        return self.distinct()._setop(other, False)
    def _setop(self, other, keep):
        if len(self.columns) != len(other.columns):
            Union(self._p, other._p)
        c = None
        a, b = self.alias("__l"), other.toDF(*["__c%d" % i for i in range(len(other.columns))])
        for i, n in enumerate(self.columns):
            x = Column(ColRef(self._p.attrs[i].name, self._p.attrs[i].id)).eqNullSafe(FN["col"]("__c%d" % i))
            c = x if c is None else c & x
        out = a.join(b, c, "left_semi" if keep else "left_anti")
        out._p.attrs = [Attr(x.name, x.dt, x.nul, x.id) for x in out._p.attrs]
        return out
    def repartition(self, numPartitions, *c):
        if isinstance(numPartitions, int):
            return self._new(Repart(self._p, numPartitions, [cx(x) for x in c]))
        return self._new(Repart(self._p, None, [cx(x) for x in (numPartitions,) + c]))
    def coalesce(self, numPartitions):
        return self._new(Repart(self._p, numPartitions, [], "coalesce"))
    def hint(self, name, *a):
        if name.lower() in ("broadcast", "broadcastjoin", "mapjoin"):
            return self._new(Hint(self._p))
        lab("The hint '%s'" % name)
    def transform(self, f, *a, **k):
        return f(self, *a, **k)
    def cache(self):
        if self._p.cache is None:
            self._p.cache = "asked"
        return self
    def persist(self, storageLevel=None):
        return self.cache()
    def unpersist(self, blocking=False):
        self._p.cache = None
        return self
    @property
    def is_cached(self):
        return self._p.cache is not None
    # ---- schema
    @property
    def columns(self):
        return [a.name for a in self._p.attrs]
    @property
    def dtypes(self):
        return [(a.name, a.dt.simpleString()) for a in self._p.attrs]
    @property
    def schema(self):
        return StructType([StructField(a.name, a.dt, a.nul) for a in self._p.attrs])
    def printSchema(self, level=None):
        print(self.schema.treeString())
    def explain(self, extended=None, mode=None):
        if extended or mode not in (None, "simple"):
            lab("explain with modes", "Use df.explain().")
        t = self._p.ptree()
        if aqe() and any(re.match("Exchange|BroadcastExchange", x) for _, x in t):
            t = [(0, "AdaptiveSparkPlan isFinalPlan=false")] + shift(t, 1)
        print("== Physical Plan ==")
        print("\n".join(("   " * (d - 1) + "+- " if d else "") + x for d, x in t))
        print()
    # ---- actions
    def _run(self):
        ST.jobs += 1
        return self._p.parts()
    def _rows(self):
        return [r for p in self._run() for r in p]
    def collect(self):
        n = self.columns
        return [Row.make(n, r) for r in self._rows()]
    def count(self):
        return len(self._rows())
    def isEmpty(self):
        return not self._rows()
    def take(self, num):
        return self.collect()[:num]
    def head(self, n=None):
        return (self.take(1) or [None])[0] if n is None else self.take(n)
    def first(self):
        return self.head()
    def show(self, n=20, truncate=True, vertical=False):
        if vertical:
            lab("show(vertical=True)")
        if not isinstance(n, int) or isinstance(n, bool):
            raise PySparkTypeError("[NOT_INT] Argument " + BT + "n" + BT + " should be an int, got %s." % type(n).__name__)
        t = 20 if truncate is True else int(truncate)
        rows = self._rows()
        cut = lambda s: s if t <= 0 or len(s) <= t else s[:t] if t < 4 else s[:t - 3] + "..."
        g = [list(self.columns)] + [[cut("NULL" if v is None else to_s(v).replace("\n", "\\n")) for v in r] for r in rows[:n]]
        def wid(s):
            return len(s)
        w = [max([3] + [wid(r[i]) for r in g]) for i in range(len(self.columns))]
        sep = "+" + "+".join("-" * x for x in w) + "+"
        ln = lambda r: "|" + "|".join(c.rjust(x) if t > 0 else c.ljust(x) for c, x in zip(r, w)) + "|"
        out = [sep, ln(g[0]), sep] + [ln(r) for r in g[1:]] + [sep]
        if len(rows) > n:
            out.append("only showing top %d row%s" % (n, "" if n == 1 else "s"))
        print("\n".join(out) + ("" if len(rows) > n else "\n"))
    @property
    def rdd(self):
        return RDD(self)
    @property
    def write(self):
        return Writer(self)
    @property
    def na(self):
        return NA(self)
    def fillna(self, value, subset=None):
        return self.na.fill(value, subset)
    def dropna(self, how="any", thresh=None, subset=None):
        return self.na.drop(how, thresh, subset)
    def replace(self, to_replace, value=None, subset=None):
        return self.na.replace(to_replace, value, subset)
    def createOrReplaceTempView(self, name):
        ST.views[name.lower()] = self
    def createTempView(self, name):
        if name.lower() in ST.views:
            raise AnalysisException("[TEMP_TABLE_OR_VIEW_ALREADY_EXISTS] Cannot create the temporary view " + BT + name + BT + " because it already exists. SQLSTATE: 42P07")
        ST.views[name.lower()] = self
    def inputFiles(self):
        return [f for s in scans(self._p) for f, _ in s.files]
    def __getitem__(self, k):
        if isinstance(k, str):
            if k == "*":
                return Column(Star())
            i, pth = find_attr(k, self._p.attrs)
            c = Column(ColRef(self._p.attrs[i].name, self._p.attrs[i].id))
            for x in pth:
                c = c.getField(x)
            return c
        if isinstance(k, int):
            a = self._p.attrs[k]
            return Column(ColRef(a.name, a.id))
        if isinstance(k, Column):
            return self.filter(k)
        if isinstance(k, (list, tuple)):
            return self.select(*k)
        raise PySparkTypeError("[NOT_COLUMN_OR_FLOAT_OR_INT_OR_LIST_OR_STR] unexpected item type: %s" % type(k).__name__)
    def __getattr__(self, k):
        if k.startswith("_"):
            raise AttributeError(k)
        if k in NOT_HERE:
            lab("DataFrame.%s" % k)
        if k.lower() not in [a.name.lower() for a in self._p.attrs]:
            raise PySparkAttributeError("[ATTRIBUTE_NOT_SUPPORTED] Attribute " + BT + k + BT + " is not supported. (No column or method has this name. Columns: %s)" % ", ".join(self.columns))
        return self[k]
    def __repr__(self):
        return "DataFrame[%s]" % ", ".join("%s: %s" % t for t in self.dtypes)
    def __len__(self):
        raise TypeError("object of type 'DataFrame' has no len()")
    def __iter__(self):
        raise TypeError("'DataFrame' object is not iterable. Use df.collect() for a small result.")
class RDD:
    def __init__(self, df):
        self._df = df
    def getNumPartitions(self):
        return len(self._df._p.parts())
    def glom(self):
        return Glom([[Row.make(self._df.columns, r) for r in p] for p in self._df._run()])
    def __getattr__(self, k):
        if k.startswith("__"):
            raise AttributeError(k)
        lab("RDD.%s" % k, "The lab has rdd.getNumPartitions() and rdd.glom(). Use DataFrame operations.")
class Glom:
    def __init__(self, ps):
        self._ps = ps
    def map(self, f):
        return Glom([f(p) for p in self._ps])
    def collect(self):
        return list(self._ps)
class NA:
    def __init__(self, df):
        self.df = df
    def fill(self, value, subset=None):
        df = self.df
        if isinstance(value, dict):
            m = {df._p.attrs[find_attr(BT + k + BT, df._p.attrs)[0]].id: v for k, v in value.items()}
        else:
            if not isinstance(value, (bool, int, float, str)):
                raise PySparkTypeError("[NOT_BOOL_OR_DICT_OR_FLOAT_OR_INT_OR_STR] Argument " + BT + "value" + BT + " should be a bool, dict, float, int or str, got %s." % type(value).__name__)
            sub = [subset] if isinstance(subset, str) else subset
            ids = None if sub is None else {df._p.attrs[find_attr(BT + k + BT, df._p.attrs)[0]].id for k in sub}
            m = {a.id: value for a in df._p.attrs if ids is None or a.id in ids}
        out = []
        for a in df._p.attrs:
            c = ColRef(a.name, a.id)
            v = m.get(a.id)
            good = v is not None and (a.dt == BOOL if isinstance(v, bool) else is_num(a.dt) if isinstance(v, (int, float)) else a.dt == STR)
            if v is not None and not good and isinstance(value, dict):
                good = True
            out.append(Alias(Coalesce([c, CastEx(Lit(v), a.dt)]), a.name) if good else c)
        return df._sel(out)
    def drop(self, how="any", thresh=None, subset=None):
        df = self.df
        if how not in ("any", "all"):
            raise PySparkValueError("[ANY_OR_ALL] Argument " + BT + "how" + BT + " should be 'any' or 'all'")
        sub = [subset] if isinstance(subset, str) else subset
        idx = range(len(df.columns)) if sub is None else [find_attr(BT + s + BT, df._p.attrs)[0] for s in sub]
        need = thresh if thresh is not None else (len(idx) if how == "any" else 1)
        s = None
        for i in idx:
            a = df._p.attrs[i]
            x = FN["when"](Column(ColRef(a.name, a.id)).isNotNull(), 1).otherwise(0)
            s = x if s is None else s + x
        return df.filter(s >= need)
    def replace(self, to_replace, value=None, subset=None):
        m = to_replace if isinstance(to_replace, dict) else {k: value for k in (to_replace if isinstance(to_replace, list) else [to_replace])} if not isinstance(value, list) else dict(zip(to_replace, value))
        df = self.df
        sub = None if subset is None else [s.lower() for s in ([subset] if isinstance(subset, str) else subset)]
        out = []
        for a in df._p.attrs:
            c = Column(ColRef(a.name, a.id))
            e = None
            for k, v in m.items():
                if (sub is None or a.name.lower() in sub) and (a.dt == STR if isinstance(k, str) else is_num(a.dt) if not isinstance(k, bool) else a.dt == BOOL):
                    e = FN["when"](c == k, FN["lit"](v).cast(a.dt)) if e is None else e.when(c == k, FN["lit"](v).cast(a.dt))
            out.append(Alias(e.otherwise(c).e, a.name) if e is not None else c.e)
        return df._sel(out)
class GroupedData:
    def __init__(self, df, gs):
        self.df, self.gs = df, gs
    def agg(self, *es):
        if len(es) == 1 and isinstance(es[0], dict):
            es = [FN["count"]("*") if k == "*" else FN[{"mean": "avg"}.get(v, v)](k) for k, v in es[0].items()]
        if not es:
            raise PySparkValueError("[CANNOT_BE_EMPTY] At least one expression must be specified.")
        for e in es:
            if not isinstance(e, Column):
                raise PySparkTypeError("[NOT_LIST_OF_COLUMN] Argument " + BT + "exprs" + BT + " should be a list[Column]. Use F.sum('col'), not a plain value.")
        return self.df._new(Aggregate(self.df._p, self.gs, self.gs + [e.e for e in es]))
    def count(self):
        return self.agg(FN["count"]("*").alias("count"))
    def _short(self, fn, c):
        c = flat(c) or [a.name for a in self.df._p.attrs if is_num(a.dt) and a.name not in [g.name() for g in self.gs]]
        for n in c:
            t = self.df._p.attrs[find_attr(n, self.df._p.attrs)[0]].dt
            if not is_num(t):
                raise AnalysisException("\"%s\" is not a numeric column. Aggregation function can only be applied on a numeric column." % n)
        return self.agg(*[FN[fn](n) for n in c])
    def sum(self, *c): return self._short("sum", c)
    def avg(self, *c): return self._short("avg", c)
    mean = avg
    def min(self, *c): return self._short("min", c)
    def max(self, *c): return self._short("max", c)
    def __getattr__(self, k):
        if k.startswith("__"):
            raise AttributeError(k)
        lab("groupBy(...).%s" % k, "Use .agg(F.sum(...), F.count('*'), ...).")

# ---------------------------------------------------------------- files (lab folder and simulated S3)
def aws():
    import _qq_aws
    return _qq_aws
def norm(p):
    p = str(p)
    if p.startswith(("s3a://", "s3n://")):
        p = "s3://" + p.split("://", 1)[1]
    return p
def split_s3(p):
    b, _, k = p[5:].partition("/")
    return b, k
def hidden(rel):
    return any(x.startswith(("_", ".")) and "=" not in x for x in rel.split("/") if x)
def ls_files(path):
    """[(full path, size, path relative to the folder read)] or None when nothing is there."""
    path = norm(path)
    if path.startswith("s3://"):
        b, k = split_s3(path)
        A = aws()
        if b not in A.STATE.buckets:
            raise AnalysisException("[PATH_NOT_FOUND] Path does not exist: %s (the bucket '%s' does not exist). SQLSTATE: 42K03" % (path, b))
        A.STATE.calls.append("ListObjectsV2 %s/%s" % (b, k))
        A._check_iam("s3:ListBucket", "ListObjectsV2", b)
        keys = [x for x in sorted(A.STATE.buckets[b]["objects"]) if A.STATE.latest(b, x)]
        size = lambda x: A.STATE.latest(b, x)["size"]
        full = lambda x: "s3://%s/%s" % (b, x)
    else:
        root = path.rstrip("/")
        keys = []
        base = re.split(r"[*?\[{]", root)[0].rpartition("/")[0] if re.search(r"[*?\[{]", root) else root
        for d, _, fs in os.walk(base or "."):
            keys += [os.path.join(d, f).replace("\\", "/") for f in fs]
        keys = sorted(x[2:] if x.startswith("./") and not root.startswith("./") else x for x in keys)
        if os.path.isfile(root):
            keys = [root]
        k, size, full = root, os.path.getsize, lambda x: x
    k = k.rstrip("/")
    out = []
    if re.search(r"[*?\[{]", k):
        rx = re.compile("".join("[^/]*" if c == "*" else "[^/]" if c == "?" else "(?:" if c == "{" else ")" if c == "}" else "|" if c == "," else c if c in "[]" else re.escape(c) for c in k) + r"(?:/(.*))?")
        for x in keys:
            m = rx.fullmatch(x)
            if m and not x.endswith("/"):
                out.append((full(x), size(x), m.group(1) or ""))
    else:
        for x in keys:
            if x == k:
                out.append((full(x), size(x), ""))
            elif (x.startswith(k + "/") or k == "") and not x.endswith("/"):
                out.append((full(x), size(x), x[len(k) + 1:] if k else x))
    found = bool(out)
    out = [o for o in out if not hidden(o[2])]
    return out if found else None
def read_file(path):
    if path.startswith("s3://"):
        b, k = split_s3(path)
        A = aws()
        A.STATE.calls.append("GetObject %s/%s" % (b, k))
        A._check_iam("s3:GetObject", "GetObject", b, k)
        return A.STATE.latest(b, k)["body"].decode("utf-8-sig")
    with open(path, encoding="utf-8-sig") as f:
        return f.read()
def write_file(path, text):
    if path.startswith("s3://"):
        b, k = split_s3(path)
        A = aws()
        A.STATE.calls.append("PutObject %s/%s" % (b, k))
        A._check_iam("s3:PutObject", "PutObject", b, k)
        A.STATE._put(b, k, text.encode("utf-8"), "application/octet-stream", {}, "STANDARD")
    else:
        os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
        with open(path, "w", encoding="utf-8", newline="") as f:
            f.write(text)
def rm_tree(path):
    if path.startswith("s3://"):
        b, k = split_s3(path.rstrip("/"))
        A = aws()
        n = 0
        for x in list(A.STATE.buckets[b]["objects"]):
            if (x == k or x.startswith(k + "/")) and A.STATE.latest(b, x):
                A._check_iam("s3:DeleteObject", "DeleteObject", b, x)
                if A.STATE.buckets[b]["versioning"] == "Enabled":
                    A.S3Client().delete_object(Bucket=b, Key=x)
                else:
                    del A.STATE.buckets[b]["objects"][x]
                n += 1
        if n:
            A.STATE.calls.append("DeleteObjects %s/%s (%d)" % (b, k, n))
    elif os.path.isdir(path):
        shutil.rmtree(path)
    elif os.path.exists(path):
        os.remove(path)

def infer_str(vals, dates=True):
    """CSV and partition type inference: the narrowest type every value fits."""
    t = NULL
    for v in vals:
        if v is None:
            continue
        if re.fullmatch(r"[+-]?\d+", v):
            n = int(v)
            x = INT if -2 ** 31 <= n < 2 ** 31 else LONG if -2 ** 63 <= n < 2 ** 63 else DecimalType(len(v.lstrip("+-")), 0)
        elif NUMRE.fullmatch(v):
            x = DBL
        elif dates and re.fullmatch(r"\d{4}-\d{2}-\d{2}", v) and s2date(v):
            x = DATE
        elif re.fullmatch(r"\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2}(\.\d+)?)?Z?", v) and s2ts(v):
            x = TS
        elif v.lower() in ("true", "false"):
            x = BOOL
        else:
            return STR
        if t == NULL or t == x:
            t = x
        elif is_num(t) and is_num(x):
            t = common(t, x)
        elif {t.name, x.name} == {"date", "timestamp"}:
            t = TS
        else:
            return STR
    return STR if t == NULL else t
def csv_value(v, t, dfmt=None):
    """Parses one CSV field. Returns (value, ok)."""
    if v is None:
        return None, True
    if t == STR:
        return v, True
    if is_int(t):
        if not re.fullmatch(r"[+-]?\d+", v):
            return None, False
        n, b = int(v), 31 if t == INT else 63
        return (n, True) if -2 ** b <= n < 2 ** b else (None, False)
    if t in (DBL, FLOAT):
        return (float(v), True) if NUMRE.fullmatch(v.strip()) else (None, False)
    if isinstance(t, DecimalType):
        if not NUMRE.fullmatch(v.strip()):
            return None, False
        q = quant(D(v.strip()), t.scale)
        return (q, True) if fits(q, t) else (None, False)
    if t == BOOL:
        return (v.lower() == "true", True) if v.lower() in ("true", "false") else (None, False)
    if t == DATE:
        r = parse_pat(v, dfmt) if dfmt else (s2date(v) if re.fullmatch(r"\d{4}-\d{2}-\d{2}", v) else None)
        r = r.date() if isinstance(r, datetime.datetime) else r
        return r, r is not None
    if t == TS:
        r = parse_pat(v, dfmt) if dfmt else s2ts(v)
        return r, r is not None
    raise AnalysisException("[UNSUPPORTED_DATA_TYPE_FOR_DATASOURCE] The CSV datasource doesn't support the column of the type \"%s\". SQLSTATE: 0A000" % t.sql())
def jinfer(v):
    if isinstance(v, dict):
        return StructType([StructField(k, jinfer(v[k])) for k in sorted(v)])
    if isinstance(v, list):
        t = NULL
        for x in v:
            t = jmerge(t, jinfer(x))
        return ArrayType(t)
    return infer_py(v)
def jmerge(a, b):
    if a == NULL or a == b:
        return b
    if b == NULL:
        return a
    if is_num(a) and is_num(b):
        return LONG if is_int(a) and is_int(b) else DBL
    if isinstance(a, StructType) and isinstance(b, StructType):
        m = {f.name: f.dataType for f in a.fields}
        for f in b.fields:
            m[f.name] = jmerge(m.get(f.name, NULL), f.dataType)
        return StructType([StructField(k, m[k]) for k in sorted(m)])
    if isinstance(a, ArrayType) and isinstance(b, ArrayType):
        return ArrayType(jmerge(a.elementType, b.elementType))
    return STR
def jclean(t):
    if t == NULL:
        return STR
    if isinstance(t, StructType):
        return StructType([StructField(f.name, jclean(f.dataType)) for f in t.fields])
    return ArrayType(jclean(t.elementType)) if isinstance(t, ArrayType) else t
def jvalue(v, t):
    if v is None:
        return None, True
    if t == STR:
        return (v if isinstance(v, str) else json.dumps(v, separators=(",", ":"), ensure_ascii=False)), True
    if isinstance(t, StructType):
        if not isinstance(v, dict):
            return None, False
        vs = [jvalue(v.get(f.name), f.dataType) for f in t.fields]
        return Row.make(t.names, [x for x, _ in vs]), all(o for _, o in vs)
    if isinstance(t, ArrayType):
        if not isinstance(v, list):
            return None, False
        vs = [jvalue(x, t.elementType) for x in v]
        return [x for x, _ in vs], all(o for _, o in vs)
    if isinstance(v, bool) or t == BOOL:
        return (v, True) if isinstance(v, bool) and t == BOOL else (None, False)
    if isinstance(v, str):
        return csv_value(v, t) if t in (DATE, TS) else (None, False)
    if is_int(t):
        return (v, True) if isinstance(v, int) else (None, False)
    if t in (DBL, FLOAT):
        return (float(v), True) if isinstance(v, (int, float)) else (None, False)
    if isinstance(t, DecimalType) and isinstance(v, (int, float)):
        return quant(D(repr(v)), t.scale), True
    return None, False
def pack(v):
    if v is None or isinstance(v, (bool, int, float, str)):
        return v
    if isinstance(v, (Row, list)):
        return [pack(x) for x in v]
    return to_s(v)
def unpack(v, t):
    if v is None:
        return None
    if isinstance(t, StructType):
        return Row.make(t.names, [unpack(x, f.dataType) for x, f in zip(v, t.fields)])
    if isinstance(t, ArrayType):
        return [unpack(x, t.elementType) for x in v]
    return D(v) if isinstance(t, DecimalType) else s2date(v) if t == DATE else s2ts(v) if t == TS else float(v) if t in (DBL, FLOAT) else v
def tojson(v):
    if isinstance(v, Row):
        return {k: tojson(x) for k, x in zip(v.__fields__, v) if x is not None}
    if isinstance(v, list):
        return [tojson(x) for x in v]
    if isinstance(v, datetime.datetime):
        return v.strftime("%Y-%m-%dT%H:%M:%S.") + "%03dZ" % (v.microsecond // 1000)
    if isinstance(v, datetime.date):
        return v.isoformat()
    return RawNum(to_s(v)) if isinstance(v, D) else v
class RawNum(float):
    def __new__(cls, s):
        o = float.__new__(cls, s)
        o.s = s
        return o
    def __repr__(self):
        return self.s
def pq_text(attrs, rows):
    return "PAR1\n" + json.dumps([[a.name, a.dt.simpleString(), a.nul] for a in attrs]) + "\n" + "".join(json.dumps([pack(v) for v in r], ensure_ascii=False) + "\n" for r in rows) + "PAR1"
def pq_schema(f):
    t = read_file(f)
    if not t.startswith("PAR1\n"):
        raise SparkException("[FAILED_READ_FILE.CANNOT_READ_FILE_FOOTER] Encountered error while reading file %s. Could not read footer. Please ensure that the file is in either ORC or Parquet format. SQLSTATE: KD001" % f)
    ls = t.split("\n")
    return [(n, parse_type(ty)) for n, ty, _ in json.loads(ls[1])], ls[2:-1]
COMMON_OK = {"header", "sep", "delimiter", "inferschema", "nullvalue", "mode", "dateformat", "timestampformat", "columnnameofcorruptrecord", "encoding", "charset", "quote", "multiline", "ignoreleadingwhitespace", "ignoretrailingwhitespace", "compression", "basepath", "mergeschema", "recursivefilelookup"}
def istrue(o, k):
    return str(o.get(k, "false")).lower() == "true"
def csv_line(line, o):
    r = next(csv.reader([line], delimiter=o.get("sep", o.get("delimiter", ",")), quotechar=o.get("quote", '"')), [])
    nv = o.get("nullvalue", "")
    if istrue(o, "ignoreleadingwhitespace"):
        r = [x.lstrip() for x in r]
    if istrue(o, "ignoretrailingwhitespace"):
        r = [x.rstrip() for x in r]
    return [None if x == "" or x == nv else x for x in r]
def scan(sp, paths, fmt, o, schema):
    """Builds a Scan plan. o has lower-case option names."""
    files = []
    for p in paths:
        fs = ls_files(p)
        if fs is None:
            raise AnalysisException("[PATH_NOT_FOUND] Path does not exist: %s. SQLSTATE: 42K03" % norm(p))
        files += fs
    # Hive partition folders become columns
    pnames, pv = [], []
    for f, s, rel in files:
        d = {}
        for seg in rel.split("/")[:-1]:
            k, eq, v = seg.partition("=")
            if eq:
                from urllib.parse import unquote
                d[k] = None if v == "__HIVE_DEFAULT_PARTITION__" else unquote(v)
        pv.append(d)
        pnames += [k for k in d if k not in pnames]
    if any(set(d) != set(pnames) for d in pv):
        raise SparkException("[CONFLICTING_PARTITION_COLUMN_NAMES] Conflicting partition column names detected: some files are inside partition folders and some are not. SQLSTATE: KD009")
    given = {f.name.lower(): f.dataType for f in schema.fields} if schema else {}
    ptypes = [given.get(n.lower()) or infer_str([d[n] for d in pv]) for n in pnames]
    partvals = [tuple(caster(STR, t, True)(d[n]) for n, t in zip(pnames, ptypes)) for d in pv]
    flist = [(f, s) for f, s, _ in files]
    names = [f for f, _ in flist]
    mode = o.get("mode", "PERMISSIVE").upper()
    bad = o.get("columnnameofcorruptrecord", "_corrupt_record")
    def lines_of(f):
        return [l for l in read_file(f).replace("\r\n", "\n").split("\n") if l.strip(" ") != ""]
    def malformed(rec):
        raise SparkException("[MALFORMED_RECORD_IN_PARSING.WITHOUT_SUGGESTION] Malformed records are detected in record parsing: %s. Parse Mode: FAILFAST. To process malformed records as null result, try setting the option 'mode' as 'PERMISSIVE'. SQLSTATE: 22023" % rec)
    if not files and schema is None:
        raise AnalysisException("[UNABLE_TO_INFER_SCHEMA] Unable to infer schema for %s. It must be specified manually. SQLSTATE: 42KD9" % fmt.upper())
    if fmt == "csv":
        if istrue(o, "multiline"):
            lab("multiLine CSV")
        hdr = istrue(o, "header")
        if schema:
            flds = [(f.name, f.dataType) for f in schema.fields if f.name not in pnames]
        else:
            first = next((l for l in map(lines_of, names) if l), None)
            if first is None:
                flds = []
            else:
                h = csv_line(first[0], o)
                cn = [(x if x is not None else "_c%d" % i) for i, x in enumerate(h)] if hdr else ["_c%d" % i for i in range(len(h))]
                low = [c.lower() for c in cn]
                cn = [c + str(i) if low.count(c.lower()) > 1 else c for i, c in enumerate(cn)]
                if istrue(o, "inferschema"):
                    rows = [csv_line(l, o) for f in names for l in lines_of(f)[1 if hdr else 0:]]
                    flds = [(c, infer_str([r[i] for r in rows if i < len(r)], "dateformat" not in o)) for i, c in enumerate(cn)]
                else:
                    flds = [(c, STR) for c in cn]
        data = [f for f in flds if f[0] != bad]
        def load(f):
            for l in lines_of(f)[1 if hdr else 0:]:
                r = csv_line(l, o)
                ok = len(r) == len(data)
                vs = []
                for i, (n, t) in enumerate(data):
                    v, g = csv_value(r[i] if i < len(r) else None, t, o.get("timestampformat" if t == TS else "dateformat"))
                    vs.append(v)
                    ok = ok and g
                if not ok and mode == "FAILFAST":
                    malformed(l)
                if not ok and mode == "DROPMALFORMED":
                    continue
                it = iter(vs)
                yield [(None if ok else l) if n == bad else next(it) for n, t in flds]
    elif fmt == "json":
        ml = istrue(o, "multiline")
        def recs(f):
            if ml:
                try:
                    x = json.loads(read_file(f))
                except ValueError:
                    return [(None, read_file(f))]
                return [(r, json.dumps(r)) for r in (x if isinstance(x, list) else [x])]
            out = []
            for l in lines_of(f):
                try:
                    x = json.loads(l)
                    out += [(r, l) for r in x] if isinstance(x, list) else [(x if isinstance(x, dict) else None, l)]
                except ValueError:
                    out.append((None, l))
            return out
        if schema:
            flds = [(f.name, f.dataType) for f in schema.fields if f.name not in pnames]
        else:
            t, anybad = StructType([]), False
            for f in names:
                for r, _ in recs(f):
                    if r is None:
                        anybad = True
                    else:
                        t = jmerge(t, jinfer(r))
            t = jclean(t)
            flds = [(f.name, f.dataType) for f in t.fields if f.name not in pnames]
            if anybad and mode == "FAILFAST":
                malformed("a line that is not valid JSON")
            if anybad and mode == "PERMISSIVE":
                flds = sorted(flds + [(bad, STR)])
        def load(f):
            for r, l in recs(f):
                ok = r is not None
                vs = []
                for n, t in flds:
                    v, g = (None, True) if n == bad or r is None else jvalue(r.get(n), t)
                    vs.append(v)
                    ok = ok and g
                if not ok and mode == "FAILFAST":
                    malformed(l)
                if not ok and mode == "DROPMALFORMED":
                    continue
                yield [(None if ok else l) if n == bad else v for (n, _), v in zip(flds, vs)]
    else:
        if schema:
            flds = [(f.name, f.dataType) for f in schema.fields if f.name not in pnames]
        elif istrue(o, "mergeschema"):
            flds = []
            for f in names:
                for n, t in pq_schema(f)[0]:
                    if n not in [x for x, _ in flds]:
                        flds.append((n, t))
        else:
            flds = pq_schema(names[0])[0]
        flds = [x for x in flds if x[0] not in pnames]
        def load(f):
            have, ls = pq_schema(f)
            idx = {n: (i, t) for i, (n, t) in enumerate(have)}
            for n, t in flds:
                if n in idx and idx[n][1] != t and not (idx[n][1] == INT and t in (LONG, DBL)):
                    raise SparkException("[FAILED_READ_FILE.PARQUET_COLUMN_DATA_TYPE_MISMATCH] Encountered error while reading file %s. Data type mismatches when reading Parquet column [%s]. Expected Spark type %s, actual Parquet type %s. SQLSTATE: KD001" % (f, n, t.simpleString(), idx[n][1].simpleString()))
            for l in ls:
                r = json.loads(l)
                yield [unpack(r[idx[n][0]], t) if n in idx else None for n, t in flds]
    attrs = [Attr(n, t) for n, t in flds] + [Attr(n, t) for n, t in zip(pnames, ptypes)]
    return Scan(flist, fmt, load, attrs, partvals, len(pnames), norm(paths[0]))

class Reader:
    def __init__(self, sp):
        self.sp, self.o, self.sc, self.fmt = sp, {}, None, "parquet"
    def format(self, f):
        self.fmt = f.lower()
        return self
    def option(self, k, v):
        if k.lower() not in COMMON_OK:
            lab("The read option '%s'" % k)
        self.o[k.lower()] = "true" if v is True else "false" if v is False else v if isinstance(v, str) else str(v)
        return self
    def options(self, **kw):
        for k, v in kw.items():
            self.option(k, v)
        return self
    def schema(self, s):
        if not isinstance(s, (StructType, str)):
            raise PySparkTypeError("[NOT_STR_OR_STRUCT] Argument " + BT + "schema" + BT + " should be a str or structType, got %s." % type(s).__name__)
        self.sc = parse_schema(s)
        return self
    def load(self, path=None, format=None, schema=None, **kw):
        if format:
            self.format(format)
        if schema:
            self.schema(schema)
        self.options(**{k: v for k, v in kw.items() if v is not None})
        if self.fmt not in ("csv", "json", "parquet"):
            lab("The '%s' format" % self.fmt, "Use csv, json or parquet.")
        paths = path if isinstance(path, (list, tuple)) else [path]
        return DataFrame(scan(self.sp, list(paths), self.fmt, self.o, self.sc), self.sp)
    def csv(self, path, schema=None, **kw):
        return self.load(path, "csv", schema, **kw)
    def json(self, path, schema=None, **kw):
        return self.load(path, "json", schema, **kw)
    def parquet(self, *paths, **kw):
        return self.load(list(paths), "parquet", None, **kw)
    def table(self, n):
        return self.sp.table(n)
    def __getattr__(self, k):
        if k.startswith("__"):
            raise AttributeError(k)
        lab("spark.read.%s" % k, "Use csv, json or parquet.")
WN = [0]
def part_name(i, ext, partd):
    import hashlib
    h = hashlib.md5(("w%d" % WN[0]).encode()).hexdigest()
    return "part-%05d-%s-%s-%s-%s-%s%sc000%s" % (i, h[:8], h[8:12], h[12:16], h[16:20], h[20:], "." if partd else "-", ext)
def esc_part(v):
    return "__HIVE_DEFAULT_PARTITION__" if v is None or v == "" else "".join("%%%02X" % ord(c) if c in "\"#%'*/:=?\\\x7f{[]^" or ord(c) < 32 else c for c in to_s(v))
def encode_rows(fmt, attrs, rows, o):
    if fmt == "parquet":
        return pq_text(attrs, rows)
    if fmt == "json":
        return "".join(json.dumps(tojson(Row.make([a.name for a in attrs], r)), separators=(",", ":"), ensure_ascii=False) + "\n" for r in rows)
    sep, nv = o.get("sep", o.get("delimiter", ",")), o.get("nullvalue", "")
    for a in attrs:
        if isinstance(a.dt, (ArrayType, StructType)):
            raise AnalysisException("[UNSUPPORTED_DATA_TYPE_FOR_DATASOURCE] The CSV datasource doesn't support the column " + BT + a.name + BT + " of the type \"%s\". SQLSTATE: 0A000" % a.dt.sql())
    def q(s):
        return '""' if s == "" else '"' + s.replace('"', '\\"') + '"' if any(c in s for c in (sep, '"', "\n", "\r")) or s[0] == "#" else s
    def cell(v):
        return nv if v is None else q(tojson(v) if isinstance(v, datetime.datetime) else to_s(v))
    head = sep.join(q(a.name) for a in attrs) + "\n" if istrue(o, "header") else ""
    return head + "".join(sep.join(cell(v) for v in r) + "\n" for r in rows)
class Writer:
    def __init__(self, df):
        self.df, self.md, self.o, self.pb, self.fmt = df, "error", {}, [], "parquet"
    def mode(self, m):
        if m.lower() not in ("append", "overwrite", "error", "errorifexists", "ignore"):
            raise AnalysisException("[INVALID_SAVE_MODE] The specified save mode \"%s\" is invalid. Valid save modes include \"append\", \"overwrite\", \"ignore\", \"error\", \"errorifexists\", and \"default\". SQLSTATE: 42000" % m)
        self.md = m.lower()
        return self
    def format(self, f):
        self.fmt = f.lower()
        return self
    def option(self, k, v):
        if k.lower() not in ("header", "sep", "delimiter", "nullvalue", "compression", "partitionoverwritemode"):
            lab("The write option '%s'" % k)
        self.o[k.lower()] = "true" if v is True else "false" if v is False else str(v)
        return self
    def options(self, **kw):
        for k, v in kw.items():
            self.option(k, v)
        return self
    def partitionBy(self, *c):
        self.pb = flat(c)
        return self
    def save(self, path=None, format=None, mode=None, partitionBy=None, **kw):
        if format:
            self.format(format)
        if mode:
            self.mode(mode)
        if partitionBy:
            self.partitionBy(partitionBy)
        self.options(**{k: v for k, v in kw.items() if v is not None})
        if self.fmt not in ("csv", "json", "parquet"):
            lab("The '%s' format" % self.fmt, "Use csv, json or parquet.")
        path = norm(path).rstrip("/")
        if path.startswith("s3://") and split_s3(path)[0] not in aws().STATE.buckets:
            raise SparkException("The specified bucket does not exist (Service: S3, Status Code: 404): %s" % split_s3(path)[0])
        p = self.df._p
        names = [a.name for a in p.attrs]
        if len({n.lower() for n in names}) < len(names):
            d = next(n for n in names if [x.lower() for x in names].count(n.lower()) > 1)
            raise AnalysisException("[COLUMN_ALREADY_EXISTS] The column " + BT + d.lower() + BT + " already exists. Choose another name or rename the existing column. SQLSTATE: 42711")
        pi = []
        for c in self.pb:
            if c.lower() not in [n.lower() for n in names]:
                raise AnalysisException("[PARTITION_COLUMN_NOT_FOUND_IN_SCHEMA] Partition column " + BT + c + BT + " not found in schema %s. SQLSTATE: 42000" % self.df.schema.simpleString())
            pi.append([n.lower() for n in names].index(c.lower()))
        if pi and len(pi) == len(names):
            raise AnalysisException("[ALL_PARTITION_COLUMNS_NOT_ALLOWED] Cannot use all columns for partition columns. SQLSTATE: KD005")
        have = ls_files(path)
        if have is not None:
            if self.md in ("error", "errorifexists"):
                raise AnalysisException("[PATH_ALREADY_EXISTS] Path %s already exists. Set mode as \"overwrite\" to overwrite the existing path. SQLSTATE: 42K04" % path)
            if self.md == "ignore":
                return
        if self.md == "overwrite" and any(f == path or f.startswith(path + "/") for s in scans(p) for f, _ in s.files):
            raise AnalysisException("[UNSUPPORTED_OVERWRITE.PATH] Can't overwrite the target that is also being read from. The target path is \"%s\". SQLSTATE: 42902" % path)
        parts = self.df._run()
        WN[0] += 1
        ext = {"csv": ".csv", "json": ".json", "parquet": ".snappy.parquet"}[self.fmt]
        keep = [i for i in range(len(names)) if i not in pi]
        at = [p.attrs[i] for i in keep]
        out = []
        for n, rows in enumerate(parts):
            if pi:
                d = {}
                for r in rows:
                    d.setdefault("/".join("%s=%s" % (names[i], esc_part(r[i])) for i in pi), []).append(tuple(r[i] for i in keep))
                out += [(k + "/", part_name(n, ext, True), v) for k, v in sorted(d.items())]
            elif rows:
                out.append(("", part_name(n, ext, False), rows))
        if not out and not pi:
            out.append(("", part_name(0, ext, False), []))
        texts = [(sub, nm, encode_rows(self.fmt, at, rows, self.o)) for sub, nm, rows in out]
        if self.md == "overwrite":
            dyn = self.o.get("partitionoverwritemode", ST.conf.get("spark.sql.sources.partitionOverwriteMode", "static")).lower() == "dynamic"
            if dyn and pi:
                for sub in {s for s, _, _ in texts}:
                    rm_tree(path + "/" + sub.rstrip("/"))
            else:
                rm_tree(path)
        for sub, nm, t in texts:
            write_file(path + "/" + sub + nm, t)
        write_file(path + "/_SUCCESS", "")
    def parquet(self, path, mode=None, partitionBy=None, **kw):
        self.save(path, "parquet", mode, partitionBy, **kw)
    def csv(self, path, mode=None, **kw):
        self.save(path, "csv", mode, None, **kw)
    def json(self, path, mode=None, **kw):
        self.save(path, "json", mode, None, **kw)
    def __getattr__(self, k):
        if k.startswith("__"):
            raise AttributeError(k)
        lab("df.write.%s" % k, "Use mode, option, partitionBy and csv, json or parquet.")

# ---------------------------------------------------------------- session
BAD_CONF = {"spark.sql.casesensitive", "spark.sql.legacy.timeparserpolicy", "spark.sql.crossjoin.enabled"}
class Conf:
    def set(self, k, v):
        v = "true" if v is True else "false" if v is False else str(v)
        if k.lower() in BAD_CONF or k.startswith("spark.sql.legacy"):
            lab("The setting %s" % k)
        ST.conf[k] = v
    DEF = {"spark.sql.shuffle.partitions": "200", "spark.sql.adaptive.enabled": "true", "spark.sql.adaptive.coalescePartitions.enabled": "true", "spark.sql.adaptive.skewJoin.enabled": "true", "spark.sql.ansi.enabled": "true", "spark.sql.autoBroadcastJoinThreshold": "10485760b", "spark.sql.sources.partitionOverwriteMode": "STATIC", "spark.sql.files.maxPartitionBytes": "134217728b"}
    def get(self, k, default=None):
        v = ST.conf.get(k, self.DEF.get(k, default))
        if v is None:
            raise SparkRuntimeException("[SQL_CONF_NOT_FOUND] The SQL config \"%s\" cannot be found. Please verify that the config exists. SQLSTATE: 42K0I" % k)
        return v
    def unset(self, k):
        ST.conf.pop(k, None)
class SparkContext:
    version = VERSION
    applicationId = "local-1795485600000"
    def __init__(self, master=None, appName=None, conf=None):
        self._m = master or ST.conf.get("spark.master", "local[4]")
        self.appName = appName or ST.conf.get("spark.app.name", "pyspark-shell")
    @staticmethod
    def getOrCreate(conf=None):
        return Builder().getOrCreate().sparkContext
    @property
    def master(self):
        return self._m
    @property
    def defaultParallelism(self):
        m = re.fullmatch(r"local\[(\d+)\]", self._m)
        return int(m.group(1)) if m else 1 if self._m == "local" else 4
    def setLogLevel(self, l):
        pass
    def stop(self):
        pass
    def __getattr__(self, k):
        if k.startswith("__"):
            raise AttributeError(k)
        lab("SparkContext.%s" % k, "This lab teaches DataFrames, not raw RDDs.")
class SparkSession:
    version = VERSION
    def __init__(self):
        self.conf = Conf()
        self.sparkContext = SparkContext()
    @property
    def read(self):
        return Reader(self)
    def createDataFrame(self, data, schema=None, samplingRatio=None, verifySchema=True):
        if isinstance(data, DataFrame):
            raise PySparkTypeError("data is already a DataFrame")
        if type(data).__name__ == "DataFrame":
            lab("createDataFrame from pandas")
        data = list(data)
        names = None
        if isinstance(schema, str):
            schema = parse_schema(schema)
        if isinstance(schema, (list, tuple)):
            names, schema = list(schema), None
        rows = []
        if schema is None:
            if not data:
                raise PySparkValueError("[CANNOT_INFER_EMPTY_SCHEMA] Can not infer schema from an empty dataset. Pass a schema, like 'order_id INT, city STRING'.")
            if names is None:
                names = []
                for r in data:
                    ks = list(r) if isinstance(r, dict) else r.__dict__.get("__fields__", ["_%d" % (i + 1) for i in range(len(r))]) if isinstance(r, Row) else ["_%d" % (i + 1) for i in range(len(r))] if isinstance(r, (tuple, list)) else None
                    if ks is None:
                        raise PySparkTypeError("[CANNOT_INFER_SCHEMA_FOR_TYPE] Can not infer schema for type: " + BT + type(r).__name__ + BT + ". Each row must be a tuple, list, dict or Row: [(1,), (2,)].")
                    names += [k for k in ks if k not in names]
            for r in data:
                if not isinstance(r, (tuple, list, dict)):
                    raise PySparkTypeError("[CANNOT_INFER_SCHEMA_FOR_TYPE] Can not infer schema for type: " + BT + type(r).__name__ + BT + ". Each row must be a tuple, list, dict or Row: [(1,), (2,)].")
                if not isinstance(r, dict) and len(r) != len(names):
                    raise PySparkValueError("[LENGTH_SHOULD_BE_THE_SAME] A row has %d values but there are %d column names." % (len(r), len(names)))
            get = [[r.get(n) for n in names] if isinstance(r, dict) else list(r) for r in data]
            fs = []
            for i, n in enumerate(names):
                t = NULL
                for r in get:
                    t = merge_py(t, infer_py(r[i]))
                if t == NULL:
                    raise PySparkValueError("[CANNOT_DETERMINE_TYPE] Some of types cannot be determined after inferring (column '%s' is always None). Pass a schema." % n)
                fs.append(StructField(n, t))
            schema = StructType(fs)
            data = [[to_s(v) if f.dataType.name == "string" and isinstance(v, (int, float)) else v for v, f in zip(r, fs)] for r in get]
        for r in data:
            vals = [r.get(f.name) for f in schema.fields] if isinstance(r, dict) else list(r) if isinstance(r, (tuple, list)) else None
            if vals is None:
                raise PySparkTypeError("[CANNOT_ACCEPT_OBJECT_IN_TYPE] " + BT + "StructType" + BT + " can not accept object " + BT + repr(r) + BT + " in type " + BT + type(r).__name__ + BT + ".")
            if len(vals) != len(schema.fields):
                raise PySparkValueError("[FIELD_STRUCT_LENGTH_MISMATCH] Length of object (%d) does not match with length of fields (%d)." % (len(vals), len(schema.fields)))
            rows.append(tuple(verify(v, f.dataType, f.nullable, f.name) for v, f in zip(vals, schema.fields)))
        return DataFrame(Local([Attr(f.name, f.dataType, f.nullable) for f in schema.fields], rows, self.sparkContext.defaultParallelism), self)
    def range(self, start, end=None, step=1, numPartitions=None):
        if end is None:
            start, end = 0, start
        return DataFrame(Local([Attr("id", LONG, False)], [(i,) for i in range(start, end, step)], numPartitions or self.sparkContext.defaultParallelism), self)
    def table(self, n):
        n = n.replace(BT, "")
        if n.lower() in ST.views:
            return ST.views[n.lower()]
        db, _, t = n.rpartition(".")
        tb = ST.catalog.get((db or "default").lower(), {}).get("tables", {}).get(t.lower())
        if tb is None:
            raise AnalysisException("[TABLE_OR_VIEW_NOT_FOUND] The table or view %s cannot be found. Verify the spelling and correctness of the schema and catalog. SQLSTATE: 42P01" % ".".join(BT + x + BT for x in n.split(".")))
        return catalog_df(self, tb)
    def sql(self, q, *a, **k):
        if a or k:
            lab("spark.sql with parameters")
        return Sql(q).select(self)
    def stop(self):
        ST.session = None
    @property
    def catalog(self):
        lab("spark.catalog")
    def newSession(self):
        lab("newSession")
    def __getattr__(self, k):
        if k.startswith("__"):
            raise AttributeError(k)
        lab("SparkSession.%s" % k)
def catalog_df(sp, tb):
    cl = tb["Parameters"].get("classification", "csv")
    o = {}
    if cl == "csv":
        o = {"sep": tb["StorageDescriptor"]["SerdeInfo"]["Parameters"].get("field.delim", ","), "header": "true" if tb["Parameters"].get("skip.header.line.count") == "1" else "false"}
    sc = StructType([StructField(c["Name"], parse_type(c["Type"])) for c in tb["StorageDescriptor"]["Columns"] + tb.get("PartitionKeys", [])])
    return DataFrame(scan(sp, [tb["StorageDescriptor"]["Location"]], cl, o, sc), sp)
class Builder:
    def __init__(self):
        self.o = {}
    def appName(self, n):
        self.o["spark.app.name"] = n
        return self
    def master(self, m):
        self.o["spark.master"] = m
        return self
    def config(self, key=None, value=None, conf=None, map=None):
        if isinstance(key, SparkConf):
            conf, key = key, None
        for k, v in list((map or {}).items()) + list(conf.o.items() if conf else []) + ([(key, value)] if key else []):
            self.o[k] = v
        return self
    def enableHiveSupport(self):
        return self
    def getOrCreate(self):
        for k, v in self.o.items():
            Conf().set(k, v)
        if ST.session is None:
            ST.session = SparkSession()
        return ST.session
    def __getattr__(self, k):
        if k.startswith("__"):
            raise AttributeError(k)
        lab("SparkSession.builder.%s" % k)
class SparkConf:
    def __init__(self, *a):
        self.o = {}
    def set(self, k, v):
        self.o[k] = v
        return self
    def setAppName(self, n): return self.set("spark.app.name", n)
    def setMaster(self, n): return self.set("spark.master", n)
class _B:
    def __get__(self, o, c):
        return Builder()
SparkSession.builder = _B()
SparkSession.Builder = Builder
SparkSession.getActiveSession = staticmethod(lambda: ST.session)
class StorageLevel:
    MEMORY_ONLY, MEMORY_AND_DISK, DISK_ONLY = "MEMORY_ONLY", "MEMORY_AND_DISK", "DISK_ONLY"

def module(name, **d):
    m = types.ModuleType(name)
    m.__dict__.update(d)
    if name != "pyspark.sql.functions":
        def miss(n):
            if n.startswith("__"):
                raise AttributeError(n)
            raise NotInThisLab("%s.%s is not in this practice lab (or the name is misspelled)." % (name, n))
        m.__getattr__ = miss
    sys.modules[name] = m
    if "." in name:
        par, _, ch = name.rpartition(".")
        setattr(sys.modules[par], ch, m)
    return m
TNAMES = dict(DataType=DataType, StringType=StringType, BooleanType=BooleanType, IntegerType=IntegerType, LongType=LongType, FloatType=FloatType, DoubleType=DoubleType, DateType=DateType, TimestampType=TimestampType, NullType=NullType, DecimalType=DecimalType, ArrayType=ArrayType, StructType=StructType, StructField=StructField, Row=Row)
ENAMES = dict(PySparkException=PySparkException, AnalysisException=AnalysisException, ParseException=ParseException, PySparkTypeError=PySparkTypeError, PySparkValueError=PySparkValueError, PySparkAttributeError=PySparkAttributeError, SparkRuntimeException=SparkRuntimeException, NumberFormatException=NumberFormatException, DateTimeException=DateTimeException, ArithmeticException=ArithmeticException)
def install():
    ps = module("pyspark", SparkContext=SparkContext, SparkConf=SparkConf, StorageLevel=StorageLevel, Row=Row, __version__=VERSION)
    ps.__path__ = []
    sq = module("pyspark.sql", SparkSession=SparkSession, DataFrame=DataFrame, Column=Column, Row=Row, Window=Window, WindowSpec=WindowSpec, GroupedData=GroupedData)
    sq.__path__ = []
    sys.modules["pyspark.sql.functions"] = F
    sq.functions = F
    ty = module("pyspark.sql.types", **TNAMES)
    ty.__all__ = list(TNAMES)
    module("pyspark.sql.window", Window=Window, WindowSpec=WindowSpec)
    module("pyspark.sql.session", SparkSession=SparkSession)
    module("pyspark.sql.dataframe", DataFrame=DataFrame)
    module("pyspark.sql.column", Column=Column)
    module("pyspark.sql.utils", **ENAMES)
    module("pyspark.errors", **ENAMES)
    module("pyspark.context", SparkContext=SparkContext)
    module("pyspark.conf", SparkConf=SparkConf)
    module("pyspark.storagelevel", StorageLevel=StorageLevel)

# ================================================================ AWS Glue look-alike
class GlueArgumentError(Exception):
    pass
GlueArgumentError.__module__ = "awsglue.utils"
def G():
    if ST.glue is None:
        ST.glue = {"cfg": {}, "marks": {}, "pending": {}, "job": None, "init": False, "on": False, "commits": 0, "run": 1, "crawlers": {}, "jobs": {}, "triggers": {}, "runs": [], "vclock": 0.0, "sleeps": 0}
    return ST.glue
def glue_reset(cfg):
    """Called once per 'Run' click, after ST.reset()."""
    g = G()
    cfg = cfg or {}
    g["cfg"] = cfg
    for db, tabs in (cfg.get("databases") or {}).items():
        ST.catalog[db.lower()] = {"tables": {}, "Name": db}
        for n, t in tabs.items():
            ST.catalog[db.lower()]["tables"][n.lower()] = mk_table(db, n, t["location"], t.get("format", "csv"), t["columns"], t.get("partitionKeys") or [], t.get("header", True), t.get("sep", ","))
    for n, j in (cfg.get("jobs") or {}).items():
        g["jobs"][n] = {"Name": n, "outcomes": list(j.get("outcomes") or ["SUCCEEDED"]), "error": j.get("error"), "seconds": j.get("seconds", 300), "WorkerType": j.get("workerType", "G.1X"), "NumberOfWorkers": j.get("workers", 10), "Role": "GlueJobRole", "Command": {"Name": "glueetl", "ScriptLocation": "s3://scripts/%s.py" % n, "PythonVersion": "3"}, "DefaultArguments": {}, "GlueVersion": "6.0", "ExecutionProperty": {"MaxConcurrentRuns": 1}, "MaxRetries": 0, "Timeout": 2880, "ExecutionClass": "STANDARD"}
def run_total():
    return 1 + len(G()["cfg"].get("runs") or [])
def start_run(i):
    """Prepares job run number i (0 is the first). Later runs keep S3, the catalog and the bookmarks."""
    g = G()
    r = {} if i == 0 else g["cfg"]["runs"][i - 1]
    if i:
        ST.session, ST.conf, ST.views = None, {}, {}
        for b, os_ in (r.get("arrivals") or {}).items():
            for k, t in os_.items():
                aws().STATE._put(b, k, t.encode("utf-8"), "binary/octet-stream", {}, "STANDARD")
        print("=== Job run %d%s ===" % (i + 1, " (%s)" % r["label"] if r.get("label") else ""))
    g.update(job=None, init=False, on=False, pending={}, run=i + 1)
    a = dict(g["cfg"].get("args") or {}, **(r.get("args") or {}))
    sys.argv = ["main.py"] + [x for k, v in a.items() for x in ("--" + k, str(v))]
def run_failed(e):
    """True when this run was allowed to fail (the lab prints the failure and goes on to the next run)."""
    g = G()
    i = g["run"] - 1
    r = g["cfg"] if i == 0 else g["cfg"]["runs"][i - 1]
    if not r.get("mayFail"):
        return False
    print("Job run %d FAILED: %s: %s" % (i + 1, type(e).__name__, str(e).splitlines()[0] if str(e) else ""))
    return True

def getResolvedOptions(args, options):
    d, i, a = {}, 0, list(args[1:])
    while i < len(a):
        if a[i].startswith("--"):
            k, eq, v = a[i][2:].partition("=")
            if eq:
                d[k] = v
            elif i + 1 < len(a) and not a[i + 1].startswith("--"):
                d[k] = a[i + 1]
                i += 1
            else:
                d[k] = None
        i += 1
    for o in options:
        if o.replace("-", "_") in ("job_bookmark_option", "JOB_ID", "JOB_RUN_ID"):
            raise GlueArgumentError("argument --%s: this name is reserved by Glue" % o)
    miss = ["--" + o for o in options if d.get(o) is None]
    if miss:
        raise GlueArgumentError("main.py: error: the following arguments are required: " + ", ".join(miss))
    out = {o: d[o] for o in options}
    out["job_bookmark_option"] = d.get("job-bookmark-option", "job-bookmark-disable")
    out["JOB_RUN_ID"] = "jr_%04d" % G()["run"]
    return out

class Job:
    def __init__(self, glue_context):
        if not isinstance(glue_context, GlueContext):
            raise TypeError("Job(...) needs the GlueContext, got %s" % type(glue_context).__name__)
    def init(self, job_name, args={}):
        g = G()
        opt = args.get("job_bookmark_option") or getResolvedOptions(sys.argv, [])["job_bookmark_option"]
        if opt not in ("job-bookmark-enable", "job-bookmark-disable"):
            lab("The bookmark option '%s'" % opt, "Use job-bookmark-enable or job-bookmark-disable.")
        g.update(job=job_name, init=True, on=opt == "job-bookmark-enable")
    def commit(self):
        g = G()
        if not g["init"]:
            raise RuntimeError("job.commit() was called before job.init(...)")
        for ctx, fs in g["pending"].items():
            g["marks"].setdefault((g["job"], ctx), {}).update(fs)
        g["pending"] = {}
        g["commits"] += 1

GNAMES = {"bigint": "long", "integer": "int", "tinyint": "byte", "bool": "boolean"}
def gname(t):
    if isinstance(t, DecimalType):
        return "decimal"
    return "null" if t == NULL else {"integer": "int"}.get(t.name, t.name)
def gparse(s):
    try:
        return parse_type({"long": "bigint"}.get(s, s))
    except PySparkException:
        raise ValueError("Unknown type '%s'. Use names like string, int, long, double, date, timestamp, decimal(10,2)." % s)
def ginfer(v):
    if isinstance(v, bool) or not isinstance(v, (int, dict, list)):
        return infer_py(v)
    if isinstance(v, int):
        return INT if -2 ** 31 <= v < 2 ** 31 else LONG
    if isinstance(v, dict):
        return StructType([StructField(k, ginfer(x)) for k, x in v.items()])
    t = NULL
    for x in v:
        t = jmerge(t, ginfer(x))
    return ArrayType(t)
def gval(v):
    t = ginfer(v)
    return (t, jvalue(v, t)[0] if isinstance(v, (dict, list)) else v)
def plain(v):
    if isinstance(v, Row):
        return {k: plain(x) for k, x in zip(v.__fields__, v)}
    if isinstance(v, list):
        return [plain(x) for x in v]
    return v
class DynamicRecord(dict):
    """What Filter and Map functions receive: a dict of plain values."""
def gcast(v, src, dst, what):
    """Cast used by resolveChoice: text that does not fit becomes null (as the AWS guide shows)."""
    if v is None:
        return None
    if isinstance(src, (StructType, ArrayType)) or isinstance(dst, (StructType, ArrayType)):
        lab("Casting %s to %s in a DynamicFrame" % (gname(src), gname(dst)))
    if src == STR and is_int(dst) and re.fullmatch(r"\s*[+-]?\d*\.\d*\s*", v) and re.search(r"\d", v):
        lab("Casting the text '%s' to %s in a DynamicFrame" % (v, gname(dst)), "Cast it to double first.")
    return caster(src, dst, False)(v)
def split_path(p):
    p = p.strip()
    if p.startswith(BT) and p.endswith(BT) and p.count(BT) == 2:
        return [p[1:-1]]
    return p.split(".")
class DynamicFrame:
    def __init__(self, parts, glue_ctx, name=""):
        if not isinstance(parts, list):
            lab("Building DynamicFrame(...) directly", "Use DynamicFrame.fromDF(df, glueContext, 'name').")
        self._parts, self.glue_ctx, self.name = parts, glue_ctx, name
    def _new(self, parts):
        return DynamicFrame(parts, self.glue_ctx, self.name)
    def _recs(self):
        return [r for p in self._parts for r in p]
    def _map(self, f):
        return self._new([[f(r) for r in p] for p in self._parts])
    def _types(self):
        """Ordered {field: [types seen]}: two or more real types is a choice."""
        d = {}
        for r in self._recs():
            for k, (t, _) in r.items():
                l = d.setdefault(k, [])
                if t == NULL or t in l:
                    continue
                m = next((i for i, x in enumerate(l) if isinstance(x, (StructType, ArrayType)) and type(x) is type(t)), None)
                if m is None:
                    l.append(t)
                else:
                    l[m] = jmerge(l[m], t)
        return {k: sorted(l, key=gname) for k, l in d.items()}
    @staticmethod
    def fromDF(dataframe, glue_ctx, name):
        if not isinstance(dataframe, DataFrame):
            raise TypeError("fromDF needs a Spark DataFrame, got %s" % type(dataframe).__name__)
        at = [(a.name, a.dt) for a in dataframe._p.attrs]
        return DynamicFrame([[{n: ((t if v is not None else t), v) for (n, t), v in zip(at, r)} for r in p] for p in dataframe._run()], glue_ctx, name)
    def toDF(self, options=None):
        if options:
            lab("toDF(options)", "Use resolveChoice first, then toDF().")
        fs, conv = [], []
        for n, ts in self._types().items():
            if len(ts) > 1:
                t = StructType([StructField(gname(x), x) for x in ts])
                conv.append((n, t, True))
            else:
                t = ts[0] if ts else STR
                conv.append((n, t, False))
            fs.append(Attr(n, t))
        def row(r):
            out = []
            for n, t, ch in conv:
                ty, v = r.get(n, (NULL, None))
                if v is not None and ch:
                    v = Row.make(t.names, [v if gname(ty) == x else None for x in t.names])
                elif v is not None and isinstance(t, (StructType, ArrayType)) and ty != t:
                    v = jvalue(json.loads(json.dumps(plain(v), default=str)), t)[0]
                out.append(v)
            return tuple(out)
        sp = self.glue_ctx.spark_session
        l = _Ready(fs, [[row(r) for r in p] for p in self._parts] or [[]])
        return DataFrame(l, sp)
    def count(self):
        return len(self._recs())
    def getNumPartitions(self):
        return len(self._parts)
    def show(self, num_rows=20):
        for r in self._recs()[:num_rows]:
            print(json.dumps({k: (plain(v) if not isinstance(v, (datetime.date, D)) else to_s(v)) for k, (t, v) in r.items()}, ensure_ascii=False, default=to_s))
        print()
    def printSchema(self):
        def lines(n, ts, pre):
            if len(ts) > 1:
                out = ["%s|-- %s: choice" % (pre, n)]
                for t in ts:
                    out.append("%s|    |-- %s" % (pre, gname(t)))
                return out
            t = ts[0] if ts else NULL
            out = ["%s|-- %s: %s" % (pre, n, t.simpleString() if isinstance(t, DecimalType) else gname(t))]
            if isinstance(t, StructType):
                for f in t.fields:
                    out += lines(f.name, [f.dataType], pre + "|    ")
            if isinstance(t, ArrayType):
                out += lines("element", [t.elementType], pre + "|    ")
            return out
        print("\n".join(["root"] + [x for n, ts in self._types().items() for x in lines(n, ts, "")]) + "\n")
    # ---- transforms
    def apply_mapping(self, mappings, case_sensitive=False, transformation_ctx="", info="", stageThreshold=0, totalThreshold=0):
        ms = []
        for m in mappings:
            if len(m) != 4:
                raise ValueError("Each mapping needs 4 parts: (source column, source type, target column, target type). Got %r" % (m,))
            s, st, t, tt = m
            if len(split_path(t)) > 1:
                lab("A nested target name in ApplyMapping ('%s')" % t)
            ms.append((split_path(s), gparse(st), split_path(t)[0], gparse(tt)))
        names = {}
        def get(r, pth):
            for k in r:
                if k == pth[0] or not case_sensitive and k.lower() == pth[0].lower():
                    ty, v = r[k]
                    for q_ in pth[1:]:
                        if not isinstance(ty, StructType):
                            return None
                        i = [x.lower() for x in ty.names].index(q_.lower()) if q_.lower() in [x.lower() for x in ty.names] else None
                        if i is None:
                            return None
                        ty, v = ty.fields[i].dataType, None if v is None else v[i]
                    return ty, v
            return None
        def f(r):
            out = {}
            for pth, st, t, tt in ms:
                g = get(r, pth)
                if g is None:
                    continue
                ty, v = g
                if v is not None and ty != st and not (is_int(ty) and is_int(st)):
                    lab("ApplyMapping where '%s' is declared %s but the data holds %s" % (".".join(pth), gname(st), gname(ty)), "Check printSchema(); fix a choice column with resolveChoice first.")
                w = gcast(v, ty, tt, t) if ty != tt else v
                if v is not None and w is None:
                    lab("ApplyMapping on a value that cannot become %s ('%s' in %s)" % (gname(tt), to_s(v), ".".join(pth)), "Clean the column first, or use resolveChoice.")
                out[t] = (tt, w)
            return out
        return self._map(f)
    def resolveChoice(self, specs=None, choice="", database=None, table_name=None, transformation_ctx="", info="", stageThreshold=0, totalThreshold=0, catalog_id=None):
        if specs and choice:
            raise ValueError("specs and choice cannot both be set. Use one of them.")
        if not specs and not choice:
            raise ValueError("resolveChoice needs specs=[(column, action)] or choice='action'.")
        types_ = self._types()
        if choice == "match_catalog":
            tb = find_table(database, table_name, "resolveChoice")
            want = {c["Name"]: c["Type"] for c in tb["StorageDescriptor"]["Columns"]}
            specs = [(n, "cast:" + want[n.lower()]) for n, ts in types_.items() if n.lower() in want]
        elif choice:
            specs = [(n, choice) for n, ts in types_.items() if len(ts) > 1]
        out = self
        for pth, act in specs:
            if len(split_path(pth)) > 1 or "[]" in pth:
                lab("resolveChoice on a nested path ('%s')" % pth)
            n = split_path(pth)[0]
            if n not in types_:
                continue
            a, _, ty = act.partition(":")
            ts = types_[n]
            if a == "cast" and ty:
                d = gparse(ty)
                g = lambda r, n=n, d=d: {k: ((d, gcast(tv[1], tv[0], d, n)) if k == n else tv) for k, tv in r.items()}
            elif a == "project" and ty:
                d = gparse(ty)
                g = lambda r, n=n, d=d: {k: ((d, tv[1] if tv[0] == d else None) if k == n else tv) for k, tv in r.items()}
            elif a == "make_cols":
                if len(ts) < 2:
                    continue
                def g(r, n=n, ts=ts):
                    o = {}
                    for k, tv in r.items():
                        if k == n:
                            o.update({"%s_%s" % (n, gname(x)): (x, tv[1] if tv[0] == x else None) for x in ts})
                        else:
                            o[k] = tv
                    return o
            elif a == "make_struct":
                if len(ts) < 2:
                    continue
                st = StructType([StructField(gname(x), x) for x in ts])
                g = lambda r, n=n, st=st: {k: ((st, None if tv[1] is None else Row.make(st.names, [tv[1] if gname(tv[0]) == x else None for x in st.names])) if k == n else tv) for k, tv in r.items()}
            else:
                raise ValueError("Unknown resolveChoice action '%s'. Use cast:type, project:type, make_cols or make_struct." % act)
            out = out._map(g)
        return out
    def _known(self, paths, what):
        for p in paths:
            if len(split_path(p)) > 1:
                lab("%s with a nested path ('%s')" % (what, p))
        return {split_path(p)[0] for p in paths}
    def drop_fields(self, paths, transformation_ctx="", **k):
        s = self._known(paths, "drop_fields")
        return self._map(lambda r: {k: v for k, v in r.items() if k not in s})
    def select_fields(self, paths, transformation_ctx="", **k):
        s = self._known(paths, "select_fields")
        return self._map(lambda r: {k: v for k, v in r.items() if k in s})
    def rename_field(self, oldName, newName, transformation_ctx="", **k):
        self._known([oldName, newName], "rename_field")
        return self._map(lambda r: {(newName if k == oldName else k): v for k, v in r.items()})
    def filter(self, f, transformation_ctx="", **k):
        return self._new([[r for r in p if f(DynamicRecord({k: plain(v) for k, (t, v) in r.items()}))] for p in self._parts])
    def map(self, f, transformation_ctx="", preservesPartitioning=False, **k):
        def g(r):
            d = f(DynamicRecord({k: plain(v) for k, (t, v) in r.items()}))
            if not isinstance(d, dict):
                raise TypeError("The function given to map must return the record, got %s. Did you forget 'return rec'?" % type(d).__name__)
            return {k: ((r[k][0], r[k][1]) if k in r and plain(r[k][1]) == v and type(plain(r[k][1])) is type(v) else gval(v)) for k, v in d.items()}
        return self._map(g)
    def join(self, paths1, paths2, frame2, transformation_ctx="", **k):
        a, b = [split_path(p)[0] for p in paths1], [split_path(p)[0] for p in paths2]
        d = {}
        for r in frame2._recs():
            key = tuple(plain(r.get(x, (0, None))[1]) for x in b)
            if None not in key:
                d.setdefault(key, []).append(r)
        out = []
        for r in self._recs():
            for s in d.get(tuple(plain(r.get(x, (0, None))[1]) for x in a), []):
                o = dict(r)
                for k, v in s.items():
                    o["." + k if k in o else k] = v
                out.append(o)
        return self._new([out])
    def repartition(self, n, **k):
        rs = self._recs()
        return self._new([rs[i::n] for i in range(n)])
    def coalesce(self, n, **k):
        ps = self._parts
        m = min(n, len(ps)) or 1
        return self._new([[r for p in ps[len(ps) * i // m:len(ps) * (i + 1) // m] for r in p] for i in range(m)])
    def __getattr__(self, k):
        if k.startswith("__"):
            raise AttributeError(k)
        if k in ("select", "withColumn", "where", "groupBy", "write", "columns", "orderBy", "createOrReplaceTempView", "dropDuplicates", "na", "agg", "drop"):
            raise AttributeError("'DynamicFrame' object has no attribute '%s'. That is a DataFrame method: call .toDF() first." % k)
        lab("DynamicFrame.%s" % k)
class _Ready(Plan):
    """A finished table (used by toDF)."""
    def __init__(self, attrs, ps):
        self.attrs, self.ps = attrs, ps
    def compute(self, prune=()):
        return [list(p) for p in self.ps]
    def size(self):
        return None
    def phys(self):
        return [(0, "Scan ExistingRDD[%s]" % ",".join("%s#%d" % (a.name, a.id) for a in self.attrs))]

def T_(nm, f):
    c = type(nm, (), {})
    c.apply = staticmethod(f)
    return c
TRANS = {
    "ApplyMapping": T_("ApplyMapping", lambda frame, mappings, case_sensitive=False, transformation_ctx="", **k: frame.apply_mapping(mappings, case_sensitive)),
    "ResolveChoice": T_("ResolveChoice", lambda frame, specs=None, choice="", transformation_ctx="", **k: frame.resolveChoice(specs, choice, **k)),
    "DropFields": T_("DropFields", lambda frame, paths, transformation_ctx="", **k: frame.drop_fields(paths)),
    "SelectFields": T_("SelectFields", lambda frame, paths, transformation_ctx="", **k: frame.select_fields(paths)),
    "RenameField": T_("RenameField", lambda frame, old_name, new_name, transformation_ctx="", **k: frame.rename_field(old_name, new_name)),
    "Filter": T_("Filter", lambda frame, f, transformation_ctx="", **k: frame.filter(f)),
    "Map": T_("Map", lambda frame, f, transformation_ctx="", **k: frame.map(f)),
    "Join": T_("Join", lambda frame1, frame2, keys1, keys2, transformation_ctx="": frame1.join(keys1, keys2, frame2)),
}

def find_table(db, name, op):
    A = aws()
    if db is None or db.lower() not in ST.catalog:
        A._err("EntityNotFoundException", "Database %s not found." % db, op)
    t = ST.catalog[db.lower()]["tables"].get((name or "").lower())
    if t is None:
        A._err("EntityNotFoundException", "Entity Not Found: table %s.%s" % (db, name), op)
    return t
class GlueContext:
    def __init__(self, sparkContext):
        if not isinstance(sparkContext, SparkContext):
            raise TypeError("GlueContext(...) needs a SparkContext, got %s" % type(sparkContext).__name__)
        self.spark_session = Builder().getOrCreate()
        self.create_dynamic_frame = _Read(self)
        self.write_dynamic_frame = _Write(self)
    def create_dynamic_frame_from_catalog(self, database, table_name, redshift_tmp_dir="", transformation_ctx="", push_down_predicate="", additional_options={}, catalog_id=None, **k):
        return self.create_dynamic_frame.from_catalog(database, table_name, redshift_tmp_dir, transformation_ctx, push_down_predicate, additional_options)
    def create_dynamic_frame_from_options(self, connection_type, connection_options={}, format=None, format_options={}, transformation_ctx="", **k):
        return self.create_dynamic_frame.from_options(connection_type, connection_options, format, format_options, transformation_ctx)
    def write_dynamic_frame_from_options(self, frame, connection_type, connection_options={}, format=None, format_options={}, transformation_ctx=""):
        return self.write_dynamic_frame.from_options(frame, connection_type, connection_options, format, format_options, transformation_ctx)
    def __getattr__(self, k):
        if k.startswith("__"):
            raise AttributeError(k)
        lab("GlueContext.%s" % k)
def glue_files(paths, ctx):
    """Files to read, after the job bookmark removed the ones already done."""
    out = []
    for p in paths:
        if not norm(p).startswith("s3://"):
            raise ValueError("connection_type 's3' needs a path like s3://bucket/folder/, got '%s'" % p)
        fs = ls_files(p)
        if fs is None and not split_s3(norm(p))[1].strip("/") == "":
            raise AnalysisException("[PATH_NOT_FOUND] Path does not exist: %s. SQLSTATE: 42K03" % norm(p))
        out += [f for f in fs or [] if f[1] > 0]
    g = G()
    if g["init"] and g["on"] and ctx:
        done = g["marks"].get((g["job"], ctx), {})
        when = {f[0]: aws().STATE.latest(*split_s3(f[0]))["modified"] for f in out}
        out = [f for f in out if f[0] not in done or when[f[0]] > done[f[0]]]
        g["pending"].setdefault(ctx, {}).update({f[0]: when[f[0]] for f in out})
    return out
def part_keys(rel):
    from urllib.parse import unquote
    return [(s.partition("=")[0], unquote(s.partition("=")[2])) for s in rel.split("/")[:-1] if "=" in s]
class _Read:
    def __init__(self, gc):
        self.gc = gc
    def from_options(self, connection_type, connection_options={}, format=None, format_options={}, transformation_ctx="", **k):
        if connection_type != "s3":
            lab("connection_type '%s'" % connection_type, "Only 's3' is simulated.")
        for o in connection_options:
            if o not in ("paths", "recurse"):
                lab("The connection option '%s'" % o, "Use {'paths': [...], 'recurse': True}.")
        paths = connection_options.get("paths")
        if not isinstance(paths, list):
            raise ValueError("connection_options needs 'paths' with a list: {'paths': ['s3://bucket/folder/']}")
        fs = glue_files(paths, transformation_ctx)
        if not str(connection_options.get("recurse", False)).lower() == "true":
            fs = [f for f in fs if "/" not in f[2]]
        return DynamicFrame([self._load(f, format, format_options or {}) for f in fs], self.gc)
    def _load(self, f, fmt, fo):
        path, _, rel = f
        pk = {k: (STR, v) for k, v in part_keys(rel)}
        if fmt == "json":
            for o in fo:
                lab("The JSON format option '%s'" % o)
            out = []
            for l in read_file(path).split("\n"):
                if l.strip():
                    try:
                        x = json.loads(l)
                    except ValueError:
                        lab("A broken JSON line in a DynamicFrame read (%s)" % path)
                    out += [dict({a: gval(b) for a, b in r.items()}, **pk) for r in (x if isinstance(x, list) else [x])]
            return out
        if fmt == "csv":
            for o in fo:
                if o not in ("withHeader", "separator", "quoteChar"):
                    lab("The CSV format option '%s'" % o, "Use withHeader and separator.")
            o = {"sep": fo.get("separator", ",")}
            ls = [csv_line(l, o) for l in read_file(path).replace("\r\n", "\n").split("\n") if l.strip()]
            hd = str(fo.get("withHeader", False)).lower() == "true"
            names = ls[0] if hd else ["col%d" % i for i in range(len(ls[0]))]
            return [dict({n: (STR, "" if v is None else v) for n, v in zip(names, r)}, **pk) for r in (ls[1:] if hd else ls)]
        if fmt in ("parquet", "glueparquet"):
            have, ls = pq_schema(path)
            return [dict({n: (t, unpack(v, t)) for (n, t), v in zip(have, json.loads(l))}, **pk) for l in ls]
        if fmt is None:
            raise ValueError("format is required for connection_type 's3': 'csv', 'json' or 'parquet'")
        lab("The format '%s'" % fmt, "Use csv, json or parquet.")
    def from_catalog(self, database=None, table_name=None, redshift_tmp_dir="", transformation_ctx="", push_down_predicate="", additional_options={}, catalog_id=None, name_space=None, **k):
        if additional_options:
            lab("additional_options in from_catalog")
        tb = find_table(database or name_space, table_name, "GetTable")
        cl = tb["Parameters"]["classification"]
        types_ = {c["Name"]: parse_type(c["Type"]) for c in tb["StorageDescriptor"]["Columns"]}
        pks = {c["Name"]: parse_type(c["Type"]) for c in tb["PartitionKeys"]}
        ok = None
        if push_down_predicate:
            at = [Attr(n, t) for n, t in pks.items()]
            e = parse_expr(push_down_predicate).bind(Ctx(at))
            ok = lambda kv: e.f([caster(STR, t, False)(kv.get(n)) for n, t in pks.items()]) is True
        # The bookmark only remembers partitions that were really read.
        root = tb["StorageDescriptor"]["Location"]
        fs = [f for f in ls_files(root) or [] if f[1] > 0 and (ok is None or ok(dict(part_keys(f[2]))))]
        g = G()
        if g["init"] and g["on"] and transformation_ctx:
            keep = {f[0] for f in glue_files([root], transformation_ctx)}
            fs = [f for f in fs if f[0] in keep]
            pend = g["pending"][transformation_ctx]
            for x in list(pend):
                if x not in {f[0] for f in fs}:
                    del pend[x]
        parts = []
        for f in fs:
            if cl != "csv":
                rs = self._load(f, cl, {})
            else:
                o = {"sep": tb["Parameters"].get("delimiter", ",")}
                ls = [csv_line(l, o) for l in read_file(f[0]).replace("\r\n", "\n").split("\n") if l.strip()]
                if tb["Parameters"].get("skip.header.line.count") == "1":
                    ls = ls[1:]
                rs = []
                for l in ls:
                    r = {}
                    for (n, t), v in zip(types_.items(), l):
                        if v is None:
                            r[n] = (STR, "") if t == STR else (NULL, None)
                        else:
                            w, good = csv_value(v, t)
                            r[n] = (t, w) if good else (STR, v)
                    r.update({k: (STR, v) for k, v in part_keys(f[2])})
                    rs.append(r)
            for r in rs:
                for k in list(r):
                    if k in pks and r[k][0] == STR and pks[k] != STR:
                        r[k] = (pks[k], caster(STR, pks[k], False)(r[k][1]))
            parts.append(rs)
        return DynamicFrame(parts, self.gc)
    def __getattr__(self, k):
        if k.startswith("__"):
            raise AttributeError(k)
        lab("create_dynamic_frame.%s" % k, "Use from_catalog or from_options.")
class _Write:
    def __init__(self, gc):
        self.gc = gc
    def from_options(self, frame, connection_type, connection_options={}, format=None, format_options={}, transformation_ctx="", **k):
        if not isinstance(frame, DynamicFrame):
            raise TypeError("write_dynamic_frame needs a DynamicFrame, got %s. Use DynamicFrame.fromDF(df, glueContext, 'out')." % type(frame).__name__)
        if connection_type != "s3":
            lab("connection_type '%s'" % connection_type, "Only 's3' is simulated.")
        for o in list(connection_options) + ["format:" + x for x in (format_options or {}) if x not in ("compression", "useGlueParquetWriter")]:
            if o not in ("path", "partitionKeys"):
                lab("The write option '%s'" % o)
        if format not in ("json", "parquet", "glueparquet"):
            lab("Writing a DynamicFrame as '%s'" % format, "Use format='parquet' or 'json'.")
        path = norm(connection_options["path"]).rstrip("/")
        if not path.startswith("s3://"):
            raise ValueError("The path must start with s3://, got '%s'" % path)
        if split_s3(path)[0] not in aws().STATE.buckets:
            aws()._err("NoSuchBucket", "The specified bucket does not exist", "PutObject", 404)
        df = frame.toDF()
        pk = connection_options.get("partitionKeys") or []
        if not df.columns:
            return frame
        for c in pk:
            if c not in df.columns:
                raise AnalysisException("Partition column %s not found in schema %s" % (c, df.schema.simpleString()))
        WN[0] += 1
        ts = 1795485600000 + WN[0] * 1000
        kp = [i for i, c in enumerate(df.columns) if c not in pk]
        at = [df._p.attrs[i] for i in kp]
        for n, rows in enumerate(df._p.parts()):
            d = {}
            for r in rows:
                d.setdefault("".join("%s=%s/" % (c, esc_part(r[df.columns.index(c)])) for c in pk), []).append(tuple(r[i] for i in kp))
            for sub, rs in sorted(d.items()):
                nm = "run-%d-part-%s" % (ts, "r-%05d" % n if format == "json" else "block-0-r-%05d-snappy.parquet" % n)
                write_file("%s/%s%s" % (path, sub, nm), encode_rows("json" if format == "json" else "parquet", at, rs, {}))
        return frame
    def __getattr__(self, k):
        if k.startswith("__"):
            raise AttributeError(k)
        lab("write_dynamic_frame.%s" % k, "Use from_options.")

# ---------------------------------------------------------------- Data Catalog, crawlers, jobs, triggers (boto3 glue client)
def hive(t):
    return t.simpleString()
def mk_table(db, name, loc, fmt, columns, pkeys, header, sep=","):
    ps = {"classification": fmt, "typeOfData": "file"}
    if fmt == "csv":
        ps.update({"delimiter": sep, "columnsOrdered": "true"})
        if header:
            ps["skip.header.line.count"] = "1"
    lib = {"csv": "org.apache.hadoop.hive.serde2.lazy.LazySimpleSerDe", "json": "org.openx.data.jsonserde.JsonSerDe", "parquet": "org.apache.hadoop.hive.ql.io.parquet.serde.ParquetHiveSerDe"}[fmt]
    return {"Name": name.lower(), "DatabaseName": db, "TableType": "EXTERNAL_TABLE", "Parameters": ps, "PartitionKeys": [{"Name": n, "Type": t} for n, t in pkeys],
            "StorageDescriptor": {"Columns": [{"Name": n, "Type": t} for n, t in columns], "Location": loc.rstrip("/") + "/", "SerdeInfo": {"SerializationLibrary": lib, "Parameters": {"field.delim": sep} if fmt == "csv" else {}}}}
def crawl_schema(files):
    """(format, columns, header, sep) for a set of files, following the built-in classifiers."""
    texts = [read_file(f) for f, _, _ in files]
    def kind(t):
        t = t.lstrip()
        return "parquet" if t.startswith("PAR1") else "json" if t[:1] in "{[" else "csv"
    ks = {kind(t) for t in texts}
    if len(ks) > 1:
        lab("Crawling one folder that mixes file formats")
    k = ks.pop()
    if k == "parquet":
        return k, [(n.lower(), hive(t)) for n, t in pq_schema(files[0][0])[0]], False, ","
    if k == "json":
        t, order = StructType([]), []
        for x in texts:
            for l in x.split("\n"):
                if l.strip():
                    try:
                        r = json.loads(l)
                    except ValueError:
                        lab("Crawling a file with a broken JSON line")
                    for y in r if isinstance(r, list) else [r]:
                        order += [c for c in y if c not in order]
                        t = jmerge(t, ginfer(y))
        d = {f.name: jclean(f.dataType) for f in t.fields}
        return k, [(c.lower(), hive(d[c])) for c in order], False, ","
    first = texts[0].replace("\r\n", "\n").split("\n")[0]
    sep = next((s for s in (",", "|", "\t", ";") if s in first), None)
    rows = [[csv_line(l, {"sep": sep or ","}) for l in t.replace("\r\n", "\n").split("\n") if l.strip()] for t in texts]
    if sep is None or len(rows[0]) < 2:
        return "UNKNOWN", [], False, ","
    def ty(vals):
        t = infer_str(vals, False)
        return LONG if is_int(t) else t if t in (DBL, BOOL) else STR
    n = len(rows[0][0])
    head = rows[0][0]
    body = [r for r in rows[0][1:]]
    ok_name = all(h and len(h) < 150 and re.fullmatch(r"[A-Za-z0-9_ .\-]+", h) for h in head)
    strs = all(ty([h]) == STR for h in head)
    mixed = any(ty([r[i] for r in body if i < len(r)]) != STR for i in range(n))
    hdr = ok_name and strs and mixed
    data = [r for rs in rows for r in (rs[1:] if hdr else rs)]
    names = [h.lower() for h in head] if hdr else ["col%d" % i for i in range(n)]
    return k, [(names[i], hive(ty([r[i] for r in data if i < len(r)]))) for i in range(n)], hdr, sep
def clean_name(s):
    return re.sub(r"[^a-z0-9_]", "_", s.lower())
def run_crawler(c):
    A = aws()
    made = {"TablesCreated": 0, "TablesUpdated": 0, "TablesDeleted": 0}
    db = ST.catalog.setdefault(c["DatabaseName"].lower(), {"tables": {}, "Name": c["DatabaseName"]})
    for tgt in c["Targets"]["S3Targets"]:
        path = norm(tgt["Path"]).rstrip("/")
        files = [f for f in ls_files(path + "/") or [] if f[1] > 0]
        for ex_ in tgt.get("Exclusions") or []:
            rx = re.compile(re.escape(ex_).replace(r"\*\*", ".*").replace(r"\*", "[^/]*"))
            files = [f for f in files if not rx.fullmatch(f[2])]
        if not files:
            continue
        kids = {}
        for f in files:
            kids.setdefault(f[2].split("/")[0] if "/" in f[2] else "", []).append(f)
        groups = []
        if "" in kids or all("=" in k for k in kids):
            groups.append((path, files, False))
        else:
            sig_ = {k: crawl_schema(v)[:2] for k, v in kids.items()}
            if len(kids) > 1 and all(s == next(iter(sig_.values())) for s in sig_.values()):
                groups.append((path, files, True))
            else:
                groups += [(path + "/" + k, [(a, b, r.split("/", 1)[1]) for a, b, r in v], False) for k, v in sorted(kids.items())]
        for loc, fs, plainp in groups:
            fmt, columns, hdr, sep = crawl_schema(fs)
            if fmt == "UNKNOWN":
                lab("A file no built-in classifier recognises (%s)" % fs[0][0])
            depth = fs[0][2].split("/")[:-1]
            if any(len(f[2].split("/")[:-1]) != len(depth) for f in fs):
                lab("Crawling folders of different depth in one table")
            pk = [(clean_name(s.partition("=")[0]) if "=" in s else "partition_%d" % i, "string") for i, s in enumerate(depth)]
            nm = (c.get("TablePrefix") or "") + clean_name(loc.rstrip("/").split("/")[-1])
            t = mk_table(c["DatabaseName"], nm, loc, fmt, columns, pk, hdr, sep)
            t["CreatedBy"] = c["Name"]
            t["_parts"] = sorted({tuple(s.partition("=")[2] if "=" in s else s for s in f[2].split("/")[:-1]) for f in fs}) if pk else []
            old = db["tables"].get(nm)
            if old is None:
                made["TablesCreated"] += 1
            elif {k: v for k, v in old.items() if k != "_parts"} != {k: v for k, v in t.items() if k != "_parts"}:
                made["TablesUpdated"] += 1
            db["tables"][nm] = t
    return made
def cron_ok(s, op):
    A = aws()
    bad = lambda why: A._err("InvalidInputException", "Invalid schedule expression '%s': %s" % (s, why), op)
    m = re.fullmatch(r"cron\((.*)\)", s or "")
    if not m:
        bad("write it as cron(Minutes Hours Day-of-month Month Day-of-week Year)")
    f = m.group(1).split()
    if len(f) != 6:
        bad("cron needs 6 fields, got %d" % len(f))
    for x, (lo, hi), n in zip(f[:2], ((0, 59), (0, 23)), ("Minutes", "Hours")):
        for y in re.split("[,/-]", x):
            if y != "*" and not (y.isdigit() and lo <= int(y) <= hi):
                bad("%s must be %d-%d" % (n, lo, hi))
    if (f[2] == "?") == (f[4] == "?"):
        bad("exactly one of Day-of-month and Day-of-week must be ?")
class GlueExc:
    def __getattr__(self, k):
        if k.startswith("__"):
            raise AttributeError(k)
        lab("client.exceptions", "Catch botocore.exceptions.ClientError and read e.response['Error']['Code'].")
class GlueClient:
    exceptions = GlueExc()
    PARAMS = {
        "create_database": ("DatabaseInput!",), "get_database": ("Name!",), "get_databases": (),
        "create_crawler": ("Name!", "Role!", "Targets!", "DatabaseName", "Description", "Schedule", "TablePrefix", "SchemaChangePolicy", "RecrawlPolicy", "Configuration", "Classifiers", "Tags"),
        "start_crawler": ("Name!",), "get_crawler": ("Name!",), "delete_crawler": ("Name!",),
        "get_table": ("DatabaseName!", "Name!"), "get_tables": ("DatabaseName!", "Expression"), "delete_table": ("DatabaseName!", "Name!"), "get_partitions": ("DatabaseName!", "TableName!"),
        "create_job": ("Name!", "Role!", "Command!", "DefaultArguments", "Description", "GlueVersion", "WorkerType", "NumberOfWorkers", "MaxRetries", "Timeout", "ExecutionProperty", "ExecutionClass", "MaxCapacity", "Tags"),
        "get_job": ("JobName!",), "start_job_run": ("JobName!", "Arguments", "WorkerType", "NumberOfWorkers", "Timeout", "ExecutionClass"),
        "get_job_run": ("JobName!", "RunId!"), "get_job_runs": ("JobName!", "MaxResults"), "reset_job_bookmark": ("JobName!", "RunId"),
        "create_trigger": ("Name!", "Type!", "Actions!", "Schedule", "Predicate", "StartOnCreation", "Description", "WorkflowName", "Tags"), "get_trigger": ("Name!",), "start_trigger": ("Name!",), "create_workflow": ("Name!", "Description")}
    def __getattr__(self, op):
        if op.startswith("__"):
            raise AttributeError(op)
        if op not in self.PARAMS:
            lab("The glue client call %s" % op)
        A, g = aws(), G()
        camel = "".join(x.capitalize() for x in op.split("_"))
        def call(*a, **p):
            if a:
                raise TypeError("%s() only accepts keyword arguments." % op)
            ok = [x.rstrip("!") for x in self.PARAMS[op]]
            for x in self.PARAMS[op]:
                if x.endswith("!") and x[:-1] not in p:
                    raise A.ParamValidationError('Parameter validation failed: Missing required parameter in input: "%s"' % x[:-1])
            for x in p:
                if x not in ok:
                    raise A.ParamValidationError('Parameter validation failed: Unknown parameter in input: "%s", must be one of: %s' % (x, ", ".join(ok)))
            A.STATE.calls.append("%s %s" % (camel, p.get("Name") or p.get("JobName") or p.get("DatabaseName") or ""))
            A._check_iam("glue:" + camel, camel)
            r = getattr(self, "_" + op)(A, g, p, camel) or {}
            r["ResponseMetadata"] = {"HTTPStatusCode": 200}
            return r
        return call
    @staticmethod
    def _tab(t):
        return copy.deepcopy({k: v for k, v in t.items() if not k.startswith("_")})
    def _create_database(self, A, g, p, op):
        n = p["DatabaseInput"]["Name"].lower()
        if n in ST.catalog:
            A._err("AlreadyExistsException", "Database already exists.", op)
        ST.catalog[n] = {"tables": {}, "Name": n}
    def _db(self, A, n, op):
        if n.lower() not in ST.catalog:
            A._err("EntityNotFoundException", "Database %s not found." % n, op)
        return ST.catalog[n.lower()]
    def _get_database(self, A, g, p, op):
        return {"Database": {"Name": self._db(A, p["Name"], op)["Name"]}}
    def _get_databases(self, A, g, p, op):
        return {"DatabaseList": [{"Name": d["Name"]} for d in ST.catalog.values()]}
    def _get_table(self, A, g, p, op):
        self._db(A, p["DatabaseName"], op)
        return {"Table": self._tab(find_table(p["DatabaseName"], p["Name"], op))}
    def _get_tables(self, A, g, p, op):
        d = self._db(A, p["DatabaseName"], op)["tables"]
        return {"TableList": [self._tab(d[k]) for k in sorted(d) if re.fullmatch(p.get("Expression") or ".*", k)]}
    def _delete_table(self, A, g, p, op):
        find_table(p["DatabaseName"], p["Name"], op)
        del ST.catalog[p["DatabaseName"].lower()]["tables"][p["Name"].lower()]
    def _get_partitions(self, A, g, p, op):
        t = find_table(p["DatabaseName"], p["TableName"], op)
        vs = t.get("_parts")
        if vs is None:
            vs = sorted({tuple(v for _, v in part_keys(f[2])) for f in ls_files(t["StorageDescriptor"]["Location"]) or []}) if t["PartitionKeys"] else []
        return {"Partitions": [{"Values": list(v)} for v in vs]}
    def _create_crawler(self, A, g, p, op):
        if p["Name"] in g["crawlers"]:
            A._err("AlreadyExistsException", "Crawler with name %s already exists" % p["Name"], op)
        if not p["Targets"].get("S3Targets"):
            lab("Crawler targets other than S3Targets")
        if not p.get("DatabaseName"):
            A._err("InvalidInputException", "DatabaseName is required for this crawler", op)
        if p.get("Schedule"):
            cron_ok(p["Schedule"], op)
        g["crawlers"][p["Name"]] = dict(p, State="READY", polls=0)
    def _crawler(self, A, g, n, op):
        if n not in g["crawlers"]:
            A._err("EntityNotFoundException", "Crawler with name %s does not exist" % n, op)
        return g["crawlers"][n]
    def _start_crawler(self, A, g, p, op):
        c = self._crawler(A, g, p["Name"], op)
        if c["State"] != "READY":
            A._err("CrawlerRunningException", "Crawler with name %s has already started" % p["Name"], op)
        c.update(State="RUNNING", polls=0)
    def _get_crawler(self, A, g, p, op):
        c = self._crawler(A, g, p["Name"], op)
        if c["State"] != "READY":
            c["polls"] += 1
            if c["polls"] == 2:
                c["made"] = run_crawler(c)
                c["State"] = "STOPPING"
            elif c["polls"] >= 3:
                c["State"] = "READY"
                c["LastCrawl"] = {"Status": "SUCCEEDED"}
        return {"Crawler": copy.deepcopy({k: v for k, v in c.items() if k not in ("polls", "made")})}
    def _delete_crawler(self, A, g, p, op):
        self._crawler(A, g, p["Name"], op)
        del g["crawlers"][p["Name"]]
    def _create_job(self, A, g, p, op):
        if p["Name"] in g["jobs"]:
            A._err("AlreadyExistsException", "Job with name %s already exists" % p["Name"], op)
        if p["Command"].get("Name") != "glueetl":
            lab("Command.Name '%s'" % p["Command"].get("Name"), "Spark ETL jobs use 'glueetl'.")
        if p.get("WorkerType") not in (None, "G.1X", "G.2X", "G.4X", "G.8X", "G.12X", "G.16X", "R.1X", "R.2X", "R.4X", "R.8X"):
            A._err("InvalidInputException", "Worker type %s is not valid for this job" % p["WorkerType"], op)
        g["jobs"][p["Name"]] = dict({"GlueVersion": "6.0", "WorkerType": "G.1X", "NumberOfWorkers": 10, "MaxRetries": 0, "Timeout": 2880, "DefaultArguments": {}, "ExecutionClass": "STANDARD", "outcomes": ["SUCCEEDED"], "error": None, "seconds": 300}, **p)
        return {"Name": p["Name"]}
    def _job(self, A, g, n, op):
        if n not in g["jobs"]:
            A._err("EntityNotFoundException", "Job with name: %s not found." % n, op)
        return g["jobs"][n]
    def _get_job(self, A, g, p, op):
        return {"Job": copy.deepcopy({k: v for k, v in self._job(A, g, p["JobName"], op).items() if k[0].isupper()})}
    def _start_job_run(self, A, g, p, op):
        j = self._job(A, g, p["JobName"], op)
        if any(r["JobName"] == p["JobName"] and r["JobRunState"] in ("STARTING", "RUNNING") for r in g["runs"]):
            A._err("ConcurrentRunsExceededException", "Concurrent runs exceeded for %s" % p["JobName"], op)
        for k in p.get("Arguments") or {}:
            if not k.startswith("--"):
                lab("A job argument without -- ('%s')" % k, "Glue passes Arguments as '--name': 'value'.")
        i = len([r for r in g["runs"] if r["JobName"] == p["JobName"]])
        r = {"Id": "jr_%s_%d" % (re.sub("[^a-z0-9]", "", p["JobName"].lower())[:12], i + 1), "JobName": p["JobName"], "Attempt": 0, "JobRunState": "STARTING", "Arguments": p.get("Arguments") or {}, "WorkerType": p.get("WorkerType") or j["WorkerType"], "NumberOfWorkers": p.get("NumberOfWorkers") or j["NumberOfWorkers"], "ExecutionTime": 0, "ExecutionClass": p.get("ExecutionClass") or j["ExecutionClass"], "GlueVersion": j["GlueVersion"], "_polls": 0, "_end": j["outcomes"][min(i, len(j["outcomes"]) - 1)], "_sec": j["seconds"], "_err": j["error"]}
        g["runs"].append(r)
        return {"JobRunId": r["Id"]}
    @staticmethod
    def _run_view(r):
        return copy.deepcopy({k: v for k, v in r.items() if not k.startswith("_")})
    def _get_job_run(self, A, g, p, op):
        self._job(A, g, p["JobName"], op)
        r = next((r for r in g["runs"] if r["Id"] == p["RunId"] and r["JobName"] == p["JobName"]), None)
        if r is None:
            A._err("EntityNotFoundException", "Job run %s not found" % p["RunId"], op)
        r["_polls"] += 1
        if r["JobRunState"] in ("STARTING", "RUNNING"):
            r["JobRunState"] = "RUNNING" if r["_polls"] < 3 else r["_end"]
            if r["_polls"] >= 3:
                r["ExecutionTime"] = r["_sec"]
                if r["_end"] != "SUCCEEDED":
                    r["ErrorMessage"] = r["_err"] or "An error occurred while calling the job script."
        return {"JobRun": self._run_view(r)}
    def _get_job_runs(self, A, g, p, op):
        self._job(A, g, p["JobName"], op)
        return {"JobRuns": [self._run_view(r) for r in reversed(g["runs"]) if r["JobName"] == p["JobName"]][:p.get("MaxResults")]}
    def _reset_job_bookmark(self, A, g, p, op):
        ks = [k for k in g["marks"] if k[0] == p["JobName"]]
        if not ks:
            A._err("EntityNotFoundException", "Continuation for job %s not found" % p["JobName"], op)
        for k in ks:
            del g["marks"][k]
        return {"JobBookmarkEntry": {"JobName": p["JobName"]}}
    def _create_trigger(self, A, g, p, op):
        if p["Name"] in g["triggers"]:
            A._err("AlreadyExistsException", "Trigger with name %s already exists" % p["Name"], op)
        if p["Type"] not in ("SCHEDULED", "CONDITIONAL", "ON_DEMAND"):
            A._err("InvalidInputException", "Trigger type %s is not one of SCHEDULED, CONDITIONAL, ON_DEMAND in this lab" % p["Type"], op)
        if p["Type"] == "SCHEDULED":
            if not p.get("Schedule"):
                A._err("InvalidInputException", "A SCHEDULED trigger needs a Schedule", op)
            cron_ok(p["Schedule"], op)
        if p["Type"] == "CONDITIONAL" and not (p.get("Predicate") or {}).get("Conditions"):
            A._err("InvalidInputException", "A CONDITIONAL trigger needs a Predicate with Conditions", op)
        for c in (p.get("Predicate") or {}).get("Conditions") or []:
            if c.get("LogicalOperator") != "EQUALS" or c.get("State") not in ("SUCCEEDED", "FAILED", "STOPPED", "TIMEOUT"):
                A._err("InvalidInputException", "A condition needs LogicalOperator EQUALS and a State such as SUCCEEDED or FAILED", op)
            self._job(A, g, c.get("JobName"), op)
        for x in p["Actions"]:
            self._job(A, g, x.get("JobName"), op)
        if p.get("StartOnCreation") and p["Type"] == "ON_DEMAND":
            A._err("InvalidInputException", "StartOnCreation is not supported for ON_DEMAND triggers", op)
        g["triggers"][p["Name"]] = dict(p, State="ACTIVATED" if p.get("StartOnCreation") else "CREATED")
        return {"Name": p["Name"]}
    def _trig(self, A, g, n, op):
        if n not in g["triggers"]:
            A._err("EntityNotFoundException", "Trigger with name %s not found" % n, op)
        return g["triggers"][n]
    def _get_trigger(self, A, g, p, op):
        return {"Trigger": copy.deepcopy(self._trig(A, g, p["Name"], op))}
    def _start_trigger(self, A, g, p, op):
        self._trig(A, g, p["Name"], op)["State"] = "ACTIVATED"
        return {"Name": p["Name"]}
    def _create_workflow(self, A, g, p, op):
        lab("Glue workflows", "Use triggers here.")

# ---- helpers for hidden checks
def out_rows(path, fmt="parquet", header=True):
    """All rows below a path as dicts, in file order. [] when nothing is there."""
    n, m = len(ST.reads), ST.conf.copy()
    try:
        if ls_files(path) in (None, []):
            return []
        o = {"header": "true" if header else "false", "inferschema": "true"} if fmt == "csv" else {}
        s = scan(None, [path], fmt, o, None)
        return [dict(zip([a.name for a in s.attrs], r)) for p in s.parts() for r in p]
    except AnalysisException:
        return []
    finally:
        del ST.reads[n:]
        ST.conf = m
def df_rows(df):
    return sorted([tuple(r) for p in df._p.parts() for r in p], key=repr)
def helpers():
    g = G()
    return {"out_rows": out_rows, "df_rows": df_rows, "spark_reads": ST.reads, "spark_plan": lambda df: [t for _, t in df._p.ptree()], "glue_table": lambda db, t: ST.catalog.get(db.lower(), {"tables": {}})["tables"].get(t.lower()), "glue_tables": lambda db: sorted(ST.catalog.get(db.lower(), {"tables": {}})["tables"]), "glue_state": g, "part_files": lambda path: [f for f, _, _ in ls_files(path) or []]}

_install_spark = install
def install():
    _install_spark()
    ag = module("awsglue", DynamicFrame=DynamicFrame)
    ag.__path__ = []
    module("awsglue.context", GlueContext=GlueContext)
    module("awsglue.dynamicframe", DynamicFrame=DynamicFrame)
    module("awsglue.job", Job=Job)
    module("awsglue.utils", getResolvedOptions=getResolvedOptions, GlueArgumentError=GlueArgumentError)
    t = module("awsglue.transforms", **TRANS)
    t.__all__ = list(TRANS)
    b = sys.modules["boto3"]
    old, S = b.client, b.Session
    def client(service, region_name=None, **kw):
        return GlueClient() if service == "glue" else old(service, region_name=region_name, **kw)
    sold = S.client
    S.client = lambda self, service, **kw: GlueClient() if service == "glue" else sold(self, service, **kw)
    b.client = client
    import time
    real = time.sleep
    def sleep(s):
        if ST.glue is not None and (ST.glue["cfg"] or ST.glue["crawlers"] or ST.glue["runs"]):
            ST.glue["vclock"] += float(s)
            ST.glue["sleeps"] += 1
            if ST.glue["sleeps"] > 500:
                raise RuntimeError("Still waiting after 500 checks. Does the loop stop when the state changes?")
        else:
            real(s)
    time.sleep = sleep
`
