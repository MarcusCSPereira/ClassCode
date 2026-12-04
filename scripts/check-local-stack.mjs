/** Integration test for the local Docker stack using only the repository's fictitious seed. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const env = Object.fromEntries(
  readFileSync(new URL('../.env.docker.local', import.meta.url), 'utf8')
    .split('\n')
    .filter((line) => line.includes('='))
    .map((line) => {
      const separator = line.indexOf('=');
      return [line.slice(0, separator), line.slice(separator + 1)];
    }),
);
const url = env.VITE_SUPABASE_URL;
assert.equal(new URL(url).hostname, '127.0.0.1', 'Este teste só pode usar o banco local.');
const headers = { 'Content-Type': 'application/json', apikey: env.VITE_SUPABASE_PUBLISHABLE_KEY };
async function login(email) {
  const response = await fetch(`${url}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ email, password: 'ClassCode@2026' }),
    signal: AbortSignal.timeout(15_000),
  });
  assert.equal(response.status, 200, `Login da conta fictícia ${email}`);
  const body = await response.json();
  assert.ok(body.access_token, 'Login deve gerar uma sessão real.');
  return { ...headers, Authorization: `Bearer ${body.access_token}` };
}
async function rpc(session, name, body = {}) {
  const response = await fetch(`${url}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: session,
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
  assert.equal(response.status, 200, `RPC ${name}`);
  return response.json();
}

const teacher = await login('mariana.costa@classcode.edu.br');
const student = await login('ana.lima@aluno.classcode.edu.br');
const otherTeacher = await login('ricardo.almeida@classcode.edu.br');
assert.equal((await rpc(teacher, 'my_profile')).role, 'teacher');
assert.equal((await rpc(student, 'my_profile')).role, 'student');
assert.equal((await rpc(teacher, 'list_classrooms')).length, 2);
const studentProblems = await rpc(student, 'list_problems');
assert.ok(studentProblems.length > 0);
assert.ok(studentProblems.every((problem) => problem.status === 'published'));
assert.ok(
  !studentProblems.some((problem) => problem.id === '30000000-0000-4000-8000-000000000005'),
);
assert.ok((await rpc(student, 'list_lessons')).length > 0);
assert.ok((await rpc(student, 'list_problem_lists')).length > 0);
await rpc(teacher, 'classroom_activity', { cid: '20000000-0000-4000-8000-000000000001' });
for (const session of [student, otherTeacher]) {
  const denied = await fetch(`${url}/rest/v1/rpc/classroom_activity`, {
    method: 'POST',
    headers: session,
    body: JSON.stringify({ cid: '20000000-0000-4000-8000-000000000001' }),
  });
  assert.equal(denied.status, 403, 'Acompanhamento deve ser restrito ao professor responsável.');
}
console.log(
  'OK: sessões reais, perfis, turmas, questões, aulas, listas e restrição de acompanhamento.',
);

const labPayload = {
  classroomId: '20000000-0000-4000-8000-000000000001',
  moduleId: 'search',
  title: 'Teste local — busca com repetidos',
  algorithmId: 'binary',
  values: [-3, 2, 2, 9],
  target: 2,
  summary: 'Compare os intervalos.',
  predictionPrompt: 'Qual metade será descartada?',
  explanationPrompt: 'O que garante que o alvo permanece no intervalo?',
  problemId: '30000000-0000-4000-8000-000000000001',
};
const labId = await rpc(teacher, 'save_lab_experiment', { payload: labPayload });
let labLessonId;
try {
  assert.ok((await rpc(student, 'list_lab_experiments')).some((l) => l.id === labId));
  assert.ok(!(await rpc(otherTeacher, 'list_lab_experiments')).some((l) => l.id === labId));
  for (const session of [student, otherTeacher]) {
    const denied = await fetch(`${url}/rest/v1/rpc/save_lab_experiment`, {
      method: 'POST',
      headers: session,
      body: JSON.stringify({ payload: { ...labPayload, id: labId } }),
    });
    assert.equal(denied.status, 403, 'Somente o professor responsável pode salvar o laboratório.');
  }
  await rpc(teacher, 'save_lab_experiment', {
    payload: { ...labPayload, id: labId, title: 'Teste local — busca revisada' },
  });
  assert.ok(
    (await rpc(student, 'list_lab_experiments')).some(
      (l) => l.id === labId && l.title.endsWith('revisada'),
    ),
  );
  labLessonId = await rpc(teacher, 'save_lesson', {
    payload: {
      classroomId: labPayload.classroomId,
      moduleId: 'search',
      title: 'Teste local — aula com laboratório',
      content: 'Observe os intervalos.',
      labId,
    },
  });
  assert.ok(
    (await rpc(student, 'list_lessons')).some((l) => l.id === labLessonId && l.labId === labId),
  );
} finally {
  const removed = await fetch(`${url}/rest/v1/rpc/delete_lab_experiment`, {
    method: 'POST',
    headers: teacher,
    body: JSON.stringify({ lid: labId }),
  });
  assert.ok(removed.ok, 'Excluir laboratório temporário.');
  if (labLessonId) {
    assert.ok((await rpc(student, 'list_lessons')).some((l) => l.id === labLessonId && !l.labId));
    const removedLesson = await fetch(`${url}/rest/v1/rpc/delete_lesson`, {
      method: 'POST',
      headers: teacher,
      body: JSON.stringify({ lid: labLessonId }),
    });
    assert.ok(removedLesson.ok, 'Excluir aula temporária.');
  }
}
console.log(
  'OK: laboratório real criado, editado, lido pelo aluno, associado à aula e excluído; escrita por aluno/outro professor recusada.',
);

const judged = await fetch(`${url}/functions/v1/judge-submit`, {
  method: 'POST',
  headers: student,
  body: JSON.stringify({
    problemId: '30000000-0000-4000-8000-000000000001',
    language: 'python',
    sourceCode: 'm = int(input())\nprint(m // 60, m % 60)',
    idempotencyKey: crypto.randomUUID(),
  }),
  signal: AbortSignal.timeout(75_000),
});
assert.equal(judged.status, 200, 'Judge deve aceitar a sessão e recuperar os casos no banco.');
const result = await judged.json();
assert.equal(result.verdict, 'accepted', `Judge: ${result.verdict}; ${result.stderr || ''}`);
assert.equal(result.passedCases, result.totalCases);
assert.ok(result.totalCases >= 4);
console.log(
  `OK: função do judge autenticada, casos do banco e execução real (${result.passedCases}/${result.totalCases}).`,
);

const anonymous = await fetch(`${url}/functions/v1/judge-submit`, {
  method: 'POST',
  headers,
  body: JSON.stringify({
    problemId: '30000000-0000-4000-8000-000000000001',
    language: 'python',
    sourceCode: 'print(1)',
  }),
});
assert.equal(anonymous.status, 401, 'Judge não pode executar sem sessão.');
console.log('OK: execução anônima recusada.');
