import { fillSQL } from './curriculum/model.js';

export const sqlForAnswer = (question, draft) => question.type === 'blank' ? fillSQL(question.template, draft) : draft;

export function explainSQLError(question, draft, error, fallback = '') {
  if (/timed out|could not load|16,000 characters|at most \d+ rows/i.test(error)) return '';
  if (question.type === 'blank' && draft.some(value => /^\s*(?:SELECT\b[\s\S]*?\bFROM\b|WITH\b[\s\S]*?\bSELECT\b)/i.test(value))) {
    return 'It looks like you pasted a whole query into a blank. Replace only the numbered placeholder. The site keeps the SQL you see around it.';
  }
  const sql = sqlForAnswer(question, draft);
  if (/unrecognized token|syntax error/i.test(error) && /\\\s*$/m.test(sql)) {
    return 'Remove the backslashes at the ends of lines. In SQL, a line break does not need a backslash.';
  }
  if (/syntax error|one statement|no such column/i.test(error) && /;\s*(?:WHERE|ORDER\s+BY|GROUP\s+BY|HAVING|LIMIT|SORT)\b/i.test(sql)) {
    return 'The semicolon ends the query. Keep FROM, WHERE and any sorting or grouping clauses in the same statement, with one semicolon at the end.';
  }
  if (/syntax error/i.test(error) && /\bSORT\b/i.test(sql)) {
    return 'Use ORDER BY to sort. Separate two sort columns with a comma, not AND.';
  }
  if (/no such column:\s*price\b/i.test(error) && question.tables?.includes('products')) {
    return 'The products table calls its price column list_cents, not price. Open the table schema to check column names.';
  }
  return fallback;
}
