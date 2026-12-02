import { guidedLessons, guidedUnits, interviewLink, lessonLink, nextUnitInterview, nextUnitLesson, unitComplete, unitForLesson, unitLink } from './curriculum/guided.js';
import { escape, heading, practicePanel, schemaView } from './view.js';

const moduleNumber = unit => guidedUnits.indexOf(unit) + 1;
const isSolved = (state, item) => !!state.records[item.id]?.solved;
const schemaPanel = question => question.tables?.length ? `<aside class="panel reference lesson-schema"><h2>Table columns</h2><p class="fine">Open a table to see its column names and preview rows.</p>${schemaView(question.tables)}</aside>` : '';

export function guidedOutline(state) {
  const complete = guidedUnits.filter(unit => unitComplete(state, unit)).length;
  return `${heading('Guided SQL modules', 'Start with one table. Learn a few small skills, then try interview questions that use only what you’ve learned so far.')}
    <section class="panel path-guide"><h2>Your progress</h2><p class="lead">${complete} of ${guidedUnits.length} modules complete. Each module has notes, practice, and a short interview.</p><div class="actions"><a class="button primary" href="${complete === guidedUnits.length ? '#path' : '#learn'}">${complete === guidedUnits.length ? 'Open study path' : 'Continue guided modules'} →</a></div></section>
    <div class="tier-list">${guidedUnits.map(unit => `<a class="list-link" href="${unitLink(unit)}"><div><strong>${moduleNumber(unit)}. ${escape(unit.title)}</strong><p>${escape(unit.summary)}</p></div><span class="counts">${unitComplete(state, unit) ? 'Complete' : `${unit.lessons.filter(item => isSolved(state, item)).length}/${unit.lessons.length} drills`} <span aria-hidden="true">↗</span></span></a>`).join('')}</div>`;
}

export function guidedUnitView(unit, state) {
  const lesson = nextUnitLesson(state, unit);
  const interview = nextUnitInterview(state, unit);
  const next = guidedUnits[moduleNumber(unit)];
  const total = unit.interview.length;
  const score = unit.interview.filter(item => isSolved(state, item)).length;
  return `<nav class="lesson-nav" aria-label="Module navigation"><a class="button small quiet" href="#learn/outline">All modules</a><span class="counts">Module ${moduleNumber(unit)} of ${guidedUnits.length}</span></nav>
    ${heading(unit.title, unit.summary)}<div class="lesson-stack"><section class="panel lesson-example"><h2>1. Module notes</h2><ul class="module-notes">${unit.notes.map(note => `<li>${escape(note)}</li>`).join('')}</ul><pre class="template">${escape(unit.example)}</pre><p>${escape(unit.exampleMeaning)}</p></section>
    <section class="panel"><h2>2. Short drills</h2><p class="lead">Each drill teaches one idea before you try it.</p><div class="actions"><a class="button primary" href="${lessonLink(lesson ?? unit.lessons[0])}">${lesson === unit.lessons[0] ? 'Start first drill' : lesson ? 'Continue drills' : 'Review drills'} →</a></div>
    <div class="tier-list unit-drills">${unit.lessons.map((item, index) => `<a class="list-link" href="${lessonLink(item)}"><strong>${index + 1}. ${escape(item.title)}</strong>${isSolved(state, item) ? '<span class="counts">Done</span>' : ''}</a>`).join('')}</div></section>
    <section class="panel"><h2>3. Module interview</h2>${lesson ? `<p class="lead">Finish the drills to unlock ${total} new interview questions.</p>` : `<p class="lead">${score} of ${total} interview questions passed. These questions use skills you’ve already practiced.</p><div class="actions">${interview ? `<a class="button primary" href="${interviewLink(unit, interview)}">${score ? 'Continue module interview' : 'Start module interview'} →</a>` : `<a class="button primary" href="${next ? unitLink(next) : '#path'}">${next ? 'Start next module' : 'Open full study path'} →</a><a class="button quiet" href="${interviewLink(unit, unit.interview[0])}">Review interview</a>`}</div>`}</section></div>`;
}

export function guidedView(item, state) {
  const unit = unitForLesson(item.id);
  const position = unit.lessons.indexOf(item);
  const previous = unit.lessons[position - 1];
  const next = unit.lessons.slice(position + 1).find(candidate => !isSolved(state, candidate)) ?? unit.lessons.slice(0, position).find(candidate => !isSolved(state, candidate));
  const solved = isSolved(state, item);
  const interview = nextUnitInterview(state, unit);
  const nextLink = next ? lessonLink(next) : interview ? interviewLink(unit, interview) : unitLink(unit);
  return `<nav class="lesson-nav" aria-label="Lesson navigation"><a class="button small quiet" href="${unitLink(unit)}">Module notes</a><span class="counts">Drill ${position + 1} of ${unit.lessons.length} · Lesson ${guidedLessons.indexOf(item) + 1} of ${guidedLessons.length}</span></nav>
    ${heading(item.title, '', `Module ${moduleNumber(unit)} / ${unit.title}`)}<div class="lesson-grid"><div class="lesson-stack"><section class="panel lesson-example"><h2>${item.checkpoint ? 'Put the pieces together' : 'See how it works'}</h2><p class="lead">${escape(item.teaching)}</p><pre class="template">${escape(item.example)}</pre><p>${escape(item.reading)}</p><div class="actions"><button type="button" class="button small" data-action="example">Run example</button></div><div id="example-result" role="status" hidden></div></section>
    ${practicePanel(item.question, state, 'guided')}<div class="pager">${previous ? `<a class="button quiet" href="${lessonLink(previous)}">← Previous drill</a>` : `<a class="button quiet" href="${unitLink(unit)}">← Module notes</a>`}<a id="guided-next" class="button primary" ${solved ? '' : 'hidden'} href="${nextLink}">${next ? 'Next drill' : interview ? 'Start module interview' : 'View module progress'} →</a></div></div>${schemaPanel(item.question)}</div>`;
}

export function guidedInterviewView(unit, item, state) {
  const position = unit.interview.indexOf(item);
  const next = unit.interview[position + 1];
  const solved = isSolved(state, item);
  return `<nav class="lesson-nav" aria-label="Interview navigation"><a class="button small quiet" href="${unitLink(unit)}">Module notes</a><span class="counts">Question ${position + 1} of ${unit.interview.length}</span></nav>
    ${heading(item.title, 'Try this without a worked example. You can inspect the table columns if needed.', `Module ${moduleNumber(unit)} interview / ${unit.title}`)}
    <div class="lesson-grid"><div class="lesson-stack">${practicePanel(item, state, 'interview')}<div class="pager"><a class="button quiet" href="${position ? interviewLink(unit, unit.interview[position - 1]) : unitLink(unit)}">${position ? '← Previous question' : '← Module notes'}</a><a id="guided-next" class="button primary" ${solved ? '' : 'hidden'} href="${next ? interviewLink(unit, next) : unitLink(unit)}">${next ? 'Next interview question' : 'View module results'} →</a></div></div>${schemaPanel(item)}</div>`;
}
