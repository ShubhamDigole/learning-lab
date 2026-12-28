import type { HuntPart, Lesson, T } from './types.ts'

// Testing basics at FunFrontier, the theme park from the prologue. No code: test cases, classes,
// decision tables, regression, bug reports, severity, and a boss release check.

const t = (en: string, mr: string): T => ({ en, mr })

/** The booking page the learner hunts bugs on. Parts with `bug` are wrong according to the spec. */
const ticketPage: HuntPart[] = [
  { kind: 'heading', text: 'FunFrontier: book your day' },
  { kind: 'field', label: 'Visit date', text: '31 February 2027', bug: t('31 February does not exist. The page must refuse impossible dates.', '31 फेब्रुवारी अस्तित्वातच नाही. अशक्य तारखा page ने नाकारायला हव्यात.') },
  { kind: 'field', label: 'Adults (₹800 each)', text: '2' },
  { kind: 'field', label: 'Children (₹500 each)', text: '1' },
  { kind: 'price', label: 'Tickets', text: '₹2,100' },
  { kind: 'price', label: 'Booking fee', text: '₹50' },
  { kind: 'price', label: 'Total', text: '₹2,050', bug: t('₹2,100 + ₹50 is ₹2,150. The page took the fee away instead of adding it.', '₹2,100 + ₹50 म्हणजे ₹2,150. page ने fee मिळवण्याऐवजी वजा केली.') },
  { kind: 'note', text: 'Children under 3 enter free.' },
  { kind: 'button', text: 'Pay now' },
  { kind: 'link', text: 'Cancelation policy', bug: t('Spelling: it should be "Cancellation". Small, but customers see it.', 'स्पेलिंग: "Cancellation" हवं. छोटं आहे, पण ग्राहकांना दिसतं.') },
]

const openingPage: HuntPart[] = [
  { kind: 'heading', text: 'Your booking is confirmed' },
  { kind: 'note', text: 'Thank you, null!', bug: t('"null" is an empty name leaking onto the page. The visitor\'s name must appear.', '"null" म्हणजे रिकामं नाव page वर आलंय. पाहुण्याचं नाव दिसायला हवं.') },
  { kind: 'field', label: 'Booking number', text: 'FF-20418' },
  { kind: 'field', label: 'Visit date', text: '26 January 2027' },
  { kind: 'field', label: 'Gate opens', text: '10:00 PM', bug: t('The spec says the park opens at 10:00 AM. At 10 PM it is closed.', 'spec नुसार पार्क सकाळी 10:00 ला उघडतं. रात्री 10 ला ते बंद असतं.') },
  { kind: 'field', label: 'Visitors', text: '2 adults, 1 child' },
  { kind: 'price', label: 'Paid', text: '₹2,150' },
  { kind: 'field', label: 'Card', text: '4111 1111 1111 1111', bug: t('A full card number must never be shown. Only the last 4 digits. This is a security bug.', 'पूर्ण कार्ड नंबर कधीच दाखवायचा नाही. फक्त शेवटचे 4 अंक. हा security bug आहे.') },
  { kind: 'button', text: 'Download ticket' },
  { kind: 'link', text: 'Contact us' },
]

