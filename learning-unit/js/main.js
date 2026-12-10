/* ==========================================================================
   Naki learning unit - page behavior
   Plain JavaScript on top of Bootstrap's own scripts (menu collapse and tabs).
   The texts are not written here: they come from the text tables (translations.js,
   loaded before this file) and from index.html, and are read with t('key').
   The learning management system is reached through the pipwerks SCORM wrapper
   (SCORM_API_wrapper.js), which is loaded before this file and is not changed.

   Contents
   1. Content data: answer keys and rules
   2. Shared helpers (page state, texts by key, feedback box)
   3. Main navigation
   4. Practice questions (two hazards and the "after" question)
   5. Corridor stage (pictures, hotspots, progress)
   6. Assessment form (validation, grading, lock and restart)
   7. Learning management system (connect, learner details, report answers, score and status,
      save and restore progress)
   8. Language (collect the texts of the page, the language switch, keep the choice)
   ========================================================================== */

'use strict';

/* ---------- 1. Content data ---------- */

// The result of each practice option. The first key matches data-practice in the HTML, the second matches data-option.
// The texts of the options and of their feedback are in the text tables, under "practice.<question>...".
const PRACTICE_TONES = {
  door: { a: 'correct', b: 'wrong', c: 'partial' },
  cart: { a: 'partial', b: 'correct', c: 'wrong' },
  after: { a: 'wrong', b: 'partial', c: 'correct' }
};

// The two hazards of the corridor stage, in the order of their numbers
const HAZARD_IDS = ['door', 'cart'];

// Assessment answer key. "correct" lists the right option values.
// "lmsId" is the name of the question in the LMS report (no spaces, no Hebrew).
// The feedback texts are in the text tables, under "quiz.<question>.feedback...".
const QUIZ_ANSWERS = {
  q1: { lmsId: 'Q1_identify_hazard', correct: ['b'] },
  q2: { lmsId: 'Q2_before_break', correct: ['c'] },
  q3: { lmsId: 'Q3_before_removing_signs', correct: ['a', 'c'] }
};

// The longest answer text that SCORM 1.2 accepts in one record
const MAX_RESPONSE_LENGTH = 255;

// The language of the unit is reported to the LMS as one more record, under this name
const LANGUAGE_LMS_ID = 'unit_language';

// Outside the LMS the chosen language is kept in the browser, under this name
const LANGUAGE_STORAGE_KEY = 'naki-unit-language';

// The lowest score (0 to 100) that counts as passing the quiz: two correct answers out of three
const PASSING_SCORE = 67;

