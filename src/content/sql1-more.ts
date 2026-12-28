import type { Lesson } from './types.ts'

// Foundations lessons placed between the ones in sql1-foundations.ts.
// Lesson ids are permanent (saved progress uses them), so they do not follow the lesson codes.

// ───────────────────────── 1.3 DISTINCT & AS
export const distinctLesson: Lesson = {
  id: 'a1-7',
  code: '1.3',
  level: 'basic',
  title: { en: 'One of Each', mr: 'प्रत्येकी एकच' },
  skill: 'DISTINCT & AS',
  realLife: {
    place: 'market',
    title: { en: 'The vegetable shopping list', mr: 'भाजीची यादी' },
    story: {
      en: 'Four people at home each write what they need. Onion appears three times, tomato twice. Before going to the market, Aai makes a clean list with each vegetable written once. She also writes "Total cost" above the last column, so everyone knows what the numbers mean.',
      mr: 'घरातले चार जण आपल्याला काय हवं ते लिहितात. कांदा तीनदा येतो, टोमॅटो दोनदा. बाजारात जाण्याआधी आई एक स्वच्छ यादी करते, प्रत्येक भाजी एकदाच. शेवटच्या column वर ती "एकूण खर्च" असं नावही लिहिते, म्हणजे आकडे कशाचे ते सगळ्यांना कळतं.',
    },
    scene: {
      type: 'filter',
      rule: { en: 'Keep each vegetable only once', mr: 'प्रत्येक भाजी एकदाच ठेवा' },
      items: [
        { icon: '🧅', label: 'Onion', mr: 'कांदा', pass: true },
        { icon: '🍅', label: 'Tomato', mr: 'टोमॅटो', pass: true },
        { icon: '🧅', label: 'Onion', mr: 'कांदा', pass: false },
        { icon: '🥔', label: 'Potato', mr: 'बटाटा', pass: true },
        { icon: '🍅', label: 'Tomato', mr: 'टोमॅटो', pass: false },
        { icon: '🧅', label: 'Onion', mr: 'कांदा', pass: false },
      ],
    },
  },
  solves: {
    dialogue: [
      { who: 'sam', mood: 'neutral', text: { en: 'Which cities do we sell in? I asked for a list and got 60 rows with Pune written ten times.', mr: 'आपण कोणकोणत्या शहरांत विकतो? मी यादी मागितली तर 60 rows मिळाल्या, त्यात पुणे दहा वेळा.' } },
      { who: 'theo', mood: 'worried', text: { en: 'And finance keeps asking what the column called "?column?" means in my report.', mr: 'आणि माझ्या रिपोर्टमधल्या "?column?" नावाच्या column चा अर्थ काय, असं फायनान्स सतत विचारतंय.' } },
    ],
    problem: { en: 'A plain SELECT repeats a value for every row that has it, and calculated columns get meaningless names.', mr: 'साधा SELECT प्रत्येक row साठी तीच व्हॅल्यू पुन्हा दाखवतो, आणि हिशोब केलेल्या columns ना निरर्थक नावं मिळतात.' },
    solution: { en: 'DISTINCT shows each different value once. AS gives a column a clear name. Testers use DISTINCT to see every value a column really contains.', mr: 'DISTINCT प्रत्येक वेगळी व्हॅल्यू एकदाच दाखवतो. AS column ला स्पष्ट नाव देतो. Column मध्ये खरोखर कोणत्या व्हॅल्यूज आहेत हे पाहायला टेस्टर्स DISTINCT वापरतात.' },
  },
  lesson: [
    { en: 'SELECT DISTINCT city gives each city once, however many customers live there.', mr: 'SELECT DISTINCT city प्रत्येक शहर एकदाच देतो, तिथे कितीही ग्राहक असले तरी.' },
    { en: 'With two columns, DISTINCT keeps each different PAIR. Pune + PAID and Pune + SHIPPED are two different rows.', mr: 'दोन columns असतील तर DISTINCT प्रत्येक वेगळी जोडी ठेवतो. Pune + PAID आणि Pune + SHIPPED या दोन वेगळ्या rows आहेत.' },
    { en: 'You can calculate inside SELECT: price * stock. Add AS stock_value to name the result. ORDER BY can use that name, but WHERE cannot, because WHERE runs before the name exists.', mr: 'SELECT मध्येच हिशोब करता येतो: price * stock. निकालाला नाव द्यायला AS stock_value जोडा. ORDER BY ते नाव वापरू शकतो, पण WHERE नाही, कारण नाव तयार होण्याआधीच WHERE चालतो.' },
  ],
  syntax: {
    template: 'SELECT DISTINCT column\nFROM table;\n\nSELECT col1 * col2 AS new_name\nFROM table\nORDER BY new_name;',
    parts: [
      { code: 'DISTINCT', means: { en: 'show each different value (or combination) once', mr: 'प्रत्येक वेगळी व्हॅल्यू (किंवा जोडी) एकदाच दाखवा' } },
      { code: '+ - * /', means: { en: 'calculate with columns', mr: 'columns वर हिशोब करा' } },
      { code: 'AS new_name', means: { en: 'the heading for this column (an alias)', mr: 'या column चं शीर्षक (alias)' } },
    ],
    example: [
      { code: 'SELECT vegetable,', note: { en: 'what to buy', mr: 'काय घ्यायचं' } },
      { code: '  kilos * rate AS cost', note: { en: 'calculate, then name it', mr: 'हिशोब करा, मग नाव द्या' } },
      { code: 'FROM shopping_list', note: { en: 'the list', mr: 'यादी' } },
      { code: 'ORDER BY cost DESC;', note: { en: 'the new name works here', mr: 'नवीन नाव इथे चालतं' } },
    ],
    pitfall: { en: 'DISTINCT applies to the whole row, not just the first column. SELECT DISTINCT city, name still shows Pune many times.', mr: 'DISTINCT संपूर्ण row ला लागू होतो, फक्त पहिल्या column ला नाही. SELECT DISTINCT city, name मध्ये पुणे अनेकदा दिसेलच.' },
  },
  practice: {
    intro: { en: 'Clean lists, clear names.', mr: 'स्वच्छ याद्या, स्पष्ट नावं.' },
    steps: [
      {
        kind: 'sql',
        prompt: { en: "Give Sam the list of cities where ShopSprout's customers live. Each city once.", mr: 'ShopSprout चे ग्राहक राहतात त्या शहरांची यादी सॅमला द्या. प्रत्येक शहर एकदाच.' },
        starter: 'SELECT city\nFROM customers',
        expected: 'SELECT DISTINCT city FROM customers',
        hints: [
          { en: 'Run the starter first and look at the repeats.', mr: 'आधी दिलेली क्वेरी चालवा आणि पुन्हा येणारी नावं पाहा.' },
          { en: 'One extra word goes right after SELECT.', mr: 'SELECT च्या लगेच नंतर एक शब्द जोडायचा आहे.' },
          { en: 'SELECT ________ city FROM customers', mr: 'SELECT ________ city FROM customers' },
          { en: 'SELECT DISTINCT city FROM customers;', mr: 'SELECT DISTINCT city FROM customers;' },
        ],
        successLine: { en: '60 rows became 6 cities.', mr: '60 rows ऐवजी 6 शहरं.' },
      },
      {
        kind: 'sql',
        prompt: { en: 'A tester should know every value a column holds. List each different status used in orders.', mr: 'Column मध्ये कोणकोणत्या व्हॅल्यूज आहेत हे टेस्टरला माहीत हवं. orders मधला प्रत्येक वेगळा status दाखवा.' },
        expected: 'SELECT DISTINCT status FROM orders',
        hints: [
          { en: 'Same idea as the cities, on the orders table.', mr: 'शहरांसारखीच कल्पना, orders टेबलवर.' },
          { en: 'The column is status.', mr: 'column आहे status.' },
          { en: 'SELECT DISTINCT ______ FROM orders', mr: 'SELECT DISTINCT ______ FROM orders' },
          { en: 'SELECT DISTINCT status FROM orders;', mr: 'SELECT DISTINCT status FROM orders;' },
        ],
        successLine: { en: 'Four statuses. A fifth one, or a misspelt one, would be a bug.', mr: 'चार statuses. पाचवा किंवा चुकीच्या स्पेलिंगचा दिसला असता तर तो बग.' },
      },
      {
        kind: 'sql',
        prompt: { en: 'Where is our money sitting? Show the name and stock value (price * stock, named stock_value) of the 5 products with the highest stock value, highest first.', mr: 'आपला पैसा कुठे अडकलाय? सर्वात जास्त stock value असलेल्या 5 products चं name आणि stock value (price * stock, नाव stock_value) दाखवा, सर्वात जास्त आधी.' },
        expected: 'SELECT name, price * stock AS stock_value FROM products ORDER BY stock_value DESC LIMIT 5',
        orderMatters: true,
        hints: [
          { en: 'Calculate price * stock in the SELECT and name it with AS.', mr: 'SELECT मध्ये price * stock काढा आणि AS ने नाव द्या.' },
          { en: 'Then sort by the new name, biggest first, and keep 5.', mr: 'मग नवीन नावाने क्रम लावा, मोठं आधी, आणि 5 ठेवा.' },
          { en: 'SELECT name, price * stock AS stock_value FROM products ORDER BY ____ DESC LIMIT _', mr: 'SELECT name, price * stock AS stock_value FROM products ORDER BY ____ DESC LIMIT _' },
          { en: 'SELECT name, price * stock AS stock_value FROM products ORDER BY stock_value DESC LIMIT 5;', mr: 'SELECT name, price * stock AS stock_value FROM products ORDER BY stock_value DESC LIMIT 5;' },
        ],
        successLine: { en: 'Bamboo Cutting Boards: 77,880 rupees on one shelf.', mr: 'Bamboo Cutting Board: एका कपाटावर 77,880 रुपये.' },
      },
    ],
  },
  exam: [
    {
      q: { en: '60 customers live in 6 cities. How many rows does this return?', mr: '60 ग्राहक 6 शहरांत राहतात. ही क्वेरी किती rows देईल?' },
      code: 'SELECT DISTINCT city FROM customers;',
      options: ['1', '6', '54', '60'],
      answer: 1,
      explain: { en: 'One row per different city.', mr: 'प्रत्येक वेगळ्या शहरासाठी एक row.' },
    },
    {
      q: { en: 'What does AS do in this query?', mr: 'या क्वेरीत AS काय करतो?' },
      code: 'SELECT price * stock AS stock_value FROM products;',
      options: [
        { en: 'Saves a new column in the table', mr: 'टेबलमध्ये नवीन column साठवतो' },
        { en: 'Names the column in the result only', mr: 'फक्त निकालातल्या column ला नाव देतो' },
        { en: 'Sorts the rows', mr: 'rows क्रमाने लावतो' },
        { en: 'Removes duplicates', mr: 'डुप्लिकेट काढतो' },
      ],
      answer: 1,
      explain: { en: 'An alias lives only in the result. The table does not change.', mr: 'Alias फक्त निकालात असतो. टेबल बदलत नाही.' },
    },
    {
      q: { en: 'Why does this fail?', mr: 'ही क्वेरी फेल का होते?' },
      code: 'SELECT name, price * stock AS stock_value\nFROM products\nWHERE stock_value > 50000;',
      options: [
        { en: 'WHERE runs before the name stock_value exists', mr: 'stock_value हे नाव तयार होण्याआधीच WHERE चालतो' },
        { en: 'You cannot multiply columns', mr: 'columns चा गुणाकार करता येत नाही' },
        { en: '50000 needs quotes', mr: '50000 ला कोट्स हवेत' },
        { en: 'AS must come first', mr: 'AS आधी यायला हवा' },
      ],
      answer: 0,
      explain: { en: 'Repeat the calculation instead: WHERE price * stock > 50000.', mr: 'त्याऐवजी हिशोब पुन्हा लिहा: WHERE price * stock > 50000.' },
    },
    {
      q: { en: 'SELECT DISTINCT city, name still shows Pune ten times. Why?', mr: 'SELECT DISTINCT city, name मध्ये पुणे अजूनही दहा वेळा दिसतं. का?' },
      options: [
        { en: 'DISTINCT is broken', mr: 'DISTINCT बिघडलाय' },
        { en: 'Each city + name pair is different', mr: 'प्रत्येक city + name जोडी वेगळी आहे' },
        { en: 'DISTINCT works only on numbers', mr: 'DISTINCT फक्त नंबरवर चालतो' },
        { en: 'It needs LIMIT', mr: 'त्याला LIMIT हवा' },
      ],
      answer: 1,
      explain: { en: 'DISTINCT compares whole rows.', mr: 'DISTINCT संपूर्ण rows ची तुलना करतो.' },
    },
  ],
  recap: { line: { en: 'DISTINCT shows each value once. AS gives a column a clear name.', mr: 'DISTINCT प्रत्येक व्हॅल्यू एकदाच दाखवतो. AS column ला स्पष्ट नाव देतो.' }, icon: '🧅' },
}

