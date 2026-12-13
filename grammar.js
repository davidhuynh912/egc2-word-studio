"use strict";

const grammarTenseForms = {};
const grammarTenseFormsVi = {};

function tense(key, title, titleVi, affirmative, negative, auxiliary, tail, tailVi, subjectQuestion, subjectQuestionVi) {
  grammarTenseForms[key] = {
    title,
    patterns: [affirmative[0], negative[0], `${auxiliary} + subject + ${tail}?`,
      `Wh-word + ${auxiliary.toLowerCase()} + subject + ${tail}?`],
    subjectQuestion,
  };
  grammarTenseFormsVi[key] = {
    title: titleVi,
    patterns: [affirmative[1], negative[1], `${auxiliary} + chủ ngữ + ${tailVi}?`,
      `Từ để hỏi + ${auxiliary.toLowerCase()} + chủ ngữ + ${tailVi}?`],
    subjectQuestion: subjectQuestionVi,
  };
}

tense("present", "Simple present", "Hiện tại đơn",
  ["Subject + base verb (add -s/-es with he/she/it)", "Chủ ngữ + động từ nguyên mẫu (thêm -s/-es với he/she/it)"],
  ["Subject + do/does not + base verb", "Chủ ngữ + do/does not + động từ nguyên mẫu"],
  "Do/Does", "base verb", "động từ nguyên mẫu", "Who leads the group?", "Ai lãnh đạo nhóm?");
tense("presentBe", "Simple present with be", "Hiện tại đơn với be",
  ["Subject + am/is/are + complement", "Chủ ngữ + am/is/are + bổ ngữ"],
  ["Subject + am/is/are + not + complement", "Chủ ngữ + am/is/are + not + bổ ngữ"],
  "Am/Is/Are", "complement", "bổ ngữ", "Who is ready?", "Ai đã sẵn sàng?");
tense("progressive", "Present progressive", "Hiện tại tiếp diễn",
  ["Subject + am/is/are + verb-ing", "Chủ ngữ + am/is/are + động từ thêm -ing"],
  ["Subject + am/is/are + not + verb-ing", "Chủ ngữ + am/is/are + not + động từ thêm -ing"],
  "Am/Is/Are", "verb-ing", "động từ thêm -ing", "Who is building the new road?", "Ai đang xây đường mới?");
tense("perfect", "Present perfect", "Hiện tại hoàn thành",
  ["Subject + have/has + past participle", "Chủ ngữ + have/has + quá khứ phân từ"],
  ["Subject + have/has + not + past participle", "Chủ ngữ + have/has + not + quá khứ phân từ"],
  "Have/Has", "past participle", "quá khứ phân từ", "Who has tried the new app?", "Ai đã thử ứng dụng mới?");
tense("presentPassive", "Simple present passive", "Bị động ở hiện tại đơn",
  ["Subject + am/is/are + past participle", "Chủ ngữ + am/is/are + quá khứ phân từ"],
  ["Subject + am/is/are + not + past participle", "Chủ ngữ + am/is/are + not + quá khứ phân từ"],
  "Am/Is/Are", "past participle", "quá khứ phân từ", "What is added first?", "Thứ gì được thêm vào trước?");
tense("past", "Simple past active", "Quá khứ đơn chủ động",
  ["Subject + past verb", "Chủ ngữ + động từ ở dạng quá khứ"],
  ["Subject + did not + base verb", "Chủ ngữ + did not + động từ nguyên mẫu"],
  "Did", "base verb", "động từ nguyên mẫu", "Who designed the game?", "Ai đã thiết kế trò chơi?");
tense("pastPassive", "Simple past passive", "Bị động ở quá khứ đơn",
  ["Subject + was/were + past participle", "Chủ ngữ + was/were + quá khứ phân từ"],
  ["Subject + was/were + not + past participle", "Chủ ngữ + was/were + not + quá khứ phân từ"],
  "Was/Were", "past participle", "quá khứ phân từ", "What was discovered in 1928?", "Thứ gì được phát hiện vào năm 1928?");
tense("will", "Future with will", "Tương lai với will",
  ["Subject + will + base verb", "Chủ ngữ + will + động từ nguyên mẫu"],
  ["Subject + will not + base verb", "Chủ ngữ + will not + động từ nguyên mẫu"],
  "Will", "base verb", "động từ nguyên mẫu", "Who will answer the call?", "Ai sẽ trả lời cuộc gọi?");
