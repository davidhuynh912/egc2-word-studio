"use strict";

const mockAttempts = new Map();
let activeMock = null;

function mockButton(action, label, { primary = false, value = "" } = {}) {
  return `<button type="button" class="button${primary ? " primary" : ""}"
    data-mock-action="${action}" data-value="${value}">${label}</button>`;
}

function renderMockTests() {
  const attempt = mockAttempts.get(activeMock);
  $("#scope-count").textContent = attempt ? "40 questions" : "5 tests";
  if (!attempt) {
    content.innerHTML = `<div class="mock-overview">${mockTestBlueprints.map((_, index) => {
      const previous = mockAttempts.get(index);
      const label = previous?.phase === "results" ? "View results" : previous ? "Continue test" : "Start test";
      return `<article class="panel mock-card">
        <h3>Mock Test ${index + 1}</h3>
        <p>Units 1–10 · 20 Vocabulary + 20 Grammar</p>
        ${previous?.phase === "results" ? `<p>Score ${mockScore(previous)}/40</p>` : ""}
        ${mockButton("open", label, { primary: true, value: index })}
      </article>`;
    }).join("")}</div>`;
    return;
  }
  const { questions, responses, index, phase } = attempt;
  const answered = responses.filter(response => response?.trim()).length;
  const question = questions[index];
  const shell = `<div class="mock-top">
    <h3 tabindex="-1" data-mock-focus>Mock Test ${activeMock + 1}</h3>
    ${mockButton("list", "All mock tests")}
  </div>`;
  if (phase === "results") {
    content.innerHTML = shell + mockResults(attempt);
    return;
  }
  const meter = `<p class="mock-progress" aria-live="polite">${answered}/40 answered</p>
    <progress value="${answered}" max="40" aria-label="Mock test questions answered"></progress>`;
  const numbers = (start, end) => questions.slice(start, end).map((item, offset) => {
    const number = start + offset;
    const current = number === index && phase === "answer";
    const status = responses[number]?.trim() ? "answered" : "unanswered";
    return `<button type="button" data-mock-action="jump" data-value="${number}"
      class="${status}" aria-label="Question ${number + 1}, ${status}" ${current ? 'aria-current="step"' : ""}>${number + 1}</button>`;
  }).join("");
  const navigator = `<div class="panel mock-navigator" aria-label="Jump to a question">
    <div><h4>Vocabulary</h4><div class="mock-numbers">${numbers(0, 20)}</div></div>
    <div><h4>Grammar</h4><div class="mock-numbers">${numbers(20, 40)}</div></div>
  </div>`;
  if (phase === "review") {
    content.innerHTML = `${shell}<section class="panel mock-step">
      ${meter}
      <h4 class="question" tabindex="-1" data-mock-question>Review your answers</h4>
      <p>${answered < 40 ? `You have ${40 - answered} unanswered. Use the question numbers below to complete or change any answer.` :
        "Use the question numbers below to check or change any answer before submitting."}</p>
      <div class="controls">${mockButton("jump", "Back to questions", { value: index })}${mockButton("submit", "Submit test", { primary: true })}</div>
    </section>${navigator}`;
    return;
  }
  const [part, name, instruction] = mockTypeDetails[question.type];
  const matching = question.type === "match";
  const first = matching ? questions.findIndex(item => item.type === "match") : index;
  const last = matching ? questions.findLastIndex(item => item.type === "match") : index;
  content.innerHTML = `${shell}<section class="panel mock-step">
    ${meter}
    <div class="quiz-meta"><span>${part} · ${name}</span><span>${matching ? `Questions ${first + 1}–${last + 1}` : `Question ${index + 1} of 40`}</span></div>
    <h4 class="question" tabindex="-1" data-mock-question>${matching ? "Match each word to its meaning" : question.type === "fill" ? mockInlinePrompt(question, responses[index] ?? "", index) : mockPrompt(question.prompt)}</h4>
    <p>${instruction} ${text(question.cue)}</p>
    ${matching ? mockMatching(questions, responses, first, last) : question.type === "fill" ? "" : mockFields(question, responses[index] ?? "", index)}
    <div class="controls">
      ${first > 0 ? mockButton("jump", "Previous", { value: first - 1 }) : ""}
      ${last < 39 ? mockButton("jump", "Next", { primary: true, value: last + 1 }) : ""}
      ${mockButton("review", "Review and submit", { primary: last === 39 })}
    </div>
  </section>${navigator}`;
}

