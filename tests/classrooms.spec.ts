import { test, expect, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { initialState, STORAGE_KEY } from '../src/lib/domain';
import { problems } from '../src/lib/catalog';
import type { Role } from '../src/lib/types';

async function seed(page: Page, role: Role) {
  const state = initialState();
  state.role = role;
  state.classes = ['a', 'b'].map((id) => ({
    id,
    name: `Turma ${id.toUpperCase()}`,
    code: `CODE${id}`,
    teacher: 'Professora de teste',
    term: '2026.2',
  }));
  state.joinedClassIds = ['a'];
  state.joinedAt = { a: Date.now() };
  state.customProblems = ['a', 'b'].map((id) => ({
    ...problems[0],
    id: `problem-${id}`,
    title: `Desafio ${id.toUpperCase()}`,
    authorClassId: id,
    status: 'published',
  }));
  state.customProblems.push({
    ...state.customProblems[0],
    id: 'draft-a',
    title: 'Rascunho A',
    status: 'draft',
  });
  state.lessons = ['a', 'b'].map((id) => ({
    id: `lesson-${id}`,
    classroomId: id,
    moduleId: 'foundations',
    title: `Aula ${id.toUpperCase()}`,
    content: `Conteúdo exclusivo da turma ${id}.`,
    problemIds: [`problem-${id}`],
  }));
  state.problemLists = ['a', 'b'].map((id) => ({
    id: `list-${id}`,
    classroomId: id,
    title: `Lista ${id.toUpperCase()}`,
    description: `Atividade ${id}`,
    published: true,
    problemIds: [`problem-${id}`],
  }));
  await page.addInitScript(
    ({ key, value }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value));
    },
    { key: STORAGE_KEY, value: state },
  );
  await page.goto('/#classes');
}

test('professor abre turma, gerencia só seu conteúdo e mantém o filtro', async ({ page }) => {
  await seed(page, 'teacher');
  await page.getByRole('button', { name: 'Turma B', exact: true }).click();
  await expect(page).toHaveURL(/#classes\/b$/);
  await expect(page.getByRole('heading', { name: 'Turma B', level: 1 })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Aula A', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Aula B', exact: true })).toBeVisible();
  await expect(page.getByText('Lista B', { exact: true })).toBeVisible();
  await expect(page.getByText('Lista A', { exact: true })).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Turma B', level: 1 })).toBeVisible();
  await page.getByRole('button', { name: 'Gerenciar aulas e desafios' }).click();
  const filter = page.getByRole('combobox', { name: 'Conteúdo da turma' });
  await expect(filter).toHaveValue('b');
  await expect(page.getByRole('button', { name: 'Abrir Desafio B', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Abrir Desafio A', exact: true })).toHaveCount(0);

  await page.getByRole('button', { name: 'Criar desafio', exact: true }).click();
  const challengeEditor = page.getByRole('dialog');
  await expect(challengeEditor.getByRole('combobox', { name: 'Turma', exact: true })).toHaveValue(
    'b',
  );
  await challengeEditor.getByRole('button', { name: 'Fechar', exact: true }).click();
  await page.getByRole('button', { name: 'Nova lista', exact: true }).click();
  const listEditor = page.getByRole('dialog');
  await expect(listEditor.getByRole('combobox', { name: 'Turma', exact: true })).toHaveValue('b');
  await listEditor.getByLabel('Título da lista').fill('Revisão da turma B');
  await listEditor.getByRole('button', { name: 'Criar lista', exact: true }).click();
  await expect(filter).toHaveValue('b');
  await page.getByRole('button', { name: 'Nova aula', exact: true }).click();
  const lessonEditor = page.getByRole('dialog');
  await expect(lessonEditor.getByRole('combobox', { name: 'Turma', exact: true })).toHaveValue('b');
  await lessonEditor.getByLabel('Título da aula').fill('Aula nova B');
  await lessonEditor.getByLabel('Conteúdo da aula').fill('Exemplo para a turma B.');
  await lessonEditor.getByRole('button', { name: 'Publicar aula', exact: true }).click();
  await expect(filter).toHaveValue('b');
  await page.getByRole('button', { name: 'Abrir Desafio B', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Desafio B', level: 1 })).toBeVisible();
  await page.getByRole('button', { name: 'Voltar à turma', exact: true }).click();
  await expect(filter).toHaveValue('b');
  await page.reload();
  await expect(filter).toHaveValue('b');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportar conteúdo' }).click();
  const download = await downloadPromise;
  const exported = JSON.parse(await readFile((await download.path())!, 'utf8'));
  expect(exported.classes.map((c: { id: string }) => c.id)).toEqual(['b']);
  expect(exported.problems.every((p: { authorClassId: string }) => p.authorClassId === 'b')).toBe(
    true,
  );
  expect(exported.lessons).toHaveLength(2);
  expect(exported.problemLists).toHaveLength(2);

  await filter.selectOption('a');
  await expect(page.getByRole('button', { name: 'Editar Rascunho A', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Abrir Desafio B', exact: true })).toHaveCount(0);
  await filter.selectOption('');
  await expect(page.getByRole('button', { name: 'Abrir Desafio B', exact: true })).toBeVisible();
  await page.goto('/#teacher-content/nao-existe');
  await expect(page.getByRole('heading', { name: 'Turma indisponível' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Exportar conteúdo' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Abrir Desafio B', exact: true })).toHaveCount(0);
});

test('aluno abre sua turma, volta da aula e do desafio e não vê outra turma', async ({ page }) => {
  await seed(page, 'student');
  await expect(page.getByRole('button', { name: 'Turma B', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Abrir turma Turma A', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Turma A', level: 1 })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Gerenciar aulas e desafios' })).toHaveCount(0);
  await expect(page.getByText('Rascunho A', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Aula A', exact: true }).click();
  await page.getByRole('button', { name: 'Voltar à turma', exact: true }).click();
  await expect(page).toHaveURL(/#classes\/a$/);
  await page
    .locator('.class-challenges')
    .filter({ hasText: 'Desafios da turma' })
    .getByRole('button', { name: 'Desafio A', exact: true })
    .click();
  await expect(page.getByRole('heading', { name: 'Desafio A', level: 1 })).toBeVisible();
  await page.getByRole('button', { name: 'Voltar à turma', exact: true }).click();
  await expect(page).toHaveURL(/#classes\/a$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await page.getByRole('button', { name: 'Voltar às minhas turmas', exact: true }).click();
  await expect(page).toHaveURL(/#classes$/);
  await page.goto('/#classes/b');
  await expect(page.getByRole('heading', { name: 'Turma indisponível' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Aula B', exact: true })).toHaveCount(0);
});
