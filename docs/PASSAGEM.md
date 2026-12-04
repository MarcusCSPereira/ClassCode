# Registro de passagem

Diário de continuidade do time. **Toda contribuição termina com uma entrada aqui**, para que a próxima pessoa saiba o que foi feito, o que foi verificado e qual é o próximo passo, sem depender de conversa paralela. A entrada mais recente fica no topo.

## Modelo de entrada

Copie o bloco abaixo para o topo da seção [Entradas](#entradas) e preencha.

```markdown
### DD/MM/AAAA · `nome-da-branch` · Responsável

**Itens do backlog:** CC-xx, CC-yy

**Feito**

- O que mudou, do ponto de vista de quem usa ou mantém.

**Estado verificado**

- Comandos executados e resultado (`npm run check`, `npm run test:e2e`, `bash tests/test-db.sh`).
- O que não foi verificado e por quê.

**Decisões tomadas**

- Decisão, motivo e onde foi registrada.

**Ficou de fora / limites conhecidos**

- O que não foi feito ou funciona só em parte.

**Próximo passo esperado**

1. Item do backlog e a primeira ação concreta para quem continuar.

**Bloqueios**

- O que depende de outra pessoa, de uma decisão ou de um serviço externo.
```

## Entradas

### 03/12/2026 · `codex/ambiente-completo-docker` · preparação do PR de integração

**Feito**

- Consolidada a entrega das aulas ilustradas, navegação por turma, laboratórios do professor, correções do judge e ambiente completo com Docker.
- Fontes, figuras e DOCX do relatório acadêmico incluídos, mantendo o recorte histórico da avaliação de novembro e as evoluções posteriores neste diário.
- Branch conferida com `origin/main` em `5cf82ec`; nenhum conflito ou atualização remota pendente nesta preparação. Arquivos de ambiente e backups locais ficam fora do versionamento.

**Estado verificado**

- Última validação do código: `npm run check` com 140 testes em 11 arquivos, `npm run test:e2e` com 48 execuções, `bash tests/test-db.sh` e `npm run test:local` aprovados.
- Revisão no navegador do laboratório conectado, editor e avanço da prévia sem publicação; Docker saudável. `git diff --check` aprovado.

**Próximo passo esperado**

- Publicar o PR para `main`, acompanhar os jobs de qualidade e integrar após aprovação das verificações. Aplicações conectadas fora do ambiente local precisam aplicar as migrations novas antes de usar os laboratórios do professor.

### 03/12/2026 · `codex/ambiente-completo-docker` · CC-29, laboratórios do professor

**Feito**

- Laboratório ampliado de dois para seis algoritmos: busca binária, busca linear, bubble sort, seleção, inserção e somas prefixadas. Vetor/alvo editáveis, exemplos com repetições, negativos, ordem inversa e alvo ausente, velocidade e seleção direta de quadros.
- Professor cria, pré-visualiza, publica, edita e exclui experiências da turma, com orientação, perguntas e desafio associado opcional. Alunos matriculados abrem a experiência pelo laboratório, pela turma ou pela aula.
- Persistência na demonstração e no Supabase; migration `202612030003_teacher_labs.sql`, contrato do repositório e validação de acesso/entrada. A aula só pode referenciar laboratório da própria turma; excluir limpa o vínculo das aulas.
- Anotações separadas por pessoa, experiência, entrada e quadro; gravação imediata para preservar a última alteração ao recarregar. Entradas pessoais não modificam o laboratório publicado.
- Controles da prévia não submetem o formulário; regressão verifica avanço e reinício antes da publicação explícita.
- Manual em [AREA-DO-PROFESSOR.md](AREA-DO-PROFESSOR.md); CC-29 concluído em [ENTREGA-5.md](ENTREGA-5.md).

**Estado verificado**

- `npm run check`: 140 testes em 11 arquivos, TypeScript, build e bundle aprovados.
- `npm run test:e2e`: 48 execuções aprovadas em computador e celular.
- `bash tests/test-db.sh`: permissões, validação, vínculo com aula e exclusão aprovados.
- `npm run test:local`: ciclo real do laboratório, acesso do aluno, recusa de escrita indevida, vínculo com aula, limpeza e judge 4/4 aprovados.
- Migration aplicada ao Docker local. Os testes conectados removem somente os registros temporários que criaram.

**Limites e continuidade**

- As anotações do laboratório ficam no navegador e não alimentam o acompanhamento docente. A criação configura um dos seis algoritmos disponíveis.
- Sem push ou deploy nesta etapa; demais itens do plano preservados.

### 03/12/2026 · `codex/ambiente-completo-docker` · navegação por turma

**Feito**

- Nome e botão **Abrir turma** em Minhas turmas levam a `#classes/<id>`, com dados, aulas, listas e desafios daquela turma.
- **Gerenciar aulas e desafios** abre `#teacher-content/<id>`, com seletor de turma, questões em todos os estados, exportação filtrada e turma selecionada nos formulários de criação.
- Abertura de aulas/desafios preserva a origem para **Voltar à turma**. URLs filtradas sobrevivem à recarga; IDs indisponíveis não mostram conteúdos de outras turmas.
- Instruções atualizadas em [AREA-DO-PROFESSOR.md](AREA-DO-PROFESSOR.md). Sem alterações de banco.

**Estado verificado**

- `npm run check`: TypeScript, 134 testes em 11 arquivos, build e inspeção do bundle aprovados.
- `npm run test:e2e`: 44 execuções aprovadas, incluindo quatro novas em `tests/classrooms.spec.ts` para professor e aluno, computador e celular.
- `npm run local:up`: aplicação reconstruída e saudável com dados preservados.

**Continuidade**

- A versão local está em `http://127.0.0.1:5173/#classes`. Nenhum commit, push ou deploy realizado nesta etapa.

### 03/12/2026 · `codex/ambiente-completo-docker` · aulas completas e ilustradas

**Feito**

- Seis aulas de exemplo reescritas com pré-requisitos, objetivos, explicações passo a passo, código, testes de fronteira, erros frequentes, exercícios e respostas comentadas. Desafios relacionados da própria turma e materiais oficiais vinculados.
- Seis ilustrações originais em `public/lessons/`, textos em `content/lessons/` e gerador em `scripts/build-lesson-content.mjs`.
- Leitura com índice de tópicos, estimativa de tempo, imagens com legenda e alternativa textual, tabelas e respostas recolhidas. Editor orienta a marcação; renderização continua sem injetar HTML.
- Migration `202612030002_enrich_lessons.sql` aplicada no Supabase local e aplicação Docker reconstruída. Ela atualiza somente as seis aulas de exemplo; outras aulas são preservadas.
- Orientações de manutenção e exemplos de marcação em [AREA-DO-PROFESSOR.md](AREA-DO-PROFESSOR.md).

**Estado verificado**

- `npm run check`: 134 testes em 11 arquivos, TypeScript, build e inspeção do bundle aprovados.
- `npm run test:e2e`: 40 execuções aprovadas, incluindo imagem carregada, tabela e abertura de resposta em computador e celular.
- `bash tests/test-db.sh`: aprovado com a nova migration.
- Exemplos Python executados, com comparações independentes para busca binária, troco e seleção de atividades. Aula conectada e seis ilustrações revisadas no navegador.

**Continuidade**

- Para visualizar: `npm run local:up` e acessar uma aula da turma. O conteúdo já está no banco local; mudanças futuras devem usar o editor ou outra migration, sem reescrever a aplicada.
- Nenhum deploy ou push realizado. A atualização das aulas não altera o relatório acadêmico já entregue.

### 03/12/2026 · `codex/ambiente-completo-docker` · atualização local e ambiente completo

**Feito**

- `main` atualizada por avanço direto até `5cf82ec`, incluindo aulas completas, listas, dados de exemplo e correções dos fluxos. A integração está nesta branch, baseada nessa `main`.
- Alterações locais de 25/11 e arquivos de relatório preservados. Backup anterior à atualização mantido no stash `codex: backup local antes de atualizar ambiente completo 2026-12-03`. Conflitos de `ProblemPage` resolvidos mantendo o cronômetro novo e o cancelamento do judge; registros de passagem dos dois lados mantidos.
- Supabase CLI 3.5.0 fixada nas dependências; `Dockerfile`, `compose.yaml` e comandos `local:up`, `local:down` e `local:status`.
- Supabase em containers com 13 migrations aplicadas e dados fictícios carregados; aplicação em container próprio, no modo conectado. `.env.docker.local` gerado e ignorado pelo Git, somente com configuração pública do navegador.
- Teste de integração `npm run test:local` e instruções em [AMBIENTE-LOCAL.md](AMBIENTE-LOCAL.md).

**Estado verificado**

- `npm run check`: 131 testes em 11 arquivos, TypeScript, build e verificação de casos ocultos aprovados.
- `npm run test:e2e`: 40 execuções aprovadas (20 cenários, computador e celular), incluindo aulas completas e listas.
- `bash tests/test-db.sh`: asserções aprovadas no banco temporário.
- `npm run test:local`: sessões reais de professora e aluna, turmas, aulas, listas, questões, acompanhamento restrito, judge autenticado com casos do banco (4/4) e recusa de acesso anônimo.
- `local:up` repetido com volumes existentes: nenhuma migration reaplicada ou dado apagado; web reconstruída e saudável.
- Interface conectada conferida com a conta fictícia de Mariana: duas turmas, quatro aulas publicadas, oito desafios publicados e quatro listas. Página de aulas e desafios aberta no navegador.

**Limites e continuidade**

- Ambiente de desenvolvimento, sem deploy na nuvem. O Judge0 utilizado pelo executor é externo e exige internet.
- Os relatórios já gerados permanecem no recorte anterior; esta atualização não reescreve os documentos acadêmicos.
- Para continuar: Docker aberto e `npm run local:up`. Para parar sem apagar dados: `npm run local:down`.

### 03/12/2026 · `feat/entrega-5-aulas-laboratorios` · Franco Borba (com Claude Code) · Entrega 5, fatia 2 / CC-27

**Itens do backlog:** CC-27 (concluído no código; falta a verificação completa, ver abaixo).

**Feito** (commit `4470f05`)

- Migration `202612030001_complete_lessons.sql`:
  - `private.lessons` ganhou data, objetivos, exemplo de código, laboratório e materiais;
  - nova tabela `private.lesson_problems` guarda os desafios da aula, todos da própria turma;
  - RPCs `save_lesson(payload)` (criar e editar, sem trocar de turma) e `delete_lesson(lid)`, só para o dono;
  - `list_lessons` devolve os campos novos, e o aluno recebe só os desafios publicados.
- `saveLesson` / `deleteLesson` nos dois repositórios, com `validateLesson` / `normalizeLesson` em `domain.ts`.
- `LessonEditorModal` substitui o `CreateLessonModal`. O conteúdo aceita uma marcação leve, lida por `lessonText.ts` sem injetar HTML: `##` para subtítulos, `-` e `1.` para listas, e blocos de código entre linhas com três crases.
- Página da aula (`#lesson/<id>`, `LessonPage`):
  - mostra objetivos, conteúdo, exemplo de código, os desafios com o progresso do aluno, o botão do laboratório e os materiais;
  - o professor edita e exclui a aula, com confirmação antes de excluir.

**Estado verificado**

- `tsc` e 111 testes de unidade passaram.
- `bash tests/test-db.sh` passou, com as verificações novas de aulas.
- E2E de aulas: 4 de 4 (desktop e celular).
- **Não rodados depois desta fatia** (a sessão atingiu o limite de uso): `npm run check` completo, a suíte E2E inteira e a revisão visual.

**Próximo passo esperado**

1. Rodar `npm run check` e `npm run test:e2e` completos e revisar visualmente a página da aula e o editor (claro e escuro, celular). Marcar CC-27 como concluído no PLANO.
2. Fatia 3 (CC-28): respostas da turma em Minhas turmas, com o código anexado à conclusão. O plano está em [ENTREGA-5.md](ENTREGA-5.md).
3. Fatia 4 (CC-29): laboratórios.

**Bloqueios**

- Nenhum. Homologar no Supabase real continua dependendo da decisão E1.

### 03/12/2026 · `feat/entrega-5-aulas-laboratorios` · Franco Borba (com Claude Code) · Entrega 5, fatia 1 / CC-26

**Itens do backlog:** CC-26 (concluído). Plano da entrega em [ENTREGA-5.md](ENTREGA-5.md).

**Feito**

- A branch parte da `main` atualizada (`657c192`), com os PRs #4, #6 (aulas) e #7 (listas e seeds).
- **Primeiro commit:** remove `docs/migration-alteracoes-e-acessos.md:Zone.Identifier`, que quebrava o `git pull` no Windows. O nome com `:` não pode existir no NTFS.
  - Quem estiver no Windows antes deste merge pode atualizar a `main` com `git fetch` e `git branch -f main origin/main`, sem fazer checkout dela.
- **Cronômetro do desafio:** `attemptClock` (em `src/lib/domain.ts`) mede da primeira abertura até a conclusão.
  - Na conclusão, o relógio para e mostra "Concluído em 25 min".
  - Depois de 24 horas aberto, mostra "Aberto há 3 dias".
  - A tela só atualiza a cada segundo enquanto o relógio corre ou alguma dica ainda está bloqueada.
- Docs: ENTREGA-5 (novo), PLANO (CC-26 a CC-29) e VALIDACAO.

**Estado verificado**

- `npm run check`: 104 testes de unidade, build e checagem do bundle passaram.
- `npm run test:e2e`: 34 de 34, incluindo o cenário novo do cronômetro com o relógio do navegador controlado.

**Decisões tomadas**

- O tempo continua contando da primeira abertura, a mesma origem das dicas. Não mede tempo ativo na tela.

**Ficou de fora / limites conhecidos**

- Os PRs #6 e #7 entraram sem entrada neste registro. O que eles fizeram está resumido em [ENTREGA-5.md](ENTREGA-5.md#2-situação-encontrada) e em `docs/AREA-DO-PROFESSOR.md`.

**Próximo passo esperado**

1. Fatia 2 (CC-27) nesta branch: aulas completas (migration nova para `private.lessons`, `saveLesson` / `deleteLesson`, editor e página da aula).

**Bloqueios**

- Nenhum para as fatias 2 a 4. Homologar no Supabase real continua dependendo da decisão E1.

### 25/11/2026 · `codex/judge-apresentacao` · Marcus Pereira com assistência do Codex

**Itens do backlog:** revisão corretiva de CC-22 e dos retornos de CC-14 para a apresentação de 25/11. Sem ampliação para CC-23.

**Feito**

- Submissão assíncrona e acompanhamento de respostas só com token; prazo de requisição e de execução total, sem devolver fila ou processamento como resultado final.
- Transporte com codificação Base64. Reproduzido erro HTTP 400 do Judge0 público ao ler diagnóstico de compilação com `base64_encoded=false`; a consulta codificada corrigiu o retorno.
- Validação das respostas no navegador, mensagens de indisponibilidade, cancelamento de pedidos obsoletos e limpeza do resultado ao executar novamente, editar ou trocar linguagem.
- Validação docente impede edição ou publicação durante a execução e não reutiliza o resultado anterior.
- Proteção também do `stderr` de casos ocultos; autenticação e leitura de casos remotos têm prazo e resposta JSON de falha.
- Comandos `npm run apresentacao` e `npm run test:judge:live`; instruções no README e em JUDGE-API.

**Estado verificado**

- `npm run check`: TypeScript, 118 testes, build e checagem de ausência das amostras de casos ocultos no bundle aprovados.
- `npm run test:e2e`: 34 execuções aprovadas, em computador e celular. Inclui descarte de resposta após troca da linguagem e validação docente bloqueada durante o pedido.
- `npm run test:judge:live`: sete cenários aprovados contra o Judge0 público pelo servidor local. Python, C++17 e Java aceitos em 4/4 casos; resposta incorreta em caso oculto, compilação, execução e tempo retornam seus respectivos resultados.
- Conferência adicional na interface com serviço real: Python aceito em 4/4 e C++ exibindo diagnóstico de compilação. Capturas em `output/validacao-judge/`.
- Não repetido o teste de banco, pois não houve alteração de SQL nem de regras de acesso. Não houve implantação da função em Supabase real.

**Decisões tomadas**

- Falha de conexão, fila ou diagnóstico não marca a solução do aluno como incorreta. A espera tem limite e permite nova tentativa.
- A apresentação local utiliza servidor Vite e serviço externo real; não oferece execução irrestrita dentro do processo web nem simula resultados para a demonstração.
- O relatório final já entregue preserva o recorte da versão de 24/11. As correções posteriores e seus novos resultados constam desta entrada e de VALIDACAO.

**Ficou de fora / limites conhecidos**

- O site estático não hospeda o servidor. Uso remoto autenticado continua exigindo Supabase configurado e publicação da função.
- Resultado verificado persistente e limite de frequência por estudante continuam no escopo de CC-23. A revisão não declara essas funcionalidades concluídas.

**Próximo passo esperado**

1. Para o ensaio local, abrir `http://127.0.0.1:4173` com `npm run apresentacao` em execução. Repetir o teste real caso a rede ou o provedor mude.
2. Para publicação remota, configurar e homologar a função e as contas em projeto Supabase; depois executar CC-23.

**Bloqueios**

- Nenhum para a apresentação local validada. A publicação remota depende do ambiente Supabase e das credenciais do operador.

### 24/11/2026 · `feat/entrega-4-professor` · Franco Borba (com Claude Code) · Entrega 4, fatia 4 / CC-25

**Itens do backlog:** CC-25 (concluído). Com ele, as fatias 1, 3 e 4 da Entrega 4 estão prontas nesta branch; a fatia 2 (CC-23) depende do Supabase real.

**Feito**

- **Banco** (commit `06e1c2a`), migration `202611240003_teacher_review.sql`:
  - tabela `progress_reviews` ligada à conclusão: reabrir apaga a revisão, e mudar a evidência a zera (trigger);
  - RPC `review_progress(pid, sid, review_status, review_comment)`, só para o dono: `reviewed`, `changes_requested` (exige comentário) ou `clear`;
  - RPC `rotate_invite(cid)`, só para o dono: o código antigo para de valer e as matrículas continuam;
  - `my_activity` e `classroom_activity` devolvem `review`.
- **Script de operador** `supabase/scripts/promote-teacher.sql`: promove ou revoga professor por e-mail.
- **Contrato:** `ActivityRow.review`, `reviewProgress`, `rotateInvite` e os erros `report_required` / `invalid_review`, nos dois repositórios. A atividade da demo inclui a evidência.
- **Métricas:** `reviewed` / `changesRequested` por aluno, revisão no mapa ("· revisada", "· ajuste pedido") e duas colunas novas no CSV.
- **Painel do professor:**
  - o nome do aluno na tabela do acompanhamento ("Ver detalhes de …") abre `StudentDetailModal`, com cada questão aberta, a evidência, a revisão e as ações "Marcar como revisada", "Pedir ajuste" (comentário obrigatório) e "Desfazer revisão";
  - depois de cada ação, o painel recarrega;
  - na turma fictícia, o detalhe é somente leitura.
- **Tela do desafio:** o aluno vê o "Retorno do professor" na área de envio: revisada, ou ajuste pedido com o comentário e a orientação para atualizar a evidência.
- **Turmas:** "Gerar novo código" nas turmas do professor, com confirmação. A ação não aparece na turma fictícia.
- **Turma fictícia:** toda conclusão tem evidência, e há um exemplo de cada revisão (Aline M.: revisada; Elisa T.: ajuste pedido com comentário).
- **Correção do tema escuro** (o problema existia antes desta fatia): os campos de formulário tinham fundo branco com texto claro e ficavam ilegíveis. Agora usam `--surface-muted`.
- **Docs:** ENTREGA-4 (fatia concluída e decisões), PLANO (CC-25 concluído), VALIDACAO, ARQUITETURA (RPCs, revisão e provisionamento pelo script), DESIGN e README.

**Estado verificado**

- `npm run check`: 99 testes de unidade, build e checagem do bundle passaram.
- `npm run test:e2e`: 32 de 32, com três cenários novos em desktop e celular:
  - ida e volta da revisão: pedir ajuste → o aluno vê → atualiza a evidência → o pedido some → o professor marca revisada → o aluno vê;
  - detalhe somente leitura na turma fictícia;
  - troca do convite: o código antigo é recusado e o novo entra.
- `bash tests/test-db.sh` (PostgreSQL 18.1): passou.
- Revisão visual do detalhe do aluno (desktop e celular escuros, celular claro, sem rolagem horizontal) e do retorno na tela do desafio.
- Não verificado: Supabase real (migrations `202611240001` a `0003`, script de promoção, Edge Function) e Judge0 real.

**Decisões tomadas**

Registradas em [ENTREGA-4.md](ENTREGA-4.md#decisões-tomadas-na-implementação). As principais:

- a revisão é acompanhamento, não nota, e não muda a conclusão autodeclarada;
- "ajuste pedido" exige comentário;
- evidência nova zera a revisão;
- trocar o convite não desmatricula ninguém;
- promover professor é só por script de operador.

**Ficou de fora / limites conhecidos**

- O aluno não recebe notificação: ele vê o retorno ao abrir o desafio. Não há lista de "retornos pendentes".
- A revisão não guarda histórico: só vale a última.
- O detalhe do aluno mostra só as questões publicadas da turma acompanhada.

**Próximo passo esperado**

1. **Revisar e integrar** a branch `feat/entrega-4-professor` (fatias 1, 3 e 4) em `main` por PR. O push e o PR ficam com o time.
2. **Com o projeto Supabase (decisão E1):**
   - aplicar as migrations `202611240001`, `202611240002` e `202611240003` e o seed;
   - publicar a Edge Function `judge-submit` com os segredos do Judge0 (nunca em `VITE_*`);
   - promover um professor com `supabase/scripts/promote-teacher.sql`;
   - repetir no modo remoto o fluxo completo: criar turma, importar a trilha, ciclo da questão, aluno entra e conclui, revisão com pedido de ajuste e troca do convite.
3. **Fatia 2 (CC-23)**, depois do item 2: submissões salvas, limite de frequência e "Aceito" como conclusão verificada no painel e no CSV.

**Bloqueios**

- E1 (projeto Supabase), E2 (qual Judge0) e E3 (novo prazo) seguem com o time.

### 24/11/2026 · `feat/entrega-4-professor` · Franco Borba (com Claude Code) · Entrega 4, fatia 3 / CC-24

**Itens do backlog:** CC-24 (concluído); CC-05 fica atendido por ele

**Feito**

- **Banco:** a migration `202611240002_problem_lifecycle.sql` acrescenta `archived_at` e `updated_at` às questões e cria:
  - `save_problem`: cria rascunho ou edita questão própria, com 3 dicas e até 19 casos ocultos; o exemplo é sempre o caso 1;
  - `get_problem_for_edit`: só o dono; devolve dicas, casos, estado e quantos alunos abriram;
  - `set_problem_status`: rascunho, publicada ou arquivada.
  - `list_problems` passou a mostrar ao dono os rascunhos e as arquivadas, com o campo `status`.
- **Repositório:** os mesmos três métodos no `DemoRepository` e no `SupabaseRepository`. Os tipos ganharam `ProblemStatus`, `ProblemTest`, `ProblemInput` e `EditableProblem`, e as listagens nunca levam casos ocultos.
- **Painel do professor:** "Seus desafios publicados" virou **"Suas questões"** (`TeacherProblemList`), com o estado e as ações de cada um:
  - rascunho: editar e validar e publicar;
  - publicada: abrir, editar e arquivar;
  - arquivada: restaurar como rascunho.
- **Editor (`ProblemEditor`):** preenchido na edição, com a seção "Casos de teste ocultos", os botões "Salvar rascunho" / "Salvar e validar" e um aviso quando alunos já abriram a questão.
- **Janelas novas:**
  - `PublishProblemModal` roda a solução de referência no judge e só habilita "Publicar para a turma" com "Aceito"; "Publicar sem validar" é explícito;
  - `ConfirmModal` confirma o arquivamento.
- **Aluno, trilha e métricas** usam só questões publicadas. No modo demo, as questões locais enviam ao judge local o exemplo e os casos ocultos.
- `.gitattributes` mantém os `.sh` em LF.
- ARQUITETURA, PADRAO-QUESTAO, DESIGN, README, ENTREGA-4, PLANO e VALIDACAO atualizados.

**Estado verificado**

- `npm run check`: 93 testes de unidade, build e checagem do bundle passaram.
- `npm run test:e2e`: 26 de 26, incluindo o ciclo completo do professor.
- `bash tests/test-db.sh` (PostgreSQL 18.1): passou, com negações para aluno e outro professor.
- Revisão visual em desktop claro e celular escuro.
- Não verificado: Supabase real e Judge0 real.

**Decisões tomadas**

Registradas em [ENTREGA-4.md](ENTREGA-4.md#decisões-tomadas-na-implementação). As principais:

- validar é recomendado, mas não obrigatório;
- questão publicada pode ser editada, com aviso, sem versionamento;
- arquivar tira a questão dos alunos e do acompanhamento;
- o catálogo da demo não é editável.

**Ficou de fora / limites conhecidos**

- O E2E antigo "professor cria turma e questão" mudou de propósito: publicar agora passa pelo rascunho.
- Sem versionamento de questões publicadas.
- A validação usa o judge configurado; no site estático só resta "Publicar sem validar".

**Próximo passo esperado**

1. Fatia 4 (CC-25) nesta branch: detalhe do aluno com evidência, revisão com comentário visível ao aluno, troca do código de convite e script de promoção de professor.
2. Com o projeto Supabase: aplicar as migrations `202611240001` e `202611240002` e o seed, e repetir o ciclo do professor no modo remoto.

**Bloqueios**

- E1 (projeto Supabase) para homologar no remoto.

### 24/11/2026 · `feat/entrega-4-professor` · Franco Borba (com Claude Code) · Entrega 4, fatia 1 / CC-22

**Itens do backlog:** análise da Entrega 4 ([ENTREGA-4.md](ENTREGA-4.md)) e CC-22 (concluído)

**Feito**

- **Análise da `main` (`db61880`):** o "Executar código" só funcionava no `npm run dev`. No site publicado dava "HTTP 405" (404 em outras hospedagens), porque `/api/judge/submit` só existe no servidor do Vite. Diagnóstico, fluxo do professor e fatias em [ENTREGA-4.md](ENTREGA-4.md).
- **Judge dividido entre navegador e servidor:**
  - `src/lib/judge.ts` (navegador) escolhe o endereço, envia só o código e traduz erros (404/405 → "confira se a função judge-submit foi publicada").
  - `supabase/functions/_shared/judge0.ts` executa no Judge0 e nunca devolve a saída de caso oculto.
  - `supabase/functions/_shared/judgeHandler.ts` valida o corpo e responde 400/401/403/422/502.
  - Os dois arquivos de `_shared` servem tanto o servidor local quanto a função.
- **Endereço:** `VITE_JUDGE_URL`. Vazio = servidor local no `npm run dev`, função `judge-submit` no modo remoto e **nenhum judge no build estático** (botão desabilitado com explicação); `off` desliga.
- **Casos de teste no servidor:**
  - a migration `202611240001_judge_tests.sql` cria `private.problem_tests` e os casos dos modelos da trilha, copiados ao importar a trilha;
  - a RPC `judge_cases(pid, requester)` só pode ser chamada com a chave de serviço e aceita o dono da turma (inclusive rascunho) ou um aluno matriculado em questão publicada;
  - o seed traz os 31 casos e preenche turmas importadas antes;
  - a ligação deixou de depender do título da questão.
- **Edge Function:** identifica o aluno pela sessão (`/auth/v1/user`) e busca os casos pela RPC; só importa arquivos de `supabase/functions/`.
- **Servidor local:** casos do catálogo em `src/server/demoJudgeCases.ts` (a interface não importa). Questões criadas na demo local mandam os próprios casos na requisição.
- `scripts/check-bundle.mjs` entrou no `npm run check`: falha se um caso oculto aparecer no bundle.
- `tests/test-db.sh` roda no Windows (Git Bash) usando `127.0.0.1:54329`.
- README, ARQUITETURA, JUDGE-API, PLANO (CC-22 a CC-25 e aviso de prazo vencido), VALIDACAO e `.env.example` atualizados.

**Estado verificado**

- `npm run check`: TypeScript, 87 testes de unidade, build e checagem do bundle passaram.
- `npm run test:e2e`: 24 de 24.
- `bash tests/test-db.sh` com PostgreSQL 18.1 no Windows: passou, com as verificações novas de `judge_cases`.
- Servidor local real: 400, 422 e 405 conferidos com `curl`.
- Não verificado: deploy da função, Judge0 real e Supabase real.

**Decisões tomadas**

- O contrato `JudgeGateway` perdeu `getResult`: nenhuma tela usava e a função responde de forma síncrona.
- No modo remoto sem `VITE_JUDGE_URL`, o padrão é a função do próprio projeto: quem publica as migrations publica também a função.
- Correção da análise inicial: o bundle publicado **não** continha casos ocultos (o minificador os removia); o risco era o módulo compartilhado com a tela.

**Ficou de fora / limites conhecidos**

- Resultado do judge não é salvo e não há limite de frequência (fatia 2 / CC-23, fora desta rodada).
- Questões criadas na demo local ainda só têm o exemplo como caso; a fatia 3 acrescenta casos ocultos no editor.

**Próximo passo esperado**

1. Fatia 3 (CC-24) nesta mesma branch: rascunho, casos ocultos no editor, validação com solução de referência, publicar, editar e arquivar.
2. Quem tiver o projeto Supabase: aplicar a migration nova e o seed, publicar `judge-submit` (passo a passo em [JUDGE-API.md](JUDGE-API.md#publicar-no-supabase)) e testar um envio real.

**Bloqueios**

- E1 (projeto Supabase) e E2 (qual Judge0) continuam abertas para homologar.

### 10/11/2026 · `codex/cc-03-remote-attempt-hints` · Codex · CC-02/03/04/05/06/07/18/20

**Itens do backlog:** recomendações pendentes da passagem de Lucca concluídas no código e no banco local; homologação em Supabase real bloqueada por ausência de projeto/credenciais

**Feito**

- O modo de dados agora é explícito (`VITE_DATA_MODE=demo|remote`). O demo preserva a experiência local; uma configuração remota incompleta mostra erro e não cai silenciosamente no demo.
- Supabase Auth foi conectado com cadastro de estudante, login, logout, recuperação de senha, sessão persistida/renovada e perfil carregado do servidor. O seletor público de papel só existe no demo; professores continuam sendo promovidos por operador.
- `SupabaseRepository` implementa integralmente perfil, turmas, importação da trilha-base, questões, tentativa, dicas, evidência, reabertura e atividade. Payloads são validados antes de chegar às telas e erros conhecidos viram `RepositoryError`.
- A UI remota lê turmas, questões e atividade reais, atualiza os dados depois das escritas e usa o horário de tentativa do servidor. Criação/entrada em turma, publicação de questão, dicas, progresso e painel do professor usam o mesmo contrato do demo.
- A migration `202611100001_remote_flows.sql` acrescenta RPCs server-authoritative e as tabelas privadas da trilha-base. `seed.sql` contém sete modelos com três dicas; `import_base_trail` é restrita ao proprietário e idempotente.
- As asserções SQL cobrem negação anônima, papel do perfil, listagens filtradas, convite oculto para aluno, publicação, evidência/reabertura e importação 7→0.
- O callback do laboratório foi estabilizado, removendo o aviso preexistente `Maximum update depth exceeded`.
- O E2E pendente do CC-12 abre o laboratório pelo desafio `binary`, grava previsão/explicação e confirma a persistência ao navegar e recarregar.

**Estado verificado**

- TypeScript estrito: passou.
- Vitest: **72 testes em 7 arquivos** passaram.
- Build Vite de produção: passou.
- Playwright: **22 de 22** fluxos passaram em desktop e celular; o aviso de profundidade máxima do laboratório não reapareceu.
- PostgreSQL 16.13: bootstrap, todas as migrations, seed e `tests/database.sql` passaram em cluster temporário, encerrado e removido ao final.
- Não verificado: Supabase real, JWT/PostgREST reais e fluxo entre dois navegadores, porque não existe `.env` nem projeto de desenvolvimento configurado neste ambiente.

**Decisões tomadas**

- O frontend usa somente a chave publicável; `service_role` e a promoção de professor não entram no bundle.
- Textos de dicas não aparecem em `list_problems`; entram no cliente apenas por `get_hint` depois da autorização e do prazo do servidor.
- A importação da trilha fica dentro do fluxo de criação da turma e é atômica/idempotente no banco.
- Rascunhos de código e reflexões do laboratório permanecem locais; isso está explicitado e não é apresentado como sincronização remota.

**Ficou de fora / limites conhecidos**

- A recomendação “aplicar no Supabase de desenvolvimento” não pôde ser executada sem URL, chave publicável e autoridade sobre um projeto. Não foram usadas credenciais fictícias.
- Edição/arquivamento de questões, rotação/expiração de convite, revisão docente e Judge0 continuam no backlog geral; não faziam parte das recomendações de continuidade atribuídas a Lucca nesta rodada.

**Próximo passo esperado**

1. Criar/indicar o projeto Supabase de desenvolvimento, aplicar migrations/seed e executar CC-09 com dois professores, dois alunos e um intruso via JWT/PostgREST real.
2. Depois da homologação, executar CC-10: fluxo completo em dois navegadores/dispositivos, celular/teclado, estados de rede, sessão expirada e ensaio reproduzível.
3. Só então priorizar edição/arquivamento de questões e rotação/expiração de convites ou o gateway Judge0, conforme o escopo do time.

**Bloqueios**

- É necessária configuração/autoridade de um projeto Supabase de desenvolvimento para encerrar a homologação real. Nenhum segredo deve ser registrado no repositório ou no PR.

### 10/11/2026 · `codex/cc-03-remote-attempt-hints` · Codex · CC-03

**Itens do backlog:** CC-03 (fatia de tentativa e dicas concluída no adaptador remoto)

**Feito**

- `src/data/supabaseRepository.ts` agora implementa `startAttempt()` sobre a RPC `start_attempt`, preservando o horário de início devolvido pelo servidor.
- `revealHint()` passou a chamar `get_hint` com o problema e o ordinal solicitados; o conteúdo só entra no cliente depois da autorização e do relógio do servidor.
- As duas operações validam o formato da resposta e reutilizam o mapeamento existente de exceções SQL para `RepositoryError`.
- `src/data/supabaseRepository.test.ts` cobre nomes e argumentos das RPCs, retornos válidos, erros conhecidos e payloads inválidos.
- A migration de CC-18 e todas as asserções SQL foram homologadas em um cluster temporário PostgreSQL 16.13, encerrado e removido ao final.

**Estado verificado**

- TypeScript estrito (`tsc --noEmit`): passou.
- Vitest: **69 testes em 7 arquivos** passaram; o arquivo do repositório Supabase tem 10 testes.
- Build de produção (`vite build`): passou.
- Playwright: **20 de 20** fluxos passaram em desktop e celular.
- PostgreSQL 16.13: bootstrap, todas as migrations, seed e `tests/database.sql` passaram em cluster temporário.
- A aplicação continuou disponível localmente em `http://127.0.0.1:5173/`.

**Decisões tomadas**

- A entrega ficou restrita às operações que já possuem RPCs estáveis no backend, sem ligar um modo remoto incompleto à interface.
- O adaptador continua dependendo apenas do contrato mínimo `SupabaseRpcClient`; a instalação e configuração do cliente real ficam junto de CC-02/CC-03, quando houver ambiente Supabase de desenvolvimento.
- Nenhuma leitura automática chama `get_hint`: a RPC continua reservada à ação explícita de revelar a dica, preservando a métrica de uso.

**Ficou de fora / limites conhecidos**

- O frontend ainda usa somente `DemoRepository`; `src/data/index.ts` não seleciona o repositório Supabase.
- `listClassrooms`, criação/entrada em turma, `listProblems`, publicação, `reportProgress` e `reopenProblem` ainda lançam `CC-03 pendente` no adaptador remoto.
- A homologação foi feita em PostgreSQL local com Auth emulado; ainda falta um projeto Supabase de desenvolvimento com JWT/PostgREST reais.
- A suíte E2E registrou o aviso preexistente `Maximum update depth exceeded` em cenários do laboratório, embora os 20 fluxos tenham passado. Esta entrega não modifica o laboratório.

**Próximo passo esperado**

1. **CC-01/CC-02:** definir o projeto Supabase de desenvolvimento e conectar Auth real sem expor seleção pública de papel.
2. **CC-03:** implementar uma próxima fatia pequena de leitura, começando por `listClassrooms()` e `listProblems()`, com estados de carregamento/erro antes de ligar as telas.
3. Depois implementar `reportProgress()` e `reopenProblem()`, mantendo conclusão autodeclarada separada de revisão e Accepted.

**Bloqueios**

- Falta a configuração do projeto Supabase de desenvolvimento para homologação com JWT e PostgREST reais.

### 09/11/2026 · `feat/entrega-3-mvp` · Codex · CC-12

**Itens do backlog:** CC-12 (concluído no modo demo)

**Feito**

- O laboratório visual agora associa cada replay a um tópico e a um desafio do catálogo em [`src/lib/visualLabs.ts`](src/lib/visualLabs.ts): busca binária ↔ `search` / `binary`; bubble sort ↔ `complexity` / `distinct`.
- [`src/components/Visualizer.tsx`](src/components/Visualizer.tsx) passou a consumir a definição da visualização selecionada, mantendo o replay determinístico e expondo o quadro atual para a página registrar reflexão por passo.
- [`src/pages/LabPage.tsx`](src/pages/LabPage.tsx) ganhou contexto pedagógico da experiência selecionada, com campos locais de **previsão** e **explicação** por quadro, salvos em `localStorage`.
- Ao abrir o laboratório a partir de um desafio, o app mantém o contexto e já destaca a visualização correspondente em [`src/App.tsx`](src/App.tsx).
- Novo teste unitário [`src/lib/visualLabs.test.ts`](src/lib/visualLabs.test.ts) garante que as associações existem e que o replay segue determinístico.
- [`src/styles.css`](src/styles.css) foi ajustado para acomodar os novos blocos de associação e reflexão, incluindo tema escuro.

**Estado verificado**

- `npm run typecheck`: passou.
- `npx vitest run src/lib/visualLabs.test.ts src/lib/domain.test.ts`: passou.
- Não executado: `npm run test:e2e` e `npm run check`; a entrega alterou a UI, mas foquei na validação unitária do comportamento novo.

**Decisões tomadas**

- As reflexões do laboratório ficaram locais ao navegador e fora do `Repository`, porque o backlog não pede persistência remota para CC-12.
- O vínculo entre visualização e desafio foi centralizado em `src/lib/visualLabs.ts`, para evitar espalhar regras pela UI e preservar o replay determinístico.

**Ficou de fora / limites conhecidos**

- A previsão/explicação ainda não entra em relatório do professor nem em exportação.
- Só os desafios `binary` e `distinct` possuem visualização associada; os demais continuam abrindo o laboratório no replay padrão de busca binária.
- Não houve teste E2E cobrindo a escrita das reflexões no navegador.

**Próximo passo esperado**

1. **CC-03 ou CC-20:** retomar um item de plataforma pequeno, sem reabrir a tentativa de migrar toda a UI de uma vez.
2. Se a frente pedagógica voltar ao laboratório, adicionar cenário E2E para abrir o laboratório a partir de `binary`, escrever reflexão e confirmar que o texto persiste ao navegar.

**Bloqueios**

- Nenhum para o CC-12 no modo demo.

### 09/11/2026 · `feat/entrega-3-mvp` · Codex · CC-18

**Itens do backlog:** CC-18 (parcialmente concluído no banco local; falta homologar em PostgreSQL/Supabase real)

**Feito**

- Nova migration [`supabase/migrations/202611090001_activity_rpc.sql`](supabase/migrations/202611090001_activity_rpc.sql) com as RPCs `public.my_activity()` e `public.classroom_activity(cid uuid)`.
- As duas RPCs retornam JSON no formato consumido pela camada de atividade: `studentId`, `problemId`, `startedAt`, `hintViews`, `reportedAt`, `verification` e `evidence`; `classroom_activity` também devolve `roster`.
- `my_activity()` exige usuário autenticado e devolve apenas as tentativas do próprio usuário.
- `classroom_activity()` exige que o chamador seja o proprietário da turma; aluno da turma, aluno de fora e outro professor recebem negação.
- Novo arquivo [`src/data/supabaseRepository.ts`](src/data/supabaseRepository.ts) com a base do repositório remoto. Por enquanto, ele já implementa apenas `myActivity()` e `classroomActivity()` sobre RPCs, com parsing e validação do payload.
- Novo teste unitário [`src/data/supabaseRepository.test.ts`](src/data/supabaseRepository.test.ts) cobrindo parsing, nome/argumentos das RPCs, mapeamento de erros conhecidos e falha em payload inválido.
- `tests/database.sql` agora cobre grants das duas RPCs, isolamento de leitura, formato básico do retorno e a garantia de que `my_activity()` não devolve atividade de outro aluno.
- `tests/test-db.sh` passa a aplicar **todas** as migrations de `supabase/migrations/*.sql`, em ordem lexicográfica, em vez de listar só a migration inicial.
- `src/data/repository.ts` foi alinhado para o modo remoto com `authentication_required` e `evidence?: string` em `ActivityRow`.

**Estado verificado**

- `npm run typecheck`: passou.
- `npx vitest run src/data/supabaseRepository.test.ts`: 5 testes passaram.
- `bash tests/test-db.sh`: **não executado por completo** nesta máquina porque `initdb` não está disponível no PATH (`initdb: command not found`).
- Não executado: `npm run test:e2e` e `npm run check`; esta entrega não alterou a UI.

**Decisões tomadas**

- As RPCs retornam `jsonb`, com chaves em camelCase, para reduzir o mapeamento futuro no `supabaseRepository`.
- `evidence` já entra no payload de atividade para permitir reidratar o modal de conclusão no modo remoto sem uma consulta extra.
- O teste de banco foi generalizado para aplicar todas as migrations novas automaticamente.

**Ficou de fora / limites conhecidos**

- O frontend ainda não usa essas RPCs: o `supabaseRepository` existe, mas não está ligado em `src/data/index.ts` nem no `App`.
- No `supabaseRepository`, todos os métodos além de `myActivity()` e `classroomActivity()` ainda lançam `"CC-03 pendente"`.
- A migration não foi homologada em PostgreSQL local nem em um projeto Supabase real por falta de `initdb` e de credenciais/ambiente.
- A UI ainda depende do `demoStore` para nome, papel, turmas, progresso e rascunhos.

**Próximo passo esperado**

1. **Homologar CC-18:** rodar `bash tests/test-db.sh` em uma máquina com PostgreSQL 16+ (`initdb`, `pg_ctl`, `psql`) e aplicar as migrations em um projeto Supabase de desenvolvimento.
2. **CC-03:** completar `src/data/supabaseRepository.ts` com `listClassrooms`, `listProblems`, `startAttempt`, `revealHint`, `reportProgress` e demais escritas/leitura básicas.
3. **CC-02/CC-03:** depois ligar autenticação real e seleção demo/remoto, removendo o seletor público de papel no modo remoto.

**Bloqueios**

- Falta ambiente com PostgreSQL local para executar o teste SQL completo.
- Falta projeto Supabase de desenvolvimento/configuração da D1 para homologação fora do ambiente de teste emulado.

### 02/11/2026 · `feat/entrega-2-mvp` · Franco Borba · CC-21

**Itens do backlog:** CC-21 (concluído). Com ele, a frente Pedagógica da Entrega 2 está completa: CC-00, CC-15, CC-16, CC-17, CC-19 e CC-21.

**Feito**

- `src/data/fictitiousClass.ts`: a turma **"Turma de demonstração · dados fictícios"** (`FICTITIOUS_CLASS`, com `fictitious: true`) e `fictitiousActivity(now)`, uma função pura e determinística que gera 8 alunos. Os horários são relativos a `now`, então as mesmas situações aparecem em qualquer dia. Há um aluno para cada situação:
  - Aline avança com pouca ajuda;
  - Bruno ainda não começou;
  - Camila está inativa há 10 dias;
  - Diego está travado em 2 desafios;
  - Elisa depende de dicas (média de 2,8);
  - Felipe e Gabriela seguem regulares;
  - Heitor concluiu a trilha.
- "Quantos são diferentes?" lidera o ranking de ajuda: todos que a abriram usaram as 3 dicas e metade concluiu.
- `DemoRepository`: para o professor, `listClassrooms` inclui a turma fictícia e `classroomActivity` a devolve. Para o aluno, o acesso é negado.
- O painel recebe a turma fictícia no seletor e, quando ela está selecionada, mostra um aviso fixo: "Dados fictícios. Esta turma e seus alunos foram gerados para demonstrar o painel. Nenhum aluno real está representado."
- A turma fictícia **não** entra no estado salvo nem em "Minhas turmas": não dá para entrar nela por código, e a turma inicial continua só com a identidade real do navegador.
- `belongsToClassroom` passa a tratar o catálogo como a trilha base das duas turmas semeadas.

**Estado verificado**

- `npm run check`: TypeScript, 56 testes de unidade (5 novos) e build passaram. Os testes cobrem determinismo, independência da data, ausência de eventos no futuro, os quatro sinais, o ranking, a distribuição por etapa e o acesso só para o professor.
- `npm run test:e2e`: 20 de 20 (10 cenários × desktop e celular). O novo cenário:
  - a turma real não mostra o aviso;
  - na fictícia aparecem o aviso, 8 alunos, os quatro sinais, o ranking liderado por "Quantos são diferentes?" e "Sem etapa em aberto";
  - não há rolagem horizontal, e a turma não aparece em "Minhas turmas".
- Revisão visual rápida em desktop (tema claro): aviso e resumo (8 matriculados, 6 ativos).
- Não executado: `bash tests/test-db.sh` (sem PostgreSQL local); o SQL não mudou.

**Decisões tomadas**

- A turma fictícia vive só no repositório da demo e no painel, nunca no estado salvo, para não se misturar com dados reais.
- O contador "Turmas na demonstração" passa a incluí-la (mostra 2 na primeira abertura).
- Nomes no formato "Nome + inicial", genéricos e claramente fictícios.

**Ficou de fora / limites conhecidos**

- No modo remoto (CC-03), a turma fictícia não deve existir. Ela só faz sentido no `DemoRepository`; o `App` hoje a acrescenta ao seletor e deve deixar de fazer isso quando `repository.mode === 'remote'`.
- As capturas em `docs/images/` continuam desatualizadas.

**Próximo passo esperado**

1. **Revisão:** a branch foi enviada ao GitHub em 02/11. Revisar o PR `feat/entrega-2-mvp` → `main`; o CI (domínio, build, E2E e banco) roda no PR.
2. **Decisões D1–D5** ([ENTREGA-2.md](ENTREGA-2.md#10-decisões-pendentes-do-time)). D1 (Supabase) destrava a frente Plataforma.
3. **Frente Plataforma:** CC-01 → CC-02 → CC-03 → CC-04 → CC-05/CC-20 → CC-06 → CC-07 e CC-18. As telas da frente Pedagógica já consomem `ClassCodeRepository`; o trabalho é implementar `src/data/supabaseRepository.ts` e mover as leituras.
4. Antes da apresentação: atualizar as capturas (visão geral, trilha e painel com a turma fictícia) e ensaiar o roteiro do [PLANO.md](PLANO.md#roteiro-da-apresentação-68-minutos).

**Bloqueios**

- CC-01 e CC-18 dependem de D1 (alguém do time criar o projeto Supabase).

### 02/11/2026 · `feat/entrega-2-mvp` · Franco Borba · CC-19

**Itens do backlog:** CC-19 (concluído no modo demo)

**Feito**

- Nova seção **"Acompanhamento da turma"** no Painel do professor, em `src/components/ClassMetrics.tsx`:
  - seletor "Turma acompanhada";
  - resumo: matriculados, ativos em 7 dias, conclusões autodeclaradas e alunos com sinais;
  - **tabela de alunos**, com os sinais de atenção e o motivo de cada um;
  - **questões que mais exigiram ajuda** (top 5, com funil das dicas e taxa de conclusão);
  - **alunos por etapa**;
  - **mapa aluno × questão**;
  - botão **Exportar CSV**.
- Estados de carregamento, turma sem alunos (mostra o código de convite), erro com "Tentar novamente" e professor sem turma. Ao recarregar a mesma turma, os dados anteriores continuam visíveis.
- Texto fixo sob o título: "Conclusões são autodeclaradas. As métricas apoiam o acompanhamento pedagógico e não são nota."
- O `App` passa `loadActivity` com `useCallback`. A função muda quando tentativas, dicas, conclusões, nome ou matrículas mudam, e isso recarrega o painel.
- `domain.ts`:
  - `belongsToClassroom`: uma única regra de "questões da turma", agora usada pela tela de turmas, pelo `DemoRepository` e pelo painel;
  - `downloadFile`: download genérico; o `downloadJson` passou a usá-lo;
  - `slug`: nome do arquivo CSV.
- O cartão "Próximo marco" do painel deixou de dizer que o acompanhamento de alunos não existe.

**Estado verificado**

- `npm run check`: TypeScript, 51 testes de unidade (2 novos, para `slug` e `belongsToClassroom`) e build passaram.
- `npm run test:e2e`: 18 de 18 (9 cenários × desktop e celular). O novo cenário:
  - o aluno conclui um desafio e abre outro;
  - a mesma identidade passa a professor e vê a tabela (100% de autonomia, etapa Primeiros algoritmos) e o mapa ("Concluiu sem dica", "Em andamento");
  - baixa o CSV e confere o nome do arquivo e o conteúdo;
  - cria uma turma vazia e vê o estado vazio, com o CSV desabilitado, sem rolagem horizontal.
- Revisão visual com dados semeados (um sinal "Travado"): desktop 1440 px no tema claro, celular 375 px no tema escuro. As tabelas rolam dentro do próprio quadro, sem rolagem horizontal na página.
- Não executado: `bash tests/test-db.sh` (sem PostgreSQL local); o SQL não mudou.

**Decisões tomadas**

- O seletor se chama "Turma acompanhada" porque o formulário de questão já tem um seletor "Turma". Com dois rótulos iguais, o E2E antigo quebrou; renomear evitou mexer nele.
- O ranking mostra as 5 primeiras questões.
- O CSV exporta só a tabela por aluno, como pede a seção 8.

**Ficou de fora / limites conhecidos**

- No modo demo, a turma tem no máximo um aluno: a própria identidade local, mostrada com o nome do perfil. O painel fica demonstrável com o CC-21 ou com usuários reais (CC-02 a CC-04 e CC-18).
- O estado de erro não tem teste automatizado: o `DemoRepository` não falha nesse caminho. Ele será exercitado com o repositório remoto.
- O mapa mostra os títulos completos das questões; com muitas questões, a tabela rola na horizontal.

**Próximo passo esperado**

1. **CC-21 (frente Pedagógica):** turma fictícia no modo demo, com 6–8 alunos e atividade gerada de forma determinística. Precisa estar identificada na interface como dados fictícios.
   - Sugestão: outra turma semeada ("Turma de demonstração · dados fictícios") cujo `classroomActivity` devolve alunos gerados por uma função pura e testada em `src/data/`. Assim, a turma inicial continua só com a identidade real do navegador.
   - Cobrir os quatro sinais e uma questão com muita ajuda, para a apresentação.
2. **Frente Plataforma:** com D1 decidido, CC-01 → CC-02 → CC-03 → CC-04, e CC-18 (`classroom_activity` no banco). O painel já consome `ClassroomActivity`, então não precisa mudar.
3. Atualizar as capturas em `docs/images/` (visão geral e painel) antes da apresentação.
4. Enviar a branch ao GitHub para revisão: CC-00, CC-15, CC-16, CC-17 e CC-19 ainda são commits locais.

**Bloqueios**

- Nenhum para CC-21. CC-01 e CC-18 seguem dependendo de D1.

### 02/11/2026 · `feat/entrega-2-mvp` · Franco Borba · CC-17

**Itens do backlog:** CC-17 (concluído)

**Feito**

- `src/lib/metrics.ts`, só funções puras. `classroomMetrics(modules, problems, activity, now)` recebe o que `repository.classroomActivity()` devolve e calcula:
  - por aluno: desafios abertos, conclusões, taxa de conclusão, dicas por conclusão, autonomia (% sem dica), tempo mediano até registrar, última atividade, etapa atual e sinais de atenção com o motivo;
  - por questão: abertos, conclusões, taxa, funil das 3 dicas e tempo mediano;
  - por turma: matriculados, ativos nos últimos 7 dias, ranking das "questões que mais exigiram ajuda", distribuição por etapa e mapa aluno × questão.
- `describeCell` escreve as células do mapa ("Viu 2 dicas", "Concluiu sem dica").
- `studentsCsv` gera a tabela por aluno pronta para Excel/Sheets em português.
- Limiares em `METRIC_RULES` (7 dias, 48 h, 2 desafios, 3 conclusões, 2,5 dicas).
- Nenhuma tela foi alterada; o painel é o CC-19.

**Estado verificado**

- `npm run check`: TypeScript, 49 testes de unidade (11 novos) e build passaram.
- `npm run test:e2e`: 16 de 16, como no CC-16.
- Não executado: `bash tests/test-db.sh` (sem PostgreSQL local); o SQL não mudou.

**Decisões tomadas**

Registradas na seção 6.4 de [ENTREGA-2.md](ENTREGA-2.md#64-implementação-cc-17). As principais:

- "Travado" conta o tempo desde que o desafio foi aberto.
- O funil conta por número da dica; dica aberta depois da conclusão não conta como ajuda.
- Quem nunca abriu um desafio recebe só "Ainda não começou", e não "Inativo".
- O CSV usa `;`, vírgula decimal e BOM, e neutraliza fórmulas em nomes digitados por alunos.

**Ficou de fora / limites conhecidos**

- Os limiares ainda não foram calibrados com o professor (D4).
- No modo demo a turma tem no máximo um aluno, a identidade local. Por isso o painel só fica demonstrável com o CC-21 (turma fictícia) ou com usuários reais.

**Próximo passo esperado**

1. **CC-19 (frente Pedagógica):** painel do professor em `src/pages/TeacherPage.tsx`.
   - Primeira ação: um seletor da turma; para a escolhida, chamar `repository.classroomActivity(id)` e `classroomMetrics(modules, questõesDaTurma, atividade, Date.now())`.
   - Questões da turma: no demo são as do catálogo para `demo-class` e as com `authorClassId` igual ao id da turma, a mesma regra da `ClassesPage`. Vale incluir um filtro por turma em `listProblems` antes do CC-03.
   - Mostrar o resumo, a tabela por aluno com os sinais, as questões que mais exigiram ajuda e o mapa aluno × questão.
   - Botão de CSV: `studentsCsv` + download como `text/csv;charset=utf-8`. Hoje `domain.ts` só tem `downloadJson`; generalizar.
   - Estados de carregamento, vazio e erro.
   - Texto fixo: "Conclusões são autodeclaradas; métricas não são nota".
2. **CC-21**, logo depois ou junto: turma fictícia identificada como tal, para o painel ter conteúdo na apresentação.
3. Continua valendo: decidir D1–D5 e enviar a branch ao GitHub para revisão (CC-00, CC-15, CC-16 e CC-17 ainda são commits locais).

**Bloqueios**

- Nenhum para CC-19 e CC-21. CC-01 e CC-18 seguem dependendo de D1.

### 02/11/2026 · `feat/entrega-2-mvp` · Franco Borba · CC-16

**Itens do backlog:** CC-16 (concluído no modo demo)

**Feito**

- O `App.tsx` carrega a atividade do aluno por `repository.myActivity()` e recarrega quando tentativas, dicas ou conclusões mudam. Com ela calcula `moduleStatuses`, `currentModule` e `recommendNext`.
- **Visão geral:**
  - A seção "Um novo desafio espera por você" virou **"Seu próximo passo"**: o desafio recomendado, o motivo em texto e um selo (Continuar, Avançar ou Reforçar).
  - O botão principal e o "Vamos praticar" da barra lateral abrem a recomendação; com a trilha completa, levam à trilha.
  - A meta fixa "3 desafios de fundamentos" virou **"Seu objetivo atual"**, derivado da etapa atual ("Conclua o desafio de Laços & simulação · 0/1").
  - Os três cartões da trilha começam na etapa atual.
- **Cartões de etapa** (`ModuleCard`): selo de estado (Etapa atual, Disponível, Em andamento, Aguardando, Concluído, Dominado) e o estado em texto ("Recomendado após Laços & simulação", "1 de 2 para concluir"). A barra mostra o avanço até concluir. Os rótulos ficam em `src/components/moduleStatus.ts`.
- **Minha trilha:** mesmos cartões, com a etapa atual destacada e citada no banner.
- **Modal da etapa:** "Sua situação: Dominado · 2/3 desafios concluídos · autonomia média de 88%".
- Enquanto a atividade carrega, os botões de praticar ficam desabilitados e a seção mostra "Calculando o próximo passo…". No demo isso dura um instante; no modo remoto será o estado de carregamento.

**Estado verificado**

- `npm run check`: TypeScript, 38 testes de unidade e build passaram.
- `npm run test:e2e`: 16 de 16 (8 cenários × desktop e celular). Dois cenários novos:
  - critério de aceite: concluir 2 desafios de Fundamentos muda a recomendação para "Uma sequência curiosa", em Laços;
  - liberar uma dica não registra leitura; só o clique registra.
- Revisão visual no navegador: desktop 1440 px nos temas claro e escuro, celular 375 px, modal da etapa e trilha concluída. Achado e corrigido: no cartão compacto do celular (≤ 430 px) o selo cobria a descrição. Agora ele fica oculto ali, como o número da etapa, e o estado continua em texto.
- Não executado: `bash tests/test-db.sh` (sem PostgreSQL local); o SQL não mudou.

**Decisões tomadas**

- O selo do tipo de recomendação usa o estilo `subtle-badge`, que o design já esconde abaixo de 1190 px; o motivo em texto aparece sempre.
- A meta usa o singular quando a etapa tem um desafio ("Conclua o desafio de…").

**Ficou de fora / limites conhecidos**

- Funciona só no modo demo, com a identidade local única. O critério da seção 11 ("recomendação muda sozinha") só fecha com usuários reais (CC-02 a CC-04).
- A página "Desafios" não destaca o desafio recomendado.
- As capturas em `docs/images/` ainda mostram a visão geral anterior. Atualizar antes da apresentação.
- Falha ao carregar a atividade aparece só no aviso flutuante; um estado de erro na seção fica para o CC-03.

**Próximo passo esperado**

1. **CC-17 (frente Pedagógica):** criar `src/lib/metrics.ts` com o catálogo da seção 6 de [ENTREGA-2.md](ENTREGA-2.md#6-métricas-do-professor-catálogo-v1), sobre `ClassroomActivity`. Reaproveitar `hintsBeforeCompletion`, `autonomy` e `currentModule`. Testar com uma turma fictícia em que haja um aluno sem tentativas, um inativo, um travado e um dependente de dicas.
2. **CC-19:** painel do professor sobre `repository.classroomActivity()`, depois do CC-17.
3. Continua valendo: decidir D1–D5 e enviar a branch ao GitHub para revisão (CC-00, CC-15 e CC-16 ainda são commits locais).

**Bloqueios**

- Nenhum para CC-17. CC-01 segue dependendo de D1.

### 02/11/2026 · `feat/entrega-2-mvp` · Franco Borba · CC-15

**Itens do backlog:** CC-15 (concluído)

**Feito**

- Motor de evolução em `src/lib/progression.ts`, só funções puras: `autonomy`, `hintsBeforeCompletion`, `moduleStatuses`, `currentModule` e `recommendNext`, com parâmetros em `PROGRESSION_RULES` (2 conclusões por módulo, Dominado com autonomia média ≥ 0,75, ajuda alta com autonomia ≤ 0,50).
- Cada recomendação traz `kind` (`continue`, `advance` ou `reinforce`), o desafio, o módulo e o `reason` em português para mostrar ao aluno.
- Nenhuma tela foi alterada: a interface continua com "próximo desafio = primeiro não concluído" e a meta fixa até o CC-16.

**Estado verificado**

- `npm run check`: TypeScript, 38 testes de unidade (17 novos) e build passaram.
- `npm run test:e2e`: 12 de 12, como no CC-00.
- Não executado: `bash tests/test-db.sh` (sem PostgreSQL local); o SQL não mudou.

**Decisões tomadas**

Registradas na seção 5 de [ENTREGA-2.md](ENTREGA-2.md#5-evolução-automática-e-gradual-modelo-v1), onde a proposta deixava margem:

- Pré-requisito sem questões é transparente: valem os pré-requisitos dele.
- Quem atinge o critério antes dos pré-requisitos (bloqueio suave) tem o módulo Concluído; tentativa em módulo Aguardando não o torna Em andamento.
- A tendência de ajuda usa as duas conclusões mais recentes da trilha inteira.
- O reforço só considera módulos Concluídos e não Dominados; sem candidata, `recommendNext` devolve `null` (trilha completa).
- Atividade de desafios não publicados é ignorada.

**Ficou de fora / limites conhecidos**

- Os parâmetros ainda não foram validados com o professor da disciplina (D3).
- "Continuar" escolhe qualquer desafio aberto e não concluído, mesmo aberto só para olhar. Como abrir já inicia a tentativa, se isso incomodar no teste de usabilidade, considerar exigir uma dica revelada, como no sinal "Travado" das métricas.

**Próximo passo esperado**

1. **CC-16 (frente Pedagógica):** levar o motor para a interface.
   - Primeira ação: no `App.tsx`, carregar `repository.myActivity()` em um estado e recarregar sempre que a store mudar (no modo demo, o efeito pode depender de `state`).
   - Passar `recommendNext(modules, all, activity)` para a visão geral e para o botão "Vamos praticar", no lugar de `next`.
   - Na `ModuleCard`, mostrar o `status` e o `blockedBy` ("Recomendado após X").
   - Trocar a meta fixa por `currentModule` com `required`/`completed`.
   - E2E de aceite: concluir 2 desafios de Fundamentos muda a recomendação para Laços.
2. **CC-17 (pode correr em paralelo):** `src/lib/metrics.ts` reaproveitando `hintsBeforeCompletion`, `autonomy` e `currentModule`. Para cada aluno, filtrar `activity` por `studentId` e chamar `moduleStatuses`.
3. Continua valendo: decidir D1–D5 e enviar a branch ao GitHub para revisão (CC-00 e CC-15 ainda são commits locais).

**Bloqueios**

- Nenhum para CC-16 e CC-17. CC-01 segue dependendo de D1.

### 02/11/2026 · `feat/entrega-2-mvp` · Franco Borba · CC-00

**Itens do backlog:** CC-00 (concluído)

**Feito**

- `App.tsx` caiu de 1.464 para 442 linhas. Cada tela está em `src/pages/`, cada modal em `src/modals/`, e `ModuleCard`, `ProblemList`, `Progress` e `TopicIcon` viraram componentes em `src/components/`. A navegação por hash está em `src/lib/navigation.ts`.
- Contrato `ClassCodeRepository` em `src/data/repository.ts`, com `ProblemSummary` (sem texto de dica), `NewProblem`, `ActivityRow`, `RosterEntry` e `RepositoryError` (códigos iguais aos do SQL).
- `DemoRepository` (`src/data/demoRepository.ts`) sobre uma store externa (`src/data/demoStore.ts`, lida com `useSyncExternalStore`). Criar turma, entrar por código, publicar questão, iniciar tentativa, revelar dica, registrar e reabrir conclusão passam pelo repositório. Troca de perfil e rascunhos continuam locais.
- Estado local na **versão 2**: `joinedAt`, `hintViews` com horário de leitura e `reports` com horário de conclusão. Dados da v1 são migrados na leitura, na mesma chave `classcode.demo.v1`.
- A tela de prática não lê mais o texto da dica do objeto do problema: pede ao repositório com `revealHint`, inclusive para dicas já vistas ao reabrir a página.
- `myActivity()` e `classroomActivity()` já devolvem `ActivityRow` no modo demo. É a entrada de CC-15, CC-16, CC-17 e CC-19.

**Estado verificado**

- `npm run check`: TypeScript, 21 testes de unidade (11 novos) e build passaram.
- `npm run test:e2e`: 12 de 12 (6 cenários × desktop e celular). Os 5 cenários antigos passaram sem alterar asserts; o novo abre dados salvos na v1.
- Não executado: `bash tests/test-db.sh`, por falta de PostgreSQL nesta máquina. O SQL não foi alterado.
- Commits: `f22a9b2` (divisão das telas) e `ed79d30` (repositório e estado v2). Resultados detalhados em [VALIDACAO.md](VALIDACAO.md#entrega-2--cc-00-02112026).

**Decisões tomadas**

- Uma interface única (`ClassCodeRepository`) em vez de quatro repositórios por entidade, como previa a [ARQUITETURA.md](ARQUITETURA.md) (atualizada). Motivo: um único ponto para trocar demo por remoto e menos código para a frente Plataforma implementar.
- A chave de armazenamento foi mantida; o campo `version` conduz a migração.
- Rascunhos ficam locais em qualquer modo; persistência remota de rascunho está fora do MVP.
- D1 a D5 continuam abertas.

**Ficou de fora / limites conhecidos**

- As telas ainda **leem** a store local; só as **escritas** passam pelo repositório. Mover as leituras, com carregamento e erro, é parte do CC-03.
- `lib/catalog.ts`, com os textos das dicas, continua no bundle. Separar currículo de questões da demo é parte do CC-03 (sugestão em [ENTREGA-2.md](ENTREGA-2.md#7-contrato-de-repositório)).
- Diferenças pequenas de comportamento: o filtro de nível da trilha e a busca de desafios voltam ao padrão ao trocar de tela; "Reabrir desafio" apaga a evidência registrada, como o banco fará (antes ela ficava pré-preenchida); erros do repositório aparecem no aviso flutuante, que ainda usa o ícone de sucesso.

**Próximo passo esperado**

1. O time responde D1 a D5 ([ENTREGA-2.md](ENTREGA-2.md#10-decisões-pendentes-do-time)), principalmente D1, que destrava o Supabase.
2. Revisar e mesclar o CC-00 na `main` antes de abrir as frentes, para que as duas partam da mesma estrutura.
3. **Frente Pedagógica:** CC-15. Criar `src/lib/progression.ts` com os casos da seção 5.4, recebendo `ProblemSummary[]` e `ActivityRow[]` (os mesmos tipos que `repository.listProblems()` e `repository.myActivity()` devolvem). Em paralelo, CC-17 em `src/lib/metrics.ts`, sobre `ClassroomActivity`. Nenhum dos dois precisa de rede.
4. **Frente Plataforma:** CC-01 e, em seguida, CC-02/CC-03. Criar `src/data/supabaseRepository.ts` implementando a mesma interface, escolher a implementação em `src/data/index.ts` e mover as leituras das telas para o repositório.

**Bloqueios**

- CC-01 depende de alguém do time criar o projeto Supabase de desenvolvimento (D1).
- Para outra pessoa continuar desta branch, ela precisa estar no GitHub: `git push -u origin feat/entrega-2-mvp`.

### 02/11/2026 · `feat/entrega-2-mvp` · Franco Borba · planejamento

**Itens do backlog:** planejamento da Entrega 2 (CC-00 e CC-15 a CC-21)

**Feito**

- Leitura da documentação e do código da `main` no commit `2de1556`.
- Diagnóstico dos três pilares do produto (dicas graduais, métricas do professor e evolução automática) contra o estado atual.
- Proposta da próxima entrega em [ENTREGA-2.md](ENTREGA-2.md): três opções de escopo com recomendação, modelo de evolução v1, catálogo de métricas v1, contrato de repositório, novos itens de backlog, cronograma por frente, decisões pendentes, critérios de aceite e riscos.
- [PLANO.md](PLANO.md) atualizado com os novos itens e critérios do MVP; [CONTRIBUTING.md](../CONTRIBUTING.md) e o modelo de PR passam a exigir uma entrada neste registro.
- Nenhum código de produto foi alterado.

**Estado verificado**

- `npm ci` e `npm run check`: passaram (TypeScript, 10 testes de domínio, build de produção).
- Não executados nesta sessão: `npm run test:e2e` e `bash tests/test-db.sh`. O último resultado registrado está em [VALIDACAO.md](VALIDACAO.md).

**Decisões tomadas**

- Nenhuma decisão de produto foi fechada. As decisões D1 a D5 estão abertas na seção 10 de [ENTREGA-2.md](ENTREGA-2.md).

**Ficou de fora / limites conhecidos**

- As regras de evolução e os limiares das métricas são uma proposta v1 e ainda não foram validados com o professor da disciplina.

**Próximo passo esperado**

1. O time responde D1 a D5 e define quem assume cada frente.
2. **CC-00**, antes de qualquer outro item: criar `src/pages/` e mover uma página por commit, rodando `npm run test:e2e` a cada passo. Começar pela página mais isolada (`visuals`) e terminar pela mais acoplada (`problem`). Depois criar `src/data/repository.ts` e um `DemoRepository` que preserve exatamente o comportamento atual.
3. Com o CC-00 mesclado, iniciar em paralelo **CC-01** (frente Plataforma) e **CC-15/CC-17** (frente Pedagógica).

**Bloqueios**

- CC-01 depende de alguém do time criar o projeto Supabase de desenvolvimento (D1). Nenhuma credencial deve ir para o repositório, issues ou capturas.
