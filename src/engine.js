import { fixtureSQL, schema } from './fixtures.js';

const maximumRows = 2500;
const valueMatch = (left, right) => left === right || (Number.isFinite(left) && Number.isFinite(right) && Math.abs(left - right) <= Math.max(1e-8, Math.abs(right) * 1e-10));
const rowMatch = (left, right) => left.length === right.length && left.every((value, index) => valueMatch(value, right[index]));

export function compareResults(actual, expected, ordered) {
  if (actual.columns.length !== expected.columns.length) return 'Column count differs. Return just the requested columns in the requested order.';
  if (actual.rows.length !== expected.rows.length) return 'Row count differs. Check filters, aggregation grain and duplicate rows.';
  if (ordered) return expected.rows.every((row, index) => rowMatch(actual.rows[index], row)) ? '' : 'Values or row order differ. Check the calculation and the final ORDER BY.';
  const unmatched = actual.rows.slice();
  for (const row of expected.rows) {
    const match = unmatched.findIndex(candidate => rowMatch(candidate, row));
    if (match === -1) return 'The returned values differ. Check NULLs, calculations, column order and duplicates.';
    unmatched.splice(match, 1);
  }
  return '';
}

export function createEngine(SQLite) {
  const fixtures = [0, 1].map(index => {
    const database = new SQLite.Database();
    try {
      database.run('PRAGMA foreign_keys=ON;');
      database.run(fixtureSQL(index));
      return database.export();
    } finally { database.close(); }
  });

  function run(sql, variant = 0) {
    if (typeof sql !== 'string' || sql.length > 16000) throw new Error('Keep the query under 16,000 characters.');
    const trimmed = sql.replace(/^(?:\s|--[^\n]*(?:\n|$)|\/\*[\s\S]*?\*\/)+/, '');
    if (!/^(?:SELECT|WITH)\b/i.test(trimmed)) throw new Error('Write one read-only SELECT or WITH query.');
    const database = new SQLite.Database(fixtures[variant]);
    try {
      database.run('PRAGMA query_only=ON; PRAGMA trusted_schema=OFF;');
      const iterator = database.iterateStatements(trimmed);
      const { value: statement } = iterator.next();
      if (!statement) throw new Error('Enter a SQL query first.');
      const columns = statement.getColumnNames();
      if (!columns.length) throw new Error('The query must return columns.');
      const rows = [];
      while (statement.step()) {
        if (rows.length >= maximumRows) throw new Error(`Results must contain at most ${maximumRows} rows.`);
        rows.push(statement.get());
      }
      if (!iterator.next().done) throw new Error('Submit one statement at a time.');
      return { columns, rows };
    } finally { database.close(); }
  }

  function grade(sql, question) {
    const actual = run(sql);
    const expected = run(question.solution);
    const difference = compareResults(actual, expected, question.ordered);
    if (difference) return { correct: false, message: difference, actual };
    const extra = compareResults(run(sql, 1), run(question.solution, 1), question.ordered);
    return extra ? { correct: false, message: `Your query matches the sample but fails a second dataset. ${extra}`, actual } : { correct: true, message: 'Your result matches on both datasets.', actual };
  }

  function preview(table) {
    if (!Object.hasOwn(schema, table)) throw new Error('Unknown table.');
    return run(`SELECT * FROM ${table} LIMIT 8;`);
  }

  return { run, grade, preview };
}
