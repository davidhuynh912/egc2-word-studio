const entries = window.wordEntries;
const questions = window.practiceQuestions;
const titles = new Map(entries.filter(entry => entry.unit).map(entry => [entry.unit, entry.title]));
const units = [...titles.keys()].sort((a, b) => a - b);
const skills = { LS: "Listening & Speaking", WR: "Writing & Reading" };
const modeNames = { vocabulary: "Vocabulary", flashcards: "Flashcards", practice: "Practice", grammar: "Grammar" };
const modeDescriptions = {
  vocabulary: "Find words, meanings and examples from the Skillful 1 word lists.",
  flashcards: "Recall the meaning, then flip the card to check.",
  practice: "Choose the word or phrase that best completes each sentence.",
  grammar: "Review when to use each tense and how to form statements and questions.",
};
const byId = id => document.getElementById(id);
const content = byId("content");
const unit = byId("unit");
const unitOptions = byId("unit-options");
const search = byId("search");
const filters = byId("filters");
const svgPaths = {
  book: '<path d="M12 6a8 8 0 0 0-8-2v15a8 8 0 0 1 8 2 8 8 0 0 1 8-2V4a8 8 0 0 0-8 2Zm0 0v15"/>',
  cards: '<rect x="8" y="7" width="13" height="14" rx="2"/><path d="M5 17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M10 9v11"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
  audio: '<path d="M3 9h4l5-4v14l-5-4H3zM16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>',
  mute: '<path d="M3 9h4l5-4v14l-5-4H3zM3 3l18 18"/>',
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${svgPaths[name]}</svg>`;
const escapes = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => escapes[char]);
const searchKey = value => String(value ?? "").normalize("NFD").replace(/\p{M}/gu, "")
  .toLowerCase().replace(/đ/g, "d").replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim();
const labelled = (label, value, className = "", lang = "en", accessibleLabel = label) => `<div class="${className}"><dt aria-label="${accessibleLabel}">${label}</dt> <dd lang="${lang}">${value ? escapeHtml(value) : '<span lang="en">Unavailable</span>'}</dd></div>`;
const skillBadge = skill => `<span class="skill-label ${skill === "WR" ? "wr" : ""}">${skill || "Review needed"}</span>`;
const unitBadge = value => `<span class="unit-label">${value ? `Unit ${value}` : "Unit under review"}</span>`;
const families = window.wordFamilies;
const index = new Map(entries.map(entry => [entry.id, [
  entry.word, entry.uk, entry.en, entry.vi, entry.example, entry.collocations,
  ...(families[entry.id] || []).map(([term]) => term),
].map(searchKey)]));
const batchSize = 6;
const shownWords = new Map();
const audio = new Audio();
let activeAudioButton;
let audioQueue = [];
let mode = "vocabulary";
let flashDeck = [];
let flashIndex = 0;
let flipped = false;
let attempt;
const selections = { vocabulary: { unit: "", skill: "" }, flashcards: { unit: "", skill: "" }, practice: { unit: String(units[0]), skill: "" } };
const storageKey = "egc2-word-studio-flashcards-v1";
const flashProgress = { seen: new Set(), learned: new Set() };
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
  for (const type of ["seen", "learned"]) {
    if (Array.isArray(saved?.[type])) flashProgress[type] = new Set(saved[type]);
  }
} catch {
  // The current session still tracks progress when storage is unavailable.
}

function saveFlashProgress() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ seen: [...flashProgress.seen], learned: [...flashProgress.learned] }));
  } catch {
    // Private browsing or file permissions can restrict storage.
  }
}

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const other = Math.floor(Math.random() * (i + 1));
    [result[i], result[other]] = [result[other], result[i]];
  }
  return result;
}

function stopAudio() {
  audio.pause();
  audioQueue = [];
  clearAudioButton();
}

function clearAudioButton() {
  activeAudioButton?.classList.remove("playing");
  activeAudioButton = undefined;
}

function audioButton(entry) {
  const label = entry.audio ? `Play British pronunciation for ${entry.word}` : `British recording unavailable for ${entry.word}`;
  const action = entry.audio ? `data-audio="${escapeHtml(entry.audio.join(" "))}"` : "data-audio-unavailable";
  return `<span class="audio-control"><button class="pronounce" type="button" title="${escapeHtml(label)}" aria-label="${escapeHtml(label)}" ${action}>${icon(entry.audio ? "audio" : "mute")}</button>${entry.audio ? "" : '<span class="audio-na">N/A</span>'}</span>`;
}

function wordMeta(entry) {
  if (!entry.pos && !entry.ipa && !entry.uk) return "";
  return `<p class="word-meta">${entry.pos ? `<span class="pos-label">${escapeHtml(entry.pos)}</span>` : ""}
    ${entry.ipa ? `<span class="ipa" aria-label="British English IPA ${escapeHtml(entry.ipa)}">${escapeHtml(entry.ipa)}</span>` : ""}
    ${entry.uk ? `<span class="uk-spelling"><small>UK spelling</small> ${escapeHtml(entry.uk)}</span>` : ""}</p>`;
}

function wordDetails(entry) {
  return `<dl class="details">
    ${labelled("EN", entry.en, "meaning", "en", "English meaning")}
    ${labelled("VI", entry.vi, "meaning", "vi", "Vietnamese meaning")}
    ${entry.collocations ? labelled("Collocations", entry.collocations) : ""}
    ${labelled("EXAMPLE", entry.example, "example", "en", "Example")}
  </dl>`;
}

function wordFamily(entry) {
  const forms = families[entry.id];
  if (!forms?.length) return "";
  return `<details class="word-family"><summary>Word family</summary><ul>${forms.map(([term, kind]) =>
    `<li>${escapeHtml(term)} <small>(${escapeHtml(kind)})</small></li>`).join("")}</ul></details>`;
}

function unitTitle(number) {
  return number ? `<span>Unit ${number}</span> · ${escapeHtml(titles.get(number))}` : "Unit under review";
}

function matchesFilter(entry) {
  const selected = selections[mode];
  const unitMatch = !selected.unit || (selected.unit === "review" ? !entry.unit : entry.unit === Number(selected.unit));
  return unitMatch && (!selected.skill || entry.skill === selected.skill);
}

function empty(message) {
  content.innerHTML = `<p class="empty">${escapeHtml(message)}</p>`;
}

function renderVocabulary() {
  const query = searchKey(search.value);
  const results = entries.filter(entry => matchesFilter(entry) && (!query || index.get(entry.id).some(field => field.includes(query))));
  byId("study-meta").textContent = `${results.length} ${results.length === 1 ? "entry" : "entries"}`;
  if (!results.length) return empty("No entries match your search and filters.");

  content.innerHTML = [...new Set(results.map(entry => entry.unit))].map(unitNumber => {
    const unitEntries = results.filter(entry => entry.unit === unitNumber);
    const sections = [...new Set(unitEntries.map(entry => entry.skill))].map(skill => {
      const scoped = unitEntries.filter(entry => entry.skill === skill);
      const key = `${unitNumber}-${skill}`;
      return `<section class="skill-group" data-word-group="${key}"><h4 class="skill-head">${skillBadge(skill)} ${skills[skill] || "Skill under review"}</h4>
        ${renderWordGroup(scoped, key, skill, query)}</section>`;
    });
    return `<section class="unit-group"><h3 class="unit-head">${unitTitle(unitNumber)}</h3>${sections.join("")}</section>`;
  }).join("");
}

function renderWordGroup(scoped, key, skill, query) {
  const limit = query ? scoped.length : shownWords.get(key) || batchSize;
  const remaining = scoped.length - limit;
  return `<div class="words-grid">${scoped.slice(0, limit).map(renderWordCard).join("")}</div>${remaining > 0 ? `<button class="action show-words" type="button" data-action="show-words" data-skill="${skill || ""}">${moreWordsLabel(skill, remaining)}</button>` : ""}`;
}

function renderWordCard(entry) {
  return `<article class="word-card">
    <div class="word-top"><div><h5>${escapeHtml(entry.word)}</h5>${wordMeta(entry)}</div>${audioButton(entry)}</div>
    ${wordDetails(entry)}
    ${wordFamily(entry)}
  </article>`;
}

function moreWordsLabel(skill, remaining) {
  return `Show more ${skill ? skill + " " : ""}words (${remaining} more)`;
}

function showMoreWords(button) {
  const section = button.closest("[data-word-group]");
  const key = section.dataset.wordGroup;
  const current = shownWords.get(key) || batchSize;
  const scoped = entries.filter(entry => matchesFilter(entry) && `${entry.unit}-${entry.skill}` === key);
  const next = Math.min(current + batchSize, scoped.length);
  shownWords.set(key, next);
  const grid = section.querySelector(".words-grid");
  grid.insertAdjacentHTML("beforeend", scoped.slice(current, next).map(renderWordCard).join(""));
  const firstNewWord = grid.children[current].querySelector("h5");
  firstNewWord.tabIndex = -1;
  firstNewWord.focus({ preventScroll: true });
  if (scoped.length > next) button.textContent = moreWordsLabel(button.dataset.skill, scoped.length - next);
  else button.remove();
}

function startFlashcards() {
  flashDeck = entries.filter(matchesFilter);
  flashIndex = 0;
  flipped = false;
}

function renderFlashcards(focusCard = false) {
  byId("study-meta").textContent = `${flashDeck.length} ${flashDeck.length === 1 ? "card" : "cards"}`;
  if (!flashDeck.length) return empty("No flashcards match these filters.");
  const card = flashDeck[flashIndex];
  if (!flashProgress.seen.has(card.id)) {
    flashProgress.seen.add(card.id);
    saveFlashProgress();
  }
  const seen = flashDeck.filter(entry => flashProgress.seen.has(entry.id)).length;
  const learned = flashDeck.filter(entry => flashProgress.learned.has(entry.id)).length;
  const isLearned = flashProgress.learned.has(card.id);
  content.innerHTML = `<section class="panel" aria-label="Flashcard deck">
    <div class="progress-labels"><strong>Card ${flashIndex + 1} of ${flashDeck.length}</strong><span>${seen} reviewed · ${learned} learned</span></div>
    <progress class="progress-line" value="${seen}" max="${flashDeck.length}" aria-label="Cards reviewed"></progress>
    <div class="panel-head"><div class="question-head"><span>${unitTitle(card.unit)}</span> ${skillBadge(card.skill)}</div>${audioButton(card)}</div>
    <div class="flash-face ${flipped ? "back" : ""}" role="button" tabindex="0" data-action="flip" aria-pressed="${flipped}" aria-describedby="flip-hint">
      <h3>${escapeHtml(card.word)}</h3>${flipped ? wordMeta(card) + wordDetails(card) : ""}
    </div>
    <p id="flip-hint" class="hint flash-hint">${flipped ? "Tap to hide" : "Tap to reveal"}</p>
    ${flipped ? wordFamily(card) : ""}
    <div class="controls" aria-label="Flashcard controls">
      <button class="action" data-action="prev" ${flashIndex === 0 ? "disabled" : ""}>Previous</button>
      <button class="action" data-action="next-card" ${flashIndex === flashDeck.length - 1 ? "disabled" : ""}>Next</button>
      <button class="action" data-action="shuffle" ${flashDeck.length < 2 ? "disabled" : ""}>Shuffle</button>
      <button class="action primary" data-action="learned" aria-pressed="${isLearned}">${isLearned ? "Learned · Undo" : "Mark as learned"}</button>
    </div>
  </section>`;
  if (focusCard) content.querySelector(".flash-face").focus({ preventScroll: true });
}

function startAttempt() {
  attempt = {
    items: shuffle(questions.filter(matchesFilter)).map(question => ({ ...question, options: shuffle(question.options) })),
    answers: [],
    current: 0,
  };
}

function countCorrect() {
  return attempt.answers.filter((answer, position) => answer === attempt.items[position].correct).length;
}

function practiceSummary() {
  const lines = Object.keys(skills).map(skill => {
    const scoped = attempt.items.map((question, position) => ({ question, position })).filter(({ question }) => question.skill === skill);
    if (!scoped.length) return "";
    const score = scoped.filter(({ question, position }) => attempt.answers[position] === question.correct).length;
    return `<tr><th scope="row">${skillBadge(skill)}</th><td>${score} / ${scoped.length}</td></tr>`;
  });
  content.innerHTML = `<section class="panel">
    <div class="question-head">${unitBadge(Number(selections.practice.unit))}</div>
    <h3 class="question" tabindex="-1">Practice complete</h3>
    <p>Score ${countCorrect()} / ${attempt.items.length}</p>
    <table class="score-table"><thead><tr><th scope="col">Skill</th><th scope="col">Correct</th></tr></thead><tbody>${lines.join("")}</tbody></table>
    <button class="action primary" data-action="retry">Try again</button>
  </section>`;
}

function renderPractice(focusQuestion = false) {
  byId("study-meta").textContent = `${attempt.items.length} questions`;
  if (!attempt.items.length) return empty("No practice questions are available for this selection.");
  if (attempt.current >= attempt.items.length) {
    practiceSummary();
  } else {
    const q = attempt.items[attempt.current];
    const answer = attempt.answers[attempt.current];
    const graded = answer !== undefined;
    const correct = countCorrect();
    const skillProgress = Object.keys(skills).map(skill => {
      const scoped = attempt.items.map((item, index) => ({ item, index })).filter(({ item }) => item.skill === skill);
      if (!scoped.length) return "";
      const answered = scoped.filter(({ index }) => attempt.answers[index] !== undefined);
      const hits = answered.filter(({ item, index }) => attempt.answers[index] === item.correct);
      return `<li>${skillBadge(skill)} ${hits.length} correct · ${answered.length}/${scoped.length} answered</li>`;
    }).join("");
    const outcome = !graded ? "" : `<div class="feedback" role="status" tabindex="-1">
      <strong>${answer === q.correct ? "Correct!" : `Incorrect. The answer is ${escapeHtml(q.correct)}.`}</strong>
      <p>${escapeHtml(q.explanation)}</p></div>`;
    content.innerHTML = `<section class="panel" aria-label="Practice question">
      <div class="progress-labels"><strong>${unitTitle(q.unit)}</strong>
        <span>Score ${correct}/${attempt.answers.length} · ${attempt.answers.length}/${attempt.items.length} answered</span></div>
      <progress class="progress-line" value="${attempt.answers.length}" max="${attempt.items.length}" aria-label="Questions answered"></progress>
      <div class="panel-head"><span>Question ${attempt.current + 1} of ${attempt.items.length}</span>${skillBadge(q.skill)}</div>
      <h3 class="question" tabindex="-1">${escapeHtml(q.prompt)}</h3>
      <div class="choices" role="group" aria-label="Answer choices">${q.options.map((option, position) => {
        const colour = !graded ? "" : option === q.correct ? "correct" : option === answer ? "wrong" : "";
        return `<button type="button" class="action choice ${colour}" data-answer="${position}" ${graded ? "disabled" : ""}><span aria-hidden="true">${"ABCD"[position]}</span>${escapeHtml(option)}</button>`;
      }).join("")}</div>
      ${graded ? "" : `<details class="practice-clue"><summary>Meaning clue</summary><p>${escapeHtml(q.clue.replace(/^Meaning clue · /, ""))}</p></details>`}
      ${outcome}
      <ul class="skill-progress" aria-label="Unit progress by skill">${skillProgress}</ul>
      <div class="controls practice-actions"><div>
        <button class="action" data-action="retry">Try again</button>
        ${graded ? `<button class="action primary" data-action="next-question">${attempt.current + 1 === attempt.items.length ? "See results" : "Next question"}</button>` : ""}
      </div></div>
    </section>`;
  }
  if (focusQuestion) content.querySelector(".question").focus({ preventScroll: true });
}

function renderGrammar() {
  const labels = ["Affirmative", "Negative", "Interrogative (Yes/No)", "Interrogative (Wh-)"];
  byId("study-meta").textContent = `${window.grammarLessons.length} topics`;
  content.innerHTML = `<div class="grammar-lessons">${window.grammarLessons.map(lesson => `
    <article class="panel grammar-lesson">
      <p class="grammar-course">${escapeHtml(lesson.course)}</p>
      <h3>${escapeHtml(lesson.title)}</h3>
      <p>${escapeHtml(lesson.use)}</p>
      ${lesson.forms.map(form => `<table class="grammar-table">
        <caption>Form${form.title ? ` · ${escapeHtml(form.title)}` : ""}</caption>
        <thead><tr><th scope="col">Sentence type</th><th scope="col">Formula</th><th scope="col">Example</th></tr></thead>
        <tbody>${form.rows.map(([formula, example], index) => `
          <tr><th scope="row">${labels[index]}</th><td>${escapeHtml(formula)}</td><td>${escapeHtml(example)}</td></tr>
        `).join("")}</tbody>
      </table>${form.note ? `<p class="grammar-note">${escapeHtml(form.note)}</p>` : ""}`).join("")}
    </article>
  `).join("")}</div>`;
}

function render() {
  stopAudio();
  byId("audio-status").textContent = "";
  if (mode === "vocabulary") renderVocabulary();
  if (mode === "flashcards") renderFlashcards();
  if (mode === "practice") renderPractice();
  if (mode === "grammar") renderGrammar();
}

function route() {
  const hash = location.hash.slice(1);
  if (hash === "study") return;
  mode = Object.hasOwn(modeNames, hash) ? hash : "vocabulary";
  document.querySelectorAll("nav [data-mode]").forEach(link => {
    if (link.dataset.mode === mode) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  byId("study-title").textContent = modeNames[mode];
  byId("study-description").textContent = modeDescriptions[mode];
  const isGrammar = mode === "grammar";
  byId("unit-sidebar").hidden = isGrammar;
  filters.hidden = isGrammar;
  if (isGrammar) {
    render();
    byId("study").scrollIntoView({ block: "start" });
    return;
  }
  byId("search-field").hidden = mode !== "vocabulary";
  filters.setAttribute("role", mode === "vocabulary" ? "search" : "group");
  filters.setAttribute("aria-label", `${modeNames[mode]} filters`);
  unit.replaceChildren();
  if (mode !== "practice") unit.add(new Option("All units", ""));
  for (const number of units) unit.add(new Option(`Unit ${number} · ${titles.get(number)}`, number));
  if (mode !== "practice" && entries.some(entry => !entry.unit)) unit.add(new Option("Needs review", "review"));
  unit.value = selections[mode].unit;
  unitOptions.innerHTML = [...unit.options].map(option => {
    const number = Number(option.value);
    const label = number ? titles.get(number) : option.text;
    return `<button type="button" data-unit="${escapeHtml(option.value)}" aria-label="${escapeHtml(option.text)}">
      <span class="unit-number" aria-hidden="true">${number || icon("layers")}</span>${escapeHtml(label)}
    </button>`;
  }).join("");
  syncUnitOptions();
  for (const radio of filters.elements.skill) radio.checked = radio.value === selections[mode].skill;
  if (mode === "flashcards" && !flashDeck.length) startFlashcards();
  if (mode === "practice" && !attempt) startAttempt();
  render();
}

function syncUnitOptions() {
  for (const button of unitOptions.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", button.dataset.unit === unit.value);
  }
}

async function playAudio(button) {
  if (activeAudioButton === button && !audio.paused) {
    stopAudio();
    return;
  }
  stopAudio();
  activeAudioButton = button;
  byId("audio-status").textContent = "";
  button.classList.add("playing");
  audioQueue = button.dataset.audio.split(" ");
  await playNextClip(button);
}

async function playNextClip(button) {
  if (!audioQueue.length) {
    clearAudioButton();
    return;
  }
  audio.src = audioQueue.shift();
  try {
    await audio.play();
  } catch (error) {
    if (activeAudioButton !== button) return;
    clearAudioButton();
    if (error.name !== "AbortError") showUnavailableAudio();
  }
}

function showUnavailableAudio() {
  byId("audio-status").textContent = "Pronunciation audio is unavailable.";
}

for (const node of document.querySelectorAll("[data-icon]")) node.innerHTML = icon(node.dataset.icon);
byId("course-stats").innerHTML = `<span>${units.length} units</span><span>${entries.length} vocabulary entries</span>`;
filters.addEventListener("submit", event => event.preventDefault());
search.addEventListener("input", () => {
  if (mode === "vocabulary") render();
});
filters.addEventListener("change", event => {
  if (event.target === search) return;
  selections[mode] = { unit: unit.value, skill: filters.elements.skill.value };
  syncUnitOptions();
  if (mode === "flashcards") startFlashcards();
  if (mode === "practice") startAttempt();
  render();
});
unitOptions.addEventListener("click", event => {
  const button = event.target.closest("button[data-unit]");
  if (!button || button.dataset.unit === unit.value) return;
  unit.value = button.dataset.unit;
  unit.dispatchEvent(new Event("change", { bubbles: true }));
  byId("study").scrollIntoView({ block: "start" });
});
audio.addEventListener("ended", () => {
  if (activeAudioButton) playNextClip(activeAudioButton);
});
content.addEventListener("keydown", event => {
  if (event.target.dataset.action === "flip" && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    event.target.click();
  }
});
content.addEventListener("click", event => {
  const target = event.target.closest("[data-action], [data-answer], [data-audio], [data-audio-unavailable]");
  if (!target || target.disabled) return;
  if (target.hasAttribute("data-audio-unavailable")) {
    stopAudio();
    showUnavailableAudio();
    return;
  }
  if (target.dataset.audio) {
    playAudio(target);
    return;
  }
  const action = target.dataset.action;
  if (action === "show-words") {
    showMoreWords(target);
    return;
  }
  if (mode === "flashcards") {
    stopAudio();
    const card = flashDeck[flashIndex];
    if (action === "flip") flipped = !flipped;
    if (action === "prev" || action === "next-card") {
      flashIndex += action === "prev" ? -1 : 1;
      flipped = false;
    }
    if (action === "shuffle") {
      flashDeck = shuffle(flashDeck);
      if (flashDeck[0].id === card.id) flashDeck.push(flashDeck.shift());
      flashIndex = 0;
      flipped = false;
    }
    if (action === "learned") {
      if (!flashProgress.learned.delete(card.id)) flashProgress.learned.add(card.id);
      saveFlashProgress();
    }
    renderFlashcards(action === "flip");
    if (action !== "flip") {
      const control = content.querySelector(`[data-action="${action}"]`);
      (control.disabled ? content.querySelector(".flash-face") : control).focus({ preventScroll: true });
    }
  }
  if (mode === "practice") {
    if (target.dataset.answer !== undefined) {
      const question = attempt.items[attempt.current];
      attempt.answers[attempt.current] = question.options[Number(target.dataset.answer)];
      renderPractice();
      content.querySelector(".feedback").focus();
    }
    if (action === "next-question") {
      attempt.current++;
      renderPractice(true);
    }
    if (action === "retry") {
      startAttempt();
      renderPractice(true);
    }
  }
});
window.addEventListener("hashchange", route);
route();
