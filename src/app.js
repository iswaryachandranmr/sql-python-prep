import { mock, moduleById, questions, questionById } from './curriculum/index.js';
import { guidedById, guidedStart, guidedUnitById, interviewLink, nextUnitInterview, nextUnitLesson, unitLink } from './curriculum/guided.js';
import { explainSQLError, sqlForAnswer } from './coaching.js';
import { execute } from './client.js';
import { attempt, freshState, load, save, solvedCount } from './state.js';
import { escape, heading, homeView, layout, mockView, moduleView, pathView, practiceView, referenceView, resultTable, reviewView } from './view.js';
import { guidedInterviewView, guidedOutline, guidedUnitView, guidedView } from './guided-view.js';

const app = document.querySelector('#app');
const storage = (() => { try { return window.localStorage; } catch { return null; } })();
let state = load(storage);
let storageWarning = !save(storage, state);
let route;
let question;
let gradingMock = false;
const find = selector => document.querySelector(selector);

function persist() {
  storageWarning = !save(storage, state);
  const warning = find('.local-message');
  if (warning) warning.hidden = !storageWarning;
}

function render(navigation = false) {
  const [page = 'home', ...pieces] = location.hash.slice(1).split('/').filter(Boolean);
  const key = pieces.join('/');
  route = page;
  let content;
  if (route === 'home') content = homeView(state, questions.length);
  if (route === 'path') content = pathView(state);
  if (route === 'module' && moduleById.has(key)) content = moduleView(moduleById.get(key), state);
  if (route === 'learn') {
    if (!key) {
      location.replace(guidedStart(state));
      return;
    }
    const [section, unitId, slug] = pieces;
    const unit = guidedUnitById.get(unitId);
    if (key === 'outline') content = guidedOutline(state);
    else if (section === 'module' && unit && !slug) content = guidedUnitView(unit, state);
    else if (section === 'interview' && unit) {
      const waiting = nextUnitInterview(state, unit);
      const item = unit.interview.find(candidate => candidate.slug === slug);
      if (nextUnitLesson(state, unit)) { location.replace(unitLink(unit)); return; }
      if (!item || (item !== waiting && !state.records[item.id]?.solved)) {
        location.replace(waiting ? interviewLink(unit, waiting) : unitLink(unit));
        return;
      }
      question = item;
      content = guidedInterviewView(unit, item, state);
    }
    else if (guidedById.has(key)) {
      const item = guidedById.get(key);
      question = item.question;
      state.guidedCurrent = item.id;
      persist();
      content = guidedView(item, state);
    }
  }
  if (route === 'practice' && questionById.has(key) && moduleById.has(questionById.get(key).moduleId)) {
    question = questionById.get(key);
    const index = questions.indexOf(question);
    state.current = question.id;
    persist();
    content = practiceView(question, moduleById.get(question.moduleId), state, questions[index - 1], questions[index + 1]);
  }
  if (route === 'review') content = reviewView(state, questions);
  if (route === 'reference') content = referenceView();
  if (route === 'mock') {
    question = mock.questions[state.mock?.index ?? 0];
    content = mockView(state, question, countMock());
  }
  if (!content) content = `${heading('Exercise not found', 'This address does not match a page in the lab.')}<a class="button primary" href="#path">View study path</a>`;
  app.innerHTML = layout(route, solvedCount(state), questions.length, content, storageWarning);
  if (navigation) {
    const target = route === 'path' && key ? document.getElementById(`level-${key}`) : null;
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
    find('main').focus({ preventScroll: true });
  }
  updateClock();
}

function readAnswer(form, active) {
  const fields = new FormData(form);
  if (active.type === 'blank') return active.fills.map((_, index) => String(fields.get(`blank-${index}`) ?? ''));
  return String(fields.get(active.type === 'choice' ? 'answer' : 'sql') ?? '');
}

const complete = draft => Array.isArray(draft) ? draft.every(value => String(value).trim()) : !!draft?.trim();
const countMock = () => mock.questions.filter(item => complete(state.mock?.answers[item.id])).length;