// A first name: letters only, at least 2, with an apostrophe or a hyphen allowed inside (for example ז'אן-פייר).
// Anything else (digits, an e-mail address, a single letter) is not shown as a name.
const FIRST_NAME_PATTERN = /^\p{L}[\p{L}'׳-]*\p{L}$/u;

// Validation rules for the two text fields, by field id. "lmsId" is the name of the field in the LMS report.
// Full name: letters of any language, with spaces, hyphen, apostrophe or period between them. At least 2 characters.
// The error messages are in the text tables, under "form.<field>.empty" and "form.<field>.invalid".
const FIELD_RULES = {
  fullName: { lmsId: 'employee_name', pattern: /^\p{L}[\p{L}\s'"׳״.-]*[\p{L}.]$/u },
  employeeId: { lmsId: 'employee_id', pattern: /^[0-9]{1,9}$/ }
};

/* ---------- 2. Shared helpers ---------- */

// Page state that is not already kept by the form controls themselves
const state = {
  language: DEFAULT_LANGUAGE,   // the language of the texts on the page
  firstName: '',         // the learner's first name from the LMS, for the greeting
  practicePicks: {},
  stage: 'overview',
  stageView: 'corridor',
  currentSection: '',
  quizAttempted: false,
  quizLocked: false,
  quizSent: false,       // true after the answers of this check were handed to the LMS (the next save stores them)
  quizReported: false,   // true after the answers of this attempt were saved in the LMS
  isRestoring: false,
  lmsConnected: false,   // true while the LMS session is open
  sessionStart: 0,       // when the LMS session opened, for the session time report
  lmsCanSave: false      // false outside the LMS, and in the LMS's review or browse mode
};

// Returns a text of the current language by its key. A "{name}" place in the text is filled from "values".
// A key that is missing in the current language falls back to the default language.
function t(key, values = {}) {
  const table = TRANSLATIONS[state.language] || {};
  const text = key in table ? table[key] : TRANSLATIONS[DEFAULT_LANGUAGE][key];

  return String(text ?? key).replace(/\{(\w+)\}/g, (place, name) => (name in values ? values[name] : place));
}

const feedbackTemplate = document.getElementById('feedbackTemplate');

// Fills a feedback slot with one box: icon, tone name, explanation and (for practice questions) the remaining risk
function showFeedback(slot, tone, text, risk) {
  const box = feedbackTemplate.content.firstElementChild.cloneNode(true);
  const riskLine = box.querySelector('.feedback__risk');

  box.dataset.tone = tone;
  box.querySelector('use').setAttribute('href', `#icon-tone-${tone}`);
  box.querySelector('.feedback__title').textContent = t(`tone.${tone}`);
  box.querySelector('.feedback__text').textContent = text;
  if (risk) {
    riskLine.textContent = t('feedback.risk', { risk });
  } else {
    riskLine.remove();
  }
  slot.replaceChildren(box);
}

function clearFeedback(slot) {
  slot.replaceChildren();
}

/* ---------- 3. Main navigation ---------- */

function initNavigation() {
  const menu = document.getElementById('mainMenu');
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = Array.from(document.querySelectorAll('.nav-step'));
  const sections = navLinks.map((link) => document.querySelector(link.hash));
  const visibleSections = new Set();

  const closeMenu = () => {
    if (menu.classList.contains('show')) {
      bootstrap.Collapse.getOrCreateInstance(menu).hide();
    }
  };

  // Small screens: close the open menu after a section was chosen, or with the Escape key
  menu.addEventListener('click', (event) => {
    if (event.target.closest('.nav-step')) {
      closeMenu();
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.classList.contains('show')) {
      closeMenu();
      menuToggle.focus();
    }
  });

  // Mark the section that crosses a line a little above the middle of the screen as the current one
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        visibleSections.add(entry.target);
      } else {
        visibleSections.delete(entry.target);
      }
    });
    state.currentSection = '';
    navLinks.forEach((link, index) => {
      if (visibleSections.has(sections[index])) {
        link.setAttribute('aria-current', 'true');
        state.currentSection = sections[index].id;
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }, { rootMargin: '-45% 0px -55% 0px' });

  sections.forEach((section) => sectionObserver.observe(section));
}

/* ---------- 4. Practice questions ---------- */

function isSolved(practiceId) {
  const pick = state.practicePicks[practiceId];
  return Boolean(pick) && PRACTICE_TONES[practiceId][pick] === 'correct';
}

// Shows the feedback of the chosen option of one practice question, in the current language
function showPracticeFeedback(group) {
  const practiceId = group.dataset.practice;
  const pick = state.practicePicks[practiceId];

  showFeedback(
    group.querySelector('.feedback-slot'),
    PRACTICE_TONES[practiceId][pick],
    t(`practice.${practiceId}.feedback.${pick}`),
    t(`practice.${practiceId}.risk.${pick}`)
  );
}

// Marks the chosen option, colors it by its result and shows the feedback under the options
function choosePracticeOption(group, chosenOption) {
  const practiceId = group.dataset.practice;
  const tone = PRACTICE_TONES[practiceId][chosenOption.dataset.option];

  state.practicePicks[practiceId] = chosenOption.dataset.option;
  group.querySelectorAll('[data-option]').forEach((option) => {
    const isChosen = option === chosenOption;
    option.setAttribute('aria-pressed', String(isChosen));
    if (isChosen) {
      option.dataset.tone = tone;
    } else {
      delete option.dataset.tone;
    }
  });
  showPracticeFeedback(group);
  updateStage();
  storeProgress();
}

function initPractice() {
  // One listener for each question block catches the clicks on all of its options
  document.querySelectorAll('[data-practice]').forEach((group) => {
    group.addEventListener('click', (event) => {
      const option = event.target.closest('[data-option]');
      if (option) {
        choosePracticeOption(group, option);
      }
    });
  });
}

/* ---------- 5. Corridor stage ---------- */

// Which picture fits the open tab, the chosen viewpoint and what was already solved
function getStageImageKey() {
  if (state.stage === 'door') {
    return isSolved('door') ? 'door-solved' : `pov-${state.stageView}`;
  }
  if (state.stage === 'cart') {
    return isSolved('cart') ? 'cart-solved' : 'cart-blocked';
  }
  return 'overview';
}

// Redraws everything around the stage from the current state. Called after every change.
function updateStage() {
  const section = document.getElementById('during');
  const imageKey = getStageImageKey();
  const solvedCount = HAZARD_IDS.filter(isSolved).length;
  const allSolved = solvedCount === HAZARD_IDS.length;
  const onOverview = state.stage === 'overview';

  section.querySelectorAll('.stage__image').forEach((image) => {
    image.classList.toggle('is-active', image.dataset.stageImage === imageKey);
  });
  document.getElementById('stageHotspots').hidden = !onOverview;
  document.getElementById('stageLead').hidden = !onOverview;
  document.getElementById('viewSwitch').hidden = state.stage !== 'door' || isSolved('door');
  document.getElementById('stageCaption').textContent = t(onOverview ? `stage.caption.overview.${solvedCount}` : `stage.caption.${imageKey}`);
  document.getElementById('solvedCount').textContent = solvedCount;

  HAZARD_IDS.forEach((hazardId) => {
    const solved = isSolved(hazardId);
    const pane = document.getElementById(`pane-${hazardId}`);

    section.querySelector(`[data-done-for="${hazardId}"]`).hidden = !solved;
    // The status label in the hazard list: "solved" takes the blue of a correct answer, "not yet" stays grey
    const statusLabel = section.querySelector(`[data-status-for="${hazardId}"]`);
    statusLabel.textContent = t(solved ? 'hazard.status.solved' : 'hazard.status.open');
    if (solved) {
      statusLabel.dataset.tone = 'correct';
    } else {
      delete statusLabel.dataset.tone;
    }
    // After a correct answer: offer the other hazard, or the next section when both are done
    pane.querySelector('[data-next-hazard]').hidden = !solved || allSolved;
    pane.querySelector('[data-next-section]').hidden = !allSolved;
  });
  document.querySelector('#pane-overview [data-next-section]').hidden = !allSolved;
}

// Opens a hazard tab from outside the tab row (hotspot, list or "next hazard" button) and moves the focus to its title
function openHazard(hazardId) {
  const tab = document.getElementById(`tab-${hazardId}`);
  const title = document.querySelector(`#pane-${hazardId} .task-panel__title`);

  tab.addEventListener('shown.bs.tab', () => title.focus(), { once: true });
  bootstrap.Tab.getOrCreateInstance(tab).show();
}

function initStage() {
  const section = document.getElementById('during');
  const tabList = document.getElementById('stageTabs');
  const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));

  // Bootstrap announces a tab change with this event. event.target is the tab that opens.
  tabList.addEventListener('show.bs.tab', (event) => {
    state.stage = event.target.dataset.stage;
    updateStage();
  });

  // Bootstrap moves between tabs with the arrow keys as if the page were always left to right.
  // The arrow that points in the reading direction has to reach the next tab, so the two keys are handled here first:
  // in a right-to-left language that is the left arrow, in a left-to-right language the right arrow.
  tabList.addEventListener('keydown', (event) => {
    const forwardKey = LANGUAGES[state.language].direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    const backKey = forwardKey === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
    const step = { [forwardKey]: 1, [backKey]: -1 }[event.key];
    if (!step) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();

    const nextTab = tabs[(tabs.indexOf(event.target) + step + tabs.length) % tabs.length];
    nextTab.focus();
    bootstrap.Tab.getOrCreateInstance(nextTab).show();
  }, true);

  section.addEventListener('click', (event) => {
    const opener = event.target.closest('[data-open-hazard]');
    if (opener) {
      openHazard(opener.dataset.openHazard);
    }
  });

  document.getElementById('viewSwitch').addEventListener('change', (event) => {
    state.stageView = event.target.value;
    updateStage();
  });

  updateStage();
}

