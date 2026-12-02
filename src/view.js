import { levels, mock, modules, typeLabels } from './curriculum/index.js';
import { descriptions, schema } from './fixtures.js';
import { countGuided, guidedUnits, unitComplete } from './curriculum/guided.js';
import { mixOptions, solvedCount } from './state.js';

export const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
export const practiceLink = question => `#practice/${question.id}`;
const arrow = '<span class="arrow" aria-hidden="true">↗</span>';
const paths = {
  home: 'M3 10 12 3l9 7v10H3z M9 20v-6h6v6', path: 'M5 6h14M5 12h14M5 18h14 M3 6h.1M3 12h.1M3 18h.1',
  review: 'M6 3h12v18l-6-4-6 4z', mock: 'M12 7v5l3 2 M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
  reference: 'M4 4h6c1 0 2 1 2 2v14c0-1-1-2-2-2H4z M20 4h-6c-1 0-2 1-2 2v14c0-1 1-2 2-2h6z',
};
const icon = key => `<span class="glyph" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${paths[key]}"/></svg></span>`;
const brand = extra => `<a class="brand ${extra}" href="#home"><img src="./icon.svg" alt=""><span>SQL Interview Lab<span>Business analyst practice</span></span></a>`;
const nav = [['home','Overview'],['path','Study path'],['review','Review'],['mock','Mock'],['reference','Reference']];

export function layout(route, count, total, html, warning) {
  const current = ['learn','practice','module'].includes(route) ? 'path' : route;
  return `<div class="frame"><aside class="side">${brand('')}<nav class="nav" aria-label="Main navigation">${nav.map(([id,label]) => `<a href="#${id}" ${current === id ? 'aria-current="page"' : ''}>${icon(id)}${label}</a>`).join('')}</nav><div class="device"><strong>${warning ? 'Storage unavailable' : 'Saved on this device'}</strong>Practice answers and progress stay in this browser.</div></aside>
    <main class="main" id="content" tabindex="-1"><div class="wrap"><header class="top">${brand('mobile-brand')}<span class="crumb">SQL / ${nav.find(([id]) => id === current)?.[1] ?? 'Study path'}</span><a class="progress-chip" href="#review" aria-label="${count} of ${total} practice questions solved. View progress.">${count} / ${total} solved</a></header><p class="local-message" role="status" ${warning ? '' : 'hidden'}>Browser storage is unavailable. Progress may be lost after closing this page.</p>${html}
    <footer class="footer"><span>SQL Interview Lab · Runs in your browser with SQLite</span><a href="https://github.com/iswaryachandranmr/sql-python-prep">GitHub ↗</a></footer></div></main></div>`;
}

export function heading(title, subtitle = '', label = '') {
  return `<header class="page-heading">${label ? `<p class="eyebrow">${escape(label)}</p>` : ''}<h1 class="title">${escape(title)}</h1>${subtitle ? `<p class="lead">${escape(subtitle)}</p>` : ''}</header>`;
}

export function homeView(state, total) {
  const lessonsDone = countGuided(state);
  const complete = guidedUnits.every(unit => unitComplete(state, unit));
  return `<section class="hero" data-enter><div class="hero-copy"><p class="tag">SQLite · ${total} practice questions</p><h1>SQL interview prep for analysts</h1><p>New to SQL? Read simple notes, try one small question at a time, and finish each module with a short interview.</p><div class="actions"><a class="button primary" href="${complete ? '#learn/outline' : '#learn'}">${complete ? 'Review guided modules' : state.guidedCurrent || lessonsDone ? 'Continue guided lessons' : 'Start guided lessons'} <span aria-hidden="true">→</span></a><a class="button quiet" href="#path">View study path</a></div></div>
  <div class="visual"><div class="console" data-visual><div class="console-top"><span>orders_by_channel.sql</span><span class="console-lights" aria-hidden="true"><i></i><i></i><i></i></span></div><pre class="console-code"><b>SELECT</b> channel, <b>COUNT</b>(*) <b>AS</b> orders
<b>FROM</b> orders
<b>WHERE</b> status = 'completed'
<b>GROUP BY</b> channel
<b>ORDER BY</b> orders <b>DESC</b>, channel;</pre><div class="console-output"><table aria-label="Example query results"><thead><tr><th>channel</th><th>orders</th></tr></thead><tbody><tr><td>web</td><td>7</td></tr><tr><td>store</td><td>5</td></tr></tbody></table></div></div></div></section>
  <section aria-labelledby="curriculum-heading"><div class="section-head"><div><h2 id="curriculum-heading">Study path</h2><p>${modules.length} modules, from your first SELECT to production reporting.</p></div><a class="button small quiet" href="#path">View modules</a></div><div class="tier-list">${levels.map((level,index) => {
    const items = level.modules.flatMap(module => module.questions);
    const count = solvedCount(state, items);
    return `<a class="tier" href="#path/${level.id}"><span class="tier-index">0${index + 1}</span><div><strong>${level.title}</strong><p>${level.summary}</p></div><div class="meter"><span>${count} / ${items.length} solved</span><progress value="${count}" max="${items.length}" aria-label="${level.title} progress"></progress></div>${arrow}</a>`;
  }).join('')}</div></section>`;
}

