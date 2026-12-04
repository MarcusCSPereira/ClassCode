import { describe, expect, it, vi } from 'vitest';
import {
  JUDGE0_LANGUAGE_IDS,
  mapJudge0Status,
  runJudge0,
  type TestCase,
} from '../../supabase/functions/_shared/judge0.ts';
import {
  handleJudgeRequest,
  parseJudgeRequest,
} from '../../supabase/functions/_shared/judgeHandler.ts';
import { problems } from '../lib/catalog';
import { CATALOG_TEST_CASES, demoJudgeCases } from './demoJudgeCases';
import seed from '../../supabase/seed.sql?raw';

const encode = (text: string) =>
  btoa(Array.from(new TextEncoder().encode(text), (byte) => String.fromCharCode(byte)).join(''));
const judge0Response = (body: Record<string, unknown>) =>
  new Response(
    JSON.stringify(
      Object.fromEntries(
        Object.entries(body).map(([key, value]) => [
          key,
          ['stdout', 'stderr', 'compile_output'].includes(key) && typeof value === 'string'
            ? encode(value)
            : value,
        ]),
      ),
    ),
    {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    },
  );
const valid = {
  problemId: 'sum',
  language: 'python',
  sourceCode: 'print(20)',
  idempotencyKey: 'k1',
};

describe('casos de teste da trilha', () => {
  it('cobrem os 7 desafios do catálogo com o exemplo público primeiro', () => {
    for (const problem of problems) {
      const cases = CATALOG_TEST_CASES[problem.id];
      expect(cases, `casos ausentes para ${problem.id}`).toBeDefined();
      expect(cases.length).toBeGreaterThanOrEqual(3);
      expect(cases[0]).toMatchObject({
        stdin: `${problem.exampleInput}\n`,
        expectedOutput: `${problem.exampleOutput}\n`,
        isExample: true,
      });
      expect(cases.slice(1).every((c) => !c.isExample)).toBe(true);
    }
  });

  it('são os mesmos no seed do banco (modo remoto)', () => {
    const unescape = (s: string) => s.replace(/\\n/g, '\n').replace(/''/g, "'");
    const rows = [
      ...seed.matchAll(
        /\('(\w+)',(\d+),E'((?:[^'\\]|\\.|'')*)',E'((?:[^'\\]|\\.|'')*)',(true|false)\)/g,
      ),
    ];
    const fromSeed: Record<string, TestCase[]> = {};
    for (const [, key, ordinal, stdin, expected, example] of rows) {
      (fromSeed[key] ??= [])[Number(ordinal) - 1] = {
        stdin: unescape(stdin),
        expectedOutput: unescape(expected),
        ...(example === 'true' && { isExample: true }),
      };
    }
    expect(fromSeed).toEqual(CATALOG_TEST_CASES);
  });

  it('na demo, desafios do catálogo ignoram casos enviados pelo navegador', async () => {
    const forged = [{ stdin: '1', expectedOutput: '1' }];
    expect(await demoJudgeCases('sum', null, forged)).toBe(CATALOG_TEST_CASES.sum);
    expect(await demoJudgeCases('questao-local', null, forged)).toBe(forged);
    expect(await demoJudgeCases('questao-local', null)).toEqual([]);
  });
});