/* ---------- 6. Assessment form ---------- */

// The script is loaded with "defer", so these elements already exist when this line runs
const quizForm = document.getElementById('quizForm');
const quizTextFields = Array.from(quizForm.querySelectorAll('.form-control'));
const quizQuestions = Array.from(quizForm.querySelectorAll('[data-question]'));

function updateCounter(field) {
  quizForm.querySelector(`[data-count-for="${field.id}"]`).textContent = field.value.length;
}

// Checks one text field against its rule, shows or clears its error message, and returns true when it is valid
function validateField(field) {
  const rule = FIELD_RULES[field.id];
  const value = field.value.trim();
  const errorBox = document.getElementById(`${field.id}Error`);
  let message = '';

  if (value === '') {
    message = t(`form.${field.id}.empty`);
  } else if (!rule.pattern.test(value)) {
    message = t(`form.${field.id}.invalid`);
  }
  field.classList.toggle('is-invalid', message !== '');
  field.setAttribute('aria-invalid', String(message !== ''));
  errorBox.querySelector('span').textContent = message;
  errorBox.hidden = message === '';
  return message === '';
}

// The option values that are marked in one question, for example ['a', 'c']
function getChosenValues(question) {
  return Array.from(question.querySelectorAll('input:checked')).map((input) => input.value);
}

// Compares the marked answers of one question with the answer key and returns the result tone and its text
function gradeQuestion(question) {
  const questionId = question.dataset.question;
  const key = QUIZ_ANSWERS[questionId];
  const inputType = question.querySelector('input').type;
  const chosen = getChosenValues(question);
  const rightCount = chosen.filter((value) => key.correct.includes(value)).length;
  const wrongCount = chosen.length - rightCount;
  let tone = 'partial';

  if (chosen.length === 0) {
    return { tone: 'missing', text: t(`quiz.missing.${inputType}`) };
  }
  if (rightCount === key.correct.length && wrongCount === 0) {
    tone = 'correct';
  } else if (rightCount === 0) {
    tone = 'wrong';
  }
  // A single-choice question has a feedback text for each option, the multi-choice question has one for each result.
  // Partial with no wrong box ticked means a correct box is missing, and that has its own text.
  let feedbackName = tone === 'partial' && wrongCount === 0 ? 'partialMissing' : tone;
  if (inputType === 'radio') {
    feedbackName = chosen[0];
  }
  return { tone, text: t(`quiz.${questionId}.feedback.${feedbackName}`) };
}

