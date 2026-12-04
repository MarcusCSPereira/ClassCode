import { test, expect, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
async function nav(page: Page, name: string | RegExp) {
  const menu = page.getByRole('button', { name: 'Abrir navegação' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('button', { name, exact: true }).click();
}
test('aluno salva rascunhos por linguagem e declara conclusão com reflexão', async ({ page }) => {
  await page.goto('/#problem/sum');
  await expect(page.getByRole('heading', { name: 'O primeiro de muitos' })).toBeVisible();
  const code = page.getByLabel('Editor de código');
  await code.fill('print(sum(map(int, input().split())))');
  await page.getByLabel('Linguagem', { exact: true }).selectOption('java');
  await expect(code).toContainText(/public class Main/);
  await page.getByLabel('Linguagem', { exact: true }).selectOption('python');
  await expect(code).toContainText('print(sum(map(int, input().split())))');
  await page.reload();
  await expect(code).toContainText('print(sum(map(int, input().split())))');
  await page.getByRole('button', { name: 'Dicas progressivas' }).click();
  await expect(page.getByRole('button', { name: 'Libera após 3 min' })).toBeDisabled();
  await page.getByRole('button', { name: 'Registrar conclusão', exact: true }).click();
  await page
    .getByLabel('Link da submissão ou reflexão sobre a solução')
    .fill('Li os dois números e somei. Testei também o caso 0 0.');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Salvar conclusão declarada' }).click();
  await expect(
    page.getByRole('button', { name: 'Conclusão declarada · ver registro' }),
  ).toBeVisible();
});
test('professor publica aula e desafio para a turma e aluno acessa após matrícula', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Alterar perfil da demonstração' }).click();
  await page.getByLabel('Como podemos chamar você?').fill('Prof. Ana');
  await page.getByRole('combobox', { name: 'Perspectiva', exact: true }).selectOption('teacher');
  await page.getByRole('button', { name: 'Acessar demonstração' }).click();
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Painel do professor' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Minha trilha', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Criar uma turma', exact: false }).click();
  await page.getByLabel('Nome da turma').fill('Algoritmos · Turma B');
  await page.getByRole('button', { name: 'Criar turma', exact: true }).last().click();
  const card = page.locator('.classroom-card').filter({ hasText: 'Algoritmos · Turma B' });
  const inviteCode = await card.locator('.class-code strong').innerText();
  await nav(page, 'Painel do professor');
  await page.getByRole('button', { name: 'Nova aula', exact: true }).click();
  await page.getByLabel('Título da aula').fill('Somando dois números');
  await page
    .getByRole('combobox', { name: 'Turma', exact: true })
    .selectOption({ label: 'Algoritmos · Turma B' });
  await page.getByLabel('Conteúdo da aula').fill('Leia dois valores.\n\nExiba a soma dos valores.');
  await page.getByRole('button', { name: 'Publicar aula', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Aulas e desafios' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Somando dois números/ })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: /Somando dois números/ })).toBeVisible();
  await page.getByRole('button', { name: 'Criar desafio', exact: true }).click();
  await page.getByLabel('Título', { exact: true }).fill('Soma da turma B');
  await page
    .getByRole('combobox', { name: 'Turma', exact: true })
    .selectOption({ label: 'Algoritmos · Turma B' });
  for (const label of [
    'Objetivo de aprendizagem',
    'Enunciado',
    'Entrada',
    'Saída',
    'Restrições',
    'Exemplo de entrada',
    'Exemplo de saída',
  ])
    await page.getByLabel(label, { exact: true }).fill('Conteúdo de teste');
  for (const text of ['Dica 1:', 'Dica 2:', 'Dica 3:'])
    await page.getByLabel(text, { exact: false }).fill('Pense em somar os valores.');
  await expect(page.getByLabel('Liberar dica 1 após (min)')).toHaveValue('3');
  await page.getByLabel('Liberar dica 1 após (min)').fill('0');
  await page.getByLabel('Liberar dica 2 após (min)').fill('1');
  // New problems start as drafts; publishing goes through validation (CC-24).
  await page.getByRole('button', { name: 'Salvar e validar' }).click();
  await page.getByRole('button', { name: 'Publicar sem validar' }).click();
  await page.getByRole('button', { name: 'Abrir Soma da turma B' }).click();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Soma da turma B', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Alterar perfil da demonstração' }).click();
  await page.getByRole('combobox', { name: 'Perspectiva', exact: true }).selectOption('student');
  await page.getByRole('button', { name: 'Acessar demonstração' }).click();
  await nav(page, /^Desafios/);
  await expect(page.getByRole('button', { name: /Soma da turma B/ })).toHaveCount(0);
  await nav(page, 'Minhas turmas');
  await expect(page.getByRole('button', { name: /Somando dois números/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Entrar em uma turma', exact: true }).click();
  await page.getByLabel('Código da turma', { exact: true }).fill(inviteCode.toLowerCase());
  await page.getByRole('button', { name: 'Entrar na turma', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Algoritmos · Turma B' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Soma da turma B', exact: true })).toBeVisible();
  await card.getByRole('button', { name: 'Somando dois números', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Somando dois números' })).toBeVisible();
  await expect(page.locator('.lesson-main')).toContainText('Exiba a soma dos valores.');
  await expect(page.getByRole('button', { name: 'Editar aula' })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await page.getByRole('button', { name: 'Voltar às minhas turmas' }).click();
  await page.getByRole('button', { name: 'Soma da turma B', exact: true }).click();
  await page.getByRole('button', { name: 'Dicas progressivas' }).click();
  await expect(page.getByRole('button', { name: 'Libera após 1 min' })).toBeDisabled();
  await page.getByRole('button', { name: 'Revelar dica', exact: true }).click();
  await expect(page.getByText('Pense em somar os valores.', { exact: true })).toBeVisible();
  await page.goto('/#teacher-content');
  await expect(page.getByRole('heading', { name: 'Área do professor' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Nova aula', exact: true })).toHaveCount(0);
});
test('laboratório mostra os passos e páginas cabem na tela', async ({ page }) => {
  await page.goto('/');
  await nav(page, 'Laboratório visual');
  await page.getByRole('button', { name: 'Próximo passo', exact: true }).click();
  await expect(
    page.getByText('Intervalo [0, 6]. Meio = 3; valor = 13.', { exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Bubble sort', exact: true }).click();
  await page.getByRole('button', { name: 'Próximo passo', exact: true }).click();
  await expect(page.getByText('Compare 24 e 8.', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
});
test('laboratório associado preserva previsão e explicação ao navegar', async ({ page }) => {
  await page.goto('/#problem/binary');
  await expect(page.getByRole('heading', { name: 'Encontre o alvo' })).toBeVisible();
  await page.getByRole('button', { name: 'Abrir laboratório visual' }).click();
  await expect(page.getByText('Desafio: Encontre o alvo', { exact: true })).toBeVisible();
  await page.getByLabel(/Previsão do passo/).fill('O meio será comparado com o alvo.');
  await page.getByLabel(/Explicação do quadro/).fill('O intervalo ainda contém todos os valores.');
  await nav(page, /^Desafios/);
  await nav(page, 'Laboratório visual');
  await expect(page.getByLabel(/Previsão do passo/)).toHaveValue(
    'O meio será comparado com o alvo.',
  );
  await expect(page.getByLabel(/Explicação do quadro/)).toHaveValue(
    'O intervalo ainda contém todos os valores.',
  );
  await page.reload();
  await expect(page.getByLabel(/Previsão do passo/)).toHaveValue(
    'O meio será comparado com o alvo.',
  );
});
test('dica libera por tempo decorrido e permanece ao recarregar', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-11-02T15:00:00Z') });
  await page.goto('/');
  await page.getByRole('button', { name: 'Começar minha jornada' }).click();
  await page.getByRole('button', { name: 'Dicas progressivas' }).click();
  await expect(page.getByRole('button', { name: 'Libera após 3 min' })).toBeDisabled();
  await page.clock.fastForward(181000);
  await page.getByRole('button', { name: 'Revelar dica', exact: true }).click();
  await expect(
    page.getByText('Quais informações entram e qual resultado deve sair?', { exact: true }),
  ).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Dicas progressivas' }).click();
  await expect(
    page.getByText('Quais informações entram e qual resultado deve sair?', { exact: true }),
  ).toBeVisible();
});

test('tema persiste e as três linguagens destacam tokens sem perder rascunhos', async ({
  page,
}) => {
  await page.goto('/#problem/sum');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const snippets = {
    python: 'def soma(a, b):\n    texto = "Olá"\n    return 42',
    java: 'public class Main {\n  public static void main(String[] args) {\n    String texto = "Olá";\n    int n = 42;\n  }\n}',
    cpp: '#include <iostream>\nint main() {\n  std::cout << "Olá";\n  return 42;\n}',
  };
  for (const [language, snippet] of Object.entries(snippets)) {
    await page.getByLabel('Linguagem', { exact: true }).selectOption(language);
    await page.getByLabel('Editor de código').fill(snippet);
    await expect(page.locator('.code-editor .tok-keyword').first()).toBeVisible();
    await expect(page.locator('.code-editor .tok-string').first()).toBeVisible();
    await expect(page.locator('.code-editor .tok-number').first()).toBeVisible();
  }
  await page.getByRole('button', { name: 'Ativar modo claro', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.getByLabel('Editor de código')).toContainText('return 42;');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByLabel('Linguagem', { exact: true }).selectOption('cpp');
  await expect(page.getByLabel('Editor de código')).toContainText('return 42;');
  await page.getByRole('button', { name: 'Ativar modo escuro', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
});

test('dados salvos pela primeira versão da demo continuam disponíveis', async ({ page }) => {
  await page.addInitScript(() => {
    const started = Date.now() - 3_600_000;
    localStorage.setItem(
      'classcode.demo.v1',
      JSON.stringify({
        version: 1,
        role: 'student',
        name: 'Bia',
        joinedClassIds: ['demo-class'],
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
        solved: ['sum'],
        startedAt: { sum: started },
        drafts: { 'sum:python': 'print("rascunho antigo")' },
        revealedHints: { sum: [0] },
        evidence: { sum: 'Somei os dois números.' },
      }),
    );
  });
  await page.goto('/#problem/sum');
  await expect(page.getByLabel('Editor de código')).toContainText('print("rascunho antigo")');
  await page.getByRole('button', { name: 'Dicas progressivas' }).click();
  await expect(
    page.getByText('Quais informações entram e qual resultado deve sair?', { exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Conclusão declarada · ver registro' }).click();
  await expect(page.getByLabel('Link da submissão ou reflexão sobre a solução')).toHaveValue(
    'Somei os dois números.',
  );
});

test('trilha recomenda o próximo passo e avança para Laços após dois desafios', async ({
  page,
}) => {
  const card = (title: string) =>
    page.locator('.topic-card').filter({ has: page.getByRole('heading', { name: title }) });
  await page.goto('/');
  const nextStep = page.getByRole('region', { name: /Seu próximo passo/ });
  await expect(nextStep).toContainText('Você está pronto para começar Primeiros algoritmos.');
  await expect(nextStep.getByRole('button', { name: /O primeiro de muitos/ })).toBeVisible();
  await expect(card('Primeiros algoritmos')).toContainText('Etapa atual');
  for (const id of ['sum', 'parity']) {
    await page.goto(`/#problem/${id}`);
    await page.getByRole('button', { name: 'Registrar conclusão', exact: true }).click();
    await page
      .getByLabel('Link da submissão ou reflexão sobre a solução')
      .fill('Resolvi e testei os exemplos.');
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Salvar conclusão declarada' }).click();
    await expect(
      page.getByRole('button', { name: 'Conclusão declarada · ver registro' }),
    ).toBeVisible();
  }
  await page.goto('/');
  await expect(nextStep).toContainText('Você resolveu os últimos desafios quase sem dicas.');
  await expect(nextStep.getByRole('button', { name: /Uma sequência curiosa/ })).toBeVisible();
  await expect(card('Laços & simulação')).toContainText('Etapa atual');
  await expect(
    page.getByText('Conclua o desafio de Laços & simulação · 0/1', { exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Ver trilha completa' }).click();
  await expect(card('Primeiros algoritmos')).toContainText('Dominado');
  await expect(card('Vetores & strings')).toContainText('Recomendado após Laços & simulação');
});

test('dica liberada só conta como lida depois do clique', async ({ page }) => {
  const views = () =>
    page.evaluate(
      () => JSON.parse(localStorage.getItem('classcode.demo.v1') ?? '{}').hintViews?.sum ?? [],
    );
  await page.clock.install({ time: new Date('2026-11-02T15:00:00Z') });
  await page.goto('/#problem/sum');
  await page.getByRole('button', { name: 'Dicas progressivas' }).click();
  await page.clock.fastForward(181000);
  await expect(page.getByRole('button', { name: 'Revelar dica', exact: true })).toBeVisible();
  expect(await views()).toEqual([]);
  await page.getByRole('button', { name: 'Revelar dica', exact: true }).click();
  await expect(
    page.getByText('Quais informações entram e qual resultado deve sair?', { exact: true }),
  ).toBeVisible();
  expect((await views()).map((v: { ordinal: number }) => v.ordinal)).toEqual([1]);
});

test('professor acompanha a turma e exporta o CSV', async ({ page }) => {
  // The single demo identity practices as a student first.
  await page.goto('/#problem/sum');
  await page.getByRole('button', { name: 'Registrar conclusão', exact: true }).click();
  await page.getByLabel('Link da submissão ou reflexão sobre a solução').fill('Somei e testei.');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Salvar conclusão declarada' }).click();
  await page.goto('/#problem/parity');
  await expect(page.getByRole('heading', { name: 'Par ou ímpar?' })).toBeVisible();
  await page.getByRole('button', { name: 'Alterar perfil da demonstração' }).click();
  await page.getByRole('combobox', { name: 'Perspectiva', exact: true }).selectOption('teacher');
  await page.getByRole('button', { name: 'Acessar demonstração' }).click();

  const panel = page.getByRole('region', { name: 'Acompanhamento da turma' });
  await expect(panel).toContainText('Conclusões são autodeclaradas');
  const student = panel
    .getByRole('region', { name: 'Tabela de alunos' })
    .getByRole('row', { name: /Alex/ });
  await expect(student).toContainText('100%');
  await expect(student).toContainText('Primeiros algoritmos');
  const map = panel
    .getByRole('region', { name: 'Mapa aluno × questão' })
    .getByRole('row', { name: /Alex/ });
  await expect(map).toContainText('Concluiu sem dica');
  await expect(map).toContainText('Em andamento');

  const downloading = page.waitForEvent('download');
  await panel.getByRole('button', { name: 'Exportar CSV' }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toBe(
    'classcode-algoritmos-e-programacao-i-acompanhamento.csv',
  );
  const csv = await readFile(await download.path(), 'utf8');
  expect(csv).toContain('Conclusões autodeclaradas');
  expect(csv).toMatch(/\r\nAlex;/);

  await page.getByRole('button', { name: 'Criar uma turma', exact: false }).click();
  await page.getByLabel('Nome da turma').fill('Turma vazia');
  await page.getByRole('button', { name: 'Criar turma', exact: true }).last().click();
  await nav(page, 'Painel do professor');
  await panel.getByLabel('Turma acompanhada').selectOption({ label: 'Turma vazia' });
  await expect(panel).toContainText('Nenhum aluno matriculado ainda.');
  await expect(panel.getByRole('button', { name: 'Exportar CSV' })).toBeDisabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
});

test('turma fictícia demonstra o painel e se identifica como fictícia', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Alterar perfil da demonstração' }).click();
  await page.getByRole('combobox', { name: 'Perspectiva', exact: true }).selectOption('teacher');
  await page.getByRole('button', { name: 'Acessar demonstração' }).click();
  const panel = page.getByRole('region', { name: 'Acompanhamento da turma' });
  await expect(panel).toContainText('Conclusões são autodeclaradas');
  await expect(panel.getByRole('note')).toHaveCount(0);

  await panel
    .getByLabel('Turma acompanhada')
    .selectOption({ label: 'Turma de demonstração · dados fictícios' });
  await expect(panel.getByRole('note')).toContainText('Dados fictícios.');
  const table = panel.getByRole('region', { name: 'Tabela de alunos' });
  await expect(table.getByRole('row')).toHaveCount(9);
  for (const signal of ['Ainda não começou.', 'Inativo.', 'Travado.', 'Muito dependente de dicas.'])
    await expect(table).toContainText(signal);
  await expect(
    panel
      .getByRole('region', { name: 'Questões que mais exigiram ajuda' })
      .getByRole('listitem')
      .first(),
  ).toContainText('Quantos são diferentes?');
  await expect(panel.getByRole('region', { name: 'Alunos por etapa' })).toContainText(
    'Sem etapa em aberto',
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );

  await nav(page, 'Minhas turmas');
  await expect(page.getByText('dados fictícios')).toHaveCount(0);
});

test('executar código envia só o código e mostra o veredito ou um erro claro', async ({ page }) => {
  const bodies: Record<string, unknown>[] = [];
  let status = 200;
  await page.route('**/api/judge/submit', async (route) => {
    bodies.push(route.request().postDataJSON() as Record<string, unknown>);
    if (status !== 200) return route.fulfill({ status, json: { error: 'not_found' } });
    await route.fulfill({
      json: {
        id: 'e2e',
        verdict: 'wrong_answer',
        createdAt: '2026-11-24T00:00:00.000Z',
        passedCases: 1,
        totalCases: 4,
        stdout: '20\n',
      },
    });
  });
  await page.goto('/#problem/sum');
  await page.getByRole('button', { name: 'Executar código' }).click();
  const result = page.getByRole('status', { name: 'Resultado do Judge0' });
  await expect(result).toContainText('Resposta incorreta');
  await expect(result).toContainText('Casos: 1/4');
  expect(bodies[0]).toMatchObject({ problemId: 'sum', language: 'python' });
  // Catalog cases stay on the server: the browser sends no inputs or expected outputs.
  expect(Object.keys(bodies[0]).sort()).toEqual([
    'idempotencyKey',
    'language',
    'problemId',
    'sourceCode',
  ]);

  status = 404;
  await page.getByRole('button', { name: 'Executar código' }).click();
  await expect(page.getByRole('alert')).toContainText('não está disponível nesta publicação');
  await expect(result).toHaveCount(0);
});

test('resultado pertence ao código e à linguagem enviados, sem reaparecer após edição', async ({
  page,
}) => {
  let finish: (() => void) | undefined;
  await page.route('**/api/judge/submit', async (route) => {
    await new Promise<void>((resolve) => {
      finish = resolve;
    });
    await route
      .fulfill({
        json: {
          id: 'old',
          verdict: 'accepted',
          createdAt: '2026-11-25T00:00:00.000Z',
          passedCases: 4,
          totalCases: 4,
        },
      })
      .catch(() => {}); // The browser may already have canceled this request.
  });
  await page.goto('/#problem/sum');
  await page.getByRole('button', { name: 'Executar código' }).click();
  await expect.poll(() => Boolean(finish)).toBe(true);
  await page.getByLabel('Linguagem', { exact: true }).selectOption('cpp');
  await expect(page.getByRole('button', { name: 'Executar código' })).toBeEnabled();
  finish!();
  const result = page.getByRole('status', { name: 'Resultado do Judge0' });
  await expect(result).toHaveCount(0);
  await page.unroute('**/api/judge/submit');
  await page.route('**/api/judge/submit', async (route) => {
    await route.fulfill({
      json: {
        id: 'new',
        verdict: 'accepted',
        createdAt: '2026-11-25T00:00:00.000Z',
        passedCases: 4,
        totalCases: 4,
      },
    });
  });
  await page.getByRole('button', { name: 'Executar código' }).click();
  await expect(result).toContainText('Aceito');
  await page.getByLabel('Editor de código').fill('int main() { return 1; }');
  await expect(result).toHaveCount(0);
});

test('professor cria rascunho com caso oculto, valida, publica, edita, arquiva e restaura', async ({
  page,
}) => {
  const perspective = async (role: 'teacher' | 'student') => {
    await page.getByRole('button', { name: 'Alterar perfil da demonstração' }).click();
    await page.getByRole('combobox', { name: 'Perspectiva', exact: true }).selectOption(role);
    await page.getByRole('button', { name: 'Acessar demonstração' }).click();
  };
  const studentSees = async (title: string, count: number) => {
    await perspective('student');
    await nav(page, /^Desafios/);
    await expect(page.getByRole('button', { name: new RegExp(title) })).toHaveCount(count);
    await perspective('teacher');
    await nav(page, 'Aulas e desafios');
  };
  const judged: Record<string, unknown>[] = [];
  let finishValidation: (() => void) | undefined;
  await page.route('**/api/judge/submit', async (route) => {
    judged.push(route.request().postDataJSON() as Record<string, unknown>);
    await new Promise<void>((resolve) => {
      finishValidation = resolve;
    });
    await route.fulfill({
      json: {
        id: 'ref',
        verdict: 'accepted',
        createdAt: '2026-11-24T00:00:00.000Z',
        passedCases: 2,
        totalCases: 2,
      },
    });
  });
  await page.goto('/');
  await perspective('teacher');
  await nav(page, 'Aulas e desafios');
  await page.getByRole('button', { name: 'Criar desafio', exact: true }).click();
  await page.getByLabel('Título', { exact: true }).fill('Dobro de n');
  for (const label of ['Objetivo de aprendizagem', 'Enunciado', 'Entrada', 'Saída', 'Restrições'])
    await page.getByLabel(label, { exact: true }).fill('Conteúdo de teste');
  await page.getByLabel('Exemplo de entrada', { exact: true }).fill('2');
  await page.getByLabel('Exemplo de saída', { exact: true }).fill('4');
  for (const text of ['Dica 1:', 'Dica 2:', 'Dica 3:'])
    await page.getByLabel(text, { exact: false }).fill('Multiplique por dois.');
  await page.getByRole('button', { name: 'Adicionar caso oculto' }).click();
  await page.getByLabel('Entrada do caso 2').fill('21');
  await page.getByLabel('Saída esperada do caso 2').fill('42');
  await page.getByRole('button', { name: 'Salvar rascunho' }).click();

  const list = page.getByRole('list', { name: 'Suas questões' });
  const draft = list.getByRole('listitem').filter({ hasText: 'Dobro de n' });
  await expect(draft).toContainText('Rascunho');
  await studentSees('Dobro de n', 0);

  await draft.getByRole('button', { name: 'Validar e publicar Dobro de n' }).click();
  const validation = page.getByRole('dialog', { name: 'Validar e publicar' });
  const publish = validation.getByRole('button', { name: 'Publicar para a turma' });
  await expect(publish).toBeDisabled();
  await validation.getByLabel('Solução de referência').fill('print(2 * int(input()))');
  await validation.getByRole('button', { name: 'Rodar nos casos de teste' }).click();
  await expect.poll(() => Boolean(finishValidation)).toBe(true);
  await expect(validation.getByLabel('Solução de referência')).toBeDisabled();
  await expect(validation.getByLabel('Linguagem da solução')).toBeDisabled();
  await expect(publish).toBeDisabled();
  finishValidation!();
  await expect(validation.getByRole('status', { name: 'Resultado da validação' })).toContainText(
    'Casos: 2/2',
  );
  // A problem that exists only in this browser sends its cases to the local judge.
  expect(judged[0]).toMatchObject({
    language: 'python',
    tests: [
      { stdin: '2', expectedOutput: '4', isExample: true },
      { stdin: '21', expectedOutput: '42' },
    ],
  });
  // A new validation must not reuse the previous accepted result while it runs.
  finishValidation = undefined;
  await validation.getByRole('button', { name: 'Rodar nos casos de teste' }).click();
  await expect.poll(() => Boolean(finishValidation)).toBe(true);
  await expect(publish).toBeDisabled();
  await expect(validation.getByRole('status', { name: 'Resultado da validação' })).toHaveCount(0);
  finishValidation!();
  await expect(publish).toBeEnabled();
  await publish.click();
  await expect(draft).toContainText('Publicada');

  await draft.getByRole('button', { name: 'Editar Dobro de n' }).click();
  const editor = page.getByRole('dialog', { name: 'Editar questão' });
  await expect(editor.getByLabel('Saída esperada do caso 2')).toHaveValue('42');
  await editor.getByLabel('Liberar dica 2 após (min)').fill('3');
  await editor.getByRole('button', { name: 'Salvar alterações' }).click();
  await expect(editor.getByRole('alert')).toHaveText(
    'Cada dica precisa ser liberada depois da anterior.',
  );
  await editor.getByLabel('Liberar dica 2 após (min)').fill('8');
  await editor.getByLabel('Título', { exact: true }).fill('Dobro de um número');
  await editor.getByRole('button', { name: 'Salvar alterações' }).click();
  const published = list.getByRole('listitem').filter({ hasText: 'Dobro de um número' });
  await expect(published).toContainText('Publicada');
  await studentSees('Dobro de um número', 1);

  await published.getByRole('button', { name: 'Arquivar Dobro de um número' }).click();
  await page
    .getByRole('dialog', { name: 'Arquivar questão?' })
    .getByRole('button', { name: 'Arquivar', exact: true })
    .click();
  await expect(published).toContainText('Arquivada');
  await studentSees('Dobro de um número', 0);
  await published
    .getByRole('button', { name: 'Restaurar Dobro de um número como rascunho' })
    .click();
  await expect(published).toContainText('Rascunho');
});

async function switchPerspective(page: Page, role: 'student' | 'teacher') {
  await page.getByRole('button', { name: 'Alterar perfil da demonstração' }).click();
  await page.getByRole('combobox', { name: 'Perspectiva', exact: true }).selectOption(role);
  await page.getByRole('button', { name: 'Acessar demonstração' }).click();
}

test.describe('Listas de exercícios no horário de São Paulo', () => {
  test.use({ timezoneId: 'America/Sao_Paulo' });

  test('editar a descrição preserva o prazo escolhido', async ({ page }) => {
    await page.goto('/');
    await switchPerspective(page, 'teacher');
    await nav(page, 'Aulas e desafios');
    await page.getByRole('button', { name: 'Nova lista', exact: true }).click();
    const create = page.getByRole('dialog', { name: 'Nova lista de exercícios' });
    await create.getByLabel('Título da lista').fill('Exercícios de revisão');
    await create.getByLabel('Prazo (opcional)', { exact: true }).fill('2030-01-15');
    await create.getByRole('button', { name: 'Criar lista', exact: true }).click();

    const list = page.getByRole('button', { name: /Exercícios de revisão/ });
    await expect(list).toContainText('prazo 15/01');
    await list.click();
    const edit = page.getByRole('dialog', { name: 'Editar lista de exercícios' });
    await expect(edit.getByLabel('Prazo (opcional)', { exact: true })).toHaveValue('2030-01-15');
    await edit.getByLabel('Descrição (opcional)', { exact: true }).fill('Revise os exemplos.');
    await edit.getByRole('button', { name: 'Salvar alterações', exact: true }).click();
    await expect(edit).toHaveCount(0);
    await expect(list).toContainText('prazo 15/01');
  });
});

async function saveReport(page: Page, evidence: string) {
  await page.getByLabel('Link da submissão ou reflexão sobre a solução').fill(evidence);
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Salvar conclusão declarada' }).click();
}

test('professor revisa a conclusão, pede ajuste e o aluno vê o retorno', async ({ page }) => {
  await page.goto('/#problem/sum');
  await page.getByRole('button', { name: 'Registrar conclusão', exact: true }).click();
  await saveReport(page, 'Somei os dois números.');

  await switchPerspective(page, 'teacher');
  const panel = page.getByRole('region', { name: 'Acompanhamento da turma' });
  await panel.getByRole('button', { name: 'Ver detalhes de Alex' }).click();
  const detail = page.getByRole('dialog', { name: 'Alex' });
  await expect(detail.locator('.evidence-text')).toHaveText('Somei os dois números.');
  await detail.getByRole('button', { name: 'Pedir ajuste em O primeiro de muitos' }).click();
  await detail
    .getByLabel('O que o aluno deve ajustar em O primeiro de muitos')
    .fill('Teste também o caso 0 0.');
  await detail.getByRole('button', { name: 'Enviar pedido de ajuste' }).click();
  await expect(detail).toContainText('Ajuste pedido em');
  await expect(detail).toContainText('Concluiu sem dica · ajuste pedido');
  await detail.getByRole('button', { name: 'Fechar' }).click();
  await expect(
    panel.getByRole('region', { name: 'Mapa aluno × questão' }).getByRole('row', { name: /Alex/ }),
  ).toContainText('ajuste pedido');

  await switchPerspective(page, 'student');
  await page.goto('/#problem/sum');
  const feedback = page.getByRole('note', { name: 'Retorno do professor' });
  await expect(feedback).toContainText('Seu professor pediu um ajuste.');
  await expect(feedback).toContainText('Teste também o caso 0 0.');
  // New evidence needs a new look from the teacher, so the request goes away.
  await page.getByRole('button', { name: 'Conclusão declarada · ver registro' }).click();
  await saveReport(page, 'Somei os dois números e testei 0 0.');
  await expect(feedback).toHaveCount(0);

  await switchPerspective(page, 'teacher');
  await panel.getByRole('button', { name: 'Ver detalhes de Alex' }).click();
  await expect(detail.locator('.evidence-text')).toHaveText('Somei os dois números e testei 0 0.');
  await expect(detail).not.toContainText('Ajuste pedido em');
  await detail.getByRole('button', { name: 'Marcar O primeiro de muitos como revisada' }).click();
  await expect(detail).toContainText('Revisada em');
  await expect(
    detail.getByRole('button', { name: 'Marcar O primeiro de muitos como revisada' }),
  ).toHaveCount(0);
  await detail.getByRole('button', { name: 'Fechar' }).click();

  await switchPerspective(page, 'student');
  await page.goto('/#problem/sum');
  await expect(feedback).toContainText('Seu professor revisou esta conclusão.');
});

test('turma fictícia mostra revisões de exemplo sem permitir revisar', async ({ page }) => {
  await page.goto('/');
  await switchPerspective(page, 'teacher');
  const panel = page.getByRole('region', { name: 'Acompanhamento da turma' });
  await panel
    .getByLabel('Turma acompanhada')
    .selectOption({ label: 'Turma de demonstração · dados fictícios' });
  await panel.getByRole('button', { name: 'Ver detalhes de Elisa T.' }).click();
  const detail = page.getByRole('dialog', { name: 'Elisa T.' });
  await expect(detail.getByRole('note')).toContainText('a revisão fica desativada');
  await expect(detail).toContainText('Ajuste pedido em');
  await expect(detail.getByRole('button', { name: /Marcar .* como revisada/ })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
});

test('professor gera novo código e o anterior deixa de funcionar', async ({ page }) => {
  await page.goto('/');
  await switchPerspective(page, 'teacher');
  await page.getByRole('button', { name: 'Criar uma turma', exact: false }).click();
  await page.getByLabel('Nome da turma').fill('Turma rotativa');
  await page.getByRole('button', { name: 'Criar turma', exact: true }).last().click();
  const card = page.locator('.classroom-card').filter({ hasText: 'Turma rotativa' });
  const oldCode = await card.locator('.class-code strong').innerText();
  await expect(
    page
      .locator('.classroom-card')
      .filter({ hasText: 'dados fictícios' })
      .getByRole('button', { name: /Gerar novo código/ }),
  ).toHaveCount(0);
  await card.getByRole('button', { name: 'Gerar novo código para Turma rotativa' }).click();
  await page.getByRole('button', { name: 'Gerar novo código', exact: true }).click();
  await expect(card.locator('.class-code strong')).not.toHaveText(oldCode);
  const newCode = await card.locator('.class-code strong').innerText();
  await expect(page.getByText(`Novo código de Turma rotativa: ${newCode}`)).toBeAttached();

  await switchPerspective(page, 'student');
  await nav(page, 'Minhas turmas');
  await page.getByRole('button', { name: 'Entrar em uma turma', exact: true }).click();
  const input = page.getByLabel('Código da turma', { exact: true });
  await input.fill(oldCode);
  await page.getByRole('button', { name: 'Entrar na turma', exact: true }).click();
  expect(await input.evaluate((el: HTMLInputElement) => el.validationMessage)).toMatch(
    /^Código não encontrado/,
  );
  await input.fill(newCode);
  await page.getByRole('button', { name: 'Entrar na turma', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Turma rotativa' })).toBeVisible();
});

test('cronômetro do desafio para na conclusão e não cresce sem fim', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-01T10:00:00Z') });
  await page.goto('/#problem/sum');
  const clock = page.getByLabel(/^Tempo no desafio:/);
  await expect(clock).toHaveText(/^00:0\d$/);
  await page.clock.runFor(75_000);
  await expect(clock).toHaveText(/^01:[12]\d$/);
  // Left open for three days: the clock shows days, not a stopwatch past 4000 minutes.
  await page.clock.fastForward(3 * 86_400_000);
  await expect(clock).toHaveText('Aberto há 3 dias');
  await page.getByRole('button', { name: 'Registrar conclusão', exact: true }).click();
  await page.getByLabel('Link da submissão ou reflexão sobre a solução').fill('Somei.');
  await page.getByRole('checkbox', { name: /Confirmei minha solução/ }).check();
  await page.getByRole('button', { name: 'Salvar conclusão declarada' }).click();
  await expect(clock).toHaveText('Concluído em 3 dias');
  await page.clock.fastForward(5 * 3_600_000);
  await expect(clock).toHaveText('Concluído em 3 dias');
  await page.reload();
  await expect(clock).toHaveText('Concluído em 3 dias');
});

test('professor monta aula completa, aluno estuda e professor edita e exclui', async ({ page }) => {
  await page.goto('/');
  await switchPerspective(page, 'teacher');
  await nav(page, 'Aulas e desafios');
  await page.getByRole('button', { name: 'Nova aula', exact: true }).click();
  const editor = page.getByRole('dialog', { name: 'Nova aula' });
  await editor.getByLabel('Título da aula').fill('Somando com confiança');
  await editor.getByLabel('Data da aula').fill('2026-12-10');
  await editor
    .getByLabel('Objetivos da aula (um por linha)')
    .fill('Ler dois inteiros\nExplicar o caso 0 0');
  await editor
    .getByLabel('Conteúdo da aula')
    .fill(
      '## Ideia central\nLeia `a` e `b`.\n\n- some os dois\n- imprima\n![Grupos completos e sobra](/lessons/divisao.svg)\n| Entrada | Saída |\n| --- | --- |\n| 60 | 1 0 |\n:::resposta Conferir a soma\nSome 2 e 3 para obter 5.\n:::\n```python\nprint(a + b)\n```',
    );
  await editor.getByLabel('Exemplo de código (opcional)').fill('a, b = map(int, input().split())');
  await editor.getByRole('checkbox', { name: 'O primeiro de muitos' }).check();
  await editor.getByLabel('Laboratório visual').selectOption({ label: 'Bubble sort' });
  await editor.getByRole('button', { name: 'Adicionar material' }).click();
  await editor.getByLabel('Nome do material 1').fill('Slides da aula');
  await editor.getByLabel('Link do material 1').fill('javascript:alert(1)');
  await editor.getByRole('button', { name: 'Publicar aula' }).click();
  await expect(editor.getByRole('alert')).toContainText('https://');
  await editor.getByLabel('Link do material 1').fill('https://example.org/slides');
  await editor.getByRole('button', { name: 'Publicar aula' }).click();
  const item = page.getByRole('button', { name: /Somando com confiança/ });
  await expect(item).toContainText('aula de 10/12 · 1 desafio · laboratório · 1 material');
  await item.click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Somando com confiança' }),
  ).toBeVisible();
  await expect(page.getByText('quinta-feira, 10 de dezembro de 2026')).toBeVisible();
  const main = page.locator('.lesson-main');
  await expect(main.getByRole('heading', { name: 'Ideia central' })).toBeVisible();
  await expect(main.getByRole('listitem').filter({ hasText: 'Explicar o caso 0 0' })).toBeVisible();
  await expect(main.locator('code').filter({ hasText: /^a$/ })).toBeVisible();
  await expect(main.locator('pre')).toHaveCount(2);
  const illustration = main.getByRole('img', { name: 'Grupos completos e sobra', exact: true });
  await illustration.scrollIntoViewIfNeeded();
  await expect(illustration).toBeVisible();
  await expect(illustration).toHaveJSProperty('naturalWidth', 720);
  await expect(main.getByRole('cell', { name: '1 0', exact: true })).toBeVisible();
  await main.getByText('Conferir a soma', { exact: true }).click();
  await expect(main.getByText('Some 2 e 3 para obter 5.')).toBeVisible();
  await expect(page.getByRole('link', { name: /Slides da aula/ })).toHaveAttribute(
    'href',
    'https://example.org/slides',
  );
  await page.getByRole('button', { name: 'Editar aula' }).click();
  const edit = page.getByRole('dialog', { name: 'Editar aula' });
  await expect(edit.getByRole('combobox', { name: 'Turma' })).toBeDisabled();
  await edit.getByLabel('Título da aula').fill('Somando sem medo');
  await edit.getByRole('button', { name: 'Salvar alterações' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Somando sem medo' })).toBeVisible();

  await switchPerspective(page, 'student');
  await nav(page, 'Minhas turmas');
  await page.getByRole('button', { name: /Somando sem medo/ }).click();
  await expect(page.getByRole('button', { name: 'Editar aula' })).toHaveCount(0);
  await expect(page.getByText('0 de 1 concluídos')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await page.getByRole('button', { name: 'Abrir laboratório' }).click();
  await expect(page.locator('.visual-heading')).toContainText('Bubble sort');

  await switchPerspective(page, 'teacher');
  await nav(page, 'Aulas e desafios');
  await page.getByRole('button', { name: /Somando sem medo/ }).click();
  await page.getByRole('button', { name: 'Excluir aula' }).click();
  await page
    .getByRole('dialog', { name: 'Excluir aula?' })
    .getByRole('button', { name: 'Excluir aula' })
    .click();
  await expect(page.getByRole('heading', { name: 'Aulas e desafios' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Somando sem medo/ })).toHaveCount(0);
});
