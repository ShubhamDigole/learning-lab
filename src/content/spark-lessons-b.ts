import type { Lesson } from './types.ts'

// PySpark (ChaiCart Analytics), second half: joins and broadcast, partitions/shuffles/windows/lazy evaluation,
// and the boss. See spark-lessons-a.ts for the first half and src/python/spark.ts for the engine.
// Spark facts checked against spark.apache.org/docs (4.1) in December 2026.

const t = (en: string, mr: string) => ({ en, mr })
const rows = (df: string, list: string) => `df_rows(${df}) == sorted(${list}, key=repr)`

const HEAD = `from pyspark.sql import SparkSession, Window
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("chaicart").getOrCreate()
`

// ───────────────────────── K1.5 data
const J_ORDERS = `order_id,customer_id,amount
1,C1,40
2,C2,125
3,C1,60
4,C9,200
5,,75
`
const J_ORDERS_2 = `order_id,customer_id,amount
11,C3,10
12,C2,20
13,C8,30
14,C7,40
`
const CUSTOMERS = `customer_id,name,city
C1,Asha,Pune
C2,Ravi,Nashik
C3,Zoya,Mumbai
`
const CUSTOMERS_DUP = `customer_id,name,city
C1,Asha,Pune
C2,Ravi,Nashik
C1,Asha,Pune
C3,Zoya,Mumbai
C2,Ravi,Nashik
C2,Ravi,Nashik
`
const READ_J = `orders = spark.read.csv("data/orders.csv", header=True, schema="order_id INT, customer_id STRING, amount INT")
customers = spark.read.csv("data/customers.csv", header=True, schema="customer_id STRING, name STRING, city STRING")
`

// ───────────────────────── K1.6 data
const STATUS = `order_id,status,updated_at
1,placed,2026-11-24 09:00:00
1,paid,2026-11-24 09:02:00
2,placed,2026-11-24 09:05:00
1,delivered,2026-11-24 09:40:00
3,placed,2026-11-24 09:10:00
3,cancelled,2026-11-24 09:12:00
`
const STATUS_2 = `order_id,status,updated_at
7,delivered,2026-12-02 11:00:00
7,placed,2026-12-02 10:00:00
8,paid,2026-12-01 23:59:00
8,refunded,2026-12-02 00:01:00
`
const dayOrders = (days: string[], per: number) => 'order_id,city,amount,order_date\n' + days.flatMap((d, i) => Array.from({ length: per }, (_, k) => `${i * per + k + 1},${['Pune', 'Nashik', 'Goa'][k % 3]},${10 + k},${d}\n`)).join('')
const HOT = 'order_id,city\n' + Array.from({ length: 40 }, (_, i) => `${i + 1},${i < 34 ? 'Pune' : i < 38 ? 'Nashik' : 'Goa'}\n`).join('')
const HOT_2 = 'order_id,city\n' + Array.from({ length: 16 }, (_, i) => `${i + 1},${i % 4 === 0 ? 'Thane' : i % 4 === 1 ? 'Satara' : 'Mumbai'}\n`).join('')

// ───────────────────────── K1.7 boss
const RAW_24 = `order_id,shop_id,amount,status,updated_at
1001,S1,120,placed,2026-11-24 08:00:00
1001,S1,120,paid,2026-11-24 08:05:00
1002,S2, 80 ,paid,2026-11-24 08:10:00
1003,S1,abc,paid,2026-11-24 08:12:00
1004,S9,60,paid,2026-11-24 08:20:00
1005,S2,200,paid,2026-11-24 08:30:00
1005,S2,200,cancelled,2026-11-24 09:30:00
,S1,50,paid,2026-11-24 08:40:00
1006,S1,30,paid,2026-11-25 00:10:00
`
const RAW_B = `order_id,shop_id,amount,status,updated_at
2001,S3,15,paid,2026-11-26 10:00:00
2001,S3,15,paid,2026-11-26 10:00:00
2002,S3,-5,paid,2026-11-26 10:05:00
2003,S1,45,cancelled,2026-11-26 11:00:00
2003,S1,45,paid,2026-11-26 11:30:00
2004,,70,paid,2026-11-26 12:00:00
`
const SHOPS = `shop_id,city
S1,Pune
S2,Nashik
S3,Pune
`
const B_HEAD = `${HEAD}
raw = spark.read.csv("s3://chaicart-raw/orders/", header=True)
shops = spark.read.csv("s3://chaicart-raw/shops/shops.csv", header=True)
`
const B_CLEAN = `
def clean_orders(raw):
    typed = (raw
        .withColumn("order_id", F.col("order_id").try_cast("int"))
        .withColumn("amount", F.trim("amount").try_cast("int"))
        .withColumn("updated_at", F.to_timestamp("updated_at")))
    return typed.filter(F.col("order_id").isNotNull() & (F.col("amount") > 0))
`
const B_LATEST = `
def latest_orders(clean):
    newest = Window.partitionBy("order_id").orderBy(F.col("updated_at").desc())
    return (clean
        .withColumn("rn", F.row_number().over(newest))
        .filter(F.col("rn") == 1)
        .drop("rn"))
`
const B_SUMMARY = `
def city_summary(latest, shops):
    paid = (latest
        .filter(F.col("status") == "paid")
        .withColumn("order_date", F.to_date("updated_at")))
    return (paid
        .join(F.broadcast(shops), "shop_id", "left")
        .withColumn("city", F.coalesce(F.col("city"), F.lit("Unknown")))
        .groupBy("order_date", "city")
        .agg(F.count("*").alias("orders"), F.sum("amount").alias("revenue")))
`
const awsOrders = (files: Record<string, string>, lake: Record<string, string> = {}) => ({
  buckets: { 'chaicart-raw': { ...Object.fromEntries(Object.entries(files).map(([k, v]) => ['orders/' + k, v])), 'shops/shops.csv': SHOPS }, 'chaicart-lake': lake },
})
/** A "parquet" file of the lab for a day that was loaded earlier. */
const OLD_DAY = 'PAR1\n[["city", "string", true], ["orders", "bigint", false], ["revenue", "bigint", true]]\n["Pune", 9, 900]\nPAR1'
const OLD_LAKE = { 'daily/order_date=2026-11-20/part-00000-old.c000.snappy.parquet': OLD_DAY }
const lakeIs = (list: string) => `sorted((str(r['order_date']), r['city'], r['orders'], r['revenue']) for r in out_rows('s3://chaicart-lake/daily/')) == ${list}`

