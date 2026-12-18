"use strict";

const mockTypeDetails = {
  context: ["Vocabulary", "Word in context", "Choose the best word or phrase."],
  match: ["Vocabulary", "Matching", "Use each meaning once."],
  form: ["Vocabulary", "Word family", "Use the correct form of the word in brackets."],
  choice: ["Grammar", "Multiple choice", "Choose the best answer."],
  fill: ["Grammar", "Fill in the blank", "Type the words that complete the sentence."],
  correction: ["Grammar", "Error correction", "Correct the error and write the full sentence."],
  apply: ["Grammar", "Sentence rewriting", "Rewrite with the cue and keep the meaning."],
};

const mockWordForms = [
  [
    ["The staff thanked Mei for her ___ at reception. (friendly)", "friendliness"],
    ["Our team needs a ___ person to open the room every morning. (reliability)", "reliable"],
    ["He spoke with ___ even though it was his first presentation. (confident)", "confidence"],
    ["The teacher questioned the ___ of that example to the topic. (relevant)", "relevance"],
    ["The panel valued her ___ in admitting the figures were incomplete. (honest)", "honesty"],
  ],
  [
    ["It was ___ of him to keep all the equipment for himself. (selfishness)", "selfish"],
    ["The students were ___ to see their friends again. (happiness)", "happy"],
    ["A ___ student can solve difficult problems quickly. (intelligence)", "intelligent"],
    ["His ___ kept him from listening to his classmates’ ideas. (arrogant)", "arrogance"],
    ["The pilot’s ___ made the passengers feel safe during a difficult landing. (calm)", "calmness"],
  ],
  [
    ["This person never does their share of the work. They are ___. (laziness)", "lazy"],
    ["An ___ person tells the truth. (honesty)", "honest"],
    ["The shop’s ___ matters to customers who depend on deliveries arriving on time. (reliable)", "reliability"],
    ["The speaker’s examples were ___ to the issue under discussion. (relevance)", "relevant"],
    ["During the emergency, Nhi’s ___ helped others think clearly. (calm)", "calmness"],
  ],
  [
    ["Please give the new student a ___ welcome. (friendliness)", "friendly"],
    ["Lee is ___ for keeping the door locked at night. (responsibility)", "responsible"],
    ["His ___ was obvious when he refused to share the only spare ticket. (selfish)", "selfishness"],
    ["Even after the setback, Yun felt ___ that her team could finish. (confidence)", "confident"],
    ["A manager’s ___ can make colleagues reluctant to disagree openly. (arrogant)", "arrogance"],
  ],
  [
    ["The nurse stayed ___ during the emergency. (calmness)", "calm"],
    ["The news of her scholarship brought her great ___. (happy)", "happiness"],
    ["His ___ meant that his colleagues had to finish his work for him. (lazy)", "laziness"],
    ["The teacher praised the child’s ___ after she solved a problem the adults had missed. (intelligent)", "intelligence"],
    ["By signing the form, he accepted full ___ for returning the equipment. (responsible)", "responsibility"],
  ],
];
const mockMatchUnits = [2, 4, 6, 8, 10];
const mockMatchWords = [
  ["cycle", "daily", "folder", "regular", "stress"],
  ["billboard", "crowded", "pedestrian", "roof", "route"],
  ["bitter", "ingredient", "portion", "recipe", "sweet"],
  ["blind", "colour", "eye", "flag", "symbol"],
  ["career", "client", "employee", "salary", "task"],
];
const levelSequence = {
  context: ["A2", "A2", "A2", "A2", "A2", "B1", "B1", "B1", "B1", "B2"],
  match: ["A2", "A2", "A2", "A2", "A2"],
  form: ["A2", "A2", "B1", "B1", "B2"],
  choice: ["A2", "A2", "A2", "A2", "A2", "A2", "B1", "B1"],
  fill: ["A2", "A2", "A2", "A2", "B1", "B1"],
  correction: ["A2", "A2", "B1"],
  apply: ["B1", "B2", "B2"],
};
// Grammar fill-in questions need a base form or a bounded choice of function words.
const mockFillCues = {
  present: ["DO (present simple)", "DO (present simple)", "DO (present simple)", "BE (present simple)", "WHO / WHERE", "DO (present simple)", "DO (present simple)", "BE (present simple)"],
  habits: ["WALK", "SHARE", "NOT INTERRUPT", "HAVE", "BE", "LISTEN", "NOT USE", "HELP"],
  frequency: ["ALWAYS / NEVER", "ALWAYS / NEVER", "USUALLY / RARELY", "USUALLY / RARELY", "OFTEN / MANY", "SOMETIMES / ALWAYS", "ALWAYS / NEVER", "OFTEN / HARDLY EVER"],
  quantity: ["MUCH / MANY", "MUCH / MANY", "A LITTLE / A FEW", "SEVERAL / MUCH / A LITTLE", "ANY / MANY", "A FEW / A LITTLE", "PLENTY OF / SEVERAL", "SOME / MANY"],
  comparison: ["CHEAP", "CLOSE", "QUIET", "GOOD", "CHEAP", "SMALL", "GOOD", "LESS / LEAST / MORE"],
  articles: Array(8).fill("A / AN / THE"),
  progressive: ["WRITE", "BUILD", "INCREASE", "BE (present continuous)", "BE (present continuous)", "DRIVE", "NOT USE", "WAIT"],
  advice: ["SHOULD / SHOULDN’T", "SHOULD / SHOULDN’T", "ASK", "CHECK", "LISTEN", "SHOULD / SHOULDN’T", "BRING", "THANK"],
  perfect: ["USE", "VISIT", "HAVE (present perfect)", "NOT HAVE", "SINCE / FOR", "SINCE / FOR", "HAVE (present perfect)", "LOSE"],
  passive: ["WASH", "POUR", "WEIGH", "BE (present simple passive)", "BE (present simple passive)", "REMOVE", "NOT COOK", "KEEP"],
  ability: ["REMEMBER", "IDENTIFY", "MEMORISE", "CAN / COULD", "BE (present simple)", "RECALL", "BE (present simple)", "EXPLAIN"],
  timeAbility: ["CAN (past ability)", "BE ABLE TO", "BE ABLE TO (past ability)", "CAN / COULD", "CAN (past ability)", "USE", "NOT BE ABLE TO (past ability)", "CAN / COULD"],
  gerund: ["TAKE", "PHOTOGRAPH", "TOUCH", "BUY", "EDIT", "SHOW", "PHOTOGRAPH", "SHARE"],
  purpose: ["WARN", "MAKE", "NOT DISTURB", "DRAW", "SHOW", "READ", "SEE", "EXPLAIN"],
  used: Array(8).fill("USE TO (past habit)"),
  past: ["DESIGN", "RELEASE", "RELEASE", "DO (past simple)", "BE (past simple passive)", "PUBLISH (past simple)", "BE (past simple)", "BE (past simple passive)"],
  will: ["WILL / WON’T", "WILL / WON’T", "WILL / WON’T", "WILL / WON’T", "MAKE", "HIRE", "WILL / WON’T", "ANSWER"],
  future: ["BE GOING TO", "BE GOING TO", "WILL / BE GOING TO", "BE", "BE GOING TO", "WILL / BE GOING TO", "OPEN", "NOT BE"],
};
const harderVocabulary = [
  [10, "contract", ["contract", "review", "project", "career"],
    "The proposed work is already described in the project plan. Before hiring the designer, both parties must sign a separate ____ setting out the payment and cancellation terms."],
  [3, "headquarters", ["headquarters", "facilities", "site", "accommodation"],
    "The company operates from several sites, but staff send decisions on policy and staffing to its ____ in the capital, where the executive team works."],
  [6, "process", ["process", "series", "product", "development"],
    "The packaging looks the same, but the company changed the ____ by which the juice is made, replacing two separate heating steps with one."],
  [9, "symptom", ["symptom", "injury", "drug", "process"],
    "The doctor explained that the persistent cough was a ____ of the condition. Treating the cough alone would leave the underlying condition unchanged."],
  [2, "in time", ["in time", "on time", "take your time", "kill time"],
    "The courier arrived later than the appointment, but the lab was still accepting samples. In other words, the delivery was ____ for the test, even though it was not punctual."],
];