export const basicsLessons: Lesson[] = [
  // ───────────────────────── T.1 Test cases
  {
    id: 'tb1-1',
    code: 'T.1',
    level: 'basic',
    title: t('Writing a Test Anyone Can Repeat', 'कोणीही पुन्हा करू शकेल अशी टेस्ट लिहिणं'),
    skill: 'Test cases',
    syntaxPlain: true,
    realLife: {
      place: 'kitchen',
      title: t("Aaji's recipe card", 'आजीचं रेसिपी कार्ड'),
      story: t(
        'Aaji cooks by feel, so nobody else can make her modak. One day she writes a card: what you need, what to do step by step, and how it should look at the end. Now anyone can make it, and anyone can say whether it came out right.',
        'आजी अंदाजाने स्वयंपाक करते, म्हणून तिचे मोदक दुसऱ्या कोणाला जमत नाहीत. एक दिवस ती कार्ड लिहिते: काय लागेल, एकेक पायरी काय करायची, आणि शेवटी कसं दिसायला हवं. आता कोणीही ते बनवू शकतं, आणि बरोबर झालं की नाही हे सांगू शकतं.',
      ),
      scene: {
        type: 'steps',
        steps: [
          { icon: '🧺', label: 'Get things ready (precondition)', mr: 'साहित्य तयार ठेवा' },
          { icon: '📝', label: 'Follow the steps', mr: 'पायऱ्या करा' },
          { icon: '📷', label: 'Look at the photo on the card (expected result)', mr: 'कार्डवरचा फोटो पाहा' },
          { icon: '🥟', label: 'Look at your plate (actual result)', mr: 'तुमच्या ताटात पाहा' },
          { icon: '✅', label: 'Same? Pass. Different? Fail.', mr: 'सारखं? पास. वेगळं? फेल.' },
        ],
      },
    },
    solves: {
      dialogue: [
        { who: 'sam', mood: 'worried', text: t('FunFrontier opens online booking next week. Yesterday someone "tested it a bit". Today nobody remembers what they tried.', 'FunFrontier पुढच्या आठवड्यात ऑनलाइन बुकिंग सुरू करतंय. काल कोणीतरी "थोडं टेस्ट केलं". आज कोणालाच आठवत नाही काय तपासलं.') },
        { who: 'meera', mood: 'happy', text: t('Then we write test cases, {name}. A good one works even when you are on leave.', 'मग आपण टेस्ट केसेस लिहू, {name}. चांगली टेस्ट केस तू सुट्टीवर असतानाही चालते.') },
      ],
      problem: t('Testing from memory cannot be repeated, shared or trusted. Two people get two different answers.', 'आठवणीतून केलेलं टेस्टिंग पुन्हा करता येत नाही, दुसऱ्याला देता येत नाही, आणि त्यावर विश्वास ठेवता येत नाही.'),
      solution: t('A test case writes down the starting point, the exact steps, the data and the expected result. Anyone can run it and reach the same verdict.', 'टेस्ट केसमध्ये सुरुवातीची स्थिती, नेमक्या पायऱ्या, डेटा आणि अपेक्षित निकाल लिहिलेला असतो. कोणीही ती चालवली तरी निकाल एकच येतो.'),
    },
    lesson: [
      t('A test compares two things: the expected result (what the requirement says) and the actual result (what the app did). Same means pass. Different means fail.', 'टेस्ट दोन गोष्टींची तुलना करते: expected result (requirement काय सांगते) आणि actual result (ॲपने काय केलं). सारखं म्हणजे पास. वेगळं म्हणजे फेल.'),
      t('Write the expected result BEFORE you run the test. Otherwise it is easy to believe whatever the screen shows.', 'expected result टेस्ट चालवण्याच्या आधी लिहा. नाहीतर screen जे दाखवेल त्यावरच विश्वास बसतो.'),
      t('Use exact data. "Enter some adults" is vague. "Adults = 2" can be repeated.', 'नेमका डेटा वापरा. "काही adults टाका" हे अस्पष्ट आहे. "Adults = 2" पुन्हा करता येतं.'),
      t('One test case checks one idea. If it fails, you know at once what broke.', 'एक टेस्ट केस एकच गोष्ट तपासते. ती फेल झाली तर नेमकं काय बिघडलं ते लगेच कळतं.'),
    ],
    syntax: {
      template: 'ID:            TC-__\nTitle:         what this test checks\nPrecondition:  what must be true before you start\nSteps:         1. ...  2. ...  3. ...\nTest data:     exact values\nExpected:      what the requirement says\nActual:        what really happened\nStatus:        Pass / Fail',
      parts: [
        { code: 'Precondition', means: t('the starting point, for example "logged in"', 'सुरुवातीची स्थिती, उदा. "logged in"') },
        { code: 'Steps', means: t('small actions, in order', 'छोट्या कृती, क्रमाने') },
        { code: 'Expected', means: t('comes from the requirement, never from the screen', 'requirement मधून येतं, screen वरून कधीच नाही') },
        { code: 'Actual', means: t('filled in while you test', 'टेस्ट करताना भरायचं') },
      ],
      example: [
        { code: 'TC-01  Total for 2 adults and 1 child', note: t('one idea', 'एकच गोष्ट') },
        { code: 'Precondition: booking page is open', note: t('where to start', 'कुठून सुरू करायचं') },
        { code: 'Steps: 1. Adults = 2   2. Children = 1', note: t('exact data', 'नेमका डेटा') },
        { code: 'Expected: Total = 2 x 800 + 500 + 50 fee = 2150', note: t('worked out from the price list', 'दरपत्रकावरून काढलेलं') },
        { code: 'Actual: Total = 2050    Status: FAIL', note: t('a bug, with proof', 'bug, पुराव्यासह') },
      ],
      pitfall: t('"Expected: it should work" is not an expected result. Write what you will see: a number, a message, a page.', '"Expected: नीट चालायला हवं" हा expected result नाही. काय दिसेल ते लिहा: आकडा, message किंवा page.'),
    },
    practice: {
      intro: t('First sort good tests from vague ones. Then go hunting.', 'आधी चांगल्या आणि अस्पष्ट टेस्ट्स वेगळ्या करा. मग bugs शोधा.'),
      steps: [
        {
          kind: 'place',
          prompt: t('Which expected results can really be checked? Sort the cards.', 'कोणते expected results खरोखर तपासता येतात? कार्ड्स वेगळी करा.'),
          boxes: [
            { icon: '✅', label: 'Clear: I can check it', mr: 'स्पष्ट: तपासता येतं' },
            { icon: '🌫️', label: 'Vague: rewrite it', mr: 'अस्पष्ट: पुन्हा लिहा' },
          ],
          cards: [
            { icon: '💰', label: 'Total shows ₹2,150', mr: 'Total ₹2,150 दिसतं', box: 0 },
            { icon: '🤔', label: 'The page looks fine', mr: 'page ठीक दिसतं', box: 1 },
            { icon: '✉️', label: 'Message: "Pick a future date"', mr: 'Message: "Pick a future date"', box: 0 },
            { icon: '🐇', label: 'It is fast enough', mr: 'पुरेसं वेगवान आहे', box: 1 },
            { icon: '🎟️', label: 'Booking number starts with FF-', mr: 'Booking number FF- ने सुरू होतो', box: 0 },
            { icon: '🙂', label: 'Booking works properly', mr: 'Booking नीट चालतं', box: 1 },
          ],
          hints: [t('Imagine two testers reading the card. Would both give the same verdict?', 'दोन टेस्टर्स कार्ड वाचतायत असं समजा. दोघेही एकच निकाल देतील का?')],
          successLine: t('Clear results have something you can point at: a number, a message, a code.', 'स्पष्ट निकालात बोट दाखवता येईल असं काहीतरी असतं: आकडा, message, code.'),
        },
        {
          kind: 'hunt',
          prompt: t('Bug hunt! Read the spec, then tap everything on the page that breaks it.', 'Bug शोध! spec वाचा, मग page वर जे चुकीचं आहे त्यावर टॅप करा.'),
          spec: [
            t('Adults cost ₹800, children ₹500. A ₹50 booking fee is added.', 'Adults ₹800, children ₹500. ₹50 booking fee मिळवली जाते.'),
            t('Children under 3 enter free.', '3 वर्षांखालील मुलांना प्रवेश मोफत.'),
            t('Only real, future dates are accepted.', 'फक्त खऱ्या, पुढच्या तारखा चालतात.'),
            t('All text must be spelled correctly.', 'सगळा मजकूर शुद्ध असावा.'),
          ],
          page: ticketPage,
          hints: [
            t('Do the sums yourself: tickets first, then the total.', 'बेरीज स्वतः करा: आधी tickets, मग total.'),
            t('Look at the calendar, and read the link at the bottom slowly.', 'कॅलेंडर आठवा, आणि खालची link सावकाश वाचा.'),
          ],
          successLine: t('Three bugs, each proven by the spec. That is a real test session.', 'तीन bugs, प्रत्येकाचा पुरावा spec मध्ये. हेच खरं टेस्टिंग.'),
        },
        {
          kind: 'choice',
          prompt: t('Theo wrote: "Steps: try the booking. Expected: OK." What is the best way to improve it?', 'थिओने लिहिलं: "Steps: booking करून पाहा. Expected: OK." ते सुधारण्याचा सर्वात चांगला मार्ग कोणता?'),
          options: [
            t('Make the title longer', 'शीर्षक मोठं करा'),
            t('Add exact steps and data, and the exact total and message to expect', 'नेमक्या पायऱ्या आणि डेटा, आणि अपेक्षित total व message लिहा'),
            t('Add "please" to the steps', 'पायऱ्यांत "please" लिहा'),
            t('Run it twice', 'दोनदा चालवा'),
          ],
          correct: [1],
          explain: t('Exact steps make it repeatable. An exact expected result makes the verdict clear.', 'नेमक्या पायऱ्यांमुळे टेस्ट पुन्हा करता येते. नेमक्या expected result मुळे निकाल स्पष्ट होतो.'),
          hints: [t('Could a new colleague run it without asking Theo?', 'नवीन सहकारी थिओला न विचारता ती चालवू शकेल का?')],
        },
      ],
    },
    exam: [
      { q: t('Where does the expected result come from?', 'expected result कुठून येतो?'), options: [t('From the screen after the test', 'टेस्टनंतरच्या screen वरून'), t('From the requirement', 'requirement मधून'), t('From the developer’s mood', 'developer च्या मूडवरून'), t('From the previous bug', 'आधीच्या bug वरून')], answer: 1, explain: t('If you copy it from the screen, every test passes, even with bugs.', 'screen वरून कॉपी केलं तर bugs असूनही प्रत्येक टेस्ट पास होईल.') },
      { q: t('What is a precondition?', 'precondition म्हणजे काय?'), options: [t('What must be true before step 1', 'पायरी 1 च्या आधी जे खरं असायला हवं'), t('The last step', 'शेवटची पायरी'), t('The bug number', 'bug चा नंबर'), t('The final verdict', 'अंतिम निकाल')], answer: 0, explain: t('For example: "a visitor is logged in and has one booking".', 'उदा: "पाहुणा logged in आहे आणि त्याचं एक booking आहे".') },
      { q: t('Expected: ₹2,150. Actual: ₹2,050. What is the status?', 'Expected: ₹2,150. Actual: ₹2,050. Status काय?'), options: [t('Pass, it is close', 'पास, जवळपास आहे'), t('Fail', 'फेल'), t('Blocked', 'Blocked'), t('Not run', 'Not run')], answer: 1, explain: t('Any difference from the requirement is a fail. "Close" is still wrong money.', 'requirement पेक्षा कोणताही फरक म्हणजे फेल. "जवळपास" असले तरी पैसे चुकीचेच.') },
      { q: t('Which is the best test case title?', 'सर्वात चांगलं टेस्ट केस शीर्षक कोणतं?'), options: ['Test 1', 'Booking', 'Total is correct for 2 adults and 1 child', 'Check everything'], answer: 2, explain: t('It names one idea, so a failure tells you what broke.', 'ते एकच गोष्ट सांगतं, म्हणून फेल झाल्यावर काय बिघडलं ते कळतं.') },
    ],
    recap: { line: t('A test case has a starting point, exact steps and data, and an expected result from the requirement.', 'टेस्ट केसमध्ये सुरुवातीची स्थिती, नेमक्या पायऱ्या व डेटा, आणि requirement मधला expected result असतो.'), icon: '📝' },
    interview: [
      { q: t('What does a good test case contain?', 'चांगल्या टेस्ट केसमध्ये काय असतं?'), a: t('An ID and a clear title, preconditions, numbered steps, exact test data and an expected result taken from the requirement. After running it I add the actual result and the status. Another person should be able to run it without asking me anything.', 'ID आणि स्पष्ट शीर्षक, preconditions, क्रमांकित पायऱ्या, नेमका test data आणि requirement मधून घेतलेला expected result. चालवल्यावर मी actual result आणि status लिहिते. दुसरी व्यक्ती मला काहीही न विचारता ती चालवू शकली पाहिजे.') },
      { q: t('What is the difference between a test scenario and a test case?', 'test scenario आणि test case यांत काय फरक?'), a: t('A scenario is one line about what to test, like "book tickets for a family". A test case gives the exact steps, data and expected result. One scenario usually leads to several test cases.', 'scenario म्हणजे काय तपासायचं याची एक ओळ, उदा. "कुटुंबासाठी तिकीट बुक करणं". test case मध्ये नेमक्या पायऱ्या, डेटा आणि expected result असतो. एका scenario मधून सहसा अनेक test cases निघतात.') },
      { q: t('How do you test when there is no written requirement?', 'लेखी requirement नसेल तर टेस्टिंग कसं करता?'), a: t('I ask the product owner and developer, look at older versions and similar products, and write down my assumptions. I share those assumptions for confirmation, then test against them. The gap itself is worth reporting.', 'मी product owner आणि developer ला विचारते, जुनी versions आणि तशीच products पाहते, आणि माझी गृहीतकं लिहून ठेवते. ती खात्रीसाठी शेअर करते आणि त्यानुसार टेस्ट करते. requirement नसणं हेही कळवण्यासारखं असतं.') },
      { q: t('What is exploratory testing?', 'exploratory testing म्हणजे काय?'), a: t('Learning, designing and running tests at the same time, guided by a goal and a time limit. I take notes so that any bug can be repeated. It finds problems that scripted cases did not think of, so I use both.', 'एका उद्दिष्टाने आणि ठरावीक वेळेत शिकणं, टेस्ट ठरवणं आणि चालवणं हे एकाच वेळी करणं. bug पुन्हा दाखवता यावा म्हणून मी नोंदी ठेवते. लिहिलेल्या cases मध्ये न सुचलेल्या समस्या त्यात सापडतात, म्हणून मी दोन्ही वापरते.') },
    ],
  },

  // ───────────────────────── T.2 Equivalence classes
  {
    id: 'tb1-2',
    code: 'T.2',
    level: 'basic',
    title: t('Test Less, Find More', 'कमी टेस्ट्स, जास्त bugs'),
    skill: 'Equivalence classes',
    syntaxPlain: true,
    realLife: {
      place: 'market',
      title: t('Tasting rice at the shop', 'दुकानात तांदूळ पाहणं'),
      story: t(
        'You do not bite every grain to choose rice. You take a few grains from each sack, because grains in one sack behave the same. Three sacks, three small tastes, and you know enough.',
        'तांदूळ निवडताना तुम्ही प्रत्येक दाणा चावून पाहत नाही. प्रत्येक पोत्यातले दोन-चार दाणे घेता, कारण एका पोत्यातले दाणे सारखेच असतात. तीन पोती, तीन छोटे नमुने, आणि पुरेसं कळतं.',
      ),
      scene: {
        type: 'group',
        groups: [
          { icon: '👶', label: 'Under 3: free', mr: '3 खाली: मोफत' },
          { icon: '🧒', label: '3 to 12: ₹500', mr: '3 ते 12: ₹500' },
          { icon: '🧑', label: '13 and over: ₹800', mr: '13 आणि वर: ₹800' },
        ],
        items: [0, 1, 2, 1, 2, 0, 2, 1].map((group) => ({ icon: '🎟️', group })),
        note: t('One ticket from each pile is enough to test the pile', 'ढीग तपासायला प्रत्येक ढिगातलं एक तिकीट पुरेसं आहे'),
      },
    },
    solves: {
      dialogue: [
        { who: 'theo', mood: 'worried', text: t('Ticket price depends on age. Do we test every age from 0 to 100?', 'तिकिटाची किंमत वयावर ठरते. 0 ते 100 प्रत्येक वय तपासायचं का?') },
        { who: 'rex', mood: 'smug', text: t('I will write a robot that tests all 101.', 'मी सगळी 101 वयं तपासणारा robot लिहितो.') },
        { who: 'meera', mood: 'happy', text: t('And it will still miss "minus 5" and "abc". Think in groups, not in numbers.', 'आणि तरीही "उणे 5" आणि "abc" सुटतील. आकड्यांत नाही, गटांत विचार करा.') },
      ],
      problem: t('Testing every value takes forever. Testing random values repeats the same check and leaves holes.', 'प्रत्येक value तपासायला खूप वेळ लागतो. कोणत्याही values तपासल्या तर तीच तपासणी पुन्हा होते आणि काही जागा सुटतात.'),
      solution: t('Split the inputs into classes that the app treats the same way, valid and invalid. Test one value from each class, then add the boundaries.', 'ॲप ज्यांना सारखंच वागवतं अशा गटांत inputs विभागा, valid आणि invalid दोन्ही. प्रत्येक गटातली एक value तपासा, मग boundaries जोडा.'),
    },
    lesson: [
      t('An equivalence class is a group of inputs that should behave the same way. If 7 works, 8 and 9 almost surely work too.', 'equivalence class म्हणजे सारखंच वागणाऱ्या inputs चा गट. 7 चाललं तर 8 आणि 9 सुद्धा जवळजवळ नक्की चालतील.'),
      t('Find valid classes first: free, child, adult. Then find invalid ones: negative numbers, text, empty, too big.', 'आधी valid गट शोधा: मोफत, child, adult. मग invalid: उणे आकडे, अक्षरं, रिकामं, खूप मोठं.'),
      t('Test invalid classes one at a time. If age and date are both wrong, one error can hide the other.', 'invalid गट एका वेळी एकच तपासा. वय आणि तारीख दोन्ही चुकीची असतील तर एक error दुसरा लपवू शकतो.'),
      t('Classes and boundaries work together: one value from the middle of each class, plus the edges between them.', 'classes आणि boundaries एकत्र काम करतात: प्रत्येक गटाच्या मधली एक value, आणि गटांमधल्या सीमा.'),
    ],
    syntax: {
      template: 'Input:     what the user can enter\nValid:     class 1 | class 2 | ...\nInvalid:   class A | class B | ...\nTests:     one value per class + the boundaries',
      parts: [
        { code: 'Valid class', means: t('values the app must accept', 'ॲपने स्वीकारायलाच हव्यात अशा values') },
        { code: 'Invalid class', means: t('values the app must refuse politely', 'ॲपने नम्रपणे नाकारायला हव्यात अशा values') },
        { code: 'Representative', means: t('the one value you pick from a class', 'गटातून तुम्ही निवडलेली एक value') },
      ],
      example: [
        { code: 'Input: age on the ticket form', note: t('whole years', 'पूर्ण वर्षं') },
        { code: 'Valid: 0-2 | 3-12 | 13-100', note: t('three prices, three classes', 'तीन किमती, तीन गट') },
        { code: 'Invalid: below 0 | above 100 | text | empty', note: t('four ways to be wrong', 'चुकण्याचे चार प्रकार') },
        { code: 'Tests: 1, 7, 30, -5, 150, abc, (empty)', note: t('7 tests instead of 101', '101 ऐवजी 7 टेस्ट्स') },
        { code: 'Boundaries: -1, 0, 2, 3, 12, 13, 100, 101', note: t('the edges from the prologue', 'प्रस्तावनेतल्या सीमा') },
      ],
      pitfall: t('Do not test 20, 30, 40 and 50 and feel safe. That is one class tested four times.', '20, 30, 40, 50 तपासून निश्चिंत होऊ नका. तो एकच गट चार वेळा तपासलाय.'),
    },
    practice: {
      intro: t('Make the classes, then choose the smallest strong set.', 'गट करा, मग सर्वात छोटा पण मजबूत संच निवडा.'),
      steps: [
        {
          kind: 'place',
          prompt: t('Put each age in its class.', 'प्रत्येक वय त्याच्या गटात टाका.'),
          boxes: [
            { icon: '👶', label: 'Free (0-2)', mr: 'मोफत (0-2)' },
            { icon: '🧒', label: 'Child (3-12)', mr: 'Child (3-12)' },
            { icon: '🧑', label: 'Adult (13-100)', mr: 'Adult (13-100)' },
            { icon: '🚫', label: 'Invalid', mr: 'Invalid' },
          ],
          cards: [
            { icon: '🎂', label: '2', box: 0 },
            { icon: '🎂', label: '3', box: 1 },
            { icon: '🎂', label: '12', box: 1 },
            { icon: '🎂', label: '13', box: 2 },
            { icon: '🎂', label: '-5', box: 3 },
            { icon: '🎂', label: 'abc', box: 3 },
            { icon: '🎂', label: '67', box: 2 },
            { icon: '🎂', label: '150', box: 3 },
          ],
          hints: [t('Read the limits in the box names. Both ends are included.', 'डब्यांच्या नावांतल्या मर्यादा वाचा. दोन्ही टोकं धरलेली आहेत.')],
          successLine: t('Four classes. Now one test each covers 101 ages and the strange inputs.', 'चार गट. आता प्रत्येकी एक टेस्ट 101 वयं आणि विचित्र inputs तपासते.'),
        },
        {
          kind: 'choice',
          prompt: t('You may run only FOUR tests on the age field. Which four cover the most classes?', 'वयाच्या field वर फक्त चार टेस्ट्स चालवता येतील. कोणत्या चार सर्वात जास्त गट तपासतात?'),
          options: ['1', '20', '25', '7', '30', '-5'],
          correct: [0, 3, 4, 5],
          accept: [[0, 1, 3, 5], [0, 2, 3, 5]],
          explain: t('1 (free), 7 (child), one adult and -5 (invalid). 20, 25 and 30 are the same class, so any one of them will do.', '1 (मोफत), 7 (child), एक adult आणि -5 (invalid). 20, 25, 30 एकाच गटात आहेत, त्यामुळे त्यातला कोणताही एक पुरेसा.'),
          hints: [t('Pick only one adult age.', 'adult चं एकच वय निवडा.')],
        },
        {
          kind: 'choice',
          prompt: t('A coupon code must be exactly 8 letters or digits. Which TWO are invalid classes?', 'coupon code नेमकी 8 अक्षरं किंवा अंक असावा. यातले कोणते दोन invalid गट आहेत?'),
          options: ['FUNDAY25', 'FUN DAY!', 'FUN25', 'ABCD1234'],
          correct: [1, 2],
          explain: t('"FUN DAY!" has a space and a symbol. "FUN25" is too short. Two different reasons, so two classes.', '"FUN DAY!" मध्ये space आणि चिन्ह आहे. "FUN25" लहान आहे. दोन वेगळी कारणं, म्हणून दोन गट.'),
          hints: [t('Count the characters, then look for symbols.', 'अक्षरं मोजा, मग चिन्हं शोधा.')],
        },
      ],
    },
    exam: [
      { q: t('Ages 3 to 12 pay ₹500. Which pair is in the same class?', '3 ते 12 वयाला ₹500. कोणती जोडी एकाच गटात आहे?'), options: ['2 and 3', '5 and 11', '12 and 13', '0 and 7'], answer: 1, explain: t('Both pay the child price, so the app should treat them the same.', 'दोघांनाही child किंमत, म्हणून ॲपने त्यांना सारखंच वागवायला हवं.') },
      { q: t('Why test invalid classes?', 'invalid गट का तपासायचे?'), options: [t('To make the report longer', 'रिपोर्ट मोठा करायला'), t('To check that the app refuses bad input safely', 'ॲप चुकीचं input सुरक्षितपणे नाकारतं का ते पाहायला'), t('Users never enter them', 'users ते कधीच टाकत नाहीत'), t('Only developers do that', 'ते फक्त developers करतात')], answer: 1, explain: t('Real users mistype, paste and leave fields empty every day.', 'खरे users रोज चुकीचं टाइप करतात, paste करतात आणि fields रिकामे सोडतात.') },
      { q: t('Marks: 0-39 fail, 40-74 pass, 75-100 distinction. How many VALID classes?', 'गुण: 0-39 नापास, 40-74 पास, 75-100 distinction. किती VALID गट?'), options: ['1', '3', '5', '101'], answer: 1, explain: t('Three results, so three valid classes.', 'तीन निकाल, म्हणून तीन valid गट.') },
      { q: t('Why should each invalid test break only one rule?', 'प्रत्येक invalid टेस्टने एकच नियम का मोडावा?'), options: [t('It is faster to type', 'टाइप करायला सोपं'), t('One error can hide the other', 'एक error दुसरा लपवू शकतो'), t('Apps allow only one error', 'ॲप्स एकच error चालवतात'), t('It is not important', 'ते महत्त्वाचं नाही')], answer: 1, explain: t('If the age error stops the form, you never learn whether the date check works.', 'वयाच्या error ने form थांबला तर तारखेची तपासणी चालते की नाही ते कळतच नाही.') },
    ],
    recap: { line: t('Inputs that behave the same form a class. Test one from each class, valid and invalid, plus the boundaries.', 'सारखं वागणारे inputs म्हणजे एक गट. प्रत्येक valid आणि invalid गटातला एक, आणि boundaries तपासा.'), icon: '🌾' },
    interview: [
      { q: t('What is equivalence partitioning?', 'equivalence partitioning म्हणजे काय?'), a: t('It is dividing inputs into groups the system should treat the same way, then testing one value from each group. For a 3 to 12 child ticket, 7 represents the whole group. It cuts the number of tests without losing much coverage.', 'system ज्यांना सारखंच वागवतं अशा गटांत inputs विभागणं, आणि प्रत्येक गटातली एक value तपासणं. 3 ते 12 च्या child ticket साठी 7 संपूर्ण गटाचं प्रतिनिधित्व करतं. त्यामुळे coverage फारसं न गमावता टेस्ट्स कमी होतात.') },
      { q: t('How is it different from boundary value analysis?', 'boundary value analysis पेक्षा ते वेगळं कसं?'), a: t('Partitioning picks a value from inside each group. Boundary analysis picks values at the edges, such as 2, 3, 12 and 13. Mistakes like > instead of >= show only at the edges, so I use the two together.', 'partitioning गटाच्या आतली value निवडतं. boundary analysis सीमेवरच्या values निवडतं, उदा. 2, 3, 12, 13. >= ऐवजी > सारख्या चुका फक्त सीमेवर दिसतात, म्हणून मी दोन्ही एकत्र वापरते.') },
      { q: t('Can you test everything?', 'सगळं तपासता येतं का?'), a: t('No. Even a small form has more combinations than anyone can run. I use techniques like partitioning and pick tests by risk: what is most likely to break, and what would hurt users or the business most.', 'नाही. छोट्या form मध्येही कोणी चालवू शकणार नाही इतकी combinations असतात. मी partitioning सारख्या पद्धती वापरते आणि risk नुसार टेस्ट्स निवडते: काय मोडण्याची शक्यता जास्त, आणि कशाने users किंवा business चं जास्त नुकसान होईल.') },
      { q: t('How would you test a phone number field?', 'phone number field कसं तपासाल?'), a: t('First I ask for the rule, for example 10 digits. Then I test a valid number, 9 and 11 digits, letters, symbols, spaces, a pasted number with +91, and empty. I also check that the error message says how to fix it.', 'आधी मी नियम विचारते, उदा. 10 अंक. मग valid नंबर, 9 आणि 11 अंक, अक्षरं, चिन्हं, spaces, +91 सह paste केलेला नंबर आणि रिकामं तपासते. error message दुरुस्त कसं करायचं ते सांगतो का तेही पाहते.') },
    ],
  },

  // ───────────────────────── T.3 Decision tables
  {
    id: 'tb1-3',
    code: 'T.3',
    level: 'basic',
    title: t('When Rules Mix', 'नियम एकत्र आले की'),
    skill: 'Decision tables',
    syntaxPlain: true,
    realLife: {
      place: 'home',
      title: t('Do I take the umbrella?', 'छत्री घ्यायची का?'),
      story: t(
        'Two questions decide it: is it raining, and am I walking? Raining and walking: take it. Raining but in a car: no need. Two yes-or-no questions give four situations. Write all four and you will never argue at the door again.',
        'दोन प्रश्नांवर ठरतं: पाऊस आहे का, आणि मी चालत जाणार का? पाऊस आणि चालत: घ्या. पाऊस पण गाडीत: गरज नाही. दोन हो-नाही प्रश्नांतून चार परिस्थिती तयार होतात. चारही लिहा, म्हणजे दारात पुन्हा वाद नाही.',
      ),
      scene: {
        type: 'filter',
        rule: t('Take the umbrella only if it is raining AND I am walking', 'पाऊस असेल आणि मी चालत असेन तरच छत्री घ्या'),
        items: [
          { icon: '🌧️', label: 'Rain, walking', mr: 'पाऊस, चालत', pass: true },
          { icon: '🚗', label: 'Rain, by car', mr: 'पाऊस, गाडीने', pass: false },
          { icon: '☀️', label: 'Dry, walking', mr: 'कोरडं, चालत', pass: false },
          { icon: '🚙', label: 'Dry, by car', mr: 'कोरडं, गाडीने', pass: false },
        ],
      },
    },
    solves: {
      dialogue: [
        { who: 'sam', mood: 'happy', text: t('Members get 10% off. Weekday visits get 20% off. Both together? Er... 25%.', 'Members ना 10% सूट. Weekday ला 20% सूट. दोन्ही एकत्र? अं... 25%.') },
        { who: 'theo', mood: 'surprised', text: t('I coded 30%. I just added them.', 'मी 30% केलंय. सरळ बेरीज केली.') },
        { who: 'gremlin', mood: 'smug', text: t('>> i live where two rules meet. ⌁', '>> दोन नियम भेटतात तिथे मी राहतो. ⌁') },
      ],
      problem: t('Each rule works alone. The bug is in the combination, and nobody wrote that combination down.', 'प्रत्येक नियम एकटा नीट चालतो. bug combination मध्ये आहे, आणि ते combination कोणीच लिहिलं नव्हतं.'),
      solution: t('A decision table lists every combination of conditions and the action for each. Every column is one test case, so nothing is forgotten.', 'decision table मध्ये conditions चं प्रत्येक combination आणि त्याची action लिहितात. प्रत्येक column म्हणजे एक टेस्ट केस, त्यामुळे काहीच सुटत नाही.'),
    },
    lesson: [
      t('Conditions are the questions (member? weekday?). Actions are the results (which discount?).', 'Conditions म्हणजे प्रश्न (member? weekday?). Actions म्हणजे निकाल (किती सूट?).'),
      t('With yes-or-no conditions, the number of combinations doubles each time: 2 conditions give 4, 3 give 8, 4 give 16.', 'हो-नाही conditions असतील तर combinations दरवेळी दुप्पट होतात: 2 ला 4, 3 ला 8, 4 ला 16.'),
      t('An empty column is a question for the product owner. Finding it before coding is the cheapest bug you will ever catch.', 'रिकामा column म्हणजे product owner साठी प्रश्न. coding आधी तो सापडणं हा सर्वात स्वस्त bug.'),
      t('If a condition makes no difference, mark it "-" and join those columns. The table gets smaller, and still covers everything.', 'एखाद्या condition ने फरक पडत नसेल तर "-" लिहा आणि ते columns एकत्र करा. table लहान होतं, पण सगळं तपासलं जातं.'),
    ],
    syntax: {
      template: '                 R1    R2    R3    R4\nCondition 1      Y     Y     N     N\nCondition 2      Y     N     Y     N\n-------------------------------------\nAction           ?     ?     ?     ?',
      parts: [
        { code: 'Condition', means: t('a yes-or-no question', 'हो-नाही प्रश्न') },
        { code: 'R1, R2...', means: t('rules: one combination each, one test each', 'नियम: प्रत्येकी एक combination, एक टेस्ट') },
        { code: 'Action', means: t('what the app must do for that combination', 'त्या combination साठी ॲपने काय करायचं') },
      ],
      example: [
        { code: '                 R1    R2    R3    R4', note: t('2 conditions, so 4 rules', '2 conditions, म्हणून 4 नियम') },
        { code: 'Member?          Y     Y     N     N', note: t('first half yes, second half no', 'पहिला अर्धा हो, दुसरा नाही') },
        { code: 'Weekday?         Y     N     Y     N', note: t('switch every column', 'प्रत्येक column ला बदला') },
        { code: 'Discount         25%   10%   20%   0%', note: t('R1 is where the bug was hiding', 'bug R1 मध्ये लपला होता') },
      ],
      pitfall: t('Testing "member" and "weekday" separately covers R2 and R3 only. R1 and R4 stay untested.', '"member" आणि "weekday" वेगवेगळे तपासले तर फक्त R2 आणि R3 होतात. R1 आणि R4 राहून जातात.'),
    },
    practice: {
      intro: t('Fill the table before the Gremlin does.', 'Gremlin च्या आधी table भरा.'),
      steps: [
        {
          kind: 'place',
          prompt: t('Member 10%, weekday 20%, both 25%. Give each visitor the right discount.', 'Member 10%, weekday 20%, दोन्ही 25%. प्रत्येक पाहुण्याला योग्य सूट द्या.'),
          boxes: [
            { icon: '0️⃣', label: 'No discount', mr: 'सूट नाही' },
            { icon: '🔟', label: '10%' },
            { icon: '💸', label: '20%' },
            { icon: '🎉', label: '25%' },
          ],
          cards: [
            { icon: '🪪', label: 'Member, Tuesday', mr: 'Member, मंगळवार', box: 3 },
            { icon: '🪪', label: 'Member, Sunday', mr: 'Member, रविवार', box: 1 },
            { icon: '🧑', label: 'Not a member, Friday', mr: 'Member नाही, शुक्रवार', box: 2 },
            { icon: '🧑', label: 'Not a member, Saturday', mr: 'Member नाही, शनिवार', box: 0 },
          ],
          hints: [t('Ask two questions for each card: member? weekday?', 'प्रत्येक कार्डसाठी दोन प्रश्न: member? weekday?')],
          successLine: t('Four visitors, four rules. The table is complete.', 'चार पाहुणे, चार नियम. table पूर्ण.'),
        },
        {
          kind: 'choice',
          prompt: t('Theo adds a third yes-or-no condition: "has a coupon". How many combinations now?', 'थिओ तिसरी हो-नाही condition जोडतो: "coupon आहे". आता किती combinations?'),
          options: ['5', '6', '8', '9'],
          correct: [2],
          explain: t('2 x 2 x 2 = 8. Each new yes-or-no condition doubles the table.', '2 x 2 x 2 = 8. प्रत्येक नवीन हो-नाही condition table दुप्पट करते.'),
          hints: [t('Four columns without a coupon, and the same four with one.', 'coupon शिवाय चार columns, आणि coupon सह तेच चार.')],
        },
        {
          kind: 'choice',
          prompt: t('The spec says nothing about a member with a coupon on a weekday. What do you do first?', 'member, coupon आणि weekday एकत्र असतील तर काय, हे spec सांगत नाही. आधी काय कराल?'),
          options: [
            t('Guess, and write 35%', 'अंदाजाने 35% लिहा'),
            t('Skip that column', 'तो column सोडून द्या'),
            t('Ask Sam, and write the answer into the spec', 'सॅमला विचारा, आणि उत्तर spec मध्ये लिहा'),
            t('Report a bug against Theo', 'थिओवर bug टाका'),
          ],
          correct: [2],
          explain: t('A missing rule is a question, not a guess. Asking now costs a minute; fixing refunds later costs days.', 'नियम नसणं म्हणजे प्रश्न, अंदाज नव्हे. आता विचारायला एक मिनिट; नंतर refunds निस्तरायला दिवस.'),
          hints: [t('Who decides the discount?', 'सूट कोण ठरवतं?')],
        },
      ],
    },
    exam: [
      { q: t('4 yes-or-no conditions give how many combinations?', '4 हो-नाही conditions ची किती combinations?'), options: ['4', '8', '16', '32'], answer: 2, explain: t('2 x 2 x 2 x 2 = 16.', '2 x 2 x 2 x 2 = 16.') },
      { q: t('When is a decision table most useful?', 'decision table सर्वात उपयोगी कधी?'), options: [t('One text field with a length limit', 'लांबीची मर्यादा असलेलं एक field'), t('Several rules that combine into different results', 'अनेक नियम एकत्र येऊन वेगवेगळे निकाल देतात तेव्हा'), t('Checking colors', 'रंग तपासताना'), t('Speed testing', 'वेग तपासताना')], answer: 1, explain: t('It is made for combinations. For one field, use classes and boundaries.', 'ते combinations साठीच आहे. एका field साठी classes आणि boundaries वापरा.') },
      { q: t('Free delivery if the order is above ₹500 OR the user is a member. Which case pays for delivery?', 'ऑर्डर ₹500 पेक्षा जास्त किंवा user member असेल तर delivery मोफत. कोणाला पैसे पडतात?'), options: [t('Member, ₹300', 'Member, ₹300'), t('Not a member, ₹700', 'Member नाही, ₹700'), t('Not a member, ₹300', 'Member नाही, ₹300'), t('Member, ₹700', 'Member, ₹700')], answer: 2, explain: t('With OR, only the "no, no" column misses out.', 'OR असेल तर फक्त "नाही, नाही" column ला मिळत नाही.') },
      { q: t('What does "-" mean in a condition row?', 'condition row मध्ये "-" चा अर्थ काय?'), options: [t('The test failed', 'टेस्ट फेल झाली'), t('This condition does not change the result here', 'इथे या condition ने निकाल बदलत नाही'), t('Minus one', 'उणे एक'), t('Unknown bug', 'माहीत नसलेला bug')], answer: 1, explain: t('"Don\'t care" lets you join columns and run fewer tests.', '"फरक पडत नाही" यामुळे columns एकत्र करून कमी टेस्ट्स चालवता येतात.') },
    ],
    recap: { line: t('A decision table lists every combination of rules. Each column is one test, and each gap is a question.', 'decision table नियमांचं प्रत्येक combination दाखवतं. प्रत्येक column एक टेस्ट, प्रत्येक रिकामी जागा एक प्रश्न.'), icon: '☂️' },
    interview: [
      { q: t('When do you use a decision table?', 'decision table कधी वापरता?'), a: t('When several conditions together decide the result, such as discounts, loan approval or shipping charges. I list every combination and its expected action. It also shows gaps in the requirement before anyone writes code.', 'अनेक conditions मिळून निकाल ठरवतात तेव्हा, उदा. discounts, loan approval किंवा shipping charges. मी प्रत्येक combination आणि त्याची अपेक्षित action लिहिते. code लिहिण्याआधीच requirement मधल्या त्रुटीही त्यात दिसतात.') },
      { q: t('What if there are too many combinations?', 'combinations खूप जास्त असतील तर?'), a: t('I merge columns where a condition makes no difference and drop impossible ones. If it is still too big, I use pairwise testing, which covers every pair of values with far fewer tests, and I add the risky combinations by hand.', 'ज्या condition ने फरक पडत नाही ते columns मी एकत्र करते आणि अशक्य combinations काढते. तरीही मोठं असेल तर pairwise testing वापरते, ज्यात कमी टेस्ट्समध्ये values ची प्रत्येक जोडी तपासली जाते, आणि धोकादायक combinations स्वतः जोडते.') },
      { q: t('What is state transition testing?', 'state transition testing म्हणजे काय?'), a: t('It checks how something moves between states and whether wrong moves are refused. A booking can go from Paid to Cancelled, but not from Cancelled back to Paid. I test each allowed move and the important forbidden ones.', 'एखादी गोष्ट एका state मधून दुसऱ्यात कशी जाते आणि चुकीचे बदल नाकारले जातात का, हे त्यात तपासतात. booking Paid मधून Cancelled होऊ शकतं, पण Cancelled मधून पुन्हा Paid नाही. मी चालणारा प्रत्येक बदल आणि महत्त्वाचे न चालणारे बदल तपासते.') },
      { q: t('What do you do if you find a gap in the requirements?', 'requirements मध्ये त्रुटी सापडली तर काय करता?'), a: t('I ask the product owner with a concrete example, like "a member with a coupon on a Tuesday: what discount?". Then I make sure the answer is written in the story, so developers and testers use the same rule.', 'मी product owner ला ठोस उदाहरणाने विचारते, उदा. "मंगळवारी coupon असलेला member: किती सूट?". मग ते उत्तर story मध्ये लिहिलं जाईल याची खात्री करते, म्हणजे developers आणि testers एकच नियम वापरतात.') },
    ],
  },

  // ───────────────────────── T.4 Smoke, retest, regression
  {
    id: 'tb1-4',
    code: 'T.4',
    level: 'basic',
    title: t('The Fix That Broke Something Else', 'एक दुरुस्ती, दुसरा बिघाड'),
    skill: 'Smoke, retest & regression',
    syntaxPlain: true,
    realLife: {
      place: 'home',
      title: t('The plumber was here', 'प्लंबर येऊन गेला'),
      story: t(
        'The plumber fixes the kitchen tap. First you check that there is water in the house at all. Then you check the tap he repaired. Then you check the bathroom and the washing machine, because he had closed the main valve. Three checks, three different reasons.',
        'प्लंबर स्वयंपाकघरातला नळ दुरुस्त करतो. आधी घरात पाणी येतंय का ते पाहता. मग दुरुस्त केलेला नळ पाहता. मग बाथरूम आणि वॉशिंग मशीन, कारण त्याने मुख्य व्हॉल्व्ह बंद केला होता. तीन तपासण्या, तीन वेगळी कारणं.',
      ),
      scene: {
        type: 'steps',
        steps: [
          { icon: '🚰', label: 'Is there any water? (smoke)', mr: 'पाणी येतंय का?' },
          { icon: '🔧', label: 'Is the repaired tap fixed? (retest)', mr: 'दुरुस्त नळ चालतो का?' },
          { icon: '🚿', label: 'Do the other taps still work? (regression)', mr: 'बाकीचे नळ अजून चालतात का?' },
        ],
      },
    },
    solves: {
      dialogue: [
        { who: 'theo', mood: 'happy', text: t('The total is fixed! I changed one line in the price code.', 'Total दुरुस्त केला! किंमतीच्या code मध्ये एकच ओळ बदलली.') },
        { who: 'sam', mood: 'happy', text: t('Great, ship it!', 'मस्त, लाइव्ह करा!') },
        { who: 'meera', mood: 'worried', text: t('One line that every ticket, coupon and refund uses. {name}, what do we check, and in what order?', 'तीच ओळ प्रत्येक ticket, coupon आणि refund वापरतं. {name}, काय तपासायचं, आणि कोणत्या क्रमाने?') },
      ],
      problem: t('A small fix can break something far away. Testing everything again takes too long; testing only the fix is a gamble.', 'छोटी दुरुस्ती दूरचं काहीतरी मोडू शकते. सगळं पुन्हा तपासायला खूप वेळ लागतो; फक्त दुरुस्ती तपासणं म्हणजे जुगार.'),
      solution: t('Smoke first: is this build worth testing? Then retest the fix. Then run regression on the parts that share the changed code.', 'आधी smoke: हे build तपासण्यालायक आहे का? मग fix retest करा. मग बदललेला code वापरणाऱ्या भागांवर regression चालवा.'),
    },
    lesson: [
      t('Smoke test: a few quick checks that the main paths open and work. If smoke fails, send the build back and stop.', 'Smoke test: मुख्य मार्ग उघडतात आणि चालतात का याच्या काही झटपट तपासण्या. smoke फेल झाला तर build परत पाठवा आणि थांबा.'),
      t('Retest: run the failed test again, with the same steps and data, to prove the bug is gone.', 'Retest: bug गेला हे सिद्ध करायला फेल झालेली टेस्ट त्याच पायऱ्या आणि डेटासह पुन्हा चालवा.'),
      t('Regression: check that things which worked before still work. Start with what shares code or data with the change.', 'Regression: आधी चालणाऱ्या गोष्टी अजूनही चालतात का ते पाहा. बदलाशी code किंवा डेटा शेअर करणाऱ्या भागांपासून सुरू करा.'),
      t('Regression repeats in every release, so it is the best thing to automate. Selenium and Playwright were made for this.', 'Regression प्रत्येक release ला पुन्हा होतं, म्हणून automate करायला ते सर्वात योग्य. Selenium आणि Playwright यासाठीच आहेत.'),
    ],
    syntax: {
      template: 'New build\n  -> Smoke       (minutes)  is it alive?\n  -> Retest      (the fix)  is the bug gone?\n  -> Regression  (hours)    did anything else break?\n  -> Release',
      parts: [
        { code: 'Smoke', means: t('wide and shallow: open, log in, book, pay', 'रुंद पण उथळ: उघडा, log in, book, pay') },
        { code: 'Retest', means: t('narrow: the same steps that failed', 'अरुंद: फेल झालेल्या त्याच पायऱ्या') },
        { code: 'Regression', means: t('wide and deep: old features, chosen by risk', 'रुंद आणि खोल: जुने features, risk नुसार निवडलेले') },
      ],
      example: [
        { code: 'Change: total = tickets + fee (was minus)', note: t('what Theo changed', 'थिओने काय बदललं') },
        { code: 'Smoke: page opens, one booking completes', note: t('2 minutes', '2 मिनिटं') },
        { code: 'Retest: TC-01, 2 adults + 1 child = 2150', note: t('the exact failed test', 'नेमकी फेल झालेली टेस्ट') },
        { code: 'Regression: coupon, refund, invoice, reports', note: t('everything that uses the total', 'total वापरणारं सगळं') },
      ],
      pitfall: t('"I only changed one line" is not a reason to skip regression. Ask who else uses that line.', '"एकच ओळ बदलली" हे regression सोडण्याचं कारण नाही. ती ओळ अजून कोण वापरतं ते विचारा.'),
    },
    practice: {
      intro: t('Theo’s new build is here. Plan the day.', 'थिओचं नवीन build आलंय. दिवसाचं नियोजन करा.'),
      steps: [
        {
          kind: 'place',
          prompt: t('Theo fixed the total. Which kind of check is each card?', 'थिओने total दुरुस्त केला. प्रत्येक कार्ड कोणत्या प्रकारची तपासणी आहे?'),
          boxes: [
            { icon: '💨', label: 'Smoke', mr: 'Smoke' },
            { icon: '🔧', label: 'Retest', mr: 'Retest' },
            { icon: '🔁', label: 'Regression', mr: 'Regression' },
          ],
          cards: [
            { icon: '🌐', label: 'Does the site open?', mr: 'site उघडते का?', box: 0 },
            { icon: '💰', label: '2 adults + 1 child is now ₹2,150', mr: '2 adults + 1 child आता ₹2,150', box: 1 },
            { icon: '🏷️', label: 'Coupons still work', mr: 'coupons अजून चालतात', box: 2 },
            { icon: '↩️', label: 'Refund amount is still right', mr: 'refund रक्कम अजून बरोबर', box: 2 },
            { icon: '🔑', label: 'Can anyone log in at all?', mr: 'कोणालाही log in करता येतं का?', box: 0 },
            { icon: '🧾', label: 'Old invoices still show the right total', mr: 'जुन्या invoices वर अजून योग्य total', box: 2 },
          ],
          hints: [t('"Still" is a strong clue for one box.', '"अजून" हा एका डब्यासाठी मोठा इशारा आहे.'), t('Smoke asks: is it alive? Retest asks: is THE bug gone?', 'Smoke विचारतो: जिवंत आहे का? Retest विचारतो: तोच bug गेला का?')],
          successLine: t('That is a test plan for the whole day.', 'हे झालं दिवसभराचं टेस्ट नियोजन.'),
        },
        {
          kind: 'choice',
          prompt: t('Smoke test: the site opens, but nobody can log in. What now?', 'Smoke test: site उघडते, पण कोणालाच log in करता येत नाही. आता काय?'),
          options: [
            t('Continue with regression where possible for the whole day', 'जमेल तिथे दिवसभर regression चालू ठेवा'),
            t('Stop, report it and wait for a new build', 'थांबा, कळवा आणि नवीन build ची वाट पाहा'),
            t('Fix the login yourself', 'login स्वतः दुरुस्त करा'),
            t('Mark all tests as passed', 'सगळ्या टेस्ट्स पास करा'),
          ],
          correct: [1],
          explain: t('Smoke exists to save your day. Results from a broken build will have to be repeated anyway.', 'smoke तुमचा दिवस वाचवण्यासाठीच असतो. मोडलेल्या build वरचे निकाल पुन्हा करावेच लागतात.'),
          hints: [t('How many tests need a login?', 'किती टेस्ट्सना login लागतं?')],
        },
        {
          kind: 'choice',
          prompt: t('You have time for only TWO regression checks after the total fix. Pick the riskiest.', 'total दुरुस्तीनंतर फक्त दोन regression तपासण्यांसाठी वेळ आहे. सर्वात धोकादायक निवडा.'),
          options: [
            t('The photo gallery', 'फोटो गॅलरी'),
            t('Refund amount', 'refund ची रक्कम'),
            t('Contact page address', 'contact page वरचा पत्ता'),
            t('Total after a coupon', 'coupon नंतरचा total'),
          ],
          correct: [1, 3],
          explain: t('Both use the changed price code, and both are about money.', 'दोन्ही बदललेला किंमतीचा code वापरतात, आणि दोन्ही पैशांबद्दल आहेत.'),
          hints: [t('Follow the changed code: who uses the total?', 'बदललेल्या code मागे जा: total कोण वापरतं?')],
        },
      ],
    },
    exam: [
      { q: t('A bug is fixed. You run the same failed test again. This is called...', 'bug दुरुस्त झाला. फेल झालेली तीच टेस्ट पुन्हा चालवता. याला म्हणतात...'), options: ['Smoke testing', 'Retesting', 'Regression testing', 'Load testing'], answer: 1, explain: t('Same steps, same data: is this bug gone?', 'त्याच पायऱ्या, तोच डेटा: हा bug गेला का?') },
      { q: t('What does regression testing look for?', 'regression testing काय शोधतं?'), options: [t('Old features broken by new changes', 'नवीन बदलांमुळे मोडलेले जुने features'), t('Slow pages', 'हळू pages'), t('Spelling mistakes only', 'फक्त स्पेलिंग चुका'), t('New ideas', 'नवीन कल्पना')], answer: 0, explain: t('Regression means going backwards: something that worked no longer does.', 'Regression म्हणजे मागे जाणं: आधी चालणारं आता चालत नाही.') },
      { q: t('When do you run the smoke test?', 'smoke test कधी चालवता?'), options: [t('After regression', 'regression नंतर'), t('First, on every new build', 'प्रत्येक नवीन build वर, सर्वात आधी'), t('Only once a year', 'वर्षातून एकदा'), t('After release only', 'फक्त release नंतर')], answer: 1, explain: t('A few minutes tell you whether deeper testing makes sense.', 'काही मिनिटांत कळतं की खोल टेस्टिंगला अर्थ आहे का.') },
      { q: t('Which tests are the best to automate first?', 'सर्वात आधी कोणत्या टेस्ट्स automate करायच्या?'), options: [t('Tests you run once', 'एकदाच चालवायच्या टेस्ट्स'), t('Regression tests repeated in every release', 'प्रत्येक release ला पुन्हा होणाऱ्या regression टेस्ट्स'), t('Checks of taste and color', 'आवड आणि रंग यांच्या तपासण्या'), t('Tests for unfinished screens', 'अपूर्ण screens च्या टेस्ट्स')], answer: 1, explain: t('The more often a stable test repeats, the more time automation saves.', 'स्थिर टेस्ट जितकी जास्त वेळा होते, तितका automation वेळ वाचवतं.') },
    ],
    recap: { line: t('Smoke: is it alive? Retest: is the bug gone? Regression: did anything else break?', 'Smoke: जिवंत आहे का? Retest: bug गेला का? Regression: दुसरं काही मोडलं का?'), icon: '🚰' },
    interview: [
      { q: t('What is the difference between retesting and regression testing?', 'retesting आणि regression testing यांत काय फरक?'), a: t('Retesting repeats the exact test that failed, to confirm the fix. Regression checks that other features still work after the change. For a price fix, I retest that total, then run regression on coupons, refunds and invoices.', 'retesting मध्ये fix ची खात्री करायला फेल झालेली नेमकी टेस्ट पुन्हा करतात. regression मध्ये बदलानंतर बाकी features अजून चालतात का ते पाहतात. किंमतीच्या fix साठी मी तो total retest करते, मग coupons, refunds आणि invoices वर regression चालवते.') },
      { q: t('What is the difference between smoke and sanity testing?', 'smoke आणि sanity testing यांत काय फरक?'), a: t('Smoke is a quick, wide check that a new build is stable enough to test. Sanity is a quick, narrow check of one area after a small change. Teams use the words differently, so I confirm what my team means.', 'smoke म्हणजे नवीन build तपासण्याइतकं स्थिर आहे का याची झटपट, रुंद तपासणी. sanity म्हणजे छोट्या बदलानंतर एका भागाची झटपट, अरुंद तपासणी. प्रत्येक टीम हे शब्द वेगळे वापरते, म्हणून माझ्या टीमचा अर्थ मी विचारून घेते.') },
      { q: t('How do you choose regression tests when time is short?', 'वेळ कमी असेल तर regression टेस्ट्स कशा निवडता?'), a: t('By risk. I ask what code changed and who uses it, then add the flows that would hurt most, like login and payment, and areas where bugs were found before. I tell the team what I did not cover.', 'risk नुसार. कोणता code बदलला आणि तो कोण वापरतं ते विचारते, मग login, payment सारखे सर्वात नुकसान करणारे flows आणि आधी bugs सापडलेले भाग जोडते. काय तपासलं नाही तेही टीमला सांगते.') },
      { q: t('When would you not automate a test?', 'टेस्ट कधी automate करणार नाही?'), a: t('When it runs only once or twice, when the screen is still changing every week, or when it needs human judgment, like whether a page looks good. The cost of writing and maintaining the script would be more than the time saved.', 'ती एक-दोनदाच चालणार असेल, screen दर आठवड्याला बदलत असेल, किंवा page छान दिसतं का यासारखं मानवी मत लागत असेल तेव्हा. script लिहिणं आणि सांभाळणं हे वाचलेल्या वेळेपेक्षा महाग पडतं.') },
    ],
  },

  // ───────────────────────── T.5 Bug reports
  {
    id: 'tb1-5',
    code: 'T.5',
    level: 'basic',
    title: t('A Bug Report Nobody Can Refuse', 'कोणीही नाकारू शकणार नाही असा bug report'),
    skill: 'Bug reports',
    syntaxPlain: true,
    realLife: {
      place: 'clinic',
      title: t('Telling the doctor', 'डॉक्टरांना सांगणं'),
      story: t(
        '"I feel bad" does not help the doctor. "Fever since Monday, 102 at night, started after the trip, paracetamol helps for four hours" does. Same illness, but now the doctor can act at once.',
        '"मला बरं वाटत नाही" याने डॉक्टरांना मदत होत नाही. "सोमवारपासून ताप, रात्री 102, प्रवासानंतर सुरू झाला, पॅरासिटामॉलने चार तास बरं वाटतं" याने होते. आजार तोच, पण आता डॉक्टर लगेच उपचार करू शकतात.',
      ),
      scene: {
        type: 'filter',
        rule: t('Keep only what helps the doctor find the cause', 'कारण शोधायला मदत करणारंच ठेवा'),
        items: [
          { icon: '🌡️', label: '102 at night', mr: 'रात्री 102', pass: true },
          { icon: '📅', label: 'Since Monday', mr: 'सोमवारपासून', pass: true },
          { icon: '😩', label: 'I feel bad', mr: 'बरं वाटत नाही', pass: false },
          { icon: '🧳', label: 'After the trip', mr: 'प्रवासानंतर', pass: true },
          { icon: '😡', label: 'It is your fault', mr: 'तुमचीच चूक', pass: false },
          { icon: '🤷', label: 'Something is wrong', mr: 'काहीतरी बिघडलंय', pass: false },
        ],
      },
    },
    solves: {
      dialogue: [
        { who: 'theo', mood: 'worried', text: t('A ticket says "Booking not working!!!". It works for me. I closed it.', 'एका ticket मध्ये लिहिलंय "Booking not working!!!". माझ्याकडे चालतं. मी ते बंद केलं.') },
        { who: 'rex', mood: 'neutral', text: t('"Works on my machine." A classic.', '"माझ्या machine वर चालतं." नेहमीचंच.') },
        { who: 'meera', mood: 'happy', text: t('Then write a report he can repeat in one minute, {name}.', 'मग त्याला एका मिनिटात पुन्हा करता येईल असा report लिही, {name}.') },
      ],
      problem: t('Vague reports get closed as "cannot reproduce". The bug stays, and real visitors meet it.', 'अस्पष्ट reports "cannot reproduce" म्हणून बंद होतात. bug तसाच राहतो, आणि खऱ्या पाहुण्यांना भेटतो.'),
      solution: t('A good report has a clear title, exact steps, expected and actual results, the environment and proof. The developer sees the bug with their own eyes.', 'चांगल्या report मध्ये स्पष्ट शीर्षक, नेमक्या पायऱ्या, expected आणि actual, environment आणि पुरावा असतो. developer ला bug स्वतःच्या डोळ्यांनी दिसतो.'),
    },
    lesson: [
      t('Title: what is wrong, where and when. "Total is ₹100 too low when a booking fee is added" beats "Total bug".', 'शीर्षक: काय चुकलंय, कुठे आणि कधी. "Booking fee मिळवल्यावर total ₹100 ने कमी" हे "Total bug" पेक्षा चांगलं.'),
      t('Steps must start from a known place and use exact data. Follow your own steps once before you send the report.', 'पायऱ्या ठरलेल्या ठिकाणापासून सुरू व्हाव्यात आणि डेटा नेमका असावा. report पाठवण्याआधी स्वतःच्या पायऱ्या एकदा करून पाहा.'),
      t('Always write both: expected (with the rule it comes from) and actual. Add the browser, device, build number and a screenshot.', 'दोन्ही लिहा: expected (कोणत्या नियमावरून तेही) आणि actual. browser, device, build number आणि screenshot जोडा.'),
      t('One bug per report, facts only, no blame. "The total is wrong" is a fact. "Theo was careless" is not.', 'एका report मध्ये एकच bug, फक्त तथ्यं, दोषारोप नाही. "total चुकीचा आहे" हे तथ्य. "थिओने निष्काळजीपणा केला" हे नाही.'),
    ],
    syntax: {
      template: 'Title:        [where] what goes wrong, and when\nEnvironment:  build, browser, device\nSteps:        1. ...  2. ...  3. ...\nExpected:     ... (which rule says so)\nActual:       ...\nProof:        screenshot, video, order number\nSeverity:     how bad is it',
      parts: [
        { code: 'Title', means: t('the only line most people read', 'बहुतेक लोक वाचतात ती एकमेव ओळ') },
        { code: 'Environment', means: t('where you saw it, so others can look in the same place', 'कुठे दिसलं, म्हणजे इतरही तिथेच पाहतील') },
        { code: 'Expected / Actual', means: t('the two lines that prove it is a bug', 'हा bug आहे हे सिद्ध करणाऱ्या दोन ओळी') },
      ],
      example: [
        { code: 'Title: [Booking] Total is 100 too low when the fee is added', note: t('where, what, when', 'कुठे, काय, कधी') },
        { code: 'Environment: build 42, Chrome on Android', note: t('same place for everyone', 'सगळ्यांसाठी तीच जागा') },
        { code: 'Steps: 1. Open booking  2. Adults = 2  3. Children = 1', note: t('three steps, exact data', 'तीन पायऱ्या, नेमका डेटा') },
        { code: 'Expected: 2150 (tickets 2100 + fee 50)', note: t('with the sum', 'बेरजेसह') },
        { code: 'Actual: 2050 (the fee is subtracted)', note: t('what the screen shows', 'screen काय दाखवते') },
      ],
      pitfall: t('Do not put three bugs in one report. When one is fixed, nobody knows whether to close it.', 'एका report मध्ये तीन bugs टाकू नका. एक दुरुस्त झाल्यावर report बंद करायचा की नाही ते कोणालाच कळत नाही.'),
    },
    practice: {
      intro: t('Fix the report, then sort facts from noise.', 'Report सुधारा, मग तथ्यं आणि गोंगाट वेगळे करा.'),
      steps: [
        {
          kind: 'choice',
          prompt: t('Pick the best title for the total bug.', 'total च्या bug साठी सर्वात चांगलं शीर्षक निवडा.'),
          options: ['Booking not working!!!', 'Total bug', '[Booking] Total is 100 too low when the booking fee is added', 'Theo broke the total again'],
          correct: [2],
          explain: t('It says where, what and when. Someone can understand it without opening the report.', 'ते कुठे, काय आणि कधी सांगतं. report न उघडताही समजतं.'),
          hints: [t('Which one still makes sense a month later?', 'एका महिन्यानंतरही कोणतं समजेल?')],
        },
        {
          kind: 'place',
          prompt: t('Where does each line belong in the report?', 'प्रत्येक ओळ report मध्ये कुठे येईल?'),
          boxes: [
            { icon: '👣', label: 'Steps', mr: 'पायऱ्या' },
            { icon: '🎯', label: 'Expected', mr: 'Expected' },
            { icon: '👀', label: 'Actual', mr: 'Actual' },
            { icon: '🖥️', label: 'Environment', mr: 'Environment' },
            { icon: '🗑️', label: 'Leave out', mr: 'काढून टाका' },
          ],
          cards: [
            { icon: '📄', label: 'Set Adults to 2', mr: 'Adults 2 करा', box: 0 },
            { icon: '📄', label: 'Total should be ₹2,150', mr: 'Total ₹2,150 असायला हवा', box: 1 },
            { icon: '📄', label: 'Total shows ₹2,050', mr: 'Total ₹2,050 दिसतो', box: 2 },
            { icon: '📄', label: 'Build 42, Chrome, Android', mr: 'Build 42, Chrome, Android', box: 3 },
            { icon: '📄', label: 'This is so annoying', mr: 'खूप त्रासदायक आहे', box: 4 },
            { icon: '📄', label: 'Open the booking page', mr: 'booking page उघडा', box: 0 },
          ],
          hints: [t('"Should" points to one box, "shows" to another.', '"असायला हवा" एका डब्याकडे, "दिसतो" दुसऱ्याकडे इशारा करतं.')],
          successLine: t('Theo repeats it in 40 seconds: "Oh. That is a minus sign."', 'थिओ 40 सेकंदांत पुन्हा करतो: "अरे. इथे उणे चिन्ह आहे."'),
        },
        {
          kind: 'choice',
          prompt: t('Theo replies: "Cannot reproduce." What is your best next step?', 'थिओ म्हणतो: "Cannot reproduce." तुमचं पुढचं सर्वात चांगलं पाऊल कोणतं?'),
          options: [
            t('Reopen it and write "It IS broken!"', 'पुन्हा उघडा आणि लिहा "ते मोडलेलंच आहे!"'),
            t('Follow your steps again, compare build and browser, and add a short video', 'पायऱ्या पुन्हा करा, build आणि browser ताडून पाहा, आणि छोटा video जोडा'),
            t('Forget about it', 'विसरून जा'),
            t('Ask Sam to order him to fix it', 'सॅमला त्याला आदेश द्यायला सांगा'),
          ],
          correct: [1],
          explain: t('Usually something is different: build, browser, account or data. Finding that difference is testing.', 'सहसा काहीतरी वेगळं असतं: build, browser, account किंवा data. तो फरक शोधणं हेच टेस्टिंग.'),
          hints: [t('What could be different between your screen and his?', 'तुमच्या आणि त्याच्या screen मध्ये काय वेगळं असू शकतं?')],
        },
      ],
    },
    exam: [
      { q: t('Which line proves that something is a bug?', 'एखादी गोष्ट bug आहे हे कोणत्या ओळीने सिद्ध होतं?'), options: [t('The reporter’s name', 'report करणाऱ्याचं नाव'), t('Expected against actual', 'Expected विरुद्ध actual'), t('The date', 'तारीख'), t('A long description', 'मोठं वर्णन')], answer: 1, explain: t('A bug is a difference between what should happen and what does.', 'काय व्हायला हवं आणि काय होतं यातला फरक म्हणजे bug.') },
      { q: t('How many bugs go in one report?', 'एका report मध्ये किती bugs?'), options: [t('One', 'एक'), t('Up to three', 'तीनपर्यंत'), t('All from today', 'आजचे सगळे'), t('As many as fit', 'मावतील तितके')], answer: 0, explain: t('Each bug needs its own fix, retest and status.', 'प्रत्येक bug ला स्वतःचा fix, retest आणि status लागतो.') },
      { q: t('Why write the build number?', 'build number का लिहायचा?'), options: [t('It looks professional', 'व्यावसायिक दिसतं'), t('So others test the same version, and you know which build fixed it', 'म्हणजे इतर तेच version तपासतात, आणि कोणत्या build ने दुरुस्त झालं ते कळतं'), t('Developers like numbers', 'developers ना आकडे आवडतात'), t('It is not useful', 'त्याचा उपयोग नाही')], answer: 1, explain: t('Many "cannot reproduce" replies are just different builds.', '"Cannot reproduce" ची अनेक उत्तरं फक्त वेगळ्या build मुळे असतात.') },
      { q: t('Which sentence belongs in a bug report?', 'bug report मध्ये कोणतं वाक्य योग्य?'), options: [t('The developer did not test this', 'developer ने हे तपासलं नाही'), t('Total shows ₹2,050 instead of ₹2,150', 'Total ₹2,150 ऐवजी ₹2,050 दिसतो'), t('This app is terrible', 'हे ॲप भयंकर आहे'), t('Please fix soon!!!', 'लवकर दुरुस्त करा!!!')], answer: 1, explain: t('Facts get bugs fixed. Blame gets arguments.', 'तथ्यांनी bugs दुरुस्त होतात. दोषारोपाने वाद होतात.') },
    ],
    recap: { line: t('A strong bug report: clear title, exact steps, expected, actual, environment and proof. One bug each.', 'चांगला bug report: स्पष्ट शीर्षक, नेमक्या पायऱ्या, expected, actual, environment आणि पुरावा. प्रत्येकी एकच bug.'), icon: '🩺' },
    interview: [
      { q: t('What do you include in a bug report?', 'bug report मध्ये काय लिहिता?'), a: t('A title that says where, what and when, the environment and build, exact steps with data, expected and actual results, a screenshot or video, and the severity. I repeat my own steps once before sending it.', 'कुठे, काय आणि कधी सांगणारं शीर्षक, environment आणि build, डेटासह नेमक्या पायऱ्या, expected आणि actual, screenshot किंवा video, आणि severity. पाठवण्याआधी मी स्वतःच्या पायऱ्या एकदा पुन्हा करते.') },
      { q: t('A developer says "it is not a bug". What do you do?', 'developer म्हणतो "हा bug नाही". तुम्ही काय करता?'), a: t('I go back to the requirement and show the expected result next to the actual one. If the requirement is unclear, I ask the product owner to decide. I keep it about the product, not about who is right.', 'मी requirement कडे परत जाते आणि expected व actual शेजारी दाखवते. requirement अस्पष्ट असेल तर product owner ला ठरवायला सांगते. चर्चा product बद्दल ठेवते, कोण बरोबर याबद्दल नाही.') },
      { q: t('How do you handle a bug that appears only sometimes?', 'कधीकधीच दिसणारा bug कसा हाताळता?'), a: t('I note the time, data, account, network and how often it happens, for example 3 times out of 20. I change one thing at a time to find the trigger, and I attach logs or a video. I report it even without exact steps, and I say so clearly.', 'मी वेळ, डेटा, account, network आणि किती वेळा होतं ते लिहिते, उदा. 20 पैकी 3 वेळा. कारण शोधायला एका वेळी एकच गोष्ट बदलते, आणि logs किंवा video जोडते. नेमक्या पायऱ्या नसल्या तरी कळवते, आणि तसं स्पष्ट लिहिते.') },
      { q: t('Can you explain the life cycle of a bug?', 'bug चं life cycle सांगाल का?'), a: t('Usually New, then Assigned, In progress, Fixed, Retest, and Closed if the fix works or Reopened if it does not. It can also be Rejected, Duplicate or Deferred. The names change with the tool, but the idea is the same.', 'सहसा New, मग Assigned, In progress, Fixed, Retest, आणि fix चालला तर Closed, नाहीतर Reopened. तो Rejected, Duplicate किंवा Deferred सुद्धा होऊ शकतो. tool नुसार नावं बदलतात, पण कल्पना तीच.') },
    ],
  },

  // ───────────────────────── T.6 Severity & priority
  {
    id: 'tb1-6',
    code: 'T.6',
    level: 'basic',
    title: t('What Do We Fix First?', 'आधी काय दुरुस्त करायचं?'),
    skill: 'Severity & priority',
    syntaxPlain: true,
    realLife: {
      place: 'clinic',
      title: t('The emergency ward', 'आपत्कालीन विभाग'),
      story: t(
        'Six people wait in the emergency ward. The nurse does not go by who came first or who shouts loudest. She asks two questions: how serious is it, and how long can it wait?',
        'आपत्कालीन विभागात सहा जण थांबलेत. कोण आधी आलं किंवा कोण जोरात ओरडतंय यावर नर्स ठरवत नाही. ती दोन प्रश्न विचारते: किती गंभीर आहे, आणि किती वेळ थांबू शकतं?',
      ),
      scene: {
        type: 'sort',
        unit: '/10',
        top: 2,
        items: [
          { icon: '🤕', label: 'Scratch', value: 1 },
          { icon: '🫀', label: 'Chest pain', value: 10 },
          { icon: '🤧', label: 'Cold', value: 2 },
          { icon: '🦴', label: 'Broken arm', value: 7 },
          { icon: '🤒', label: 'High fever', value: 5 },
        ],
      },
    },
    solves: {
      dialogue: [
        { who: 'sam', mood: 'worried', text: t('Eleven bugs and two days. Everything is marked "urgent"!', 'अकरा bugs आणि दोन दिवस. सगळंच "urgent" लिहिलंय!') },
        { who: 'theo', mood: 'worried', text: t('If everything is urgent, I just start at the top of the list.', 'सगळंच urgent असेल तर मी यादीच्या वरून सुरू करतो.') },
        { who: 'meera', mood: 'neutral', text: t('Two labels, not one. {name}, help them sort.', 'एक नाही, दोन labels. {name}, त्यांना लावायला मदत कर.') },
      ],
      problem: t('When every bug is "urgent", the team fixes the easy ones and the dangerous ones wait.', 'प्रत्येक bug "urgent" असेल तर टीम सोपे bugs दुरुस्त करते आणि धोकादायक तसेच राहतात.'),
      solution: t('Severity says how much damage a bug does. Priority says how soon to fix it. The tester usually proposes severity; the product owner decides priority.', 'Severity म्हणजे bug किती नुकसान करतो. Priority म्हणजे किती लवकर दुरुस्त करायचा. severity सहसा टेस्टर सुचवतो; priority product owner ठरवतो.'),
    },
    lesson: [
      t('Severity is about impact: money lost, data lost, blocked users, safety. It comes from facts.', 'Severity म्हणजे परिणाम: पैसे गेले, डेटा गेला, users अडकले, सुरक्षितता. ते तथ्यांवरून ठरतं.'),
      t('Priority is about time and business: how many users see it, how close the launch is, who is watching.', 'Priority म्हणजे वेळ आणि business: किती users ना दिसतं, launch किती जवळ, कोण पाहतंय.'),
      t('They can differ. A wrong logo on opening day: low severity, high priority. A crash in a report used once a year: high severity, low priority today.', 'दोन्ही वेगळे असू शकतात. उद्घाटनाच्या दिवशी चुकीचा logo: कमी severity, जास्त priority. वर्षातून एकदा वापरल्या जाणाऱ्या report मध्ये crash: जास्त severity, आज कमी priority.'),
      t('Say why. "High, because every booking is charged ₹100 too little" is stronger than "High".', 'कारण सांगा. "High, कारण प्रत्येक booking ला ₹100 कमी घेतले जातात" हे नुसत्या "High" पेक्षा ठोस.'),
    ],
    syntax: {
      template: '                 Fix now             Can wait\nBig damage       payment fails       crash in a yearly report\nSmall damage     wrong logo at launch   typo on a help page',
      parts: [
        { code: 'Severity', means: t('how bad: critical, major, minor, trivial', 'किती वाईट: critical, major, minor, trivial') },
        { code: 'Priority', means: t('how soon: P1 today, P2 this release, P3 later', 'किती लवकर: P1 आज, P2 या release मध्ये, P3 नंतर') },
        { code: 'Workaround', means: t('if users have another way, severity often drops', 'users कडे दुसरा मार्ग असेल तर severity अनेकदा कमी होते') },
      ],
      example: [
        { code: 'Card numbers shown in full   -> Critical, P1', note: t('security, every visitor', 'security, प्रत्येक पाहुणा') },
        { code: 'Park name misspelled on home -> Minor, P1', note: t('no damage, but everyone sees it', 'नुकसान नाही, पण सगळ्यांना दिसतं') },
        { code: 'Yearly report crashes        -> Major, P3', note: t('next used in 11 months', 'पुढचा वापर 11 महिन्यांनी') },
        { code: 'Extra space on help page     -> Trivial, P3', note: t('fix when convenient', 'जमेल तेव्हा दुरुस्त करा') },
      ],
      pitfall: t('Do not raise the severity just to get attention. Next time nobody will believe you.', 'लक्ष वेधण्यासाठी severity वाढवू नका. पुढच्या वेळी कोणी विश्वास ठेवणार नाही.'),
    },
    practice: {
      intro: t('Two days to opening. Sort the list.', 'उद्घाटनाला दोन दिवस. यादी लावा.'),
      steps: [
        {
          kind: 'place',
          prompt: t('How SEVERE is each bug? Think only about the damage.', 'प्रत्येक bug किती गंभीर (severity)? फक्त नुकसानाचा विचार करा.'),
          boxes: [
            { icon: '🔴', label: 'High: money, data or safety', mr: 'High: पैसे, डेटा किंवा सुरक्षितता' },
            { icon: '🟢', label: 'Low: looks or wording', mr: 'Low: दिसणं किंवा शब्द' },
          ],
          cards: [
            { icon: '💳', label: 'Visitors are charged twice', mr: 'पाहुण्यांचे पैसे दोनदा कापले जातात', box: 0 },
            { icon: '🎨', label: 'Button is a slightly wrong blue', mr: 'बटणाचा निळा रंग थोडा वेगळा', box: 1 },
            { icon: '🗑️', label: 'Changing the date deletes the booking', mr: 'तारीख बदलली की booking नाहीसं होतं', box: 0 },
            { icon: '🔤', label: '"Cancelation" on a link', mr: 'link वर "Cancelation"', box: 1 },
            { icon: '🎢', label: 'Scanner lets 110 cm children ride', mr: 'scanner 110 सेमीच्या मुलांना सोडतो', box: 0 },
          ],
          hints: [t('Who gets hurt, and how much?', 'कोणाचं नुकसान होतं, आणि किती?')],
          successLine: t('Money, data and safety first. The blue can wait.', 'पैसे, डेटा आणि सुरक्षितता आधी. निळा रंग थांबू शकतो.'),
        },
        {
          kind: 'choice',
          prompt: t('The park name is misspelled on the home page, and the launch is tomorrow. Which labels fit?', 'home page वर पार्कचं नाव चुकलंय, आणि launch उद्या आहे. कोणते labels योग्य?'),
          options: [
            t('High severity, high priority', 'जास्त severity, जास्त priority'),
            t('Low severity, high priority', 'कमी severity, जास्त priority'),
            t('Low severity, low priority', 'कमी severity, कमी priority'),
            t('High severity, low priority', 'जास्त severity, कमी priority'),
          ],
          correct: [1],
          explain: t('Nothing breaks, but every visitor and journalist will see it tomorrow.', 'काही मोडत नाही, पण उद्या प्रत्येक पाहुण्याला आणि पत्रकाराला ते दिसेल.'),
          hints: [t('Damage? Then: how soon?', 'नुकसान? मग: किती लवकर?')],
        },
        {
          kind: 'choice',
          prompt: t('Sam says: "Mark the blue button as critical so Theo does it first." What do you answer?', 'सॅम म्हणतो: "निळं बटण critical कर, म्हणजे थिओ ते आधी करेल." तुम्ही काय म्हणाल?'),
          options: [
            t('"Okay, critical."', '"ठीक आहे, critical."'),
            t('"The severity stays low. You can raise the priority, that is your decision."', '"severity कमीच राहील. priority तुम्ही वाढवू शकता, तो तुमचा निर्णय."'),
            t('"No, I refuse."', '"नाही, मला मान्य नाही."'),
            t('"I will delete the bug."', '"मी bug काढून टाकते."'),
          ],
          correct: [1],
          explain: t('Severity describes facts. Priority is a business choice, and Sam may make it.', 'severity तथ्य सांगते. priority हा business निर्णय, आणि तो सॅम घेऊ शकतो.'),
          hints: [t('One of the two labels belongs to Sam.', 'दोनपैकी एक label सॅमचं आहे.')],
        },
      ],
    },
    exam: [
      { q: t('Priority tells you...', 'Priority सांगते...'), options: [t('How much damage a bug does', 'bug किती नुकसान करतो'), t('How soon it should be fixed', 'तो किती लवकर दुरुस्त करायचा'), t('Who wrote the code', 'code कोणी लिहिला'), t('How it was found', 'तो कसा सापडला')], answer: 1, explain: t('Severity is damage, priority is timing.', 'severity म्हणजे नुकसान, priority म्हणजे वेळ.') },
      { q: t('A crash in a tool used once a year, next in 11 months. Today this is...', 'वर्षातून एकदा वापरायच्या tool मध्ये crash, पुढचा वापर 11 महिन्यांनी. आज हे...'), options: [t('High severity, low priority', 'जास्त severity, कमी priority'), t('Low severity, high priority', 'कमी severity, जास्त priority'), t('Both high', 'दोन्ही जास्त'), t('Not a bug', 'bug नाही')], answer: 0, explain: t('Serious when it happens, but there is time.', 'होतं तेव्हा गंभीर, पण वेळ आहे.') },
      { q: t('Who usually makes the final decision on priority?', 'priority चा अंतिम निर्णय सहसा कोण घेतं?'), options: [t('The product owner', 'Product owner'), t('The newest tester', 'सर्वात नवीन टेस्टर'), t('The customer who shouts loudest', 'सर्वात जोरात ओरडणारा ग्राहक'), t('Nobody', 'कोणीच नाही')], answer: 0, explain: t('It weighs business needs against the team’s time.', 'त्यात business ची गरज आणि टीमचा वेळ यांचा विचार असतो.') },
      { q: t('Which reason best supports "critical"?', '"critical" साठी सर्वात चांगलं कारण कोणतं?'), options: [t('I found it on a Friday', 'मला ते शुक्रवारी सापडलं'), t('Every visitor is charged twice', 'प्रत्येक पाहुण्याचे पैसे दोनदा कापले जातात'), t('It took me long to find', 'शोधायला खूप वेळ लागला'), t('The font is ugly', 'font वाईट आहे')], answer: 1, explain: t('It names the damage and how many people it touches.', 'ते नुकसान आणि किती लोकांना त्रास होतो ते सांगतं.') },
    ],
    recap: { line: t('Severity is how bad the damage is. Priority is how soon to fix it. They can be different.', 'Severity म्हणजे नुकसान किती. Priority म्हणजे किती लवकर दुरुस्त करायचं. दोन्ही वेगळे असू शकतात.'), icon: '🚑' },
    interview: [
      { q: t('Give an example of high severity and low priority.', 'जास्त severity आणि कमी priority चं उदाहरण द्या.'), a: t('A crash when exporting a yearly report that will next be used in eleven months. The function is completely broken, so severity is high. Nobody is affected this month, so it can be planned for a later release.', 'अकरा महिन्यांनी वापरल्या जाणाऱ्या वार्षिक report च्या export मध्ये crash. function पूर्ण मोडलंय, म्हणून severity जास्त. या महिन्यात कोणाला त्रास नाही, म्हणून ते नंतरच्या release मध्ये घेता येतं.') },
      { q: t('And low severity with high priority?', 'आणि कमी severity पण जास्त priority?'), a: t('The company name misspelled on the home page the day before a launch. Nothing stops working, but every visitor sees it, so it should be fixed at once.', 'launch च्या आदल्या दिवशी home page वर कंपनीचं नाव चुकलेलं. काहीच बंद पडत नाही, पण प्रत्येकाला दिसतं, म्हणून लगेच दुरुस्त करायला हवं.') },
      { q: t('The release is tomorrow and you find a critical bug. What do you do?', 'release उद्या आहे आणि तुम्हाला critical bug सापडला. काय करता?'), a: t('I report it at once with proof, and tell the lead and product owner directly instead of waiting for them to read the ticket. I explain who is affected and any workaround. They decide to fix, delay or switch the feature off, and I retest quickly.', 'मी पुराव्यासह लगेच कळवते, आणि ticket वाचण्याची वाट न पाहता lead आणि product owner ला थेट सांगते. कोणाला त्रास होईल आणि workaround काय ते समजावते. दुरुस्त करायचं, पुढे ढकलायचं की feature बंद करायचं ते ठरवतात, आणि मी लगेच retest करते.') },
      { q: t('How do you decide that testing is finished?', 'टेस्टिंग संपलं हे कसं ठरवता?'), a: t('With exit criteria agreed at the start: planned high-risk tests are run, no critical or major bugs are open, regression passed, and known issues are listed. Testing never proves there are no bugs, so I report the remaining risk.', 'सुरुवातीला ठरवलेल्या exit criteria नुसार: जास्त धोक्याच्या टेस्ट्स झाल्या, critical किंवा major bugs उघडे नाहीत, regression पास, आणि माहीत असलेल्या समस्यांची यादी आहे. bugs नाहीतच हे टेस्टिंग कधीच सिद्ध करत नाही, म्हणून उरलेला धोका मी सांगते.') },
    ],
  },

  // ───────────────────────── T.7 BOSS
  {
    id: 'tb1-7',
    code: 'T.7',
    level: 'basic',
    isBoss: true,
    title: t('Boss: The Grand Opening', 'बॉस: भव्य उद्घाटन'),
    skill: 'Release testing',
    syntaxPlain: true,
    realLife: {
      place: 'themepark',
      title: t('The last walk before the gates open', 'दार उघडण्याआधीची शेवटची फेरी'),
      story: t(
        'Every morning, before the gates open, a park engineer walks the whole route: power, brakes, seat belts, empty test ride, green light. If one step fails, the ride stays closed. Nobody argues with the checklist.',
        'रोज सकाळी दार उघडण्याआधी पार्कचा इंजिनिअर पूर्ण फेरी मारतो: वीज, ब्रेक, सीट बेल्ट, रिकामी चाचणी फेरी, हिरवा दिवा. एक पायरी फेल झाली तरी राईड बंद राहते. checklist शी कोणी वाद घालत नाही.',
      ),
      scene: {
        type: 'steps',
        breakAt: 2,
        breakNote: t('One belt does not lock. The ride stays closed until it is fixed and checked again.', 'एक बेल्ट लॉक होत नाही. दुरुस्त करून पुन्हा तपासेपर्यंत राईड बंद.'),
        steps: [
          { icon: '⚡', label: 'Power: on', mr: 'वीज: चालू' },
          { icon: '🛑', label: 'Brakes: stop in time', mr: 'ब्रेक: वेळेत थांबतात' },
          { icon: '🪢', label: 'Seat 14 belt: opens when pulled', mr: 'सीट 14 बेल्ट: ओढल्यावर उघडतो' },
          { icon: '🎢', label: 'Empty test ride', mr: 'रिकामी चाचणी फेरी' },
          { icon: '🟢', label: 'Gates open', mr: 'दार उघडतं' },
        ],
      },
    },
    solves: {
      dialogue: [
        { who: 'sam', mood: 'worried', text: t('Opening is tomorrow at 10. Two thousand people have booked. Are we ready?', 'उद्या 10 वाजता उद्घाटन. दोन हजार लोकांनी booking केलंय. आपण तयार आहोत का?') },
        { who: 'gremlin', mood: 'smug', text: t('>> sure you are. ignore the confirmation page. ⌁', '>> आहातच की. confirmation page कडे लक्ष देऊ नका. ⌁') },
        { who: 'meera', mood: 'neutral', text: t('Everything you have learned, {name}. Smoke, hunt, report, sort, decide.', 'शिकलेलं सगळं वापर, {name}. Smoke, शोध, report, क्रम, निर्णय.') },
      ],
      problem: t('The team is tired and wants a "yes". A guess in either direction costs money or safety.', 'टीम थकलीय आणि तिला "हो" हवंय. कोणत्याही बाजूने अंदाज केला तर पैसे किंवा सुरक्षितता जाते.'),
      solution: t('A release check turns opinions into evidence: what was tested, what failed, how bad it is, and what risk remains.', 'release check मतांचं पुराव्यात रूपांतर करतो: काय तपासलं, काय फेल झालं, किती वाईट आहे, आणि किती धोका उरलाय.'),
    },
    lesson: [
      t('Start with smoke. A broken build does not deserve your afternoon.', 'smoke ने सुरू करा. मोडलेल्या build साठी दुपार घालवू नका.'),
      t('Test the riskiest areas first: money, safety, personal data, then everything else.', 'सर्वात धोक्याचे भाग आधी: पैसे, सुरक्षितता, वैयक्तिक माहिती, मग बाकीचं.'),
      t('Give a recommendation with reasons: go, no-go, or go with known issues. The decision belongs to the business, but the evidence is yours.', 'कारणांसह शिफारस करा: go, no-go, किंवा माहीत असलेल्या समस्यांसह go. निर्णय business चा, पण पुरावा तुमचा.'),
    ],
    syntax: {
      template: 'RELEASE REPORT\nTested:       areas and builds covered\nNot tested:   and why\nOpen bugs:    severity, who is affected\nRisk:         what could go wrong\nAdvice:       GO / NO-GO / GO with known issues',
      parts: [
        { code: 'Not tested', means: t('honesty here protects everyone', 'इथला प्रामाणिकपणा सगळ्यांना वाचवतो') },
        { code: 'Open bugs', means: t('only the ones that matter for this decision', 'या निर्णयासाठी महत्त्वाचे तेवढेच') },
        { code: 'Advice', means: t('one clear line, with the reason', 'एक स्पष्ट ओळ, कारणासह') },
      ],
      example: [
        { code: 'Tested: booking, payment, refund on build 43', note: t('the money path', 'पैशांचा मार्ग') },
        { code: 'Not tested: group bookings (opens in March)', note: t('said openly', 'उघडपणे सांगितलं') },
        { code: 'Open: 1 critical, full card number is shown', note: t('every visitor', 'प्रत्येक पाहुणा') },
        { code: 'Advice: NO-GO until the card bug is fixed', note: t('clear, with a reason', 'स्पष्ट, कारणासह') },
      ],
      pitfall: t('"All tests passed" says nothing if you do not say what you tested.', 'काय तपासलं ते सांगितलं नाही तर "सगळ्या टेस्ट्स पास" याला अर्थ नाही.'),
    },
    practice: {
      intro: t('The night before the opening. Beat the Gremlin.', 'उद्घाटनाची आदली रात्र. Gremlin ला हरवा.'),
      steps: [
        {
          kind: 'hunt',
          prompt: t('Hunt the confirmation page. Tap everything that breaks the spec.', 'confirmation page तपासा. spec मोडणाऱ्या प्रत्येक गोष्टीवर टॅप करा.'),
          spec: [
            t('The visitor\'s name is shown. In this test it is Asha.', 'पाहुण्याचं नाव दिसतं. या टेस्टमध्ये ते Asha आहे.'),
            t('The park is open from 10:00 AM to 8:00 PM.', 'पार्क सकाळी 10:00 ते रात्री 8:00 उघडं असतं.'),
            t('Of the card number, only the last 4 digits may be shown.', 'कार्ड नंबरचे फक्त शेवटचे 4 अंक दाखवता येतात.'),
            t('2 adults and 1 child pay ₹2,150 with the fee.', '2 adults आणि 1 child, fee सह ₹2,150.'),
          ],
          page: openingPage,
          hints: [t('Read each line and ask: which rule covers this?', 'प्रत्येक ओळ वाचा आणि विचारा: कोणता नियम लागू होतो?'), t('One bug is a word, one is a time and one is a number.', 'एक bug शब्द आहे, एक वेळ आणि एक आकडा.')],
          successLine: t('Three found. One of them is a security problem.', 'तीन सापडले. त्यातला एक security चा प्रश्न आहे.'),
        },
        {
          kind: 'place',
          prompt: t('Only a few hours are left. What must be fixed tonight, and what can wait?', 'काहीच तास उरलेत. आज रात्री काय दुरुस्त करायलाच हवं, आणि काय थांबू शकतं?'),
          boxes: [
            { icon: '🌙', label: 'Tonight', mr: 'आज रात्री' },
            { icon: '🗓️', label: 'After opening', mr: 'उद्घाटनानंतर' },
          ],
          cards: [
            { icon: '💳', label: 'Full card number is shown', mr: 'पूर्ण कार्ड नंबर दिसतो', box: 0 },
            { icon: '🕙', label: 'Ticket says gate opens 10 PM', mr: 'तिकिटावर दार रात्री 10 ला', box: 0 },
            { icon: '🎨', label: 'Footer color is off', mr: 'footer चा रंग वेगळा', box: 1 },
            { icon: '📊', label: 'Yearly report has a wrong heading', mr: 'वार्षिक report चं शीर्षक चुकीचं', box: 1 },
            { icon: '🎢', label: 'Scanner lets 110 cm children ride', mr: 'scanner 110 सेमीच्या मुलांना सोडतो', box: 0 },
          ],
          hints: [t('Which ones hurt visitors tomorrow at 10?', 'उद्या 10 वाजता पाहुण्यांना कशाचा त्रास होईल?')],
          successLine: t('Three for tonight. Theo makes chai.', 'आज रात्रीसाठी तीन. थिओ चहा करतो.'),
        },
        {
          kind: 'choice',
          prompt: t('Theo fixed all three in build 44. In which order do you test?', 'थिओने build 44 मध्ये तिन्ही दुरुस्त केले. कोणत्या क्रमाने तपासाल?'),
          options: ['Regression, smoke, retest', 'Smoke, retest, regression', 'Retest only', 'Regression only'],
          correct: [1],
          explain: t('Is it alive? Are the three bugs gone? Did anything else break?', 'जिवंत आहे का? तिन्ही bugs गेले का? दुसरं काही मोडलं का?'),
          hints: [t('Think of the plumber.', 'प्लंबर आठवा.')],
        },
        {
          kind: 'choice',
          prompt: t('Build 44: smoke passed, all three fixes work, booking regression passed. Group bookings were not tested; they open in March. Your report?', 'Build 44: smoke पास, तिन्ही fixes चालतात, booking regression पास. Group bookings तपासलं नाही; ते मार्चमध्ये सुरू होतं. तुमचा report?'),
          options: [
            t('GO. No bugs exist.', 'GO. एकही bug नाही.'),
            t('GO. No critical bugs are open. Not tested: group bookings, opening in March.', 'GO. critical bugs उघडे नाहीत. तपासलं नाही: group bookings, मार्चमध्ये सुरू.'),
            t('NO-GO, because something was not tested.', 'NO-GO, कारण काहीतरी तपासलं नाही.'),
            t('Let Sam guess.', 'सॅमला अंदाज करू द्या.'),
          ],
          correct: [1],
          explain: t('Clear advice, the evidence, and the gap said openly. "No bugs exist" can never be proven.', 'स्पष्ट शिफारस, पुरावा, आणि राहिलेलं उघडपणे सांगितलं. "एकही bug नाही" हे कधीच सिद्ध होत नाही.'),
          hints: [t('Look for the honest one that still gives an answer.', 'प्रामाणिक पण तरीही उत्तर देणारा पर्याय शोधा.')],
          successLine: t('10:00 AM. The gates open. Two thousand visitors, zero refunds.', 'सकाळी 10:00. दार उघडतं. दोन हजार पाहुणे, एकही refund नाही.'),
        },
      ],
    },
    exam: [
      { q: t('Which area do you test first before a release?', 'release आधी कोणता भाग सर्वात आधी तपासाल?'), options: [t('The one with the highest risk', 'सर्वात जास्त धोका असलेला'), t('The easiest one', 'सर्वात सोपा'), t('The prettiest one', 'सर्वात सुंदर'), t('Alphabetical order', 'अक्षरक्रमाने')], answer: 0, explain: t('If time runs out, the most important things are already checked.', 'वेळ संपला तरी सर्वात महत्त्वाचं तपासून झालेलं असतं.') },
      { q: t('What can testing prove?', 'टेस्टिंग काय सिद्ध करू शकतं?'), options: [t('That there are no bugs', 'bugs नाहीतच'), t('That bugs exist', 'bugs आहेत'), t('That users are happy', 'users खूश आहेत'), t('That the code is short', 'code छोटा आहे')], answer: 1, explain: t('Testing shows bugs. It lowers the risk, but never proves that none remain.', 'टेस्टिंग bugs दाखवतं. धोका कमी करतं, पण एकही उरला नाही हे सिद्ध करत नाही.') },
      { q: t('A release report should also say...', 'release report मध्ये हेही असावं...'), options: [t('What was not tested', 'काय तपासलं नाही'), t('Who made mistakes', 'चुका कोणी केल्या'), t('How tired the team is', 'टीम किती थकलीय'), t('Nothing negative', 'काहीही नकारात्मक नको')], answer: 0, explain: t('People can only accept a risk they know about.', 'माहीत असलेला धोकाच लोक स्वीकारू शकतात.') },
      { q: t('A critical bug is open. The best advice is...', 'critical bug उघडा आहे. सर्वात चांगली शिफारस...'), options: [t('GO and hope', 'GO आणि आशा'), t('NO-GO until it is fixed and retested', 'दुरुस्त आणि retest होईपर्यंत NO-GO'), t('Hide it', 'लपवा'), t('Lower its severity', 'severity कमी करा')], answer: 1, explain: t('Say what it would take to change the answer: a fix and a passed retest.', 'उत्तर बदलायला काय लागेल ते सांगा: fix आणि पास झालेला retest.') },
    ],
    recap: { line: t('A release check gives evidence: what was tested, what is open, what risk remains, and clear advice.', 'release check पुरावा देतो: काय तपासलं, काय उघडं आहे, किती धोका उरला, आणि स्पष्ट शिफारस.'), icon: '🎡' },
    outro: [
      { who: 'sam', mood: 'happy', text: t('You just saved our opening day.', 'तू आमचा उद्घाटनाचा दिवस वाचवलास.') },
      { who: 'gremlin', mood: 'angry', text: t('>> fine. but can you ask a DATABASE a question? ⌁', '>> बरं. पण DATABASE ला प्रश्न विचारता येतो का? ⌁') },
      { who: 'meera', mood: 'happy', text: t('Good timing. Every other building on the map builds on what you learned here.', 'योग्य वेळ. नकाशावरची बाकी प्रत्येक इमारत इथे शिकलेल्यावरच उभी आहे.') },
    ],
    interview: [
      { q: t('How do you plan testing for a new feature?', 'नवीन feature चं टेस्टिंग कसं प्लॅन करता?'), a: t('I read the requirement and ask about gaps, list the risks, and write scenarios for the main path, wrong inputs and combinations. Then I plan data, environments and what to automate, and agree on exit criteria with the team.', 'मी requirement वाचते आणि त्रुटी विचारते, धोक्यांची यादी करते, आणि मुख्य मार्ग, चुकीचे inputs आणि combinations साठी scenarios लिहिते. मग data, environments आणि काय automate करायचं ते ठरवते, आणि टीमसोबत exit criteria ठरवते.') },
      { q: t('What is the difference between verification and validation?', 'verification आणि validation यांत काय फरक?'), a: t('Verification asks whether we built it the way the specification says, for example through reviews. Validation asks whether we built the right thing for the user, by running it and checking real needs. A product can pass the first and still fail the second.', 'verification विचारतं की specification प्रमाणे बनवलं का, उदा. reviews मधून. validation विचारतं की user साठी योग्य गोष्ट बनवली का, ती चालवून आणि खऱ्या गरजा पाहून. पहिलं पास होऊनही दुसरं फेल होऊ शकतं.') },
      { q: t('What are the levels of testing?', 'टेस्टिंगचे levels कोणते?'), a: t('Unit tests check one small piece of code, integration tests check parts working together, system tests check the whole application, and acceptance tests check it against what the business needs. Lower levels are faster, so most tests should live there.', 'unit tests code चा छोटा तुकडा तपासतात, integration tests भाग एकत्र चालतात का, system tests संपूर्ण application, आणि acceptance tests business ची गरज पूर्ण होते का ते तपासतात. खालचे levels वेगवान असतात, म्हणून बहुतेक टेस्ट्स तिथे असाव्यात.') },
      { q: t('The manager wants to release, but you think it is not ready. What do you say?', 'manager ला release करायचंय, पण तुम्हाला ते तयार वाटत नाही. काय सांगाल?'), a: t('I show the evidence: which critical bugs are open, who they affect and what could happen. I offer options, like a delay, switching the feature off, or releasing with a known risk. The decision is theirs, and I make sure it is an informed one.', 'मी पुरावा दाखवते: कोणते critical bugs उघडे आहेत, कोणाला त्रास होईल आणि काय होऊ शकतं. पर्याय देते: पुढे ढकलणं, feature बंद ठेवणं, किंवा माहीत असलेल्या धोक्यासह release. निर्णय त्यांचा, पण तो माहितीवर आधारित असेल याची मी काळजी घेते.') },
      { q: t('A bug reached production. How do you respond?', 'bug production मध्ये गेला. तुम्ही काय करता?'), a: t('First I help limit the damage: reproduce it, find who is affected and retest the fix. Then I ask how it escaped, without blame, and add a test that would have caught it. The goal is that the same kind of bug does not escape twice.', 'आधी नुकसान कमी करायला मदत करते: bug पुन्हा करून पाहते, कोणाला त्रास होतोय ते शोधते आणि fix retest करते. मग दोष न देता तो कसा सुटला ते पाहते, आणि तो पकडला असता अशी टेस्ट जोडते. तोच प्रकार पुन्हा सुटू नये हे उद्दिष्ट.') },
    ],
  },
]