export const sparkLessonsB: Lesson[] = [
  // ───────────────────────── K1.5
  {
    id: 'sp1-5',
    code: 'K1.5',
    level: 'intermediate',
    title: t('Joins, and the small table that travels', 'Joins, आणि प्रवास करणारा छोटा table'),
    skill: 'join inner/left/left_anti/left_semi, ambiguous columns, fan-out from duplicate keys, broadcast join vs sort-merge join',
    realLife: {
      place: 'school',
      title: t('The seat list on exam day', 'परीक्षेच्या दिवशी आसन यादी'),
      story: t(
        'On exam day a school in Satara has 30 rooms and 1,200 students. Every student has a slip with a roll number, and one short list says which roll number sits where. The school could send all 1,200 students to the office to look at the list. The corridors would be full for an hour. Instead the peon makes 30 photocopies of the short list and puts one on every door. Now each room matches its own students, and nobody walks across the building. Two things can still go wrong. A student may not be on the list: do we send the student home, or let them sit and write "not found"? And if one roll number is printed twice on the list, that student would be counted twice.',
        'परीक्षेच्या दिवशी साताऱ्याच्या एका शाळेत 30 वर्ग आणि 1,200 विद्यार्थी आहेत. प्रत्येकाकडे roll number ची चिठ्ठी आहे, आणि कोणता roll number कुठे बसणार याची एक छोटी यादी आहे. शाळा सगळ्या 1,200 विद्यार्थ्यांना यादी बघायला ऑफिसात पाठवू शकते. मग तासभर सगळे कॉरिडॉर भरून जातील. त्याऐवजी शिपाई छोट्या यादीच्या 30 झेरॉक्स काढतात आणि प्रत्येक दारावर एक लावतात. आता प्रत्येक वर्ग आपापले विद्यार्थी जुळवतो आणि कोणालाच इमारतभर फिरावं लागत नाही. तरी दोन गोष्टी बिघडू शकतात. एखादा विद्यार्थी यादीत नसेल: त्याला घरी पाठवायचं, की बसू देऊन "सापडलं नाही" लिहायचं? आणि यादीत एक roll number दोनदा छापला गेला असेल, तर तो विद्यार्थी दोनदा मोजला जाईल.',
      ),
      scene: {
        type: 'match',
        mode: 'left',
        leftTitle: t('Students at the door', 'दारावरचे विद्यार्थी'),
        rightTitle: t('The short list', 'छोटी यादी'),
        left: [{ icon: '🧒', label: 'Roll 11' }, { icon: '👧', label: 'Roll 12' }, { icon: '🧑', label: 'Roll 13' }, { icon: '🙋', label: 'Roll 99 (not on the list)', mr: 'Roll 99 (यादीत नाही)' }],
        right: [{ icon: '🚪', label: '11: Room 1', mr: '11: वर्ग 1' }, { icon: '🚪', label: '12: Room 1', mr: '12: वर्ग 1' }, { icon: '🚪', label: '13: Room 2', mr: '13: वर्ग 2' }],
        links: [[0, 0], [1, 1], [2, 2]],
      },
    },
    solves: {
      dialogue: [
        { who: 'sam', mood: 'worried', text: t('The new report joins orders with customers. The revenue is now higher than what the bank received. I wish it were true.', 'नवा report orders आणि customers चा join करतो. आता revenue बँकेत आलेल्या पैशांपेक्षा जास्त दिसतोय. खरं असतं तर बरं झालं असतं.') },
        { who: 'gremlin', mood: 'smug', text: t('i only copied two customers in the list. a little twin for everyone.', 'मी यादीत फक्त दोन customers ची copy केली. प्रत्येकाला एक जुळं भावंडं.') },
        { who: 'rex', mood: 'neutral', text: t('One order times two matching customers makes two rows. The join did what we asked. Check that the key is unique before you join.', 'एक order गुणिले जुळणारे दोन customers म्हणजे दोन rows. join ने आपण सांगितलं तेच केलं. join करण्याआधी key unique आहे का ते तपासा.') },
        { who: 'theo', mood: 'neutral', text: t('And it is slow. A billion orders walk across the network to meet 5,000 customers. Send the small list to the orders instead.', 'आणि ते संथ आहे. अब्ज orders network वरून 5,000 customers ना भेटायला जातात. त्यापेक्षा छोटी यादीच orders कडे पाठवू.') },
      ],
      problem: t('Orders hold only customer ids. Joining the names can lose orders, double them, or move a billion rows across the network.', 'orders मध्ये फक्त customer ids आहेत. नावं join करताना orders हरवू शकतात, दुप्पट होऊ शकतात, किंवा अब्ज rows network वरून फिरू शकतात.'),
      solution: t('Choose the join type on purpose, make sure the key of the small table is unique, compare counts before and after, and broadcast the small table.', 'join type विचार करून निवडा, छोट्या table ची key unique आहे याची खात्री करा, आधी आणि नंतर counts तुलना करा, आणि छोटा table broadcast करा.'),
    },
    lesson: [
      t('orders.join(customers, "customer_id", "left") matches rows with the same key. When you pass the column name as text (or a list of names), the result has that column once. When you pass a condition like orders.customer_id == customers.customer_id, both columns stay, and later "customer_id" is ambiguous. If the names differ, use the condition and then drop one: .drop(customers.customer_id).',
        'orders.join(customers, "customer_id", "left") सारखी key असलेल्या rows जुळवतं. column चं नाव text म्हणून (किंवा नावांची list) दिलं तर result मध्ये तो column एकदाच येतो. orders.customer_id == customers.customer_id अशी condition दिली तर दोन्ही columns राहतात, आणि नंतर "customer_id" ambiguous ठरतं. नावं वेगळी असतील तर condition वापरा आणि मग एक काढा: .drop(customers.customer_id).'),
      t('Types: "inner" keeps only matches. "left" keeps every row of the left table, with NULL when nothing matches. "right" and "outer" are the mirror and both sides. Two more are very useful in data work. "left_semi" keeps left rows that have a match, without adding columns. "left_anti" keeps left rows that have no match: perfect for finding orders with an unknown customer. A NULL key never matches anything, not even another NULL.',
        'types: "inner" फक्त जुळलेल्या rows ठेवतं. "left" डाव्या table ची प्रत्येक row ठेवतं, जुळलं नाही तर NULL. "right" आणि "outer" म्हणजे आरसा आणि दोन्ही बाजू. data च्या कामात अजून दोन खूप उपयोगी. "left_semi" जुळणाऱ्या डाव्या rows ठेवतं, नवे columns न जोडता. "left_anti" न जुळणाऱ्या डाव्या rows ठेवतं: अनोळखी customer असलेल्या orders शोधायला अगदी योग्य. NULL key कशाशीच जुळत नाही, दुसऱ्या NULL शी पण नाही.'),
      t('Fan-out is the most expensive join bug. If a customer appears twice in the customers table, every order of that customer appears twice after the join, and sums grow quietly. So check first: customers.groupBy("customer_id").count().filter("count > 1"). Remove exact copies with dropDuplicates(["customer_id"]). If the copies differ, decide which row wins (lesson K1.6 shows how to keep the newest). Then compare orders.count() before and after: with a left join on a unique key they are equal.',
        'fan-out हा सगळ्यात महाग पडणारा join bug. customers table मध्ये एक customer दोनदा असेल, तर join नंतर त्याची प्रत्येक order दोनदा येते आणि बेरजा गुपचूप वाढतात. म्हणून आधी तपासा: customers.groupBy("customer_id").count().filter("count > 1"). तंतोतंत copies dropDuplicates(["customer_id"]) ने काढा. copies वेगळ्या असतील तर कोणती row जिंकणार ते ठरवा (सगळ्यात नवी कशी ठेवायची ते lesson K1.6 मध्ये). मग orders.count() आधी आणि नंतर तुलना करा: unique key वर left join असेल तर ते सारखेच असतात.'),
      t('How does Spark join two big tables? It shuffles both: rows with the same key go to the same partition, are sorted, and are merged. This is a sort-merge join. If one side is small, Spark can copy it to every executor and leave the big table where it is. This is a broadcast join, the photocopies on the doors. Spark does it by itself when it estimates a side at under 10 MB (spark.sql.autoBroadcastJoinThreshold). You can ask for it with orders.join(F.broadcast(customers), "customer_id"). Do not broadcast a big table: every executor must hold a full copy, and the driver must collect it first.',
        'Spark दोन मोठे tables कसे join करतं? दोन्ही shuffle करतं: सारख्या key च्या rows एकाच partition कडे जातात, sort होतात आणि merge होतात. हा sort-merge join. एक बाजू छोटी असेल तर Spark तिची copy प्रत्येक executor कडे पाठवू शकतं आणि मोठा table जागेवरच राहतो. हा broadcast join, दारांवरच्या झेरॉक्ससारखा. एखादी बाजू 10 MB पेक्षा लहान आहे असा Spark चा अंदाज असेल तर ते स्वतःच असं करतं (spark.sql.autoBroadcastJoinThreshold). तुम्ही स्वतः सांगू शकता: orders.join(F.broadcast(customers), "customer_id"). मोठा table broadcast करू नका: प्रत्येक executor ला पूर्ण copy ठेवावी लागते, आणि आधी driver ला ती गोळा करावी लागते.'),
    ],
    syntax: {
      template: `named = orders.join(customers, "customer_id", "left")          # one customer_id column

fast  = orders.join(F.broadcast(customers), "customer_id", "left")

unknown = orders.join(customers, "customer_id", "left_anti")   # no match

twice = customers.groupBy("customer_id").count().filter("count > 1")`,
      parts: [
        { code: 'a.join(b, "key", "left")', means: t('Left table, right table, key, type. The default type is inner.', 'डावा table, उजवा table, key, type. default type inner आहे.') },
        { code: '"left_anti"', means: t('Left rows without any match.', 'एकही जुळणी नसलेल्या डाव्या rows.') },
        { code: 'F.broadcast(b)', means: t('Please copy b to every executor; do not shuffle a.', 'b ची copy प्रत्येक executor ला दे; a shuffle करू नकोस.') },
        { code: 'F.coalesce(col, F.lit("Unknown"))', means: t('The first value that is not NULL. Handy after a left join.', 'NULL नसलेली पहिली value. left join नंतर उपयोगी.') },
      ],
      example: [
        { code: 'joined = orders.join(shops, orders.shop == shops.shop_id, "left")', note: t('The keys have different names, so a condition is needed.', 'keys ची नावं वेगळी आहेत, म्हणून condition लागते.') },
        { code: 'joined = joined.drop("shop_id")', note: t('Remove the second key column.', 'दुसरा key column काढा.') },
        { code: 'assert joined.count() == orders.count()', note: t('A cheap safety check against fan-out.', 'fan-out विरुद्ध स्वस्त सुरक्षा तपासणी.') },
      ],
      pitfall: t('A filter on the right table after a left join turns it into an inner join. filter(F.col("city") == "Pune") drops the rows where city is NULL. Filter the right table before the join instead.', 'left join नंतर उजव्या table वर filter लावला तर तो inner join होतो. filter(F.col("city") == "Pune") city NULL असलेल्या rows काढतं. त्याऐवजी join च्या आधी उजवा table filter करा.'),
    },
    practice: {
      intro: t('orders has order_id, customer_id, amount. customers has customer_id, name, city. Both are loaded.', 'orders मध्ये order_id, customer_id, amount. customers मध्ये customer_id, name, city. दोन्ही load केलेले आहेत.'),
      steps: [
        {
          kind: 'python',
          prompt: t('Make named with the columns order_id, name, amount for every order. No order may be lost. Where the customer is not found, name must be "Unknown".', 'प्रत्येक order साठी order_id, name, amount या columns सह named बनवा. एकही order हरवता कामा नये. customer सापडला नाही तर name "Unknown" हवं.'),
          files: { 'data/orders.csv': J_ORDERS, 'data/customers.csv': CUSTOMERS },
          starter: `${HEAD}
${READ_J}
named = orders.join(customers, "customer_id")   # TODO: join type, coalesce, select
named.show()
`,
          solution: `${HEAD}
${READ_J}
named = (orders.join(customers, "customer_id", "left")
    .withColumn("name", F.coalesce(F.col("name"), F.lit("Unknown")))
    .select("order_id", "name", "amount"))
named.show()
`,
          checks: [{ expr: "named.columns == ['order_id', 'name', 'amount']", message: t('The columns should be order_id, name, amount.', 'columns order_id, name, amount असे हवेत.') }, { expr: rows('named', "[(1, 'Asha', 40), (2, 'Ravi', 125), (3, 'Asha', 60), (4, 'Unknown', 200), (5, 'Unknown', 75)]"), message: t('All 5 orders should be there; orders 4 and 5 are Unknown.', 'सगळ्या 5 orders हव्यात; orders 4 आणि 5 Unknown.') }],
          variants: [{ label: t('More unknown customers', 'जास्त अनोळखी customers'), files: { 'data/orders.csv': J_ORDERS_2 }, checks: [{ expr: rows('named', "[(11, 'Zoya', 10), (12, 'Ravi', 20), (13, 'Unknown', 30), (14, 'Unknown', 40)]"), message: t('Keep all 4 orders.', 'सगळ्या 4 orders ठेवा.') }] }],
          hints: [t('The third argument of join is the type: "left".', 'join चा तिसरा argument म्हणजे type: "left".'), t('.withColumn("name", F.coalesce(F.col("name"), F.lit("Unknown"))).select("order_id", "name", "amount")', '.withColumn("name", F.coalesce(F.col("name"), F.lit("Unknown"))).select("order_id", "name", "amount")')],
        },
        {
          kind: 'python',
          prompt: t('Gremlin copied some lines in customers.csv, and the revenue per city is too high. Fix it so each customer matches once. Keep the variable revenue (columns city, total).', 'Gremlin ने customers.csv मधल्या काही ओळींच्या copies केल्या, आणि शहरानुसार revenue जास्त दिसतो. प्रत्येक customer एकदाच जुळेल असं दुरुस्त करा. variable revenue (columns city, total) तसाच ठेवा.'),
          files: { 'data/orders.csv': J_ORDERS, 'data/customers.csv': CUSTOMERS_DUP },
          starter: `${HEAD}
${READ_J}
joined = orders.join(customers, "customer_id")
print("orders:", orders.count(), "after the join:", joined.count())

revenue = joined.groupBy("city").agg(F.sum("amount").alias("total"))
revenue.show()
`,
          solution: `${HEAD}
${READ_J}
customers = customers.dropDuplicates(["customer_id"])
joined = orders.join(customers, "customer_id")
print("orders:", orders.count(), "after the join:", joined.count())

revenue = joined.groupBy("city").agg(F.sum("amount").alias("total"))
revenue.show()
`,
          checks: [{ expr: rows('revenue', "[('Pune', 100), ('Nashik', 125)]"), message: t('Pune is 40 + 60 = 100 and Nashik is 125.', 'पुणे 40 + 60 = 100 आणि नाशिक 125.') }],
          variants: [{ label: t('Other orders, same copies', 'वेगळ्या orders, त्याच copies'), files: { 'data/orders.csv': J_ORDERS_2 }, checks: [{ expr: rows('revenue', "[('Mumbai', 10), ('Nashik', 20)]"), message: t('Mumbai is 10 and Nashik is 20.', 'मुंबई 10 आणि नाशिक 20.') }] }, { label: t('Two equal orders by one customer', 'एका customer च्या दोन सारख्या orders'), files: { 'data/orders.csv': 'order_id,customer_id,amount\n1,C1,50\n2,C1,50\n' }, checks: [{ expr: rows('revenue', "[('Pune', 100)]"), message: t('Do not remove real orders: two orders of 50 make 100. Clean the customers table, not the result.', 'खऱ्या orders काढू नका: 50 च्या दोन orders म्हणजे 100. result नाही, customers table साफ करा.') }] }],
          hints: [t('The problem is in customers, so fix it there, before the join.', 'समस्या customers मध्ये आहे, म्हणून तिथेच, join च्या आधी दुरुस्त करा.'), t('customers = customers.dropDuplicates(["customer_id"])', 'customers = customers.dropDuplicates(["customer_id"])')],
          successLine: t('The bank and the report agree again.', 'बँक आणि report पुन्हा जुळले.'),
        },
        {
          kind: 'python',
          prompt: t('Make orphans: the orders whose customer is not in the customers table (also the ones with no customer id). Only the columns of orders. Print "orphans: N, amount: M".', 'orphans बनवा: ज्या orders चा customer customers table मध्ये नाही त्या (customer id च नसलेल्या पण). फक्त orders चे columns. "orphans: N, amount: M" print करा.'),
          files: { 'data/orders.csv': J_ORDERS, 'data/customers.csv': CUSTOMERS },
          starter: `${HEAD}
${READ_J}
orphans = orders.join(customers, "customer_id", "left_semi")   # TODO: this is the opposite
n = orphans.count()
total = orphans.agg(F.sum("amount")).first()[0]
print(f"orphans: {n}, amount: {total}")
`,
          solution: `${HEAD}
${READ_J}
orphans = orders.join(customers, "customer_id", "left_anti")
n = orphans.count()
total = orphans.agg(F.sum("amount")).first()[0]
print(f"orphans: {n}, amount: {total}")
`,
          output: ['orphans: 2, amount: 275'],
          checks: [{ expr: "sorted(orphans.columns) == ['amount', 'customer_id', 'order_id']", message: t('Only the columns of orders, please.', 'कृपया फक्त orders चे columns.') }],
          variants: [{ label: t('Another day', 'दुसरा दिवस'), files: { 'data/orders.csv': J_ORDERS_2 }, output: ['orphans: 2, amount: 70'] }],
          hints: [t('semi = has a match, anti = has no match.', 'semi = जुळणी आहे, anti = जुळणी नाही.'), t('Change "left_semi" to "left_anti".', '"left_semi" च्या जागी "left_anti" करा.')],
        },
        {
          kind: 'choice',
          prompt: t('Run it and compare the two plans. Automatic broadcast is switched off first, so we can see both. What is different in the second plan?', 'चालवून दोन plans ची तुलना करा. दोन्ही दिसावेत म्हणून आधी automatic broadcast बंद केलं आहे. दुसऱ्या plan मध्ये वेगळं काय?'),
          pythonSandbox: { files: { 'data/orders.csv': J_ORDERS, 'data/customers.csv': CUSTOMERS }, code: `${HEAD}spark.conf.set("spark.sql.autoBroadcastJoinThreshold", -1)

${READ_J}
print("1) normal join")
orders.join(customers, "customer_id").explain()

print("2) broadcast join")
orders.join(F.broadcast(customers), "customer_id").explain()
` },
          options: [t('The orders are not shuffled: there is no Exchange hashpartitioning and no Sort', 'orders shuffle होत नाहीत: Exchange hashpartitioning नाही आणि Sort नाही'), t('The orders are read twice', 'orders दोनदा वाचल्या जातात'), t('The result has fewer rows', 'result मध्ये कमी rows आहेत'), t('The join runs on the driver only', 'join फक्त driver वर चालतो')],
          correct: [0],
          explain: t('SortMergeJoin needs both sides shuffled and sorted. BroadcastHashJoin copies the small side to every executor, so the big side stays where it is. The result is the same.', 'SortMergeJoin ला दोन्ही बाजू shuffle आणि sort लागतात. BroadcastHashJoin छोट्या बाजूची copy प्रत्येक executor ला देतं, म्हणून मोठी बाजू जागेवरच राहते. result तोच.'),
          hints: [t('Count the lines that start with Exchange in each plan. BroadcastExchange is only the small table.', 'प्रत्येक plan मधल्या Exchange ने सुरू होणाऱ्या ओळी मोजा. BroadcastExchange म्हणजे फक्त छोटा table.')],
        },
      ],
    },
    exam: [
      { q: t('orders has 1,000 rows. customers has a unique key. How many rows does orders.join(customers, "customer_id", "left") have?', 'orders मध्ये 1,000 rows. customers ची key unique आहे. orders.join(customers, "customer_id", "left") मध्ये किती rows?'), options: [t('At most 1,000, maybe less', 'जास्तीत जास्त 1,000, कदाचित कमी'), t('Exactly 1,000', 'बरोबर 1,000'), t('At least 1,000, maybe more', 'किमान 1,000, कदाचित जास्त'), t('1,000 plus the customers without orders', '1,000 अधिक orders नसलेले customers')], answer: 1, explain: t('A left join keeps every left row, and a unique right key cannot double any.', 'left join प्रत्येक डावी row ठेवतो, आणि unique उजवी key कोणतीही row दुप्पट करू शकत नाही.') },
      { q: t('Which join finds payments that have no order?', 'order नसलेली payments कोणता join शोधतो?'), options: ['payments.join(orders, "order_id", "left_semi")', 'payments.join(orders, "order_id", "inner")', 'payments.join(orders, "order_id", "left_anti")', 'orders.join(payments, "order_id", "left_anti")'], answer: 2, explain: t('left_anti keeps rows of the left table, payments, that have no match.', 'left_anti डाव्या table मधल्या, म्हणजे payments च्या, न जुळणाऱ्या rows ठेवतं.') },
      { q: t('When is broadcasting a table a bad idea?', 'table broadcast करणं कधी चुकीचं?'), options: [t('When it has 3,000 rows', 'त्यात 3,000 rows असतील तेव्हा'), t('When it is 40 GB', 'तो 40 GB असेल तेव्हा'), t('When the other table is very big', 'दुसरा table खूप मोठा असेल तेव्हा'), t('When the join is a left join', 'left join असेल तेव्हा')], answer: 1, explain: t('Every executor needs a full copy in memory. 40 GB will crash them.', 'प्रत्येक executor ला memory मध्ये पूर्ण copy लागते. 40 GB मुळे ते crash होतील.') },
      { q: t('What does this raise?', 'याने काय होतं?'), code: `j = orders.join(customers, orders.customer_id == customers.customer_id)
j.select("customer_id").show()`, options: [t('Nothing, it works', 'काही नाही, चालतं'), t('AMBIGUOUS_REFERENCE: there are two customer_id columns', 'AMBIGUOUS_REFERENCE: customer_id चे दोन columns आहेत'), t('PATH_NOT_FOUND', 'PATH_NOT_FOUND (path सापडला नाही)'), t('The columns are added together', 'columns ची बेरीज होते')], answer: 1, explain: t('With a condition both key columns stay. Join on the name "customer_id", or drop one.', 'condition दिली तर दोन्ही key columns राहतात. "customer_id" या नावावर join करा, किंवा एक काढा.') },
    ],
    recap: { icon: '🚪', line: t('Pick the join type on purpose, keep the small key unique, compare counts, find orphans with left_anti, and broadcast only small tables.', 'join type विचार करून निवडा, छोटी key unique ठेवा, counts तुलना करा, left_anti ने orphans शोधा, आणि फक्त छोटे tables broadcast करा.') },
    interview: [
      { q: t('Explain a broadcast join and a sort-merge join.', 'broadcast join आणि sort-merge join समजावा.'), a: t('A broadcast join copies the small table to all executors, so the big table is not shuffled. A sort-merge join shuffles both tables by the key, sorts them, and merges. The first is faster but needs one side small enough for memory; the second works for two big tables.', 'broadcast join छोट्या table ची copy सगळ्या executors ना देतो, म्हणून मोठा table shuffle होत नाही. sort-merge join दोन्ही tables key नुसार shuffle करतो, sort करतो आणि merge करतो. पहिला वेगवान, पण एक बाजू memory मध्ये मावण्याइतकी छोटी हवी; दुसरा दोन मोठ्या tables साठी चालतो.') },
      { q: t('After a join your total doubled. How do you investigate?', 'join नंतर तुमची बेरीज दुप्पट झाली. कसं शोधाल?'), a: t('I check if the key is unique on the side that should be unique, with groupBy key, count, filter count > 1. Then I look at the duplicates: exact copies are dropped, different versions need a rule such as keep the newest. I also add a row count check to the job.', 'जी बाजू unique असायला हवी तिथे key unique आहे का ते मी तपासते: groupBy key, count, filter count > 1. मग duplicates पाहते: तंतोतंत copies काढते, वेगळ्या versions साठी नियम लागतो, उदा. सगळ्यात नवी ठेवा. आणि job मध्ये row count ची तपासणी पण जोडते.') },
      { q: t('What is the default broadcast threshold, and can Spark change its mind while running?', 'broadcast ची default मर्यादा किती, आणि चालू असताना Spark निर्णय बदलू शकतं का?'), a: t('10 MB, spark.sql.autoBroadcastJoinThreshold. Yes: with Adaptive Query Execution, on by default since 3.2, Spark sees the real size after a shuffle and can switch a sort-merge join to a broadcast join.', '10 MB, spark.sql.autoBroadcastJoinThreshold. हो: Adaptive Query Execution (3.2 पासून default चालू) मुळे shuffle नंतर Spark ला खरा size दिसतो आणि ते sort-merge join चा broadcast join करू शकतं.') },
      { q: t('left_semi or inner join: when does it matter?', 'left_semi की inner join: फरक कधी पडतो?'), a: t('When I only want to know if a match exists. left_semi never adds columns and never doubles rows, even if the right side has duplicates. An inner join can do both.', 'जुळणी आहे का एवढंच हवं असतं तेव्हा. उजव्या बाजूला duplicates असले तरी left_semi कधीच columns जोडत नाही आणि rows दुप्पट करत नाही. inner join दोन्ही करू शकतो.') },
      { q: t('Do NULL keys match in a join?', 'join मध्ये NULL keys जुळतात का?'), a: t('No. NULL equals nothing, so in an inner join such rows disappear, and in a left join they stay with NULL columns. If they must match, I use eqNullSafe, but usually I treat them as a data quality problem.', 'नाही. NULL कशाच्याच बरोबर नसतं, म्हणून inner join मध्ये अशा rows जातात, आणि left join मध्ये NULL columns सह राहतात. त्या जुळायलाच हव्यात तर मी eqNullSafe वापरते, पण बहुतेक मी त्याला data quality ची समस्या मानते.') },
      { q: t('A left join followed by a filter on the right table: what is wrong?', 'left join आणि मग उजव्या table वर filter: यात चूक काय?'), a: t('The filter drops rows where the right side is NULL, so it becomes an inner join. I filter the right table before the join, or put the condition into the join itself.', 'filter उजवी बाजू NULL असलेल्या rows काढतो, म्हणून तो inner join होतो. मी join च्या आधी उजवा table filter करते, किंवा condition join मध्येच ठेवते.') },
    ],
  },
  // ───────────────────────── K1.6
  {
    id: 'sp1-6',
    code: 'K1.6',
    level: 'advanced',
    title: t('Lazy plans, shuffles, windows and small files', 'Lazy plans, shuffles, windows आणि छोट्या files'),
    skill: 'transformations vs actions, narrow vs wide, shuffle, row_number over Window, cache, repartition vs coalesce, partitionBy, small files, skew',
    realLife: {
      place: 'kitchen',
      title: t('Read the whole order first', 'आधी पूर्ण order वाचा'),
      story: t(
        'In a busy tiffin kitchen a new helper cooks the moment they hear a word. "Potatoes..." and ten kilos are already in the oil. "...for two people, and no oil." The experienced cook waits until the whole order is read and somebody says "serve". Only then does the cook plan: wash everything together, cut once, use one pan. Less work, same food. There is one more slow thing in every kitchen: exchanging boxes. If all dal must be at one table and all rice at another, everybody gets up and walks. The clever cook plans the day with as few walks as possible. And never packs 500 grams of rice into 500 tiny boxes: opening the lids takes longer than eating.',
        'गर्दीच्या डब्याच्या स्वयंपाकघरात नवा मदतनीस शब्द ऐकला की लगेच कामाला लागतो. "बटाटे..." आणि दहा किलो तेलात पण गेले. "...दोन जणांसाठी, आणि तेल नको." अनुभवी आचारी पूर्ण order वाचून होईपर्यंत आणि कोणीतरी "वाढा" म्हणेपर्यंत थांबतात. मगच plan करतात: सगळं एकत्र धुवा, एकदाच चिरा, एकच कढई. काम कमी, जेवण तेच. प्रत्येक स्वयंपाकघरात अजून एक संथ गोष्ट असते: डब्यांची अदलाबदल. सगळी डाळ एका टेबलावर आणि सगळा भात दुसऱ्यावर हवा असेल तर सगळ्यांना उठून चालावं लागतं. हुशार आचारी कमीत कमी चालणं होईल असा दिवसाचा plan करतात. आणि 500 ग्रॅम भात 500 छोट्या डब्यांत कधीच भरत नाहीत: खाण्यापेक्षा झाकणं उघडायलाच जास्त वेळ लागतो.',
      ),
      scene: {
        type: 'steps',
        steps: [
          { icon: '👂', label: 'Hear the whole order (transformations)', mr: 'पूर्ण order ऐका (transformations)' },
          { icon: '🔔', label: 'Somebody says "serve" (action)', mr: 'कोणीतरी "वाढा" म्हणतं (action)' },
          { icon: '🗺️', label: 'Plan with few walks (optimizer)', mr: 'कमी चालण्याचा plan (optimizer)' },
          { icon: '🔀', label: 'Exchange boxes between tables (shuffle)', mr: 'टेबलांमध्ये डब्यांची अदलाबदल (shuffle)' },
          { icon: '🍱', label: 'Pack in a few full boxes (files)', mr: 'थोड्याच भरलेल्या डब्यांत भरा (files)' },
        ],
      },
    },
    solves: {
      dialogue: [
        { who: 'theo', mood: 'worried', text: t('My job says "filter done" in one second and then the last line runs for an hour. And one task out of 200 is always the last one, alone.', 'माझा job एका सेकंदात "filter done" म्हणतो आणि मग शेवटची ओळ तासभर चालते. आणि 200 पैकी एक task नेहमी एकटाच शेवटी राहतो.') },
        { who: 'rex', mood: 'neutral', text: t('The filter did nothing yet. Spark only wrote it in the plan. And that lonely task holds all the Pune orders: half of our data.', 'filter ने अजून काहीच केलं नव्हतं. Spark ने ते फक्त plan मध्ये लिहिलं. आणि त्या एकट्या task कडे पुण्याच्या सगळ्या orders आहेत: आपला अर्धा डेटा.') },
        { who: 'sam', mood: 'worried', text: t('Also, the lake folder for yesterday has 6,000 files of 20 KB. Every query takes a minute just to open them.', 'शिवाय lake मधल्या कालच्या folder मध्ये 20 KB च्या 6,000 files आहेत. फक्त त्या उघडायलाच प्रत्येक query ला एक मिनिट लागतं.') },
        { who: 'gremlin', mood: 'smug', text: t('six thousand little doors. i love doors.', 'सहा हजार छोटी दारं. मला दारं खूप आवडतात.') },
        { who: 'meera', mood: 'happy', text: t('{name}, today you learn why Spark jobs are slow. This is the part interviewers love.', '{name}, Spark jobs संथ का असतात ते आज शिकू. interviewers ना हाच भाग आवडतो.') },
      ],
      problem: t('Jobs are slow for reasons the code does not show: hidden shuffles, one oversized partition, work done twice, thousands of tiny files.', 'jobs संथ असतात पण code मध्ये कारण दिसत नाही: लपलेले shuffles, एक अवाढव्य partition, दोनदा केलेलं काम, हजारो छोट्या files.'),
      solution: t('Know what is lazy and what is an action, read explain(), avoid unneeded shuffles, cache what is used twice, and control partitions when writing.', 'lazy काय आणि action काय ते ओळखा, explain() वाचा, नको असलेले shuffles टाळा, दोनदा वापरलं जाणारं cache करा, आणि लिहिताना partitions वर नियंत्रण ठेवा.'),
    },
    lesson: [
      t('Transformations (select, filter, withColumn, groupBy, join) are lazy: they only add a step to the plan. Actions (show, count, collect, write) run it. So Spark can improve the whole plan first: read only needed columns, filter early. It also means that a data error appears at the action, not at the line with the mistake. And every action runs the plan again from the source. If you use one DataFrame in several actions, call df.cache(). It is filled by the first action. Call df.unpersist() when done.',
        'transformations (select, filter, withColumn, groupBy, join) lazy असतात: ते plan मध्ये फक्त एक step जोडतात. actions (show, count, collect, write) तो चालवतात. म्हणून Spark आधी पूर्ण plan सुधारू शकतं: फक्त लागणारे columns वाचा, लवकर filter करा. याचा अर्थ डेटाची चूक action च्या ओळीवर दिसते, चूक असलेल्या ओळीवर नाही. आणि प्रत्येक action plan पुन्हा मुळापासून चालवतं. एक DataFrame अनेक actions मध्ये वापरत असाल तर df.cache() करा. पहिली action तो भरते. काम झालं की df.unpersist() करा.'),
      t('A narrow step (filter, select) works inside each partition. A wide step (groupBy, join, distinct, orderBy, window) needs rows with the same key together, so Spark writes them to disk and sends them over the network. This is the shuffle, shown as Exchange in explain(). It is usually the slowest part. After a shuffle there are spark.sql.shuffle.partitions partitions (200 by default); Adaptive Query Execution joins the small ones together.',
        'narrow step (filter, select) प्रत्येक partition च्या आतच चालते. wide step (groupBy, join, distinct, orderBy, window) ला सारख्या key च्या rows एकत्र लागतात, म्हणून Spark त्या disk वर लिहितं आणि network वरून पाठवतं. हा shuffle, explain() मध्ये Exchange असा दिसतो. बहुतेक हाच सगळ्यात संथ भाग. shuffle नंतर spark.sql.shuffle.partitions इतके partitions होतात (default 200); Adaptive Query Execution त्यांतले छोटे एकत्र करतं.'),
      t('A window function calculates over a group but keeps every row. w = Window.partitionBy("order_id").orderBy(F.col("updated_at").desc()), then F.row_number().over(w) numbers the rows of each order, newest first. Keep number 1 and you have the latest version of each order. This is the most used pattern in data engineering. rank gives equal numbers to ties and leaves gaps, dense_rank leaves no gaps. F.sum("amount").over(Window.partitionBy("city")) puts the city total on every row.',
        'window function गटावर हिशोब करते पण प्रत्येक row ठेवते. w = Window.partitionBy("order_id").orderBy(F.col("updated_at").desc()), मग F.row_number().over(w) प्रत्येक order च्या rows ना क्रमांक देतं, सगळ्यात नवी पहिली. क्रमांक 1 ठेवा, की प्रत्येक order चं शेवटचं version मिळतं. data engineering मध्ये हाच pattern सगळ्यात जास्त वापरला जातो. rank बरोबरीला सारखा क्रमांक देतं आणि मध्ये जागा सोडतं, dense_rank जागा सोडत नाही. F.sum("amount").over(Window.partitionBy("city")) प्रत्येक row वर शहराची बेरीज ठेवतं.'),
      t('Writing: each partition writes its own file, and with partitionBy("order_date") each partition writes one file per date it holds. 200 partitions × 30 dates can make 6,000 tiny files. Before writing, bring each date together: df.repartition("order_date").write.partitionBy("order_date"). repartition(n) does a full shuffle and gives even partitions. coalesce(n) only joins neighbours, without a full shuffle, so it can only reduce. Skew means one key is much bigger than the others, so one task works while the others wait. Fixes: filter the hot key if it is junk (like NULL), broadcast the small side of the join, let AQE split skewed join partitions, or add a random "salt" to the key.',
        'लिहिताना: प्रत्येक partition स्वतःची file लिहितो, आणि partitionBy("order_date") असेल तर प्रत्येक partition त्याच्याकडच्या प्रत्येक तारखेसाठी एक file लिहितो. 200 partitions × 30 तारखा म्हणजे 6,000 छोट्या files होऊ शकतात. लिहिण्याआधी प्रत्येक तारीख एकत्र आणा: df.repartition("order_date").write.partitionBy("order_date"). repartition(n) पूर्ण shuffle करतं आणि समान partitions देतं. coalesce(n) फक्त शेजारचे एकत्र करतं, पूर्ण shuffle शिवाय, म्हणून ते फक्त कमी करू शकतं. skew म्हणजे एक key बाकीच्यांपेक्षा खूप मोठी, म्हणून एक task काम करतो आणि बाकीचे थांबतात. उपाय: hot key निरुपयोगी असेल (उदा. NULL) तर ती filter करा, join ची छोटी बाजू broadcast करा, AQE ला skewed join partitions तोडू द्या, किंवा key ला random "salt" जोडा.'),
    ],
    syntax: {
      template: `newest = Window.partitionBy("order_id").orderBy(F.col("updated_at").desc())

latest = (events
    .withColumn("rn", F.row_number().over(newest))
    .filter(F.col("rn") == 1)
    .drop("rn"))

(latest
    .repartition("order_date")                 # one partition per date
    .write.mode("overwrite")
    .partitionBy("order_date")                 # one folder per date
    .parquet("out/orders"))`,
      parts: [
        { code: 'Window.partitionBy(...).orderBy(...)', means: t('Which rows belong together, and in what order.', 'कोणत्या rows एकत्र, आणि कोणत्या क्रमाने.') },
        { code: 'F.row_number().over(w)', means: t('1, 2, 3 inside each group.', 'प्रत्येक गटात 1, 2, 3.') },
        { code: '.repartition("order_date")', means: t('A shuffle: all rows of one date go to one partition.', 'एक shuffle: एका तारखेच्या सगळ्या rows एका partition मध्ये.') },
        { code: '.write.mode("overwrite")', means: t('Replaces the old output. Other modes: append, ignore, error (default).', 'जुन्या output च्या जागी नवा. बाकीचे modes: append, ignore, error (default).') },
      ],
      example: [
        { code: 'paid = orders.filter(F.col("status") == "paid").cache()', note: t('Still nothing runs. Spark will remember the result after the first action.', 'अजून काहीच चालत नाही. पहिल्या action नंतर Spark result लक्षात ठेवेल.') },
        { code: 'paid.count()', note: t('The action: reads the files and fills the cache.', 'action: files वाचते आणि cache भरते.') },
        { code: 'paid.groupBy("city").count().show()', note: t('Uses the cache, the files are not read again.', 'cache वापरतं, files पुन्हा वाचल्या जात नाहीत.') },
      ],
      pitfall: t('Window.orderBy("date") without partitionBy moves all data into one partition. On big data one task then does everything. Use it only on small, already grouped results.', 'partitionBy शिवाय Window.orderBy("date") सगळा डेटा एका partition मध्ये आणतं. मोठ्या डेटावर मग एकच task सगळं करतो. ते फक्त छोट्या, आधीच group केलेल्या results वर वापरा.'),
    },
    practice: {
      intro: t('Four small programs, each about one real reason for slow or wrong jobs.', 'चार छोटे programs, प्रत्येक संथ किंवा चुकीच्या jobs च्या एका खऱ्या कारणाबद्दल.'),
      steps: [
        {
          kind: 'choice',
          prompt: t('Run it. The mistake is in line A, but where does the error appear, and why?', 'चालवून पाहा. चूक ओळ A मध्ये आहे, पण error कुठे येतो, आणि का?'),
          pythonSandbox: { code: `${HEAD}
prices = spark.createDataFrame([("chai", "20"), ("samosa", "twenty")], ["item", "price"])

numbers = prices.withColumn("price", F.col("price").cast("int"))    # line A
print("line A passed")
cheap = numbers.filter(F.col("price") < 30)                          # line B
print("line B passed")
cheap.show()                                                         # line C
print("line C passed")
` },
          options: [t('At line A, because cast is checked at once', 'ओळ A वर, कारण cast लगेच तपासला जातो'), t('At line B, because filter reads the data', 'ओळ B वर, कारण filter डेटा वाचतो'), t('At line C, because show is the first action; A and B only built the plan', 'ओळ C वर, कारण show ही पहिली action; A आणि B ने फक्त plan बनवला'), t('Nowhere, Spark skips bad rows', 'कुठेच नाही, Spark चुकीच्या rows सोडतं')],
          correct: [2],
          explain: t('Transformations are lazy. The data is touched only at the action, so look above the failing line for the real cause. A wrong column name is different: that is checked at once.', 'transformations lazy असतात. डेटाला हात फक्त action वर लागतो, म्हणून खरं कारण बिघडलेल्या ओळीच्या वर शोधा. चुकीचं column नाव मात्र वेगळं: ते लगेच तपासलं जातं.'),
          hints: [t('Which "passed" lines were printed?', 'कोणत्या "passed" ओळी print झाल्या?')],
        },
        {
          kind: 'python',
          prompt: t('data/status.csv has several lines per order. Make latest with exactly one row per order_id: the one with the newest updated_at. Keep the columns order_id, status, updated_at.', 'data/status.csv मध्ये एका order च्या अनेक ओळी आहेत. latest बनवा: प्रत्येक order_id ची एकच row, सगळ्यात नव्या updated_at ची. columns order_id, status, updated_at ठेवा.'),
          files: { 'data/status.csv': STATUS },
          starter: `${HEAD}
events = spark.read.csv("data/status.csv", header=True, schema="order_id INT, status STRING, updated_at TIMESTAMP")

# TODO: number the rows of each order, newest first, and keep number 1
latest = events.dropDuplicates(["order_id"])
latest.orderBy("order_id").show()
`,
          solution: `${HEAD}
events = spark.read.csv("data/status.csv", header=True, schema="order_id INT, status STRING, updated_at TIMESTAMP")

newest = Window.partitionBy("order_id").orderBy(F.col("updated_at").desc())
latest = (events
    .withColumn("rn", F.row_number().over(newest))
    .filter(F.col("rn") == 1)
    .drop("rn"))
latest.orderBy("order_id").show()
`,
          checks: [{ expr: "latest.columns == ['order_id', 'status', 'updated_at']", message: t('Drop the helper column at the end.', 'शेवटी मदतीचा column काढा.') }, { expr: "sorted((r.order_id, r.status) for r in latest.collect()) == [(1, 'delivered'), (2, 'placed'), (3, 'cancelled')]", message: t('The newest status is: 1 delivered, 2 placed, 3 cancelled.', 'सगळ्यात नवं status: 1 delivered, 2 placed, 3 cancelled.') }],
          variants: [{ label: t('Lines in mixed order, over midnight', 'मिसळलेल्या क्रमाने, मध्यरात्री ओलांडून'), files: { 'data/status.csv': STATUS_2 }, checks: [{ expr: "sorted((r.order_id, r.status) for r in latest.collect()) == [(7, 'delivered'), (8, 'refunded')]", message: t('Use the time, not the position in the file.', 'file मधली जागा नाही, वेळ वापरा.') }] }],
          hints: [t('dropDuplicates keeps any row, not the newest. Use Window.partitionBy("order_id").orderBy(F.col("updated_at").desc()).', 'dropDuplicates कोणतीही row ठेवतं, सगळ्यात नवीच असं नाही. Window.partitionBy("order_id").orderBy(F.col("updated_at").desc()) वापरा.'), t('.withColumn("rn", F.row_number().over(newest)).filter(F.col("rn") == 1).drop("rn")', '.withColumn("rn", F.row_number().over(newest)).filter(F.col("rn") == 1).drop("rn")')],
          successLine: t('Remember this pattern. You will write it in almost every pipeline, and in many interviews.', 'हा pattern लक्षात ठेवा. जवळजवळ प्रत्येक pipeline मध्ये, आणि अनेक interviews मध्ये तो लिहावा लागतो.'),
        },
        {
          kind: 'python',
          prompt: t('The program writes one folder per day, but every day gets many tiny files. Change only the write so that each order_date folder has exactly one file. Keep the path out/orders and all rows.', 'program प्रत्येक दिवसाचं एक folder लिहितो, पण प्रत्येक दिवसात अनेक छोट्या files होतात. फक्त write बदला, म्हणजे प्रत्येक order_date folder मध्ये एकच file असेल. path out/orders आणि सगळ्या rows तशाच ठेवा.'),
          files: { 'data/orders.csv': dayOrders(['2026-11-23', '2026-11-24'], 24) },
          starter: `${HEAD}
from pathlib import Path

orders = spark.read.csv("data/orders.csv", header=True, inferSchema=True).repartition(8)

orders.write.mode("overwrite").partitionBy("order_date").parquet("out/orders")

for day in sorted(Path("out/orders").glob("order_date=*")):
    print(day.name, "files:", len(list(day.glob("*.parquet"))))
`,
          solution: `${HEAD}
from pathlib import Path

orders = spark.read.csv("data/orders.csv", header=True, inferSchema=True).repartition(8)

orders.repartition("order_date").write.mode("overwrite").partitionBy("order_date").parquet("out/orders")

for day in sorted(Path("out/orders").glob("order_date=*")):
    print(day.name, "files:", len(list(day.glob("*.parquet"))))
`,
          output: ['order_date=2026-11-23 files: 1', 'order_date=2026-11-24 files: 1'],
          checks: [{ expr: "len(out_rows('out/orders')) == 48", message: t('All 48 orders should still be there.', 'सगळ्या 48 orders अजून तिथे हव्यात.') }],
          variants: [{ label: t('Five days', 'पाच दिवस'), files: { 'data/orders.csv': dayOrders(['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05'], 9) }, output: ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05'].map((d) => `order_date=${d} files: 1`), checks: [{ expr: "len(out_rows('out/orders')) == 45", message: t('All 45 orders should be there.', 'सगळ्या 45 orders हव्यात.') }] }],
          hints: [t('Every partition writes its own file into every date folder it has rows for. Bring the rows of one date into one partition first.', 'प्रत्येक partition त्याच्याकडे rows असलेल्या प्रत्येक तारखेच्या folder मध्ये स्वतःची file लिहितो. आधी एका तारखेच्या rows एका partition मध्ये आणा.'), t('orders.repartition("order_date").write...', 'orders.repartition("order_date").write...')],
          successLine: t('Two doors instead of sixteen. The morning queries say thank you.', 'सोळा दारांऐवजी दोन. सकाळच्या queries तुमचे आभार मानतात.'),
        },
        {
          kind: 'python',
          prompt: t('Find the hot key. Make skew with one row per city: city, orders (count) and share (percent of all orders, rounded to 1 decimal), the biggest first. Use a window total, not collect(). Then print the name of the hottest city.', 'hot key शोधा. skew बनवा, प्रत्येक शहराची एक row: city, orders (count) आणि share (एकूण orders च्या किती टक्के, 1 decimal पर्यंत), सगळ्यात मोठं आधी. window total वापरा, collect() नको. मग सगळ्यात मोठ्या शहराचं नाव print करा.'),
          files: { 'data/orders.csv': HOT },
          starter: `${HEAD}
orders = spark.read.csv("data/orders.csv", header=True)
counts = orders.groupBy("city").agg(F.count("*").alias("orders"))

everything = Window.partitionBy()      # one window over the small grouped table
skew = counts                          # TODO: add share, sort
skew.show()
print("hot key:", skew.first()["city"])
`,
          solution: `${HEAD}
orders = spark.read.csv("data/orders.csv", header=True)
counts = orders.groupBy("city").agg(F.count("*").alias("orders"))

everything = Window.partitionBy()      # one window over the small grouped table
skew = (counts
    .withColumn("share", F.round(100 * F.col("orders") / F.sum("orders").over(everything), 1))
    .orderBy(F.desc("orders")))
skew.show()
print("hot key:", skew.first()["city"])
`,
          outputIncludes: ['hot key: Pune'],
          checks: [{ expr: "[tuple(r) for r in skew.collect()] == [('Pune', 34, 85.0), ('Nashik', 4, 10.0), ('Goa', 2, 5.0)]", message: t('Expected Pune 34 (85.0), Nashik 4 (10.0), Goa 2 (5.0).', 'अपेक्षित: Pune 34 (85.0), Nashik 4 (10.0), Goa 2 (5.0).') }],
          variants: [{ label: t('Another hot city', 'दुसरं hot शहर'), files: { 'data/orders.csv': HOT_2 }, outputIncludes: ['hot key: Mumbai'], checks: [{ expr: "sorted(tuple(r) for r in skew.collect()) == [('Mumbai', 8, 50.0), ('Satara', 4, 25.0), ('Thane', 4, 25.0)]", message: t('Expected Mumbai 8 (50.0), Satara 4 (25.0), Thane 4 (25.0).', 'अपेक्षित: Mumbai 8 (50.0), Satara 4 (25.0), Thane 4 (25.0).') }] }],
          hints: [t('F.sum("orders").over(everything) is the total of all cities, on every row.', 'F.sum("orders").over(everything) म्हणजे सगळ्या शहरांची बेरीज, प्रत्येक row वर.'), t('F.round(100 * F.col("orders") / F.sum("orders").over(everything), 1), then .orderBy(F.desc("orders"))', 'F.round(100 * F.col("orders") / F.sum("orders").over(everything), 1), मग .orderBy(F.desc("orders"))')],
          successLine: t('One city has 85% of the rows. Now everybody knows why one task never ends.', 'एका शहरात 85% rows. एक task संपतच का नाही ते आता सगळ्यांना कळलं.'),
        },
      ],
    },
    exam: [
      { q: t('Which of these is an action?', 'यांपैकी action कोणती?'), options: ['df.withColumn(...)', 'df.groupBy("a").agg(...)', 'df.write.parquet("out")', 'df.join(...)'], answer: 2, explain: t('write runs the plan. The others only add steps to it.', 'write plan चालवतं. बाकीचे त्यात फक्त steps जोडतात.') },
      { q: t('Which step does not need a shuffle?', 'कोणत्या step ला shuffle लागत नाही?'), options: ['distinct()', 'filter()', 'orderBy()', 'groupBy().agg()'], answer: 1, explain: t('filter looks at one row at a time, inside its partition.', 'filter एका वेळी एक row पाहतं, तिच्याच partition मध्ये.') },
      { q: t('You have 1,000 partitions after a strong filter and want 10 files, without a full shuffle. Which one?', 'जोरदार filter नंतर तुमच्याकडे 1,000 partitions आहेत आणि पूर्ण shuffle शिवाय 10 files हव्यात. कोणतं?'), options: ['repartition(10)', 'coalesce(10)', 'cache()', 'orderBy(10)'], answer: 1, explain: t('coalesce joins existing partitions. repartition would shuffle everything, but gives evener files.', 'coalesce आहेत ते partitions एकत्र करतं. repartition सगळं shuffle करेल, पण files जास्त समान देईल.') },
      { q: t('199 tasks finish in 1 minute, the last one runs for 50 minutes. What is the most likely cause?', '199 tasks 1 मिनिटात संपतात, शेवटचा 50 मिनिटं चालतो. सगळ्यात शक्य कारण कोणतं?'), options: [t('Too little disk on the driver', 'driver वर disk कमी'), t('Data skew: one key has most of the rows', 'data skew: एका key मध्ये बहुतेक rows'), t('Too many columns', 'फार जास्त columns'), t('The cache is full', 'cache भरला')], answer: 1, explain: t('All rows of one key go to one task. Check the counts per key.', 'एका key च्या सगळ्या rows एका task कडे जातात. प्रत्येक key चे counts तपासा.') },
    ],
    recap: { icon: '🔀', line: t('Transformations plan, actions run. Shuffles (Exchange) cost the most. row_number = 1 gives the latest row. Repartition by date before a partitioned write.', 'transformations plan करतात, actions चालवतात. shuffles (Exchange) सगळ्यात महाग. row_number = 1 सगळ्यात नवी row देतं. partitioned write च्या आधी तारखेनुसार repartition करा.') },
    interview: [
      { q: t('What is lazy evaluation and why is it useful?', 'lazy evaluation म्हणजे काय आणि त्याचा फायदा काय?'), a: t('Transformations only build a plan; an action runs it. Because Spark sees the whole plan, the Catalyst optimizer can push filters down, drop unused columns and choose a better join before any data is read.', 'transformations फक्त plan बनवतात; action तो चालवते. Spark ला पूर्ण plan दिसतो, म्हणून Catalyst optimizer डेटा वाचण्याआधीच filters खाली ढकलू शकतो, न लागणारे columns काढू शकतो आणि चांगला join निवडू शकतो.') },
      { q: t('What is a shuffle? How do you reduce it?', 'shuffle म्हणजे काय? तो कमी कसा कराल?'), a: t('Moving rows between executors so equal keys come together. It writes to disk and uses the network. I reduce it by filtering and selecting early, broadcasting small tables, and avoiding needless distinct, orderBy and repartition.', 'सारख्या keys एकत्र येण्यासाठी rows executors मध्ये हलवणं. ते disk वर लिहितं आणि network वापरतं. मी लवकर filter आणि select करते, छोटे tables broadcast करते, आणि नको असलेले distinct, orderBy, repartition टाळते.') },
      { q: t('repartition and coalesce: what is the difference?', 'repartition आणि coalesce मध्ये फरक काय?'), a: t('repartition does a full shuffle, can increase or decrease, and gives even partitions; it can also partition by a column. coalesce only decreases, by joining partitions without a full shuffle, so it is cheap but can be uneven.', 'repartition पूर्ण shuffle करतं, संख्या वाढवू किंवा कमी करू शकतं, आणि समान partitions देतं; column नुसार पण partition करतं. coalesce फक्त कमी करतं, पूर्ण shuffle न करता partitions जोडून, म्हणून स्वस्त पण असमान असू शकतं.') },
      { q: t('How do you handle data skew?', 'data skew कसा हाताळाल?'), a: t('First I prove it: count rows per key and look at task times in the Spark UI. Then the cheapest fix: remove NULL or junk keys, broadcast the small side, make sure AQE skew join is on. If that is not enough, I salt the hot key: add a random number to the key on the big side and repeat the small side for each number.', 'आधी सिद्ध करते: प्रत्येक key च्या rows मोजते आणि Spark UI मध्ये task चे वेळ पाहते. मग सगळ्यात स्वस्त उपाय: NULL किंवा निरुपयोगी keys काढणं, छोटी बाजू broadcast करणं, AQE skew join चालू आहे याची खात्री. तेवढ्याने झालं नाही तर hot key ला salt लावते: मोठ्या बाजूच्या key ला random number जोडते आणि छोटी बाजू प्रत्येक number साठी पुन्हा ठेवते.') },
      { q: t('Why are many small files a problem, and how do you fix it?', 'अनेक छोट्या files ही समस्या का, आणि उपाय काय?'), a: t('Each file must be listed and opened, and has its own metadata, so queries spend their time on opening, not reading. I aim for files of about 128 MB to 1 GB: repartition by the partition column before writing, do not partition by a column with thousands of values, and compact old folders with a separate job.', 'प्रत्येक file ची यादी करावी लागते, उघडावी लागते, आणि तिचा वेगळा metadata असतो, म्हणून queries चा वेळ वाचण्यात नाही, उघडण्यात जातो. मी साधारण 128 MB ते 1 GB च्या files चं लक्ष्य ठेवते: लिहिण्याआधी partition column नुसार repartition, हजारो values असलेल्या column ने partition न करणं, आणि जुनी folders वेगळ्या job ने compact करणं.') },
      { q: t('When do you cache, and when not?', 'cache कधी कराल, कधी नाही?'), a: t('When the same expensive DataFrame is used by two or more actions. Not for a DataFrame used once: caching takes memory and time. I unpersist it afterwards.', 'तोच महाग DataFrame दोन किंवा जास्त actions मध्ये वापरला जातो तेव्हा. एकदाच वापरल्या जाणाऱ्या साठी नाही: caching ला memory आणि वेळ लागतो. नंतर मी unpersist करते.') },
      { q: t('row_number, rank and dense_rank: how do they treat ties?', 'row_number, rank आणि dense_rank बरोबरी कशी हाताळतात?'), a: t('For 100, 90, 90, 80: row_number gives 1, 2, 3, 4 (the order of the tie is not fixed), rank gives 1, 2, 2, 4, dense_rank gives 1, 2, 2, 3. For "exactly one row per key" I use row_number and add a second sort column to break ties.', '100, 90, 90, 80 साठी: row_number 1, 2, 3, 4 देतं (बरोबरीचा क्रम ठरलेला नसतो), rank 1, 2, 2, 4, आणि dense_rank 1, 2, 2, 3. "प्रत्येक key ची एकच row" साठी मी row_number वापरते आणि बरोबरी तोडायला sort चा दुसरा column जोडते.') },
    ],
  },
  // ───────────────────────── K1.7 boss
  {
    id: 'sp1-7',
    code: 'K1.7',
    level: 'advanced',
    isBoss: true,
    title: t('Boss: The Midnight Billion', 'Boss: मध्यरात्रीचा अब्ज'),
    skill: 'a full PySpark batch job: read from S3, clean, deduplicate, join, aggregate, idempotent partitioned write',
    realLife: {
      place: 'warehouse',
      title: t('Closing the godown at midnight', 'मध्यरात्री गोदाम बंद करताना'),
      story: t(
        'Every night at the ChaiCart godown in Bhiwandi the same routine must finish before the trucks leave at 5. Slips from all shops are poured on the table. First the unreadable slips go into a red tray. Then, when one order has three slips, only the newest is kept. The shop code on the slip is matched with the list on the wall to find the city. Totals are written on one page per date and put in that date\'s file. If the light goes off and the team has to start again, they tear out only today\'s page and write it fresh. They do not add a second page, and they do not throw away last week\'s pages.',
        'भिवंडीच्या ChaiCart गोदामात रोज रात्री तेच काम ट्रक 5 ला निघण्याआधी संपायला हवं. सगळ्या दुकानांच्या चिठ्ठ्या टेबलावर ओतल्या जातात. आधी न वाचता येणाऱ्या चिठ्ठ्या लाल tray मध्ये जातात. मग एका order च्या तीन चिठ्ठ्या असतील तर फक्त सगळ्यात नवी ठेवली जाते. चिठ्ठीवरचा दुकानाचा code भिंतीवरच्या यादीशी जुळवून शहर शोधलं जातं. बेरजा प्रत्येक तारखेच्या एका पानावर लिहून त्या तारखेच्या फाईलमध्ये ठेवल्या जातात. वीज गेली आणि पुन्हा सुरुवात करावी लागली, तर ते फक्त आजचं पान फाडून नवं लिहितात. दुसरं पान जोडत नाहीत, आणि मागच्या आठवड्याची पानं फेकतही नाहीत.',
      ),
      scene: {
        type: 'steps',
        steps: [
          { icon: '🗑️', label: 'Unreadable slips to the red tray (clean)', mr: 'न वाचता येणाऱ्या चिठ्ठ्या लाल tray मध्ये (clean)' },
          { icon: '🕐', label: 'Keep the newest slip per order (deduplicate)', mr: 'प्रत्येक order ची सगळ्यात नवी चिठ्ठी (deduplicate)' },
          { icon: '🏙️', label: 'Find the city on the wall list (join)', mr: 'भिंतीवरच्या यादीत शहर शोधा (join)' },
          { icon: '🧮', label: 'Total per date and city (aggregate)', mr: 'तारीख आणि शहरानुसार बेरीज (aggregate)' },
          { icon: '📁', label: 'Replace only today\'s page (write)', mr: 'फक्त आजचं पान बदला (write)' },
        ],
      },
    },
    solves: {
      dialogue: [
        { who: 'gremlin', mood: 'smug', text: t('one billion rows tonight. duplicates, an "abc", a shop that does not exist, and i will pull the plug in the middle. good luck.', 'आज रात्री अब्ज rows. duplicates, एक "abc", एक नसलेलं दुकान, आणि मध्येच मी plug काढणार. शुभेच्छा.') },
        { who: 'sam', mood: 'worried', text: t('The board reads this at 8. The number must be the same even if the job runs twice.', 'board हे 8 ला वाचतं. job दोनदा चालला तरी number तोच हवा.') },
        { who: 'theo', mood: 'neutral', text: t('Four functions, one job each. If one breaks, we know where to look.', 'चार functions, प्रत्येकाचं एकच काम. एक बिघडलं तर कुठे पाहायचं ते कळेल.') },
        { who: 'meera', mood: 'happy', text: t('{name}, you know every piece already. Tonight you put them together.', '{name}, प्रत्येक भाग तुला आधीच येतो. आज रात्री ते एकत्र जोड.') },
      ],
      problem: t('Raw order events in S3 with bad rows, several versions per order and unknown shops must become one trusted daily table, every night, also after a rerun.', 'S3 मधल्या raw order events मध्ये चुकीच्या rows, एका order ची अनेक versions आणि अनोळखी दुकानं आहेत; त्यातून रोज रात्री, पुन्हा चालवलं तरी, एक विश्वासू daily table बनायला हवा.'),
      solution: t('A PySpark job in four small functions: clean, latest version, summary with a broadcast join, and an overwrite of only the dates in this run.', 'चार छोट्या functions चा PySpark job: clean, शेवटचं version, broadcast join सह summary, आणि फक्त या run मधल्या तारखांचं overwrite.'),
    },
    lesson: [
      t('Shape of a good batch job: read, clean, deduplicate, join, aggregate, write. Each step is a function that takes a DataFrame and returns a DataFrame. Such a function can be tested with five rows, without S3. Because everything is lazy, splitting into functions costs nothing: Spark still sees one plan.',
        'चांगल्या batch job चा आकार: read, clean, deduplicate, join, aggregate, write. प्रत्येक step म्हणजे DataFrame घेऊन DataFrame देणारं function. असं function S3 शिवाय, पाच rows वर तपासता येतं. सगळं lazy असल्यामुळे functions मध्ये तोडल्याने काही खर्च वाढत नाही: Spark ला तरी एकच plan दिसतो.'),
      t('Order matters. Clean first, so a broken timestamp cannot win as the "newest". Deduplicate before you filter by status. If you filter paid first, order 1005 (paid at 8:30, cancelled at 9:30) stays as paid, because its cancellation was thrown away before the comparison. This is a very common real bug.',
        'क्रम महत्त्वाचा. आधी clean करा, म्हणजे बिघडलेला timestamp "सगळ्यात नवा" ठरणार नाही. status नुसार filter करण्याआधी deduplicate करा. आधी paid filter केलं तर order 1005 (8:30 ला paid, 9:30 ला cancelled) paid च राहते, कारण तुलना होण्याआधीच तिचं cancellation फेकलं गेलं. खऱ्या कामात हा bug खूप वेळा सापडतो.'),
      t('Idempotent means: run it twice, get the same result. mode("append") fails this test, it writes the rows a second time. mode("overwrite") passes it, but by default (static mode) it deletes the whole target folder, also the days that are not in this run. With spark.sql.sources.partitionOverwriteMode set to dynamic, Spark replaces only the partitions that are in the new data. That is what we want: tear out only today\'s page.',
        'idempotent म्हणजे: दोनदा चालवा, result तोच. mode("append") ही परीक्षा नापास होतं, ते rows दुसऱ्यांदा लिहितं. mode("overwrite") पास होतं, पण default (static mode) मध्ये ते पूर्ण target folder पुसतं, या run मध्ये नसलेले दिवस पण. spark.sql.sources.partitionOverwriteMode ला dynamic केलं तर Spark फक्त नव्या डेटामधले partitions बदलतं. आपल्याला हेच हवं: फक्त आजचं पान फाडा.'),
      t('Before you say "done", check the control numbers. Rows read = rows kept + rows rejected. Every order_id once. Sum over the cities = sum of the paid orders before the join. If a join changed the total, a key was not unique. These checks take seconds, and they are what separates a script from a pipeline.',
        '"झालं" म्हणण्याआधी control numbers तपासा. वाचलेल्या rows = ठेवलेल्या + नाकारलेल्या. प्रत्येक order_id एकदाच. शहरांची बेरीज = join च्या आधीच्या paid orders ची बेरीज. join ने बेरीज बदलली तर एखादी key unique नव्हती. या तपासण्यांना सेकंद लागतात, आणि script आणि pipeline मधला फरक हाच असतो.'),
    ],
    syntax: {
      template: `spark.conf.set("spark.sql.sources.partitionOverwriteMode", "dynamic")

raw     = spark.read.csv("s3://bucket/orders/", header=True)
clean   = clean_orders(raw)
latest  = latest_orders(clean)
summary = city_summary(latest, shops)

(summary.repartition("order_date")
    .write.mode("overwrite")
    .partitionBy("order_date")
    .parquet("s3://lake/daily/"))`,
      parts: [
        { code: 'partitionOverwriteMode = dynamic', means: t('Overwrite only the partitions that are in the new data.', 'फक्त नव्या डेटामधले partitions overwrite करा.') },
        { code: 'clean_orders(raw)', means: t('Your own function: DataFrame in, DataFrame out.', 'तुमचं स्वतःचं function: DataFrame आत, DataFrame बाहेर.') },
        { code: '.partitionBy("order_date")', means: t('Folders like order_date=2026-11-24. Queries for one day read one folder.', 'order_date=2026-11-24 अशी folders. एका दिवसाच्या queries एकच folder वाचतात.') },
      ],
      example: [
        { code: 'clean.count() + rejected.count() == raw.count()', note: t('Nothing disappeared without a reason.', 'कारणाशिवाय काहीच गायब झालं नाही.') },
        { code: 'latest.groupBy("order_id").count().filter("count > 1").isEmpty()', note: t('True means every order is there once.', 'True म्हणजे प्रत्येक order एकदाच आहे.') },
      ],
      pitfall: t('Spark cannot overwrite a folder that the same job is reading from. Write to a new folder, or read from the raw zone and write to the lake, as we do here.', 'ज्या folder मधून तोच job वाचतोय ते Spark overwrite करू शकत नाही. नव्या folder मध्ये लिहा, किंवा आपण इथे करतो तसं raw zone मधून वाचा आणि lake मध्ये लिहा.'),
    },
    practice: {
      intro: t('Raw events are in s3://chaicart-raw/orders/. Build the job function by function. Earlier functions are given in the later steps.', 'raw events s3://chaicart-raw/orders/ मध्ये आहेत. job एक एक function करून बनवा. आधीची functions पुढच्या steps मध्ये दिलेली असतील.'),
      steps: [
        {
          kind: 'python',
          prompt: t('Round 1: clean. Write clean_orders(raw): order_id and amount become int (remove spaces around the amount, bad values must not stop the job), updated_at becomes a timestamp. Return only rows that have an order_id and an amount above 0. Print "read R, kept K".', 'फेरी 1: clean. clean_orders(raw) लिहा: order_id आणि amount int करा (amount भोवतीच्या spaces काढा, चुकीच्या values ने job थांबता कामा नये), updated_at timestamp करा. order_id असलेल्या आणि amount 0 पेक्षा जास्त असलेल्या rows च परत द्या. "read R, kept K" print करा.'),
          aws: awsOrders({ '2026-11-24.csv': RAW_24 }),
          starter: `${B_HEAD}
def clean_orders(raw):
    # TODO: try_cast order_id and trimmed amount, to_timestamp, then filter
    return raw

clean = clean_orders(raw)
clean.show()
print(f"read {raw.count()}, kept {clean.count()}")
`,
          solution: `${B_HEAD}${B_CLEAN}
clean = clean_orders(raw)
clean.show()
print(f"read {raw.count()}, kept {clean.count()}")
`,
          outputIncludes: ['read 9, kept 7'],
          checks: [{ expr: "dict(clean.dtypes)['order_id'] == 'int' and dict(clean.dtypes)['amount'] == 'int' and dict(clean.dtypes)['updated_at'] == 'timestamp'", message: t('Types: order_id int, amount int, updated_at timestamp.', 'types असे हवेत: order_id int, amount int, updated_at timestamp.') }, { expr: 'sorted(r.amount for r in clean.collect()) == [30, 60, 80, 120, 120, 200, 200]', message: t('The amount " 80 " is good after trim. "abc" and the row without an id are not.', '" 80 " ही amount trim नंतर चांगली आहे. "abc" आणि id नसलेली row चांगली नाही.') }],
          variants: [{ label: t('A negative amount', 'ऋण amount'), aws: awsOrders({ '2026-11-26.csv': RAW_B }), outputIncludes: ['read 6, kept 5'], checks: [{ expr: 'min(r.amount for r in clean.collect()) == 15', message: t('An amount of -5 must be removed.', '-5 ही amount काढायला हवी.') }] }],
          hints: [t('F.trim("amount").try_cast("int") does both steps for the amount.', 'F.trim("amount").try_cast("int") amount साठी दोन्ही steps करतं.'), t('.filter(F.col("order_id").isNotNull() & (F.col("amount") > 0)). A NULL amount is dropped by > 0.', '.filter(F.col("order_id").isNotNull() & (F.col("amount") > 0)). NULL amount > 0 मुळे गळते.')],
          successLine: t('HIT! The red tray has two slips, and the table is clean.', 'HIT! लाल tray मध्ये दोन चिठ्ठ्या, आणि टेबल स्वच्छ.'),
        },
        {
          kind: 'python',
          prompt: t('Round 2: one truth per order. Write latest_orders(clean): one row per order_id, the newest updated_at, and no helper column left.', 'फेरी 2: प्रत्येक order चं एकच सत्य. latest_orders(clean) लिहा: प्रत्येक order_id ची एक row, सगळ्यात नव्या updated_at ची, आणि मदतीचा column उरता कामा नये.'),
          aws: awsOrders({ '2026-11-24.csv': RAW_24 }),
          starter: `${B_HEAD}${B_CLEAN}
def latest_orders(clean):
    # TODO: Window, row_number, keep 1, drop the helper
    return clean

latest = latest_orders(clean_orders(raw))
latest.orderBy("order_id").show()
`,
          solution: `${B_HEAD}${B_CLEAN}${B_LATEST}
latest = latest_orders(clean_orders(raw))
latest.orderBy("order_id").show()
`,
          checks: [{ expr: "sorted((r.order_id, r.status) for r in latest.collect()) == [(1001, 'paid'), (1002, 'paid'), (1004, 'paid'), (1005, 'cancelled'), (1006, 'paid')]", message: t('5 orders. 1005 was cancelled last, so it must be cancelled.', '5 orders. 1005 शेवटी cancelled झाली, म्हणून ती cancelled च हवी.') }, { expr: "latest.columns == ['order_id', 'shop_id', 'amount', 'status', 'updated_at']", message: t('Drop the helper column.', 'मदतीचा column काढा.') }],
          variants: [{ label: t('An exact copy, and paid after cancelled', 'तंतोतंत copy, आणि cancelled नंतर paid'), aws: awsOrders({ '2026-11-26.csv': RAW_B }), checks: [{ expr: "sorted((r.order_id, r.status) for r in latest.collect()) == [(2001, 'paid'), (2003, 'paid'), (2004, 'paid')]", message: t('Exact copies must also become one row.', 'तंतोतंत copies ची पण एकच row व्हायला हवी.') }] }],
          hints: [t('Window.partitionBy("order_id").orderBy(F.col("updated_at").desc())', 'Window.partitionBy("order_id").orderBy(F.col("updated_at").desc())'), t('withColumn("rn", F.row_number().over(newest)), filter rn == 1, drop("rn").', 'withColumn("rn", F.row_number().over(newest)), मग rn == 1 ठेवा, आणि drop("rn").')],
          successLine: t('HIT! Every order speaks with one voice.', 'HIT! प्रत्येक order आता एकाच आवाजात बोलते.'),
        },
        {
          kind: 'python',
          prompt: t('Round 3: the summary. Write city_summary(latest, shops): only paid orders; order_date is the date of updated_at; city comes from shops (use a broadcast, unknown shops get "Unknown"). Return order_date, city, orders, revenue, one row per date and city.', 'फेरी 3: summary. city_summary(latest, shops) लिहा: फक्त paid orders; order_date म्हणजे updated_at ची तारीख; city shops मधून (broadcast वापरा, अनोळखी दुकानांना "Unknown"). order_date, city, orders, revenue परत द्या, प्रत्येक तारीख आणि शहराची एक row.'),
          aws: awsOrders({ '2026-11-24.csv': RAW_24 }),
          starter: `${B_HEAD}${B_CLEAN}${B_LATEST}
def city_summary(latest, shops):
    paid = latest.filter(F.col("status") == "paid")
    # TODO: order_date, left join with F.broadcast(shops), Unknown, groupBy, agg
    return paid.join(shops, "shop_id")

summary = city_summary(latest_orders(clean_orders(raw)), shops)
summary.orderBy("order_date", "city").show()
`,
          solution: `${B_HEAD}${B_CLEAN}${B_LATEST}${B_SUMMARY}
summary = city_summary(latest_orders(clean_orders(raw)), shops)
summary.orderBy("order_date", "city").show()
`,
          checks: [{ expr: "summary.columns == ['order_date', 'city', 'orders', 'revenue']", message: t('The columns should be order_date, city, orders, revenue.', 'columns order_date, city, orders, revenue असे हवेत.') }, { expr: "sorted((str(r.order_date), r.city, r.orders, r.revenue) for r in summary.collect()) == [('2026-11-24', 'Nashik', 1, 80), ('2026-11-24', 'Pune', 1, 120), ('2026-11-24', 'Unknown', 1, 60), ('2026-11-25', 'Pune', 1, 30)]", message: t('Expected Nashik 80, Pune 120, Unknown 60 on the 24th, and Pune 30 on the 25th.', 'अपेक्षित: 24 तारखेला Nashik 80, Pune 120, Unknown 60, आणि 25 ला Pune 30.') }],
          variants: [{ label: t('An order with no shop at all', 'दुकानच नसलेली order'), aws: awsOrders({ '2026-11-26.csv': RAW_B }), checks: [{ expr: "sorted((r.city, r.orders, r.revenue) for r in summary.collect()) == [('Pune', 2, 60), ('Unknown', 1, 70)]", message: t('Pune is 15 + 45 from two shops; the order without a shop is Unknown.', 'दोन दुकानांतून Pune 15 + 45; दुकान नसलेली order Unknown.') }] }],
          mustUse: [{ pattern: 'broadcast\\s*\\(', message: t('Ask for a broadcast join: F.broadcast(shops).', 'broadcast join मागा: F.broadcast(shops).') }],
          hints: [t('F.to_date("updated_at") gives the date. The join type must be "left" so order 1004 is not lost.', 'F.to_date("updated_at") तारीख देतं. order 1004 हरवू नये म्हणून join type "left" हवा.'), t('.join(F.broadcast(shops), "shop_id", "left").withColumn("city", F.coalesce(F.col("city"), F.lit("Unknown"))).groupBy("order_date", "city").agg(F.count("*").alias("orders"), F.sum("amount").alias("revenue"))', '.join(F.broadcast(shops), "shop_id", "left").withColumn("city", F.coalesce(F.col("city"), F.lit("Unknown"))).groupBy("order_date", "city").agg(F.count("*").alias("orders"), F.sum("amount").alias("revenue"))')],
          successLine: t('HIT! Even the shop that does not exist has a line, so its money is not lost.', 'HIT! नसलेल्या दुकानाची पण एक ओळ आहे, म्हणून त्याचे पैसे हरवले नाहीत.'),
        },
        {
          kind: 'python',
          prompt: t('Last round: write it so Gremlin can pull the plug. Write summary to s3://chaicart-lake/daily/ as Parquet, one folder per order_date. This lab runs your job TWICE. After both runs every day must be there once, and the older day 2026-11-20, already in the lake, must survive.', 'शेवटची फेरी: Gremlin ने plug काढला तरी चालेल असं लिहा. summary ला s3://chaicart-lake/daily/ मध्ये Parquet म्हणून लिहा, प्रत्येक order_date चं एक folder. हा lab तुमचा job दोनदा चालवतो. दोन्ही runs नंतर प्रत्येक दिवस एकदाच हवा, आणि lake मध्ये आधीच असलेला 2026-11-20 हा जुना दिवस टिकायला हवा.'),
          aws: { ...awsOrders({ '2026-11-24.csv': RAW_24 }, OLD_LAKE), glue: { runs: [{ label: 'the plug was pulled, run again' }] } },
          starter: `${B_HEAD}${B_CLEAN}${B_LATEST}${B_SUMMARY}
summary = city_summary(latest_orders(clean_orders(raw)), shops)

# TODO: this adds the same rows again on the second run
summary.write.mode("append").partitionBy("order_date").parquet("s3://chaicart-lake/daily/")

spark.read.parquet("s3://chaicart-lake/daily/").orderBy("order_date", "city").show()
`,
          solution: `${B_HEAD}${B_CLEAN}${B_LATEST}${B_SUMMARY}
summary = city_summary(latest_orders(clean_orders(raw)), shops)

spark.conf.set("spark.sql.sources.partitionOverwriteMode", "dynamic")
(summary.repartition("order_date")
    .write.mode("overwrite")
    .partitionBy("order_date")
    .parquet("s3://chaicart-lake/daily/"))

spark.read.parquet("s3://chaicart-lake/daily/").orderBy("order_date", "city").show()
`,
          checks: [
            { expr: "('2026-11-20', 'Pune', 9, 900) in [(str(r['order_date']), r['city'], r['orders'], r['revenue']) for r in out_rows('s3://chaicart-lake/daily/')]", message: t('The old day 2026-11-20 is gone. A normal overwrite deletes the whole folder; set partitionOverwriteMode to dynamic.', '2026-11-20 हा जुना दिवस गेला. साधं overwrite पूर्ण folder पुसतं; partitionOverwriteMode ला dynamic करा.') },
            { expr: lakeIs("[('2026-11-20', 'Pune', 9, 900), ('2026-11-24', 'Nashik', 1, 80), ('2026-11-24', 'Pune', 1, 120), ('2026-11-24', 'Unknown', 1, 60), ('2026-11-25', 'Pune', 1, 30)]"), message: t('After two runs every date and city should be there exactly once.', 'दोन runs नंतर प्रत्येक तारीख आणि शहर बरोबर एकदाच हवं.') },
          ],
          variants: [{ label: t('Another night, with a late fix of the same day', 'दुसरी रात्र, त्याच दिवसाच्या उशिरा आलेल्या दुरुस्तीसह'), aws: { ...awsOrders({ '2026-11-26.csv': RAW_B }, OLD_LAKE), glue: { runs: [{ label: 'a late correction arrives', arrivals: { 'chaicart-raw': { 'orders/2026-11-26-late.csv': 'order_id,shop_id,amount,status,updated_at\n2001,S3,25,paid,2026-11-26 20:00:00\n' } } }] } }, checks: [{ expr: lakeIs("[('2026-11-20', 'Pune', 9, 900), ('2026-11-26', 'Pune', 2, 70), ('2026-11-26', 'Unknown', 1, 70)]"), message: t('After the correction Pune should be 25 + 45 = 70 on the 26th, and the old day must stay.', 'दुरुस्तीनंतर 26 ला Pune 25 + 45 = 70 हवं, आणि जुना दिवस राहायला हवा.') }] }],
          hints: [t('append doubles rows, a normal overwrite deletes old days. You need overwrite plus one setting.', 'append rows दुप्पट करतं, साधं overwrite जुने दिवस पुसतं. तुम्हाला overwrite आणि एक setting लागते.'), t('spark.conf.set("spark.sql.sources.partitionOverwriteMode", "dynamic"), then .write.mode("overwrite").partitionBy("order_date")', 'spark.conf.set("spark.sql.sources.partitionOverwriteMode", "dynamic"), मग .write.mode("overwrite").partitionBy("order_date")')],
          successLine: t('KNOCKOUT! Gremlin pulled the plug, the job ran again, and the board sees the same number.', 'KNOCKOUT! Gremlin ने plug काढला, job पुन्हा चालला, आणि board ला तोच number दिसतो.'),
        },
      ],
    },
    exam: [
      { q: t('A job runs filter(status == "paid") first and keeps the newest row per order after that. What goes wrong?', 'एक job आधी filter(status == "paid") करतो आणि मग प्रत्येक order ची सगळ्यात नवी row ठेवतो. काय चुकतं?'), options: [t('Nothing', 'काहीच नाही'), t('Orders that were paid and later cancelled still count as paid', 'आधी paid आणि नंतर cancelled झालेल्या orders अजून paid धरल्या जातात'), t('The job becomes slower', 'job संथ होतो'), t('row_number fails', 'row_number बिघडतं')], answer: 1, explain: t('The cancelled row was removed before the comparison. Find the latest version first, then filter.', 'तुलना होण्याआधीच cancelled row काढली गेली. आधी शेवटचं version शोधा, मग filter करा.') },
      { q: t('The target has 365 daily folders. A job writes one day with mode("overwrite") and default settings. What is left?', 'target मध्ये 365 दिवसांची folders आहेत. job एक दिवस mode("overwrite") आणि default settings सह लिहितो. काय उरतं?'), options: [t('365 days, one of them new', '365 दिवस, त्यांतला एक नवा'), t('Only the one new day', 'फक्त तो एक नवा दिवस'), t('366 days', '366 दिवस'), t('Nothing', 'काहीच नाही')], answer: 1, explain: t('Static mode, the default, deletes the whole target first. Dynamic mode replaces only the partitions being written.', 'static mode (default) आधी पूर्ण target पुसतं. dynamic mode फक्त लिहिले जाणारे partitions बदलतं.') },
      { q: t('Which control check finds a fan-out in the shops join?', 'shops च्या join मधला fan-out कोणती तपासणी शोधते?'), options: [t('Total revenue before the join = total revenue after it', 'join च्या आधीचा एकूण revenue = नंतरचा एकूण revenue'), t('The number of files in the lake', 'lake मधल्या files ची संख्या'), t('The number of partitions', 'partitions ची संख्या'), t('The size of the driver', 'driver चा size')], answer: 0, explain: t('Doubled rows make the sum grow. Compare sums (or counts) before and after.', 'दुप्पट rows मुळे बेरीज वाढते. आधी आणि नंतरच्या बेरजा (किंवा counts) तुलना करा.') },
      { q: t('Why split the job into functions that take and return DataFrames?', 'job चे DataFrame घेणाऱ्या आणि देणाऱ्या functions मध्ये भाग का करायचे?'), options: [t('Spark runs each function on another machine', 'Spark प्रत्येक function वेगळ्या machine वर चालवतं'), t('Each can be tested with a few rows, and lazy evaluation still gives one plan', 'प्रत्येक थोड्या rows वर तपासता येतं, आणि lazy evaluation मुळे plan एकच राहतो'), t('It uses less memory', 'memory कमी लागते'), t('It is required by PySpark', 'PySpark ला ते आवश्यक आहे')], answer: 1, explain: t('It is for people: easy to test, read and repair. The plan is the same.', 'ते माणसांसाठी आहे: तपासायला, वाचायला आणि दुरुस्त करायला सोपं. plan तोच.') },
    ],
    recap: { icon: '🏆', line: t('Clean, latest version, join, aggregate, then overwrite only the dates of this run. Run it twice and nothing changes.', 'clean, शेवटचं version, join, aggregate, मग फक्त या run च्या तारखा overwrite. दोनदा चालवा, काहीच बदलत नाही.') },
    outro: [
      { who: 'gremlin', mood: 'angry', text: t('i pulled the plug twice! why is the number the same?', 'मी दोनदा plug काढला! तरी number तोच कसा?') },
      { who: 'rex', mood: 'happy', text: t('Because {name} wrote a job that replaces the page and never adds a second one.', 'कारण {name} चा job तेच पान बदलतो, दुसरं पान कधीच जोडत नाही.') },
      { who: 'meera', mood: 'happy', text: t('Now, who starts this job every night at 2? Not us. Next stop: AWS Glue.', 'आता, हा job रोज रात्री 2 ला कोण सुरू करणार? आपण नाही. पुढचा थांबा: AWS Glue.') },
    ],
    interview: [
      { q: t('Describe a batch pipeline you built in Spark.', 'तुम्ही Spark मध्ये बनवलेल्या batch pipeline चं वर्णन करा.'), a: t('It reads raw order events from S3, casts types safely and rejects bad rows, keeps the newest version of each order with row_number, joins a small shop table with a broadcast, calculates revenue per date and city, and overwrites only the affected date partitions in Parquet. At the end it compares counts and sums.', 'ते S3 मधून raw order events वाचतं, types सुरक्षितपणे cast करतं आणि चुकीच्या rows नाकारतं, row_number ने प्रत्येक order चं सगळ्यात नवं version ठेवतं, छोटा shop table broadcast करून join करतं, तारीख आणि शहरानुसार revenue काढतं, आणि Parquet मधले फक्त संबंधित date partitions overwrite करतं. शेवटी counts आणि बेरजा तुलना करतं.') },
      { q: t('What does idempotent mean, and how do you get it in Spark?', 'idempotent म्हणजे काय, आणि Spark मध्ये ते कसं मिळवाल?'), a: t('Running the job again gives the same result. I avoid append for reruns, and overwrite the partitions of the run with dynamic partition overwrite. With Delta Lake or Iceberg I would use MERGE.', 'job पुन्हा चालवला तरी result तोच. reruns साठी मी append टाळते, आणि dynamic partition overwrite ने त्या run चे partitions overwrite करते. Delta Lake किंवा Iceberg असेल तर MERGE वापरेन.') },
      { q: t('Late data arrives for a day you have already loaded. What do you do?', 'आधीच load केलेल्या दिवसाचा डेटा उशिरा आला. काय कराल?'), a: t('I recalculate that whole day from the raw data and overwrite its partition. So I keep the raw data, and the job finds which dates changed. Adding only the late rows to a finished summary would give two rows for one city.', 'raw डेटावरून तो पूर्ण दिवस पुन्हा काढते आणि त्याचा partition overwrite करते. म्हणूनच मी raw डेटा ठेवते, आणि कोणत्या तारखा बदलल्या ते job शोधतो. तयार summary मध्ये फक्त उशिराच्या rows जोडल्या तर एका शहराच्या दोन rows होतील.') },
      { q: t('How do you test a Spark job without the cluster?', 'cluster शिवाय Spark job ची चाचणी कशी कराल?'), a: t('I run a local SparkSession in pytest, build small DataFrames with createDataFrame, call each function, and compare the collected rows. The edge cases are a duplicate, a NULL key, a bad number and an unknown shop. PySpark also has assertDataFrameEqual for this.', 'pytest मध्ये local SparkSession चालवते, createDataFrame ने छोटे DataFrames बनवते, प्रत्येक function call करते आणि collect केलेल्या rows तुलना करते. कडेच्या cases: duplicate, NULL key, चुकीचा number, अनोळखी दुकान. यासाठी PySpark मध्ये assertDataFrameEqual पण आहे.') },
      { q: t('The job was 20 minutes and now takes 2 hours. Where do you look?', 'job 20 मिनिटांचा होता, आता 2 तास लागतात. कुठे पाहाल?'), a: t('In the Spark UI: which stage is slow, and is it one task (skew) or all of them? I compare input size and number of files with last week, look for spill to disk, and check if a broadcast join became a sort-merge join because the small table grew.', 'Spark UI मध्ये: कोणता stage संथ आहे, आणि एकच task (skew) की सगळेच? input size आणि files ची संख्या मागच्या आठवड्याशी तुलना करते, disk वर spill होतंय का पाहते, आणि छोटा table वाढल्यामुळे broadcast join चा sort-merge join झाला का ते तपासते.') },
      { q: t('Which column would you partition the lake by, and which not?', 'lake कोणत्या column ने partition कराल, कोणत्या नाही?'), a: t('By a column that most queries filter on and that has few values, usually the date. Not by order_id or customer_id: that makes millions of tiny folders.', 'बहुतेक queries ज्यावर filter करतात आणि ज्याच्या values कमी आहेत अशा column ने, बहुतेक तारीख. order_id किंवा customer_id ने नाही: लाखो छोटी folders होतात.') },
    ],
  },
]