export function pathView(state) {
  return `${heading('Study path', 'Work through topics in order or pick a skill to practice.')}<section class="panel path-guide"><h2>New to SQL?</h2><p class="lead">Start with ${guidedUnits.length} guided modules. Each one has notes, short drills, and new interview questions.</p><div class="actions"><a class="button primary" href="#learn">Open guided lessons →</a></div></section>${levels.map(level => `<section class="level" id="level-${level.id}"><h2>${level.title}</h2><div class="tier-list">${level.modules.map(module => `<a class="list-link" href="#module/${module.id}"><div><strong>${modules.indexOf(module) + 1}. ${module.title}</strong><p>${module.summary}</p></div><span class="counts">${solvedCount(state, module.questions)} / ${module.questions.length} <span aria-hidden="true">↗</span></span></a>`).join('')}</div></section>`).join('')}`;
}

export function links(items, state) {
  return items.map(question => {
    const record = state.records[question.id];
    const status = record?.solved ? 'Solved' : record ? 'Retry' : '';
    return `<a class="list-link" href="${practiceLink(question)}"><div><strong>${escape(question.title)}</strong><p>${typeLabels[question.type]}</p></div><span class="counts">${status ? `${status} ` : ''}<span aria-hidden="true">↗</span></span></a>`;
  }).join('');
}

export function moduleView(module, state) {
  const next = module.questions.find(question => !state.records[question.id]?.solved) ?? module.questions[0];
  return `${heading(module.title, module.summary, module.level)}<section class="panel"><h2>What to know</h2><div class="details">${module.notes.map(note => `<p>${escape(note)}</p>`).join('')}</div><div class="actions"><a class="button primary" href="${practiceLink(next)}">${solvedCount(state, module.questions) ? 'Continue module' : 'Start module'} <span aria-hidden="true">→</span></a></div></section><div class="section-head"><h2>Exercises</h2><span class="counts">${solvedCount(state,module.questions)} / ${module.questions.length} solved</span></div><div class="tier-list">${links(module.questions, state)}</div>`;
}

export function schemaView(tables) {
  return `<div class="schema">${tables.map(table => `<details><summary>${table}</summary><p class="fine">${escape(descriptions[table])}</p><ul>${schema[table].map(([name,type]) => `<li><code>${name}</code><span>${escape(type)}</span></li>`).join('')}</ul><button type="button" class="button small" data-preview="${table}">Preview rows</button><div data-preview-result="${table}" role="status"></div></details>`).join('')}</div>`;
}

export function answerView(question, draft, assessment = false) {
  const common = 'autocomplete="off" autocapitalize="off" spellcheck="false"';
  if (question.type === 'choice') return `<fieldset class="options"><legend class="fine">Choose one answer</legend>${mixOptions(question).map(option => `<label class="option"><input type="radio" name="answer" value="${escape(option)}" ${draft === option ? 'checked' : ''}><span>${escape(option)}</span></label>`).join('')}</fieldset>`;
  if (question.type === 'blank') {
    let index = 0;
    return `<p class="fine" id="blank-help">${question.fills.length === 1 ? 'Type only what replaces [1]. The rest of the query is already written.' : 'Type only the missing text for each numbered blank. Keep the rest of the query as written.'}</p><pre class="template">${escape(question.template).replaceAll('___', () => `<mark>[${++index}]</mark>`)}</pre><div class="blank-list">${question.fills.map((_,i) => `<label class="blank-row"><span>Blank ${i + 1}</span><input type="text" name="blank-${i}" aria-describedby="blank-help" value="${escape(draft?.[i])}" maxlength="4000" ${common}></label>`).join('')}</div>`;
  }
  return `<label class="editor-label" for="sql">Your SQL <span class="fine">· SQLite</span></label><textarea class="editor" id="sql" name="sql" rows="7" maxlength="16000" ${common} placeholder="SELECT …">${escape(draft)}</textarea><p class="fine">${assessment ? 'SQL is scored after submission.' : 'Run SQL to see the result. Check answer when you’re ready for feedback.'}</p>`;
}

