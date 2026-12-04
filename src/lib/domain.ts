import type { DemoState, Hint, Lesson, Problem, ProblemStatus } from './types';
/** Key kept from the first release; the stored `version` field drives migration. */
export const STORAGE_KEY = 'classcode.demo.v1';
export const DEFAULT_HINT_MINUTES = [3, 7, 12] as const;
export const MAX_HINT_MINUTES = 180;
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
const pad = (n: number) => n.toString().padStart(2, '0');
/** Stopwatch text: `mm:ss` under an hour, `h:mm:ss` after it. */
export function clockText(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}
/** Human duration in Portuguese: "menos de 1 min", "25 min", "2 h 5 min", "3 dias". */
export function durationText(seconds: number) {
  if (seconds < 60) return 'menos de 1 min';
  const days = Math.floor(seconds / 86_400);
  if (days) return `${days} ${days === 1 ? 'dia' : 'dias'}`;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}
/**
 * Clock of an attempt, measured from the first opening (the same origin the hints use).
 * It stops at the completion and, after a day open, shows days instead of a stopwatch
 * that would otherwise grow forever.
 */
export function attemptClock(
  startedAt: number | undefined,
  completedAt: number | undefined,
  now: number,
): { label: string; running: boolean } {
  if (startedAt === undefined) return { label: clockText(0), running: false };
  const elapsed = (end: number) => Math.floor(Math.max(0, end - startedAt) / 1000);
  if (completedAt !== undefined)
    return { label: `Concluído em ${durationText(elapsed(completedAt))}`, running: false };
  const seconds = elapsed(now);
  if (seconds >= 86_400) return { label: `Aberto há ${durationText(seconds)}`, running: true };
  return { label: clockText(seconds), running: true };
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
  const delays = p.hints.map(({ afterSeconds }) => afterSeconds / 60);
  if (
    delays.some(
      (minutes) => !Number.isInteger(minutes) || minutes < 0 || minutes > MAX_HINT_MINUTES,
    )
  )
    return `Use minutos inteiros de 0 a ${MAX_HINT_MINUTES} nas dicas.`;
  if (delays[0] >= delays[1] || delays[1] >= delays[2])
    return 'Cada dica precisa ser liberada depois da anterior.';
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
/** Limits shared by the editor, the demo and the database (202612030001). */
export const LESSON_LIMITS = {
  title: 100,
  content: 10_000,
  objectives: 6,
  objective: 200,
  codeExample: 5000,
  problems: 10,
  materials: 6,
  materialLabel: 100,
  materialUrl: 500,
} as const;
export function isSafeMaterialUrl(value: string) {
  if (value.length > LESSON_LIMITS.materialUrl || /\s/.test(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}
function isDay(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(`${value}T00:00:00Z`);
  // Rejects dates such as 2026-02-31, which Date would roll over to March.
  return !Number.isNaN(time) && new Date(time).toISOString().slice(0, 10) === value;
}
/** Trims the lesson and drops empty objectives and materials, as the database does. */
export function normalizeLesson<T extends Omit<Lesson, 'id'>>(lesson: T): T {
  const objectives = (lesson.objectives ?? []).map((o) => o.trim()).filter(Boolean);
  const materials = (lesson.materials ?? [])
    .map((m) => ({ label: m.label.trim(), url: m.url.trim() }))
    .filter((m) => m.label || m.url);
  const codeExample = lesson.codeExample?.trim();
  const scheduledFor = lesson.scheduledFor?.trim();
  const labId = lesson.labId?.trim();
  return {
    ...lesson,
    title: lesson.title.trim(),
    content: lesson.content.trim(),
    objectives,
    materials,
    problemIds: lesson.problemIds ?? [],
    codeExample: codeExample || undefined,
    scheduledFor: scheduledFor || undefined,
    labId: labId || undefined,
  };
}
/** A message for the first problem found in a normalized lesson, or null. */
export function validateLesson(lesson: Omit<Lesson, 'id'>): string | null {
  const L = LESSON_LIMITS;
  if (!lesson.title || lesson.title.length > L.title)
    return `Dê um título de até ${L.title} caracteres.`;
  if (!lesson.content || lesson.content.length > L.content)
    return 'Escreva o conteúdo da aula (até 10.000 caracteres).';
  const objectives = lesson.objectives ?? [];
  if (objectives.length > L.objectives || objectives.some((o) => o.length > L.objective))
    return `Use até ${L.objectives} objetivos de até ${L.objective} caracteres.`;
  if ((lesson.codeExample ?? '').length > L.codeExample)
    return 'O exemplo de código pode ter até 5000 caracteres.';
  const ids = lesson.problemIds ?? [];
  if (ids.length > L.problems || new Set(ids).size !== ids.length)
    return `Escolha até ${L.problems} desafios.`;
  const materials = lesson.materials ?? [];
  if (materials.length > L.materials) return `Use até ${L.materials} materiais.`;
  if (materials.some((m) => !m.label || m.label.length > L.materialLabel))
    return 'Dê um nome a cada material.';
  if (materials.some((m) => !isSafeMaterialUrl(m.url)))
    return 'Cada material precisa de um link que comece com https:// ou http://.';
  if (lesson.scheduledFor && !isDay(lesson.scheduledFor)) return 'Informe uma data válida.';
  if (lesson.labId && !/^[a-z0-9-]{1,64}$/.test(lesson.labId))
    return 'Escolha um laboratório da lista.';
  return null;
}
/** `2026-12-10` → `10/12`. */
export const shortDay = (day: string) => `${day.slice(8, 10)}/${day.slice(5, 7)}`;
/** What a lesson brings, for lists: "aula de 10/12 · 2 desafios · laboratório · 1 material". */
export function lessonHighlights(lesson: Omit<Lesson, 'id'>): string[] {
  const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  const problems = lesson.problemIds?.length ?? 0;
  const materials = lesson.materials?.length ?? 0;
  return [
    lesson.scheduledFor ? `aula de ${shortDay(lesson.scheduledFor)}` : '',
    problems ? count(problems, 'desafio', 'desafios') : '',
    lesson.labId ? 'laboratório' : '',
    materials ? count(materials, 'material', 'materiais') : '',
  ].filter(Boolean);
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
