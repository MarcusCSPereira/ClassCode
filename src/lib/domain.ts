import type { DemoState, Hint, Problem, ProblemStatus } from './types';
/** Key kept from the first release; the stored `version` field drives migration. */
export const STORAGE_KEY = 'classcode.demo.v1';
export function initialState(now = Date.now()): DemoState {
  return {
    version: 2,
    role: 'student',
    name: 'Alex',
    joinedClassIds: ['demo-class'],
    joinedAt: { 'demo-class': now },
    classes: [
      {
        id: 'demo-class',
        name: 'Algoritmos e programação I',
        code: 'CLASS26',
        teacher: 'Prof. Marina',
        term: '2026.2',
      },
    ],
    customProblems: [],
    lessons: [],
    startedAt: {},
    drafts: {},
    hintViews: {},
    reports: {},
  };
}
export function remainingHintSeconds(
  hint: Pick<Hint, 'afterSeconds'>,
  startedAt: number | undefined,
  now: number,
): number {
  return Math.max(0, hint.afterSeconds - Math.floor(Math.max(0, now - (startedAt ?? now)) / 1000));
}
export function normalizeClassCode(code: string) {
  return code.trim().toUpperCase();
}
export function safeExternalUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return (
      u.protocol === 'https:' &&
      [
        'cses.fi',
        'codeforces.com',
        'atcoder.jp',
        'leetcode.com',
        'www.beecrowd.com.br',
        'judge.beecrowd.com',
      ].includes(u.hostname)
    );
  } catch {
    return false;
  }
}
export function validateProblem(p: Omit<Problem, 'id' | 'source'>): string | null {
  if (
    ![
      p.title,
      p.objective,
      p.statement,
      p.input,
      p.output,
      p.constraints,
      p.exampleInput,
      p.exampleOutput,
    ].every((v) => v.trim())
  )
    return 'Preencha todos os campos do padrão de questão.';
  if (p.hints.length !== 3 || p.hints.some((h) => !h.text.trim()))
    return 'Escreva as três dicas progressivas.';
  if (p.externalUrl && !safeExternalUrl(p.externalUrl))
    return 'Use um link HTTPS de CSES, Codeforces, AtCoder, LeetCode ou beecrowd.';
  const tests = p.tests ?? [];
  if (tests.length > MAX_HIDDEN_TESTS)
    return `Use no máximo ${MAX_HIDDEN_TESTS} casos ocultos além do exemplo.`;
  if (tests.some((t) => !t.expectedOutput.trim()))
    return 'Todo caso oculto precisa de uma saída esperada.';
  return null;
}
/** Hidden cases a teacher may add; with the example, the judge runs at most 20. */
export const MAX_HIDDEN_TESTS = 19;
/** Catalog problems have no status and count as published. */
export const isPublished = (p: { status?: ProblemStatus }) =>
  (p.status ?? 'published') === 'published';
/** Teachers see every local problem, drafts included; students only published ones of their classes. */
export function visibleProblems(catalog: Problem[], state: DemoState): Problem[] {
  return [
    ...catalog,
    ...state.customProblems.filter(
      (p) =>
        state.role === 'teacher' ||
        (isPublished(p) && p.authorClassId && state.joinedClassIds.includes(p.authorClassId)),
    ),
  ];
}
export function visibleLessons(state: DemoState) {
  return state.lessons.filter(
    (lesson) => state.role === 'teacher' || state.joinedClassIds.includes(lesson.classroomId),
  );
}
export function visibleProblemLists(state: DemoState) {
  return (state.problemLists ?? []).filter(
    (list) =>
      state.role === 'teacher' ||
      (list.published && state.joinedClassIds.includes(list.classroomId)),
  );
}
export const FICTITIOUS_CLASS_ID = 'demo-ficticia';
/** Catalog problems have no class: they are the base trail of the seeded demo classes. */
export function belongsToClassroom(p: { authorClassId?: string }, classroomId: string) {
  return p.authorClassId
    ? p.authorClassId === classroomId
    : classroomId === 'demo-class' || classroomId === FICTITIOUS_CLASS_ID;
}
export function downloadFile(content: string, filename: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
export function downloadJson(data: unknown, filename: string) {
  downloadFile(JSON.stringify(data, null, 2), filename, 'application/json');
}
/** Lowercase ASCII words joined by hyphens, for file names. */
export function slug(text: string) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