// Lists what still blocks the check. Each item has a label for the summary and the element to focus.
function collectProblems() {
  const problems = [];

  quizTextFields.forEach((field) => {
    if (!validateField(field)) {
      problems.push({ label: field.labels[0].querySelector('.form-label__text').textContent, target: field });
    }
  });
  quizQuestions.forEach((question, index) => {
    const result = gradeQuestion(question);
    const slot = question.querySelector('.feedback-slot');

    if (result.tone === 'missing') {
      // Do not redraw a message that is already there, so screen readers do not repeat it on every keystroke
      if (!slot.querySelector('[data-tone="missing"]')) {
        showFeedback(slot, result.tone, result.text);
      }
      problems.push({ label: t('quiz.problemLabel', { number: index + 1 }), target: question.querySelector('input') });
    } else {
      clearFeedback(slot);
    }
  });
  return problems;
}

// Shows the list of missing items as links next to the check button
function showIncomplete(problems) {
  const links = problems.map((problem) => {
    const item = document.createElement('li');
    const link = document.createElement('a');

    link.href = `#${problem.target.closest('[id]').id}`;
    link.textContent = problem.label;
    link.addEventListener('click', (event) => {
      event.preventDefault();
      problem.target.focus();
    });
    item.append(link);
    return item;
  });

  document.getElementById('missingList').replaceChildren(...links);
  document.getElementById('summaryIncomplete').hidden = problems.length === 0;
}

// Shows one of the messages about saving the result in the LMS, by its name. An empty name hides them all.
function showLmsState(lmsState) {
  const box = document.getElementById('lmsStatus');

  box.querySelectorAll('[data-lms-state]').forEach((message) => {
    message.hidden = message.dataset.lmsState !== lmsState;
  });
  box.hidden = lmsState === '';
}

// The quiz score as a percentage: correct answers out of all questions, rounded (0, 33, 67 or 100)
function getQuizScore(results) {
  const correctCount = results.filter((result) => result.tone === 'correct').length;
  return Math.round((correctCount / results.length) * 100);
}

// Shows the line that says whether the learner passed the quiz
function showPassNote(hasPassed) {
  document.querySelectorAll('[data-pass-note]').forEach((note) => {
    note.hidden = note.dataset.passNote !== (hasPassed ? 'passed' : 'failed');
  });
}

// Shows the result of every question under it, in the current language
function showQuizFeedback() {
  quizQuestions.forEach((question) => {
    const result = gradeQuestion(question);
    showFeedback(question.querySelector('.feedback-slot'), result.tone, result.text);
  });
}

// Shows the result of every question, colors the chosen rows and locks the whole form.
// reportToLms is false when a locked form is only restored from saved progress.
function lockQuiz(reportToLms) {
  const results = quizQuestions.map(gradeQuestion);
  const correctCount = results.filter((result) => result.tone === 'correct').length;

  showQuizFeedback();
  quizQuestions.forEach((question) => {
    const key = QUIZ_ANSWERS[question.dataset.question];

    question.querySelectorAll('input').forEach((input) => {
      input.disabled = true;
      if (input.checked) {
        input.closest('.choice').dataset.tone = key.correct.includes(input.value) ? 'correct' : 'wrong';
      }
    });
  });
  quizTextFields.forEach((field) => { field.disabled = true; });

  state.quizLocked = true;
  quizForm.classList.add('is-locked');
  document.getElementById('scoreValue').textContent = correctCount;
  showPassNote(getQuizScore(results) >= PASSING_SCORE);
  document.getElementById('partialNote').hidden = !results.some((result) => result.tone === 'partial');
  document.getElementById('summaryIncomplete').hidden = true;
  document.getElementById('summaryResult').hidden = false;
  document.getElementById('checkButton').hidden = true;
  document.getElementById('restartButton').hidden = false;

  if (reportToLms) {
    showLmsState(reportQuizToLms(results));
    document.getElementById('quizSummary').focus();
  }
}

// Start again: clear the answers and their feedback. The name and employee number stay.
function restartQuiz() {
  quizQuestions.forEach((question) => {
    clearFeedback(question.querySelector('.feedback-slot'));
    question.querySelectorAll('input').forEach((input) => {
      input.checked = false;
      input.disabled = false;
      delete input.closest('.choice').dataset.tone;
    });
  });
  quizTextFields.forEach((field) => { field.disabled = false; });

  state.quizAttempted = false;
  state.quizLocked = false;
  // A new set of answers is coming, so a later report has to hand them to the LMS again
  state.quizSent = false;
  quizForm.classList.remove('is-locked');
  document.getElementById('summaryResult').hidden = true;
  document.getElementById('restartButton').hidden = true;
  document.getElementById('checkButton').hidden = false;
  showLmsState('');
  storeProgress();
  quizQuestions[0].querySelector('input').focus();
}

