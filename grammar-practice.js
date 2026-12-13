"use strict";

const grammarExerciseTypes = {
  choice: { label: "Multiple choice", count: 8 },
  fill: { label: "Fill in the blank", count: 8 },
  correction: { label: "Correct an error", count: 7 },
  apply: { label: "Rewrite the sentence", count: 7 },
};

// Each row gives a gap sentence, acceptable completions, three distractors,
// and a full equivalent sentence for the rewriting exercise.
const grammarPatterns = {
  present: [
    ["___ {name} walk to {place} every morning?", "Does", "Do|Is|Has", "I want to know whether {name} walks to {place} every morning."],
    ["Where ___ {name} meet the group on Tuesdays?", "does", "do|is|has", "I want to know the place where {name} meets the group on Tuesdays."],
    ["___ {people} need a key for the room?", "Do", "Does|Are|Has", "I want to know whether {people} need a key for the room."],
    ["When ___ the meeting?", "is", "does|do|are", "I want to know the time of the meeting."],
    ["___ takes notes at {place} every week?", "Who", "Where|When|Why", "I want to know the person who takes notes at {place} every week."],
    ["Why ___ {name} choose the quiet room every week?", "does", "do|is|has", "I want to know why {name} chooses the quiet room every week."],
    ["What ___ {people} usually discuss after class?", "do", "does|are|has", "I want to know what {people} usually discuss after class."],
    ["___ {people} the new class representatives?", "Are", "Do|Does|Is", "I want to know whether {people} are the new class representatives."],
  ],
  habits: [
    ["{name} ___ to {place} every morning.", "walks", "walk|is walk|walking", "{name} goes to {place} on foot every morning."],
    ["{people} ___ their ideas before a meeting.", "share", "shares|sharing|are share", "{people} tell each other their ideas before a meeting."],
    ["{name} ___ anyone during a presentation.", "doesn’t interrupt|does not interrupt", "don’t interrupt|doesn’t interrupts|not interrupt", "{name} never interrupts anyone during a presentation."],
    ["{name} ___ a clear goal for the team.", "has", "have|is have|having", "A clear goal for the team is something {name} has."],
    ["{people} ___ ready to begin.", "are", "is|am|be", "{people} are prepared to start."],
    ["{name} ___ to everyone before making a decision.", "listens", "listen|listening|is listen", "Before deciding, {name} pays attention to everyone’s ideas."],
    ["{people} ___ their phones during class.", "don’t use|do not use", "doesn’t use|don’t uses|doesn’t uses", "{people} keep their phones out of use in class."],
    ["{name} ___ her classmates after a difficult lesson.", "helps", "help|helping|has help", "{name} gives her classmates support after a difficult lesson."],
  ],
  frequency: [
    ["{name} ___ wakes up at the same time. She does this every day.", "always", "never|rarely|occasionally", "{name} wakes up at the same time every day."],
    ["{people} are ___ late. They always arrive on time.", "never", "always|usually|often", "{people} arrive on time every day."],
    ["{name} ___ takes a walk after lunch. She does this on most days.", "usually", "never|rarely|hardly ever", "{name} takes a walk after lunch on most days."],
    ["{name} ___ uses an alarm. This only happens once or twice a year.", "rarely|hardly ever", "always|usually|often", "{name} uses an alarm only once or twice a year."],
    ["How ___ do {people} study at {place}?", "often", "much|many|long", "Find out how frequently {people} study at {place}."],
    ["{name} is ___ early for her first class. It happens on some days, but not most.", "sometimes", "always|never|usually", "{name} is early for her first class on some days, but not most."],
    ["{name} ___ goes to bed before midnight. She does this without exception.", "always", "rarely|sometimes|never", "{name} goes to bed before midnight every night."],
    ["{people} ___ miss breakfast. It almost never happens.", "hardly ever|rarely", "always|usually|often", "Missing breakfast is very unusual for {people}."],
  ],
  quantity: [
    ["How ___ lessons do {people} have this week?", "many", "much|little|a little", "Ask about the number of lessons {people} have this week."],
    ["How ___ time does {name} have before lunch?", "much", "many|few|several", "Ask about the amount of time {name} has before lunch."],
    ["{name} has ___ free time, enough for a short walk.", "a little|some", "several|a few|many", "{name} has a small amount of free time, enough for a short walk."],
    ["{people} have ___ classes today, so they will be busy.", "several|many|a lot of", "much|a little|a great deal of", "{people} have quite a number of classes today, so they will be busy."],
    ["{name} hasn’t got ___ homework today. There is nothing to do.", "any", "many|several|a few", "{name} has no homework today."],
    ["{name} has ___ questions for the tutor before class.", "a few|some|several", "much|a little|a great deal of", "{name} has a small number of questions for the tutor before class."],
    ["There is ___ water for everyone, with more left over.", "plenty of|a lot of|lots of", "many|a few|several", "There is more than enough water for everyone."],
    ["{people} need ___ advice and help before the exam.", "some|a little|plenty of", "many|several|a few", "{people} need an unspecified amount of advice and help before the exam."],
  ],
  comparison: [
    ["The first {item} costs less than the second. It is ___ than the second.", "cheaper|less expensive", "cheapest|most cheap|more cheaper", "The second {item} is more expensive than the first."],
    ["Out of the three options, the one near {place} is the ___ to class.", "closest|nearest", "closer|more close|most closer", "No other option is as close to class as the one near {place}."],
    ["The other {item} is not as quiet as this one. This one is ___ than the other.", "quieter|more quiet", "quietest|most quiet|more quieter", "The other {item} is not as quiet as this one."],
    ["The new option works well. It is ___ than the old one.", "better", "best|gooder|more better", "The old option does not work as well as the new one."],
    ["{name} chose the ___ {item} of all because she wanted to save money.", "cheapest|least expensive", "cheaper|more cheaper|most cheap", "Of all the options, {name} chose the {item} with the lowest price."],
    ["Option B has more space than A. A is ___ than B.", "smaller|less spacious", "smallest|more smaller|most small", "Option A does not have as much room as B."],
    ["Of all the choices, {name} thinks option C is the ___.", "best", "better|goodest|most good", "{name} thinks none of the other choices is as good as option C."],
    ["Option B is ___ convenient than A. It takes twice as long to reach.", "less", "least|most|more", "Option A is more convenient than B. B takes twice as long to reach."],
  ],
  articles: [
    ["{name} found ___ empty room near {place}.", "an", "a|some|any", "{name} found one empty room near {place}."],
    ["{name} saw a library and a lab. ___ library was open.", "The", "An|Some|Any", "The library mentioned in the previous sentence was open."],
    ["{name} needs ___ uniform for work at {place}.", "a", "an|some|any", "{name} needs one uniform for work at {place}."],
    ["{people} waited for ___ hour before the tour.", "an", "a|some|any", "{people} waited for sixty minutes before the tour."],
    ["The campus has ___ new building next to the road.", "a", "an|some|any", "There is one new building on the campus next to the road."],
    ["{name} bought a lamp yesterday. ___ lamp is on her desk.", "The", "An|Some|Many", "The specific lamp {name} bought yesterday is on her desk."],
    ["Opposite the entrance, there is ___ information desk.", "an", "a|many|any", "One information desk stands opposite the entrance."],
    ["At {place}, {people} saw ___ small office for visitors.", "a", "an|many|any", "At {place}, {people} saw one small office for visitors."],
  ],
  progressive: [
    ["This week, {name} ___ a report about the city.", "is writing", "is write|writes now|are writing", "{name} is working on a report about the city this week."],
    ["Look! {people} ___ a new path near {place}.", "are building", "is building|are build|building", "A new path is under construction near {place} right now."],
    ["At the moment, traffic ___ near {place}.", "is increasing|is growing", "are increasing|is increase|is increased", "Traffic is getting heavier near {place} at the moment."],
    ["___ {people} working together on the new project?", "Are", "Is|Do|Has", "Ask whether {people} are collaborating on the new project."],
    ["What ___ {name} doing about the traffic problem?", "is", "are|does|has", "Ask what action {name} is taking about the traffic problem."],
    ["Fewer people ___ cars to {place} these days.", "are driving|are taking", "is driving|are drive|driving", "The number of people going to {place} by car is falling."],
    ["This month, {people} ___ the park while builders repair it.", "aren’t using|are not using", "isn’t using|aren’t use|don’t using", "This month {people} are avoiding the park because builders are repairing it."],
    ["Right now, {name} ___ for a bus at {place}.", "is waiting", "are waiting|is wait|waiting", "{name} is at {place} waiting for a bus right now."],
  ],
  advice: [
    ["{name}, you ___ greet the host when you arrive.", "should", "should to|should greeting|should greeted", "It would be a good idea to greet the host when you arrive, {name}."],
    ["{name}, you ___ be rude to the other guests.", "shouldn’t|should not", "don’t should|should not to|shouldn’t being", "Being rude to the other guests is a bad idea, {name}."],
    ["At {place}, it is polite ___ before entering.", "to ask", "ask|to asking|asked", "Asking before entering {place} is polite."],
    ["{name}, you should ___ the local customs before you travel.", "check|learn about", "to check|checking|checked", "It is a good idea for you to check the local customs before travelling, {name}."],
    ["It is important ___ to the instructions.", "to listen", "listen|to listening|listened", "Listening to the instructions is important."],
    ["{name}, you ___ speak so loudly in the library.", "shouldn’t|should not", "shouldn’t to|don’t should|shouldn’t speaking", "Speaking so loudly in the library is a bad idea, {name}."],
    ["It is common ___ a small gift to a host.", "to bring", "bring|to bringing|brought", "Bringing a small gift to a host is common."],
    ["{name}, you should ___ the host after the meal.", "thank", "to thank|thanking|thanked", "It is a good idea to thank the host after the meal, {name}."],
  ],
  perfect: [
    ["{name} ___ this app since September.", "has used", "have used|used ever|has use", "{name} started using this app in September and still uses it."],
    ["Since October, {people} ___ the new website many times.", "have visited", "has visited|have visit|are visited", "{people} started visiting the new website in October and have returned many times."],
    ["___ {name} ever tried that learning game?", "Has", "Have|Is|Does", "Ask whether {name} has tried that learning game at any time in her life."],
    ["{name} ___ finished the project yet.", "hasn’t|has not", "haven’t|doesn’t|don’t", "The project is still unfinished for {name}."],
    ["{name} has worked there ___ 2020.", "since", "for|during|by", "{name} started working there in 2020 and still works there."],
    ["{people} have lived near {place} ___ five years.", "for", "since|from|at", "{people} started living near {place} five years ago and still live there."],
    ["What ___ {name} made so far?", "has", "have|does|is", "Ask what {name} has created up to now."],
    ["I ___ my phone, so I can’t make a call now.", "have lost|’ve lost", "has lost|have lose|am lost", "My phone is missing. I cannot make a call now."],
  ],
  passive: [
    ["First, the oranges ___ in clean water.", "are washed", "is washed|are washing|wash", "Workers wash the oranges in clean water first."],
    ["The juice ___ into bottles after cooling.", "is poured", "are poured|is pouring|pour", "Workers pour the juice into bottles after cooling."],
    ["The fruit ___ before it is packed.", "is weighed", "are weighed|is weighing|weigh", "Workers weigh the fruit before they pack it."],
    ["___ the bottles labelled by hand?", "Are", "Is|Do|Have", "Ask whether workers label the bottles by hand."],
    ["When ___ the jars cleaned?", "are", "is|do|has", "Ask when workers clean the jars."],
    ["The seeds ___ by the machine before packing.", "are removed", "is removed|are removing|remove", "The machine removes the seeds before packing."],
    ["For this recipe, the rice ___ at the first stage.", "is not cooked|isn’t cooked", "are not cooked|is not cook|does not cooked", "The cook does not cook the rice at the first stage."],
    ["The cheese ___ in the fridge until delivery.", "is kept", "are kept|is keeping|keeps", "Staff keep the cheese in the fridge until delivery."],
  ],
  ability: [
    ["Can {name} ___ the details?", "remember|recall", "to remember|remembering|remembers", "Is {name} able to remember the details?"],
    ["{name} is able ___ five different birds by sound.", "to identify", "identify|identifying|identified", "{name} can identify five different birds by sound."],
    ["{people} can ___ very long poems.", "memorise|memorize", "to memorise|memorising|memorises", "{people} are able to memorise very long poems."],
    ["{name} ___ swim across this pool without stopping now.", "can|is able to", "can to|is able|cans", "{name} has the ability to swim across this pool without stopping now."],
    ["___ {people} able to solve the puzzle without help?", "Are", "Do|Is|Can", "Can {people} solve the puzzle without help?"],
    ["What can {name} ___ from the story?", "recall|remember", "recalls|to recall|recalling", "What is {name} able to recall from the story?"],
    ["{people} ___ able to finish the quiz in under a minute.", "are", "is|can|do", "{people} can finish the quiz in under a minute."],
    ["{name} can’t ___ the pattern without a diagram.", "explain|describe", "to explain|explaining|explains", "{name} is unable to explain the pattern without a diagram."],
  ],
  timeAbility: [
    ["At six, {name} ___ already swim across the pool.", "could|was able to", "can|will be able to|could to", "{name} had the ability to swim across the pool at the age of six."],
    ["After another month of training, {people} will ___ climb the wall safely.", "be able to", "can|able to|be able", "After another month of training, {people} will have the ability to climb the wall safely."],
    ["After replacing the part yesterday, {name} ___ start the machine again.", "was able to|managed to", "will be able to|is able to|was able", "After replacing the part yesterday, {name} succeeded in starting the machine again."],
    ["{people} ___ see the mountain clearly now.", "can|are able to", "could to|will can|are able", "{people} are now able to see the mountain clearly."],
    ["When {name} was younger, she ___ run faster than she can now.", "could|was able to", "can|will be able to|could to", "{name} was able to run faster when she was younger."],
    ["Tomorrow, {name} will be able ___ the machine without help.", "to use", "use|using|used", "Tomorrow, {name} will have the ability to use the machine without help."],
    ["Before they had a map, {people} ___ find the cave.", "couldn’t|could not|weren’t able to|were not able to", "can’t to|don’t could|weren’t able", "Before they had a map, {people} did not know how to find the cave."],
    ["{name} ___ read without glasses now, after the treatment.", "can|is able to", "is can|can to|is able", "After the treatment, {name} is able to read without glasses."],
  ],
  gerund: [
    ["{name} enjoys ___ photographs near {place}.", "taking", "to take|take|took", "{name} likes taking photographs near {place}."],
    ["{people} decided ___ the view from the roof.", "to photograph", "photographing|photograph|photographed", "{people} made a decision to photograph the view from the roof."],
    ["{name} avoids ___ the lens with wet hands.", "touching", "to touch|touch|touched", "{name} tries not to touch the lens with wet hands."],
    ["{name} wants ___ a better camera.", "to buy", "buying|buy|bought", "{name} would like to buy a better camera."],
    ["{people} finished ___ the pictures before lunch.", "editing", "to edit|edit|edited", "{people} completed the editing of the pictures before lunch."],
    ["{name} plans ___ the image at {place}.", "to show", "showing|show|shown", "{name} intends to show the image at {place}."],
    ["{people} started ___ the boats as the sun rose.", "photographing|to photograph", "photograph|photographed|photographs", "{people} began to photograph the boats as the sun rose."],
    ["{name} would like ___ the photo with the class.", "to share", "sharing|share|shared", "{name} wants to share the photo with the class."],
  ],
  purpose: [
    ["{name} used a red flag ___ swimmers.", "to warn|in order to warn|so as to warn", "for warn|to warning|to warned", "{name} used a red flag because she wanted to warn swimmers."],
    ["{people} increased the text size in order ___ it readable.", "to make", "making|make|made", "{people} increased the text size because they wanted to make it readable."],
    ["{name} switched off the flash so as ___ the audience.", "not to disturb", "not disturbing|to not disturbing|not disturb", "{name} switched off the flash because she wanted to avoid disturbing the audience."],
    ["{people} used a bright colour ___ attention to the notice.", "to draw|in order to draw|so as to draw", "to drawing|for draw|to draws", "{people} used a bright colour because they wanted to draw attention to the notice."],
    ["In order ___ the risk, the sign uses a simple symbol.", "to show", "show|showing|shows", "The sign uses a simple symbol because its purpose is to show the risk."],
    ["{name} moved closer ___ the small print.", "to read|in order to read|so as to read", "to reading|for read|reads", "{name} moved closer because she wanted to read the small print."],
    ["{people} dimmed the lights so as ___ the screen clearly.", "to see", "seeing|see|saw", "{people} dimmed the lights because they wanted to see the screen clearly."],
    ["{name} left a note in order ___ the instructions.", "to explain", "for explain|to explaining|explained", "{name} left a note because she wanted to explain the instructions."],
  ],
  used: [
    ["{name} ___ print her notes, but now she reads them online.", "used to", "use to|was use to|used", "{name} printed her notes regularly in the past, but now she reads them online."],
    ["Did {people} ___ share a single computer?", "use to", "used to|using to|use", "Ask whether {people} regularly shared a single computer in the past."],
    ["{name} didn’t ___ watch online lessons, but she watches them now.", "use to", "used to|using to|use", "{name} did not watch online lessons in the past, but she watches them now."],
    ["{people} ___ have much slower internet, but it is faster now.", "used to", "use to|were used to|used", "{people} had much slower internet in the past, but it is faster now."],
    ["Where did {name} ___ study after class?", "use to", "used to|using to|use", "Ask where {name} regularly studied after class in the past."],
    ["{name} ___ write letters, but now she sends emails.", "used to", "use to|used|was use to", "{name} wrote letters regularly in the past, but now she sends emails."],
    ["{people} didn’t ___ carry a phone, but now they do.", "use to", "used to|use|using to", "{people} did not normally carry a phone in the past, but now they do."],
    ["What games did {name} ___ play before she got a smartphone?", "use to", "used to|using to|use", "Ask what games {name} regularly played before she got a smartphone."],
  ],
  past: [
    ["{name} ___ a new game last year.", "designed|created", "design|designs|has design", "{name} created a new game one year ago."],
    ["{people} didn’t ___ the app until May.", "release|publish", "released|releases|releasing", "It was not until May that {people} released the app."],
    ["The app ___ by the team in 2019.", "was released|was launched", "were released|was release|released", "The team released the app in 2019."],
    ["___ {name} design the first version?", "Did", "Does|Was|Has", "Ask whether {name} designed the first version."],
    ["When ___ the first copies printed?", "were", "was|did|do", "Ask when someone printed the first copies."],
    ["{people} ___ their results in July.", "published|released", "publish|publishes|were publish", "In July, the results were published by {people}."],
    ["The first test ___ successful.", "was", "were|did|be", "The first test succeeded."],
    ["The results ___ not published until October.", "were", "was|did|have", "The team did not publish the results until October."],
  ],
  will: [
    ["{name} thinks robots ___ do more office work.", "will", "will to|will have to to|are will", "{name} predicts that robots are likely to do more office work."],
    ["I’m sure this service ___ disappear next year.", "won’t|will not", "won’t to|doesn’t will|will not to", "I am sure this service will still exist next year."],
    ["___ {people} work from home more often?", "Will", "Are|Has|Was", "Ask whether {people} will work from home more often."],
    ["What ___ computers do in ten years?", "will", "are|will to|have", "Ask what tasks computers will perform in ten years."],
    ["I predict that {name} ___ the decision tomorrow.", "will make", "will makes|will to make|will making", "I think that {name} is likely to make the decision tomorrow."],
    ["The company will probably ___ more designers.", "hire|employ", "hires|hiring|to hire", "It is likely that the company will hire more designers."],
    ["{people} ___ need as much office space in future.", "won’t|will not", "won’t to|are not will|don’t will", "I predict that {people} will need less office space in future."],
    ["Who will ___ the call in a future office?", "answer|take", "answers|to answer|answering", "Ask who is expected to answer the call in a future office."],
  ],
  future: [
    ["{name} has booked the room. She ___ hold the meeting there.", "is going to", "are going to|is going|will to", "{name} has arranged to hold the meeting in the room she booked."],
    ["These boxes are slipping. They ___ fall.", "are going to", "is going to|are going|will to", "The slipping boxes look certain to fall."],
    ["That bag looks heavy. I ___ carry it for you.", "will|’ll", "am will|will to|will carrying", "I am offering now to carry that heavy bag for you."],
    ["___ {people} going to open another office?", "Are", "Is|Will|Do", "Ask whether {people} have already planned to open another office."],
    ["Look at the smoke. The alarm ___ go off.", "is going to", "are going to|is going|will to", "The smoke suggests that the alarm is about to go off."],
    ["I promise I ___ send the report today.", "will|’ll", "will to|am will|will sending", "I give you my word that I will send the report today."],
    ["Where are {people} going ___ the new office?", "to open", "open|opening|opened", "Ask where {people} plan to open the new office."],
    ["The plan changed. {name} ___ going to start on Monday after all.", "isn’t|is not", "aren’t|won’t be to|doesn’t", "{name} no longer plans to start on Monday."],
  ],
};

