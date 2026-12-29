import type { Lesson } from './types.ts'

// AWS Glue ETL (KisanMandi Cloud): crawlers and the Data Catalog, the first job, DynamicFrames,
// bookmarks/triggers/failures/cost, and the boss. The scripts run on the look-alike in src/python/spark.ts.
// AWS facts and prices (US East, N. Virginia) checked against docs.aws.amazon.com and aws.amazon.com in December 2026.

const t = (en: string, mr: string) => ({ en, mr })

const S23 = `sale_id,mandi,crop,qty_kg,price
1,Pune,Onion,500,22.5
2,Nashik,Onion,900,19.0
3,Pune,Tomato,120,30.0
`
const S24 = `sale_id,mandi,crop,qty_kg,price
4,Nashik,Grapes,60,80.0
5,Latur,Soyabean,ten bags,45.0
6,Pune,Onion,300,21.0
`
const S25 = `sale_id,mandi,crop,qty_kg,price
7,Nagpur,Orange,700,55.0
8,Pune,Onion,100,20.0
`
const FARMERS = `{"farmer_id": 1, "name": "Sakharam", "village": "Bhor"}
{"farmer_id": 2, "name": "Anjali", "village": "Niphad"}
`
const D = (n: number) => `sales/dt=2026-11-${n}/sales.csv`
/** The sales table as a crawler made it on the first day, when every quantity was still a number. */
const SALES_TABLE = {
  location: 's3://kisan-raw/sales/',
  columns: [['sale_id', 'bigint'], ['mandi', 'string'], ['crop', 'string'], ['qty_kg', 'bigint'], ['price', 'double']] as [string, string][],
  partitionKeys: [['dt', 'string']] as [string, string][],
}
const catalog = { kisan: { sales: SALES_TABLE } }
const account = (files: Record<string, string>, glue: object = {}) => ({ buckets: { 'kisan-raw': files, 'kisan-lake': {} }, glue: { args: { JOB_NAME: 'nightly-sales' }, databases: catalog, ...glue } })

const JOB_HEAD = `import sys
from awsglue.utils import getResolvedOptions
from awsglue.context import GlueContext
from awsglue.dynamicframe import DynamicFrame
from awsglue.job import Job
from awsglue.transforms import ApplyMapping
from pyspark.context import SparkContext
from pyspark.sql import functions as F

args = getResolvedOptions(sys.argv, ["JOB_NAME"])
glueContext = GlueContext(SparkContext.getOrCreate())
spark = glueContext.spark_session
job = Job(glueContext)
job.init(args["JOB_NAME"], args)
`
const LAKE = 's3://kisan-lake/sales/'
const lake = (cols: string, list: string) => `sorted(tuple(r.get(c) for c in ${cols}) for r in out_rows('${LAKE}')) == ${list}`
const BOOKMARK = { args: { JOB_NAME: 'nightly-sales', 'job-bookmark-option': 'job-bookmark-enable' } }

// ───────────────────────── G1.5 boss
const B_READ = `
sales = glueContext.create_dynamic_frame.from_catalog(
    database="kisan", table_name="sales", transformation_ctx="sales")
`
const B_SPLIT = `
def split_sales(df):
    if "qty_kg_string" not in df.columns:
        df = df.withColumn("qty_kg_string", F.lit(None).cast("string"))
    if "qty_kg_long" not in df.columns:
        df = df.withColumnRenamed("qty_kg", "qty_kg_long")
    bad = df.filter(F.col("qty_kg_long").isNull())
    good = (df.filter(F.col("qty_kg_long").isNotNull())
        .withColumn("value", F.round(F.col("qty_kg_long") * F.col("price"), 2))
        .select("sale_id", "mandi", "crop", F.col("qty_kg_long").alias("qty_kg"), "value", "dt"))
    return good, bad
`
const B_WRITE = `
if sales.count() == 0:
    print("nothing new tonight")
else:
    good, bad = split_sales(sales.resolveChoice(choice="make_cols").toDF())
    good.write.mode("append").partitionBy("dt").parquet("s3://kisan-lake/sales/")
    if bad.count() > 0:
        bad.select("sale_id", "mandi", "crop", "qty_kg_string", "price", "dt").write.mode("append").json("s3://kisan-lake/quarantine/")
    print("good:", good.count(), "bad:", bad.count())
job.commit()
`

