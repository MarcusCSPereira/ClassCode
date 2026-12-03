# Entrega 5: aulas completas, respostas da turma e laboratórios do professor

Branch: `feat/entrega-5-aulas-laboratorios` · Plano em 03/12/2026 · Responsável pela sessão: Franco Borba (com Claude Code).

Parte da `main` no commit `657c192`. Ela já traz a Entrega 4 (PR #4), a área do professor com aulas (PR #6) e as listas de exercícios com seeds (PR #7). O que cada fatia entregou fica em [PASSAGEM.md](PASSAGEM.md).

## 1. Pedido

1. Corrigir o tempo dos desafios, que corria sem parar.
2. Na área do professor, transformar as aulas em aulas completas.
3. Em **Minhas turmas**, o professor acompanhar as respostas dos alunos aos desafios.
4. Complementar o laboratório visual e permitir que o professor crie laboratórios.

## 2. Situação encontrada

- Na `main` atualizada, tipos, 101 testes de unidade, build, checagem do bundle e 32 E2E passavam.
- **O `git pull` falhava no Windows.** O PR #7 incluiu `docs/migration-alteracoes-e-acessos.md:Zone.Identifier`, um metadado de download do Windows. O nome tem `:`, que o NTFS não aceita. O primeiro commit desta branch remove o arquivo, que só continha `ZoneId=3`.
- **Cronômetro:** a tela do desafio mostrava `mm:ss` desde a primeira abertura e atualizava a cada segundo para sempre. Ele não parava na conclusão e, depois de dias, chegava a valores como `4320:15`.
- **Aulas:** cada aula tinha só título, turma, tópico e texto corrido, e abria numa janela pequena. Não havia edição nem exclusão.
- **Respostas:** a resposta do aluno era só o texto da evidência. O professor a via no detalhe de cada aluno, no Painel, mas não por desafio nem em Minhas turmas. O código do aluno nunca saía do navegador.
- **Laboratório:** havia duas animações fixas (busca binária e bubble sort), com vetor fixo. O professor não podia criar nenhuma.

## 3. Fatias

| Fatia | Item  | Escopo                                                                                                                                                                                            | Situação               |
| ----- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| 1     | CC-26 | Cronômetro que para na conclusão, mostra horas e, depois de um dia, "Aberto há N dias"; o relógio só atualiza enquanto algo na tela muda                                                          | **Concluída em 03/12** |
| 2     | CC-27 | Aula completa: data, objetivos, conteúdo com subtítulos, listas e código, exemplo de código, desafios e laboratório da aula, materiais com link; página própria; editar e excluir (demo e remoto) | Pendente               |
| 3     | CC-28 | Respostas da turma em Minhas turmas: por desafio, quem respondeu, a evidência e o código anexado, e as ações de revisão; o aluno pode anexar o código do rascunho ao registrar a conclusão        | Pendente               |
| 4     | CC-29 | Laboratório: busca linear, seleção e inserção; vetor e alvo editáveis; o professor cria laboratórios da turma (algoritmo, vetor, perguntas, desafio associado) que os alunos veem (demo e remoto) | Pendente               |

### Critérios de aceite

- **Fatia 1:** o tempo para na conclusão e continua igual depois de recarregar ou dias depois; aberto por mais de um dia, mostra "Aberto há N dias"; as dicas continuam liberando no mesmo tempo de antes.

## 4. Decisões tomadas na implementação

- **Fatia 1:**
  - **O tempo continua contando desde a primeira abertura**, a mesma origem das dicas. Ele não mede o tempo ativo na tela.
  - **Ao concluir, o relógio vira "Concluído em …"**, com a duração entre a abertura e o registro da conclusão. Se o aluno reabrir o desafio, o relógio volta a correr da abertura original.
  - **Depois de 24 horas aberto, o relógio mostra dias.** Um cronômetro de segundos deixa de fazer sentido nessa escala.
