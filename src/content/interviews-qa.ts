import type { T } from './types.ts'

// Interview corner for the QA World lessons, by lesson id. index.ts attaches these to the lessons.
export const interviewsQa: Record<string, { q: T; a: T }[]> = {
  'p1': [
    {
      q: { en: 'What is boundary value analysis, and why does it find so many bugs?', mr: 'Boundary value analysis म्हणजे काय, आणि त्यात इतके bugs का सापडतात?' },
      a: { en: 'It means testing at the edges of a range and just outside them. For a rule of 18 to 60, I test 17, 18, 60 and 61. Many bugs come from writing > instead of >=, and only the edge values show that mistake.', mr: 'म्हणजे range च्या सीमांवर आणि सीमांच्या लगेच बाहेर तपासणं. 18 ते 60 या नियमासाठी 17, 18, 60 आणि 61 तपासायचं. अनेक bugs >= ऐवजी > लिहिल्यामुळे येतात, आणि ती चूक फक्त सीमेवरच्या values दाखवतात.' },
    },
    {
      q: { en: 'What is the difference between boundary value analysis and equivalence partitioning?', mr: 'Boundary value analysis आणि equivalence partitioning यात काय फरक आहे?' },
      a: { en: 'Equivalence partitioning splits inputs into groups that should behave the same, and tests one value from each group. Boundary value analysis tests the edges of those groups. They work together: for 18 to 60, the groups are below 18, 18 to 60 and above 60, and the boundaries are 17, 18, 60 and 61.', mr: 'Equivalence partitioning मध्ये सारखं वागणाऱ्या inputs चे गट करून प्रत्येक गटातली एक value तपासतात. Boundary value analysis त्या गटांच्या सीमा तपासतं. दोन्ही एकत्र वापरतात: 18 ते 60 साठी गट म्हणजे 18 पेक्षा कमी, 18 ते 60 आणि 60 पेक्षा जास्त, आणि सीमा म्हणजे 17, 18, 60 आणि 61.' },
    },
    {
      q: { en: 'What is the difference between severity and priority? Give an example.', mr: 'Severity आणि priority यात काय फरक आहे? उदाहरण द्या.' },
      a: { en: 'Severity is how badly the bug affects the product. Priority is how soon it should be fixed. A spelling mistake in the company name on the home page is low severity but high priority. A crash in a screen almost nobody uses can be high severity but lower priority.', mr: 'Severity म्हणजे bug चा product वर किती वाईट परिणाम होतो. Priority म्हणजे तो किती लवकर दुरुस्त करायला हवा. Home page वर कंपनीच्या नावातली स्पेलिंगची चूक ही low severity पण high priority. जवळजवळ कोणीच न वापरणाऱ्या screen चा crash हा high severity पण कमी priority असू शकतो.' },
    },
    {
      q: { en: 'You cannot test every possible input. How do you decide what to test?', mr: 'प्रत्येक शक्य input तपासता येत नाही. मग काय तपासायचं हे कसं ठरवता?' },
      a: { en: 'I use techniques that give the most information with the fewest tests: groups, boundaries, and decision tables for rules that combine. Then I use risk. Money, security, data loss and recently changed code get more tests than rarely used screens.', mr: 'कमी tests मध्ये जास्त माहिती देणारी तंत्रं वापरायची: गट, सीमा, आणि एकत्र येणाऱ्या नियमांसाठी decision table. मग जोखीम पाहायची. पैसे, सुरक्षा, data जाणं आणि नुकताच बदललेला code यांना क्वचित वापरल्या जाणाऱ्या screens पेक्षा जास्त tests द्यायचे.' },
    },
  ],
  's0-1': [
    {
      q: { en: 'What is the difference between a database, a table, a row and a column?', mr: 'Database, table, row आणि column यात काय फरक आहे?' },
      a: { en: 'A database holds many related tables. A table stores one kind of thing, such as customers. A row is one record, for example one customer, and a column is one detail kept for every record, such as city.', mr: 'Database मध्ये एकमेकांशी संबंधित अनेक tables असतात. Table एकाच प्रकारची गोष्ट साठवतं, उदा. customers. Row म्हणजे एक नोंद, जसा एक customer, आणि column म्हणजे प्रत्येक नोंदीसाठी ठेवलेला एक तपशील, जसं city.' },
    },
    {
      q: { en: 'Why not keep all the data in one big table or spreadsheet?', mr: 'सगळा data एकाच मोठ्या table किंवा spreadsheet मध्ये का ठेवत नाहीत?' },
      a: { en: 'The same details would be repeated many times. If a customer with 20 orders changes phone number, 20 rows must change, and one missed row gives two different answers. Separate tables linked by ids store each fact once. This is the main idea of normalization.', mr: 'तेच तपशील पुन्हा पुन्हा लिहावे लागतील. 20 orders असलेल्या customer चा phone बदलला तर 20 rows बदलाव्या लागतात, आणि एक राहिली तर दोन वेगळी उत्तरं मिळतात. ids ने जोडलेली वेगळी tables प्रत्येक माहिती एकदाच साठवतात. हीच normalization ची मुख्य कल्पना.' },
    },
    {
      q: { en: 'What does "relational database" mean? Name a few.', mr: '"Relational database" म्हणजे काय? काही नावं सांगा.' },
      a: { en: 'It stores data in tables that are related through key columns, and you query it with SQL. PostgreSQL, MySQL, Oracle and SQL Server are common examples. MongoDB is different: it is a document database, usually called NoSQL.', mr: 'यात data अशा tables मध्ये असतो जी key columns ने एकमेकांशी जोडलेली असतात, आणि SQL ने प्रश्न विचारतात. PostgreSQL, MySQL, Oracle आणि SQL Server ही नेहमीची उदाहरणं. MongoDB वेगळं आहे: ते document database आहे, ज्याला सहसा NoSQL म्हणतात.' },
    },
    {
      q: { en: 'What is database testing?', mr: 'Database testing म्हणजे काय?' },
      a: { en: 'It is checking that data is stored correctly, not only shown correctly. I check that what a user enters is saved in the right table and column, that rules such as unique email are enforced, that there are no missing or duplicate rows, and that calculated totals are right.', mr: 'Data फक्त बरोबर दिसतो एवढंच नाही, तर बरोबर साठवला जातो का हे तपासणं. User ने भरलेलं योग्य table आणि column मध्ये जातं का, unique email सारखे नियम पाळले जातात का, rows गहाळ किंवा duplicate नाहीत ना, आणि काढलेल्या बेरजा बरोबर आहेत का हे तपासायचं.' },
    },
  ],
  's0-2': [
    {
      q: { en: 'Why does a tester need SQL?', mr: 'Tester ला SQL कशासाठी लागतं?' },
      a: { en: 'The screen shows only part of the story. With SQL I can check that data was really saved, find missing or duplicate records, find suitable test data, and compare a report with the source tables. It also makes bug reports stronger because I can show the exact rows.', mr: 'Screen फक्त अर्धी गोष्ट सांगते. SQL ने data खरंच save झाला का ते तपासता येतं, गहाळ किंवा duplicate नोंदी शोधता येतात, योग्य test data मिळवता येतो, आणि report मूळ tables शी ताडता येतो. नेमक्या rows दाखवता आल्यामुळे bug report ही भक्कम होतो.' },
    },
    {
      q: { en: 'What are DDL, DML and TCL commands?', mr: 'DDL, DML आणि TCL commands म्हणजे काय?' },
      a: { en: 'DDL defines structure: CREATE, ALTER, DROP, TRUNCATE. DML changes data: INSERT, UPDATE, DELETE. TCL controls transactions: COMMIT and ROLLBACK. SELECT is often listed separately as DQL, the query language, though some books put it under DML.', mr: 'DDL रचना ठरवतं: CREATE, ALTER, DROP, TRUNCATE. DML data बदलतं: INSERT, UPDATE, DELETE. TCL transactions सांभाळतं: COMMIT आणि ROLLBACK. SELECT अनेकदा वेगळं DQL म्हणून सांगतात, पण काही पुस्तकं ते DML मध्ये धरतात.' },
    },
    {
      q: { en: 'Is SQL the same in every database?', mr: 'प्रत्येक database मध्ये SQL सारखंच असतं का?' },
      a: { en: 'The core is the same: SELECT, JOIN, GROUP BY and so on follow a standard. Details differ. To limit rows, Postgres and MySQL use LIMIT, SQL Server uses TOP or OFFSET FETCH, and Oracle uses FETCH FIRST. Date functions differ the most.', mr: 'मूळ भाग सारखाच: SELECT, JOIN, GROUP BY वगैरे standard नुसार असतात. तपशील वेगळे असतात. Rows मर्यादित करायला Postgres आणि MySQL मध्ये LIMIT, SQL Server मध्ये TOP किंवा OFFSET FETCH, आणि Oracle मध्ये FETCH FIRST. सर्वात जास्त फरक date functions मध्ये असतो.' },
    },
    {
      q: { en: 'The screen shows a wrong value. How do you find out whether the bug is in the UI or in the data?', mr: 'Screen वर चुकीची value दिसते. Bug UI मध्ये आहे की data मध्ये हे कसं शोधता?' },
      a: { en: 'I query the same record in the database. If the stored value is right, the problem is in the API or the screen, so I check the API response next. If the stored value is wrong, the problem is in how it was saved. This tells the team where to look.', mr: 'तीच नोंद database मध्ये query करायची. साठवलेली value बरोबर असेल तर प्रश्न API किंवा screen मध्ये आहे, म्हणून पुढे API response पाहायचा. साठवलेलीच value चुकीची असेल तर ती save करतानाच प्रश्न आहे. यामुळे team ला नेमकं कुठे पाहायचं ते कळतं.' },
    },
  ],
  'a1-1': [
    {
      q: { en: 'What do SELECT, FROM and WHERE each do?', mr: 'SELECT, FROM आणि WHERE प्रत्येकी काय करतात?' },
      a: { en: "SELECT chooses the columns, FROM names the table, and WHERE keeps only the rows that match a condition. For example, SELECT name FROM customers WHERE city = 'Pune' gives the names of customers in Pune.", mr: "SELECT columns निवडतं, FROM table सांगतं, आणि WHERE अटीत बसणाऱ्या rows च ठेवतं. उदा. SELECT name FROM customers WHERE city = 'Pune' पुण्यातल्या customers ची नावं देतं." },
    },
    {
      q: { en: 'Why is SELECT * discouraged in real code?', mr: 'खऱ्या code मध्ये SELECT * का टाळतात?' },
      a: { en: 'It brings back every column, even the ones you do not need, so it can be slower. It also breaks things quietly when someone adds or reorders columns. For a quick look at a table it is fine, but in a saved test query I name the columns.', mr: 'ते गरज नसलेलेही सगळे columns आणतं, त्यामुळे मंद होऊ शकतं. कोणी column जोडला किंवा क्रम बदलला तर नकळत गोष्टी मोडतात. Table वर पटकन नजर टाकायला ठीक आहे, पण जपून ठेवायच्या test query मध्ये columns ची नावं लिहायची.' },
    },
    {
      q: { en: 'How do AND and OR behave together in a WHERE clause?', mr: 'WHERE मध्ये AND आणि OR एकत्र असले तर काय होतं?' },
      a: { en: "AND is evaluated before OR, so city = 'Pune' OR city = 'Mumbai' AND status = 'PAID' checks the status only for Mumbai. To check it for both cities, I put the OR part in brackets. Missing brackets are a common cause of wrong results.", mr: "AND हे OR च्या आधी तपासलं जातं, म्हणून city = 'Pune' OR city = 'Mumbai' AND status = 'PAID' मध्ये status फक्त Mumbai साठी तपासला जातो. दोन्ही शहरांसाठी हवा असेल तर OR चा भाग कंसात लिहायचा. कंस विसरणं हे चुकीच्या निकालाचं नेहमीचं कारण आहे." },
    },
    {
      q: { en: 'A query returns zero rows, but you expected some. What do you check?', mr: 'Query ने शून्य rows दिल्या, पण काही यायला हव्या होत्या. काय तपासता?' },
      a: { en: 'I remove the conditions one at a time until rows appear, so I know which one is responsible. The usual reasons are a spelling or capital-letter difference, extra spaces, a NULL value compared with =, or being connected to the wrong environment. If the row is truly missing, that is the bug.', mr: 'Rows दिसेपर्यंत एकेक अट काढायची, म्हणजे कोणत्या अटीमुळे ते झालं ते कळतं. नेहमीची कारणं: स्पेलिंग किंवा मोठ्या-लहान अक्षरांचा फरक, जास्तीच्या spaces, NULL ची = ने तुलना, किंवा चुकीच्या environment ला जोडलेलं असणं. Row खरंच नसेल तर तोच bug.' },
    },
  ],
  'a1-2': [
    {
      q: { en: 'What is the default sort order of ORDER BY, and what happens without ORDER BY?', mr: 'ORDER BY चा default क्रम कोणता, आणि ORDER BY नसेल तर काय होतं?' },
      a: { en: 'The default is ascending. Without ORDER BY the database may return rows in any order. It can look sorted today and change tomorrow, so a test must never depend on it.', mr: 'Default क्रम चढता (ascending) असतो. ORDER BY नसेल तर database rows कोणत्याही क्रमाने देऊ शकतो. आज क्रम बरोबर दिसेल आणि उद्या बदलेल, म्हणून test ने त्यावर कधीच अवलंबून राहू नये.' },
    },
    {
      q: { en: 'How do you find the second highest salary?', mr: 'दुसरा सर्वात जास्त salary कसा शोधायचा?' },
      a: { en: 'One way is SELECT DISTINCT salary FROM employees ORDER BY salary DESC LIMIT 1 OFFSET 1. DISTINCT matters because two people may share the top salary. Another way is DENSE_RANK() and picking rank 2, which also lets me show the names.', mr: 'एक मार्ग: SELECT DISTINCT salary FROM employees ORDER BY salary DESC LIMIT 1 OFFSET 1. दोघांचा salary सर्वात जास्त असू शकतो म्हणून DISTINCT महत्त्वाचं. दुसरा मार्ग म्हणजे DENSE_RANK() वापरून rank 2 निवडणं, त्यात नावंही दाखवता येतात.' },
    },
    {
      q: { en: 'How do you sort by two columns?', mr: 'दोन columns नुसार क्रम कसा लावायचा?' },
      a: { en: 'List them in order of importance: ORDER BY city ASC, total DESC. Rows are sorted by city first, and inside each city by total from high to low. Each column has its own ASC or DESC.', mr: 'महत्त्वाच्या क्रमाने लिहायचे: ORDER BY city ASC, total DESC. आधी city नुसार क्रम लागतो, आणि प्रत्येक city मध्ये total जास्त ते कमी. प्रत्येक column ला स्वतःचा ASC किंवा DESC असतो.' },
    },
    {
      q: { en: 'How would you test that a "Top 10 best sellers" list is correct?', mr: '"Top 10 best sellers" यादी बरोबर आहे हे कसं तपासाल?' },
      a: { en: 'I write a query that adds up units sold per product, sorts it descending and keeps 10, then compare it with the screen. I also check ties for tenth place, whether cancelled orders are counted, and which date range the page uses.', mr: 'प्रत्येक product ची विकलेली संख्या बेरीज करून, उतरत्या क्रमाने लावून, 10 ठेवणारी query लिहायची आणि screen शी ताडायची. दहाव्या जागेवर बरोबरी, रद्द orders मोजल्या जातात का, आणि page कोणती date range वापरतं हेही तपासायचं.' },
    },
  ],
  'a1-7': [
    {
      q: { en: 'What does DISTINCT do when you select two columns?', mr: 'दोन columns निवडल्यावर DISTINCT काय करतं?' },
      a: { en: 'It removes repeated combinations, not repeated values in one column. SELECT DISTINCT city, status gives each different pair once, so Pune can still appear several times with different statuses.', mr: 'ते पुन्हा आलेल्या जोड्या काढतं, एका column मधल्या पुन्हा आलेल्या values नाही. SELECT DISTINCT city, status प्रत्येक वेगळी जोडी एकदाच देतं, म्हणून वेगळ्या status सह Pune अनेकदा दिसू शकतं.' },
    },
    {
      q: { en: 'What is an alias, and where can you use it?', mr: 'Alias म्हणजे काय, आणि तो कुठे वापरता येतो?' },
      a: { en: 'An alias is a temporary name given with AS, such as price * stock AS stock_value. It works in ORDER BY. It does not work in WHERE, because WHERE is processed before SELECT creates the name. Table aliases such as orders o keep joins readable.', mr: 'Alias म्हणजे AS ने दिलेलं तात्पुरतं नाव, उदा. price * stock AS stock_value. ते ORDER BY मध्ये चालतं. WHERE मध्ये चालत नाही, कारण SELECT नाव तयार करण्याआधीच WHERE चालतं. orders o सारखे table alias joins वाचायला सोपे करतात.' },
    },
    {
      q: { en: 'What is the difference between DISTINCT and GROUP BY?', mr: 'DISTINCT आणि GROUP BY यात काय फरक आहे?' },
      a: { en: 'Both can give a list of unique values. DISTINCT only removes repeats. GROUP BY makes groups so you can also calculate something for each one, like COUNT(*) per city. If I need only the list, I use DISTINCT because it states the intention clearly.', mr: 'दोन्ही unique values ची यादी देऊ शकतात. DISTINCT फक्त पुनरावृत्ती काढतं. GROUP BY गट करतं, त्यामुळे प्रत्येक गटासाठी काही मोजताही येतं, जसं प्रत्येक city चा COUNT(*). फक्त यादी हवी असेल तर DISTINCT, कारण हेतू स्पष्ट दिसतो.' },
    },
    {
      q: { en: 'Someone added DISTINCT to a query to "fix" duplicate rows. What would you ask?', mr: 'Duplicate rows "दुरुस्त" करायला कोणी query मध्ये DISTINCT घातलं. तुम्ही काय विचाराल?' },
      a: { en: 'I would ask why the duplicates appeared. Often a join is missing a condition or matches many rows, or the data really contains duplicates. DISTINCT hides both problems, and a SUM in the same query can still be wrong. Find the cause first.', mr: 'Duplicates का आले हे विचारायचं. अनेकदा join मध्ये एखादी अट राहिलेली असते किंवा त्यात अनेक rows जुळतात, नाहीतर data मध्येच duplicates असतात. DISTINCT दोन्ही प्रश्न लपवतं, आणि त्याच query मधला SUM तरीही चुकू शकतो. आधी कारण शोधायचं.' },
    },
  ],
  'a1-3': [
    {
      q: { en: 'What does GROUP BY do?', mr: 'GROUP BY काय करतं?' },
      a: { en: 'It collects rows with the same value into one group, and an aggregate function then gives one result per group. SELECT status, COUNT(*) FROM orders GROUP BY status gives one row per status with its number of orders.', mr: 'सारखी value असलेल्या rows एका गटात आणतं, आणि मग aggregate function प्रत्येक गटासाठी एक उत्तर देतं. SELECT status, COUNT(*) FROM orders GROUP BY status प्रत्येक status ची एक row आणि त्यातल्या orders ची संख्या देतं.' },
    },
    {
      q: { en: 'How do you find duplicate records in a table?', mr: 'Table मधल्या duplicate नोंदी कशा शोधायच्या?' },
      a: { en: 'Group by the columns that should be unique and keep groups with more than one row: SELECT email, COUNT(*) FROM customers GROUP BY email HAVING COUNT(*) > 1. The important question is what makes a record a duplicate, so I confirm those columns with the team.', mr: 'Unique असायला हवेत त्या columns नुसार गट करायचे आणि एकापेक्षा जास्त rows असलेले गट ठेवायचे: SELECT email, COUNT(*) FROM customers GROUP BY email HAVING COUNT(*) > 1. Duplicate कशाला म्हणायचं हा महत्त्वाचा प्रश्न, म्हणून ते columns team कडून पक्के करायचे.' },
    },
    {
      q: { en: 'You get the error "column must appear in the GROUP BY clause". What does it mean?', mr: '"column must appear in the GROUP BY clause" हा error आला. त्याचा अर्थ काय?' },
      a: { en: 'I selected a column that is neither grouped nor inside an aggregate. Each group has many values for it, so the database cannot choose one. I either add the column to GROUP BY or wrap it in something like MAX(), depending on the question I am asking.', mr: 'निवडलेला एखादा column गटातही नाही आणि aggregate मध्येही नाही. प्रत्येक गटात त्याच्या अनेक values असतात, म्हणून database एक निवडू शकत नाही. प्रश्न काय आहे त्यानुसार तो column GROUP BY मध्ये घालायचा किंवा MAX() सारख्यात ठेवायचा.' },
    },
    {
      q: { en: 'How do you check a dashboard tile that says "Orders by status"?', mr: '"Orders by status" दाखवणारी dashboard tile कशी तपासाल?' },
      a: { en: 'I run the same count with GROUP BY status and compare each number. I also check that the counts add up to the total number of orders, because a new or empty status is easy to leave out. Then I check that both use the same date filter.', mr: 'GROUP BY status ने तीच मोजणी करून प्रत्येक आकडा ताडायचा. सगळ्या आकड्यांची बेरीज एकूण orders इतकी आहे का तेही पाहायचं, कारण नवीन किंवा रिकामा status सहज सुटतो. मग दोन्हीकडे date filter सारखा आहे का ते तपासायचं.' },
    },
  ],
  'a1-8': [
    {
      q: { en: 'Name the common aggregate functions. How do they treat NULL?', mr: 'नेहमीची aggregate functions सांगा. ती NULL चं काय करतात?' },
      a: { en: 'COUNT, SUM, AVG, MIN and MAX. All of them skip NULL, except COUNT(*), which counts every row. So the average of 10, 20 and NULL is 15. If every value is NULL, SUM returns NULL, not zero.', mr: 'COUNT, SUM, AVG, MIN आणि MAX. COUNT(*) सोडून सगळी NULL वगळतात; COUNT(*) प्रत्येक row मोजतं. म्हणून 10, 20 आणि NULL ची सरासरी 15. सगळ्याच values NULL असतील तर SUM शून्य नाही, तर NULL देतं.' },
    },
    {
      q: { en: 'What is the difference between COUNT(*), COUNT(column) and COUNT(DISTINCT column)?', mr: 'COUNT(*), COUNT(column) आणि COUNT(DISTINCT column) यात काय फरक आहे?' },
      a: { en: 'COUNT(*) counts rows. COUNT(column) counts rows where that column is not NULL. COUNT(DISTINCT column) counts different non-NULL values. With 60 customers, 6 without a phone, in 6 cities, the answers for *, phone and distinct city are 60, 54 and 6.', mr: 'COUNT(*) rows मोजतं. COUNT(column) तो column NULL नसलेल्या rows मोजतं. COUNT(DISTINCT column) वेगवेगळ्या, NULL नसलेल्या values मोजतं. 60 customers, 6 जणांकडे phone नाही, 6 शहरं: *, phone आणि distinct city ची उत्तरं 60, 54 आणि 6.' },
    },
    {
      q: { en: 'How would you verify the total sales figure on a report?', mr: 'Report वरचा एकूण विक्रीचा आकडा कसा तपासाल?' },
      a: { en: 'I calculate it from the source table with SUM and exactly the same filters: dates, status and currency. If the numbers differ, I narrow it down by comparing per day or per status until I find the group that is off. Common causes are cancelled orders, time zones and rounding.', mr: 'मूळ table वरून SUM ने, अगदी तेच filters लावून काढायचा: तारखा, status आणि currency. आकडे वेगळे असतील तर दिवसानुसार किंवा status नुसार ताडून चुकणारा गट शोधायचा. नेहमीची कारणं: रद्द orders, time zone आणि rounding.' },
    },
    {
      q: { en: 'Why can an average be misleading, and what else would you look at?', mr: 'सरासरी फसवी का ठरू शकते, आणि आणखी काय पाहाल?' },
      a: { en: 'A few very large values can pull it up. If nine orders are 100 and one is 10,000, the average is 1,090, which describes none of them. I also look at MIN, MAX, the count and, if possible, the median.', mr: 'काही खूप मोठ्या values ती वर ओढतात. नऊ orders 100 च्या आणि एक 10,000 ची असेल तर सरासरी 1,090, जी कोणालाच लागू होत नाही. म्हणून MIN, MAX, count आणि शक्य असल्यास median ही पाहायचं.' },
    },
  ],
  'a1-9': [
    {
      q: { en: 'What is the difference between WHERE and HAVING?', mr: 'WHERE आणि HAVING यात काय फरक आहे?' },
      a: { en: "WHERE filters individual rows before grouping. HAVING filters groups after the aggregates are calculated. So a rule about one order, like status = 'PAID', goes in WHERE, and a rule about a group, like COUNT(*) > 3, goes in HAVING.", mr: "WHERE गट करण्याआधी एकेक row filter करतं. HAVING aggregates काढल्यानंतर गट filter करतं. म्हणून एका order बद्दलचा नियम, जसं status = 'PAID', WHERE मध्ये, आणि गटाबद्दलचा नियम, जसं COUNT(*) > 3, HAVING मध्ये." },
    },
    {
      q: { en: 'In what logical order does the database process a query?', mr: 'Database एक query तर्कानुसार कोणत्या क्रमाने process करतो?' },
      a: { en: 'FROM and joins, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, then LIMIT. This explains two common errors: an aggregate cannot be used in WHERE, and an alias from SELECT is not available there. The optimizer may run things differently inside, but the result must match this order.', mr: 'FROM आणि joins, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, मग LIMIT. यावरून दोन नेहमीचे errors कळतात: WHERE मध्ये aggregate वापरता येत नाही, आणि SELECT मधला alias तिथे मिळत नाही. Optimizer आतून वेगळ्या पद्धतीने चालवू शकतो, पण निकाल या क्रमाप्रमाणेच यायला हवा.' },
    },
    {
      q: { en: 'Can you use HAVING without GROUP BY?', mr: 'GROUP BY शिवाय HAVING वापरता येतं का?' },
      a: { en: 'Yes. The whole table is then treated as one group. SELECT COUNT(*) FROM orders HAVING COUNT(*) > 1000 returns one row if there are more than 1000 orders, and no rows otherwise. It is legal but rare.', mr: 'हो. तेव्हा संपूर्ण table एकच गट मानला जातो. SELECT COUNT(*) FROM orders HAVING COUNT(*) > 1000 हे 1000 पेक्षा जास्त orders असतील तर एक row देतं, नाहीतर एकही नाही. चालतं, पण क्वचितच वापरतात.' },
    },
    {
      q: { en: 'If a filter works in both WHERE and HAVING, which one do you choose?', mr: 'एखादा filter WHERE आणि HAVING दोन्हीत चालत असेल तर कोणता निवडाल?' },
      a: { en: "WHERE. It removes rows before grouping, so there is less work to do and an index may help. For example, filter city = 'Pune' in WHERE even if you group by city. Keep HAVING for conditions on aggregates.", mr: "WHERE. ते गट करण्याआधीच rows काढतं, म्हणून काम कमी होतं आणि index ची मदत होऊ शकते. उदा. city नुसार गट करत असलो तरी city = 'Pune' WHERE मध्ये लिहायचं. HAVING फक्त aggregate वरच्या अटींसाठी." },
    },
  ],
  'a1-4': [
    {
      q: { en: 'What is an INNER JOIN?', mr: 'INNER JOIN म्हणजे काय?' },
      a: { en: 'It combines two tables and returns only rows that have a match in both. For orders and shipments joined on order_id, it returns only the orders that have a shipment. Orders not shipped yet do not appear.', mr: 'ते दोन tables एकत्र करून फक्त दोन्हीकडे जोडीदार असलेल्या rows देतं. orders आणि shipments हे order_id वर जोडले तर फक्त shipment असलेल्या orders येतात. अजून न पाठवलेल्या orders दिसत नाहीत.' },
    },
    {
      q: { en: 'What is the difference between a primary key and a foreign key in a join?', mr: 'Join मध्ये primary key आणि foreign key यात काय फरक आहे?' },
      a: { en: 'The primary key identifies a row in its own table, like orders.id. A foreign key in another table points to it, like shipments.order_id. Most joins connect a foreign key to the primary key it refers to.', mr: 'Primary key स्वतःच्या table मधली row ओळखतं, जसं orders.id. दुसऱ्या table मधली foreign key तिच्याकडे बोट दाखवते, जसं shipments.order_id. बहुतेक joins foreign key ला तिच्या primary key शी जोडतात.' },
    },
    {
      q: { en: 'Your join returns more rows than the first table has. Why?', mr: 'तुमचा join पहिल्या table पेक्षा जास्त rows देतो. का?' },
      a: { en: 'One row on the left matches several on the right, which is a one-to-many relation. An order with three items appears three times. It can be correct, but if I then SUM the order total, it is counted three times. An incomplete ON condition can also cause it.', mr: 'डावीकडची एक row उजवीकडच्या अनेक rows शी जुळते, म्हणजे one-to-many नातं. तीन items असलेली order तीनदा दिसते. हे बरोबर असू शकतं, पण मग order total चा SUM घेतला तर ती तीनदा मोजली जाते. ON मधली अपुरी अटही कारण असू शकते.' },
    },
    {
      q: { en: 'How would you use a join to verify an order details screen?', mr: 'Order details screen तपासायला join कसा वापराल?' },
      a: { en: 'I join orders with customers and order items for that order id, and compare every value: name, products, quantities and prices. I also check that quantity times unit price adds up to the total stored on the order.', mr: 'त्या order id साठी orders, customers आणि order items जोडून प्रत्येक value ताडायची: नाव, products, quantity आणि किंमती. quantity गुणिले unit price ची बेरीज order मधल्या total इतकी येते का तेही पाहायचं.' },
    },
  ],
  'a1-5': [
    {
      q: { en: 'What is the difference between INNER JOIN and LEFT JOIN?', mr: 'INNER JOIN आणि LEFT JOIN यात काय फरक आहे?' },
      a: { en: 'INNER JOIN keeps only rows with a match in both tables. LEFT JOIN keeps every row from the left table and fills the right side with NULL when there is no match. For testing, LEFT JOIN is how I find what is missing.', mr: 'INNER JOIN फक्त दोन्ही tables मध्ये जुळणाऱ्या rows ठेवतं. LEFT JOIN डाव्या table ची प्रत्येक row ठेवतं आणि जोडीदार नसेल तर उजवी बाजू NULL ने भरतं. Testing मध्ये काय गहाळ आहे ते LEFT JOIN ने शोधतात.' },
    },
    {
      q: { en: 'How do you find paid orders that were never shipped?', mr: 'पैसे भरलेल्या पण कधीच न पाठवलेल्या orders कशा शोधाल?' },
      a: { en: "LEFT JOIN orders to shipments and keep rows where the shipment id IS NULL, with status = 'PAID' in WHERE. NOT EXISTS gives the same answer. This pattern finds any record without its partner.", mr: "orders ला shipments शी LEFT JOIN करून shipment id IS NULL असलेल्या rows ठेवायच्या, आणि WHERE मध्ये status = 'PAID'. NOT EXISTS नेही तेच उत्तर मिळतं. जोडीदार नसलेली कोणतीही नोंद या pattern ने सापडते." },
    },
    {
      q: { en: 'Why might a LEFT JOIN behave like an INNER JOIN?', mr: 'LEFT JOIN कधी INNER JOIN सारखा का वागतो?' },
      a: { en: "Because of a condition on the right table in WHERE. WHERE s.carrier = 'BlueDart' removes the rows where carrier is NULL, so the unmatched rows disappear. Move that condition into the ON clause to keep them.", mr: "WHERE मध्ये उजव्या table वर अट असल्यामुळे. WHERE s.carrier = 'BlueDart' हे carrier NULL असलेल्या rows काढून टाकतं, म्हणून न जुळलेल्या rows गायब होतात. त्या हव्या असतील तर ती अट ON मध्ये लिहायची." },
    },
    {
      q: { en: 'Which column should you test with IS NULL to find unmatched rows, and why?', mr: 'न जुळलेल्या rows शोधताना IS NULL कोणत्या column वर तपासायचं, आणि का?' },
      a: { en: 'A right-table column that can never be NULL by itself, normally its primary key or the join column. If I test an optional column such as delivery_note, I also get rows that did match but simply have an empty note.', mr: 'उजव्या table चा असा column जो स्वतःहून कधीच NULL नसतो, सहसा primary key किंवा join चा column. delivery_note सारखा ऐच्छिक column तपासला तर जुळलेल्या पण रिकामी note असलेल्या rows ही येतात.' },
    },
  ],
  'a1-6': [
    {
      q: { en: 'How do you investigate a data problem, step by step?', mr: 'Data चा प्रश्न पायरी-पायरीने कसा शोधता?' },
      a: { en: 'First measure it: how many rows, since when. Then compare broken rows with healthy ones to find what only the broken ones share. Next confirm the cause by checking that it explains all the cases. Finally report it with the query, the count and the impact.', mr: 'आधी मोजायचं: किती rows, कधीपासून. मग बिघडलेल्या rows चांगल्या rows शी ताडून फक्त बिघडलेल्यांत काय समान आहे ते शोधायचं. पुढे त्या कारणाने सगळी प्रकरणं समजतात का ते पक्कं करायचं. शेवटी query, संख्या आणि परिणाम यांसह report करायचं.' },
    },
    {
      q: { en: 'What makes a good bug report?', mr: 'चांगला bug report कसा असतो?' },
      a: { en: 'A clear title saying what happens and when, steps to reproduce, test data, expected and actual result, environment and evidence such as a screenshot or query. The developer should be able to reproduce it without asking me anything.', mr: 'काय होतं आणि कधी होतं हे सांगणारं स्पष्ट title, पुन्हा घडवण्याच्या पायऱ्या, test data, expected आणि actual result, environment, आणि screenshot किंवा query सारखा पुरावा. Developer ला काहीही न विचारता तो पुन्हा घडवता यायला हवा.' },
    },
    {
      q: { en: 'What is root cause analysis? Give a simple example.', mr: 'Root cause analysis म्हणजे काय? सोपं उदाहरण द्या.' },
      a: { en: "It is asking why until you reach the cause, not just the symptom. Orders are not shipped, because the warehouse never got them, because the sync job skips one product code. Fixing the job prevents the next case; shipping by hand only fixes today's.", mr: 'लक्षणावर न थांबता कारणापर्यंत "का" विचारत जाणं. Orders गेल्या नाहीत, कारण warehouse ला त्या मिळाल्याच नाहीत, कारण sync job एक product code वगळतो. Job दुरुस्त केला तर पुढची वेळ टळते; हाताने पाठवलं तर फक्त आजचं काम होतं.' },
    },
    {
      q: { en: 'A developer says "I cannot reproduce it". What do you do?', mr: 'Developer म्हणतो "मला हा bug दिसत नाही". तुम्ही काय करता?' },
      a: { en: 'I reproduce it again and compare our setups: build version, environment, user, data and browser. I share a recording, logs and the exact record id. If it happens only sometimes, I note how often and under which conditions, and we look at it together.', mr: 'तो पुन्हा घडवून दोघांचं setup ताडायचं: build version, environment, user, data आणि browser. Recording, logs आणि नेमका record id द्यायचा. कधीकधीच होत असेल तर किती वेळा आणि कोणत्या परिस्थितीत हे नोंदवून एकत्र पाहायचं.' },
    },
    {
      q: { en: 'How do you show the business impact of a bug?', mr: 'Bug चा business वरचा परिणाम कसा दाखवता?' },
      a: { en: 'With numbers people care about: how many customers, how many orders, how much money and whether it is growing. "38 paid orders are stuck since 12 October" gets a faster decision than "shipping has a problem". I keep facts separate from guesses.', mr: 'लोकांना महत्त्वाच्या आकड्यांनी: किती customers, किती orders, किती पैसे आणि ते वाढतंय का. "12 ऑक्टोबरपासून 38 paid orders अडकल्या" यावर "shipping मध्ये प्रश्न आहे" पेक्षा लवकर निर्णय होतो. वस्तुस्थिती आणि अंदाज वेगळे ठेवायचे.' },
    },
  ],
  'b2-1': [
    {
      q: { en: 'What is NULL? Is it the same as zero or an empty string?', mr: 'NULL म्हणजे काय? ते शून्य किंवा रिकाम्या string सारखंच आहे का?' },
      a: { en: "NULL means the value is unknown or missing. Zero is a real number and '' is real text of length zero. A discount of 0 means no discount; a NULL discount means nobody recorded one. Oracle is an exception: it treats an empty string as NULL.", mr: "NULL म्हणजे value माहीत नाही किंवा नाही. शून्य ही खरी संख्या आणि '' हा शून्य लांबीचा खरा text. Discount 0 म्हणजे सूट नाही; NULL म्हणजे कोणी नोंदवलीच नाही. Oracle अपवाद आहे: तिथे रिकामी string NULL मानली जाते." },
    },
    {
      q: { en: 'Why does WHERE phone = NULL return nothing?', mr: 'WHERE phone = NULL काहीच का देत नाही?' },
      a: { en: 'Comparing anything with NULL gives unknown, not true, and WHERE keeps only rows that are true. Even NULL = NULL is unknown. The right way is WHERE phone IS NULL.', mr: 'NULL शी कशाचीही तुलना केली की उत्तर unknown येतं, true नाही, आणि WHERE फक्त true असलेल्या rows ठेवतं. NULL = NULL सुद्धा unknown असतं. योग्य पद्धत: WHERE phone IS NULL.' },
    },
    {
      q: { en: 'What does COALESCE do?', mr: 'COALESCE काय करतं?' },
      a: { en: "It returns the first value that is not NULL. COALESCE(phone, alt_phone, 'NO CONTACT') uses the phone, then the other number, then the text. It is useful in reports and before calculations, because 100 + NULL is NULL.", mr: "ते पहिली NULL नसलेली value देतं. COALESCE(phone, alt_phone, 'NO CONTACT') आधी phone, मग दुसरा number, मग तो text वापरतं. Reports मध्ये आणि हिशोबाआधी उपयोगी, कारण 100 + NULL म्हणजे NULL." },
    },
    {
      q: { en: 'What test cases would you write for an optional field?', mr: 'ऐच्छिक (optional) field साठी कोणते test cases लिहाल?' },
      a: { en: 'Save it filled, save it empty, and save only spaces, then check what is stored each time: NULL, an empty string or spaces. After that I look at the screens, exports and calculations that use it, because they may show "null" or give a wrong total.', mr: 'भरून save, रिकामं save आणि फक्त spaces देऊन save, आणि प्रत्येक वेळी काय साठवलं ते पाहायचं: NULL, रिकामी string की spaces. मग ते वापरणारे screens, exports आणि हिशोब पाहायचे, कारण तिथे "null" दिसू शकतं किंवा बेरीज चुकू शकते.' },
    },
  ],
  'b2-2': [
    {
      q: { en: 'Does BETWEEN include the end values?', mr: 'BETWEEN मध्ये शेवटच्या values धरल्या जातात का?' },
      a: { en: "Yes, both ends. BETWEEN 100 AND 200 includes 100 and 200. Be careful with timestamps: BETWEEN '2026-10-01' AND '2026-10-31' stops at midnight at the start of the 31st. For timestamps I use >= the first day and < the first day of the next month.", mr: "हो, दोन्ही टोकं. BETWEEN 100 AND 200 मध्ये 100 आणि 200 येतात. Timestamp असेल तर जपून: BETWEEN '2026-10-01' AND '2026-10-31' हे 31 तारखेच्या सुरुवातीलाच, मध्यरात्री थांबतं. तिथे >= पहिला दिवस आणि < पुढच्या महिन्याचा पहिला दिवस वापरायचं." },
    },
    {
      q: { en: 'What do % and _ mean in LIKE?', mr: 'LIKE मध्ये % आणि _ चा अर्थ काय?' },
      a: { en: "% matches any number of characters, including none. _ matches exactly one. 'S%' finds text starting with S, and '_a%' finds text whose second letter is a. In Postgres LIKE is case-sensitive, and ILIKE ignores case.", mr: "% म्हणजे कितीही अक्षरं, शून्यही चालेल. _ म्हणजे नेमकं एक. 'S%' हे S ने सुरू होणारं, आणि '_a%' हे दुसरं अक्षर a असलेलं शोधतं. Postgres मध्ये LIKE मोठी-लहान अक्षरं वेगळी मानतं, ILIKE मानत नाही." },
    },
    {
      q: { en: 'What happens with NOT IN when the list contains a NULL?', mr: 'NOT IN च्या यादीत NULL असेल तर काय होतं?' },
      a: { en: 'The query returns no rows. The comparison with NULL is unknown, so the database can never say a value is definitely not in the list. With subqueries I use NOT EXISTS, or filter out the NULLs inside the subquery.', mr: 'Query एकही row देत नाही. NULL शी तुलना unknown असल्यामुळे value यादीत नक्की नाही असं database कधीच म्हणू शकत नाही. Subquery असेल तर NOT EXISTS वापरायचं, किंवा subquery मध्येच NULL काढून टाकायचे.' },
    },
    {
      q: { en: 'How would you find email addresses with an invalid format?', mr: 'चुकीच्या format चे email addresses कसे शोधाल?' },
      a: { en: "A quick check is WHERE email NOT LIKE '%_@_%._%', which finds values without text before the @, or without a dot after it. LIKE cannot fully validate an email, so I also check spaces and NULLs separately. A regular expression is stricter.", mr: "पटकन तपासायला WHERE email NOT LIKE '%_@_%._%', म्हणजे @ आधी मजकूर नसलेले किंवा @ नंतर dot नसलेले सापडतात. LIKE email पूर्णपणे तपासू शकत नाही, म्हणून spaces आणि NULL वेगळे तपासायचे. Regular expression जास्त काटेकोर असतं." },
    },
  ],
  'b2-3': [
    {
      q: { en: 'What is a CASE expression used for?', mr: 'CASE expression कशासाठी वापरतात?' },
      a: { en: 'It is if-then-else inside a query. It can turn an amount into a label such as LOW, MEDIUM or HIGH. It can be used in SELECT, ORDER BY, GROUP BY and inside aggregates.', mr: 'Query मधलं if-then-else. रकमेवरून LOW, MEDIUM किंवा HIGH सारखं label देता येतं. SELECT, ORDER BY, GROUP BY आणि aggregates च्या आतही ते वापरता येतं.' },
    },
    {
      q: { en: 'What happens if no WHEN matches and there is no ELSE?', mr: 'एकही WHEN जुळलं नाही आणि ELSE नसेल तर काय होतं?' },
      a: { en: "The result is NULL. That can hide unexpected data, so I prefer an ELSE with a visible label such as 'UNKNOWN'. Then a new, unplanned value shows up in the report at once.", mr: "उत्तर NULL येतं. त्यामुळे अनपेक्षित data लपू शकतो, म्हणून 'UNKNOWN' सारखं दिसणारं label असलेलं ELSE बरं. मग नवीन, न ठरवलेली value report मध्ये लगेच दिसते." },
    },
    {
      q: { en: 'How do you count paid and cancelled orders in one row?', mr: 'Paid आणि cancelled orders एकाच row मध्ये कसे मोजाल?' },
      a: { en: "Use conditional aggregation: SUM(CASE WHEN status = 'PAID' THEN 1 ELSE 0 END) AS paid, and the same for CANCELLED. Postgres also has COUNT(*) FILTER (WHERE status = 'PAID').", mr: "Conditional aggregation वापरायचं: SUM(CASE WHEN status = 'PAID' THEN 1 ELSE 0 END) AS paid, आणि CANCELLED साठी तसंच. Postgres मध्ये COUNT(*) FILTER (WHERE status = 'PAID') ही चालतं." },
    },
    {
      q: { en: 'Does the order of WHEN conditions matter?', mr: 'WHEN अटींचा क्रम महत्त्वाचा असतो का?' },
      a: { en: 'Yes. The first true condition wins. If WHEN marks >= 60 comes before WHEN marks >= 75, a student with 80 is labelled first class, not distinction. I put the strictest condition first and test the values exactly on each limit.', mr: 'हो. पहिली खरी ठरणारी अट जिंकते. WHEN marks >= 60 हे WHEN marks >= 75 च्या आधी असेल तर 80 गुणांना distinction ऐवजी first class मिळतो. सर्वात कडक अट आधी लिहायची आणि प्रत्येक सीमेवरच्या values तपासायच्या.' },
    },
  ],
  'b2-8': [
    {
      q: { en: 'How do you compare text when capital letters and spaces differ?', mr: 'मोठी-लहान अक्षरं आणि spaces वेगळ्या असताना text ची तुलना कशी करता?' },
      a: { en: "Clean both sides the same way: WHERE LOWER(TRIM(email)) = LOWER(TRIM('Asha@Mail.com ')). TRIM removes spaces only at the ends, not in the middle. A function on a column may stop a normal index being used, so for big tables teams add an index on the expression.", mr: "दोन्ही बाजू सारख्याच पद्धतीने साफ करायच्या: WHERE LOWER(TRIM(email)) = LOWER(TRIM('Asha@Mail.com ')). TRIM फक्त टोकांच्या spaces काढतं, मधल्या नाही. Column वर function लावलं की साधा index कदाचित वापरला जात नाही, म्हणून मोठ्या tables साठी expression वर index करतात." },
    },
    {
      q: { en: 'What is the difference between CONCAT and || in Postgres?', mr: 'Postgres मध्ये CONCAT आणि || यात काय फरक आहे?' },
      a: { en: "Both join text, but they treat NULL differently. 'Hi ' || NULL gives NULL, while CONCAT('Hi ', NULL) gives 'Hi '. This matters for names where the middle name is optional.", mr: "दोन्ही text जोडतात, पण NULL वेगळ्या पद्धतीने हाताळतात. 'Hi ' || NULL हे NULL देतं, तर CONCAT('Hi ', NULL) हे 'Hi ' देतं. Middle name ऐच्छिक असलेल्या नावांमध्ये हे महत्त्वाचं." },
    },
    {
      q: { en: 'How would you get the domain from an email address in SQL?', mr: 'SQL ने email address मधला domain कसा काढाल?' },
      a: { en: "In Postgres, SPLIT_PART(email, '@', 2). In MySQL, SUBSTRING_INDEX(email, '@', -1). Then I can group by the domain and count. An empty result shows an address without an @, which is a data problem.", mr: "Postgres मध्ये SPLIT_PART(email, '@', 2). MySQL मध्ये SUBSTRING_INDEX(email, '@', -1). मग domain नुसार गट करून मोजता येतं. Postgres मध्ये रिकामं उत्तर आलं तर त्या address मध्ये @ नाही, म्हणजे data चा प्रश्न." },
    },
    {
      q: { en: 'Does UPPER() in a SELECT change the stored data?', mr: 'SELECT मधलं UPPER() साठवलेला data बदलतं का?' },
      a: { en: 'No, it changes only the result. To change the stored value you need UPDATE ... SET currency = UPPER(currency). For a tester the better question is why the bad format was accepted, so I would also ask for validation where the data enters.', mr: 'नाही, फक्त निकाल बदलतो. साठवलेली value बदलायला UPDATE ... SET currency = UPPER(currency) लागतं. Tester साठी जास्त चांगला प्रश्न म्हणजे चुकीचं format स्वीकारलंच का, म्हणून data जिथे येतो तिथे validation हवं असंही सांगायचं.' },
    },
  ],
  'b2-9': [
    {
      q: { en: 'How do you find records from the last 30 days?', mr: 'मागच्या 30 दिवसांतल्या नोंदी कशा शोधाल?' },
      a: { en: "In Postgres: WHERE order_date >= CURRENT_DATE - INTERVAL '30 days'. I avoid typing today's date, so the query keeps working tomorrow. I also ask whether today counts, because that is a boundary.", mr: "Postgres मध्ये: WHERE order_date >= CURRENT_DATE - INTERVAL '30 days'. आजची तारीख हाताने लिहायची नाही, म्हणजे query उद्याही चालते. आजचा दिवस मोजायचा का हेही विचारायचं, कारण ती सीमा आहे." },
    },
    {
      q: { en: 'Why is grouping by EXTRACT(MONTH ...) risky?', mr: 'EXTRACT(MONTH ...) नुसार गट करणं धोकादायक का आहे?' },
      a: { en: "It returns only the month number, so October 2025 and October 2026 land in one group. DATE_TRUNC('month', order_date) keeps the year. With one year of data the bug is invisible, so test with data from two years.", mr: "ते फक्त महिन्याचा number देतं, म्हणून October 2025 आणि October 2026 एकाच गटात येतात. DATE_TRUNC('month', order_date) वर्षही ठेवतं. एकाच वर्षाच्या data मध्ये हा bug दिसत नाही, म्हणून दोन वर्षांचा data घेऊन तपासायचं." },
    },
    {
      q: { en: 'Which date values would you use to test a date feature?', mr: 'Date feature तपासायला कोणत्या तारखा वापराल?' },
      a: { en: 'Month ends, 29 February in a leap year, 28 February in a normal year, 31 December to 1 January, today, and a past and a future date. I also check day-month confusion: 03/04 can mean 3 April or 4 March.', mr: 'महिन्याचे शेवट, leap year मधला 29 फेब्रुवारी, साध्या वर्षातला 28 फेब्रुवारी, 31 डिसेंबर ते 1 जानेवारी, आज, आणि एक मागची व एक पुढची तारीख. दिवस-महिना गोंधळही: 03/04 म्हणजे 3 एप्रिल किंवा 4 मार्च.' },
    },
    {
      q: { en: "A record created at 1 am in India shows yesterday's date. What could be wrong?", mr: 'भारतात रात्री 1 वाजता तयार झालेली नोंद कालची तारीख दाखवते. काय चुकलं असेल?' },
      a: { en: 'Most likely a time zone problem. The server stores UTC, which is 5 hours 30 minutes behind India, so 1 am in India is 7:30 pm the day before in UTC. Storing UTC is fine, but the screen or report must convert it. Reports per day need the same care.', mr: 'बहुधा time zone चा प्रश्न. Server UTC मध्ये साठवतो, जे भारताच्या 5 तास 30 मिनिटं मागे असतं, म्हणून भारतातले रात्री 1 म्हणजे UTC मध्ये आदल्या दिवशी संध्याकाळी 7:30. UTC साठवणं ठीक, पण screen किंवा report ने ते बदलून दाखवायला हवं. दिवसानुसार reports मध्येही हीच काळजी.' },
    },
  ],
  'b2-4': [
    {
      q: { en: 'What is a subquery? Where can you use one?', mr: 'Subquery म्हणजे काय? ती कुठे वापरता येते?' },
      a: { en: 'It is a SELECT inside another statement. In WHERE it can supply a value or a list, in FROM it acts like a table, and in SELECT it can supply one value per row. Example: orders above the average total.', mr: 'दुसऱ्या statement च्या आतलं SELECT. WHERE मध्ये ती एक value किंवा यादी देते, FROM मध्ये table सारखी वागते, आणि SELECT मध्ये प्रत्येक row साठी एक value देते. उदा. सरासरीपेक्षा मोठ्या orders.' },
    },
    {
      q: { en: 'What is a correlated subquery?', mr: 'Correlated subquery म्हणजे काय?' },
      a: { en: 'It refers to the current row of the outer query, so logically it is evaluated once per outer row. Example: orders larger than the average for that same customer. It can be slow on large tables, and a window function or a join is often faster.', mr: 'ती बाहेरच्या query च्या चालू row चा वापर करते, म्हणून तर्कानुसार प्रत्येक बाहेरच्या row साठी एकदा चालते. उदा. त्याच customer च्या सरासरीपेक्षा मोठ्या orders. मोठ्या tables वर ती मंद होऊ शकते, आणि window function किंवा join अनेकदा जलद असतं.' },
    },
    {
      q: { en: 'What is the difference between IN and EXISTS?', mr: 'IN आणि EXISTS यात काय फरक आहे?' },
      a: { en: 'IN compares a value with a list. EXISTS asks whether the subquery returns at least one row, and it can stop at the first match. Modern databases often run them equally fast. The bigger difference is in the negative form, where NOT EXISTS is safe with NULLs.', mr: 'IN एक value यादीशी ताडतं. EXISTS विचारतं की subquery किमान एक row देते का, आणि पहिल्या जुळणीवर थांबू शकतं. आधुनिक databases दोन्ही अनेकदा सारख्याच वेगाने चालवतात. मोठा फरक नकारात्मक रूपात: NOT EXISTS हे NULL सोबत सुरक्षित असतं.' },
    },
    {
      q: { en: 'You see "more than one row returned by a subquery used as an expression". What happened?', mr: '"more than one row returned by a subquery used as an expression" दिसलं. काय झालं?' },
      a: { en: 'I used = with a subquery that returned several rows. If many answers are valid I use IN. If only one is expected, I look at why there are more, because that may be a real duplicate in the data. Adding LIMIT 1 just hides it.', mr: 'अनेक rows देणाऱ्या subquery सोबत = वापरलं. अनेक उत्तरं चालत असतील तर IN वापरायचं. एकच अपेक्षित असेल तर जास्त का आली ते पाहायचं, कारण data मध्ये खरा duplicate असू शकतो. LIMIT 1 घातलं तर तो फक्त लपतो.' },
    },
  ],
  'b2-10': [
    {
      q: { en: 'Explain the types of joins.', mr: 'Joins चे प्रकार समजावून सांगा.' },
      a: { en: 'INNER keeps matches only. LEFT keeps all left rows, RIGHT keeps all right rows, and FULL keeps everything from both sides, with NULL where there is no partner. CROSS JOIN pairs every row with every row, so 10 by 10 rows gives 100.', mr: 'INNER फक्त जुळलेल्या rows ठेवतं. LEFT डावीकडच्या सगळ्या, RIGHT उजवीकडच्या सगळ्या, आणि FULL दोन्हीकडच्या सगळ्या ठेवतं, जोडीदार नसेल तिथे NULL. CROSS JOIN प्रत्येक row ची प्रत्येक row शी जोडी लावतं, म्हणून 10 आणि 10 rows च्या 100 होतात.' },
    },
    {
      q: { en: 'What is a self join? Give a real example.', mr: 'Self join म्हणजे काय? खरं उदाहरण द्या.' },
      a: { en: 'It joins a table to itself using two aliases. The classic example is employees and managers in one table: FROM employees e LEFT JOIN employees m ON e.manager_id = m.id shows each person with their manager. LEFT keeps the top boss, who has no manager.', mr: 'दोन alias वापरून table ला स्वतःशीच जोडणं. नेहमीचं उदाहरण म्हणजे एकाच table मधले employees आणि managers: FROM employees e LEFT JOIN employees m ON e.manager_id = m.id प्रत्येकासोबत त्याचा manager दाखवतं. Manager नसलेला सर्वात वरचा boss LEFT मुळे राहतो.' },
    },
    {
      q: { en: 'How do you compare data between two systems after a migration?', mr: 'Migration नंतर दोन systems मधला data कसा ताडता?' },
      a: { en: 'Start with row counts and sums. Then FULL JOIN on the key: a NULL on the left means an extra record, and a NULL on the right means a missing one. For rows on both sides I compare the important columns, using IS DISTINCT FROM in Postgres so NULLs are compared properly.', mr: 'आधी row counts आणि बेरजा. मग key वर FULL JOIN: डावीकडे NULL म्हणजे जास्तीची नोंद, उजवीकडे NULL म्हणजे गहाळ नोंद. दोन्हीकडे असलेल्या rows चे महत्त्वाचे columns ताडायचे; Postgres मध्ये IS DISTINCT FROM वापरलं की NULL नीट ताडले जातात.' },
    },
    {
      q: { en: 'When you join four tables, how do you make sure the result is right?', mr: 'चार tables जोडताना निकाल बरोबर आहे याची खात्री कशी करता?' },
      a: { en: 'I add one join at a time and check the row count after each. If the count jumps, that join matches many rows. If it drops, an INNER JOIN is losing rows. Then I pick one order and check it by hand.', mr: 'एका वेळी एकच join जोडून प्रत्येकानंतर row count पाहायचा. संख्या अचानक वाढली तर त्या join मध्ये अनेक rows जुळतात. कमी झाली तर INNER JOIN मुळे rows जातायत. मग एक order घेऊन हाताने तपासायची.' },
    },
  ],
  'b2-5': [
    {
      q: { en: 'What are database constraints? Name them.', mr: 'Database constraints म्हणजे काय? नावं सांगा.' },
      a: { en: 'They are rules the database enforces on every write: PRIMARY KEY, FOREIGN KEY, UNIQUE, NOT NULL and CHECK. They protect the data even when the application has a bug or someone inserts rows with a script.', mr: 'प्रत्येक write वर database पाळायला लावतो ते नियम: PRIMARY KEY, FOREIGN KEY, UNIQUE, NOT NULL आणि CHECK. Application मध्ये bug असला किंवा कोणी script ने rows घातल्या तरी ते data जपतात.' },
    },
    {
      q: { en: 'What is the difference between PRIMARY KEY and UNIQUE?', mr: 'PRIMARY KEY आणि UNIQUE यात काय फरक आहे?' },
      a: { en: 'A table has one primary key, and it cannot be NULL. A table can have many UNIQUE constraints, and most databases allow NULL in them. In Postgres several NULLs are allowed by default, because one unknown value is not equal to another.', mr: 'Table ला एकच primary key असते आणि ती NULL नसते. UNIQUE constraints अनेक असू शकतात, आणि बहुतेक databases त्यात NULL चालवतात. Postgres मध्ये default अनेक NULL चालतात, कारण एक unknown value दुसऱ्या unknown शी समान मानली जात नाही.' },
    },
    {
      q: { en: 'What is an orphan record, and how does it happen?', mr: 'Orphan record म्हणजे काय, आणि ती कशी तयार होते?' },
      a: { en: 'A child row whose parent does not exist, such as an order for a customer id that is not in customers. It happens when there is no foreign key and the parent is deleted, or when files are loaded in the wrong order. LEFT JOIN with IS NULL finds them.', mr: 'जिचा parent अस्तित्वातच नाही अशी child row, उदा. customers मध्ये नसलेल्या customer id ची order. Foreign key नसताना parent delete झाला किंवा files चुकीच्या क्रमाने load झाल्या की असं होतं. LEFT JOIN आणि IS NULL ने त्या सापडतात.' },
    },
    {
      q: { en: 'How would you test that a UNIQUE rule on email really works?', mr: 'Email वरचा UNIQUE नियम खरंच चालतो हे कसं तपासाल?' },
      a: { en: 'Register the same email twice and expect a clear message, not a server error. Then try it with different capitals and extra spaces. I also send two requests at the same moment, because a check only in the application can let both through while a database constraint will not.', mr: 'तोच email दोनदा register करून server error नाही तर स्पष्ट message यायला हवा. मग वेगळी मोठी अक्षरं आणि जास्तीच्या spaces देऊन पाहायचं. दोन requests एकाच क्षणी पाठवूनही पाहायचं, कारण फक्त application मधली तपासणी दोन्ही जाऊ देऊ शकते, database constraint नाही.' },
    },
  ],
  'b2-11': [
    {
      q: { en: 'What is the difference between DELETE, TRUNCATE and DROP?', mr: 'DELETE, TRUNCATE आणि DROP यात काय फरक आहे?' },
      a: { en: 'DELETE removes the rows that match a WHERE. TRUNCATE empties the whole table quickly and has no WHERE. DROP removes the table itself. In Postgres all three can be rolled back inside a transaction, but in MySQL and Oracle TRUNCATE and DROP commit immediately.', mr: 'DELETE हे WHERE मध्ये बसणाऱ्या rows काढतं. TRUNCATE संपूर्ण table पटकन रिकामं करतं, त्यात WHERE नसतं. DROP table च काढून टाकतं. Postgres मध्ये तिन्ही transaction मध्ये rollback होऊ शकतात, पण MySQL आणि Oracle मध्ये TRUNCATE आणि DROP लगेच commit होतात.' },
    },
    {
      q: { en: 'What is a view, and why would a team use one?', mr: 'View म्हणजे काय, आणि team तो का वापरते?' },
      a: { en: 'A view is a saved SELECT that you query like a table. It hides a complicated join behind a simple name and can limit which columns people see. A normal view stores no data, so it is always current. A materialized view stores the result and must be refreshed.', mr: 'View म्हणजे table सारखा वापरता येणारा, जपून ठेवलेला SELECT. तो गुंतागुंतीचा join सोप्या नावामागे ठेवतो आणि कोणते columns दिसावेत हे मर्यादित करू शकतो. साधा view data साठवत नाही, म्हणून नेहमी ताजा असतो. Materialized view निकाल साठवतो आणि तो refresh करावा लागतो.' },
    },
    {
      q: { en: 'Which data type should a money column use, and why?', mr: 'पैशांच्या column साठी कोणता data type वापरायचा, आणि का?' },
      a: { en: 'NUMERIC or DECIMAL with fixed decimals, such as NUMERIC(10,2). FLOAT stores approximate values, so many small additions can end up a paisa wrong. Another accepted way is to store whole paise as an integer.', mr: 'NUMERIC किंवा DECIMAL, ठराविक decimals सह, जसं NUMERIC(10,2). FLOAT अंदाजे value साठवतं, म्हणून अनेक छोट्या बेरजांनंतर एखाद्या पैशाचा फरक येऊ शकतो. दुसरी मान्य पद्धत म्हणजे पूर्ण पैसे integer म्हणून साठवणं.' },
    },
    {
      q: { en: 'A release adds a new column to a table. What do you test?', mr: 'Release मध्ये table ला नवीन column जोडला. काय तपासाल?' },
      a: { en: 'The type, length, default and NULL rule against the design, using information_schema or the table description. Then what old rows contain, since they existed before the column. Finally old features, exports and reports that read the table, and whether the change can be rolled back.', mr: 'Design प्रमाणे type, length, default आणि NULL चा नियम, information_schema किंवा table description वरून. मग जुन्या rows मध्ये काय आहे, कारण त्या column च्या आधीच्या आहेत. शेवटी ते table वाचणारी जुनी features, exports आणि reports, आणि बदल मागे घेता येतो का.' },
    },
  ],
  'b2-6': [
    {
      q: { en: 'What is a transaction? Explain with an example.', mr: 'Transaction म्हणजे काय? उदाहरण देऊन सांगा.' },
      a: { en: 'It is a group of changes that succeed together or fail together. In a bank transfer, taking 500 from one account and adding it to another must both happen. If the second step fails, ROLLBACK undoes the first.', mr: 'एकत्र यशस्वी होणाऱ्या किंवा एकत्र रद्द होणाऱ्या बदलांचा गट. Bank transfer मध्ये एका account मधून 500 काढणं आणि दुसऱ्यात जमा करणं दोन्ही व्हायला हवं. दुसरी पायरी फसली तर ROLLBACK पहिली मागे घेतं.' },
    },
    {
      q: { en: 'What are the ACID properties?', mr: 'ACID properties कोणत्या?' },
      a: { en: 'Atomicity: all or nothing. Consistency: the data still follows its rules afterwards. Isolation: transactions running together do not disturb each other. Durability: once committed, the change survives a crash.', mr: 'Atomicity: सगळं किंवा काहीच नाही. Consistency: नंतरही data त्याचे नियम पाळतो. Isolation: एकत्र चालणारी transactions एकमेकांना त्रास देत नाहीत. Durability: commit झाल्यावर crash झाला तरी बदल टिकतो.' },
    },
    {
      q: { en: 'How do you run an UPDATE safely?', mr: 'UPDATE सुरक्षितपणे कसं चालवता?' },
      a: { en: 'First run a SELECT with the same WHERE and check the rows and the count. Then BEGIN, run the UPDATE, and compare the number of rows changed. If it is right, COMMIT, otherwise ROLLBACK. I never do this directly on production without approval.', mr: 'आधी तेच WHERE घेऊन SELECT चालवून rows आणि संख्या पाहायची. मग BEGIN, UPDATE, आणि किती rows बदलल्या ते ताडायचं. बरोबर असेल तर COMMIT, नाहीतर ROLLBACK. परवानगीशिवाय थेट production वर कधीच नाही.' },
    },
    {
      q: { en: 'Someone ran DELETE without a WHERE clause. What happens and what can be done?', mr: 'कोणीतरी WHERE शिवाय DELETE चालवलं. काय होतं आणि काय करता येतं?' },
      a: { en: 'Every row in the table is deleted. If it was inside an open transaction, ROLLBACK brings the rows back. If it was committed, the team must restore from a backup. That is why access to production is limited and changes are reviewed.', mr: 'Table मधली प्रत्येक row जाते. Transaction उघडं असेल तर ROLLBACK ने rows परत येतात. Commit झालं असेल तर backup वरून परत आणावं लागतं. म्हणूनच production चा access मर्यादित ठेवतात आणि बदल review करतात.' },
    },
  ],
  'b2-7': [
    {
      q: { en: 'What are the main dimensions of data quality?', mr: 'Data quality ची मुख्य परिमाणं कोणती?' },
      a: { en: 'Completeness, validity, uniqueness, consistency, accuracy and timeliness. For a customer feed that means: is the email filled, is the format right, is each customer present once, does it agree with the other system, is it true, and did it arrive on time.', mr: 'Completeness, validity, uniqueness, consistency, accuracy आणि timeliness. Customer feed साठी: email भरलाय का, format बरोबर आहे का, प्रत्येक customer एकदाच आहे का, दुसऱ्या system शी जुळतं का, ते खरं आहे का, आणि वेळेवर आलं का.' },
    },
    {
      q: { en: 'A partner sends a daily file. How do you test it before it is loaded?', mr: 'Partner रोज एक file पाठवतो. ती load करण्याआधी कशी तपासाल?' },
      a: { en: 'Check the file first: name, columns, row count and that it is not empty. Load it into a staging table, then run checks for NULLs, duplicates, bad formats, values out of range and unknown ids. Only clean rows go to the real tables, and rejected rows go back with a reason.', mr: 'आधी file: नाव, columns, row count आणि ती रिकामी नाही ना. मग staging table मध्ये load करून NULL, duplicates, चुकीचे formats, मर्यादेबाहेरच्या values आणि अनोळखी ids तपासायचे. फक्त स्वच्छ rows खऱ्या tables मध्ये, आणि नाकारलेल्या rows कारणासह परत.' },
    },
    {
      q: { en: 'What is a staging table?', mr: 'Staging table म्हणजे काय?' },
      a: { en: 'A temporary landing place where raw data is loaded as it is, with few rules. You check and clean it there, so bad rows never touch the real tables. If something goes wrong, you empty the staging table and load again.', mr: 'कच्चा data जसा आहे तसा, फार नियम न लावता उतरवण्याची तात्पुरती जागा. तिथेच तपासून साफ करतात, म्हणून वाईट rows खऱ्या tables ना लागत नाहीत. काही चुकलं तर staging table रिकामं करून पुन्हा load करायचं.' },
    },
    {
      q: { en: 'How would you automate data quality checks?', mr: 'Data quality checks automate कसे कराल?' },
      a: { en: 'Write each check as a query that returns only the bad rows, so zero rows means pass. A scheduled job runs them after every load and sends an alert when a check fails. Tools such as dbt tests and Great Expectations work on the same idea.', mr: 'प्रत्येक check फक्त चुकीच्या rows देणारी query म्हणून लिहायचा, म्हणजे शून्य rows म्हणजे pass. प्रत्येक load नंतर scheduled job ते चालवतो आणि fail झालं की alert पाठवतो. dbt tests आणि Great Expectations सारखी tools याच कल्पनेवर चालतात.' },
    },
    {
      q: { en: 'Ten rows out of a million are bad. Do you stop the load?', mr: 'दहा लाखांपैकी दहा rows वाईट आहेत. Load थांबवाल का?' },
      a: { en: 'It depends on the agreed rule and the kind of error. Usually bad rows go to a reject table, the rest load, and someone is told. If the failure rate passes a limit, or the error affects money or everything at once, like a missing column, the whole load should stop.', mr: 'ठरलेल्या नियमावर आणि चुकीच्या प्रकारावर अवलंबून. सहसा वाईट rows reject table मध्ये जातात, बाकी load होतात आणि संबंधितांना कळवतात. चुकांचं प्रमाण मर्यादेबाहेर गेलं, किंवा चूक पैशांची वा सगळ्यांनाच लागू असेल, जसं column च गहाळ, तर पूर्ण load थांबायला हवा.' },
    },
  ],
  'c3-1': [
    {
      q: { en: 'What is a CTE, and how is it different from a subquery?', mr: 'CTE म्हणजे काय, आणि तो subquery पेक्षा कसा वेगळा?' },
      a: { en: 'A CTE is a named result defined with WITH at the top of a query. It does the same job as a subquery in FROM, but you read it top to bottom and can use it more than once in the same query. It exists only for that one statement.', mr: 'CTE म्हणजे query च्या सुरुवातीला WITH ने नाव दिलेला निकाल. FROM मधल्या subquery सारखंच काम, पण वरून खाली वाचता येतो आणि त्याच query मध्ये अनेकदा वापरता येतो. तो फक्त त्या एका statement पुरता असतो.' },
    },
    {
      q: { en: 'What is the difference between a CTE, a temporary table and a view?', mr: 'CTE, temporary table आणि view यात काय फरक आहे?' },
      a: { en: 'A CTE lives for one query. A temporary table really stores data and lasts until the session ends, so many queries can use it and it can have an index. A view is a saved query that stays in the database for everyone.', mr: 'CTE एका query पुरता असतो. Temporary table खरंच data साठवतं आणि session संपेपर्यंत राहतं, म्हणून अनेक queries ते वापरू शकतात आणि त्यावर index ही करता येतो. View म्हणजे सगळ्यांसाठी database मध्ये राहणारी जपून ठेवलेली query.' },
    },
    {
      q: { en: 'What is a recursive CTE used for?', mr: 'Recursive CTE कशासाठी वापरतात?' },
      a: { en: 'For data that points to itself, such as an organisation chart, categories with subcategories, or a list of dates. It has a starting query and a second part that refers to the CTE itself, and it repeats until no new rows appear. A loop in the data can make it run forever.', mr: 'स्वतःकडेच बोट दाखवणाऱ्या data साठी, जसं organisation chart, category आणि subcategory, किंवा तारखांची यादी. त्यात सुरुवातीची query आणि CTE लाच वापरणारा दुसरा भाग असतो, आणि नवीन rows येणं थांबेपर्यंत तो पुन्हा चालतो. Data मध्ये loop असेल तर तो कधीच थांबणार नाही.' },
    },
    {
      q: { en: 'You are given a 100-line query that returns a wrong total. How do you debug it?', mr: 'चुकीची बेरीज देणारी 100 ओळींची query दिली. ती कशी debug कराल?' },
      a: { en: 'I run the innermost step first and check its row count and a few rows by hand, then move outwards one step at a time. The step where the number first goes wrong holds the bug. Often it is a join that multiplies rows. Rewriting it as CTEs makes this much easier.', mr: 'सर्वात आतली पायरी आधी चालवून तिचा row count आणि काही rows हाताने तपासायच्या, मग एकेक पायरी बाहेर जायचं. आकडा पहिल्यांदा जिथे चुकतो तिथेच bug. अनेकदा rows वाढवणारा join असतो. CTE मध्ये लिहिलं की हे खूप सोपं होतं.' },
    },
  ],
  'c3-2': [
    {
      q: { en: 'What is the difference between ROW_NUMBER, RANK and DENSE_RANK?', mr: 'ROW_NUMBER, RANK आणि DENSE_RANK यात काय फरक आहे?' },
      a: { en: 'They differ only on ties. For marks 90, 90, 80: ROW_NUMBER gives 1, 2, 3, RANK gives 1, 1, 3 and DENSE_RANK gives 1, 1, 2. With ROW_NUMBER the order between tied rows is not fixed unless I add another sort column.', mr: 'फरक फक्त बरोबरी असताना. 90, 90, 80 या गुणांना ROW_NUMBER 1, 2, 3 देतं, RANK 1, 1, 3 आणि DENSE_RANK 1, 1, 2. आणखी एक sort column दिला नाही तर बरोबरी असलेल्या rows चा ROW_NUMBER मधला क्रम ठरलेला नसतो.' },
    },
    {
      q: { en: 'How is a window function different from GROUP BY?', mr: 'Window function हे GROUP BY पेक्षा कसं वेगळं आहे?' },
      a: { en: 'GROUP BY collapses rows, so you get one per group. A window function keeps every row and adds a calculated column beside it. So I can show each transaction together with the total for its account.', mr: 'GROUP BY rows एकत्र करतं, म्हणून प्रत्येक गटाची एकच मिळते. Window function प्रत्येक row ठेवून तिच्या शेजारी काढलेला column जोडतं. म्हणून प्रत्येक transaction सोबत त्या account ची बेरीज दाखवता येते.' },
    },
    {
      q: { en: 'How do you get the latest order for each customer?', mr: 'प्रत्येक customer ची सर्वात ताजी order कशी मिळवाल?' },
      a: { en: 'Number the orders per customer, newest first: ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, id DESC). Put that in a CTE and keep rows where the number is 1. The outer query is needed because WHERE cannot use a window function directly.', mr: 'प्रत्येक customer च्या orders ना नवीन आधी असे number द्यायचे: ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, id DESC). ते CTE मध्ये ठेवून number 1 असलेल्या rows घ्यायच्या. WHERE मध्ये window function थेट चालत नाही, म्हणून बाहेरची query लागते.' },
    },
    {
      q: { en: 'How do you delete duplicate rows but keep one?', mr: 'Duplicate rows delete करून एक कशी ठेवाल?' },
      a: { en: 'Give each copy a number with ROW_NUMBER() OVER (PARTITION BY the duplicate columns ORDER BY id), then delete the rows whose number is above 1. I select those rows first, run it in a transaction, and then add a unique constraint so it cannot happen again.', mr: 'ROW_NUMBER() OVER (PARTITION BY duplicate ठरवणारे columns ORDER BY id) ने प्रत्येक प्रतीला number द्यायचा, मग 1 पेक्षा मोठा number असलेल्या rows delete करायच्या. आधी त्या SELECT करून पाहायच्या, transaction मध्ये चालवायचं, आणि मग पुन्हा होऊ नये म्हणून unique constraint लावायचा.' },
    },
  ],
  'c3-3': [
    {
      q: { en: 'What do LAG and LEAD do?', mr: 'LAG आणि LEAD काय करतात?' },
      a: { en: 'LAG reads a value from an earlier row and LEAD from a later row, in the order given in OVER. With them I can compare each month with the previous one without a self join.', mr: 'OVER मध्ये दिलेल्या क्रमाने LAG आधीच्या row ची value वाचतं आणि LEAD नंतरच्या row ची. त्यामुळे self join न करता प्रत्येक महिना आधीच्या महिन्याशी ताडता येतो.' },
    },
    {
      q: { en: 'How would you calculate month-over-month growth in SQL?', mr: 'SQL मध्ये महिन्यागणिक वाढ (growth) कशी काढाल?' },
      a: { en: 'First total the sales per month. Then use LAG(total) OVER (ORDER BY month) to get the previous month, and calculate (total - previous) * 100.0 / previous. NULLIF(previous, 0) avoids division by zero, and the first month is NULL because nothing comes before it.', mr: 'आधी महिन्यानुसार विक्रीची बेरीज. मग LAG(total) OVER (ORDER BY month) ने आधीचा महिना घेऊन (total - previous) * 100.0 / previous काढायचं. NULLIF(previous, 0) ने शून्याने भागणं टळतं, आणि पहिल्या महिन्याआधी काही नसल्याने तिथे NULL येतं.' },
    },
    {
      q: { en: 'How do you find gaps in a sequence, such as missing invoice numbers?', mr: 'क्रमातल्या जागा, जसे गहाळ invoice numbers, कसे शोधाल?' },
      a: { en: 'Order by invoice number and use LEAD to get the next one. Where next - current is more than 1, there is a gap. A gap is not always a bug: database sequences skip numbers after a rollback, so I check the business rule first.', mr: 'Invoice number नुसार क्रम लावून LEAD ने पुढचा number घ्यायचा. जिथे पुढचा - चालू 1 पेक्षा जास्त, तिथे जागा आहे. ती नेहमी bug नसते: rollback नंतर database sequence numbers सोडतो, म्हणून आधी business नियम पाहायचा.' },
    },
    {
      q: { en: 'What happens if you forget PARTITION BY in a LAG query?', mr: 'LAG query मध्ये PARTITION BY विसरलं तर काय होतं?' },
      a: { en: 'The whole result becomes one window, so the first transaction of one account is compared with the last one of another. The query runs without an error and gives wrong answers. I check the first row of each account: its LAG must be NULL.', mr: 'संपूर्ण निकाल एकच window होतो, म्हणून एका account चं पहिलं transaction दुसऱ्याच्या शेवटच्याशी ताडलं जातं. Query error न देता चुकीची उत्तरं देते. प्रत्येक account ची पहिली row तपासायची: तिथे LAG हे NULL च हवं.' },
    },
  ],
  'c3-4': [
    {
      q: { en: 'How do you write a running total?', mr: 'Running total कसा लिहायचा?' },
      a: { en: 'SUM(amount) OVER (PARTITION BY account_id ORDER BY txn_time, id). Each row gets the sum from the first row of that account up to itself. Adding id breaks ties when two transactions have the same time.', mr: 'SUM(amount) OVER (PARTITION BY account_id ORDER BY txn_time, id). प्रत्येक row ला त्या account च्या पहिल्या row पासून स्वतःपर्यंतची बेरीज मिळते. दोन transactions ची वेळ सारखी असेल तर id मुळे क्रम पक्का होतो.' },
    },
    {
      q: { en: 'What is the difference between ROWS and RANGE in a window frame?', mr: 'Window frame मध्ये ROWS आणि RANGE यात काय फरक आहे?' },
      a: { en: 'ROWS counts physical rows. RANGE treats rows with the same ORDER BY value as one step, and it is the default when you write ORDER BY. So two transactions at the same time both show the total including both. To move one row at a time, write ROWS UNBOUNDED PRECEDING.', mr: 'ROWS प्रत्यक्ष rows मोजतं. RANGE हे ORDER BY ची value सारखी असलेल्या rows एकच पायरी मानतं, आणि ORDER BY लिहिलं की तेच default असतं. म्हणून एकाच वेळची दोन transactions दोन्हींची मिळून बेरीज दाखवतात. एकेक row ने पुढे जायला ROWS UNBOUNDED PRECEDING लिहायचं.' },
    },
    {
      q: { en: 'How would you check that a stored account balance is right?', mr: 'साठवलेली account balance बरोबर आहे हे कसं तपासाल?' },
      a: { en: 'Rebuild it from the transactions: the opening balance plus the sum of all movements must equal the stored balance. Where they differ, a running total beside the statement shows the first line that went wrong. That line usually points to the cause.', mr: 'Transactions वरून ती पुन्हा काढायची: सुरुवातीची शिल्लक अधिक सगळ्या व्यवहारांची बेरीज साठवलेल्या balance इतकी हवी. फरक असेल तर statement शेजारी running total ठेवला की पहिली चुकलेली ओळ दिसते. तीच ओळ सहसा कारणापर्यंत नेते.' },
    },
    {
      q: { en: 'How do you calculate a 7-day moving average?', mr: '7 दिवसांची moving average कशी काढाल?' },
      a: { en: 'On daily totals: AVG(total) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW). It needs one row per day, so days without sales must be added with 0. Otherwise it averages seven rows, not seven days.', mr: 'रोजच्या बेरजांवर: AVG(total) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW). प्रत्येक दिवसाची एक row हवी, म्हणून विक्री नसलेले दिवस 0 ने भरायचे. नाहीतर सात दिवसांची नाही, सात rows ची सरासरी येते.' },
    },
  ],
  'c3-5': [
    {
      q: { en: 'What is the difference between UNION and UNION ALL?', mr: 'UNION आणि UNION ALL यात काय फरक आहे?' },
      a: { en: 'UNION removes duplicate rows, which takes extra work. UNION ALL keeps everything and is faster. If duplicates are impossible or you need to count them, use UNION ALL.', mr: 'UNION duplicate rows काढतं, त्याला जास्त काम लागतं. UNION ALL सगळं ठेवतं आणि जलद असतं. Duplicates शक्यच नसतील किंवा ते मोजायचे असतील तर UNION ALL वापरायचं.' },
    },
    {
      q: { en: 'How do you prove that two tables contain exactly the same data?', mr: 'दोन tables मध्ये अगदी सारखाच data आहे हे कसं सिद्ध कराल?' },
      a: { en: 'Run A EXCEPT B and B EXCEPT A, and both must be empty. EXCEPT ignores duplicates, so I also compare the row counts. If one direction returns rows, they are the exact differences.', mr: 'A EXCEPT B आणि B EXCEPT A चालवायचं, दोन्ही रिकामे हवेत. EXCEPT duplicates कडे दुर्लक्ष करतं, म्हणून row counts ही ताडायचे. एका दिशेने rows आल्या तर तेच नेमके फरक.' },
    },
    {
      q: { en: 'What rules must two queries follow to be combined with UNION?', mr: 'UNION ने जोडायला दोन queries नी कोणते नियम पाळायला हवेत?' },
      a: { en: 'The same number of columns, in the same order, with compatible types. Column names come from the first query. ORDER BY goes once, at the very end. Columns are matched by position, so a swapped name and city gives wrong data without any error.', mr: 'Columns ची संख्या सारखी, क्रम सारखा आणि types जुळणारे. Column ची नावं पहिल्या query वरून येतात. ORDER BY एकदाच, अगदी शेवटी. Columns जागेनुसार जुळतात, म्हणून name आणि city ची अदलाबदल झाली तर error न येता चुकीचा data मिळतो.' },
    },
    {
      q: { en: 'When would you use INTERSECT instead of a join?', mr: 'Join ऐवजी INTERSECT कधी वापराल?' },
      a: { en: 'When I want whole rows that appear in both results, for example customers who ordered in both January and February. It removes duplicates and treats two NULLs as equal. I use a join when I also need other columns from the second table.', mr: 'दोन्ही निकालांत असलेल्या पूर्ण rows हव्या असतील तेव्हा, उदा. जानेवारी आणि फेब्रुवारी दोन्हीत order देणारे customers. ते duplicates काढतं आणि दोन NULL समान मानतं. दुसऱ्या table चे आणखी columns हवे असतील तर join.' },
    },
  ],
  'c3-6': [
    {
      q: { en: 'What is an index, and what does it cost?', mr: 'Index म्हणजे काय, आणि त्याची किंमत काय?' },
      a: { en: 'It is a separate sorted structure that lets the database find rows without reading the whole table, like the index of a book. The cost is disk space and slower INSERT, UPDATE and DELETE, because the index must be updated too.', mr: 'संपूर्ण table न वाचता rows शोधू देणारी वेगळी, क्रमाने लावलेली रचना, पुस्तकाच्या शेवटच्या सूचीसारखी. किंमत म्हणजे disk space आणि मंद INSERT, UPDATE, DELETE, कारण index ही अपडेट करावा लागतो.' },
    },
    {
      q: { en: 'A query is slow. How do you investigate?', mr: 'Query मंद आहे. कसं तपासाल?' },
      a: { en: 'Look at the plan with EXPLAIN. I check for a full scan on a big table where few rows are needed, and for estimates that are far from reality. EXPLAIN ANALYZE shows actual times, but it really runs the query, so I am careful with UPDATE and DELETE. Then I share the plan with the developer.', mr: 'EXPLAIN ने plan पाहायचा. थोड्याच rows हव्या असताना मोठ्या table चा full scan होतोय का, आणि अंदाज प्रत्यक्षापेक्षा खूप वेगळे आहेत का ते पाहायचं. EXPLAIN ANALYZE खरी वेळ दाखवतं, पण query खरंच चालवतं, म्हणून UPDATE आणि DELETE सोबत जपून. मग plan developer ला द्यायचा.' },
    },
    {
      q: { en: 'Why might the database ignore an index?', mr: 'Database एखादा index का वापरत नाही?' },
      a: { en: "The table may be small, or the condition may match most rows, so reading everything is cheaper. A function on the column, like LOWER(email), or a leading wildcard, LIKE '%son', also stops a normal index. Old statistics can mislead the planner too.", mr: "Table छोटं असेल, किंवा अटीत बहुतेक rows बसत असतील तर सगळं वाचणंच स्वस्त पडतं. Column वर LOWER(email) सारखं function किंवा सुरुवातीला wildcard, LIKE '%son', असेल तरी साधा index चालत नाही. जुनी statistics ही planner ला चुकवू शकतात." },
    },
    {
      q: { en: 'Why can a query be fast in the test environment and slow in production?', mr: 'Query test environment मध्ये जलद आणि production मध्ये मंद का असू शकते?' },
      a: { en: 'Usually the amount of data. With a thousand rows a full scan takes no time, with fifty million it hurts. Different indexes, old statistics and many users at once also matter. So I ask for a test database with production-like volume.', mr: 'सहसा data च्या प्रमाणामुळे. हजार rows चा full scan लगेच होतो, पाच कोटींचा त्रास देतो. वेगळे indexes, जुनी statistics आणि एकाच वेळी अनेक users हेही कारण. म्हणून production इतका data असलेला test database मागायचा.' },
    },
  ],
  'c3-7': [
    {
      q: { en: 'How do you test a financial reconciliation?', mr: 'Financial reconciliation कसं तपासाल?' },
      a: { en: 'Match both sides on a common key and sort every record into one group: matched, missing on one side, or amount different. The groups must add up to the total number of records and the total money. I report counts and amounts, because one large mismatch can matter more than a hundred small ones.', mr: 'दोन्ही बाजू एका समान key वर जुळवून प्रत्येक नोंद एका गटात टाकायची: जुळली, एका बाजूला गहाळ, किंवा रक्कम वेगळी. गटांची बेरीज एकूण नोंदी आणि एकूण पैशांइतकी हवी. संख्या आणि रक्कम दोन्ही report करायचं, कारण एक मोठा फरक शंभर छोट्यांपेक्षा महत्त्वाचा असू शकतो.' },
    },
    {
      q: { en: 'How would you detect a double charge in transaction data?', mr: 'Transaction data मधला दुहेरी charge कसा शोधाल?' },
      a: { en: 'Look for the same account, merchant and amount within a short time, using LAG to compare with the previous transaction. That gives suspects, not proof, because someone may really buy two coffees. The same idempotency key or order id on two charges is much stronger evidence.', mr: 'तेच account, merchant आणि रक्कम थोड्या वेळात पुन्हा आली का ते LAG ने आधीच्या transaction शी ताडून पाहायचं. त्यातून संशयित मिळतात, पुरावा नाही, कारण कोणी खरंच दोन कॉफी घेऊ शकतं. दोन charges वर तीच idempotency key किंवा order id असेल तर पुरावा खूप भक्कम.' },
    },
    {
      q: { en: 'How do you use a window function result in a WHERE clause or a SUM?', mr: 'Window function चा निकाल WHERE किंवा SUM मध्ये कसा वापराल?' },
      a: { en: 'Wrap it. Window functions run after WHERE and GROUP BY, so I calculate the column in a CTE and then filter or sum it in the outer query. For example, number the duplicates inside and SUM the amount where the number is above 1 outside.', mr: 'ते गुंडाळायचं. Window functions हे WHERE आणि GROUP BY नंतर चालतात, म्हणून column CTE मध्ये काढून बाहेरच्या query मध्ये filter किंवा sum करायचा. उदा. आत duplicates ना number द्यायचा आणि बाहेर 1 पेक्षा मोठ्या number ची amount SUM करायची.' },
    },
    {
      q: { en: 'You find a data error in production. What are your steps?', mr: 'Production मध्ये data ची चूक सापडली. तुमच्या पायऱ्या कोणत्या?' },
      a: { en: 'Save the evidence and measure how many records and how much money. Tell the owner immediately, with facts only. Then help find the cause, so the bleeding stops before anyone repairs old rows. After the fix, I verify the corrected data and add a check that would catch it next time.', mr: 'पुरावा जपायचा आणि किती नोंदी, किती पैसे ते मोजायचं. जबाबदार व्यक्तीला लगेच, फक्त वस्तुस्थिती सांगायची. मग कारण शोधायला मदत करायची, म्हणजे जुन्या rows दुरुस्त करण्याआधी नवीन चुका थांबतात. नंतर दुरुस्त data तपासायचा आणि पुढच्या वेळी हे पकडणारा check जोडायचा.' },
    },
    {
      q: { en: 'How do you make sure your own audit query is correct?', mr: 'तुमची स्वतःची audit query बरोबर आहे याची खात्री कशी करता?' },
      a: { en: 'I test it like any other code. I try it on a small set where I know the answer, including one planted error, and check a few results by hand. Then I solve it a second way and compare. An audit query that finds nothing is only good news if it can find something.', mr: 'इतर code सारखीच ती तपासायची. उत्तर माहीत असलेल्या छोट्या data वर, एक चूक मुद्दाम घालून चालवायची आणि काही निकाल हाताने तपासायचे. मग दुसऱ्या पद्धतीने सोडवून ताडायचं. काहीच न सापडणं ही चांगली बातमी तेव्हाच, जेव्हा query ला काही सापडू शकतं.' },
    },
  ],
  'ap0-1': [
    {
      q: { en: 'What is an API? Explain it to a non-technical person.', mr: 'API म्हणजे काय? तांत्रिक माहिती नसलेल्याला समजावून सांगा.' },
      a: { en: 'It is a waiter between two programs. The app gives an order, the waiter carries it to the kitchen, which is the server, and brings back the answer. The app never needs to know how the kitchen works, only what is on the menu.', mr: 'दोन programs मधला waiter. App order देतं, waiter ती स्वयंपाकघरात म्हणजे server कडे नेतो आणि उत्तर घेऊन येतो. स्वयंपाकघर कसं चालतं हे app ला कळायची गरज नाही, फक्त menu वर काय आहे ते पुरेसं.' },
    },
    {
      q: { en: 'Why test the API when the UI is already tested?', mr: 'UI ची testing होत असताना API का तपासायचं?' },
      a: { en: 'API tests are faster and more stable, and they can start before the screen is ready. They also reach cases the UI blocks, such as a negative quantity, which an attacker could still send. When something fails, it is clearer where the bug is.', mr: 'API tests जलद आणि स्थिर असतात, आणि screen तयार होण्याआधीच सुरू करता येतात. UI अडवतं अशी प्रकरणंही तपासता येतात, जसं negative quantity, जी एखादा attacker तरीही पाठवू शकतो. काही fail झालं तर bug कुठे आहे ते जास्त स्पष्ट असतं.' },
    },
    {
      q: { en: 'What is REST?', mr: 'REST म्हणजे काय?' },
      a: { en: 'A common style for web APIs. Things such as orders are resources with their own URLs, and HTTP methods act on them: GET /orders/5 reads one, DELETE /orders/5 removes it. It is stateless, so every request carries everything the server needs, including the token.', mr: 'Web APIs ची एक प्रचलित पद्धत. orders सारख्या गोष्टी म्हणजे resources, त्यांना स्वतःचे URLs असतात आणि HTTP methods त्यांच्यावर काम करतात: GET /orders/5 वाचतं, DELETE /orders/5 काढतं. ते stateless असतं, म्हणून प्रत्येक request सोबत server ला लागणारं सगळं, token सह, जातं.' },
    },
    {
      q: { en: 'What is the difference between REST and SOAP?', mr: 'REST आणि SOAP यात काय फरक आहे?' },
      a: { en: 'SOAP is a strict protocol that uses XML messages and a contract file called WSDL. REST is a lighter style that usually sends JSON over plain HTTP. New web and mobile apps mostly use REST, while SOAP is still found in banking and older enterprise systems.', mr: 'SOAP हा XML messages आणि WSDL नावाची contract file वापरणारा काटेकोर protocol. REST ही हलकी पद्धत, सहसा साध्या HTTP वर JSON पाठवते. नवीन web आणि mobile apps बहुतेक REST वापरतात, तर SOAP अजूनही banking आणि जुन्या enterprise systems मध्ये दिसतं.' },
    },
  ],
  'ap0-2': [
    {
      q: { en: 'What are the parts of an HTTP request and response?', mr: 'HTTP request आणि response चे भाग कोणते?' },
      a: { en: 'A request has a method, a URL, headers and sometimes a body. A response has a status code, headers and usually a body. When I test, I check all three parts of the response, not only the status.', mr: 'Request मध्ये method, URL, headers आणि कधीकधी body असते. Response मध्ये status code, headers आणि सहसा body असते. तपासताना फक्त status नाही, तर response चे तिन्ही भाग पाहायचे.' },
    },
    {
      q: { en: 'What is the difference between HTTP and HTTPS?', mr: 'HTTP आणि HTTPS यात काय फरक आहे?' },
      a: { en: 'HTTPS is HTTP inside an encrypted TLS connection. Someone on the same Wi-Fi cannot read or change the data, and the certificate proves which site you reached. Login and payment must always use it. Even so, secrets should not go in the URL, because URLs end up in logs and history.', mr: 'HTTPS म्हणजे encrypted TLS connection मधलं HTTP. त्याच Wi-Fi वरच्या कोणालाही data वाचता किंवा बदलता येत नाही, आणि certificate मुळे आपण कोणत्या site वर आलो ते कळतं. Login आणि payment साठी तेच हवं. तरीही गुप्त माहिती URL मध्ये नको, कारण URLs logs आणि history मध्ये राहतात.' },
    },
    {
      q: { en: 'How do you see which API calls a web page makes?', mr: 'Web page कोणते API calls करतं ते कसं पाहाल?' },
      a: { en: 'Open the browser developer tools, Network tab, and filter by Fetch/XHR. Then I do the action on the page and read the URL, status, payload and response. I can also copy the request as cURL and import it into Postman.', mr: 'Browser चे developer tools, Network tab उघडून Fetch/XHR filter लावायचा. मग page वर कृती करून URL, status, payload आणि response वाचायचं. तीच request cURL म्हणून copy करून Postman मध्ये import ही करता येते.' },
    },
    {
      q: { en: 'What information do you need before testing a new API?', mr: 'नवीन API तपासण्याआधी कोणती माहिती हवी?' },
      a: { en: 'The documentation, often Swagger or OpenAPI, the base URL of the test environment, how to authenticate, and valid test data. I also ask for the business rules, such as limits and who is allowed to do what, because the docs often leave those out.', mr: 'Documentation, बहुतेकदा Swagger किंवा OpenAPI, test environment चा base URL, authentication कसं करायचं, आणि चालणारा test data. मर्यादा आणि कोणाला काय परवानगी आहे असे business नियमही विचारायचे, कारण docs मध्ये ते अनेकदा नसतात.' },
    },
  ],
  'ap1-1': [
    {
      q: { en: 'Explain the main HTTP methods.', mr: 'मुख्य HTTP methods समजावून सांगा.' },
      a: { en: 'GET reads data, POST creates something, PUT replaces a whole resource, PATCH changes part of it, and DELETE removes it. GET should never change data. If a GET deletes or updates something, that is a serious bug.', mr: 'GET data वाचतं, POST नवीन तयार करतं, PUT पूर्ण resource बदलतं, PATCH त्याचा काही भाग बदलतं, आणि DELETE काढतं. GET ने data कधीच बदलू नये. एखाद्या GET ने काही delete किंवा update झालं तर तो गंभीर bug.' },
    },
    {
      q: { en: 'What is the difference between PUT and PATCH?', mr: 'PUT आणि PATCH यात काय फरक आहे?' },
      a: { en: 'PUT sends the complete new version, and by the standard fields I leave out are not kept. PATCH sends only what changes. A good test is to PATCH one field and check that every other field stayed the same.', mr: 'PUT पूर्ण नवीन version पाठवतं, आणि standard नुसार न पाठवलेले fields राहत नाहीत. PATCH फक्त बदल पाठवतं. चांगली test म्हणजे एक field PATCH करून बाकी प्रत्येक field तसंच आहे ना ते पाहणं.' },
    },
    {
      q: { en: 'How do you test a DELETE endpoint?', mr: 'DELETE endpoint कसा तपासाल?' },
      a: { en: "Create a record first, delete it and expect 200 or 204, then GET it and expect 404. I also delete it a second time, try an id that never existed, try someone else's record, and check that related data was handled properly.", mr: 'आधी नोंद तयार करायची, delete करून 200 किंवा 204 अपेक्षित, मग GET करून 404. दुसऱ्यांदा delete, कधीच नसलेला id, आणि दुसऱ्याची नोंद delete करूनही पाहायचं. संबंधित data चं नीट झालं का तेही.' },
    },
    {
      q: { en: 'What is the difference between GET and POST?', mr: 'GET आणि POST यात काय फरक आहे?' },
      a: { en: 'GET asks for data, and its parameters are in the URL, so it can be bookmarked and cached. POST sends data in the body to create or process something, and repeating it may create a second record. That is why the browser warns you when you refresh after a form.', mr: 'GET data मागतं, त्याचे parameters URL मध्ये असतात, म्हणून bookmark आणि cache होऊ शकतं. POST body मध्ये data पाठवून काही तयार किंवा process करतं, आणि पुन्हा पाठवलं तर दुसरी नोंद होऊ शकते. म्हणूनच form नंतर refresh केलं की browser इशारा देतो.' },
    },
  ],
  'ap1-2': [
    {
      q: { en: 'What do the status code families mean?', mr: 'Status code च्या कुटुंबांचा अर्थ काय?' },
      a: { en: '2xx means success, 3xx is a redirect, 4xx means the request has a problem, and 5xx means the server failed. 1xx is only for information and rarely seen in testing. The first digit already tells me where to start looking.', mr: '2xx यश, 3xx redirect, 4xx म्हणजे request मध्ये प्रश्न, आणि 5xx म्हणजे server चुकला. 1xx फक्त माहितीसाठी, testing मध्ये क्वचित दिसतं. पहिल्या अंकावरूनच शोध कुठून सुरू करायचा ते कळतं.' },
    },
    {
      q: { en: 'What is the difference between 200, 201 and 204?', mr: '200, 201 आणि 204 यात काय फरक आहे?' },
      a: { en: '200 OK is a normal success, usually with a body. 201 Created means a new resource was made, often with a Location header. 204 No Content means it worked and there is no body, which is common after DELETE.', mr: '200 OK म्हणजे साधं यश, सहसा body सह. 201 Created म्हणजे नवीन resource तयार झालं, अनेकदा Location header सह. 204 No Content म्हणजे काम झालं पण body नाही, DELETE नंतर हे नेहमी दिसतं.' },
    },
    {
      q: { en: 'Invalid input returns 500. Is that a bug?', mr: 'चुकीच्या input ला 500 येतं. हा bug आहे का?' },
      a: { en: "Yes. Bad input is the client's mistake, so the answer should be a 4xx, normally 400 or 422, with a clear message. A 500 means the server did not expect that input and crashed while handling it, which could also be a security risk.", mr: 'हो. चुकीचं input ही client ची चूक, म्हणून उत्तर 4xx हवं, सहसा 400 किंवा 422, स्पष्ट message सह. 500 म्हणजे server ला ते input अपेक्षित नव्हतं आणि हाताळताना तो कोसळला, आणि त्यात सुरक्षेचा धोकाही असू शकतो.' },
    },
    {
      q: { en: 'An API returns 200 with "error": "failed" in the body. What do you think of that?', mr: 'API 200 देतं पण body मध्ये "error": "failed" आहे. याबद्दल काय मत?' },
      a: { en: 'It is misleading, because clients and monitoring tools look at the status and think all is well. I would raise it with the team. Some APIs, GraphQL for example, do this by design, so I check the documentation first and always test the body as well.', mr: 'हे फसवं आहे, कारण clients आणि monitoring tools status पाहून सगळं ठीक समजतात. Team समोर मांडायचं. GraphQL सारखे काही APIs मुद्दाम असं करतात, म्हणून आधी documentation पाहायचं आणि body नेहमी तपासायची.' },
    },
  ],
  'ap1-3': [
    {
      q: { en: 'What is JSON, and which data types does it support?', mr: 'JSON म्हणजे काय, आणि त्यात कोणते data types असतात?' },
      a: { en: 'JSON is a text format for exchanging data. It has objects, arrays, strings, numbers, true or false, and null. There is no date type, so dates travel as strings, usually like 2026-10-15T09:30:00Z.', mr: 'JSON म्हणजे data देवाणघेवाणीचं text format. त्यात objects, arrays, strings, numbers, true किंवा false, आणि null असतात. Date असा type नाही, म्हणून तारखा string म्हणून जातात, सहसा 2026-10-15T09:30:00Z अशा.' },
    },
    {
      q: { en: 'What is the difference between a JSON object and a JSON array?', mr: 'JSON object आणि JSON array यात काय फरक आहे?' },
      a: { en: 'An object, in curly brackets, holds named values, and you read them by key. An array, in square brackets, is an ordered list, and you read it by position starting at 0. A list of orders is usually an array of objects.', mr: 'Object, म्हणजे curly brackets मधलं, नाव असलेल्या values ठेवतं आणि key ने वाचतात. Array, म्हणजे square brackets मधली, क्रमाने असलेली यादी, 0 पासूनच्या जागेने वाचतात. orders ची यादी सहसा objects चा array असते.' },
    },
    {
      q: { en: 'What do you validate in a JSON response besides the status code?', mr: 'Status code सोडून JSON response मध्ये काय तपासता?' },
      a: { en: 'That required fields are there, types are right, and values match the request and the business rules. Then lists: the count, the order and that no item is repeated. I also check that nothing sensitive is exposed, such as a password hash.', mr: 'गरजेचे fields आहेत का, types बरोबर आहेत का, आणि values request व business नियमांशी जुळतात का. मग याद्या: संख्या, क्रम आणि काही पुन्हा आलं नाही ना. Password hash सारखं संवेदनशील काही बाहेर येत नाही ना तेही.' },
    },
    {
      q: { en: 'What is the difference between null, an empty string and a missing field in JSON?', mr: 'JSON मध्ये null, रिकामी string आणि गहाळ field यात काय फरक आहे?' },
      a: { en: 'null means the field exists but has no value, "" is a text with nothing in it, and a missing field is not sent at all. The app may handle each differently and crash on one. I test all three, especially for PATCH, where null may mean "clear it" and missing means "leave it alone".', mr: 'null म्हणजे field आहे पण value नाही, "" म्हणजे रिकामा text, आणि गहाळ field म्हणजे ते पाठवलंच नाही. App प्रत्येक वेगळं हाताळू शकतं आणि एखाद्यावर कोसळू शकतं. तिन्ही तपासायचे, विशेषतः PATCH साठी, जिथे null म्हणजे "रिकामं कर" आणि गहाळ म्हणजे "तसंच ठेव" असू शकतं.' },
    },
  ],
  'ap1-4': [
    {
      q: { en: 'What is the difference between a path parameter and a query parameter?', mr: 'Path parameter आणि query parameter यात काय फरक आहे?' },
      a: { en: 'A path parameter identifies one resource and is part of the address, like /orders/12. A query parameter comes after ? and filters, sorts or pages a result, like /orders?status=PAID. Without the path value it is a different address; query parameters are often optional.', mr: 'Path parameter एक resource ओळखतो आणि address चाच भाग असतो, जसं /orders/12. Query parameter ? नंतर येतो आणि निकाल filter, sort किंवा page करतो, जसं /orders?status=PAID. Path value नसेल तर तो वेगळाच address; query parameters अनेकदा ऐच्छिक असतात.' },
    },
    {
      q: { en: 'How do you test a search or filter API?', mr: 'Search किंवा filter API कसं तपासाल?' },
      a: { en: 'Check that every returned item matches the filter, and that matching items are not missing, by comparing with the database or the full list. Then combined filters, a filter with no results, wrong values and special characters. No results should normally be 200 with an empty list, not an error.', mr: 'परत आलेली प्रत्येक गोष्ट filter मध्ये बसते का, आणि बसणारी काही सुटली नाही ना, हे database किंवा पूर्ण यादीशी ताडून पाहायचं. मग एकत्र filters, निकाल नसलेला filter, चुकीच्या values आणि special characters. निकाल नसेल तर सहसा error नाही, तर 200 आणि रिकामी यादी यायला हवी.' },
    },
    {
      q: { en: 'Why do some values in a URL look like %20?', mr: 'URL मध्ये काही values %20 सारख्या का दिसतात?' },
      a: { en: 'That is URL encoding. A space or a character with a special meaning, such as & or #, is replaced by a percent code so it is not misread. If a user searches for "salt & pepper" and the & is not encoded, the server sees only "salt " and the result is wrong.', mr: 'हे URL encoding. Space किंवा & व # सारखी खास अर्थाची अक्षरं percent code ने बदलतात, म्हणजे गैरसमज होत नाही. User ने "salt & pepper" शोधलं आणि & encode झालं नाही, तर server ला फक्त "salt " दिसतं आणि निकाल चुकतो.' },
    },
    {
      q: { en: 'What negative tests would you run on GET /orders/{id}?', mr: 'GET /orders/{id} वर कोणत्या negative tests कराल?' },
      a: { en: "An id that does not exist should give 404. Text, zero, a negative number and a very long number should give a clean 4xx, never 500. No token should give 401, and another customer's order should be refused, usually with 403 or 404.", mr: 'अस्तित्वात नसलेल्या id ला 404. Text, शून्य, negative आणि खूप लांब number ला नीट 4xx, 500 कधीच नाही. Token नसेल तर 401, आणि दुसऱ्या customer ची order नाकारली जायला हवी, सहसा 403 किंवा 404 ने.' },
    },
  ],
  'ap1-5': [
    {
      q: { en: 'What are HTTP headers? Name some you use in testing.', mr: 'HTTP headers म्हणजे काय? Testing मध्ये वापरली जाणारी काही सांगा.' },
      a: { en: 'Headers are extra information about the message. Content-Type says what format the body is in, Accept says what format I want back, and Authorization carries the token. In responses I look at Content-Type, Cache-Control and Set-Cookie.', mr: 'Headers म्हणजे message बद्दलची जास्तीची माहिती. Content-Type body चं format सांगतं, Accept कोणतं format परत हवं ते, आणि Authorization मध्ये token असतं. Response मध्ये Content-Type, Cache-Control आणि Set-Cookie पाहायचे.' },
    },
    {
      q: { en: 'What is the difference between Content-Type and Accept?', mr: 'Content-Type आणि Accept यात काय फरक आहे?' },
      a: { en: 'Content-Type describes the body being sent. Accept tells the server which formats the client can read. If the body type is not supported, the server may answer 415. If it cannot produce the format in Accept, it may answer 406.', mr: 'Content-Type पाठवलेल्या body चं वर्णन करतं. Accept client ला कोणती formats वाचता येतात ते server ला सांगतं. Body चा type चालत नसेल तर server 415 देऊ शकतो. Accept मधलं format देता येत नसेल तर 406.' },
    },
    {
      q: { en: 'How do you test a POST endpoint that creates a user?', mr: 'User तयार करणारा POST endpoint कसा तपासाल?' },
      a: { en: 'First a valid user: 201, a new id, right values, and the record is really there when I GET it or query the database. Then missing fields, wrong types, a duplicate email, too long values and extra fields like "role": "admin". The password must not come back in the response.', mr: 'आधी योग्य user: 201, नवीन id, बरोबर values, आणि GET किंवा database query मध्ये नोंद खरंच आहे. मग गहाळ fields, चुकीचे types, duplicate email, खूप लांब values आणि "role": "admin" सारखे जास्तीचे fields. Response मध्ये password परत येता कामा नये.' },
    },
    {
      q: { en: 'You get 400 Bad Request but the data looks right. How do you debug it?', mr: '400 Bad Request येतं पण data बरोबर दिसतो. कसं debug कराल?' },
      a: { en: 'Read the response body first, since it often names the field. Then check that the JSON is valid, Content-Type is set, the types are right and the field names match the docs exactly, including capitals. If it is still unclear, I compare with a request that works and change one thing at a time.', mr: 'आधी response body वाचायची, त्यात अनेकदा field चं नाव असतं. मग JSON वैध आहे का, Content-Type दिलंय का, types बरोबर का, आणि field ची नावं मोठ्या-लहान अक्षरांसह docs प्रमाणे आहेत का. तरी कळलं नाही तर चालणाऱ्या request शी ताडून एका वेळी एकच गोष्ट बदलायची.' },
    },
  ],
  'ap1-6': [
    {
      q: { en: 'What is the difference between authentication and authorization?', mr: 'Authentication आणि authorization यात काय फरक आहे?' },
      a: { en: 'Authentication asks who you are, for example with a password. Authorization asks what you are allowed to do. A normal user who logs in correctly but cannot open the admin page is authenticated but not authorized.', mr: 'Authentication विचारतं तुम्ही कोण, उदा. password ने. Authorization विचारतं तुम्हाला काय करायची परवानगी आहे. नीट login झालेला पण admin page उघडू न शकणारा user हा authenticated आहे, पण authorized नाही.' },
    },
    {
      q: { en: 'What is the difference between 401 and 403?', mr: '401 आणि 403 यात काय फरक आहे?' },
      a: { en: '401 Unauthorized really means not authenticated: the token is missing, wrong or expired. 403 Forbidden means the server knows you but refuses. Logging in again may solve a 401, but it will not solve a 403.', mr: '401 Unauthorized चा खरा अर्थ authenticated नाही: token नाही, चुकीचा किंवा expired. 403 Forbidden म्हणजे server ओळखतो पण नकार देतो. पुन्हा login केल्याने 401 सुटू शकतं, 403 नाही.' },
    },
    {
      q: { en: 'What is a bearer token, and what would you test about it?', mr: 'Bearer token म्हणजे काय, आणि त्याबद्दल काय तपासाल?' },
      a: { en: 'It is a string sent in the Authorization header, and whoever holds it gets access, like a key card. I test with no token, a changed one, an expired one, one from another user, and the old one after logout. I also check that it never appears in a URL or a log.', mr: 'Authorization header मध्ये पाठवली जाणारी string, जिच्याकडे असेल त्याला प्रवेश, key card सारखी. Token शिवाय, बदललेला, expired, दुसऱ्या user चा, आणि logout नंतरचा जुना, असं तपासायचं. तो URL किंवा log मध्ये दिसत नाही ना तेही.' },
    },
    {
      q: { en: 'What is IDOR, and how do you test for it?', mr: 'IDOR म्हणजे काय, आणि ते कसं तपासता?' },
      a: { en: "Insecure Direct Object Reference: the server trusts the id in the request and does not check the owner. Log in as user A, take the id of user B's order, and request it with A's token. If the data comes back, it is a serious security bug. I test reading, changing and deleting.", mr: 'Insecure Direct Object Reference: server request मधल्या id वर विश्वास ठेवतो आणि मालक तपासत नाही. User A म्हणून login करून user B च्या order चा id A च्या token ने मागायचा. Data आला तर गंभीर security bug. वाचणं, बदलणं आणि delete करणं, तिन्ही तपासायचं.' },
    },
  ],
  'ap1-7': [
    {
      q: { en: 'How do you test a complete user journey through APIs?', mr: 'APIs मधून user चा संपूर्ण प्रवास कसा तपासता?' },
      a: { en: 'I list the steps the app makes, such as login, search, create order and read it back, and pass real values from one step to the next. I check each response, and at the end I check the final state. Then I repeat the journey with one step going wrong.', mr: 'App करतं त्या पायऱ्यांची यादी करायची, जसं login, search, order तयार करणं आणि ती परत वाचणं, आणि एका पायरीतल्या खऱ्या values पुढच्या पायरीत द्यायच्या. प्रत्येक response आणि शेवटची स्थिती तपासायची. मग एखादी पायरी चुकवून तोच प्रवास पुन्हा.' },
    },
    {
      q: { en: 'What do you include in an API bug report?', mr: 'API bug report मध्ये काय लिहिता?' },
      a: { en: 'The method, URL, headers and body so it can be replayed, the actual status and response, the expected result with the rule behind it, plus the time and environment. A cURL command is very handy. Real tokens and personal data must be removed first.', mr: 'पुन्हा चालवता यावं म्हणून method, URL, headers आणि body, प्रत्यक्ष status आणि response, अपेक्षित निकाल आणि त्यामागचा नियम, शिवाय वेळ आणि environment. cURL command खूप उपयोगी. खरे tokens आणि वैयक्तिक data आधी काढायचे.' },
    },
    {
      q: { en: 'How do you verify calculated amounts in an API response?', mr: 'API response मधल्या काढलेल्या रकमा कशा तपासता?' },
      a: { en: 'I calculate the amount myself from the rule, not from the response. Then I test the edges: no discount, a discount bigger than the bill, zero items, a large quantity and values that need rounding. The total must never go below zero.', mr: 'रक्कम response वरून नाही, तर नियमावरून स्वतः काढायची. मग सीमा: सूट नाही, बिलापेक्षा मोठी सूट, शून्य items, मोठी quantity आणि rounding लागणाऱ्या values. Total कधीही शून्याखाली जाता कामा नये.' },
    },
    {
      q: { en: 'The UI shows an error, but the API returns the right data. Where is the bug?', mr: 'UI error दाखवतं पण API बरोबर data देतं. Bug कुठे आहे?' },
      a: { en: 'Most likely in the front end. I compare the request the UI really sent, from the Network tab, with my own. If the UI request is the same and the response is good, the page is reading or showing it wrongly. If the UI sent something different, the bug is in how it builds the request.', mr: 'बहुधा front end मध्ये. UI ने खरंच पाठवलेली request, Network tab मधून, आपल्या request शी ताडायची. ती सारखी आणि response चांगला असेल तर page ते चुकीचं वाचतंय किंवा दाखवतंय. UI ने वेगळं पाठवलं असेल तर request तयार करण्यात bug.' },
    },
    {
      q: { en: 'You have one hour to test a new API. What do you do first?', mr: 'नवीन API तपासायला एक तास आहे. आधी काय कराल?' },
      a: { en: 'The main journey with valid data, because nothing else matters if that fails. Then access control, then anything with money, then the most likely bad inputs. At the end I say clearly what I did not cover, so the team knows the risk.', mr: 'योग्य data सह मुख्य प्रवास, कारण तोच fail झाला तर बाकी महत्त्वाचं नाही. मग access control, मग पैशांशी संबंधित, मग शक्यता जास्त असलेले चुकीचे inputs. शेवटी काय तपासलं नाही ते स्पष्ट सांगायचं, म्हणजे team ला जोखीम कळते.' },
    },
  ],
  'ap2-1': [
    {
      q: { en: 'What is negative testing? Give API examples.', mr: 'Negative testing म्हणजे काय? API ची उदाहरणं द्या.' },
      a: { en: 'It checks that the system refuses bad input properly. Examples are a missing required field, text where a number is expected, a quantity of zero, an expired token or the wrong method. A good refusal has the right 4xx, a clear message, and nothing saved.', mr: 'System चुकीचं input नीट नाकारतं का हे तपासणं. उदा. गरजेचा field नसणं, number च्या जागी text, quantity शून्य, expired token किंवा चुकीची method. चांगला नकार म्हणजे योग्य 4xx, स्पष्ट message, आणि काहीही save न होणं.' },
    },
    {
      q: { en: 'How do you choose negative test cases when there are so many?', mr: 'इतके negative test cases असताना निवड कशी करता?' },
      a: { en: 'I go field by field with the same short list: missing, empty, wrong type, too small, too big, wrong format. Then I add rules between fields, such as an end date before the start date. Fields about money, permissions or identity come first.', mr: 'प्रत्येक field साठी तीच छोटी यादी: गहाळ, रिकामं, चुकीचा type, खूप लहान, खूप मोठं, चुकीचं format. मग fields मधले नियम, जसं start date च्या आधीची end date. पैसे, परवानगी किंवा ओळख यांचे fields आधी.' },
    },
    {
      q: { en: 'What makes a good API error message?', mr: 'चांगला API error message कसा असतो?' },
      a: { en: 'It names the field and the rule, for example "rating must be between 1 and 5", and it has the same structure everywhere. It should not show a stack trace, a database error or a server path, because that helps attackers. For login, it should not say whether the email exists.', mr: 'Field आणि नियम सांगणारा, उदा. "rating must be between 1 and 5", आणि सगळीकडे सारख्या रचनेचा. त्यात stack trace, database error किंवा server path नको, कारण त्याने attackers ना मदत होते. Login साठी email अस्तित्वात आहे की नाही ते सांगू नये.' },
    },
    {
      q: { en: 'After a request is rejected, what else do you check?', mr: 'Request नाकारल्यावर आणखी काय तपासता?' },
      a: { en: 'That nothing changed. I GET the resource or query the database to be sure there is no half-saved record, no email sent and no stock reduced. A 400 with a saved row is worse than a plain failure, because nobody notices it.', mr: 'काहीच बदललं नाही ना हे. Resource GET करून किंवा database query ने अर्धवट save झालेली नोंद, पाठवलेला email किंवा कमी झालेला stock नाही ना ते पाहायचं. 400 येऊनही row save झाली तर ते साध्या failure पेक्षा वाईट, कारण कोणाच्या लक्षात येत नाही.' },
    },
  ],
  'ap2-2': [
    {
      q: { en: 'How do you write tests in Postman?', mr: 'Postman मध्ये tests कसे लिहिता?' },
      a: { en: 'In JavaScript, in the post-response script of a request. For example: pm.test("status is 200", () => pm.response.to.have.status(200)). I add checks on the body with pm.expect. Each test has a name, which appears as passed or failed.', mr: 'Request च्या post-response script मध्ये, JavaScript मध्ये. उदा. pm.test("status is 200", () => pm.response.to.have.status(200)). Body साठी pm.expect ने checks जोडायचे. प्रत्येक test ला नाव असतं आणि ते passed किंवा failed म्हणून दिसतं.' },
    },
    {
      q: { en: 'Is checking for status 200 enough?', mr: 'फक्त status 200 तपासणं पुरेसं आहे का?' },
      a: { en: "No. A 200 can carry an empty list, a wrong price or someone else's data. I check the status, the important fields and their values, and a business rule, such as the total being the sum of the items.", mr: 'नाही. 200 सोबत रिकामी यादी, चुकीची किंमत किंवा दुसऱ्याचा data येऊ शकतो. Status, महत्त्वाचे fields व त्यांच्या values, आणि एखादा business नियम, जसं total ही items ची बेरीज, हे तपासायचं.' },
    },
    {
      q: { en: 'How do you run Postman tests automatically?', mr: 'Postman tests आपोआप कसे चालवता?' },
      a: { en: 'Inside Postman, the Collection Runner runs a whole collection, also with a CSV or JSON data file. For CI, Newman or the Postman CLI runs it from the command line and returns a failing exit code when a test fails, so the pipeline stops.', mr: 'Postman मध्ये Collection Runner संपूर्ण collection चालवतो, CSV किंवा JSON data file सहही. CI साठी Newman किंवा Postman CLI command line वरून चालवतात, आणि test fail झाली की failing exit code मिळतो, म्हणून pipeline थांबते.' },
    },
    {
      q: { en: 'How do you know that your automated test can catch a bug?', mr: 'तुमची automated test bug पकडू शकते हे कसं कळतं?' },
      a: { en: 'I make it fail on purpose: change the expected value, or run it against a response I have broken. If it stays green, it is not checking anything. A test I have never seen fail is one I do not fully trust.', mr: 'मुद्दाम fail करून पाहायचं: expected value बदलायची, किंवा बिघडवलेल्या response वर चालवायची. तरीही green राहिली तर ती काहीच तपासत नाही. कधीच fail होताना न पाहिलेल्या test वर पूर्ण विश्वास ठेवायचा नाही.' },
    },
  ],
  'ap2-3': [
    {
      q: { en: 'What is request chaining?', mr: 'Request chaining म्हणजे काय?' },
      a: { en: 'Using a value from one response in the next request. Login returns a token, creating an order returns an id, and reading the order needs both. In Postman I save the value with pm.environment.set and use it as {{orderId}}.', mr: 'एका response मधली value पुढच्या request मध्ये वापरणं. Login token देतं, order तयार केली की id मिळतो, आणि order वाचायला दोन्ही लागतात. Postman मध्ये pm.environment.set ने value ठेवून {{orderId}} अशी वापरतात.' },
    },
    {
      q: { en: 'What is the difference between environment, collection and global variables in Postman?', mr: 'Postman मधले environment, collection आणि global variables यात काय फरक आहे?' },
      a: { en: 'Environment variables change with the selected environment, such as the base URL for QA or staging. Collection variables belong to one collection. Global variables are available everywhere in the workspace, so I use them rarely. If names clash, the narrower scope wins.', mr: 'Environment variables निवडलेल्या environment नुसार बदलतात, जसं QA किंवा staging चा base URL. Collection variables एकाच collection चे. Global variables workspace मध्ये सगळीकडे मिळतात, म्हणून क्वचित वापरायचे. नावं सारखी असतील तर जास्त मर्यादित scope जिंकतो.' },
    },
    {
      q: { en: 'What is a pre-request script used for?', mr: 'Pre-request script कशासाठी वापरतात?' },
      a: { en: 'It runs before the request is sent. Typical uses are creating a unique email or a timestamp, or getting a fresh token when the old one has expired. It can be set on a request, a folder or the whole collection.', mr: 'Request जाण्याआधी ती चालते. नेहमीचे उपयोग: unique email किंवा timestamp तयार करणं, किंवा जुना token expired झाला असेल तर नवीन घेणं. ती request, folder किंवा संपूर्ण collection वर लावता येते.' },
    },
    {
      q: { en: 'A chain of five requests fails at step four. How do you find out why?', mr: 'पाच requests ची साखळी चौथ्या पायरीवर fail होते. कारण कसं शोधाल?' },
      a: { en: 'Open the Postman Console and look at what step four really sent. Very often a variable was empty because an earlier step failed quietly. So I check the earlier responses, and I add a test after each step that the needed value exists.', mr: 'Postman Console उघडून चौथ्या पायरीने खरंच काय पाठवलं ते पाहायचं. अनेकदा आधीची पायरी शांतपणे fail झाल्याने variable रिकामा असतो. म्हणून आधीचे responses पाहायचे, आणि प्रत्येक पायरीनंतर लागणारी value आहे का याची test जोडायची.' },
    },
  ],
  'ap2-4': [
    {
      q: { en: 'What is contract testing?', mr: 'Contract testing म्हणजे काय?' },
      a: { en: 'It checks that two services agree on the shape of the messages: fields, types and status codes. It does not check business logic. It catches a renamed field before the services are deployed together. Pact is a well-known tool for contracts written from the consumer side.', mr: 'दोन services messages च्या रचनेवर, म्हणजे fields, types आणि status codes वर, सहमत आहेत का हे ते तपासतं. Business logic तपासत नाही. Services एकत्र deploy होण्याआधीच बदललेलं field नाव पकडतं. Consumer च्या बाजूने लिहिलेल्या contracts साठी Pact हे प्रसिद्ध tool.' },
    },
    {
      q: { en: 'What is a breaking change in an API? Give examples.', mr: 'API मधला breaking change म्हणजे काय? उदाहरणं द्या.' },
      a: { en: 'A change that makes existing clients fail. Examples are removing or renaming a field, changing a number to a string, or making an optional input required. Adding a new optional field is normally safe. Breaking changes should go into a new version, such as /v2.', mr: 'आधीचे clients मोडणारा बदल. उदा. field काढणं किंवा नाव बदलणं, number चं string करणं, किंवा ऐच्छिक input गरजेचं करणं. नवीन ऐच्छिक field जोडणं सहसा सुरक्षित. Breaking changes नवीन version मध्ये, जसं /v2, जायला हवेत.' },
    },
    {
      q: { en: 'What is JSON Schema, and what can it not check?', mr: 'JSON Schema म्हणजे काय, आणि ते काय तपासू शकत नाही?' },
      a: { en: 'It is a document that describes a valid JSON: required fields, types, allowed values and ranges. A tool can validate each response against it. It cannot tell that the price is wrong for this product, so value checks are still needed.', mr: 'वैध JSON कसं असावं याचं वर्णन: गरजेचे fields, types, चालणाऱ्या values आणि मर्यादा. Tool प्रत्येक response त्याच्याशी ताडून पाहू शकतं. या product ची किंमत चुकीची आहे हे ते सांगू शकत नाही, म्हणून values चे checks तरीही लागतात.' },
    },
    {
      q: { en: 'What is Swagger or OpenAPI?', mr: 'Swagger किंवा OpenAPI म्हणजे काय?' },
      a: { en: 'OpenAPI is a standard way to describe a REST API: endpoints, parameters, bodies and responses. Swagger is the older name and also the set of tools around it, such as Swagger UI, where you can read and try the API. I use it to plan tests and to spot when the real response differs from the document.', mr: 'OpenAPI ही REST API चं वर्णन करायची standard पद्धत: endpoints, parameters, bodies आणि responses. Swagger हे जुनं नाव आणि त्याभोवतीची tools, जसं Swagger UI, जिथे API वाचता आणि वापरून पाहता येतं. Tests ची आखणी करायला आणि खरा response document पेक्षा वेगळा आहे का ते पाहायला वापरायचं.' },
    },
  ],
  'ap2-5': [
    {
      q: { en: 'What does idempotent mean? Which HTTP methods are idempotent?', mr: 'Idempotent म्हणजे काय? कोणत्या HTTP methods idempotent आहेत?' },
      a: { en: 'Repeating the request leaves the server in the same state as sending it once. GET, PUT and DELETE are idempotent by the standard. POST is not, and PATCH is not guaranteed to be. DELETE may answer 404 the second time and is still idempotent, because the state is the same.', mr: 'Request पुन्हा पाठवली तरी server ची स्थिती एकदा पाठवल्यासारखीच राहते. Standard नुसार GET, PUT आणि DELETE idempotent आहेत. POST नाही, आणि PATCH ची खात्री नाही. DELETE दुसऱ्यांदा 404 देऊ शकतं तरी ते idempotent, कारण स्थिती तीच राहते.' },
    },
    {
      q: { en: 'How would you test that a customer is never charged twice?', mr: 'Customer कडून कधीच दोनदा पैसे घेतले जात नाहीत हे कसं तपासाल?' },
      a: { en: 'Send the same payment twice with the same idempotency key and check that there is one charge and the same answer. Send both at the same moment, not only one after the other. Repeat after a timeout, and with a new key, which should be a new payment. Then count the rows in the database.', mr: 'तेच payment त्याच idempotency key ने दोनदा पाठवून एकच charge आणि तेच उत्तर आहे का पाहायचं. दोन्ही फक्त एकामागून एक नाही, तर एकाच क्षणीही पाठवायचे. Timeout नंतर पुन्हा, आणि नवीन key ने, ते नवीन payment व्हायला हवं. मग database मधल्या rows मोजायच्या.' },
    },
    {
      q: { en: 'What is an idempotency key, and who creates it?', mr: 'Idempotency key म्हणजे काय, आणि ती कोण तयार करतं?' },
      a: { en: 'A unique value for one intended action. The client creates it and sends the same one with every retry. The server stores it with the result, and for a repeat it returns the stored result without doing the work again. A new purchase needs a new key.', mr: 'एका ठरवलेल्या कृतीसाठीची unique value. Client ती तयार करतो आणि प्रत्येक retry सोबत तीच पाठवतो. Server ती निकालासह जपतो आणि पुन्हा आली की काम न करता जपलेला निकाल देतो. नवीन खरेदीला नवीन key लागते.' },
    },
    {
      q: { en: 'Disabling the Pay button after one click: is that enough to stop double payments?', mr: 'Pay button एका click नंतर disable केलं: double payment थांबवायला हे पुरेसं आहे का?' },
      a: { en: 'No, it only helps in that one screen. The phone may retry by itself after a network drop, the user may refresh or have two tabs, and scripts call the API directly. The real protection must be on the server.', mr: 'नाही, त्याची मदत फक्त त्या एका screen पुरती. Network गेल्यावर phone स्वतःच retry करू शकतो, user refresh करू शकतो किंवा दोन tabs उघडे असतात, आणि scripts API थेट वापरतात. खरं संरक्षण server वरच हवं.' },
    },
  ],
  'ap2-6': [
    {
      q: { en: 'How do you test pagination?', mr: 'Pagination कसं तपासता?' },
      a: { en: 'Go through all pages and check that every item appears exactly once and the count equals the total. Then the edges: the first page, the last page, a page after the last, limit 0, a negative limit and a very large limit. A page past the end usually gives an empty list.', mr: 'सगळी pages पाहून प्रत्येक item नेमकं एकदाच येतं का आणि संख्या total इतकी आहे का ते पाहायचं. मग सीमा: पहिलं page, शेवटचं page, शेवटच्या पुढचं, limit 0, negative आणि खूप मोठं limit. शेवटच्या पुढच्या page ला सहसा रिकामी यादी येते.' },
    },
    {
      q: { en: 'Why might an item appear on two pages?', mr: 'एखादी गोष्ट दोन pages वर का दिसू शकते?' },
      a: { en: 'The sort order is not unique. If ten items share the same rating, the database may order them differently for each page. The fix is a second sort by id. It can also happen when a new item is added while someone is paging; cursor-based paging avoids that.', mr: 'Sort चा क्रम unique नसतो. दहा items ची rating सारखी असेल तर database प्रत्येक page साठी वेगळा क्रम लावू शकतो. उपाय म्हणजे id वर दुसरा sort. कोणी pages पाहत असताना नवीन item आला तरी असं होतं; cursor वर आधारित paging ते टाळतं.' },
    },
    {
      q: { en: 'How do you check sorting in an API response?', mr: 'API response मधलं sorting कसं तपासाल?' },
      a: { en: 'Take the values in the order returned and check each against the next. Data matters: I need ties, capital and small letters, empty values and numbers of different length. Numbers sorted as text give 1, 10, 2, which is a classic bug.', mr: 'मिळालेल्या क्रमाने values घेऊन प्रत्येक पुढचीशी ताडायची. Data महत्त्वाचा: बरोबरी, मोठी-लहान अक्षरं, रिकाम्या values आणि वेगळ्या लांबीचे numbers हवेत. Text म्हणून sort झालेले numbers 1, 10, 2 असे येतात, हा नेहमीचा bug.' },
    },
    {
      q: { en: 'How do you check response time during functional testing?', mr: 'Functional testing करताना response time कसा तपासता?' },
      a: { en: 'I note the time and assert a generous limit, for example pm.expect(pm.response.responseTime).to.be.below(1000). One request proves little, since network and cache change it. So I use it as an early warning, and real performance is measured with a load test.', mr: 'वेळ पाहून सैल मर्यादा तपासायची, उदा. pm.expect(pm.response.responseTime).to.be.below(1000). एका request ने फारसं सिद्ध होत नाही, कारण network आणि cache मुळे ती बदलते. म्हणून तो लवकरचा इशारा समजायचा, आणि खरं performance load test ने मोजायचं.' },
    },
  ],
  'ap2-db': [
    {
      q: { en: 'Why check the database when the API response looks right?', mr: 'API response बरोबर दिसत असताना database का तपासायचा?' },
      a: { en: 'The response tells what the server says, the database tells what it stored. A field may be ignored, rounded or saved to the wrong record, and the response may only repeat my input. It is worth it most for money, status and anything created or deleted.', mr: 'Response server काय म्हणतो ते सांगतो, database त्याने काय साठवलं ते. एखादा field दुर्लक्षित, round किंवा चुकीच्या नोंदीत save झालेला असू शकतो, आणि response फक्त आपलंच input परत देत असेल. पैसे, status आणि तयार किंवा delete होणाऱ्या गोष्टींसाठी हे सर्वात उपयोगी.' },
    },
    {
      q: { en: 'What could make the API and the database disagree for a short time?', mr: 'API आणि database थोड्या वेळासाठी वेगळं का दाखवू शकतात?' },
      a: { en: 'A cache that still holds the old value, a queue that writes a few seconds later, or a read copy of the database that lags behind. So before I report a bug I check again after a short wait, and I ask what delay is acceptable.', mr: 'जुनी value धरून असलेला cache, काही seconds नंतर लिहिणारी queue, किंवा मागे असलेली database ची read copy. म्हणून bug report करण्याआधी थोडं थांबून पुन्हा पाहायचं, आणि किती उशीर चालतो ते विचारायचं.' },
    },
    {
      q: { en: 'How do you check that an order was saved completely?', mr: 'Order पूर्ण save झाली हे कसं तपासाल?' },
      a: { en: 'Look in every table it touches: the order row, one row per item, the payment, and the reduced stock. Then check that the sums agree. I also force a failure in the middle, such as a declined payment, and check that no half order is left behind.', mr: 'ती स्पर्श करते ती प्रत्येक table पाहायची: order row, प्रत्येक item ची row, payment, आणि कमी झालेला stock. मग बेरजा जुळतात का. मध्येच failure घडवूनही पाहायचं, जसं नाकारलेलं payment, आणि अर्धवट order राहिली नाही ना ते तपासायचं.' },
    },
    {
      q: { en: 'Should automated API tests query the database directly?', mr: 'Automated API tests नी database थेट query करावा का?' },
      a: { en: 'Sometimes. It is useful for critical data or when no API shows the value. But it ties the test to table names, so a harmless redesign breaks it, and it needs database access in CI. My first choice is to check through another API call, and use SQL where that is not enough.', mr: 'कधीकधी. महत्त्वाच्या data साठी किंवा कोणतंही API ती value दाखवत नसेल तेव्हा उपयोगी. पण त्यामुळे test table च्या नावांशी बांधली जाते, निरुपद्रवी बदलानेही मोडते, आणि CI मध्ये database access लागतो. पहिली पसंती दुसऱ्या API call ने तपासणं, आणि ते पुरत नसेल तिथे SQL.' },
    },
  ],
  'ap2-7': [
    {
      q: { en: 'How would you test a payment API end to end?', mr: 'Payment API सुरुवातीपासून शेवटपर्यंत कसं तपासाल?' },
      a: { en: "Use the provider's sandbox and test cards, never real ones. Cover a success, a declined card, insufficient funds, a timeout, a repeat of the same payment, a refund and a partial refund. After each, check the order status, the amount and the records on both sides.", mr: 'Provider चा sandbox आणि test cards वापरायचे, खरे कधीच नाही. यश, नाकारलेलं card, कमी शिल्लक, timeout, तेच payment पुन्हा, refund आणि partial refund तपासायचे. प्रत्येकानंतर order status, रक्कम आणि दोन्ही बाजूंच्या नोंदी पाहायच्या.' },
    },
    {
      q: { en: 'How do you prioritise bugs just before a release?', mr: 'Release च्या अगदी आधी bugs ची प्राथमिकता कशी ठरवता?' },
      a: { en: 'By harm and by how many people it hits. Lost money, leaked data and a blocked main journey stop the release. A problem with a simple workaround can wait if the product owner agrees. My job is to give clear facts; the business makes the final decision.', mr: 'नुकसान आणि किती लोकांना फटका बसतो यावरून. पैसे जाणं, data बाहेर जाणं आणि मुख्य प्रवास अडणं यांनी release थांबते. सोपा पर्याय असलेला प्रश्न product owner ची संमती असेल तर थांबू शकतो. आपलं काम स्पष्ट वस्तुस्थिती देणं; अंतिम निर्णय business चा.' },
    },
    {
      q: { en: 'What is your approach to API security testing as a functional tester?', mr: 'Functional tester म्हणून API security testing कसं कराल?' },
      a: { en: "I cover the basics: requests without a token, with another user's token and as a lower role, ids that belong to others, and extra fields such as a price or role in the body. I also look for sensitive data in responses and errors. Deeper attacks belong to security specialists, with permission.", mr: 'मूलभूत गोष्टी: token शिवाय, दुसऱ्याच्या token ने आणि कमी अधिकाराच्या role ने requests, दुसऱ्यांचे ids, आणि body मध्ये price किंवा role सारखे जास्तीचे fields. Responses आणि errors मध्ये संवेदनशील data आहे का तेही. खोलवरचे attacks security तज्ज्ञांनी, परवानगीने करायचे.' },
    },
    {
      q: { en: 'Which API tests would you automate first?', mr: 'कोणत्या API tests आधी automate कराल?' },
      a: { en: 'Those that run often and protect the most: login, the main order and payment journey, access checks and the rules about money. They should create their own data and run on every build. Rare one-off checks can stay manual.', mr: 'वारंवार चालणाऱ्या आणि सर्वात जास्त संरक्षण देणाऱ्या: login, मुख्य order आणि payment चा प्रवास, access checks आणि पैशांचे नियम. त्यांनी स्वतःचा data तयार करावा आणि प्रत्येक build वर चालावं. क्वचित लागणारे checks manual राहू शकतात.' },
    },
    {
      q: { en: 'What does a good test summary report contain?', mr: 'चांगल्या test summary report मध्ये काय असतं?' },
      a: { en: 'What was tested and what was not, the results, the open bugs with their impact, and the remaining risk. It starts with one clear line, such as "Not ready: two customers can be charged twice". Managers read that line, developers read the details.', mr: 'काय तपासलं आणि काय नाही, निकाल, उघडे bugs परिणामासह, आणि उरलेली जोखीम. सुरुवात एका स्पष्ट ओळीने, जसं "तयार नाही: customers कडून दोनदा पैसे घेतले जाऊ शकतात". Managers ती ओळ वाचतात, developers तपशील.' },
    },
  ],
  'se0-1': [
    {
      q: { en: 'What is Selenium, and what are its main parts?', mr: 'Selenium म्हणजे काय, आणि त्याचे मुख्य भाग कोणते?' },
      a: { en: 'It is a free, open-source set of tools for automating web browsers. WebDriver controls the browser from code, Grid runs tests on many machines and browsers, and Selenium IDE records and replays simple tests. In projects, people usually mean WebDriver.', mr: 'Web browsers automate करायची मोफत, open-source tools. WebDriver code मधून browser चालवतो, Grid अनेक machines आणि browsers वर tests चालवतो, आणि Selenium IDE साध्या tests record करून पुन्हा चालवतो. Projects मध्ये लोकांना सहसा WebDriver च म्हणायचं असतं.' },
    },
    {
      q: { en: 'What can Selenium not do?', mr: 'Selenium काय करू शकत नाही?' },
      a: { en: 'It works only with web pages in a browser, so desktop apps need another tool, and native mobile apps are usually tested with Appium. It has no assertions or reports of its own, which is why we add TestNG or JUnit. Captchas and one-time passwords are normally switched off in the test environment.', mr: 'ते फक्त browser मधल्या web pages वर चालतं, म्हणून desktop apps ला दुसरं tool लागतं आणि native mobile apps सहसा Appium ने तपासतात. त्याच्याकडे स्वतःचे assertions किंवा reports नाहीत, म्हणून TestNG किंवा JUnit जोडतात. Captcha आणि OTP सहसा test environment मध्ये बंद ठेवतात.' },
    },
    {
      q: { en: 'Which test cases should be automated, and which should stay manual?', mr: 'कोणते test cases automate करायचे आणि कोणते manual ठेवायचे?' },
      a: { en: 'Automate stable tests that repeat often and have a clear right answer, like regression and smoke tests. Keep manual the things that need judgement: exploring a new feature, checking usability, and screens that still change every week. Automation needs maintenance, so not everything is worth it.', mr: 'वारंवार होणाऱ्या, स्थिर आणि स्पष्ट बरोबर उत्तर असलेल्या tests automate करायच्या, जसं regression आणि smoke. विचार लागणाऱ्या गोष्टी manual: नवीन feature चा शोध, वापरायला सोपं आहे का, आणि दर आठवड्याला बदलणारे screens. Automation ला देखभाल लागते, म्हणून सगळंच automate करणं योग्य नाही.' },
    },
    {
      q: { en: 'Will automation replace manual testers?', mr: 'Automation मुळे manual testers ची गरज संपेल का?' },
      a: { en: 'No. A script checks only what someone told it to check, and it does not notice that a page is confusing. Automation takes over the repetition, so testers have more time to explore, ask questions and think about risk. Testers who can do both are the most useful.', mr: 'नाही. Script फक्त सांगितलेलं तपासते, page गोंधळात टाकणारं आहे हे तिला कळत नाही. Automation पुनरावृत्तीचं काम घेतं, म्हणून testers ना शोधायला, प्रश्न विचारायला आणि जोखमीचा विचार करायला वेळ मिळतो. दोन्ही येणारे testers सर्वात उपयोगी.' },
    },
  ],
  'se0-2': [
    {
      q: { en: 'What is the difference between == and equals() for strings in Java?', mr: 'Java मध्ये strings साठी == आणि equals() यात काय फरक आहे?' },
      a: { en: '== checks whether both variables point to the same object. equals() compares the text itself. Two strings with the same letters can be different objects, so in tests always use equals(), or assertEquals, which uses it for you.', mr: '== दोन्ही variables त्याच object कडे बोट दाखवतात का ते पाहतं. equals() प्रत्यक्ष text ताडतं. सारखी अक्षरं असलेल्या दोन strings वेगळे objects असू शकतात, म्हणून tests मध्ये नेहमी equals(), किंवा तेच वापरणारं assertEquals.' },
    },
    {
      q: { en: 'What is the difference between a class and an object?', mr: 'Class आणि object यात काय फरक आहे?' },
      a: { en: 'A class is the design, an object is the real thing made from it. LoginPage is a class; new LoginPage(driver) creates an object from it. From one class you can make many objects, each with its own values.', mr: 'Class म्हणजे आराखडा, object म्हणजे त्यावरून बनलेली खरी गोष्ट. LoginPage ही class; new LoginPage(driver) तिचा object तयार करतं. एका class वरून अनेक objects करता येतात, प्रत्येकाच्या स्वतःच्या values सह.' },
    },
    {
      q: { en: 'Which OOP concepts are used in a Selenium framework?', mr: 'Selenium framework मध्ये कोणत्या OOP कल्पना वापरतात?' },
      a: { en: "Encapsulation: page objects keep locators private and offer methods. Inheritance: test classes extend a base class with the setup. Polymorphism: WebDriver driver = new ChromeDriver() lets the same code run with Firefox. Abstraction: WebDriver itself is an interface that hides each browser's details.", mr: 'Encapsulation: page objects locators private ठेवून methods देतात. Inheritance: test classes setup असलेल्या base class ला extend करतात. Polymorphism: WebDriver driver = new ChromeDriver() मुळे तोच code Firefox सोबतही चालतो. Abstraction: WebDriver हे प्रत्येक browser चे तपशील लपवणारं interface आहे.' },
    },
    {
      q: { en: 'What is the difference between int and String, and how do you convert?', mr: 'int आणि String यात काय फरक आहे, आणि बदल कसा करता?' },
      a: { en: 'An int is a whole number you can calculate with; a String is text. getText() always returns a String, so "₹500" must be cleaned and converted: Integer.parseInt(text.replace("₹", "")). If a letter or comma is left inside, Java throws NumberFormatException.', mr: 'int म्हणजे हिशोब करता येणारी पूर्ण संख्या; String म्हणजे text. getText() नेहमी String देतं, म्हणून "₹500" साफ करून बदलायचं: Integer.parseInt(text.replace("₹", "")). आत अक्षर किंवा comma राहिला तर Java NumberFormatException देतं.' },
    },
  ],
  'se1-1': [
    {
      q: { en: 'What is the difference between driver.get() and driver.navigate().to()?', mr: 'driver.get() आणि driver.navigate().to() यात काय फरक आहे?' },
      a: { en: 'Both open a URL and wait for the page load in the same way. The navigate() object also offers back(), forward() and refresh(). It is a common myth that navigate().to() does not wait.', mr: 'दोन्ही URL उघडतात आणि page load साठी सारखंच थांबतात. navigate() मध्ये back(), forward() आणि refresh() ही मिळतं. navigate().to() थांबत नाही हा नेहमीचा गैरसमज आहे.' },
    },
    {
      q: { en: 'What is the difference between close() and quit()?', mr: 'close() आणि quit() यात काय फरक आहे?' },
      a: { en: 'close() closes the current window only. quit() closes every window and ends the driver session. In teardown I use quit(), because otherwise browser and driver processes stay in memory and slow the machine down.', mr: 'close() फक्त चालू window बंद करतं. quit() सगळ्या windows बंद करून driver session संपवतं. Teardown मध्ये quit() वापरायचं, नाहीतर browser आणि driver चे processes memory मध्ये राहून machine मंद होतं.' },
    },
    {
      q: { en: 'How does Selenium WebDriver talk to the browser?', mr: 'Selenium WebDriver browser शी कसा बोलतो?' },
      a: { en: 'The Java code sends commands to a driver program, such as ChromeDriver, using the W3C WebDriver standard over HTTP. The driver passes them to the browser and returns the result. Since version 4.6, Selenium Manager finds the right driver automatically, so manual downloads are rarely needed.', mr: 'Java code W3C WebDriver standard वापरून HTTP वर ChromeDriver सारख्या driver program ला commands पाठवतो. Driver त्या browser ला देतो आणि निकाल परत आणतो. Version 4.6 पासून Selenium Manager योग्य driver आपोआप शोधतो, म्हणून हाताने download क्वचितच लागतं.' },
    },
    {
      q: { en: 'Why is WebDriver driver = new ChromeDriver() written that way?', mr: 'WebDriver driver = new ChromeDriver() असं का लिहितात?' },
      a: { en: 'WebDriver is an interface and ChromeDriver is a class that implements it. Because the variable has the interface type, the rest of the test does not care which browser it is. To run on Firefox, only the right-hand side changes.', mr: 'WebDriver हे interface आणि ChromeDriver ही ते implement करणारी class. Variable चा type interface असल्यामुळे बाकी test ला browser कोणता याने फरक पडत नाही. Firefox वर चालवायला फक्त उजवी बाजू बदलते.' },
    },
  ],
  'se1-2': [
    {
      q: { en: 'What locators does Selenium support?', mr: 'Selenium मध्ये कोणते locators आहेत?' },
      a: { en: 'Eight classic ones: id, name, className, tagName, linkText, partialLinkText, cssSelector and xpath. Selenium 4 added relative locators, such as above and below another element. I use id when there is a stable one, then a short CSS selector.', mr: 'आठ मूळ: id, name, className, tagName, linkText, partialLinkText, cssSelector आणि xpath. Selenium 4 मध्ये relative locators आले, जसं एखाद्या element च्या वर किंवा खाली. स्थिर id असेल तर id, नाहीतर छोटा CSS selector.' },
    },
    {
      q: { en: 'What is the difference between findElement and findElements?', mr: 'findElement आणि findElements यात काय फरक आहे?' },
      a: { en: 'findElement returns the first match and throws NoSuchElementException if there is none. findElements returns a list, which is empty when nothing matches. So findElements(...).isEmpty() is the clean way to check that something is not on the page.', mr: 'findElement पहिलं जुळणारं देतं आणि काहीच नसेल तर NoSuchElementException. findElements यादी देतं, काही नसेल तर रिकामी. म्हणून एखादी गोष्ट page वर नाही हे तपासायला findElements(...).isEmpty() ही नीट पद्धत.' },
    },
    {
      q: { en: 'Your test throws NoSuchElementException, but you can see the element. What are the possible reasons?', mr: 'Test NoSuchElementException देते, पण element तर दिसतंय. कारणं काय असू शकतात?' },
      a: { en: 'The page was not ready yet, so a wait is missing. The element is inside an iframe or a shadow DOM. The locator has a typo or a changed id. Or the test is on a different page or window than I think. A screenshot at the moment of failure usually settles it.', mr: 'Page अजून तयार नव्हतं, म्हणजे wait नाही. Element iframe किंवा shadow DOM मध्ये आहे. Locator मध्ये टायपो किंवा id बदललाय. किंवा test वेगळ्याच page किंवा window वर आहे. Failure च्या क्षणीचा screenshot सहसा उत्तर देतो.' },
    },
    {
      q: { en: "An element's id changes on every page load. How do you locate it?", mr: 'Element चा id प्रत्येक page load ला बदलतो. तो कसा शोधाल?' },
      a: { en: "Use something that stays the same: a name, a data-testid, the label or a stable part of the id, like [id^='email-'] in CSS. The best long-term fix is to ask the developers for a test attribute.", mr: "न बदलणारं काही वापरायचं: name, data-testid, label किंवा id चा स्थिर भाग, जसं CSS मध्ये [id^='email-']. कायमचा उत्तम उपाय म्हणजे developers कडे test attribute मागणं." },
    },
  ],
  'se1-3': [
    {
      q: { en: 'What is the difference between absolute and relative XPath?', mr: 'Absolute आणि relative XPath यात काय फरक आहे?' },
      a: { en: "An absolute XPath starts with / from the root and lists every level, so any layout change breaks it. A relative XPath starts with // and finds the element anywhere by its features, like //input[@name='email']. I use relative ones only.", mr: "Absolute XPath / ने मुळापासून सुरू होऊन प्रत्येक पातळी सांगतो, म्हणून layout चा कोणताही बदल तो मोडतो. Relative XPath // ने सुरू होतो आणि element वैशिष्ट्यांवरून कुठेही शोधतो, जसं //input[@name='email']. फक्त relative वापरायचा." },
    },
    {
      q: { en: 'XPath or CSS selector: which do you prefer and why?', mr: 'XPath की CSS selector: कोणता आवडतो आणि का?' },
      a: { en: 'CSS for most cases, because it is shorter and easier to read. XPath when I need the visible text or have to go from a child up to its parent. Speed is not a real reason, since the difference is tiny in modern browsers.', mr: 'बहुतेक वेळा CSS, कारण छोटा आणि वाचायला सोपा. दिसणारा text हवा असेल किंवा child कडून parent कडे वर जायचं असेल तर XPath. वेग हे खरं कारण नाही, आधुनिक browsers मध्ये फरक नगण्य असतो.' },
    },
    {
      q: { en: 'What are XPath axes? Give an example.', mr: 'XPath axes म्हणजे काय? उदाहरण द्या.' },
      a: { en: "They move from one element to related ones: parent, ancestor, following-sibling, preceding-sibling. For the price next to a product name in a table: //td[text()='Yoga Mat']/following-sibling::td[1]. This is useful when only the neighbour has a clear text.", mr: "एका element कडून संबंधित elements कडे जायचे मार्ग: parent, ancestor, following-sibling, preceding-sibling. Table मध्ये product च्या नावाशेजारची किंमत: //td[text()='Yoga Mat']/following-sibling::td[1]. फक्त शेजाऱ्याचाच text स्पष्ट असेल तेव्हा उपयोगी." },
    },
    {
      q: { en: "Why does //button[text()='Save'] sometimes fail although the button says Save?", mr: "Button वर Save असूनही //button[text()='Save'] कधी fail का होतं?" },
      a: { en: 'There may be spaces or line breaks around the word, or the word may be inside a child such as a span. It may also be written "save" and shown in capitals by CSS. //button[normalize-space()=\'Save\'] handles the spaces and the child element.', mr: 'शब्दाभोवती spaces किंवा नवीन ओळी असतील, किंवा शब्द span सारख्या child मध्ये असेल. कधी HTML मध्ये "save" असतं आणि CSS मुळे मोठ्या अक्षरात दिसतं. //button[normalize-space()=\'Save\'] ने spaces आणि child element दोन्ही सुटतं.' },
    },
  ],
  'se1-4': [
    {
      q: { en: 'How do you select a value from a dropdown in Selenium?', mr: 'Selenium मध्ये dropdown मधून value कशी निवडाल?' },
      a: { en: 'For a real <select> element, wrap it in the Select class and use selectByVisibleText, selectByValue or selectByIndex. Many modern dropdowns are built from divs, and Select throws UnexpectedTagNameException on them. Those I open with a click, wait for the option and click it.', mr: 'खऱ्या <select> element साठी Select class वापरून selectByVisibleText, selectByValue किंवा selectByIndex. अनेक आधुनिक dropdowns div पासून बनतात आणि त्यांच्यावर Select UnexpectedTagNameException देतं. ते click करून उघडायचे, option ची वाट पाहायची आणि click करायचं.' },
    },
    {
      q: { en: 'How do you read the value typed in a text box?', mr: 'Text box मध्ये लिहिलेली value कशी वाचाल?' },
      a: { en: 'With getAttribute("value"), or getDomProperty("value") in Selenium 4. getText() returns only the text between the tags, and an input has none, so it gives an empty string. This is a common beginner mistake.', mr: 'getAttribute("value") ने, किंवा Selenium 4 मध्ये getDomProperty("value"). getText() फक्त tags मधला text देतं, आणि input मध्ये तो नसतो, म्हणून रिकामी string येते. ही सुरुवातीची नेहमीची चूक.' },
    },
    {
      q: { en: 'What do you do when you get ElementClickInterceptedException?', mr: 'ElementClickInterceptedException आल्यावर काय करता?' },
      a: { en: 'Something covers the element, often a loading overlay, a cookie banner or a sticky header. I read which element is named in the message, then wait for it to disappear or close it as a user would. A JavaScript click would hide the problem, so it is my last choice.', mr: 'Element वर काहीतरी आहे, अनेकदा loading overlay, cookie banner किंवा sticky header. Message मध्ये कोणत्या element चं नाव आहे ते वाचून ते जाईपर्यंत थांबायचं किंवा user सारखं बंद करायचं. JavaScript click प्रश्न लपवतं, म्हणून तो शेवटचा पर्याय.' },
    },
    {
      q: { en: 'What is the difference between isDisplayed, isEnabled and isSelected?', mr: 'isDisplayed, isEnabled आणि isSelected यात काय फरक आहे?' },
      a: { en: 'isDisplayed says whether the element is visible, isEnabled whether it can be used, and isSelected whether a checkbox, radio button or option is chosen. All three need the element to exist. If it is not in the page, findElement throws first.', mr: 'isDisplayed element दिसतं का, isEnabled वापरता येतं का, आणि isSelected checkbox, radio button किंवा option निवडलंय का ते सांगतं. तिन्हीसाठी element असायला हवं. Page मध्येच नसेल तर findElement आधीच exception देतं.' },
    },
  ],
  'se1-5': [
    {
      q: { en: 'What is the difference between a hard assert and a soft assert?', mr: 'Hard assert आणि soft assert यात काय फरक आहे?' },
      a: { en: 'A hard assert stops the test at the first failure. A soft assert records the failure and continues, and the test fails when assertAll() is called. If you forget assertAll(), the test passes even with failures. Soft asserts suit many small checks on one page.', mr: 'Hard assert पहिल्या failure वरच test थांबवतो. Soft assert failure नोंदवून पुढे जातो, आणि assertAll() ला test fail होते. assertAll() विसरलं तर failures असूनही test pass होते. एका page वरच्या अनेक छोट्या checks साठी soft assert योग्य.' },
    },
    {
      q: { en: 'What is the difference between assert and verify?', mr: 'Assert आणि verify यात काय फरक आहे?' },
      a: { en: 'Assert stops the test when the check fails; verify notes the failure and lets the test go on. The word verify comes from the older Selenium IDE. In TestNG you get the same effect with SoftAssert.', mr: 'Check fail झाला की assert test थांबवतो; verify failure नोंदवून test पुढे जाऊ देतो. Verify हा शब्द जुन्या Selenium IDE मधून आला. TestNG मध्ये तोच परिणाम SoftAssert ने मिळतो.' },
    },
    {
      q: { en: 'In what order do assertEquals parameters go in TestNG and JUnit?', mr: 'TestNG आणि JUnit मध्ये assertEquals चे parameters कोणत्या क्रमाने?' },
      a: { en: 'TestNG is assertEquals(actual, expected). JUnit is assertEquals(expected, actual). If you mix them up, the check still works, but the failure message is the wrong way round and misleads whoever reads it.', mr: 'TestNG मध्ये assertEquals(actual, expected). JUnit मध्ये assertEquals(expected, actual). उलटे लिहिले तरी check चालतो, पण failure message उलटा येतो आणि वाचणाऱ्याची दिशाभूल होते.' },
    },
    {
      q: { en: 'How many assertions should one test have?', mr: 'एका test मध्ये किती assertions असाव्यात?' },
      a: { en: 'As many as needed to prove one behaviour. A login test may check the URL and the welcome name, and that is still one idea. If a test checks login, search and payment, a failure does not tell you what is broken, so I split it.', mr: 'एक वर्तन सिद्ध करायला लागतील तितक्या. Login test URL आणि welcome नाव तपासू शकते, ती तरीही एकच कल्पना. एकाच test मध्ये login, search आणि payment असेल तर failure वरून काय मोडलं ते कळत नाही, म्हणून ती वेगळी करायची.' },
    },
  ],
  'se1-6': [
    {
      q: { en: 'What types of waits are there in Selenium?', mr: 'Selenium मध्ये कोणत्या प्रकारचे waits आहेत?' },
      a: { en: 'Implicit wait: one setting that makes every findElement keep trying. Explicit wait: WebDriverWait for one condition, such as clickable. Fluent wait: the general form, where I also set how often to check and which exceptions to ignore. WebDriverWait is a ready-made fluent wait.', mr: 'Implicit wait: प्रत्येक findElement ला प्रयत्न करत ठेवणारी एक setting. Explicit wait: clickable सारख्या एका अटीसाठी WebDriverWait. Fluent wait: सर्वसाधारण रूप, ज्यात किती वेळाने पाहायचं आणि कोणते exceptions सोडायचे तेही ठरवता येतं. WebDriverWait हा तयार fluent wait आहे.' },
    },
    {
      q: { en: 'Why is Thread.sleep a bad idea?', mr: 'Thread.sleep वाईट का?' },
      a: { en: 'It always waits the full time, even if the page is ready at once, and it still fails when the page is slower than the guess. A hundred sleeps of three seconds waste five minutes per run. An explicit wait continues the moment the condition is true.', mr: 'Page लगेच तयार झालं तरी ते पूर्ण वेळ थांबतं, आणि page अंदाजापेक्षा मंद असेल तर तरीही fail होतं. तीन seconds चे शंभर sleeps म्हणजे प्रत्येक run मध्ये पाच मिनिटं वाया. Explicit wait अट खरी झाली की लगेच पुढे जातो.' },
    },
    {
      q: { en: 'Why should you not mix implicit and explicit waits?', mr: 'Implicit आणि explicit waits एकत्र का वापरू नयेत?' },
      a: { en: 'The Selenium documentation warns that the total waiting time becomes unpredictable. The implicit wait runs inside each check of the explicit wait, so a 10-second and a 15-second wait can time out after 20. Teams usually set implicit to zero and use explicit waits only.', mr: 'Selenium documentation सांगतं की एकूण थांबण्याचा वेळ अनिश्चित होतो. Explicit wait च्या प्रत्येक तपासणीच्या आत implicit wait चालतो, म्हणून 10 आणि 15 seconds चे waits मिळून 20 seconds नंतर timeout होऊ शकतात. Teams सहसा implicit शून्य ठेवून फक्त explicit वापरतात.' },
    },
    {
      q: { en: 'What is the difference between presenceOfElementLocated, visibilityOfElementLocated and elementToBeClickable?', mr: 'presenceOfElementLocated, visibilityOfElementLocated आणि elementToBeClickable यात काय फरक आहे?' },
      a: { en: 'Presence means it is in the HTML, maybe hidden. Visibility means it is also shown and has a size. Clickable means visible and enabled. Before clicking I use clickable, and before reading text I use visibility.', mr: 'Presence म्हणजे HTML मध्ये आहे, कदाचित लपलेलं. Visibility म्हणजे ते दिसतंही आणि त्याला आकार आहे. Clickable म्हणजे दिसतं आणि enabled आहे. Click करण्याआधी clickable, text वाचण्याआधी visibility.' },
    },
  ],
  'se1-7': [
    {
      q: { en: 'How do you design an end-to-end UI regression suite?', mr: 'End-to-end UI regression suite कसा तयार कराल?' },
      a: { en: 'Pick the few journeys the business cannot live without, such as login, booking and payment. Each test creates its own data and checks the outcome the user cares about. Details and error cases go to API or unit tests, so the UI suite stays small and quick.', mr: 'ज्यांच्याशिवाय business चालणार नाही असे मोजके प्रवास निवडायचे, जसं login, booking आणि payment. प्रत्येक test स्वतःचा data तयार करते आणि user ला महत्त्वाचा निकाल तपासते. तपशील आणि error cases API किंवा unit tests मध्ये, म्हणजे UI suite छोटा आणि जलद राहतो.' },
    },
    {
      q: { en: 'What is the difference between smoke, sanity and regression testing?', mr: 'Smoke, sanity आणि regression testing यात काय फरक आहे?' },
      a: { en: 'Smoke is a quick check that the main functions of a new build work at all. Sanity is a narrow check that one fix or change works sensibly. Regression is the broad check that old features still work after the change.', mr: 'Smoke म्हणजे नवीन build ची मुख्य कामं चालतात का याची झटपट तपासणी. Sanity म्हणजे एक fix किंवा बदल नीट चालतो का याची मर्यादित तपासणी. Regression म्हणजे बदलानंतर जुनी features अजून चालतात का याची व्यापक तपासणी.' },
    },
    {
      q: { en: 'A regression test fails an hour before release. What do you do?', mr: 'Release च्या एक तास आधी regression test fail झाली. काय कराल?' },
      a: { en: 'Reproduce it by hand to learn whether it is the product or the test. If it is a real bug, I report the impact at once, so the owner can decide to fix, delay or switch the feature off. I never delete or skip a red test just to make the build green.', mr: 'प्रश्न product चा की test चा हे कळायला हाताने करून पाहायचं. खरा bug असेल तर परिणाम लगेच सांगायचा, म्हणजे जबाबदार व्यक्ती दुरुस्ती, उशीर किंवा feature बंद करणं ठरवू शकते. Build green दिसावा म्हणून red test कधीच delete किंवा skip करायची नाही.' },
    },
    {
      q: { en: 'How do you decide go or no-go for a release?', mr: 'Release साठी go की no-go कसं ठरवता?' },
      a: { en: 'Compare the results with the exit criteria agreed earlier: critical journeys pass, no open blocker, and known issues accepted by the owner. I give the facts and my recommendation with the risk in one sentence. The final decision belongs to the business.', mr: 'आधी ठरलेल्या exit criteria शी निकाल ताडायचे: महत्त्वाचे प्रवास pass, उघडा blocker नाही, आणि माहीत असलेले प्रश्न जबाबदार व्यक्तीने मान्य केलेत. वस्तुस्थिती, शिफारस आणि जोखीम एका वाक्यात द्यायची. अंतिम निर्णय business चा.' },
    },
    {
      q: { en: 'What test data strategy do you use for UI automation?', mr: 'UI automation साठी test data कसा सांभाळता?' },
      a: { en: 'Each test creates what it needs, ideally through an API because that is fast, with unique values such as a timestamp in the email. Shared accounts cause tests to disturb each other. Real customer data should not be used unless it is masked.', mr: 'प्रत्येक test लागणारा data स्वतः तयार करते, शक्यतो API ने कारण ते जलद, आणि email मध्ये timestamp सारख्या unique values. एकच account सगळ्यांनी वापरलं तर tests एकमेकांना त्रास देतात. Mask केल्याशिवाय खऱ्या customers चा data वापरायचा नाही.' },
    },
  ],
  'se2-1': [
    {
      q: { en: 'What is the Page Object Model, and why use it?', mr: 'Page Object Model म्हणजे काय, आणि ते का वापरायचं?' },
      a: { en: 'Each page or component gets a class that holds its locators and actions, and tests call those methods. When a locator changes, I fix it in one place instead of in fifty tests. Tests also read like business steps: loginPage.loginAs("asha", "secret").', mr: 'प्रत्येक page किंवा component साठी locators आणि कृती असलेली class, आणि tests त्या methods वापरतात. Locator बदलला तर पन्नास tests ऐवजी एकाच ठिकाणी दुरुस्ती. Tests ही business च्या पायऱ्यांसारख्या वाचता येतात: loginPage.loginAs("asha", "secret").' },
    },
    {
      q: { en: 'Should assertions be inside page objects?', mr: 'Assertions page objects मध्ये असाव्यात का?' },
      a: { en: 'Usually no. The page object offers data and actions, and the test decides what is right. Then the same page object works for both a successful and a failed login. A small check that the right page has loaded is accepted by many teams.', mr: 'सहसा नाही. Page object data आणि कृती देतो, आणि बरोबर काय ते test ठरवते. म्हणून तोच page object यशस्वी आणि अयशस्वी login दोन्हीसाठी चालतो. योग्य page load झालं का ही छोटी तपासणी अनेक teams ना मान्य असते.' },
    },
    {
      q: { en: 'What is Page Factory, and is it still recommended?', mr: 'Page Factory म्हणजे काय, आणि ते अजून वापरावं का?' },
      a: { en: 'It is a Selenium helper that fills fields marked with @FindBy, looking up the element when you use it. It still works, and you will see it in many older projects. Newer code often prefers plain By fields, because they are simpler and work well with explicit waits.', mr: '@FindBy लिहिलेले fields भरणारा Selenium चा helper, जो वापरताना element शोधतो. तो अजून चालतो आणि अनेक जुन्या projects मध्ये दिसतो. नवीन code मध्ये अनेकदा साधे By fields पसंत करतात, कारण ते सोपे असून explicit waits सोबत नीट चालतात.' },
    },
    {
      q: { en: 'What layers does a typical Selenium framework have?', mr: 'नेहमीच्या Selenium framework मध्ये कोणते थर असतात?' },
      a: { en: 'Tests at the top, page objects below, then a base layer that starts and stops the driver, helpers for waits and screenshots, configuration for URLs and browsers, and test data. Reporting and CI sit around it. The aim is that a test contains only what is being tested.', mr: 'वर tests, खाली page objects, मग driver सुरू-बंद करणारा base थर, waits आणि screenshots चे helpers, URLs आणि browsers साठी configuration, आणि test data. भोवती reporting आणि CI. Test मध्ये फक्त काय तपासतोय तेवढंच असावं हा उद्देश.' },
    },
  ],
  'se2-2': [
    {
      q: { en: 'How do you handle a web table in Selenium?', mr: 'Selenium मध्ये web table कसं हाताळाल?' },
      a: { en: "Find all rows with findElements, loop over them, and find the cells inside each row with row.findElement. To read one value I first find the row by a unique text, then take the cell I need. I search from the row, not from the driver, or I always get the first row's cell.", mr: 'findElements ने सगळ्या rows घेऊन loop करायचा, आणि प्रत्येक row मध्ये row.findElement ने cells शोधायचे. एक value हवी असेल तर आधी unique text वरून row, मग हवा तो cell. Driver वरून नाही, row वरून शोधायचं, नाहीतर नेहमी पहिल्या row चाच cell मिळतो.' },
    },
    {
      q: { en: 'How do you check that a column on a page is sorted?', mr: 'Page वरचा column क्रमाने लावलाय हे कसं तपासाल?' },
      a: { en: 'Read all the values into a list, convert them to numbers or dates, make a sorted copy and compare the two lists. Conversion matters: as text, "100" comes before "20". If the table has pages, one page alone does not prove the order.', mr: 'सगळ्या values यादीत घेऊन numbers किंवा dates मध्ये बदलायच्या, sorted प्रत बनवून दोन्ही याद्या ताडायच्या. बदलणं महत्त्वाचं: text म्हणून "100" हे "20" च्या आधी येतं. Table ला pages असतील तर एका page वरून क्रम सिद्ध होत नाही.' },
    },
    {
      q: { en: 'How do you find broken links on a page?', mr: 'Page वरचे broken links कसे शोधाल?' },
      a: { en: "Collect all a elements, read their href, and send an HTTP request to each with Java's HttpClient rather than clicking. A status of 400 or above is suspicious. I skip empty and mailto links, and I check a few results by hand, because some sites block automated requests.", mr: 'सगळे a elements घेऊन href वाचायचा, आणि click न करता Java च्या HttpClient ने प्रत्येकाला HTTP request पाठवायची. 400 किंवा त्यावरचा status संशयास्पद. रिकामे आणि mailto links सोडायचे, आणि काही निकाल हाताने तपासायचे, कारण काही sites automated requests अडवतात.' },
    },
    {
      q: { en: 'What is the difference between an array, a List and a Set in Java, and where do you use them in tests?', mr: 'Java मध्ये array, List आणि Set यात काय फरक आहे, आणि tests मध्ये कुठे वापरता?' },
      a: { en: 'An array has a fixed size. A List grows and keeps order, and findElements returns one. A Set holds no duplicates: getWindowHandles returns a Set, and putting names into a Set and comparing sizes shows whether a list on the page has repeats.', mr: 'Array चा आकार ठरलेला असतो. List वाढते आणि क्रम ठेवते; findElements तीच देतं. Set मध्ये duplicates नसतात: getWindowHandles Set देतं, आणि नावं Set मध्ये टाकून आकार ताडला की page वरच्या यादीत पुनरावृत्ती आहे का कळतं.' },
    },
  ],
  'se2-3': [
    {
      q: { en: 'How do you handle a JavaScript alert?', mr: 'JavaScript alert कसा हाताळाल?' },
      a: { en: 'Switch to it with driver.switchTo().alert(), then use accept(), dismiss(), getText() or sendKeys() for a prompt. I wait for it with ExpectedConditions.alertIsPresent(). A pop-up built in HTML is not an alert; that is handled with normal locators.', mr: 'driver.switchTo().alert() ने त्याकडे जाऊन accept(), dismiss(), getText() किंवा prompt साठी sendKeys(). ExpectedConditions.alertIsPresent() ने त्याची वाट पाहायची. HTML मध्ये बनवलेला pop-up म्हणजे alert नाही; तो साध्या locators ने हाताळतात.' },
    },
    {
      q: { en: 'What is StaleElementReferenceException, and how do you fix it?', mr: 'StaleElementReferenceException म्हणजे काय, आणि तो कसा सोडवाल?' },
      a: { en: 'The element I found earlier is no longer attached to the page, because the page refreshed or redrew that part. Find it again after the change. Keeping By locators instead of stored WebElements avoids most cases, and waiting for stalenessOf the old element shows that the redraw has happened.', mr: 'आधी सापडलेलं element आता page ला जोडलेलं नाही, कारण page refresh झालं किंवा तो भाग पुन्हा काढला गेला. बदलानंतर ते पुन्हा शोधायचं. WebElements जपण्याऐवजी By locators ठेवले की बहुतेक वेळा हे टळतं, आणि जुन्या element च्या stalenessOf ची वाट पाहिली की redraw झाल्याचं कळतं.' },
    },
    {
      q: { en: 'How do you work with an iframe?', mr: 'iframe सोबत कसं काम करता?' },
      a: { en: 'The driver sees only one document at a time, so I switch into the frame by id, name, index or element, do the work, and return with switchTo().defaultContent(). ExpectedConditions.frameToBeAvailableAndSwitchToIt waits and switches together. Forgetting to switch back is a common cause of NoSuchElementException.', mr: 'Driver ला एका वेळी एकच document दिसतं, म्हणून id, name, index किंवा element ने frame मध्ये जायचं, काम करायचं आणि switchTo().defaultContent() ने परतायचं. ExpectedConditions.frameToBeAvailableAndSwitchToIt थांबणं आणि switch एकत्र करतं. परत यायला विसरणं हे NoSuchElementException चं नेहमीचं कारण.' },
    },
    {
      q: { en: 'How do you switch to a new browser tab?', mr: 'नवीन browser tab वर कसं जाल?' },
      a: { en: 'Save the current getWindowHandle(), click the link, wait until numberOfWindowsToBe(2), then loop over getWindowHandles() and switch to the one that is not the original. Afterwards close it and switch back. Selenium 4 can also open one with switchTo().newWindow(WindowType.TAB).', mr: 'चालू getWindowHandle() जपायचा, link click करायची, numberOfWindowsToBe(2) पर्यंत थांबायचं, मग getWindowHandles() मधून मूळ नसलेल्यावर switch करायचं. नंतर तो बंद करून परत यायचं. Selenium 4 मध्ये switchTo().newWindow(WindowType.TAB) ने नवीन tab उघडताही येतो.' },
    },
  ],
  'se2-4': [
    {
      q: { en: 'What is the order of TestNG annotations?', mr: 'TestNG annotations चा क्रम काय?' },
      a: { en: 'BeforeSuite, BeforeTest, BeforeClass, BeforeMethod, then the @Test, then AfterMethod, AfterClass, AfterTest, AfterSuite. BeforeMethod and AfterMethod repeat for every test method. "Test" in BeforeTest means the <test> tag in testng.xml, not one method.', mr: 'BeforeSuite, BeforeTest, BeforeClass, BeforeMethod, मग @Test, मग AfterMethod, AfterClass, AfterTest, AfterSuite. BeforeMethod आणि AfterMethod प्रत्येक test method ला पुन्हा चालतात. BeforeTest मधला "Test" म्हणजे testng.xml मधला <test> tag, एक method नाही.' },
    },
    {
      q: { en: 'What is a DataProvider?', mr: 'DataProvider म्हणजे काय?' },
      a: { en: 'A method that supplies rows of data, usually Object[][], and the test runs once per row. One login test can then cover ten combinations, each reported separately. The data can also be read from CSV, Excel or JSON inside that method.', mr: 'Data च्या rows, सहसा Object[][], देणारी method, आणि test प्रत्येक row साठी एकदा चालते. एकच login test दहा combinations तपासते, प्रत्येकाचा वेगळा report. त्याच method मध्ये CSV, Excel किंवा JSON मधून data वाचताही येतो.' },
    },
    {
      q: { en: 'How do you run only some tests, or run tests in parallel, with TestNG?', mr: 'TestNG मध्ये काहीच tests किंवा parallel tests कशा चालवाल?' },
      a: { en: 'Mark tests with groups, such as smoke, and include that group in testng.xml or in the Maven command. For parallel runs set parallel="methods" and thread-count in testng.xml. Then each thread needs its own driver, usually kept in a ThreadLocal, or the tests will share one browser.', mr: 'Tests ना smoke सारखे groups द्यायचे आणि testng.xml किंवा Maven command मध्ये तो group घ्यायचा. Parallel साठी testng.xml मध्ये parallel="methods" आणि thread-count. मग प्रत्येक thread ला स्वतःचा driver हवा, सहसा ThreadLocal मध्ये, नाहीतर tests एकच browser वापरतील.' },
    },
    {
      q: { en: 'Is dependsOnMethods a good idea?', mr: 'dependsOnMethods ही चांगली कल्पना आहे का?' },
      a: { en: 'I use it sparingly. If the first test fails, the dependent ones are skipped, which is clear, but they also cannot run alone or in any order. It is better for each test to prepare what it needs, for example create the booking through an API before cancelling it.', mr: 'क्वचितच वापरायचं. पहिली test fail झाली तर अवलंबून असलेल्या skip होतात, ते स्पष्ट असतं, पण त्या एकट्या किंवा कोणत्याही क्रमाने चालू शकत नाहीत. प्रत्येक test ने लागणारं स्वतः तयार करणं चांगलं, उदा. cancel करण्याआधी API ने booking तयार करणं.' },
    },
  ],
  'se2-5': [
    {
      q: { en: 'What is a flaky test, and what causes it?', mr: 'Flaky test म्हणजे काय, आणि ती कशामुळे होते?' },
      a: { en: 'A test that passes and fails without any change in the code. The usual causes are missing waits, shared test data, dependence on the order of tests, weak locators and an unstable environment. It is dangerous because people stop trusting red results.', mr: 'Code मध्ये काहीही न बदलता कधी pass कधी fail होणारी test. नेहमीची कारणं: waits नसणं, सामाईक test data, tests च्या क्रमावर अवलंबून असणं, कमकुवत locators आणि अस्थिर environment. लोक red निकालावर विश्वास ठेवणं सोडतात, म्हणून ती धोकादायक.' },
    },
    {
      q: { en: 'How do you fix a flaky test step by step?', mr: 'Flaky test पायरी-पायरीने कशी दुरुस्त कराल?' },
      a: { en: 'Collect evidence from failed runs: screenshot, log and the exact line. Run it many times to reproduce it, alone and with the others. Then fix the cause, such as a proper wait or its own data, and run it many times again. If it blocks the team meanwhile, quarantine it with a ticket.', mr: 'Fail झालेल्या runs मधून पुरावा: screenshot, log आणि नेमकी ओळ. एकटी आणि इतरांसोबत अनेकदा चालवून पुन्हा घडवायची. मग कारण दुरुस्त करायचं, जसं योग्य wait किंवा स्वतःचा data, आणि पुन्हा अनेकदा चालवायची. तोपर्यंत team अडत असेल तर ticket सह बाजूला ठेवायची.' },
    },
    {
      q: { en: 'Are automatic retries a good solution for flaky tests?', mr: 'Flaky tests साठी automatic retry हा चांगला उपाय आहे का?' },
      a: { en: 'They are a bandage. One retry can keep a pipeline moving through a network glitch, but it also hides real bugs that appear only sometimes. If we use retries, every test that passed only on retry must be reported and looked at.', mr: 'ती फक्त पट्टी आहे. एक retry network च्या अडचणीत pipeline चालू ठेवते, पण कधीकधीच दिसणारे खरे bugs ही लपवते. Retry वापरली तर फक्त retry वर pass झालेली प्रत्येक test report करून पाहायलाच हवी.' },
    },
    {
      q: { en: 'Tests pass on your machine but fail in CI. What do you check?', mr: 'Tests तुमच्या machine वर pass पण CI मध्ये fail होतात. काय तपासाल?' },
      a: { en: 'What is different: headless mode and window size, browser version, slower machine, time zone and language, environment variables, and tests running in parallel. I look at the CI screenshot first, since a smaller window often hides a button behind a menu.', mr: 'काय वेगळं आहे: headless mode आणि window size, browser version, मंद machine, time zone आणि भाषा, environment variables, आणि parallel चालणाऱ्या tests. आधी CI चा screenshot पाहायचा, कारण छोट्या window मध्ये button अनेकदा menu मागे जातं.' },
    },
  ],
  'se2-6': [
    {
      q: { en: 'How do you measure whether an automation suite is useful?', mr: 'Automation suite उपयोगी आहे का हे कसं मोजता?' },
      a: { en: 'By the real bugs it catches, how often a red result is a true problem, how long it takes to run and how much repair it needs. The number of tests says little. Two hundred reliable tests help more than two thousand nobody trusts.', mr: 'ती किती खरे bugs पकडते, red निकाल किती वेळा खरा प्रश्न असतो, चालायला किती वेळ लागतो आणि किती दुरुस्ती लागते यावरून. Tests ची संख्या फारसं सांगत नाही. कोणीच विश्वास न ठेवणाऱ्या दोन हजारांपेक्षा दोनशे भरवशाच्या tests जास्त उपयोगी.' },
    },
    {
      q: { en: 'Twenty tests failed last night. How do you triage them?', mr: 'काल रात्री वीस tests fail झाल्या. Triage कसं कराल?' },
      a: { en: 'Group them by error message first, because twenty failures often have one cause, like a login that is down. Then decide for each group: product bug, test bug, environment or flaky. Product bugs get reported with evidence, and the others get an owner, so nothing is just rerun and forgotten.', mr: 'आधी error message नुसार गट करायचे, कारण वीस failures चं अनेकदा एकच कारण असतं, जसं login बंद. मग प्रत्येक गट ठरवायचा: product bug, test bug, environment की flaky. Product bugs पुराव्यासह report, आणि बाकींना जबाबदार व्यक्ती, म्हणजे नुसतं rerun करून विसरलं जात नाही.' },
    },
    {
      q: { en: 'Explain your automation framework in an interview: what should you cover?', mr: 'Interview मध्ये तुमचं automation framework समजावताना काय सांगायचं?' },
      a: { en: 'Say the tools first: language, Selenium, test runner, build tool. Then the structure: tests, page objects, driver setup, data and configuration. Then how it runs in CI and how results are reported. End with one problem you solved. I describe only what I have really used, because follow-up questions come quickly.', mr: 'आधी tools: language, Selenium, test runner, build tool. मग रचना: tests, page objects, driver setup, data आणि configuration. मग CI मध्ये कसं चालतं आणि निकाल कसे report होतात. शेवटी सोडवलेला एक प्रश्न. खरंच वापरलेलंच सांगायचं, कारण पुढचे प्रश्न लगेच येतात.' },
    },
    {
      q: { en: 'What is the test automation pyramid?', mr: 'Test automation pyramid म्हणजे काय?' },
      a: { en: 'Many fast unit tests at the bottom, fewer API or integration tests in the middle, and a small number of UI tests at the top. UI tests are slow and break more easily. If a rule can be checked through the API, it should not need a browser.', mr: 'तळाशी अनेक जलद unit tests, मध्ये त्यापेक्षा कमी API किंवा integration tests, आणि वर थोड्याच UI tests. UI tests मंद असतात आणि सहज मोडतात. एखादा नियम API ने तपासता येत असेल तर browser लागू नये.' },
    },
    {
      q: { en: 'What does a useful failure report from an automated test contain?', mr: 'Automated test च्या उपयोगी failure report मध्ये काय असतं?' },
      a: { en: 'The test name in plain words, the step that failed, expected and actual values, a screenshot, the page URL, the log, and the build and browser. With that, a developer can often see the cause without running anything.', mr: 'सोप्या शब्दांतलं test चं नाव, fail झालेली पायरी, expected आणि actual values, screenshot, page URL, log, आणि build व browser. एवढं असेल तर developer ला काहीही न चालवता अनेकदा कारण कळतं.' },
    },
  ],
  'pw0-1': [
    {
      q: { en: 'What is Playwright, and what does it give you out of the box?', mr: 'Playwright म्हणजे काय, आणि त्यात सुरुवातीपासून काय मिळतं?' },
      a: { en: 'It is an open-source tool from Microsoft for testing web apps in Chromium, Firefox and WebKit. With Playwright Test you get a runner, assertions, parallel runs, screenshots, traces and an HTML report. It has versions for TypeScript, JavaScript, Python, Java and .NET.', mr: 'Chromium, Firefox आणि WebKit मध्ये web apps तपासायचं Microsoft चं open-source tool. Playwright Test सोबत runner, assertions, parallel runs, screenshots, traces आणि HTML report मिळतो. TypeScript, JavaScript, Python, Java आणि .NET साठी ते उपलब्ध आहे.' },
    },
    {
      q: { en: 'How is Playwright different from Selenium?', mr: 'Playwright हे Selenium पेक्षा कसं वेगळं आहे?' },
      a: { en: 'Playwright waits for elements automatically, can mock the network and includes a test runner. Selenium uses the W3C WebDriver standard, supports more languages, can drive the real Safari, and has a huge community. I would choose Playwright for a new web project, but Selenium makes sense where a large suite already exists.', mr: 'Playwright elements साठी आपोआप थांबतं, network mock करू शकतं आणि त्यात test runner असतो. Selenium W3C WebDriver standard वापरतं, जास्त languages मध्ये मिळतं, खरा Safari चालवू शकतं, आणि त्याचा समुदाय मोठा आहे. नवीन web project साठी Playwright, पण मोठा suite आधीच असेल तिथे Selenium योग्य.' },
    },
    {
      q: { en: 'Can Playwright test Safari and mobile phones?', mr: 'Playwright Safari आणि mobile phones तपासू शकतं का?' },
      a: { en: 'It runs WebKit, the engine behind Safari, which finds most Safari problems but is not the exact Safari app. For phones it emulates screen size, touch and user agent. That is good for layout, but final checks on a real device are still needed.', mr: 'ते WebKit चालवतं, जे Safari चं engine आहे; त्यात Safari चे बहुतेक प्रश्न सापडतात पण ते अगदी Safari app नाही. Phones साठी screen size, touch आणि user agent ची नक्कल करतं. Layout साठी चांगलं, पण शेवटची तपासणी खऱ्या device वर हवीच.' },
    },
    {
      q: { en: 'What is a browser context in Playwright?', mr: 'Playwright मधला browser context म्हणजे काय?' },
      a: { en: 'It is like a fresh private window inside one browser, with its own cookies and storage. Playwright Test gives every test a new context, so tests do not affect each other, and creating one is very fast. Two contexts in one test can act as two users chatting.', mr: 'एकाच browser मधली नवीन private window, स्वतःच्या cookies आणि storage सह. Playwright Test प्रत्येक test ला नवीन context देतं, म्हणून tests एकमेकांवर परिणाम करत नाहीत, आणि तो खूप पटकन तयार होतो. एका test मधले दोन contexts म्हणजे chat करणारे दोन users होऊ शकतात.' },
    },
  ],
  'pw0-2': [
    {
      q: { en: 'What is the difference between TypeScript and JavaScript?', mr: 'TypeScript आणि JavaScript यात काय फरक आहे?' },
      a: { en: 'TypeScript is JavaScript with types. The editor and compiler warn you when you pass a number where a string is expected. The types are removed before the code runs. Playwright runs TypeScript directly but does not check the types, so teams also run tsc.', mr: 'TypeScript म्हणजे types असलेलं JavaScript. String हवी तिथे number दिला तर editor आणि compiler इशारा देतात. Code चालण्याआधी types काढले जातात. Playwright TypeScript थेट चालवतं पण types तपासत नाही, म्हणून teams tsc ही चालवतात.' },
    },
    {
      q: { en: 'What do async and await do?', mr: 'async आणि await काय करतात?' },
      a: { en: 'Browser actions take time and return a Promise, which is a result that will come later. await pauses this function until the result is ready, and async marks a function that may use await. The rest of the program is not blocked meanwhile.', mr: 'Browser च्या कृतींना वेळ लागतो आणि त्या Promise देतात, म्हणजे नंतर येणारा निकाल. await निकाल तयार होईपर्यंत हे function थांबवतं, आणि await वापरणाऱ्या function ला async लिहितात. तोपर्यंत बाकी program अडत नाही.' },
    },
    {
      q: { en: 'What happens if you forget await in a Playwright test?', mr: 'Playwright test मध्ये await विसरलं तर काय होतं?' },
      a: { en: 'The test moves on before the action or check is finished. It may pass without checking anything, or fail later with a strange message. The ESLint rule no-floating-promises finds these, so I turn it on in the project.', mr: 'कृती किंवा check पूर्ण होण्याआधीच test पुढे जाते. काहीही न तपासता pass होऊ शकते, किंवा नंतर विचित्र message ने fail. ESLint चा no-floating-promises नियम हे शोधतो, म्हणून project मध्ये तो सुरू ठेवायचा.' },
    },
    {
      q: { en: 'What is the difference between let, const and var?', mr: 'let, const आणि var यात काय फरक आहे?' },
      a: { en: 'const cannot be given a new value, let can, and both live only inside their block. var is the old form that lives in the whole function and causes surprises. I use const by default. Note that the contents of a const array or object can still change.', mr: 'const ला नवीन value देता येत नाही, let ला येते, आणि दोन्ही फक्त त्यांच्या block मध्ये असतात. var हे जुनं रूप, जे संपूर्ण function मध्ये राहतं आणि घोळ करतं. Default const वापरायचं. const array किंवा object च्या आतला मजकूर मात्र बदलू शकतो.' },
    },
  ],
  'pw1-1': [
    {
      q: { en: 'Describe the structure of a Playwright test.', mr: 'Playwright test ची रचना सांगा.' },
      a: { en: 'Import test and expect, then call test with a clear name and an async function that receives { page }. Inside: go to a page, act, and assert. page is a fixture, which means Playwright creates it before the test and closes it afterwards.', mr: 'test आणि expect import करायचं, मग स्पष्ट नाव आणि { page } घेणारं async function देऊन test लिहायची. आत: page वर जाणं, कृती, आणि assert. page हे fixture आहे, म्हणजे Playwright ते test आधी तयार करतं आणि नंतर बंद करतं.' },
    },
    {
      q: { en: 'What goes into playwright.config.ts?', mr: 'playwright.config.ts मध्ये काय असतं?' },
      a: { en: 'Shared settings: the test folder, baseURL, timeouts, retries, number of workers, reporters, and what to save on failure, such as traces. projects defines which browsers or devices to run. webServer can start the app before the tests.', mr: 'सामाईक settings: test folder, baseURL, timeouts, retries, workers ची संख्या, reporters, आणि failure वर काय जपायचं, जसं traces. projects मध्ये कोणते browsers किंवा devices ते ठरतं. webServer tests आधी app सुरू करू शकतं.' },
    },
    {
      q: { en: 'How do you run one test, one file or one browser from the command line?', mr: 'Command line वरून एक test, एक file किंवा एक browser कसा चालवाल?' },
      a: { en: 'npx playwright test login.spec.ts runs one file, -g "wrong password" runs tests whose title matches, and --project=firefox picks a browser. While debugging I can write test.only, but CI should use forbidOnly so it is never merged by mistake.', mr: 'npx playwright test login.spec.ts एक file चालवतं, -g "wrong password" नाव जुळणाऱ्या tests, आणि --project=firefox browser निवडतं. Debug करताना test.only लिहिता येतं, पण चुकून merge होऊ नये म्हणून CI मध्ये forbidOnly हवं.' },
    },
    {
      q: { en: 'How do you read a failed Playwright test report?', mr: 'Fail झालेल्या Playwright test चा report कसा वाचाल?' },
      a: { en: 'Look at the error first: expected, received and the locator. The call log shows what Playwright was waiting for. If that is not enough, I open the trace, which shows the page before and after every step together with network and console.', mr: 'आधी error: expected, received आणि locator. Call log मध्ये Playwright कशाची वाट पाहत होतं ते दिसतं. तेवढं पुरत नसेल तर trace उघडायचा, ज्यात प्रत्येक पायरीच्या आधीचं आणि नंतरचं page, network आणि console दिसतं.' },
    },
  ],
  'pw1-2': [
    {
      q: { en: 'Which locators does Playwright recommend, and why?', mr: 'Playwright कोणते locators सुचवतं, आणि का?' },
      a: { en: 'Locators that match what the user sees: getByRole with a name first, then getByLabel, getByPlaceholder and getByText. getByTestId is a good choice when nothing visible is stable. They survive layout and CSS changes, and getByRole also shows when a button is not accessible.', mr: 'User ला दिसतं त्यावर आधारित: आधी नावासह getByRole, मग getByLabel, getByPlaceholder आणि getByText. दिसणारं काहीच स्थिर नसेल तर getByTestId चांगलं. Layout आणि CSS बदलले तरी ते टिकतात, आणि button accessible नसेल तर getByRole वरून तेही कळतं.' },
    },
    {
      q: { en: 'What is strict mode in Playwright?', mr: 'Playwright मधला strict mode म्हणजे काय?' },
      a: { en: 'If an action needs one element and the locator matches several, Playwright throws an error instead of guessing. That stops a test from clicking the wrong Delete button. The right fix is a more precise locator or a filter; first() is right only when position really matters.', mr: 'कृतीला एकच element हवं आणि locator ला अनेक जुळले तर Playwright अंदाज न लावता error देतं. त्यामुळे चुकीचा Delete button click होत नाही. योग्य उपाय म्हणजे जास्त नेमका locator किंवा filter; जागा खरंच महत्त्वाची असेल तरच first().' },
    },
    {
      q: { en: 'What is the difference between a Playwright locator and a Selenium WebElement?', mr: 'Playwright locator आणि Selenium WebElement यात काय फरक आहे?' },
      a: { en: 'A WebElement points to one element found at one moment, so it can become stale. A locator is a description that is searched again each time it is used. That is why the stale element problem practically disappears in Playwright.', mr: 'WebElement हे एका क्षणी सापडलेल्या एका element कडे बोट दाखवतं, म्हणून ते stale होऊ शकतं. Locator हे वर्णन आहे, प्रत्येक वापराच्या वेळी पुन्हा शोधलं जातं. म्हणूनच Playwright मध्ये stale element चा प्रश्न जवळजवळ नाहीसा होतो.' },
    },
    {
      q: { en: 'getByRole does not find a button that you can see. What could be wrong?', mr: 'दिसणारा button getByRole ला सापडत नाही. काय चुकलं असेल?' },
      a: { en: 'It may be a styled div or link rather than a real button, or its accessible name may differ from the visible text, for example because of an aria-label. I check it with the locator picker or the accessibility tab. A clickable div without a role is also an accessibility bug worth reporting.', mr: 'तो खरा button नसून style केलेला div किंवा link असेल, किंवा aria-label मुळे accessible name दिसणाऱ्या text पेक्षा वेगळं असेल. Locator picker किंवा accessibility tab मध्ये पाहायचं. Role नसलेला, click होणारा div हा report करण्यासारखा accessibility bug ही आहे.' },
    },
  ],
  'pw1-3': [
    {
      q: { en: 'What is the difference between fill() and pressSequentially()?', mr: 'fill() आणि pressSequentially() यात काय फरक आहे?' },
      a: { en: 'fill() sets the whole text at once and replaces what was there. pressSequentially() sends one key after another, like a person. I use fill() normally, and the other only when the page reacts to each key, such as a search box with suggestions.', mr: 'fill() संपूर्ण text एकदम भरतं आणि आधीचा बदलतं. pressSequentially() माणसासारखं एकामागून एक key पाठवतं. नेहमी fill(), आणि page प्रत्येक key ला प्रतिसाद देत असेल, जसं suggestions असलेला search box, तेव्हाच दुसरं.' },
    },
    {
      q: { en: 'What does Playwright check before it clicks?', mr: 'Click करण्याआधी Playwright काय तपासतं?' },
      a: { en: 'That the locator matches exactly one element and that it is visible, stable, enabled and able to receive the click, meaning nothing covers it. It keeps checking until the timeout. If a test times out there, the call log says which check failed.', mr: 'Locator ला नेमकं एक element जुळतं, आणि ते visible, stable, enabled आहे व click त्यालाच मिळेल, म्हणजे त्यावर काही नाही. Timeout पर्यंत ते पुन्हा पाहत राहतं. तिथे timeout झाला तर कोणता check fail झाला ते call log सांगतो.' },
    },
    {
      q: { en: 'When would you use click({ force: true })?', mr: 'click({ force: true }) कधी वापराल?' },
      a: { en: 'Almost never. It skips the checks that nothing covers the element and similar, so the test may do something a real user cannot. If a normal click fails, I first find out why, because the overlay may be the actual bug.', mr: 'जवळजवळ कधीच नाही. ते element वर काही आहे का यासारखे checks वगळतं, म्हणून test खरा user करू शकत नाही असं काही करू शकते. साधा click fail झाला तर आधी कारण शोधायचं, कारण तो overlay च खरा bug असू शकतो.' },
    },
    {
      q: { en: 'How do you upload and download files in Playwright?', mr: 'Playwright मध्ये file upload आणि download कसं कराल?' },
      a: { en: "Upload with setInputFiles() on the file input, so the operating system dialog is never opened. For a download, start page.waitForEvent('download') before the click, await it after, and save the file with saveAs(). Then I check its name and content, not only that something came down.", mr: "Upload साठी file input वर setInputFiles(), म्हणजे operating system चा dialog उघडतच नाही. Download साठी click आधी page.waitForEvent('download') सुरू करायचं, नंतर await करायचं आणि saveAs() ने file जपायची. मग फक्त काहीतरी आलं एवढं नाही, तर नाव आणि मजकूरही तपासायचा." },
    },
  ],
  'pw1-4': [
    {
      q: { en: 'What is a web-first assertion?', mr: 'Web-first assertion म्हणजे काय?' },
      a: { en: "An assertion on a locator or page that retries until it is true or the timeout ends, 5 seconds by default. await expect(locator).toHaveText('Saved') waits for the text. expect(await locator.textContent()).toBe('Saved') reads once and can be flaky.", mr: "Locator किंवा page वरचं assertion, जे खरं होईपर्यंत किंवा timeout, default 5 seconds, संपेपर्यंत पुन्हा तपासतं. await expect(locator).toHaveText('Saved') text ची वाट पाहतं. expect(await locator.textContent()).toBe('Saved') एकदाच वाचतं आणि flaky होऊ शकतं." },
    },
    {
      q: { en: 'What is the difference between toHaveText and toContainText?', mr: 'toHaveText आणि toContainText यात काय फरक आहे?' },
      a: { en: "With a string, toHaveText needs the whole text to match, after extra spaces are cleaned up. toContainText is satisfied by a part. I prefer toHaveText for prices and status, because toContainText('100') would also accept 1100.", mr: "String दिली तर toHaveText ला, जास्तीच्या spaces काढून, संपूर्ण text जुळायला हवा. toContainText ला एक भाग पुरतो. किंमत आणि status साठी toHaveText बरं, कारण toContainText('100') हे 1100 सुद्धा मान्य करेल." },
    },
    {
      q: { en: 'What timeouts does Playwright have by default?', mr: 'Playwright मध्ये default कोणते timeouts असतात?' },
      a: { en: 'A test has 30 seconds and an expect has 5 seconds. Actions and navigation have no limit of their own by default, so the test timeout stops them. When one page is truly slow, I raise the timeout for that one check instead of for everything.', mr: 'Test ला 30 seconds आणि expect ला 5 seconds. Actions आणि navigation ला default स्वतःची मर्यादा नसते, म्हणून test timeout त्यांना थांबवतो. एखादं page खरंच मंद असेल तर सगळ्यांचा नाही, फक्त त्या एका check चा timeout वाढवायचा.' },
    },
    {
      q: { en: 'How do you assert that something is NOT on the page?', mr: 'एखादी गोष्ट page वर नाही हे कसं assert कराल?' },
      a: { en: 'await expect(locator).toBeHidden() or toHaveCount(0). There is a trap: right after loading, the thing may simply not have arrived yet, so the check passes too early. So I first wait for something that proves the page is ready, and then check the absence.', mr: 'await expect(locator).toBeHidden() किंवा toHaveCount(0). यात एक सापळा आहे: load नंतर लगेच ती गोष्ट अजून आलेलीच नसेल, म्हणून check लवकर pass होतो. म्हणून आधी page तयार असल्याचं सिद्ध करणाऱ्या गोष्टीची वाट पाहायची, मग नसणं तपासायचं.' },
    },
  ],
  'pw1-5': [
    {
      q: { en: 'How do you find one card in a list and click its button?', mr: 'यादीतलं एक card शोधून त्याचा button कसा click कराल?' },
      a: { en: "Filter the list and then search inside the match: page.getByRole('listitem').filter({ hasText: 'Yoga Mat' }).getByRole('button', { name: 'Add' }).click(). This reads like a sentence and keeps working when the order changes.", mr: "यादी filter करून जुळलेल्यात शोधायचं: page.getByRole('listitem').filter({ hasText: 'Yoga Mat' }).getByRole('button', { name: 'Add' }).click(). हे वाक्यासारखं वाचता येतं आणि क्रम बदलला तरी चालतं." },
    },
    {
      q: { en: 'Why is count() or allTextContents() sometimes wrong?', mr: 'count() किंवा allTextContents() कधी चुकीचं उत्तर का देतात?' },
      a: { en: 'They return what is there at this moment and do not wait. If the list is still loading, you get 0 or a partial list. I put await expect(items).toHaveCount(5) before them, or use toHaveText with an array, which retries.', mr: 'त्या क्षणी जे आहे तेच देतात, थांबत नाहीत. यादी अजून load होत असेल तर 0 किंवा अर्धी यादी मिळते. त्याआधी await expect(items).toHaveCount(5) लिहायचं, किंवा array सह toHaveText वापरायचं, जे पुन्हा तपासतं.' },
    },
    {
      q: { en: 'How do you check every item in a list with Playwright?', mr: 'Playwright मध्ये यादीतली प्रत्येक गोष्ट कशी तपासाल?' },
      a: { en: "First assert the expected count, so an empty list cannot pass. Then loop: for (const card of await cards.all()) and assert on each. If I know all the texts, await expect(cards).toHaveText(['A', 'B', 'C']) checks the count, the order and the content together.", mr: "आधी अपेक्षित संख्या, म्हणजे रिकामी यादी pass होत नाही. मग loop: for (const card of await cards.all()) आणि प्रत्येकावर assert. सगळे texts माहीत असतील तर await expect(cards).toHaveText(['A', 'B', 'C']) संख्या, क्रम आणि मजकूर एकत्र तपासतं." },
    },
    {
      q: { en: 'How do you test infinite scrolling or lazy loading?', mr: 'Infinite scrolling किंवा lazy loading कसं तपासाल?' },
      a: { en: 'Count the items, scroll the last one into view, then wait until the count grows. I repeat until the end and check that nothing is repeated and an end message appears. I also check what happens when the request for the next part fails.', mr: 'Items मोजायचे, शेवटचा दिसेपर्यंत scroll करायचं, मग संख्या वाढेपर्यंत थांबायचं. शेवटपर्यंत पुन्हा करून काही पुन्हा आलं नाही ना आणि शेवटचा message दिसतो का ते पाहायचं. पुढच्या भागाची request fail झाली तर काय होतं तेही.' },
    },
  ],
  'pw1-6': [
    {
      q: { en: 'How do you decide what an end-to-end test should assert?', mr: 'End-to-end test ने काय assert करावं हे कसं ठरवता?' },
      a: { en: 'I ask what the user would complain about if it were wrong: the price, the date, the booking number, the status. I assert those at the end and at the important points on the way. Colours or exact help texts would only make the test break often.', mr: 'चुकलं तर user कशाची तक्रार करेल हे विचारायचं: किंमत, तारीख, booking number, status. ते शेवटी आणि वाटेतल्या महत्त्वाच्या ठिकाणी assert करायचं. रंग किंवा मदतीचा नेमका मजकूर तपासला तर test फक्त वारंवार मोडेल.' },
    },
    {
      q: { en: 'Two parts of the screen disagree. The status says Delivered but the history says In transit. How do you handle it?', mr: 'Screen चे दोन भाग वेगळं सांगतात. Status Delivered पण history In transit. काय कराल?' },
      a: { en: 'It is a bug even before I know which one is right. I capture both, check the API response and the stored data to see which value is correct, and report where the difference starts. I also add an assertion that compares the two, so it cannot return unnoticed.', mr: 'कोणतं बरोबर हे कळण्याआधीच हा bug आहे. दोन्ही नोंदवायचे, कोणती value बरोबर ते API response आणि साठवलेल्या data मध्ये पाहायचं, आणि फरक कुठे सुरू होतो ते report करायचं. दोन्ही ताडणारं assertion ही जोडायचं, म्हणजे तो पुन्हा नकळत येणार नाही.' },
    },
    {
      q: { en: 'How do you test the same flow with many different inputs in Playwright?', mr: 'Playwright मध्ये तोच flow अनेक वेगळ्या inputs सह कसा तपासाल?' },
      a: { en: 'Put the cases in an array and create a test for each in a loop, with the input in the title. Every case is then reported and can fail on its own. I keep the list to values that test different things, not twenty versions of the same.', mr: 'Cases array मध्ये ठेवून loop मध्ये प्रत्येकासाठी test तयार करायची, title मध्ये input सह. मग प्रत्येक case चा वेगळा report मिळतो आणि तो स्वतंत्र fail होऊ शकतो. एकाच गोष्टीची वीस रूपं नाही, तर वेगळं काही तपासणाऱ्या values च ठेवायच्या.' },
    },
    {
      q: { en: 'Your suite takes 40 minutes. How would you make it faster?', mr: 'तुमचा suite 40 मिनिटं घेतो. तो जलद कसा कराल?' },
      a: { en: 'Run tests in parallel with more workers and split them over machines with sharding. Log in once and reuse the state. Create data through the API, not the screen. Then remove sleeps, delete duplicate tests and move detailed checks down to API level.', mr: 'जास्त workers ने parallel चालवायचं आणि sharding ने अनेक machines वर वाटायचं. एकदाच login करून ती state वापरायची. Data screen वरून नाही, API ने तयार करायचा. मग sleeps काढायचे, duplicate tests काढायच्या आणि तपशीलवार checks API पातळीवर न्यायचे.' },
    },
    {
      q: { en: 'What do you do when requirements are unclear?', mr: 'Requirements स्पष्ट नसतील तर काय करता?' },
      a: { en: 'Ask early, with a concrete example: "If a bag is scanned twice in one minute, should we show one entry or two?" An example gets a quick answer. I write the answer in the ticket, so developer, tester and product owner share the same rule.', mr: 'लवकर, ठोस उदाहरण देऊन विचारायचं: "एक bag एका मिनिटात दोनदा scan झाली तर एक नोंद दाखवायची की दोन?" उदाहरणाला पटकन उत्तर मिळतं. उत्तर ticket मध्ये लिहायचं, म्हणजे developer, tester आणि product owner यांचा नियम एकच राहतो.' },
    },
  ],
  'pw2-1': [
    {
      q: { en: 'What are fixtures in Playwright?', mr: 'Playwright मधले fixtures म्हणजे काय?' },
      a: { en: 'Ready-made things a test asks for by name, such as page, context and request. Playwright sets them up and cleans them up. I can add my own with test.extend, for example a loggedInPage or a page object, and only the tests that ask for it pay the cost.', mr: 'Test नावाने मागते त्या तयार गोष्टी, जसं page, context आणि request. Playwright त्या तयार करतं आणि नंतर साफ करतं. test.extend ने स्वतःचे जोडता येतात, जसं loggedInPage किंवा page object, आणि मागणाऱ्या tests नाच त्याचा वेळ लागतो.' },
    },
    {
      q: { en: 'What is the difference between beforeEach and beforeAll?', mr: 'beforeEach आणि beforeAll यात काय फरक आहे?' },
      a: { en: 'beforeEach runs before every test, beforeAll once per worker process for that file. If a test fails, Playwright starts a new worker, so beforeAll may run again. I use beforeEach by default, because shared state from beforeAll makes tests depend on each other.', mr: 'beforeEach प्रत्येक test आधी चालतं, beforeAll त्या file साठी प्रत्येक worker process मध्ये एकदा. Test fail झाली तर Playwright नवीन worker सुरू करतं, म्हणून beforeAll पुन्हा चालू शकतं. Default beforeEach, कारण beforeAll मधली सामाईक state tests ना एकमेकांवर अवलंबून करते.' },
    },
    {
      q: { en: 'How do you avoid logging in through the UI in every test?', mr: 'प्रत्येक test मध्ये UI ने login करणं कसं टाळाल?' },
      a: { en: 'Log in once in a setup project, save cookies and local storage with storageState to a file, and tell the tests to start from that file. Login itself still has its own tests. The file holds real session data, so it must be in .gitignore.', mr: 'Setup project मध्ये एकदा login करून storageState ने cookies आणि local storage file मध्ये जपायचं, आणि tests ना त्या file पासून सुरू करायला सांगायचं. Login च्या स्वतःच्या tests असतातच. File मध्ये खरा session data असतो, म्हणून ती .gitignore मध्ये हवी.' },
    },
    {
      q: { en: 'How do tests run in parallel in Playwright, and what must you watch out for?', mr: 'Playwright मध्ये tests parallel कशा चालतात, आणि काय जपायचं?' },
      a: { en: 'By default, files run in parallel in several worker processes, and tests inside one file run in order. fullyParallel runs those in parallel too. Pages are isolated, but the server data is shared, so two tests must not edit the same user or booking.', mr: 'Default मध्ये files अनेक worker processes मध्ये parallel चालतात आणि एका file मधल्या tests क्रमाने. fullyParallel त्याही parallel चालवतं. Pages वेगळी असतात, पण server चा data सामाईक असतो, म्हणून दोन tests नी तोच user किंवा booking बदलू नये.' },
    },
  ],
  'pw2-2': [
    {
      q: { en: 'How do you mock an API response in Playwright?', mr: 'Playwright मध्ये API response mock कसं कराल?' },
      a: { en: 'Register page.route with a URL pattern before the page makes the call, and answer with route.fulfill, giving a status and JSON. The page believes it came from the server. This makes rare states, such as an empty list or a 500, easy to test every time.', mr: 'Page ने call करण्याआधी URL pattern सह page.route लावायचं आणि route.fulfill ने status आणि JSON देऊन उत्तर द्यायचं. Page ला ते server कडून आलं असं वाटतं. रिकामी यादी किंवा 500 सारख्या क्वचित स्थिती प्रत्येक वेळी सहज तपासता येतात.' },
    },
    {
      q: { en: 'What is the risk of mocking too much?', mr: 'जास्त mocking करण्यात काय धोका आहे?' },
      a: { en: 'The tests can stay green while the real system is broken, because the mock still has the old shape. So I mock for error states and for third parties, and keep a few tests against the real back end. Contract tests also show when a mock is out of date.', mr: 'Mock ची रचना जुनीच राहिल्यामुळे खरी system मोडलेली असूनही tests green राहू शकतात. म्हणून error स्थिती आणि third parties साठी mock करायचं, आणि काही tests खऱ्या back end वर ठेवायच्या. Mock जुना झालाय हे contract tests ही दाखवतात.' },
    },
    {
      q: { en: 'How do you wait for a specific network response after a click?', mr: 'Click नंतर ठराविक network response ची वाट कशी पाहाल?' },
      a: { en: "Start waiting before the click: const p = page.waitForResponse(r => r.url().includes('/api/orders') && r.status() === 201). Then click, then const response = await p. If I start waiting after the click, a fast response can be missed.", mr: "Click आधीच वाट पाहणं सुरू करायचं: const p = page.waitForResponse(r => r.url().includes('/api/orders') && r.status() === 201). मग click, मग const response = await p. Click नंतर सुरू केलं तर जलद response निसटू शकतो." },
    },
    {
      q: { en: 'How do you test how the page behaves when the network is slow or offline?', mr: 'Network मंद किंवा offline असताना page कसं वागतं हे कसं तपासाल?' },
      a: { en: 'context.setOffline(true) cuts the connection, route.abort() fails one request, and a delay inside a route handler makes one call slow. Then I check that the user sees a loading state, a clear message and a way to retry, and that typed data is not lost.', mr: 'context.setOffline(true) connection तोडतं, route.abort() एक request fail करतं, आणि route handler मधला delay एक call मंद करतो. मग user ला loading स्थिती, स्पष्ट message आणि पुन्हा प्रयत्नाचा मार्ग दिसतो का, आणि लिहिलेला data जात नाही ना ते पाहायचं.' },
    },
  ],
  'pw2-3': [
    {
      q: { en: 'Can Playwright test APIs without a browser?', mr: 'Playwright browser शिवाय APIs तपासू शकतं का?' },
      a: { en: "Yes. The request fixture sends HTTP calls and no page is opened: const res = await request.get('/api/orders'); then check res.status() and await res.json(). These tests are quick, and they live in the same project and report as the UI tests.", mr: "हो. request fixture HTTP calls पाठवतं आणि page उघडत नाही: const res = await request.get('/api/orders'); मग res.status() आणि await res.json() तपासायचं. या tests जलद असतात आणि UI tests च्याच project व report मध्ये राहतात." },
    },
    {
      q: { en: 'Why combine API calls with UI tests?', mr: 'UI tests सोबत API calls का जोडायचे?' },
      a: { en: 'To prepare and verify faster. If I test cancelling a booking, I create the booking with one POST, use the UI only for the cancel step, and then confirm through the API that it is cancelled. The test is shorter and fails only for its own reason.', mr: 'तयारी आणि तपासणी जलद करायला. Booking cancel करणं तपासायचं असेल तर एका POST ने booking तयार करायचं, UI फक्त cancel साठी वापरायचं, आणि API ने ते cancel झालं हे पक्कं करायचं. Test छोटी होते आणि फक्त स्वतःच्या कारणाने fail होते.' },
    },
    {
      q: { en: 'What does status 409 mean, and how would you test it?', mr: 'Status 409 म्हणजे काय, आणि ते कसं तपासाल?' },
      a: { en: '409 Conflict means the request clashes with the current state, for example the seat was just taken. I book the seat for one user and then try the same seat for another, expecting 409. Then I send both at once with Promise.all: exactly one must succeed.', mr: '409 Conflict म्हणजे request सध्याच्या स्थितीशी टक्करते, उदा. seat नुकतीच घेतली गेली. एका user साठी seat book करून दुसऱ्यासाठी तीच मागायची, 409 अपेक्षित. मग Promise.all ने दोन्ही एकाच वेळी पाठवायच्या: नेमकी एकच यशस्वी व्हायला हवी.' },
    },
    {
      q: { en: 'How do you clean up test data after a test?', mr: 'Test नंतर test data कसा साफ कराल?' },
      a: { en: "Delete it through the API in afterEach or in a fixture's teardown, which runs even when the test fails. Unique names per run mean that leftovers do not break the next run. Some teams reset the whole database at night instead.", mr: 'afterEach मध्ये किंवा fixture च्या teardown मध्ये API ने delete करायचा; test fail झाली तरी ते चालतं. प्रत्येक run साठी unique नावं असली की उरलेला data पुढची run मोडत नाही. काही teams त्याऐवजी रात्री संपूर्ण database reset करतात.' },
    },
  ],
  'pw2-4': [
    {
      q: { en: 'How do you handle a confirm dialog in Playwright?', mr: 'Playwright मध्ये confirm dialog कसा हाताळाल?' },
      a: { en: "Add a listener before the click: page.once('dialog', d => d.accept()). Without a listener, Playwright dismisses dialogs automatically. If I add a listener, it must accept or dismiss, otherwise the page hangs. I also check dialog.message().", mr: "Click आधी listener लावायचा: page.once('dialog', d => d.accept()). Listener नसेल तर Playwright dialog आपोआप dismiss करतं. Listener लावला तर त्याने accept किंवा dismiss करायलाच हवं, नाहीतर page अडकतं. dialog.message() ही तपासायचं." },
    },
    {
      q: { en: 'What is the Playwright trace viewer?', mr: 'Playwright trace viewer म्हणजे काय?' },
      a: { en: "It replays a recorded test: a snapshot of the page at each action, with network, console and source code. With trace: 'on-first-retry' in the config, CI records one only when a test has failed and is retried. It is the best way to debug a failure I cannot reproduce.", mr: "Record केलेली test ते पुन्हा दाखवतं: प्रत्येक कृतीच्या वेळचं page, सोबत network, console आणि source code. Config मध्ये trace: 'on-first-retry' असेल तर test fail होऊन retry झाली तरच CI record करतं. पुन्हा घडवता न येणारं failure debug करायचा हा उत्तम मार्ग." },
    },
    {
      q: { en: 'How do you run Playwright tests in a CI pipeline?', mr: 'CI pipeline मध्ये Playwright tests कशा चालवाल?' },
      a: { en: 'Install packages with npm ci, install browsers with npx playwright install --with-deps, then run npx playwright test. Save the HTML report and traces as artifacts. The official Docker image is an alternative that already has the browsers. A failing test gives a failing exit code, which stops the merge.', mr: 'npm ci ने packages, npx playwright install --with-deps ने browsers install करून npx playwright test चालवायचं. HTML report आणि traces artifacts म्हणून जपायचे. Browsers आधीच असलेलं official Docker image हा पर्याय. Test fail झाली की failing exit code मिळतो आणि merge थांबतो.' },
    },
    {
      q: { en: 'What does Playwright mean when it marks a test as flaky?', mr: 'Playwright एखाद्या test ला flaky म्हणतं तेव्हा त्याचा अर्थ काय?' },
      a: { en: 'The test failed first and then passed on a retry. By default the run still counts as successful, so these are easy to miss. I look at the flaky list in the report regularly and use the trace from the failed attempt to find the cause.', mr: 'Test आधी fail झाली आणि मग retry वर pass. Default मध्ये run तरीही यशस्वी धरली जाते, म्हणून हे सहज सुटतं. Report मधली flaky यादी नियमित पाहायची आणि fail झालेल्या प्रयत्नाचा trace वापरून कारण शोधायचं.' },
    },
  ],
  'pw2-5': [
    {
      q: { en: 'What is a quality gate in CI/CD?', mr: 'CI/CD मधला quality gate म्हणजे काय?' },
      a: { en: 'A rule that must be met before code moves forward, for example all critical tests pass and there are no new high-severity issues. It is automatic, so nobody has to argue late at night. It works only if the tests are reliable, or people start going around it.', mr: 'Code पुढे जाण्याआधी पाळायलाच हवा असा नियम, उदा. सगळ्या महत्त्वाच्या tests pass आणि नवीन high-severity प्रश्न नाहीत. तो आपोआप चालतो, म्हणून रात्री उशिरा वाद घालावा लागत नाही. Tests भरवशाच्या असतील तरच तो उपयोगी, नाहीतर लोक पळवाटा शोधतात.' },
    },
    {
      q: { en: 'Which tests run on every commit, and which run nightly?', mr: 'कोणत्या tests प्रत्येक commit वर आणि कोणत्या रात्री चालतात?' },
      a: { en: 'On every commit: unit tests, API tests and a small UI smoke set, ideally under about ten minutes. Nightly: the full regression on all browsers and longer checks. If a nightly test often finds real problems, I move it to the commit stage.', mr: 'प्रत्येक commit वर: unit tests, API tests आणि छोटा UI smoke set, शक्यतो साधारण दहा मिनिटांत. रात्री: सगळ्या browsers वर पूर्ण regression आणि लांब checks. एखादी रात्रीची test वारंवार खरे प्रश्न शोधत असेल तर ती commit च्या टप्प्यावर न्यायची.' },
    },
    {
      q: { en: 'What is the difference between continuous integration, continuous delivery and continuous deployment?', mr: 'Continuous integration, continuous delivery आणि continuous deployment यात काय फरक आहे?' },
      a: { en: 'Continuous integration: everyone merges often, and each merge is built and tested automatically. Continuous delivery: the result is always ready to release, and a person decides when. Continuous deployment: every change that passes goes live without that manual step.', mr: 'Continuous integration: सगळे वारंवार merge करतात, आणि प्रत्येक merge आपोआप build व test होतो. Continuous delivery: निकाल नेहमी release साठी तयार, आणि कधी ते माणूस ठरवतो. Continuous deployment: pass झालेला प्रत्येक बदल त्या manual पायरीशिवाय live जातो.' },
    },
    {
      q: { en: 'How do you test one feature on several browsers without writing it several times?', mr: 'एकच feature अनेक browsers वर, पुन्हा पुन्हा न लिहिता, कसं तपासाल?' },
      a: { en: "Define projects in the config, for example chromium, firefox, webkit and a phone, and the same tests run in each. To save time I run everything on one browser and only the main journeys on the others. The users' browser statistics decide which ones matter.", mr: 'Config मध्ये projects ठरवायचे, उदा. chromium, firefox, webkit आणि एक phone, आणि त्याच tests प्रत्येकात चालतात. वेळ वाचवायला सगळं एका browser वर आणि बाकींवर फक्त मुख्य प्रवास. कोणते महत्त्वाचे ते users च्या browser आकडेवारीवरून ठरवायचं.' },
    },
    {
      q: { en: "How do you review another tester's automated test?", mr: 'दुसऱ्या tester च्या automated test चा review कसा करता?' },
      a: { en: 'I ask whether it can fail for a real reason, whether it is independent, and whether the name says what is being checked. Then I look for sleeps, weak locators, missing awaits and copied code. I explain why I suggest a change, and I mention what is good too.', mr: 'ती खऱ्या कारणाने fail होऊ शकते का, स्वतंत्र आहे का, आणि नावावरून काय तपासते ते कळतं का हे पाहायचं. मग sleeps, कमकुवत locators, सुटलेले await आणि copy केलेला code. बदल का सुचवला ते सांगायचं, आणि चांगलं काय तेही.' },
    },
  ],
  'pf0-1': [
    {
      q: { en: 'What are the types of performance testing?', mr: 'Performance testing चे प्रकार कोणते?' },
      a: { en: 'Load: the expected traffic. Stress: more and more until it breaks. Spike: a sudden jump. Soak or endurance: normal load for hours, to find leaks. Scalability testing checks whether adding servers really adds capacity.', mr: 'Load: अपेक्षित traffic. Stress: मोडेपर्यंत वाढवत नेणं. Spike: अचानक उडी. Soak किंवा endurance: leaks शोधायला अनेक तास नेहमीचा load. Scalability testing म्हणजे servers वाढवल्याने क्षमता खरंच वाढते का हे तपासणं.' },
    },
    {
      q: { en: 'What is the difference between performance testing and functional testing?', mr: 'Performance testing आणि functional testing यात काय फरक आहे?' },
      a: { en: 'Functional testing asks whether the feature gives the right answer. Performance testing asks how fast and how reliably it gives that answer when many people use it. A page can pass every functional test and still be unusable on a sale day.', mr: 'Functional testing विचारतं feature बरोबर उत्तर देतं का. Performance testing विचारतं अनेक लोक वापरत असताना ते किती लवकर आणि किती भरवशाने उत्तर देतं. एखादं page सगळ्या functional tests pass करूनही sale च्या दिवशी निरुपयोगी ठरू शकतं.' },
    },
    {
      q: { en: 'What is the difference between response time, latency and throughput?', mr: 'Response time, latency आणि throughput यात काय फरक आहे?' },
      a: { en: 'Response time is the full time from sending the request to receiving the complete answer. Latency is the waiting part, often measured until the first byte. Throughput is how many requests are handled per second. A system can have high throughput and still make each user wait.', mr: 'Response time म्हणजे request पाठवल्यापासून पूर्ण उत्तर मिळेपर्यंतचा वेळ. Latency म्हणजे त्यातला वाट पाहण्याचा भाग, अनेकदा पहिला byte येईपर्यंत मोजतात. Throughput म्हणजे दर second ला किती requests हाताळल्या. Throughput जास्त असूनही प्रत्येक user ला थांबावं लागू शकतं.' },
    },
    {
      q: { en: 'What do you need before you start a performance test?', mr: 'Performance test सुरू करण्याआधी काय हवं?' },
      a: { en: 'Clear goals with numbers, the expected traffic and the main journeys, an environment close to production, realistic data, monitoring on the servers, and permission. Load on a shared or live system without warning can cause a real outage.', mr: 'आकड्यांसह स्पष्ट goals, अपेक्षित traffic आणि मुख्य प्रवास, production सारखं environment, खऱ्यासारखा data, servers वर monitoring, आणि परवानगी. न सांगता shared किंवा live system वर load दिला तर खरा outage होऊ शकतो.' },
    },
  ],
  'pf0-2': [
    {
      q: { en: 'What does a p95 response time of 800 ms mean?', mr: 'p95 response time 800 ms म्हणजे काय?' },
      a: { en: '95% of the requests took 800 ms or less, and 5% took longer. With 10,000 requests, that is about 500 slow ones. It says nothing about how slow those were, so I also look at p99 and the maximum.', mr: '95% requests ना 800 ms किंवा कमी लागले आणि 5% ना जास्त. 10,000 requests मध्ये साधारण 500 मंद. त्या किती मंद होत्या हे त्यातून कळत नाही, म्हणून p99 आणि maximum ही पाहायचं.' },
    },
    {
      q: { en: 'Why do we use percentiles instead of the average?', mr: 'सरासरीऐवजी percentiles का वापरतात?' },
      a: { en: 'Response times are uneven, and the average mixes many fast requests with a few terrible ones into a number nobody experiences. Percentiles show what most users get and how bad the slow end is. Two systems with the same average can feel completely different.', mr: 'Response times असमान असतात, आणि सरासरी अनेक जलद requests आणि थोड्या अत्यंत मंद requests मिसळून कोणालाच न येणारा आकडा देते. Percentiles बहुतेक users ना काय मिळतं आणि मंद टोक किती वाईट ते दाखवतात. सरासरी सारखी असलेल्या दोन systems पूर्ण वेगळ्या वाटू शकतात.' },
    },
    {
      q: { en: 'Can you average the p95 values of several servers or time periods?', mr: 'अनेक servers किंवा वेळांच्या p95 values ची सरासरी काढता येते का?' },
      a: { en: 'No. Percentiles cannot be averaged, because a quiet server with few requests would count as much as a busy one. The right way is to combine the raw data, or histograms, and calculate the p95 again. This is a common mistake on dashboards.', mr: 'नाही. Percentiles ची सरासरी काढता येत नाही, कारण थोड्या requests असलेला शांत server व्यस्त server इतकाच मोजला जाईल. मूळ data किंवा histograms एकत्र करून p95 पुन्हा काढायचा. Dashboards वर ही नेहमीची चूक असते.' },
    },
    {
      q: { en: 'How do you turn "the site should be fast" into a testable requirement?', mr: '"Site जलद असावी" याची तपासता येणारी requirement कशी बनवाल?' },
      a: { en: 'Ask which action, how many users, and what is acceptable. The result is something like: with 200 users at once, 95% of searches finish in under 1 second and fewer than 1% fail. Current production numbers are a good start when nobody knows a target.', mr: 'कोणती कृती, किती users, आणि काय चालेल ते विचारायचं. निकाल असा: एकाच वेळी 200 users असताना 95% searches 1 second च्या आत आणि 1% पेक्षा कमी fail. Target कोणालाच माहीत नसेल तर सध्याचे production आकडे ही चांगली सुरुवात.' },
    },
  ],
  'pf1-1': [
    {
      q: { en: 'What is k6, and why do teams choose it?', mr: 'k6 म्हणजे काय, आणि teams ते का निवडतात?' },
      a: { en: 'It is an open-source load testing tool from Grafana Labs. Tests are JavaScript or TypeScript files, so they can be reviewed and kept in Git like other code. It uses few resources and gives a failing exit code when a goal is missed, which suits CI.', mr: 'Grafana Labs चं open-source load testing tool. Tests म्हणजे JavaScript किंवा TypeScript files, म्हणून इतर code सारखा review करता येतो आणि Git मध्ये ठेवता येतात. ते कमी resources वापरतं आणि goal चुकला की failing exit code देतं, जे CI साठी सोयीचं.' },
    },
    {
      q: { en: 'What is the difference between a virtual user and an iteration in k6?', mr: 'k6 मध्ये virtual user आणि iteration यात काय फरक आहे?' },
      a: { en: 'A virtual user, or VU, runs the script in a loop. One pass through the default function is one iteration. With 10 VUs and iterations of 2 seconds, about 5 iterations finish per second.', mr: 'Virtual user, म्हणजे VU, script loop मध्ये चालवतो. default function ची एक फेरी म्हणजे एक iteration. 10 VUs आणि 2 seconds ची iteration असेल तर दर second ला साधारण 5 iterations पूर्ण होतात.' },
    },
    {
      q: { en: 'Does k6 use a real browser?', mr: 'k6 खरा browser वापरतं का?' },
      a: { en: "Normally no. It sends HTTP requests directly, so it can simulate many users from one machine, but it does not run the page's JavaScript or measure rendering. k6 also has a browser module for a few real browser users. A common mix is many protocol users plus one or two browser users.", mr: 'सहसा नाही. ते HTTP requests थेट पाठवतं, म्हणून एका machine वरून अनेक users ची नक्कल होते, पण page चं JavaScript चालत नाही आणि rendering मोजलं जात नाही. थोड्या खऱ्या browser users साठी k6 मध्ये browser module आहे. अनेक protocol users आणि एक-दोन browser users हे नेहमीचं मिश्रण.' },
    },
    {
      q: { en: 'What does http_req_duration measure in k6?', mr: 'k6 मध्ये http_req_duration काय मोजतं?' },
      a: { en: "The time for sending the request, waiting for the server and receiving the answer. It does not include DNS lookup or making the connection, which have their own metrics. http_req_waiting is the server's part, so if that is high the server is slow, not the download.", mr: 'Request पाठवणं, server ची वाट पाहणं आणि उत्तर घेणं यांचा वेळ. DNS lookup आणि connection तयार करणं यात नाही, त्यांचे वेगळे metrics आहेत. http_req_waiting हा server चा भाग, म्हणून तो जास्त असेल तर download नाही, server मंद आहे.' },
    },
  ],
  'pf1-2': [
    {
      q: { en: 'What is the difference between a check and a threshold in k6?', mr: 'k6 मध्ये check आणि threshold यात काय फरक आहे?' },
      a: { en: 'A check tests one response and counts pass or fail, but a failed check does not fail the run. A threshold is a goal over the whole run, such as p(95)<500, and it does fail the run. To make checks count, add a threshold on the checks metric.', mr: 'Check एक response तपासून pass किंवा fail मोजतो, पण fail झाल्याने run fail होत नाही. Threshold म्हणजे संपूर्ण run चा goal, जसं p(95)<500, आणि तो run fail करतो. Checks ना वजन द्यायला checks metric वर threshold लावायचा.' },
    },
    {
      q: { en: 'Why check response content in a load test?', mr: 'Load test मध्ये response चा मजकूर का तपासायचा?' },
      a: { en: 'Under load a server may answer very quickly with an error page and status 200. Without checks, the report looks excellent. A small check on a field, such as the order status, proves the answers were real. I keep checks light, so the load generator stays free.', mr: 'Load मध्ये server status 200 सह error page खूप पटकन देऊ शकतो. Checks नसतील तर report उत्तम दिसतो. Order status सारख्या field वरचा छोटा check उत्तरं खरी होती हे सिद्ध करतो. Checks हलके ठेवायचे, म्हणजे load generator मोकळा राहतो.' },
    },
    {
      q: { en: 'Your load test shows 0% failed requests, but users report errors. How is that possible?', mr: 'Load test मध्ये 0% failed requests, पण users errors सांगतात. हे कसं शक्य आहे?' },
      a: { en: 'By default k6 counts only network failures and statuses of 400 and above as failed. A 200 with an error in the body counts as success. The test may also use different data or skip the step that breaks. So I add body checks and compare my script with real traffic.', mr: 'Default मध्ये k6 फक्त network failures आणि 400 व त्यावरचे statuses failed धरतं. Body मध्ये error असलेला 200 यश मोजला जातो. Test वेगळा data वापरत असेल किंवा मोडणारी पायरी वगळत असेल. म्हणून body checks जोडायचे आणि script खऱ्या traffic शी ताडायची.' },
    },
    {
      q: { en: 'Which error rate is acceptable in a load test?', mr: 'Load test मध्ये किती error rate चालतो?' },
      a: { en: 'It is a business decision, often below 1% at normal load, and stricter for payments. The kind of error matters as much as the number: a polite "busy, try again" is different from a lost order. In a stress test errors are expected, and I look at when they start.', mr: 'तो business चा निर्णय, नेहमीच्या load ला अनेकदा 1% पेक्षा कमी, आणि payments साठी जास्त कडक. आकड्याइतकाच error चा प्रकार महत्त्वाचा: नम्र "busy, पुन्हा प्रयत्न करा" आणि हरवलेली order यात फरक आहे. Stress test मध्ये errors अपेक्षित असतात, आणि ते कधी सुरू होतात ते पाहायचं.' },
    },
  ],
  'pf1-3': [
    {
      q: { en: 'What is think time, and why does it matter?', mr: 'Think time म्हणजे काय, आणि ते का महत्त्वाचं?' },
      a: { en: 'The pause a real user makes between actions, such as reading a page. Without it, each virtual user sends requests non-stop and creates far more load than one person. I add sleep with a small random range, so users do not all act at the same instant.', mr: 'खरा user दोन कृतींमध्ये घेतो तो विराम, जसं page वाचणं. तो नसेल तर प्रत्येक virtual user न थांबता requests पाठवतो आणि एका माणसापेक्षा खूप जास्त load तयार करतो. थोड्या random मर्यादेसह sleep जोडायचा, म्हणजे सगळे एकाच क्षणी कृती करत नाहीत.' },
    },
    {
      q: { en: 'Why do you ramp up users instead of starting them all at once?', mr: 'सगळे users एकदम सुरू न करता हळूहळू का वाढवता?' },
      a: { en: 'Real traffic usually grows, and the system needs time to warm caches, open connections and add servers. Ramping also shows at which number of users things start to slow down. A sudden start is a separate test, the spike test.', mr: 'खरा traffic सहसा वाढत जातो, आणि system ला caches भरायला, connections उघडायला आणि servers वाढवायला वेळ लागतो. हळूहळू वाढवल्याने किती users वर मंदपणा सुरू होतो तेही कळतं. अचानक सुरुवात ही वेगळी test, म्हणजे spike test.' },
    },
    {
      q: { en: 'How do you calculate how many virtual users you need?', mr: 'किती virtual users लागतील हे कसं काढता?' },
      a: { en: "Use Little's Law: users = arrivals per second × time each one spends in the journey. If 5 journeys start per second and each takes 60 seconds with pauses, about 300 users are active. Then I run it and check that the real request rate matches the plan.", mr: "Little's Law वापरायचा: users = दर second ला येणारे × प्रत्येकाला प्रवासात लागणारा वेळ. दर second ला 5 प्रवास सुरू होत असतील आणि विरामासह 60 seconds लागत असतील तर साधारण 300 users active. मग चालवून प्रत्यक्ष request rate आखणीशी जुळतो का ते पाहायचं." },
    },
    {
      q: { en: 'What pattern in the graph tells you the server is overloaded?', mr: 'Graph मधला कोणता pattern server overloaded असल्याचं सांगतो?' },
      a: { en: 'Users keep going up, but requests per second stay flat while response time climbs. The extra requests are waiting in a queue. After that errors or timeouts usually begin. The point where throughput goes flat is the capacity.', mr: 'Users वाढत राहतात, पण requests per second सपाट राहतात आणि response time वाढतो. जास्तीच्या requests रांगेत थांबलेल्या असतात. त्यानंतर सहसा errors किंवा timeouts सुरू होतात. Throughput सपाट होतो तो बिंदू म्हणजे क्षमता.' },
    },
  ],
  'pf1-4': [
    {
      q: { en: 'What is the difference between an SLA, an SLO and an SLI?', mr: 'SLA, SLO आणि SLI यात काय फरक आहे?' },
      a: { en: "SLI is the measurement, such as the share of requests under 300 ms. SLO is the team's internal target for it, such as 99.5%. SLA is the promise to the customer in a contract, with a penalty if it is broken. The SLO is stricter than the SLA, so there is a warning in time.", mr: 'SLI म्हणजे मोजमाप, जसं 300 ms च्या आतल्या requests चं प्रमाण. SLO म्हणजे त्यासाठी team चं आतलं target, जसं 99.5%. SLA म्हणजे करारातलं customer ला दिलेलं वचन, मोडलं तर दंड. SLO हे SLA पेक्षा कडक असतं, म्हणजे वेळेत इशारा मिळतो.' },
    },
    {
      q: { en: 'How do thresholds help in CI/CD?', mr: 'Thresholds ची CI/CD मध्ये कशी मदत होते?' },
      a: { en: 'They turn a performance test into pass or fail. When one is crossed, k6 ends with a non-zero exit code and the pipeline stops. Then a change that makes checkout twice as slow is found on the same day, without someone studying graphs.', mr: 'त्यामुळे performance test pass किंवा fail होते. एखादा ओलांडला की k6 non-zero exit code ने संपतं आणि pipeline थांबते. मग checkout दुप्पट मंद करणारा बदल, कोणी graphs न पाहता, त्याच दिवशी सापडतो.' },
    },
    {
      q: { en: 'How do you set thresholds for different endpoints?', mr: 'वेगवेगळ्या endpoints साठी thresholds कसे लावता?' },
      a: { en: 'Tag the requests and write a threshold for each tag, for example http_req_duration{name:checkout} with p(95)<800. A search and a payment have different acceptable times. The name tag also groups URLs that contain ids, which otherwise become thousands of separate entries.', mr: 'Requests ना tag द्यायचा आणि प्रत्येक tag साठी threshold लिहायचा, उदा. http_req_duration{name:checkout} ला p(95)<800. Search आणि payment चा चालणारा वेळ वेगळा असतो. ids असलेले URLs name tag एकत्रही करतो, नाहीतर हजारो वेगळ्या नोंदी होतात.' },
    },
    {
      q: { en: 'Your threshold fails one run in five, with no code change. What do you do?', mr: 'काहीही code न बदलता पाचपैकी एका run ला threshold fail होतो. काय कराल?' },
      a: { en: 'Look at how much the results vary over several runs. Usually the limit is too close to the normal value, the test is too short, or the environment is shared with others. I fix the environment and the length first, then set the limit with some room above the normal range, but still under what the business needs.', mr: 'अनेक runs मध्ये निकाल किती बदलतात ते पाहायचं. सहसा मर्यादा नेहमीच्या value च्या अगदी जवळ असते, test खूप छोटी असते, किंवा environment इतरांसोबत वापरलं जातं. आधी environment आणि कालावधी नीट करायचा, मग नेहमीच्या पट्ट्याच्या थोडी वर पण business च्या गरजेच्या आत मर्यादा ठेवायची.' },
    },
  ],
  'pf1-5': [
    {
      q: { en: 'How do you prepare a load test for a big sale?', mr: 'मोठ्या sale साठी load test कशी तयार कराल?' },
      a: { en: "Take last year's peak, ask marketing what is expected this time, and add a safety margin. Model the real mix: most people browse, few pay. Test early enough to fix things, agree the goals before the run, and repeat after each fix. Also test what customers see when the limit is reached.", mr: 'मागच्या वर्षीचा peak घ्यायचा, या वेळी काय अपेक्षित ते marketing ला विचारायचं आणि थोडा जास्तीचा भाग जोडायचा. खरं मिश्रण: बहुतेक लोक फक्त पाहतात, थोडे पैसे भरतात. दुरुस्तीला वेळ मिळेल इतकं आधी तपासायचं, goals आधी ठरवायचे, आणि प्रत्येक fix नंतर पुन्हा. मर्यादा गाठल्यावर customers ना काय दिसतं तेही.' },
    },
    {
      q: { en: 'What is correlation in load testing?', mr: 'Load testing मध्ये correlation म्हणजे काय?' },
      a: { en: 'Taking a value created by the server, such as a token or cart id, from one response and using it in the next request. A recorded script has old fixed values, so it fails or tests nothing. Every virtual user must use its own values.', mr: 'Server ने तयार केलेली value, जसं token किंवा cart id, एका response मधून घेऊन पुढच्या request मध्ये वापरणं. Record केलेल्या script मध्ये जुन्या ठराविक values असतात, म्हणून ती fail होते किंवा काहीच तपासत नाही. प्रत्येक virtual user ने स्वतःच्या values वापरायला हव्यात.' },
    },
    {
      q: { en: 'How do you find the bottleneck when response time is high?', mr: 'Response time जास्त असताना bottleneck कसा शोधाल?' },
      a: { en: 'See which endpoint is slowest, and then look at the servers at the same moment: CPU, memory, database queries, connection pools and calls to other services. If CPU is low but requests wait, something else is the limit, often a database or a pool. Change one thing, then test again.', mr: 'कोणता endpoint सर्वात मंद ते पाहायचं, मग त्याच क्षणी servers: CPU, memory, database queries, connection pools आणि इतर services चे calls. CPU कमी असूनही requests थांबत असतील तर मर्यादा दुसरीकडे, अनेकदा database किंवा pool. एक गोष्ट बदलून पुन्हा तपासायचं.' },
    },
    {
      q: { en: 'Which data problems can make a load test unrealistic?', mr: 'कोणत्या data प्रश्नांमुळे load test अवास्तव होते?' },
      a: { en: 'All users logging in as one account, everyone searching the same product so the cache answers, a nearly empty database, or items that go out of stock after a minute. I spread users and products like real traffic does, and I fill the database to a realistic size.', mr: 'सगळ्यांचं एकाच account ने login, सगळे तोच product शोधत असल्याने cache चं उत्तर, जवळजवळ रिकामा database, किंवा एका मिनिटात संपणारा stock. खऱ्या traffic सारखे users आणि products विखरायचे, आणि database खऱ्या आकाराइतका भरायचा.' },
    },
    {
      q: { en: 'How do you present load test results to a manager?', mr: 'Load test चे निकाल manager ला कसे सांगता?' },
      a: { en: 'Start with the answer: "We can handle 300 buyers at once; the sale expects 500." Then the evidence in one chart, the main bottleneck, and the options with their risk. Detailed metrics go in an appendix for the engineers.', mr: 'उत्तराने सुरुवात: "एकाच वेळी 300 buyers हाताळता येतात; sale मध्ये 500 अपेक्षित." मग एका chart मध्ये पुरावा, मुख्य bottleneck, आणि जोखमीसह पर्याय. तपशीलवार metrics engineers साठी शेवटी जोडायचे.' },
    },
  ],
  'pf2-1': [
    {
      q: { en: 'What is the difference between load testing and stress testing?', mr: 'Load testing आणि stress testing यात काय फरक आहे?' },
      a: { en: 'Load testing uses the traffic we expect and checks that the goals are met. Stress testing goes beyond it to find where the system breaks and how it recovers. In a load test errors are a failure; in a stress test they are information.', mr: 'Load testing अपेक्षित traffic वापरून goals पूर्ण होतात का ते तपासतं. Stress testing त्यापलीकडे जाऊन system कुठे मोडते आणि कशी सावरते ते शोधतं. Load test मध्ये errors म्हणजे failure; stress test मध्ये ती माहिती.' },
    },
    {
      q: { en: 'What does it mean for a system to fail gracefully?', mr: 'System gracefully fail होणं म्हणजे काय?' },
      a: { en: 'Under too much load it stays under control: extra users get a quick, clear "try again" message, important functions keep working, no data is damaged, and it recovers when the load falls. A bad failure is long timeouts, half-finished orders and a manual restart.', mr: 'खूप load असतानाही ती नियंत्रणात राहते: जास्तीच्या users ना लगेच स्पष्ट "पुन्हा प्रयत्न करा" message, महत्त्वाची कामं चालू, data खराब नाही, आणि load कमी झाला की सावरते. वाईट failure म्हणजे लांब timeouts, अर्धवट orders आणि हाताने restart.' },
    },
    {
      q: { en: 'What do you look at after a spike has passed?', mr: 'Spike संपल्यावर काय पाहता?' },
      a: { en: 'How long it takes until response time and errors are back to normal, and whether they come back at all. I also check queues that are still full, orders that were paid but not confirmed, and servers that were added and should be removed again.', mr: 'Response time आणि errors नेहमीसारखे व्हायला किती वेळ लागतो, आणि ते होतात का. अजून भरलेल्या queues, पैसे भरले पण confirm न झालेल्या orders, आणि वाढवलेले servers पुन्हा कमी झाले का तेही तपासायचं.' },
    },
    {
      q: { en: 'Can the load generator itself be the bottleneck? How do you know?', mr: 'Load generator स्वतःच bottleneck असू शकतो का? कसं कळतं?' },
      a: { en: "Yes. If its CPU, memory or network is full, response times look worse than they are, and the target load is not reached. I watch the generator during the run, compare with the server's own timings, and use several machines when one is not enough.", mr: 'हो. त्याचा CPU, memory किंवा network भरला तर response times प्रत्यक्षापेक्षा वाईट दिसतात आणि ठरवलेला load पोहोचत नाही. Run चालू असताना generator वर लक्ष ठेवायचं, server च्या स्वतःच्या वेळांशी ताडायचं, आणि एक पुरत नसेल तर अनेक machines वापरायच्या.' },
    },
  ],
  'pf2-2': [
    {
      q: { en: 'What does a soak test find that a load test misses?', mr: 'Load test मध्ये सुटणारं soak test काय शोधते?' },
      a: { en: 'Problems that build up slowly: memory leaks, connections that are never closed, log files filling the disk, and slow growth of tables. A 20-minute test looks perfect, and the server falls over after ten hours. That is why it runs for many hours at normal load.', mr: 'हळूहळू साचणारे प्रश्न: memory leaks, कधीच बंद न होणारी connections, disk भरणाऱ्या log files, आणि tables ची वाढ. 20 मिनिटांची test उत्तम दिसते, आणि दहा तासांनी server पडतो. म्हणूनच ती नेहमीच्या load ला अनेक तास चालवतात.' },
    },
    {
      q: { en: 'How do you recognise a memory leak from the outside?', mr: 'बाहेरून memory leak कशी ओळखाल?' },
      a: { en: 'Memory keeps rising at constant load and does not come back down after garbage collection. Response time grows slowly along with it, and a restart makes everything fine for a while. A saw-tooth graph with a stable bottom is normal; a rising bottom is suspicious.', mr: 'Load स्थिर असूनही memory वाढत राहते आणि garbage collection नंतरही खाली येत नाही. सोबत response time हळूहळू वाढतो, आणि restart केलं की थोडा वेळ सगळं ठीक. तळ स्थिर असलेला करवतीसारखा graph सामान्य; वर जाणारा तळ संशयास्पद.' },
    },
    {
      q: { en: 'How long should a soak test run?', mr: 'Soak test किती वेळ चालवावी?' },
      a: { en: 'Long enough to cover the time between restarts or releases in real life, often 8 to 24 hours or a weekend. It should also include the scheduled jobs, such as a nightly backup, because they may collide with the traffic.', mr: 'प्रत्यक्षात दोन restarts किंवा releases मधला वेळ झाकला जाईल इतका, अनेकदा 8 ते 24 तास किंवा weekend. त्यात रात्रीच्या backup सारखी ठरलेली कामंही यायला हवीत, कारण ती traffic शी टक्कर घेऊ शकतात.' },
    },
    {
      q: { en: 'A soak test passes its overall p95, but you are still worried. Why?', mr: 'Soak test चा एकूण p95 pass झाला, तरी काळजी का वाटते?' },
      a: { en: 'One number for the whole run can hide a trend. If the first hour is 150 ms and the last is 390 ms, the total may pass a 400 ms goal while the system is slowly getting worse. I compare the first and last hour and look at the slope.', mr: 'संपूर्ण run चा एक आकडा कल लपवू शकतो. पहिला तास 150 ms आणि शेवटचा 390 ms असेल तर 400 ms चा goal pass होतो, पण system हळूहळू बिघडत असते. पहिला आणि शेवटचा तास ताडून चढ पाहायचा.' },
    },
  ],
  'pf2-3': [
    {
      q: { en: 'How do you use test data from a file in k6?', mr: 'k6 मध्ये file मधला test data कसा वापरता?' },
      a: { en: 'Load it once with SharedArray, so all virtual users share one copy in memory, and pick a row using __VU or the scenario iteration number. open() works only in the init part of the script, not inside the default function.', mr: 'SharedArray ने एकदाच load करायचा, म्हणजे सगळे virtual users memory मधली एकच प्रत वापरतात, आणि __VU किंवा scenario च्या iteration number ने row निवडायची. open() फक्त script च्या init भागात चालतं, default function च्या आत नाही.' },
    },
    {
      q: { en: 'What are setup() and teardown() in k6?', mr: 'k6 मधले setup() आणि teardown() म्हणजे काय?' },
      a: { en: 'setup() runs once before the load and can prepare data or log in; what it returns is passed to every VU. teardown() runs once at the end for cleaning. The returned data must be plain JSON, and changes made by one VU are not seen by the others.', mr: 'setup() load आधी एकदा चालतं आणि data तयार किंवा login करू शकतं; ते जे देतं ते प्रत्येक VU ला मिळतं. teardown() शेवटी एकदा साफसफाईसाठी चालतं. दिलेला data साधा JSON हवा, आणि एका VU ने केलेले बदल इतरांना दिसत नाहीत.' },
    },
    {
      q: { en: 'What are custom metrics, and when are they useful?', mr: 'Custom metrics म्हणजे काय, आणि ते कधी उपयोगी?' },
      a: { en: 'k6 has Counter, Gauge, Rate and Trend, which I fill from the script. They measure what the business cares about, such as orders completed or the time for the whole checkout made of four requests. Thresholds work on them too.', mr: 'k6 मध्ये Counter, Gauge, Rate आणि Trend आहेत, जे script मधून भरतात. Business ला महत्त्वाचं ते मोजतात, जसं पूर्ण झालेल्या orders किंवा चार requests च्या संपूर्ण checkout चा वेळ. Thresholds त्यांच्यावरही चालतात.' },
    },
    {
      q: { en: 'How do you protect passwords and tokens in performance scripts?', mr: 'Performance scripts मधले passwords आणि tokens कसे जपता?' },
      a: { en: 'They never go into the script or Git. I pass them as environment variables, read in k6 with __ENV, and CI keeps them in its secret store. Test accounts should have only the rights they need and exist only in the test environment.', mr: 'ते script किंवा Git मध्ये कधीच नाही. Environment variables म्हणून द्यायचे, k6 मध्ये __ENV ने वाचायचे, आणि CI ते secret store मध्ये ठेवतं. Test accounts ना लागतील तेवढेच अधिकार असावेत आणि ते फक्त test environment मध्ये असावेत.' },
    },
  ],
  'pf2-4': [
    {
      q: { en: 'What is the difference between an open and a closed workload model?', mr: 'Open आणि closed workload model यात काय फरक आहे?' },
      a: { en: 'In a closed model a fixed number of users wait for each answer before the next request, so a slow server automatically gets less traffic. In an open model new users arrive at a set rate no matter how slow it is. Public websites behave like the open model.', mr: 'Closed model मध्ये ठराविक users प्रत्येक उत्तराची वाट पाहून पुढची request करतात, म्हणून मंद server ला आपोआप कमी traffic मिळतो. Open model मध्ये तो कितीही मंद असला तरी नवीन users ठराविक वेगाने येत राहतात. Public websites open model सारख्या वागतात.' },
    },
    {
      q: { en: 'What is coordinated omission?', mr: 'Coordinated omission म्हणजे काय?' },
      a: { en: 'When the server freezes, a closed test also stops sending, so the requests that would have suffered are never measured. The report then looks better than what real users feel. Using an arrival-rate executor reduces this, because requests keep starting on schedule.', mr: 'Server थिजला की closed test ही पाठवणं थांबवते, म्हणून त्रास झाला असता त्या requests कधी मोजल्याच जात नाहीत. Report खऱ्या users च्या अनुभवापेक्षा चांगला दिसतो. Arrival-rate executor वापरला की हे कमी होतं, कारण requests ठरल्या वेळी सुरू होत राहतात.' },
    },
    {
      q: { en: 'What do dropped iterations tell you in k6?', mr: 'k6 मधली dropped iterations काय सांगतात?' },
      a: { en: 'k6 wanted to start an iteration but had no free VU. Either the server became slow and kept VUs busy, or I allowed too few. The planned load was not delivered, so I must not say the system handled it. I check response times and then raise maxVUs if needed.', mr: 'k6 ला iteration सुरू करायची होती पण मोकळा VU नव्हता. एकतर server मंद होऊन VUs अडकले, किंवा VUs कमी ठेवले गेले. ठरवलेला load दिला गेला नाही, म्हणून system ने तो पेलला असं म्हणता येत नाही. Response times पाहून गरज असेल तर maxVUs वाढवायचे.' },
    },
    {
      q: { en: 'How do JMeter and k6 compare?', mr: 'JMeter आणि k6 यांची तुलना कशी कराल?' },
      a: { en: 'JMeter has a graphical editor, supports many protocols such as JDBC and JMS, and uses a thread per user, so it needs more memory. k6 is code first, lighter and easy to put in Git and CI, but it has no classic test-building screen of the same kind. The ideas are the same, so moving between them is not hard.', mr: 'JMeter मध्ये graphical editor आहे, JDBC आणि JMS सारखे अनेक protocols चालतात, आणि प्रत्येक user साठी thread वापरल्याने जास्त memory लागते. k6 code वर आधारित, हलकं आणि Git व CI मध्ये सोपं, पण तशी test तयार करायची जुनी screen नाही. कल्पना त्याच, म्हणून एकातून दुसऱ्यात जाणं कठीण नाही.' },
    },
  ],
  'pf2-5': [
    {
      q: { en: 'What does a performance test plan contain?', mr: 'Performance test plan मध्ये काय असतं?' },
      a: { en: 'The goals, what is in and out of scope, the workload model, the test types, the environment and how it differs from production, the data, the monitoring, the schedule, and who decides. The workload model is the heart: how many users do what, and how fast they arrive.', mr: 'Goals, scope मध्ये काय आहे आणि नाही, workload model, tests चे प्रकार, environment आणि ते production पेक्षा कसं वेगळं, data, monitoring, वेळापत्रक, आणि निर्णय कोण घेतं. Workload model हा गाभा: किती users काय करतात आणि किती वेगाने येतात.' },
    },
    {
      q: { en: 'Your test environment is half the size of production. Can you still trust the results?', mr: 'Test environment production च्या निम्मं आहे. निकालांवर विश्वास ठेवता येतो का?' },
      a: { en: 'Partly. It is fine for comparing two versions and for finding slow queries or leaks. But I would not simply double the numbers, because databases and shared services do not scale evenly. I state this limit in the report and ask for a controlled test on production-like hardware for the final answer.', mr: 'काही प्रमाणात. दोन versions ताडायला आणि मंद queries किंवा leaks शोधायला ठीक. पण आकडे सरळ दुप्पट करायचे नाहीत, कारण databases आणि सामाईक services सारख्या प्रमाणात वाढत नाहीत. Report मध्ये ही मर्यादा लिहायची आणि अंतिम उत्तरासाठी production सारख्या hardware वर नियंत्रित test मागायची.' },
    },
    {
      q: { en: 'How do you test a system that depends on a third-party payment service?', mr: 'Third-party payment service वर अवलंबून असलेली system कशी तपासाल?' },
      a: { en: 'I do not load the provider without written agreement; it breaks their rules and may cost money. I replace it with a stub that answers with realistic delay and some failures. Then I also test what happens when it is very slow, because that often blocks the whole site.', mr: 'लेखी परवानगीशिवाय provider वर load द्यायचा नाही; ते त्यांच्या नियमांविरुद्ध आणि खर्चिक असू शकतं. त्याऐवजी खऱ्यासारखा delay आणि काही failures देणारा stub. मग तो खूप मंद असेल तर काय होतं तेही तपासायचं, कारण त्याने अनेकदा संपूर्ण site अडते.' },
    },
    {
      q: { en: 'When should performance testing happen in a project?', mr: 'Project मध्ये performance testing कधी व्हायला हवं?' },
      a: { en: 'From early on, in small pieces. A short API load test on each build catches sudden slowdowns cheaply. Bigger load and soak tests come before major releases. If the first test is a week before launch, there is no time to fix a design problem.', mr: 'सुरुवातीपासून, छोट्या भागांत. प्रत्येक build वर छोटी API load test अचानक आलेला मंदपणा स्वस्तात पकडते. मोठ्या load आणि soak tests मोठ्या releases आधी. पहिली test launch च्या एक आठवडा आधी झाली तर रचनेतला प्रश्न सोडवायला वेळ नसतो.' },
    },
    {
      q: { en: 'After a fix, how do you prove that performance really improved?', mr: 'Fix नंतर performance खरंच सुधारलं हे कसं सिद्ध कराल?' },
      a: { en: 'Run the same script, data, load and environment as before, several times, and compare percentiles, throughput and errors. One better run may be luck. I also check that nothing else got slower, since a fix can simply move the bottleneck.', mr: 'आधीचीच script, data, load आणि environment घेऊन अनेकदा चालवायचं, आणि percentiles, throughput व errors ताडायचे. एक चांगली run नशीबही असू शकते. दुसरं काही मंद झालं नाही ना तेही पाहायचं, कारण fix ने bottleneck फक्त दुसरीकडे सरकू शकतो.' },
    },
  ],
}
