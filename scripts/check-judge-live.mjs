/** Opt-in smoke test: requires npm run apresentacao and a reachable Judge0 service. */
import assert from 'node:assert/strict';

const baseUrl = process.env.CLASSCODE_TEST_URL || 'http://127.0.0.1:4173';
const checks = [
  ['Python: soma correta', 'python', 'print(sum(map(int, input().split())))', 'accepted', 4],
  [
    'C++17: soma correta',
    'cpp',
    '#include <iostream>\nint main(){long long a,b;std::cin>>a>>b;std::cout<<a+b<<"\\n";}',
    'accepted',
    4,
  ],
  [
    'Java: soma correta',
    'java',
    'import java.util.Scanner; public class Main { public static void main(String[] args){ Scanner s=new Scanner(System.in); System.out.println(s.nextLong()+s.nextLong()); }}',
    'accepted',
    4,
  ],
  ['Resposta incorreta no caso oculto', 'python', 'print(20)', 'wrong_answer', 1],
  ['Erro de compilação', 'cpp', 'int main( {', 'compile_error', 0],
  ['Erro durante a execução', 'python', 'print(1/0)', 'runtime_error', 0],
  ['Limite de tempo do programa', 'python', 'while True: pass', 'time_limit', 0],
];

for (const [label, language, sourceCode, verdict, passedCases] of checks) {
  const response = await fetch(new URL('/api/judge/submit', baseUrl), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      problemId: 'sum',
      language,
      sourceCode,
      idempotencyKey: crypto.randomUUID(),
    }),
    signal: AbortSignal.timeout(80_000),
  });
  assert.equal(response.status, 200, `${label}: HTTP ${response.status}`);
  const result = await response.json();
  assert.equal(result.verdict, verdict, `${label}: ${JSON.stringify(result)}`);
  assert.equal(result.passedCases, passedCases, label);
  assert.equal(result.totalCases, 4, label);
  console.log(`OK ${label}: ${verdict}, ${passedCases}/4`);
}
console.log('Execução real aprovada nas três linguagens e nos quatro cenários de erro.');