const lessonPatternKeys = [
  "present", "habits", "frequency", "quantity", "comparison", "articles", "progressive", "progressive",
  "advice", "perfect", "passive", "comparison", "ability", "timeAbility", "gerund", "purpose",
  "used", "past", "will", "future",
];
const grammarContexts = [
  ["Mai", "your classmates", "the student centre", "room"],
  ["Nora", "the volunteers", "the main campus", "room"],
  ["Linh", "the time-management group", "the library", "study plan"],
  ["Amina", "the new students", "the study centre", "schedule"],
  ["Beth", "the residents", "the east gate", "flat"],
  ["Jade", "the visitors", "the city campus", "building"],
  ["Chi", "the planners", "the market", "project"],
  ["Sophie", "the councillors", "the station", "proposal"],
  ["Yen", "the guests", "the cultural centre", "ticket"],
  ["Leah", "the app designers", "the media lab", "device"],
  ["Tram", "the kitchen staff", "the food workshop", "container"],
  ["Erin", "the nutrition students", "the canteen", "snack"],
  ["Nina", "the memory group", "the science fair", "challenge"],
  ["Rosa", "the divers", "the training pool", "task"],
  ["Eva", "the photographers", "the lookout", "picture"],
  ["Hana", "the safety team", "the beach", "sign"],
  ["Mina", "the adult learners", "the training centre", "course"],
  ["Alice", "the researchers", "the museum", "invention"],
  ["An", "the designers", "the job fair", "role"],
  ["Dina", "the managers", "the office", "plan"],
];
const spareContexts = [
  ["Emma", "the afternoon class", "the west entrance", "option"],
  ["Sana", "the exchange students", "the town hall", "choice"],
  ["Grace", "the outreach team", "the main hall", "model"],
  ["Lola", "the lab assistants", "the visitor centre", "sample"],
  ["Tina", "the evening group", "the south gate", "design"],
];