tense("going", "Future with be going to", "Tương lai với be going to",
  ["Subject + am/is/are + going to + base verb", "Chủ ngữ + am/is/are + going to + động từ nguyên mẫu"],
  ["Subject + am/is/are + not + going to + base verb", "Chủ ngữ + am/is/are + not + going to + động từ nguyên mẫu"],
  "Am/Is/Are", "going to + base verb", "going to + động từ nguyên mẫu", "Who is going to start the meeting?", "Ai sẽ bắt đầu cuộc họp?");

function grammarLessonKey(lesson) {
  return `${lesson.unit}-${lesson.section}-${lesson.page}`;
}

const grammarLessons = [];
const grammarLessonsVi = {};
function lesson(unit, section, title, meaning, use, rules, example, tables = {}, extra = {}) {
  const page = 21 + (unit - 1) * 18;
  const english = { unit, section, page, title: title[0], meaning: meaning[0], use: use[0],
    form: rules.map(pair => pair[0]), examples: [example[0]],
    formTables: Object.fromEntries(Object.entries(tables).map(([key, rows]) => [key, rows.map(pair => pair[0])])),
    pages: extra.pages, quantityTable: extra.quantityTable };
  grammarLessons.push(english);
  grammarLessonsVi[grammarLessonKey(english)] = {
    title: title[1], meaning: meaning[1], use: use[1], form: rules.map(pair => pair[1]),
    examples: [example[1]],
    formTables: Object.fromEntries(Object.entries(tables).map(([key, rows]) => [key, rows.map(pair => pair[1])])),
    quantityTable: extra.quantityVi,
  };
}

const presentExamples = [
  ["Mai leads the group.", "Mai lãnh đạo nhóm."],
  ["Mai doesn’t lead the group.", "Mai không lãnh đạo nhóm."],
  ["Does Mai lead the group?", "Mai có lãnh đạo nhóm không?"],
  ["Which group does Mai lead?", "Mai lãnh đạo nhóm nào?"],
];
const bePresent = ["With be, use am/is/are directly. For example: She is ready. She is not ready. Is she ready? Why is she ready so early?",
  "Với động từ be, dùng trực tiếp am/is/are. Ví dụ: Cô ấy đã sẵn sàng. Cô ấy chưa sẵn sàng. Cô ấy đã sẵn sàng chưa? Tại sao cô ấy sẵn sàng sớm vậy?"];
lesson(1, "LS", ["Simple present questions", "Câu hỏi ở hiện tại đơn"],
  ["Yes/no questions check a fact. Wh- questions ask for a specific detail.", "Câu hỏi Có/Không dùng để xác nhận thông tin. Câu hỏi Wh- dùng để hỏi chi tiết."],
  ["Use these forms to ask about routines, interests or personal information in an interview.", "Dùng các mẫu này để hỏi về thói quen, sở thích hoặc thông tin cá nhân trong phỏng vấn."],
  [bePresent, ["After does, keep the main verb in its base form.", "Sau does, giữ động từ chính ở dạng nguyên mẫu."]],
  ["What do your friends usually do at weekends?", "Bạn bè của bạn thường làm gì vào cuối tuần?"], { present: presentExamples });
lesson(1, "WR", ["The simple present tense", "Thì hiện tại đơn"],
  ["The simple present describes habits, facts and characteristics.", "Hiện tại đơn diễn tả thói quen, sự thật và đặc điểm."],
  ["Use it to describe a person’s character or typical behaviour.", "Dùng thì này để miêu tả tính cách hoặc hành vi thường gặp."],
  [bePresent, ["Use has with he, she and it. After does, use have.", "Dùng has với he, she, it. Sau does, dùng have."]],
  ["A good leader listens to everyone.", "Một người lãnh đạo tốt lắng nghe mọi người."], {
    present: presentExamples,
    presentBe: [["She is ready.", "Cô ấy đã sẵn sàng."], ["She is not ready.", "Cô ấy chưa sẵn sàng."],
      ["Is she ready?", "Cô ấy đã sẵn sàng chưa?"], ["Why is she ready so early?", "Tại sao cô ấy sẵn sàng sớm vậy?"]],
  });