function initQuiz() {
  quizForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (state.quizLocked) {
      return;
    }
    state.quizAttempted = true;

    const problems = collectProblems();
    if (problems.length > 0) {
      showIncomplete(problems);
      problems[0].target.focus();
      return;
    }
    lockQuiz(true);
  });

  // Typing: update the character counter. After a failed check the messages follow every correction.
  quizForm.addEventListener('input', (event) => {
    if (quizTextFields.includes(event.target)) {
      updateCounter(event.target);
    }
    if (state.quizAttempted && !state.quizLocked) {
      showIncomplete(collectProblems());
    }
  });

  // Leaving a text field that has content: check it right away, without waiting for the button.
  // Every finished change is also stored in the LMS right away, so a learner who leaves or refreshes the page
  // continues from the same answers. Waiting for the page to close is not enough: the LMS may receive that last
  // save only after a refreshed page has already read the old data.
  quizForm.addEventListener('change', (event) => {
    if (quizTextFields.includes(event.target) && event.target.value.trim() !== '') {
      validateField(event.target);
    }
    storeProgress();
  });

  document.getElementById('restartButton').addEventListener('click', restartQuiz);
  // Shown only after a failed save: send the same checked answers again
  document.getElementById('lmsRetryButton').addEventListener('click', () => {
    showLmsState(reportQuizToLms(quizQuestions.map(gradeQuestion)));
  });

  quizTextFields.forEach(updateCounter);
}

/* ---------- 7. Learning management system (SCORM 1.2) ---------- */

// All SCORM calls go through the pipwerks wrapper (SCORM_API_wrapper.js), which is loaded before this file.
// These three helpers add what the wrapper does not do: a text answer that is never "null",
// and a console warning with the field name and error code when the LMS refuses a value.

function scormGet(field) {
  const value = pipwerks.SCORM.get(field);
  // Some systems answer with the words "null" or "undefined" instead of an empty value
  const isEmpty = value === null || value === undefined || value === 'null' || value === 'undefined';
  return isEmpty ? '' : String(value);
}

function scormSet(field, value) {
  const accepted = pipwerks.SCORM.set(field, value);
  if (!accepted) {
    console.warn(`[SCORM] set failed: ${field} = "${value}" (error ${pipwerks.SCORM.debug.getCode()})`);
  }
  return accepted;
}

function scormSave() {
  const saved = pipwerks.SCORM.save();
  if (!saved) {
    console.warn('[SCORM] save (LMSCommit) failed');
  }
  return saved;
}

// Splits the name from the LMS into given names and last name.
// SCORM 1.2 gives the name as "Last, First Middle". Extra spaces inside the name are reduced to one.
function splitLearnerName(rawName) {
  const cleanName = rawName.replace(/\s+/g, ' ').trim();
  const nameParts = cleanName.split(',').map((part) => part.trim()).filter(Boolean);

  if (nameParts.length < 2) {
    // No comma: nothing tells which word is the last name, so the name is read as "First Last"
    return { givenNames: cleanName, lastName: '' };
  }
  return { givenNames: nameParts.slice(1).join(' '), lastName: nameParts[0] };
}

// The full name in reading order ("First Last"), for the "full name" field of the quiz
function getFullName(rawName) {
  const { givenNames, lastName } = splitLearnerName(rawName);
  return `${givenNames} ${lastName}`.trim();
}

// The first name only, for the greeting. Returns '' when the first word does not look like a name.
function getFirstName(rawName) {
  const firstWord = splitLearnerName(rawName).givenNames.split(' ')[0];
  return FIRST_NAME_PATTERN.test(firstWord) ? firstWord : '';
}

// Writes the greeting in the current language: by first name when it is known, the general greeting otherwise
function renderGreeting() {
  document.getElementById('greeting').textContent = state.firstName
    ? t('greeting.withName', { name: state.firstName })
    : t('greeting.general');
}

// Uses the learner's details from the LMS: the first name in the greeting, and the full name and ID number
// as a first value in the two quiz fields. The fields stay open, so the learner can correct them.
// A field that already has a value (typed earlier and restored) is left alone.
// A detail is used only when it fits the rule of its place, so an e-mail address or a user name is never shown as a name.
function showLearnerDetails(rawName, learnerId) {
  const firstValues = { fullName: getFullName(rawName), employeeId: learnerId };

  state.firstName = getFirstName(rawName);
  renderGreeting();
  quizTextFields.forEach((field) => {
    const firstValue = firstValues[field.id];
    if (field.value === '' && FIELD_RULES[field.id].pattern.test(firstValue)) {
      field.value = firstValue.slice(0, field.maxLength);
      updateCounter(field);
    }
  });
}

// Shows the yellow notice at the top of the page: "standalone" (no LMS) or "review" (the LMS will not save)
function showLmsNotice(noticeName) {
  const box = document.getElementById('lmsNotice');

  box.querySelectorAll('[data-lms-notice]').forEach((message) => {
    message.hidden = message.dataset.lmsNotice !== noticeName;
  });
  box.hidden = false;
}

