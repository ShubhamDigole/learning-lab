// The KisanMandi HQ data warehouse used by the "One Version of the Truth" chapter (dw1-*): a small star
// schema plus staging tables. It has its own random stream, so the older case files never change.
// Story facts baked in here:
//  - dim_farmer keeps history (SCD type 2): F103 and F107 moved BASIC -> GOLD, F110 moved GOLD -> BASIC.
//  - src_daily_totals (the app's own count) has one sale more than fact_sales on 14 November: a late sale.
//  - stg_sales: two sales already loaded, one in the file twice, one unknown farmer, one negative weight,
//    and one late sale from before F110 changed plan.
//  - fact_sales_new (the boss): 20 November was loaded twice, and old sales of F103 and F107 point to the
//    farmer's current version. sales_target has one row per market AND month, so a careless join fans out.

/** The Tables list shows only these in warehouse lessons, and hides them everywhere else. */
export const WAREHOUSE_TABLES = ['dim_crop', 'dim_date', 'dim_farmer', 'dim_market', 'fact_sales', 'fact_sales_new', 'sales_target', 'src_daily_totals', 'stg_crops', 'stg_sales']

function stream(seed: number) {
  let a = seed
  return () => {
    a = (a * 48271) % 2147483647
    return a / 2147483647
  }
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const CROPS: [string, string, string, number][] = [
  ['ONION', 'Onion', 'Vegetable', 22],
  ['TOMATO', 'Tomato', 'Vegetable', 18],
  ['POTATO', 'Potato', 'Vegetable', 16],
  ['GRAPE', 'Grapes', 'Fruit', 70],
  ['POMEGR', 'Pomegranate', 'Fruit', 95],
  ['BANANA', 'Banana', 'Fruit', 24],
  ['WHEAT', 'Wheat', 'Grain', 28],
  ['JOWAR', 'Jowar', 'Grain', 34],
]
const MARKETS: [string, string][] = [
  ['Pune', 'West'],
  ['Nashik', 'North'],
  ['Nagpur', 'East'],
  ['Kolhapur', 'West'],
  ['Solapur', 'South'],
]
const FARMERS = ['Sunita Jadhav', 'Ganesh Pawar', 'Lata Shinde', 'Ramesh More', 'Vandana Kale', 'Anil Gaikwad', 'Meena Bhosale', 'Suresh Thorat', 'Kavita Deshmukh', 'Baban Chavan', 'Usha Salunke', 'Prakash Mane']
const START = '2020-01-01'
const OPEN = '9999-12-31'
/** farmer number -> [plan before, plan after, first day of the new plan] */
const CHANGES: Record<number, [string, string, string]> = { 3: ['BASIC', 'GOLD', '2026-11-01'], 7: ['BASIC', 'GOLD', '2026-10-16'], 10: ['GOLD', 'BASIC', '2026-11-10'] }

export function buildWarehouse(): string {
  const rnd = stream(20261201)
  const q = (s: string) => `'${s}'`

  const dates: string[] = []
  const days: { iso: string; key: number }[] = []
  for (let i = 0; i < 61; i++) {
    const d = new Date(Date.UTC(2026, 9, 1 + i))
    const iso = d.toISOString().slice(0, 10)
    const key = Number(iso.replaceAll('-', ''))
    days.push({ iso, key })
    const dow = d.getUTCDay()
    dates.push(`(${key}, ${q(iso)}, ${q(DAYS[dow])}, ${d.getUTCMonth() + 1}, ${q(d.getUTCMonth() === 9 ? 'October' : 'November')}, 2026, ${dow === 0 || dow === 6})`)
  }

  const versions: { key: number; n: number; plan: string; from: string; to: string }[] = []
  // First versions get keys 1..12 and later versions 13..15, in the order the changes happened.
  FARMERS.forEach((_, i) => {
    const c = CHANGES[i + 1]
    versions.push({ key: i + 1, n: i + 1, plan: c ? c[0] : i % 3 === 0 ? 'GOLD' : 'BASIC', from: START, to: c ? c[2] : OPEN })
  })
  Object.entries(CHANGES)
    .sort((a, b) => a[1][2].localeCompare(b[1][2]))
    .forEach(([n, c], i) => versions.push({ key: 13 + i, n: Number(n), plan: c[1], from: c[2], to: OPEN }))
  const id = (n: number) => `F${100 + n}`

  const facts: string[] = []
  const perDay = new Map<string, { n: number; amount: number }>()
  for (let i = 0; i < 240; i++) {
    const day = days[Math.floor((i * 61) / 240)]
    const crop = Math.floor(rnd() * CROPS.length)
    const market = Math.floor(rnd() * MARKETS.length)
    const n = 1 + Math.floor(rnd() * FARMERS.length)
    const qty = 50 * (2 + Math.floor(rnd() * 14))
    const amount = qty * (CROPS[crop][3] + Math.floor(rnd() * 7) - 3)
    const version = versions.find((v) => v.n === n && day.iso >= v.from && day.iso < v.to)!
    facts.push(`(${i + 1}, 'S-${1001 + i}', ${day.key}, ${crop + 1}, ${market + 1}, ${version.key}, ${qty}, ${amount})`)
    const t = perDay.get(day.iso) ?? { n: 0, amount: 0 }
    perDay.set(day.iso, { n: t.n + 1, amount: t.amount + amount })
  }
  const late = perDay.get('2026-11-14')!
  perDay.set('2026-11-14', { n: late.n + 1, amount: late.amount + 4400 })

  const factCols = `sale_id TEXT NOT NULL,
  date_key INTEGER NOT NULL REFERENCES dim_date(date_key),
  crop_key INTEGER NOT NULL REFERENCES dim_crop(crop_key),
  market_key INTEGER NOT NULL REFERENCES dim_market(market_key),
  farmer_key INTEGER NOT NULL REFERENCES dim_farmer(farmer_key),
  qty_kg INTEGER NOT NULL,
  amount NUMERIC(12,2) NOT NULL`

  return `CREATE TABLE dim_date (
  date_key INTEGER PRIMARY KEY,
  full_date DATE NOT NULL UNIQUE,
  day_name TEXT NOT NULL,
  month_no INTEGER NOT NULL,
  month_name TEXT NOT NULL,
  year_no INTEGER NOT NULL,
  is_weekend BOOLEAN NOT NULL
);
CREATE TABLE dim_crop (
  crop_key INTEGER GENERATED BY DEFAULT AS IDENTITY (START WITH 9) PRIMARY KEY,
  crop_code TEXT NOT NULL UNIQUE,
  crop_name TEXT NOT NULL,
  category TEXT NOT NULL
);
CREATE TABLE dim_market (
  market_key INTEGER PRIMARY KEY,
  market_name TEXT NOT NULL,
  region TEXT NOT NULL
);
CREATE TABLE dim_farmer (
  farmer_key INTEGER PRIMARY KEY,
  farmer_id TEXT NOT NULL,
  farmer_name TEXT NOT NULL,
  plan TEXT NOT NULL,
  valid_from DATE NOT NULL,
  valid_to DATE NOT NULL,
  is_current BOOLEAN NOT NULL
);
CREATE TABLE fact_sales (
  sale_key INTEGER PRIMARY KEY,
  ${factCols},
  UNIQUE (sale_id)
);
INSERT INTO dim_date VALUES
${dates.join(',\n')};
INSERT INTO dim_crop VALUES
${CROPS.map((c, i) => `(${i + 1}, ${q(c[0])}, ${q(c[1])}, ${q(c[2])})`).join(',\n')};
INSERT INTO dim_market VALUES
${MARKETS.map((m, i) => `(${i + 1}, ${q(m[0])}, ${q(m[1])})`).join(',\n')};
INSERT INTO dim_farmer VALUES
${versions.map((v) => `(${v.key}, ${q(id(v.n))}, ${q(FARMERS[v.n - 1])}, ${q(v.plan)}, ${q(v.from)}, ${q(v.to)}, ${v.to === OPEN})`).join(',\n')};
INSERT INTO fact_sales VALUES
${facts.join(',\n')};
CREATE TABLE src_daily_totals (
  sale_date DATE PRIMARY KEY,
  sales_count INTEGER NOT NULL,
  total_amount NUMERIC(12,2) NOT NULL
);
INSERT INTO src_daily_totals VALUES
${[...perDay].map(([d, t]) => `(${q(d)}, ${t.n}, ${t.amount})`).join(',\n')};
CREATE TABLE stg_sales (
  sale_id TEXT,
  sale_date DATE,
  crop_code TEXT,
  market_name TEXT,
  farmer_id TEXT,
  qty_kg INTEGER,
  amount NUMERIC(12,2)
);
INSERT INTO stg_sales
SELECT f.sale_id, d.full_date, c.crop_code, m.market_name, r.farmer_id, f.qty_kg, f.amount
FROM fact_sales f JOIN dim_date d ON d.date_key = f.date_key JOIN dim_crop c ON c.crop_key = f.crop_key
JOIN dim_market m ON m.market_key = f.market_key JOIN dim_farmer r ON r.farmer_key = f.farmer_key
WHERE f.sale_id IN ('S-1239', 'S-1240');
INSERT INTO stg_sales VALUES
('S-1241', '2026-12-01', 'ONION', 'Nashik', 'F101', 400, 8800),
('S-1242', '2026-12-01', 'TOMATO', 'Pune', 'F103', 300, 5700),
('S-1243', '2026-12-01', 'GRAPE', 'Nashik', 'F107', 150, 10500),
('S-1243', '2026-12-01', 'GRAPE', 'Nashik', 'F107', 150, 10500),
('S-1244', '2026-12-01', 'WHEAT', 'Nagpur', 'F999', 500, 14000),
('S-1245', '2026-12-01', 'POTATO', 'Solapur', 'F105', -200, -3200),
('S-1246', '2026-12-01', 'JOWAR', 'Solapur', 'F112', 250, 8500),
('S-1247', '2026-11-05', 'BANANA', 'Kolhapur', 'F110', 350, 8400);
CREATE TABLE stg_crops (
  crop_code TEXT,
  crop_name TEXT,
  category TEXT
);
INSERT INTO stg_crops VALUES
('JOWAR', 'Jowar', 'Millet'),
('BAJRA', 'Bajra', 'Millet'),
('MAIZE', 'Maize', 'Grain');
CREATE TABLE sales_target (
  market_key INTEGER NOT NULL REFERENCES dim_market(market_key),
  month_no INTEGER NOT NULL,
  target_amount NUMERIC(12,2) NOT NULL,
  PRIMARY KEY (market_key, month_no)
);
INSERT INTO sales_target VALUES
(1, 10, 350000), (2, 10, 350000), (3, 10, 300000), (4, 10, 300000), (5, 10, 300000),
(1, 11, 400000), (2, 11, 400000), (3, 11, 350000), (4, 11, 350000), (5, 11, 300000);
CREATE TABLE fact_sales_new (
  ${factCols}
);
INSERT INTO fact_sales_new
SELECT f.sale_id, f.date_key, f.crop_key, f.market_key,
  CASE WHEN r.farmer_id IN ('F103', 'F107') THEN cur.farmer_key ELSE f.farmer_key END, f.qty_kg, f.amount
FROM fact_sales f JOIN dim_farmer r ON r.farmer_key = f.farmer_key
JOIN dim_farmer cur ON cur.farmer_id = r.farmer_id AND cur.is_current
ORDER BY f.sale_id;
INSERT INTO fact_sales_new SELECT * FROM fact_sales_new WHERE date_key = 20261120;`
}