// One vocabulary and one grammar item from each set are used in every mock.
const finalPractice = [
  {
    vocabulary: [
      ["A2", 6, "snack", "Lunch is still an hour away, so I packed an apple to eat as a quick ____.", ["ingredient", "dessert", "product"]],
      ["A2", 7, "calendar", "Check the ____ to see which day of the week your birthday falls on this year.", ["poem", "system", "method"]],
      ["A2", 10, "charge", "My headphones have run out of power. Can I ____ them with your USB cable?", ["review", "check", "provide"]],
      ["B1", 8, "background", "The boat fills the front of the photograph, and you can see a lighthouse in the ____ behind it.", ["frame", "shadow", "landscape"]],
      ["B1", 9, "passive", "The organisers saw the problem getting worse. They stayed ____ throughout the meeting, neither raising the issue nor offering to help.", ["relaxed", "confused", "depressed"]],
    ],
    grammar: [
      ["A2", "choice", "Among the three bags, this one has ____ pockets. The other pockets are all smaller.", "the largest", ["larger", "the larger", "most large"], "Use the superlative with “the” when comparing one item with the whole group."],
      ["B1", "choice", "At the dairy, the cheese ____ in small boxes before workers load it onto vans.", "is packed", ["packs", "packed", "is packing"], "Use the present simple passive for a routine process when the subject receives the action."],
      ["A2", "choice", "At the age of seven, Leo ____ already ride a bike without help.", "could", ["can", "is able to", "will be able to"], "Use “could” for a general ability in the past."],
      ["B1", "choice", "Before she had a laptop, Nadia ____ all her homework by hand. Now she types it.", "used to write", ["use to write", "used to wrote", "was used write"], "Use “used to” with the base verb for a past habit that has changed."],
      ["B1", "choice", "The numbers did not match. The editor suggested ____ the survey before agreeing ____ the findings.", "repeating / to publish", ["to repeat / to publish", "repeating / publishing", "repeat / publish"], "Use an -ing form after “suggest” and a to-infinitive after “agree”."],
    ],
  },
  {
    vocabulary: [
      ["A2", 6, "dessert", "For the sweet course at the end of dinner, we chose fresh fruit for ____.", ["snack", "beef", "ingredients"]],
      ["A2", 10, "battery", "The remote control works again after I replace its ____ with a new one.", ["document", "program", "pattern"]],
      ["A2", 8, "directions", "We asked for ____ to the museum, and a cyclist told us which streets to take.", ["degrees", "conditions", "adults"]],
      ["B1", 8, "navigate", "With no mobile signal, we used the river and a compass to ____ through the valley.", ["shoot", "select", "decorate"]],
      ["B1", 2, "efficient", "Entering all the names at once is more ____ than opening a new form for each person. It takes half as long.", ["typical", "essential", "regular"]],
    ],
    grammar: [
      ["A2", "choice", "Of all the singers at the festival, Ava gave ____ performance. The judges ranked her first.", "the best", ["better", "best", "the better"], "Use “the best” to describe the highest-ranked performance in a group."],
      ["A2", "fill", "After art class, the paintbrushes ____ in warm water before they go back in the cupboard.", "are washed", [], "Use “are” plus the past participle for a plural subject in the present simple passive.", "Use WASH in the present simple passive."],
      ["B1", "choice", "There ____ a bank on this corner. These days the building is a gym.", "used to be", ["use to be", "used to being", "was used be"], "Use “used to be” for a situation that existed in the past and has changed."],
      ["B1", "fill", "The town hall ____ by a young architect in 1984.", "was designed", [], "Use “was” and the past participle for a singular subject in the past simple passive.", "Use DESIGN in the past simple passive."],
      ["B1", "choice", "We brought a torch ____ see the path after sunset.", "so as to", ["so that", "because of", "in case"], "Use “so as to” followed by the base verb to express purpose."],
    ],
  },
  {
    vocabulary: [
      ["A2", 6, "delicious", "The bread tasted so ____ that we bought another loaf to eat on the way home.", ["raw", "instant", "typical"]],
      ["A2", 6, "ingredients", "Let's check whether we have all the ____ for the cake, including flour and eggs.", ["calories", "percent", "colleague"]],
      ["B1", 10, "dull", "The lecture was so ____ that I struggled to stay awake. Every slide repeated the same point.", ["unusual", "funny", "interesting"]],
      ["B1", 9, "progress", "Last month she could only read a few words. Now she can finish a whole page, which shows real ____.", ["medicine", "reality", "control"]],
      ["A2", 8, "landscape", "The artist painted the whole ____ around the farm, including the hills, river and fields.", ["frame", "focus", "mood"]],
    ],
    grammar: [
      ["A2", "choice", "Evan ____ takes the lift. He uses the stairs every single time.", "never", ["always", "sometimes", "usually"], "Use “never” for an action that does not happen at any time."],
      ["A2", "choice", "I normally cycle to the office, but right now ____ a taxi because my bike has a flat tyre.", "I'm taking", ["I take", "I took", "I've taken"], "Use the present continuous for the action in progress right now."],
      ["B1", "choice", "Sara ____ in this flat since she started university and still lives there.", "has lived", ["lives", "is living", "lived"], "Use the present perfect with “since” for a situation that continues to the present."],
      ["A2", "choice", "There isn’t ____ flour left in the bag, so we need to buy some before baking.", "much", ["many", "a few", "several"], "Use “much” with an uncountable noun such as “flour”."],
      ["B1", "fill", "On Sundays, Maya enjoys ____ the guitar with friends.", "playing", [], "Use the -ing form after “enjoy” when it is followed by another verb.", "Use the correct form of PLAY."],
    ],
  },
];