lesson(2, "LS", ["Adverbs of frequency", "Trạng từ chỉ tần suất"],
  ["Frequency words show how often an action happens.", "Các từ chỉ tần suất cho biết một hành động xảy ra thường xuyên đến mức nào."],
  ["Use them to compare routines and sleep habits.", "Dùng chúng để so sánh lịch sinh hoạt và thói quen ngủ."],
  [["Put always, usually, often and never before a main verb and after be.", "Đặt always, usually, often và never trước động từ chính và sau be."],
   ["How often asks about frequency. Usually and sometimes give approximate frequency.", "How often dùng để hỏi tần suất. Usually và sometimes cho biết tần suất tương đối."]],
  ["Ali usually wakes up early, but he is sometimes tired.", "Ali thường thức dậy sớm, nhưng đôi khi cậu ấy mệt."]);
lesson(2, "WR", ["Determiners of quantity", "Từ hạn định chỉ số lượng"],
  ["Quantity determiners tell us how many items or how much of something there is.", "Từ hạn định chỉ số lượng cho biết có bao nhiêu vật hoặc bao nhiêu lượng chất."],
  ["Choose a determiner that fits the type of noun and the quantity you mean.", "Chọn từ hạn định phù hợp với loại danh từ và lượng muốn diễn đạt."],
  [["Ask How many + plural count noun? or How much + non-count noun?", "Đặt câu hỏi How many với danh từ đếm được số nhiều, hoặc How much với danh từ không đếm được."]],
  ["How much free time do you have after class?", "Bạn có bao nhiêu thời gian rảnh sau giờ học?"], {}, {
    quantityTable: [
      ["Plural count nouns", "a couple of, a few, a (large) number of, (not) many, several, three", "We have several classes."],
      ["Non-count nouns", "a great deal of, a little, (not) much", "I have a little time."],
      ["Both", "a lot of, lots of, all, (not) any, no, plenty of, some", "We have some classes and some free time."],
    ],
    quantityVi: [
      ["Danh từ đếm được số nhiều", "một vài, một số (lớn), (không) nhiều, vài, ba", "Chúng tôi có vài lớp học."],
      ["Danh từ không đếm được", "rất nhiều, một ít, (không) nhiều", "Tôi có một ít thời gian."],
      ["Cả hai loại", "nhiều, tất cả, (không) có chút nào, không có, dư dả, một số hay một ít", "Chúng tôi có vài lớp học và chút thời gian rảnh."],
    ],
  });
const comparisons = [
  ["Use adjective-er or more + adjective with than. Use the + adjective-est or the most + adjective for the superlative.",
    "Dùng tính từ thêm -er hoặc more + tính từ với than. Dùng the + tính từ thêm -est hoặc the most + tính từ để diễn đạt so sánh nhất."],
  ["Remember irregular forms such as good → better → best and bad → worse → worst.",
    "Ghi nhớ các dạng bất quy tắc như good → better → best và bad → worse → worst."],
];
lesson(3, "LS", ["Comparative and superlative adjectives", "Tính từ so sánh hơn và so sánh nhất"],
  ["A comparative shows a difference between alternatives. A superlative picks the highest or lowest in a group.", "So sánh hơn nêu sự khác biệt giữa các lựa chọn. So sánh nhất chọn mức cao nhất hoặc thấp nhất trong nhóm."],
  ["Compare accommodation by price, distance or convenience.", "So sánh chỗ ở theo giá, khoảng cách hoặc mức độ thuận tiện."],
  comparisons, ["The shared flat is cheaper than the dorm.", "Căn hộ ở chung rẻ hơn ký túc xá."]);
lesson(3, "WR", ["Articles a, an and the", "Mạo từ a, an và the"],
  ["A/an introduces one non-specific countable item. The points to something identifiable.", "A/an giới thiệu một vật đếm được chưa xác định. The chỉ sự vật đã xác định được."],
  ["Use these articles when introducing and referring back to a place or object.", "Dùng các mạo từ này khi giới thiệu rồi nhắc lại một nơi hoặc vật."],
  [["Use a before a consonant sound and an before a vowel sound.", "Dùng a trước âm phụ âm và an trước âm nguyên âm."],
   ["Use no article for plural or non-count nouns in general statements.", "Không dùng mạo từ trước danh từ số nhiều hoặc không đếm được khi nói chung."]],
  ["The school has a library. The library is beside an office.", "Trường có một thư viện. Thư viện nằm cạnh một văn phòng."], {}, { pages: "57–58" });
