import type { DialogueLine, ExamQ, Lesson, SqlStep, T, Text } from './types.ts'

// The data warehouse (KisanMandi HQ): star schema, history, loading and a two-reports mystery.
// The tables live in src/db/dwh-seed.ts. Every number in the story comes from that data.

const t = (en: string, mr: string): T => ({ en, mr })
/** code or a name: the same in both languages */
const c = (code: string): T => ({ en: code, mr: code })
const say = (who: DialogueLine['who'], mood: DialogueLine['mood'], en: string, mr: string): DialogueLine => ({ who, mood, text: t(en, mr) })
/** A graded query. The last hint is always the full answer. */
const query = (prompt: T, starter: string, expected: string, hints: T[], successLine: T, orderMatters = false): SqlStep => ({ kind: 'sql', prompt, starter, expected, orderMatters, hints: [...hints, c(expected + ';')], successLine })
const ask = (q: T, options: Text[], answer: number, explain: T, code?: string): ExamQ => ({ q, options, answer, explain, ...(code ? { code } : {}) })
const qa = (q: T, a: T) => ({ q, a })

export const dwhLessons: Lesson[] = [
  // ───────────────────────── H1.1 Why a warehouse
  {
    id: 'dw1-1',
    code: 'H1.1',
    level: 'basic',
    title: t('One Place for Every Question', 'प्रत्येक प्रश्नासाठी एकच जागा'),
    skill: 'OLTP, OLAP & the warehouse',
    realLife: {
      place: 'market',
      title: t('The shop counter and the account book', 'दुकानाचा गल्ला आणि हिशोबाची वही'),
      story: t(
        'At the counter, Aniket Kaka makes one bill at a time, fast. If you ask him in the middle of the evening rush, "How much sugar did we sell this year?", the queue stops. So every night his daughter copies the bills into a big account book at home. The counter answers small, quick jobs. The book answers big questions.',
        'गल्ल्यावर अनिकेत काका एका वेळी एक बिल बनवतात, पटापट. संध्याकाळच्या गर्दीत तुम्ही विचारलं, "या वर्षी साखर किती विकली?", तर रांगच थांबते. म्हणून रोज रात्री त्यांची मुलगी सगळी बिलं घरच्या मोठ्या हिशोबाच्या वहीत उतरवते. गल्ला छोटी, झटपट कामं करतो. वही मोठ्या प्रश्नांची उत्तरं देते.',
      ),
      scene: {
        type: 'group',
        groups: [
          { icon: '🧾', label: 'Shop counter (OLTP)', mr: 'दुकानाचा गल्ला (OLTP)' },
          { icon: '📚', label: 'Account book (OLAP)', mr: 'हिशोबाची वही (OLAP)' },
        ],
        items: [
          { icon: '🛒', group: 0 },
          { icon: '📈', group: 1 },
          { icon: '💳', group: 0 },
          { icon: '🗓️', group: 1 },
          { icon: '✏️', group: 0 },
          { icon: '🏆', group: 1 },
        ],
        note: t('One cart, one payment, one correction: the counter. Trends, whole months, best sellers: the book.', 'एक खरेदी, एक पेमेंट, एक दुरुस्ती: गल्ला. कल, पूर्ण महिने, सर्वात जास्त विक्री: वही.'),
      },
    },
    solves: {
      dialogue: [
        say('sam', 'worried', 'Our directors asked for two months of sales, per market. The report ran on the live app database, and the app froze for the farmers.', 'आमच्या संचालकांनी दोन महिन्यांची विक्री मागितली, प्रत्येक मार्केटनुसार. रिपोर्ट लाइव्ह app च्या database वर चालला, आणि शेतकऱ्यांसाठी app च अडकलं.'),
        say('rex', 'neutral', 'The app database is built for small, quick writes. We copy the data into a warehouse, a database built for big questions.', 'app चा database छोट्या, झटपट writes साठी बनवलेला असतो. आपण डेटा warehouse मध्ये उतरवतो, मोठ्या प्रश्नांसाठी बनवलेला database.'),
        say('gremlin', 'smug', '>> sales says 41 lakh. finance says 40. the director says "whatever". my favourite kind of company. ⌁', '>> सेल्स म्हणतं 41 लाख. फायनान्स म्हणतं 40. संचालक म्हणतात "जाऊ दे". माझी आवडती कंपनी. ⌁'),
      ],
      problem: t('Big reports slow down the live app, and every team keeps its own copy of the numbers.', 'मोठे रिपोर्ट्स लाइव्ह app ला हळू करतात, आणि प्रत्येक टीम आकड्यांची स्वतःची वेगळी प्रत ठेवते.'),
      solution: t('A data warehouse collects data from all systems into one place, cleaned and arranged for questions. Everyone reads the same numbers, and the app stays fast.', 'Data warehouse सगळ्या systems मधला डेटा एका जागी आणतं, साफ करून आणि प्रश्नांसाठी मांडून. सगळे एकच आकडे वाचतात, आणि app वेगवान राहतं.'),
    },
    lesson: [
      t('OLTP (online transaction processing) is the app side: many people, each reading or changing a few rows. Think "place this order".', 'OLTP (online transaction processing) म्हणजे app ची बाजू: अनेक लोक, प्रत्येक जण काही मोजक्या rows वाचतो किंवा बदलतो. उदा. "ही ऑर्डर घ्या".'),
      t('OLAP (online analytical processing) is the question side: few queries, each reading thousands or millions of rows. Think "sales per market for two months".', 'OLAP (online analytical processing) म्हणजे प्रश्नांची बाजू: मोजक्या queries, पण प्रत्येक हजारो किंवा लाखो rows वाचते. उदा. "दोन महिन्यांची मार्केटनुसार विक्री".'),
      t('A warehouse also remembers. The app keeps only today\'s value; the warehouse keeps history, so last year\'s report can be repeated.', 'Warehouse लक्षातही ठेवतं. app फक्त आजची value ठेवतं; warehouse इतिहास ठेवतं, म्हणून मागच्या वर्षीचा रिपोर्ट पुन्हा काढता येतो.'),
      t('You ask it questions in SQL. SELECT says what to show, FROM says which table, SUM() adds up, COUNT(*) counts rows, GROUP BY makes one pile per value.', 'तुम्ही त्याला SQL मध्ये प्रश्न विचारता. SELECT काय दाखवायचं ते सांगतो, FROM कोणतं टेबल, SUM() बेरीज करतो, COUNT(*) rows मोजतो, GROUP BY प्रत्येक value चा एक ढीग करतो.'),
      t('JOIN ... ON puts two tables side by side where their keys match. The sales table only holds market_key 2; the market table knows that 2 means Nashik.', 'JOIN ... ON दोन टेबल्स keys जुळतात तिथे शेजारी लावतो. विक्रीच्या टेबलमध्ये फक्त market_key 2 असतं; 2 म्हणजे Nashik हे मार्केटच्या टेबलला माहीत असतं.'),
    ],
    syntax: {
      template: 'SELECT d.name, SUM(f.number)\nFROM big_table f\nJOIN small_table d ON d.key = f.key\nGROUP BY d.name;',
      parts: [
        { code: 'SELECT ... FROM', means: t('what to show, and from which table', 'काय दाखवायचं, आणि कोणत्या टेबलमधून') },
        { code: 'SUM(f.number)', means: t('add up this column', 'या column ची बेरीज करा') },
        { code: 'JOIN ... ON', means: t('look up more details where the keys match', 'keys जुळतात तिथून जास्तीची माहिती आणा') },
        { code: 'f and d', means: t('short nicknames for the two tables', 'दोन टेबल्सची छोटी टोपणनावं') },
        { code: 'GROUP BY', means: t('one result row per name', 'प्रत्येक नावाची एक row') },
      ],
      example: [
        { code: 'SELECT s.shelf_name, SUM(b.price)', note: t('each shelf and its total', 'प्रत्येक कपाट आणि त्याची बेरीज') },
        { code: 'FROM bills b', note: t('the big book of bills, nickname b', 'बिलांची मोठी वही, टोपणनाव b') },
        { code: 'JOIN shelves s ON s.shelf_key = b.shelf_key', note: t('find the name of each shelf', 'प्रत्येक कपाटाचं नाव शोधा') },
        { code: 'GROUP BY s.shelf_name;', note: t('one line per shelf', 'प्रत्येक कपाटाची एक ओळ') },
      ],
      pitfall: t('A warehouse is a copy, so it is as fresh as its last load. Always say on a report: "data up to last night".', 'Warehouse ही प्रत असते, म्हणून ती शेवटच्या load इतकीच ताजी असते. रिपोर्टवर नेहमी लिहा: "काल रात्रीपर्यंतचा डेटा".'),
    },
    practice: {
      intro: t('The new KisanMandi warehouse is open. Click a table name on the left to see its columns.', 'KisanMandi चं नवीन warehouse सुरू झालं आहे. columns पाहायला डावीकडच्या टेबलच्या नावावर क्लिक करा.'),
      steps: [
        query(
          t('Your first question to the warehouse. How many sales are in fact_sales, and what is the sum of amount?', 'warehouse ला तुमचा पहिला प्रश्न. fact_sales मध्ये किती विक्री आहेत, आणि amount ची बेरीज किती?'),
          'SELECT COUNT(*), SUM(____)\nFROM fact_sales',
          'SELECT COUNT(*), SUM(amount) FROM fact_sales',
          [t('COUNT(*) is ready. Only one word is missing.', 'COUNT(*) तयार आहे. फक्त एक शब्द हवा आहे.'), t('Put the name of the money column inside SUM( ).', 'SUM( ) मध्ये पैशांच्या column चं नाव लिहा.')],
          t('240 sales, 40,10,000 rupees. One number, one place. The app did not even notice.', '240 विक्री, 40,10,000 रुपये. एकच आकडा, एकच जागा. app ला कळलंसुद्धा नाही.'),
        ),
        query(
          t('Now one pile per market. Show each market_key and its sum of amount.', 'आता प्रत्येक मार्केटचा एक ढीग. प्रत्येक market_key आणि त्याच्या amount ची बेरीज दाखवा.'),
          'SELECT market_key, SUM(amount)\nFROM fact_sales\nGROUP BY ____',
          'SELECT market_key, SUM(amount) FROM fact_sales GROUP BY market_key',
          [t('GROUP BY needs the column that makes the piles.', 'GROUP BY ला ढीग करणारा column हवा.'), t('It is the same column you show first.', 'तुम्ही आधी दाखवताय तोच column.')],
          t('Five totals. But nobody in the board meeting knows what "market 4" is...', 'पाच बेरजा. पण संचालकांच्या बैठकीत "market 4" म्हणजे काय हे कोणालाच माहीत नाही...'),
        ),
        query(
          t('Give the markets their names. Join dim_market and show market_name and the sum of amount, one row per market.', 'मार्केट्सना नावं द्या. dim_market जोडा आणि market_name आणि amount ची बेरीज दाखवा, प्रत्येक मार्केटची एक row.'),
          'SELECT m.market_name, SUM(f.amount)\nFROM fact_sales f\nJOIN dim_market m ON m.market_key = f.____\nGROUP BY m.market_name',
          'SELECT m.market_name, SUM(f.amount) FROM fact_sales f JOIN dim_market m ON m.market_key = f.market_key GROUP BY m.market_name',
          [t('Both tables have a column with the same name.', 'दोन्ही टेबल्समध्ये एकाच नावाचा column आहे.'), t('ON m.market_key = f.market_key', 'ON m.market_key = f.market_key')],
          t('Kolhapur leads with 10,24,550. Sam sends one report, and every team sees the same number.', '10,24,550 सह Kolhapur पुढे. Sam एकच रिपोर्ट पाठवतो, आणि प्रत्येक टीमला तोच आकडा दिसतो.'),
        ),
        {
          kind: 'choice',
          prompt: t('Which TWO jobs belong in the warehouse, not in the live app database?', 'कोणती दोन कामं लाइव्ह app database मध्ये नाही, तर warehouse मध्ये करायची?'),
          options: [
            t('Save a farmer\'s new phone number', 'शेतकऱ्याचा नवीन फोन नंबर साठवणं'),
            t('Compare onion sales in October and November', 'ऑक्टोबर आणि नोव्हेंबरमधल्या कांद्याच्या विक्रीची तुलना'),
            t('Take one payment', 'एक पेमेंट घेणं'),
            t('Find the best market of the last two years', 'मागच्या दोन वर्षांतलं सर्वोत्तम मार्केट शोधणं'),
          ],
          correct: [1, 3],
          explain: t('Both read a lot of history and change nothing. Saving a number or taking a payment touches one row: that is app work.', 'दोन्ही कामं भरपूर इतिहास वाचतात आणि काही बदलत नाहीत. नंबर साठवणं किंवा पेमेंट घेणं एकाच row ला हात लावतं: ते app चं काम.'),
          hints: [t('Which ones read thousands of rows?', 'कोणती कामं हजारो rows वाचतात?')],
        },
      ],
    },
    exam: [
      ask(t('A customer cancels one order in the app. What kind of work is this?', 'ग्राहक app मध्ये एक ऑर्डर रद्द करतो. हे कोणत्या प्रकारचं काम?'), ['OLAP', 'OLTP', 'ETL', 'BI'], 1, t('One person changes one row, right now: OLTP.', 'एक व्यक्ती, एक row, आत्ता लगेच: OLTP.')),
      ask(
        t('Why not run the yearly report on the live app database?', 'वार्षिक रिपोर्ट लाइव्ह app database वर का चालवू नये?'),
        [t('It can slow down the app for everyone using it', 'त्यामुळे app वापरणाऱ्या सगळ्यांसाठी ते हळू होऊ शकतं'), t('SQL does not work there', 'तिथे SQL चालत नाही'), t('App databases cannot add numbers', 'App databases ना बेरीज येत नाही'), t('It is against the law', 'ते कायद्याविरुद्ध आहे')],
        0,
        t('A big scan competes with small, urgent writes.', 'मोठं scan छोट्या, तातडीच्या writes शी स्पर्धा करतं.'),
      ),
      ask(t('How many rows does this return, if there are 5 markets with sales?', 'विक्री असलेली 5 मार्केट्स आहेत. ही query किती rows देईल?'), ['1', '2', '5', '240'], 2, t('GROUP BY gives one row per market.', 'GROUP BY प्रत्येक मार्केटची एक row देतो.'), 'SELECT market_key, SUM(amount)\nFROM fact_sales\nGROUP BY market_key;'),
      ask(
        t('The report shows no sales for today. What do you check first?', 'रिपोर्टमध्ये आजची विक्री दिसत नाही. आधी काय तपासाल?'),
        [t('Delete the report', 'रिपोर्ट डिलीट करणं'), t('Restart the app', 'app पुन्हा सुरू करणं'), t('Ask the farmers', 'शेतकऱ्यांना विचारणं'), t('When the warehouse was last loaded', 'warehouse शेवटचं कधी load झालं')],
        3,
        t('The warehouse is a copy. If it loads at night, today is not in it yet.', 'Warehouse ही प्रत आहे. ते रात्री load होत असेल, तर आजचा डेटा अजून आलेला नसतो.'),
      ),
    ],
    recap: { line: t('The app handles one small job at a time (OLTP). The warehouse answers big questions from one shared, historical copy (OLAP).', 'app एका वेळी एक छोटं काम करतं (OLTP). Warehouse एकाच सामायिक, इतिहास असलेल्या प्रतीतून मोठ्या प्रश्नांची उत्तरं देतं (OLAP).'), icon: '🏛️' },
    outro: [say('meera', 'happy', 'You already asked a warehouse three questions, {name}. Next: why are its tables called fact and dim?', '{name}, तुम्ही warehouse ला तीन प्रश्न विचारलेसुद्धा. पुढे: त्याच्या टेबल्सना fact आणि dim का म्हणतात?')],
    interview: [
      qa(t('What is the difference between OLTP and OLAP?', 'OLTP आणि OLAP मध्ये काय फरक आहे?'), t('OLTP systems run the business: many users, short transactions, a few rows each, with normalised tables so writes are safe and fast. OLAP systems analyse the business: fewer queries, each scanning many rows, with data modelled for reading. An order screen is OLTP; a monthly sales dashboard is OLAP.', 'OLTP systems व्यवसाय चालवतात: अनेक users, छोटे transactions, प्रत्येकी काही rows, आणि writes सुरक्षित आणि जलद व्हावेत म्हणून normalised टेबल्स. OLAP systems व्यवसायाचं विश्लेषण करतात: कमी queries, पण प्रत्येक खूप rows वाचते, आणि डेटा वाचण्यासाठी मांडलेला असतो. ऑर्डरची screen OLTP; महिन्याच्या विक्रीचा dashboard OLAP.')),
      qa(t('What is a data warehouse, and why does a company need one?', 'Data warehouse म्हणजे काय, आणि कंपनीला ते का लागतं?'), t('It is a central database that brings together cleaned, historical data from many systems, arranged for analysis. It gives everyone the same definitions and numbers, keeps history that the apps overwrite, and moves heavy reports away from the live systems.', 'अनेक systems मधला साफ केलेला, इतिहासासह डेटा विश्लेषणासाठी एकत्र मांडलेला मध्यवर्ती database. त्यामुळे सगळ्यांना एकच व्याख्या आणि आकडे मिळतात, apps पुसून टाकतात तो इतिहास राहतो, आणि जड रिपोर्ट्स लाइव्ह systems पासून दूर जातात.')),
      qa(t('How is a data warehouse different from a data lake?', 'Data warehouse आणि data lake मध्ये फरक काय?'), t('A lake stores files of any shape cheaply, and structure is applied when you read (schema on read). A warehouse stores modelled tables with a structure decided before loading (schema on write), so business queries are simple and fast. Many teams land raw files in the lake and load the curated part into the warehouse.', 'Lake कोणत्याही प्रकारच्या files स्वस्तात साठवतो, आणि रचना वाचताना लावली जाते (schema on read). Warehouse मध्ये load करण्याआधी रचना ठरलेली टेबल्स असतात (schema on write), म्हणून व्यवसायाच्या queries सोप्या आणि जलद. अनेक teams raw files lake मध्ये ठेवतात आणि निवडक भाग warehouse मध्ये load करतात.')),
      qa(t('ETL or ELT: what is the difference?', 'ETL की ELT: फरक काय?'), t('In ETL the data is transformed before it is loaded into the warehouse. In ELT the raw data is loaded first and transformed inside the warehouse with SQL. ELT became common with cloud warehouses because they have cheap storage and strong compute, and the raw copy lets you rebuild.', 'ETL मध्ये डेटा warehouse मध्ये load करण्याआधी बदलतात. ELT मध्ये raw डेटा आधी load करतात आणि warehouse मध्येच SQL ने बदलतात. Cloud warehouses मध्ये storage स्वस्त आणि compute ताकदवान असल्याने ELT लोकप्रिय झालं, आणि raw प्रत असल्याने पुन्हा तयार करता येतं.')),
      qa(t('What does "single source of truth" mean in practice?', '"Single source of truth" म्हणजे प्रत्यक्षात काय?'), t('One agreed table and one agreed definition for each measure, for example "sales = amount of completed lots, by sale date". Reports read from that table instead of private copies, and the total is reconciled with the source system.', 'प्रत्येक आकड्यासाठी एकच ठरलेलं टेबल आणि एकच व्याख्या, उदा. "विक्री = पूर्ण झालेल्या lots ची amount, विक्रीच्या तारखेनुसार". रिपोर्ट्स स्वतःच्या प्रतींऐवजी त्याच टेबलमधून वाचतात, आणि बेरीज मूळ system शी जुळवली जाते.')),
      qa(t('How fresh is warehouse data, and how do you communicate that?', 'Warehouse मधला डेटा किती ताजा असतो, आणि ते कसं सांगता?'), t('As fresh as the last successful load: nightly, hourly or near real time. I agree on the freshness with the business, store the load time, show it on the report and alert when a load is late.', 'शेवटच्या यशस्वी load इतका ताजा: रोज रात्री, दर तासाला किंवा जवळजवळ लगेच. किती ताजा हवा ते व्यवसायाशी ठरवतो, load ची वेळ साठवतो, रिपोर्टवर दाखवतो आणि load ला उशीर झाला तर alert देतो.')),
    ],
  },

  // ───────────────────────── H1.2 Facts, dimensions, grain
  {
    id: 'dw1-2',
    code: 'H1.2',
    level: 'intermediate',
    title: t('The Star on the Wall', 'भिंतीवरचा तारा'),
    skill: 'Facts, dimensions & grain',
    realLife: {
      place: 'wedding',
      title: t('The gift register at a wedding', 'लग्नातली आहेराची वही'),
      story: t(
        'At the wedding hall, one uncle writes one line for each gift: who gave it, and how much. On another page he keeps the details of each guest: full name, village, which side of the family. He does not write the full address beside every gift. Gifts are what HAPPENED. Guest details DESCRIBE.',
        'लग्नाच्या हॉलमध्ये एक काका प्रत्येक आहेरासाठी एक ओळ लिहितात: कोणी दिला, आणि किती. दुसऱ्या पानावर ते प्रत्येक पाहुण्याची माहिती ठेवतात: पूर्ण नाव, गाव, कोणत्या बाजूचे. प्रत्येक आहेरापुढे पूर्ण पत्ता लिहीत बसत नाहीत. आहेर म्हणजे काय घडलं. पाहुण्यांची माहिती म्हणजे वर्णन.',
      ),
      scene: {
        type: 'filter',
        rule: t('Keep only what can be added up (a measure)', 'ज्याची बेरीज करता येते तेच ठेवा (measure)'),
        items: [
          { icon: '💵', label: 'Gift amount', mr: 'आहेराची रक्कम', pass: true },
          { icon: '🏡', label: 'Village', mr: 'गाव', pass: false },
          { icon: '🍛', label: 'Plates eaten', mr: 'जेवणाची ताटं', pass: true },
          { icon: '👪', label: 'Side of family', mr: 'कोणत्या बाजूचे', pass: false },
          { icon: '🙋', label: 'Guest name', mr: 'पाहुण्याचं नाव', pass: false },
          { icon: '⚖️', label: 'Kilos of sweets', mr: 'मिठाईचे किलो', pass: true },
        ],
      },
    },
    solves: {
      dialogue: [
        say('theo', 'neutral', 'I put everything in one table: sale, crop name, category, market, region, farmer name. 24 columns.', 'मी सगळं एकाच टेबलमध्ये टाकलं: विक्री, पिकाचं नाव, प्रकार, मार्केट, विभाग, शेतकऱ्याचं नाव. 24 columns.'),
        say('sam', 'worried', 'Then someone renamed a region. Half of the rows have the old name, and half have the new one.', 'मग कोणीतरी एका विभागाचं नाव बदललं. अर्ध्या rows मध्ये जुनं नाव, अर्ध्यांत नवीन.'),
        say('rex', 'happy', 'Draw a star. Put what happened in the middle. Around it: who, what, where, when.', 'एक तारा काढा. मध्ये काय घडलं ते. भोवती: कोण, काय, कुठे, कधी.'),
      ],
      problem: t('One giant table repeats the same names thousands of times. One rename leaves the data half old, half new, and nobody knows what one row stands for.', 'एकच भलंमोठं टेबल तीच नावं हजारो वेळा लिहितं. एक नाव बदललं की डेटा अर्धा जुना, अर्धा नवा, आणि एक row म्हणजे नेमकं काय ते कोणालाच माहीत नसतं.'),
      solution: t('A star schema: one fact table of events with numbers and keys, and small dimension tables that describe them. Each name is written once.', 'Star schema: घडलेल्या गोष्टींचं एक fact table, त्यात आकडे आणि keys, आणि त्यांचं वर्णन करणारी छोटी dimension tables. प्रत्येक नाव एकदाच लिहिलेलं.'),
    },
    lesson: [
      t('A FACT table records what happened: one row per event, with keys and numbers you can add (qty_kg, amount). It is long and thin, and it grows every day.', 'FACT table काय घडलं ते नोंदवतं: प्रत्येक घटनेची एक row, त्यात keys आणि बेरीज करता येणारे आकडे (qty_kg, amount). ते लांब आणि अरुंद असतं, आणि रोज वाढतं.'),
      t('A DIMENSION table describes: crop names, categories, markets, regions, dates. It is short and wide. You filter and group by its columns.', 'DIMENSION table वर्णन करतं: पिकांची नावं, प्रकार, मार्केट्स, विभाग, तारखा. ते छोटं आणि रुंद असतं. त्याच्या columns वर filter आणि group करता.'),
      t('GRAIN is the sentence "one row is one ...". Decide it first. Here: one row is one lot of one crop, sold by one farmer in one market on one day.', 'GRAIN म्हणजे "एक row म्हणजे एक ..." हे वाक्य. ते सर्वात आधी ठरवा. इथे: एक row म्हणजे एका शेतकऱ्याने एका मार्केटमध्ये एका दिवशी विकलेला एका पिकाचा एक lot.'),
      t('STAR schema: each dimension is one table, one join away from the fact. Simple to read and quick to query.', 'STAR schema: प्रत्येक dimension एकच टेबल, fact पासून एका join वर. वाचायला सोपं आणि query ला जलद.'),
      t('SNOWFLAKE schema: dimensions are split further (crop → category → department). Less repetition, but more joins. Most teams start with a star.', 'SNOWFLAKE schema: dimensions आणखी विभागलेली (crop → category → department). पुनरावृत्ती कमी, पण joins जास्त. बहुतेक teams star पासून सुरुवात करतात.'),
    ],
    syntax: {
      template: 'CREATE TABLE dim_x (\n  x_key INTEGER PRIMARY KEY,\n  x_name TEXT\n);\nCREATE TABLE fact_y (\n  x_key INTEGER REFERENCES dim_x(x_key),\n  amount NUMERIC\n);',
      parts: [
        { code: 'dim_ / fact_', means: t('a common naming habit, so everyone sees the role of a table', 'नाव देण्याची प्रचलित पद्धत, म्हणजे टेबलचं काम लगेच कळतं') },
        { code: 'x_key', means: t('a plain number that links fact and dimension', 'fact आणि dimension जोडणारा साधा आकडा') },
        { code: 'REFERENCES', means: t('the key must exist in the dimension', 'ती key dimension मध्ये असलीच पाहिजे') },
        { code: 'amount', means: t('a measure: a number you can add up', 'measure: बेरीज करता येणारा आकडा') },
      ],
      example: [
        { code: 'CREATE TABLE dim_guest (', note: t('describes: one row per guest', 'वर्णन: प्रत्येक पाहुण्याची एक row') },
        { code: '  guest_key INTEGER PRIMARY KEY,', note: t('the link', 'दुवा') },
        { code: '  guest_name TEXT, village TEXT );', note: t('words you group by', 'ज्यानुसार group करता ते शब्द') },
        { code: 'CREATE TABLE fact_gift (', note: t('happened: one row per gift', 'घडलं: प्रत्येक आहेराची एक row') },
        { code: '  guest_key INTEGER REFERENCES dim_guest,', note: t('who', 'कोण') },
        { code: '  amount NUMERIC );', note: t('how much', 'किती') },
      ],
      pitfall: t('Do not mix grains in one fact table. If some rows are single sales and others are daily totals, every SUM counts money twice.', 'एका fact table मध्ये वेगवेगळे grain मिसळू नका. काही rows एकेक विक्री आणि काही दिवसाच्या बेरजा असतील, तर प्रत्येक SUM पैसे दोनदा मोजेल.'),
    },
    practice: {
      intro: t('Read the star before you trust it.', 'ताऱ्यावर विश्वास ठेवण्याआधी तो वाचा.'),
      steps: [
        {
          kind: 'choice',
          prompt: t('Open dim_farmer, dim_crop and fact_sales in the table list. Which TWO columns are measures (numbers you would add up)?', 'टेबल यादीत dim_farmer, dim_crop आणि fact_sales उघडा. कोणते दोन columns measures आहेत (ज्यांची बेरीज कराल)?'),
          options: ['fact_sales.qty_kg', 'fact_sales.market_key', 'dim_crop.category', 'fact_sales.amount', 'dim_farmer.plan'],
          correct: [0, 3],
          explain: t('Kilos and rupees can be added. market_key is a number too, but adding keys means nothing: 2 + 4 is not a market.', 'किलो आणि रुपये यांची बेरीज होते. market_key सुद्धा आकडा आहे, पण keys ची बेरीज निरर्थक: 2 + 4 म्हणजे कोणतंच मार्केट नाही.'),
          hints: [t('A key looks like a number, but would its total mean anything?', 'key आकड्यासारखी दिसते, पण तिच्या बेरजेला काही अर्थ आहे का?')],
          sandbox: true,
          sandboxStarter: 'SELECT *\nFROM fact_sales\nORDER BY sale_key\nLIMIT 10',
        },
        query(
          t('Prove the grain. If one row is one sale, both numbers must be equal. Show the number of rows and the number of DIFFERENT sale_id values in fact_sales.', 'grain सिद्ध करा. एक row म्हणजे एक विक्री असेल, तर दोन्ही आकडे सारखेच हवेत. fact_sales मधल्या rows ची संख्या आणि वेगवेगळ्या sale_id ची संख्या दाखवा.'),
          'SELECT COUNT(*), COUNT(DISTINCT ____)\nFROM fact_sales',
          'SELECT COUNT(*), COUNT(DISTINCT sale_id) FROM fact_sales',
          [t('COUNT(DISTINCT col) counts each different value once.', 'COUNT(DISTINCT col) प्रत्येक वेगळी value एकदाच मोजतो.'), t('Which column is the bill number of a sale?', 'विक्रीचा बिल नंबर कोणत्या column मध्ये आहे?')],
          t('240 and 240. One row is one sale. Remember this check, you will need it.', '240 आणि 240. एक row म्हणजे एक विक्री. ही तपासणी लक्षात ठेवा, लागणार आहे.'),
        ),
        query(
          t('Look inside a dimension. Show each category in dim_crop and how many crops it has.', 'एका dimension मध्ये डोकावा. dim_crop मधला प्रत्येक category आणि त्यात किती पिकं आहेत ते दाखवा.'),
          'SELECT category, COUNT(*)\nFROM ____\nGROUP BY ____',
          'SELECT category, COUNT(*) FROM dim_crop GROUP BY category',
          [t('One pile per category.', 'प्रत्येक category चा एक ढीग.'), t('FROM dim_crop GROUP BY category', 'FROM dim_crop GROUP BY category')],
          t('3 vegetables, 3 fruits, 2 grains. Eight small rows describe all 240 sales.', '3 भाज्या, 3 फळं, 2 धान्यं. आठ छोट्या rows सगळ्या 240 विक्रींचं वर्णन करतात.'),
        ),
        query(
          t('Now use the star. Show each crop category and its sum of amount.', 'आता तारा वापरा. पिकाचा प्रत्येक category आणि त्याच्या amount ची बेरीज दाखवा.'),
          'SELECT c.category, SUM(f.amount)\nFROM fact_sales f\nJOIN dim_crop c ON \nGROUP BY ',
          'SELECT c.category, SUM(f.amount) FROM fact_sales f JOIN dim_crop c ON c.crop_key = f.crop_key GROUP BY c.category',
          [t('The words come from the dimension, the money from the fact.', 'शब्द dimension मधून, पैसे fact मधून.'), t('ON c.crop_key = f.crop_key, then one pile per c.category', 'ON c.crop_key = f.crop_key, मग प्रत्येक c.category चा ढीग')],
          t('Fruit brings 24,21,200: more than vegetables and grain together.', 'फळांतून 24,21,200: भाज्या आणि धान्य मिळून जितके, त्याहून जास्त.'),
        ),
      ],
    },
    exam: [
      ask(t('"One row is one crop lot sold by one farmer in one market on one day." What is this sentence called?', '"एक row म्हणजे एका शेतकऱ्याने एका मार्केटमध्ये एका दिवशी विकलेला एक lot." या वाक्याला काय म्हणतात?'), [t('The index', 'index'), t('The snowflake', 'snowflake'), t('The primary key', 'primary key'), t('The grain', 'grain')], 3, t('The grain says exactly what one row stands for.', 'एक row म्हणजे नेमकं काय हे grain सांगतो.')),
      ask(t('Where does the column "region of the market" belong?', '"मार्केटचा विभाग" हा column कुठे असावा?'), ['fact_sales', 'dim_market', 'dim_date', t('In every table', 'प्रत्येक टेबलमध्ये')], 1, t('It describes the market, so it is written once, in the market dimension.', 'तो मार्केटचं वर्णन करतो, म्हणून एकदाच, मार्केटच्या dimension मध्ये.')),
      ask(
        t('What is the main difference between a star and a snowflake schema?', 'Star आणि snowflake schema मधला मुख्य फरक काय?'),
        [t('A snowflake splits dimensions into more tables', 'Snowflake मध्ये dimensions आणखी टेबल्समध्ये विभागतात'), t('A star has no fact table', 'Star मध्ये fact table नसतं'), t('A snowflake is only for weather data', 'Snowflake फक्त हवामानाच्या डेटासाठी असतो'), t('A star cannot be joined', 'Star मध्ये join करता येत नाही')],
        0,
        t('A star keeps each dimension in one table. A snowflake normalises it, so queries need more joins.', 'Star मध्ये प्रत्येक dimension एकाच टेबलमध्ये. Snowflake ते normalise करतो, म्हणून जास्त joins लागतात.'),
      ),
      ask(
        t('Someone adds one "daily total" row per market into fact_sales. What happens to SUM(amount)?', 'कोणीतरी fact_sales मध्ये प्रत्येक मार्केटची "दिवसाची बेरीज" ही row जोडतं. SUM(amount) चं काय होईल?'),
        [t('Nothing changes', 'काहीच बदलत नाही'), t('It becomes NULL', 'ते NULL होतं'), t('It counts the same money twice', 'तेच पैसे दोनदा मोजले जातात'), t('It gets faster', 'ते जलद होतं')],
        2,
        t('Two grains in one table: each sale is counted once by itself and once inside the total.', 'एका टेबलमध्ये दोन grain: प्रत्येक विक्री एकदा स्वतः आणि एकदा बेरजेत मोजली जाते.'),
      ),
    ],
    recap: { line: t('Facts are what happened, dimensions describe it, and the grain says what one row is.', 'Fact म्हणजे काय घडलं, dimension म्हणजे त्याचं वर्णन, आणि grain म्हणजे एक row नेमकं काय.'), icon: '⭐' },
    outro: [say('theo', 'happy', 'One fact, four dimensions. It really looks like a star. I am drawing it on the wall.', 'एक fact, चार dimensions. खरंच ताऱ्यासारखं दिसतंय. मी भिंतीवर काढतो.')],
    interview: [
      qa(t('What is the difference between a fact table and a dimension table?', 'Fact table आणि dimension table मध्ये फरक काय?'), t('A fact table stores events or measurements: foreign keys and numeric measures, many rows, growing all the time. A dimension table stores the descriptive context, such as product, customer or date, with fewer rows and many text columns. You aggregate facts and filter or group by dimensions.', 'Fact table घटना किंवा मोजमापं साठवतं: foreign keys आणि आकडे, खूप rows, सतत वाढणारं. Dimension table वर्णन साठवतं, जसं product, customer किंवा date, कमी rows आणि अनेक text columns. Facts ची बेरीज करतो आणि dimensions वर filter किंवा group करतो.')),
      qa(t('What is grain, and why do you decide it first?', 'Grain म्हणजे काय, आणि ते आधी का ठरवता?'), t('Grain is what one fact row represents, for example one order line. It decides which dimensions and measures can belong to the table. If it is unclear or mixed, joins and sums double count. I write it as a sentence and test it with COUNT(*) against COUNT(DISTINCT business key).', 'एक fact row कशाचं प्रतिनिधित्व करते ते म्हणजे grain, उदा. ऑर्डरमधली एक ओळ. कोणती dimensions आणि measures त्या टेबलमध्ये बसतील ते त्यावर ठरतं. ते अस्पष्ट किंवा मिसळलेलं असेल तर joins आणि बेरजा दोनदा मोजतात. मी ते एका वाक्यात लिहितो आणि COUNT(*) विरुद्ध COUNT(DISTINCT business key) ने तपासतो.')),
      qa(t('Star schema or snowflake schema: which would you choose?', 'Star schema की snowflake schema: कोणता निवडाल?'), t('Usually a star. It needs fewer joins, is easier for analysts and dashboards, and dimension tables are small, so some repetition costs little. I would snowflake a part only when it is very large, or shared and maintained separately.', 'बहुतेक वेळा star. joins कमी, analysts आणि dashboards साठी सोपं, आणि dimension tables छोटी असल्याने थोडी पुनरावृत्ती महाग पडत नाही. एखादा भाग खूप मोठा असेल, किंवा सामायिक आणि वेगळा सांभाळला जात असेल तरच मी snowflake करेन.')),
      qa(t('What are additive, semi-additive and non-additive measures?', 'Additive, semi-additive आणि non-additive measures म्हणजे काय?'), t('Additive measures can be summed across every dimension, like sales amount. Semi-additive ones can be summed across some but not time, like account balance or stock. Non-additive ones, like percentages and ratios, cannot be summed: store the numerator and denominator and divide after summing.', 'Additive measures ची बेरीज सगळ्या dimensions वर करता येते, जसं विक्रीची रक्कम. Semi-additive ची काहींवर करता येते पण वेळेवर नाही, जसं खात्यातली शिल्लक किंवा stock. Non-additive, जसं टक्केवारी, यांची बेरीज करता येत नाही: वरचा आणि खालचा आकडा साठवा आणि बेरजेनंतर भागा.')),
      qa(t('What is a surrogate key, and why use it instead of the business key?', 'Surrogate key म्हणजे काय, आणि business key ऐवजी ती का वापरतात?'), t('It is a meaningless number created by the warehouse, like farmer_key. It lets one business entity have several history rows, protects us when the source changes or reuses its ids, and joins on a small integer. The business key stays as a normal column.', 'Warehouse ने स्वतः तयार केलेला, अर्थ नसलेला आकडा, जसं farmer_key. त्यामुळे एकाच व्यक्तीच्या इतिहासाच्या अनेक rows ठेवता येतात, मूळ system ने ids बदलल्या किंवा पुन्हा वापरल्या तरी आपण सुरक्षित राहतो, आणि छोट्या integer वर join होतो. Business key साधा column म्हणून राहते.')),
      qa(t('What is a conformed dimension?', 'Conformed dimension म्हणजे काय?'), t('A dimension shared by several fact tables with the same keys and meaning, such as one dim_date or one dim_customer for both sales and returns. It lets you compare results from different facts safely.', 'अनेक fact tables मध्ये त्याच keys आणि त्याच अर्थाने वापरलेली dimension, उदा. विक्री आणि परतावा दोन्हीसाठी एकच dim_date किंवा dim_customer. त्यामुळे वेगवेगळ्या facts चे निकाल सुरक्षितपणे तुलता येतात.')),
    ],
  },

  // ───────────────────────── H1.3 Querying a star
  {
    id: 'dw1-3',
    code: 'H1.3',
    level: 'intermediate',
    title: t('Slicing the Star', 'ताऱ्याचे तुकडे'),
    skill: 'Star queries & the date dimension',
    realLife: {
      place: 'home',
      title: t('The kitchen calendar', 'स्वयंपाकघरातलं कॅलेंडर'),
      story: t(
        'Aai\'s wall calendar does more than show the date. Every square already says the weekday, the month, holidays and the milk note. When the milk bill looks high, she does not calculate which days were Sundays. She just looks at the square. A date dimension is that calendar, as a table.',
        'आईचं भिंतीवरचं कॅलेंडर फक्त तारीख दाखवत नाही. प्रत्येक चौकटीत वार, महिना, सुट्ट्या आणि दुधाची नोंद आधीच असते. दुधाचं बिल जास्त वाटलं, तर कोणते दिवस रविवार होते ते ती मोजत बसत नाही. फक्त चौकट पाहते. Date dimension म्हणजे तेच कॅलेंडर, टेबलच्या रूपात.',
      ),
      scene: {
        type: 'sort',
        unit: 'litres',
        top: 2,
        items: [
          { icon: '🌞', label: 'Sun', value: 6 },
          { icon: '🥛', label: 'Mon', value: 2 },
          { icon: '🥛', label: 'Wed', value: 3 },
          { icon: '🎉', label: 'Sat', value: 5 },
          { icon: '🥛', label: 'Fri', value: 1 },
        ],
      },
    },
    solves: {
      dialogue: [
        say('sam', 'neutral', 'The board has new questions. Which month was better? Do we sell on weekends? Where does fruit sell best?', 'संचालकांचे नवीन प्रश्न. कोणता महिना चांगला होता? शनिवार-रविवारी विक्री होते का? फळं सर्वात जास्त कुठे विकली जातात?'),
        say('theo', 'worried', 'Each question needs a new Python script and half a day.', 'प्रत्येक प्रश्नासाठी नवीन Python script आणि अर्धा दिवस लागतो.'),
        say('rex', 'happy', 'Not with a star. It is always the same query: fact in the middle, join what you need, group by the words.', 'तारा असेल तर नाही. query नेहमी तीच: मध्ये fact, हवं ते join करा, शब्दांनुसार group करा.'),
      ],
      problem: t('Business questions keep changing: by month, by region, by weekday. Writing a new program for each is slow, and each one calculates dates in its own way.', 'व्यवसायाचे प्रश्न सतत बदलतात: महिन्यानुसार, विभागानुसार, वारानुसार. प्रत्येकासाठी नवीन program लिहिणं हळू, आणि प्रत्येक जण तारखा वेगळ्या पद्धतीने काढतो.'),
      solution: t('One query pattern answers them all. The date dimension already knows the month, the weekday and the weekend, so everybody uses the same calendar.', 'एकच query pattern सगळ्यांची उत्तरं देतो. Date dimension ला महिना, वार, आणि शनिवार-रविवार आधीच माहीत असतात, म्हणून सगळे एकच कॅलेंडर वापरतात.'),
    },
    lesson: [
      t('The star pattern: SELECT words from dimensions and SUM from the fact, JOIN each dimension on its key, WHERE to filter, GROUP BY the same words.', 'Star pattern: dimensions मधले शब्द आणि fact मधला SUM SELECT करा, प्रत्येक dimension तिच्या key वर JOIN करा, filter साठी WHERE, आणि त्याच शब्दांवर GROUP BY.'),
      t('dim_date has one row per day: date_key 20261105, day_name, month_name, is_weekend. A company adds its own columns too: holiday, financial year, festival season.', 'dim_date मध्ये प्रत्येक दिवसाची एक row: date_key 20261105, day_name, month_name, is_weekend. कंपनी स्वतःचे columns पण जोडते: सुट्टी, आर्थिक वर्ष, सणाचा हंगाम.'),
      t('Adding a word to SELECT and GROUP BY splits the piles: "drill down". Removing it merges them: "roll up". The grand total never changes.', 'SELECT आणि GROUP BY मध्ये एक शब्द वाढवला की ढीग विभागतात: "drill down". तो काढला की एकत्र होतात: "roll up". एकूण बेरीज कधीच बदलत नाही.'),
      t('Join only the dimensions you need. Each one is matched on its unique key, so a join can never add extra fact rows.', 'फक्त हव्या त्याच dimensions जोडा. प्रत्येक तिच्या unique key वर जुळते, म्हणून join मुळे fact च्या rows कधीच वाढत नाहीत.'),
    ],
    syntax: {
      template: 'SELECT d.month_name, m.region, SUM(f.amount)\nFROM fact_sales f\nJOIN dim_date d ON d.date_key = f.date_key\nJOIN dim_market m ON m.market_key = f.market_key\nWHERE d.is_weekend\nGROUP BY d.month_name, m.region;',
      parts: [
        { code: 'FROM fact', means: t('start in the middle of the star', 'ताऱ्याच्या मध्यापासून सुरुवात') },
        { code: 'JOIN dim ... ON key', means: t('one join per point of the star', 'ताऱ्याच्या प्रत्येक टोकासाठी एक join') },
        { code: 'WHERE d.is_weekend', means: t('slice: keep only some days (a true/false column needs no "=")', 'slice: फक्त काही दिवस ठेवा (true/false column ला "=" लागत नाही)') },
        { code: 'GROUP BY words', means: t('the same words you show', 'जे शब्द दाखवता तेच') },
      ],
      example: [
        { code: 'SELECT w.day_name, SUM(l.litres)', note: t('weekday and total milk', 'वार आणि एकूण दूध') },
        { code: 'FROM milk_log l', note: t('what happened each day', 'रोज काय घडलं') },
        { code: 'JOIN calendar w ON w.date_key = l.date_key', note: t('look up the weekday', 'वार शोधा') },
        { code: "WHERE w.month_name = 'November'", note: t('one month only', 'फक्त एक महिना') },
        { code: 'GROUP BY w.day_name;', note: t('one line per weekday', 'प्रत्येक वाराची एक ओळ') },
      ],
      pitfall: t('Two years of data and GROUP BY month_name only? Then November 2025 and November 2026 fall in one pile. Group by year_no and month together.', 'दोन वर्षांचा डेटा आणि GROUP BY फक्त month_name? मग नोव्हेंबर 2025 आणि नोव्हेंबर 2026 एकाच ढिगात पडतात. year_no आणि महिना दोन्हीवर group करा.'),
    },
    practice: {
      intro: t('Three board questions, one pattern.', 'संचालकांचे तीन प्रश्न, एकच pattern.'),
      steps: [
        query(
          t('Which month was better? Show month_name, the number of sales and the sum of amount.', 'कोणता महिना चांगला होता? month_name, विक्रींची संख्या आणि amount ची बेरीज दाखवा.'),
          'SELECT d.month_name, COUNT(*), SUM(f.amount)\nFROM fact_sales f\nJOIN ',
          'SELECT d.month_name, COUNT(*), SUM(f.amount) FROM fact_sales f JOIN dim_date d ON d.date_key = f.date_key GROUP BY d.month_name',
          [t('month_name lives in dim_date.', 'month_name हा dim_date मध्ये आहे.'), t('JOIN dim_date d ON d.date_key = f.date_key GROUP BY d.month_name', 'JOIN dim_date d ON d.date_key = f.date_key GROUP BY d.month_name')],
          t('November had fewer sales, 118 against 122, but more money: 20,65,200 against 19,44,800.', 'नोव्हेंबरमध्ये विक्री कमी, 122 ऐवजी 118, पण पैसे जास्त: 19,44,800 ऐवजी 20,65,200.'),
        ),
        query(
          t('Do we sell on weekends? Show is_weekend and the sum of amount for each.', 'शनिवार-रविवारी विक्री होते का? is_weekend आणि प्रत्येकाच्या amount ची बेरीज दाखवा.'),
          '',
          'SELECT d.is_weekend, SUM(f.amount) FROM fact_sales f JOIN dim_date d ON d.date_key = f.date_key GROUP BY d.is_weekend',
          [t('The same query as before, with one word changed.', 'आधीचीच query, फक्त एक शब्द बदललेला.'), t('Show and group by d.is_weekend instead of the month.', 'महिन्याऐवजी d.is_weekend दाखवा आणि त्यावर group करा.')],
          t('10,57,900 on weekends: about a quarter of the money. Closing on Sundays would hurt.', 'शनिवार-रविवारी 10,57,900: सुमारे पाव हिस्सा. रविवारी बंद ठेवणं महागात पडेल.'),
        ),
        query(
          t('Where does fruit sell best? For November only, show market_name and the sum of amount for crops in the category Fruit, highest first.', "फळं सर्वात जास्त कुठे विकली जातात? फक्त नोव्हेंबरसाठी, 'Fruit' category च्या पिकांची market_name आणि amount ची बेरीज दाखवा, सर्वात जास्त आधी."),
          "SELECT m.market_name, SUM(f.amount)\nFROM fact_sales f\nJOIN dim_date d ON d.date_key = f.date_key\nJOIN \nJOIN \nWHERE d.month_name = 'November' AND ",
          "SELECT m.market_name, SUM(f.amount) FROM fact_sales f JOIN dim_date d ON d.date_key = f.date_key JOIN dim_market m ON m.market_key = f.market_key JOIN dim_crop c ON c.crop_key = f.crop_key WHERE d.month_name = 'November' AND c.category = 'Fruit' GROUP BY m.market_name ORDER BY SUM(f.amount) DESC",
          [
            t('Three points of the star: when, where, what.', 'ताऱ्याची तीन टोकं: कधी, कुठे, काय.'),
            t('JOIN dim_market m ON m.market_key = f.market_key and JOIN dim_crop c ON c.crop_key = f.crop_key', 'JOIN dim_market m ON m.market_key = f.market_key आणि JOIN dim_crop c ON c.crop_key = f.crop_key'),
            t("AND c.category = 'Fruit', then GROUP BY m.market_name ORDER BY SUM(f.amount) DESC", "AND c.category = 'Fruit', मग GROUP BY m.market_name ORDER BY SUM(f.amount) DESC"),
          ],
          t('Kolhapur wins with 4,34,350, just ahead of Nashik, the grape country. Data beats guessing.', '4,34,350 सह Kolhapur जिंकलं, द्राक्षांच्या Nashik पेक्षा थोडंसं पुढे. अंदाजापेक्षा डेटा खरा.'),
          true,
        ),
        {
          kind: 'choice',
          prompt: t('You add m.region to SELECT and GROUP BY of the month report. What must stay exactly the same?', 'महिन्याच्या रिपोर्टच्या SELECT आणि GROUP BY मध्ये तुम्ही m.region जोडता. काय अगदी तसंच राहिलं पाहिजे?'),
          options: [t('The number of result rows', 'निकालातल्या rows ची संख्या'), t('The sum of all the rows together', 'सगळ्या rows ची मिळून बेरीज'), t('The first row', 'पहिली row'), t('The number of columns', 'columns ची संख्या')],
          correct: [1],
          explain: t('Drilling down only splits piles. If the grand total changes, a join has lost or doubled rows. This is the best quick test for any report.', 'Drill down फक्त ढीग विभागतो. एकूण बेरीज बदलली, तर एखाद्या join ने rows हरवल्या किंवा दुप्पट केल्या. कोणत्याही रिपोर्टसाठी ही सर्वात चांगली झटपट तपासणी.'),
          hints: [t('You cut a cake into more pieces. What does not change?', 'केकचे जास्त तुकडे केले. काय बदलत नाही?')],
          sandbox: true,
          sandboxStarter: 'SELECT d.month_name, m.region, SUM(f.amount)\nFROM fact_sales f\nJOIN dim_date d ON d.date_key = f.date_key\nJOIN dim_market m ON m.market_key = f.market_key\nGROUP BY d.month_name, m.region',
        },
      ],
    },
    exam: [
      ask(
        t('Why keep a date dimension when SQL has date functions?', 'SQL मध्ये date functions असताना date dimension का ठेवायची?'),
        [t('SQL cannot store dates', 'SQL तारखा साठवू शकत नाही'), t('Everyone shares one calendar, with holidays and financial years', 'सगळ्यांसाठी एकच कॅलेंडर, सुट्ट्या आणि आर्थिक वर्षांसह'), t('It makes the fact table smaller by deleting old days', 'जुने दिवस काढून ती fact table छोटं करते'), t('It is required by law', 'कायद्याने आवश्यक आहे')],
        1,
        t('A function knows the weekday. It does not know Diwali or your financial year.', 'function ला वार कळतो. दिवाळी किंवा तुमचं आर्थिक वर्ष कळत नाही.'),
      ),
      ask(t('Which part is missing from this star query?', 'या star query मध्ये काय राहिलं आहे?'), ['ORDER BY m.region', 'LIMIT 10', 'GROUP BY m.region', 'HAVING m.region'], 2, t('A word next to a SUM needs its own pile.', 'SUM च्या शेजारच्या शब्दाला स्वतःचा ढीग हवा.'), 'SELECT m.region, SUM(f.amount)\nFROM fact_sales f\nJOIN dim_market m ON m.market_key = f.market_key;'),
      ask(
        t('The data covers 3 years. This report shows only 12 rows. What is wrong?', 'डेटा 3 वर्षांचा आहे. हा रिपोर्ट फक्त 12 rows दाखवतो. काय चुकलं?'),
        [t('The same month of different years is mixed together', 'वेगवेगळ्या वर्षांचे तेच महिने एकत्र मिसळले'), t('SUM allows only 12 rows', 'SUM फक्त 12 rows देतो'), t('The join is missing', 'join राहिला आहे'), t('Nothing, 12 months is right', 'काहीच नाही, 12 महिने बरोबर')],
        0,
        t('Three Novembers share one pile. Add d.year_no to SELECT and GROUP BY.', 'तीन नोव्हेंबर एकाच ढिगात. SELECT आणि GROUP BY मध्ये d.year_no जोडा.'),
        'SELECT d.month_name, SUM(f.amount)\nFROM fact_sales f\nJOIN dim_date d ON d.date_key = f.date_key\nGROUP BY d.month_name;',
      ),
      ask(
        t('Going from "sales per month" to "sales per month and market" is called...', '"महिन्यानुसार विक्री" वरून "महिना आणि मार्केटनुसार विक्री" कडे जाणं म्हणजे...'),
        [t('Rolling up', 'Roll up'), t('Snowflaking', 'Snowflaking'), t('Staging', 'Staging'), t('Drilling down', 'Drill down')],
        3,
        t('More words, smaller piles, more detail: drill down.', 'जास्त शब्द, छोटे ढीग, जास्त तपशील: drill down.'),
      ),
    ],
    recap: { line: t('Start at the fact, join the dimensions you need, filter and group by their words. The grand total must never change.', 'Fact पासून सुरुवात, हव्या त्या dimensions जोडा, त्यांच्या शब्दांवर filter आणि group करा. एकूण बेरीज कधीच बदलू नये.'), icon: '🔭' },
    outro: [say('sam', 'happy', 'Three answers before my chai got cold. The board thinks I hired ten people.', 'चहा थंड होण्याआधी तीन उत्तरं. संचालकांना वाटतंय मी दहा माणसं कामाला ठेवली.')],
    interview: [
      qa(t('Walk me through a typical query on a star schema.', 'Star schema वरची साधारण query कशी असते ते सांगा.'), t('I start FROM the fact table, join each needed dimension on its surrogate key, put filters on dimension columns in WHERE, group by descriptive columns and aggregate the measures. Then I check that the grand total equals the total of the fact alone.', 'FROM मध्ये fact table, हवी ती प्रत्येक dimension तिच्या surrogate key वर join, WHERE मध्ये dimension columns वर filters, वर्णनात्मक columns वर GROUP BY आणि measures ची बेरीज. मग एकूण बेरीज फक्त fact च्या बेरजेइतकीच आहे का ते तपासतो.')),
      qa(t('Why use a date dimension?', 'Date dimension का वापरायची?'), t('It gives one shared definition of week, financial year, holiday and season, which date functions do not know. Reports only join and group, and days without sales can still be shown by starting from the calendar.', 'आठवडा, आर्थिक वर्ष, सुट्टी आणि हंगाम यांची एकच सामायिक व्याख्या मिळते, जी date functions ना माहीत नसते. रिपोर्ट्स फक्त join आणि group करतात, आणि कॅलेंडरपासून सुरुवात केली तर विक्री नसलेले दिवसही दाखवता येतात.')),
      qa(t('How do you show days that had no sales?', 'विक्री नसलेले दिवस कसे दाखवाल?'), t('Start from dim_date and LEFT JOIN the fact, then use COALESCE(SUM(amount), 0). An inner join from the fact would silently hide empty days.', 'dim_date पासून सुरू करून fact ला LEFT JOIN करतो, मग COALESCE(SUM(amount), 0). Fact पासून inner join केला तर रिकामे दिवस गुपचूप गायब होतात.')),
      qa(t('What do slice, dice, drill down and roll up mean?', 'Slice, dice, drill down आणि roll up म्हणजे काय?'), t('Slice fixes one dimension, such as November only. Dice filters on several, such as November and Fruit. Drill down adds detail, from month to day. Roll up removes detail, from day to month.', 'Slice म्हणजे एक dimension ठरवणं, उदा. फक्त नोव्हेंबर. Dice म्हणजे अनेकांवर filter, उदा. नोव्हेंबर आणि Fruit. Drill down म्हणजे तपशील वाढवणं, महिन्यावरून दिवसावर. Roll up म्हणजे तपशील कमी करणं, दिवसावरून महिन्यावर.')),
      qa(t('A report total is lower after you add one more dimension join. Why?', 'आणखी एक dimension join केल्यावर रिपोर्टची बेरीज कमी झाली. का?'), t('Some fact rows have a key that is NULL or missing in that dimension, and the inner join dropped them. I find them with a LEFT JOIN where the dimension key IS NULL, and the lasting fix is an "Unknown" row in the dimension so no fact is lost.', 'काही fact rows ची key NULL आहे किंवा त्या dimension मध्ये नाही, आणि inner join ने त्या टाकून दिल्या. LEFT JOIN करून dimension key IS NULL ने त्या शोधतो, आणि कायमचा उपाय म्हणजे dimension मध्ये एक "Unknown" row, म्हणजे एकही fact हरवत नाही.')),
      qa(t('Can you join two fact tables directly?', 'दोन fact tables थेट join करता येतात का?'), t('It is risky, because both sides have many rows per key and the numbers multiply. I aggregate each fact to the same grain first, for example per day and market, and then join the two small results on the shared dimensions.', 'ते धोक्याचं आहे, कारण दोन्ही बाजूंना प्रत्येक key च्या अनेक rows असतात आणि आकडे गुणले जातात. मी आधी प्रत्येक fact ची एकाच grain वर बेरीज करतो, उदा. दिवस आणि मार्केटनुसार, आणि मग ते दोन छोटे निकाल सामायिक dimensions वर जोडतो.')),
    ],
  },

  // ───────────────────────── H1.4 Slowly changing dimensions
  {
    id: 'dw1-4',
    code: 'H1.4',
    level: 'advanced',
    title: t('Who Was She That Day?', 'त्या दिवशी ती कोण होती?'),
    skill: 'Slowly changing dimensions',
    realLife: {
      place: 'postoffice',
      title: t('The old address book', 'जुनी पत्त्यांची वही'),
      story: t(
        'When Lata Mavshi moved house, Ajoba did not rub out her old address. He drew a line, wrote "until October", and added the new address below it with "from November". Last year\'s Diwali letter still makes sense: it went to the right house, for that day.',
        'लता मावशीने घर बदललं तेव्हा आजोबांनी जुना पत्ता खोडला नाही. त्यांनी एक रेघ मारली, "ऑक्टोबरपर्यंत" लिहिलं, आणि खाली नवीन पत्ता "नोव्हेंबरपासून" असा लिहिला. मागच्या वर्षीचं दिवाळीचं पत्र आजही बरोबर वाटतं: त्या दिवशीच्या योग्य घरीच ते गेलं होतं.',
      ),
      scene: {
        type: 'steps',
        steps: [
          { icon: '🏠', label: 'Old address is in use', mr: 'जुना पत्ता वापरात' },
          { icon: '📦', label: 'She moves house', mr: 'ती घर बदलते' },
          { icon: '✍️', label: 'Close the old line: "until"', mr: 'जुनी ओळ बंद करा: "पर्यंत"' },
          { icon: '🆕', label: 'Add a new line: "from"', mr: 'नवीन ओळ जोडा: "पासून"' },
          { icon: '💌', label: 'Each letter finds the right line by its date', mr: 'प्रत्येक पत्र त्याच्या तारखेने योग्य ओळ शोधतं' },
        ],
      },
    },
    solves: {
      dialogue: [
        say('sam', 'worried', 'Lata Shinde moved from the BASIC plan to GOLD in November. Now the October report changed too! October was already signed.', 'लता शिंदे नोव्हेंबरमध्ये BASIC plan वरून GOLD वर गेल्या. आता ऑक्टोबरचा रिपोर्टही बदलला! ऑक्टोबरवर तर सही झाली होती.'),
        say('theo', 'worried', 'I just updated her row. UPDATE ... SET plan = GOLD. Was that wrong?', 'मी फक्त त्यांची row बदलली. UPDATE ... SET plan = GOLD. चुकलं का?'),
        say('gremlin', 'smug', '>> one little UPDATE, and the past is different. i did not even have to touch it. ⌁', '>> एक छोटासा UPDATE, आणि भूतकाळच बदलला. मला हातही लावावा लागला नाही. ⌁'),
      ],
      problem: t('A person\'s plan, city or category changes slowly over time. If you overwrite it, all old sales silently move to the new value, and old reports change.', 'व्यक्तीचा plan, शहर किंवा प्रकार हळूहळू बदलतो. तो खोडून नवीन लिहिला, तर सगळ्या जुन्या विक्री गुपचूप नवीन value कडे जातात, आणि जुने रिपोर्ट्स बदलतात.'),
      solution: t('Slowly changing dimension type 2: close the old row and add a new one, each with dates. Every sale keeps pointing to the version that was true on that day.', 'Slowly changing dimension type 2: जुनी row बंद करा आणि नवीन जोडा, दोन्हींना तारखा. प्रत्येक विक्री त्या दिवशी जी आवृत्ती खरी होती तिच्याकडेच बोट दाखवते.'),
    },
    lesson: [
      t('TYPE 1 overwrites. Use it when the old value was simply wrong, like a spelling mistake. History is lost, on purpose.', 'TYPE 1 खोडून नवीन लिहितो. जुनी value चुकीचीच होती, उदा. स्पेलिंगची चूक, तेव्हा वापरा. इतिहास जातो, मुद्दाम.'),
      t('TYPE 2 adds a new row for each change, with valid_from, valid_to and is_current. Use it when reports must show what was true at that time.', 'TYPE 2 प्रत्येक बदलासाठी नवीन row जोडतो, valid_from, valid_to आणि is_current सह. त्या वेळी काय खरं होतं हे रिपोर्टला दाखवायचं असेल तेव्हा वापरा.'),
      t('The farmer keeps one farmer_id (F103) but gets a new farmer_key for every version. The fact stores farmer_key, so it remembers the version.', 'शेतकऱ्याचा farmer_id एकच राहतो (F103), पण प्रत्येक आवृत्तीला नवीन farmer_key मिळते. Fact मध्ये farmer_key साठवतात, म्हणून त्याला आवृत्ती लक्षात राहते.'),
      t('The current row has valid_to = 9999-12-31, a date far in the future. In our tables valid_to is the first day the row is NOT valid any more, so periods touch but never overlap.', 'चालू row चा valid_to = 9999-12-31, म्हणजे खूप पुढची तारीख. आपल्या टेबल्समध्ये valid_to म्हणजे ती row खरी नसल्याचा पहिला दिवस, म्हणून कालावधी एकमेकांना लागून असतात पण एकावर एक येत नाहीत.'),
      t('To find the right version for a date: date >= valid_from AND date < valid_to. This is called an "as of" join.', 'एखाद्या तारखेची योग्य आवृत्ती शोधायला: date >= valid_from AND date < valid_to. याला "as of" join म्हणतात.'),
    ],
    syntax: {
      template: 'UPDATE dim_x SET valid_to = change_day, is_current = false\nWHERE x_id = id AND is_current;\n\nINSERT INTO dim_x (x_id, plan, valid_from, valid_to, is_current)\nVALUES (id, new_plan, change_day, DATE \'9999-12-31\', true);',
      parts: [
        { code: 'UPDATE ... valid_to', means: t('close the old version on the day of the change', 'बदलाच्या दिवशी जुनी आवृत्ती बंद करा') },
        { code: 'INSERT ... valid_from', means: t('open the new version from the same day', 'त्याच दिवसापासून नवीन आवृत्ती सुरू करा') },
        { code: 'is_current', means: t('a shortcut to today\'s version', 'आजच्या आवृत्तीसाठी सोपी खूण') },
        { code: '>= valid_from AND < valid_to', means: t('the as-of rule: exactly one version for each day', 'as-of नियम: प्रत्येक दिवसासाठी नेमकी एकच आवृत्ती') },
      ],
      example: [
        { code: 'SELECT l.letter_no, a.address', note: t('each letter and its address', 'प्रत्येक पत्र आणि त्याचा पत्ता') },
        { code: 'FROM letters l', note: t('letters with a sent date', 'पाठवल्याची तारीख असलेली पत्रं') },
        { code: 'JOIN address_book a ON a.person_id = l.person_id', note: t('all versions of that person', 'त्या व्यक्तीच्या सगळ्या आवृत्त्या') },
        { code: ' AND l.sent_on >= a.valid_from', note: t('already valid on that day', 'त्या दिवशी आधीच लागू') },
        { code: ' AND l.sent_on < a.valid_to;', note: t('and not closed yet', 'आणि अजून बंद झालेली नाही') },
      ],
      pitfall: t('If you join only on farmer_id, a farmer with two versions matches twice, and all their sales are doubled. Always add the date rule, or join on farmer_key.', 'फक्त farmer_id वर join केला, तर दोन आवृत्त्या असलेला शेतकरी दोनदा जुळतो, आणि त्याची सगळी विक्री दुप्पट होते. नेहमी तारखेचा नियम जोडा, किंवा farmer_key वर join करा.'),
    },
    practice: {
      intro: t('Three farmers changed their plan this season. Find out who they were on each day.', 'या हंगामात तीन शेतकऱ्यांनी plan बदलला. प्रत्येक दिवशी ते कोण होते ते शोधा.'),
      steps: [
        query(
          t("Read a history. Show farmer_key, plan, valid_from and valid_to of farmer_id 'F103', oldest version first.", "इतिहास वाचा. farmer_id 'F103' चे farmer_key, plan, valid_from आणि valid_to दाखवा, सर्वात जुनी आवृत्ती आधी."),
          'SELECT farmer_key, plan, valid_from, valid_to\nFROM dim_farmer\nWHERE \nORDER BY ',
          "SELECT farmer_key, plan, valid_from, valid_to FROM dim_farmer WHERE farmer_id = 'F103' ORDER BY valid_from",
          [t("Text goes in single quotes: 'F103'", "टेक्स्ट single quotes मध्ये: 'F103'"), t("WHERE farmer_id = 'F103' ORDER BY valid_from", "WHERE farmer_id = 'F103' ORDER BY valid_from")],
          t('One farmer, two versions: key 3 until 1 November, key 14 after it. Nothing was erased.', 'एक शेतकरी, दोन आवृत्त्या: 1 नोव्हेंबरपर्यंत key 3, त्यानंतर key 14. काहीच खोडलं नाही.'),
          true,
        ),
        query(
          t('Now the report that must not change. Show each plan and the sum of amount, using the plan each farmer had ON THE DAY of the sale.', 'आता न बदलणारा रिपोर्ट. प्रत्येक plan आणि amount ची बेरीज दाखवा, विक्रीच्या दिवशी शेतकऱ्याचा जो plan होता तो वापरून.'),
          'SELECT r.plan, SUM(f.amount)\nFROM fact_sales f\nJOIN dim_farmer r ON \nGROUP BY r.plan',
          'SELECT r.plan, SUM(f.amount) FROM fact_sales f JOIN dim_farmer r ON r.farmer_key = f.farmer_key GROUP BY r.plan',
          [t('The fact already remembers the right version. By which column?', 'Fact ला योग्य आवृत्ती आधीच लक्षात आहे. कोणत्या column मुळे?'), t('ON r.farmer_key = f.farmer_key. No date rule is needed here.', 'ON r.farmer_key = f.farmer_key. इथे तारखेचा नियम लागत नाही.')],
          t('GOLD 11,65,900. With today\'s plans it would show 12,70,700, more than a lakh in the wrong pile.', 'GOLD 11,65,900. आजचे plans वापरले तर 12,70,700 दिसलं असतं, लाखाहून जास्त चुकीच्या ढिगात.'),
        ),
        query(
          t("A late sale arrived today: sale_id 'S-1247' in stg_sales, but it happened on 5 November. Find its version: show s.sale_id, r.farmer_key and r.plan as of the sale_date.", "आज एक उशिरा आलेली विक्री मिळाली: stg_sales मधली sale_id 'S-1247', पण ती 5 नोव्हेंबरला झाली होती. तिची योग्य आवृत्ती शोधा: sale_date च्या दिवशीचे s.sale_id, r.farmer_key आणि r.plan दाखवा."),
          "SELECT s.sale_id, r.farmer_key, r.plan\nFROM stg_sales s\nJOIN dim_farmer r ON r.farmer_id = s.farmer_id\n  AND \nWHERE s.sale_id = 'S-1247'",
          "SELECT s.sale_id, r.farmer_key, r.plan FROM stg_sales s JOIN dim_farmer r ON r.farmer_id = s.farmer_id AND s.sale_date >= r.valid_from AND s.sale_date < r.valid_to WHERE s.sale_id = 'S-1247'",
          [t('Run it without the date rule first. You get two versions.', 'आधी तारखेच्या नियमाशिवाय चालवा. दोन आवृत्त्या मिळतात.'), t('Keep the version that was open on s.sale_date.', 's.sale_date ला जी आवृत्ती सुरू होती ती ठेवा.'), t('AND s.sale_date >= r.valid_from AND s.sale_date < r.valid_to', 'AND s.sale_date >= r.valid_from AND s.sale_date < r.valid_to')],
          t('Key 10, GOLD. He is BASIC today, but on 5 November he was GOLD. is_current would have been wrong.', 'Key 10, GOLD. आज तो BASIC आहे, पण 5 नोव्हेंबरला GOLD होता. is_current ने चुकीचं उत्तर दिलं असतं.'),
        ),
        {
          kind: 'choice',
          prompt: t('"Usha Salunke" was typed as "Usha Salunkhe" by mistake, and never had that name. How do you fix the dimension?', '"Usha Salunke" हे नाव चुकून "Usha Salunkhe" असं टाइप झालं, तिचं ते नाव कधीच नव्हतं. Dimension कसं दुरुस्त कराल?'),
          options: [t('Type 2: add a new version from today', 'Type 2: आजपासून नवीन आवृत्ती जोडा'), t('Delete her and all her sales', 'ती आणि तिची सगळी विक्री डिलीट करा'), t('Type 1: overwrite the name', 'Type 1: नाव थेट दुरुस्त करा'), t('Leave it', 'तसंच राहू द्या')],
          correct: [2],
          explain: t('The old value was never true, so there is no history to protect. Real changes get type 2, corrections get type 1.', 'जुनी value कधीच खरी नव्हती, म्हणून जपण्यासारखा इतिहास नाही. खऱ्या बदलांसाठी type 2, दुरुस्तीसाठी type 1.'),
          hints: [t('Was the old spelling ever true?', 'जुनं स्पेलिंग कधी खरं होतं का?')],
        },
      ],
    },
    exam: [
      ask(t('A farmer moves from BASIC to GOLD. The signed October report must not change. Which type?', 'शेतकरी BASIC वरून GOLD वर जातो. सही झालेला ऑक्टोबरचा रिपोर्ट बदलता कामा नये. कोणता type?'), ['Type 2', 'Type 1', t('Delete and insert', 'Delete आणि insert'), t('No dimension', 'Dimension नकोच')], 0, t('Type 2 keeps the old version for old sales.', 'Type 2 जुन्या विक्रीसाठी जुनी आवृत्ती ठेवतो.')),
      ask(t('In a type 2 dimension, what is the same in all versions of one farmer?', 'Type 2 dimension मध्ये एका शेतकऱ्याच्या सगळ्या आवृत्त्यांमध्ये काय सारखं असतं?'), ['farmer_key', 'valid_from', 'farmer_id', 'is_current'], 2, t('farmer_id is the person. farmer_key is one version of the person.', 'farmer_id म्हणजे व्यक्ती. farmer_key म्हणजे त्या व्यक्तीची एक आवृत्ती.')),
      ask(
        t('The plan changed on 10 November (old valid_to = new valid_from = 10 November). Which version does a sale on 10 November get?', '10 नोव्हेंबरला plan बदलला (जुन्याचा valid_to = नव्याचा valid_from = 10 नोव्हेंबर). 10 नोव्हेंबरच्या विक्रीला कोणती आवृत्ती मिळते?'),
        [t('The old one', 'जुनी'), t('The new one', 'नवीन'), t('Both', 'दोन्ही'), t('Neither', 'एकही नाही')],
        1,
        t('date < valid_to is false for the old row, date >= valid_from is true for the new one. Always test the boundary day itself.', 'जुन्या row साठी date < valid_to खोटं, नव्यासाठी date >= valid_from खरं. बदलाचा दिवस स्वतः नेहमी तपासा.'),
        'date >= valid_from AND date < valid_to',
      ),
      ask(
        t('The sales of one farmer look exactly doubled. He has two versions in dim_farmer. What is the likely mistake?', 'एका शेतकऱ्याची विक्री बरोबर दुप्पट दिसते. dim_farmer मध्ये त्याच्या दोन आवृत्त्या आहेत. बहुतेक काय चुकलं?'),
        [t('He sold twice as much', 'त्याने दुप्पट विकलं'), t('SUM is broken', 'SUM बिघडला'), t('The date dimension is missing', 'Date dimension नाही'), t('The join uses farmer_id without a date rule', 'Join फक्त farmer_id वर, तारखेच्या नियमाशिवाय')],
        3,
        t('Each sale matched both versions. Use farmer_key, or add the as-of rule.', 'प्रत्येक विक्री दोन्ही आवृत्त्यांशी जुळली. farmer_key वापरा, किंवा as-of नियम जोडा.'),
      ),
    ],
    recap: { line: t('Type 1 overwrites a mistake. Type 2 closes the old row and opens a new one, so every fact keeps the version of its own day.', 'Type 1 चूक खोडून लिहितो. Type 2 जुनी row बंद करून नवीन सुरू करतो, म्हणून प्रत्येक fact त्या दिवशीची आवृत्ती ठेवतो.'), icon: '🕰️' },
    outro: [say('rex', 'neutral', 'October is signed again, and it will stay signed. Tomorrow we load the December file. Carefully.', 'ऑक्टोबरवर पुन्हा सही झाली, आणि ती तशीच राहील. उद्या डिसेंबरची file load करायची. काळजीपूर्वक.')],
    interview: [
      qa(t('Explain SCD type 1 and type 2 with an example.', 'SCD type 1 आणि type 2 उदाहरणासह सांगा.'), t('Type 1 overwrites the value and keeps no history: good for fixing a misspelt name. Type 2 inserts a new row with a new surrogate key and validity dates, and closes the old row: good when a customer changes city and old sales must stay with the old city.', 'Type 1 value खोडून लिहितो आणि इतिहास ठेवत नाही: चुकीचं स्पेलिंग दुरुस्त करायला योग्य. Type 2 नवीन surrogate key आणि कालावधीच्या तारखांसह नवीन row जोडतो आणि जुनी बंद करतो: ग्राहकाने शहर बदललं आणि जुनी विक्री जुन्या शहरातच राहायला हवी तेव्हा योग्य.')),
      qa(t('How do you load a type 2 dimension?', 'Type 2 dimension कसं load करता?'), t('Compare the staged rows with the current versions on the business key. For new keys, insert. For changed attributes, set valid_to and is_current = false on the old row and insert a new version. Unchanged rows are skipped. Both writes go in one transaction, and a hash of the tracked columns makes the comparison simple.', 'Staging मधल्या rows ची business key वर चालू आवृत्त्यांशी तुलना करतो. नवीन keys साठी insert. बदललेल्यांसाठी जुन्या row चा valid_to आणि is_current = false करून नवीन आवृत्ती insert. न बदललेल्या सोडतो. दोन्ही writes एकाच transaction मध्ये, आणि columns च्या hash मुळे तुलना सोपी होते.')),
      qa(t('How does a fact row get the correct dimension version?', 'Fact row ला dimension ची योग्य आवृत्ती कशी मिळते?'), t('At load time I look up the surrogate key by business key and event date: event_date >= valid_from AND event_date < valid_to. After that, reports join on the surrogate key only. Using is_current would be wrong for late-arriving facts.', 'Load करताना business key आणि घटनेच्या तारखेने surrogate key शोधतो: event_date >= valid_from AND event_date < valid_to. त्यानंतर रिपोर्ट्स फक्त surrogate key वर join करतात. उशिरा आलेल्या facts साठी is_current चुकीचं ठरतं.')),
      qa(t('What tests would you write for a type 2 dimension?', 'Type 2 dimension साठी कोणत्या tests लिहाल?'), t('Exactly one current row per business key, no overlapping periods, no gaps between periods, valid_from before valid_to, a unique surrogate key, and rerunning the same file creates no new versions.', 'प्रत्येक business key ची नेमकी एकच चालू row, कालावधी एकावर एक नसावेत, मध्ये फट नसावी, valid_from हा valid_to च्या आधी, surrogate key unique, आणि तीच file पुन्हा चालवली तर नवीन आवृत्त्या तयार होऊ नयेत.')),
      qa(t('What is a type 3 dimension?', 'Type 3 dimension म्हणजे काय?'), t('It keeps the previous value in an extra column, such as previous_region next to region. It shows only one step of history, and it helps when the business wants to compare the old and new grouping for a while.', 'आधीची value एका वेगळ्या column मध्ये ठेवतो, उदा. region शेजारी previous_region. इतिहासाची फक्त एकच पायरी दिसते, आणि व्यवसायाला काही काळ जुनी आणि नवीन विभागणी तुलायची असेल तेव्हा उपयोगी.')),
      qa(t('What is a late-arriving dimension, and how do you handle it?', 'Late-arriving dimension म्हणजे काय, आणि ते कसं हाताळता?'), t('The sale arrives before the farmer\'s details. I do not drop the sale. I insert a placeholder farmer with the business key and "Unknown" attributes, load the fact with that key, and fill in the details when they arrive.', 'शेतकऱ्याच्या माहितीआधीच विक्री येते. मी विक्री टाकून देत नाही. Business key आणि "Unknown" माहितीसह तात्पुरता शेतकरी insert करतो, त्या key ने fact load करतो, आणि माहिती आली की भरतो.')),
      qa(t('When is type 2 a bad idea?', 'Type 2 कधी वापरू नये?'), t('For attributes that change very often, like a daily balance or score, because the dimension explodes in size. Put such values in a fact table, or in ranges in a small separate dimension.', 'खूप वारंवार बदलणाऱ्या गोष्टींसाठी, जसं रोजची शिल्लक किंवा score, कारण dimension प्रचंड वाढतं. अशा values fact table मध्ये ठेवा, किंवा ranges करून छोट्या वेगळ्या dimension मध्ये.')),
    ],
  },

  // ───────────────────────── H1.5 Loading
  {
    id: 'dw1-5',
    code: 'H1.5',
    level: 'advanced',
    title: t('The Night Delivery', 'रात्रीची डिलिव्हरी'),
    skill: 'Staging, upserts & safe reloads',
    realLife: {
      place: 'warehouse',
      title: t('The unloading bay behind a store', 'दुकानामागचा माल उतरवण्याचा ओटा'),
      story: t(
        'New sacks never go straight to the shelves. They are put on the unloading bay first. Someone checks each sack: torn? already received yesterday? known supplier? Only then does it go to its shelf. At the end he compares his count with the driver\'s paper. And if the driver comes back with the same paper, nothing is added twice.',
        'नवीन पोती थेट कपाटांवर जात नाहीत. आधी ती मागच्या ओट्यावर उतरवतात. कोणीतरी प्रत्येक पोतं तपासतं: फाटलंय? कालच आलं होतं? ओळखीचा पुरवठादार? मगच ते कपाटात जातं. शेवटी तो आपली मोजणी ड्रायव्हरच्या कागदाशी जुळवतो. आणि ड्रायव्हर तोच कागद घेऊन पुन्हा आला, तरी काहीही दोनदा जोडलं जात नाही.',
      ),
      scene: {
        type: 'steps',
        steps: [
          { icon: '🚚', label: 'The truck brings the file', mr: 'ट्रक file आणतो' },
          { icon: '📥', label: 'Unload to the bay (staging)', mr: 'ओट्यावर उतरवा (staging)' },
          { icon: '🔍', label: 'Check every sack (quality)', mr: 'प्रत्येक पोतं तपासा (quality)' },
          { icon: '🗄️', label: 'Only new or changed ones to the shelf (upsert)', mr: 'फक्त नवीन किंवा बदललेली कपाटात (upsert)' },
          { icon: '🧮', label: 'Compare with the driver\'s paper (reconcile)', mr: 'ड्रायव्हरच्या कागदाशी जुळवा (reconcile)' },
        ],
      },
    },
    solves: {
      dialogue: [
        say('sam', 'neutral', 'The app sends a sales file every night. Sometimes the network breaks and it sends the file again.', 'app रोज रात्री विक्रीची file पाठवतं. कधी network तुटतं आणि ते file पुन्हा पाठवतं.'),
        say('theo', 'worried', 'My script does INSERT for all rows. If it runs twice...', 'माझी script सगळ्या rows साठी INSERT करते. ती दोनदा चालली तर...'),
        say('gremlin', 'smug', '>> then everybody is twice as rich. do not fix it, please. ⌁', '>> मग सगळेच दुप्पट श्रीमंत. कृपया दुरुस्त करू नका. ⌁'),
        say('rex', 'neutral', 'A good load can run ten times, and the result is the same as running once. That word is idempotent.', 'चांगला load दहा वेळा चालला तरी निकाल एकदा चालवल्यासारखाच असतो. त्याला idempotent म्हणतात.'),
      ],
      problem: t('Nightly files contain repeats, unknown farmers and late sales. Loading them blindly breaks every report, and a rerun doubles the money.', 'रोजच्या files मध्ये पुन्हा आलेल्या rows, अनोळखी शेतकरी आणि उशिरा आलेली विक्री असते. डोळे झाकून load केलं तर प्रत्येक रिपोर्ट बिघडतो, आणि पुन्हा चालवलं तर पैसे दुप्पट.'),
      solution: t('Load into staging, check, then upsert into the real tables by business key, and reconcile with the source. A rerun changes nothing.', 'Staging मध्ये load करा, तपासा, मग business key ने खऱ्या टेबल्समध्ये upsert करा, आणि मूळ system शी reconcile करा. पुन्हा चालवलं तरी काही बदलत नाही.'),
    },
    lesson: [
      t('STAGING tables (stg_) hold the raw file with no strict rules. Bad rows can enter staging, but not the warehouse.', 'STAGING tables (stg_) raw file तशीच ठेवतात, कडक नियमांशिवाय. खराब rows staging मध्ये येऊ शकतात, warehouse मध्ये नाही.'),
      t('An INCREMENTAL load takes only what is new since last time, not everything again. Late rows exist, so compare by sale_id, not only by "yesterday\'s date".', 'INCREMENTAL load फक्त मागच्या वेळेनंतरचं नवीन घेतो, सगळं पुन्हा नाही. rows उशिराही येतात, म्हणून फक्त "कालची तारीख" नाही, तर sale_id ने तुलना करा.'),
      t('An UPSERT inserts new rows and updates existing ones. Postgres has INSERT ... ON CONFLICT. Snowflake, BigQuery and Redshift use MERGE.', 'UPSERT नवीन rows insert करतो आणि आधीच्या update करतो. Postgres मध्ये INSERT ... ON CONFLICT. Snowflake, BigQuery आणि Redshift मध्ये MERGE.'),
      t('RECONCILE after each load: count and sum must match the source. A difference of one row is still a difference.', 'प्रत्येक load नंतर RECONCILE: संख्या आणि बेरीज मूळ system शी जुळली पाहिजे. एका row चा फरकही फरकच असतो.'),
      t('Big warehouses (Redshift, Snowflake, BigQuery) store data by COLUMN, so SUM(amount) reads only the amount column. Splitting a table by date, called PARTITIONING, lets a query skip the days it does not need.', 'मोठी warehouses (Redshift, Snowflake, BigQuery) डेटा COLUMN नुसार साठवतात, म्हणून SUM(amount) फक्त amount column वाचतो. टेबल तारखेनुसार विभागणं म्हणजे PARTITIONING, त्यामुळे नको ते दिवस query वाचतच नाही.'),
    ],
    syntax: {
      template: 'INSERT INTO target (code, name)\nSELECT code, name FROM staging\nON CONFLICT (code)\nDO UPDATE SET name = EXCLUDED.name;',
      parts: [
        { code: 'INSERT ... SELECT', means: t('copy rows from staging', 'staging मधून rows उतरवा') },
        { code: 'ON CONFLICT (code)', means: t('if this code is already there (it needs a UNIQUE rule)', 'हा code आधीच असेल तर (त्यावर UNIQUE नियम हवा)') },
        { code: 'DO UPDATE SET', means: t('change the existing row instead of adding a second one', 'दुसरी जोडण्याऐवजी आधीची row बदला') },
        { code: 'EXCLUDED.name', means: t('the new value that was about to be inserted', 'जी नवीन value insert होणार होती ती') },
      ],
      example: [
        { code: 'INSERT INTO shelf (item_code, rate)', note: t('the real shelf', 'खरं कपाट') },
        { code: 'SELECT item_code, rate FROM bay', note: t('sacks on the bay', 'ओट्यावरची पोती') },
        { code: 'ON CONFLICT (item_code)', note: t('this item is already on the shelf?', 'ही वस्तू आधीच कपाटात आहे?') },
        { code: 'DO UPDATE SET rate = EXCLUDED.rate;', note: t('then only change its rate', 'मग फक्त तिचा दर बदला') },
      ],
      pitfall: t('In Redshift, Snowflake (standard tables) and BigQuery, a PRIMARY KEY is only a note: the database does not stop duplicates. Your MERGE and your checks must.', 'Redshift, Snowflake (standard tables) आणि BigQuery मध्ये PRIMARY KEY ही फक्त नोंद असते: database डुप्लिकेट थांबवत नाही. ते तुमच्या MERGE ने आणि तपासण्यांनीच थांबवायचं.'),
    },
    practice: {
      intro: t('The file of 1 December is in stg_sales, 10 rows. (Safe: this console undoes every change.)', '1 डिसेंबरची file stg_sales मध्ये आहे, 10 rows. (सुरक्षित: हा कन्सोल प्रत्येक बदल मागे घेतो.)'),
      steps: [
        query(
          t('Check the sacks. Show the sale_id of staged rows that must NOT be loaded: qty_kg is 0 or less, or the farmer_id does not exist in dim_farmer.', 'पोती तपासा. Load करू नयेत अशा staging rows चा sale_id दाखवा: qty_kg 0 किंवा कमी, किंवा farmer_id dim_farmer मध्येच नाही.'),
          'SELECT sale_id\nFROM stg_sales\nWHERE qty_kg <= 0\n   OR farmer_id NOT IN (SELECT  FROM )',
          'SELECT sale_id FROM stg_sales WHERE qty_kg <= 0 OR farmer_id NOT IN (SELECT farmer_id FROM dim_farmer)',
          [t('The brackets make a list of all known farmers.', 'कंसातली query सगळ्या माहीत असलेल्या शेतकऱ्यांची यादी बनवते.'), t('(SELECT farmer_id FROM dim_farmer)', '(SELECT farmer_id FROM dim_farmer)')],
          t('Two bad sacks: S-1244 has an unknown farmer, S-1245 weighs minus 200 kilos. Set aside, with a reason.', 'दोन खराब पोती: S-1244 चा शेतकरी अनोळखी, S-1245 चं वजन उणे 200 किलो. कारणासह बाजूला ठेवली.'),
        ),
        query(
          t('Which sales are really new? Show each different sale_id in stg_sales that is not yet in fact_sales, once.', 'खरोखर नवीन विक्री कोणत्या? stg_sales मधला, fact_sales मध्ये अजून नसलेला प्रत्येक वेगळा sale_id एकदाच दाखवा.'),
          'SELECT DISTINCT sale_id\nFROM stg_sales\nWHERE ',
          'SELECT DISTINCT sale_id FROM stg_sales WHERE sale_id NOT IN (SELECT sale_id FROM fact_sales)',
          [t('Same idea: NOT IN a list. Which list this time?', 'तीच कल्पना: यादीत NOT IN. या वेळी कोणती यादी?'), t('WHERE sale_id NOT IN (SELECT sale_id FROM fact_sales)', 'WHERE sale_id NOT IN (SELECT sale_id FROM fact_sales)')],
          t('10 rows in the file, only 7 new sales. Two were loaded last night, and one is in the file twice.', 'file मध्ये 10 rows, पण नवीन विक्री फक्त 7. दोन काल रात्रीच load झाल्या, आणि एक file मध्ये दोनदा आहे.'),
        ),
        query(
          t('The crop list changed too. Upsert stg_crops into dim_crop by crop_code: update crop_name and category when the code exists. RETURN crop_code and category.', 'पिकांची यादीही बदलली. stg_crops हे crop_code वरून dim_crop मध्ये upsert करा: code आधीच असेल तर crop_name आणि category बदला. crop_code आणि category RETURN करा.'),
          'INSERT INTO dim_crop (crop_code, crop_name, category)\nSELECT crop_code, crop_name, category FROM stg_crops\nON CONFLICT (____)\nDO UPDATE SET crop_name = EXCLUDED.crop_name,\n              category = ____\nRETURNING crop_code, category',
          'INSERT INTO dim_crop (crop_code, crop_name, category) SELECT crop_code, crop_name, category FROM stg_crops ON CONFLICT (crop_code) DO UPDATE SET crop_name = EXCLUDED.crop_name, category = EXCLUDED.category RETURNING crop_code, category',
          [t('Which column decides "the same crop"? It goes after ON CONFLICT.', '"तेच पीक" हे कोणता column ठरवतो? तो ON CONFLICT नंतर येतो.'), t('ON CONFLICT (crop_code), and category = EXCLUDED.category', 'ON CONFLICT (crop_code), आणि category = EXCLUDED.category')],
          t('Bajra and Maize are new, and Jowar moved to Millet. We never sent a crop_key: the warehouse makes its own.', 'Bajra आणि Maize नवीन, आणि Jowar आता Millet मध्ये. आपण crop_key पाठवलीच नाही: warehouse स्वतःची key बनवतं.'),
        ),
        query(
          t('Reconcile. src_daily_totals holds the app\'s own count per day. Show full_date, sales_count and your own COUNT(*) for each day where they differ.', 'Reconcile करा. src_daily_totals मध्ये app ची स्वतःची रोजची मोजणी आहे. जिथे फरक आहे त्या दिवसांचे full_date, sales_count आणि तुमचा COUNT(*) दाखवा.'),
          'SELECT d.full_date, s.sales_count, COUNT(*)\nFROM fact_sales f\nJOIN dim_date d ON d.date_key = f.date_key\nJOIN src_daily_totals s ON s.sale_date = d.full_date\nGROUP BY d.full_date, s.sales_count\nHAVING ',
          'SELECT d.full_date, s.sales_count, COUNT(*) FROM fact_sales f JOIN dim_date d ON d.date_key = f.date_key JOIN src_daily_totals s ON s.sale_date = d.full_date GROUP BY d.full_date, s.sales_count HAVING COUNT(*) <> s.sales_count',
          [t('HAVING is a filter on the piles, after counting.', 'HAVING म्हणजे मोजल्यानंतर ढिगांवरचा filter.'), t('"Not equal" is written <>', '"समान नाही" हे <> असं लिहितात'), t('HAVING COUNT(*) <> s.sales_count', 'HAVING COUNT(*) <> s.sales_count')],
          t('14 November: the app says 5 sales, we have 4. One late sale never reached us. 60 other days are perfect.', '14 नोव्हेंबर: app म्हणतं 5 विक्री, आपल्याकडे 4. एक उशिरा आलेली विक्री पोहोचलीच नाही. बाकी 60 दिवस अचूक.'),
        ),
        {
          kind: 'choice',
          prompt: t('The load failed halfway at 2 a.m. and the scheduler ran it again. Which load is safe?', 'रात्री 2 वाजता load अर्ध्यात फेल झाला आणि scheduler ने तो पुन्हा चालवला. कोणता load सुरक्षित आहे?'),
          options: [
            t('INSERT all staged rows again', 'staging मधल्या सगळ्या rows पुन्हा INSERT करणं'),
            t('In one transaction, upsert by sale_id', 'एकाच transaction मध्ये sale_id वर upsert'),
            t('INSERT and hope the file was not sent twice', 'INSERT करून file दोनदा आली नसेल अशी आशा करणं'),
            t('Skip the whole day if it failed once', 'एकदा फेल झाल्यास पूर्ण दिवस सोडून देणं'),
          ],
          correct: [1],
          explain: t('The transaction removes the half-done work, and the upsert makes a rerun harmless. Together: idempotent.', 'Transaction अर्धवट काम मागे घेतो, आणि upsert मुळे पुन्हा चालवणं निरुपद्रवी. दोन्ही मिळून: idempotent.'),
          hints: [t('Imagine it runs ten times. Which one still gives the same table?', 'तो दहा वेळा चालला अशी कल्पना करा. कोणता तरीही तेच टेबल देईल?')],
        },
      ],
    },
    exam: [
      ask(
        t('What does "idempotent load" mean?', '"Idempotent load" म्हणजे काय?'),
        [t('It runs only at night', 'तो फक्त रात्री चालतो'), t('It never fails', 'तो कधीच फेल होत नाही'), t('It needs no testing', 'त्याला testing लागत नाही'), t('Running it again gives the same result', 'पुन्हा चालवला तरी निकाल तोच')],
        3,
        t('Once or ten times, the table ends up the same.', 'एकदा किंवा दहा वेळा, टेबल शेवटी सारखंच.'),
      ),
      ask(
        t('In this statement, what is EXCLUDED.price?', 'या statement मध्ये EXCLUDED.price म्हणजे काय?'),
        [t('The new price that was about to be inserted', 'जी नवीन किंमत insert होणार होती ती'), t('The old price in the table', 'टेबलमधली जुनी किंमत'), t('A deleted price', 'डिलीट केलेली किंमत'), t('Always NULL', 'नेहमी NULL')],
        0,
        t('EXCLUDED is the row that was refused because of the conflict.', 'Conflict मुळे नाकारलेली row म्हणजे EXCLUDED.'),
        'INSERT INTO items (code, price) VALUES (\'A1\', 50)\nON CONFLICT (code) DO UPDATE SET price = EXCLUDED.price;',
      ),
      ask(
        t('An incremental load takes only rows with yesterday\'s date. What does it miss?', 'Incremental load फक्त कालच्या तारखेच्या rows घेतो. त्यातून काय सुटतं?'),
        [t('Yesterday\'s sales', 'कालची विक्री'), t('Rows that arrive days late', 'काही दिवस उशिरा येणाऱ्या rows'), t('Big sales', 'मोठ्या विक्री'), t('Nothing', 'काहीच नाही')],
        1,
        t('Late sales carry an older date. Load by arrival time or by key, and reload a few recent days.', 'उशिरा आलेल्या विक्रीची तारीख जुनी असते. येण्याच्या वेळेनुसार किंवा key ने load करा, आणि अलीकडचे काही दिवस पुन्हा load करा.'),
      ),
      ask(
        t('Why is SUM(amount) quick in a columnar warehouse, even with 60 columns?', '60 columns असले तरी columnar warehouse मध्ये SUM(amount) जलद का?'),
        [t('It guesses the answer', 'ते उत्तराचा अंदाज लावतं'), t('It deletes the other columns', 'ते बाकीचे columns डिलीट करतं'), t('It reads only the amount column', 'ते फक्त amount column वाचतं'), t('It has no rows', 'त्यात rows नसतात')],
        2,
        t('Each column is stored separately, so the other 59 are never read.', 'प्रत्येक column वेगळा साठवलेला, म्हणून बाकीचे 59 वाचलेच जात नाहीत.'),
      ),
    ],
    recap: { line: t('Stage, check, upsert by business key, reconcile. If the load runs twice, nothing changes.', 'Staging, तपासणी, business key ने upsert, reconcile. Load दोनदा चालला तरी काही बदलत नाही.'), icon: '🚚' },
    outro: [say('meera', 'neutral', 'Sleep well tonight, {name}. Tomorrow the board gets two reports, and I already hear shouting.', 'आज नीट झोपा, {name}. उद्या संचालकांसमोर दोन रिपोर्ट्स येणार आहेत, आणि मला आत्ताच आरडाओरडा ऐकू येतोय.')],
    interview: [
      qa(t('Why do we load into staging tables first?', 'आधी staging tables मध्ये का load करतो?'), t('Staging keeps an exact copy of what arrived, so I can validate, deduplicate and look up keys with SQL before touching the real tables. If something is wrong I can fix the rule and rerun without asking the source to send again.', 'Staging मध्ये जे आलं त्याची अचूक प्रत राहते, म्हणून खऱ्या टेबल्सना हात लावण्याआधी SQL ने तपासणी, डुप्लिकेट काढणं आणि keys शोधणं करता येतं. काही चुकलं तर नियम दुरुस्त करून पुन्हा चालवतो, मूळ system ला पुन्हा पाठवायला सांगावं लागत नाही.')),
      qa(t('Full load or incremental load: how do you choose?', 'Full load की incremental load: कसं निवडता?'), t('A full load is simple and self-correcting, so it suits small tables. For large ones I load incrementally with a watermark such as updated_at, or change data capture, and I re-read a small overlap to catch late rows. Deletes in the source need separate handling.', 'Full load सोपा आणि स्वतःहून दुरुस्त होणारा, म्हणून छोट्या टेबल्ससाठी योग्य. मोठ्यांसाठी updated_at सारखा watermark किंवा change data capture वापरून incremental, आणि उशिरा आलेल्या rows साठी थोडा भाग पुन्हा वाचतो. मूळ system मधले deletes वेगळे हाताळावे लागतात.')),
      qa(t('How do you make a warehouse load idempotent?', 'Warehouse चा load idempotent कसा करता?'), t('Either MERGE by business key, or delete and insert one whole partition, such as one day, in a single transaction. I deduplicate staging first, and I test by running the same file twice and comparing counts and sums.', 'एकतर business key ने MERGE, किंवा एका transaction मध्ये पूर्ण partition, उदा. एक दिवस, delete करून पुन्हा insert. आधी staging मधले डुप्लिकेट काढतो, आणि तीच file दोनदा चालवून संख्या आणि बेरजा तुलून तपासतो.')),
      qa(t('What data quality checks do you run after a load?', 'Load नंतर डेटा quality च्या कोणत्या तपासण्या करता?'), t('Row count and totals against the source, unique business keys, no NULL in required columns, every foreign key found in its dimension, values in a sensible range, and freshness. Serious failures stop the publish step; small ones go to a quarantine table with a reason.', 'मूळ system शी rows ची संख्या आणि बेरीज, unique business keys, आवश्यक columns मध्ये NULL नाही, प्रत्येक foreign key तिच्या dimension मध्ये सापडते, values योग्य मर्यादेत, आणि ताजेपणा. गंभीर चुका publish थांबवतात; छोट्या कारणासह quarantine टेबलमध्ये जातात.')),
      qa(t('What do columnar storage and partitioning give you?', 'Columnar storage आणि partitioning चा फायदा काय?'), t('Columnar storage reads only the needed columns and compresses similar values well. Partitioning splits data, usually by date, so a query with a date filter skips the rest. Both reduce the data scanned, which makes queries faster, and cheaper where you pay per byte scanned.', 'Columnar storage फक्त हवे ते columns वाचतं आणि सारख्या values चांगल्या compress करतं. Partitioning डेटा विभागतं, बहुतेक वेळा तारखेनुसार, म्हणून तारखेचा filter असलेली query बाकीचं सोडून देते. दोन्हींमुळे कमी डेटा वाचला जातो, म्हणून queries जलद, आणि जिथे वाचलेल्या bytes नुसार पैसे लागतात तिथे स्वस्त.')),
      qa(t('How do Redshift, Snowflake and BigQuery differ, briefly?', 'Redshift, Snowflake आणि BigQuery मध्ये थोडक्यात फरक काय?'), t('Redshift is the AWS warehouse; you tune it with distribution and sort keys, and it can run on a cluster or serverless. Snowflake runs on AWS, Azure and Google Cloud and separates storage from compute, with virtual warehouses you size and pause. BigQuery is Google\'s serverless warehouse: you partition and cluster tables, and pay for data scanned or for reserved capacity. The modelling ideas are the same in all three.', 'Redshift हे AWS चं warehouse; distribution आणि sort keys ने tune करता, आणि ते cluster किंवा serverless चालतं. Snowflake हे AWS, Azure आणि Google Cloud वर चालतं आणि storage व compute वेगळे ठेवतं, virtual warehouses चा आकार बदलता आणि थांबवता येतो. BigQuery हे Google चं serverless warehouse: टेबल्स partition आणि cluster करता, आणि वाचलेल्या डेटाचे किंवा राखीव क्षमतेचे पैसे देता. Modelling च्या कल्पना तिन्हींत सारख्याच.')),
      qa(t('Do cloud warehouses enforce primary keys?', 'Cloud warehouses primary keys लागू करतात का?'), t('Mostly no. In Redshift, BigQuery and Snowflake standard tables, primary and foreign keys are informational: they can help the optimizer, but duplicates are accepted. So uniqueness must be guaranteed by the load and verified by a test.', 'बहुतेक नाही. Redshift, BigQuery आणि Snowflake च्या standard tables मध्ये primary आणि foreign keys फक्त माहितीसाठी असतात: optimizer ला मदत होऊ शकते, पण डुप्लिकेट स्वीकारले जातात. म्हणून uniqueness ची हमी load ने द्यायची आणि test ने तपासायची.')),
    ],
  },

  // ───────────────────────── H1.6 BOSS
  {
    id: 'dw1-6',
    code: 'H1.6',
    level: 'advanced',
    isBoss: true,
    title: t('Boss: One Version of the Truth', 'बॉस: सत्याची एकच आवृत्ती'),
    skill: 'Warehouse root-cause investigation',
    realLife: {
      place: 'home',
      title: t('Two relatives, one wedding bill', 'दोन नातेवाईक, एकच लग्नाचं बिल'),
      story: t(
        'After the wedding, Mama says the caterer cost 2 lakh, and Kaka says 4 lakh. Nobody is lying. Kaka added the advance slip twice, and he counted each plate once for lunch and once for the seating list. You do not choose the louder uncle. You put both papers on the table and go line by line until the difference is explained.',
        'लग्नानंतर मामा म्हणतात केटररचे 2 लाख झाले, काका म्हणतात 4 लाख. कोणीच खोटं बोलत नाही. काकांनी advance ची चिठ्ठी दोनदा जोडली, आणि प्रत्येक ताट एकदा जेवणासाठी व एकदा बसण्याच्या यादीसाठी मोजलं. जास्त मोठ्याने बोलणाऱ्याची बाजू घ्यायची नसते. दोन्ही कागद समोर ठेवून, फरक समजेपर्यंत ओळ न् ओळ पाहायची.',
      ),
      scene: {
        type: 'match',
        leftTitle: t('Bills that were paid', 'भरलेली बिलं'),
        rightTitle: t('Kaka\'s notes', 'काकांच्या नोंदी'),
        left: [
          { icon: '💐', label: 'Flowers ₹8,000', mr: 'फुलं ₹8,000' },
          { icon: '🍛', label: 'Caterer ₹2,00,000', mr: 'केटरर ₹2,00,000' },
          { icon: '🎶', label: 'Band ₹15,000', mr: 'बँड ₹15,000' },
        ],
        right: [
          { icon: '📝', label: 'Band 15,000', mr: 'बँड 15,000' },
          { icon: '📝', label: 'Food 2,00,000', mr: 'जेवण 2,00,000' },
          { icon: '📝', label: 'Food again 2,00,000', mr: 'पुन्हा जेवण 2,00,000' },
          { icon: '📝', label: 'Flowers 8,000', mr: 'फुलं 8,000' },
        ],
        links: [
          [2, 0],
          [1, 1],
          [1, 2],
          [0, 3],
        ],
        mode: 'inner',
      },
    },
    solves: {
      dialogue: [
        say('sam', 'angry', 'The board meets in one hour. Finance says November was 20,65,200. The new dashboard says 42,02,200. Which one do I show?', 'एका तासात संचालकांची बैठक. फायनान्स म्हणतं नोव्हेंबर 20,65,200. नवीन dashboard म्हणतं 42,02,200. मी कोणता दाखवू?'),
        say('theo', 'worried', 'The dashboard reads my new table, fact_sales_new, and joins the targets. It was fine in my test!', 'dashboard माझ्या नवीन fact_sales_new टेबलमधून वाचतो आणि targets जोडतो. माझ्या test मध्ये तर बरोबर होतं!'),
        say('gremlin', 'smug', '>> three little gifts in there. find one and you will feel clever. find all three and i will be upset. ⌁', '>> आत तीन छोट्या भेटी आहेत. एक सापडली की तुम्हाला हुशार वाटेल. तिन्ही सापडल्या तर मला वाईट वाटेल. ⌁'),
        say('meera', 'neutral', 'Do not guess, {name}. Peel off one layer at a time, and explain every rupee.', 'अंदाज लावू नका, {name}. एका वेळी एक थर काढा, आणि प्रत्येक रुपयाचं कारण सांगा.'),
      ],
      problem: t('Two reports show different numbers for the same month. If nobody can explain the gap, nobody trusts the warehouse again.', 'एकाच महिन्यासाठी दोन रिपोर्ट्स वेगळे आकडे दाखवतात. फरक कोणी समजावू शकलं नाही, तर warehouse वर पुन्हा कोणी विश्वास ठेवणार नाही.'),
      solution: t('Investigate in layers: joins that multiply rows, loads that ran twice, and facts that point to the wrong version.', 'थराथराने तपास करा: rows वाढवणारे joins, दोनदा चाललेले loads, आणि चुकीच्या आवृत्तीकडे बोट दाखवणारे facts.'),
    },
    lesson: [
      t('Start from the fact table alone, without any join. Then add one join at a time and watch the total. The join that changes it is guilty.', 'आधी एकही join न करता फक्त fact table पासून सुरुवात. मग एकेक join जोडा आणि बेरीज पाहा. जो join ती बदलतो, तो दोषी.'),
      t('FAN-OUT: the joined table has several rows per key, so each fact row is copied. sales_target has one row per market AND month. Join on both.', 'FAN-OUT: जोडलेल्या टेबलमध्ये प्रत्येक key च्या अनेक rows असतात, म्हणून प्रत्येक fact row ची प्रत होते. sales_target मध्ये प्रत्येक मार्केट आणि महिन्याची एक row आहे. दोन्हींवर join करा.'),
      t('DUPLICATE LOAD: COUNT(*) is bigger than COUNT(DISTINCT sale_id). Group by day to find the night it happened.', 'दुहेरी LOAD: COUNT(*) हा COUNT(DISTINCT sale_id) पेक्षा मोठा असतो. कोणत्या रात्री झालं ते शोधायला दिवसानुसार group करा.'),
      t('WRONG VERSION: the total is right, but it sits in the wrong pile. Look for sales whose date is outside the version\'s valid_from and valid_to.', 'चुकीची आवृत्ती: बेरीज बरोबर, पण चुकीच्या ढिगात. ज्यांची तारीख आवृत्तीच्या valid_from आणि valid_to च्या बाहेर आहे अशा विक्री शोधा.'),
    ],
    syntax: {
      template: 'SELECT key, COUNT(*), COUNT(DISTINCT business_id)\nFROM fact\nGROUP BY key\nHAVING COUNT(*) > COUNT(DISTINCT business_id);',
      parts: [
        { code: 'COUNT(*)', means: t('how many rows are there', 'किती rows आहेत') },
        { code: 'COUNT(DISTINCT business_id)', means: t('how many real events are there', 'खऱ्या घटना किती आहेत') },
        { code: 'HAVING a > b', means: t('show only the groups with repeats', 'फक्त पुनरावृत्ती असलेले गट दाखवा') },
      ],
      example: [
        { code: 'SELECT note_date, COUNT(*), COUNT(DISTINCT bill_no)', note: t('lines against real bills', 'ओळी विरुद्ध खरी बिलं') },
        { code: 'FROM kaka_notes', note: t('the paper we doubt', 'ज्या कागदावर शंका आहे तो') },
        { code: 'GROUP BY note_date', note: t('day by day', 'दिवसानुसार') },
        { code: 'HAVING COUNT(*) > COUNT(DISTINCT bill_no);', note: t('days with a repeat', 'पुनरावृत्ती असलेले दिवस') },
      ],
      pitfall: t('Do not "fix" a fan-out with SELECT DISTINCT or by dividing by 2. It may look right today, and hide the bug tomorrow.', 'Fan-out ला SELECT DISTINCT लावून किंवा 2 ने भागून "दुरुस्त" करू नका. आज बरोबर दिसेल, आणि उद्या bug लपवेल.'),
    },
    practice: {
      intro: t('One hour. 42,02,200 against 20,65,200. Explain every rupee.', 'एक तास. 42,02,200 विरुद्ध 20,65,200. प्रत्येक रुपयाचं कारण सांगा.'),
      steps: [
        {
          kind: 'choice',
          prompt: t('Layer 1. Run the dashboard query, then run it again without the sales_target line. What does that join do?', 'थर 1. dashboard ची query चालवा, मग sales_target ची ओळ काढून पुन्हा चालवा. तो join काय करतो?'),
          options: [
            t('It removes markets without a target', 'target नसलेली मार्केट्स काढतो'),
            t('It adds the target to the amount', 'amount मध्ये target मिळवतो'),
            t('Nothing', 'काहीच नाही'),
            t('Each market has two target rows, so every sale is counted twice', 'प्रत्येक मार्केटच्या target च्या दोन rows आहेत, म्हणून प्रत्येक विक्री दोनदा मोजली जाते'),
          ],
          correct: [3],
          explain: t('Targets exist for October and November. The join uses only market_key, so each sale matches both: a fan-out. Without it: 21,01,100. Better, but still not 20,65,200.', 'Targets ऑक्टोबर आणि नोव्हेंबर दोन्हींचे आहेत. Join फक्त market_key वर आहे, म्हणून प्रत्येक विक्री दोन्हींशी जुळते: fan-out. तो काढला की: 21,01,100. बरं झालं, पण अजून 20,65,200 नाही.'),
          hints: [t('Look inside: SELECT * FROM sales_target ORDER BY market_key', 'आत पाहा: SELECT * FROM sales_target ORDER BY market_key'), t('How many rows does market 1 have there?', 'तिथे market 1 च्या किती rows आहेत?')],
          sandbox: true,
          sandboxStarter: 'SELECT SUM(f.amount)\nFROM fact_sales_new f\nJOIN dim_date d ON d.date_key = f.date_key\nJOIN sales_target t ON t.market_key = f.market_key\nWHERE d.month_no = 11',
          successLine: t('Gift number one. Still 35,900 too much.', 'पहिली भेट सापडली. अजूनही 35,900 जास्त.'),
        },
        query(
          t('Layer 2. 35,900 is still extra. Show the date_key, COUNT(*) and COUNT(DISTINCT sale_id) in fact_sales_new for days that have repeated sales.', 'थर 2. अजून 35,900 जास्त आहेत. fact_sales_new मधल्या पुनरावृत्ती असलेल्या दिवसांचे date_key, COUNT(*) आणि COUNT(DISTINCT sale_id) दाखवा.'),
          'SELECT date_key, COUNT(*), COUNT(DISTINCT sale_id)\nFROM fact_sales_new\n',
          'SELECT date_key, COUNT(*), COUNT(DISTINCT sale_id) FROM fact_sales_new GROUP BY date_key HAVING COUNT(*) > COUNT(DISTINCT sale_id)',
          [t('One pile per day, then keep the strange piles.', 'प्रत्येक दिवसाचा एक ढीग, मग विचित्र ढीग ठेवा.'), t('GROUP BY date_key HAVING COUNT(*) > ____', 'GROUP BY date_key HAVING COUNT(*) > ____')],
          t('20 November: 8 rows, only 4 real sales. That night the load ran twice. 35,900 explained.', '20 नोव्हेंबर: 8 rows, पण खऱ्या विक्री फक्त 4. त्या रात्री load दोनदा चालला. 35,900 चं कारण सापडलं.'),
        ),
        query(
          t('Layer 3. The plan report is wrong too. Show the farmer_id and number of rows in fact_sales_new where the sale date is outside the version\'s valid_from and valid_to.', 'थर 3. Plan चा रिपोर्टही चुकीचा आहे. fact_sales_new मधल्या ज्या rows ची विक्रीची तारीख आवृत्तीच्या valid_from आणि valid_to च्या बाहेर आहे, त्यांचे farmer_id आणि rows ची संख्या दाखवा.'),
          'SELECT r.farmer_id, COUNT(*)\nFROM fact_sales_new f\nJOIN dim_date d ON d.date_key = f.date_key\nJOIN dim_farmer r ON r.farmer_key = f.farmer_key\nWHERE d.full_date < r.valid_from\n   OR \nGROUP BY r.farmer_id',
          'SELECT r.farmer_id, COUNT(*) FROM fact_sales_new f JOIN dim_date d ON d.date_key = f.date_key JOIN dim_farmer r ON r.farmer_key = f.farmer_key WHERE d.full_date < r.valid_from OR d.full_date >= r.valid_to GROUP BY r.farmer_id',
          [t('Too early is written. Now write too late.', '"खूप आधी" लिहिलं आहे. आता "खूप नंतर" लिहा.'), t('valid_to is the first day that is NOT valid, so use >=', 'valid_to म्हणजे लागू नसलेला पहिला दिवस, म्हणून >= वापरा')],
          t('F103 with 7 sales and F107 with 5. Theo\'s script used is_current, so 2,51,800 of BASIC sales were shown as GOLD.', 'F103 च्या 7 आणि F107 च्या 5 विक्री. थिओच्या script ने is_current वापरलं, म्हणून BASIC ची 2,51,800 ची विक्री GOLD म्हणून दिसली.'),
        ),
        query(
          t('Now the report for the board, done right. From fact_sales, for month_no 11, show market_name, the sum of amount and the target_amount of that market and month.', 'आता संचालकांसाठी योग्य रिपोर्ट. fact_sales मधून, month_no 11 साठी, market_name, amount ची बेरीज आणि त्या मार्केट व महिन्याचा target_amount दाखवा.'),
          'SELECT m.market_name, SUM(f.amount), t.target_amount\nFROM fact_sales f\nJOIN dim_date d ON d.date_key = f.date_key\nJOIN dim_market m ON m.market_key = f.market_key\nJOIN sales_target t ON t.market_key = f.market_key\n  AND \nWHERE d.month_no = 11\nGROUP BY ',
          'SELECT m.market_name, SUM(f.amount), t.target_amount FROM fact_sales f JOIN dim_date d ON d.date_key = f.date_key JOIN dim_market m ON m.market_key = f.market_key JOIN sales_target t ON t.market_key = f.market_key AND t.month_no = d.month_no WHERE d.month_no = 11 GROUP BY m.market_name, t.target_amount',
          [t('A target belongs to a market AND a month.', 'Target हा मार्केट आणि महिना दोन्हींचा असतो.'), t('AND t.month_no = d.month_no', 'AND t.month_no = d.month_no'), t('Both words without SUM go into GROUP BY: m.market_name, t.target_amount', 'SUM नसलेले दोन्ही columns GROUP BY मध्ये: m.market_name, t.target_amount')],
          t('Kolhapur, Nashik and Pune beat their targets. Nagpur and Solapur did not. Total 20,65,200. Finance nods.', 'Kolhapur, Nashik आणि Pune ने target पार केलं. Nagpur आणि Solapur ने नाही. एकूण 20,65,200. फायनान्स मान डोलावतं.'),
        ),
        {
          kind: 'choice',
          prompt: t('Ten minutes left. Which THREE changes stop this from happening again?', 'दहा मिनिटं उरली. कोणते तीन बदल हे पुन्हा होण्यापासून थांबवतील?'),
          options: [
            t('Upsert by sale_id, so a rerun adds nothing', 'sale_id वर upsert, म्हणजे पुन्हा चालवलं तरी काही वाढत नाही'),
            t('Divide the dashboard total by 2', 'dashboard ची बेरीज 2 ने भागणं'),
            t('Look up farmer_key by the sale date', 'विक्रीच्या तारखेनुसार farmer_key शोधणं'),
            t('Give each team its own copy', 'प्रत्येक टीमला स्वतःची प्रत देणं'),
            t('Reconcile the total with the app before publishing', 'publish करण्याआधी बेरीज app शी जुळवणं'),
          ],
          correct: [0, 2, 4],
          explain: t('One fix for the cause of each data fault, and one alarm that catches the next surprise, such as a fan-out in a dashboard.', 'डेटातल्या प्रत्येक चुकीच्या कारणावर एक उपाय, आणि पुढची अनपेक्षित चूक (उदा. dashboard मधला fan-out) पकडणारा एक alarm.'),
          hints: [t('Fix causes, not numbers.', 'आकडे नाही, कारणं दुरुस्त करा.')],
        },
      ],
    },
    exam: [
      ask(
        t('The total becomes exactly 3 times bigger after one join. What do you suspect?', 'एका join नंतर बेरीज बरोबर तिप्पट होते. कशाची शंका घ्याल?'),
        [t('A very good month', 'खूप चांगला महिना'), t('The joined table has 3 rows per key', 'जोडलेल्या टेबलमध्ये प्रत्येक key च्या 3 rows आहेत'), t('A slow network', 'हळू network'), t('A missing ORDER BY', 'ORDER BY राहिला')],
        1,
        t('Every fact row was copied three times: a fan-out.', 'प्रत्येक fact row च्या तीन प्रती झाल्या: fan-out.'),
      ),
      ask(t('fact table: COUNT(*) = 1,020 and COUNT(DISTINCT sale_id) = 1,000. The grain is one row per sale. What happened?', 'fact table: COUNT(*) = 1,020 आणि COUNT(DISTINCT sale_id) = 1,000. Grain: प्रत्येक विक्रीची एक row. काय झालं?'), [t('20 sales are missing', '20 विक्री हरवल्या'), t('20 farmers changed plan', '20 शेतकऱ्यांनी plan बदलला'), t('20 rows are repeats', '20 rows पुनरावृत्ती आहेत'), t('Nothing is wrong', 'काहीच चुकलं नाही')], 2, t('More rows than real sales means some were loaded again.', 'खऱ्या विक्रीपेक्षा rows जास्त म्हणजे काही पुन्हा load झाल्या.')),
      ask(
        t('The grand total is right, but GOLD is too high and BASIC is too low by the same amount. Likely cause?', 'एकूण बेरीज बरोबर, पण GOLD जास्त आणि BASIC तेवढ्याच रकमेने कमी. बहुतेक कारण काय?'),
        [t('Sales point to the wrong version of the farmer', 'विक्री शेतकऱ्याच्या चुकीच्या आवृत्तीकडे बोट दाखवतात'), t('A day was loaded twice', 'एक दिवस दोनदा load झाला'), t('A fan-out join', 'fan-out join'), t('A day is missing', 'एक दिवस राहिला')],
        0,
        t('Money moved between piles, but none was added or lost.', 'पैसे एका ढिगातून दुसऱ्यात गेले, पण वाढले किंवा हरवले नाहीत.'),
      ),
      ask(
        t('Two reports disagree. What is your FIRST step?', 'दोन रिपोर्ट्स जुळत नाहीत. तुमची पहिली पायरी कोणती?'),
        [t('Use the higher number', 'मोठा आकडा वापरणं'), t('Average them', 'सरासरी काढणं'), t('Rebuild the warehouse', 'warehouse पुन्हा बनवणं'), t('Compare the total of the fact alone, then add joins one by one', 'आधी फक्त fact ची बेरीज तुलणं, मग एकेक join जोडणं')],
        3,
        t('Find the layer where the numbers split. The cause lives there.', 'आकडे कोणत्या थरावर वेगळे होतात ते शोधा. कारण तिथेच असतं.'),
      ),
    ],
    recap: { line: t('When reports disagree: fact alone first, then one join at a time. Check fan-out, duplicate loads and wrong versions, and fix the cause.', 'रिपोर्ट्स जुळत नसतील तर: आधी फक्त fact, मग एकेक join. Fan-out, दुहेरी loads आणि चुकीच्या आवृत्त्या तपासा, आणि कारण दुरुस्त करा.'), icon: '⚖️' },
    outro: [
      say('sam', 'happy', 'One report. One number. And when the chairman asked "are you sure?", I showed your three queries. He stopped asking.', 'एक रिपोर्ट. एक आकडा. आणि अध्यक्षांनी "नक्की का?" विचारलं, तेव्हा मी तुमच्या तीन queries दाखवल्या. त्यांनी विचारणं थांबवलं.'),
      say('gremlin', 'angry', '>> all three?! i wrapped those so nicely. ⌁⌁', '>> तिन्ही?! किती छान गुंडाळल्या होत्या मी. ⌁⌁'),
      say('meera', 'happy', 'Rank up, {name}: Data Engineer. You started by asking what a pipeline is. Now you can tell which number is true, and prove it.', 'बढती, {name}: Data Engineer. सुरुवातीला तुम्ही pipeline म्हणजे काय असं विचारत होता. आता कोणता आकडा खरा हे तुम्ही सांगू शकता, आणि सिद्धही करू शकता.'),
    ],
    interview: [
      qa(t('Two dashboards show different sales for the same month. How do you investigate?', 'एकाच महिन्यासाठी दोन dashboards वेगळी विक्री दाखवतात. तपास कसा कराल?'), t('First I compare definitions: date used, cancelled sales, tax, time zone. Then I compare the fact totals alone, add joins one at a time, and narrow down by day until I find rows that differ. I explain the full gap with causes, fix them at the source of the fault, and add a reconciliation test.', 'आधी व्याख्या तुलतो: कोणती तारीख, रद्द विक्री, कर, time zone. मग फक्त fact च्या बेरजा तुलतो, एकेक join जोडतो, आणि फरक असलेल्या rows सापडेपर्यंत दिवसानुसार शोध कमी करत जातो. पूर्ण फरकाची कारणं सांगतो, चूक जिथे सुरू झाली तिथे दुरुस्त करतो, आणि reconciliation test जोडतो.')),
      qa(t('What is a fan-out join, and how do you prevent it?', 'Fan-out join म्हणजे काय, आणि तो कसा टाळता?'), t('It happens when the other table has several rows for one join key, so fact rows repeat and sums grow. I join on the full key of that table, or aggregate it to the right grain first. As a test, the row count and the total must be the same before and after the join.', 'दुसऱ्या टेबलमध्ये एका join key च्या अनेक rows असतात, म्हणून fact rows पुन्हा येतात आणि बेरजा वाढतात. मी त्या टेबलच्या पूर्ण key वर join करतो, किंवा आधी योग्य grain वर त्याची बेरीज करतो. तपासणी म्हणून join आधी आणि नंतर rows ची संख्या आणि बेरीज सारखीच हवी.')),
      qa(t('How would you remove duplicates that are already in a fact table?', 'Fact table मध्ये आधीच आलेले डुप्लिकेट कसे काढाल?'), t('Number the copies with ROW_NUMBER() OVER (PARTITION BY sale_id ORDER BY load_time) and keep number 1, or rebuild the affected day from staging in one transaction. Before that I take a backup and record the expected count, and afterwards I fix the load so it cannot repeat.', 'ROW_NUMBER() OVER (PARTITION BY sale_id ORDER BY load_time) ने प्रतींना नंबर देऊन 1 नंबर ठेवतो, किंवा तो दिवस एका transaction मध्ये staging मधून पुन्हा तयार करतो. त्याआधी backup घेतो आणि अपेक्षित संख्या नोंदवतो, आणि नंतर load दुरुस्त करतो म्हणजे पुन्हा होणार नाही.')),
      qa(t('How do you reconcile a warehouse with a source system?', 'Warehouse मूळ system शी कसं reconcile करता?'), t('Compare counts and sums at a shared grain, such as per day and market, using the same filters on both sides. I list only the differences, agree on a tolerance (often zero for money), run it automatically after each load, and alert a named owner.', 'सामायिक grain वर, उदा. दिवस आणि मार्केटनुसार, दोन्हीकडे तेच filters लावून संख्या आणि बेरजा तुलतो. फक्त फरक दाखवतो, किती फरक चालेल ते ठरवतो (पैशांसाठी बहुतेक शून्य), प्रत्येक load नंतर आपोआप चालवतो, आणि जबाबदार व्यक्तीला alert देतो.')),
      qa(t('The total is correct but a breakdown is wrong. Where do you look?', 'एकूण बेरीज बरोबर पण विभागणी चुकीची. कुठे पाहाल?'), t('At the dimension: a wrong surrogate key, a type 1 overwrite that should have been type 2, or facts loaded with the current version instead of the version of the event date. I check that every fact date falls inside the validity period of its dimension row.', 'Dimension मध्ये: चुकीची surrogate key, type 2 हवा तिथे type 1 ने खोडलेलं, किंवा घटनेच्या दिवशीच्या आवृत्तीऐवजी चालू आवृत्तीने load झालेले facts. प्रत्येक fact ची तारीख तिच्या dimension row च्या कालावधीत येते का ते तपासतो.')),
      qa(t('How does a QA background help in data engineering?', 'QA चा अनुभव data engineering मध्ये कसा उपयोगी पडतो?'), t('I doubt numbers until they reconcile, I test boundaries such as valid_to dates, I rerun loads to check that nothing changes, and I report a gap with evidence and a cause. Pipelines are software, so they need the same tests.', 'आकडे जुळेपर्यंत मी त्यांच्यावर विश्वास ठेवत नाही, valid_to सारख्या सीमा तपासतो, काही बदलत नाही ना हे पाहायला load पुन्हा चालवतो, आणि फरक पुरावा आणि कारणासह मांडतो. Pipelines हे software च आहे, म्हणून त्यांनाही त्याच tests लागतात.')),
    ],
  },
]
