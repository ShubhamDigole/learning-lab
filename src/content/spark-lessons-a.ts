import type { Lesson } from './types.ts'

// PySpark (ChaiCart Analytics), first half: why Spark and the first DataFrame, select/filter/withColumn,
// reading files and cleaning, groupBy and agg. The second half is in spark-lessons-b.ts.
// The programs run on the look-alike engine in src/python/spark.ts (Spark 4.1 behaviour, ANSI mode on).
// Spark facts checked against spark.apache.org/docs (4.1) in December 2026.

const t = (en: string, mr: string) => ({ en, mr })
/** Hidden check: the DataFrame holds exactly these rows, in any order. */
const rows = (df: string, list: string) => `df_rows(${df}) == sorted(${list}, key=repr)`

const HEAD = `from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("chaicart").getOrCreate()
`

const ORDERS = `order_id,city,item,qty,amount
1,Pune,Masala Chai,2,40
2,Nashik,Ginger Chai,5,125
3,Pune,Cutting Chai,1,10
4,Mumbai,Masala Chai,10,200
5,,Ginger Chai,3,75
6,Mumbai,Cutting Chai,4,40
`
const ORDERS_2 = `order_id,city,item,qty,amount
11,Nagpur,Masala Chai,8,160
12,Pune,Ginger Chai,4,100
13,Pune,Cutting Chai,12,120
14,,Masala Chai,1,20
`
const READ = `orders = spark.read.csv("data/orders.csv", header=True, schema="order_id INT, city STRING, item STRING, qty INT, amount INT")
`

const MESSY = `order_id,city,amount,order_date
1, pune ,120,24/11/2026
2,Nashik,,24/11/2026
3,MUMBAI,abc,24/11/2026
4,,80,23/11/2026
,Pune,60,23/11/2026
`
const MESSY_2 = `order_id,city,amount,order_date
21,NAGPUR ,55,01/12/2026
22,,none,02/12/2026
,Pune,10,02/12/2026
23, thane,75,02/12/2026
`

const SALES = `order_id,city,customer,amount,status
1,Pune,Asha,100,paid
2,Pune,Ravi,50,paid
3,Pune,Asha,70,cancelled
4,Nashik,Zoya,200,paid
5,Nashik,,30,paid
6,Mumbai,Kabir,90,cancelled
7,Mumbai,Kabir,60,paid
`
const SALES_2 = `order_id,city,customer,amount,status
1,Thane,Asha,10,paid
2,Thane,Asha,20,paid
3,Thane,Ravi,300,cancelled
4,Pune,Zoya,40,cancelled
`
const READ_SALES = `sales = spark.read.csv("data/sales.csv", header=True, schema="order_id INT, city STRING, customer STRING, amount INT, status STRING")
`