const cityForms = [
  ["The city is building a bike lane.", "Thành phố đang xây làn đường dành cho xe đạp."],
  ["The city isn’t building a bike lane.", "Thành phố không xây làn đường dành cho xe đạp."],
  ["Is the city building a bike lane?", "Thành phố có đang xây làn đường dành cho xe đạp không?"],
  ["What is the city building?", "Thành phố đang xây gì?"],
];
const cityRules = [["Choose am with I, is with he/she/it, and are with you/we/they.", "Dùng am với I, is với he/she/it và are với you/we/they."]];
lesson(4, "LS", ["Present progressive for changes over time", "Hiện tại tiếp diễn chỉ sự thay đổi theo thời gian"],
  ["An ongoing trend is developing around the present time.", "Một xu hướng đang diễn ra quanh thời điểm hiện tại."],
  ["Use it to report changes in your city when speaking.", "Dùng thì này khi nói về những thay đổi ở thành phố của bạn."],
  cityRules, ["More people are cycling to work these days.", "Dạo này ngày càng có nhiều người đạp xe đi làm."], { progressive: cityForms });
lesson(4, "WR", ["The present progressive tense", "Thì hiện tại tiếp diễn"],
  ["The present progressive describes ongoing actions or changes.", "Hiện tại tiếp diễn diễn tả hành động hoặc sự thay đổi đang diễn ra."],
  ["Use it in a description of what is currently changing in a neighbourhood.", "Dùng thì này để miêu tả những thay đổi đang diễn ra ở khu dân cư."],
  cityRules, ["Rents are rising near the station.", "Giá thuê đang tăng ở gần nhà ga."], { progressive: cityForms });
lesson(5, "LS", ["Giving advice", "Đưa ra lời khuyên"],
  ["Advice says what is a good idea or what someone ought to avoid.", "Lời khuyên nói việc gì nên làm hoặc nên tránh."],
  ["Use it to explain appropriate behaviour in a cultural setting.", "Dùng để giải thích cách cư xử phù hợp trong một bối cảnh văn hóa."],
  [["Use should or shouldn’t + base verb. Use It is + adjective + to-infinitive for an evaluation.", "Dùng should hoặc shouldn’t + động từ nguyên mẫu. Dùng It is + tính từ + to-infinitive để nhận xét."]],
  ["You should arrive on time. It is polite to greet the host.", "Bạn nên đến đúng giờ. Chào chủ nhà là phép lịch sự."]);
lesson(5, "WR", ["The present perfect tense", "Thì hiện tại hoàn thành"],
  ["The present perfect connects an experience, result or continuing situation to now.", "Hiện tại hoàn thành nối một trải nghiệm, kết quả hoặc tình trạng còn tiếp diễn với hiện tại."],
  ["Use it without a finished past time. Use for for a duration and since for a starting point.", "Dùng thì này khi không nêu thời điểm quá khứ đã kết thúc. Dùng for cho khoảng thời gian và since cho mốc bắt đầu."],
  [["Use have or has before the past participle.", "Dùng have hoặc has trước quá khứ phân từ."]],
  ["I have used this app for two years.", "Tôi đã dùng ứng dụng này được hai năm."], { perfect: [
    ["The team has made an app.", "Nhóm đã làm một ứng dụng."], ["The team hasn’t made an app.", "Nhóm chưa làm ứng dụng."],
    ["Has the team made an app?", "Nhóm đã làm ứng dụng chưa?"], ["What has the team made?", "Nhóm đã làm gì?"]] });
lesson(6, "LS", ["Present passive", "Bị động ở hiện tại"],
  ["The passive focuses on what receives the action.", "Câu bị động tập trung vào đối tượng chịu tác động."],
  ["Use the present passive when describing the usual steps in a process.", "Dùng bị động hiện tại khi mô tả các bước thường lệ trong một quy trình."],
  [["A by-phrase can name the doer when it matters.", "Dùng cụm by để nêu người thực hiện khi cần thiết."]],
  ["The oranges are washed before they are packed.", "Cam được rửa trước khi đóng gói."], { presentPassive: [
    ["The oranges are washed.", "Cam được rửa."], ["The oranges are not washed.", "Cam không được rửa."],
    ["Are the oranges washed?", "Cam có được rửa không?"], ["When are the oranges washed?", "Cam được rửa khi nào?"]] });
