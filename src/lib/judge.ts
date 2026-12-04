/**
 * Browser side of code execution. The browser sends only the source; the server holds the
 * test cases and runs Judge0 (supabase/functions/_shared). See docs/JUDGE-API.md.
 */
import type { Language } from './types';
import type {
  SubmissionResult,
  TestCase,
  Verdict,
} from '../../supabase/functions/_shared/judge0.ts';

export type { SubmissionResult, TestCase, Verdict };

export interface SubmissionRequest {
  problemId: string;
  language: Language;
  sourceCode: string;
  idempotencyKey: string;
  /** Cases of a problem that exists only in the local demo; servers with a database ignore it. */
  tests?: TestCase[];
}
export interface JudgeGateway {
  submit(request: SubmissionRequest, signal?: AbortSignal): Promise<SubmissionResult>;
}

export function verdictLabel(verdict: Verdict): string {
  switch (verdict) {
    case 'queued':
      return 'Na fila';
    case 'running':
      return 'Executando…';
    case 'accepted':
      return 'Aceito (Accepted)';
    case 'wrong_answer':
      return 'Resposta incorreta';
    case 'time_limit':
      return 'Limite de tempo excedido';
    case 'memory_limit':
      return 'Limite de memória excedido';
    case 'compile_error':
      return 'Erro de compilação';
    case 'runtime_error':
      return 'Erro de execução';
    case 'internal_error':
      return 'Não foi possível avaliar';
  }
}

/**
 * Where the browser sends code, or null when this build has no judge (static hosting such
 * as GitHub Pages). `VITE_JUDGE_URL=off` disables it explicitly.
 */
export function resolveJudgeEndpoint({
  configured,
  remote,
  supabaseUrl,
  dev,
}: {
  configured?: string;
  remote: boolean;
  supabaseUrl?: string;
  dev: boolean;
}): string | null {
  const url = configured?.trim();
  if (url === 'off') return null;
  if (url) return url;
  if (remote && supabaseUrl) return `${supabaseUrl.replace(/\/+$/, '')}/functions/v1/judge-submit`;
  return dev ? '/api/judge/submit' : null;
}

const NOT_FOUND =
  'O serviço de execução não está disponível nesta publicação. Avise o responsável pela aplicação.';
const httpMessages: Record<number, string> = {
  400: 'O código enviado é inválido ou grande demais.',
  401: 'Entre novamente para executar o código.',
  403: 'Você não tem acesso aos testes deste desafio.',
  404: NOT_FOUND,
  405: NOT_FOUND,
  422: 'Este desafio ainda não tem casos de teste.',
  429: 'Muitas execuções em pouco tempo. Aguarde um pouco e tente novamente.',
  502: 'Não foi possível obter o resultado da execução. Tente novamente.',
  503: 'O serviço de execução está indisponível no momento. Tente novamente em instantes.',
  504: 'O serviço de execução demorou demais para responder. Tente novamente.',
};

const FINAL_VERDICTS: Verdict[] = [
  'accepted',
  'wrong_answer',
  'time_limit',
  'memory_limit',
  'compile_error',
  'runtime_error',
  'internal_error',
];
function isSubmissionResult(value: unknown): value is SubmissionResult {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const result = value as Record<string, unknown>;
  if (
    typeof result.id !== 'string' ||
    typeof result.createdAt !== 'string' ||
    !FINAL_VERDICTS.includes(result.verdict as Verdict)
  )
    return false;
  for (const key of ['timeMs', 'memoryKb', 'passedCases', 'totalCases']) {
    const number = result[key];
    if (
      number !== undefined &&
      (typeof number !== 'number' || !Number.isFinite(number) || number < 0)
    )
      return false;
  }
  for (const key of ['passedCases', 'totalCases'])
    if (result[key] !== undefined && !Number.isInteger(result[key])) return false;
  if (
    typeof result.passedCases === 'number' &&
    typeof result.totalCases === 'number' &&
    result.passedCases > result.totalCases
  )
    return false;
  return ['stdout', 'stderr', 'compileOutput'].every(
    (key) => result[key] === undefined || typeof result[key] === 'string',
  );
}

export function createHttpJudgeGateway(
  endpoint: string,
  {
    fetchFn = fetch,
    headers,
    timeoutMs = 75_000,
  }: {
    fetchFn?: typeof fetch;
    /** Extra headers per request, such as the Supabase session token. */
    headers?: () => Promise<Record<string, string>>;
    timeoutMs?: number;
  } = {},
): JudgeGateway {
  return {
    async submit(request, signal) {
      const controller = new AbortController();
      let timer: ReturnType<typeof setTimeout> | undefined;
      let onAbort: (() => void) | undefined;
      try {
        return await Promise.race([
          (async () => {
            let response: Response;
            try {
              response = await fetchFn(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', ...(await headers?.()) },
                body: JSON.stringify(request),
                signal: controller.signal,
              });
            } catch {
              if (controller.signal.aborted)
                throw new DOMException('Execução cancelada.', 'AbortError');
              throw new Error(
                'Não foi possível falar com o serviço de execução. Verifique a conexão.',
              );
            }
            if (!response.ok)
              throw new Error(
                httpMessages[response.status] ??
                  'O serviço de execução falhou. Tente novamente em instantes.',
              );
            let result: unknown;
            try {
              result = await response.json();
            } catch {
              throw new Error(
                'O serviço de execução enviou uma resposta inválida. Tente novamente.',
              );
            }
            if (!isSubmissionResult(result))
              throw new Error(
                'O serviço de execução enviou uma resposta inválida. Tente novamente.',
              );
            return result;
          })(),
          new Promise<never>((_, reject) => {
            timer = setTimeout(() => {
              reject(
                new Error(
                  'O serviço de execução demorou demais para responder. Tente novamente; isso não indica erro na sua solução.',
                ),
              );
              controller.abort();
            }, timeoutMs);
            onAbort = () => {
              reject(new DOMException('Execução cancelada.', 'AbortError'));
              controller.abort();
            };
            if (signal?.aborted) onAbort();
            else signal?.addEventListener('abort', onAbort, { once: true });
          }),
        ]);
      } finally {
        clearTimeout(timer);
        if (onAbort) signal?.removeEventListener('abort', onAbort);
      }
    },
  };
}