export function resultTable(result) {
  if (!result) return '';
  if (!result.rows.length) return '<p class="fine">0 rows returned.</p>';
  return `<div class="table-scroll" tabindex="0" role="region" aria-label="Query result table"><table class="data"><thead><tr>${result.columns.map(cell => `<th scope="col">${escape(cell)}</th>`).join('')}</tr></thead><tbody>${result.rows.slice(0,40).map(row => `<tr>${row.map(cell => `<td>${cell === null ? '<em>NULL</em>' : escape(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="fine">${result.rows.length} ${result.rows.length === 1 ? 'row' : 'rows'}${result.rows.length > 40 ? ' · first 40 shown' : ''}</p>`;
}

export const solutionView = question => question.type === 'choice' ? `<p><strong>${escape(question.right)}</strong></p><p>${escape(question.explanation)}</p>` : `<pre class="solution">${escape(question.solution)}</pre><p>${escape(question.explanation)}</p>`;

export function practicePanel(question, state, mode = 'practice') {
  const saved = state.saved.includes(question.id);
  const interview = mode === 'interview';
  const solved = state.records[question.id]?.solved;
  const hint = !interview && question.hint;
  return `<section class="panel practice-panel">${mode !== 'practice' ? '<h2>Your turn</h2>' : ''}<div class="meta"><span>${typeLabels[question.type]}</span>${solved ? '<span>Solved</span>' : ''}</div><p class="prompt" id="prompt">${escape(question.prompt)}</p>
    <form id="answer" data-mode="${mode}" aria-describedby="prompt">${answerView(question,state.drafts[question.id],interview)}<div class="answer-tools"><div class="action-set"><button class="button primary" type="submit">Check answer</button>${!interview && question.type !== 'choice' ? '<button class="button" type="button" data-action="run">Run SQL</button>' : ''}${hint ? '<button class="button small quiet" data-action="hint" type="button" aria-expanded="false">Show hint</button>' : ''}</div>${interview ? '' : `<button class="button small quiet" data-action="bookmark" type="button" aria-pressed="${saved}">${saved ? 'Saved' : 'Save question'}</button>`}</div></form><div id="feedback" role="status" tabindex="-1" hidden></div>
    ${hint ? `<section class="feedback" id="hint" hidden><h3>Hint</h3><p>${escape(hint)}</p></section>` : ''}<details class="review" style="margin-top:12px" ${interview && !solved ? 'hidden' : ''}><summary>Worked answer</summary>${solutionView(question)}</details></section>`;
}

export function practiceView(question, module, state, previous, next) {
  return `${heading(question.title, '', `${module.level} / ${module.title}`)}<div class="duo">${practicePanel(question, state)}
  <aside class="panel reference"><h2>${question.tables?.length ? 'Schema' : 'Module notes'}</h2>${question.tables?.length ? schemaView(question.tables) : `<div class="details fine">${module.notes.map(note => `<p>${escape(note)}</p>`).join('')}</div>`}<div class="actions"><a class="button small quiet" href="#module/${module.id}">See module exercises</a></div></aside></div><div class="pager">${previous ? `<a class="button" href="${practiceLink(previous)}">← Previous</a>` : '<a class="button" href="#path">← Study path</a>'}${next ? `<a class="button" href="${practiceLink(next)}">Next exercise →</a>` : '<a class="button" href="#mock">Try the mock →</a>'}</div>`;
}

export function reviewView(state, questions) {
  const mistakes = questions.filter(question => state.records[question.id]?.lastCorrect === false);
  const saved = questions.filter(question => state.saved.includes(question.id));
  const attempts = questions.reduce((total, question) => total + (state.records[question.id]?.attempts ?? 0), 0);
  return `${heading('Review and progress', 'Revisit missed questions, or return to exercises you bookmarked.')}<section class="panel"><h2>Practice progress</h2><p class="stat">${solvedCount(state)} / ${questions.length}</p><progress value="${solvedCount(state)}" max="${questions.length}" aria-label="Questions solved"></progress><p class="details fine">${attempts} submitted ${attempts === 1 ? 'answer' : 'answers'}. A question stays solved after its first correct answer. Mock results are tracked separately.</p></section><div class="section-head"><h2>Missed on last try</h2></div><div class="tier-list">${mistakes.length ? links(mistakes,state) : '<p class="empty">No missed questions to review.</p>'}</div><div class="section-head"><h2>Saved questions</h2></div><div class="tier-list">${saved.length ? links(saved,state) : '<p class="empty">Save an exercise during practice to find it here.</p>'}</div><section class="panel" style="margin-top:20px"><h2>Browser data</h2><p class="details fine">This browser stores your drafts, solved questions, bookmarks and mock scores. They don’t sync to another device.</p><div class="actions"><button class="button small" data-action="export">Export a backup</button><button class="button small quiet" data-action="reset">Reset progress</button></div></section>`;
}

export function referenceView() {
  return `${heading('SQL reference', 'Schema and interview notes for the lab’s fictional retailer.')}<div class="duo"><section class="panel"><h2>Patterns to recognize</h2><div class="schema">${modules.map(module => `<details><summary>${escape(module.title)}</summary><div class="details fine">${module.notes.map(note => `<p>${escape(note)}</p>`).join('')}</div><div class="actions"><a class="button small" href="#module/${module.id}">See exercises</a></div></details>`).join('')}</div><h2 style="margin-top:22px">Dialect notes</h2><div class="details"><p>Queries run in SQLite. The lab tests results, not specific syntax or execution plans. Where a prompt asks for a particular technique, use the worked answer to compare your approach.</p><p>Date math, percentile functions, interval syntax and QUALIFY vary across engines. When interviewing, confirm which dialect to use. SQL writing exercises are read-only; production writes and permissions are covered conceptually.</p></div></section><aside class="panel reference"><h2>Lab tables</h2>${schemaView(Object.keys(schema))}</aside></div>`;
}

export function mockView(state, activeQuestion, answered) {
  if (!state.mock) return `${heading('Mock interview', 'Eight dedicated questions. Feedback and model answers appear after submission.')}<section class="panel"><h2>${mock.title}</h2><p class="details">Start with query fundamentals and finish with retention, net revenue and a production judgment call. You can navigate between questions before submitting.</p><div class="actions"><button class="button primary" data-action="mock-timed">Start 30-minute mock</button><button class="button" data-action="mock-untimed">Start untimed mock</button></div></section><section class="panel"><h2>Mock history</h2><div class="details">${state.history.length ? state.history.map(entry => `<p>${escape(new Date(entry.finishedAt).toLocaleString())} · ${entry.score} / ${mock.questions.length} · ${entry.timed ? 'Timed' : 'Untimed'}</p>`).join('') : '<p>No completed mocks yet.</p>'}</div></section>`;
  if (state.mock.results) return `${heading('Mock results', 'Look for patterns in the misses before retaking the interview.')}<section class="panel"><h2>${state.mock.results.filter(item => item.correct).length} / ${mock.questions.length} correct</h2><div class="details">${mock.questions.map((question,index) => { const result = state.mock.results[index]; return `<details class="review"><summary>${index + 1}. ${escape(question.title)} · ${result.correct ? 'Correct' : result.message === 'No answer submitted.' ? 'Unanswered' : 'Review'}</summary><p>${escape(question.prompt)}</p><p>${escape(result.message)}</p>${solutionView(question)}</details>`; }).join('')}</div><div class="actions"><button class="button primary" data-action="mock-close">Return to mock setup</button></div></section>`;
  const index = state.mock.index;
  return `${heading('Mock interview', '', `Question ${index + 1} of ${mock.questions.length}`)}<section class="panel"><div class="meta"><span class="mock-clock" id="clock">${state.mock.deadline ? '30:00' : 'Untimed'}</span><span id="mock-answered">${answered} / ${mock.questions.length} answered</span></div><nav class="mock-nav" aria-label="Mock questions">${mock.questions.map((question,position) => `<button class="button small ${state.mock.answers[question.id] ? 'answered' : ''}" ${index === position ? 'aria-current="step"' : ''} data-mock-index="${position}" aria-label="Question ${position + 1}">${position + 1}</button>`).join('')}</nav><div class="duo"><div><div class="meta">${typeLabels[activeQuestion.type]}</div><h2>${escape(activeQuestion.title)}</h2><p class="prompt" id="prompt">${escape(activeQuestion.prompt)}</p><form id="mock-answer" aria-describedby="prompt">${answerView(activeQuestion,state.mock.answers[activeQuestion.id],true)}</form></div>${activeQuestion.tables?.length ? `<aside class="reference"><h2>Schema</h2>${schemaView(activeQuestion.tables)}</aside>` : ''}</div><div class="answer-tools"><div class="action-set"><button class="button" data-mock-index="${index - 1}" ${index === 0 ? 'disabled' : ''}>← Previous</button><button class="button" data-mock-index="${index + 1}" ${index === mock.questions.length - 1 ? 'disabled' : ''}>Next →</button></div><button class="button primary" data-action="mock-finish">Submit mock</button></div><p role="status" id="mock-status" class="details fine"></p></section>`;
}
