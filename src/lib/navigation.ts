export type Page =
  | 'overview'
  | 'roadmap'
  | 'problems'
  | 'visuals'
  | 'classes'
  | 'teacher'
  | 'teacher-content'
  | 'problem'
  | 'lesson';
export const pageNames: Record<Page, string> = {
  overview: 'Visão geral',
  roadmap: 'Minha trilha',
  problems: 'Desafios',
  visuals: 'Laboratório visual',
  classes: 'Minhas turmas',
  teacher: 'Painel do professor',
  'teacher-content': 'Aulas e desafios',
  problem: 'Espaço de prática',
  lesson: 'Aula',
};
export function readPage(): Page {
  const page = location.hash.slice(1).split('/')[0] as Page;
  return Object.hasOwn(pageNames, page) ? page : 'overview';
}
/** Resource or classroom id after the page name; undefined on unfiltered pages. */
export function problemIdFromHash(): string | undefined {
  return location.hash.split('/')[1];
}
