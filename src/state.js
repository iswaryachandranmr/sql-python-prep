import { questions, questionById } from './curriculum/index.js';

export const storageKey = 'sql-python-prep:progress:v1';
export const freshState = () => ({ records: {}, drafts: {}, saved: [], current: questions[0].id, guidedCurrent: null, mock: null, history: [] });

export function load(storage) {
  try {
    const parsed = JSON.parse(storage.getItem(storageKey));
    if (parsed && typeof parsed === 'object') return { ...freshState(), ...parsed };
  } catch { return freshState(); }
  return freshState();
}

export function save(storage, state) {
  try { storage.setItem(storageKey, JSON.stringify(state)); return true; }
  catch { return false; }
}

export function attempt(state, id, correct) {
  const previous = state.records[id] ?? {};
  state.records[id] = { attempts: (previous.attempts ?? 0) + 1, lastCorrect: correct, solved: correct || !!previous.solved };
}

export const solvedCount = (state, items = questions) => items.filter(question => state.records[question.id]?.solved).length;

export function nextQuestion(state) {
  return questions.find(question => !state.records[question.id]?.solved) ?? questionById.get(state.current) ?? questions[0];
}

export function mixOptions(question) {
  const hash = [...question.id].reduce((value, character) => (Math.imul(value, 31) + character.charCodeAt(0)) >>> 0, 0);
  const options = [...question.options];
  let random = hash;
  for (let index = options.length - 1; index > 0; index -= 1) {
    random = (Math.imul(random, 1664525) + 1013904223) >>> 0;
    const target = random % (index + 1);
    [options[index], options[target]] = [options[target], options[index]];
  }
  return options;
}
