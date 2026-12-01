import { countGuided, guidedLessons, guidedUnits } from './curriculum/guided.js';
import { escape, heading, practicePanel, schemaView } from './view.js';

const lessonLink = item => `#learn/${item.id}`;

export function guidedOutline(state) {
  const count = countGuided(state);
  const total = guidedLessons.length;
  return `${heading('Guided SQL lessons', 'Read a short example, answer one question, and use the feedback before moving on.')}<section class="panel path-guide"><h2>Lesson progress</h2><p class="lead">${count} of ${total} complete. Lessons and the question bank share your solved questions.</p><div class="actions"><a class="button primary" href="${count === total ? '#path' : '#learn'}">${count === total ? 'Open study path' : count || state.guidedCurrent ? 'Continue lessons' : 'Start first lesson'} →</a></div></section>${guidedUnits.map(unit => `<section class="level"><div class="section-head"><div><h2>${escape(unit.title)}</h2><p>${escape(unit.summary)}</p></div></div><div class="tier-list">${unit.lessons.map(item => `<a class="list-link" href="${lessonLink(item)}"><div><strong>${guidedLessons.indexOf(item) + 1}. ${escape(item.title)}</strong><p>${item.checkpoint ? 'Combine what you learned' : 'Example and one question'}</p></div><span class="counts">${state.records[item.id]?.solved ? 'Complete ' : ''}<span aria-hidden="true">↗</span></span></a>`).join('')}</div></section>`).join('')}`;
}

export function guidedView(item, state) {
  const position = guidedLessons.indexOf(item);
  const unit = guidedUnits.find(candidate => candidate.lessons.includes(item));
  const previous = guidedLessons[position - 1];
  const next = guidedLessons[position + 1];
  const solved = state.records[item.id]?.solved;
  return `<nav class="lesson-nav" aria-label="Lesson navigation"><a class="button small quiet" href="#learn/outline">All lessons</a><span class="counts">Lesson ${position + 1} of ${guidedLessons.length}</span></nav>
    ${heading(item.title, '', unit.title)}<div class="lesson-grid"><div class="lesson-stack"><section class="panel lesson-example"><h2>${item.checkpoint ? 'Put the pieces together' : 'See how it works'}</h2><p class="lead">${escape(item.teaching)}</p><pre class="template">${escape(item.example)}</pre><p>${escape(item.reading)}</p><div class="actions"><button type="button" class="button small" data-action="example">Run example</button></div><div id="example-result" role="status" hidden></div></section>
    ${practicePanel(item.question, state, true)}<div class="pager">${previous ? `<a class="button quiet" href="${lessonLink(previous)}">← Previous lesson</a>` : '<a class="button quiet" href="#learn/outline">← All lessons</a>'}<a id="guided-next" class="button primary" ${solved ? '' : 'hidden'} href="${next ? lessonLink(next) : '#learn/outline'}">${next ? 'Next lesson' : 'View lesson progress'} →</a></div></div>
    ${item.question.tables?.length ? `<aside class="panel reference lesson-schema"><h2>Table schema</h2><p class="fine">Check the column names or preview a few rows.</p>${schemaView(item.question.tables)}</aside>` : ''}</div>`;
}
