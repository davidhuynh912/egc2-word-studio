"use strict";

const icons = {
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  check: '<path d="M10 3h4l1 2h4v16H5V5h4l1-2Zm-2 10 3 3 5-6"/>',
  book: '<path d="M12 7v14m0-14C8 4 4 4 2.5 5v14c3-1 6-.5 9.5 2 3.5-2.5 6.5-3 9.5-2V5C20 4 16 4 12 7Z"/>',
  cards: '<rect x="8" y="7" width="12" height="14" rx="2"/><path d="M5 17H4a1 1 0 0 1-1-1V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2"/>',
  pencil: '<path d="m16 3 5 5M4 20l4-1 12-12a2.8 2.8 0 0 0-4-4L4 15l-1 6 6-1"/>',
  grammar: '<path d="M5 3h10l4 4v14H5zM15 3v5h4M8 17l2.5-6 2.5 6M9 15h3m2 1 1.5 1.5L18 14"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  volume: '<path d="M3 9v6h4l5 4V5L7 9H3Zm13 0a4 4 0 0 1 0 6m2.5-8.5a7.5 7.5 0 0 1 0 11"/>',
  volumeOff: '<path d="M3 9v6h4l5 4V5L7 9H3Zm0-6 18 18"/>',
};
const sections = { LS: "Listening–Speaking", WR: "Writing–Reading" };
const unavailableAudio = "Pronunciation audio is unavailable.";
const slowDownMessages = [
  "Please slow down. Even the Flash reads the card first.",
  "Are you a robot, or is your mouse just that fast?",
  "Breaking news: Flashcards spotted fleeing the scene.",
  "Plot twist: There’s a word on the card.",
  "Hold on! The last card didn’t even get to say goodbye.",
  "Nice click speed. Now let’s see that vocabulary.",
  "The Next button would like a word with you.",
  "Please slow down. The flashcards are getting dizzy.",
  "One second. The cards are putting on their seatbelts.",
  "That’s a lot of cardio for one finger.",
];
const flashNavigationTimes = [];
const flashBurst = { limit: 2, windowMs: 1000 };
const flashWindow = { limit: 8, windowMs: 5000 };
let slowDownIndex = 0;
const modes = {
  home: ["Home", ""],
  vocabulary: ["Vocabulary", "Find words, meanings and examples from the Skillful 1 word lists."],
  grammar: ["Grammar", "See how each structure is formed, what it means and when to use it."],
  flashcards: ["Flashcards", "Recall the meaning, then flip the card to check."],
  practice: ["Vocabulary Practice", "Choose the word or phrase that best completes each sentence."],
  "grammar-practice": ["Grammar Practice", "Choose a lesson and practise using the grammar in context."],
  "mock-tests": ["Mock Tests", "Test your vocabulary and grammar from Units 1–10."],
};
const units = Object.keys(vocabulary.units);
const entries = new Map(vocabulary.entries.map(entry => [entry.id, entry]));
const questionsByAnswer = new Map(questions.map(question => [question.answer, question]));
const $ = selector => document.querySelector(selector);
const content = $("#study-content");
const step = 6;
const limits = new Map();
const quizChoices = new Map();
const text = value => String(value).replace(/[&<>"']/g, letter => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[letter]);
const normalize = value => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/đ/g, "d");
const searchable = new Map(vocabulary.entries.map(entry => [
  entry.id, normalize([entry.word, entry.uk, entry.en, entry.vi, entry.example, entry.collocations, ...familyLabels(entry)].join("\n")),
]));

function familyLabels(entry) {
  return (entry.family ?? []).filter(([word]) => !/^\s*[-–—]*\s*$/.test(word))
    .map(([word, partOfSpeech]) => partOfSpeech ? `${word} (${partOfSpeech})` : word);
}

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem("egc2-hub-" + key)) ?? fallback; }
  catch { return fallback; }
}

function save(key, value) {
  try { localStorage.setItem("egc2-hub-" + key, JSON.stringify(value)); }
  catch { /* Keep the current session working if storage is blocked. */ }
}

function currentMode() {
  const hash = location.hash.slice(1);
  return Object.hasOwn(modes, hash) ? hash : "home";
}

let mode = currentMode();
let unit = "all";
let practiceUnit = "1";
let section = "all";
let query = "";
let deck = [];
let cardIndex = 0;
let revealed = false;
let autoPronounce = load("auto-pronounce", false) === true;
let grammarBilingual = load("grammar-bilingual", false) === true;
let feedbackID = null;
let completed = false;
let selectedGrammarLesson = "";
let selectedGrammarType = "all";
let grammarFeedbackID = null;
const grammarAttempts = new Map();
const grammarDecks = new Map();
function previousFlashProgress() {
  try { return JSON.parse(localStorage.getItem("egc2-word-studio-flashcards-v1")) ?? {}; }
  catch { return {}; }
}
const previousFlash = previousFlashProgress();
const reviewed = new Set(load("reviewed", previousFlash.seen ?? []).filter(id => entries.has(id)));
const learned = new Set(load("learned", previousFlash.learned ?? []).filter(id => entries.has(id)));
let responses = Object.fromEntries(Object.entries(load("responses", {})).filter(([id, choice]) =>
  questionsByAnswer.get(id)?.choices.includes(choice)));