async function check(active, draft) {
  if (active.type !== 'choice') return execute('grade', { id: active.id, sql: sqlForAnswer(active, draft) });
  const correct = draft === active.right;
  return { correct, message: correct ? active.explanation : 'Not quite. Take another look at the wording, or open the worked answer.' };
}

function feedback(element, title, message, tone = '', results, coaching = '') {
  element.hidden = false;
  element.className = `feedback ${tone}`;
  element.innerHTML = `<h3>${escape(title)}</h3><p>${escape(message)}</p>${coaching ? `<p class="coach-tip">${escape(coaching)}</p>` : ''}${resultTable(results)}`;
}

async function practice(run = false) {
  const form = find('#answer');
  const output = find('#feedback');
  if (!form || form.dataset.pending) return;
  const active = question;
  const lesson = route === 'learn' ? guidedById.get(active.id) : null;
  const interview = form.dataset.mode === 'interview';
  const nextLessonLink = route === 'learn' ? find('#guided-next') : null;
  const draft = readAnswer(form, active);
  if (!complete(draft)) {
    const message = active.type === 'choice' ? 'Choose one answer.' : active.type === 'blank' ? 'Fill each numbered blank before checking.' : 'Type a SQL query in the Your SQL box.';
    feedback(output, 'Answer incomplete', message, 'error');
    return;
  }
  state.drafts[active.id] = draft;
  persist();
  form.dataset.pending = 'true';
  form.setAttribute('aria-busy', 'true');
  const buttons = form.querySelectorAll('button[type="submit"], [data-action="run"]');
  for (const button of buttons) button.disabled = true;
  const submittingState = state;
  try {
    if (run) feedback(output, 'Sample results', 'Running SQL shows the output without checking your answer.', '', await execute('run', { sql: sqlForAnswer(active, draft) }));
    else {
      const result = await check(active, draft);
      if (state === submittingState) {
        attempt(state, active.id, result.correct);
        persist();
        const count = solvedCount(state);
        const chip = find('.progress-chip');
        if (chip) {
          chip.textContent = `${count} / ${questions.length} solved`;
          chip.setAttribute('aria-label', `${count} of ${questions.length} practice questions solved. View progress.`);
        }
        const meta = form.closest('.practice-panel')?.querySelector('.meta');
        if (result.correct && meta?.children.length === 1) meta.insertAdjacentHTML('beforeend', '<span>Solved</span>');
        if (result.correct && nextLessonLink) nextLessonLink.hidden = false;
        if (result.correct && interview) form.closest('.practice-panel').querySelector('.review').hidden = false;
      }
      const coaching = result.correct && (lesson || interview) && active.type !== 'choice' ? active.explanation : !result.correct ? lesson?.retry : '';
      const message = interview && active.type === 'choice' && !result.correct ? 'That choice is not quite right. Try again, or go back to the module notes.' : result.message;
      feedback(output, result.correct ? 'Correct' : 'Try again', message, result.correct ? 'success' : 'error', result.actual, coaching);
    }
  } catch (error) {
    if (!run && state === submittingState && !/timed out|could not load/i.test(error.message)) { attempt(state, active.id, false); persist(); }
    const coaching = explainSQLError(active, draft, error.message, lesson?.retry);
    feedback(output, 'SQL could not run', coaching || error.message, 'error', undefined, coaching ? `SQLite reported: ${error.message}` : '');
  } finally {
    delete form.dataset.pending;
    form.removeAttribute('aria-busy');
    for (const button of buttons) button.disabled = false;
  }
}

function updateClock() {
  const clock = find('#clock');
  if (!state.mock?.deadline || state.mock.results) return;
  const seconds = Math.max(0, Math.ceil((state.mock.deadline - Date.now()) / 1000));
  if (clock) clock.textContent = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  if (!seconds && !gradingMock) void finishMock();
}