function spreadFinalPractice(items, testIndex) {
  const claimed = new Set();
  for (const [sourceIndex, source] of finalPractice.entries()) {
    const rowIndex = (testIndex + sourceIndex) % source.vocabulary.length;
    const [vLevel, unit, word, vPrompt, vDistractors] = source.vocabulary[rowIndex];
    const [gLevel, type, gPrompt, answer, gDistractors, explanation, cue = ""] = source.grammar[rowIndex];
    const entry = vocabulary.entries.find(item => item.word === word && item.unit === unit);
    const replacements = [
      { type: "context", level: vLevel, prompt: vPrompt, cue: "", answers: [word],
        options: vocabularyMockChoices({ options: [word, ...vDistractors] }), explanation: `${word} means ${entry.en}.` },
      { type, level: gLevel, prompt: gPrompt, cue, answers: [answer], explanation,
        options: vocabularyMockChoices({ options: gDistractors.length ? [answer, ...gDistractors] : [] }) },
    ];
    for (const item of replacements) {
      const slots = items.map((question, index) => ({ question, index }))
        .filter(({ question, index }) => question.type === item.type && question.level === item.level && !claimed.has(index));
      if (!slots.length) throw new Error(`No ${item.level} ${item.type} slot for the review question`);
      const slot = slots[(testIndex * 3 + sourceIndex * 2) % slots.length].index;
      items[slot] = item;
      claimed.add(slot);
    }
  }
  return items;
}

