import assert from 'node:assert/strict';
import { test } from 'node:test';
import initSqlJs from 'sql.js';
import { levels, mock, modules, questions, questionById } from '../src/curriculum/index.js';
import { countGuided, guidedLessons, guidedStart, guidedUnits, nextUnitLesson, unitComplete } from '../src/curriculum/guided.js';
import { unitInterviewQuestions } from '../src/curriculum/unit-interviews.js';
import { explainSQLError, sqlForAnswer } from '../src/coaching.js';
import { compareResults, createEngine } from '../src/engine.js';
import { schema } from '../src/fixtures.js';
import { attempt, freshState, load, mixOptions, nextQuestion, save, solvedCount } from '../src/state.js';

const engine = createEngine(await initSqlJs());

test('guided units run from the first SELECT to cumulative checkpoints with valid examples', () => {
  assert.deepEqual(guidedUnits.map(unit => unit.id), ['read','filter','conditions','calculate','summarize','join']);
  assert.equal(guidedLessons.length, 27);
  assert.equal(new Set(guidedLessons.map(item => item.id)).size, guidedLessons.length);
  assert.equal(guidedLessons[0].id, 'first-queries/single-column');
  assert.equal(guidedUnits[0].lessons.length, 4);
  assert.equal(guidedUnits[1].lessons.find(item => item.checkpoint).id, 'first-queries/price-sort');
  for (const unit of guidedUnits) {
    assert.ok(unit.notes.length && unit.exampleMeaning);
    assert.ok(engine.run(unit.example).rows.length, unit.id);
    assert.equal(unit.interview.length, 3);
  }
  for (const item of guidedLessons) {
    assert.ok(item.question && item.teaching && item.reading && item.retry, item.id);
    assert.ok(engine.run(item.example).rows.length, item.id);
    assert.notEqual(item.example, item.question.solution, item.id);
  }
});

test('guided progress shares the same existing question records', () => {
  const state = freshState();
  const firstUnit = guidedUnits[0];
  const first = nextUnitLesson(state, firstUnit);
  assert.equal(guidedStart(state), '#learn/module/read');
  attempt(state, first.id, false);
  state.guidedCurrent = first.id;
  assert.equal(guidedStart(state), '#learn/first-queries/single-column');
  assert.equal(nextUnitLesson(state, firstUnit), first);
  attempt(state, first.id, true);
  assert.equal(countGuided(state), 1);
  assert.equal(solvedCount(state), 1);
  assert.equal(nextUnitLesson(state, firstUnit), guidedLessons[1]);
  for (const item of firstUnit.lessons) attempt(state, item.id, true);
  assert.equal(guidedStart(state), '#learn/interview/read/rows');
  assert.equal(unitComplete(state, firstUnit), false);
  for (const item of firstUnit.interview) attempt(state, item.id, true);
  assert.equal(unitComplete(state, firstUnit), true);
  assert.equal(solvedCount(state), 4);
  assert.equal(guidedStart(state), '#learn/module/filter');
});

test('module interview questions are separate from drills and their SQL passes both fixtures', () => {
  assert.equal(unitInterviewQuestions.length, 18);
  for (const item of unitInterviewQuestions) {
    assert.equal(questionById.get(item.id), item);
    assert.equal(guidedLessons.some(lesson => lesson.id === item.id), false);
    if (item.type === 'query') assert.equal(engine.grade(item.solution, item).correct, true, item.id);
  }
});

test('coaching explains a whole query in a blank and beginner budget-query mistakes', () => {
  function diagnose(id, draft) {
    const question = questionById.get(id);
    try { engine.run(sqlForAnswer(question, draft)); }
    catch (error) { return explainSQLError(question, draft, error.message); }
    assert.fail('The example was expected to fail');
  }

  assert.match(diagnose('first-queries/select', ['SELECT product_id, list_cents FROM products;']), /whole query into a blank/);
  const budget = 'first-queries/price-sort';
  assert.match(diagnose(budget, 'SELECT name, list_cents FROM products;\\\nwhere price<=1200;'), /Remove the backslashes/);
  assert.match(diagnose(budget, 'SELECT name, list_cents FROM products; WHERE list_cents<=1200;'), /semicolon ends the query/);
  assert.match(diagnose(budget, 'SELECT name, list_cents FROM products\nSORT price and name;'), /Use ORDER BY/);
  assert.match(diagnose(budget, 'SELECT name, list_cents FROM products WHERE price<=1200;'), /list_cents, not price/);
});

test('four ordered levels have 190 unique practice questions and eight dedicated mock questions', () => {
  assert.deepEqual(levels.map(level => level.id), ['foundations','intermediate','analyst','production']);
  assert.equal(modules.length, 19);
  assert.deepEqual(levels.map(level => level.modules.flatMap(module => module.questions).length), [60,40,40,50]);
  assert.equal(questions.length, 190);
  assert.equal(mock.questions.length, 8);
  assert.equal(questionById.size, questions.length + mock.questions.length + unitInterviewQuestions.length);
  assert.deepEqual(questions.slice(0,3).map(question => question.id), ['first-queries/grain','first-queries/from','first-queries/single-column']);
  assert.equal(modules.at(-1).id, 'casework');
  for (const module of [...modules, mock]) assert.deepEqual(new Set(module.questions.map(question => question.type)), new Set(['choice','blank','query']));
});

