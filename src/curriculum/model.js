export const choice = (slug, title, prompt, right, distractors, explanation, hint = '') => ({ slug, type: 'choice', title, prompt, right, options: [right, ...distractors], explanation, hint });
export const blank = (slug, title, prompt, tables, template, fills, explanation, hint, ordered = false) => ({ slug, type: 'blank', title, prompt, tables, template, fills, explanation, hint, ordered, solution: fillSQL(template, fills) });
export const query = (slug, title, prompt, tables, solution, explanation, hint, ordered = false) => ({ slug, type: 'query', title, prompt, tables, solution, explanation, hint, ordered });
export const fillSQL = (template, fills) => {
  let index = 0;
  return template.replaceAll('___', () => fills[index++] ?? '');
};

export function moduleOf(id, title, summary, notes, questions) {
  return { id, title, summary, notes, questions: questions.map(question => ({ ...question, id: `${id}/${question.slug}`, moduleId: id })) };
}