function icon(name) {
  return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${icons[name]}</svg>`;
}

function pill(code) {
  return code ? `<span class="pill ${code.toLowerCase()}">${code}</span>` : "";
}

function chosenUnit() {
  return mode === "practice" ? practiceUnit : unit;
}

function matches(entry, filterUnit = chosenUnit()) {
  return (filterUnit === "all" || String(entry.unit) === filterUnit)
    && (section === "all" || entry.section === section);
}

function shuffle(values) {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function updateChrome() {
  document.querySelectorAll("[data-view]").forEach(link => {
    if (link.dataset.view === mode) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  $("#home-page").hidden = mode !== "home";
  $("#study-page").hidden = mode === "home";
  $("#source-notice").hidden = mode === "home";
  if (mode === "home") return;
  $("#mode-title").textContent = modes[mode][0];
  $("#mode-description").textContent = modes[mode][1];
  const isMock = mode === "mock-tests";
  $("#study-page").classList.toggle("mock-workspace", isMock);
  $(".unit-panel").hidden = isMock;
  $(".filters").hidden = isMock;
  if (isMock) return;
  $("#search-wrap").hidden = mode !== "vocabulary";
  $("#grammar-language-wrap").hidden = mode !== "grammar";
  const allOption = mode === "practice" ? [] : [["all", "All units"]];
  const options = [...allOption, ...Object.entries(vocabulary.units)];
  const selected = chosenUnit();
  $("#unit-options").innerHTML = options.map(([id, name]) => `
    <button type="button" data-unit="${id}" aria-pressed="${id === selected}"
      aria-label="${id === "all" ? name : `Unit ${id} · ${text(name)}`}">
      <span class="unit-index" aria-hidden="true">${id === "all" ? icon("layers") : id}</span>${text(name)}
    </button>`).join("");
  $("#unit-select").innerHTML = options.map(([id, name]) =>
    `<option value="${id}">${id === "all" ? name : `Unit ${id} · ${text(name)}`}</option>`).join("");
  $("#unit-select").value = selected;
  document.querySelectorAll("[data-section]").forEach(button => {
    button.setAttribute("aria-pressed", button.dataset.section === section);
  });
}

function speaker(entry) {
  if (!clips[entry.id]) {
    return `<div class="audio-control">
      <button type="button" class="speaker speaker-unavailable" data-action="no-audio"
        aria-label="Pronunciation unavailable for ${text(entry.word)}" title="${unavailableAudio}">${icon("volumeOff")}</button>
      <span class="speaker-note">N/A</span>
    </div>`;
  }
  const label = `Hear ${entry.word} in British English`;
  return `<div class="audio-control">
    <button type="button" class="speaker" data-action="speak" data-id="${text(entry.id)}"
      aria-label="${text(label)}" title="${text(label)}">${icon("volume")}</button>
  </div>`;
}

function metadata(entry) {
  const spelling = entry.uk;
  return `<span class="word-meta"><span class="pos">${text(entry.pos || "POS unavailable")}</span>
    <span class="ipa">${text(entry.ipa || "IPA unavailable")}</span>
    ${spelling ? `<span class="alternate-spelling">UK spelling <strong>${text(spelling)}</strong></span>` : ""}</span>`;
}

function cefrBadge(entry) {
  const level = window.entryCEFR[entry.id];
  return level ? `<span class="cefr-badge" aria-label="CEFR ${level}">${level}</span>` : "";
}

function definitions(entry, showLevel = false) {
  return `<div class="definitions">
    <p><span class="field">EN</span>${showLevel ? cefrBadge(entry) : ""}${text(entry.en || "Unavailable")}</p>
    <p lang="vi"><span class="field" lang="en">VI</span>${text(entry.vi || "Không có")}</p>
    ${entry.collocations ? `<p class="collocations"><span class="field">COLLOCATIONS</span><span>${text(entry.collocations)}</span></p>` : ""}
    <p class="example"><span class="field">EXAMPLE</span><span>${text(entry.example || "Unavailable")}</span></p>
  </div>`;
}

function wordCard(entry) {
  return `<article class="word-card">
    <header class="word-head"><div><div class="cefr-title">${cefrBadge(entry)}<h5>${text(entry.word || "Word unavailable")}</h5></div>${metadata(entry)}</div>${speaker(entry)}</header>
    ${definitions(entry)}
    ${wordFamilyMarkup(entry)}
  </article>`;
}

function wordFamilyMarkup(entry) {
  const forms = familyLabels(entry);
  if (!forms.length) return "";
  const list = items => `<ul class="word-family-forms" role="list">${items.map(form => `<li>${text(form)}</li>`).join("")}</ul>`;
  const remaining = forms.slice(2);
  return `<section class="word-family" aria-label="Word Family">
    <p class="word-family-title">Word Family</p>
    ${list(forms.slice(0, 2))}
    ${remaining.length ? `<details><summary><span class="word-family-more">Show ${remaining.length} more</span>
      <span class="word-family-less">Show less</span></summary>${list(remaining)}</details>` : ""}
  </section>`;
}

function empty(title, description) {
  return `<div class="panel empty"><h3>${title}</h3><p>${description}</p></div>`;
}

function groupMarkup(unitID, entriesInUnit) {
  const heading = unitID
    ? `<span>Unit ${unitID}</span> · ${text(vocabulary.units[unitID])}`
    : "Classification needs review";
  const groups = (unitID ? Object.keys(sections) : ["unclassified"]).map(code => {
    const group = entriesInUnit.filter(entry => (entry.section || "unclassified") === code);
    if (!group.length) return "";
    const key = `${unitID || "unknown"}-${code}`;
    const limit = limits.get(key) ?? step;
    return `<section class="skill-group" aria-labelledby="skill-${key}">
      <h4 id="skill-${key}" class="skill-title">${pill(sections[code] ? code : null)} ${sections[code] || "Unclassified"}</h4>
      <div class="grid">${group.slice(0, limit).map(wordCard).join("")}</div>
      ${group.length > limit ? `<div class="controls"><button type="button" class="button" data-action="more" data-key="${key}">Show more ${sections[code] ? code + " " : ""}words (${group.length - limit} more)</button></div>` : ""}
    </section>`;
  });
  return `<section class="unit-group"><h3>${heading}</h3>${groups.join("")}</section>`;
}

function vocabularyView() {
  const words = vocabulary.entries.filter(entry => matches(entry) && searchable.get(entry.id).includes(query));
  const grouped = new Map();
  for (const entry of words) {
    if (!grouped.has(entry.unit)) grouped.set(entry.unit, []);
    grouped.get(entry.unit).push(entry);
  }
  $("#scope-count").textContent = `${words.length} ${words.length === 1 ? "entry" : "entries"}`;
  content.innerHTML = words.length ? [...grouped].map(([id, list]) => groupMarkup(id, list)).join("")
    : empty("No matching words", "Try another search term, unit or skill.");
}

function grammarText(english, vietnamese) {
  const translation = grammarBilingual && vietnamese
    ? `<span class="grammar-translation" lang="vi">${text(vietnamese)}</span>` : "";
  return text(english) + translation;
}

function grammarFormTable(title, columns, rows, translated = {}) {
  return `<table>
    <caption>${grammarText(title, translated.title)}</caption>
    <thead><tr>${columns.map((column, index) => `<th scope="col">${grammarText(column, translated.columns?.[index])}</th>`).join("")}</tr></thead>
    <tbody>${rows.map(([label, ...cells], index) => {
      const [translatedLabel, ...translatedCells] = translated.rows?.[index] ?? [];
      return `<tr><th scope="row">${grammarText(label, translatedLabel)}</th>
        ${cells.map((cell, column) => `<td>${grammarText(cell, translatedCells[column])}</td>`).join("")}</tr>`;
    }).join("")}</tbody>
  </table>`;
}

function grammarForm(lesson, translated) {
  const forms = ["Affirmative", "Negative", "Yes/No Question", "Wh- Question"];
  const formsVi = ["Khẳng định", "Phủ định", "Câu hỏi Có/Không", "Câu hỏi có từ để hỏi"];
  const tables = Object.entries(lesson.formTables ?? {}).map(([tense, examples]) => {
    const { title, patterns, note, subjectQuestion } = grammarTenseForms[tense];
    const rows = forms.map((form, index) => [form, patterns[index], examples[index]]);
    const tenseVi = grammarTenseFormsVi[tense];
    const examplesVi = translated.formTables?.[tense];
    const tableVi = {
      title: tenseVi.title,
      columns: ["Dạng câu", "Công thức", "Ví dụ"],
      rows: formsVi.map((form, index) => [form, tenseVi.patterns[index], examplesVi?.[index]]),
    };
    return `<div class="grammar-form-table tense-form">
      ${grammarFormTable(title, ["Form", "Structure", "Example"], rows, tableVi)}
      ${subjectQuestion ? `<p><strong>Wh- questions about the subject</strong><br>
        The question word or phrase takes the subject’s place. <em>${text(subjectQuestion)}</em>
        ${grammarBilingual ? `<span class="grammar-translation" lang="vi">
          <strong>Câu hỏi Wh- về chủ ngữ</strong><br>
          Từ hoặc cụm từ để hỏi đứng ở vị trí chủ ngữ. <em>${text(tenseVi.subjectQuestion)}</em>
        </span>` : ""}</p>` : ""}
      ${note ? `<p>${grammarText(note, tenseVi.note)}</p>` : ""}
    </div>`;
  }).join("");
  const quantityTable = lesson.quantityTable ? `<div class="grammar-form-table">
    ${grammarFormTable("Determiners by noun type", ["Noun type", "Determiners", "Examples"], lesson.quantityTable, {
      title: "Từ hạn định theo loại danh từ",
      columns: ["Loại danh từ", "Từ hạn định", "Ví dụ"],
      rows: translated.quantityTable,
    })}
  </div>` : "";
  return `${tables}${quantityTable}<ul>${lesson.form.map((rule, index) => `<li>${grammarText(rule, translated.form[index])}</li>`).join("")}</ul>`;
}

function grammarView() {
  const lessons = grammarLessons.filter(lesson => matches(lesson));
  $("#scope-count").textContent = `${lessons.length} ${lessons.length === 1 ? "lesson" : "lessons"}`;
  content.innerHTML = units.map(unitID => {
    const unitLessons = lessons.filter(lesson => String(lesson.unit) === unitID);
    if (!unitLessons.length) return "";
    const cards = unitLessons.map(lesson => {
      const key = grammarLessonKey(lesson);
      const translated = grammarLessonsVi[key];
      return `
      <article class="panel grammar-lesson">
        <header class="grammar-heading">
          <div>${pill(lesson.section)}<h4>${grammarText(lesson.title, translated.title)}</h4></div>
          <p>Grammar · p. ${lesson.pages || lesson.page}</p>
        </header>
        <dl class="grammar-notes">
          <div class="grammar-form"><dt>${grammarText("Form", "Cấu trúc")}</dt><dd>${grammarForm(lesson, translated)}</dd></div>
          <div><dt>${grammarText("Meaning", "Ý nghĩa")}</dt><dd>${grammarText(lesson.meaning, translated.meaning)}</dd></div>
          <div><dt>${grammarText("Use", "Cách dùng")}</dt><dd>${grammarText(lesson.use, translated.use)}</dd></div>
        </dl>
        <div class="grammar-examples">
          <h5>${grammarText("Examples", "Ví dụ")}</h5>
          <ul>${lesson.examples.map((example, index) => `<li>${grammarText(example, translated.examples[index])}</li>`).join("")}</ul>
        </div>
        <a class="button lesson-practice" href="#grammar-practice" data-grammar-lesson="${key}">Practise this lesson</a>
      </article>`;
    }).join("");
    return `<section class="unit-group"><h3><span>Unit ${unitID}</span> · ${text(vocabulary.units[unitID])}</h3>
      <div class="grammar-lessons">${cards}</div></section>`;
  }).join("") + (unit === "all" && section === "all" ? `
    <section class="panel grammar-lesson" aria-label="Project Day 1">
      <h3>${grammarText("Project Day 1 · Present simple recap", "Dự án ngày 1 · Ôn hiện tại đơn")}</h3>
      <p>${grammarText("Review the main-verb and be tables in the Unit 1 WR lesson.", "Ôn bảng động từ thường và động từ be ở bài Unit 1 WR.")}</p>
      <button type="button" class="button" data-action="project-grammar">${grammarText("Open present simple forms", "Mở bảng cấu trúc hiện tại đơn")}</button>
    </section>` : "");
}

function flashView() {
  $("#scope-count").textContent = `${deck.length} ${deck.length === 1 ? "card" : "cards"}`;
  if (!deck.length) {
    content.innerHTML = empty("No cards in this selection", "Try a different unit or skill.");
    return;
  }
  const card = deck[cardIndex];
  content.innerHTML = `<div class="panel">
    <div class="meter-label flash-meter"><span>Card ${cardIndex + 1} of ${deck.length}</span><span data-card-progress></span></div>
    <progress value="0" max="${deck.length}" aria-label="Cards reviewed"></progress>
    <div class="flash-shell">
      <div class="flash-tools"><span> ${card.unit ? `Unit ${card.unit} · ${text(vocabulary.units[card.unit])}` : "Classification needs review"} ${pill(card.section)}</span>${speaker(card)}</div>
      <div class="flash-card ${revealed ? "revealed" : ""}">
        <button type="button" class="flip-trigger" data-action="flip" aria-expanded="${revealed}" aria-controls="card-details"
          aria-label="${text(card.word)}. ${revealed ? "Hide" : "Reveal"} details"><span aria-hidden="true">Hide details</span></button>
        <div class="flash-rotor">
          <div class="flash-face flash-front" aria-hidden="${revealed}">
            <div class="cefr-title">${cefrBadge(card)}<span class="flash-word">${text(card.word)}</span></div>
            <span class="flash-hint">Tap to reveal</span>
          </div>
          <div id="card-details" class="flash-face flash-back" aria-hidden="${!revealed}" ${revealed ? "" : "inert"}>
            <div class="flash-back-scroll" tabindex="0" role="region" aria-label="Card details">
              <span class="flash-back-word">${text(card.word)}</span>
              ${metadata(card)}${definitions(card, true)}
              ${wordFamilyMarkup(card)}
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="controls">
      <button class="button" data-action="previous" ${cardIndex === 0 ? "disabled" : ""}>Previous</button>
      <button class="button" data-action="next-card" ${cardIndex === deck.length - 1 ? "disabled" : ""}>Next</button>
      <button class="button" data-action="shuffle" ${deck.length < 2 ? "disabled" : ""}>Shuffle</button>
      <label class="auto-pronounce">
        <input type="checkbox" id="auto-pronounce" ${autoPronounce ? "checked" : ""}>
        Auto-pronounce
      </label>
    </div>
  </div>`;
  updateCardProgress();
}

function updateCardProgress() {
  const seen = deck.filter(entry => reviewed.has(entry.id)).length;
  const known = deck.filter(entry => learned.has(entry.id)).length;
  content.querySelector("[data-card-progress]").textContent = `${seen} reviewed · ${known} learned`;
  content.querySelector("progress").value = seen;
}

function flipCard(button) {
  const card = deck[cardIndex];
  revealed = !revealed;
  const shell = button.closest(".flash-card");
  shell.classList.toggle("revealed", revealed);
  shell.querySelector(".flash-front").setAttribute("aria-hidden", String(revealed));
  const back = shell.querySelector(".flash-back");
  back.setAttribute("aria-hidden", String(!revealed));
  back.inert = !revealed;
  back.querySelector(".flash-back-scroll").scrollTop = 0;
  if (!revealed) back.querySelector(".word-family details")?.removeAttribute("open");
  button.setAttribute("aria-expanded", String(revealed));
  button.setAttribute("aria-label", `${card.word}. ${revealed ? "Hide" : "Reveal"} details`);
  if (revealed && !learned.has(card.id)) {
    learned.add(card.id);
    save("learned", [...learned]);
    updateCardProgress();
  }
}

function questionList() {
  return questions.filter(question => matches(entries.get(question.answer), practiceUnit));
}

function tally(list) {
  return {
    answered: list.filter(question => Object.hasOwn(responses, question.answer)).length,
    correct: list.filter(question => responses[question.answer] === question.answer).length,
  };
}

function practiceView() {
  const list = questionList();
  $("#scope-count").textContent = `${list.length} questions`;
  if (!list.length) {
    content.innerHTML = empty("No questions in this selection", "Try a different unit or skill.");
    return;
  }
  const { answered, correct } = tally(list);
  const current = list.find(q => q.answer === feedbackID) || list.find(q => !Object.hasOwn(responses, q.answer));
  const totals = Object.keys(sections).map(code => {
    const subset = questions.filter(q => {
      const answer = entries.get(q.answer);
      return String(answer.unit) === practiceUnit && answer.section === code;
    });
    const skill = tally(subset);
    return `<li>${pill(code)} ${skill.correct} correct · ${skill.answered}/${subset.length} answered</li>`;
  }).join("");
  const meter = `<div class="meter-label"><span>Unit ${practiceUnit} · ${text(vocabulary.units[practiceUnit])}</span>
    <span>Score ${correct}/${answered} · ${answered}/${list.length} answered</span></div>
    <progress max="${list.length}" value="${answered}" aria-label="Questions answered"></progress>`;
  const breakdown = `<ul class="quiz-breakdown" aria-label="Unit progress by skill">${totals}</ul>`;
  const retry = `<button class="button ${current ? "" : "primary"}" data-action="retry">Retry ${section === "all" ? "unit" : section}</button>`;
  if (completed || !current) {
    content.innerHTML = `<div class="panel">${meter}
      <div class="quiz-complete"><h3 data-focus tabindex="-1">Practice complete</h3><p>You answered ${correct} of ${list.length} questions correctly.</p></div>
      ${breakdown}<div class="controls">${retry}</div></div>`;
    return;
  }
  const answer = entries.get(current.answer);
  const chosen = responses[current.answer];
  const right = chosen === current.answer;
  if (!quizChoices.has(current.answer)) quizChoices.set(current.answer, shuffle(current.choices));
  const buttons = quizChoices.get(current.answer).map((id, index) => {
    const state = chosen && (id === current.answer ? "right" : id === chosen ? "wrong" : "");
    return `<button type="button" class="answer ${state || ""}" data-action="answer" data-question="${text(current.answer)}"
      data-id="${text(id)}" ${chosen ? 'aria-disabled="true"' : ""}>
      <b aria-hidden="true">${"ABCD"[index]}</b><span>${text(entries.get(id).word)}</span>
      ${state ? `<span aria-label="${state === "right" ? "Correct answer" : "Your answer is incorrect"}">${state === "right" ? "✓" : "✕"}</span>` : ""}
    </button>`;
  }).join("");
  const sentence = text(current.prompt).replace(/_{3,5}/, '<span class="blank" aria-label="blank">_____</span>');
  content.innerHTML = `<div class="panel">${meter}
    <div class="quiz-meta"><span>Question ${list.indexOf(current) + 1} of ${list.length}</span>
      <span>${pill(answer.section)} <span class="level-badge">${text(current.level)}</span></span></div>
    <h3 class="question" data-focus tabindex="-1">${sentence}</h3>
    <div class="answers" role="group" aria-label="Answer choices">${buttons}</div>
    ${chosen ? `<div class="feedback ${right ? "right" : "wrong"}" tabindex="-1" data-feedback>
      <p><strong>${right ? "Correct!" : `Incorrect. The correct answer is ${text(answer.word)}.`}</strong></p>
      <p><strong>${text(answer.word)}</strong> <span class="pos">${text(answer.pos)}</span> means ${text(answer.en)}${/[.!?]$/.test(answer.en) ? "" : "."}</p>
    </div>` : ""}
    <div class="controls">
      ${chosen ? `<button class="button primary" data-action="next-question">${answered === list.length ? "View results" : "Next question"}</button>` : ""}
      ${answered > 0 ? retry : ""}
    </div>${breakdown}</div>`;
}

function grammarQuestionList() {
  if (!grammarDecks.has(selectedGrammarLesson)) {
    const lesson = grammarLessons.find(item => grammarLessonKey(item) === selectedGrammarLesson);
    grammarDecks.set(selectedGrammarLesson, grammarExercises(lesson).map(question => ({
      ...question, options: shuffle(question.options),
    })));
  }
  return grammarDecks.get(selectedGrammarLesson).filter(question =>
    selectedGrammarType === "all" || question.type === selectedGrammarType);
}

function currentGrammarQuestion(list) {
  return list.find(question => question.id === grammarFeedbackID)
    || list.find(question => !grammarAttempts.has(question.id));
}

function grammarPracticeView() {
  const lessons = grammarLessons.filter(lesson => matches(lesson));
  if (!lessons.length) {
    $("#scope-count").textContent = "0 questions";
    content.innerHTML = empty("No lessons in this selection", "Choose another unit or skill.");
    return;
  }
  const lesson = lessons.find(item => grammarLessonKey(item) === selectedGrammarLesson) ?? lessons[0];
  selectedGrammarLesson = grammarLessonKey(lesson);
  const lessonOptions = lessons.map(item => {
    const key = grammarLessonKey(item);
    return `<option value="${key}" ${key === selectedGrammarLesson ? "selected" : ""}>Unit ${item.unit} · ${item.section} · ${text(item.title)}</option>`;
  }).join("");
  const typeOptions = Object.entries(grammarExerciseTypes).map(([type, { label, count }]) =>
    `<option value="${type}" ${type === selectedGrammarType ? "selected" : ""}>${label} (${count})</option>`).join("");
  const list = grammarQuestionList();
  const current = currentGrammarQuestion(list);
  const answered = list.filter(question => grammarAttempts.has(question.id));
  const correct = answered.filter(question => grammarAttempts.get(question.id).right).length;
  $("#scope-count").textContent = `${list.length} questions`;
  const filters = `<div class="panel grammar-practice-filters">
    <div><label for="grammar-lesson-select">Lesson</label><select id="grammar-lesson-select">${lessonOptions}</select></div>
    <div><label for="grammar-type-select">Exercise type</label><select id="grammar-type-select"><option value="all">All types (30)</option>${typeOptions}</select></div>
  </div>`;
  const meter = `<div class="meter-label"><span>Unit ${lesson.unit} · ${pill(lesson.section)}</span>
    <span>Score ${correct}/${answered.length} · ${answered.length}/${list.length} answered</span></div>
    <progress value="${answered.length}" max="${list.length}" aria-label="Grammar questions answered"></progress>`;
  const retry = `<button type="button" class="button" data-grammar-action="retry">Retry ${selectedGrammarType === "all" ? "lesson" : "exercise type"}</button>`;
  if (!current) {
    content.innerHTML = `${filters}<div class="panel">${meter}
      <div class="quiz-complete"><h3 tabindex="-1" data-grammar-focus>Practice complete</h3>
      <p>You answered ${correct} of ${list.length} questions correctly.</p></div>
      <div class="controls">${retry}</div></div>`;
    return;
  }
  const attempt = grammarAttempts.get(current.id);
  const prompt = text(current.prompt).replace("___", '<span class="blank" aria-label="blank">_____</span>');
  const instructions = {
    choice: "Choose the best answer to complete the sentence.",
    fill: "Type the words or punctuation that go in the blank.",
    correction: "Read the sentence with the error, then choose the corrected version.",
    apply: current.level === "B2" ? "Rewrite the text as instructed." : "Replace the text in brackets and type the entire corrected sentence.",
  };
  const answerControls = current.options.length ? `<div class="answers" role="group" aria-label="Answer choices">
    ${current.options.map((option, index) => {
      const state = attempt && (option === current.answers[0] ? "right" : option === attempt.value ? "wrong" : "");
      return `<button type="button" class="answer ${state || ""}" data-grammar-action="answer" data-index="${index}" ${attempt ? 'aria-disabled="true"' : ""}>
      <b aria-hidden="true">${"ABCD"[index]}</b><span>${text(option)}</span>
      ${state ? `<span aria-label="${state === "right" ? "Correct answer" : "Your answer is incorrect"}">${state === "right" ? "✓" : "✕"}</span>` : ""}</button>`;
    }).join("")}</div>` : `<form id="grammar-response" class="grammar-response">
      <label>Your answer${grammarAnswerField(current.type, attempt)}</label>
      ${attempt ? "" : '<button type="submit" class="button primary">Check answer</button>'}
    </form>`;
  const feedback = attempt ? `<div class="feedback ${attempt.right ? "right" : "wrong"}" tabindex="-1" data-grammar-feedback>
      <p><strong>${attempt.right ? "Correct!" : "Incorrect."}</strong>
      ${attempt.right ? "" : ` Correct answer <strong>${text(current.answers[0])}</strong>`}</p>
      <p>${text(current.explanation)}</p></div>` : "";
  content.innerHTML = `${filters}<div class="panel">${meter}
    <div class="quiz-meta"><span>Question ${list.indexOf(current) + 1} of ${list.length}</span>
      <span>${grammarExerciseTypes[current.type].label} <span class="level-badge">${text(current.level)}</span></span></div>
    <p class="grammar-prompt">${instructions[current.type]} ${text(current.cue)}</p>
    <h3 class="question" tabindex="-1" data-grammar-focus>${prompt}</h3>
    ${answerControls}${feedback}
    <div class="controls">
      ${attempt ? `<button type="button" class="button primary" data-grammar-action="next">${answered.length === list.length ? "View results" : "Next question"}</button>` : ""}
      ${answered.length ? retry : ""}
    </div></div>`;
}

function grammarAnswerField(type, attempt) {
  const attributes = `name="grammarAnswer" autocomplete="off" autocapitalize="off" spellcheck="false" required ${attempt ? "readonly" : ""}`;
  const value = text(attempt?.value ?? "");
  return type === "apply" ? `<textarea rows="3" ${attributes}>${value}</textarea>` :
    `<input ${attributes} value="${value}">`;
}

function submitGrammarAnswer(value) {
  const current = currentGrammarQuestion(grammarQuestionList());
  if (!current || grammarAttempts.has(current.id) || !value.trim()) return;
  const wholeSentence = current.type === "correction" || current.type === "apply";
  const normalized = normalizeGrammarAnswer(value, wholeSentence);
  const right = current.answers.some(answer => normalizeGrammarAnswer(answer, wholeSentence) === normalized);
  grammarAttempts.set(current.id, { value, right });
  grammarFeedbackID = current.id;
  grammarPracticeView();
  $("[data-grammar-feedback]").focus();
}

function handleGrammarAction(event) {
  const button = event.target.closest("[data-grammar-action]");
  if (!button || button.getAttribute("aria-disabled") === "true") return;
  const list = grammarQuestionList();
  const action = button.dataset.grammarAction;
  if (action === "answer") {
    submitGrammarAnswer(currentGrammarQuestion(list).options[Number(button.dataset.index)]);
    return;
  }
  if (action === "retry") list.forEach(question => grammarAttempts.delete(question.id));
  grammarFeedbackID = null;
  grammarPracticeView();
  $("[data-grammar-focus]").focus();
}

function render() {
  if (mode === "vocabulary") vocabularyView();
  else if (mode === "grammar") grammarView();
  else if (mode === "flashcards") flashView();
  else if (mode === "practice") practiceView();
  else if (mode === "grammar-practice") grammarPracticeView();
  else if (mode === "mock-tests") renderMockTests();
}

function resetView() {
  limits.clear();
  cardIndex = 0;
  revealed = false;
  feedbackID = null;
  grammarFeedbackID = null;
  completed = false;
  deck = vocabulary.entries.filter(entry => matches(entry, unit));
  updateChrome();
  render();
}

function selectUnit(value, restoreFocus) {
  if (mode === "practice") practiceUnit = value;
  else unit = value;
  resetView();
  if (restoreFocus) document.querySelector(`[data-unit="${value}"]`)?.focus({ preventScroll: true });
}

const audio = $("#pronunciation-player");
const flashSpeedDialog = $("#flash-speed-dialog");
let audioTimer;
let audioRequest = 0;
let audioQueue = [];

function showStudyStatus(message = "") {
  const status = $("#audio-status");
  clearTimeout(audioTimer);
  status.textContent = message;
  status.hidden = !message;
  if (message) audioTimer = setTimeout(() => { status.hidden = true; }, 6500);
}

async function speak(id) {
  if (!clips[id]) return;
  const request = ++audioRequest;
  showStudyStatus();
  audio.pause();
  audioQueue = [...clips[id]];
  await playNextClip(request);
}

async function playNextClip(request) {
  const clip = audioQueue.shift();
  if (!clip) return;
  audio.src = clip;
  try {
    await audio.play();
  } catch {
    if (request === audioRequest) showStudyStatus(unavailableAudio);
  }
}
audio.addEventListener("ended", () => playNextClip(audioRequest));

function allowFlashNavigation() {
  if (flashSpeedDialog.open) return false;
  const now = performance.now();
  while (flashNavigationTimes.length && now - flashNavigationTimes[0] >= flashWindow.windowMs) {
    flashNavigationTimes.shift();
  }
  const burstStart = flashNavigationTimes.at(-flashBurst.limit);
  const tooFast = burstStart !== undefined && now - burstStart < flashBurst.windowMs;
  if (tooFast || flashNavigationTimes.length >= flashWindow.limit) {
    $("#flash-speed-message").textContent = slowDownMessages[slowDownIndex];
    slowDownIndex = (slowDownIndex + 1) % slowDownMessages.length;
    flashSpeedDialog.showModal();
    return false;
  }
  flashNavigationTimes.push(now);
  return true;
}

function handleAction(event) {
  const button = event.target.closest("[data-action]");
  if (!button && mode === "flashcards" && revealed) {
    const back = event.target.closest(".flash-back");
    if (back && !event.target.closest("summary, button, a, input, select, textarea") &&
        !window.getSelection()?.toString()) {
      const scroll = back.querySelector(".flash-back-scroll");
      if (event.target !== scroll || event.offsetX < scroll.clientWidth) {
        flipCard(back.closest(".flash-card").querySelector(".flip-trigger"));
      }
    }
    return;
  }
  if (!button || button.disabled) return;
  const { action, id, question, key } = button.dataset;
  if (action === "speak") {
    speak(id);
    return;
  }
  if (action === "no-audio") {
    audioRequest++;
    audioQueue = [];
    audio.pause();
    showStudyStatus(unavailableAudio);
    return;
  }
  if (action === "more") {
    const previousLimit = limits.get(key) ?? step;
    const openFamilies = new Set([...content.querySelectorAll("details[open]")].map(item =>
      item.closest(".word-card")?.querySelector(".speaker")?.dataset.id));
    limits.set(key, previousLimit + 18);
    render();
    for (const item of content.querySelectorAll(".word-card details")) {
      item.open = openFamilies.has(item.closest(".word-card").querySelector(".speaker")?.dataset.id);
    }
    const firstNew = document.querySelector(`#skill-${key} + .grid`)?.children[previousLimit];
    if (firstNew) {
      const focus = firstNew.querySelector(".speaker:not(:disabled)") || firstNew.querySelector("h5");
      if (focus.matches("h5")) focus.tabIndex = -1;
      focus.focus();
    }
    return;
  }
  if (action === "project-grammar") {
    section = "WR";
    selectUnit("1", false);
    content.querySelector(".grammar-lesson").scrollIntoView();
    return;
  }
  if (mode === "flashcards") {
    if (action === "flip") {
      flipCard(button);
      return;
    }
    if (action === "next-card" || action === "shuffle") {
      if (!allowFlashNavigation()) return;
      const id = deck[cardIndex].id;
      if (!reviewed.has(id)) {
        reviewed.add(id);
        save("reviewed", [...reviewed]);
      }
    }
    if (action === "previous" || action === "next-card") {
      cardIndex += action === "previous" ? -1 : 1;
      revealed = false;
    } else if (action === "shuffle") {
      const first = deck[cardIndex];
      deck = shuffle(deck);
      if (deck[0] === first) [deck[0], deck[1]] = [deck[1], deck[0]];
      cardIndex = 0;
      revealed = false;
    }
    render();
    const nextFocus = content.querySelector(`[data-action="${action}"]:not(:disabled)`) || content.querySelector("[data-action=flip]");
    nextFocus?.focus({ preventScroll: true });
    if (action === "next-card" && autoPronounce) speak(deck[cardIndex].id);
  } else if (mode === "practice") {
    if (action === "answer" && !Object.hasOwn(responses, question)) {
      responses[question] = id;
      save("responses", responses);
      feedbackID = question;
      render();
      content.querySelector("[data-feedback]")?.focus();
    } else if (action === "next-question" || action === "retry") {
      if (action === "retry") {
        for (const { answer } of questionList()) {
          delete responses[answer];
          quizChoices.delete(answer);
        }
        save("responses", responses);
      }
      feedbackID = null;
      completed = action !== "retry" && questionList().every(q => Object.hasOwn(responses, q.answer));
      render();
      content.querySelector("[data-focus]")?.focus({ preventScroll: true });
    }
  }
}

