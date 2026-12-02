import { foundations, intermediate } from './core.js';
import { analyst } from './analyst.js';
import { production } from './production.js';
import { mock } from './mock.js';
import { firstQueries, groupedReports, typesAndExpressions } from './basics.js';
import { changes, metrics, reshape } from './extensions.js';
import { unitInterviewQuestions } from './unit-interviews.js';

export const levels = [
  { id: 'foundations', title: 'Foundations', summary: 'Start with rows and columns, then filter, transform and group data.', modules: [
    firstQueries, ...foundations.slice(0, 2), typesAndExpressions, ...foundations.slice(2), groupedReports,
  ] },
  { id: 'intermediate', title: 'Intermediate', summary: 'Join tables, compose queries, reshape data and use window functions.', modules: [
    ...intermediate.slice(0, 2), reshape, ...intermediate.slice(2),
  ] },
  { id: 'analyst', title: 'Analyst cases', summary: 'Define metrics for revenue, retention, experiments and operations.', modules: [...analyst, metrics] },
  { id: 'production', title: 'Production SQL', summary: 'Validate data, tune queries, plan changes and solve interview cases.', modules: [
    ...production.slice(0, -1), changes, ...production.slice(-1),
  ] },
].map(level => ({ ...level, modules: level.modules.map(module => ({ ...module, level: level.title })) }));

export const modules = levels.flatMap(level => level.modules);
export const questions = modules.flatMap(module => module.questions);
export const questionById = new Map([...questions, ...mock.questions, ...unitInterviewQuestions].map(question => [question.id, question]));
export const moduleById = new Map(modules.map(module => [module.id, module]));
export const typeLabels = { choice: 'Multiple choice', blank: 'Fill the blanks', query: 'Write SQL' };
export { mock };