describe('execução no Judge0', () => {
  it('roda todos os casos e retorna accepted', async () => {
    const calls: Record<string, unknown>[] = [];
    const fetchFn = vi.fn(async (_url: RequestInfo | URL, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
      calls.push(body);
      return judge0Response({
        stdout: atob(String(body.expected_output)),
        time: '0.024',
        memory: 4096,
        status: { id: 3 },
      });
    }) as unknown as typeof fetch;
    const result = await runJudge0(
      { id: 's1', language: 'python', sourceCode: 'print(1)' },
      CATALOG_TEST_CASES.sum,
      { baseUrl: 'https://judge0.test/', fetchFn },
    );
    expect(calls).toHaveLength(4);
    expect(calls[0]).toMatchObject({
      language_id: JUDGE0_LANGUAGE_IDS.python,
      stdin: btoa('12 8\n'),
      expected_output: btoa('20\n'),
    });
    expect(result).toMatchObject({
      id: 's1',
      verdict: 'accepted',
      passedCases: 4,
      totalCases: 4,
      timeMs: 24,
      memoryKb: 4096,
      stdout: '20\n',
    });
  });

  it('para no primeiro erro e nunca devolve a saída de um caso oculto', async () => {
    let call = 0;
    const fetchFn = vi.fn(async () =>
      ++call === 1
        ? judge0Response({ stdout: '20\n', status: { id: 3 } })
        : judge0Response({
            stdout: 'saida-secreta\n',
            stderr: 'entrada-secreta',
            status: { id: 11 },
          }),
    ) as unknown as typeof fetch;
    const result = await runJudge0(
      { id: 's2', language: 'cpp', sourceCode: 'int main(){}' },
      CATALOG_TEST_CASES.sum,
      { fetchFn },
    );
    expect(result).toMatchObject({ verdict: 'runtime_error', passedCases: 1, stdout: '20\n' });
    expect(JSON.stringify(result)).not.toContain('saida-secreta');
    expect(JSON.stringify(result)).not.toContain('entrada-secreta');
  });

  it('consulta pelo token quando o Judge0 enfileira', async () => {
    const fetchFn = vi.fn(async (url: RequestInfo | URL) =>
      String(url).includes('/submissions?')
        ? judge0Response({ token: 't1', status: { id: 1 } })
        : judge0Response({ token: 't1', stdout: '42\n', status: { id: 3 } }),
    ) as unknown as typeof fetch;
    const result = await runJudge0(
      { id: 's3', language: 'java', sourceCode: 'class Main {}' },
      [{ stdin: '21', expectedOutput: '42', isExample: true }],
      { fetchFn },
    );
    expect(result).toMatchObject({ verdict: 'accepted', passedCases: 1 });
  });

  it('acompanha resposta só com token e mantém o token entre consultas', async () => {
    const fetchFn = vi
      .fn()
      .mockResolvedValueOnce(judge0Response({ token: 'token-only' }))
      .mockResolvedValueOnce(judge0Response({ status: { id: 2 } }))
      .mockResolvedValueOnce(judge0Response({ status: { id: 3 }, stdout: '42\n' }));
    const result = await runJudge0(
      { id: 'async', language: 'python', sourceCode: 'print(42)' },
      [{ stdin: '', expectedOutput: '42', isExample: true }],
      { fetchFn, pollIntervalMs: 1 },
    );
    expect(result).toMatchObject({ verdict: 'accepted', passedCases: 1, stdout: '42\n' });
    expect(fetchFn.mock.calls[0][0]).toContain('wait=false');
    expect(fetchFn.mock.calls.slice(1).map(([url]) => url)).toEqual([
      'https://ce.judge0.com/submissions/token-only?base64_encoded=true',
      'https://ce.judge0.com/submissions/token-only?base64_encoded=true',
    ]);
  });

  it('encerra fila demorada sem apresentar um veredito inconclusivo como final', async () => {
    const result = await runJudge0(
      { id: 'queue', language: 'python', sourceCode: 'print(42)' },
      [{ stdin: '', expectedOutput: '42' }],
      {
        fetchFn: vi.fn(async () => judge0Response({ token: 't', status: { id: 1 } })),
        pollIntervalMs: 1,
        executionTimeoutMs: 20,
      },
    );
    expect(result.verdict).toBe('internal_error');
    expect(result.stderr).toContain('não indica erro na sua solução');
  });

  it('interrompe conexão sem resposta e informa falha do serviço', async () => {
    let signal: AbortSignal | undefined;
    const result = await runJudge0(
      { id: 'timeout', language: 'python', sourceCode: 'print(42)' },
      [{ stdin: '', expectedOutput: '42' }],
      {
        fetchFn: vi.fn((_url, init) => {
          signal = init?.signal ?? undefined;
          return new Promise<Response>(() => {});
        }),
        requestTimeoutMs: 10,
      },
    );
    expect(signal?.aborted).toBe(true);
    expect(result).toMatchObject({ verdict: 'internal_error', passedCases: 0 });
    expect(result.stderr).toContain('demorou demais');
  });

  it('preserva acentos no código e interpreta diagnóstico com bytes inválidos em UTF-8', async () => {
    const fetchFn = vi.fn(
      async () =>
        new Response(
          JSON.stringify({
            status: { id: 6 },
            compile_output: btoa('main.cpp: erro ' + String.fromCharCode(0xfe)),
          }),
        ),
    );
    const sourceCode = '// solução com acentuação\nint main( {';
    const result = await runJudge0(
      { id: 'compile', language: 'cpp', sourceCode },
      [{ stdin: '', expectedOutput: '42', isExample: true }],
      { fetchFn },
    );
    const [, init] = fetchFn.mock.calls[0] as unknown as [string, RequestInit];
    const sent = JSON.parse(String(init.body));
    expect(sent.source_code).toBe(encode(sourceCode));
    expect(result).toMatchObject({ verdict: 'compile_error', compileOutput: 'main.cpp: erro �' });
  });

  it.each([429, 503])('explica indisponibilidade durante a consulta (%s)', async (status) => {
    const fetchFn = vi
      .fn()
      .mockResolvedValueOnce(judge0Response({ token: 't' }))
      .mockResolvedValueOnce(new Response('{}', { status }));
    const result = await runJudge0(
      { id: 'busy', language: 'python', sourceCode: 'print(42)' },
      [{ stdin: '', expectedOutput: '42' }],
      { fetchFn, pollIntervalMs: 1 },
    );
    expect(result.verdict).toBe('internal_error');
    expect(result.stderr).toContain('ocupado');
  });

  it.each([null, {}, { status: { id: 99 } }, { status: { id: 1 } }])(
    'rejeita resposta inválida sem falhar fora do tratador: %j',
    async (body) => {
      const result = await runJudge0(
        { id: 'invalid', language: 'python', sourceCode: 'print(42)' },
        [{ stdin: '', expectedOutput: '42' }],
        { fetchFn: vi.fn(async () => new Response(JSON.stringify(body))) },
      );
      expect(result.verdict).toBe('internal_error');
      expect(result.stderr).toContain('resposta inválida');
    },
  );

  it('mapeia os status do Judge0', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 11, 13].map((id) => mapJudge0Status(id))).toEqual([
      'queued',
      'running',
      'accepted',
      'wrong_answer',
      'time_limit',
      'compile_error',
      'runtime_error',
      'runtime_error',
      'internal_error',
    ]);
    expect(mapJudge0Status(3, 200000, 128000)).toBe('memory_limit');
  });
});