function mockPrompt(prompt) {
  return text(prompt).replace(/_{3,5}/g, '<span class="blank" aria-label="blank">_____</span>');
}

function mockInlinePrompt(question, response, index) {
  const options = question.options.map(({ value, label }) => `<label class="mock-inline-option">
    <input type="radio" name="mock-answer-${index}" data-mock-answer="${index}" value="${text(value)}" ${value === response ? "checked" : ""}>
    <span>${text(label)}</span></label>`).join(' <span aria-hidden="true" class="mock-option-slash">/</span> ');
  return text(question.prompt).replace(/_{3,5}/, `<span class="mock-inline-options" role="group" aria-label="Choose the correct option">${options}</span>`);
}

function mockMatching(questions, responses, first, last) {
  const used = new Set(responses.slice(first, last + 1).filter(Boolean));
  return `<div class="mock-fields">${questions.slice(first, last + 1).map((question, offset) => {
    const index = first + offset;
    const chosen = responses[index] ?? "";
    return `<label class="mock-match"><span>${index + 1}. <strong>${text(question.prompt)}</strong></span>
      <select data-mock-answer="${index}" data-mock-match>
        <option value="">Choose a meaning</option>
        ${question.options.map(({value, label}) => `<option value="${text(value)}" ${chosen === value ? "selected" : used.has(value) ? "disabled" : ""}>
          ${text(label)}</option>`).join("")}
      </select></label>`;
  }).join("")}</div>`;
}

function mockFields(question, response, index) {
  if (question.options.length) {
    return `<fieldset class="mock-fields mock-choices">
      <legend class="mock-visually-hidden">Answer choices</legend>
      ${question.options.map(({value, label}, offset) => `<label>
        <input type="radio" name="mock-answer-${index}" data-mock-answer="${index}" value="${text(value)}" ${value === response ? "checked" : ""}>
        <strong aria-hidden="true">${"ABCD"[offset]}</strong><span>${text(label)}</span>
      </label>`).join("")}
    </fieldset>`;
  }
  const attributes = `data-mock-answer="${index}" spellcheck="false" autocomplete="off" autocapitalize="off"`;
  const field = question.type === "apply" ? `<textarea rows="3" ${attributes}>${text(response)}</textarea>` :
    `<input type="text" ${attributes} value="${text(response)}">`;
  return `<label class="mock-fields mock-typed">Your answer${field}</label>`;
}

function mockScore({ questions, responses }) {
  return questions.filter((question, index) => mockCorrect(question, responses[index])).length;
}

