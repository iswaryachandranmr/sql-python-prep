import initSqlJs from '../vendor/sql-wasm.js';
import { createEngine } from './engine.js';
import { questionById } from './curriculum/index.js';

let engine;

self.addEventListener('message', async ({ data }) => {
  try {
    engine ??= initSqlJs({ locateFile: filename => new URL(`../vendor/${filename}`, import.meta.url).href }).then(createEngine);
    const database = await engine;
    const result = data.action === 'grade' ? database.grade(data.sql, questionById.get(data.id))
      : data.action === 'preview' ? database.preview(data.table) : database.run(data.sql);
    self.postMessage({ token: data.token, result });
  } catch (error) {
    self.postMessage({ token: data.token, error: error.message });
  }
});