describe('tratamento da requisição', () => {
  const run = vi.fn(async (submission: { id: string }) => ({
    id: submission.id,
    verdict: 'accepted' as const,
    createdAt: 'agora',
  }));

  it('valida o corpo recebido', () => {
    expect(parseJudgeRequest(valid)).toEqual(valid);
    for (const invalid of [
      null,
      { ...valid, language: 'ruby' },
      { ...valid, sourceCode: '   ' },
      { ...valid, sourceCode: 'x'.repeat(64 * 1024 + 1) },
      { ...valid, problemId: '' },
      { ...valid, tests: 'nada' },
      { ...valid, tests: Array(21).fill({ stdin: '1', expectedOutput: '1' }) },
    ])
      expect(parseJudgeRequest(invalid)).toBeNull();
  });

  it('exige sessão quando a publicação autentica', async () => {
    const deps = { authenticate: async () => null, loadCases: async () => [], run };
    expect(await handleJudgeRequest(valid, null, deps)).toEqual({
      status: 401,
      body: { error: 'authentication_required' },
    });
  });

  it('nega quem não pode rodar o desafio e avisa quando faltam casos', async () => {
    const denied = await handleJudgeRequest(valid, 'Bearer t', {
      authenticate: async () => 'aluno',
      loadCases: async () => {
        throw new Error('problem_not_accessible');
      },
      run,
    });
    expect(denied).toEqual({ status: 403, body: { error: 'problem_not_accessible' } });
    const broken = await handleJudgeRequest(valid, null, {
      loadCases: async () => {
        throw new Error('timeout');
      },
      run,
    });
    expect(broken.status).toBe(502);
    expect((await handleJudgeRequest(valid, null, { loadCases: async () => [], run })).status).toBe(
      422,
    );
  });

  it('roda com os casos do servidor e o usuário autenticado', async () => {
    const loadCases = vi.fn(async () => CATALOG_TEST_CASES.sum);
    const response = await handleJudgeRequest(
      { ...valid, tests: [{ stdin: '1', expectedOutput: '1' }] },
      'Bearer t',
      { authenticate: async () => 'aluno-1', loadCases, run },
    );
    expect(response).toMatchObject({ status: 200, body: { id: 'k1', verdict: 'accepted' } });
    expect(loadCases).toHaveBeenCalledWith('sum', 'aluno-1', [
      { stdin: '1', expectedOutput: '1', isExample: false },
    ]);
    expect(run).toHaveBeenLastCalledWith(
      { id: 'k1', language: 'python', sourceCode: 'print(20)' },
      CATALOG_TEST_CASES.sum,
      undefined,
    );
  });

  it('responde JSON quando a autenticação ou execução perde a conexão', async () => {
    const authenticate = async () => {
      throw new Error('segredo do servidor');
    };
    expect(
      await handleJudgeRequest(valid, 'Bearer t', {
        authenticate,
        loadCases: async () => CATALOG_TEST_CASES.sum,
      }),
    ).toEqual({ status: 503, body: { error: 'authentication_unavailable' } });
    expect(
      await handleJudgeRequest(valid, null, {
        loadCases: async () => CATALOG_TEST_CASES.sum,
        run: authenticate,
      }),
    ).toEqual({ status: 502, body: { error: 'execution_unavailable' } });
  });
});