export const sparkLessonsA: Lesson[] = [
  // ───────────────────────── K1.1
  {
    id: 'sp1-1',
    code: 'K1.1',
    level: 'intermediate',
    title: t('Why Spark, and your first DataFrame', 'Spark कशासाठी, आणि तुमचा पहिला DataFrame'),
    skill: 'driver, executors, cores, partitions, tasks; SparkSession, createDataFrame, show, printSchema, count',
    realLife: {
      place: 'wedding',
      title: t('Five hundred kilos of potatoes', 'पाचशे किलो बटाटे'),
      story: t(
        'Theo\'s cousin is getting married and 2,000 guests are coming. The caterer needs 500 kilos of potatoes peeled by noon. One cook peeling alone would need two days, even with the sharpest knife in Pune. So the head cook does not peel at all. The head cook splits the pile into 20 sacks and calls 5 helpers. Each helper takes one sack, peels it, and comes back for the next. Nobody waits for anybody. When a helper cuts a finger and goes home, that sack is simply given to someone else. At the end the head cook only asks each helper one thing: "How many kilos?" and adds the answers. The head cook never asks for all the potatoes to be piled on the small office table.',
        'Theo च्या चुलत भावंडाचं लग्न आहे आणि 2,000 पाहुणे येणार आहेत. caterer ला दुपारपर्यंत 500 किलो बटाटे सोलून हवेत. एकच आचारी सोलत बसला तर दोन दिवस लागतील, सुरी पुण्यातली सगळ्यात धारदार असली तरी. म्हणून मुख्य आचारी स्वतः सोलतच नाहीत. ते ढिगाची 20 पोती करतात आणि 5 मदतनीस बोलावतात. प्रत्येक मदतनीस एक पोतं घेतो, सोलतो आणि पुढच्यासाठी परत येतो. कोणी कोणाची वाट पाहत नाही. एखाद्याचं बोट कापलं आणि तो घरी गेला, तर ते पोतं दुसऱ्याला दिलं जातं. शेवटी मुख्य आचारी प्रत्येकाला एकच विचारतात: "किती किलो?" आणि उत्तरांची बेरीज करतात. सगळे बटाटे ऑफिसच्या छोट्या टेबलावर आणून टाका असं ते कधीच म्हणत नाहीत.',
      ),
      scene: {
        type: 'steps',
        steps: [
          { icon: '👩‍🍳', label: 'The head cook plans the work (driver)', mr: 'मुख्य आचारी कामाचा plan करतात (driver)' },
          { icon: '🥔', label: 'The pile becomes 20 sacks (partitions)', mr: 'ढिगाची 20 पोती होतात (partitions)' },
          { icon: '🧑‍🍳', label: 'Five helpers peel sacks side by side (executors)', mr: 'पाच मदतनीस एकाच वेळी पोती सोलतात (executors)' },
          { icon: '🩹', label: 'A lost sack is given to another helper (retry)', mr: 'राहिलेलं पोतं दुसऱ्याला दिलं जातं (retry)' },
          { icon: '🧮', label: 'Only the small totals come back (action)', mr: 'फक्त छोट्या बेरजा परत येतात (action)' },
        ],
      },
    },
    solves: {
      dialogue: [
        { who: 'sam', mood: 'worried', text: t('ChaiCart crossed one billion orders. The yearly report script ran for nine hours last night and then my laptop froze with "MemoryError".', 'ChaiCart ने एक अब्ज orders चा टप्पा ओलांडला. वर्षाची report script काल रात्री नऊ तास चालली आणि मग "MemoryError" देऊन माझा laptop गोठला.') },
        { who: 'theo', mood: 'neutral', text: t('Plain Python reads the file on one machine, mostly on one core. 200 GB of orders will not fit into 16 GB of memory, however nicely we write the loop.', 'साधं Python एकाच machine वर, बहुतेक एकाच core वर file वाचतं. loop कितीही छान लिहिला तरी 200 GB च्या orders 16 GB memory मध्ये मावणार नाहीत.') },
        { who: 'gremlin', mood: 'smug', text: t('buy a bigger laptop. then a bigger one. i can wait.', 'मोठा laptop घ्या. मग अजून मोठा. मी थांबतो.') },
        { who: 'rex', mood: 'neutral', text: t('Or split the pile. Apache Spark cuts the data into partitions and many machines work on them together. If one machine dies, only its pieces are done again.', 'किंवा ढिगाचे भाग करा. Apache Spark डेटाचे partitions करतं आणि अनेक machines त्यावर एकत्र काम करतात. एखादी machine बंद पडली तर फक्त तिचेच तुकडे पुन्हा केले जातात.') },
        { who: 'meera', mood: 'happy', text: t('{name}, the best part: you write almost the same code for six rows and for a billion. Start with the six.', '{name}, सगळ्यात छान गोष्ट: सहा rows साठी आणि अब्ज rows साठी code जवळजवळ सारखाच असतो. सहापासून सुरू करू.') },
      ],
      problem: t('The data is bigger than the memory of one machine, and one core working alone takes all night.', 'डेटा एका machine च्या memory पेक्षा मोठा आहे, आणि एकट्या core ला रात्रभर लागते.'),
      solution: t('Spark: a driver program plans the job, splits the data into partitions, and executors on many machines process those partitions in parallel. PySpark is the Python way to write it.', 'Spark: driver program कामाचा plan करतो, डेटाचे partitions करतो, आणि अनेक machines वरचे executors ते partitions एकाच वेळी process करतात. हे Python मधून लिहिण्याची पद्धत म्हणजे PySpark.'),
    },
    lesson: [
      t('A Spark program has one driver and some executors. The driver is your Python program: it builds the plan and hands out work, like the head cook. Executors are worker processes, usually on other machines, that hold data in memory and do the work, like the helpers. A cluster manager (YARN, Kubernetes, Databricks, or AWS Glue) starts them for you. On your own laptop, master("local[4]") runs everything in one process with 4 cores. Real data jobs use a cluster, but the code stays the same.',
        'Spark program मध्ये एक driver आणि काही executors असतात. driver म्हणजे तुमचा Python program: तो plan बनवतो आणि कामं वाटतो, मुख्य आचाऱ्यासारखा. executors म्हणजे worker processes, बहुतेक दुसऱ्या machines वर; ते डेटा memory मध्ये ठेवतात आणि काम करतात, मदतनीसांसारखे. त्यांना सुरू करण्याचं काम cluster manager करतो (YARN, Kubernetes, Databricks किंवा AWS Glue). स्वतःच्या laptop वर master("local[4]") सगळं एकाच process मध्ये 4 cores वर चालवतं. खऱ्या data jobs साठी cluster लागतो, पण code तोच राहतो.'),
      t('Data is cut into partitions (the sacks). One task processes one partition on one core. So 100 partitions on 20 cores run in 5 rounds. When Spark reads files, it aims for pieces of at most 128 MB each, so 10 GB of splittable files gives about 80 partitions. Too few partitions means idle cores and overfull memory. Too many tiny ones means Spark spends its time handing out work instead of doing it.',
        'डेटाचे partitions (पोती) केले जातात. एक task एका core वर एक partition process करतो. म्हणून 20 cores वर 100 partitions म्हणजे 5 फेऱ्या. files वाचताना Spark प्रत्येकी जास्तीत जास्त 128 MB चे तुकडे करायचा प्रयत्न करतं, म्हणून तुकडे करता येणाऱ्या 10 GB files चे साधारण 80 partitions होतात. partitions फार कमी असतील तर cores रिकामे बसतात आणि memory भरून जाते. फार जास्त, बारीक असतील तर Spark चा वेळ काम करण्यापेक्षा काम वाटण्यातच जातो.'),
      t('A DataFrame is a table with named, typed columns, spread over partitions. Every program starts with a SparkSession: spark = SparkSession.builder.appName("...").getOrCreate(). Then make a DataFrame from Python rows with spark.createDataFrame(rows, schema), or from files (lesson K1.3). df.show() prints the first 20 rows as a table, df.printSchema() prints the column names and types, df.count() returns the number of rows.',
        'DataFrame म्हणजे नावं आणि types असलेल्या columns चा table, जो partitions मध्ये पसरलेला असतो. प्रत्येक program SparkSession ने सुरू होतो: spark = SparkSession.builder.appName("...").getOrCreate(). मग Python च्या rows वरून DataFrame बनवा: spark.createDataFrame(rows, schema), किंवा files वरून (lesson K1.3). df.show() पहिल्या 20 rows table सारख्या print करतं, df.printSchema() columns ची नावं आणि types दाखवतं, df.count() rows ची संख्या देतं.'),
      t('Spark is not always the answer. For a file that fits in memory, pandas or plain SQL is simpler and faster, because Spark has a start-up and planning cost. Also remember that df.collect() brings every row back to the driver. On a billion rows that crashes the driver, exactly like piling 500 kilos of potatoes on the office table. Use show(), count(), or write the result to files. In this lab a look-alike of Spark 4.1 runs in your browser: real code, small data.',
        'Spark नेहमीच उत्तर नसतं. memory मध्ये मावणाऱ्या file साठी pandas किंवा साधं SQL जास्त सोपं आणि वेगवान असतं, कारण Spark ला सुरू व्हायला आणि plan करायला वेळ लागतो. हेही लक्षात ठेवा: df.collect() प्रत्येक row driver कडे परत आणतं. अब्ज rows असतील तर driver crash होतो, 500 किलो बटाटे ऑफिसच्या टेबलावर टाकल्यासारखं. show(), count() वापरा, किंवा result files मध्ये लिहा. या lab मध्ये Spark 4.1 सारखं चालणारं engine तुमच्या browser मध्ये आहे: code खरा, डेटा लहान.'),
    ],
    syntax: {
      template: `from pyspark.sql import SparkSession

spark = SparkSession.builder.appName("chaicart").getOrCreate()

df = spark.createDataFrame(
    [(1, "Pune", 40), (2, "Nashik", 125)],      # rows: a list of tuples
    "order_id INT, city STRING, amount INT"     # schema: name TYPE, name TYPE
)

df.show()
df.printSchema()
print(df.count())`,
      parts: [
        { code: 'SparkSession.builder ... getOrCreate()', means: t('Starts Spark, or gives you the session that is already running.', 'Spark सुरू करतं, किंवा आधीच चालू असलेलं session देतं.') },
        { code: 'createDataFrame(rows, schema)', means: t('Makes a DataFrame from Python data. The schema names each column and its type.', 'Python च्या डेटावरून DataFrame बनवतं. schema प्रत्येक column चं नाव आणि type सांगतं.') },
        { code: 'df.show(n)', means: t('Prints the first n rows (20 if you do not say). It prints and returns None.', 'पहिल्या n rows print करतं (न सांगितल्यास 20). ते print करतं आणि None परत देतं.') },
        { code: 'df.rdd.getNumPartitions()', means: t('Tells how many partitions the data is in right now.', 'डेटा आत्ता किती partitions मध्ये आहे ते सांगतं.') },
      ],
      example: [
        { code: 'spark = SparkSession.builder.appName("demo").getOrCreate()', note: t('The driver starts and gets ready to plan work.', 'driver सुरू होतो आणि कामाचा plan करायला तयार होतो.') },
        { code: 'df = spark.createDataFrame([("Pune", 3), ("Goa", 1)], ["city", "shops"])', note: t('A list of names also works. Spark then guesses the types: Python int becomes long.', 'फक्त नावांची list पण चालते. मग types Spark ओळखतं: Python int चा long होतो.') },
        { code: 'df.show()', note: t('Prints a table with borders, 2 rows.', 'चौकटी असलेला table print करतं, 2 rows.') },
      ],
      pitfall: t('Do not write df = df.show(). show() returns None, so the next line fails with "NoneType has no attribute". Keep the DataFrame in one line and show it in another.', 'df = df.show() असं लिहू नका. show() None परत देतं, म्हणून पुढची ओळ "NoneType has no attribute" देऊन बिघडते. DataFrame एका ओळीत ठेवा आणि show दुसऱ्या ओळीत करा.'),
    },
    practice: {
      intro: t('Write real PySpark. Press Run to see the tables, then Check.', 'खरं PySpark लिहा. tables पाहायला Run दाबा, मग Check.'),
      steps: [
        {
          kind: 'python',
          prompt: t('Make your first DataFrame. The rows are ready in the list data. Create df with the columns order_id INT, city STRING, amount INT. Then show it, print its schema, and print the number of rows.', 'तुमचा पहिला DataFrame बनवा. rows data या list मध्ये तयार आहेत. order_id INT, city STRING, amount INT या columns सह df बनवा. मग तो show करा, schema print करा, आणि rows ची संख्या print करा.'),
          starter: `import json
from pyspark.sql import SparkSession

spark = SparkSession.builder.appName("first").getOrCreate()
data = [tuple(r) for r in json.load(open("data/rows.json"))]

# TODO: df = spark.createDataFrame(data, "...")
# TODO: show, printSchema, print the count
`,
          solution: `import json
from pyspark.sql import SparkSession

spark = SparkSession.builder.appName("first").getOrCreate()
data = [tuple(r) for r in json.load(open("data/rows.json"))]

df = spark.createDataFrame(data, "order_id INT, city STRING, amount INT")
df.show()
df.printSchema()
print(df.count())
`,
          files: { 'data/rows.json': '[[1, "Pune", 40], [2, "Nashik", 125], [3, "Mumbai", 200]]' },
          output: [
            '+--------+------+------+', '|order_id|  city|amount|', '+--------+------+------+', '|       1|  Pune|    40|', '|       2|Nashik|   125|', '|       3|Mumbai|   200|', '+--------+------+------+', '',
            'root', ' |-- order_id: integer (nullable = true)', ' |-- city: string (nullable = true)', ' |-- amount: integer (nullable = true)', '', '3',
          ],
          variants: [{ label: t('Another day', 'दुसरा दिवस'), files: { 'data/rows.json': '[[7, "Goa", 15]]' }, output: ['+--------+----+------+', '|order_id|city|amount|', '+--------+----+------+', '|       7| Goa|    15|', '+--------+----+------+', '', 'root', ' |-- order_id: integer (nullable = true)', ' |-- city: string (nullable = true)', ' |-- amount: integer (nullable = true)', '', '1'] }],
          hints: [t('createDataFrame takes two things: the rows, then the schema as one text: "order_id INT, city STRING, amount INT".', 'createDataFrame ला दोन गोष्टी लागतात: rows, आणि मग schema एका text मध्ये: "order_id INT, city STRING, amount INT".'), t('df.show()\ndf.printSchema()\nprint(df.count())', 'df.show()\ndf.printSchema()\nprint(df.count())')],
          successLine: t('Your first Spark table. The same three lines would work on a billion rows.', 'तुमचा पहिला Spark table. याच तीन ओळी अब्ज rows वर पण चालतील.'),
        },
        {
          kind: 'choice',
          prompt: t('Run this program. 12 orders are split into 4 partitions and each partition is counted separately. If 2 executors have 1 core each, how many tasks run at the same moment, and how many rounds are needed for one pass over the data?', 'हा program चालवा. 12 orders चे 4 partitions होतात आणि प्रत्येक partition वेगळा मोजला जातो. 2 executors कडे प्रत्येकी 1 core असेल, तर एका क्षणी किती tasks चालतील, आणि डेटावरून एकदा जायला किती फेऱ्या लागतील?'),
          pythonSandbox: { code: `from pyspark.sql import SparkSession

spark = SparkSession.builder.master("local[4]").appName("sacks").getOrCreate()
orders = spark.range(1, 13)          # ids 1 to 12

print("partitions:", orders.rdd.getNumPartitions())
print("ids in each partition:")
for number, part in enumerate(orders.rdd.glom().collect()):
    print("  partition", number, [row.id for row in part])
` },
          options: [t('4 tasks at once, 1 round', 'एकदम 4 tasks, 1 फेरी'), t('2 tasks at once, 2 rounds', 'एकदम 2 tasks, 2 फेऱ्या'), t('12 tasks at once, 1 round', 'एकदम 12 tasks, 1 फेरी'), t('1 task at once, 12 rounds', 'एकदम 1 task, 12 फेऱ्या')],
          correct: [1],
          explain: t('One task is one partition on one core. Two cores work on two partitions at a time, so 4 partitions need 2 rounds.', 'एक task म्हणजे एका core वर एक partition. दोन cores एका वेळी दोन partitions वर काम करतात, म्हणून 4 partitions ला 2 फेऱ्या लागतात.'),
          hints: [t('Helpers are cores, sacks are partitions. 2 helpers, 4 sacks.', 'मदतनीस म्हणजे cores, पोती म्हणजे partitions. 2 मदतनीस, 4 पोती.')],
        },
        {
          kind: 'python',
          prompt: t('Theo must plan the cluster. Write plan(size_gb, cores): how many partitions Spark will aim for when each piece is at most 128 MB (1 GB = 1024 MB), and how many rounds the cores need. Return both as a tuple (partitions, rounds). Round up: a small leftover still needs its own sack.', 'Theo ला cluster चा plan करायचा आहे. plan(size_gb, cores) लिहा: प्रत्येक तुकडा जास्तीत जास्त 128 MB असेल (1 GB = 1024 MB) तर Spark किती partitions करेल, आणि cores ना किती फेऱ्या लागतील. दोन्ही tuple मध्ये परत द्या: (partitions, rounds). वरच्या पूर्णांकाला घ्या: छोट्या उरलेल्या भागालाही वेगळं पोतं लागतं.'),
          starter: `import math

def plan(size_gb, cores):
    # TODO: partitions of at most 128 MB, then rounds
    return (0, 0)

print(plan(10, 20))
print(plan(200, 64))
`,
          solution: `import math

def plan(size_gb, cores):
    partitions = math.ceil(size_gb * 1024 / 128)
    rounds = math.ceil(partitions / cores)
    return (partitions, rounds)

print(plan(10, 20))
print(plan(200, 64))
`,
          output: ['(80, 4)', '(1600, 25)'],
          variants: [{ label: t('Sizes that do not divide evenly', 'समान भाग न होणारे sizes'), checks: [{ expr: 'plan(0.1, 4) == (1, 1)', message: t('0.1 GB is one small partition: (1, 1).', '0.1 GB म्हणजे एक छोटा partition: (1, 1).') }, { expr: 'plan(1, 3) == (8, 3)', message: t('1 GB is 8 partitions; 3 cores need 3 rounds.', '1 GB म्हणजे 8 partitions; 3 cores ला 3 फेऱ्या.') }] }],
          hints: [t('partitions = size in MB divided by 128, rounded up with math.ceil.', 'partitions = MB मधला size भागिले 128, math.ceil ने वर घ्या.'), t('rounds = math.ceil(partitions / cores)', 'rounds = math.ceil(partitions / cores)')],
          successLine: t('200 GB, 1,600 sacks, 25 rounds. You can say this out loud in an interview.', '200 GB, 1,600 पोती, 25 फेऱ्या. हे तुम्ही interview मध्ये मोठ्याने सांगू शकता.'),
        },
        {
          kind: 'choice',
          prompt: t('Which jobs really need Spark? Pick all that fit.', 'कोणत्या कामांना खरंच Spark लागतं? योग्य ते सगळे निवडा.'),
          options: [t('Joining 200 GB of orders with 60 GB of payments every night', 'रोज रात्री 200 GB orders आणि 60 GB payments चा join'), t('Counting rows in a 3 MB CSV file from one shop', 'एका दुकानाच्या 3 MB CSV file मधल्या rows मोजणे'), t('Cleaning three years of click logs, 2 TB in S3', 'S3 मधले तीन वर्षांचे click logs साफ करणे, 2 TB'), t('Showing one customer\'s profile on the website in 50 ms', 'website वर एका customer चं profile 50 ms मध्ये दाखवणे')],
          correct: [0, 2],
          explain: t('Spark is for data that is too big or too slow for one machine. A 3 MB file is faster in plain Python, and a website needs a database that answers in milliseconds.', 'एका machine साठी फार मोठ्या किंवा फार वेळखाऊ डेटासाठी Spark. 3 MB ची file साध्या Python मध्ये जास्त वेगाने होते, आणि website ला milliseconds मध्ये उत्तर देणारा database लागतो.'),
          hints: [t('Would the data fit on one laptop? Then ask one cook, not a wedding team.', 'डेटा एका laptop वर मावेल का? मग एकच आचारी पुरे, लग्नाची टीम नको.')],
        },
      ],
    },
    exam: [
      { q: t('What does the driver do in a Spark application?', 'Spark application मध्ये driver काय करतो?'), options: [t('Stores all the data on its disk', 'सगळा डेटा स्वतःच्या disk वर ठेवतो'), t('Runs your program, makes the plan and hands tasks to executors', 'तुमचा program चालवतो, plan बनवतो आणि executors ना tasks देतो'), t('Processes every partition itself', 'प्रत्येक partition स्वतः process करतो'), t('Only restarts broken machines', 'फक्त बिघडलेल्या machines पुन्हा सुरू करतो')], answer: 1, explain: t('The driver is the head cook: it plans and collects small results. Executors do the heavy work.', 'driver म्हणजे मुख्य आचारी: plan करतो आणि छोटे results गोळा करतो. जड काम executors करतात.') },
      { q: t('A job has 300 partitions and 50 cores. How many tasks can run at the same time?', 'एका job मध्ये 300 partitions आणि 50 cores आहेत. एकाच वेळी किती tasks चालू शकतात?'), options: ['300', '6', '50', '1'], answer: 2, explain: t('One core runs one task at a time, so 50. The 300 tasks finish in about 6 rounds.', 'एक core एका वेळी एक task चालवतो, म्हणून 50. 300 tasks साधारण 6 फेऱ्यांत संपतात.') },
      { q: t('What is the danger of df.collect() on a billion rows?', 'अब्ज rows वर df.collect() चा धोका काय?'), options: [t('It deletes the source files', 'ते मूळ files पुसून टाकतं'), t('It brings every row to the driver, which can run out of memory', 'ते प्रत्येक row driver कडे आणतं, आणि driver ची memory संपू शकते'), t('It returns only 20 rows', 'ते फक्त 20 rows देतं'), t('It sorts the data wrongly', 'ते डेटा चुकीचा sort करतं')], answer: 1, explain: t('collect() moves all the data to one process. Use show(), take(n), or write files.', 'collect() सगळा डेटा एका process मध्ये आणतं. show(), take(n) वापरा किंवा files लिहा.') },
      { q: t('What does this program print last?', 'हा program शेवटी काय print करतो?'), code: `df = spark.createDataFrame([("Pune", 1), ("Goa", 2)], ["city", "n"])
result = df.show()
print(result)`, options: ['2', 'None', t('The table a second time', 'table दुसऱ्यांदा'), 'DataFrame[city: string, n: bigint]'], answer: 1, explain: t('show() prints the table itself and returns None.', 'show() स्वतः table print करतं आणि None परत देतं.') },
    ],
    recap: { icon: '🥔', line: t('The driver plans, executors work, one task per partition per core. A DataFrame is a table spread over partitions.', 'driver plan करतो, executors काम करतात, एका core वर एका partition साठी एक task. DataFrame म्हणजे partitions मध्ये पसरलेला table.') },
    interview: [
      { q: t('What is Apache Spark, in two sentences?', 'दोन वाक्यांत Apache Spark म्हणजे काय?'), a: t('Spark is an engine that processes large data in parallel on many machines. You describe the result with DataFrames or SQL, and Spark splits the data into partitions, plans the work and runs it on executors.', 'Spark हे अनेक machines वर मोठा डेटा एकाच वेळी process करणारं engine आहे. तुम्ही DataFrames किंवा SQL ने हवा तो result सांगता, आणि Spark डेटाचे partitions करतं, plan बनवतं आणि executors वर चालवतं.') },
      { q: t('Explain driver, executor, task and partition.', 'driver, executor, task आणि partition समजावा.'), a: t('The driver runs my program and builds the plan. Executors are worker processes with cores and memory. A partition is one piece of the data, and a task is the work on one partition on one core.', 'driver माझा program चालवतो आणि plan बनवतो. executors म्हणजे cores आणि memory असलेले worker processes. partition म्हणजे डेटाचा एक तुकडा, आणि task म्हणजे एका core वर एका partition चं काम.') },
      { q: t('When would you not use Spark?', 'Spark कधी वापरणार नाही?'), a: t('When the data fits comfortably on one machine, or when a user is waiting for an answer in milliseconds. pandas, DuckDB or the database itself is simpler and faster there, because Spark has start-up and planning cost.', 'डेटा एका machine वर आरामात मावत असेल, किंवा user milliseconds मध्ये उत्तराची वाट पाहत असेल तेव्हा. तिथे pandas, DuckDB किंवा database च जास्त सोपं आणि वेगवान, कारण Spark ला सुरू व्हायला आणि plan करायला वेळ लागतो.') },
      { q: t('How is Spark different from Hadoop MapReduce?', 'Spark आणि Hadoop MapReduce मध्ये फरक काय?'), a: t('MapReduce writes to disk between every step, and each job is only map and reduce. Spark keeps data in memory between steps when it can, plans the whole chain together, and has a friendlier DataFrame and SQL API. So it is usually much faster for multi-step jobs.', 'MapReduce प्रत्येक step नंतर disk वर लिहितं, आणि प्रत्येक job फक्त map आणि reduce असतो. Spark शक्य तेव्हा steps मधला डेटा memory मध्ये ठेवतं, पूर्ण साखळीचा एकत्र plan करतं, आणि त्याचं DataFrame आणि SQL API सोपं आहे. म्हणून अनेक steps च्या jobs साठी ते बहुतेक खूप वेगवान असतं.') },
      { q: t('What happens when an executor dies in the middle of a job?', 'job चालू असताना एखादा executor बंद पडला तर काय होतं?'), a: t('The driver notices and gives its tasks to other executors. Spark knows the steps that made each partition (the lineage), so it can rebuild only the lost partitions. After too many failures of the same task (4 by default) the job fails.', 'driver ला कळतं आणि तो त्याचे tasks दुसऱ्या executors ना देतो. प्रत्येक partition कोणत्या steps ने बनला हे (lineage) Spark ला माहीत असतं, म्हणून फक्त हरवलेले partitions पुन्हा बनवले जातात. एकच task फार वेळा बिघडला (default 4) तर job fail होतो.') },
      { q: t('How many partitions do you expect when reading 50 GB of Parquet?', '50 GB Parquet वाचताना किती partitions अपेक्षित आहेत?'), a: t('About 400, because spark.sql.files.maxPartitionBytes is 128 MB by default and 50 × 1024 / 128 = 400. It can differ if files are small or cannot be split, like gzip CSV.', 'साधारण 400, कारण spark.sql.files.maxPartitionBytes default 128 MB आहे आणि 50 × 1024 / 128 = 400. files लहान असतील किंवा त्यांचे तुकडे होत नसतील (उदा. gzip CSV) तर वेगळं असू शकतं.') },
    ],
  },
  // ───────────────────────── K1.2
  {
    id: 'sp1-2',
    code: 'K1.2',
    level: 'intermediate',
    title: t('Choose, filter and add columns', 'columns निवडा, rows गाळा, नवे columns बनवा'),
    skill: 'select, filter/where, F.col, & | ~, withColumn, when/otherwise, F.lit, alias, null in conditions',
    realLife: {
      place: 'postoffice',
      title: t('Only the parcels for today', 'फक्त आजची parcels'),
      story: t(
        'At the Shivajinagar post office a mountain of parcels arrives at 7 a.m. The sorter has clear orders: take only parcels that go to Pune AND weigh under 5 kilos; the van is small. Each parcel has a long label with sender, phone, insurance number and more, but the driver needs only two things: the address and the weight. So the sorter copies just those two onto a small slip. Then a new line is added to every slip that was not on the parcel at all: "small" or "big", decided by the weight. One parcel has a torn label with no city. Is it for Pune? Nobody can say yes, so it does not go into the van. Nobody can say no either. It stays on the "unknown" shelf until someone checks.',
        'शिवाजीनगर post office मध्ये सकाळी 7 ला parcels चा डोंगर येतो. sorter ला स्पष्ट सूचना आहे: पुण्याची आणि 5 किलोपेक्षा हलकी parcels च घ्या; van छोटी आहे. प्रत्येक parcel वर मोठं label असतं: पाठवणारा, phone, insurance number आणि बरंच काही, पण driver ला दोनच गोष्टी लागतात: पत्ता आणि वजन. म्हणून sorter फक्त त्या दोन एका छोट्या चिठ्ठीवर लिहितो. मग प्रत्येक चिठ्ठीवर parcel वर नसलेली एक नवी ओळ येते: "small" किंवा "big", वजनावरून ठरवलेली. एका parcel चं label फाटलंय, शहर दिसत नाही. ते पुण्याचं आहे का? "हो" कोणीच म्हणू शकत नाही, म्हणून ते van मध्ये जात नाही. "नाही" पण कोणी म्हणू शकत नाही. कोणी तपासेपर्यंत ते "unknown" फळीवर राहतं.',
      ),
      scene: {
        type: 'filter',
        rule: t('City is Pune AND weight is under 5 kg', 'शहर Pune आणि वजन 5 किलोपेक्षा कमी'),
        items: [
          { icon: '📦', label: 'Pune, 2 kg', mr: 'पुणे, 2 किलो', pass: true },
          { icon: '📦', label: 'Pune, 9 kg', mr: 'पुणे, 9 किलो', pass: false },
          { icon: '✉️', label: 'Nashik, 1 kg', mr: 'नाशिक, 1 किलो', pass: false },
          { icon: '❓', label: 'Torn label, 3 kg', mr: 'फाटलेलं label, 3 किलो', pass: false },
          { icon: '🎁', label: 'Pune, 4 kg', mr: 'पुणे, 4 किलो', pass: true },
        ],
      },
    },
    solves: {
      dialogue: [
        { who: 'sam', mood: 'neutral', text: t('Marketing wants every big order outside Pune, with a label: small, medium or party. The table has 60 columns. They need four.', 'marketing ला पुण्याबाहेरच्या सगळ्या मोठ्या orders हव्यात, प्रत्येकावर label: small, medium किंवा party. table मध्ये 60 columns आहेत. त्यांना चार लागतात.') },
        { who: 'theo', mood: 'neutral', text: t('In SQL that is SELECT, WHERE and CASE. Spark has the same three ideas: select, filter, and when.', 'SQL मध्ये हे SELECT, WHERE आणि CASE आहे. Spark मध्ये त्याच तीन कल्पना: select, filter आणि when.') },
        { who: 'gremlin', mood: 'smug', text: t('just write "and" between the conditions. it is Python, after all. what could go wrong?', 'conditions मध्ये सरळ "and" लिहा. शेवटी Python च आहे ना. काय बिघडणार?') },
        { who: 'rex', mood: 'worried', text: t('Everything. Python\'s "and" wants one True or False. A Spark column is a promise about a billion values. Use & and put brackets around each side.', 'सगळंच. Python च्या "and" ला एकच True किंवा False लागतो. Spark चा column म्हणजे अब्ज values बद्दलचं वचन. & वापरा आणि प्रत्येक बाजूला कंस द्या.') },
        { who: 'meera', mood: 'happy', text: t('And watch the orders with no city, {name}. They have a habit of disappearing quietly.', 'आणि शहर नसलेल्या orders कडे लक्ष दे, {name}. त्या गुपचूप गायब होतात.') },
      ],
      problem: t('A wide table with a billion rows, and people who need four columns, some of the rows, and one new label.', 'अब्ज rows चा रुंद table, आणि लोकांना हवेत चार columns, काही rows, आणि एक नवीन label.'),
      solution: t('select() picks columns, filter() keeps rows where the condition is true, withColumn() adds or replaces a column. Each returns a new DataFrame, so you can chain them.', 'select() columns निवडतं, filter() condition true असलेल्या rows ठेवतं, withColumn() column जोडतं किंवा बदलतं. प्रत्येक नवा DataFrame देतं, म्हणून त्यांची साखळी करता येते.'),
    },
    lesson: [
      t('A DataFrame never changes. Every method gives you a new one: big = orders.filter(...). The old orders is still there. So always keep the result in a name, or chain: orders.filter(...).select(...). Forgetting the assignment (just writing orders.filter(...) on its own line) is a very common beginner mistake: nothing happens and there is no error.',
        'DataFrame कधीच बदलत नाही. प्रत्येक method नवा देतो: big = orders.filter(...). जुना orders तसाच राहतो. म्हणून result नेहमी एका नावात ठेवा, किंवा साखळी करा: orders.filter(...).select(...). assignment विसरणं (फक्त orders.filter(...) अशी ओळ लिहिणं) ही नवशिक्यांची खूप नेहमीची चूक: काहीच घडत नाही आणि error पण येत नाही.'),
      t('F.col("amount") means "the amount column". You build expressions with it: F.col("amount") * 2, F.col("city") == "Pune". These are not values. They are instructions for the executors. For a fixed value in a new column, use F.lit("chai"). To join conditions use & (and), | (or), ~ (not), and put each condition in its own brackets: (F.col("qty") > 3) & (F.col("city") == "Pune"). The brackets are needed because Python reads & before > and ==.',
        'F.col("amount") म्हणजे "amount हा column". त्यावरून expressions बनतात: F.col("amount") * 2, F.col("city") == "Pune". या values नाहीत. त्या executors साठी सूचना आहेत. नव्या column मध्ये ठरावीक value हवी असेल तर F.lit("chai"). conditions जोडायला & (and), | (or), ~ (not) वापरा, आणि प्रत्येक condition स्वतःच्या कंसात ठेवा: (F.col("qty") > 3) & (F.col("city") == "Pune"). कंस लागतात कारण Python > आणि == च्या आधी & वाचतं.'),
      t('withColumn("name", expression) adds a column, or replaces one that already has that name. For "if this then that", use F.when(condition, value).when(condition2, value2).otherwise(value3). It is SQL\'s CASE. The first true condition wins, so write the biggest limit first. If you leave out otherwise, the rows that match nothing get NULL.',
        'withColumn("नाव", expression) नवा column जोडतं, किंवा त्याच नावाचा असेल तर बदलतं. "असं असेल तर तसं" साठी F.when(condition, value).when(condition2, value2).otherwise(value3). हे SQL चं CASE आहे. पहिली true condition जिंकते, म्हणून सगळ्यात मोठी मर्यादा आधी लिहा. otherwise लिहिलं नाही तर कशातच न बसणाऱ्या rows ना NULL मिळतं.'),
      t('NULL means "not known". NULL == "Pune" is not False, it is NULL. NULL != "Pune" is NULL too. filter() keeps only rows where the answer is true, so an order with no city is dropped by both conditions. If you want those rows, say so: F.col("city").isNull() | (F.col("city") != "Pune"). This one rule explains many "missing rows" bugs.',
        'NULL म्हणजे "माहीत नाही". NULL == "Pune" हे False नाही, ते NULL आहे. NULL != "Pune" पण NULL च. filter() फक्त उत्तर true असलेल्या rows ठेवतं, म्हणून शहर नसलेली order दोन्ही conditions मध्ये गळते. त्या rows हव्या असतील तर स्पष्ट सांगा: F.col("city").isNull() | (F.col("city") != "Pune"). "rows गायब झाल्या" या अनेक bugs मागे हा एकच नियम असतो.'),
    ],
    syntax: {
      template: `from pyspark.sql import functions as F

result = (orders
    .filter((F.col("qty") >= 3) & (F.col("city") == "Pune"))
    .withColumn("size", F.when(F.col("amount") >= 100, "big").otherwise("small"))
    .select("order_id", "size", (F.col("amount") * 2).alias("double_amount"))
)`,
      parts: [
        { code: '.filter(condition)', means: t('Keeps rows where the condition is true. where() is the same method with another name.', 'condition true असलेल्या rows ठेवतं. where() हे त्याच method चं दुसरं नाव.') },
        { code: '&  |  ~', means: t('and, or, not for columns. Each condition needs its own brackets.', 'columns साठी and, or, not. प्रत्येक condition ला स्वतःचे कंस हवेत.') },
        { code: '.withColumn("size", expr)', means: t('Adds the column size, or replaces it if it exists.', 'size हा column जोडतं, आधीच असेल तर बदलतं.') },
        { code: 'F.when(...).otherwise(...)', means: t('If / else for every row. The first true condition wins.', 'प्रत्येक row साठी if / else. पहिली true condition जिंकते.') },
        { code: '.alias("name")', means: t('Gives an expression a readable column name.', 'expression ला वाचता येईल असं column नाव देतं.') },
      ],
      example: [
        { code: 'big = orders.filter(F.col("amount") > 100)', note: t('A new DataFrame with only the big orders. orders is unchanged.', 'फक्त मोठ्या orders चा नवा DataFrame. orders तसाच राहतो.') },
        { code: 'big = big.withColumn("tax", F.round(F.col("amount") * 0.05, 2))', note: t('5% tax, rounded to 2 decimals.', '5% tax, 2 decimals पर्यंत.') },
        { code: 'big.select("order_id", "tax").show()', note: t('Only two columns go to the screen.', 'फक्त दोन columns screen वर.') },
      ],
      pitfall: t('Writing "and" gives "Cannot convert column into bool". Writing & without brackets gives a strange error or the same one. Brackets around each condition fix both.', '"and" लिहिलं तर "Cannot convert column into bool" येतो. कंसाशिवाय & लिहिलं तर विचित्र error किंवा तोच येतो. प्रत्येक condition भोवती कंस दिले की दोन्ही सुटतात.'),
    },
    practice: {
      intro: t('data/orders.csv is already loaded for you as orders. Lesson K1.3 explains the reading line.', 'data/orders.csv तुमच्यासाठी orders म्हणून आधीच load केलेली आहे. वाचणारी ओळ lesson K1.3 मध्ये समजेल.'),
      steps: [
        {
          kind: 'python',
          prompt: t('Make big: the orders with amount of 100 or more, with only the columns order_id, city, amount. Show it.', 'big बनवा: amount 100 किंवा जास्त असलेल्या orders, फक्त order_id, city, amount हे columns. तो show करा.'),
          files: { 'data/orders.csv': ORDERS },
          starter: `${HEAD}${READ}
big = orders   # TODO: filter, then select
big.show()
`,
          solution: `${HEAD}${READ}
big = orders.filter(F.col("amount") >= 100).select("order_id", "city", "amount")
big.show()
`,
          checks: [{ expr: "big.columns == ['order_id', 'city', 'amount']", message: t('big should have exactly the columns order_id, city, amount, in this order.', 'big मध्ये order_id, city, amount हेच columns याच क्रमाने हवेत.') }, { expr: rows('big', "[(2, 'Nashik', 125), (4, 'Mumbai', 200)]"), message: t('big should hold orders 2 and 4 only.', 'big मध्ये फक्त orders 2 आणि 4 हव्यात.') }],
          variants: [{ label: t('An order of exactly 100', 'बरोबर 100 ची order'), files: { 'data/orders.csv': ORDERS_2 }, checks: [{ expr: rows('big', "[(11, 'Nagpur', 160), (12, 'Pune', 100), (13, 'Pune', 120)]"), message: t('"100 or more" includes exactly 100.', '"100 किंवा जास्त" मध्ये बरोबर 100 पण येतं.') }] }],
          hints: [t('"or more" is >=. orders.filter(F.col("amount") >= 100)', '"किंवा जास्त" म्हणजे >=. orders.filter(F.col("amount") >= 100)'), t('Chain .select("order_id", "city", "amount") after the filter.', 'filter नंतर .select("order_id", "city", "amount") जोडा.')],
        },
        {
          kind: 'python',
          prompt: t('Gremlin wrote this filter for "Masala Chai orders with 5 cups or more" and it crashes. Fix the condition. Keep the variable party.', 'Gremlin ने "5 किंवा जास्त कप असलेल्या Masala Chai orders" साठी हा filter लिहिला आणि तो crash होतो. condition दुरुस्त करा. variable party च ठेवा.'),
          files: { 'data/orders.csv': ORDERS },
          starter: `${HEAD}${READ}
party = orders.filter(F.col("item") == "Masala Chai" and F.col("qty") >= 5)
party.show()
`,
          solution: `${HEAD}${READ}
party = orders.filter((F.col("item") == "Masala Chai") & (F.col("qty") >= 5))
party.show()
`,
          checks: [{ expr: "[r.order_id for r in party.orderBy('order_id').collect()] == [4]", message: t('Only order 4 is Masala Chai with 5 or more cups.', 'फक्त order 4 ही 5 किंवा जास्त कप असलेली Masala Chai आहे.') }],
          variants: [{ label: t('Another day', 'दुसरा दिवस'), files: { 'data/orders.csv': ORDERS_2 }, checks: [{ expr: "[r.order_id for r in party.orderBy('order_id').collect()] == [11]", message: t('Both conditions must be true together.', 'दोन्ही conditions एकत्र true हव्यात.') }] }],
          hints: [t('For columns, "and" is written &.', 'columns साठी "and" हे & असं लिहितात.'), t('(F.col("item") == "Masala Chai") & (F.col("qty") >= 5)', '(F.col("item") == "Masala Chai") & (F.col("qty") >= 5)')],
          successLine: t('Fixed. Brackets first, then &.', 'दुरुस्त झालं. आधी कंस, मग &.'),
        },
        {
          kind: 'python',
          prompt: t('Marketing\'s labels. Make labelled from orders with a new column size: "party" when qty is 10 or more, "medium" when qty is 3 or more, otherwise "small". Keep all rows and all other columns.', 'marketing चे labels. orders वरून labelled बनवा, नव्या column size सह: qty 10 किंवा जास्त असेल तर "party", 3 किंवा जास्त असेल तर "medium", नाहीतर "small". सगळ्या rows आणि बाकीचे सगळे columns ठेवा.'),
          files: { 'data/orders.csv': ORDERS },
          starter: `${HEAD}${READ}
labelled = orders   # TODO: withColumn("size", F.when(...)...)
labelled.show()
`,
          solution: `${HEAD}${READ}
labelled = orders.withColumn(
    "size",
    F.when(F.col("qty") >= 10, "party").when(F.col("qty") >= 3, "medium").otherwise("small"),
)
labelled.show()
`,
          checks: [{ expr: "labelled.columns == ['order_id', 'city', 'item', 'qty', 'amount', 'size']", message: t('Keep the five old columns and add size at the end.', 'पाच जुने columns ठेवा आणि शेवटी size जोडा.') }, { expr: "[r['size'] for r in labelled.orderBy('order_id').collect()] == ['small', 'medium', 'small', 'party', 'medium', 'medium']", message: t('The sizes should be small, medium, small, party, medium, medium.', 'sizes small, medium, small, party, medium, medium अशा हव्यात.') }],
          variants: [{ label: t('Quantities 8, 4, 12 and 1', 'quantities 8, 4, 12 आणि 1'), files: { 'data/orders.csv': ORDERS_2 }, checks: [{ expr: "[r['size'] for r in labelled.orderBy('order_id').collect()] == ['medium', 'medium', 'party', 'small']", message: t('12 cups is a party. Test the biggest limit first.', '12 कप म्हणजे party. सगळ्यात मोठी मर्यादा आधी तपासा.') }] }],
          hints: [t('The first true condition wins, so test 10 before 3.', 'पहिली true condition जिंकते, म्हणून 3 च्या आधी 10 तपासा.'), t('F.when(F.col("qty") >= 10, "party").when(F.col("qty") >= 3, "medium").otherwise("small")', 'F.when(F.col("qty") >= 10, "party").when(F.col("qty") >= 3, "medium").otherwise("small")')],
        },
        {
          kind: 'choice',
          prompt: t('Run it. There are 6 orders: 2 in Pune, and the "not Pune" filter finds 3. Where is the sixth?', 'चालवून पाहा. एकूण 6 orders: 2 पुण्यात, आणि "not Pune" filter ला 3 मिळतात. सहावी कुठे गेली?'),
          pythonSandbox: { files: { 'data/orders.csv': ORDERS }, code: `${HEAD}${READ}
print("all:", orders.count())
print("Pune:", orders.filter(F.col("city") == "Pune").count())
print("not Pune:", orders.filter(F.col("city") != "Pune").count())
orders.select("order_id", "city", (F.col("city") != "Pune").alias("is_not_pune")).show()
` },
          options: [t('Spark lost a partition', 'Spark चा एक partition हरवला'), t('Order 5 has no city: NULL != "Pune" is NULL, and filter keeps only true', 'order 5 ला शहर नाही: NULL != "Pune" हे NULL आहे, आणि filter फक्त true ठेवतं'), t('The CSV header was counted as an order', 'CSV चा header order म्हणून मोजला गेला'), t('count() is only an estimate', 'count() फक्त अंदाज देतं')],
          correct: [1],
          explain: t('Any comparison with NULL gives NULL. To keep such rows, add | F.col("city").isNull().', 'NULL शी कोणतीही तुलना NULL देते. अशा rows ठेवायच्या असतील तर | F.col("city").isNull() जोडा.'),
          hints: [t('Look at the is_not_pune column for order 5.', 'order 5 साठी is_not_pune हा column पाहा.')],
        },
      ],
    },
    exam: [
      { q: t('Which line is correct?', 'कोणती ओळ बरोबर आहे?'), options: ['df.filter(F.col("a") > 1 and F.col("b") < 5)', 'df.filter(F.col("a") > 1 & F.col("b") < 5)', 'df.filter((F.col("a") > 1) & (F.col("b") < 5))', 'df.filter("a" > 1, "b" < 5)'], answer: 2, explain: t('Use & with brackets around each condition.', '& वापरा आणि प्रत्येक condition भोवती कंस द्या.') },
      { q: t('What does the last line show?', 'शेवटची ओळ काय दाखवते?'), code: `df = spark.range(5)          # id 0 to 4
df.filter(F.col("id") > 2)
print(df.count())`, options: ['2', '5', '3', t('An error', 'एक error')], answer: 1, explain: t('The filtered DataFrame was never saved. df itself does not change.', 'filter केलेला DataFrame कुठेच ठेवला नाही. df स्वतः बदलत नाही.') },
      { q: t('F.when(F.col("qty") > 10, "big") has no otherwise. What do the other rows get?', 'F.when(F.col("qty") > 10, "big") ला otherwise नाही. बाकीच्या rows ना काय मिळतं?'), options: [t('An empty string', 'रिकामं text'), 'NULL', '"big"', t('They are removed', 'त्या काढल्या जातात')], answer: 1, explain: t('Like CASE without ELSE, the result is NULL.', 'ELSE नसलेल्या CASE सारखं, result NULL असतो.') },
      { q: t('You want a new column country with the same value "India" in every row. Which is right?', 'प्रत्येक row मध्ये "India" ही एकच value असलेला country column हवा आहे. कोणतं बरोबर?'), options: ['df.withColumn("country", "India")', 'df.withColumn("country", F.col("India"))', 'df.withColumn("country", F.lit("India"))', 'df.country = "India"'], answer: 2, explain: t('withColumn needs a Column. F.lit makes one from a fixed value. F.col("India") would look for a column named India.', 'withColumn ला Column लागतो. F.lit ठरावीक value चा Column बनवतं. F.col("India") हा India नावाचा column शोधेल.') },
    ],
    recap: { icon: '📦', line: t('select picks columns, filter keeps true rows, withColumn adds. Use & | ~ with brackets, and remember that NULL is never true.', 'select columns निवडतं, filter true rows ठेवतं, withColumn जोडतं. & | ~ कंसांसह वापरा, आणि NULL कधीच true नसतं हे लक्षात ठेवा.') },
    interview: [
      { q: t('What is the difference between select and withColumn?', 'select आणि withColumn मध्ये फरक काय?'), a: t('select returns only the columns I list, and I can put expressions in it. withColumn keeps all columns and adds or replaces one. For many new columns at once I use one select or withColumns, because a long chain of withColumn calls makes the plan big and slow to build.', 'select फक्त मी दिलेले columns देतं, आणि त्यात expressions पण चालतात. withColumn सगळे columns ठेवून एक जोडतं किंवा बदलतं. एकाच वेळी अनेक नवे columns हवे असतील तर मी एकच select किंवा withColumns वापरते, कारण withColumn ची लांब साखळी plan मोठा आणि संथ करते.') },
      { q: t('Is there a difference between filter and where?', 'filter आणि where मध्ये काही फरक आहे का?'), a: t('No. where is another name for filter. Both take a Column condition or a SQL text like "amount > 100".', 'नाही. where हे filter चं दुसरं नाव आहे. दोघांनाही Column condition किंवा "amount > 100" सारखा SQL मजकूर चालतो.') },
      { q: t('Why does Spark need & instead of and?', 'Spark ला and ऐवजी & का लागतं?'), a: t('Python\'s and must turn its left side into a single True or False at once. A Column stands for many rows, so PySpark raises an error. & can be redefined by a class, so PySpark uses it to build a new column expression.', 'Python च्या and ला डावी बाजू लगेच एका True किंवा False मध्ये बदलावी लागते. Column म्हणजे अनेक rows, म्हणून PySpark error देतं. & चा अर्थ class ला बदलता येतो, म्हणून PySpark त्यातून नवं column expression बनवतं.') },
      { q: t('How do you compare two columns so that NULL equals NULL?', 'NULL आणि NULL समान धरून दोन columns ची तुलना कशी कराल?'), a: t('With eqNullSafe, or <=> in SQL. It returns true when both are NULL and false when only one is, so it never returns NULL.', 'eqNullSafe ने, SQL मध्ये <=>. दोन्ही NULL असतील तर ते true देतं आणि एकच NULL असेल तर false, म्हणून ते कधीच NULL देत नाही.') },
      { q: t('Python UDF or built-in function: which do you choose?', 'Python UDF की built-in function: काय निवडाल?'), a: t('Built-in functions whenever possible. They run inside the Spark engine and the optimizer understands them. A Python UDF sends rows out to a Python process and back, which is slow, and Spark cannot look inside it.', 'शक्य तेव्हा नेहमी built-in functions. त्या Spark engine मध्येच चालतात आणि optimizer ला समजतात. Python UDF साठी rows Python process कडे जाऊन परत येतात, ते संथ असतं, आणि आत काय आहे ते Spark ला दिसत नाही.') },
      { q: t('A report lost some rows after a "not equal" filter. What do you check first?', '"not equal" filter नंतर report मधल्या काही rows गेल्या. आधी काय तपासाल?'), a: t('NULLs in that column. A comparison with NULL is NULL, and filter drops it. I count isNull rows, then decide with the business whether they belong in the report.', 'त्या column मधले NULL. NULL शी तुलना NULL असते आणि filter ती गाळतं. मी isNull rows मोजते आणि मग त्या report मध्ये हव्यात का हे business बरोबर ठरवते.') },
    ],
  },
  // ───────────────────────── K1.3
  {
    id: 'sp1-3',
    code: 'K1.3',
    level: 'intermediate',
    title: t('Read files, set a schema, clean the mess', 'files वाचा, schema द्या, घाण साफ करा'),
    skill: 'spark.read csv/json/parquet, header, inferSchema vs schema, trim, initcap, try_cast, to_date, na.fill, na.drop, ANSI mode',
    realLife: {
      place: 'clinic',
      title: t('The clinic register', 'दवाखान्याचं register'),
      story: t(
        'Meera helps at a free health camp in Bhor. Volunteers wrote 400 patients in a register, each in their own style. One wrote the city as " pune ", another "PUNE". In the age column someone wrote "forty two". Some left the weight empty. Before the doctor can use the register, Meera makes one clear rule for every column: city is written like Pune; age must be a number; date is day, month, year. Wrong things are not guessed. If the age is "forty two", the box is marked "unknown" and a slip goes to the volunteer. If there is no patient number at all, that line cannot belong to anyone, so it goes to a separate page. Nothing is thrown away silently.',
        'मीरा भोरमधल्या मोफत आरोग्य शिबिरात मदत करत आहे. volunteers नी register मध्ये 400 रुग्ण लिहिले, प्रत्येकाची पद्धत वेगळी. एकाने शहर " pune " लिहिलं, दुसऱ्याने "PUNE". वयाच्या column मध्ये कोणीतरी "forty two" लिहिलं. काहींनी वजन रिकामं सोडलं. डॉक्टरांना register वापरता यावं म्हणून मीरा प्रत्येक column साठी एक स्पष्ट नियम करते: शहर Pune असंच लिहायचं; वय number च हवं; तारीख दिवस, महिना, वर्ष. चुकीच्या गोष्टींचा अंदाज लावायचा नाही. वय "forty two" असेल तर तिथे "unknown" अशी खूण आणि volunteer ला चिठ्ठी. रुग्ण क्रमांकच नसेल तर ती ओळ कोणाचीच नाही, म्हणून ती वेगळ्या पानावर. काहीही गुपचूप फेकून द्यायचं नाही.',
      ),
      scene: {
        type: 'match',
        mode: 'inner',
        leftTitle: t('What was written', 'काय लिहिलं होतं'),
        rightTitle: t('What the rule says', 'नियम काय सांगतो'),
        left: [{ icon: '📝', label: '" pune "' }, { icon: '📝', label: '"forty two"' }, { icon: '📝', label: 'Empty weight', mr: 'रिकामं वजन' }, { icon: '📝', label: 'No patient number', mr: 'रुग्ण क्रमांक नाही' }],
        right: [{ icon: '🏙️', label: 'Pune' }, { icon: '❓', label: 'Unknown, ask again', mr: 'माहीत नाही, पुन्हा विचारा' }, { icon: '⚖️', label: 'Fill the agreed default', mr: 'ठरलेली default value भरा' }, { icon: '📄', label: 'Separate page', mr: 'वेगळं पान' }],
        links: [[0, 0], [1, 1], [2, 2], [3, 3]],
      },
    },
    solves: {
      dialogue: [
        { who: 'sam', mood: 'worried', text: t('The new partner sends orders as CSV. Yesterday\'s total for Pune was split in three: "Pune", "PUNE" and " pune ".', 'नवा partner orders CSV मध्ये पाठवतो. कालची पुण्याची बेरीज तीन भागांत आली: "Pune", "PUNE" आणि " pune ".') },
        { who: 'theo', mood: 'neutral', text: t('A CSV file has no types. It is only text. So Spark reads every column as a string unless we tell it more.', 'CSV file मध्ये types नसतात. ते फक्त text असतं. म्हणून आपण काही सांगितलं नाही तर Spark प्रत्येक column string म्हणून वाचतं.') },
        { who: 'gremlin', mood: 'smug', text: t('one tiny "abc" in the amount column. one. worth it.', 'amount column मध्ये एक छोटासा "abc". एकच. मजा आली.') },
        { who: 'rex', mood: 'neutral', text: t('Give a schema, clean each column by a rule, and count what you could not read. A number you cannot explain is worse than a missing one.', 'schema द्या, प्रत्येक column नियमाने साफ करा, आणि जे वाचता आलं नाही ते मोजा. न समजणारा number हा नसलेल्या number पेक्षा वाईट.') },
      ],
      problem: t('Files from outside are only text, written in many styles, with empty and impossible values.', 'बाहेरून आलेल्या files म्हणजे फक्त text, अनेक पद्धतींनी लिहिलेलं, रिकाम्या आणि अशक्य values सह.'),
      solution: t('Read with an explicit schema, normalise text with trim and initcap, convert with try_cast and to_date, then handle nulls with na.fill and na.drop.', 'ठरलेल्या schema सह वाचा, trim आणि initcap ने text सारखा करा, try_cast आणि to_date ने रूपांतर करा, मग na.fill आणि na.drop ने nulls हाताळा.'),
    },
    lesson: [
      t('spark.read.csv(path, header=True) reads one file or a whole folder. Without header=True the first line becomes a data row and columns are called _c0, _c1. Every column is a string, and text sorts like words: "9" comes after "100". You can ask Spark to guess with inferSchema=True, but then it reads the whole data one extra time, and one bad value can turn a number column into a string column without telling you. In production, write the schema yourself.',
        'spark.read.csv(path, header=True) एक file किंवा पूर्ण folder वाचतं. header=True नसेल तर पहिली ओळ data row होते आणि columns ची नावं _c0, _c1 होतात. प्रत्येक column string असतो, आणि text शब्दांसारखा sort होतो: "9" हे "100" नंतर येतं. inferSchema=True ने Spark ला ओळखायला सांगता येतं, पण मग ते सगळा डेटा एकदा जास्त वाचतं, आणि एक चुकीची value number column ला न सांगता string करू शकते. production मध्ये schema स्वतः लिहा.'),
      t('A schema is a text like "order_id INT, city STRING, amount DOUBLE, order_date DATE", or a StructType. When a CSV value does not fit its type, the reader\'s default mode (PERMISSIVE) puts NULL there and goes on. mode="DROPMALFORMED" drops the row, and mode="FAILFAST" stops the job. JSON carries simple types and can be nested. Parquet stores the schema inside the file and is stored column by column, so Spark reads only the columns you use. That is why data lakes prefer Parquet.',
        'schema म्हणजे "order_id INT, city STRING, amount DOUBLE, order_date DATE" असा text, किंवा StructType. CSV मधली value तिच्या type मध्ये बसली नाही तर reader चा default mode (PERMISSIVE) तिथे NULL ठेवून पुढे जातो. mode="DROPMALFORMED" ती row काढतो, आणि mode="FAILFAST" job थांबवतो. JSON मध्ये साधे types असतात आणि ते nested असू शकतं. Parquet मध्ये schema file मध्येच असतं आणि डेटा column नुसार ठेवलेला असतो, म्हणून Spark फक्त लागणारे columns वाचतं. म्हणूनच data lakes ना Parquet आवडतं.'),
      t('Cleaning text: F.trim removes spaces at both ends, F.initcap makes "PUNE" into "Pune", F.upper and F.lower change case. Converting: F.col("amount").cast("int") changes the type. Since Spark 4 (and AWS Glue 6.0), ANSI mode is on by default: cast on "abc" stops the job with CAST_INVALID_INPUT. In Spark 3 the same cast quietly gave NULL. When bad values are expected, use F.col("amount").try_cast("int"), which gives NULL. For dates, F.to_date(col, "dd/MM/yyyy") needs the pattern. MM is month, mm is minutes.',
        'text साफ करणं: F.trim दोन्ही टोकांच्या spaces काढतं, F.initcap "PUNE" चं "Pune" करतं, F.upper आणि F.lower अक्षरं बदलतात. रूपांतर: F.col("amount").cast("int") type बदलतं. Spark 4 पासून (आणि AWS Glue 6.0) ANSI mode default चालू आहे: "abc" वर cast केला तर job CAST_INVALID_INPUT देऊन थांबतो. Spark 3 मध्ये तोच cast गुपचूप NULL द्यायचा. चुकीच्या values अपेक्षित असतील तर F.col("amount").try_cast("int") वापरा, ते NULL देतं. dates साठी F.to_date(col, "dd/MM/yyyy") ला pattern लागतो. MM म्हणजे महिना, mm म्हणजे मिनिटं.'),
      t('After that, decide about NULLs, column by column. df.na.fill({"city": "Unknown"}) replaces them. df.na.drop(subset=["order_id"]) removes rows where the key is missing. Never use na.drop() with no subset on real data: it removes a row if any column is NULL, even an unimportant one. And do not fill an unknown amount with 0 without asking: an average with false zeros is wrong. Count the bad rows and keep them in a separate place, so somebody can fix the source.',
        'त्यानंतर प्रत्येक column साठी NULL चं काय करायचं ते ठरवा. df.na.fill({"city": "Unknown"}) त्यांच्या जागी value टाकतं. df.na.drop(subset=["order_id"]) key नसलेल्या rows काढतं. खऱ्या डेटावर subset शिवाय na.drop() कधीच वापरू नका: एखाद्या बिनमहत्त्वाच्या column मध्ये NULL असला तरी ते row काढतं. आणि न विचारता माहीत नसलेल्या amount मध्ये 0 भरू नका: खोट्या शून्यांमुळे average चुकतं. चुकीच्या rows मोजा आणि वेगळ्या ठेवा, म्हणजे कोणीतरी मूळ ठिकाणी दुरुस्ती करेल.'),
    ],
    syntax: {
      template: `schema = "order_id INT, city STRING, amount STRING, order_date STRING"
raw = spark.read.csv("data/orders.csv", header=True, schema=schema)

clean = (raw
    .withColumn("city", F.initcap(F.trim("city")))
    .withColumn("amount", F.col("amount").try_cast("int"))
    .withColumn("order_date", F.to_date("order_date", "dd/MM/yyyy"))
    .na.fill({"city": "Unknown"})
    .na.drop(subset=["order_id"])
)`,
      parts: [
        { code: 'header=True', means: t('The first line holds column names.', 'पहिल्या ओळीत columns ची नावं आहेत.') },
        { code: 'schema=...', means: t('Your types. No guessing and no extra reading.', 'तुम्ही ठरवलेले types. अंदाज नाही आणि जास्तीचं वाचन नाही.') },
        { code: '.try_cast("int")', means: t('Converts, and gives NULL when it is not possible. .cast("int") stops the job instead.', 'रूपांतर करतं, आणि शक्य नसेल तर NULL देतं. .cast("int") मात्र job थांबवतं.') },
        { code: '.na.fill({...})', means: t('Replaces NULL in the columns you name.', 'दिलेल्या columns मधल्या NULL च्या जागी value टाकतं.') },
        { code: '.na.drop(subset=[...])', means: t('Removes rows where one of these columns is NULL.', 'यांपैकी एखादा column NULL असेल तर ती row काढतं.') },
      ],
      example: [
        { code: 'raw = spark.read.json("data/clicks.json")', note: t('One JSON object per line. Keys become columns in alphabetical order.', 'एका ओळीत एक JSON object. keys alphabetical क्रमाने columns होतात.') },
        { code: 'raw.filter(F.col("price").try_cast("double").isNull()).show()', note: t('Look at the bad rows before you decide what to do.', 'काय करायचं ते ठरवण्याआधी चुकीच्या rows पाहा.') },
      ],
      pitfall: t('to_date with the wrong pattern stops the job in Spark 4. "24/11/2026" needs dd/MM/yyyy. The pattern dd/mm/yyyy means minutes, not months.', 'चुकीच्या pattern ने to_date वापरलं तर Spark 4 मध्ये job थांबतो. "24/11/2026" साठी dd/MM/yyyy हवं. dd/mm/yyyy मधला mm म्हणजे मिनिटं, महिना नाही.'),
    },
    practice: {
      intro: t('data/orders.csv came from the new partner. It is messy on purpose.', 'data/orders.csv नव्या partner कडून आली आहे. ती मुद्दाम अस्ताव्यस्त आहे.'),
      steps: [
        {
          kind: 'choice',
          prompt: t('Run it. Prices were read without a schema and sorted from high to low. Why is 9 on top?', 'चालवून पाहा. किमती schema शिवाय वाचल्या आणि जास्तीकडून कमीकडे sort केल्या. 9 सगळ्यात वर का?'),
          pythonSandbox: { files: { 'data/prices.csv': 'item,price\nMasala Chai,20\nBiscuit,9\nParty Flask,1200\nGinger Chai,25\n' }, code: `${HEAD}
prices = spark.read.csv("data/prices.csv", header=True)
prices.printSchema()
prices.orderBy(F.col("price").desc()).show()
` },
          options: [t('desc() sorts from low to high', 'desc() कमीकडून जास्तीकडे sort करतं'), t('price is a string, so it is sorted like words: "9" is after "25", "20" and "1200"', 'price हा string आहे, म्हणून शब्दांसारखा sort होतो: "9" हे "25", "20" आणि "1200" च्या पुढे'), t('The file has an error in the Biscuit line', 'file च्या Biscuit ओळीत चूक आहे'), t('Spark sorts each partition separately', 'Spark प्रत्येक partition वेगळा sort करतं')],
          correct: [1],
          explain: t('A CSV without a schema gives strings. Give a schema ("item STRING, price INT") and the sort is right.', 'schema नसलेली CSV strings देते. schema द्या ("item STRING, price INT") आणि sort बरोबर होतो.'),
          hints: [t('Read the printSchema output: what type is price?', 'printSchema चं output वाचा: price चा type काय आहे?')],
        },
        {
          kind: 'python',
          prompt: t('Read data/orders.csv into raw with a schema where order_id is INT and city, amount, order_date are STRING. Then make clean: city trimmed and in the style "Pune", amount as int (bad values become NULL), order_date as a real date. Keep all rows.', 'data/orders.csv ही raw मध्ये वाचा; schema मध्ये order_id INT आणि city, amount, order_date STRING. मग clean बनवा: city च्या spaces काढून "Pune" पद्धतीने, amount int मध्ये (चुकीच्या values चे NULL), order_date खरी date. सगळ्या rows ठेवा.'),
          files: { 'data/orders.csv': MESSY },
          starter: `${HEAD}
raw = spark.read.csv("data/orders.csv", header=True)
clean = raw   # TODO: schema above, then three withColumn steps
clean.show()
clean.printSchema()
`,
          solution: `${HEAD}
raw = spark.read.csv("data/orders.csv", header=True, schema="order_id INT, city STRING, amount STRING, order_date STRING")
clean = (raw
    .withColumn("city", F.initcap(F.trim("city")))
    .withColumn("amount", F.col("amount").try_cast("int"))
    .withColumn("order_date", F.to_date("order_date", "dd/MM/yyyy")))
clean.show()
clean.printSchema()
`,
          checks: [
            { expr: "dict(clean.dtypes) == {'order_id': 'int', 'city': 'string', 'amount': 'int', 'order_date': 'date'}", message: t('The types should be int, string, int, date.', 'types int, string, int, date असे हवेत.') },
            { expr: "sorted(str(r.city) for r in clean.collect()) == ['Mumbai', 'Nashik', 'None', 'Pune', 'Pune']", message: t('Cities should be Pune, Nashik, Mumbai, NULL, Pune.', 'cities Pune, Nashik, Mumbai, NULL, Pune अशी हवीत.') },
            { expr: "sorted((r.amount or 0) for r in clean.collect()) == [0, 0, 60, 80, 120]", message: t('Amounts: 120, NULL, NULL (it was "abc"), 80, 60.', 'amounts: 120, NULL, NULL ("abc" होतं), 80, 60.') },
          ],
          variants: [{ label: t('December file with new mistakes', 'नव्या चुका असलेली डिसेंबरची file'), files: { 'data/orders.csv': MESSY_2 }, checks: [{ expr: "sorted((str(r.city), str(r.amount), str(r.order_date)) for r in clean.collect()) == [('Nagpur', '55', '2026-12-01'), ('None', 'None', '2026-12-02'), ('Pune', '10', '2026-12-02'), ('Thane', '75', '2026-12-02')]", message: t('The same rules must clean the December file too.', 'त्याच नियमांनी डिसेंबरची file पण साफ व्हायला हवी.') }] }],
          hints: [t('F.initcap(F.trim("city")) fixes both the spaces and the capitals.', 'F.initcap(F.trim("city")) spaces आणि capitals दोन्ही दुरुस्त करतं.'), t('F.col("amount").try_cast("int")  and  F.to_date("order_date", "dd/MM/yyyy")', 'F.col("amount").try_cast("int")  आणि  F.to_date("order_date", "dd/MM/yyyy")')],
          successLine: t('One Pune again, and "abc" did not stop the job.', 'पुन्हा एकच Pune, आणि "abc" ने job थांबला नाही.'),
        },
        {
          kind: 'python',
          prompt: t('Now the NULLs. From clean make final: remove rows without order_id, and put "Unknown" where the city is missing. Do not touch the NULL amounts: nobody knows them. Print the number of rows removed, like "removed: 1".', 'आता NULL. clean वरून final बनवा: order_id नसलेल्या rows काढा, आणि शहर नसेल तिथे "Unknown" ठेवा. NULL amounts ला हात लावू नका: त्या कोणालाच माहीत नाहीत. काढलेल्या rows ची संख्या print करा, उदा. "removed: 1".'),
          files: { 'data/orders.csv': MESSY },
          starter: `${HEAD}
clean = spark.read.csv("data/orders.csv", header=True, schema="order_id INT, city STRING, amount INT, order_date STRING")

final = clean.na.drop()   # TODO: this removes too much
final.show()
print("removed:", 0)
`,
          solution: `${HEAD}
clean = spark.read.csv("data/orders.csv", header=True, schema="order_id INT, city STRING, amount INT, order_date STRING")

final = clean.na.drop(subset=["order_id"]).na.fill({"city": "Unknown"})
final.show()
print("removed:", clean.count() - final.count())
`,
          outputIncludes: ['removed: 1'],
          checks: [{ expr: "sorted((r.order_id, r.amount is None) for r in final.collect()) == [(1, False), (2, True), (3, True), (4, False)]", message: t('Keep orders 1 to 4. Orders 2 and 3 keep their NULL amount.', 'orders 1 ते 4 ठेवा. orders 2 आणि 3 ची amount NULL च राहू द्या.') }, { expr: "[r.city for r in final.collect() if r.order_id == 4] == ['Unknown']", message: t('Order 4 should get the city Unknown.', 'order 4 ला Unknown हे शहर मिळायला हवं.') }],
          variants: [{ label: t('December file', 'डिसेंबरची file'), files: { 'data/orders.csv': MESSY_2 }, outputIncludes: ['removed: 1'], checks: [{ expr: "sorted(r.order_id for r in final.collect()) == [21, 22, 23] and [r.city for r in final.collect() if r.order_id == 22] == ['Unknown']", message: t('Orders 21, 22, 23 stay, and 22 gets Unknown.', 'orders 21, 22, 23 राहतात, आणि 22 ला Unknown मिळतं.') }] }, { label: t('A clean file: nothing to remove', 'स्वच्छ file: काढायला काहीच नाही'), files: { 'data/orders.csv': 'order_id,city,amount,order_date\n1,Pune,5,01/12/2026\n' }, outputIncludes: ['removed: 0'], checks: [{ expr: 'final.count() == 1', message: t('A clean file loses nothing.', 'स्वच्छ file मधलं काहीच जात नाही.') }] }],
          hints: [t('na.drop has subset=["order_id"], so only that column decides.', 'na.drop ला subset=["order_id"] देता येतं, म्हणजे तोच column ठरवतो.'), t('na.fill takes a dictionary: {"city": "Unknown"}. Count before minus count after gives the removed rows.', 'na.fill ला dictionary लागते: {"city": "Unknown"}. आधीचा count वजा नंतरचा count म्हणजे काढलेल्या rows.')],
        },
        {
          kind: 'python',
          prompt: t('Rex wants proof, not trust. From raw make two DataFrames: bad has the rows whose amount is written but is not a whole number, and good has all the others. Then print one line: total, good and bad counts, like "5 = 4 + 1".', 'Rex ला विश्वास नको, पुरावा हवा. raw वरून दोन DataFrames बनवा: bad मध्ये amount लिहिलेली आहे पण ती पूर्णांक नाही अशा rows, आणि good मध्ये बाकीच्या सगळ्या. मग एक ओळ print करा: एकूण, good आणि bad, उदा. "5 = 4 + 1".'),
          files: { 'data/orders.csv': MESSY },
          starter: `${HEAD}
raw = spark.read.csv("data/orders.csv", header=True)
number = F.col("amount").try_cast("int")

bad = raw.filter(number.isNull())        # TODO: an empty amount is not "badly written"
good = raw.filter(number.isNotNull())    # TODO: everything that is not bad
print(raw.count(), "=", good.count(), "+", bad.count())
`,
          solution: `${HEAD}
raw = spark.read.csv("data/orders.csv", header=True)
number = F.col("amount").try_cast("int")

bad = raw.filter(F.col("amount").isNotNull() & number.isNull())
good = raw.filter(F.col("amount").isNull() | number.isNotNull())
print(raw.count(), "=", good.count(), "+", bad.count())
`,
          output: ['5 = 4 + 1'],
          checks: [{ expr: "[r.amount for r in bad.collect()] == ['abc']", message: t('Only the "abc" row is bad.', 'फक्त "abc" ची row bad आहे.') }],
          variants: [{ label: t('December: "none" is written in a cell', 'डिसेंबर: एका cell मध्ये "none" लिहिलंय'), files: { 'data/orders.csv': MESSY_2 }, output: ['4 = 3 + 1'], checks: [{ expr: "[r.amount for r in bad.collect()] == ['none']", message: t('Only the "none" row is bad.', 'फक्त "none" ची row bad आहे.') }] }, { label: t('Many empty amounts', 'अनेक रिकाम्या amounts'), files: { 'data/orders.csv': 'order_id,city,amount,order_date\n1,Pune,,x\n2,Pune,,x\n3,Pune,4.5,x\n' }, output: ['3 = 2 + 1'], checks: [{ expr: "[r.amount for r in bad.collect()] == ['4.5']", message: t('"4.5" is not a whole number; empty is not bad.', '"4.5" पूर्णांक नाही; रिकामं म्हणजे bad नाही.') }] }],
          hints: [t('bad = something is written AND the cast gave NULL.', 'bad = काहीतरी लिहिलेलं आहे आणि cast ने NULL दिलं.'), t('good is the opposite: the amount is NULL OR the cast worked.', 'good म्हणजे उलट: amount NULL आहे किंवा cast यशस्वी झाला.')],
          successLine: t('Rows in = good + bad. This small line is the start of data quality.', 'आलेल्या rows = good + bad. ही छोटी ओळ म्हणजे data quality ची सुरुवात.'),
        },
      ],
    },
    exam: [
      { q: t('In Spark 4 with default settings, what does F.col("amount").cast("int") do with the text "abc"?', 'Spark 4 मध्ये default settings सह, F.col("amount").cast("int") हे "abc" या text चं काय करतं?'), options: [t('Gives 0', '0 देतं'), t('Gives NULL', 'NULL देतं'), t('Stops the job with CAST_INVALID_INPUT', 'CAST_INVALID_INPUT देऊन job थांबवतं'), t('Drops the row', 'ती row काढतं')], answer: 2, explain: t('ANSI mode is on by default since Spark 4.0. try_cast gives NULL. Spark 3 gave NULL for cast too.', 'Spark 4.0 पासून ANSI mode default चालू आहे. try_cast NULL देतं. Spark 3 मध्ये cast पण NULL द्यायचं.') },
      { q: t('Why is an explicit schema better than inferSchema=True for a nightly job?', 'रोज रात्रीच्या job साठी inferSchema=True पेक्षा स्वतः लिहिलेलं schema चांगलं का?'), options: [t('It avoids an extra read, and types cannot change silently', 'जास्तीचं वाचन टळतं, आणि types गुपचूप बदलू शकत नाहीत'), t('It makes the CSV file smaller', 'CSV file लहान होते'), t('inferSchema works only with JSON', 'inferSchema फक्त JSON साठी चालतं'), t('It removes bad rows from the file', 'ते file मधल्या चुकीच्या rows काढतं')], answer: 0, explain: t('Inference reads the data once more, and one bad value can change the type of a column.', 'inference साठी डेटा एकदा जास्त वाचला जातो, आणि एक चुकीची value column चा type बदलू शकते.') },
      { q: t('df has 100 rows. In 40 of them an unimportant column "note" is NULL. No other NULLs. How many rows are left after df.na.drop()?', 'df मध्ये 100 rows आहेत. त्यांपैकी 40 मध्ये "note" हा बिनमहत्त्वाचा column NULL आहे. बाकी NULL नाहीत. df.na.drop() नंतर किती rows उरतात?'), options: ['100', '60', '40', '0'], answer: 1, explain: t('na.drop() removes a row when any column is NULL. Use subset=[...] with the important columns.', 'कोणताही column NULL असेल तर na.drop() row काढतं. महत्त्वाचे columns subset=[...] मध्ये द्या.') },
      { q: t('Which pattern reads "05/12/2026" as 5 December?', '"05/12/2026" हे 5 डिसेंबर म्हणून कोणता pattern वाचतो?'), options: ['MM/dd/yyyy', 'dd/MM/yyyy', 'dd/mm/yyyy', 'yyyy-MM-dd'], answer: 1, explain: t('dd is the day, MM the month. mm would be minutes.', 'dd म्हणजे दिवस, MM म्हणजे महिना. mm म्हणजे मिनिटं.') },
    ],
    recap: { icon: '🧼', line: t('Give a schema, trim and initcap text, try_cast what may be wrong, na.drop only on key columns, and always count: in = good + bad.', 'schema द्या, text ला trim आणि initcap करा, चुकीचं असू शकेल त्याला try_cast, na.drop फक्त key columns वर, आणि नेहमी मोजा: आलेले = good + bad.') },
    interview: [
      { q: t('CSV, JSON or Parquet for a data lake? Why?', 'data lake साठी CSV, JSON की Parquet? का?'), a: t('Parquet. It stores the schema, is compressed, and is columnar, so Spark reads only the needed columns and can skip parts of files using min/max statistics. CSV and JSON are fine for receiving data, but I convert them to Parquet after cleaning.', 'Parquet. त्यात schema असतं, ते compressed असतं, आणि columnar असतं, म्हणून Spark फक्त लागणारे columns वाचतं आणि min/max statistics वापरून file चे काही भाग वगळू शकतं. डेटा घेण्यासाठी CSV आणि JSON ठीक, पण साफ केल्यावर मी त्यांचं Parquet करते.') },
      { q: t('What are the three read modes for bad records?', 'चुकीच्या records साठी तीन read modes कोणते?'), a: t('PERMISSIVE (default) keeps the row and puts NULL in fields it cannot read; it can also save the raw line in _corrupt_record. DROPMALFORMED drops such rows. FAILFAST stops at the first one. For money I prefer PERMISSIVE with a corrupt record column, so bad rows are visible.', 'PERMISSIVE (default) row ठेवतं आणि न वाचता आलेल्या fields मध्ये NULL ठेवतं; मूळ ओळ _corrupt_record मध्ये पण ठेवू शकतं. DROPMALFORMED अशा rows काढतं. FAILFAST पहिल्याच ठिकाणी थांबतं. पैशांच्या डेटासाठी मला PERMISSIVE आणि corrupt record column आवडतो, म्हणजे चुकीच्या rows दिसतात.') },
      { q: t('What changed with ANSI mode in Spark 4?', 'Spark 4 मध्ये ANSI mode ने काय बदललं?'), a: t('It is on by default. Invalid casts, integer overflow and division by zero raise errors instead of giving NULL or wrong numbers. I use try_cast and try_divide where bad values are expected. Turning off spark.sql.ansi.enabled brings the old behaviour back, but it hides problems.', 'ते default चालू आहे. चुकीचे casts, integer overflow आणि शून्याने भागाकार आता NULL किंवा चुकीचे numbers न देता error देतात. चुकीच्या values अपेक्षित असतील तिथे मी try_cast आणि try_divide वापरते. spark.sql.ansi.enabled बंद केलं तर जुनं वागणं परत येतं, पण ते समस्या लपवतं.') },
      { q: t('How do you find how many NULLs each column has?', 'प्रत्येक column मध्ये किती NULL आहेत हे कसं शोधाल?'), a: t('One select with a count per column: df.select([F.count(F.when(F.col(c).isNull(), 1)).alias(c) for c in df.columns]). count ignores NULL, and when without otherwise gives NULL for good rows, so only the missing ones are counted.', 'प्रत्येक column साठी count असलेलं एक select: df.select([F.count(F.when(F.col(c).isNull(), 1)).alias(c) for c in df.columns]). count NULL मोजत नाही, आणि otherwise नसलेलं when चांगल्या rows साठी NULL देतं, म्हणून फक्त नसलेल्या values मोजल्या जातात.') },
      { q: t('A partner adds a new column in the middle of their CSV. What happens?', 'partner ने त्यांच्या CSV च्या मध्ये नवा column घातला. काय होईल?'), a: t('With an explicit schema Spark matches CSV columns by position, so values can land in the wrong columns. That is dangerous, because it may not fail. I compare the header line with the expected names before loading, and stop with a clear error if they differ.', 'स्वतः दिलेल्या schema मध्ये Spark CSV चे columns जागेनुसार जुळवतं, म्हणून values चुकीच्या columns मध्ये जाऊ शकतात. हे धोकादायक, कारण error येईलच असं नाही. म्हणून load करण्याआधी मी header ओळ अपेक्षित नावांशी जुळवते आणि फरक असेल तर स्पष्ट error देऊन थांबते.') },
      { q: t('Would you fill missing amounts with 0?', 'नसलेल्या amounts मध्ये 0 भराल का?'), a: t('Not by default. 0 means "we know it was zero", NULL means "we do not know". Zeros change averages and minimums. I keep NULL, count them, and fill only when the business gives a rule.', 'सहसा नाही. 0 म्हणजे "शून्य होतं हे माहीत आहे", NULL म्हणजे "माहीत नाही". शून्यांमुळे average आणि minimum बदलतात. मी NULL ठेवते, मोजते, आणि business ने नियम दिला तरच भरते.') },
    ],
  },
  // ───────────────────────── K1.4
  {
    id: 'sp1-4',
    code: 'K1.4',
    level: 'intermediate',
    title: t('groupBy and agg: totals that people trust', 'groupBy आणि agg: विश्वास ठेवता येतील अशा बेरजा'),
    skill: 'groupBy, agg, count, sum, avg, countDistinct, conditional aggregation, having = filter after agg, temp view and spark.sql',
    realLife: {
      place: 'bank',
      title: t('Counting the donation boxes', 'दानपेट्यांची मोजणी'),
      story: t(
        'After the Ganpati festival the mandal has nine bags of donations from three lanes. First, volunteers put the bags into three heaps, one heap per lane. Only then does counting start: for each heap, how many bags, how much money, and how many different families gave. One bag has no name on it. It still has money, so it counts in the sum, but it cannot be counted as a family. At the end there is one line per lane on the notice board. The secretary adds one more rule: show only the lanes that gave more than 500 rupees. That rule can be used only after the heaps are counted, because before counting nobody knows a lane\'s total.',
        'गणेशोत्सवानंतर मंडळाकडे तीन गल्ल्यांतून देणग्यांच्या नऊ पिशव्या आल्या. आधी volunteers पिशव्यांचे तीन ढीग करतात, एका गल्लीचा एक ढीग. मगच मोजणी सुरू होते: प्रत्येक ढिगात किती पिशव्या, किती पैसे, आणि किती वेगवेगळ्या कुटुंबांनी दिले. एका पिशवीवर नावच नाही. त्यात पैसे आहेत, म्हणून ती बेरजेत येते, पण कुटुंब म्हणून मोजता येत नाही. शेवटी फलकावर प्रत्येक गल्लीची एक ओळ. सचिव अजून एक नियम घालतात: 500 रुपयांपेक्षा जास्त देणाऱ्या गल्ल्याच दाखवा. हा नियम ढीग मोजल्यावरच लावता येतो, कारण मोजण्याआधी गल्लीची बेरीज कोणालाच माहीत नसते.',
      ),
      scene: {
        type: 'group',
        groups: [{ icon: '🏘️', label: 'Lane 1', mr: 'गल्ली 1' }, { icon: '🏡', label: 'Lane 2', mr: 'गल्ली 2' }, { icon: '🏠', label: 'Lane 3', mr: 'गल्ली 3' }],
        items: [{ icon: '💰', group: 0 }, { icon: '💰', group: 1 }, { icon: '💰', group: 0 }, { icon: '💰', group: 2 }, { icon: '💰', group: 2 }, { icon: '💰', group: 0 }, { icon: '💰', group: 1 }, { icon: '💰', group: 2 }, { icon: '💰', group: 0 }],
        note: t('First make the heaps, then count each heap: one line per lane.', 'आधी ढीग करा, मग प्रत्येक ढीग मोजा: प्रत्येक गल्लीची एक ओळ.'),
      },
    },
    solves: {
      dialogue: [
        { who: 'sam', mood: 'neutral', text: t('The board asks for one line per city: orders, revenue, and different customers. But cancelled orders must not count as revenue.', 'board ला प्रत्येक शहराची एक ओळ हवी आहे: orders, revenue आणि वेगवेगळे customers. पण cancelled orders revenue मध्ये धरायच्या नाहीत.') },
        { who: 'theo', mood: 'neutral', text: t('Same as GROUP BY in SQL. groupBy makes the heaps, agg does the counting.', 'SQL मधल्या GROUP BY सारखंच. groupBy ढीग करतं, agg मोजणी करतं.') },
        { who: 'gremlin', mood: 'smug', text: t('count("customer") and count("*") look so alike. nobody will notice.', 'count("customer") आणि count("*") किती सारखे दिसतात. कोणाच्या लक्षातही येणार नाही.') },
        { who: 'meera', mood: 'happy', text: t('{name} will notice. One counts rows, the other skips the NULLs.', '{name} च्या लक्षात येईल. एक rows मोजतं, दुसरं NULL सोडून देतं.') },
      ],
      problem: t('A billion order lines, and the board reads only one line per city. The totals must also treat cancelled orders and missing names correctly.', 'अब्ज order ओळी, आणि board प्रत्येक शहराची एकच ओळ वाचतं. बेरजेत cancelled orders आणि नसलेली नावं पण बरोबर हाताळायला हवीत.'),
      solution: t('df.groupBy("city").agg(...) with named aggregates, F.when inside F.sum for conditions, and a filter after agg for limits on totals.', 'नावं दिलेल्या aggregates सह df.groupBy("city").agg(...), अटींसाठी F.sum च्या आत F.when, आणि बेरजेवरच्या मर्यादेसाठी agg नंतर filter.'),
    },
    lesson: [
      t('df.groupBy("city") makes groups but gives no table yet. Add .agg(...) with one or more aggregates: F.count("*"), F.sum("amount"), F.avg("amount"), F.min, F.max, F.countDistinct("customer"). Always add .alias("name"), otherwise the column is called sum(amount), which is hard to use later. You get one row per group, in no fixed order. If the order matters, add orderBy.',
        'df.groupBy("city") गट करतं पण अजून table देत नाही. .agg(...) मध्ये एक किंवा जास्त aggregates द्या: F.count("*"), F.sum("amount"), F.avg("amount"), F.min, F.max, F.countDistinct("customer"). नेहमी .alias("नाव") द्या, नाहीतर column चं नाव sum(amount) होतं, जे पुढे वापरायला अवघड. प्रत्येक गटाची एक row मिळते, पण ठरलेल्या क्रमाने नाही. क्रम हवा असेल तर orderBy जोडा.'),
      t('NULL rules are the same as in SQL. count("*") counts rows. count("customer") counts rows where customer is not NULL. sum, avg, min and max skip NULLs, so avg divides by the number of known values. If all values in a group are NULL, sum gives NULL, not 0. And in groupBy, all NULL keys together make one group of their own.',
        'NULL चे नियम SQL सारखेच. count("*") rows मोजतं. count("customer") फक्त customer NULL नसलेल्या rows मोजतं. sum, avg, min आणि max NULL सोडून देतात, म्हणून avg फक्त माहीत असलेल्या values च्या संख्येने भागतं. गटातल्या सगळ्या values NULL असतील तर sum NULL देतं, 0 नाही. आणि groupBy मध्ये सगळ्या NULL keys चा मिळून एक वेगळा गट होतो.'),
      t('Conditional aggregation answers several questions in one pass: F.sum(F.when(F.col("status") == "paid", F.col("amount")).otherwise(0)).alias("revenue"). Rows that are not paid add 0. It is better than filtering the data three times and joining the results. A limit on a total, like HAVING in SQL, is just a filter written after agg: .agg(...).filter(F.col("revenue") > 100).',
        'conditional aggregation एकाच फेरीत अनेक प्रश्नांची उत्तरं देतं: F.sum(F.when(F.col("status") == "paid", F.col("amount")).otherwise(0)).alias("revenue"). paid नसलेल्या rows 0 जोडतात. डेटा तीनदा filter करून results join करण्यापेक्षा हे चांगलं. बेरजेवरची मर्यादा, SQL मधल्या HAVING सारखी, म्हणजे agg नंतर लिहिलेला filter: .agg(...).filter(F.col("revenue") > 100).'),
      t('You can write the same thing in SQL. orders.createOrReplaceTempView("orders") gives the DataFrame a name for SQL, and spark.sql("SELECT ...") returns a DataFrame. Both ways go through the same optimizer, so the speed is the same. Teams use what reads better. Behind the scenes a groupBy is expensive: rows of one city sit in many partitions and must travel to one place. Spark first makes small totals inside each partition, then moves only those. Lesson K1.6 shows this trip, called a shuffle. In this lab spark.sql runs one SELECT at a time.',
        'हेच SQL मध्ये पण लिहिता येतं. orders.createOrReplaceTempView("orders") DataFrame ला SQL साठी नाव देतं, आणि spark.sql("SELECT ...") DataFrame परत देतं. दोन्ही मार्ग एकाच optimizer मधून जातात, म्हणून वेग सारखाच. जे वाचायला सोपं ते team वापरते. पडद्यामागे groupBy महाग असतं: एका शहराच्या rows अनेक partitions मध्ये असतात आणि त्यांना एका ठिकाणी यावं लागतं. Spark आधी प्रत्येक partition मध्ये छोट्या बेरजा करतं आणि फक्त त्याच हलवतं. या प्रवासाला shuffle म्हणतात, तो lesson K1.6 मध्ये. या lab मध्ये spark.sql एका वेळी एक SELECT चालवतं.'),
    ],
    syntax: {
      template: `report = (sales
    .groupBy("city")
    .agg(
        F.count("*").alias("orders"),
        F.sum(F.when(F.col("status") == "paid", F.col("amount")).otherwise(0)).alias("revenue"),
        F.countDistinct("customer").alias("customers"),
    )
    .filter(F.col("revenue") > 100)      # like HAVING
    .orderBy(F.desc("revenue"))
)`,
      parts: [
        { code: '.groupBy("city")', means: t('One group per city.', 'प्रत्येक शहराचा एक गट.') },
        { code: '.agg(F.sum(...).alias("revenue"), ...)', means: t('The numbers to calculate for each group, each with a name.', 'प्रत्येक गटासाठी काढायचे numbers, प्रत्येकाला नाव.') },
        { code: 'F.when(...).otherwise(0)', means: t('Only some rows count in this total.', 'या बेरजेत काहीच rows धरल्या जातात.') },
        { code: '.filter(...) after agg', means: t('Keeps only some groups. A filter before groupBy keeps only some rows.', 'फक्त काही गट ठेवतं. groupBy च्या आधीचा filter फक्त काही rows ठेवतो.') },
      ],
      example: [
        { code: 'sales.groupBy("status").count().show()', note: t('A short way: one line per status with a column named count.', 'छोटा मार्ग: प्रत्येक status ची एक ओळ, count नावाच्या column सह.') },
        { code: 'sales.createOrReplaceTempView("sales")', note: t('Now SQL can use the name sales.', 'आता SQL ला sales हे नाव वापरता येतं.') },
        { code: 'spark.sql("SELECT status, COUNT(*) AS n FROM sales GROUP BY status").show()', note: t('The same answer in SQL.', 'SQL मध्ये तेच उत्तर.') },
      ],
      pitfall: t('Importing "from pyspark.sql.functions import *" replaces Python\'s own sum, max, min and round. Then sum([1, 2]) fails in a strange way. Import functions as F.', '"from pyspark.sql.functions import *" असं import केलं तर Python चे स्वतःचे sum, max, min आणि round झाकले जातात. मग sum([1, 2]) विचित्र पद्धतीने बिघडतं. functions as F असं import करा.'),
    },
    practice: {
      intro: t('data/sales.csv is loaded as sales: order_id, city, customer, amount, status.', 'data/sales.csv ही sales म्हणून load केली आहे: order_id, city, customer, amount, status.'),
      steps: [
        {
          kind: 'python',
          prompt: t('Make per_city: one row per city with the columns city, orders (number of rows) and total (sum of amount). Sort it from the highest total to the lowest.', 'per_city बनवा: प्रत्येक शहराची एक row, columns city, orders (rows ची संख्या) आणि total (amount ची बेरीज). जास्त total कडून कमीकडे sort करा.'),
          files: { 'data/sales.csv': SALES },
          starter: `${HEAD}${READ_SALES}
per_city = sales.groupBy("city").count()   # TODO: use agg with two named aggregates, then orderBy
per_city.show()
`,
          solution: `${HEAD}${READ_SALES}
per_city = (sales.groupBy("city")
    .agg(F.count("*").alias("orders"), F.sum("amount").alias("total"))
    .orderBy(F.desc("total")))
per_city.show()
`,
          checks: [{ expr: "per_city.columns == ['city', 'orders', 'total']", message: t('The columns should be city, orders, total.', 'columns city, orders, total असे हवेत.') }, { expr: "[tuple(r) for r in per_city.collect()] == [('Nashik', 2, 230), ('Pune', 3, 220), ('Mumbai', 2, 150)]", message: t('Expected Nashik 230, Pune 220, Mumbai 150, in this order.', 'अपेक्षित: Nashik 230, Pune 220, Mumbai 150, याच क्रमाने.') }],
          variants: [{ label: t('Another week', 'दुसरा आठवडा'), files: { 'data/sales.csv': SALES_2 }, checks: [{ expr: "[tuple(r) for r in per_city.collect()] == [('Thane', 3, 330), ('Pune', 1, 40)]", message: t('Expected Thane 330, then Pune 40.', 'अपेक्षित: Thane 330, मग Pune 40.') }] }],
          hints: [t('.agg(F.count("*").alias("orders"), F.sum("amount").alias("total"))', '.agg(F.count("*").alias("orders"), F.sum("amount").alias("total"))'), t('Then .orderBy(F.desc("total"))', 'मग .orderBy(F.desc("total"))')],
        },
        {
          kind: 'python',
          prompt: t('The board\'s report, in one pass. Make report with city, revenue (sum of amount of paid orders only) and cancelled (number of cancelled orders). A city with no paid order must show revenue 0, and must not disappear.', 'board चा report, एकाच फेरीत. report बनवा: city, revenue (फक्त paid orders च्या amount ची बेरीज) आणि cancelled (cancelled orders ची संख्या). एकही paid order नसलेल्या शहराचा revenue 0 दिसायला हवा, शहर गायब होता कामा नये.'),
          files: { 'data/sales.csv': SALES },
          starter: `${HEAD}${READ_SALES}
report = (sales.filter(F.col("status") == "paid")      # TODO: this filter loses cities
    .groupBy("city")
    .agg(F.sum("amount").alias("revenue")))
report.show()
`,
          solution: `${HEAD}${READ_SALES}
report = sales.groupBy("city").agg(
    F.sum(F.when(F.col("status") == "paid", F.col("amount")).otherwise(0)).alias("revenue"),
    F.sum(F.when(F.col("status") == "cancelled", 1).otherwise(0)).alias("cancelled"),
)
report.show()
`,
          checks: [{ expr: "report.columns == ['city', 'revenue', 'cancelled']", message: t('The columns should be city, revenue, cancelled.', 'columns city, revenue, cancelled असे हवेत.') }, { expr: rows('report', "[('Pune', 150, 1), ('Nashik', 230, 0), ('Mumbai', 60, 1)]"), message: t('Expected Pune 150 and 1, Nashik 230 and 0, Mumbai 60 and 1.', 'अपेक्षित: Pune 150 आणि 1, Nashik 230 आणि 0, Mumbai 60 आणि 1.') }],
          variants: [{ label: t('A city where everything was cancelled', 'सगळं cancelled झालेलं शहर'), files: { 'data/sales.csv': SALES_2 }, checks: [{ expr: rows('report', "[('Thane', 30, 1), ('Pune', 0, 1)]"), message: t('Pune should stay in the report with revenue 0.', 'Pune report मध्ये revenue 0 सह राहायला हवं.') }] }],
          hints: [t('Do not filter. Put the condition inside the sum: F.sum(F.when(paid, amount).otherwise(0)).', 'filter करू नका. condition बेरजेच्या आत ठेवा: F.sum(F.when(paid, amount).otherwise(0)).'), t('To count, sum 1 for matching rows and 0 for the others.', 'मोजण्यासाठी जुळणाऱ्या rows साठी 1 आणि बाकीच्यांसाठी 0 यांची बेरीज करा.')],
          successLine: t('One pass over the data, two answers, and no city lost.', 'डेटावरून एक फेरी, दोन उत्तरं, आणि एकही शहर हरवलं नाही.'),
        },
        {
          kind: 'python',
          prompt: t('Theo prefers SQL. Give sales the view name "sales" and write one query into busy: city and n (number of orders) for cities with 3 or more orders. The result must be a DataFrame named busy.', 'Theo ला SQL आवडतं. sales ला "sales" हे view नाव द्या आणि एक query busy मध्ये लिहा: city आणि n (orders ची संख्या), फक्त 3 किंवा जास्त orders असलेली शहरं. result busy नावाचा DataFrame हवा.'),
          files: { 'data/sales.csv': SALES },
          starter: `${HEAD}${READ_SALES}
# TODO: createOrReplaceTempView
busy = spark.sql("""
    SELECT city, COUNT(*) AS n
    FROM sales
    GROUP BY city
""")
busy.show()
`,
          solution: `${HEAD}${READ_SALES}
sales.createOrReplaceTempView("sales")
busy = spark.sql("""
    SELECT city, COUNT(*) AS n
    FROM sales
    GROUP BY city
    HAVING COUNT(*) >= 3
""")
busy.show()
`,
          checks: [{ expr: rows('busy', "[('Pune', 3)]"), message: t('Only Pune has 3 or more orders.', 'फक्त पुण्यात 3 किंवा जास्त orders आहेत.') }],
          variants: [{ label: t('Another week', 'दुसरा आठवडा'), files: { 'data/sales.csv': SALES_2 }, checks: [{ expr: rows('busy', "[('Thane', 3)]"), message: t('Only Thane has 3 orders here.', 'इथे फक्त Thane ला 3 orders आहेत.') }] }],
          mustUse: [{ pattern: 'HAVING|having', message: t('Use HAVING in the SQL: it filters groups.', 'SQL मध्ये HAVING वापरा: ते गट गाळतं.') }],
          hints: [t('sales.createOrReplaceTempView("sales") must come before spark.sql.', 'spark.sql च्या आधी sales.createOrReplaceTempView("sales") यायला हवं.'), t('HAVING COUNT(*) >= 3 goes after GROUP BY.', 'HAVING COUNT(*) >= 3 हे GROUP BY नंतर.')],
        },
        {
          kind: 'choice',
          prompt: t('Run it. Nashik has 2 orders, one without a customer name. Which statement is true?', 'चालवून पाहा. नाशिकमध्ये 2 orders आहेत, एकावर customer चं नाव नाही. कोणतं विधान खरं?'),
          pythonSandbox: { files: { 'data/sales.csv': SALES }, code: `${HEAD}${READ_SALES}
sales.groupBy("city").agg(
    F.count("*").alias("all_rows"),
    F.count("customer").alias("with_name"),
    F.countDistinct("customer").alias("different"),
).show()
` },
          options: [t('count("customer") skips NULLs, count("*") does not', 'count("customer") NULL सोडतं, count("*") सोडत नाही'), t('Both always give the same number', 'दोन्ही नेहमी सारखाच number देतात'), t('countDistinct counts NULL as one customer', 'countDistinct NULL ला एक customer मोजतं'), t('count("*") counts columns', 'count("*") columns मोजतं')],
          correct: [0],
          explain: t('Nashik: 2 rows, 1 with a name, 1 different customer. Pune: 3 rows, 3 names, but only 2 different people.', 'नाशिक: 2 rows, 1 नावासह, 1 वेगळा customer. पुणे: 3 rows, 3 नावं, पण फक्त 2 वेगळे लोक.'),
          hints: [t('Compare the Nashik line in the first two columns.', 'पहिल्या दोन columns मधली नाशिकची ओळ पाहा.')],
        },
      ],
    },
    exam: [
      { q: t('The amounts in a group are 10, NULL and 20. What does F.avg("amount") give?', 'एका गटात amounts 10, NULL आणि 20 आहेत. F.avg("amount") काय देतं?'), options: ['10.0', '15.0', 'NULL', '30.0'], answer: 1, explain: t('avg skips NULLs: (10 + 20) / 2.', 'avg NULL सोडतं: (10 + 20) / 2.') },
      { q: t('What is the DataFrame version of HAVING SUM(amount) > 100?', 'HAVING SUM(amount) > 100 ची DataFrame पद्धत कोणती?'), options: [t('.filter() on the total column, after .agg()', '.agg() नंतर total column वर .filter()'), t('.filter() before .groupBy()', '.groupBy() च्या आधी .filter()'), t('.orderBy() on the total', 'total वर .orderBy()'), t('There is no way, SQL is needed', 'मार्ग नाही, SQL च लागतं')], answer: 0, explain: t('After agg the total is a normal column, so a normal filter works.', 'agg नंतर total हा साधा column असतो, म्हणून साधा filter चालतो.') },
      { q: t('Which gives the number of paid orders per city, and keeps cities with none?', 'प्रत्येक शहराच्या paid orders ची संख्या कोणतं देतं, आणि एकही नसलेली शहरं पण ठेवतं?'), options: ['df.filter(paid).groupBy("city").count()', 'df.groupBy("city").agg(F.sum(F.when(paid, 1).otherwise(0)))', 'df.groupBy("city").agg(F.count(paid))', 'df.groupBy(paid).count()'], answer: 1, explain: t('The filter version loses cities. count(paid) counts every row where the condition is not NULL, also the False ones.', 'filter वाली पद्धत शहरं हरवते. count(paid) condition NULL नसलेली प्रत्येक row मोजतं, False पण.') },
      { q: t('Is spark.sql(...) faster than the DataFrame API for the same query?', 'तीच query असेल तर spark.sql(...) DataFrame API पेक्षा वेगवान असतं का?'), options: [t('Yes, always', 'हो, नेहमी'), t('No, it is always slower', 'नाही, नेहमी संथ'), t('The same: both use the same optimizer and engine', 'सारखंच: दोन्ही एकच optimizer आणि engine वापरतात'), t('Only on a cluster', 'फक्त cluster वर')], answer: 2, explain: t('Both become the same kind of plan in the Catalyst optimizer.', 'Catalyst optimizer मध्ये दोन्हींचा एकाच प्रकारचा plan होतो.') },
    ],
    recap: { icon: '🧮', line: t('groupBy makes heaps, agg counts them. Name every aggregate, put conditions inside sum(when(...)), and filter after agg for limits on totals.', 'groupBy ढीग करतं, agg मोजतं. प्रत्येक aggregate ला नाव द्या, अटी sum(when(...)) च्या आत ठेवा, आणि बेरजेच्या मर्यादेसाठी agg नंतर filter करा.') },
    interview: [
      { q: t('What does Spark do behind a groupBy().agg()?', 'groupBy().agg() मागे Spark काय करतं?'), a: t('First each partition makes partial totals for its own keys. Then a shuffle sends all partial totals of one key to the same partition, and a final step adds them. In explain() I see HashAggregate, Exchange hashpartitioning, HashAggregate.', 'आधी प्रत्येक partition स्वतःच्या keys साठी partial बेरजा करतो. मग shuffle एका key च्या सगळ्या partial बेरजा एकाच partition कडे पाठवतो, आणि शेवटची step त्या जोडते. explain() मध्ये मला HashAggregate, Exchange hashpartitioning, HashAggregate दिसतं.') },
      { q: t('count("*"), count("col") and countDistinct("col"): what is the difference?', 'count("*"), count("col") आणि countDistinct("col") मध्ये फरक काय?'), a: t('count("*") counts all rows, count("col") counts rows where the column is not NULL, countDistinct counts different non-NULL values. countDistinct is heavier; for huge data approx_count_distinct is cheaper, with a small error.', 'count("*") सगळ्या rows मोजतं, count("col") column NULL नसलेल्या rows मोजतं, countDistinct NULL नसलेल्या वेगवेगळ्या values मोजतं. countDistinct जास्त जड असतं; प्रचंड डेटासाठी approx_count_distinct स्वस्त पडतं, थोड्या चुकीसह.') },
      { q: t('How do you calculate several conditional totals in one pass?', 'एकाच फेरीत अनेक conditional बेरजा कशा काढाल?'), a: t('With when inside sum: F.sum(F.when(cond, F.col("amount")).otherwise(0)). I can put many such expressions in one agg, so Spark reads and shuffles the data only once.', 'sum च्या आत when वापरून: F.sum(F.when(cond, F.col("amount")).otherwise(0)). अशी अनेक expressions एका agg मध्ये ठेवता येतात, म्हणून Spark डेटा एकदाच वाचतं आणि एकदाच shuffle करतं.') },
      { q: t('What is a temp view? How long does it live?', 'temp view म्हणजे काय? ते किती काळ टिकतं?'), a: t('A name for a DataFrame that SQL can use. It stores no data, only the plan, and it is gone when the SparkSession ends.', 'SQL ला वापरता येईल असं DataFrame चं नाव. त्यात डेटा नसतो, फक्त plan असतो, आणि SparkSession संपलं की ते जातं.') },
      { q: t('Why should you filter rows before groupBy when you can?', 'शक्य असेल तेव्हा groupBy च्या आधी rows filter का कराव्यात?'), a: t('Fewer rows are read, aggregated and shuffled. Spark often pushes simple filters down by itself, but a filter on a total can only happen after the aggregation.', 'कमी rows वाचल्या, मोजल्या आणि shuffle केल्या जातात. साधे filters Spark बहुतेक स्वतःच खाली ढकलतं, पण बेरजेवरचा filter फक्त aggregation नंतरच होऊ शकतो.') },
      { q: t('How would you test an aggregation job?', 'aggregation job ची चाचणी कशी कराल?'), a: t('With a small input where I know the answer, including a NULL key, a NULL amount, a group with one row and a duplicate. Then a control check on real data: the sum over all groups must equal the sum of the source.', 'उत्तर माहीत असलेल्या छोट्या input ने, ज्यात NULL key, NULL amount, एकच row असलेला गट आणि duplicate असेल. मग खऱ्या डेटावर पडताळणी: सगळ्या गटांची बेरीज मूळ डेटाच्या बेरजेइतकीच हवी.') },
    ],
  },
]
