import assert from 'node:assert/strict';
import { test } from 'node:test';
import initSqlJs from 'sql.js';
import { levels, mock, modules, questions, questionById } from '../src/curriculum/index.js';
import { compareResults, createEngine } from '../src/engine.js';
import { schema } from '../src/fixtures.js';
import { attempt, freshState, load, mixOptions, nextQuestion, save, solvedCount } from '../src/state.js';

const engine = createEngine(await initSqlJs());

test('four ordered levels have 130 unique practice questions and eight dedicated mock questions', () => {
  assert.equal(levels.length, 4);
  assert.equal(modules.length, 13);
  assert.equal(questions.length, 130);
  assert.equal(mock.questions.length, 8);
  assert.equal(questionById.size, questions.length + mock.questions.length);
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