lesson(6, "WR", ["Comparative and superlative forms", "Các dạng so sánh hơn và so sánh nhất"],
  ["Comparative and superlative forms show differences in degree.", "So sánh hơn và so sánh nhất cho biết sự khác nhau về mức độ."],
  ["Use them to compare diets or interpret charts.", "Dùng để so sánh chế độ ăn hoặc diễn giải biểu đồ."],
  comparisons, ["This snack is less salty than the other one.", "Món ăn vặt này ít mặn hơn món kia."]);
lesson(7, "LS", ["Expressing and asking about ability", "Diễn đạt và hỏi về khả năng"],
  ["Can and be able to describe what someone is capable of doing.", "Can và be able to diễn tả việc một người có khả năng làm."],
  ["Use both to describe or ask about a present skill.", "Dùng cả hai khi mô tả hoặc hỏi về kỹ năng hiện tại."],
  [["Use can/can’t + base verb or am/is/are (not) able to + base verb.", "Dùng can/can’t + động từ nguyên mẫu hoặc am/is/are (not) able to + động từ nguyên mẫu."],
   ["For questions, move can or be before the subject.", "Khi hỏi, đặt can hoặc be trước chủ ngữ."]],
  ["What can you remember from the story?", "Bạn có thể nhớ điều gì trong câu chuyện?"]);
lesson(7, "WR", ["Expressing ability with can and be able to", "Diễn đạt khả năng với can và be able to"],
  ["The form shows whether an ability belongs to the present, past or future.", "Dạng động từ cho biết khả năng thuộc hiện tại, quá khứ hay tương lai."],
  ["Use could for general past ability and was/were able to for a particular successful action.", "Dùng could cho khả năng nói chung trong quá khứ và was/were able to cho một lần cụ thể đã làm được."],
  [["Use can or am/is/are able to for the present, could or was/were able to for the past, and will be able to for the future.", "Dùng can hoặc am/is/are able to cho hiện tại, could hoặc was/were able to cho quá khứ và will be able to cho tương lai."]],
  ["After training, they will be able to dive safely.", "Sau khi được huấn luyện, họ sẽ có thể lặn an toàn."], {}, { pages: "129–130" });
lesson(8, "LS", ["Gerunds and infinitives", "Danh động từ và động từ nguyên mẫu có to"],
  ["Some verbs select an -ing form, others select a to-infinitive, and some allow both.", "Một số động từ đi với dạng -ing, một số đi với to-infinitive, và một số dùng được cả hai."],
  ["Learn the verb pattern when talking about preferences, decisions or plans for a photo.", "Ghi nhớ mẫu động từ khi nói về sở thích, quyết định hoặc kế hoạch chụp ảnh."],
  [["Use enjoy/avoid + verb-ing and decide/want + to-infinitive. With start or begin, either pattern is often possible.", "Dùng enjoy/avoid + động từ thêm -ing và decide/want + to-infinitive. Sau start hoặc begin thường dùng được cả hai."]],
  ["I enjoy taking photos, but I decided to leave my camera at home.", "Tôi thích chụp ảnh, nhưng tôi quyết định để máy ảnh ở nhà."]);
lesson(8, "WR", ["Infinitives of purpose", "Động từ nguyên mẫu chỉ mục đích"],
  ["A purpose phrase explains why the subject does something.", "Cụm chỉ mục đích giải thích tại sao chủ ngữ thực hiện hành động."],
  ["Use it to explain what a sign, colour or action is intended to do.", "Dùng để giải thích mục đích của biển báo, màu sắc hoặc hành động."],
  [["Use to, in order to or so as to + base verb. Use in order not to or so as not to for a negative purpose.", "Dùng to, in order to hoặc so as to + động từ nguyên mẫu. Dùng in order not to hoặc so as not to để diễn tả mục đích phủ định."]],
  ["The guide used a red flag to warn swimmers.", "Hướng dẫn viên dùng cờ đỏ để cảnh báo người bơi."], {}, { pages: "147–148" });
lesson(9, "LS", ["Used to", "Cấu trúc used to"],
  ["Used to describes a past habit or state that is different now.", "Used to diễn tả thói quen hoặc tình trạng trong quá khứ nay đã thay đổi."],
  ["Use it to compare past and present habits, such as ways of learning.", "Dùng để so sánh thói quen trước đây và hiện nay, chẳng hạn cách học."],
  [["Use used to + base verb in statements. After did or didn’t, write use to.", "Dùng used to + động từ nguyên mẫu trong câu khẳng định. Sau did hoặc didn’t, viết use to."]],
  ["I used to print my notes, but now I read them on my phone.", "Trước đây tôi thường in ghi chú, còn bây giờ tôi đọc trên điện thoại."]);
