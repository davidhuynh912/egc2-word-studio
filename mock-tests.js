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
        if (!remember(raw)) continue;
        return { ...raw, options: raw.options.map(option => ({ value: option, label: option })) };
      }
      throw new Error(`No unique mock item for ${type} ${position + 1}`);
    }));
    return [...context, ...matching, ...wordForms, ...grammar];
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
