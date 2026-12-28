import type { Lesson } from './types.ts'

// Intermediate lessons placed between the ones in sql2-intermediate.ts.
// Lesson ids are permanent (saved progress uses them), so they do not follow the lesson codes.

// ───────────────────────── 2.4 Text functions
export const textLesson: Lesson = {
  id: 'b2-8',
  code: '2.4',
  level: 'intermediate',
  title: { en: 'Tidying Up the Names', mr: 'नावं नीटनेटकी करणं' },
  skill: 'Text functions',
  realLife: {
    place: 'wedding',
    title: { en: 'Printing the wedding envelopes', mr: 'लग्नपत्रिकांची पाकिटं' },
    story: {
      en: 'Relatives sent guest names in every style: "asha PATIL", " Asha Patil ", "Asha Patil". It is one person, but a computer sees three. Before printing, someone removes the extra spaces, fixes the capitals, and joins name and city into one line for the envelope.',
      mr: 'नातेवाईकांनी पाहुण्यांची नावं वेगवेगळ्या प्रकारे पाठवली: "asha PATIL", " Asha Patil ", "Asha Patil". व्यक्ती एकच, पण कॉम्प्युटरला तीन दिसतात. छापण्याआधी कोणीतरी जास्तीच्या जागा काढतं, अक्षरं नीट करतं, आणि नाव व शहर जोडून पाकिटावर एक ओळ करतं.',
    },
    scene: {
      type: 'steps',
      steps: [
        { icon: '📝', label: '" asha PATIL "', mr: 'जसं आलं तसं' },
        { icon: '✂️', label: 'Trim spaces', mr: 'जागा काढा' },
        { icon: '🔠', label: 'Fix capitals', mr: 'अक्षरं नीट करा' },
        { icon: '💌', label: 'Asha Patil, Pune', mr: 'पाकिटावरची ओळ' },
      ],
    },
  },
  solves: {
    dialogue: [
      { who: 'theo', mood: 'worried', text: { en: 'The partner feed sends the currency as "INR" on some rows and "inr" on others. Our code thinks they are two currencies.', mr: 'पार्टनर फीडमध्ये काही rows मध्ये currency "INR" आहे आणि काहींत "inr". आपल्या कोडला त्या दोन वेगळ्या currencies वाटतात.' } },
      { who: 'sam', mood: 'neutral', text: { en: 'And which email companies do our customers use?', mr: 'आणि आपले ग्राहक कोणत्या ईमेल कंपन्या वापरतात?' } },
    ],
    problem: { en: "To a database, 'INR', 'inr' and 'INR ' are three different values. Messy text breaks joins, counts and filters without any error.", mr: "डेटाबेससाठी 'INR', 'inr' आणि 'INR ' या तीन वेगळ्या व्हॅल्यूज आहेत. अस्वच्छ टेक्स्ट कोणतीही एरर न देता joins, counts आणि फिल्टर्स बिघडवतं." },
    solution: { en: 'Text functions clean, cut and join text inside the query. Testers use them to compare fairly and to catch badly formatted values.', mr: 'Text functions क्वेरीतच टेक्स्ट स्वच्छ करतात, कापतात आणि जोडतात. योग्य तुलना करायला आणि चुकीच्या फॉरमॅटच्या व्हॅल्यूज पकडायला टेस्टर्स ते वापरतात.' },
  },
  lesson: [
    { en: "UPPER('inr') gives INR, LOWER gives small letters, TRIM removes spaces at both ends, LENGTH counts characters.", mr: "UPPER('inr') म्हणजे INR, LOWER लहान अक्षरं देतो, TRIM दोन्ही टोकांच्या जागा काढतो, LENGTH अक्षरं मोजतो." },
    { en: "|| glues text together: name || ', ' || city gives Asha Patil, Pune.", mr: "|| टेक्स्ट जोडतो: name || ', ' || city म्हणजे Asha Patil, Pune." },
    { en: "SPLIT_PART(email, '@', 2) cuts the text at every @ and returns part 2: the domain. SUBSTRING(text, 1, 3) returns the first 3 characters.", mr: "SPLIT_PART(email, '@', 2) प्रत्येक @ जवळ टेक्स्ट कापतो आणि दुसरा भाग देतो: domain. SUBSTRING(text, 1, 3) पहिली 3 अक्षरं देतो." },
    { en: 'These functions change only the result you see. The stored data stays the same.', mr: 'ही फंक्शन्स फक्त दिसणारा निकाल बदलतात. साठवलेला डेटा तसाच राहतो.' },
  ],
  syntax: {
    template: "SELECT UPPER(col), LOWER(col), TRIM(col), LENGTH(col),\n  col1 || ' ' || col2 AS joined,\n  SPLIT_PART(col, '@', 2) AS part\nFROM table;",
    parts: [
      { code: 'UPPER / LOWER', means: { en: 'change to capital / small letters', mr: 'मोठी / लहान अक्षरं करा' } },
      { code: 'TRIM', means: { en: 'remove spaces at the start and end', mr: 'सुरुवातीच्या आणि शेवटच्या जागा काढा' } },
      { code: '||', means: { en: 'join pieces of text', mr: 'टेक्स्टचे तुकडे जोडा' } },
      { code: "SPLIT_PART(col, '@', 2)", means: { en: 'cut at @ and take the 2nd part', mr: '@ जवळ कापा आणि दुसरा भाग घ्या' } },
    ],
    example: [
      { code: 'SELECT TRIM(guest_name)', note: { en: 'no extra spaces', mr: 'जास्तीच्या जागा नाहीत' } },
      { code: "  || ', ' || UPPER(city) AS envelope", note: { en: 'add a comma and the city in capitals', mr: 'स्वल्पविराम आणि मोठ्या अक्षरांत शहर जोडा' } },
      { code: 'FROM guests', note: { en: 'the guest list', mr: 'पाहुण्यांची यादी' } },
      { code: "WHERE LOWER(city) = 'pune';", note: { en: 'matches Pune, PUNE and pune', mr: 'Pune, PUNE आणि pune तिन्ही जुळतात' } },
    ],
    pitfall: { en: "Joining NULL with || makes the whole text NULL. Protect it: name || ', ' || COALESCE(phone, 'no phone').", mr: "|| ने NULL जोडला की संपूर्ण टेक्स्ट NULL होतं. असं सांभाळा: name || ', ' || COALESCE(phone, 'no phone')." },
  },
  practice: {
    intro: { en: 'Clean, cut and join.', mr: 'स्वच्छ करा, कापा, जोडा.' },
    steps: [
      {
        kind: 'sql',
        prompt: { en: "Make one label per customer in Pune, exactly like this: Asha Patil, Pune (name, comma, space, city).", mr: 'पुण्यातल्या प्रत्येक ग्राहकासाठी अगदी असं एक लेबल बनवा: Asha Patil, Pune (नाव, स्वल्पविराम, जागा, शहर).' },
        starter: "SELECT name || \nFROM customers\nWHERE city = 'Pune'",
        expected: "SELECT name || ', ' || city FROM customers WHERE city = 'Pune'",
        hints: [
          { en: 'Three pieces: name, then a comma with a space, then city.', mr: 'तीन तुकडे: name, मग स्वल्पविराम आणि जागा, मग city.' },
          { en: "The middle piece is text, so it needs quotes: ', '", mr: "मधला तुकडा टेक्स्ट आहे, म्हणून कोट्स हवेत: ', '" },
          { en: "name || ', ' || ____", mr: "name || ', ' || ____" },
          { en: "SELECT name || ', ' || city AS label FROM customers WHERE city = 'Pune';", mr: "SELECT name || ', ' || city AS label FROM customers WHERE city = 'Pune';" },
        ],
      },
      {
        kind: 'sql',
        prompt: { en: 'Find badly formatted currencies in the partner feed. Show feed_id and currency from staging_orders where the currency is not in capital letters.', mr: 'पार्टनर फीडमधल्या चुकीच्या फॉरमॅटच्या currencies शोधा. staging_orders मधून जिथे currency मोठ्या अक्षरांत नाही तिथला feed_id आणि currency दाखवा.' },
        expected: 'SELECT feed_id, currency FROM staging_orders WHERE currency <> UPPER(currency)',
        hints: [
          { en: 'Compare the stored value with its capital-letter version.', mr: 'साठवलेल्या व्हॅल्यूची तुलना तिच्याच मोठ्या अक्षरांतल्या रूपाशी करा.' },
          { en: 'If they are not equal (<>), the format is wrong.', mr: 'त्या समान नसतील (<>) तर फॉरमॅट चुकलाय.' },
          { en: 'WHERE currency <> UPPER(____)', mr: 'WHERE currency <> UPPER(____)' },
          { en: 'SELECT feed_id, currency FROM staging_orders WHERE currency <> UPPER(currency);', mr: 'SELECT feed_id, currency FROM staging_orders WHERE currency <> UPPER(currency);' },
        ],
        successLine: { en: 'Two rows say "inr". Theo adds UPPER() to the import.', mr: 'दोन rows मध्ये "inr" आहे. थिओ import मध्ये UPPER() जोडतो.' },
      },
      {
        kind: 'sql',
        prompt: { en: 'Show each email domain (the part after @) and how many customers use it.', mr: 'प्रत्येक email domain (@ नंतरचा भाग) आणि तो किती ग्राहक वापरतात ते दाखवा.' },
        expected: "SELECT SPLIT_PART(email, '@', 2), COUNT(*) FROM customers GROUP BY SPLIT_PART(email, '@', 2)",
        hints: [
          { en: 'Cut the email at @ and take part 2.', mr: 'email @ जवळ कापा आणि दुसरा भाग घ्या.' },
          { en: 'Then one pile per domain. GROUP BY 1 groups by the first column.', mr: 'मग प्रत्येक domain चा ढीग. GROUP BY 1 म्हणजे पहिल्या column नुसार.' },
          { en: "SELECT SPLIT_PART(email, '@', _), COUNT(*) FROM customers GROUP BY 1", mr: "SELECT SPLIT_PART(email, '@', _), COUNT(*) FROM customers GROUP BY 1" },
          { en: "SELECT SPLIT_PART(email, '@', 2) AS domain, COUNT(*) FROM customers GROUP BY 1;", mr: "SELECT SPLIT_PART(email, '@', 2) AS domain, COUNT(*) FROM customers GROUP BY 1;" },
        ],
        successLine: { en: '58 share one domain. The 2 with an empty domain have no @ at all: broken emails.', mr: '58 जणांचा domain एकच. रिकामा domain असलेल्या 2 ईमेलमध्ये @ च नाही: बिघडलेले ईमेल.' },
      },
    ],
  },
  exam: [
    {
      q: { en: 'You want Pune, PUNE and pune to all match. Which WHERE works?', mr: 'Pune, PUNE आणि pune तिन्ही जुळायला हवेत. कोणतं WHERE चालेल?' },
      options: ["WHERE city = 'pune'", "WHERE LOWER(city) = 'pune'", "WHERE LOWER(city) = 'Pune'", "WHERE TRIM(city) = 'pune'"],
      answer: 1,
      explain: { en: "LOWER turns all three into 'pune'. The text you compare with must be small letters too.", mr: "LOWER तिन्हींचं 'pune' करतो. ज्याच्याशी तुलना करता तेही लहान अक्षरांत हवं." },
    },
    {
      q: { en: "What does SPLIT_PART('asha@mail.in', '@', 1) return?", mr: "SPLIT_PART('asha@mail.in', '@', 1) काय देतो?" },
      options: ['asha', 'mail.in', '@', 'asha@mail.in'],
      answer: 0,
      explain: { en: 'Part 1 is everything before the first @.', mr: 'पहिला भाग म्हणजे पहिल्या @ च्या आधीचं सगळं.' },
    },
    {
      q: { en: "phone is NULL. What is name || ' ' || phone?", mr: "phone NULL आहे. name || ' ' || phone काय येईल?" },
      options: [{ en: 'Just the name', mr: 'फक्त नाव' }, 'NULL', { en: 'An error', mr: 'एरर' }, { en: 'The name and a 0', mr: 'नाव आणि 0' }],
      answer: 1,
      explain: { en: 'Unknown joined to anything is unknown. Use COALESCE to supply a default.', mr: 'माहीत नसलेलं कशालाही जोडलं तरी निकाल माहीत नसलेलाच. डीफॉल्टसाठी COALESCE वापरा.' },
    },
    {
      q: { en: 'How can a tester find names stored with extra spaces at the ends?', mr: 'टोकांना जास्तीच्या जागा असलेली नावं टेस्टर कशी शोधेल?' },
      options: ['WHERE name = TRIM(name)', 'WHERE name <> TRIM(name)', 'WHERE name IS NULL', "WHERE name = ''"],
      answer: 1,
      explain: { en: 'If trimming changes the value, it had extra spaces.', mr: 'TRIM केल्यावर व्हॅल्यू बदलली, म्हणजे जास्तीच्या जागा होत्या.' },
    },
  ],
  recap: { line: { en: 'UPPER, LOWER and TRIM clean text; || joins it; SPLIT_PART cuts it.', mr: 'UPPER, LOWER, TRIM टेक्स्ट स्वच्छ करतात; || जोडतो; SPLIT_PART कापतो.' }, icon: '💌' },
}

