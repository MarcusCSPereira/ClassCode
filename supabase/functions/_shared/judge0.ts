/**
 * Judge0 runner shared by the local dev server (vite.config.ts) and the Supabase Edge
 * Function. Server-side only: it receives the test cases, including hidden ones, and never
 * returns their outputs. Keep this file free of imports so Deno can bundle it as is.
 */

export type Language = 'python' | 'java' | 'cpp';
export type Verdict =
  | 'queued'
  | 'running'
  | 'accepted'
  | 'wrong_answer'
  | 'time_limit'
  | 'memory_limit'
  | 'compile_error'
  | 'runtime_error'
  | 'internal_error';

export interface TestCase {
  stdin: string;
  expectedOutput: string;
  /** Public example from the statement; only its stdout may be shown to the student. */
  isExample?: boolean;
}

export interface SubmissionResult {
  id: string;
  verdict: Verdict;
  createdAt: string;
  timeMs?: number;
  memoryKb?: number;
  stdout?: string;
  stderr?: string;
  compileOutput?: string;
  passedCases?: number;
  totalCases?: number;
}

export interface Judge0Config {
  baseUrl?: string;
  apiKey?: string;
  authToken?: string;
  cpuTimeLimitSeconds?: number;
  memoryLimitKb?: number;
  /** Bounds include response reading and all cases, not just the program's CPU time. */
  requestTimeoutMs?: number;
  executionTimeoutMs?: number;
  pollIntervalMs?: number;
  fetchFn?: typeof fetch;
}

/** Standard Judge0 CE language IDs (Python 3, OpenJDK Java, GCC C++17). */
export const JUDGE0_LANGUAGE_IDS: Record<Language, number> = {
  python: 71,
  java: 62,
  cpp: 54,
};

/** Maps Judge0 numeric status IDs to ClassCode Verdict values. */
export function mapJudge0Status(
  statusId: number | undefined,
  memoryKb?: number,
  memoryLimitKb = 128000,
): Verdict {
  if (memoryKb !== undefined && memoryKb > memoryLimitKb) return 'memory_limit';
  switch (statusId) {
    case 1:
      return 'queued';
    case 2:
      return 'running';
    case 3:
      return 'accepted';
    case 4:
      return 'wrong_answer';
    case 5:
      return 'time_limit';
    case 6:
      return 'compile_error';
    case 7:
    case 8:
    case 9:
    case 10:
    case 11:
    case 12:
      return 'runtime_error';
    default:
      return 'internal_error';
  }
}

interface Judge0SubmissionResponse {
  token?: string;
  stdout?: string | null;
  stderr?: string | null;
  compile_output?: string | null;
  message?: string | null;
  time?: string | number | null;
  memory?: number | null;
  status?: {
    id?: number;
    description?: string;
  };
}

function judge0Headers(baseUrl: string, apiKey?: string, authToken?: string): HeadersInit {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (apiKey) {
    headers['X-RapidAPI-Key'] = apiKey;
    try {
      headers['X-RapidAPI-Host'] = new URL(baseUrl).host;
    } catch {
      // An invalid base URL fails on the request itself.
    }
  }
  if (authToken) headers['X-Auth-Token'] = authToken;
  return headers;
}

const withTrailingNewline = (value: string) => (value.endsWith('\n') ? value : `${value}\n`);
const encodeText = (value: string) =>
  btoa(Array.from(new TextEncoder().encode(value), (byte) => String.fromCharCode(byte)).join(''));

function decodeOutput(value: unknown): string | null | undefined {
  if (value === null || value === undefined) return value;
  if (typeof value !== 'string') throw new Error('invalid_response');
  try {
    // Compilers and programs may emit bytes that are not valid UTF-8. Keep the diagnostic
    // readable instead of asking Judge0 to serialize those bytes directly as JSON.
    return new TextDecoder().decode(Uint8Array.from(atob(value), (char) => char.charCodeAt(0)));
  } catch {
    throw new Error('invalid_response');
  }
}

/**
 * Runs the source against every case, stopping at the first failure. Only the stdout of
 * the public example is ever returned, so hidden outputs never reach the browser.
 */