function mockResults(attempt) {
  const { questions, responses } = attempt;
  const correct = questions.map((question, index) => mockCorrect(question, responses[index]));
  const score = mockScore(attempt);
  const vocabularyScore = correct.slice(0, 20).filter(Boolean).length;
  const statuses = correct.map((right, index) => right ? "Correct" :
    responses[index]?.trim() ? "Incorrect" : "Unanswered");
  const questionMap = statuses.map((status, index) => `<button type="button"
    class="mock-result-number ${status.toLowerCase()}" data-mock-action="review-question" data-value="${index + 1}"
    aria-label="Question ${index + 1}, ${status}">${index + 1}</button>`).join("");
  const results = questions.map((question, index) => {
    const response = responses[index]?.trim();
    const right = correct[index];
    return `<article class="panel mock-result" id="mock-result-${index + 1}" tabindex="-1">
      <p class="quiz-meta"><span>Question ${index + 1} · ${mockTypeDetails[question.type][0]} · ${question.level}</span>
        <span>${statuses[index]}</span></p>
      <h4>${question.type === "fill" ? text(question.prompt).replace(/_{3,5}/, () => question.options.map(option => text(option.label)).join(" / ")) : mockPrompt(question.prompt)}</h4>
      <p>Your answer: <strong>${response ? text(mockAnswerLabel(question, response)) : "—"}</strong></p>
      ${right ? "" : `<p>Correct answer: <strong>${text(mockAnswerLabel(question, question.answers[0]))}</strong></p><p>${text(question.explanation)}</p>`}
    </article>`;
  }).join("");
  return `<section class="panel mock-step mock-score-panel">
    <div>
    <h4 class="question" data-mock-question tabindex="-1">Score ${score}/40</h4>
    <p>Vocabulary ${vocabularyScore}/20 · Grammar ${score - vocabularyScore}/20</p>
    <div class="controls">${mockButton("retry", "Retry this test", { primary: true })}</div>
    </div>
    <section aria-labelledby="mock-result-map-title">
      <h4 id="mock-result-map-title">Review questions</h4>
      <div class="mock-result-map">${questionMap}</div>
      <p class="mock-result-legend"><span class="correct">Correct</span><span class="incorrect">Incorrect</span><span class="unanswered">Unanswered</span></p>
    </section>
  </section>
  <div class="mock-results">${results}</div>
  <button type="button" class="button mock-back-top" data-mock-action="back-to-top"><span aria-hidden="true">↑</span> Back to top</button>`;
}

function handleMockClick(event) {
  const button = event.target.closest("[data-mock-action]");
  if (!button) return;
  const action = button.dataset.mockAction;
  if (action === "back-to-top") {
    content.querySelector("[data-mock-question]")?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
    return;
  }
  if (action === "review-question") {
    const result = document.getElementById(`mock-result-${button.dataset.value}`);
    result?.focus({ preventScroll: true });
    result?.scrollIntoView({ block: "start" });
    return;
  }
  if (action === "list") activeMock = null;
  if (action === "open") activeMock = Number(button.dataset.value);
  if (activeMock !== null && (action === "retry" || !mockAttempts.has(activeMock))) {
    if (action === "retry") {
      const attempt = mockAttempts.get(activeMock);
      mockAttempts.set(activeMock, { questions: attempt.questions, responses: [], index: 0, phase: "answer" });
    } else {
      mockAttempts.set(activeMock, { questions: buildMockTest(activeMock), responses: [], index: 0, phase: "answer" });
    }
  }
  const attempt = mockAttempts.get(activeMock);
  if (action === "jump") {
    attempt.index = Number(button.dataset.value);
    attempt.phase = "answer";
  }
  if (action === "review") attempt.phase = "review";
  if (action === "submit" && attempt.phase === "review") attempt.phase = "results";
  renderMockTests();
  const focus = $("[data-mock-question]") ?? $("[data-mock-focus]") ?? $("#mode-title");
  focus.focus();
}

function handleMockInput(event) {
  const field = event.target.closest("[data-mock-answer]");
  const attempt = mockAttempts.get(activeMock);
  if (!field || attempt?.phase !== "answer") return;
  const index = Number(field.dataset.mockAnswer);
  const value = field.value;
  const { responses } = attempt;
  responses[index] = value;
  if (field.hasAttribute("data-mock-match")) {
    const fields = [...content.querySelectorAll("[data-mock-match]")];
    const used = new Set(fields.map(select => select.value).filter(Boolean));
    fields.forEach(select => [...select.options].forEach(option => {
      option.disabled = option.value !== select.value && used.has(option.value);
    }));
  }
  updateMockNumber(index, Boolean(value.trim()));
  const count = responses.filter(answer => answer?.trim()).length;
  content.querySelector(".mock-progress").textContent = `${count}/40 answered`;
  content.querySelector("progress").value = count;
}

function updateMockNumber(index, answered) {
  const button = content.querySelector(`.mock-numbers [data-value="${index}"]`);
  const status = answered ? "answered" : "unanswered";
  button.className = status;
  button.setAttribute("aria-label", `Question ${index + 1}, ${status}`);
}