// ───────────────────────── 2.5 Dates
export const datesLesson: Lesson = {
  id: 'b2-9',
  code: '2.5',
  level: 'intermediate',
  title: { en: 'Reading the Calendar', mr: 'कॅलेंडर वाचणं' },
  skill: 'Dates & intervals',
  realLife: {
    place: 'library',
    title: { en: 'The library return date', mr: 'ग्रंथालयातल्या पुस्तकाची परत तारीख' },
    story: {
      en: 'You borrow a book on 3 October. The librarian adds 14 days and stamps 17 October. You return it on the 20th. She subtracts the dates, finds 3 days late, and charges the fine. She also keeps a tally of books borrowed in each month.',
      mr: 'तुम्ही 3 ऑक्टोबरला पुस्तक घेता. ग्रंथपाल 14 दिवस मिळवून 17 ऑक्टोबरचा शिक्का मारतात. तुम्ही ते 20 ला परत करता. त्या तारखा वजा करतात, 3 दिवस उशीर दिसतो, आणि दंड घेतात. प्रत्येक महिन्यात किती पुस्तकं गेली याची नोंदही त्या ठेवतात.',
    },
    scene: {
      type: 'steps',
      steps: [
        { icon: '📖', label: 'Borrowed: 3 Oct', mr: 'घेतलं: 3 ऑक्टो' },
        { icon: '➕', label: '+ 14 days', mr: '+ 14 दिवस' },
        { icon: '📅', label: 'Due: 17 Oct', mr: 'परत: 17 ऑक्टो' },
        { icon: '⏰', label: 'Returned: 20 Oct', mr: 'दिलं: 20 ऑक्टो' },
        { icon: '💰', label: '3 days late', mr: '3 दिवस उशीर' },
      ],
    },
  },
  solves: {
    dialogue: [
      { who: 'sam', mood: 'worried', text: { en: 'We promise to ship by the next day. Customers say we do not. Who is right?', mr: 'आपण दुसऱ्या दिवसापर्यंत पाठवण्याचं वचन देतो. ग्राहक म्हणतात तसं होत नाही. खरं कोण?' } },
      { who: 'rex', mood: 'neutral', text: { en: 'Both dates are in the database. Subtract them.', mr: 'दोन्ही तारखा डेटाबेसमध्ये आहेत. वजा कर.' } },
    ],
    problem: { en: 'Promises like "ships next day" or "expires in 30 days" are rules about time. Checking them on a calendar, order by order, takes days.', mr: '"दुसऱ्या दिवशी पाठवतो" किंवा "30 दिवसांत संपतं" हे वेळेबद्दलचे नियम आहेत. कॅलेंडरवर एकेक ऑर्डर तपासायला दिवस लागतात.' },
    solution: { en: 'SQL can subtract dates, add time and group by month. Testers use it to prove whether time rules are kept.', mr: 'SQL तारखा वजा करू शकतो, वेळ मिळवू शकतो आणि महिन्यानुसार group करू शकतो. वेळेचे नियम पाळले जातात का हे टेस्टर्स यानेच सिद्ध करतात.' },
  },
  lesson: [
    { en: "Write dates as 'YYYY-MM-DD', in quotes. date2 - date1 gives the number of days between them.", mr: "तारखा कोट्समध्ये 'YYYY-MM-DD' अशा लिहा. date2 - date1 म्हणजे त्यांच्यातले दिवस." },
    { en: "Add time with INTERVAL: order_date + INTERVAL '30 days'. CURRENT_DATE is today.", mr: "INTERVAL ने वेळ मिळवा: order_date + INTERVAL '30 days'. CURRENT_DATE म्हणजे आजची तारीख." },
    { en: 'EXTRACT(MONTH FROM d) returns one part as a number (10). DATE_TRUNC(\'month\', d) returns the first day of that month, so October 2026 and October 2025 stay separate.', mr: "EXTRACT(MONTH FROM d) तारखेचा एक भाग नंबर म्हणून देतो (10). DATE_TRUNC('month', d) त्या महिन्याचा पहिला दिवस देतो, म्हणून ऑक्टोबर 2026 आणि ऑक्टोबर 2025 वेगळे राहतात." },
    { en: 'These names are for Postgres. MySQL and SQL Server use DATEDIFF for the difference; the idea is the same.', mr: 'ही नावं Postgres ची आहेत. MySQL आणि SQL Server फरकासाठी DATEDIFF वापरतात; कल्पना तीच.' },
  ],
  syntax: {
    template: "SELECT end_date - start_date AS days,\n  start_date + INTERVAL '30 days',\n  EXTRACT(MONTH FROM start_date),\n  DATE_TRUNC('month', start_date)\nFROM table;",
    parts: [
      { code: 'end_date - start_date', means: { en: 'days between two dates', mr: 'दोन तारखांमधले दिवस' } },
      { code: "+ INTERVAL '30 days'", means: { en: 'move forward in time', mr: 'वेळेत पुढे जा' } },
      { code: 'EXTRACT(MONTH FROM d)', means: { en: 'one part: YEAR, MONTH, DAY, DOW (0 = Sunday)', mr: 'एक भाग: YEAR, MONTH, DAY, DOW (0 = रविवार)' } },
      { code: "DATE_TRUNC('month', d)", means: { en: 'round down to the start of the month', mr: 'महिन्याच्या सुरुवातीपर्यंत मागे जा' } },
    ],
    example: [
      { code: 'SELECT member,', note: { en: 'who borrowed it', mr: 'कोणी घेतलं' } },
      { code: '  returned_on - due_on AS days_late', note: { en: 'subtract the dates', mr: 'तारखा वजा करा' } },
      { code: 'FROM loans', note: { en: 'the library register', mr: 'ग्रंथालयाची नोंदवही' } },
      { code: 'WHERE returned_on > due_on;', note: { en: 'later than the due date', mr: 'ठरलेल्या तारखेनंतर' } },
    ],
    pitfall: { en: "If a column also stores the time, BETWEEN '2026-10-01' AND '2026-10-31' misses almost all of 31 October. Use >= '2026-10-01' AND < '2026-11-01'.", mr: "Column मध्ये वेळही असेल तर BETWEEN '2026-10-01' AND '2026-10-31' मध्ये 31 ऑक्टोबर जवळजवळ पूर्ण सुटतो. >= '2026-10-01' AND < '2026-11-01' वापरा." },
  },
  practice: {
    intro: { en: 'Check the shipping promise.', mr: 'शिपिंगचं वचन तपासा.' },
    steps: [
      {
        kind: 'sql',
        prompt: { en: 'Which orders broke the next-day promise? Show the order id and the days it took (shipped_on - order_date) where it took more than 1 day.', mr: 'कोणत्या ऑर्डर्सनी दुसऱ्या दिवसाचं वचन मोडलं? जिथे 1 पेक्षा जास्त दिवस लागले तिथला order id आणि लागलेले दिवस (shipped_on - order_date) दाखवा.' },
        starter: 'SELECT o.id, \nFROM orders o\nJOIN shipments s ON s.order_id = o.id\nWHERE ',
        expected: 'SELECT o.id, s.shipped_on - o.order_date FROM orders o JOIN shipments s ON s.order_id = o.id WHERE s.shipped_on - o.order_date > 1',
        hints: [
          { en: 'The JOIN is ready. Subtract the two dates in SELECT.', mr: 'JOIN तयार आहे. SELECT मध्ये दोन तारखा वजा करा.' },
          { en: 'WHERE cannot use the alias, so repeat the subtraction there.', mr: 'WHERE ला alias वापरता येत नाही, म्हणून वजाबाकी तिथे पुन्हा लिहा.' },
          { en: 'WHERE s.shipped_on - o.order_date > _', mr: 'WHERE s.shipped_on - o.order_date > _' },
          { en: 'SELECT o.id, s.shipped_on - o.order_date AS days FROM orders o JOIN shipments s ON s.order_id = o.id WHERE s.shipped_on - o.order_date > 1;', mr: 'SELECT o.id, s.shipped_on - o.order_date AS days FROM orders o JOIN shipments s ON s.order_id = o.id WHERE s.shipped_on - o.order_date > 1;' },
        ],
        successLine: { en: '122 of 259 shipments were late. The customers were right.', mr: '259 पैकी 122 शिपमेंट्स उशिरा. ग्राहकांचं बरोबर होतं.' },
      },
      {
        kind: 'sql',
        prompt: { en: 'Show the month number each customer joined in (use EXTRACT) and how many joined in that month.', mr: 'ग्राहक कोणत्या महिन्यात जोडले गेले (EXTRACT वापरा) तो महिन्याचा नंबर आणि त्या महिन्यात किती जोडले गेले ते दाखवा.' },
        expected: 'SELECT EXTRACT(MONTH FROM joined_on), COUNT(*) FROM customers GROUP BY EXTRACT(MONTH FROM joined_on)',
        hints: [
          { en: 'The date column is joined_on in customers.', mr: 'तारखेचा column: customers मधला joined_on.' },
          { en: 'Take the month, then make one pile per month.', mr: 'महिना काढा, मग प्रत्येक महिन्याचा ढीग करा.' },
          { en: 'SELECT EXTRACT(MONTH FROM ____), COUNT(*) FROM customers GROUP BY 1', mr: 'SELECT EXTRACT(MONTH FROM ____), COUNT(*) FROM customers GROUP BY 1' },
          { en: 'SELECT EXTRACT(MONTH FROM joined_on) AS month, COUNT(*) FROM customers GROUP BY 1;', mr: 'SELECT EXTRACT(MONTH FROM joined_on) AS month, COUNT(*) FROM customers GROUP BY 1;' },
        ],
        successLine: { en: 'Only January, April and July, 20 each. Real customers do not join in such a neat pattern: this looks like test data.', mr: 'फक्त जानेवारी, एप्रिल आणि जुलै, प्रत्येकी 20. खरे ग्राहक इतक्या नीट पॅटर्नमध्ये येत नाहीत: हा टेस्ट डेटा वाटतो.' },
      },
    ],
  },
  exam: [
    {
      q: { en: "What is DATE '2026-10-20' - DATE '2026-10-17'?", mr: "DATE '2026-10-20' - DATE '2026-10-17' किती?" },
      options: ['3', '-3', "'2026-10-03'", { en: 'An error', mr: 'एरर' }],
      answer: 0,
      explain: { en: 'Subtracting two dates gives the number of days.', mr: 'दोन तारखा वजा केल्या की दिवसांची संख्या मिळते.' },
    },
    {
      q: { en: 'A coupon is valid for 30 days from issued_on. Which gives its end date?', mr: 'कूपन issued_on पासून 30 दिवस चालतं. त्याची शेवटची तारीख कोणती देते?' },
      options: ["issued_on + INTERVAL '30 days'", "issued_on - INTERVAL '30 days'", 'EXTRACT(DAY FROM issued_on)', "DATE_TRUNC('month', issued_on)"],
      answer: 0,
      explain: { en: 'Adding an interval moves the date forward.', mr: 'Interval मिळवला की तारीख पुढे जाते.' },
    },
    {
      q: { en: 'A sales report covers 2025 and 2026. Why is DATE_TRUNC safer than EXTRACT(MONTH ...) for monthly totals?', mr: 'विक्री रिपोर्टमध्ये 2025 आणि 2026 दोन्ही आहेत. मासिक बेरजेसाठी EXTRACT(MONTH ...) पेक्षा DATE_TRUNC सुरक्षित का?' },
      options: [
        { en: 'It is faster', mr: 'तो वेगवान आहे' },
        { en: 'EXTRACT mixes October 2025 and October 2026 into one pile', mr: 'EXTRACT ऑक्टोबर 2025 आणि ऑक्टोबर 2026 एकाच ढिगात टाकतो' },
        { en: 'EXTRACT does not work with GROUP BY', mr: 'EXTRACT, GROUP BY सोबत चालत नाही' },
        { en: 'There is no difference', mr: 'काहीच फरक नाही' },
      ],
      answer: 1,
      explain: { en: 'EXTRACT gives only 10. DATE_TRUNC keeps the year.', mr: 'EXTRACT फक्त 10 देतो. DATE_TRUNC वर्षही ठेवतो.' },
    },
    {
      q: { en: 'created_at stores date AND time. Which finds every row from October 2026?', mr: 'created_at मध्ये तारीख आणि वेळ दोन्ही आहेत. ऑक्टोबर 2026 ची प्रत्येक row कोणतं शोधतं?' },
      options: [
        "created_at BETWEEN '2026-10-01' AND '2026-10-31'",
        "created_at >= '2026-10-01' AND created_at < '2026-11-01'",
        "created_at = '2026-10'",
        "created_at > '2026-10-01' AND created_at < '2026-10-31'",
      ],
      answer: 1,
      explain: { en: "'2026-10-31' means midnight at the START of the 31st, so BETWEEN loses that day.", mr: "'2026-10-31' म्हणजे 31 तारखेच्या सुरुवातीची मध्यरात्र, म्हणून BETWEEN मध्ये तो दिवस सुटतो." },
    },
  ],
  recap: { line: { en: 'Subtract dates for days, add INTERVAL to move, EXTRACT or DATE_TRUNC to group.', mr: 'दिवसांसाठी तारखा वजा करा, पुढे जायला INTERVAL मिळवा, group करायला EXTRACT किंवा DATE_TRUNC.' }, icon: '📅' },
}

