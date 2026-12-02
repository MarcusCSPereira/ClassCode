# Resumo das Alterações e Credenciais de Acesso — ClassCode

Este documento reúne tudo o que foi implementado nas migrations, na camada de dados e na interface, além das credenciais de acesso dos usuários, códigos de turma e configuração de ambiente.

---

## 1. Resumo das Alterações

### Banco de Dados (`supabase/migrations/`)
| Arquivo | O que foi criado |
| --- | --- |
| [202612010001_problem_lists.sql](file:///home/herculano/classcode/ClassCode/supabase/migrations/202612010001_problem_lists.sql) | Tabelas `public.problem_lists` e `public.problem_list_items` com políticas RLS e RPCs `public.list_problem_lists(cid uuid)` e `public.save_problem_list(payload jsonb)`. |
| [202612010002_seed_classrooms_and_users.sql](file:///home/herculano/classcode/ClassCode/supabase/migrations/202612010002_seed_classrooms_and_users.sql) | Garante os 12 módulos em `public.modules`; cria 12 usuários (2 professores e 10 alunos), 3 turmas, 3 códigos de convite e 15 matrículas. |
| [202612010003_seed_problems_lists_and_lessons.sql](file:///home/herculano/classcode/ClassCode/supabase/migrations/202612010003_seed_problems_lists_and_lessons.sql) | Cria 13 questões (11 publicadas, 1 rascunho e 1 arquivada) com 3 dicas progressivas e 4 casos de teste cada, 5 listas de exercícios e 6 aulas. |
| [202612010004_seed_student_activity.sql](file:///home/herculano/classcode/ClassCode/supabase/migrations/202612010004_seed_student_activity.sql) | Popula 27 tentativas (`attempts`), 21 auto-relatos de conclusão (`progress_reports`) e 6 revisões docentes (`progress_reviews`, entre `reviewed` e `changes_requested`). |

### Frontend, Repositórios e Testes (`src/`)
- **Tipos e domínio:** [types.ts](file:///home/herculano/classcode/ClassCode/src/lib/types.ts) (`ProblemList`) e [domain.ts](file:///home/herculano/classcode/ClassCode/src/lib/domain.ts) (`visibleProblemLists`).
- **Contrato e repositórios:** [repository.ts](file:///home/herculano/classcode/ClassCode/src/data/repository.ts), [supabaseRepository.ts](file:///home/herculano/classcode/ClassCode/src/data/supabaseRepository.ts) (RPCs `list_problem_lists` / `save_problem_list`), [demoRepository.ts](file:///home/herculano/classcode/ClassCode/src/data/demoRepository.ts) e [demoStore.ts](file:///home/herculano/classcode/ClassCode/src/data/demoStore.ts).
- **Interface:** [ProblemListModal.tsx](file:///home/herculano/classcode/ClassCode/src/modals/ProblemListModal.tsx) (criação/edição de listas), [TeacherContentPage.tsx](file:///home/herculano/classcode/ClassCode/src/pages/TeacherContentPage.tsx) (seção *Listas de exercícios*), [ClassesPage.tsx](file:///home/herculano/classcode/ClassCode/src/pages/ClassesPage.tsx) (listas por turma com progresso do aluno), [App.tsx](file:///home/herculano/classcode/ClassCode/src/App.tsx) e [styles.css](file:///home/herculano/classcode/ClassCode/src/styles.css).
- **Testes:** [supabaseRepository.test.ts](file:///home/herculano/classcode/ClassCode/src/data/supabaseRepository.test.ts) e [demoRepository.test.ts](file:///home/herculano/classcode/ClassCode/src/data/demoRepository.test.ts) (`npm run check` aprovado com 101/101 testes).

---

## 2. Configuração de Ambiente (`.env`)

Arquivo criado em [ClassCode/.env](file:///home/herculano/classcode/ClassCode/.env) (ignorado pelo Git):

- `VITE_DATA_MODE=remote` (altere para `demo` se quiser testar apenas no navegador sem Supabase).
- `VITE_SUPABASE_URL` — preencher com a URL do projeto Supabase (ex.: `http://127.0.0.1:54321` local ou `https://<ref>.supabase.co`).
- `VITE_SUPABASE_PUBLISHABLE_KEY` — preencher com a chave *publishable* / *anon* do projeto.
- `JUDGE0_URL=https://ce.judge0.com`

---

## 3. Usuários e Senhas Criados

> [!IMPORTANT]
> Todos os usuários criados pela migration [202612010002_seed_classrooms_and_users.sql](file:///home/herculano/classcode/ClassCode/supabase/migrations/202612010002_seed_classrooms_and_users.sql) compartilham a mesma senha de desenvolvimento:
> **`ClassCode@2026`**

### Professores (`role = 'teacher'`)

| Nome | E-mail | Senha | UUID | Turmas que gerencia |
| --- | --- | --- | --- | --- |
| Prof. Mariana Costa | `mariana.costa@classcode.edu.br` | `ClassCode@2026` | `10000000-0000-4000-8000-000000000001` | Algoritmos e Programação I; Estruturas de Dados e Busca |
| Prof. Ricardo Almeida | `ricardo.almeida@classcode.edu.br` | `ClassCode@2026` | `10000000-0000-4000-8000-000000000002` | Maratona de Programação · Avançado |

### Alunos (`role = 'student'`)

| Nome | E-mail | Senha | UUID | Turmas matriculadas |
| --- | --- | --- | --- | --- |
| Ana Beatriz Lima | `ana.lima@aluno.classcode.edu.br` | `ClassCode@2026` | `10000000-0000-4000-8000-000000000003` | Turma 1, Turma 2 |
| Bruno Henrique Souza | `bruno.souza@aluno.classcode.edu.br` | `ClassCode@2026` | `10000000-0000-4000-8000-000000000004` | Turma 1 *(possui entrega com `changes_requested`)* |
| Camila Rodrigues | `camila.rodrigues@aluno.classcode.edu.br` | `ClassCode@2026` | `10000000-0000-4000-8000-000000000005` | Turma 1 |
| Diego Ferreira | `diego.ferreira@aluno.classcode.edu.br` | `ClassCode@2026` | `10000000-0000-4000-8000-000000000006` | Turma 1 *(tentativa aberta sem entrega)* |
| Eduarda Teixeira | `eduarda.teixeira@aluno.classcode.edu.br` | `ClassCode@2026` | `10000000-0000-4000-8000-000000000007` | Turma 1, Turma 2 |
| Felipe Nogueira | `felipe.nogueira@aluno.classcode.edu.br` | `ClassCode@2026` | `10000000-0000-4000-8000-000000000008` | Turma 1 *(sem tentativas ainda)* |
| Gabriela Pereira | `gabriela.pereira@aluno.classcode.edu.br` | `ClassCode@2026` | `10000000-0000-4000-8000-000000000009` | Turma 2, Turma 3 |
| Henrique Martins | `henrique.martins@aluno.classcode.edu.br` | `ClassCode@2026` | `10000000-0000-4000-8000-000000000010` | Turma 2, Turma 3 |
| Isabela Carvalho | `isabela.carvalho@aluno.classcode.edu.br` | `ClassCode@2026` | `10000000-0000-4000-8000-000000000011` | Turma 2, Turma 3 *(possui entrega com `changes_requested`)* |
| João Pedro Oliveira | `joao.oliveira@aluno.classcode.edu.br` | `ClassCode@2026` | `10000000-0000-4000-8000-000000000012` | Turma 3 *(sem tentativas ainda)* |

---

## 4. Turmas e Códigos de Convite

| # | Turma | Semestre | Código de Convite | UUID | Responsável |
| --- | --- | --- | --- | --- | --- |
| 1 | Algoritmos e Programação I | `2026.2` | `alg2026a` | `20000000-0000-4000-8000-000000000001` | Prof. Mariana Costa |
| 2 | Estruturas de Dados e Busca | `2026.2` | `eda2026b` | `20000000-0000-4000-8000-000000000002` | Prof. Mariana Costa |
| 3 | Maratona de Programação · Avançado | `2026.2` | `maratona26` | `20000000-0000-4000-8000-000000000003` | Prof. Ricardo Almeida |