for (const module of [...modules, mock]) {
  test(`${module.title}: every question and reference answer validates`, () => {
    for (const question of module.questions) {
      assert.ok(question.title && question.prompt && question.explanation, question.id);
      if (question.type === 'choice') {
        assert.equal(new Set(question.options).size, 4, question.id);
        assert.deepEqual(new Set(mixOptions(question)), new Set(question.options), question.id);
      } else {
        assert.ok(question.tables.every(table => Object.hasOwn(schema, table)), question.id);
        if (question.type === 'blank') assert.equal(question.template.match(/___/g).length, question.fills.length, question.id);
        const result = engine.grade(question.solution, question);
        assert.equal(result.correct, true, `${question.id}: ${result.message}`);
      }
    }
  });
}

test('quiz accepts an equivalent query and guards against a hard-coded sample', () => {
  const question = questionById.get('filters/null-test');
  assert.equal(engine.grade('SELECT customer_id AS id, name FROM customers WHERE NOT region IS NOT NULL;', question).correct, true);
  const literal = engine.grade("SELECT 3, 'Cleo';", question);
  assert.equal(literal.correct, false);
  assert.match(literal.message, /second dataset/);
});

test('runner blocks mutations and additional statements, and fixtures stay intact', () => {
  assert.throws(() => engine.run('DELETE FROM orders;'), /read-only/);
  assert.throws(() => engine.run('WITH one AS (SELECT 1) DELETE FROM orders;'), /return columns|readonly/);
  assert.throws(() => engine.run('SELECT 1; SELECT 2;'), /one statement/);
  assert.deepEqual(engine.run('/* example */ SELECT COUNT(*) FROM orders; -- trailing').rows, [[16]]);
  assert.equal(engine.preview('orders').rows.length, 8);
});

test('comparison respects required order, duplicates and NULLs', () => {
  const expected = { columns: ['value'], rows: [[1], [null], [1]] };
  const reordered = { columns: ['alias'], rows: [[1], [1], [null]] };
  assert.equal(compareResults(reordered, expected, false), '');
  assert.match(compareResults(reordered, expected, true), /order/);
  assert.match(compareResults({ ...reordered, rows: [[1], [null], [null]] }, expected, false), /values/);
});

test('new reference queries respect price cutoffs, weighting and unknown values', () => {
  const results = (id, variant = 0) => engine.run(questionById.get(id).solution, variant).rows;
  assert.deepEqual(results('first-queries/price-sort'), [['Pen',400],['Coaster',500],['Cable',1000],['Notebook',1200],['Planner',1200]]);
  assert.deepEqual(results('types-expressions/normalize', 1).find(([id]) => id === 21), [21,'mika']);
  assert.deepEqual(results('types-expressions/underscore', 1), [[12,'Pen'],[27,'Pot']]);
  assert.deepEqual(results('grouped-reports/unknown-group', 1).find(([region]) => region === null), [null,2]);
  assert.deepEqual(results('reshape/unmatched-dates').filter(([date]) => date.startsWith('2025-03')), [
    ['2025-03-04','Target only'], ['2025-03-06','Target only'], ['2025-03-07','Target only'], ['2025-03-09','Target only'],
  ]);
  assert.equal(results('metric-design/weighted-price').find(([id]) => id === 11)[1], (2000+1200+2850)/6);
  assert.deepEqual(results('safe-changes/load-candidates', 1).find(([id]) => id === 642), [642,'Eligible']);
});

test('adding beginner drills preserves saved progress, bookmarks and old exercise links', () => {
  const id = 'select/projection';
  const record = { attempts: 2, solved: true, lastCorrect: true };
  const legacy = { records: { [id]: record }, saved: [id], drafts: { [id]: 'SELECT' }, current: id };
  const restored = load({ getItem: () => JSON.stringify(legacy) });
  assert.equal(solvedCount(restored), 1);
  assert.equal(questionById.get(id).title, 'Rows or columns?');
  assert.deepEqual(restored.saved, [id]);
  assert.equal(restored.drafts[id], 'SELECT');
  assert.equal(nextQuestion(restored).id, 'first-queries/grain');
});

test('practice history survives reload, a missed retry does not unsolve a question', () => {
  const memory = new Map();
  const storage = { getItem: key => memory.get(key), setItem: (key, value) => memory.set(key, value) };
  const state = freshState();
  const first = nextQuestion(state);
  attempt(state, first.id, true);
  attempt(state, first.id, false);
  state.drafts[first.id] = first.right;
  assert.equal(save(storage,state), true);
  const restored = load(storage);
  assert.equal(solvedCount(restored), 1);
  assert.equal(restored.records[first.id].lastCorrect, false);
  assert.equal(restored.records[first.id].attempts, 2);
  assert.equal(restored.drafts[first.id], first.right);
  assert.notEqual(nextQuestion(restored).id, first.id);
  assert.deepEqual(load(null), freshState());
});