function vocabularyMockChoices(question) {
  return question.options.map(word => ({ value: word, label: word }));
}

function matchingItems(testIndex) {
  const testUnit = mockMatchUnits[testIndex];
  const candidates = vocabulary.entries.filter(entry => entry.unit === testUnit && entry.en
    && /^[a-z]+(?:-[a-z]+)?$/i.test(entry.word));
  const explicit = mockMatchWords[testIndex].map(word =>
    candidates.find(entry => entry.word === word)).filter(Boolean);
  const distinct = [];
  for (const entry of [...explicit, ...candidates]) {
    if (distinct.some(other => other.word === entry.word || other.en === entry.en)) continue;
    distinct.push(entry);
    if (distinct.length === 5) break;
  }
  const options = distinct.map(entry => ({ value: entry.id, label: entry.en }));
  return distinct.map(entry => ({
    type: "match", level: "A2", prompt: entry.word, cue: "", answers: [entry.id], options,
    explanation: `${entry.word} means ${entry.en}.`,
  }));
}

function buildMockTestBank() {
  const usedPrompts = new Set();
  const remember = item => {
    const key = normalizeGrammarAnswer(item.prompt, true);
    if (usedPrompts.has(key)) return false;
    usedPrompts.add(key);
    return true;
  };
  return Array.from({ length: 5 }, (_, testIndex) => {
    const context = [];
    for (let number = 0; number < 9; number++) {
      const unit = (number + testIndex * 3) % 10 + 1;
      const level = levelSequence.context[number];
      const pool = questions.filter(question => question.unit === unit && question.skill === ((number + testIndex) % 2 ? "LS" : "WR")
        && question.level !== "B2");
      const ranked = pool.sort((a, b) => (level === "A2" ? 1 : -1) * (a.prompt.length - b.prompt.length));
      const selected = ranked.find(remember);
      context.push({
        ...selected, type: "context", level, cue: "", answers: [selected.correct],
        options: vocabularyMockChoices(selected),
      });
    }
    const [hardUnit, hardAnswer, hardOptions, hardPrompt] = harderVocabulary[testIndex];
    const hardEntry = vocabulary.entries.find(entry => entry.unit === hardUnit && entry.word === hardAnswer);
    const hardQuestion = {
      type: "context", level: "B2", prompt: hardPrompt, cue: "", answers: [hardAnswer],
      options: hardOptions.map(word => ({ value: word, label: word })),
      explanation: `${hardAnswer} means ${hardEntry.en}.`,
    };
    if (!remember(hardQuestion)) throw new Error("Duplicate contextual item");
    context.push(hardQuestion);
    const matching = matchingItems(testIndex);
    matching.forEach(item => { if (!remember(item)) throw new Error("Duplicate matching item"); });
    const wordForms = mockWordForms[testIndex].map(([prompt, answer], i) => {
      const question = {
        type: "form", level: levelSequence.form[i], prompt, cue: "", answers: [answer], options: [],
        explanation: `Use “${answer}” to fit the grammatical role and meaning of the blank.`,
      };
      if (!remember(question)) throw new Error("Duplicate word-family item");
      return question;
    });
    const grammarTypes = ["choice", "fill", "correction", "apply"];
    const grammar = grammarTypes.flatMap((type, typeIndex) => levelSequence[type].map((level, position) => {
      for (let attempt = 0; attempt < 160; attempt++) {
        const lessonIndex = (testIndex * 3 + position * 3 + typeIndex * 5 + attempt) % 20;
        const harderLesson = ["perfect", "timeAbility", "purpose", "past", "future", "used"].includes(lessonPatternKeys[lessonIndex]);
        if (level === "B2" && !harderLesson) continue;
        const patternIndex = (testIndex * 2 + position + typeIndex + Math.floor(attempt / 20)) % 8;
        const [name, people, place, item] = grammarContexts[lessonIndex];
        const variant = [name, people, place, item];
        const raw = grammarQuestion(lessonIndex, patternIndex, type, testIndex * 20 + position, variant, level);
        if (type === "fill") {
          raw.cue = `Word or grammar cue: ${mockFillCues[lessonPatternKeys[lessonIndex]][patternIndex]}.`;
        }
        if (!remember(raw)) continue;
        return { ...raw, options: raw.options.map(option => ({ value: option, label: option })) };
      }
      throw new Error(`No unique mock item for ${type} ${position + 1}`);
    }));
    return spreadFinalPractice([...context, ...matching, ...wordForms, ...grammar], testIndex);
  });
}

let mockTestBank;
const mockTestBlueprints = [1, 2, 3, 4, 5];
function buildMockTest(index) {
  mockTestBank ??= buildMockTestBank();
  return mockTestBank[index].map(question => ({
    ...question,
    options: question.type === "match" ? [...question.options].reverse() : shuffle(question.options),
  }));
}

function mockCorrect(question, response) {
  if (!response?.trim()) return false;
  const wholeSentence = question.type === "apply" || question.type === "correction";
  return question.answers.some(answer =>
    normalizeGrammarAnswer(answer, wholeSentence) === normalizeGrammarAnswer(response, wholeSentence));
}

function mockAnswerLabel(question, value) {
  return question.options.find(option => option.value === value)?.label ?? value;
}