export async function runJudge0(
  submission: { id: string; language: Language; sourceCode: string },
  cases: TestCase[],
  config: Judge0Config = {},
): Promise<SubmissionResult> {
  const baseUrl = (config.baseUrl || 'https://ce.judge0.com').replace(/\/+$/, '');
  const fetchFn = config.fetchFn ?? fetch;
  const cpuTimeLimit = config.cpuTimeLimitSeconds ?? 2.0;
  const memoryLimit = config.memoryLimitKb ?? 128000;
  const languageId = JUDGE0_LANGUAGE_IDS[submission.language];
  const createdAt = new Date().toISOString();
  const base = { id: submission.id, createdAt };
  const deadline = Date.now() + (config.executionTimeoutMs ?? 60_000);

  if (!languageId || !submission.sourceCode?.trim())
    return { ...base, verdict: 'internal_error', stderr: 'Código-fonte ou linguagem inválida.' };
  if (cases.length === 0)
    return {
      ...base,
      verdict: 'internal_error',
      stderr: 'Nenhum caso de teste encontrado para este desafio.',
    };

  const headers = judge0Headers(baseUrl, config.apiKey, config.authToken);
  let maxTimeMs = 0;
  let maxMemoryKb = 0;
  let passedCases = 0;
  let exampleStdout: string | undefined;
  const failure = (message: string): SubmissionResult => ({
    ...base,
    verdict: 'internal_error',
    passedCases,
    totalCases: cases.length,
    stderr: message,
  });

  async function request(url: string, init: RequestInit): Promise<Judge0SubmissionResponse> {
    const remaining = deadline - Date.now();
    if (remaining <= 0) throw new Error('execution_timeout');
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      return await Promise.race([
        (async () => {
          const response = await fetchFn(url, { ...init, signal: controller.signal });
          if (!response.ok) throw new Error(`upstream_${response.status}`);
          const data: unknown = await response.json();
          if (!data || typeof data !== 'object' || Array.isArray(data))
            throw new Error('invalid_response');
          const submission = data as Judge0SubmissionResponse;
          return {
            ...submission,
            stdout: decodeOutput(submission.stdout),
            stderr: decodeOutput(submission.stderr),
            compile_output: decodeOutput(submission.compile_output),
          };
        })(),
        new Promise<never>((_, reject) => {
          timer = setTimeout(
            () => {
              reject(new Error('execution_timeout'));
              controller.abort();
            },
            Math.min(config.requestTimeoutMs ?? 10_000, remaining),
          );
        }),
      ]);
    } finally {
      clearTimeout(timer);
    }
  }

  for (const testCase of cases) {
    let data: Judge0SubmissionResponse;
    try {
      data = await request(`${baseUrl}/submissions?base64_encoded=true&wait=false`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          source_code: encodeText(submission.sourceCode),
          language_id: languageId,
          stdin: encodeText(withTrailingNewline(testCase.stdin)),
          expected_output: encodeText(withTrailingNewline(testCase.expectedOutput)),
          cpu_time_limit: cpuTimeLimit,
          memory_limit: memoryLimit,
        }),
      });
      // A normal asynchronous creation returns only a token, without a status.
      const token = typeof data.token === 'string' && data.token.trim() ? data.token : null;
      while (data.status?.id === undefined || data.status.id === 1 || data.status.id === 2) {
        if (!token) throw new Error('invalid_response');
        const remaining = deadline - Date.now();
        if (remaining <= 0) throw new Error('execution_timeout');
        await new Promise((resolve) =>
          setTimeout(resolve, Math.min(config.pollIntervalMs ?? 300, remaining)),
        );
        data = await request(
          `${baseUrl}/submissions/${encodeURIComponent(token)}?base64_encoded=true`,
          { method: 'GET', headers },
        );
      }
      if (!Number.isInteger(data.status.id) || data.status.id < 3 || data.status.id > 14)
        throw new Error('invalid_response');
    } catch (error) {
      const reason = error instanceof Error ? error.message : '';
      return failure(
        reason === 'execution_timeout'
          ? 'O serviço de execução demorou demais para responder. Tente novamente; isso não indica erro na sua solução.'
          : reason === 'upstream_429' || reason === 'upstream_503'
            ? 'O serviço de execução está ocupado. Aguarde um pouco e tente novamente.'
            : reason === 'upstream_401' || reason === 'upstream_403'
              ? 'O serviço de execução não está autorizado. Avise o responsável pela aplicação.'
              : reason === 'invalid_response' || error instanceof SyntaxError
                ? 'O serviço de execução enviou uma resposta inválida. Tente novamente.'
                : 'Não foi possível obter o resultado da execução. Verifique a conexão e tente novamente.',
      );
    }

    const timeMs =
      data.time !== null && data.time !== undefined
        ? Math.round(Number(data.time) * 1000)
        : undefined;
    const memoryKb = data.memory ?? undefined;
    if (timeMs !== undefined && !Number.isNaN(timeMs)) maxTimeMs = Math.max(maxTimeMs, timeMs);
    if (memoryKb !== undefined) maxMemoryKb = Math.max(maxMemoryKb, memoryKb);
    if (testCase.isExample && data.stdout && exampleStdout === undefined)
      exampleStdout = data.stdout;

    const verdict = mapJudge0Status(data.status?.id, memoryKb, memoryLimit);
    if (verdict === 'internal_error')
      return failure(
        'O serviço não conseguiu avaliar o programa. Tente novamente; sua solução não foi marcada como incorreta.',
      );
    if (verdict !== 'accepted')
      return {
        ...base,
        verdict,
        timeMs: maxTimeMs,
        memoryKb: maxMemoryKb,
        stdout: testCase.isExample ? (data.stdout ?? undefined) : exampleStdout,
        // Programs may echo a hidden input in stderr as well as stdout.
        stderr: testCase.isExample
          ? (data.stderr ?? undefined)
          : verdict === 'runtime_error'
            ? 'O programa falhou em um teste oculto. Confira os limites e os casos especiais do problema.'
            : undefined,
        compileOutput: verdict === 'compile_error' ? (data.compile_output ?? undefined) : undefined,
        passedCases,
        totalCases: cases.length,
      };
    passedCases += 1;
  }

  return {
    ...base,
    verdict: 'accepted',
    timeMs: maxTimeMs,
    memoryKb: maxMemoryKb,
    stdout: exampleStdout,
    passedCases,
    totalCases: cases.length,
  };
}
