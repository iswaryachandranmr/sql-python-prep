import { foundations, intermediate } from './core.js';
import { analyst } from './analyst.js';
import { production } from './production.js';
import { mock } from './mock.js';

export const levels = [
  { id: 'foundations', title: 'Foundations', modules: foundations },
  { id: 'intermediate', title: 'Intermediate', modules: intermediate },
  { id: 'analyst', title: 'Analyst cases', modules: analyst },
  { id: 'production', title: 'Production SQL', modules: production },
].map(level => ({ ...level, modules: level.modules.map(module => ({ ...module, level: level.title })) }));

export const modules = levels.flatMap(level => level.modules);
export const questions = modules.flatMap(module => module.questions);
export const questionById = new Map([...questions, ...mock.questions].map(question => [question.id, question]));
export const moduleById = new Map(modules.map(module => [module.id, module]));
export const typeLabels = { choice: 'Multiple choice', blank: 'Fill the blanks', query: 'Write SQL' };
export { mock };
