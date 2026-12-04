import { beforeEach, describe, expect, it } from 'vitest';
import { problems } from '../lib/catalog';
import { STORAGE_KEY } from '../lib/domain';
import type { DemoStateV1 } from '../lib/types';
import { createDemoRepository, DEMO_USER_ID } from './demoRepository';
import { createDemoStore, parseDemoState, type DemoStore } from './demoStore';
import { FICTITIOUS_CLASS } from './fictitiousClass';
import { RepositoryError, type ClassCodeRepository, type NewProblem } from './repository';

const T0 = Date.parse('2026-11-02T15:00:00Z');
function memoryStorage(initial?: unknown) {
  const items = new Map<string, string>();
  if (initial !== undefined) items.set(STORAGE_KEY, JSON.stringify(initial));
  return {
    items,
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
  };
}
async function rejection(promise: Promise<unknown>) {
  try {
    await promise;
  } catch (error) {
    return error instanceof RepositoryError ? error.code : error;
  }
  throw new Error('expected a rejection');
}
const v1: DemoStateV1 = {
  version: 1,
  role: 'student',
  name: 'Bia',
  joinedClassIds: ['demo-class'],
  classes: [],
  customProblems: [],
  solved: ['sum'],
  startedAt: { sum: T0 - 3_600_000, parity: T0 - 60_000 },
  drafts: { 'sum:python': 'print(1)' },
  revealedHints: { sum: [1, 0], parity: [] },
  evidence: { sum: 'Somei.' },
};

describe('armazenamento da demonstração', () => {
  it('migra a versão 1 sem perder rascunhos, conclusões e dicas', () => {
    const state = parseDemoState(v1, T0)!;
    expect(state.version).toBe(2);
    expect(state.drafts).toEqual(v1.drafts);
    expect(state.reports).toEqual({ sum: { evidence: 'Somei.', reportedAt: T0 } });
    expect(state.hintViews.sum).toEqual([
      { ordinal: 1, viewedAt: T0 - 3_600_000 + 180_000 },
      { ordinal: 2, viewedAt: T0 - 3_600_000 + 420_000 },
    ]);
    expect(state.joinedAt).toEqual({ 'demo-class': T0 });
  });
  it('descarta dados inválidos e salva a versão migrada', () => {
    expect(parseDemoState({ version: 3 }, T0)).toBeNull();
    expect(parseDemoState({ ...v1, solved: 'sum' }, T0)).toBeNull();
    const storage = memoryStorage(v1);
    createDemoStore(storage, () => T0);
    expect(JSON.parse(storage.items.get(STORAGE_KEY)!).version).toBe(2);
  });
  it('continua em memória quando o navegador bloqueia o armazenamento', () => {
    const store = createDemoStore(null, () => T0);
    expect(store.storageError()).toBe(true);
    store.update((s) => ({ ...s, name: 'Caio' }));
    expect(store.getSnapshot().name).toBe('Caio');
  });
});