function normalizeGrammarAnswer(value, wholeSentence) {
  const normalized = String(value ?? "").normalize("NFC").trim()
    .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").toLowerCase();
  // A statement's final full stop is optional. Question marks and internal
  // punctuation remain significant.
  return wholeSentence ? normalized.replace(/\.$/, "") : normalized;
}

function grammarQuestion(lessonIndex, patternIndex, type, sequence, context, level, practice = false) {
  const key = lessonPatternKeys[lessonIndex];
  const lesson = grammarLessons[lessonIndex];
  const [template, accepted, distractors, paraphrase] = grammarPatterns[key][patternIndex];
  const replace = value => value.replace(/\{(name|people|place|item)\}/g, (_, field) =>
    context[["name", "people", "place", "item"].indexOf(field)]);
  const item = replace(template);
  const bracketRewrite = practice && type === "apply" && level !== "B2";
  const rewriteSentence = type === "apply" && !bracketRewrite
    ? item.match(/[^.!?]*___[^.!?]*[.!?]?/)?.[0].trim() ?? item
    : item;
  const correct = accepted.split("|");
  const wrong = distractors.split("|");
  const complete = answer => rewriteSentence.replace("___", () => {
    const clean = rewriteSentence.startsWith("___") ? answer[0].toUpperCase() + answer.slice(1) : answer;
    return clean;
  }).replace(/\s+([’'](?:ve|ll))\b/g, "$1");
  const isSentence = type === "correction" || type === "apply";
  const answers = isSentence ? correct.map(complete) : correct;
  const starter = rewriteSentence.split("___")[0].trim().split(/\s+/).slice(0, 4).join(" ");
  const cue = type === "apply" && !bracketRewrite ? `Use “${correct[0]}” and keep the original meaning.${starter ? ` Begin with “${starter}”.` : ""}` :
    type === "correction" ? `Intended meaning: ${replace(paraphrase)}` : "";
  const error = wrong[sequence % wrong.length];
  const prompt = type === "correction" ? complete(error) :
    bracketRewrite ? complete(`[${error}]`) : type === "apply" ? replace(paraphrase) : item;
  const options = type === "choice" ? [correct[0], ...wrong] :
    practice && type === "correction" ? [answers[0], ...wrong.map(complete)] : [];
  return {
    id: `${grammarLessonKey(lesson)}-${type}-${sequence}`,
    type, level, prompt, cue, answers,
    options,
    explanation: `${complete(correct[0])} ${lesson.form[0]}`,
  };
}

function grammarExercises(lesson) {
  const index = grammarLessons.indexOf(lesson);
  return Object.entries(grammarExerciseTypes).flatMap(([type, { count }], typeIndex) =>
    Array.from({ length: count }, (_, number) => {
      let level = "A2";
      if (type === "choice" && number === 7 || type === "fill" && number === 7 ||
          type === "correction" && number >= 4 || type === "apply" && number >= 3) level = "B1";
      if (type === "apply" && number === 6 || index % 2 && type === "correction" && number === 6) level = "B2";
      const context = typeIndex === 0 ? grammarContexts[index] : spareContexts[(index + typeIndex) % spareContexts.length];
      return grammarQuestion(index, (number + typeIndex * 2) % 8, type, number, context, level, true);
    }));
}
