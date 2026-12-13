"use strict";

const sourceFamilyByWord = new Map(sourceFamilies.flatMap(pair =>
  pair.map(([word, pos]) => [`${word}|${pos}`, pair])));
const vocabulary = {
  units: Object.fromEntries(window.wordEntries.map(entry => [entry.unit, entry.title])),
  entries: window.wordEntries.map(entry => {
    const pair = sourceFamilyByWord.get(`${entry.word}|${entry.pos}`)
      ?? sourceFamilyByWord.get(`${entry.word.split(" → ")[0]}|${entry.pos.split(" → ")[0]}`);
    return {
      ...entry,
      section: entry.skill,
      family: pair?.map(([word, pos]) => `${word} (${pos})`).join(" · "),
    };
  }),
  issues: [],
};
const clips = Object.fromEntries(vocabulary.entries.filter(entry => entry.audio?.length)
  .map(entry => [entry.id, entry.audio]));
const clarifiedVocabulary = {
  "Our car is ____.": "Our car is ____ between two other cars in a marked space outside the building.",
  "Two students are sitting ____.": "Two students are sitting ____ on a step halfway between two floors.",
  "____, the juice is put into bottles.": "____, as the last step before the finished juice leaves the factory, it is put into bottles.",
  "The beach is a good ____ for taking photographs.": "We need an outdoor place for the photo shoot. The beach is a good ____.",
  "This ____ shows a family in a park.": "This ____ of a family in a park was taken on my phone.",
  "I am most ____ in the morning, so I do my difficult work then.": "I am most physically ____ in the morning, when I cycle to work and take a brisk walk.",
};
const vocabularyChallenges = [
  ["She is willing to take charge, but the interview tests whether she is ____ of directing a team with limited time and resources.", "responsible", "confident", "determined"],
  ["The timetable has stayed the same, but we need to choose a different ____ because the road across the bridge has closed.", "schedule", "area", "period"],
  ["The venue already has locks and access cards. For the event, ____ will also be responsible for checking credentials at each entrance.", "headquarters", "transport", "technology"],
  ["The download link expires today, but the company can still install the software on all its computers under a company-wide ____.", "link", "display", "vehicle"],
  ["The change reduced costs but had a ____ effect on staff retention: more employees left and fewer new hires stayed.", "cultural", "pleasant", "complicated"],
  ["The bill lists the cost of the meal ____ a service charge. Both amounts must be paid, even if you leave no tip.", "while", "actually", "definitely"],
  ["The instructor certifies the divers’ skills, but does not lead the expedition. Her ____ is limited to training and assessment.", "instructor", "conditions", "lack"],
  ["The report divides each chapter into named parts. Read the second ____ of chapter four for the results, then skip the third part.", "scene", "series", "background"],
  ["Rather than release the figures publicly, the researchers sent them to the team ____ a private channel.", "afterward", "meanwhile", "once"],
  ["After reviewing the complaints, ____ each one under the relevant case number so the legal team can retrieve it later.", "promote", "provide", "predict"],
];
const questions = window.practiceQuestions.map((question, index, bank) => {
  const pool = vocabulary.entries.filter(entry => entry.unit === question.unit);
  const position = bank.slice(0, index).filter(item => item.unit === question.unit).length;
  const challenge = position === 19 ? vocabularyChallenges[question.unit - 1] : null;
  const prompt = challenge?.[0] ?? clarifiedVocabulary[question.prompt] ?? question.prompt;
  const options = challenge ? [question.correct, ...challenge.slice(1)] : question.options;
  return {
    ...question,
    prompt,
    options,
    answer: question.id,
    choices: options.map(word => word === question.correct ? question.id :
      pool.find(entry => entry.word === word && entry.skill === question.skill)?.id ??
      pool.find(entry => entry.word === word)?.id),
    level: question.level || (position % 4 === 2 ? "B1" : position === 19 ? "B2" : "A2"),
  };
});