document.querySelectorAll("[data-icon]").forEach(node => { node.innerHTML = icon(node.dataset.icon); });
if (vocabulary.issues.length) $("#source-notice").innerHTML = `<details class="panel"><summary>Word lists that need review</summary>
  <ul>${vocabulary.issues.map(issue => `<li>${text(issue)}</li>`).join("")}</ul></details>`;
$("#unit-options").addEventListener("click", event => {
  const button = event.target.closest("[data-unit]");
  if (button) selectUnit(button.dataset.unit, true);
});
$("#unit-select").addEventListener("change", event => selectUnit(event.target.value, false));
const grammarLanguage = $("#grammar-language");
grammarLanguage.checked = grammarBilingual;
grammarLanguage.addEventListener("change", () => {
  grammarBilingual = grammarLanguage.checked;
  save("grammar-bilingual", grammarBilingual);
  if (mode === "grammar") grammarView();
});
$(".section-options").addEventListener("click", event => {
  const button = event.target.closest("[data-section]");
  if (!button || button.dataset.section === section) return;
  section = button.dataset.section;
  resetView();
});
$("#search").addEventListener("input", event => {
  query = normalize(event.target.value.trim());
  limits.clear();
  vocabularyView();
});
window.addEventListener("hashchange", () => {
  const next = currentMode();
  if (mode === next) return;
  if (next === "practice" && unit !== "all") practiceUnit = unit;
  mode = next;
  resetView();
  window.scrollTo(0, 0);
  $(mode === "home" ? "#main" : "#mode-title").focus({ preventScroll: true });
});
$(".skip").addEventListener("click", event => {
  event.preventDefault();
  $("#main").focus();
});
content.addEventListener("click", event => {
  const lessonLink = event.target.closest("[data-grammar-lesson]");
  if (lessonLink) {
    selectedGrammarLesson = lessonLink.dataset.grammarLesson;
    selectedGrammarType = "all";
    const lesson = grammarLessons.find(item => grammarLessonKey(item) === selectedGrammarLesson);
    unit = String(lesson.unit);
    section = lesson.section;
  }
  if (mode === "mock-tests") handleMockClick(event);
  else if (mode === "grammar-practice") handleGrammarAction(event);
  else handleAction(event);
});
content.addEventListener("submit", event => {
  if (event.target.id !== "grammar-response") return;
  event.preventDefault();
  submitGrammarAnswer(event.target.elements.grammarAnswer.value);
});
content.addEventListener("input", event => {
  if (mode === "mock-tests") handleMockInput(event);
});
flashSpeedDialog.addEventListener("cancel", event => event.preventDefault());
flashSpeedDialog.addEventListener("click", event => {
  if (event.target === flashSpeedDialog) flashSpeedDialog.querySelector("button").focus();
});
flashSpeedDialog.addEventListener("keydown", event => {
  if (event.repeat && (event.key === "Enter" || event.key === " ")) event.preventDefault();
});
content.addEventListener("change", event => {
  if (event.target.id === "grammar-lesson-select" || event.target.id === "grammar-type-select") {
    if (event.target.id === "grammar-lesson-select") selectedGrammarLesson = event.target.value;
    else selectedGrammarType = event.target.value;
    grammarFeedbackID = null;
    grammarPracticeView();
    document.getElementById(event.target.id).focus({ preventScroll: true });
  }
  if (event.target.id === "auto-pronounce") {
    autoPronounce = event.target.checked;
    save("auto-pronounce", autoPronounce);
  }
});
resetView();
