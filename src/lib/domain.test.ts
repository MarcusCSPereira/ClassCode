import { describe, expect, it } from 'vitest';
import {
  attemptClock,
  lessonHighlights,
  normalizeLesson,
  validateLesson,
  belongsToClassroom,
  clockText,
  durationText,
  initialState,
  isPublished,
  MAX_HIDDEN_TESTS,
  normalizeClassCode,
  remainingHintSeconds,
  safeExternalUrl,
  slug,
  validateProblem,
  visibleProblems,
} from './domain';
import { modules, problems } from './catalog';
import { binaryFrames, bubbleFrames } from './algorithms';

describe('dicas temporizadas', () => {
  const hint = { afterSeconds: 180, text: 'Uma direção' };
  it('bloqueia antes do limite e libera exatamente em 3 minutos', () => {
    expect(remainingHintSeconds(hint, 1000, 180999)).toBe(1);
    expect(remainingHintSeconds(hint, 1000, 181000)).toBe(0);
    expect(remainingHintSeconds(hint, 1000, 900000)).toBe(0);
  });
  it('não libera sem uma tentativa iniciada nem por relógio retrocedido', () => {
    expect(remainingHintSeconds(hint, undefined, 900000)).toBe(180);
    expect(remainingHintSeconds(hint, 10000, 100)).toBe(180);
  });
});
describe('contrato de conteúdo', () => {
  it('todo desafio tem o padrão pedagógico e três dicas em ordem', () => {
    for (const problem of problems) {
      expect(validateProblem(problem)).toBeNull();
      expect(problem.hints.map((h) => h.afterSeconds)).toEqual([180, 420, 720]);
      expect(modules.some((m) => m.id === problem.moduleId)).toBe(true);
    }
  });
  it('recusa questão incompleta', () => {
    expect(validateProblem({ ...problems[0], objective: '' })).not.toBeNull();
    expect(validateProblem({ ...problems[0], hints: [] })).not.toBeNull();
  });
  it('restringe links a judges conhecidos e HTTPS', () => {
    expect(safeExternalUrl('https://cses.fi/problemset/task/1068')).toBe(true);
    for (const url of [
      'javascript:alert(1)',
      'https://cses.fi.evil.test',
      'http://codeforces.com',
      'https://example.com',
      'https://codeforces.com@evil.test',
    ])
      expect(safeExternalUrl(url)).toBe(false);
  });
  it('mantém o grafo curricular acíclico', () => {
    const visited = new Set<string>();
    const visiting = new Set<string>();
    function visit(id: string) {
      expect(visiting.has(id)).toBe(false);
      if (visited.has(id)) return;
      visiting.add(id);
      const m = modules.find((m) => m.id === id);
      expect(m).toBeDefined();
      m!.prerequisites.forEach(visit);
      visiting.delete(id);
      visited.add(id);
    }
    modules.forEach((m) => visit(m.id));
  });
});
describe('turmas da demonstração', () => {
  it('normaliza código', () => expect(normalizeClassCode(' class26 ')).toBe('CLASS26'));
  it('atribui o catálogo à turma inicial e questões autorais à turma de origem', () => {
    expect(belongsToClassroom(problems[0], 'demo-class')).toBe(true);
    expect(belongsToClassroom(problems[0], 'outra')).toBe(false);
    expect(belongsToClassroom({ authorClassId: 'outra' }, 'outra')).toBe(true);
    expect(belongsToClassroom({ authorClassId: 'outra' }, 'demo-class')).toBe(false);
  });
  it('gera nomes de arquivo sem acentos nem símbolos', () => {
    expect(slug('Algoritmos e programação I')).toBe('algoritmos-e-programacao-i');
    expect(slug('  Turma B · 2026/2 ')).toBe('turma-b-2026-2');
  });
  it('só lista conteúdo de turmas participantes para aluno', () => {
    const state = initialState();
    state.customProblems = [{ ...problems[0], id: 'custom', authorClassId: 'another-class' }];
    expect(visibleProblems(problems, state)).toHaveLength(problems.length);
    state.joinedClassIds.push('another-class');
    expect(visibleProblems(problems, state)).toHaveLength(problems.length + 1);
    state.joinedClassIds = [];
    state.role = 'teacher';
    expect(visibleProblems(problems, state)).toHaveLength(problems.length + 1);
  });
  it('rascunhos e arquivadas aparecem só para o professor', () => {
    const state = initialState();
    state.customProblems = (['draft', 'archived', 'published'] as const).map((status) => ({
      ...problems[0],
      id: status,
      status,
      authorClassId: 'demo-class',
    }));
    expect(visibleProblems(problems, state).map((p) => p.id)).toContain('published');
    expect(visibleProblems(problems, state)).toHaveLength(problems.length + 1);
    state.role = 'teacher';
    expect(visibleProblems(problems, state)).toHaveLength(problems.length + 3);
    expect(isPublished({})).toBe(true);
    expect(isPublished({ status: 'draft' })).toBe(false);
  });
  it('recusa casos ocultos sem saída esperada ou em excesso', () => {
    const tests = (n: number) =>
      Array.from({ length: n }, () => ({ stdin: '1', expectedOutput: '1' }));
    expect(validateProblem({ ...problems[0], tests: tests(MAX_HIDDEN_TESTS) })).toBeNull();
    expect(validateProblem({ ...problems[0], tests: tests(MAX_HIDDEN_TESTS + 1) })).toContain(
      'no máximo',
    );
    expect(
      validateProblem({ ...problems[0], tests: [{ stdin: '1', expectedOutput: ' ' }] }),
    ).toContain('saída esperada');
  });
});
describe('visualização algorítmica', () => {
  it('busca binária encontra início, meio e fim e trata ausência', () => {
    const values = [2, 5, 8, 13, 19, 24, 31];
    for (const target of values)
      expect(binaryFrames(values, target).at(-1)?.found).toBe(values.indexOf(target));
    for (const target of [-1, 7, 50]) {
      const last = binaryFrames(values, target).at(-1)!;
      expect(last.found).toBeUndefined();
      expect(last.message).toContain('-1');
    }
    expect(binaryFrames([], 1).at(-1)?.message).toContain('-1');
  });
  it('bubble sort ordena sem alterar a entrada e preserva cada passo', () => {
    const input = [5, 1, 3, 1];
    const frames = bubbleFrames(input);
    expect(frames.at(-1)?.values).toEqual([1, 1, 3, 5]);
    expect(input).toEqual([5, 1, 3, 1]);
    expect(frames[0].values).toEqual(input);
    expect(bubbleFrames([]).at(-1)?.values).toEqual([]);
  });
});