// Everything the learner did so far, as one object: the language, practice answers, the two fields, quiz answers,
// the lock, and whether the answers of this attempt were already reported
function collectProgress() {
  const fields = {};
  const answers = {};

  quizTextFields.forEach((field) => { fields[field.id] = field.value; });
  quizQuestions.forEach((question) => { answers[question.dataset.question] = getChosenValues(question); });
  return {
    language: state.language,
    picks: state.practicePicks,
    fields,
    answers,
    locked: state.quizLocked,
    reported: state.quizReported
  };
}

// Writes the progress and the current section to the LMS record (it is stored for good on the next save).
// The progress is kept as text with plain Latin characters only, because SCORM 1.2 promises nothing more.
function saveProgress() {
  if (!state.lmsConnected || !state.lmsCanSave || state.isRestoring) {
    return false;
  }
  return [
    scormSet('cmi.suspend_data', encodeURIComponent(JSON.stringify(collectProgress()))),
    scormSet('cmi.core.lesson_location', state.currentSection)
  ].every(Boolean);
}

// Writes the progress and asks the LMS to store it now
function storeProgress() {
  return saveProgress() && scormSave();
}

// The time of day as HH:MM:SS (the SCORM 1.2 time format)
function formatTimeOfDay(date) {
  return [date.getHours(), date.getMinutes(), date.getSeconds()]
    .map((number) => String(number).padStart(2, '0'))
    .join(':');
}

// Turns the checked quiz into the list of records for the LMS report: the two fields, the three questions,
// and the language of the unit at the moment of the check ("he" or "ru"), so the report shows in which language the learner studied.
// A question sends the letters of the chosen options, for example "a,c". A partly correct answer counts as wrong.
function buildInteractions(results) {
  const fieldRecords = quizTextFields.map((field) => ({
    id: FIELD_RULES[field.id].lmsId,
    type: 'fill-in',
    response: field.value.trim(),
    result: 'neutral'
  }));
  const questionRecords = quizQuestions.map((question, index) => {
    const key = QUIZ_ANSWERS[question.dataset.question];
    return {
      id: key.lmsId,
      type: 'choice',
      response: getChosenValues(question).join(','),
      correctResponse: key.correct.join(','),
      result: results[index].tone === 'correct' ? 'correct' : 'wrong'
    };
  });
  const languageRecord = { id: LANGUAGE_LMS_ID, type: 'fill-in', response: state.language, result: 'neutral' };

  return fieldRecords.concat(questionRecords, languageRecord);
}

// Writes every answer as its own record (cmi.interactions.N). Returns true when the LMS accepted all of them.
// Records cannot be read back or changed in SCORM 1.2, so new ones are always added after the existing ones.
function sendInteractionsToLms(interactions) {
  const firstIndex = parseInt(scormGet('cmi.interactions._count'), 10) || 0;
  const time = formatTimeOfDay(new Date());

  return interactions.map((interaction, offset) => {
    const prefix = `cmi.interactions.${firstIndex + offset}`;
    const accepted = [
      scormSet(`${prefix}.id`, interaction.id),
      scormSet(`${prefix}.type`, interaction.type),
      scormSet(`${prefix}.time`, time),
      scormSet(`${prefix}.student_response`, interaction.response.slice(0, MAX_RESPONSE_LENGTH)),
      scormSet(`${prefix}.result`, interaction.result)
    ];
    // Only questions have a correct answer to report
    if (interaction.correctResponse) {
      accepted.push(scormSet(`${prefix}.correct_responses.0.pattern`, interaction.correctResponse));
    }
    return accepted.every(Boolean);
  }).every(Boolean);
}

// The time since the session opened as HHHH:MM:SS (the SCORM 1.2 time span format)
function formatSessionTime(milliseconds) {
  const totalSeconds = Math.max(0, Math.round(milliseconds / 1000));
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(4, '0');
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}

// Writes the score (0 to 100) and the final status: "passed" from the passing score up, "failed" below it.
// Returns true when the LMS accepted everything.
function sendScoreAndStatus(results) {
  const score = getQuizScore(results);
  const newStatus = score >= PASSING_SCORE ? 'passed' : 'failed';
  const accepted = [
    scormSet('cmi.core.score.min', '0'),
    scormSet('cmi.core.score.max', '100'),
    scormSet('cmi.core.score.raw', String(score))
  ];

  // A learner who already passed keeps "passed", even if this result is lower
  if (!(scormGet('cmi.core.lesson_status') === 'passed' && newStatus === 'failed')) {
    accepted.push(scormSet('cmi.core.lesson_status', newStatus));
  }
  return accepted.every(Boolean);
}