// ───────────────────────── 1.5 SUM, AVG, MIN, MAX
export const aggregatesLesson: Lesson = {
  id: 'a1-8',
  code: '1.5',
  level: 'basic',
  title: { en: 'The Monthly Budget', mr: 'महिन्याचं बजेट' },
  skill: 'SUM, AVG, MIN & MAX',
  realLife: {
    place: 'home',
    title: { en: 'Closing the household accounts', mr: 'घरखर्चाचा हिशोब' },
    story: {
      en: 'At the end of the month you empty the bill box. You ask four questions: How much did we spend in total? What is the average bill? Which was the smallest? Which was the biggest? Many bills go in, and one number comes out for each question.',
      mr: 'महिन्याच्या शेवटी तुम्ही बिलांचा डबा रिकामा करता. चार प्रश्न विचारता: एकूण किती खर्च झाला? सरासरी बिल किती? सर्वात छोटं कोणतं? सर्वात मोठं कोणतं? अनेक बिलं आत जातात, आणि प्रत्येक प्रश्नासाठी एकच आकडा बाहेर येतो.',
    },
    scene: {
      type: 'tally',
      unit: '₹',
      items: [
        { icon: '🥦', label: 'Vegetables', mr: 'भाजीपाला', value: 1200 },
        { icon: '💡', label: 'Electricity', mr: 'वीज', value: 1800 },
        { icon: '🥛', label: 'Milk', mr: 'दूध', value: 900 },
        { icon: '📱', label: 'Phone', mr: 'फोन', value: 500 },
      ],
    },
  },
  solves: {
    dialogue: [
      { who: 'sam', mood: 'neutral', text: { en: 'The board meets at 4. I need our cheapest price, our highest price and the average.', mr: 'बोर्डाची मीटिंग 4 वाजता आहे. मला सर्वात कमी किंमत, सर्वात जास्त किंमत आणि सरासरी हवी.' } },
      { who: 'sam', mood: 'worried', text: { en: 'And how many units are on the shelves in each category?', mr: 'आणि प्रत्येक category मध्ये किती वस्तू शिल्लक आहेत?' } },
      { who: 'meera', mood: 'happy', text: { en: 'You can already count piles, {name}. Now add them up.', mr: 'ढीग मोजता येतातच, {name}. आता त्यांची बेरीज कर.' } },
    ],
    problem: { en: 'COUNT says how many rows there are, but not how much money or stock they hold.', mr: 'COUNT किती rows आहेत ते सांगतो, पण त्यात किती पैसे किंवा माल आहे ते नाही.' },
    solution: { en: 'SUM, AVG, MIN and MAX turn many numbers into one. Testers use them to check the totals that a report or screen shows.', mr: 'SUM, AVG, MIN आणि MAX अनेक आकड्यांचा एक आकडा करतात. रिपोर्ट किंवा स्क्रीनवरची बेरीज तपासायला टेस्टर्स ते वापरतात.' },
  },
  lesson: [
    { en: 'SUM adds up, AVG gives the average, MIN the smallest, MAX the biggest. Without GROUP BY, the whole table is one pile, so you get one row.', mr: 'SUM बेरीज करतो, AVG सरासरी देतो, MIN सर्वात लहान, MAX सर्वात मोठी व्हॅल्यू. GROUP BY नसेल तर संपूर्ण टेबल हा एकच ढीग, म्हणून एकच row मिळते.' },
    { en: 'With GROUP BY, each function runs once per pile: SUM(stock) with GROUP BY category gives one total per category.', mr: 'GROUP BY असेल तर फंक्शन प्रत्येक ढिगावर एकदा चालतं: SUM(stock) आणि GROUP BY category म्हणजे प्रत्येक category ची एक बेरीज.' },
    { en: 'COUNT has three forms: COUNT(*) counts rows, COUNT(phone) counts rows where phone is filled, COUNT(DISTINCT city) counts different cities.', mr: 'COUNT ची तीन रूपं: COUNT(*) सगळ्या rows मोजतो, COUNT(phone) phone भरलेल्या rows मोजतो, COUNT(DISTINCT city) वेगवेगळी शहरं मोजतो.' },
    { en: 'ROUND(value, 2) keeps two decimals. Use it around AVG for money.', mr: 'ROUND(value, 2) दोन दशांश ठेवतो. पैशांसाठी AVG भोवती वापरा.' },
  ],
  syntax: {
    template: 'SELECT group_col,\n  SUM(col), ROUND(AVG(col), 2),\n  MIN(col), MAX(col)\nFROM table\nGROUP BY group_col;',
    parts: [
      { code: 'SUM(col)', means: { en: 'add all the values', mr: 'सगळ्या व्हॅल्यूजची बेरीज' } },
      { code: 'AVG(col)', means: { en: 'the average', mr: 'सरासरी' } },
      { code: 'MIN(col) / MAX(col)', means: { en: 'smallest / biggest (dates work too: first / latest)', mr: 'सर्वात लहान / मोठी (तारखांवरही चालतं: पहिली / शेवटची)' } },
      { code: 'COUNT(DISTINCT col)', means: { en: 'how many different values', mr: 'किती वेगवेगळ्या व्हॅल्यूज' } },
    ],
    example: [
      { code: 'SELECT SUM(amount) AS total,', note: { en: 'all bills added up', mr: 'सगळ्या बिलांची बेरीज' } },
      { code: '  ROUND(AVG(amount), 2) AS average,', note: { en: 'a typical bill, 2 decimals', mr: 'सरासरी बिल, 2 दशांश' } },
      { code: '  MAX(amount) AS biggest', note: { en: 'the biggest bill', mr: 'सर्वात मोठं बिल' } },
      { code: 'FROM bills;', note: { en: 'no GROUP BY: one row back', mr: 'GROUP BY नाही: एकच row' } },
    ],
    pitfall: { en: 'SUM, AVG, MIN, MAX and COUNT(col) skip empty (NULL) values. The average of 10, 20 and NULL is 15, not 10.', mr: 'SUM, AVG, MIN, MAX आणि COUNT(col) रिकाम्या (NULL) व्हॅल्यूज सोडून देतात. 10, 20 आणि NULL ची सरासरी 15 येते, 10 नाही.' },
  },
  practice: {
    intro: { en: 'Numbers for the board.', mr: 'बोर्डासाठी आकडे.' },
    steps: [
      {
        kind: 'sql',
        prompt: { en: 'Show the lowest price, the highest price and the average price of all products. Round the average to 2 decimals.', mr: 'सगळ्या products ची सर्वात कमी price, सर्वात जास्त price आणि सरासरी price दाखवा. सरासरी 2 दशांशांपर्यंत ROUND करा.' },
        starter: 'SELECT MIN(price), \nFROM products',
        expected: 'SELECT MIN(price), MAX(price), ROUND(AVG(price), 2) FROM products',
        hints: [
          { en: 'Three functions, separated by commas. No GROUP BY.', mr: 'तीन फंक्शन्स, स्वल्पविरामाने वेगळी. GROUP BY नको.' },
          { en: 'MIN(price), MAX(price), then AVG(price) inside ROUND.', mr: 'MIN(price), MAX(price), मग ROUND च्या आत AVG(price).' },
          { en: 'ROUND(AVG(price), 2)', mr: 'ROUND(AVG(price), 2)' },
          { en: 'SELECT MIN(price), MAX(price), ROUND(AVG(price), 2) FROM products;', mr: 'SELECT MIN(price), MAX(price), ROUND(AVG(price), 2) FROM products;' },
        ],
        successLine: { en: 'From 149 to 3,299, average 1,038.58. One slide done.', mr: '149 ते 3,299, सरासरी 1,038.58. एक स्लाइड झाली.' },
      },
      {
        kind: 'sql',
        prompt: { en: 'Show each category and its total units in stock.', mr: 'प्रत्येक category आणि तिचा एकूण stock दाखवा.' },
        expected: 'SELECT category, SUM(stock) FROM products GROUP BY category',
        hints: [
          { en: 'One pile per category.', mr: 'प्रत्येक category चा एक ढीग.' },
          { en: 'Add up the stock column inside each pile.', mr: 'प्रत्येक ढिगातल्या stock ची बेरीज करा.' },
          { en: 'SELECT category, SUM(____) FROM products GROUP BY ____', mr: 'SELECT category, SUM(____) FROM products GROUP BY ____' },
          { en: 'SELECT category, SUM(stock) FROM products GROUP BY category;', mr: 'SELECT category, SUM(stock) FROM products GROUP BY category;' },
        ],
        successLine: { en: 'Garden leads with 990 units, even though its Plant Kit is at zero.', mr: 'Garden 990 वस्तूंसह पुढे आहे, जरी त्यातला Plant Kit शून्यावर असला तरी.' },
      },
      {
        kind: 'sql',
        prompt: { en: 'In one query, show the number of orders and the number of DIFFERENT customers who placed them.', mr: 'एकाच क्वेरीत एकूण ऑर्डर्सची संख्या आणि त्या देणाऱ्या वेगवेगळ्या ग्राहकांची संख्या दाखवा.' },
        expected: 'SELECT COUNT(*), COUNT(DISTINCT customer_id) FROM orders',
        hints: [
          { en: 'Everything you need is in the orders table.', mr: 'लागणारं सगळं orders टेबलमध्ये आहे.' },
          { en: 'COUNT(*) for orders. For customers, count different customer_id values.', mr: 'ऑर्डर्ससाठी COUNT(*). ग्राहकांसाठी वेगवेगळे customer_id मोजा.' },
          { en: 'COUNT(DISTINCT ____)', mr: 'COUNT(DISTINCT ____)' },
          { en: 'SELECT COUNT(*), COUNT(DISTINCT customer_id) FROM orders;', mr: 'SELECT COUNT(*), COUNT(DISTINCT customer_id) FROM orders;' },
        ],
        successLine: { en: '300 orders from 60 customers: about 5 each.', mr: '60 ग्राहकांच्या 300 ऑर्डर्स: प्रत्येकी सुमारे 5.' },
      },
    ],
  },
  exam: [
    {
      q: { en: 'What does this return?', mr: 'ही क्वेरी काय देते?' },
      code: 'SELECT city, MIN(joined_on)\nFROM customers\nGROUP BY city;',
      options: [
        { en: 'One row per customer', mr: 'प्रत्येक ग्राहकासाठी एक row' },
        { en: 'One row per city with the date its first customer joined', mr: 'प्रत्येक शहरासाठी एक row, तिथला पहिला ग्राहक जोडला गेल्याच्या तारखेसह' },
        { en: 'One single date', mr: 'फक्त एक तारीख' },
        { en: 'An error', mr: 'एरर' },
      ],
      answer: 1,
      explain: { en: 'One pile per city, and MIN finds the earliest date in each pile.', mr: 'प्रत्येक शहराचा ढीग, आणि MIN प्रत्येक ढिगातली सर्वात आधीची तारीख शोधतो.' },
    },
    {
      q: { en: '60 customers, 6 have no phone (NULL). What is COUNT(phone)?', mr: '60 ग्राहक, 6 जणांचा phone नाही (NULL). COUNT(phone) किती?' },
      options: ['6', '54', '60', { en: 'An error', mr: 'एरर' }],
      answer: 1,
      explain: { en: 'COUNT(column) skips NULL. COUNT(*) would give 60.', mr: 'COUNT(column) NULL सोडतो. COUNT(*) ने 60 मिळाले असते.' },
    },
    {
      q: { en: 'Which finds the date of the latest order?', mr: 'सर्वात अलीकडच्या ऑर्डरची तारीख कोणती क्वेरी देते?' },
      options: ['SELECT SUM(order_date) FROM orders', 'SELECT MAX(order_date) FROM orders', 'SELECT MIN(order_date) FROM orders', 'SELECT COUNT(order_date) FROM orders'],
      answer: 1,
      explain: { en: 'For dates, MAX is the latest and MIN is the earliest.', mr: 'तारखांसाठी MAX म्हणजे सर्वात अलीकडची आणि MIN म्हणजे सर्वात जुनी.' },
    },
    {
      q: { en: 'The dashboard shows total sales. How can a tester verify it?', mr: 'डॅशबोर्ड एकूण विक्री दाखवतो. टेस्टर ते कसं तपासेल?' },
      options: [
        { en: 'Trust the dashboard', mr: 'डॅशबोर्डवर विश्वास ठेवेल' },
        { en: 'Compare it with SELECT SUM(total) FROM orders, using the same filters', mr: 'तेच फिल्टर्स लावून SELECT SUM(total) FROM orders शी तुलना करेल' },
        { en: 'Compare it with COUNT(*)', mr: 'COUNT(*) शी तुलना करेल' },
        { en: 'Refresh the page twice', mr: 'पेज दोनदा रिफ्रेश करेल' },
      ],
      answer: 1,
      explain: { en: 'Your SUM is the expected result; the screen is the actual result. Check whether cancelled orders should count, too.', mr: 'तुमचा SUM म्हणजे अपेक्षित निकाल; स्क्रीन म्हणजे प्रत्यक्ष. रद्द ऑर्डर्स धरायच्या का, हेही तपासा.' },
    },
  ],
  recap: { line: { en: 'SUM, AVG, MIN and MAX turn many values into one per pile. They skip NULL.', mr: 'SUM, AVG, MIN, MAX प्रत्येक ढिगाच्या अनेक व्हॅल्यूजची एक करतात. ते NULL सोडतात.' }, icon: '🧮' },
}