export const glueLessons: Lesson[] = [
  // ───────────────────────── G1.1
  {
    id: 'gl1-1',
    code: 'G1.1',
    level: 'intermediate',
    title: t('What Glue is: crawlers and the Data Catalog', 'Glue म्हणजे काय: crawlers आणि Data Catalog'),
    skill: 'AWS Glue parts, Data Catalog databases/tables/partitions, crawler create/start/poll, classifiers, spark.table',
    realLife: {
      place: 'library',
      title: t('A library without a register', 'register नसलेलं ग्रंथालय'),
      story: t(
        'The farmers\' cooperative in Niphad received 4,000 old books and papers in sacks. Everything is there, but nobody can find anything. A young librarian does not move the books. They walk along the shelves, open one or two books from each shelf, and write a line in a register: "Shelf 3: price lists, columns are date, crop, rate, one folder per year." After two days the register is ready. Now a farmer asks for onion prices of 2019, the librarian looks in the register, and walks straight to the right shelf. The register holds no prices at all, only where they are and what they look like. When a new shelf comes, the librarian must walk again, otherwise the register is out of date.',
        'निफाडच्या शेतकरी संस्थेला 4,000 जुनी पुस्तकं आणि कागदपत्रं पोत्यांत मिळाली. सगळं तिथे आहे, पण कोणालाच काही सापडत नाही. एक तरुण ग्रंथपाल पुस्तकं हलवत नाहीत. ते फळ्यांजवळून चालतात, प्रत्येक फळीवरची एक दोन पुस्तकं उघडतात, आणि register मध्ये एक ओळ लिहितात: "फळी 3: भावाच्या याद्या, columns तारीख, पीक, भाव, प्रत्येक वर्षाचं एक folder." दोन दिवसांनी register तयार. आता एखादा शेतकरी 2019 चे कांद्याचे भाव मागतो, ग्रंथपाल register मध्ये पाहतात आणि थेट बरोबर फळीकडे जातात. register मध्ये भाव अजिबात नसतात, फक्त ते कुठे आहेत आणि कसे दिसतात एवढंच. नवी फळी आली की ग्रंथपालांना पुन्हा चालावं लागतं, नाहीतर register जुनं होतं.',
      ),
      scene: {
        type: 'match',
        mode: 'inner',
        leftTitle: t('In the library', 'ग्रंथालयात'),
        rightTitle: t('In AWS Glue', 'AWS Glue मध्ये'),
        left: [{ icon: '📚', label: 'Shelves full of papers', mr: 'कागदांनी भरलेल्या फळ्या' }, { icon: '🚶', label: 'The librarian who walks and looks', mr: 'फिरून पाहणारे ग्रंथपाल' }, { icon: '📖', label: 'The register', mr: 'register' }, { icon: '✍️', label: 'One line in the register', mr: 'register मधली एक ओळ' }],
        right: [{ icon: '🪣', label: 'S3 folders', mr: 'S3 folders' }, { icon: '🕷️', label: 'Crawler', mr: 'Crawler' }, { icon: '🗂️', label: 'Data Catalog', mr: 'Data Catalog' }, { icon: '📋', label: 'Table: location, columns, types', mr: 'Table: जागा, columns, types' }],
        links: [[0, 0], [1, 1], [2, 2], [3, 3]],
      },
    },
    solves: {
      dialogue: [
        { who: 'sam', mood: 'worried', text: t('KisanMandi sends prices from 300 mandis into S3 every night. The analysts ask me every day: "Which folder? Which columns? Is quantity a number?"', 'KisanMandi रोज रात्री 300 मंड्यांचे भाव S3 मध्ये पाठवतं. analysts मला रोज विचारतात: "कोणतं folder? कोणते columns? quantity number आहे का?"') },
        { who: 'theo', mood: 'neutral', text: t('S3 is only shelves. It does not know that sales.csv is a table with five columns.', 'S3 म्हणजे फक्त फळ्या. sales.csv हा पाच columns चा table आहे हे त्याला माहीत नाही.') },
        { who: 'gremlin', mood: 'smug', text: t('keep the column names in your head. heads never forget.', 'columns ची नावं डोक्यात ठेवा. डोकं कधीच विसरत नाही.') },
        { who: 'rex', mood: 'neutral', text: t('Put them in the Glue Data Catalog. One register, and Athena, Redshift, EMR and Glue jobs all read it.', 'ती Glue Data Catalog मध्ये ठेवा. एकच register, आणि Athena, Redshift, EMR आणि Glue jobs सगळे तेच वाचतात.') },
        { who: 'meera', mood: 'happy', text: t('{name}, send a crawler for its first walk. Then check what it wrote, like a tester.', '{name}, एका crawler ला पहिल्या फेरीवर पाठव. मग त्याने काय लिहिलं ते tester सारखं तपास.') },
      ],
      problem: t('Data lies in S3 as plain files. Nobody knows the columns, types and folders without opening them.', 'डेटा S3 मध्ये साध्या files म्हणून पडलेला आहे. उघडल्याशिवाय columns, types आणि folders कोणालाच कळत नाहीत.'),
      solution: t('AWS Glue Data Catalog: a central register of tables. A crawler looks at the files, works out format, columns, types and partitions, and writes the tables for you.', 'AWS Glue Data Catalog: tables चं एकच मध्यवर्ती register. crawler files पाहतो, format, columns, types आणि partitions ओळखतो, आणि tables तुमच्यासाठी लिहितो.'),
    },
    lesson: [
      t('AWS Glue is a serverless data integration service. Its main parts: the Data Catalog (the register of tables), crawlers (they fill the register), jobs (your PySpark or Python code, run on machines that AWS starts and stops), and triggers and workflows (they start things in order). "ETL" means extract, transform, load: read raw data, clean it, write it in a useful form. You pay while a crawler or job runs, not for a server that waits.',
        'AWS Glue ही serverless data integration service आहे. मुख्य भाग: Data Catalog (tables चं register), crawlers (register भरणारे), jobs (तुमचा PySpark किंवा Python code, AWS सुरू आणि बंद करत असलेल्या machines वर), आणि triggers आणि workflows (कामं क्रमाने सुरू करणारे). "ETL" म्हणजे extract, transform, load: raw डेटा वाचा, साफ करा, उपयोगी रूपात लिहा. crawler किंवा job चालू असताना पैसे लागतात, वाट पाहणाऱ्या server साठी नाही.'),
      t('The Catalog has databases, and databases have tables. A table holds only a description: the S3 location, the format, the columns with types, and partition keys such as dt. The data stays in S3. If you delete a catalog table, the files are still there. Folders named dt=2026-11-23 become a partition column dt, so a query for one day reads one folder.',
        'Catalog मध्ये databases असतात, आणि databases मध्ये tables. table मध्ये फक्त वर्णन असतं: S3 मधली जागा, format, columns आणि त्यांचे types, आणि dt सारख्या partition keys. डेटा S3 मध्येच राहतो. catalog मधला table delete केला तरी files तिथेच असतात. dt=2026-11-23 अशा नावाच्या folders वरून dt हा partition column बनतो, म्हणून एका दिवसाची query एकच folder वाचते.'),
      t('A crawler gets a target path, an IAM role that may read it, and a database to write to. start_crawler returns at once, while the crawler is still walking. Its State goes READY, RUNNING, STOPPING, and READY again. So a script must ask get_crawler in a loop, with a pause between the questions. Reading the table too early gives EntityNotFoundException or an old schema.',
        'crawler ला target path, तो वाचू शकणारा IAM role, आणि लिहायला एक database लागतो. start_crawler लगेच परत येतं, crawler अजून फिरतच असतो. त्याचा State READY, RUNNING, STOPPING आणि पुन्हा READY असा बदलतो. म्हणून script ला get_crawler loop मध्ये विचारावं लागतं, प्रत्येक वेळी थोडं थांबून. table फार लवकर वाचला तर EntityNotFoundException किंवा जुनं schema मिळतं.'),
      t('A crawler guesses, and guesses can be wrong. For CSV it sees a header only when the header cells are text and at least one data column is not text. If every column is text, it cannot tell the header from the data, and you get names like col0, col1. One bad value ("ten bags") makes a number column string. Files of different shape in one folder confuse it. So: one folder per table, check the result, and for important tables write the schema yourself. In this lab the crawler is small: it understands CSV, JSON lines and our Parquet, and it needs a moment of polling like the real one.',
        'crawler अंदाज लावतो, आणि अंदाज चुकू शकतो. CSV मध्ये त्याला header तेव्हाच ओळखता येतो जेव्हा header चे cells text असतात आणि डेटाचा किमान एक column text नसतो. सगळे columns text असतील तर header आणि डेटा वेगळा ओळखता येत नाही, आणि col0, col1 अशी नावं मिळतात. एक चुकीची value ("ten bags") number column ला string करते. एका folder मध्ये वेगवेगळ्या आकाराच्या files असतील तर तो गोंधळतो. म्हणून: एका table साठी एक folder, निकाल तपासा, आणि महत्त्वाच्या tables चं schema स्वतः लिहा. या lab मधला crawler छोटा आहे: त्याला CSV, JSON lines आणि आपलं Parquet कळतं, आणि खऱ्यासारखंच त्याला थोडा वेळ विचारत राहावं लागतं.'),
    ],
    syntax: {
      template: `import time
import boto3

glue = boto3.client("glue")

glue.create_database(DatabaseInput={"Name": "kisan"})
glue.create_crawler(
    Name="mandi-crawler",
    Role="GlueCrawlerRole",
    DatabaseName="kisan",
    Targets={"S3Targets": [{"Path": "s3://kisan-raw/"}]},
)
glue.start_crawler(Name="mandi-crawler")
while glue.get_crawler(Name="mandi-crawler")["Crawler"]["State"] != "READY":
    time.sleep(15)

table = glue.get_table(DatabaseName="kisan", Name="sales")["Table"]`,
      parts: [
        { code: 'boto3.client("glue")', means: t('The Python door to the Glue service.', 'Glue service चं Python मधलं दार.') },
        { code: 'Targets={"S3Targets": [{"Path": ...}]}', means: t('Where the crawler walks.', 'crawler कुठे फिरतो.') },
        { code: '["Crawler"]["State"]', means: t('READY, RUNNING or STOPPING.', 'READY, RUNNING किंवा STOPPING.') },
        { code: 'table["StorageDescriptor"]["Columns"]', means: t('A list like [{"Name": "crop", "Type": "string"}, ...].', '[{"Name": "crop", "Type": "string"}, ...] अशी list.') },
        { code: 'table["PartitionKeys"]', means: t('The columns that come from folder names, in the same form.', 'folder च्या नावांवरून येणारे columns, त्याच रूपात.') },
      ],
      example: [
        { code: 'spark.table("kisan.sales").show()', note: t('Spark in a Glue job can read a catalog table by name, without a path.', 'Glue job मधलं Spark catalog table नावाने वाचू शकतं, path शिवाय.') },
        { code: 'for t in glue.get_tables(DatabaseName="kisan")["TableList"]: print(t["Name"])', note: t('All tables of a database.', 'database मधले सगळे tables.') },
      ],
      pitfall: t('A crawler makes one table per folder. If sales.csv and farmers.json lie in the same folder, you do not get two clean tables. Give each kind of data its own folder.', 'crawler प्रत्येक folder चा एक table बनवतो. sales.csv आणि farmers.json एकाच folder मध्ये असतील तर दोन नीट tables मिळत नाहीत. प्रत्येक प्रकारच्या डेटाला वेगळं folder द्या.'),
    },
    practice: {
      intro: t('A simulated AWS account is ready. The bucket kisan-raw has the folders sales/ and farmers/. Waiting takes no real time here.', 'simulated AWS account तयार आहे. kisan-raw bucket मध्ये sales/ आणि farmers/ ही folders आहेत. इथे वाट पाहायला खरा वेळ लागत नाही.'),
      steps: [
        {
          kind: 'python',
          prompt: t('Create the database kisan, create the crawler mandi-crawler on s3://kisan-raw/, start it and wait until it is READY. Then the last lines print the tables.', 'kisan database बनवा, s3://kisan-raw/ वर mandi-crawler हा crawler बनवा, सुरू करा आणि तो READY होईपर्यंत थांबा. मग शेवटच्या ओळी tables print करतात.'),
          aws: { buckets: { 'kisan-raw': { [D(23)]: S23, 'farmers/farmers.json': FARMERS } } },
          starter: `import time
import boto3

glue = boto3.client("glue")
glue.create_database(DatabaseInput={"Name": "kisan"})

# TODO: create_crawler
# TODO: start_crawler, then wait for READY

for table in glue.get_tables(DatabaseName="kisan")["TableList"]:
    print(table["Name"], len(table["StorageDescriptor"]["Columns"]), "columns")
`,
          solution: `import time
import boto3

glue = boto3.client("glue")
glue.create_database(DatabaseInput={"Name": "kisan"})

glue.create_crawler(
    Name="mandi-crawler",
    Role="GlueCrawlerRole",
    DatabaseName="kisan",
    Targets={"S3Targets": [{"Path": "s3://kisan-raw/"}]},
)
glue.start_crawler(Name="mandi-crawler")
while glue.get_crawler(Name="mandi-crawler")["Crawler"]["State"] != "READY":
    time.sleep(15)

for table in glue.get_tables(DatabaseName="kisan")["TableList"]:
    print(table["Name"], len(table["StorageDescriptor"]["Columns"]), "columns")
`,
          output: ['farmers 3 columns', 'sales 5 columns'],
          checks: [{ expr: "'mandi-crawler' in glue_state['crawlers'] and glue_state['crawlers']['mandi-crawler']['State'] == 'READY'", message: t('The crawler mandi-crawler should be finished (READY).', 'mandi-crawler संपलेला हवा (READY).') }],
          variants: [{ label: t('A bucket with one more folder', 'अजून एक folder असलेला bucket'), aws: { buckets: { 'kisan-raw': { [D(23)]: S23, 'farmers/farmers.json': FARMERS, 'trucks/t.csv': 'truck,load_kg\nMH12,900\n' } } }, output: ['farmers 3 columns', 'sales 5 columns', 'trucks 2 columns'] }],
          hints: [t('create_crawler needs Name, Role, DatabaseName and Targets={"S3Targets": [{"Path": "s3://kisan-raw/"}]}.', 'create_crawler ला Name, Role, DatabaseName आणि Targets={"S3Targets": [{"Path": "s3://kisan-raw/"}]} लागतात.'), t('while glue.get_crawler(Name="mandi-crawler")["Crawler"]["State"] != "READY":\n    time.sleep(15)', 'while glue.get_crawler(Name="mandi-crawler")["Crawler"]["State"] != "READY":\n    time.sleep(15)')],
          successLine: t('The register has its first two lines, and nobody opened a file by hand.', 'register मध्ये पहिल्या दोन ओळी आल्या, आणि कोणीही हाताने file उघडली नाही.'),
        },
        {
          kind: 'python',
          prompt: t('Analysts want an answer, not a JSON dump. Write describe(database, name): it returns a list of texts like "crop: string", first the columns, then the partition keys marked like "dt: string (partition)".', 'analysts ना उत्तर हवं, JSON चा ढीग नको. describe(database, name) लिहा: ते "crop: string" अशा texts ची list परत देतं, आधी columns, मग partition keys "dt: string (partition)" अशा खुणेसह.'),
          aws: { buckets: { 'kisan-raw': { [D(23)]: S23 } }, glue: { databases: catalog } },
          starter: `import boto3

glue = boto3.client("glue")

def describe(database, name):
    table = glue.get_table(DatabaseName=database, Name=name)["Table"]
    # TODO: columns from StorageDescriptor, then PartitionKeys
    return []

for line in describe("kisan", "sales"):
    print(line)
`,
          solution: `import boto3

glue = boto3.client("glue")

def describe(database, name):
    table = glue.get_table(DatabaseName=database, Name=name)["Table"]
    lines = [f"{c['Name']}: {c['Type']}" for c in table["StorageDescriptor"]["Columns"]]
    lines += [f"{k['Name']}: {k['Type']} (partition)" for k in table["PartitionKeys"]]
    return lines

for line in describe("kisan", "sales"):
    print(line)
`,
          output: ['sale_id: bigint', 'mandi: string', 'crop: string', 'qty_kg: bigint', 'price: double', 'dt: string (partition)'],
          variants: [{ label: t('A table without partitions', 'partitions नसलेला table'), aws: { buckets: { 'kisan-raw': {} }, glue: { databases: { kisan: { sales: { location: 's3://kisan-raw/sales/', format: 'json', columns: [['id', 'int'], ['name', 'string']] } } } } }, output: ['id: int', 'name: string'] }],
          hints: [t('table["StorageDescriptor"]["Columns"] is a list of dictionaries with Name and Type.', 'table["StorageDescriptor"]["Columns"] म्हणजे Name आणि Type असलेल्या dictionaries ची list.'), t('table["PartitionKeys"] has the same form. It can be an empty list.', 'table["PartitionKeys"] त्याच रूपात असतं. ती list रिकामी असू शकते.')],
        },
        {
          kind: 'choice',
          prompt: t('Run it. The crawler looks at villages.csv, a file with a perfect header: village, taluka. Why are the columns called something else?', 'चालवून पाहा. crawler villages.csv पाहतो, तिला अगदी बरोबर header आहे: village, taluka. मग columns ची नावं वेगळी का?'),
          pythonSandbox: {
            aws: { buckets: { 'kisan-raw': { 'villages/villages.csv': 'village,taluka\nNasrapur,Bhor\nPimpalgaon,Niphad\n' } } },
            code: `import time
import boto3

glue = boto3.client("glue")
glue.create_database(DatabaseInput={"Name": "kisan"})
glue.create_crawler(Name="c1", Role="GlueCrawlerRole", DatabaseName="kisan",
                    Targets={"S3Targets": [{"Path": "s3://kisan-raw/villages/"}]})
glue.start_crawler(Name="c1")
while glue.get_crawler(Name="c1")["Crawler"]["State"] != "READY":
    time.sleep(15)

table = glue.get_table(DatabaseName="kisan", Name="villages")["Table"]
print(table["StorageDescriptor"]["Columns"])
`,
          },
          options: [t('The crawler has no permission to read the header', 'crawler ला header वाचायची permission नाही'), t('Every column is text, so the classifier cannot tell the header from the data', 'प्रत्येक column text आहे, म्हणून classifier ला header आणि डेटा वेगळा ओळखता येत नाही'), t('Column names must be in capital letters', 'columns ची नावं capital अक्षरांत हवीत'), t('CSV files never have headers in Glue', 'Glue मध्ये CSV files ना कधीच header नसतो')],
          correct: [1],
          explain: t('The built-in CSV classifier needs a difference between the first row and the rest. Fixes: a custom CSV classifier that says "has heading", a schema written by hand, or a format with a schema such as Parquet.', 'built-in CSV classifier ला पहिली row आणि बाकीच्या rows मध्ये फरक दिसायला हवा. उपाय: "header आहे" असं सांगणारा custom CSV classifier, हाताने लिहिलेलं schema, किंवा Parquet सारखं schema असलेलं format.'),
          hints: [t('sales.csv worked. What does it have that villages.csv does not?', 'sales.csv चाललं. villages.csv मध्ये नसलेलं त्यात काय आहे?')],
        },
        {
          kind: 'python',
          prompt: t('Use the register. Read the catalog table kisan.sales with Spark, without any S3 path, and make per_mandi: mandi and total_kg (sum of qty_kg) for the day in the variable day.', 'register वापरा. catalog मधला kisan.sales हा table Spark ने, S3 path शिवाय वाचा, आणि per_mandi बनवा: mandi आणि total_kg (qty_kg ची बेरीज), day या variable मधल्या दिवसासाठी.'),
          aws: { buckets: { 'kisan-raw': { [D(23)]: S23, [D(25)]: S25 } }, glue: { databases: catalog } },
          starter: `from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("catalog").getOrCreate()
day = "2026-11-23"

sales = spark.table("kisan.sales")
per_mandi = sales   # TODO: only this dt, then groupBy and agg
per_mandi.show()
`,
          solution: `from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("catalog").getOrCreate()
day = "2026-11-23"

sales = spark.table("kisan.sales")
per_mandi = (sales.filter(F.col("dt") == day)
    .groupBy("mandi")
    .agg(F.sum("qty_kg").alias("total_kg")))
per_mandi.show()
`,
          checks: [{ expr: "df_rows(per_mandi) == sorted([('Pune', 620), ('Nashik', 900)], key=repr)", message: t('On the 23rd: Pune 620 and Nashik 900.', '23 तारखेला: Pune 620 आणि Nashik 900.') }],
          variants: [{ label: t('More sales on the same day', 'त्याच दिवशी जास्त विक्री'), aws: { buckets: { 'kisan-raw': { [D(23)]: S23, 'sales/dt=2026-11-23/late.csv': S25, [D(24)]: S25 } }, glue: { databases: catalog } }, checks: [{ expr: "df_rows(per_mandi) == sorted([('Pune', 720), ('Nashik', 900), ('Nagpur', 700)], key=repr)", message: t('All files of that day count, and no other day.', 'त्या दिवसाच्या सगळ्या files धरायच्या, दुसरा दिवस नाही.') }] }],
          hints: [t('dt is a normal column for Spark: .filter(F.col("dt") == day)', 'Spark साठी dt हा साधा column आहे: .filter(F.col("dt") == day)'), t('.groupBy("mandi").agg(F.sum("qty_kg").alias("total_kg"))', '.groupBy("mandi").agg(F.sum("qty_kg").alias("total_kg"))')],
          successLine: t('Name in, table out. Because of the filter on dt, Spark opened only one folder.', 'नाव दिलं, table मिळाला. dt च्या filter मुळे Spark ने एकच folder उघडलं.'),
        },
      ],
    },
    exam: [
      { q: t('What does the Data Catalog store?', 'Data Catalog मध्ये काय साठवलं जातं?'), options: [t('A copy of all files', 'सगळ्या files ची copy'), t('Descriptions of tables: location, format, columns, types, partitions', 'tables ची वर्णनं: जागा, format, columns, types, partitions'), t('Only the results of queries', 'फक्त queries चे results'), t('The source code of jobs', 'jobs चा source code')], answer: 1, explain: t('It is the register, not the shelves. The data stays in S3.', 'ते register आहे, फळ्या नाही. डेटा S3 मध्येच राहतो.') },
      { q: t('A script calls start_crawler and on the next line get_table. Sometimes it fails with EntityNotFoundException. Why?', 'एक script start_crawler call करते आणि पुढच्याच ओळीत get_table. कधीकधी EntityNotFoundException येतो. का?'), options: [t('The table name must be in capitals', 'table चं नाव capital मध्ये हवं'), t('start_crawler returns at once; the crawler has not written the table yet', 'start_crawler लगेच परत येतं; crawler ने table अजून लिहिलेला नाही'), t('get_table works only in the console', 'get_table फक्त console मध्ये चालतं'), t('Crawlers never create tables', 'crawlers कधीच tables बनवत नाहीत')], answer: 1, explain: t('Poll get_crawler until the state is READY again.', 'state पुन्हा READY होईपर्यंत get_crawler विचारत राहा.') },
      { q: t('You delete the table sales from the Data Catalog. What happens to s3://kisan-raw/sales/?', 'तुम्ही Data Catalog मधून sales table delete केला. s3://kisan-raw/sales/ चं काय होतं?'), options: [t('Nothing, the files stay', 'काहीच नाही, files राहतात'), t('It is deleted too', 'ते पण delete होतं'), t('It becomes read-only', 'ते read-only होतं'), t('It moves to Glacier', 'ते Glacier मध्ये जातं')], answer: 0, explain: t('Only the description is gone. A crawler can create it again.', 'फक्त वर्णन गेलं. crawler ते पुन्हा बनवू शकतो.') },
      { q: t('Files are in sales/dt=2026-11-23/ and sales/dt=2026-11-24/. What does the crawler create?', 'files sales/dt=2026-11-23/ आणि sales/dt=2026-11-24/ मध्ये आहेत. crawler काय बनवतो?'), options: [t('Two tables, one per day', 'दोन tables, प्रत्येक दिवसाचा एक'), t('One table sales with a partition key dt', 'एक sales table, dt या partition key सह'), t('One table per file', 'प्रत्येक file चा एक table'), t('Nothing, = is not allowed in names', 'काहीच नाही, नावात = चालत नाही')], answer: 1, explain: t('name=value folders are the Hive style for partitions, and Glue understands it.', 'name=value अशी folders ही partitions ची Hive पद्धत आहे, आणि Glue ला ती कळते.') },
    ],
    recap: { icon: '🗂️', line: t('The Data Catalog describes tables, S3 holds the data. A crawler fills the catalog: start it, wait for READY, then check what it guessed.', 'Data Catalog tables चं वर्णन ठेवतो, डेटा S3 मध्ये. crawler catalog भरतो: सुरू करा, READY होईपर्यंत थांबा, मग त्याचा अंदाज तपासा.') },
    interview: [
      { q: t('What is AWS Glue?', 'AWS Glue म्हणजे काय?'), a: t('A serverless service for data integration. It has a Data Catalog for table metadata, crawlers that discover schemas, Spark and Python jobs for ETL, and triggers and workflows for scheduling. I pay for the time a job or crawler runs.', 'data integration साठी serverless service. त्यात table metadata साठी Data Catalog, schemas शोधणारे crawlers, ETL साठी Spark आणि Python jobs, आणि scheduling साठी triggers आणि workflows आहेत. job किंवा crawler चालतो त्या वेळेचे पैसे लागतात.') },
      { q: t('What is the Glue Data Catalog, and who uses it?', 'Glue Data Catalog म्हणजे काय, आणि ते कोण वापरतं?'), a: t('A central metadata store, compatible with the Hive metastore. Athena, Redshift Spectrum, EMR and Glue jobs read table definitions from it, so one definition serves all of them.', 'मध्यवर्ती metadata store, Hive metastore शी compatible. Athena, Redshift Spectrum, EMR आणि Glue jobs table च्या व्याख्या त्यातूनच वाचतात, म्हणून एकच व्याख्या सगळ्यांना पुरते.') },
      { q: t('When would you not use a crawler?', 'crawler कधी वापरणार नाही?'), a: t('When I already know the schema. Then I define the table with infrastructure code or let the job create it, because a guess can change a type. For new daily partitions I can add them from the job or use partition projection in Athena, instead of crawling the whole bucket.', 'schema आधीच माहीत असेल तेव्हा. मग मी table infrastructure code मध्ये लिहिते किंवा job कडून बनवून घेते, कारण अंदाजामुळे type बदलू शकतो. रोजच्या नव्या partitions साठी पूर्ण bucket crawl न करता मी त्या job मधून जोडते किंवा Athena मध्ये partition projection वापरते.') },
      { q: t('The crawler changed a column from bigint to string. What happened and what do you do?', 'crawler ने एक column bigint वरून string केला. काय झालं आणि काय कराल?'), a: t('A new file had a value that is not a number. I find the file, tell the producer, and protect the table: set the schema change policy so the crawler logs instead of updating, or stop crawling and own the schema. The job must handle bad values itself.', 'नव्या file मध्ये number नसलेली value होती. मी ती file शोधते, पाठवणाऱ्याला सांगते, आणि table सुरक्षित करते: schema change policy अशी ठेवते की crawler update न करता फक्त log करेल, किंवा crawling बंद करून schema स्वतः सांभाळते. चुकीच्या values job ने स्वतः हाताळायला हव्यात.') },
      { q: t('What are partitions in the catalog and why do they matter?', 'catalog मधले partitions म्हणजे काय आणि ते का महत्त्वाचे?'), a: t('Folders with a key value, like dt=2026-11-24, registered with the table. A query that filters on dt reads only those folders, so it is faster and cheaper. In Athena I pay per data scanned.', 'dt=2026-11-24 सारखी key value असलेली folders, table सोबत नोंदवलेली. dt वर filter करणारी query फक्त तीच folders वाचते, म्हणून ती वेगवान आणि स्वस्त. Athena मध्ये वाचलेल्या डेटाचे पैसे लागतात.') },
      { q: t('How would you test a crawler?', 'crawler ची चाचणी कशी कराल?'), a: t('I run it on a small known folder and compare the table with what I expect: names, types, partition keys, location. Then I try hard cases: an all-text CSV, one bad value, an empty file, a new column. And I check that its IAM role can read only the needed bucket.', 'माहीत असलेल्या छोट्या folder वर चालवते आणि table अपेक्षेशी जुळवते: नावं, types, partition keys, जागा. मग अवघड cases: सगळं text असलेली CSV, एक चुकीची value, रिकामी file, नवा column. आणि त्याचा IAM role फक्त लागणाराच bucket वाचू शकतो ना ते तपासते.') },
    ],
  },
  // ───────────────────────── G1.2
  {
    id: 'gl1-2',
    code: 'G1.2',
    level: 'intermediate',
    title: t('Your first Glue job', 'तुमचा पहिला Glue job'),
    skill: 'job script skeleton, getResolvedOptions, GlueContext, Job.init/commit, start_job_run and polling, worker types, versions, IAM role',
    realLife: {
      place: 'home',
      title: t('A note for the house help', 'घरकामासाठी चिठ्ठी'),
      story: t(
        'Meera travels often. A helper comes at night to prepare breakfast for her parents. The first week Meera wrote the note like this: "Take 2 cups of poha from the blue box." On Sunday the box was red, and there was no breakfast. Now the note has blanks: "Take ___ cups from the ___ box", and Meera fills them on the phone every evening. The same note works on every day and in every house. The helper also does three fixed things: signs in at the door, does the work, and signs out in the register. If the register has a sign-in but no sign-out, Meera knows that the work was not finished, even if the kitchen looks clean.',
        'मीरा खूप प्रवास करते. तिच्या आई-बाबांचा नाश्ता तयार करायला रात्री मदतनीस येतात. पहिल्या आठवड्यात मीराने अशी चिठ्ठी लिहिली: "निळ्या डब्यातून 2 कप पोहे घ्या." रविवारी डबा लाल होता, आणि नाश्ता झालाच नाही. आता चिठ्ठीत रिकाम्या जागा आहेत: "___ डब्यातून ___ कप घ्या", आणि मीरा त्या रोज संध्याकाळी फोनवर भरते. एकच चिठ्ठी रोज आणि प्रत्येक घरात चालते. मदतनीस तीन ठरलेल्या गोष्टी पण करतात: दारावर येण्याची सही, काम, आणि जाताना register मध्ये सही. येण्याची सही आहे पण जाण्याची नाही, तर काम पूर्ण झालं नाही हे मीराला कळतं, स्वयंपाकघर स्वच्छ दिसत असलं तरी.',
      ),
      scene: {
        type: 'steps',
        steps: [
          { icon: '📞', label: 'Fill the blanks (job arguments)', mr: 'रिकाम्या जागा भरा (job arguments)' },
          { icon: '✍️', label: 'Sign in (job.init)', mr: 'येण्याची सही (job.init)' },
          { icon: '🍳', label: 'Do the work (read, clean, write)', mr: 'काम करा (read, clean, write)' },
          { icon: '✅', label: 'Sign out (job.commit)', mr: 'जाण्याची सही (job.commit)' },
          { icon: '📒', label: 'Look in the register (job run state)', mr: 'register पाहा (job run state)' },
        ],
      },
    },
    solves: {
      dialogue: [
        { who: 'sam', mood: 'neutral', text: t('Our Spark script cleans the mandi sales nicely. On my laptop. Which is closed at 2 a.m.', 'आपली Spark script मंडीची विक्री छान साफ करते. माझ्या laptop वर. जो रात्री 2 ला बंद असतो.') },
        { who: 'theo', mood: 'neutral', text: t('Glue can run it. We give the script, the number of workers and an IAM role. AWS starts the Spark cluster, runs the script, and turns it off.', 'Glue ती चालवू शकतं. आपण script, workers ची संख्या आणि IAM role देतो. AWS Spark cluster सुरू करतं, script चालवतं, आणि बंद करतं.') },
        { who: 'gremlin', mood: 'smug', text: t('write the bucket name inside the script. then test runs write into production. exciting!', 'bucket चं नाव script मध्येच लिहा. मग test runs production मध्ये लिहितील. मजा!') },
        { who: 'meera', mood: 'happy', text: t('No, {name}. Leave blanks in the note. Pass source and target as job arguments.', 'नको, {name}. चिठ्ठीत जागा रिकाम्या ठेव. source आणि target job arguments म्हणून दे.') },
      ],
      problem: t('A script on a laptop needs a person, and hard-coded names make it dangerous to run anywhere else.', 'laptop वरच्या script ला माणूस लागतो, आणि आत लिहिलेल्या नावांमुळे ती दुसरीकडे चालवणं धोकादायक असतं.'),
      solution: t('A Glue job: the same PySpark code with a small frame around it (arguments, GlueContext, init, commit), started by an API call, a schedule or an event.', 'Glue job: तोच PySpark code, भोवती एक छोटी चौकट (arguments, GlueContext, init, commit), जो API call, schedule किंवा event ने सुरू होतो.'),
    },
    lesson: [
      t('A Glue Spark job is your PySpark file in S3 plus settings: an IAM role (what the job may read and write), a Glue version, a worker type and the number of workers. The version decides the Spark version. Glue 6.0, the default since 2026 for jobs without a version, has Spark 4.1 and Python 3.13, so ANSI mode is on. Glue 5.1 has Spark 3.5. Always write the version in your job settings, so a new default cannot surprise you.',
        'Glue Spark job म्हणजे S3 मधली तुमची PySpark file आणि settings: IAM role (job काय वाचू आणि लिहू शकतो), Glue version, worker type आणि workers ची संख्या. version वरून Spark ची version ठरते. Glue 6.0 (version न दिलेल्या jobs साठी 2026 पासून default) मध्ये Spark 4.1 आणि Python 3.13 आहे, म्हणजे ANSI mode चालू. Glue 5.1 मध्ये Spark 3.5. job settings मध्ये version नेहमी लिहा, म्हणजे नवा default तुम्हाला आश्चर्याचा धक्का देणार नाही.'),
      t('The frame of every script: getResolvedOptions reads the arguments, GlueContext wraps the SparkContext, and glueContext.spark_session is the normal spark you know. job.init(name, args) signs in and job.commit() signs out. The commit saves the bookmark state (lesson G1.4). Between them write any PySpark. You do not have to use Glue\'s own DynamicFrames for simple work.',
        'प्रत्येक script ची चौकट: getResolvedOptions arguments वाचतं, GlueContext SparkContext भोवती असतो, आणि glueContext.spark_session म्हणजे तुम्हाला माहीत असलेला साधा spark. job.init(name, args) येण्याची सही आणि job.commit() जाण्याची. commit bookmark ची स्थिती साठवतं (lesson G1.4). मधल्या भागात कोणताही PySpark लिहा. साध्या कामासाठी Glue चे स्वतःचे DynamicFrames वापरायलाच हवेत असं नाही.'),
      t('Arguments are given with two dashes: Arguments={"--source": "s3://..."}. In the script you ask without the dashes: getResolvedOptions(sys.argv, ["JOB_NAME", "source"]). A missing argument stops the job at once with GlueArgumentError. That is good: better to fail in second one than to write to a wrong place. All values are text, so convert numbers with int(). Never pass a password this way, because arguments are visible in the console and logs. Pass the name of a secret and read it from Secrets Manager.',
        'arguments दोन dashes सह दिले जातात: Arguments={"--source": "s3://..."}. script मध्ये dashes शिवाय मागायचे: getResolvedOptions(sys.argv, ["JOB_NAME", "source"]). argument नसेल तर job लगेच GlueArgumentError देऊन थांबतो. हे चांगलं आहे: चुकीच्या जागी लिहिण्यापेक्षा पहिल्याच सेकंदाला बिघडलेलं बरं. सगळ्या values text असतात, म्हणून numbers साठी int() वापरा. password कधीच असा देऊ नका, कारण arguments console आणि logs मध्ये दिसतात. secret चं नाव द्या आणि ते Secrets Manager मधून वाचा.'),
      t('start_job_run returns a JobRunId immediately. The run then goes STARTING, RUNNING, and ends as SUCCEEDED, FAILED, TIMEOUT or STOPPED. Poll get_job_run, or better, let an event tell you. print output goes to CloudWatch Logs. In this lab your script runs in the browser on a small engine: the names and arguments are the real ones, but there is no cluster, no IAM role to create, and start_job_run plays a prepared result.',
        'start_job_run लगेच JobRunId परत देतं. मग run STARTING, RUNNING होतो आणि SUCCEEDED, FAILED, TIMEOUT किंवा STOPPED असा संपतो. get_job_run विचारत राहा, किंवा त्याहून चांगलं म्हणजे event ला तुम्हाला सांगू द्या. print चं output CloudWatch Logs मध्ये जातं. या lab मध्ये तुमची script browser मध्ये छोट्या engine वर चालते: नावं आणि arguments खरे, पण cluster नाही, IAM role बनवावा लागत नाही, आणि start_job_run आधी ठरवलेला निकाल दाखवतं.'),
    ],
    syntax: {
      template: `import sys
from awsglue.utils import getResolvedOptions
from awsglue.context import GlueContext
from awsglue.job import Job
from pyspark.context import SparkContext

args = getResolvedOptions(sys.argv, ["JOB_NAME", "source", "target"])

glueContext = GlueContext(SparkContext.getOrCreate())
spark = glueContext.spark_session
job = Job(glueContext)
job.init(args["JOB_NAME"], args)

df = spark.read.csv(args["source"], header=True)
df.write.mode("overwrite").parquet(args["target"])

job.commit()`,
      parts: [
        { code: 'getResolvedOptions(sys.argv, [...])', means: t('Returns a dictionary with the arguments you name.', 'तुम्ही नाव दिलेल्या arguments ची dictionary देतं.') },
        { code: 'glueContext.spark_session', means: t('The normal SparkSession.', 'नेहमीचं SparkSession.') },
        { code: 'job.init(...)  /  job.commit()', means: t('Start and successful end of the run. Without commit, bookmarks do not move.', 'run ची सुरुवात आणि यशस्वी शेवट. commit नसेल तर bookmarks पुढे जात नाहीत.') },
        { code: 'glue.start_job_run(JobName=..., Arguments={"--source": ...})', means: t('Starts a run from outside, for example from a script or Lambda.', 'बाहेरून run सुरू करतं, उदा. script किंवा Lambda मधून.') },
      ],
      example: [
        { code: 'run_id = glue.start_job_run(JobName="nightly-sales")["JobRunId"]', note: t('Starts it. The job is not finished yet.', 'सुरू करतं. job अजून संपलेला नाही.') },
        { code: 'run = glue.get_job_run(JobName="nightly-sales", RunId=run_id)["JobRun"]', note: t('Ask how it is going.', 'कसं चाललंय ते विचारा.') },
        { code: 'print(run["JobRunState"], run.get("ErrorMessage"))', note: t('SUCCEEDED None, or FAILED and the reason.', 'SUCCEEDED None, किंवा FAILED आणि कारण.') },
      ],
      pitfall: t('The names must match exactly: --source outside, "source" inside. Glue 6.0 no longer accepts shortened argument names.', 'नावं तंतोतंत जुळायला हवीत: बाहेर --source, आत "source". Glue 6.0 अर्धवट argument नावं आता स्वीकारत नाही.'),
    },
    practice: {
      intro: t('The lab gives your script job arguments, like a real run. You can see the buckets under the output.', 'खऱ्या run सारखे lab तुमच्या script ला job arguments देतो. output च्या खाली buckets दिसतात.'),
      steps: [
        {
          kind: 'python',
          prompt: t('Take the names out of the script. Read the arguments JOB_NAME, source and min_kg, and print them like the last line shows. min_kg must be used as a number: print the double of it too.', 'नावं script मधून बाहेर काढा. JOB_NAME, source आणि min_kg हे arguments वाचा, आणि शेवटच्या ओळीत दाखवल्याप्रमाणे print करा. min_kg number म्हणून वापरायचा आहे: त्याची दुप्पट पण print करा.'),
          aws: { buckets: {}, glue: { args: { JOB_NAME: 'nightly-sales', source: 's3://kisan-raw/sales/', min_kg: '100' } } },
          starter: `import sys
from awsglue.utils import getResolvedOptions

args = {"JOB_NAME": "test", "source": "s3://my-laptop/", "min_kg": "1"}   # TODO: getResolvedOptions
min_kg = args["min_kg"]                                                    # TODO: a number

print(args["JOB_NAME"], "reads", args["source"], "from", min_kg, "kg, double is", min_kg * 2)
`,
          solution: `import sys
from awsglue.utils import getResolvedOptions

args = getResolvedOptions(sys.argv, ["JOB_NAME", "source", "min_kg"])
min_kg = int(args["min_kg"])

print(args["JOB_NAME"], "reads", args["source"], "from", min_kg, "kg, double is", min_kg * 2)
`,
          output: ['nightly-sales reads s3://kisan-raw/sales/ from 100 kg, double is 200'],
          variants: [{ label: t('The test environment', 'चाचणीचं environment'), aws: { buckets: {}, glue: { args: { JOB_NAME: 'test-sales', source: 's3://kisan-test/', min_kg: '5' } } }, output: ['test-sales reads s3://kisan-test/ from 5 kg, double is 10'] }],
          hints: [t('getResolvedOptions(sys.argv, ["JOB_NAME", "source", "min_kg"])', 'getResolvedOptions(sys.argv, ["JOB_NAME", "source", "min_kg"])'), t('Arguments are always text: int(args["min_kg"]).', 'arguments नेहमी text असतात: int(args["min_kg"]).')],
        },
        {
          kind: 'python',
          prompt: t('Your first complete job. Read the CSV files under args["source"] (header, inferSchema), keep only rows with qty_kg of 100 or more, and overwrite args["target"] as Parquet. Do not forget to sign in and sign out: job.init and job.commit.', 'तुमचा पहिला पूर्ण job. args["source"] खालच्या CSV files वाचा (header, inferSchema), फक्त qty_kg 100 किंवा जास्त असलेल्या rows ठेवा, आणि args["target"] वर Parquet म्हणून overwrite करा. येण्याची आणि जाण्याची सही विसरू नका: job.init आणि job.commit.'),
          aws: { buckets: { 'kisan-raw': { 'sales/a.csv': S23, 'sales/b.csv': 'sale_id,mandi,crop,qty_kg,price\n4,Nashik,Grapes,60,80.0\n' }, 'kisan-lake': {} }, glue: { args: { JOB_NAME: 'first', source: 's3://kisan-raw/sales/', target: 's3://kisan-lake/sales/' } } },
          starter: `import sys
from awsglue.utils import getResolvedOptions
from awsglue.context import GlueContext
from awsglue.job import Job
from pyspark.context import SparkContext
from pyspark.sql import functions as F

args = getResolvedOptions(sys.argv, ["JOB_NAME", "source", "target"])
glueContext = GlueContext(SparkContext.getOrCreate())
spark = glueContext.spark_session

# TODO: Job, init
sales = spark.read.csv(args["source"], header=True, inferSchema=True)
# TODO: filter, write, commit
`,
          solution: `import sys
from awsglue.utils import getResolvedOptions
from awsglue.context import GlueContext
from awsglue.job import Job
from pyspark.context import SparkContext
from pyspark.sql import functions as F

args = getResolvedOptions(sys.argv, ["JOB_NAME", "source", "target"])
glueContext = GlueContext(SparkContext.getOrCreate())
spark = glueContext.spark_session

job = Job(glueContext)
job.init(args["JOB_NAME"], args)

sales = spark.read.csv(args["source"], header=True, inferSchema=True)
sales.filter(F.col("qty_kg") >= 100).write.mode("overwrite").parquet(args["target"])

job.commit()
`,
          checks: [{ expr: "sorted(r['sale_id'] for r in out_rows('s3://kisan-lake/sales/')) == [1, 2, 3]", message: t('The target should have sales 1, 2 and 3. Sale 4 has only 60 kg.', 'target मध्ये sales 1, 2 आणि 3 हव्यात. sale 4 फक्त 60 kg आहे.') }, { expr: "glue_state['commits'] == 1 and glue_state['job'] == 'first'", message: t('The job should call job.init with the job name and job.commit() once.', 'job ने job चं नाव देऊन job.init आणि एकदा job.commit() call करायला हवं.') }],
          variants: [{ label: t('Other buckets, exactly 100 kg', 'वेगळे buckets, बरोबर 100 kg'), aws: { buckets: { 'test-raw': { 'in/x.csv': S25 }, 'test-lake': {} }, glue: { args: { JOB_NAME: 'first', source: 's3://test-raw/in/', target: 's3://test-lake/out/' } } }, checks: [{ expr: "sorted(r['sale_id'] for r in out_rows('s3://test-lake/out/')) == [7, 8]", message: t('The job must use the arguments, not fixed names, and 100 kg is enough.', 'job ने ठरावीक नावं नाही तर arguments वापरायला हवेत, आणि 100 kg पुरेसे आहेत.') }] }],
          hints: [t('job = Job(glueContext), then job.init(args["JOB_NAME"], args).', 'job = Job(glueContext), मग job.init(args["JOB_NAME"], args).'), t('sales.filter(F.col("qty_kg") >= 100).write.mode("overwrite").parquet(args["target"]), and job.commit() as the last line.', 'sales.filter(F.col("qty_kg") >= 100).write.mode("overwrite").parquet(args["target"]), आणि शेवटची ओळ job.commit().')],
          successLine: t('A real Glue job. Paste it into the Glue console and only the bucket names change.', 'खरा Glue job. Glue console मध्ये paste करा, फक्त buckets ची नावं बदलतील.'),
        },
        {
          kind: 'choice',
          prompt: t('This job failed after two seconds in the test environment. Run it and read the error. What is the right fix?', 'हा job test environment मध्ये दोन सेकंदांत बिघडला. चालवा आणि error वाचा. बरोबर उपाय कोणता?'),
          pythonSandbox: { aws: { buckets: {}, glue: { args: { JOB_NAME: 'nightly-sales', Source: 's3://kisan-raw/sales/' } } }, code: `import sys
from awsglue.utils import getResolvedOptions

print(sys.argv)
args = getResolvedOptions(sys.argv, ["JOB_NAME", "source"])
print(args["source"])
` },
          options: [t('Increase the number of workers', 'workers ची संख्या वाढवा'), t('Pass --source in small letters in the job arguments, like the script asks', 'job arguments मध्ये script मागते तसं --source लहान अक्षरांत द्या'), t('Add job.commit()', 'job.commit() जोडा'), t('Change the IAM role', 'IAM role बदला')],
          correct: [1],
          explain: t('The run was started with --Source, but the script asks for source. Names must match exactly, also capital letters.', 'run --Source ने सुरू केला, पण script source मागते. नावं तंतोतंत जुळायला हवीत, capital अक्षरं पण.'),
          hints: [t('Compare the printed list with the name in the error.', 'print झालेली list आणि error मधलं नाव जुळवून पाहा.')],
        },
        {
          kind: 'python',
          prompt: t('Start the job from outside. Write run_and_wait(name, source): start the job with the argument --source, ask every 30 seconds until the state is one of the end states, and return the final state. When it did not succeed, also print the ErrorMessage.', 'job बाहेरून सुरू करा. run_and_wait(name, source) लिहा: --source या argument सह job सुरू करा, state शेवटच्या states पैकी एक होईपर्यंत दर 30 सेकंदांनी विचारा, आणि शेवटचा state परत द्या. job यशस्वी झाला नाही तर ErrorMessage पण print करा.'),
          aws: { buckets: {}, glue: { jobs: { 'nightly-sales': { outcomes: ['SUCCEEDED'] } } } },
          starter: `import time
import boto3

glue = boto3.client("glue")
END = ("SUCCEEDED", "FAILED", "TIMEOUT", "STOPPED", "ERROR")

def run_and_wait(name, source):
    run_id = glue.start_job_run(JobName=name)["JobRunId"]     # TODO: Arguments
    run = glue.get_job_run(JobName=name, RunId=run_id)["JobRun"]
    # TODO: loop until run["JobRunState"] is in END
    return run["JobRunState"]

print(run_and_wait("nightly-sales", "s3://kisan-raw/sales/"))
`,
          solution: `import time
import boto3

glue = boto3.client("glue")
END = ("SUCCEEDED", "FAILED", "TIMEOUT", "STOPPED", "ERROR")

def run_and_wait(name, source):
    run_id = glue.start_job_run(JobName=name, Arguments={"--source": source})["JobRunId"]
    run = glue.get_job_run(JobName=name, RunId=run_id)["JobRun"]
    while run["JobRunState"] not in END:
        time.sleep(30)
        run = glue.get_job_run(JobName=name, RunId=run_id)["JobRun"]
    if run["JobRunState"] != "SUCCEEDED":
        print(run.get("ErrorMessage"))
    return run["JobRunState"]

print(run_and_wait("nightly-sales", "s3://kisan-raw/sales/"))
`,
          output: ['SUCCEEDED'],
          checks: [{ expr: "glue_state['runs'][0]['Arguments'] == {'--source': 's3://kisan-raw/sales/'}", message: t('Pass Arguments={"--source": source}. The two dashes are needed here.', 'Arguments={"--source": source} द्या. इथे दोन dashes लागतात.') }],
          variants: [{ label: t('A run that fails', 'बिघडणारा run'), aws: { buckets: {}, glue: { jobs: { 'nightly-sales': { outcomes: ['FAILED'], error: 'AnalysisException: PATH_NOT_FOUND' } } } }, output: ['AnalysisException: PATH_NOT_FOUND', 'FAILED'] }],
          hints: [t('while run["JobRunState"] not in END: sleep, then ask again and store the answer in run.', 'while run["JobRunState"] not in END: sleep करा, मग पुन्हा विचारा आणि उत्तर run मध्ये ठेवा.'), t('if run["JobRunState"] != "SUCCEEDED":\n    print(run.get("ErrorMessage"))', 'if run["JobRunState"] != "SUCCEEDED":\n    print(run.get("ErrorMessage"))')],
        },
      ],
    },
    exam: [
      { q: t('Which line gives you the normal Spark session inside a Glue job?', 'Glue job मध्ये नेहमीचं Spark session कोणती ओळ देते?'), options: ['spark = Job(glueContext)', 'spark = glueContext.spark_session', 'spark = boto3.client("spark")', 'spark = args["spark"]'], answer: 1, explain: t('GlueContext wraps the SparkContext and offers spark_session.', 'GlueContext SparkContext भोवती असतो आणि spark_session देतो.') },
      { q: t('A run was started with Arguments={"--limit": "50"}. What is args["limit"] + 1 in the script?', 'run Arguments={"--limit": "50"} ने सुरू झाला. script मध्ये args["limit"] + 1 म्हणजे काय?'), options: ['51', '"501"', t('A TypeError, because the value is text', 'TypeError, कारण value text आहे'), '50'], answer: 2, explain: t('All job arguments are strings. Use int(args["limit"]) + 1.', 'सगळे job arguments strings असतात. int(args["limit"]) + 1 वापरा.') },
      { q: t('Where should a database password for a Glue job be kept?', 'Glue job साठी database चा password कुठे ठेवावा?'), options: [t('In a job argument', 'job argument मध्ये'), t('In the script', 'script मध्ये'), t('In AWS Secrets Manager, and the job reads it with its IAM role', 'AWS Secrets Manager मध्ये, आणि job तो त्याच्या IAM role ने वाचतो'), t('In the job name', 'job च्या नावात')], answer: 2, explain: t('Arguments and scripts can be seen by many people. Secrets Manager controls and logs the access.', 'arguments आणि scripts अनेकांना दिसतात. Secrets Manager access वर नियंत्रण ठेवतं आणि त्याची नोंद करतं.') },
      { q: t('Why should you set the Glue version yourself?', 'Glue version स्वतः का लिहावी?'), options: [t('It makes the job free', 'job फुकट होतो'), t('The default can change, and a new Spark version can behave differently', 'default बदलू शकतो, आणि नवी Spark version वेगळी वागू शकते'), t('Without it the job cannot read S3', 'त्याशिवाय job S3 वाचू शकत नाही'), t('It is only for Python shell jobs', 'ते फक्त Python shell jobs साठी आहे')], answer: 1, explain: t('For example, Spark 4 in Glue 6.0 stops on a bad cast where Spark 3 gave NULL.', 'उदा. Glue 6.0 मधलं Spark 4 चुकीच्या cast वर थांबतं, Spark 3 तिथे NULL द्यायचं.') },
    ],
    recap: { icon: '📝', line: t('Arguments in, init, normal PySpark, commit. Start with start_job_run, and always wait for the end state.', 'arguments आत, init, नेहमीचं PySpark, commit. start_job_run ने सुरू करा, आणि नेहमी शेवटच्या state ची वाट पाहा.') },
    interview: [
      { q: t('Walk me through the structure of a Glue job script.', 'Glue job script ची रचना सांगा.'), a: t('Read the arguments with getResolvedOptions, create GlueContext from SparkContext, take spark_session, create Job and call init. Then read, transform and write. At the end job.commit(), which also saves the bookmark.', 'getResolvedOptions ने arguments वाचायचे, SparkContext वरून GlueContext बनवायचा, spark_session घ्यायचं, Job बनवून init call करायचं. मग read, transform, write. शेवटी job.commit(), जे bookmark पण साठवतं.') },
      { q: t('Glue or Lambda or EMR: how do you choose?', 'Glue, Lambda की EMR: कसं निवडाल?'), a: t('Lambda for small, short, event-driven work that fits its memory and time limits. Glue for Spark ETL without managing a cluster. EMR when I need full control over the cluster, other tools of the Hadoop family, or have very large steady workloads where tuning saves money.', 'memory आणि वेळेच्या मर्यादेत बसणाऱ्या छोट्या, event वर चालणाऱ्या कामासाठी Lambda. cluster न सांभाळता Spark ETL साठी Glue. cluster वर पूर्ण नियंत्रण, Hadoop family ची इतर tools, किंवा खूप मोठं स्थिर काम जिथे tuning ने पैसे वाचतात, तिथे EMR.') },
      { q: t('What is a DPU, and what is G.1X?', 'DPU म्हणजे काय, आणि G.1X म्हणजे काय?'), a: t('A DPU is the billing unit: 4 vCPU and 16 GB memory. G.1X is a worker of 1 DPU, G.2X of 2 DPU, and so on. R workers have more memory per CPU, for jobs that run out of memory.', 'DPU म्हणजे billing चं एकक: 4 vCPU आणि 16 GB memory. G.1X म्हणजे 1 DPU चा worker, G.2X म्हणजे 2 DPU, इत्यादी. memory संपणाऱ्या jobs साठी R workers मध्ये प्रत्येक CPU मागे जास्त memory असते.') },
      { q: t('How do you develop and test a Glue job without paying for every try?', 'प्रत्येक प्रयत्नाचे पैसे न देता Glue job कसा बनवाल आणि तपासाल?'), a: t('I keep the logic in plain functions that take and return DataFrames and test them with local Spark in pytest. AWS also publishes Glue Docker images that contain awsglue. Only the final check runs in Glue, on a small sample with few workers.', 'logic साध्या functions मध्ये ठेवते जी DataFrame घेतात आणि देतात, आणि pytest मध्ये local Spark ने तपासते. AWS awsglue असलेल्या Glue Docker images पण देतं. फक्त शेवटची तपासणी Glue मध्ये, छोट्या sample वर आणि कमी workers सह.') },
      { q: t('A job says AccessDenied when writing to S3. What do you check?', 'S3 मध्ये लिहिताना job AccessDenied म्हणतो. काय तपासाल?'), a: t('The IAM role of the job, not my own user: does it have s3:PutObject on that prefix, and s3:DeleteObject if I overwrite? Then the bucket policy, and the KMS key permission if the bucket is encrypted with a customer key.', 'माझा user नाही, job चा IAM role: त्या prefix वर s3:PutObject आहे का, आणि overwrite करत असेन तर s3:DeleteObject? मग bucket policy, आणि bucket customer key ने encrypted असेल तर KMS key ची permission.') },
      { q: t('What are the end states of a job run?', 'job run चे शेवटचे states कोणते?'), a: t('SUCCEEDED, FAILED, TIMEOUT, STOPPED and ERROR. My waiting code must handle all of them, otherwise a loop that waits only for SUCCEEDED never ends.', 'SUCCEEDED, FAILED, TIMEOUT, STOPPED आणि ERROR. माझ्या वाट पाहणाऱ्या code ने सगळे हाताळायला हवेत, नाहीतर फक्त SUCCEEDED ची वाट पाहणारा loop कधीच संपत नाही.') },
    ],
  },
  // ───────────────────────── G1.3
  {
    id: 'gl1-3',
    code: 'G1.3',
    level: 'intermediate',
    title: t('DynamicFrames: when one column has two types', 'DynamicFrames: एकाच column मध्ये दोन types'),
    skill: 'DynamicFrame vs DataFrame, choice type, resolveChoice cast/make_cols/project, ApplyMapping, toDF and fromDF',
    realLife: {
      place: 'market',
      title: t('Weights at the Nashik market', 'नाशिकच्या बाजारातली वजनं'),
      story: t(
        'At the market gate a clerk writes the weight of every load. For weeks the column has numbers: 500, 900, 120. One rainy evening the scale breaks and the clerk writes "ten bags" for a farmer from Latur. A strict clerk would refuse the whole page. A careless one would write 0, and the farmer would lose the money. A wise clerk writes exactly what was said and draws a small circle next to the column: "two kinds of answers here, decide later." In the office they decide with a rule: numbers go to the kilo column, words go to a remarks column, and somebody calls Latur to ask what ten bags weigh.',
        'बाजाराच्या गेटवर कारकून प्रत्येक मालाचं वजन लिहितात. अनेक आठवडे त्या column मध्ये numbers असतात: 500, 900, 120. एका पावसाळी संध्याकाळी वजनकाटा बिघडतो आणि लातूरच्या एका शेतकऱ्यासाठी कारकून "ten bags" लिहितात. कडक कारकून पूर्ण पानच नाकारतील. निष्काळजी असतील तर 0 लिहितील आणि शेतकऱ्याचे पैसे जातील. शहाणे कारकून जे सांगितलं तेच लिहितात आणि column शेजारी छोटा गोल करतात: "इथे दोन प्रकारची उत्तरं आहेत, नंतर ठरवा." ऑफिसात ते नियमाने ठरवतात: numbers किलोच्या column मध्ये, शब्द शेऱ्याच्या column मध्ये, आणि कोणीतरी लातूरला फोन करून दहा पोत्यांचं वजन विचारतं.',
      ),
      scene: {
        type: 'group',
        groups: [{ icon: '⚖️', label: 'Numbers: kilo column', mr: 'numbers: किलो column' }, { icon: '💬', label: 'Words: remarks column', mr: 'शब्द: शेरा column' }],
        items: [{ icon: '5️⃣', group: 0 }, { icon: '🗨️', group: 1 }, { icon: '9️⃣', group: 0 }, { icon: '1️⃣', group: 0 }, { icon: '🗨️', group: 1 }, { icon: '3️⃣', group: 0 }],
        note: t('One column held two kinds of answers. Now each kind has its own place, and nothing was lost.', 'एका column मध्ये दोन प्रकारची उत्तरं होती. आता प्रत्येक प्रकाराला वेगळी जागा, आणि काहीच हरवलं नाही.'),
      },
    },
    solves: {
      dialogue: [
        { who: 'sam', mood: 'worried', text: t('Latur sent "ten bags" as a quantity. The catalog says bigint. Yesterday\'s report showed Latur with nothing at all.', 'लातूरने quantity म्हणून "ten bags" पाठवलं. catalog म्हणतं bigint. कालच्या report मध्ये लातूरचं काहीच दिसलं नाही.') },
        { who: 'theo', mood: 'neutral', text: t('A Spark DataFrame needs one type per column. When it reads a word as a number, we get NULL, or an error.', 'Spark DataFrame ला प्रत्येक column चा एकच type लागतो. शब्द number म्हणून वाचला की NULL किंवा error मिळतो.') },
        { who: 'rex', mood: 'neutral', text: t('Glue has the DynamicFrame. Every record carries its own types. A column with two types is marked as a choice, and you decide.', 'Glue मध्ये DynamicFrame आहे. प्रत्येक record स्वतःचे types घेऊन येतो. दोन types असलेल्या column वर choice अशी खूण होते, आणि निर्णय तुम्ही घेता.') },
        { who: 'gremlin', mood: 'smug', text: t('ten bags. eleven sacks. "a lot". my favourite units.', 'दहा पोती. अकरा गोण्या. "खूप". माझी आवडती मापं.') },
      ],
      problem: t('Real files change type without asking. A strict table loses or breaks on the odd value.', 'खऱ्या files न विचारता type बदलतात. कडक table मध्ये वेगळी value हरवते किंवा तिच्यामुळे सगळं बिघडतं.'),
      solution: t('Read into a DynamicFrame, look for choice columns, settle them with resolveChoice, set names and types with ApplyMapping, and then continue with a normal DataFrame.', 'DynamicFrame मध्ये वाचा, choice columns शोधा, resolveChoice ने निर्णय घ्या, ApplyMapping ने नावं आणि types ठरवा, आणि मग नेहमीच्या DataFrame ने पुढे जा.'),
    },
    lesson: [
      t('A DynamicFrame is Glue\'s own kind of table. In a DataFrame the schema is fixed for all rows. In a DynamicFrame each record describes itself, so no schema is needed first. glueContext.create_dynamic_frame.from_catalog(database, table_name) reads a catalog table. from_options reads S3 paths directly. Look at it with printSchema(), show() and count(). Column methods such as withColumn and groupBy do not exist here: for them call toDF().',
        'DynamicFrame हा Glue चा स्वतःचा table चा प्रकार. DataFrame मध्ये सगळ्या rows साठी schema ठरलेलं असतं. DynamicFrame मध्ये प्रत्येक record स्वतःचं वर्णन करतो, म्हणून आधी schema लागत नाही. glueContext.create_dynamic_frame.from_catalog(database, table_name) catalog table वाचतं. from_options थेट S3 paths वाचतं. printSchema(), show() आणि count() ने पाहा. withColumn आणि groupBy सारख्या column methods इथे नसतात: त्यासाठी toDF() करा.'),
      t('When a column has two types, printSchema shows "qty_kg: choice" with long and string under it. If you call toDF() now, qty_kg becomes a struct with two fields, which is awkward. So first use resolveChoice. specs=[("qty_kg", "cast:long")] turns everything into long, and words that are not numbers become null. "make_cols" makes two columns, qty_kg_long and qty_kg_string, and loses nothing. "project:long" keeps only the values that already are long. "make_struct" makes the struct on purpose.',
        'एका column मध्ये दोन types असतील तर printSchema "qty_kg: choice" आणि खाली long आणि string दाखवतं. आता toDF() केलं तर qty_kg दोन fields चा struct होतो, जो वापरायला अवघड. म्हणून आधी resolveChoice. specs=[("qty_kg", "cast:long")] सगळं long करतं, आणि number नसलेले शब्द null होतात. "make_cols" दोन columns बनवतं, qty_kg_long आणि qty_kg_string, आणि काहीच हरवत नाही. "project:long" फक्त आधीच long असलेल्या values ठेवतं. "make_struct" मुद्दाम struct बनवतं.'),
      t('ApplyMapping sets the final shape in one place. Each mapping has four parts: source name, source type, target name, target type: ("qty_kg", "long", "quantity", "int"). Columns that you do not list are dropped. This is a feature: the output has only what you wrote. It is also a trap: forget a column and it is gone, without an error.',
        'ApplyMapping अंतिम आकार एकाच ठिकाणी ठरवतं. प्रत्येक mapping चे चार भाग: source नाव, source type, target नाव, target type: ("qty_kg", "long", "quantity", "int"). न लिहिलेले columns काढले जातात. ही सोय आहे: output मध्ये तुम्ही लिहिलेलंच असतं. आणि हा सापळा पण आहे: एखादा column विसरलात तर तो error शिवाय जातो.'),
      t('Moving between the two: df = dyf.toDF(), and back with DynamicFrame.fromDF(df, glueContext, "name"). A usual job reads a DynamicFrame (for bookmarks and choice columns), settles types, changes to a DataFrame for the real work, and writes with Spark or with glueContext.write_dynamic_frame. Many teams use only DataFrames and handle bad values with try_cast. Both are fine. Interviews ask for the difference. In this lab a cast that is not clear stops with a "not in this lab" message instead of guessing.',
        'दोन्हींमध्ये ये-जा: df = dyf.toDF(), आणि परत DynamicFrame.fromDF(df, glueContext, "name"). नेहमीचा job DynamicFrame वाचतो (bookmarks आणि choice columns साठी), types ठरवतो, खऱ्या कामासाठी DataFrame करतो, आणि Spark किंवा glueContext.write_dynamic_frame ने लिहितो. अनेक teams फक्त DataFrames वापरतात आणि चुकीच्या values try_cast ने हाताळतात. दोन्ही ठीक. interviews मध्ये फरक विचारतात. या lab मध्ये स्पष्ट नसलेला cast अंदाज न लावता "not in this lab" असा message देऊन थांबतो.'),
    ],
    syntax: {
      template: `sales = glueContext.create_dynamic_frame.from_catalog(
    database="kisan", table_name="sales", transformation_ctx="sales")

sales.printSchema()                       # look for "choice"

fixed = sales.resolveChoice(specs=[("qty_kg", "cast:long")])

mapped = ApplyMapping.apply(frame=fixed, mappings=[
    ("sale_id", "long",   "sale_id",  "long"),
    ("qty_kg",  "long",   "quantity", "int"),
])

df = mapped.toDF()`,
      parts: [
        { code: 'from_catalog(database=, table_name=)', means: t('Reads a table of the Data Catalog.', 'Data Catalog मधला table वाचतं.') },
        { code: 'resolveChoice(specs=[(column, action)])', means: t('Decides what to do with a column of two types.', 'दोन types असलेल्या column चं काय करायचं ते ठरवतं.') },
        { code: '(source, type, target, type)', means: t('One line of the mapping. Not listed means dropped.', 'mapping ची एक ओळ. यादीत नाही म्हणजे काढला.') },
        { code: '.toDF()  /  DynamicFrame.fromDF(df, glueContext, "x")', means: t('To a Spark DataFrame, and back.', 'Spark DataFrame कडे, आणि परत.') },
      ],
      example: [
        { code: 'both = sales.resolveChoice(choice="make_cols").toDF()', note: t('choice= applies one action to every choice column. Use specs or choice, not both.', 'choice= एकच action प्रत्येक choice column ला लावतं. specs किंवा choice, दोन्ही नाही.') },
        { code: 'both.filter("qty_kg_string IS NOT NULL").show()', note: t('The strange values, ready to be checked.', 'विचित्र values, तपासायला तयार.') },
      ],
      pitfall: t('make_cols makes the two columns only when there really are two types. On a clean day the column is just qty_kg, and code that expects qty_kg_long fails. Check df.columns first.', 'make_cols दोन columns तेव्हाच बनवतं जेव्हा खरंच दोन types असतात. स्वच्छ दिवशी column फक्त qty_kg असतो, आणि qty_kg_long अपेक्षित असलेला code बिघडतो. आधी df.columns तपासा.'),
    },
    practice: {
      intro: t('The catalog table kisan.sales says qty_kg is a bigint. On 24 November Latur sent "ten bags".', 'catalog table kisan.sales म्हणतो qty_kg हा bigint आहे. 24 नोव्हेंबरला लातूरने "ten bags" पाठवलं.'),
      steps: [
        {
          kind: 'choice',
          prompt: t('Run it. What does "choice" in the schema tell you?', 'चालवून पाहा. schema मधलं "choice" काय सांगतं?'),
          pythonSandbox: { aws: account({ [D(23)]: S23, [D(24)]: S24 }), code: `${JOB_HEAD}
sales = glueContext.create_dynamic_frame.from_catalog(database="kisan", table_name="sales")
sales.printSchema()
sales.show()

print("The same column after a careless toDF():")
sales.toDF().select("sale_id", "mandi", "qty_kg").show()
` },
          options: [t('Some records have a number there and some have text', 'काही records मध्ये तिथे number आहे आणि काहींमध्ये text'), t('The user must choose a file', 'user ने file निवडायला हवी'), t('The column is empty', 'column रिकामा आहे'), t('Glue already repaired the column', 'Glue ने column आधीच दुरुस्त केला')],
          correct: [0],
          explain: t('Five records have a long and one has a string. Glue keeps both and waits for your decision. After a careless toDF() the column is a struct with one empty side.', 'पाच records मध्ये long आणि एकात string आहे. Glue दोन्ही ठेवतं आणि तुमच्या निर्णयाची वाट पाहतं. न विचार करता toDF() केलं तर column एक बाजू रिकामी असलेला struct होतो.'),
          hints: [t('Look at the two lines under qty_kg: choice.', 'qty_kg: choice च्या खालच्या दोन ओळी पाहा.')],
        },
        {
          kind: 'python',
          prompt: t('Settle it simply. Make fixed from sales with qty_kg cast to long, then df with toDF(). Print "unreadable: N", the number of rows where qty_kg is now null.', 'साधा निर्णय घ्या. sales वरून fixed बनवा, qty_kg long मध्ये cast करून, मग toDF() ने df. "unreadable: N" print करा: qty_kg आता null असलेल्या rows ची संख्या.'),
          aws: account({ [D(23)]: S23, [D(24)]: S24 }),
          starter: `${JOB_HEAD}
sales = glueContext.create_dynamic_frame.from_catalog(database="kisan", table_name="sales")

fixed = sales      # TODO: resolveChoice
df = fixed.toDF()
df.show()
print("unreadable:", df.filter(F.col("qty_kg").isNull()).count())
job.commit()
`,
          solution: `${JOB_HEAD}
sales = glueContext.create_dynamic_frame.from_catalog(database="kisan", table_name="sales")

fixed = sales.resolveChoice(specs=[("qty_kg", "cast:long")])
df = fixed.toDF()
df.show()
print("unreadable:", df.filter(F.col("qty_kg").isNull()).count())
job.commit()
`,
          outputIncludes: ['unreadable: 1'],
          checks: [{ expr: "dict(df.dtypes)['qty_kg'] == 'bigint' and sum(r.qty_kg or 0 for r in df.collect()) == 1880", message: t('qty_kg should be a bigint and the known kilos should add up to 1880.', 'qty_kg bigint हवा आणि माहीत असलेल्या किलोंची बेरीज 1880 हवी.') }],
          variants: [{ label: t('A clean day: no choice at all', 'स्वच्छ दिवस: choice च नाही'), aws: account({ [D(23)]: S23 }), outputIncludes: ['unreadable: 0'], checks: [{ expr: "dict(df.dtypes)['qty_kg'] == 'bigint' and df.count() == 3", message: t('A clean day must work too.', 'स्वच्छ दिवशी पण चालायला हवं.') }] }],
          hints: [t('specs is a list of pairs: [("qty_kg", "cast:long")].', 'specs म्हणजे जोड्यांची list: [("qty_kg", "cast:long")].'), t('fixed = sales.resolveChoice(specs=[("qty_kg", "cast:long")])', 'fixed = sales.resolveChoice(specs=[("qty_kg", "cast:long")])')],
        },
        {
          kind: 'python',
          prompt: t('Give the data its final shape with ApplyMapping: sale_id (long, unchanged), mandi renamed to market (string), qty_kg renamed to quantity (int), price (double), and dt (string). The column crop is not needed. Store the result in mapped.', 'ApplyMapping ने डेटाला अंतिम आकार द्या: sale_id (long, तसाच), mandi चं नाव market (string), qty_kg चं नाव quantity (int), price (double), आणि dt (string). crop हा column नको आहे. result mapped मध्ये ठेवा.'),
          aws: account({ [D(23)]: S23 }),
          starter: `${JOB_HEAD}
sales = glueContext.create_dynamic_frame.from_catalog(database="kisan", table_name="sales")
fixed = sales.resolveChoice(specs=[("qty_kg", "cast:long")])

mapped = ApplyMapping.apply(frame=fixed, mappings=[
    ("sale_id", "long", "sale_id", "long"),
    # TODO: four more lines
])
mapped.printSchema()
mapped.toDF().show()
job.commit()
`,
          solution: `${JOB_HEAD}
sales = glueContext.create_dynamic_frame.from_catalog(database="kisan", table_name="sales")
fixed = sales.resolveChoice(specs=[("qty_kg", "cast:long")])

mapped = ApplyMapping.apply(frame=fixed, mappings=[
    ("sale_id", "long", "sale_id", "long"),
    ("mandi", "string", "market", "string"),
    ("qty_kg", "long", "quantity", "int"),
    ("price", "double", "price", "double"),
    ("dt", "string", "dt", "string"),
])
mapped.printSchema()
mapped.toDF().show()
job.commit()
`,
          checks: [{ expr: "mapped.toDF().dtypes == [('sale_id', 'bigint'), ('market', 'string'), ('quantity', 'int'), ('price', 'double'), ('dt', 'string')]", message: t('The result should have sale_id, market, quantity (int), price, dt, in this order, and no crop.', 'result मध्ये sale_id, market, quantity (int), price, dt याच क्रमाने हवेत, आणि crop नको.') }, { expr: "[r['quantity'] for r in mapped.toDF().orderBy('sale_id').collect()] == [500, 900, 120]", message: t('The quantities should be 500, 900 and 120.', 'quantities 500, 900 आणि 120 हव्यात.') }],
          variants: [{ label: t('Two days, one bad value', 'दोन दिवस, एक चुकीची value'), aws: account({ [D(24)]: S24, [D(25)]: S25 }), checks: [{ expr: "[r['quantity'] for r in mapped.toDF().orderBy('sale_id').collect()] == [60, None, 300, 700, 100]", message: t('The unreadable quantity stays NULL, the row is not lost.', 'न वाचता येणारी quantity NULL राहते, row हरवत नाही.') }] }],
          hints: [t('Each line: ("old name", "old type", "new name", "new type").', 'प्रत्येक ओळ: ("जुनं नाव", "जुना type", "नवं नाव", "नवा type").'), t('("mandi", "string", "market", "string"), ("qty_kg", "long", "quantity", "int"), ("price", "double", "price", "double"), ("dt", "string", "dt", "string")', '("mandi", "string", "market", "string"), ("qty_kg", "long", "quantity", "int"), ("price", "double", "price", "double"), ("dt", "string", "dt", "string")')],
        },
        {
          kind: 'python',
          prompt: t('Save the farmer\'s weight. Some mandis write "250 kg". With make_cols nothing is lost. Build result (sale_id, qty_kg): take the long value if there is one, otherwise the first number inside the text, otherwise NULL.', 'शेतकऱ्याचं वजन वाचवा. काही मंड्या "250 kg" लिहितात. make_cols मुळे काहीच हरवत नाही. result (sale_id, qty_kg) बनवा: long value असेल तर ती घ्या, नाहीतर text मधला पहिला number, नाहीतर NULL.'),
          aws: account({ [D(24)]: 'sale_id,mandi,crop,qty_kg,price\n1,Pune,Onion,500,22\n2,Latur,Soyabean,250 kg,45\n3,Latur,Tur,ten bags,70\n' }),
          starter: `${JOB_HEAD}
sales = glueContext.create_dynamic_frame.from_catalog(database="kisan", table_name="sales")
df = sales.resolveChoice(specs=[("qty_kg", "make_cols")]).toDF()
df.show()

number_in_text = F.regexp_extract("qty_kg_string", r"(\\d+)", 1).try_cast("long")
result = df.select("sale_id", F.col("qty_kg_long").alias("qty_kg"))   # TODO: coalesce with number_in_text
result.show()
job.commit()
`,
          solution: `${JOB_HEAD}
sales = glueContext.create_dynamic_frame.from_catalog(database="kisan", table_name="sales")
df = sales.resolveChoice(specs=[("qty_kg", "make_cols")]).toDF()
df.show()

number_in_text = F.regexp_extract("qty_kg_string", r"(\\d+)", 1).try_cast("long")
result = df.select("sale_id", F.coalesce(F.col("qty_kg_long"), number_in_text).alias("qty_kg"))
result.show()
job.commit()
`,
          checks: [{ expr: "result.columns == ['sale_id', 'qty_kg'] and [r.qty_kg for r in result.orderBy('sale_id').collect()] == [500, 250, None]", message: t('Expected 500, 250 (from "250 kg") and NULL (from "ten bags").', 'अपेक्षित: 500, 250 ("250 kg" वरून) आणि NULL ("ten bags" वरून).') }],
          variants: [{ label: t('Other texts', 'वेगळे texts'), aws: account({ [D(24)]: 'sale_id,mandi,crop,qty_kg,price\n1,Pune,Onion,approx 90,22\n2,Latur,Tur,75,45\n3,Latur,Tur,unknown,70\n' }), checks: [{ expr: "[r.qty_kg for r in result.orderBy('sale_id').collect()] == [90, 75, None]", message: t('Expected 90, 75 and NULL.', 'अपेक्षित: 90, 75 आणि NULL.') }] }],
          hints: [t('F.coalesce takes the first value that is not NULL.', 'F.coalesce NULL नसलेली पहिली value घेतं.'), t('F.coalesce(F.col("qty_kg_long"), number_in_text).alias("qty_kg")', 'F.coalesce(F.col("qty_kg_long"), number_in_text).alias("qty_kg")')],
          successLine: t('The farmer gets paid for 250 kilos, and "ten bags" gets a phone call.', 'शेतकऱ्याला 250 किलोचे पैसे मिळतात, आणि "ten bags" साठी एक फोन जातो.'),
        },
      ],
    },
    exam: [
      { q: t('What is the main difference between a DynamicFrame and a DataFrame?', 'DynamicFrame आणि DataFrame मध्ये मुख्य फरक कोणता?'), options: [t('A DynamicFrame is always faster', 'DynamicFrame नेहमी वेगवान असतो'), t('Each record of a DynamicFrame carries its own schema, so a column can have two types', 'DynamicFrame चा प्रत्येक record स्वतःचं schema घेऊन येतो, म्हणून एका column मध्ये दोन types असू शकतात'), t('A DataFrame cannot read S3', 'DataFrame S3 वाचू शकत नाही'), t('A DynamicFrame keeps data on the driver', 'DynamicFrame डेटा driver वर ठेवतो')], answer: 1, explain: t('That is why it can show a choice column instead of failing.', 'म्हणूनच तो बिघडण्याऐवजी choice column दाखवू शकतो.') },
      { q: t('Which resolveChoice action keeps every original value?', 'कोणती resolveChoice action प्रत्येक मूळ value ठेवते?'), options: ['cast:long', 'project:long', 'make_cols', t('None of them', 'यांपैकी एकही नाही')], answer: 2, explain: t('cast and project turn the other values into null. make_cols puts each type into its own column.', 'cast आणि project बाकीच्या values null करतात. make_cols प्रत्येक type वेगळ्या column मध्ये ठेवतं.') },
      { q: t('A table has 6 columns. ApplyMapping lists 4. What is in the result?', 'table मध्ये 6 columns आहेत. ApplyMapping मध्ये 4 लिहिले आहेत. result मध्ये काय?'), options: [t('6 columns', '6 columns'), t('4 columns; the others are dropped without an error', '4 columns; बाकीचे error शिवाय काढले जातात'), t('An error', 'एक error'), t('4 columns and 2 empty ones', '4 columns आणि 2 रिकामे')], answer: 1, explain: t('Only listed columns survive. Compare the columns after mapping with your specification.', 'फक्त लिहिलेले columns राहतात. mapping नंतरचे columns तुमच्या specification शी जुळवा.') },
      { q: t('dyf.groupBy("mandi") gives AttributeError. Why?', 'dyf.groupBy("mandi") AttributeError देतं. का?'), options: [t('mandi is misspelled', 'mandi चं spelling चुकलंय'), t('groupBy is a DataFrame method; call dyf.toDF() first', 'groupBy ही DataFrame ची method आहे; आधी dyf.toDF() करा'), t('The job was not committed', 'job commit केला नाही'), t('Glue does not support grouping', 'Glue मध्ये grouping नाही')], answer: 1, explain: t('Use DynamicFrame for reading and types, DataFrame for the real work.', 'वाचायला आणि types साठी DynamicFrame, खऱ्या कामासाठी DataFrame.') },
    ],
    recap: { icon: '⚖️', line: t('A choice column has two types. resolveChoice decides, ApplyMapping sets names and types, toDF goes back to normal Spark.', 'choice column म्हणजे दोन types. resolveChoice निर्णय घेतं, ApplyMapping नावं आणि types ठरवतं, toDF नेहमीच्या Spark कडे नेतं.') },
    interview: [
      { q: t('DynamicFrame or DataFrame: when do you use which?', 'DynamicFrame की DataFrame: कधी कोणता?'), a: t('DynamicFrame for reading messy sources, choice columns and job bookmarks. DataFrame for joins, windows and aggregations, because the API is richer and the optimizer is better. I convert with toDF and fromDF, but not again and again in one job, because each conversion costs time.', 'अस्ताव्यस्त sources वाचायला, choice columns आणि job bookmarks साठी DynamicFrame. joins, windows, aggregations साठी DataFrame, कारण API जास्त समृद्ध आणि optimizer चांगला. toDF आणि fromDF ने रूपांतर करते, पण एका job मध्ये पुन्हा पुन्हा नाही, कारण प्रत्येक रूपांतराला वेळ लागतो.') },
      { q: t('What is a choice type? How do you resolve it?', 'choice type म्हणजे काय? तो कसा सोडवाल?'), a: t('A column where records have different types, like long and string. resolveChoice can cast to one type, project one type, make separate columns, make a struct, or match the types of a catalog table. I prefer make_cols when I must not lose values, and cast when nulls are acceptable and counted.', 'ज्या column मध्ये records चे types वेगळे असतात, उदा. long आणि string. resolveChoice एका type मध्ये cast करू शकतं, एकच type project करू शकतं, वेगळे columns किंवा struct बनवू शकतं, किंवा catalog table च्या types शी जुळवू शकतं. values हरवायच्या नसतील तर मी make_cols वापरते, आणि null चालत असतील आणि मोजले जात असतील तर cast.') },
      { q: t('What does ApplyMapping do?', 'ApplyMapping काय करतं?'), a: t('It selects, renames and converts columns in one step, from a list of (source, source type, target, target type). Columns not in the list are dropped. I treat the list as the contract of the output table.', '(source, source type, target, target type) या यादीवरून ते columns निवडतं, नावं बदलतं आणि types रूपांतरित करतं. यादीत नसलेले columns काढले जातात. ही यादी म्हणजे output table चा करार असं मी मानते.') },
      { q: t('How would you check that no data was lost after resolveChoice cast?', 'resolveChoice cast नंतर डेटा हरवला नाही हे कसं तपासाल?'), a: t('Compare the row count, then count nulls in the column before and after. The new nulls are the values that could not be cast. If the number is above a limit, I fail the job or send the rows to quarantine.', 'row count तुलना करते, मग त्या column मधले null आधी आणि नंतर मोजते. नवे null म्हणजे cast न झालेल्या values. संख्या मर्यादेपेक्षा जास्त असेल तर job fail करते किंवा त्या rows quarantine मध्ये पाठवते.') },
      { q: t('Why does toDF() sometimes give a struct column?', 'toDF() कधीकधी struct column का देतं?'), a: t('Because the choice was not resolved. A DataFrame needs one type, so Glue puts both possibilities into a struct with one field per type. Resolve the choice first.', 'कारण choice सोडवलेला नव्हता. DataFrame ला एकच type लागतो, म्हणून Glue दोन्ही शक्यता प्रत्येक type चा एक field असलेल्या struct मध्ये ठेवतं. आधी choice सोडवा.') },
      { q: t('Can you write a Glue job without DynamicFrames?', 'DynamicFrames शिवाय Glue job लिहिता येतो का?'), a: t('Yes, completely with spark_session and DataFrames. Then job bookmarks do not track those plain Spark reads, so I must find new files in another way, for example by a date argument.', 'हो, पूर्णपणे spark_session आणि DataFrames ने. पण मग job bookmarks त्या साध्या Spark reads ची नोंद ठेवत नाहीत, म्हणून नव्या files दुसऱ्या पद्धतीने शोधाव्या लागतात, उदा. तारखेच्या argument ने.') },
    ],
  },
  // ───────────────────────── G1.4
  {
    id: 'gl1-4',
    code: 'G1.4',
    level: 'advanced',
    title: t('Every night, without you: bookmarks, triggers, failures, cost', 'रोज रात्री, तुमच्याशिवाय: bookmarks, triggers, failures, खर्च'),
    skill: 'job bookmarks, transformation_ctx, commit, empty runs, cron in UTC, conditional triggers, quality gate, retries, DPU cost',
    realLife: {
      place: 'home',
      title: t('The bookmark in the big book', 'मोठ्या पुस्तकातली खूण'),
      story: t(
        'Theo\'s grandmother reads the Dnyaneshwari every evening. She puts a peacock feather at the page where she stops. Next evening she starts at the feather. Without it she would read from page one every day, or miss pages. There is a rule in the house: the feather moves only after the reading is finished. One evening the power went off in the middle. The feather was still at the old page, so she read that part again the next day. A little repeated, nothing missed. And one evening, on a festival, there was nothing new to read: she simply lit the lamp and closed the book. She did not cry that the pages were missing.',
        'Theo ची आजी रोज संध्याकाळी ज्ञानेश्वरी वाचते. जिथे थांबते त्या पानावर मोरपीस ठेवते. दुसऱ्या दिवशी मोरपिसापासून सुरू करते. ते नसतं तर रोज पहिल्या पानापासून वाचावं लागलं असतं, किंवा पानं राहिली असती. घरात एक नियम आहे: वाचन पूर्ण झाल्यावरच मोरपीस हलवायचं. एका संध्याकाळी मध्येच वीज गेली. मोरपीस जुन्याच पानावर होतं, म्हणून दुसऱ्या दिवशी तिने तो भाग पुन्हा वाचला. थोडं परत झालं, पण काहीच सुटलं नाही. आणि एका सणाच्या संध्याकाळी वाचायला नवीन काहीच नव्हतं: तिने दिवा लावला आणि पुस्तक मिटलं. पानं हरवली म्हणून गोंधळ घातला नाही.',
      ),
      scene: {
        type: 'steps',
        steps: [
          { icon: '🪶', label: 'Open at the feather (read the bookmark)', mr: 'मोरपिसापाशी उघडा (bookmark वाचा)' },
          { icon: '📖', label: 'Read only the new pages (new files)', mr: 'फक्त नवी पानं वाचा (नव्या files)' },
          { icon: '✍️', label: 'Finish the work (write the result)', mr: 'काम पूर्ण करा (result लिहा)' },
          { icon: '🪶', label: 'Only now move the feather (commit)', mr: 'आता मोरपीस हलवा (commit)' },
        ],
        breakAt: 2,
        breakNote: t('Power cut before the feather moved? The same pages are read again tomorrow. Nothing is missed.', 'मोरपीस हलवण्याआधी वीज गेली? उद्या तीच पानं पुन्हा वाचली जातात. काहीच सुटत नाही.'),
      },
    },
    solves: {
      dialogue: [
        { who: 'sam', mood: 'worried', text: t('The job works, but every night it reads all files since 2023 again. The bill grows, and the sales in the lake are doubled.', 'job चालतो, पण रोज रात्री 2023 पासूनच्या सगळ्या files पुन्हा वाचतो. बिल वाढतंय, आणि lake मधली विक्री दुप्पट झाली आहे.') },
        { who: 'theo', mood: 'neutral', text: t('And yesterday it ran at 7:30 in the morning, not at 2. Someone wrote the time in Indian time, but Glue reads UTC.', 'आणि काल तो रात्री 2 ला नाही, सकाळी 7:30 ला चालला. कोणीतरी वेळ भारतीय वेळेत लिहिली, पण Glue UTC वाचतं.') },
        { who: 'gremlin', mood: 'smug', text: t('i also sent a file full of rubbish at 1:59. it is in the morning report. looks lovely.', 'मी 1:59 ला कचऱ्याने भरलेली एक file पण पाठवली. ती सकाळच्या report मध्ये आहे. छान दिसतेय.') },
        { who: 'rex', mood: 'neutral', text: t('Three habits: a bookmark so each file is processed once, a gate that stops bad data before it is written, and an alarm that wakes a person.', 'तीन सवयी: प्रत्येक file एकदाच process व्हावी म्हणून bookmark, चुकीचा डेटा लिहिण्याआधी थांबवणारं gate, आणि माणसाला उठवणारा alarm.') },
        { who: 'meera', mood: 'happy', text: t('Then we can all sleep at 2 a.m., {name}.', 'मग रात्री 2 ला आपण सगळे झोपू शकतो, {name}.') },
      ],
      problem: t('A nightly job must handle only new data, start at the right time, survive a failure in the middle, refuse bad data and not cost too much.', 'रात्रीच्या job ने फक्त नवा डेटा हाताळायला हवा, बरोबर वेळी सुरू व्हायला हवं, मध्ये बिघाड झाला तरी सावरायला हवं, चुकीचा डेटा नाकारायला हवा, आणि जास्त खर्च करायला नको.'),
      solution: t('Job bookmarks with transformation_ctx and commit, scheduled and conditional triggers, a quality check before the write, retries and alarms, and a cost you can calculate yourself.', 'transformation_ctx आणि commit सह job bookmarks, scheduled आणि conditional triggers, लिहिण्याआधी quality check, retries आणि alarms, आणि स्वतः काढता येईल असा खर्च.'),
    },
    lesson: [
      t('A job bookmark remembers which data was already processed. Three things are needed. One: the job option --job-bookmark-option job-bookmark-enable (it is off by default). Two: a transformation_ctx on the read, a fixed name under which the state is stored. Three: job.init at the start and job.commit at the end. For S3, Glue compares the last-modified time of files, so a file that was changed is processed again. The state moves only at commit. If the job fails before, the next run sees the same files again. Plain spark.read is not tracked.',
        'job bookmark कोणता डेटा आधीच process झाला ते लक्षात ठेवतं. तीन गोष्टी लागतात. एक: job option --job-bookmark-option job-bookmark-enable (default बंद असतं). दोन: read वर transformation_ctx, एक ठरलेलं नाव ज्याखाली स्थिती साठवली जाते. तीन: सुरुवातीला job.init आणि शेवटी job.commit. S3 साठी Glue files ची last-modified वेळ पाहतं, म्हणून बदललेली file पुन्हा process होते. स्थिती फक्त commit वर पुढे जाते. त्याआधी job बिघडला तर पुढच्या run ला त्याच files पुन्हा दिसतात. साध्या spark.read ची नोंद ठेवली जात नाही.'),
      t('What happens on a night with no new files? The DynamicFrame is empty and has no columns at all. Then toDF().select("sale_id") fails with an unknown column error, at 2 a.m., on a day when nothing was wrong. So check count() first, print "nothing new", and still commit. To process everything again, reset the bookmark: aws glue reset-job-bookmark --job-name nightly-sales. That does not clean the target, so clean it yourself or the rows will be there twice.',
        'नव्या files नसलेल्या रात्री काय होतं? DynamicFrame रिकामा असतो आणि त्यात एकही column नसतो. मग toDF().select("sale_id") unknown column error देऊन बिघडतं, रात्री 2 ला, आणि तेही काहीच चुकलेलं नसताना. म्हणून आधी count() तपासा, "nothing new" print करा, आणि तरी commit करा. सगळं पुन्हा process करायचं असेल तर bookmark reset करा: aws glue reset-job-bookmark --job-name nightly-sales. त्याने target साफ होत नाही, म्हणून ते स्वतः साफ करा, नाहीतर rows दोनदा येतील.'),
      t('Triggers start jobs. SCHEDULED uses cron with six fields: cron(minutes hours day-of-month month day-of-week year), always in UTC. India is UTC+5:30, so 2:00 a.m. in India is 20:30 UTC of the evening before: cron(30 20 * * ? *). One of the two day fields must be ?. A CONDITIONAL trigger starts a job when another job reaches a state, for example SUCCEEDED. ON_DEMAND waits for your click. A workflow groups crawlers, jobs and triggers into one picture. For complex flows many teams use Step Functions or Airflow.',
        'triggers jobs सुरू करतात. SCHEDULED मध्ये सहा fields चा cron असतो: cron(मिनिटं तास महिन्याचा-दिवस महिना आठवड्याचा-दिवस वर्ष), नेहमी UTC मध्ये. भारत UTC+5:30 आहे, म्हणून भारतातले रात्रीचे 2:00 म्हणजे आदल्या संध्याकाळचे 20:30 UTC: cron(30 20 * * ? *). दिवसाच्या दोन fields पैकी एक ? हवा. CONDITIONAL trigger दुसरा job एखाद्या state ला पोहोचला (उदा. SUCCEEDED) की job सुरू करतो. ON_DEMAND तुमच्या click ची वाट पाहतो. workflow मध्ये crawlers, jobs आणि triggers एका चित्रात एकत्र येतात. गुंतागुंतीच्या कामासाठी अनेक teams Step Functions किंवा Airflow वापरतात.'),
      t('Failures: set MaxRetries for short problems such as a network error, and an alarm for the rest (Glue sends "Job State Change" events to EventBridge, which can notify SNS). Bad data is worse than no data, so put a gate before the write: count the bad rows and raise an error above a limit. Glue Data Quality does this with rules like Completeness "sale_id" = 1.0. Cost: a DPU is 4 vCPU and 16 GB. Price = DPUs × hours × 0.44 dollars (US East), per second, at least 1 minute. 10 G.1X workers for 15 minutes: 10 × 0.25 × 0.44 = 1.10 dollars. Flex costs 0.29 but may wait before it starts, so use it for work that is not urgent. Data Quality is only explained here, not simulated.',
        'failures: network error सारख्या छोट्या अडचणींसाठी MaxRetries ठेवा, आणि बाकीच्यांसाठी alarm (Glue "Job State Change" events EventBridge ला पाठवतं, ते SNS ला कळवू शकतं). चुकीचा डेटा डेटा नसण्यापेक्षा वाईट, म्हणून लिहिण्याआधी gate ठेवा: चुकीच्या rows मोजा आणि मर्यादेपेक्षा जास्त असतील तर error द्या. Glue Data Quality हेच Completeness "sale_id" = 1.0 सारख्या rules ने करतं. खर्च: एक DPU म्हणजे 4 vCPU आणि 16 GB. किंमत = DPUs × तास × 0.44 dollars (US East), प्रत्येक सेकंदाला, किमान 1 मिनिट. 10 G.1X workers, 15 मिनिटं: 10 × 0.25 × 0.44 = 1.10 dollars. Flex 0.29 ला पडतं पण सुरू व्हायला वेळ लागू शकतो, म्हणून ते घाई नसलेल्या कामासाठी. Data Quality इथे फक्त समजावलं आहे, simulate केलेलं नाही.'),
    ],
    syntax: {
      template: `# job option: --job-bookmark-option job-bookmark-enable
job.init(args["JOB_NAME"], args)

sales = glueContext.create_dynamic_frame.from_catalog(
    database="kisan", table_name="sales",
    transformation_ctx="sales")            # the name of the bookmark

if sales.count() == 0:
    print("nothing new")
else:
    ...                                    # transform, check, write

job.commit()                               # the bookmark moves only here

glue.create_trigger(
    Name="nightly", Type="SCHEDULED",
    Schedule="cron(30 20 * * ? *)",        # 2:00 a.m. in India
    Actions=[{"JobName": "nightly-sales"}],
    StartOnCreation=True,
)`,
      parts: [
        { code: 'transformation_ctx="sales"', means: t('The name of the bookmark for this read. Do not change it later.', 'या read च्या bookmark चं नाव. नंतर बदलू नका.') },
        { code: 'job.commit()', means: t('Saves "these files are done".', '"या files झाल्या" असं साठवतं.') },
        { code: 'cron(min hour dom month dow year)', means: t('Six fields, UTC, one of the day fields is ?.', 'सहा fields, UTC, दिवसाच्या fields पैकी एक ?.') },
        { code: 'StartOnCreation=True', means: t('Activates the trigger. Without it a new trigger waits until start_trigger.', 'trigger सुरू करतं. त्याशिवाय नवा trigger start_trigger होईपर्यंत थांबतो.') },
      ],
      example: [
        { code: 'Predicate={"Conditions": [{"LogicalOperator": "EQUALS", "JobName": "nightly-sales", "State": "SUCCEEDED"}]}', note: t('For Type="CONDITIONAL": run the next job only after success.', 'Type="CONDITIONAL" साठी: यशानंतरच पुढचा job चालवा.') },
        { code: 'if bad / total > 0.1: raise ValueError("too many bad rows")', note: t('The gate. The run becomes FAILED and nothing is written.', 'gate. run FAILED होतो आणि काहीच लिहिलं जात नाही.') },
      ],
      pitfall: t('Bookmarks without job.commit() look fine in the first run. In the second run everything is processed again and doubled. Test a nightly job with at least two runs.', 'job.commit() शिवाय bookmarks पहिल्या run मध्ये ठीक दिसतात. दुसऱ्या run मध्ये सगळं पुन्हा process होतं आणि दुप्पट होतं. रात्रीचा job किमान दोन runs सह तपासा.'),
    },
    practice: {
      intro: t('In these steps the lab runs your script several times, one run per night. New files can arrive between the runs.', 'या steps मध्ये lab तुमची script अनेक वेळा चालवतो, एका रात्रीचा एक run. runs च्या मध्ये नव्या files येऊ शकतात.'),
      steps: [
        {
          kind: 'python',
          prompt: t('Bookmarks are enabled in the job options, but the sales in the lake are still doubled after the second night. Two small things are missing in the script. Find and add them.', 'job options मध्ये bookmarks चालू आहेत, तरी दुसऱ्या रात्रीनंतर lake मधली विक्री दुप्पट होते. script मध्ये दोन छोट्या गोष्टी नाहीत. शोधा आणि जोडा.'),
          aws: account({ [D(23)]: S23 }, { ...BOOKMARK, runs: [{ label: 'the next night', arrivals: { 'kisan-raw': { [D(25)]: S25 } } }] }),
          starter: `${JOB_HEAD}
sales = glueContext.create_dynamic_frame.from_catalog(
    database="kisan", table_name="sales")

print("new rows:", sales.count())
sales.toDF().write.mode("append").partitionBy("dt").parquet("s3://kisan-lake/sales/")
`,
          solution: `${JOB_HEAD}
sales = glueContext.create_dynamic_frame.from_catalog(
    database="kisan", table_name="sales", transformation_ctx="sales")

print("new rows:", sales.count())
sales.toDF().write.mode("append").partitionBy("dt").parquet("s3://kisan-lake/sales/")
job.commit()
`,
          output: ['new rows: 3', '=== Job run 2 (the next night) ===', 'new rows: 2'],
          checks: [{ expr: lake("['sale_id']", '[(1,), (2,), (3,), (7,), (8,)]'), message: t('After two nights every sale should be in the lake exactly once.', 'दोन रात्रींनंतर प्रत्येक sale lake मध्ये बरोबर एकदाच हवी.') }],
          variants: [{ label: t('Three nights, two files on the last', 'तीन रात्री, शेवटच्या रात्री दोन files'), aws: account({ [D(25)]: S25 }, { ...BOOKMARK, runs: [{ arrivals: { 'kisan-raw': { [D(23)]: S23 } } }, { arrivals: { 'kisan-raw': { 'sales/dt=2026-11-26/a.csv': 'sale_id,mandi,crop,qty_kg,price\n20,Pune,Onion,5,1.0\n', 'sales/dt=2026-11-26/b.csv': 'sale_id,mandi,crop,qty_kg,price\n21,Pune,Onion,6,1.0\n' } } }] }), output: ['new rows: 2', '=== Job run 2 ===', 'new rows: 3', '=== Job run 3 ===', 'new rows: 2'], checks: [{ expr: lake("['sale_id']", '[(1,), (2,), (3,), (7,), (8,), (20,), (21,)]'), message: t('Every sale exactly once after three nights.', 'तीन रात्रींनंतर प्रत्येक sale बरोबर एकदाच.') }] }],
          hints: [t('The read needs a name for its bookmark, and the job never signs out.', 'read ला त्याच्या bookmark साठी नाव हवं, आणि job जाण्याची सही कधीच करत नाही.'), t('transformation_ctx="sales" in from_catalog, and job.commit() as the last line.', 'from_catalog मध्ये transformation_ctx="sales", आणि शेवटची ओळ job.commit().')],
          successLine: t('The feather moves, and only after the reading.', 'मोरपीस हलतं, आणि वाचन झाल्यावरच.'),
        },
        {
          kind: 'python',
          prompt: t('It is a festival night: no mandi sent anything, and the job crashed. Make the script handle an empty night: print "nothing new", write nothing, and still commit.', 'सणाची रात्र: एकाही मंडीने काही पाठवलं नाही, आणि job crash झाला. script ला रिकामी रात्र हाताळायला शिकवा: "nothing new" print करा, काहीच लिहू नका, आणि तरी commit करा.'),
          aws: account({ [D(23)]: S23 }, { ...BOOKMARK, runs: [{ label: 'festival night' }] }),
          starter: `${JOB_HEAD}
sales = glueContext.create_dynamic_frame.from_catalog(
    database="kisan", table_name="sales", transformation_ctx="sales")

# TODO: what if there is nothing new?
df = sales.toDF().select("sale_id", "mandi", "qty_kg", "dt")
df.write.mode("append").partitionBy("dt").parquet("s3://kisan-lake/sales/")
print("written:", df.count())
job.commit()
`,
          solution: `${JOB_HEAD}
sales = glueContext.create_dynamic_frame.from_catalog(
    database="kisan", table_name="sales", transformation_ctx="sales")

if sales.count() == 0:
    print("nothing new")
else:
    df = sales.toDF().select("sale_id", "mandi", "qty_kg", "dt")
    df.write.mode("append").partitionBy("dt").parquet("s3://kisan-lake/sales/")
    print("written:", df.count())
job.commit()
`,
          output: ['written: 3', '=== Job run 2 (festival night) ===', 'nothing new'],
          checks: [{ expr: "glue_state['commits'] == 2", message: t('Commit on the empty night too: a quiet night is a successful run.', 'रिकाम्या रात्री पण commit करा: शांत रात्र म्हणजे यशस्वी run.') }],
          variants: [{ label: t('Empty night, then new files again', 'रिकामी रात्र, मग पुन्हा नव्या files'), aws: account({ [D(23)]: S23 }, { ...BOOKMARK, runs: [{}, { arrivals: { 'kisan-raw': { [D(25)]: S25 } } }] }), output: ['written: 3', '=== Job run 2 ===', 'nothing new', '=== Job run 3 ===', 'written: 2'], checks: [{ expr: lake("['sale_id']", '[(1,), (2,), (3,), (7,), (8,)]'), message: t('The night after the festival must work normally.', 'सणानंतरची रात्र नेहमीसारखी चालायला हवी.') }] }],
          hints: [t('Count the DynamicFrame before toDF().select(...).', 'toDF().select(...) च्या आधी DynamicFrame मोजा.'), t('if sales.count() == 0: print("nothing new") else: ... and job.commit() outside the if.', 'if sales.count() == 0: print("nothing new") else: ... आणि job.commit() हे if च्या बाहेर.')],
        },
        {
          kind: 'python',
          prompt: t('Put a gate before the write. If more than 20% of the new rows have an unreadable qty_kg (NULL after the cast), raise ValueError with a clear message, before anything is written. In this lab the first night has a rubbish file, and the mandi sends a corrected one the next night.', 'लिहिण्याआधी gate ठेवा. नव्या rows पैकी 20% पेक्षा जास्त rows मध्ये qty_kg वाचता येत नसेल (cast नंतर NULL), तर काहीही लिहिण्याआधी स्पष्ट message सह ValueError द्या. या lab मध्ये पहिल्या रात्री कचरा file येते, आणि मंडी दुसऱ्या रात्री दुरुस्त file पाठवते.'),
          aws: account({ [D(24)]: S24 }, { ...BOOKMARK, mayFail: true, runs: [{ label: 'the corrected file has arrived', arrivals: { 'kisan-raw': { [D(24)]: S24.replace('ten bags', '400') } } }] }),
          starter: `${JOB_HEAD}
sales = glueContext.create_dynamic_frame.from_catalog(
    database="kisan", table_name="sales", transformation_ctx="sales")
df = sales.resolveChoice(specs=[("qty_kg", "cast:long")]).toDF()

total = df.count()
bad = df.filter(F.col("qty_kg").isNull()).count()
print("rows:", total, "unreadable:", bad)

# TODO: the gate
df.write.mode("append").partitionBy("dt").parquet("s3://kisan-lake/sales/")
job.commit()
print("committed")
`,
          solution: `${JOB_HEAD}
sales = glueContext.create_dynamic_frame.from_catalog(
    database="kisan", table_name="sales", transformation_ctx="sales")
df = sales.resolveChoice(specs=[("qty_kg", "cast:long")]).toDF()

total = df.count()
bad = df.filter(F.col("qty_kg").isNull()).count()
print("rows:", total, "unreadable:", bad)

if bad / total > 0.2:
    raise ValueError(f"quality gate: {bad} of {total} rows have an unreadable qty_kg")
df.write.mode("append").partitionBy("dt").parquet("s3://kisan-lake/sales/")
job.commit()
print("committed")
`,
          outputIncludes: ['Job run 1 FAILED: ValueError'],
          checks: [{ expr: lake("['sale_id', 'qty_kg']", '[(4, 60), (5, 400), (6, 300)]'), message: t('Only the corrected data should be in the lake, each sale once.', 'lake मध्ये फक्त दुरुस्त डेटा हवा, प्रत्येक sale एकदाच.') }, { expr: "glue_state['commits'] == 1", message: t('The failed night must not commit.', 'बिघडलेल्या रात्री commit होता कामा नये.') }],
          variants: [{ label: t('One bad row of six is allowed', 'सहापैकी एक चुकीची row चालते'), aws: account({ [D(23)]: S23, [D(24)]: S24 }, BOOKMARK), outputIncludes: ['rows: 6 unreadable: 1', 'committed'], checks: [{ expr: "len(out_rows('s3://kisan-lake/sales/')) == 6", message: t('1 of 6 is under 20%, so the job should write all rows.', '6 पैकी 1 म्हणजे 20% पेक्षा कमी, म्हणून job ने सगळ्या rows लिहायला हव्यात.') }] }],
          hints: [t('The share is bad / total. Compare it with 0.2 before the write line.', 'प्रमाण म्हणजे bad / total. लिहिण्याच्या ओळीआधी ते 0.2 शी तुलना करा.'), t('if bad / total > 0.2:\n    raise ValueError(f"quality gate: {bad} of {total} rows have an unreadable qty_kg")', 'if bad / total > 0.2:\n    raise ValueError(f"quality gate: {bad} of {total} rows have an unreadable qty_kg")')],
          successLine: t('Night one failed loudly and wrote nothing. Because there was no commit, night two read the file again. This is how it should be.', 'पहिली रात्र मोठ्याने बिघडली आणि काहीच लिहिलं नाही. commit नसल्यामुळे दुसऱ्या रात्री file पुन्हा वाचली गेली. असंच व्हायला हवं.'),
        },
        {
          kind: 'python',
          prompt: t('Set the alarm clock. Create two triggers: nightly (SCHEDULED) starts nightly-sales every day at 2:00 a.m. Indian time, and after-sales (CONDITIONAL) starts daily-report only when nightly-sales has SUCCEEDED. Both must be active at once (StartOnCreation).', 'गजर लावा. दोन triggers बनवा: nightly (SCHEDULED) रोज भारतीय वेळेनुसार रात्री 2:00 ला nightly-sales सुरू करतो, आणि after-sales (CONDITIONAL) nightly-sales SUCCEEDED झाल्यावरच daily-report सुरू करतो. दोन्ही लगेच चालू हवेत (StartOnCreation).'),
          aws: { buckets: {}, glue: { jobs: { 'nightly-sales': {}, 'daily-report': {} } } },
          starter: `import boto3

glue = boto3.client("glue")

glue.create_trigger(
    Name="nightly",
    Type="SCHEDULED",
    Schedule="cron(0 2 * * ? *)",        # TODO: this is 2:00 in UTC
    Actions=[{"JobName": "nightly-sales"}],
    StartOnCreation=True,
)
# TODO: the trigger after-sales with a Predicate

for name in ("nightly", "after-sales"):
    trigger = glue.get_trigger(Name=name)["Trigger"]
    print(trigger["Name"], trigger["Type"], trigger["State"])
`,
          solution: `import boto3

glue = boto3.client("glue")

glue.create_trigger(
    Name="nightly",
    Type="SCHEDULED",
    Schedule="cron(30 20 * * ? *)",      # 20:30 UTC = 2:00 in India
    Actions=[{"JobName": "nightly-sales"}],
    StartOnCreation=True,
)
glue.create_trigger(
    Name="after-sales",
    Type="CONDITIONAL",
    Predicate={"Conditions": [{"LogicalOperator": "EQUALS", "JobName": "nightly-sales", "State": "SUCCEEDED"}]},
    Actions=[{"JobName": "daily-report"}],
    StartOnCreation=True,
)

for name in ("nightly", "after-sales"):
    trigger = glue.get_trigger(Name=name)["Trigger"]
    print(trigger["Name"], trigger["Type"], trigger["State"])
`,
          output: ['nightly SCHEDULED ACTIVATED', 'after-sales CONDITIONAL ACTIVATED'],
          checks: [
            { expr: "glue_state['triggers']['nightly']['Schedule'].replace(' ', '') in ('cron(3020**?*)', 'cron(3020?***)')", message: t('2:00 a.m. in India is 20:30 UTC the evening before: minutes 30, hours 20.', 'भारतातले रात्रीचे 2:00 म्हणजे आदल्या संध्याकाळचे 20:30 UTC: मिनिटं 30, तास 20.') },
            { expr: "glue_state['triggers']['after-sales']['Predicate']['Conditions'][0]['JobName'] == 'nightly-sales' and glue_state['triggers']['after-sales']['Predicate']['Conditions'][0]['State'] == 'SUCCEEDED' and glue_state['triggers']['after-sales']['Actions'][0]['JobName'] == 'daily-report'", message: t('after-sales should wait for nightly-sales SUCCEEDED and start daily-report.', 'after-sales ने nightly-sales SUCCEEDED ची वाट पाहून daily-report सुरू करायला हवा.') },
          ],
          variants: [{ label: t('An account with more jobs', 'जास्त jobs असलेला account'), aws: { buckets: {}, glue: { jobs: { 'nightly-sales': {}, 'daily-report': {}, 'weekly-clean': {} } } }, output: ['nightly SCHEDULED ACTIVATED', 'after-sales CONDITIONAL ACTIVATED'] }],
          hints: [t('India is 5 hours 30 minutes ahead of UTC. 2:00 minus 5:30 is 20:30 of the day before.', 'भारत UTC च्या 5 तास 30 मिनिटं पुढे आहे. 2:00 वजा 5:30 म्हणजे आदल्या दिवसाचे 20:30.'), t('Predicate={"Conditions": [{"LogicalOperator": "EQUALS", "JobName": "nightly-sales", "State": "SUCCEEDED"}]}', 'Predicate={"Conditions": [{"LogicalOperator": "EQUALS", "JobName": "nightly-sales", "State": "SUCCEEDED"}]}')],
        },
        {
          kind: 'choice',
          prompt: t('Sam asks what the night costs. The job uses 10 workers of type G.1X (1 DPU each) and runs 30 minutes, at 0.44 dollars per DPU-hour. How much is one run?', 'Sam विचारतो एका रात्रीचा खर्च किती. job मध्ये G.1X चे 10 workers (प्रत्येकी 1 DPU) आहेत आणि तो 30 मिनिटं चालतो, दर 0.44 dollars प्रति DPU-hour. एका run चा खर्च किती?'),
          options: ['$0.22', '$2.20', '$4.40', '$13.20'],
          correct: [1],
          explain: t('10 DPU × 0.5 hour × 0.44 = 2.20 dollars. With 20 workers it might finish in 15 minutes and cost the same, but only if the work can really be split that well.', '10 DPU × 0.5 तास × 0.44 = 2.20 dollars. 20 workers सह तो 15 मिनिटांत संपू शकतो आणि खर्च तोच, पण काम खरंच तेवढं विभागता आलं तरच.'),
          hints: [t('DPUs × hours × price.', 'DPUs × तास × दर.')],
        },
      ],
    },
    exam: [
      { q: t('Bookmarks are enabled and transformation_ctx is set, but every run processes all files. What is the most likely cause?', 'bookmarks चालू आहेत आणि transformation_ctx दिलं आहे, तरी प्रत्येक run सगळ्या files process करतो. सगळ्यात शक्य कारण?'), options: [t('Too few workers', 'workers कमी'), t('job.commit() is missing', 'job.commit() नाही'), t('The files are too small', 'files फार लहान'), t('The cron has six fields', 'cron मध्ये सहा fields आहेत')], answer: 1, explain: t('The state is saved only by job.commit().', 'स्थिती फक्त job.commit() ने साठवली जाते.') },
      { q: t('A file that was already processed is uploaded again with corrections under the same name. What does the next run with bookmarks do?', 'आधीच process झालेली file दुरुस्त करून त्याच नावाने पुन्हा upload केली. bookmarks असलेला पुढचा run काय करतो?'), options: [t('Ignores it, the name is known', 'दुर्लक्ष करतो, नाव माहीत आहे'), t('Processes the whole file again, because its last-modified time is newer', 'पूर्ण file पुन्हा process करतो, कारण तिची last-modified वेळ नवी आहे'), t('Processes only the changed lines', 'फक्त बदललेल्या ओळी process करतो'), t('Deletes the old rows in the target', 'target मधल्या जुन्या rows पुसतो')], answer: 1, explain: t('So with mode append the old rows stay and the new ones are added. Overwrite the partition or merge by key.', 'म्हणून mode append असेल तर जुन्या rows राहतात आणि नव्या जोडल्या जातात. partition overwrite करा किंवा key नुसार merge करा.') },
      { q: t('Which schedule is 6:00 a.m. in India?', 'भारतातले सकाळी 6:00 कोणतं schedule?'), options: ['cron(0 6 * * ? *)', 'cron(30 0 * * ? *)', 'cron(30 11 * * ? *)', 'cron(0 30 * * ? *)'], answer: 1, explain: t('6:00 minus 5:30 is 0:30 UTC: minutes 30, hours 0.', '6:00 वजा 5:30 म्हणजे 0:30 UTC: मिनिटं 30, तास 0.') },
      { q: t('Why should the quality check run before the write and before the commit?', 'quality check लिहिण्याआधी आणि commit आधी का हवा?'), options: [t('It is faster', 'ते वेगवान असतं'), t('So bad data does not reach the lake, and the next run reads the same files again', 'म्हणजे चुकीचा डेटा lake मध्ये जात नाही, आणि पुढचा run त्याच files पुन्हा वाचतो'), t('Glue does not allow checks after a write', 'Glue लिहिल्यानंतर checks करू देत नाही'), t('Because commit deletes the data', 'कारण commit डेटा पुसतं')], answer: 1, explain: t('No write, no commit: after the source is fixed, a simple rerun is enough.', 'write नाही, commit नाही: source दुरुस्त झाला की साधा rerun पुरतो.') },
    ],
    recap: { icon: '🪶', line: t('Bookmark = enable + transformation_ctx + commit. Handle the empty night, write cron in UTC, gate before write, and know your DPU-hours.', 'bookmark = enable + transformation_ctx + commit. रिकामी रात्र हाताळा, cron UTC मध्ये लिहा, लिहिण्याआधी gate, आणि तुमचे DPU-hours माहीत ठेवा.') },
    interview: [
      { q: t('How do Glue job bookmarks work?', 'Glue job bookmarks कसे काम करतात?'), a: t('Glue stores state per job name and transformation_ctx. For S3 it uses the last-modified time of the objects, for JDBC the bookmark key columns. The state is read at job.init and saved at job.commit, so a failed run does not move it. They must be enabled with the job-bookmark-option argument.', 'Glue प्रत्येक job नाव आणि transformation_ctx साठी स्थिती साठवतं. S3 साठी objects ची last-modified वेळ, JDBC साठी bookmark key columns. स्थिती job.init ला वाचली जाते आणि job.commit ला साठवली जाते, म्हणून बिघडलेला run ती पुढे नेत नाही. job-bookmark-option argument ने ते चालू करावे लागतात.') },
      { q: t('Do bookmarks guarantee exactly-once?', 'bookmarks exactly-once ची हमी देतात का?'), a: t('No. If the job writes and then dies before commit, the next run processes the same files again. So the write must be idempotent: overwrite the affected partitions, or MERGE by key into an Iceberg, Delta or Redshift table.', 'नाही. job ने लिहिलं आणि commit आधी बंद पडला, तर पुढचा run त्याच files पुन्हा process करतो. म्हणून write idempotent हवं: संबंधित partitions overwrite करा, किंवा Iceberg, Delta किंवा Redshift table मध्ये key नुसार MERGE करा.') },
      { q: t('A nightly Glue job failed at 2 a.m. What are your steps?', 'रात्री 2 ला Glue job बिघडला. तुमच्या steps काय?'), a: t('Read the ErrorMessage of the run and the CloudWatch error log. Decide the kind: data, permission, memory, or a short AWS problem. Check what was already written. Fix the cause, rerun with the same arguments, compare the counts, and tell the people who read the report. Later I add a test or a check, so it cannot happen silently again.', 'run चा ErrorMessage आणि CloudWatch error log वाचते. प्रकार ठरवते: डेटा, permission, memory, की AWS ची तात्पुरती अडचण. आधीच काय लिहिलं गेलं ते तपासते. कारण दुरुस्त करते, त्याच arguments सह पुन्हा चालवते, counts तुलना करते, आणि report वाचणाऱ्यांना कळवते. नंतर test किंवा check जोडते, म्हणजे ते पुन्हा गुपचूप होणार नाही.') },
      { q: t('How do you reduce the cost of a Glue job?', 'Glue job चा खर्च कसा कमी कराल?'), a: t('Read less: partitions, Parquet, bookmarks. Turn on auto scaling so idle workers go away. Choose the right number of workers from the metrics. Use Flex for jobs that are not urgent. Set a timeout so a hanging job cannot run all night. For tiny jobs use Python shell or Lambda instead of Spark.', 'कमी वाचा: partitions, Parquet, bookmarks. auto scaling चालू करते म्हणजे रिकामे workers निघून जातात. metrics वरून workers ची योग्य संख्या निवडते. घाई नसलेल्या jobs साठी Flex. timeout ठेवते म्हणजे अडकलेला job रात्रभर चालणार नाही. अगदी छोट्या jobs साठी Spark ऐवजी Python shell किंवा Lambda वापरते.') },
      { q: t('Triggers, workflows, Step Functions, Airflow: when which one?', 'triggers, workflows, Step Functions, Airflow: कधी कोणतं?'), a: t('A trigger for one job on a schedule or after another job. A Glue workflow when all steps are Glue crawlers and jobs. Step Functions when the flow also needs Lambda, waiting, branches and error paths. Airflow when many pipelines over many systems need one place, backfills and history.', 'schedule वर किंवा दुसऱ्या job नंतर एक job चालवायला trigger. सगळ्या steps Glue crawlers आणि jobs असतील तर Glue workflow. flow मध्ये Lambda, थांबणं, branches आणि error मार्ग हवे असतील तर Step Functions. अनेक systems वरच्या अनेक pipelines ना एक जागा, backfills आणि history हवी असेल तर Airflow.') },
      { q: t('How do you monitor data quality in Glue?', 'Glue मध्ये data quality वर लक्ष कसं ठेवाल?'), a: t('With Glue Data Quality rules in DQDL, for example Completeness, Uniqueness, RowCount and ColumnValues, on a catalog table or inside the job. Or with my own checks in the job: count, compare, raise. Important rules stop the job, the others only send a warning.', 'DQDL मधल्या Glue Data Quality rules ने, उदा. Completeness, Uniqueness, RowCount आणि ColumnValues, catalog table वर किंवा job च्या आत. किंवा job मधल्या माझ्या स्वतःच्या checks ने: मोजा, तुलना करा, raise करा. महत्त्वाचे rules job थांबवतात, बाकीचे फक्त इशारा देतात.') },
      { q: t('How would you load two years of old data with a job that uses bookmarks?', 'bookmarks वापरणाऱ्या job ने दोन वर्षांचा जुना डेटा कसा load कराल?'), a: t('As a backfill, separate from the nightly run: the same script with bookmarks disabled and arguments for a date range, a month at a time, overwriting partitions. Then I check the counts per day and let the nightly job continue with its own bookmark.', 'रात्रीच्या run पासून वेगळा backfill म्हणून: तीच script, bookmarks बंद, आणि तारखांच्या range चे arguments, एका वेळी एक महिना, partitions overwrite करत. मग प्रत्येक दिवसाचे counts तपासते आणि रात्रीचा job त्याच्या स्वतःच्या bookmark सह चालू ठेवते.') },
    ],
  },
  // ───────────────────────── G1.5 boss
  {
    id: 'gl1-5',
    code: 'G1.5',
    level: 'advanced',
    isBoss: true,
    title: t('Boss: The Two A.M. Pipeline', 'Boss: रात्री दोनची Pipeline'),
    skill: 'end-to-end Glue pipeline: catalog read, choice columns, quarantine, bookmark over several nights, job definition, retry and alarm',
    realLife: {
      place: 'station',
      title: t('The night milk train', 'रात्रीची दुधाची गाडी'),
      story: t(
        'Every night at two the milk train stops at Miraj for eleven minutes. The team knows exactly what to do. They read the list of cans that came after yesterday\'s train, only the new ones. Each can is opened: good milk goes to the dairy wagon, doubtful milk goes to a separate wagon with a note, and never onto the ground. The master writes the number of cans in the book: in, good, doubtful. Only then the green flag. If a wheel breaks, a second engine is called once. If that fails too, somebody phones the station master at home. Nobody stands on the platform wondering why it is so quiet.',
        'रोज रात्री दोनला दुधाची गाडी मिरजेला अकरा मिनिटं थांबते. टीमला नेमकं काय करायचं ते माहीत आहे. कालच्या गाडीनंतर आलेल्या कॅनची यादी वाचायची, फक्त नव्यांची. प्रत्येक कॅन उघडून पाहायचा: चांगलं दूध डेअरीच्या डब्यात, शंका असलेलं दूध चिठ्ठीसह वेगळ्या डब्यात, जमिनीवर कधीच नाही. मास्तर वहीत कॅनची संख्या लिहितात: आलेले, चांगले, शंका असलेले. मगच हिरवा झेंडा. चाक बिघडलं तर एकदा दुसरं इंजिन बोलावलं जातं. तेही बिघडलं तर कोणीतरी स्टेशन मास्तरांना घरी फोन करतं. इतकी शांतता का, असा विचार करत कोणीच platform वर उभं राहत नाही.',
      ),
      scene: {
        type: 'steps',
        steps: [
          { icon: '📋', label: 'Only the new cans (bookmark)', mr: 'फक्त नवे कॅन (bookmark)' },
          { icon: '🥛', label: 'Good milk or doubtful milk (choice, quarantine)', mr: 'चांगलं की शंका असलेलं दूध (choice, quarantine)' },
          { icon: '📒', label: 'Write the numbers (counts)', mr: 'संख्या लिहा (counts)' },
          { icon: '🟢', label: 'Green flag (commit)', mr: 'हिरवा झेंडा (commit)' },
          { icon: '📞', label: 'Second engine, then phone (retry, alarm)', mr: 'दुसरं इंजिन, मग फोन (retry, alarm)' },
        ],
      },
    },
    solves: {
      dialogue: [
        { who: 'gremlin', mood: 'smug', text: t('night one: normal. night two: "ten bags". night three: nothing. night four: i cut the wire. i planned your whole week.', 'पहिली रात्र: नेहमीसारखी. दुसरी: "ten bags". तिसरी: काहीच नाही. चौथी: मी वायर कापतो. तुमचा पूर्ण आठवडा मी plan केलाय.') },
        { who: 'sam', mood: 'worried', text: t('300 mandis pay their farmers from this table at 9 in the morning.', '300 मंड्या सकाळी 9 ला या table वरून शेतकऱ्यांना पैसे देतात.') },
        { who: 'rex', mood: 'neutral', text: t('So we build it for the bad nights. The good ones take care of themselves.', 'म्हणून आपण ती वाईट रात्रींसाठी बनवू. चांगल्या रात्री स्वतःची काळजी घेतात.') },
        { who: 'meera', mood: 'happy', text: t('Four rounds, {name}. Read, separate, survive the week, and set the guard.', 'चार फेऱ्या, {name}. वाचा, वेगळं करा, आठवडा पार करा, आणि पहारा बसवा.') },
      ],
      problem: t('A pipeline that works on a normal night is not enough: odd types, quiet nights and failures all come in the same week.', 'नेहमीच्या रात्री चालणारी pipeline पुरेशी नाही: विचित्र types, शांत रात्री आणि बिघाड एकाच आठवड्यात येतात.'),
      solution: t('One Glue job with a bookmark, a settled choice column, a quarantine folder and honest counts, plus a small guard script that retries once and then calls a person.', 'bookmark, सोडवलेला choice column, quarantine folder आणि खरे counts असलेला एक Glue job, आणि एकदा retry करून मग माणसाला बोलावणारी छोटी पहारेकरी script.'),
    },
    lesson: [
      t('The data plane is the job itself: from_catalog with transformation_ctx, resolveChoice, split good and bad, write, commit. The control plane is everything around it: the job definition, the trigger, retries, and the alarm. Test both. Most 2 a.m. calls come from the control plane or from data that nobody expected.',
        'data plane म्हणजे job स्वतः: transformation_ctx सह from_catalog, resolveChoice, चांगलं आणि चुकीचं वेगळं करणं, write, commit. control plane म्हणजे त्याभोवतीचं सगळं: job definition, trigger, retries, alarm. दोन्ही तपासा. रात्री 2 चे बहुतेक फोन control plane मुळे किंवा कोणीच अपेक्षा न केलेल्या डेटामुळे येतात.'),
      t('Quarantine is better than deleting and better than stopping, when only a few rows are bad. The good rows go to the lake, so farmers are paid. The bad rows go to a separate folder with their original text, so a person can repair them. The printed counts must add up: new = good + bad.',
        'फक्त काही rows चुकीच्या असतील तेव्हा quarantine हे delete करण्यापेक्षा आणि थांबण्यापेक्षा चांगलं. चांगल्या rows lake मध्ये जातात, म्हणून शेतकऱ्यांना पैसे मिळतात. चुकीच्या rows त्यांच्या मूळ text सह वेगळ्या folder मध्ये जातात, म्हणजे माणूस त्या दुरुस्त करू शकतो. print केलेले counts जुळायला हवेत: नव्या = good + bad.'),
      t('With make_cols the shape of the table depends on the night. On a clean night there is one column qty_kg. On a night with both kinds there are qty_kg_long and qty_kg_string. If every value was a word, there is only a string column. Good code asks df.columns first and brings all nights to one shape. This is a real trap that shows up only after days in production.',
        'make_cols मुळे table चा आकार रात्रीवर ठरतो. स्वच्छ रात्री qty_kg हा एकच column असतो. दोन्ही प्रकार असलेल्या रात्री qty_kg_long आणि qty_kg_string. सगळ्या values शब्द असतील तर फक्त string column. चांगला code आधी df.columns विचारतो आणि सगळ्या रात्री एकाच आकारात आणतो. हा खरा सापळा आहे, जो production मध्ये अनेक दिवसांनीच दिसतो.'),
      t('A retry helps against short problems. It does not help against bad data or a missing permission, and endless retries only cost money. One retry, then an alarm with the run id and the error message. A good alarm tells what failed, when, and what to look at first.',
        'retry छोट्या अडचणींवर उपयोगी. चुकीचा डेटा किंवा नसलेली permission यावर त्याचा उपयोग नाही, आणि न संपणारे retries फक्त पैसे खातात. एक retry, मग run id आणि error message सह alarm. चांगला alarm सांगतो: काय बिघडलं, कधी, आणि आधी काय पाहायचं.'),
    ],
    syntax: {
      template: `sales = glueContext.create_dynamic_frame.from_catalog(
    database="kisan", table_name="sales", transformation_ctx="sales")

if sales.count() == 0:
    print("nothing new tonight")
else:
    df = sales.resolveChoice(choice="make_cols").toDF()
    good, bad = split_sales(df)
    good.write.mode("append").partitionBy("dt").parquet("s3://kisan-lake/sales/")
    bad.write.mode("append").json("s3://kisan-lake/quarantine/")
job.commit()`,
      parts: [
        { code: 'resolveChoice(choice="make_cols")', means: t('Each type gets its own column. Nothing is lost.', 'प्रत्येक type ला वेगळा column. काहीच हरवत नाही.') },
        { code: 'split_sales(df)', means: t('Your function: returns two DataFrames, good and bad.', 'तुमचं function: good आणि bad असे दोन DataFrames देतं.') },
        { code: 's3://kisan-lake/quarantine/', means: t('The separate wagon for doubtful rows.', 'शंका असलेल्या rows साठी वेगळा डबा.') },
      ],
      example: [
        { code: 'if "qty_kg_long" not in df.columns:', note: t('A clean night. Bring it to the same shape as the others.', 'स्वच्छ रात्र. तिला बाकीच्यांसारख्याच आकारात आणा.') },
        { code: '    df = df.withColumnRenamed("qty_kg", "qty_kg_long")', note: t('Now the rest of the code needs only one version.', 'आता पुढच्या code ची एकच version लागते.') },
      ],
      pitfall: t('Do not test only the first night. Run the job at least three times: a normal night, a bad night, an empty night.', 'फक्त पहिली रात्र तपासू नका. job किमान तीनदा चालवा: नेहमीची रात्र, वाईट रात्र, रिकामी रात्र.'),
    },
    practice: {
      intro: t('Build the pipeline round by round. The table kisan.sales is in the catalog. Bookmarks are enabled in the job options.', 'pipeline फेरीफेरीने बनवा. kisan.sales हा table catalog मध्ये आहे. job options मध्ये bookmarks चालू आहेत.'),
      steps: [
        {
          kind: 'python',
          prompt: t('Round 1: one shape for every night. Write same_shape(dyf): it returns a DataFrame that always has the columns qty_kg_long and qty_kg_string (and no qty_kg), also when the night was clean.', 'फेरी 1: प्रत्येक रात्रीसाठी एकच आकार. same_shape(dyf) लिहा: ते असा DataFrame देतं ज्यात नेहमी qty_kg_long आणि qty_kg_string columns असतात (आणि qty_kg नसतो), रात्र स्वच्छ असली तरी.'),
          aws: account({ [D(24)]: S24 }, BOOKMARK),
          starter: `${JOB_HEAD}${B_READ}
def same_shape(dyf):
    df = dyf.resolveChoice(choice="make_cols").toDF()
    # TODO: a clean night has only qty_kg
    return df

shaped = same_shape(sales)
shaped.show()
print(sorted(c for c in shaped.columns if c.startswith("qty")))
job.commit()
`,
          solution: `${JOB_HEAD}${B_READ}
def same_shape(dyf):
    df = dyf.resolveChoice(choice="make_cols").toDF()
    if "qty_kg_long" not in df.columns:
        df = (df.withColumnRenamed("qty_kg", "qty_kg_long")
            .withColumn("qty_kg_string", F.lit(None).cast("string")))
    return df

shaped = same_shape(sales)
shaped.show()
print(sorted(c for c in shaped.columns if c.startswith("qty")))
job.commit()
`,
          outputIncludes: ["['qty_kg_long', 'qty_kg_string']"],
          checks: [{ expr: "sorted((r.sale_id, r.qty_kg_long, r.qty_kg_string) for r in shaped.collect()) == [(4, 60, None), (5, None, 'ten bags'), (6, 300, None)]", message: t('Sale 5 keeps its text "ten bags" in qty_kg_string.', 'sale 5 चा "ten bags" हा text qty_kg_string मध्ये राहतो.') }],
          variants: [{ label: t('A clean night', 'स्वच्छ रात्र'), aws: account({ [D(23)]: S23 }, BOOKMARK), outputIncludes: ["['qty_kg_long', 'qty_kg_string']"], checks: [{ expr: "sorted((r.sale_id, r.qty_kg_long, r.qty_kg_string) for r in shaped.collect()) == [(1, 500, None), (2, 900, None), (3, 120, None)]", message: t('On a clean night the numbers go to qty_kg_long and the text column is NULL.', 'स्वच्छ रात्री numbers qty_kg_long मध्ये जातात आणि text column NULL असतो.') }] }],
          hints: [t('if "qty_kg_long" not in df.columns: rename qty_kg and add an empty text column.', 'if "qty_kg_long" not in df.columns: qty_kg चं नाव बदला आणि रिकामा text column जोडा.'), t('An empty text column: .withColumn("qty_kg_string", F.lit(None).cast("string"))', 'रिकामा text column: .withColumn("qty_kg_string", F.lit(None).cast("string"))')],
          successLine: t('HIT! Clean night or messy night, the next step sees the same table.', 'HIT! रात्र स्वच्छ असो वा गोंधळाची, पुढच्या step ला एकच table दिसतो.'),
        },
        {
          kind: 'python',
          prompt: t('Round 2: good milk and doubtful milk. Complete split_sales(df): bad has the rows without a readable quantity; good has sale_id, mandi, crop, qty_kg, value (quantity × price, 2 decimals) and dt. Print "new N = good G + bad B".', 'फेरी 2: चांगलं दूध आणि शंका असलेलं दूध. split_sales(df) पूर्ण करा: bad मध्ये quantity वाचता न येणाऱ्या rows; good मध्ये sale_id, mandi, crop, qty_kg, value (quantity × price, 2 decimals) आणि dt. "new N = good G + bad B" print करा.'),
          aws: account({ [D(24)]: S24 }, BOOKMARK),
          starter: `${JOB_HEAD}${B_READ}
def split_sales(df):
    if "qty_kg_long" not in df.columns:
        df = (df.withColumnRenamed("qty_kg", "qty_kg_long")
            .withColumn("qty_kg_string", F.lit(None).cast("string")))
    bad = df.filter(F.col("qty_kg_long").isNull())
    good = df     # TODO: readable rows, value, the final columns
    return good, bad

df = sales.resolveChoice(choice="make_cols").toDF()
good, bad = split_sales(df)
good.show()
print(f"new {df.count()} = good {good.count()} + bad {bad.count()}")
job.commit()
`,
          solution: `${JOB_HEAD}${B_READ}
def split_sales(df):
    if "qty_kg_long" not in df.columns:
        df = (df.withColumnRenamed("qty_kg", "qty_kg_long")
            .withColumn("qty_kg_string", F.lit(None).cast("string")))
    bad = df.filter(F.col("qty_kg_long").isNull())
    good = (df.filter(F.col("qty_kg_long").isNotNull())
        .withColumn("value", F.round(F.col("qty_kg_long") * F.col("price"), 2))
        .select("sale_id", "mandi", "crop", F.col("qty_kg_long").alias("qty_kg"), "value", "dt"))
    return good, bad

df = sales.resolveChoice(choice="make_cols").toDF()
good, bad = split_sales(df)
good.show()
print(f"new {df.count()} = good {good.count()} + bad {bad.count()}")
job.commit()
`,
          outputIncludes: ['new 3 = good 2 + bad 1'],
          checks: [{ expr: "good.columns == ['sale_id', 'mandi', 'crop', 'qty_kg', 'value', 'dt']", message: t('good should have sale_id, mandi, crop, qty_kg, value, dt.', 'good मध्ये sale_id, mandi, crop, qty_kg, value, dt हवेत.') }, { expr: "sorted((r.sale_id, r.value) for r in good.collect()) == [(4, 4800.0), (6, 6300.0)]", message: t('60 × 80 = 4800 and 300 × 21 = 6300.', '60 × 80 = 4800 आणि 300 × 21 = 6300.') }],
          variants: [{ label: t('A clean night', 'स्वच्छ रात्र'), aws: account({ [D(23)]: S23 }, BOOKMARK), outputIncludes: ['new 3 = good 3 + bad 0'], checks: [{ expr: "sorted((r.sale_id, r.value) for r in good.collect()) == [(1, 11250.0), (2, 17100.0), (3, 3600.0)]", message: t('On a clean night all rows are good.', 'स्वच्छ रात्री सगळ्या rows चांगल्या असतात.') }] }],
          hints: [t('good is the opposite filter: isNotNull().', 'good म्हणजे उलट filter: isNotNull().'), t('.withColumn("value", F.round(F.col("qty_kg_long") * F.col("price"), 2)), then select with F.col("qty_kg_long").alias("qty_kg")', '.withColumn("value", F.round(F.col("qty_kg_long") * F.col("price"), 2)), मग select मध्ये F.col("qty_kg_long").alias("qty_kg")')],
          successLine: t('HIT! 3 in, 2 good, 1 doubtful. The book is honest.', 'HIT! 3 आले, 2 चांगले, 1 शंका असलेला. वही खरी आहे.'),
        },
        {
          kind: 'python',
          prompt: t('Round 3: survive the week. The lab runs your job for four nights: normal, "ten bags", nothing, and new sales. Write good to s3://kisan-lake/sales/ (Parquet, by dt), bad to s3://kisan-lake/quarantine/ (JSON, only if there are any). On an empty night print "nothing new tonight". Commit every night.', 'फेरी 3: आठवडा पार करा. lab तुमचा job चार रात्री चालवतो: नेहमीची, "ten bags", काहीच नाही, आणि नवी विक्री. good s3://kisan-lake/sales/ मध्ये लिहा (Parquet, dt नुसार), bad s3://kisan-lake/quarantine/ मध्ये (JSON, असतील तरच). रिकाम्या रात्री "nothing new tonight" print करा. रोज रात्री commit करा.'),
          aws: account({ [D(23)]: S23 }, { ...BOOKMARK, runs: [{ label: 'ten bags from Latur', arrivals: { 'kisan-raw': { [D(24)]: S24 } } }, { label: 'festival, no files' }, { label: 'back to normal', arrivals: { 'kisan-raw': { [D(25)]: S25 } } }] }),
          starter: `${JOB_HEAD}${B_READ}${B_SPLIT}
# TODO: the empty night
good, bad = split_sales(sales.resolveChoice(choice="make_cols").toDF())
# TODO: write good, write bad only when there is something
print("good:", good.count(), "bad:", bad.count())
# TODO: the green flag
`,
          solution: `${JOB_HEAD}${B_READ}${B_SPLIT}${B_WRITE}`,
          output: ['good: 3 bad: 0', '=== Job run 2 (ten bags from Latur) ===', 'good: 2 bad: 1', '=== Job run 3 (festival, no files) ===', 'nothing new tonight', '=== Job run 4 (back to normal) ===', 'good: 2 bad: 0'],
          checks: [
            { expr: lake("['sale_id']", '[(1,), (2,), (3,), (4,), (6,), (7,), (8,)]'), message: t('The lake should have sales 1, 2, 3, 4, 6, 7, 8, each once.', 'lake मध्ये sales 1, 2, 3, 4, 6, 7, 8 प्रत्येकी एकदा हव्यात.') },
            { expr: "[(r['sale_id'], r['qty_kg_string']) for r in out_rows('s3://kisan-lake/quarantine/', 'json')] == [(5, 'ten bags')]", message: t('The quarantine should have sale 5 with its original text.', 'quarantine मध्ये sale 5 तिच्या मूळ text सह हवी.') },
            { expr: "glue_state['commits'] == 4", message: t('Commit on all four nights.', 'चारही रात्री commit करा.') },
          ],
          variants: [{ label: t('A week that starts with a bad night', 'वाईट रात्रीने सुरू होणारा आठवडा'), aws: account({ [D(24)]: S24 }, { ...BOOKMARK, runs: [{}, { arrivals: { 'kisan-raw': { [D(23)]: S23 } } }] }), output: ['good: 2 bad: 1', '=== Job run 2 ===', 'nothing new tonight', '=== Job run 3 ===', 'good: 3 bad: 0'], checks: [{ expr: lake("['sale_id']", '[(1,), (2,), (3,), (4,), (6,)]'), message: t('Each good sale once.', 'प्रत्येक चांगली sale एकदाच.') }] }],
          hints: [t('if sales.count() == 0: print(...) else: split, write, print. job.commit() after both.', 'if sales.count() == 0: print(...) else: split, write, print. दोन्हींनंतर job.commit().'), t('good.write.mode("append").partitionBy("dt").parquet("s3://kisan-lake/sales/")\nif bad.count() > 0:\n    bad.write.mode("append").json("s3://kisan-lake/quarantine/")', 'good.write.mode("append").partitionBy("dt").parquet("s3://kisan-lake/sales/")\nif bad.count() > 0:\n    bad.write.mode("append").json("s3://kisan-lake/quarantine/")')],
          successLine: t('HIT! Four nights, every sale once, and "ten bags" is waiting for a phone call.', 'HIT! चार रात्री, प्रत्येक sale एकदाच, आणि "ten bags" फोनची वाट पाहतंय.'),
        },
        {
          kind: 'python',
          prompt: t('Last round: the guard. Write guard(name): start the job and wait for its end. If it did not succeed, start it one more time. Return "ok" after a success, or call alarm(name, error message) and return "alarm" after two failures. Never try a third time.', 'शेवटची फेरी: पहारेकरी. guard(name) लिहा: job सुरू करा आणि संपेपर्यंत थांबा. यशस्वी झाला नाही तर अजून एकदाच सुरू करा. यशानंतर "ok" परत द्या, किंवा दोन अपयशांनंतर alarm(name, error message) call करा आणि "alarm" परत द्या. तिसरा प्रयत्न कधीच नाही.'),
          aws: { buckets: {}, glue: { jobs: { 'nightly-sales': { outcomes: ['FAILED', 'SUCCEEDED'], error: 'Network error: connection reset' } } } },
          starter: `import time
import boto3

glue = boto3.client("glue")
END = ("SUCCEEDED", "FAILED", "TIMEOUT", "STOPPED", "ERROR")

def alarm(name, error):
    print("CALLING THE STATION MASTER:", name, "|", error)

def run_once(name):
    run_id = glue.start_job_run(JobName=name)["JobRunId"]
    while True:
        run = glue.get_job_run(JobName=name, RunId=run_id)["JobRun"]
        if run["JobRunState"] in END:
            return run
        time.sleep(30)

def guard(name):
    run = run_once(name)
    # TODO: one retry, then the alarm
    return run["JobRunState"]

print(guard("nightly-sales"))
`,
          solution: `import time
import boto3

glue = boto3.client("glue")
END = ("SUCCEEDED", "FAILED", "TIMEOUT", "STOPPED", "ERROR")

def alarm(name, error):
    print("CALLING THE STATION MASTER:", name, "|", error)

def run_once(name):
    run_id = glue.start_job_run(JobName=name)["JobRunId"]
    while True:
        run = glue.get_job_run(JobName=name, RunId=run_id)["JobRun"]
        if run["JobRunState"] in END:
            return run
        time.sleep(30)

def guard(name):
    for attempt in range(2):
        run = run_once(name)
        if run["JobRunState"] == "SUCCEEDED":
            return "ok"
    alarm(name, run.get("ErrorMessage"))
    return "alarm"

print(guard("nightly-sales"))
`,
          output: ['ok'],
          checks: [{ expr: "len(glue_state['runs']) == 2", message: t('The first run fails and the second succeeds, so there should be exactly 2 runs.', 'पहिला run बिघडतो आणि दुसरा यशस्वी होतो, म्हणून बरोबर 2 runs हवेत.') }],
          variants: [
            { label: t('Gremlin cut the wire: it always fails', 'Gremlin ने वायर कापली: नेहमी बिघडतो'), aws: { buckets: {}, glue: { jobs: { 'nightly-sales': { outcomes: ['FAILED'], error: 'AccessDenied: s3:PutObject' } } } }, output: ['CALLING THE STATION MASTER: nightly-sales | AccessDenied: s3:PutObject', 'alarm'] },
            { label: t('A good night: one run is enough', 'चांगली रात्र: एकच run पुरतो'), aws: { buckets: {}, glue: { jobs: { 'nightly-sales': { outcomes: ['SUCCEEDED'] } } } }, output: ['ok'], checks: [{ expr: "len(glue_state['runs']) == 1", message: t('Do not start a second run after a success.', 'यशानंतर दुसरा run सुरू करू नका.') }] },
            { label: t('A timeout is also a failure', 'timeout पण अपयशच'), aws: { buckets: {}, glue: { jobs: { 'nightly-sales': { outcomes: ['TIMEOUT', 'STOPPED'], error: 'took too long' } } } }, output: ['CALLING THE STATION MASTER: nightly-sales | took too long', 'alarm'] },
          ],
          hints: [t('for attempt in range(2): run it; if it succeeded, return "ok" at once.', 'for attempt in range(2): चालवा; यशस्वी झाला तर लगेच "ok" परत द्या.'), t('After the loop: alarm(name, run.get("ErrorMessage")) and return "alarm".', 'loop नंतर: alarm(name, run.get("ErrorMessage")) आणि return "alarm".')],
          successLine: t('KNOCKOUT! The pipeline runs at two, repairs itself once, and calls only when a human is really needed.', 'KNOCKOUT! pipeline दोनला चालते, एकदा स्वतःला सावरते, आणि खरंच माणूस लागतो तेव्हाच फोन करते.'),
        },
      ],
    },
    exam: [
      { q: t('A night has 10,000 good rows and 3 unreadable ones. What is the best default?', 'एका रात्री 10,000 चांगल्या rows आणि 3 न वाचता येणाऱ्या आहेत. सगळ्यात चांगला default कोणता?'), options: [t('Stop the whole job', 'पूर्ण job थांबवा'), t('Delete the 3 rows', 'त्या 3 rows delete करा'), t('Write the good rows, put the 3 in quarantine, and report the counts', 'चांगल्या rows लिहा, 3 quarantine मध्ये ठेवा, आणि counts कळवा'), t('Write 0 as the quantity', 'quantity म्हणून 0 लिहा')], answer: 2, explain: t('The business continues and nothing is lost. Above a limit, stop the job instead.', 'काम चालू राहतं आणि काहीच हरवत नाही. मर्यादेपेक्षा जास्त असतील तर मात्र job थांबवा.') },
      { q: t('A job failed with AccessDenied. What does a retry do?', 'job AccessDenied ने बिघडला. retry काय करतो?'), options: [t('Usually works the second time', 'दुसऱ्यांदा बहुतेक चालतं'), t('Fails again and costs money; the role must be fixed', 'पुन्हा बिघडतो आणि पैसे जातात; role दुरुस्त करायला हवा'), t('Changes the role by itself', 'role आपोआप बदलतो'), t('Moves the bookmark', 'bookmark पुढे नेतो')], answer: 1, explain: t('Retries help only against short-lived problems, like a network error.', 'retries फक्त तात्पुरत्या अडचणींवर उपयोगी, उदा. network error.') },
      { q: t('The job wrote good rows, then crashed before job.commit(). What happens in the next run with append?', 'job ने चांगल्या rows लिहिल्या, मग job.commit() आधी crash झाला. append असलेल्या पुढच्या run मध्ये काय होतं?'), options: [t('The files are skipped', 'files वगळल्या जातात'), t('The files are read again and the good rows are written twice', 'files पुन्हा वाचल्या जातात आणि चांगल्या rows दोनदा लिहिल्या जातात'), t('The job cannot start', 'job सुरूच होत नाही'), t('Glue deletes the first copy', 'Glue पहिली copy पुसतं')], answer: 1, explain: t('Bookmarks give at-least-once. For a safe rerun overwrite the dt partitions, or merge by sale_id.', 'bookmarks at-least-once देतात. सुरक्षित rerun साठी dt partitions overwrite करा, किंवा sale_id नुसार merge करा.') },
      { q: t('Why did we check df.columns after make_cols?', 'make_cols नंतर df.columns का तपासले?'), options: [t('To count the rows', 'rows मोजायला'), t('Because the extra columns exist only on nights with two types', 'कारण जास्तीचे columns फक्त दोन types असलेल्या रात्रीच असतात'), t('Because Glue sorts columns', 'कारण Glue columns sort करतं'), t('Because Parquet needs it', 'कारण Parquet ला ते लागतं')], answer: 1, explain: t('On a clean night the column keeps its name qty_kg.', 'स्वच्छ रात्री column चं नाव qty_kg च राहतं.') },
    ],
    recap: { icon: '🚂', line: t('Only new files, one shape for every night, good to the lake, doubtful to quarantine, commit, one retry, then a call.', 'फक्त नव्या files, प्रत्येक रात्रीसाठी एकच आकार, चांगलं lake मध्ये, शंकेचं quarantine मध्ये, commit, एक retry, मग फोन.') },
    outro: [
      { who: 'gremlin', mood: 'angry', text: t('i cut the wire and it just... phoned someone. rude.', 'मी वायर कापली आणि तिने सरळ... कोणालातरी फोन केला. उद्धट.') },
      { who: 'sam', mood: 'happy', text: t('9 o\'clock. 300 mandis, every farmer paid. And Latur says ten bags are 500 kilos.', '9 वाजले. 300 मंड्या, प्रत्येक शेतकऱ्याला पैसे. आणि लातूर म्हणतं दहा पोती म्हणजे 500 किलो.') },
      { who: 'meera', mood: 'happy', text: t('The lake is full and clean, {name}. Next the managers want to ask it questions. Time for a data warehouse.', 'lake भरलेला आणि स्वच्छ आहे, {name}. आता managers ना त्याला प्रश्न विचारायचे आहेत. data warehouse ची वेळ आली.') },
    ],
    interview: [
      { q: t('Design a nightly pipeline from S3 raw files to a clean table.', 'S3 मधल्या raw files पासून clean table पर्यंत रात्रीची pipeline design करा.'), a: t('Raw files land in S3 by date. A scheduled Glue job reads only new files with a bookmark, settles types, validates, writes good rows as partitioned Parquet or Iceberg and bad rows to quarantine, and commits. The Data Catalog makes it available to Athena. EventBridge and SNS send an alarm on failure, and counts per run are logged.', 'raw files S3 मध्ये तारखेनुसार येतात. scheduled Glue job bookmark ने फक्त नव्या files वाचतो, types ठरवतो, तपासतो, चांगल्या rows partitioned Parquet किंवा Iceberg मध्ये आणि चुकीच्या quarantine मध्ये लिहितो, आणि commit करतो. Data Catalog मुळे ते Athena ला मिळतं. बिघाड झाला तर EventBridge आणि SNS alarm पाठवतात, आणि प्रत्येक run चे counts log होतात.') },
      { q: t('How do you test such a pipeline before production?', 'production च्या आधी अशी pipeline कशी तपासाल?'), a: t('Unit tests for the split and shape functions with small DataFrames. Then a run in a test account over several "nights": normal, bad types, empty, a corrected file, and a crash before commit. I check the row counts, no duplicates by key, the quarantine content and that the alarm really arrives.', 'split आणि shape functions साठी छोट्या DataFrames सह unit tests. मग test account मध्ये अनेक "रात्री" चालवते: नेहमीची, चुकीचे types, रिकामी, दुरुस्त file, आणि commit आधी crash. row counts, key नुसार duplicates नाहीत, quarantine मधला डेटा, आणि alarm खरंच येतो का ते तपासते.') },
      { q: t('How would you make the append in this pipeline safe for reruns?', 'या pipeline मधलं append reruns साठी सुरक्षित कसं कराल?'), a: t('Either overwrite the dt partitions that this run touches, reading the whole day again, or use a table format with MERGE such as Iceberg and match on sale_id. Then a rerun changes nothing.', 'एकतर पूर्ण दिवस पुन्हा वाचून हा run स्पर्श करतो ते dt partitions overwrite करायचे, किंवा MERGE असलेलं table format (उदा. Iceberg) वापरून sale_id वर जुळवायचं. मग rerun ने काहीच बदलत नाही.') },
      { q: t('What do you put into an alarm message?', 'alarm message मध्ये काय लिहाल?'), a: t('The job name, run id, time, error message, how many rows were expected and written, who is affected, and a link to the logs and the runbook. The person who wakes up should know the first step at once.', 'job चं नाव, run id, वेळ, error message, अपेक्षित आणि लिहिलेल्या rows, कोणावर परिणाम होतो, आणि logs आणि runbook ची link. उठलेल्या माणसाला पहिली step लगेच कळायला हवी.') },
      { q: t('What happens to quarantined rows afterwards?', 'quarantine मधल्या rows चं नंतर काय होतं?'), a: t('Someone owns them. They are reviewed, corrected at the source and sent again as a new file, so the normal job processes them. I also watch the number per day: when it grows, the source has changed.', 'त्यांचा कोणीतरी मालक असतो. त्या तपासल्या जातात, मूळ ठिकाणी दुरुस्त होतात आणि नव्या file मध्ये पुन्हा पाठवल्या जातात, म्हणजे नेहमीचा job त्या process करतो. रोजची संख्या पण मी पाहते: ती वाढली म्हणजे source बदलला.') },
      { q: t('Some values never matched the catalog type. Would you update the catalog to string?', 'काही values catalog च्या type शी कधीच जुळत नाहीत. catalog मध्ये string कराल का?'), a: t('Not for the clean table: quantity must stay a number, otherwise every query needs a cast. In the raw table it can make sense to keep strings, because raw should store exactly what arrived. Types are decided in the job between raw and clean.', 'clean table साठी नाही: quantity number च राहायला हवी, नाहीतर प्रत्येक query मध्ये cast लागेल. raw table मध्ये strings ठेवणं योग्य असू शकतं, कारण raw मध्ये जे आलं तेच साठवायला हवं. types raw आणि clean च्या मधल्या job मध्ये ठरतात.') },
    ],
  },
]
