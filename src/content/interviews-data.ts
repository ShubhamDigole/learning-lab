import type { T } from './types.ts'

// Interview corner for the Python and data prologue lessons, by lesson id. index.ts attaches these to the lessons.
export const interviewsData: Record<string, { q: T; a: T }[]> = {
  'de0-1': [
    {
      q: { en: 'What does a data engineer do, compared with a data analyst and a data scientist?', mr: 'Data analyst आणि data scientist च्या तुलनेत data engineer काय करतो?' },
      a: { en: 'A data engineer builds and runs the pipelines that bring clean data to one place. An analyst uses that data to answer business questions. A data scientist builds models that predict something. If the pipeline is wrong, both of the others get wrong answers.', mr: 'Data engineer स्वच्छ data एका ठिकाणी आणणाऱ्या pipelines बनवतो आणि चालवतो. Analyst त्या data वरून business प्रश्नांची उत्तरं देतो. Data scientist अंदाज सांगणारे models बनवतो. Pipeline चुकली तर बाकी दोघांची उत्तरंही चुकतात.' },
    },
    {
      q: { en: 'What is the difference between ETL and ELT?', mr: 'ETL आणि ELT यात काय फरक आहे?' },
      a: { en: 'In ETL the data is cleaned before it is loaded into the warehouse. In ELT the raw data is loaded first and transformed inside the warehouse with SQL. ELT is common in the cloud, because warehouses are powerful and the raw data stays available if a rule changes. ETL is still used when private data must be removed before loading.', mr: 'ETL मध्ये warehouse मध्ये load करण्याआधी data साफ करतात. ELT मध्ये कच्चा data आधी load करून warehouse मध्येच SQL ने बदलतात. Cloud मध्ये ELT नेहमीचं, कारण warehouses शक्तिशाली असतात आणि नियम बदलला तरी कच्चा data हाताशी राहतो. Load आधी खाजगी data काढायलाच हवा असेल तर अजूनही ETL वापरतात.' },
    },
    {
      q: { en: 'What is the difference between a data lake and a data warehouse?', mr: 'Data lake आणि data warehouse यात काय फरक आहे?' },
      a: { en: 'A lake keeps files of any kind cheaply, as they came, and you decide the structure when you read them. A warehouse keeps cleaned, structured tables that are fast for reports. Many companies use both: raw data in the lake, trusted tables in the warehouse.', mr: 'Lake कोणत्याही प्रकारच्या files जशा आल्या तशा स्वस्तात ठेवतं, आणि रचना वाचताना ठरवतात. Warehouse साफ केलेली, रचना असलेली, reports साठी जलद tables ठेवतं. अनेक कंपन्या दोन्ही वापरतात: कच्चा data lake मध्ये, भरवशाची tables warehouse मध्ये.' },
    },
    {
      q: { en: 'When would you choose batch, and when streaming?', mr: 'Batch कधी आणि streaming कधी निवडाल?' },
      a: { en: 'Ask how fresh the data must be. A daily sales report is fine with a nightly batch, which is cheaper and easier to rerun. Fraud detection needs an answer in seconds, so it needs streaming. I would not choose streaming just because it sounds modern.', mr: 'Data किती ताजा हवा ते विचारायचं. रोजच्या विक्री report ला रात्रीचा batch पुरतो, तो स्वस्त आणि पुन्हा चालवायला सोपा. Fraud शोधायला काही seconds मध्ये उत्तर हवं, म्हणून streaming. फक्त आधुनिक वाटतं म्हणून streaming निवडायचं नाही.' },
    },
  ],
  'de0-2': [
    {
      q: { en: 'Why is Python so popular in data engineering?', mr: 'Data engineering मध्ये Python इतकं लोकप्रिय का?' },
      a: { en: 'It is easy to read, and it has libraries for almost everything: pandas, PySpark, boto3 for AWS and Airflow for scheduling. It is not the fastest language, but the heavy work is usually done by engines such as Spark or a database, and Python tells them what to do.', mr: 'ते वाचायला सोपं आहे आणि जवळजवळ सगळ्यासाठी libraries आहेत: pandas, PySpark, AWS साठी boto3 आणि वेळापत्रकासाठी Airflow. ते सर्वात जलद नाही, पण जड काम सहसा Spark किंवा database सारखी engines करतात, आणि Python त्यांना काय करायचं ते सांगतं.' },
    },
    {
      q: { en: 'How do you read a Python traceback?', mr: 'Python traceback कसा वाचता?' },
      a: { en: 'From the bottom. The last line gives the type of error and the message, and the lines above show the path of calls that led there. I look for the last line that is in my own file, because that is usually where to start.', mr: 'खालून. शेवटची ओळ error चा प्रकार आणि message देते, आणि वरच्या ओळी तिथपर्यंत पोहोचलेला मार्ग दाखवतात. स्वतःच्या file मधली शेवटची ओळ शोधायची, कारण सहसा सुरुवात तिथूनच करायची.' },
    },
    {
      q: { en: 'Why does indentation matter in Python?', mr: 'Python मध्ये indentation का महत्त्वाचं?' },
      a: { en: 'Other languages use curly brackets to show a block; Python uses the spaces at the start of the line. A line indented wrongly can end up outside a loop and give a wrong result without any error. The standard is 4 spaces, and tabs should not be mixed in.', mr: 'इतर languages block दाखवायला curly brackets वापरतात; Python ओळीच्या सुरुवातीच्या spaces. चुकीच्या indentation ची ओळ loop बाहेर जाऊन error न येता चुकीचा निकाल देऊ शकते. Standard 4 spaces, आणि त्यात tabs मिसळायचे नाहीत.' },
    },
    {
      q: { en: 'Is Python compiled or interpreted, and what does dynamically typed mean?', mr: 'Python compiled आहे की interpreted, आणि dynamically typed म्हणजे काय?' },
      a: { en: 'The standard Python first turns the code into bytecode and then an interpreter runs it, so people call it interpreted. Dynamically typed means a variable has no fixed type; the type belongs to the value and is checked while running. That is quick to write, but some mistakes appear only at run time, so tests matter.', mr: 'Standard Python आधी code चं bytecode करतं आणि मग interpreter ते चालवतो, म्हणून त्याला interpreted म्हणतात. Dynamically typed म्हणजे variable चा type ठरलेला नसतो; type value चा असतो आणि चालताना तपासला जातो. लिहायला जलद, पण काही चुका चालतानाच दिसतात, म्हणून tests महत्त्वाच्या.' },
    },
  ],
  'py1-1': [
    {
      q: { en: 'What are the basic data types in Python?', mr: 'Python मधले मूलभूत data types कोणते?' },
      a: { en: 'int, float, str and bool, plus None for no value. The main collections are list, tuple, dict and set. type(x) shows the type, which is useful when a number read from a file turns out to be text.', mr: 'int, float, str आणि bool, शिवाय value नसेल तर None. मुख्य collections म्हणजे list, tuple, dict आणि set. type(x) ने type दिसतो; file मधून वाचलेला number खरं तर text आहे हे शोधायला उपयोगी.' },
    },
    {
      q: { en: 'What is the difference between mutable and immutable types?', mr: 'Mutable आणि immutable types यात काय फरक आहे?' },
      a: { en: 'A mutable object can be changed in place: list, dict, set. An immutable one cannot: int, str, tuple. So name.upper() does not change name; it returns a new string that I must store. If two names point to the same list, a change through one is seen through both.', mr: 'Mutable object जागच्या जागी बदलता येतो: list, dict, set. Immutable बदलता येत नाही: int, str, tuple. म्हणून name.upper() ने name बदलत नाही; नवीन string मिळते, ती जपावी लागते. दोन नावं एकाच list कडे बोट दाखवत असतील तर एकाने केलेला बदल दोन्हीकडे दिसतो.' },
    },
    {
      q: { en: 'Why does 0.1 + 0.2 not equal 0.3 in Python?', mr: 'Python मध्ये 0.1 + 0.2 हे 0.3 का होत नाही?' },
      a: { en: 'Floats are stored in binary, and 0.1 has no exact binary form, so the result is 0.30000000000000004. It is the same in most languages. For money use the decimal module, creating values from strings like Decimal("0.1"), or whole paise as integers. For comparing floats use math.isclose.', mr: 'Floats binary मध्ये साठवतात, आणि 0.1 चं नेमकं binary रूप नाही, म्हणून उत्तर 0.30000000000000004. बहुतेक languages मध्ये असंच. पैशांसाठी decimal module, Decimal("0.1") सारख्या strings वरून, किंवा पूर्ण पैसे integer मध्ये. Floats ताडायला math.isclose.' },
    },
    {
      q: { en: 'What is the difference between / , // and % ?', mr: '/ , // आणि % यात काय फरक आहे?' },
      a: { en: '/ is normal division and always gives a float: 7 / 2 is 3.5. // rounds down to a whole number: 7 // 2 is 3. % gives the remainder: 7 % 2 is 1. Be careful with negatives, because -7 // 2 is -4, not -3.', mr: '/ हा साधा भागाकार, नेहमी float देतो: 7 / 2 म्हणजे 3.5. // खालच्या पूर्ण संख्येवर नेतो: 7 // 2 म्हणजे 3. % बाकी देतो: 7 % 2 म्हणजे 1. Negative मध्ये जपून, कारण -7 // 2 हे -3 नाही, तर -4.' },
    },
  ],
  'py1-2': [
    {
      q: { en: 'What is the difference between a list and a tuple?', mr: 'List आणि tuple यात काय फरक आहे?' },
      a: { en: 'A list can change after it is made; a tuple cannot. I use a list for many items of the same kind, such as prices, and a tuple for a fixed group, such as (market, date). A tuple of simple values can be a dictionary key, a list cannot.', mr: 'List तयार झाल्यावर बदलता येते; tuple नाही. एकाच प्रकारच्या अनेक गोष्टींसाठी, जसं किंमती, list, आणि ठराविक गटासाठी, जसं (market, date), tuple. साध्या values चा tuple dictionary ची key होऊ शकतो, list नाही.' },
    },
    {
      q: { en: 'What is the difference between append() and extend()?', mr: 'append() आणि extend() यात काय फरक आहे?' },
      a: { en: 'append adds one item to the end. extend adds each item from another list. [1, 2].append([3, 4]) makes [1, 2, [3, 4]], while extend makes [1, 2, 3, 4]. Both change the list and return None, so writing x = x.append(3) loses the list.', mr: 'append शेवटी एक item जोडतं. extend दुसऱ्या list मधला प्रत्येक item जोडतं. [1, 2].append([3, 4]) ने [1, 2, [3, 4]] होतं, तर extend ने [1, 2, 3, 4]. दोन्ही list बदलतात आणि None देतात, म्हणून x = x.append(3) लिहिलं तर list हरवते.' },
    },
    {
      q: { en: 'How do you reverse a list, and what does list[::-1] do?', mr: 'List उलटी कशी कराल, आणि list[::-1] काय करतं?' },
      a: { en: 'list[::-1] is a slice with step -1, and it returns a new reversed list. list.reverse() reverses the same list in place and returns None. reversed(list) gives an iterator, good for a loop. I choose depending on whether the original order is still needed.', mr: 'list[::-1] ही step -1 ची slice, ती नवीन उलटी list देते. list.reverse() तीच list जागेवर उलटी करतं आणि None देतं. reversed(list) iterator देतं, loop साठी छान. मूळ क्रम अजून हवा आहे का यावरून निवडायचं.' },
    },
    {
      q: { en: 'Why is it a problem to remove items from a list while looping over it?', mr: 'Loop चालू असताना list मधून items काढणं का चुकीचं?' },
      a: { en: 'When an item is removed, the rest move one place to the left, and the loop skips the next one. So some bad rows stay without any error. The safe way is to build a new list with only the items to keep.', mr: 'Item काढला की बाकीचे एक जागा डावीकडे सरकतात, आणि loop पुढचा सोडतो. त्यामुळे काही वाईट rows error न येता राहतात. सुरक्षित पद्धत म्हणजे ठेवायच्या items ची नवीन list बनवणं.' },
    },
  ],
  'py1-3': [
    {
      q: { en: 'Which values are treated as false in an if statement?', mr: 'if मध्ये कोणत्या values false मानल्या जातात?' },
      a: { en: 'False, None, 0, 0.0, an empty string and empty collections. That is handy, but there is a trap with data: if not price treats a real price of 0 like a missing one. When I mean missing, I write if price is None.', mr: 'False, None, 0, 0.0, रिकामी string आणि रिकामी collections. सोयीचं, पण data मध्ये सापळा आहे: if not price खरी 0 किंमत नसल्यासारखी धरतं. नाही असं म्हणायचं असेल तर if price is None लिहायचं.' },
    },
    {
      q: { en: 'What is the difference between == and is?', mr: '== आणि is यात काय फरक आहे?' },
      a: { en: '== asks whether two values are equal. is asks whether they are the very same object. Two lists with the same content are equal but not the same object. I use is only for None, and == for normal values.', mr: '== दोन values समान आहेत का विचारतं. is त्या अगदी तोच object आहेत का. सारखा मजकूर असलेल्या दोन lists समान असतात, पण तोच object नाहीत. is फक्त None साठी, आणि साध्या values साठी ==.' },
    },
    {
      q: { en: 'What is short-circuit evaluation, and how does it help?', mr: 'Short-circuit evaluation म्हणजे काय, आणि त्याची मदत कशी होते?' },
      a: { en: 'With and, Python stops at the first false part; with or, at the first true part. So price is not None and price > 100 is safe, because the comparison never runs on None. In the opposite order it would raise a TypeError.', mr: 'and मध्ये Python पहिल्या false भागावर थांबतं; or मध्ये पहिल्या true भागावर. म्हणून price is not None and price > 100 सुरक्षित, कारण None वर तुलना होतच नाही. उलट क्रमाने TypeError येईल.' },
    },
    {
      q: { en: 'How would you decide which rows are "bad" in a data set?', mr: 'Data set मधल्या कोणत्या rows "वाईट" हे कसं ठरवाल?' },
      a: { en: 'By rules agreed with the people who use the data: required fields present, types right, values in range, known codes, no duplicates. I write each rule as a clear condition with its own reason. Then the report says how many rows failed each rule, not just "12 bad rows".', mr: 'Data वापरणाऱ्यांसोबत ठरवलेल्या नियमांनी: गरजेचे fields, बरोबर types, मर्यादेतल्या values, माहीत असलेले codes, duplicates नाहीत. प्रत्येक नियम स्वतःच्या कारणासह स्पष्ट अट म्हणून लिहायचा. मग report फक्त "12 वाईट rows" नाही, तर कोणत्या नियमात किती fail झाल्या ते सांगतो.' },
    },
  ],
  'py1-4': [
    {
      q: { en: 'What is a dictionary, and when do you use it instead of a list?', mr: 'Dictionary म्हणजे काय, आणि list ऐवजी ती कधी वापरता?' },
      a: { en: 'It stores values under keys, so I can look one up directly without searching. A list is right for ordered items; a dictionary is right for records or lookups, such as price by product code. Since Python 3.7 it also keeps the order in which keys were added.', mr: 'ती values keys खाली ठेवते, म्हणून न शोधता थेट मिळतात. क्रमाने असलेल्या गोष्टींसाठी list; नोंदी किंवा lookup साठी, जसं product code वरून किंमत, dictionary. Python 3.7 पासून keys ज्या क्रमाने आल्या तो क्रमही राहतो.' },
    },
    {
      q: { en: "What is the difference between d['key'] and d.get('key')?", mr: "d['key'] आणि d.get('key') यात काय फरक आहे?" },
      a: { en: "d['key'] raises KeyError when the key is missing. get returns None or the default I give. For a required field I want the error, because it shows the problem at once. For an optional field I use get.", mr: "Key नसेल तर d['key'] KeyError देतं. get None किंवा दिलेली default value देतं. गरजेच्या field साठी error च हवा, कारण प्रश्न लगेच दिसतो. ऐच्छिक field साठी get." },
    },
    {
      q: { en: 'How would you count how often each word appears in a list?', mr: 'List मध्ये प्रत्येक शब्द किती वेळा येतो हे कसं मोजाल?' },
      a: { en: 'Loop and use counts[word] = counts.get(word, 0) + 1. In real code I use collections.Counter(words), which does the same in one line and has most_common(). I first make the words lower case and trimmed, or Tea and tea are counted separately.', mr: 'Loop करून counts[word] = counts.get(word, 0) + 1. खऱ्या code मध्ये collections.Counter(words), जे तेच एका ओळीत करतं आणि most_common() ही देतं. आधी शब्द लहान अक्षरांत आणि spaces काढून घ्यायचे, नाहीतर Tea आणि tea वेगळे मोजले जातात.' },
    },
    {
      q: { en: 'Why is looking up a key in a dictionary so fast?', mr: 'Dictionary मध्ये key शोधणं इतकं जलद का?' },
      a: { en: 'It uses a hash table. Python calculates a number from the key and goes almost straight to the place, so the time stays about the same with ten or ten million keys. Searching a list checks items one by one. That is also why keys must be hashable, such as strings or tuples.', mr: 'ती hash table वापरते. Python key वरून एक संख्या काढून जवळजवळ थेट त्या जागी जातं, म्हणून दहा keys असोत की एक कोटी, वेळ साधारण तेवढाच. List मध्ये एकेक item पाहावा लागतो. म्हणूनच keys hashable हव्यात, जसं strings किंवा tuples.' },
    },
  ],
  'py1-5': [
    {
      q: { en: 'What is the difference between print and return?', mr: 'print आणि return यात काय फरक आहे?' },
      a: { en: 'print shows text to a person. return gives a value back to the code that called the function, so it can be used further or tested. A function that only prints returns None, and total = add(2, 3) would then be None.', mr: 'print माणसाला text दाखवतं. return function ला call करणाऱ्या code ला value परत देतं, म्हणजे ती पुढे वापरता किंवा तपासता येते. फक्त print करणारं function None देतं, आणि मग total = add(2, 3) हे None होतं.' },
    },
    {
      q: { en: 'What is wrong with a mutable default argument such as def add(item, items=[])?', mr: 'def add(item, items=[]) सारख्या mutable default argument मध्ये काय चूक आहे?' },
      a: { en: 'The default list is created only once, when the function is defined, and is shared by all calls. The second call still sees the items from the first. The usual fix is items=None and, inside, if items is None: items = [].', mr: 'Default list फक्त एकदाच, function तयार होताना बनते आणि सगळे calls तीच वापरतात. दुसऱ्या call ला पहिल्याचे items दिसतात. नेहमीचा उपाय: items=None आणि आत if items is None: items = [].' },
    },
    {
      q: { en: 'What are *args and **kwargs?', mr: '*args आणि **kwargs म्हणजे काय?' },
      a: { en: '*args collects extra positional arguments into a tuple, and **kwargs collects extra named arguments into a dictionary. They let a function accept a flexible number of inputs, for example when it passes everything on to another function. For normal functions, clear named parameters are easier to read.', mr: '*args जास्तीचे positional arguments tuple मध्ये, आणि **kwargs जास्तीचे नाव असलेले arguments dictionary मध्ये गोळा करतं. Function ला लवचिक संख्येने inputs घेता येतात, उदा. सगळं दुसऱ्या function ला पुढे देताना. साध्या functions साठी स्पष्ट नावांचे parameters वाचायला सोपे.' },
    },
    {
      q: { en: 'How do you test a Python function?', mr: 'Python function कसं तपासता?' },
      a: { en: 'With pytest: a file named test_something.py, functions starting with test_, and plain assert statements. I cover a normal case, the boundaries, empty input and input that should raise, using pytest.raises. Small functions that return values are far easier to test than long ones that print.', mr: 'pytest ने: test_something.py नावाची file, test_ ने सुरू होणारी functions, आणि साधे assert. नेहमीचं प्रकरण, सीमा, रिकामं input, आणि pytest.raises वापरून error यायला हवा असं input. Value देणारी छोटी functions, print करणाऱ्या लांब functions पेक्षा तपासायला खूप सोपी.' },
    },
  ],
  'py1-6': [
    {
      q: { en: 'How do you structure a data cleaning script?', mr: 'Data cleaning script ची रचना कशी करता?' },
      a: { en: 'As small functions: read, clean, validate, summarise, report, and a short main that calls them in order. Each function can be tested alone. If the final number is wrong, I check the output of each step and quickly find which one is responsible.', mr: 'छोटी functions: read, clean, validate, summarise, report, आणि त्यांना क्रमाने बोलावणारा छोटा main. प्रत्येक function वेगळं तपासता येतं. शेवटचा आकडा चुकला तर प्रत्येक पायरीचं output पाहून जबाबदार पायरी पटकन सापडते.' },
    },
    {
      q: { en: 'What is the difference between cleaning and validating data?', mr: 'Data साफ करणं आणि validate करणं यात काय फरक आहे?' },
      a: { en: 'Cleaning fixes the form without changing the meaning, such as removing spaces or turning "₹1,200" into 1200. Validating decides whether the value is acceptable. I clean first and validate afterwards. I never "clean" by guessing, for example by filling a missing price with the average and not telling anyone.', mr: 'Cleaning अर्थ न बदलता रूप दुरुस्त करतं, जसं spaces काढणं किंवा "₹1,200" चं 1200. Validating value चालेल का ते ठरवतं. आधी clean, मग validate. अंदाजाने "clean" कधीच नाही, उदा. कोणालाही न सांगता नसलेल्या किंमतीच्या जागी सरासरी भरणं.' },
    },
    {
      q: { en: 'How do you prove that no rows were lost in your script?', mr: 'तुमच्या script मध्ये एकही row हरवली नाही हे कसं सिद्ध कराल?' },
      a: { en: 'Count at every step and reconcile: rows read must equal good rows plus rejected rows. I put that as an assert in the script, so it stops if the numbers do not match. The rejected rows are kept in a file with the reason.', mr: 'प्रत्येक पायरीवर मोजून ताळमेळ: वाचलेल्या rows = चांगल्या + नाकारलेल्या. ते script मध्ये assert म्हणून ठेवायचं, म्हणजे आकडे जुळले नाहीत तर ती थांबते. नाकारलेल्या rows कारणासह file मध्ये जपायच्या.' },
    },
    {
      q: { en: 'Your script works on the sample but fails on the real file. How do you find the reason?', mr: 'Script sample वर चालते पण खऱ्या file वर fail होते. कारण कसं शोधाल?' },
      a: { en: 'The traceback gives the line; then I print the row that caused it with its row number. Usually it is an empty value, a comma inside a number, a different encoding or an extra header. I add that row to my test cases, so the same surprise cannot come back.', mr: 'Traceback ओळ देतो; मग ज्या row मुळे झालं ती row number सह print करायची. सहसा रिकामी value, number मधला comma, वेगळं encoding किंवा जास्तीचा header असतो. ती row test cases मध्ये जोडायची, म्हणजे तोच धक्का पुन्हा बसत नाही.' },
    },
    {
      q: { en: "How does a tester's experience help in data engineering?", mr: 'Tester चा अनुभव data engineering मध्ये कसा उपयोगी पडतो?' },
      a: { en: 'Testers think about edge cases, empty values, duplicates and "what if it runs twice", and those are exactly what break pipelines. They also know how to compare expected with actual and how to write clear bug reports. The new part is building the pipeline, not the way of thinking.', mr: 'Testers सीमा, रिकाम्या values, duplicates आणि "हे दोनदा चाललं तर?" असा विचार करतात, आणि pipelines नेमक्या त्यानेच मोडतात. Expected आणि actual ताडणं आणि स्पष्ट bug report लिहिणंही त्यांना येतं. नवीन भाग म्हणजे pipeline बनवणं, विचार करण्याची पद्धत नाही.' },
    },
  ],
  'py2-1': [
    {
      q: { en: 'Why use the with statement when opening a file?', mr: 'File उघडताना with का वापरतात?' },
      a: { en: 'It closes the file automatically, even if an error happens inside the block. An unclosed file can lose data that was not yet written, and on Windows it may stay locked. The same pattern is used for database connections and locks.', mr: 'Block मध्ये error आला तरी ते file आपोआप बंद करतं. बंद न केलेल्या file मध्ये अजून न लिहिलेला data हरवू शकतो, आणि Windows वर ती lock राहू शकते. Database connections आणि locks साठीही हाच pattern वापरतात.' },
    },
    {
      q: { en: "Why not read a CSV with line.split(',')?", mr: "CSV line.split(',') ने का वाचायची नाही?" },
      a: { en: 'A value may contain a comma inside quotes, like "Patil, Asha", and split would cut it into two columns. Values can even contain line breaks. The csv module handles quotes correctly, and DictReader also lets me use column names instead of positions.', mr: 'Quotes मधल्या value मध्ये comma असू शकतो, जसं "Patil, Asha", आणि split त्याचे दोन columns करेल. Values मध्ये नवीन ओळही असू शकते. csv module quotes नीट हाताळतं, आणि DictReader मुळे जागेऐवजी column ची नावं वापरता येतात.' },
    },
    {
      q: { en: 'How do you process a file that is larger than memory?', mr: 'Memory पेक्षा मोठी file कशी process कराल?' },
      a: { en: 'Do not load it all with read(). Loop over it line by line, because Python reads only a little at a time, and keep only running totals or write results as you go. In pandas, chunksize does the same. For really big data I would use Spark or a warehouse.', mr: 'read() ने सगळी load करायची नाही. ओळी-ओळीने loop करायचा, कारण Python एका वेळी थोडंच वाचतं, आणि फक्त चालू बेरजा ठेवायच्या किंवा निकाल लिहीत जायचं. pandas मध्ये chunksize तेच करतं. खरंच मोठ्या data साठी Spark किंवा warehouse.' },
    },
    {
      q: { en: 'Marathi names look broken after reading a file. What is the cause?', mr: 'File वाचल्यावर मराठी नावं तुटलेली दिसतात. कारण काय?' },
      a: { en: 'The file was written in one encoding and read in another. I open it with encoding="utf-8". If the file came from Excel, utf-8-sig also removes the hidden mark at the start, which otherwise sticks to the first column name. If neither works, I ask the sender which encoding they use.', mr: 'File एका encoding मध्ये लिहिली आणि दुसऱ्यात वाचली गेली. encoding="utf-8" ने उघडायची. Excel मधून आलेली असेल तर utf-8-sig सुरुवातीची लपलेली खूणही काढतं, जी नाहीतर पहिल्या column च्या नावाला चिकटते. दोन्हीने जमलं नाही तर पाठवणाऱ्याला encoding विचारायचं.' },
    },
  ],
  'py2-2': [
    {
      q: { en: 'What is the difference between json.load and json.loads?', mr: 'json.load आणि json.loads यात काय फरक आहे?' },
      a: { en: 'load reads from an open file, loads reads from a string; the s stands for string. dump and dumps are the same pair for writing. After an API call with the requests library, response.json() does the parsing for me.', mr: 'load उघड्या file मधून वाचतं, loads string मधून; s म्हणजे string. लिहायला dump आणि dumps ही तशीच जोडी. requests library ने API call केला तर response.json() हे काम करून देतं.' },
    },
    {
      q: { en: 'How do you flatten nested JSON into rows?', mr: 'Nested JSON च्या rows कशा कराल?' },
      a: { en: 'Decide what one row means, for example one order item. Then loop from the outside in, and copy the outer values, such as order id and date, into each inner row. pandas.json_normalize can do simple cases. I check orders with no items, or they vanish silently.', mr: 'एक row म्हणजे काय ते ठरवायचं, उदा. एक order item. मग बाहेरून आत loop करून order id आणि date सारख्या बाहेरच्या values प्रत्येक आतल्या row मध्ये घालायच्या. सोप्या प्रकरणांसाठी pandas.json_normalize चालतं. Items नसलेल्या orders तपासायच्या, नाहीतर त्या नकळत गायब होतात.' },
    },
    {
      q: { en: 'CSV or JSON: when do you use which?', mr: 'CSV की JSON: कोणतं कधी वापरता?' },
      a: { en: 'CSV for flat tables: small, and it opens in Excel, but everything is text and there are no types. JSON for nested data and APIs: it keeps numbers, true or false, and null, but repeats the field names. For large analytics data, a column format such as Parquet is better than both.', mr: 'सपाट tables साठी CSV: छोटी आणि Excel मध्ये उघडते, पण सगळं text, types नाहीत. Nested data आणि APIs साठी JSON: numbers, true किंवा false आणि null जपतं, पण field ची नावं पुन्हा पुन्हा येतात. मोठ्या analytics data साठी Parquet सारखं column format दोन्हींपेक्षा चांगलं.' },
    },
    {
      q: { en: 'An API you read daily suddenly adds or removes a field. How should your code behave?', mr: 'रोज वाचत असलेल्या API ने अचानक field जोडलं किंवा काढलं. तुमचा code कसा वागायला हवा?' },
      a: { en: 'An extra field should not break it. A missing required field should stop the run with a clear message, because filling every row with empty values is worse. Optional fields are read with get. I also log the fields that are new, so the team notices the change.', mr: 'जास्तीच्या field ने ते मोडू नये. गरजेचं field नसेल तर स्पष्ट message सह run थांबायला हवी, कारण प्रत्येक row मध्ये रिकामी value भरणं जास्त वाईट. ऐच्छिक fields get ने वाचायचे. नवीन fields log करायचे, म्हणजे team च्या लक्षात बदल येतो.' },
    },
  ],
  'py2-3': [
    {
      q: { en: 'Explain try, except, else and finally.', mr: 'try, except, else आणि finally समजावून सांगा.' },
      a: { en: 'try holds the code that may fail. except handles a given error. else runs only if there was no error. finally always runs and is used for cleaning up. I keep the try block small, so I know exactly which line I am protecting.', mr: 'try मध्ये fail होऊ शकणारा code. except ठराविक error हाताळतं. else फक्त error नसेल तर चालतं. finally नेहमी चालतं, साफसफाईसाठी. try block छोटा ठेवायचा, म्हणजे नेमकी कोणती ओळ जपतोय ते कळतं.' },
    },
    {
      q: { en: 'Why is a bare except: or except Exception: pass dangerous?', mr: 'नुसतं except: किंवा except Exception: pass धोकादायक का?' },
      a: { en: 'It hides every problem, even a typo in my own code, and the pipeline finishes "successfully" with missing data. A bare except also catches Ctrl+C. I catch only the errors I expect, such as ValueError, and I log or count each one.', mr: 'ते प्रत्येक प्रश्न लपवतं, स्वतःच्या code मधला टायपोही, आणि data गहाळ असूनही pipeline "यशस्वी" संपते. नुसतं except Ctrl+C सुद्धा पकडतं. फक्त अपेक्षित errors पकडायचे, जसं ValueError, आणि प्रत्येक log किंवा मोजायचा.' },
    },
    {
      q: { en: 'When should a pipeline stop, and when should it skip a bad row?', mr: 'Pipeline कधी थांबायला हवी आणि वाईट row कधी सोडायची?' },
      a: { en: 'Skip and quarantine when the problem is in one row, such as a bad date. Stop when it affects everything: a missing column, an empty file, no database. I also set a limit, for example more than 5% bad rows stops the run, because then something larger is probably wrong.', mr: 'प्रश्न एका row चा असेल, जसं चुकीची तारीख, तर ती सोडून quarantine करायची. सगळ्यांवर परिणाम असेल तर थांबायचं: column गहाळ, रिकामी file, database नाही. मर्यादाही ठेवायची, उदा. 5% पेक्षा जास्त वाईट rows असतील तर run थांबते, कारण मग बहुधा मोठं काहीतरी चुकलंय.' },
    },
    {
      q: { en: 'Which errors should you retry automatically?', mr: 'कोणते errors आपोआप retry करायचे?' },
      a: { en: 'Temporary ones: a timeout, a dropped connection, a 429 or a 503. Wait a little longer each time and stop after a few tries. Do not retry a bad date or a wrong password, since the result will be the same. The step must also be safe to run twice.', mr: 'तात्पुरते: timeout, तुटलेलं connection, 429 किंवा 503. प्रत्येक वेळी थोडं जास्त थांबायचं आणि काही प्रयत्नांनंतर सोडायचं. चुकीची तारीख किंवा password retry करायचा नाही, निकाल तोच येणार. ती पायरी दोनदा चालली तरी सुरक्षितही असायला हवी.' },
    },
  ],
  'py2-4': [
    {
      q: { en: 'How do you handle missing values in a data set?', mr: 'Data set मधल्या नसलेल्या values कशा हाताळता?' },
      a: { en: 'First find out why they are missing and how many. Then choose with the business: keep them as NULL, drop the row, or fill with an agreed value. I never put zero for an unknown price, because it pulls the average down and looks like real data.', mr: 'आधी त्या का नाहीत आणि किती ते शोधायचं. मग business सोबत ठरवायचं: NULL ठेवायची, row सोडायची, की ठरलेली value भरायची. माहीत नसलेल्या किंमतीला शून्य कधीच नाही, कारण सरासरी खाली येते आणि तो खरा data वाटतो.' },
    },
    {
      q: { en: 'How do you remove duplicates in Python and keep the order?', mr: 'Python मध्ये क्रम राखून duplicates कसे काढाल?' },
      a: { en: 'For simple values, list(dict.fromkeys(items)). For records, keep a set of keys already seen, such as (market, crop, date), and add a row only if its key is new. A set alone removes duplicates but does not keep the order. I also decide which copy wins: the first or the latest.', mr: 'साध्या values साठी list(dict.fromkeys(items)). नोंदींसाठी आधी पाहिलेल्या keys चा set, जसं (market, crop, date), आणि key नवीन असेल तरच row घ्यायची. नुसता set duplicates काढतो पण क्रम ठेवत नाही. कोणती प्रत ठेवायची, पहिली की ताजी, तेही ठरवायचं.' },
    },
    {
      q: { en: 'How do you deal with dates that arrive in different formats?', mr: 'वेगवेगळ्या formats मध्ये येणाऱ्या तारखा कशा हाताळता?' },
      a: { en: 'Parse each with datetime.strptime in the format its source really uses, and store all of them as ISO, YYYY-MM-DD. 03/04/2026 is ambiguous, so I never guess from the value; I find out the format per source. A date that does not parse is rejected with a reason.', mr: 'प्रत्येक तारीख तिचा source खरंच वापरतो त्या format ने datetime.strptime ने वाचायची, आणि सगळ्या ISO, YYYY-MM-DD, मध्ये ठेवायच्या. 03/04/2026 संदिग्ध आहे, म्हणून value वरून अंदाज नाही; source नुसार format शोधायचं. न वाचता येणारी तारीख कारणासह नाकारायची.' },
    },
    {
      q: { en: 'How do you handle the same thing written in different ways, like "Bombay" and "Mumbai"?', mr: 'तीच गोष्ट वेगवेगळी लिहिलेली, जसं "Bombay" आणि "Mumbai", कशी हाताळता?' },
      a: { en: 'First normalise spaces and capitals, then use a mapping table from each variant to one official name. The mapping is kept as data, so the business can extend it without a code change. Unknown names go to a review list instead of being guessed.', mr: 'आधी spaces आणि मोठी-लहान अक्षरं सारखी करायची, मग प्रत्येक रूपावरून एका अधिकृत नावाकडे नेणारं mapping table. Mapping data म्हणून ठेवायचं, म्हणजे code न बदलता business ते वाढवू शकतं. अनोळखी नावं अंदाज न लावता review यादीत.' },
    },
  ],
  'py2-5': [
    {
      q: { en: 'What is a list comprehension? When would you avoid it?', mr: 'List comprehension म्हणजे काय? ते कधी टाळाल?' },
      a: { en: 'It builds a list in one line: [p * 2 for p in prices if p > 0]. It is short and clear for a simple change or filter. If it needs several conditions, error handling or nested loops, a normal for loop is easier to read and debug.', mr: 'एका ओळीत list बनवणं: [p * 2 for p in prices if p > 0]. साध्या बदलासाठी किंवा filter साठी छोटं आणि स्पष्ट. अनेक अटी, error handling किंवा nested loops लागत असतील तर साधा for loop वाचायला आणि debug करायला सोपा.' },
    },
    {
      q: { en: 'What is defaultdict, and how is it different from a normal dict?', mr: 'defaultdict म्हणजे काय, आणि ते साध्या dict पेक्षा कसं वेगळं?' },
      a: { en: 'defaultdict(list) creates an empty list the first time a key is used, so I can write groups[city].append(row) without checking first. One surprise is that only reading a missing key with square brackets also creates it. get does not.', mr: 'defaultdict(list) key पहिल्यांदा वापरली की रिकामी list तयार करतं, म्हणून आधी न तपासता groups[city].append(row) लिहिता येतं. एक गंमत: नसलेली key square brackets ने नुसती वाचली तरी ती तयार होते. get ने होत नाही.' },
    },
    {
      q: { en: 'How do you sort a list of dictionaries by a value?', mr: 'Dictionaries ची list एका value नुसार कशी sort कराल?' },
      a: { en: 'sorted(rows, key=lambda r: r["price"], reverse=True). For a second rule, return a tuple: key=lambda r: (-r["price"], r["name"]). sorted returns a new list, while rows.sort() changes the original. A None price raises a TypeError, so I handle missing values first.', mr: 'sorted(rows, key=lambda r: r["price"], reverse=True). दुसऱ्या नियमासाठी tuple: key=lambda r: (-r["price"], r["name"]). sorted नवीन list देतं, rows.sort() मूळच बदलतं. price None असेल तर TypeError येतो, म्हणून आधी नसलेल्या values हाताळायच्या.' },
    },
    {
      q: { en: 'How would you do GROUP BY with SUM in Python, and when would you leave it to SQL?', mr: 'Python मध्ये GROUP BY आणि SUM कसं कराल, आणि ते SQL वर कधी सोडाल?' },
      a: { en: 'With a dictionary of totals per key, or df.groupby("city")["amount"].sum() in pandas. If the data is already in a database, I do it in SQL, because moving millions of rows to Python just to add them up is slow. Python is right when the data comes from files or needs complex logic.', mr: 'प्रत्येक key ची बेरीज ठेवणाऱ्या dictionary ने, किंवा pandas मध्ये df.groupby("city")["amount"].sum(). Data आधीच database मध्ये असेल तर SQL, कारण फक्त बेरजेसाठी लाखो rows Python कडे आणणं मंद. Data files मधून येत असेल किंवा गुंतागुंतीचं logic असेल तर Python योग्य.' },
    },
  ],
  'py2-6': [
    {
      q: { en: 'Walk me through a simple ETL pipeline you would build.', mr: 'तुम्ही बनवाल अशी साधी ETL pipeline समजावून सांगा.' },
      a: { en: "Extract: read the day's CSV and JSON files without changing them. Transform: clean names and dates, validate, remove duplicates, and send bad rows to a reject file with a reason. Load: write the good rows and a summary. At the end I check that rows read equal loaded plus rejected.", mr: 'Extract: त्या दिवसाच्या CSV आणि JSON files न बदलता वाचायच्या. Transform: नावं आणि तारखा साफ, validate, duplicates काढणं, आणि वाईट rows कारणासह reject file मध्ये. Load: चांगल्या rows आणि summary लिहायची. शेवटी वाचलेल्या rows = load झालेल्या + नाकारलेल्या हे तपासायचं.' },
    },
    {
      q: { en: 'How do you make a pipeline safe to run twice?', mr: 'Pipeline दोनदा चालली तरी सुरक्षित कशी कराल?' },
      a: { en: 'Make the result the same after each run. Overwrite the output for that day instead of appending, or use an upsert on a unique key. File names come from the business date, not from the current time. Then after a failure anyone can simply run it again.', mr: 'प्रत्येक run नंतर निकाल सारखाच हवा. Append न करता त्या दिवसाचं output overwrite करायचं, किंवा unique key वर upsert. File ची नावं सध्याच्या वेळेवरून नाही, business date वरून. मग failure नंतर कोणीही सरळ पुन्हा चालवू शकतं.' },
    },
    {
      q: { en: 'How do you monitor a pipeline that runs every night?', mr: 'रोज रात्री चालणाऱ्या pipeline वर लक्ष कसं ठेवाल?' },
      a: { en: 'Log the start, end, rows read, loaded and rejected, and send an alert on failure. An alert is also needed when it did not run at all, or when the row count is far from normal. A job that finishes green with zero rows is a classic silent failure.', mr: 'सुरुवात, शेवट, वाचलेल्या, load झालेल्या आणि नाकारलेल्या rows log करायच्या, आणि failure वर alert. ती चाललीच नाही, किंवा row count नेहमीपेक्षा खूप वेगळा असेल तेव्हाही alert हवा. शून्य rows सह green संपणारा job म्हणजे नेहमीचं मूक failure.' },
    },
    {
      q: { en: 'How do you test a data pipeline?', mr: 'Data pipeline कशी तपासता?' },
      a: { en: 'Unit tests for each transform function, then the whole pipeline on a small input where I know the exact output. That input includes an empty file, a missing column, duplicates and bad dates. In production, checks after every load confirm counts, NULLs and totals against the source.', mr: 'प्रत्येक transform function साठी unit tests, मग नेमकं output माहीत असलेल्या छोट्या input वर पूर्ण pipeline. त्या input मध्ये रिकामी file, गहाळ column, duplicates आणि चुकीच्या तारखा हव्यात. Production मध्ये प्रत्येक load नंतर counts, NULL आणि बेरजा source शी ताडणारे checks.' },
    },
    {
      q: { en: "Yesterday's numbers were wrong and were already published. What do you do?", mr: 'कालचे आकडे चुकले आणि ते आधीच प्रसिद्ध झाले. काय कराल?' },
      a: { en: 'Tell the users first, so nobody decides on wrong numbers. Then find the cause, fix it, and rerun the day from the raw files, which is why raw data is always kept. After checking the corrected numbers, I publish them with a note, and add a check that would have caught it.', mr: 'आधी वापरणाऱ्यांना सांगायचं, म्हणजे चुकीच्या आकड्यांवर कोणी निर्णय घेत नाही. मग कारण शोधून दुरुस्त करायचं आणि कच्च्या files वरून तो दिवस पुन्हा चालवायचा; म्हणूनच कच्चा data नेहमी ठेवतात. दुरुस्त आकडे तपासून टीपेसह प्रसिद्ध करायचे, आणि हे पकडणारा check जोडायचा.' },
    },
  ],
}