// ───────────────────────── 1.6 HAVING
export const havingLesson: Lesson = {
  id: 'a1-9',
  code: '1.6',
  level: 'basic',
  title: { en: 'Only the Suspicious Piles', mr: 'फक्त संशयास्पद ढीग' },
  skill: 'HAVING',
  realLife: {
    place: 'office',
    title: { en: 'Complaints in a housing society', mr: 'सोसायटीतल्या तक्रारी' },
    story: {
      en: 'The society secretary has a box of complaint slips. First she throws out last year\'s slips. Then she makes one pile per flat and counts each pile. Finally she visits only the flats with more than 3 complaints. She could not choose those flats earlier: until the piles were counted, nobody knew the number.',
      mr: 'सोसायटीच्या सेक्रेटरींकडे तक्रारींच्या चिठ्ठ्यांचा डबा आहे. आधी त्या मागच्या वर्षीच्या चिठ्ठ्या काढून टाकतात. मग प्रत्येक फ्लॅटचा एक ढीग करून मोजतात. शेवटी फक्त 3 पेक्षा जास्त तक्रारी असलेल्या फ्लॅट्सना भेट देतात. हे फ्लॅट्स आधी निवडता आले नसते: ढीग मोजेपर्यंत आकडा कोणालाच माहीत नव्हता.',
    },
    scene: {
      type: 'group',
      groups: [
        { icon: '🚪', label: 'Flat 101', mr: 'फ्लॅट 101' },
        { icon: '🚪', label: 'Flat 204', mr: 'फ्लॅट 204' },
        { icon: '🚪', label: 'Flat 302', mr: 'फ्लॅट 302' },
      ],
      items: [0, 1, 0, 2, 0, 1, 0].map((group) => ({ icon: '📝', group })),
      note: { en: 'HAVING COUNT(*) > 3 keeps only Flat 101', mr: 'HAVING COUNT(*) > 3 फक्त फ्लॅट 101 ठेवतो' },
    },
  },
  solves: {
    dialogue: [
      { who: 'rex', mood: 'neutral', text: { en: 'Finance thinks some customers paid twice for one order. There are 300 payments.', mr: 'फायनान्सला वाटतंय की काही ग्राहकांनी एकाच ऑर्डरचे दोनदा पैसे भरलेत. 300 payments आहेत.' } },
      { who: 'theo', mood: 'worried', text: { en: 'I tried WHERE COUNT(*) > 1. The database just shouts at me.', mr: 'मी WHERE COUNT(*) > 1 करून पाहिलं. डेटाबेस फक्त एरर देतो.' } },
      { who: 'meera', mood: 'happy', text: { en: 'WHERE is too early, Theo. {name}, show him the clause that comes after the counting.', mr: 'WHERE फार लवकर येतो, थिओ. {name}, मोजल्यानंतर येणारा क्लॉज त्याला दाखव.' } },
    ],
    problem: { en: 'GROUP BY returns every pile, including hundreds of healthy ones. WHERE cannot filter on a count, because it runs before anything is counted.', mr: 'GROUP BY प्रत्येक ढीग दाखवतो, त्यात शेकडो चांगले ढीगही असतात. WHERE count वर फिल्टर करू शकत नाही, कारण काहीही मोजण्याआधीच तो चालतो.' },
    solution: { en: 'HAVING is a filter for piles. It runs after counting, so it can say "keep only piles with more than 1 row". That is how testers find duplicates.', mr: 'HAVING हा ढिगांसाठीचा फिल्टर आहे. तो मोजल्यानंतर चालतो, म्हणून "1 पेक्षा जास्त rows असलेले ढीगच ठेवा" असं सांगू शकतो. टेस्टर्स डुप्लिकेट असेच शोधतात.' },
  },
  lesson: [
    { en: 'WHERE filters single rows BEFORE the piles are made. HAVING filters whole piles AFTER they are counted.', mr: 'WHERE ढीग करण्याआधी एकेक row फिल्टर करतो. HAVING मोजल्यानंतर संपूर्ण ढीग फिल्टर करतो.' },
    { en: 'The database works in this order: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT.', mr: 'डेटाबेस या क्रमाने काम करतो: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT.' },
    { en: 'HAVING works with any aggregate: COUNT(*) > 1, SUM(total) > 25000, AVG(price) < 500, MAX(stock) = 0.', mr: 'HAVING कोणत्याही aggregate सोबत चालतो: COUNT(*) > 1, SUM(total) > 25000, AVG(price) < 500, MAX(stock) = 0.' },
    { en: 'You can use both in one query. Ask yourself: is my rule about one row (WHERE) or about the whole pile (HAVING)?', mr: 'एकाच क्वेरीत दोन्ही वापरता येतात. स्वतःला विचारा: माझा नियम एका row बद्दल आहे (WHERE) की संपूर्ण ढिगाबद्दल (HAVING)?' },
  ],
  syntax: {
    template: 'SELECT column, COUNT(*)\nFROM table\nWHERE row_rule\nGROUP BY column\nHAVING COUNT(*) > n;',
    parts: [
      { code: 'WHERE row_rule', means: { en: 'optional: drop rows before making piles', mr: 'ऐच्छिक: ढीग करण्याआधी rows काढा' } },
      { code: 'GROUP BY column', means: { en: 'make one pile per value', mr: 'प्रत्येक व्हॅल्यूचा एक ढीग करा' } },
      { code: 'HAVING COUNT(*) > n', means: { en: 'keep only the piles that pass this rule', mr: 'हा नियम पाळणारे ढीगच ठेवा' } },
    ],
    example: [
      { code: 'SELECT flat_no, COUNT(*) AS complaints', note: { en: 'each flat and its number of slips', mr: 'प्रत्येक फ्लॅट आणि चिठ्ठ्यांची संख्या' } },
      { code: 'FROM complaint_slips', note: { en: 'the box', mr: 'डबा' } },
      { code: 'WHERE year = 2026', note: { en: 'row rule: only this year', mr: 'row चा नियम: फक्त या वर्षीच्या' } },
      { code: 'GROUP BY flat_no', note: { en: 'one pile per flat', mr: 'प्रत्येक फ्लॅटचा ढीग' } },
      { code: 'HAVING COUNT(*) > 3;', note: { en: 'pile rule: more than 3 slips', mr: 'ढिगाचा नियम: 3 पेक्षा जास्त चिठ्ठ्या' } },
    ],
    pitfall: { en: 'In Postgres, HAVING cannot use a name you made with AS. Write HAVING COUNT(*) > 3, not HAVING complaints > 3.', mr: 'Postgres मध्ये HAVING ला AS ने दिलेलं नाव वापरता येत नाही. HAVING complaints > 3 नाही, HAVING COUNT(*) > 3 लिहा.' },
  },
  practice: {
    intro: { en: 'Find the double payments, then the best customers.', mr: 'आधी दुहेरी payments शोधा, मग सर्वोत्तम ग्राहक.' },
    steps: [
      {
        kind: 'choice',
        prompt: { en: "This is Theo's query. Press Run and read the error. Why does the database refuse it?", mr: 'ही थिओची क्वेरी आहे. Run दाबा आणि एरर वाचा. डेटाबेस ती का नाकारतो?' },
        sandbox: true,
        sandboxStarter: 'SELECT order_id\nFROM payments\nWHERE COUNT(*) > 1\nGROUP BY order_id',
        options: [
          { en: 'The payments table is empty', mr: 'payments टेबल रिकामं आहे' },
          { en: 'WHERE runs before the piles are counted, so there is no COUNT yet', mr: 'ढीग मोजण्याआधीच WHERE चालतो, त्यामुळे COUNT अजून तयारच नाही' },
          { en: 'COUNT(*) should be COUNT(order_id)', mr: 'COUNT(*) ऐवजी COUNT(order_id) हवं' },
          { en: 'GROUP BY must come before WHERE', mr: 'GROUP BY, WHERE च्या आधी हवा' },
        ],
        correct: [1],
        explain: { en: 'WHERE looks at one row at a time. A rule about a count belongs in HAVING, after GROUP BY.', mr: 'WHERE एका वेळी एकच row पाहतो. count बद्दलचा नियम GROUP BY नंतर, HAVING मध्ये जातो.' },
        hints: [
          { en: 'Look at the order: FROM → WHERE → GROUP BY → HAVING.', mr: 'क्रम पाहा: FROM → WHERE → GROUP BY → HAVING.' },
          { en: 'When WHERE runs, have the piles been made?', mr: 'WHERE चालतो तेव्हा ढीग तयार झालेले असतात का?' },
        ],
      },
      {
        kind: 'sql',
        prompt: { en: 'Fix it, and show the money too. For every order paid MORE than once, show the order_id, the number of payments and the sum of amount.', mr: 'आता दुरुस्त करा, आणि पैसेही दाखवा. एकापेक्षा जास्त वेळा पैसे भरलेल्या प्रत्येक ऑर्डरचा order_id, payments ची संख्या आणि amount ची बेरीज दाखवा.' },
        starter: 'SELECT order_id, COUNT(*), SUM(amount)\nFROM payments\nGROUP BY order_id\n',
        expected: 'SELECT order_id, COUNT(*), SUM(amount) FROM payments GROUP BY order_id HAVING COUNT(*) > 1',
        hints: [
          { en: 'The piles are ready: one per order_id. Now filter the piles.', mr: 'ढीग तयार आहेत: प्रत्येक order_id चा एक. आता ढीग फिल्टर करा.' },
          { en: 'The filter goes AFTER GROUP BY.', mr: 'फिल्टर GROUP BY च्या नंतर येतो.' },
          { en: 'HAVING COUNT(*) > _', mr: 'HAVING COUNT(*) > _' },
          { en: 'SELECT order_id, COUNT(*), SUM(amount) FROM payments GROUP BY order_id HAVING COUNT(*) > 1;', mr: 'SELECT order_id, COUNT(*), SUM(amount) FROM payments GROUP BY order_id HAVING COUNT(*) > 1;' },
        ],
        successLine: { en: 'Three orders, two payments each. Now finance knows exactly how much to check.', mr: 'तीन ऑर्डर्स, प्रत्येकी दोन payments. आता नक्की किती पैसे तपासायचे हे फायनान्सला कळलं.' },
      },
      {
        kind: 'sql',
        prompt: { en: 'Sam wants to thank loyal customers. Show the customer_id and number of orders for customers with 9 or more orders.', mr: 'सॅमला नियमित ग्राहकांचे आभार मानायचेत. 9 किंवा जास्त ऑर्डर्स असलेल्या ग्राहकांचा customer_id आणि ऑर्डर्सची संख्या दाखवा.' },
        expected: 'SELECT customer_id, COUNT(*) FROM orders GROUP BY customer_id HAVING COUNT(*) >= 9',
        hints: [
          { en: 'One pile per customer_id in orders.', mr: 'orders मध्ये प्रत्येक customer_id चा एक ढीग.' },
          { en: '"9 or more" includes 9. Which sign is that?', mr: '"9 किंवा जास्त" मध्ये 9 सुद्धा येतो. त्यासाठी कोणतं चिन्ह?' },
          { en: 'GROUP BY customer_id HAVING COUNT(*) >= _', mr: 'GROUP BY customer_id HAVING COUNT(*) >= _' },
          { en: 'SELECT customer_id, COUNT(*) FROM orders GROUP BY customer_id HAVING COUNT(*) >= 9;', mr: 'SELECT customer_id, COUNT(*) FROM orders GROUP BY customer_id HAVING COUNT(*) >= 9;' },
        ],
        successLine: { en: 'Three loyal customers out of 60. With > 9 you would have missed one: a boundary bug!', mr: '60 पैकी तीन नियमित ग्राहक. > 9 लिहिलं असतं तर एक सुटला असता: बाउंडरी बग!' },
      },
      {
        kind: 'sql',
        prompt: { en: 'Now use both filters. Looking only at DELIVERED orders, show the customer_id and the sum of total for customers whose sum is above 25000.', mr: 'आता दोन्ही फिल्टर्स वापरा. फक्त DELIVERED ऑर्डर्स धरून, ज्यांची total ची बेरीज 25000 पेक्षा जास्त आहे अशा ग्राहकांचा customer_id आणि बेरीज दाखवा.' },
        expected: "SELECT customer_id, SUM(total) FROM orders WHERE status = 'DELIVERED' GROUP BY customer_id HAVING SUM(total) > 25000",
        hints: [
          { en: 'Two rules. "DELIVERED" is about one row. "Sum above 25000" is about the pile.', mr: 'दोन नियम. "DELIVERED" हा एका row बद्दल. "बेरीज 25000 पेक्षा जास्त" हा ढिगाबद्दल.' },
          { en: "WHERE status = 'DELIVERED' goes before GROUP BY; HAVING goes after.", mr: "WHERE status = 'DELIVERED' हे GROUP BY च्या आधी; HAVING नंतर." },
          { en: "WHERE status = 'DELIVERED' GROUP BY customer_id HAVING SUM(____) > ____", mr: "WHERE status = 'DELIVERED' GROUP BY customer_id HAVING SUM(____) > ____" },
          { en: "SELECT customer_id, SUM(total) FROM orders WHERE status = 'DELIVERED' GROUP BY customer_id HAVING SUM(total) > 25000;", mr: "SELECT customer_id, SUM(total) FROM orders WHERE status = 'DELIVERED' GROUP BY customer_id HAVING SUM(total) > 25000;" },
        ],
        successLine: { en: 'Six top customers. Without the WHERE there would be 21: undelivered orders would inflate the list.', mr: 'सहा सर्वोत्तम ग्राहक. WHERE नसता तर 21 आले असते: न पोहोचलेल्या ऑर्डर्सनी यादी फुगली असती.' },
      },
    ],
  },
  exam: [
    {
      q: { en: 'Rule: "only categories whose average price is above 1000". Where does it go?', mr: 'नियम: "सरासरी किंमत 1000 पेक्षा जास्त असलेल्याच categories". तो कुठे येईल?' },
      options: ['WHERE AVG(price) > 1000', 'HAVING AVG(price) > 1000', 'ORDER BY AVG(price) > 1000', 'LIMIT 1000'],
      answer: 1,
      explain: { en: 'An average belongs to a whole pile, so the rule goes in HAVING.', mr: 'सरासरी संपूर्ण ढिगाची असते, म्हणून नियम HAVING मध्ये.' },
    },
    {
      q: { en: 'Rule: "only orders placed after 15 October". Where should it go?', mr: 'नियम: "फक्त 15 ऑक्टोबरनंतरच्या ऑर्डर्स". तो कुठे यायला हवा?' },
      options: [
        { en: 'WHERE, because it is about one row', mr: 'WHERE, कारण तो एका row बद्दल आहे' },
        { en: 'HAVING, because it has a > sign', mr: 'HAVING, कारण त्यात > चिन्ह आहे' },
        { en: 'GROUP BY, because it is a date', mr: 'GROUP BY, कारण ती तारीख आहे' },
        { en: 'SELECT, before the columns', mr: 'SELECT मध्ये, columns च्या आधी' },
      ],
      answer: 0,
      explain: { en: 'Each order has its own date, so check it row by row, before making piles.', mr: 'प्रत्येक ऑर्डरची स्वतःची तारीख असते, म्हणून ढीग करण्याआधी row नुसार तपासा.' },
    },
    {
      q: { en: 'You need the number of PAID orders per customer, and only customers with 3 or more. Which is right?', mr: 'प्रत्येक ग्राहकाच्या PAID ऑर्डर्सची संख्या हवी, आणि फक्त 3 किंवा जास्त असलेले ग्राहक. कोणतं बरोबर?' },
      options: [
        "WHERE COUNT(*) >= 3 GROUP BY customer_id HAVING status = 'PAID'",
        "WHERE status = 'PAID' GROUP BY customer_id HAVING COUNT(*) >= 3",
        "GROUP BY customer_id WHERE status = 'PAID' HAVING COUNT(*) >= 3",
        "HAVING COUNT(*) >= 3 GROUP BY customer_id WHERE status = 'PAID'",
      ],
      answer: 1,
      explain: { en: 'Row rule in WHERE, then piles, then the pile rule in HAVING.', mr: 'row चा नियम WHERE मध्ये, मग ढीग, मग ढिगाचा नियम HAVING मध्ये.' },
    },
    {
      q: { en: 'In which order does the database run these?', mr: 'डेटाबेस हे कोणत्या क्रमाने चालवतो?' },
      options: ['HAVING → GROUP BY → WHERE', 'GROUP BY → WHERE → HAVING', 'WHERE → GROUP BY → HAVING', 'WHERE → HAVING → GROUP BY'],
      answer: 2,
      explain: { en: 'Throw out old slips, make piles, then choose piles. This is also a favourite interview question.', mr: 'जुन्या चिठ्ठ्या काढा, ढीग करा, मग ढीग निवडा. मुलाखतीत हा प्रश्न हमखास विचारतात.' },
    },
  ],
  recap: { line: { en: 'WHERE filters rows before grouping. HAVING filters piles after counting.', mr: 'WHERE ग्रुपिंगआधी rows फिल्टर करतो. HAVING मोजल्यानंतर ढीग फिल्टर करतो.' }, icon: '🔎' },
  outro: [{ who: 'theo', mood: 'happy', text: { en: 'WHERE for rows, HAVING for piles. I am writing that on my monitor.', mr: 'rows साठी WHERE, ढिगांसाठी HAVING. हे मी माझ्या मॉनिटरवर लिहून ठेवतो.' } }],
}