async function finishMock() {
  if (!state.mock || state.mock.results || gradingMock) return;
  const current = state.mock;
  gradingMock = true;
  const status = find('#mock-status');
  if (status) status.textContent = 'Scoring responses…';
  const form = find('#mock-answer');
  if (form) for (const input of form.elements) input.disabled = true;
  const results = [];
  for (const active of mock.questions) {
    const draft = current.answers[active.id];
    if (!complete(draft)) { results.push({ correct: false, message: 'No answer submitted.' }); continue; }
    try {
      const { correct, message } = await check(active, draft);
      results.push({ correct, message: correct ? 'Correct.' : message });
    } catch (error) { results.push({ correct: false, message: error.message }); }
  }
  gradingMock = false;
  if (state.mock !== current) return;
  current.results = results;
  state.history = [{ finishedAt: Date.now(), score: results.filter(result => result.correct).length, timed: !!current.deadline }, ...state.history].slice(0, 15);
  persist();
  if (route === 'mock') render(true);
}

app.addEventListener('input', event => {
  const form = event.target.closest('form');
  if (form?.id === 'answer') { state.drafts[question.id] = readAnswer(form, question); persist(); }
  if (form?.id === 'mock-answer' && state.mock && !gradingMock) {
    const draft = readAnswer(form, question);
    state.mock.answers[question.id] = draft;
    find('#mock-answered').textContent = `${countMock()} / ${mock.questions.length} answered`;
    find(`.mock-nav [data-mock-index="${state.mock.index}"]`)?.classList.toggle('answered', complete(draft));
    persist();
  }
});

app.addEventListener('submit', event => {
  if (['answer','mock-answer'].includes(event.target.id)) event.preventDefault();
  if (event.target.id === 'answer') void practice();
});

app.addEventListener('keydown', event => {
  if (event.target.id === 'sql' && (event.metaKey || event.ctrlKey) && event.key === 'Enter' && ['practice','learn'].includes(route)) {
    event.preventDefault();
    void practice();
  }
});

app.addEventListener('click', async event => {
  const button = event.target.closest('button');
  if (!button) return;
  const { action, preview, mockIndex } = button.dataset;
  if (preview) {
    const output = button.nextElementSibling;
    button.disabled = true;
    output.textContent = 'Loading rows…';
    try { output.innerHTML = resultTable(await execute('preview', { table: preview })); }
    catch (error) { output.textContent = error.message; }
    finally { button.disabled = false; }
  }
  if (action === 'example' && route === 'learn') {
    const output = find('#example-result');
    const example = guidedById.get(question.id)?.example;
    if (output && example) {
      output.hidden = false;
      output.textContent = 'Running example…';
      button.disabled = true;
      try { output.innerHTML = resultTable(await execute('run', { sql: example })); }
      catch (error) { output.textContent = error.message; }
      finally { button.disabled = false; }
    }
  }
  if (action === 'run') void practice(true);
  if (action === 'hint') {
    const hint = find('#hint');
    hint.hidden = !hint.hidden;
    button.textContent = hint.hidden ? 'Show hint' : 'Hide hint';
    button.setAttribute('aria-expanded', String(!hint.hidden));
  }
  if (action === 'bookmark') {
    const saved = state.saved.includes(question.id);
    state.saved = saved ? state.saved.filter(id => id !== question.id) : [...state.saved, question.id];
    button.textContent = saved ? 'Save question' : 'Saved';
    button.setAttribute('aria-pressed', String(!saved));
    persist();
  }
  if (action === 'export') {
    const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'sql-interview-progress.json';
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  if (action === 'reset' && window.confirm('Reset every answer, bookmark and mock score stored in this browser?')) { state = freshState(); persist(); render(true); }
  if (action === 'mock-timed' || action === 'mock-untimed') {
    state.mock = { index: 0, answers: {}, deadline: action === 'mock-timed' ? Date.now() + 30 * 60 * 1000 : null };
    persist();
    render(true);
  }
  if (mockIndex !== undefined && state.mock && !gradingMock) { state.mock.index = Number(mockIndex); persist(); render(true); }
  if (action === 'mock-finish' && !gradingMock && window.confirm(`Submit ${countMock()} of ${mock.questions.length} answered questions and see results?`)) void finishMock();
  if (action === 'mock-close') { state.mock = null; persist(); render(true); }
});

find('.skip').addEventListener('click', event => {
  event.preventDefault();
  find('main').focus();
});
window.addEventListener('hashchange', () => render(true));
setInterval(updateClock, 500);
render();