// Reports the checked quiz to the LMS, once for each attempt, and returns the name of the message to show:
// the answers as separate records, then the score and the status, then one save for everything.
function reportQuizToLms(results) {
  if (!state.lmsConnected) {
    return 'offline';
  }
  if (!state.lmsCanSave) {
    return 'review';
  }
  if (state.quizReported) {
    // A second check after "start again" is practice only: the report keeps one set of answers
    return 'practiceOnly';
  }

  // Without a network connection nothing is sent. The LMS can answer "saved" even when the data never arrives
  // (Moodle only queues the request in the browser), so the learner gets the "not saved" message and can send again.
  if (!navigator.onLine) {
    return 'failed';
  }

  // The answers are handed to the LMS once. If only the save failed, "save again" repeats the save
  // and does not add the same records a second time.
  if (!state.quizSent) {
    state.quizSent = sendInteractionsToLms(buildInteractions(results)) && sendScoreAndStatus(results);
  }
  // The "reported" mark is saved together with the answers, in the same save.
  // If anything fails the mark is taken back, so the learner can try again.
  state.quizReported = state.quizSent;
  if (state.quizReported && storeProgress()) {
    return 'saved';
  }
  state.quizReported = false;
  return 'failed';
}

// Puts back the progress that was saved in an earlier visit
function restoreProgress() {
  let progress = null;

  try {
    progress = JSON.parse(decodeURIComponent(scormGet('cmi.suspend_data')));
  } catch (error) {
    // Nothing saved yet, or the saved text cannot be read. The unit simply starts from the beginning.
  }
  if (!progress) {
    return;
  }

  state.isRestoring = true;
  // The language comes first, so everything that is restored after it is written in that language
  if (progress.language in LANGUAGES) {
    applyLanguage(progress.language);
  }
  document.querySelectorAll('[data-practice]').forEach((group) => {
    const savedOption = (progress.picks || {})[group.dataset.practice];
    const option = Array.from(group.querySelectorAll('[data-option]')).find((candidate) => candidate.dataset.option === savedOption);
    if (option) {
      choosePracticeOption(group, option);
    }
  });
  quizTextFields.forEach((field) => {
    field.value = String((progress.fields || {})[field.id] || '').slice(0, field.maxLength);
    updateCounter(field);
  });
  quizQuestions.forEach((question) => {
    const savedAnswers = (progress.answers || {})[question.dataset.question] || [];
    question.querySelectorAll('input').forEach((input) => {
      input.checked = savedAnswers.includes(input.value);
    });
  });
  state.quizReported = Boolean(progress.reported);
  if (progress.locked && quizQuestions.every((question) => getChosenValues(question).length > 0)) {
    lockQuiz(false);
  }
  state.isRestoring = false;

  // Continue from the section where the learner stopped
  const lastSection = document.getElementById(scormGet('cmi.core.lesson_location'));
  if (lastSection) {
    lastSection.scrollIntoView({ behavior: 'instant' });
  }
}

// Leaving the page: write the latest progress and close the LMS session. A second call does nothing.
function endLmsSession() {
  if (!state.lmsConnected) {
    return;
  }
  saveProgress();
  if (state.lmsCanSave) {
    scormSet('cmi.core.session_time', formatSessionTime(Date.now() - state.sessionStart));
  }
  state.lmsConnected = false;
  // quit() saves and closes. It also sets cmi.core.exit by itself:
  // "suspend" when the learner leaves before passing, "logout" after passing.
  pipwerks.SCORM.quit();
}

function initLms() {
  if (window.pipwerks) {
    // The wrapper can also talk to SCORM 2004. This unit is a SCORM 1.2 package, so it looks for the 1.2 API only.
    pipwerks.SCORM.version = '1.2';
    // init() also sets the status to "incomplete" on a first launch
    state.lmsConnected = pipwerks.SCORM.init();
    state.sessionStart = Date.now();
  }
  if (!state.lmsConnected) {
    showLmsNotice('standalone');
    // Outside the LMS nothing is saved there, so the language choice is read from the browser
    restoreBrowserLanguage();
    return;
  }

  // In review or browse mode the LMS does not save anything, so nothing is sent
  const lessonMode = scormGet('cmi.core.lesson_mode');
  state.lmsCanSave = lessonMode !== 'review' && lessonMode !== 'browse';
  if (!state.lmsCanSave) {
    showLmsNotice('review');
  }

  // Saved progress goes in first, so values the learner already typed win over the LMS details
  restoreProgress();
  showLearnerDetails(scormGet('cmi.core.student_name'), scormGet('cmi.core.student_id').trim());
  // pagehide also fires on phones. beforeunload is kept for older desktop browsers.
  window.addEventListener('pagehide', endLmsSession);
  window.addEventListener('beforeunload', endLmsSession);
}

/* ---------- 8. Language ---------- */

// The attributes that can carry a text. In the HTML each one is marked as data-i18n-<attribute>="key".
const TRANSLATED_ATTRIBUTES = ['alt', 'aria-label', 'content'];

