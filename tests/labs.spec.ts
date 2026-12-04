import { test, expect, type Page } from '@playwright/test';

async function perspective(page: Page, role: 'student' | 'teacher') {
  await page.getByRole('button', { name: 'Alterar perfil da demonstração' }).click();
  await page.getByRole('combobox', { name: 'Perspectiva', exact: true }).selectOption(role);
  await page.getByRole('button', { name: 'Acessar demonstração' }).click();
}
async function lastFrame(page: Page) {
  const timeline = page.getByRole('slider', { name: 'Ir para o quadro', exact: true });
  await timeline.fill((await timeline.getAttribute('max'))!);
}

test('seis algoritmos aceitam exemplos, validam busca e mantêm a página na largura móvel', async ({
  page,
}) => {
  await page.goto('/#visuals');
  const algorithms = page.getByLabel('Algoritmos disponíveis');
  await expect(algorithms.getByRole('button')).toHaveCount(6);
  await page.getByLabel('Valores do vetor', { exact: true }).fill('4, 1, 3');
  await page.getByRole('button', { name: 'Aplicar entrada', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('ordem crescente');
  await page.getByRole('button', { name: 'Com repetições', exact: true }).click();
  await lastFrame(page);
  await expect(page.locator('.frame-message')).toContainText('Encontramos 2');
  await page.getByRole('button', { name: 'Alvo ausente', exact: true }).click();
  await lastFrame(page);
  await expect(page.locator('.frame-message')).toContainText('não está no vetor');
  for (const name of ['Bubble sort', 'Ordenação por seleção', 'Ordenação por inserção']) {
    await algorithms.getByRole('button', { name, exact: true }).click();
    await page
      .getByLabel('Valores do vetor', { exact: true })
      .fill('4, -1, 4, 0, -3, 5, 2, 9, 8, 7, 6, 3, 1, -2, -4, -5');
    await page.getByRole('button', { name: 'Aplicar entrada', exact: true }).click();
    await lastFrame(page);
    await expect(page.locator('.array-cell')).toHaveText([
      '-5',
      '-4',
      '-3',
      '-2',
      '-1',
      '0',
      '1',
      '2',
      '3',
      '4',
      '4',
      '5',
      '6',
      '7',
      '8',
      '9',
    ]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
  await algorithms.getByRole('button', { name: 'Busca linear', exact: true }).click();
  await page.getByRole('button', { name: 'Com repetições', exact: true }).click();
  await lastFrame(page);
  await expect(page.locator('.frame-message')).toContainText('índice 1');
  await algorithms.getByRole('button', { name: 'Somas prefixadas', exact: true }).click();
  await page.getByLabel('Valores do vetor', { exact: true }).fill('-2, 3, -1');
  await page.getByRole('button', { name: 'Aplicar entrada', exact: true }).click();
  await lastFrame(page);
  await expect(page.locator('.array-cell')).toHaveText(['-2', '1', '0']);
  await expect(page.locator('.frame-message')).toContainText('soma total é 0');
});

test('professor pré-visualiza, publica e edita laboratório; aluno abre pela aula e professor exclui', async ({
  page,
}) => {
  await page.goto('/');
  await perspective(page, 'teacher');
  await page.goto('/#visuals');
  await page.getByRole('button', { name: 'Criar laboratório', exact: true }).click();
  const editor = page.getByRole('dialog', { name: 'Criar laboratório', exact: true });
  await editor.getByLabel('Título do laboratório').fill('Inserindo valores repetidos');
  await editor.getByRole('combobox', { name: 'Algoritmo', exact: true }).selectOption('insertion');
  await editor.getByLabel('Valores do vetor', { exact: true }).fill('4, -1, 4, 2');
  await editor.getByLabel('Pergunta de previsão').fill('Qual valor volta no próximo passo?');
  await editor.getByLabel('Desafio associado (opcional)').selectOption('distinct');
  await editor.getByRole('button', { name: 'Pré-visualizar', exact: true }).click();
  await expect(editor.getByRole('region', { name: 'Prévia do laboratório' })).toBeVisible();
  await expect(editor.locator('.array-cell')).toHaveText(['4', '-1', '4', '2']);
  await editor.getByRole('button', { name: 'Próximo passo', exact: true }).click();
  await expect(editor).toBeVisible();
  await expect(editor.locator('.frame-message')).toContainText('Vamos inserir');
  await editor.getByRole('button', { name: 'Reiniciar animação', exact: true }).click();
  await expect(editor.locator('.frame-message')).toContainText('primeiro elemento');
  await expect(editor).toBeVisible();
  await editor.getByRole('button', { name: 'Publicar laboratório', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Inserindo valores repetidos', exact: true }),
  ).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Editar laboratório', exact: true }).click();
  const edit = page.getByRole('dialog', { name: 'Editar laboratório', exact: true });
  await expect(edit.getByRole('combobox', { name: 'Turma', exact: true })).toBeDisabled();
  await edit.getByLabel('Título do laboratório').fill('Inserção com repetidos');
  await edit.getByRole('button', { name: 'Salvar laboratório', exact: true }).click();
  const labUrl = page.url();
  const labId = labUrl.split('/').at(-1)!;
  await page.goto('/#teacher-content');
  await page.getByRole('button', { name: 'Nova aula', exact: true }).click();
  const lesson = page.getByRole('dialog', { name: 'Nova aula', exact: true });
  await lesson.getByLabel('Título da aula').fill('Aula de inserção');
  await lesson.getByLabel('Conteúdo da aula').fill('Observe o prefixo ordenado.');
  await lesson.getByLabel('Laboratório visual').selectOption(labId);
  await lesson.getByRole('button', { name: 'Publicar aula', exact: true }).click();
  await perspective(page, 'student');
  await page.goto('/#classes');
  await page.getByRole('button', { name: 'Aula de inserção', exact: true }).click();
  await page.getByRole('button', { name: 'Abrir laboratório', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Inserção com repetidos', exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Criar laboratório', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Editar laboratório', exact: true })).toHaveCount(
    0,
  );
  await expect(page.getByLabel(/Previsão do passo/)).toHaveAttribute(
    'placeholder',
    'Qual valor volta no próximo passo?',
  );
  await lastFrame(page);
  await expect(page.locator('.array-cell')).toHaveText(['-1', '2', '4', '4']);
  await page.getByRole('button', { name: 'Reiniciar animação' }).click();
  await page.getByLabel(/Previsão do passo/).fill('O -1 vai para o início.');
  await page.reload();
  await expect(page.getByLabel(/Previsão do passo/)).toHaveValue('O -1 vai para o início.');
  await perspective(page, 'teacher');
  await page.goto(labUrl);
  await page.getByRole('button', { name: 'Excluir laboratório', exact: true }).click();
  await page
    .getByRole('dialog', { name: 'Excluir laboratório?', exact: true })
    .getByRole('button', { name: 'Excluir laboratório', exact: true })
    .click();
  await expect(page.getByRole('button', { name: /Inserção com repetidos/ })).toHaveCount(0);
  await page.goto('/#teacher-content');
  await page.getByRole('button', { name: /Aula de inserção/ }).click();
  await expect(page.getByRole('button', { name: 'Abrir laboratório', exact: true })).toHaveCount(0);
});