describe('repositório da demonstração', () => {
  let now: number;
  let store: DemoStore;
  let repo: ClassCodeRepository;
  beforeEach(() => {
    now = T0;
    store = createDemoStore(memoryStorage(), () => now);
    repo = createDemoRepository(store, { now: () => now });
  });

  it('professor publica laboratório, aluno só vê após matrícula e exclusão desassocia a aula', async () => {
    store.update((s) => ({ ...s, role: 'teacher' }));
    const { id: cid } = await repo.createClassroom('Turma laboratório', '2026.2');
    const input = {
      classroomId: cid,
      title: 'Busca com repetidos',
      algorithmId: 'linear' as const,
      moduleId: 'arrays',
      values: [4, 2, 4],
      target: 4,
      summary: 'Procure a primeira ocorrência.',
      predictionPrompt: 'Qual índice?',
      explanationPrompt: 'Por que parar?',
    };
    const id = await repo.saveLabExperiment(input);
    await repo.saveLabExperiment({ ...input, id, title: 'Busca revisada' });
    const lessonId = await repo.saveLesson({
      classroomId: cid,
      title: 'Aula com laboratório',
      moduleId: 'arrays',
      content: 'Observe a busca.',
      labId: id,
    });
    await expect(
      repo.saveLesson({
        classroomId: 'demo-class',
        title: 'Outra aula',
        moduleId: 'arrays',
        content: 'Observe.',
        labId: id,
      }),
    ).rejects.toMatchObject({ code: 'invalid_lesson' });
    await expect(
      repo.saveLabExperiment({ ...input, id, classroomId: 'demo-class' }),
    ).rejects.toMatchObject({ code: 'invalid_lab' });
    await expect(repo.saveLabExperiment({ ...input, problemId: 'sum' })).rejects.toMatchObject({
      code: 'invalid_lab',
    });
    store.update((s) => ({ ...s, role: 'student' }));
    expect(await repo.listLabExperiments()).toEqual([]);
    await expect(repo.saveLabExperiment(input)).rejects.toMatchObject({ code: 'teacher_required' });
    await expect(repo.deleteLabExperiment(id)).rejects.toMatchObject({ code: 'teacher_required' });
    const classroom = store.getSnapshot().classes.find((c) => c.id === cid)!;
    await repo.joinClassroom(classroom.code);
    expect((await repo.listLabExperiments())[0].title).toBe('Busca revisada');
    store.update((s) => ({ ...s, role: 'teacher' }));
    await repo.deleteLabExperiment(id);
    expect((await repo.listLessons()).find((l) => l.id === lessonId)?.labId).toBeUndefined();
    expect(await repo.listLabExperiments()).toEqual([]);
  });

  it('lista desafios sem o texto das dicas', async () => {
    const list = await repo.listProblems();
    expect(list).toHaveLength(problems.length);
    expect(JSON.stringify(list)).not.toContain(problems[0].hints[0].text);
    expect(list[0].hints).toEqual([
      { afterSeconds: 180 },
      { afterSeconds: 420 },
      { afterSeconds: 720 },
    ]);
  });

  it('inicia a tentativa uma única vez', async () => {
    const first = await repo.startAttempt('sum');
    now += 60_000;
    expect(await repo.startAttempt('sum')).toBe(first);
    expect(await rejection(repo.startAttempt('no-such-problem'))).toBe('problem_not_accessible');
  });

  it('libera dica só no tempo e registra a primeira leitura', async () => {
    expect(await rejection(repo.revealHint('sum', 1))).toBe('hint_locked');
    await repo.startAttempt('sum');
    now += 179_000;
    expect(await rejection(repo.revealHint('sum', 1))).toBe('hint_locked');
    now += 1_000;
    expect(await repo.revealHint('sum', 1)).toBe(problems[0].hints[0].text);
    now += 60_000;
    await repo.revealHint('sum', 1);
    expect(store.getSnapshot().hintViews.sum).toEqual([{ ordinal: 1, viewedAt: T0 + 180_000 }]);
    expect(await rejection(repo.revealHint('sum', 2))).toBe('hint_locked');
  });

  it('exige tentativa para concluir, mantém o horário original e permite reabrir', async () => {
    expect(await rejection(repo.reportProgress('sum', 'Somei.'))).toBe('attempt_required');
    await repo.startAttempt('sum');
    expect(await rejection(repo.reportProgress('sum', '   '))).toBe('invalid_evidence');
    now += 300_000;
    await repo.reportProgress('sum', 'Somei.');
    now += 60_000;
    await repo.reportProgress('sum', 'Somei e testei 0 0.');
    expect(store.getSnapshot().reports.sum).toEqual({
      evidence: 'Somei e testei 0 0.',
      reportedAt: T0 + 300_000,
    });
    await repo.reopenProblem('sum');
    expect(store.getSnapshot().reports.sum).toBeUndefined();
  });

  it('gera linhas de atividade com horários de dica e conclusão', async () => {
    await repo.startAttempt('sum');
    now += 200_000;
    await repo.revealHint('sum', 1);
    now += 100_000;
    await repo.reportProgress('sum', 'Somei.');
    await repo.startAttempt('parity');
    expect(await repo.myActivity()).toEqual([
      {
        studentId: DEMO_USER_ID,
        problemId: 'sum',
        startedAt: new Date(T0).toISOString(),
        hintViews: [{ ordinal: 1, viewedAt: new Date(T0 + 200_000).toISOString() }],
        reportedAt: new Date(T0 + 300_000).toISOString(),
        verification: 'self_reported',
        evidence: 'Somei.',
      },
      {
        studentId: DEMO_USER_ID,
        problemId: 'parity',
        startedAt: new Date(T0 + 300_000).toISOString(),
        hintViews: [],
      },
    ]);
  });

  it('entra por código e recusa código inexistente', async () => {
    expect(await rejection(repo.joinClassroom('NOPE'))).toBe('invalid_invite');
    store.update((s) => ({ ...s, role: 'teacher' }));
    const { id, code } = await repo.createClassroom(' Turma B ', '2026.2');
    store.update((s) => ({ ...s, role: 'student' }));
    now += 1_000;
    expect(await repo.joinClassroom(` ${code.toLowerCase()} `)).toBe(id);
    expect(store.getSnapshot().joinedAt[id]).toBe(T0 + 1_000);
    expect((await repo.listClassrooms()).map((c) => c.name)).toContain('Turma B');
  });

  it('reserva turmas, questões e relatório à perspectiva do professor', async () => {
    const draft: NewProblem = { ...problems[0], authorClassId: 'demo-class' };
    expect(await rejection(repo.createClassroom('Turma', '2026.2'))).toBe('teacher_required');
    expect(await rejection(repo.publishProblem(draft))).toBe('teacher_required');
    expect(await rejection(repo.classroomActivity('demo-class'))).toBe('teacher_required');
    store.update((s) => ({ ...s, role: 'teacher' }));
    expect(await rejection(repo.publishProblem({ ...draft, objective: ' ' }))).toBe(
      'invalid_problem',
    );
    expect(await rejection(repo.publishProblem({ ...draft, authorClassId: 'other' }))).toBe(
      'owner_required',
    );
    const id = await repo.publishProblem(draft);
    expect((await repo.listProblems()).some((p) => p.id === id)).toBe(true);
  });

  it('relatório da turma traz só a atividade nos desafios dela', async () => {
    store.update((s) => ({ ...s, role: 'teacher' }));
    const { id: other } = await repo.createClassroom('Outra', '2026.2');
    const custom = await repo.publishProblem({ ...problems[0], authorClassId: other });
    await repo.startAttempt('sum');
    await repo.startAttempt(custom);
    const report = await repo.classroomActivity('demo-class');
    expect(report.roster).toEqual([
      { studentId: DEMO_USER_ID, displayName: 'Alex', joinedAt: new Date(T0).toISOString() },
    ]);
    expect(report.activity.map((row) => row.problemId)).toEqual(['sum']);
    expect(await repo.classroomActivity(other)).toEqual({ roster: [], activity: [] });
    expect(await rejection(repo.classroomActivity('unknown'))).toBe('owner_required');
  });

  it('ciclo da questão: rascunho, edição, publicação, arquivo e restauração', async () => {
    store.update((s) => ({ ...s, role: 'teacher' }));
    const { id: classId } = await repo.createClassroom('Turma C', '2026.2');
    const { id: _id, source: _source, ...base } = problems[0];
    const input = {
      ...base,
      authorClassId: classId,
      tests: [{ stdin: '5 5', expectedOutput: '10' }],
    };
    const id = await repo.saveProblem(input);
    const listed = (await repo.listProblems()).find((p) => p.id === id)!;
    expect(listed.status).toBe('draft');
    expect(listed).not.toHaveProperty('tests');
    const editable = await repo.getProblemForEdit(id);
    expect(editable).toMatchObject({ id, status: 'draft', attempts: 0, tests: input.tests });
    expect(editable.hints[0].text).toBe(problems[0].hints[0].text);

    store.update((s) => ({
      ...s,
      role: 'student',
      joinedClassIds: [...s.joinedClassIds, classId],
    }));
    expect((await repo.listProblems()).some((p) => p.id === id)).toBe(false);
    expect(await rejection(repo.startAttempt(id))).toBe('problem_not_accessible');
    expect(await rejection(repo.saveProblem({ ...input, id }))).toBe('teacher_required');

    store.update((s) => ({ ...s, role: 'teacher' }));
    expect(await repo.saveProblem({ ...input, id, title: 'Soma revisada' })).toBe(id);
    expect(await repo.getProblemForEdit(id)).toMatchObject({
      title: 'Soma revisada',
      status: 'draft',
    });
    expect(await rejection(repo.saveProblem({ ...input, id, authorClassId: 'demo-class' }))).toBe(
      'invalid_problem',
    );
    expect(
      await rejection(repo.saveProblem({ ...input, tests: [{ stdin: '1', expectedOutput: ' ' }] })),
    ).toBe('invalid_problem');
    expect(await rejection(repo.getProblemForEdit('sum'))).toBe('owner_required');

    await repo.setProblemStatus(id, 'published');
    store.update((s) => ({ ...s, role: 'student' }));
    expect((await repo.listProblems()).find((p) => p.id === id)?.status).toBe('published');
    await repo.startAttempt(id);
    store.update((s) => ({ ...s, role: 'teacher' }));
    expect((await repo.getProblemForEdit(id)).attempts).toBe(1);

    await repo.setProblemStatus(id, 'archived');
    store.update((s) => ({ ...s, role: 'student' }));
    expect((await repo.listProblems()).some((p) => p.id === id)).toBe(false);
    store.update((s) => ({ ...s, role: 'teacher' }));
    await repo.setProblemStatus(id, 'draft');
    expect((await repo.getProblemForEdit(id)).status).toBe('draft');
  });

  it('questões salvas antes dos rascunhos continuam publicadas ao serem editadas', async () => {
    store.update((s) => ({
      ...s,
      role: 'teacher',
      customProblems: [{ ...problems[0], id: 'legado', authorClassId: 'demo-class' }],
    }));
    const { id: _id, source: _source, ...base } = problems[0];
    await repo.saveProblem({ ...base, id: 'legado', authorClassId: 'demo-class', tests: [] });
    expect((await repo.getProblemForEdit('legado')).status).toBe('published');
  });

  it('revisão do professor: exige conclusão, pede ajuste com comentário e cai com nova evidência', async () => {
    const review = () => store.getSnapshot().reviews?.sum;
    await repo.startAttempt('sum');
    expect(await rejection(repo.reviewProgress('sum', DEMO_USER_ID, 'reviewed'))).toBe(
      'teacher_required',
    );
    store.update((s) => ({ ...s, role: 'teacher' }));
    expect(await rejection(repo.reviewProgress('sum', DEMO_USER_ID, 'reviewed'))).toBe(
      'report_required',
    );
    await repo.reportProgress('sum', 'Somei.');
    // Students of the fictitious class are read-only.
    expect(await rejection(repo.reviewProgress('sum', 'ficticio-1', 'reviewed'))).toBe(
      'owner_required',
    );
    expect(
      await rejection(repo.reviewProgress('sum', DEMO_USER_ID, 'changes_requested', '  ')),
    ).toBe('invalid_review');
    expect(
      await rejection(repo.reviewProgress('sum', DEMO_USER_ID, 'reviewed', 'x'.repeat(1001))),
    ).toBe('invalid_review');

    now += 60_000;
    await repo.reviewProgress('sum', DEMO_USER_ID, 'changes_requested', ' Teste o caso 0 0. ');
    expect((await repo.myActivity())[0].review).toEqual({
      status: 'changes_requested',
      comment: 'Teste o caso 0 0.',
      reviewedAt: new Date(T0 + 60_000).toISOString(),
    });
    // Sending the same evidence again keeps the review; new evidence needs a new look.
    await repo.reportProgress('sum', 'Somei.');
    expect(review()).toBeDefined();
    await repo.reportProgress('sum', 'Somei e testei 0 0.');
    expect(review()).toBeUndefined();

    await repo.reviewProgress('sum', DEMO_USER_ID, 'reviewed');
    expect(review()).toEqual({ status: 'reviewed', reviewedAt: T0 + 60_000 });
    await repo.reviewProgress('sum', DEMO_USER_ID, 'clear');
    expect(review()).toBeUndefined();
    await repo.reviewProgress('sum', DEMO_USER_ID, 'reviewed');
    await repo.reopenProblem('sum');
    expect(review()).toBeUndefined();
  });

  it('gera um novo código de convite e o anterior deixa de valer', async () => {
    store.update((s) => ({ ...s, role: 'teacher' }));
    const { id, code } = await repo.createClassroom('Turma C', '2026.2');
    expect(await rejection(repo.rotateInvite(FICTITIOUS_CLASS.id))).toBe('owner_required');
    const next = await repo.rotateInvite(id);
    expect(next).toMatch(/^[0-9A-F]{8}$/);
    expect(next).not.toBe(code);
    store.update((s) => ({ ...s, role: 'student' }));
    expect(await rejection(repo.rotateInvite(id))).toBe('teacher_required');
    expect(await rejection(repo.joinClassroom(code))).toBe('invalid_invite');
    expect(await repo.joinClassroom(next)).toBe(id);
  });

  it('cria, edita e filtra listas de exercícios por papel na demonstração', async () => {
    expect(
      await rejection(
        repo.saveProblemList({
          classroomId: 'demo-class',
          title: 'Lista 01',
          description: '',
          published: true,
          problemIds: ['sum'],
        }),
      ),
    ).toBe('teacher_required');

    store.update((s) => ({ ...s, role: 'teacher' }));
    const draftId = await repo.saveProblemList({
      classroomId: 'demo-class',
      title: 'Lista rascunho',
      description: 'Ainda em revisão',
      published: false,
      problemIds: ['sum', 'parity'],
    });
    const pubId = await repo.saveProblemList({
      classroomId: 'demo-class',
      title: 'Lista 01',
      description: 'Fundamentos',
      published: true,
      problemIds: ['sum'],
    });
    expect(await repo.listProblemLists()).toHaveLength(2);

    await repo.saveProblemList({
      id: pubId,
      classroomId: 'demo-class',
      title: 'Lista 01 revisada',
      description: 'Fundamentos',
      published: true,
      problemIds: ['sum', 'maximum'],
    });

    store.update((s) => ({ ...s, role: 'student' }));
    const studentLists = await repo.listProblemLists();
    expect(studentLists.map((l) => l.id)).toEqual([pubId]);
    expect(studentLists[0].title).toBe('Lista 01 revisada');
    expect(studentLists[0].problemIds).toEqual(['sum', 'maximum']);
    expect(draftId).not.toBe(pubId);
  });

  it('aula completa: cria, edita, recusa desafio de outra turma e exclui', async () => {
    const lesson = {
      classroomId: 'demo-class',
      moduleId: 'foundations',
      title: '  Somando  ',
      content: '## Ideia\nSome.',
      scheduledFor: '2026-12-10',
      objectives: ['Ler dois inteiros', '  '],
      codeExample: 'print(1 + 2)',
      problemIds: ['sum', 'parity'],
      labId: 'binary',
      materials: [{ label: ' Slides ', url: 'https://example.org/slides' }],
    };
    expect(await rejection(repo.saveLesson(lesson))).toBe('teacher_required');
    store.update((s) => ({ ...s, role: 'teacher' }));
    const id = await repo.saveLesson(lesson);
    expect((await repo.listLessons())[0]).toEqual({
      ...lesson,
      id,
      title: 'Somando',
      objectives: ['Ler dois inteiros'],
      materials: [{ label: 'Slides', url: 'https://example.org/slides' }],
    });
    const { id: other } = await repo.createClassroom('Outra', '2026.2');
    for (const bad of [
      { problemIds: ['sum'], classroomId: other },
      { materials: [{ label: 'Truque', url: 'javascript:alert(1)' }] },
      { objectives: ['1', '2', '3', '4', '5', '6', '7'] },
      { scheduledFor: '2026-02-31' },
      { title: '   ' },
    ])
      expect(await rejection(repo.saveLesson({ ...lesson, ...bad }))).toBe('invalid_lesson');
    expect(await rejection(repo.saveLesson({ ...lesson, id, classroomId: other }))).toBe(
      'invalid_lesson',
    );
    expect(await rejection(repo.saveLesson({ ...lesson, id: 'nao-existe' }))).toBe(
      'owner_required',
    );
    await repo.saveLesson({ ...lesson, id, title: 'Somando, revisada', materials: [] });
    const [edited] = await repo.listLessons();
    expect(edited).toMatchObject({ id, title: 'Somando, revisada', materials: [] });
    // Lessons saved before the Entrega 5 have only the original fields.
    expect(
      await repo.publishLesson({
        classroomId: 'demo-class',
        moduleId: 'loops',
        title: 'Antiga',
        content: 'Texto',
      }),
    ).toEqual(expect.any(String));
    await repo.deleteLesson(id);
    expect((await repo.listLessons()).map((l) => l.title)).toEqual(['Antiga']);
    expect(await rejection(repo.deleteLesson(id))).toBe('owner_required');
  });
});