lesson(9, "WR", ["Simple past in active and passive forms", "Quá khứ đơn ở thể chủ động và bị động"],
  ["The simple past presents finished events. Active voice foregrounds the doer and passive voice foregrounds the result or receiver.", "Quá khứ đơn diễn tả sự việc đã kết thúc. Thể chủ động nhấn mạnh người thực hiện, còn thể bị động nhấn mạnh kết quả hoặc đối tượng."],
  ["Use these forms to describe discoveries and sequences of past events.", "Dùng các dạng này để mô tả phát hiện và trình tự sự kiện trong quá khứ."],
  [["Use the base verb after did.", "Dùng động từ nguyên mẫu sau did."],
   ["With be, use was/were in statements, was/were + not in negatives, and put was/were before the subject in questions. The test was ready. It wasn’t ready. Was it ready? When was it ready?",
    "Với be, dùng was/were trong câu khẳng định, was/were + not trong câu phủ định và đặt was/were trước chủ ngữ trong câu hỏi. Bài kiểm tra đã sẵn sàng. Bài kiểm tra chưa sẵn sàng. Bài kiểm tra đã sẵn sàng chưa? Bài kiểm tra sẵn sàng khi nào?"]],
  ["She designed a new game. It was released last year.", "Cô ấy đã thiết kế trò chơi mới. Trò chơi được phát hành năm ngoái."], {
    past: [["She designed a game.", "Cô ấy đã thiết kế một trò chơi."], ["She didn’t design a game.", "Cô ấy không thiết kế trò chơi."],
      ["Did she design a game?", "Cô ấy có thiết kế trò chơi không?"], ["What did she design?", "Cô ấy đã thiết kế gì?"]],
    pastPassive: [["The game was released.", "Trò chơi đã được phát hành."], ["The game wasn’t released.", "Trò chơi chưa được phát hành."],
      ["Was the game released?", "Trò chơi đã được phát hành chưa?"], ["When was the game released?", "Trò chơi được phát hành khi nào?"]],
  }, { pages: "165–166" });
const futureForms = [
  ["Robots will do more office work.", "Robot sẽ làm nhiều công việc văn phòng hơn."],
  ["Robots won’t do all office work.", "Robot sẽ không làm mọi việc văn phòng."],
  ["Will robots do more office work?", "Robot có làm nhiều việc văn phòng hơn không?"],
  ["What work will robots do?", "Robot sẽ làm công việc gì?"],
];
lesson(10, "LS", ["Future with will", "Tương lai với will"],
  ["Will introduces a prediction about the future.", "Will giới thiệu một dự đoán về tương lai."],
  ["Use definitely, probably or most likely to express confidence in a prediction.", "Dùng definitely, probably hoặc most likely để cho biết mức độ chắc chắn của dự đoán."],
  [["Use will + base verb. The contraction of will not is won’t.", "Dùng will + động từ nguyên mẫu. Dạng rút gọn của will not là won’t."]],
  ["Flexible working will probably become more common.", "Làm việc linh hoạt có lẽ sẽ phổ biến hơn."], { will: futureForms });
lesson(10, "WR", ["Describing the future", "Diễn đạt tương lai"],
  ["Will can express a prediction, promise or decision made now. Be going to can express a prior plan or a prediction based on evidence.", "Will diễn tả dự đoán, lời hứa hoặc quyết định tức thời. Be going to diễn tả kế hoạch có từ trước hoặc dự đoán dựa vào dấu hiệu."],
  ["Use the context to choose the form when writing about future work and technology.", "Dựa vào ngữ cảnh để chọn cấu trúc khi viết về công việc và công nghệ trong tương lai."],
  [["Keep the base verb after will and going to. Match am, is or are to the subject.", "Giữ động từ nguyên mẫu sau will và going to. Chọn am, is hoặc are phù hợp với chủ ngữ."]],
  ["Look at the dark clouds. It is going to rain.", "Nhìn mây đen kìa. Trời sắp mưa."], {
    will: futureForms,
    going: [["They are going to open an office.", "Họ định mở một văn phòng."], ["They aren’t going to open an office.", "Họ không định mở văn phòng."],
      ["Are they going to open an office?", "Họ có định mở văn phòng không?"], ["Where are they going to open an office?", "Họ định mở văn phòng ở đâu?"]],
  }, { pages: "183–184" });