// ───────────────────────── 2.7 More joins
export const moreJoinsLesson: Lesson = {
  id: 'b2-10',
  code: '2.7',
  level: 'intermediate',
  title: { en: 'Joining the Whole Family', mr: 'संपूर्ण कुटुंब जोडणं' },
  skill: 'Multi-table, FULL & self joins',
  realLife: {
    place: 'school',
    title: { en: 'Two registers that do not agree', mr: 'न जुळणाऱ्या दोन नोंदवह्या' },
    story: {
      en: 'The school has a fee register and an attendance register. Some children are in both. Some paid but never came. Some attend but never paid. To find every problem, the clerk needs all three groups, not only the children in both books.',
      mr: 'शाळेत फीची नोंदवही आणि हजेरीची नोंदवही आहे. काही मुलं दोन्हीत आहेत. काहींनी फी भरली पण आली नाहीत. काही येतात पण फी भरली नाही. प्रत्येक समस्या शोधायला कारकुनाला तिन्ही गट हवेत, फक्त दोन्ही वह्यांतली मुलं नव्हे.',
    },
    scene: {
      type: 'group',
      groups: [
        { icon: '💰', label: 'Only in fees', mr: 'फक्त फीमध्ये' },
        { icon: '🤝', label: 'In both', mr: 'दोन्हीत' },
        { icon: '🙋', label: 'Only in attendance', mr: 'फक्त हजेरीत' },
      ],
      items: [1, 0, 2, 1, 2, 0].map((group) => ({ icon: '🧒', group })),
      note: { en: 'INNER JOIN keeps only the middle pile. FULL JOIN keeps all three.', mr: 'INNER JOIN फक्त मधला ढीग ठेवतो. FULL JOIN तिन्ही ठेवतो.' },
    },
  },
  solves: {
    dialogue: [
      { who: 'sam', mood: 'worried', text: { en: 'A customer says order 1018 is wrong. I need their name and every product in it on one page.', mr: 'एक ग्राहक म्हणतो ऑर्डर 1018 चुकीची आहे. मला त्यांचं नाव आणि त्यातला प्रत्येक product एकाच पानावर हवा.' } },
      { who: 'theo', mood: 'neutral', text: { en: 'That lives in four tables. And I want to compare the partner feed with our customers, in both directions.', mr: 'ते चार टेबल्समध्ये आहे. आणि मला पार्टनर फीड आपल्या ग्राहकांशी दोन्ही बाजूंनी तुलना करायचीय.' } },
    ],
    problem: { en: 'Real questions rarely fit in two tables, and INNER or LEFT JOIN alone cannot show what is missing on both sides.', mr: 'खरे प्रश्न क्वचितच दोन टेबल्समध्ये बसतात, आणि फक्त INNER किंवा LEFT JOIN दोन्ही बाजूंचं गायब दाखवू शकत नाही.' },
    solution: { en: 'Chain several JOINs to walk from table to table. FULL JOIN shows gaps on both sides. A self join compares rows of the same table.', mr: 'एका टेबलमधून दुसऱ्यात जायला अनेक JOIN एकापुढे एक लावा. FULL JOIN दोन्ही बाजूंच्या फटी दाखवतो. Self join एकाच टेबलच्या rows ची तुलना करतो.' },
  },
  lesson: [
    { en: 'Many tables: write one JOIN ... ON for each extra table. orders → order_items → products needs two JOINs.', mr: 'अनेक टेबल्स: प्रत्येक जास्तीच्या टेबलसाठी एक JOIN ... ON लिहा. orders → order_items → products साठी दोन JOIN.' },
    { en: 'RIGHT JOIN keeps every row of the second table. It is a LEFT JOIN with the tables swapped, so most teams just use LEFT.', mr: 'RIGHT JOIN दुसऱ्या टेबलची प्रत्येक row ठेवतो. तो टेबल्सची अदलाबदल केलेला LEFT JOIN च आहे, म्हणून बहुतेक टीम्स LEFT च वापरतात.' },
    { en: 'FULL JOIN keeps every row of both tables. Missing partners are NULL on either side: perfect for comparing two systems.', mr: 'FULL JOIN दोन्ही टेबल्सच्या सगळ्या rows ठेवतो. जोडीदार नसेल तर त्या बाजूला NULL: दोन सिस्टम्सची तुलना करायला उत्तम.' },
    { en: 'Self join: use one table twice with two nicknames, for example customers a and customers b, to find rows that share a value.', mr: 'Self join: एकच टेबल दोन टोपणनावांनी दोनदा वापरा, उदा. customers a आणि customers b, म्हणजे एकच व्हॅल्यू असलेल्या rows सापडतात.' },
  ],
  syntax: {
    template: 'SELECT ...\nFROM a\nJOIN b ON b.a_id = a.id\nJOIN c ON c.id = b.c_id;\n\nSELECT ...\nFROM a\nFULL JOIN b ON b.a_id = a.id\nWHERE a.id IS NULL OR b.id IS NULL;\n\nSELECT x.id, y.id\nFROM t x\nJOIN t y ON y.col = x.col AND x.id < y.id;',
    parts: [
      { code: 'JOIN ... JOIN ...', means: { en: 'walk from table to table, one ON each', mr: 'एका टेबलमधून दुसऱ्यात जा, प्रत्येकाला एक ON' } },
      { code: 'FULL JOIN', means: { en: 'keep unmatched rows from both sides', mr: 'दोन्ही बाजूंच्या न जुळलेल्या rows ठेवा' } },
      { code: 'FROM t x JOIN t y', means: { en: 'the same table under two nicknames', mr: 'एकच टेबल दोन टोपणनावांनी' } },
      { code: 'x.id < y.id', means: { en: 'show each pair once, and never a row with itself', mr: 'प्रत्येक जोडी एकदाच, आणि row स्वतःशीच जुळू नये' } },
    ],
    example: [
      { code: 'SELECT f.child, a.child', note: { en: 'the name from each register', mr: 'प्रत्येक वहीतलं नाव' } },
      { code: 'FROM fees f', note: { en: 'first register', mr: 'पहिली वही' } },
      { code: 'FULL JOIN attendance a ON a.child = f.child', note: { en: 'keep everyone from both', mr: 'दोन्हीतले सगळे ठेवा' } },
      { code: 'WHERE f.child IS NULL', note: { en: 'attends but never paid', mr: 'येतं पण फी भरली नाही' } },
      { code: '   OR a.child IS NULL;', note: { en: 'paid but never came', mr: 'फी भरली पण आलं नाही' } },
    ],
    pitfall: { en: 'Each JOIN to a "many" table multiplies rows. An order with 3 items appears 3 times, so SUM(o.total) would count it 3 times.', mr: '"अनेक" rows असलेल्या टेबलशी JOIN केला की rows वाढतात. 3 वस्तू असलेली ऑर्डर 3 वेळा येते, म्हणून SUM(o.total) ती 3 वेळा मोजेल.' },
  },
  practice: {
    intro: { en: 'More tables, more answers.', mr: 'जास्त टेबल्स, जास्त उत्तरं.' },
    steps: [
      {
        kind: 'sql',
        prompt: { en: 'For order 1018, show the customer name, each product name and the qty.', mr: 'ऑर्डर 1018 साठी ग्राहकाचं name, प्रत्येक product चं name आणि qty दाखवा.' },
        starter: 'SELECT c.name, p.name, i.qty\nFROM orders o\nJOIN customers c ON c.id = o.customer_id\nJOIN order_items i ON \nJOIN products p ON \nWHERE o.id = 1018',
        expected: 'SELECT c.name, p.name, i.qty FROM orders o JOIN customers c ON c.id = o.customer_id JOIN order_items i ON i.order_id = o.id JOIN products p ON p.id = i.product_id WHERE o.id = 1018',
        hints: [
          { en: 'Two ON rules are missing. Open order_items in the table list and look for ids.', mr: 'दोन ON नियम राहिलेत. टेबल यादीत order_items उघडा आणि ids शोधा.' },
          { en: 'order_items has order_id (points to orders) and product_id (points to products).', mr: 'order_items मध्ये order_id (orders कडे) आणि product_id (products कडे) आहेत.' },
          { en: 'ON i.order_id = o.id ... ON p.id = i.product_id', mr: 'ON i.order_id = o.id ... ON p.id = i.product_id' },
          { en: 'SELECT c.name, p.name, i.qty FROM orders o JOIN customers c ON c.id = o.customer_id JOIN order_items i ON i.order_id = o.id JOIN products p ON p.id = i.product_id WHERE o.id = 1018;', mr: 'SELECT c.name, p.name, i.qty FROM orders o JOIN customers c ON c.id = o.customer_id JOIN order_items i ON i.order_id = o.id JOIN products p ON p.id = i.product_id WHERE o.id = 1018;' },
        ],
        successLine: { en: 'Mia Fernandes: 2 yoga mats and 1 watering can. Four tables, one page.', mr: 'Mia Fernandes: 2 yoga mats आणि 1 watering can. चार टेबल्स, एक पान.' },
      },
      {
        kind: 'sql',
        prompt: { en: 'Compare customers with the partner feed in both directions. Show c.id and s.feed_id for every row that has no partner on the other side.', mr: 'ग्राहक आणि पार्टनर फीड यांची दोन्ही बाजूंनी तुलना करा. दुसऱ्या बाजूला जोडीदार नसलेल्या प्रत्येक row साठी c.id आणि s.feed_id दाखवा.' },
        starter: 'SELECT c.id, s.feed_id\nFROM customers c\nJOIN staging_orders s ON s.customer_id = c.id\n',
        expected: 'SELECT c.id, s.feed_id FROM customers c FULL JOIN staging_orders s ON s.customer_id = c.id WHERE c.id IS NULL OR s.feed_id IS NULL',
        hints: [
          { en: 'A plain JOIN drops exactly the rows you want. Which join keeps both sides?', mr: 'साधा JOIN नेमक्या हव्या त्याच rows टाकून देतो. दोन्ही बाजू कोणता join ठेवतो?' },
          { en: 'FULL JOIN, then keep rows where either side is NULL.', mr: 'FULL JOIN, मग कोणतीही एक बाजू NULL असलेल्या rows ठेवा.' },
          { en: 'WHERE c.id IS NULL OR s.feed_id IS ____', mr: 'WHERE c.id IS NULL OR s.feed_id IS ____' },
          { en: 'SELECT c.id, s.feed_id FROM customers c FULL JOIN staging_orders s ON s.customer_id = c.id WHERE c.id IS NULL OR s.feed_id IS NULL;', mr: 'SELECT c.id, s.feed_id FROM customers c FULL JOIN staging_orders s ON s.customer_id = c.id WHERE c.id IS NULL OR s.feed_id IS NULL;' },
        ],
        successLine: { en: '23 customers have no partner order, which is fine. But 3 feed rows belong to nobody we know...', mr: '23 ग्राहकांची पार्टनर ऑर्डर नाही, ते ठीक आहे. पण फीडमधल्या 3 rows आपल्याला माहीत नसलेल्या ग्राहकांच्या आहेत...' },
      },
      {
        kind: 'sql',
        prompt: { en: 'Find pairs of customers who share the same email. Show both ids, each pair only once.', mr: 'एकच email असलेल्या ग्राहकांच्या जोड्या शोधा. दोन्ही ids दाखवा, प्रत्येक जोडी एकदाच.' },
        starter: 'SELECT a.id, b.id\nFROM customers a\nJOIN customers b ON ',
        expected: 'SELECT a.id, b.id FROM customers a JOIN customers b ON b.email = a.email AND a.id < b.id',
        hints: [
          { en: 'The same table twice: a and b. What must be equal?', mr: 'एकच टेबल दोनदा: a आणि b. काय समान हवं?' },
          { en: 'Every customer also matches themselves. Add a rule on the ids to stop that.', mr: 'प्रत्येक ग्राहक स्वतःशीही जुळतो. ते थांबवायला ids वर नियम जोडा.' },
          { en: 'ON b.email = a.email AND a.id < ____', mr: 'ON b.email = a.email AND a.id < ____' },
          { en: 'SELECT a.id, b.id FROM customers a JOIN customers b ON b.email = a.email AND a.id < b.id;', mr: 'SELECT a.id, b.id FROM customers a JOIN customers b ON b.email = a.email AND a.id < b.id;' },
        ],
        successLine: { en: 'Three pairs. Two people, one inbox: remember this for the next lesson.', mr: 'तीन जोड्या. दोन व्यक्ती, एकच इनबॉक्स: पुढच्या धड्यासाठी लक्षात ठेव.' },
      },
    ],
  },
  exam: [
    {
      q: { en: 'You compare an old system with a new one and want what is missing on EITHER side. Which join?', mr: 'जुन्या आणि नवीन सिस्टमची तुलना करताय आणि कोणत्याही बाजूला गायब असलेलं हवंय. कोणता join?' },
      options: ['INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'FULL JOIN'],
      answer: 3,
      explain: { en: 'FULL JOIN keeps unmatched rows from both tables.', mr: 'FULL JOIN दोन्ही टेबल्सच्या न जुळलेल्या rows ठेवतो.' },
    },
    {
      q: { en: 'How many JOINs connect 4 tables?', mr: '4 टेबल्स जोडायला किती JOIN लागतात?' },
      options: ['1', '2', '3', '4'],
      answer: 2,
      explain: { en: 'The first table is in FROM. Each of the other three needs a JOIN.', mr: 'पहिलं टेबल FROM मध्ये. बाकी तिघांना प्रत्येकी एक JOIN.' },
    },
    {
      q: { en: 'In a self join for duplicates, why write a.id < b.id?', mr: 'डुप्लिकेटसाठीच्या self join मध्ये a.id < b.id का लिहायचं?' },
      options: [
        { en: 'To sort the rows', mr: 'rows क्रमाने लावायला' },
        { en: 'To avoid matching a row with itself and showing each pair twice', mr: 'row स्वतःशी जुळू नये आणि जोडी दोनदा दिसू नये म्हणून' },
        { en: 'To make it faster', mr: 'वेग वाढवायला' },
        { en: 'Because ids must be numbers', mr: 'कारण ids नंबरच असावे लागतात' },
      ],
      answer: 1,
      explain: { en: 'Without it you get 27-27, 27-57 and 57-27.', mr: 'त्याशिवाय 27-27, 27-57 आणि 57-27 असं सगळं येतं.' },
    },
    {
      q: { en: 'An order of 500 has 2 items. You join orders with order_items and run SUM(o.total). What do you get for this order?', mr: '500 च्या ऑर्डरमध्ये 2 वस्तू आहेत. orders आणि order_items जोडून SUM(o.total) चालवलं. या ऑर्डरसाठी काय येईल?' },
      options: ['250', '500', '1000', { en: 'An error', mr: 'एरर' }],
      answer: 2,
      explain: { en: 'The join repeats the order once per item, so the total is counted twice. A very common report bug.', mr: 'Join मुळे ऑर्डर प्रत्येक वस्तूसाठी पुन्हा येते, म्हणून total दोनदा मोजलं जातं. रिपोर्टमधला हा नेहमीचा बग.' },
    },
  ],
  recap: { line: { en: 'Chain JOINs for many tables. FULL JOIN shows gaps on both sides. A self join compares a table with itself.', mr: 'अनेक टेबल्ससाठी JOIN एकापुढे एक. FULL JOIN दोन्ही बाजूंच्या फटी दाखवतो. Self join टेबलची स्वतःशी तुलना करतो.' }, icon: '👨‍👩‍👧‍👦' },
}

// ───────────────────────── 2.9 CREATE TABLE, ALTER, views
export const blueprintLesson: Lesson = {
  id: 'b2-11',
  code: '2.9',
  level: 'intermediate',
  title: { en: 'Reading the Blueprint', mr: 'नकाशा वाचणं' },
  skill: 'CREATE TABLE, ALTER & views',
  realLife: {
    place: 'office',
    title: { en: 'Designing an admission form', mr: 'प्रवेश अर्ज तयार करणं' },
    story: {
      en: 'Before a school can collect admissions, someone designs the form: a box for the name (must be filled), a box for the birth date (dates only), a box for marks (0 to 100). A good form stops mistakes before they happen. A careless form accepts "abc" as a birth date.',
      mr: 'प्रवेश सुरू होण्याआधी कोणीतरी अर्ज तयार करतं: नावाची चौकट (भरलीच पाहिजे), जन्मतारखेची चौकट (फक्त तारीख), गुणांची चौकट (0 ते 100). चांगला अर्ज चूक होण्याआधीच थांबवतो. निष्काळजी अर्ज जन्मतारीख म्हणून "abc" सुद्धा स्वीकारतो.',
    },
    scene: {
      type: 'steps',
      steps: [
        { icon: '📐', label: 'Design the form', mr: 'अर्ज तयार करा' },
        { icon: '🔒', label: 'Set the rules', mr: 'नियम ठरवा' },
        { icon: '✍️', label: 'People fill it in', mr: 'लोक भरतात' },
        { icon: '✅', label: 'Only good data gets in', mr: 'फक्त योग्य डेटा आत' },
      ],
    },
  },
  solves: {
    dialogue: [
      { who: 'theo', mood: 'happy', text: { en: 'I am adding a coupons table. Here is my CREATE TABLE script. Can QA look at it before release?', mr: 'मी coupons टेबल जोडतोय. ही माझी CREATE TABLE script. रिलीजआधी QA पाहील का?' } },
      { who: 'rex', mood: 'smug', text: { en: 'Testers do not read table scripts.', mr: 'टेस्टर्स टेबलच्या scripts वाचत नाहीत.' } },
      { who: 'meera', mood: 'neutral', text: { en: 'Good ones do. The cheapest bug is the one you find in the blueprint, {name}.', mr: 'चांगले वाचतात. नकाशातच सापडलेला बग सर्वात स्वस्त, {name}.' } },
    ],
    problem: { en: 'If a table is designed without rules, bad data gets in from day one. Finding it later costs far more.', mr: 'नियमांशिवाय टेबल बनवलं तर पहिल्या दिवसापासून वाईट डेटा आत येतो. नंतर तो शोधणं खूप महाग पडतं.' },
    solution: { en: 'A tester who can read CREATE TABLE checks column types, required fields and limits before any data exists.', mr: 'CREATE TABLE वाचता येणारा टेस्टर डेटा येण्याआधीच column types, आवश्यक columns आणि मर्यादा तपासतो.' },
  },
  lesson: [
    { en: 'CREATE TABLE lists each column with a type: INTEGER (whole number), NUMERIC(10,2) (money), TEXT, DATE, TIMESTAMP (date + time), BOOLEAN (true/false). The constraints from the last lesson go after the type.', mr: 'CREATE TABLE मध्ये प्रत्येक column आणि त्याचा type असतो: INTEGER (पूर्णांक), NUMERIC(10,2) (पैसे), TEXT, DATE, TIMESTAMP (तारीख + वेळ), BOOLEAN (true/false). मागच्या धड्यातले constraints type नंतर येतात.' },
    { en: 'ALTER TABLE changes a table that already exists, for example by adding a column. DROP TABLE deletes the table and all its data; TRUNCATE empties it but keeps the table.', mr: 'ALTER TABLE आधीच असलेलं टेबल बदलतो, उदा. नवीन column जोडणं. DROP TABLE टेबल आणि सगळा डेटा काढून टाकतो; TRUNCATE टेबल रिकामं करतो पण टेबल ठेवतो.' },
    { en: 'A VIEW is a saved SELECT with a name. You query it like a table, and it always shows the latest data.', mr: 'VIEW म्हणजे नाव देऊन साठवलेला SELECT. त्यावर टेबलसारखीच क्वेरी करता येते, आणि तो नेहमी ताजा डेटा दाखवतो.' },
    { en: 'information_schema.columns is a built-in list of every column in the database. Use it to compare the real table with the design document.', mr: 'information_schema.columns ही डेटाबेसमधल्या प्रत्येक column ची तयार यादी आहे. खरं टेबल आणि design document यांची तुलना करायला ती वापरा.' },
  ],
  syntax: {
    template: 'CREATE TABLE t (\n  id INTEGER PRIMARY KEY,\n  col TYPE NOT NULL,\n  amount NUMERIC(10,2) CHECK (amount > 0)\n);\n\nALTER TABLE t ADD COLUMN note TEXT;\n\nCREATE VIEW v AS\nSELECT ... FROM t WHERE ...;',
    parts: [
      { code: 'col TYPE', means: { en: 'the column name and what kind of value it holds', mr: 'column चं नाव आणि त्यात कोणत्या प्रकारची व्हॅल्यू' } },
      { code: 'NOT NULL / CHECK', means: { en: 'rules the database enforces on every row', mr: 'डेटाबेस प्रत्येक row वर पाळायला लावतो ते नियम' } },
      { code: 'ALTER TABLE', means: { en: 'change an existing table', mr: 'आधीचं टेबल बदला' } },
      { code: 'CREATE VIEW', means: { en: 'save a query under a name', mr: 'क्वेरी नावाने साठवा' } },
    ],
    example: [
      { code: 'CREATE TABLE admissions (', note: { en: 'a new, empty form', mr: 'नवीन, रिकामा अर्ज' } },
      { code: '  id INTEGER PRIMARY KEY,', note: { en: 'unique form number', mr: 'अर्जाचा युनिक नंबर' } },
      { code: '  child TEXT NOT NULL,', note: { en: 'the name must be filled', mr: 'नाव भरलंच पाहिजे' } },
      { code: '  born_on DATE NOT NULL,', note: { en: '"abc" is refused', mr: '"abc" नाकारलं जातं' } },
      { code: '  marks INTEGER CHECK (marks BETWEEN 0 AND 100)', note: { en: 'both limits are set', mr: 'दोन्ही मर्यादा ठरवल्या' } },
      { code: ');', note: { en: 'the table is ready', mr: 'टेबल तयार' } },
    ],
    pitfall: { en: 'A CHECK lets NULL through. If the value is required, you need NOT NULL as well.', mr: 'CHECK, NULL ला आत सोडतो. व्हॅल्यू आवश्यक असेल तर NOT NULL सुद्धा हवं.' },
  },
  practice: {
    intro: { en: 'Inspect the blueprints. Any table you create here is undone after each run.', mr: 'नकाशे तपासा. इथे बनवलेलं टेबल प्रत्येक Run नंतर काढून टाकलं जातं.' },
    steps: [
      {
        kind: 'sql',
        prompt: { en: "Read a real blueprint. From information_schema.columns, show the column_name and data_type of the table 'staging_orders'.", mr: "खरा नकाशा वाचा. information_schema.columns मधून 'staging_orders' टेबलचे column_name आणि data_type दाखवा." },
        starter: 'SELECT column_name, data_type\nFROM information_schema.columns\nWHERE table_name = ',
        expected: "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'staging_orders'",
        hints: [
          { en: 'It is a normal SELECT. Only the table name is missing.', mr: 'हा साधा SELECT आहे. फक्त टेबलचं नाव राहिलंय.' },
          { en: 'The table name is text here, so it needs quotes.', mr: 'इथे टेबलचं नाव टेक्स्ट आहे, म्हणून कोट्स हवेत.' },
          { en: "WHERE table_name = '____'", mr: "WHERE table_name = '____'" },
          { en: "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'staging_orders';", mr: "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'staging_orders';" },
        ],
      },
      {
        kind: 'sql',
        prompt: { en: "Which columns of 'customers' are allowed to be empty? Show the column_name where is_nullable is 'YES'.", mr: "'customers' चे कोणते columns रिकामे असू शकतात? जिथे is_nullable 'YES' आहे ते column_name दाखवा." },
        expected: "SELECT column_name FROM information_schema.columns WHERE table_name = 'customers' AND is_nullable = 'YES'",
        hints: [
          { en: 'Same built-in list, with two rules this time.', mr: 'तीच तयार यादी, या वेळी दोन नियम.' },
          { en: "table_name = 'customers' AND is_nullable = 'YES'", mr: "table_name = 'customers' AND is_nullable = 'YES'" },
          { en: "SELECT column_name FROM information_schema.columns WHERE table_name = '____' AND is_nullable = '____'", mr: "SELECT column_name FROM information_schema.columns WHERE table_name = '____' AND is_nullable = '____'" },
          { en: "SELECT column_name FROM information_schema.columns WHERE table_name = 'customers' AND is_nullable = 'YES';", mr: "SELECT column_name FROM information_schema.columns WHERE table_name = 'customers' AND is_nullable = 'YES';" },
        ],
        successLine: { en: 'email can be empty? Then who gets the order confirmation? A good question for the design review.', mr: 'email रिकामा चालतो? मग ऑर्डरची पावती कोणाला जाणार? Design review साठी चांगला प्रश्न.' },
      },
      {
        kind: 'choice',
        prompt: { en: "Review Theo's coupons table. discount_percent is the percentage taken off the bill. Which bad coupon would this table accept?", mr: 'थिओचं coupons टेबल तपासा. discount_percent म्हणजे बिलावर मिळणारी टक्के सूट. हे टेबल कोणतं चुकीचं कूपन स्वीकारेल?' },
        sandbox: true,
        sandboxStarter: 'CREATE TABLE coupons (\n  code TEXT PRIMARY KEY,\n  discount_percent INTEGER NOT NULL CHECK (discount_percent > 0),\n  expires_on DATE NOT NULL\n)',
        options: [
          { en: 'A coupon with no code', mr: 'code नसलेलं कूपन' },
          { en: 'A coupon with a 500% discount', mr: '500% सूट असलेलं कूपन' },
          { en: 'A coupon with a -10% discount', mr: '-10% सूट असलेलं कूपन' },
          { en: 'A coupon with no expiry date', mr: 'शेवटची तारीख नसलेलं कूपन' },
        ],
        correct: [1],
        explain: { en: 'The CHECK has a lower limit but no upper limit. It should be CHECK (discount_percent BETWEEN 1 AND 100).', mr: 'CHECK मध्ये खालची मर्यादा आहे पण वरची नाही. ते CHECK (discount_percent BETWEEN 1 AND 100) असायला हवं.' },
        hints: [
          { en: 'Go option by option: which rule in the script would refuse it?', mr: 'एकेक पर्याय पाहा: script मधला कोणता नियम तो नाकारेल?' },
          { en: 'Remember your first day: test both edges.', mr: 'पहिला दिवस आठवा: दोन्ही सीमा तपासा.' },
        ],
        successLine: { en: 'Theo fixes one line, before a single coupon exists. Rex says nothing.', mr: 'एकही कूपन बनण्याआधी थिओ एक ओळ दुरुस्त करतो. रेक्स काहीच बोलत नाही.' },
      },
    ],
  },
  exam: [
    {
      q: { en: 'Which type is right for a price like 649.50?', mr: '649.50 सारख्या किमतीसाठी योग्य type कोणता?' },
      options: ['INTEGER', 'NUMERIC(10,2)', 'BOOLEAN', 'DATE'],
      answer: 1,
      explain: { en: 'NUMERIC(10,2) keeps exactly two decimals. INTEGER would lose the 50 paise.', mr: 'NUMERIC(10,2) नेमके दोन दशांश ठेवतो. INTEGER मध्ये 50 पैसे हरवतील.' },
    },
    {
      q: { en: 'What is a VIEW?', mr: 'VIEW म्हणजे काय?' },
      options: [
        { en: 'A backup copy of a table', mr: 'टेबलची बॅकअप कॉपी' },
        { en: 'A saved SELECT that you can query like a table', mr: 'टेबलसारखा वापरता येणारा, साठवलेला SELECT' },
        { en: 'A screenshot of the data', mr: 'डेटाचा स्क्रीनशॉट' },
        { en: 'A type of index', mr: 'एक प्रकारचा index' },
      ],
      answer: 1,
      explain: { en: 'A normal view stores no data of its own, so it always shows the latest rows.', mr: 'साध्या view मध्ये स्वतःचा डेटा नसतो, म्हणून तो नेहमी ताज्या rows दाखवतो.' },
    },
    {
      q: { en: 'Which command removes the table itself, not only its rows?', mr: 'फक्त rows नाही, तर टेबलच काढून टाकणारी कमांड कोणती?' },
      options: ['DELETE FROM coupons', 'TRUNCATE coupons', 'DROP TABLE coupons', 'ALTER TABLE coupons'],
      answer: 2,
      explain: { en: 'DELETE and TRUNCATE remove rows. DROP removes the table and its data.', mr: 'DELETE आणि TRUNCATE rows काढतात. DROP टेबल आणि डेटा दोन्ही काढतो.' },
    },
    {
      q: { en: 'quantity INTEGER CHECK (quantity > 0). Which bad value still gets in?', mr: 'quantity INTEGER CHECK (quantity > 0). कोणती चुकीची व्हॅल्यू तरीही आत जाते?' },
      options: ['0', '-5', 'NULL', "'abc'"],
      answer: 2,
      explain: { en: 'A CHECK does not stop NULL. Add NOT NULL.', mr: 'CHECK, NULL ला थांबवत नाही. NOT NULL जोडा.' },
    },
  ],
  recap: { line: { en: 'CREATE TABLE is the blueprint: read its types, NOT NULL and CHECK rules before any data arrives.', mr: 'CREATE TABLE म्हणजे नकाशा: डेटा येण्याआधी त्यातले types, NOT NULL आणि CHECK नियम वाचा.' }, icon: '📐' },
}