// Calls "handle" for every marked text of the page: the text of an element (data-i18n="key"),
// and every marked attribute. "attribute" is '' when the text is the content of the element itself.
function forEachPageText(handle) {
  document.querySelectorAll('[data-i18n]').forEach((element) => handle(element, '', element.dataset.i18n));
  TRANSLATED_ATTRIBUTES.forEach((attribute) => {
    document.querySelectorAll(`[data-i18n-${attribute}]`).forEach((element) => {
      handle(element, attribute, element.getAttribute(`data-i18n-${attribute}`));
    });
  });
}

// The Hebrew texts of the page are written once, in index.html. This copies them into the Hebrew text table,
// so that every language, Hebrew included, is read in the same way: t('key').
function collectPageTexts() {
  const sourceTable = TRANSLATIONS[DEFAULT_LANGUAGE];

  forEachPageText((element, attribute, key) => {
    if (!(key in sourceTable)) {
      sourceTable[key] = attribute ? element.getAttribute(attribute) : element.textContent;
    }
  });
}

// Writes again, in the current language, the texts that the script itself put on the page:
// the greeting, practice feedback, the stage caption and statuses, field errors and quiz feedback
function refreshDynamicTexts() {
  renderGreeting();
  document.querySelectorAll('[data-practice]').forEach((group) => {
    if (state.practicePicks[group.dataset.practice]) {
      showPracticeFeedback(group);
    }
  });
  updateStage();
  quizTextFields.filter((field) => field.classList.contains('is-invalid')).forEach((field) => validateField(field));
  if (state.quizLocked) {
    showQuizFeedback();
  } else if (state.quizAttempted) {
    quizQuestions.forEach((question) => clearFeedback(question.querySelector('.feedback-slot')));
    showIncomplete(collectProblems());
  }
}

// Loads the Bootstrap build that fits the reading direction of the language. The build that is in use stays
// until the new one has loaded, so the page is never shown without Bootstrap.
function loadBootstrapFor(language) {
  const currentLink = document.getElementById('bootstrapStyles');
  const wantedFile = LANGUAGES[language].bootstrapCss;

  if (currentLink.getAttribute('href') === wantedFile) {
    return;
  }
  const newLink = currentLink.cloneNode();
  newLink.setAttribute('href', wantedFile);
  newLink.addEventListener('load', () => currentLink.remove(), { once: true });
  currentLink.removeAttribute('id');
  // Right after the old one, so the unit's own stylesheet still comes last
  currentLink.after(newLink);
}

// Marks on the language switch which language is in use
function markCurrentLanguage() {
  document.querySelectorAll('#languageSwitch [data-language]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.language === state.language));
  });
}

// Switches the whole page to one language: reading direction, the marked texts, and the texts the script wrote
function applyLanguage(language) {
  state.language = language;
  document.documentElement.lang = language;
  document.documentElement.dir = LANGUAGES[language].direction;
  document.querySelector('meta[property="og:locale"]').content = LANGUAGES[language].locale;
  loadBootstrapFor(language);
  markCurrentLanguage();
  forEachPageText((element, attribute, key) => {
    if (attribute) {
      element.setAttribute(attribute, t(key));
    } else {
      element.textContent = t(key);
    }
  });
  // The "you are here" label of the navigation is drawn by the stylesheet, which reads it from this variable
  document.documentElement.style.setProperty('--current-step-label', JSON.stringify(t('nav.currentStep')));
  refreshDynamicTexts();
}

// The learner picked a language: switch the page and keep the choice.
// Inside the LMS it is saved with the rest of the progress. Outside the LMS it is kept in the browser.
function chooseLanguage(language) {
  applyLanguage(language);
  if (state.lmsConnected) {
    storeProgress();
    return;
  }
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch (error) {
    // The browser does not allow saving (for example in private mode). The choice then lasts until the page is closed.
  }
}

// Outside the LMS: goes back to the language that was chosen on an earlier visit in this browser
function restoreBrowserLanguage() {
  let savedLanguage = '';

  try {
    savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
  } catch (error) {
    // The browser does not allow reading. The unit stays in its default language.
  }
  if (savedLanguage in LANGUAGES && savedLanguage !== state.language) {
    applyLanguage(savedLanguage);
  }
}

// Builds the language switch: one button for each language, with the name written in that language
function initLanguageSwitch() {
  const languageSwitch = document.getElementById('languageSwitch');

  Object.keys(LANGUAGES).forEach((language) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'language-switch__option';
    button.dataset.language = language;
    // The name is always in its own language, so a screen reader is told how to pronounce it
    button.lang = language;
    button.textContent = LANGUAGES[language].name;
    languageSwitch.append(button);
  });
  languageSwitch.addEventListener('click', (event) => {
    const button = event.target.closest('[data-language]');
    if (button && button.dataset.language !== state.language) {
      chooseLanguage(button.dataset.language);
    }
  });
  markCurrentLanguage();
}

/* ---------- Start ---------- */

// The scripts are loaded with "defer", so the page is already parsed and Bootstrap is ready here
collectPageTexts();
initLanguageSwitch();
initNavigation();
initPractice();
initStage();
initQuiz();
initLms();