describe('cronômetro do desafio', () => {
  const start = Date.parse('2026-12-03T10:00:00Z');
  const at = (seconds: number) => start + seconds * 1000;
  it('formata o relógio e a duração', () => {
    expect(clockText(0)).toBe('00:00');
    expect(clockText(754)).toBe('12:34');
    expect(clockText(3 * 3600 + 5 * 60 + 9)).toBe('3:05:09');
    expect(durationText(30)).toBe('menos de 1 min');
    expect(durationText(25 * 60)).toBe('25 min');
    expect(durationText(2 * 3600)).toBe('2 h');
    expect(durationText(2 * 3600 + 5 * 60)).toBe('2 h 5 min');
    expect(durationText(86_400)).toBe('1 dia');
    expect(durationText(3 * 86_400 + 7)).toBe('3 dias');
  });
  it('corre desde a abertura e para na conclusão', () => {
    expect(attemptClock(undefined, undefined, at(10))).toEqual({ label: '00:00', running: false });
    expect(attemptClock(start, undefined, at(75))).toEqual({ label: '01:15', running: true });
    const done = attemptClock(start, at(25 * 60), at(9 * 86_400));
    expect(done).toEqual({ label: 'Concluído em 25 min', running: false });
    // The same completion reads the same no matter how much later the page opens.
    expect(attemptClock(start, at(25 * 60), at(30 * 86_400))).toEqual(done);
  });
  it('depois de um dia aberto mostra dias em vez de crescer sem fim', () => {
    expect(attemptClock(start, undefined, at(23 * 3600)).label).toBe('23:00:00');
    expect(attemptClock(start, undefined, at(2 * 86_400 + 60))).toEqual({
      label: 'Aberto há 2 dias',
      running: true,
    });
  });
});

describe('aula completa', () => {
  const base = { classroomId: 'c', moduleId: 'foundations', title: 'Aula', content: 'Texto' };
  it('normaliza e valida os campos novos', () => {
    const lesson = normalizeLesson({
      ...base,
      title: ' Aula ',
      objectives: [' Ler ', ''],
      materials: [
        { label: ' ', url: ' ' },
        { label: 'Slides', url: 'https://example.org' },
      ],
      codeExample: '  ',
      scheduledFor: '',
    });
    expect(lesson).toMatchObject({
      title: 'Aula',
      objectives: ['Ler'],
      materials: [{ label: 'Slides', url: 'https://example.org' }],
      problemIds: [],
    });
    expect(lesson.codeExample).toBeUndefined();
    expect(lesson.scheduledFor).toBeUndefined();
    expect(validateLesson(lesson)).toBeNull();
    expect(validateLesson({ ...lesson, scheduledFor: '2026-02-31' })).toMatch(/data/);
    expect(validateLesson({ ...lesson, materials: [{ label: 'x', url: 'ftp://a' }] })).toMatch(
      /https/,
    );
    expect(validateLesson({ ...lesson, problemIds: ['a', 'a'] })).toMatch(/desafios/);
    expect(validateLesson({ ...lesson, labId: 'Com Espaço' })).toMatch(/laboratório/);
  });
  it('resume o que a aula traz', () => {
    expect(lessonHighlights(base)).toEqual([]);
    expect(
      lessonHighlights({
        ...base,
        scheduledFor: '2026-12-10',
        problemIds: ['a'],
        labId: 'binary',
        materials: [
          { label: 'a', url: 'https://a.org' },
          { label: 'b', url: 'https://b.org' },
        ],
      }),
    ).toEqual(['aula de 10/12', '1 desafio', 'laboratório', '2 materiais']);
  });
});
