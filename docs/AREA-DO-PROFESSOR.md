# Nova área do professor no ClassCode

O perfil de professor abre diretamente no **Painel do professor**, com navegação para **Aulas e desafios**, **Minhas turmas**, **Catálogo de desafios** e **Laboratório visual**. O painel apresenta os totais de turmas, aulas e desafios publicados e mantém o acompanhamento das turmas com exportação de métricas em CSV.

## Publicação e acesso ao conteúdo

Em **Minhas turmas**, clique no nome da turma ou em **Abrir turma** para ver os dados, aulas, listas e desafios somente dela. O endereço `#classes/<id>` permite recarregar a página mantendo a turma escolhida. **Voltar à turma** retorna ao conteúdo de origem após abrir uma aula ou um desafio.

Para o professor, **Gerenciar aulas e desafios** abre o gerenciamento já filtrado (`#teacher-content/<id>`). O seletor **Conteúdo da turma** permite trocar a turma ou escolher **Todas as turmas**. Aulas, listas, questões e exportação seguem esse filtro. Novos conteúdos começam com a turma escolhida no formulário; as regras de acesso continuam limitadas às turmas autorizadas.

- **Aulas.** O professor seleciona uma turma e um tópico, preenche o título e o conteúdo e clica em **Publicar aula**. A aula aparece em **Aulas e desafios** para o professor e em **Minhas turmas** para os alunos matriculados.
- **Desafios.** O professor escolhe a turma e preenche o formulário com objetivo, enunciado, exemplos, dicas progressivas e casos de teste. Em **Aulas e desafios**, pode editar rascunhos, validar e publicar questões, arquivá-las ou restaurá-las como rascunho.
- **Exportação.** O botão **Exportar conteúdo** baixa um JSON com turmas, aulas e desafios em seus respectivos estados. A exportação de métricas em CSV continua no acompanhamento da turma, onde o professor também pode revisar conclusões e solicitar ajustes.
- **Interface.** As telas e os modais usam os componentes do sistema, os temas claro e escuro e os mesmos padrões de layout para desktop e celular.

## Como testar na demonstração

1. Execute `npm run dev` e abra o endereço exibido no terminal. Se estiver usando um arquivo de ambiente, selecione `VITE_DATA_MODE=demo`.
2. Clique no avatar no canto superior direito. Em **Como podemos chamar você?**, informe um nome como **Prof. Ana**. Em **Perspectiva**, escolha **Professor** e clique em **Acessar demonstração**. A demonstração funciona sem e-mail e senha.
3. No painel, clique em **Criar uma turma** e copie o código de convite. Publique uma aula em **Nova aula**. Para o desafio, use **Criar desafio** e depois **Salvar e validar**. Selecione a turma recém-criada nos dois formulários. O fluxo de validação tem uma opção para publicar sem validar na demonstração.
4. No mesmo navegador, volte ao avatar, selecione **Estudante** e abra **Minhas turmas**. Use **Entrar em uma turma** com o código copiado. Confira a aula e o desafio no cartão da turma após a matrícula.

## Como testar com Supabase

O modo remoto usa o e-mail e a senha da conta cadastrada no Supabase, com o papel `teacher` atribuído por um operador. Para testar com uma conta própria, cadastre-se no ClassCode, peça ao operador para promover seu usuário e entre com as credenciais desse cadastro. O operador pode usar o [script de promoção por e-mail](../supabase/scripts/promote-teacher.sql).

Em um projeto remoto já configurado, aplique a [migração de aulas](../supabase/migrations/202611300001_lessons.sql). Ela cria a persistência das aulas e as operações de publicação e listagem. O banco restringe a publicação ao professor responsável pela turma e a leitura ao responsável e aos usuários matriculados.

## Validação

Use `npm run check` para validar tipos, testes unitários e compilação. Os fluxos em desktop e celular rodam com `npm run test:e2e`. Com PostgreSQL 16 ou superior no PATH, `bash tests/test-db.sh` verifica as permissões de publicação e acesso.

## Criar um laboratório para a turma

1. Abra **Laboratório visual** e clique em **Criar laboratório**.
2. Informe o título e a turma. Escolha busca binária, busca linear, bubble sort, ordenação por seleção, ordenação por inserção ou somas prefixadas.
3. Defina o tópico, os valores e, nas buscas, o alvo. São aceitos de 1 a 16 inteiros entre -999 e 999. A busca binária exige ordem crescente; valores repetidos são permitidos.
4. Escreva a orientação da atividade, uma pergunta de previsão e uma pergunta de explicação. Opcionalmente, associe um desafio da própria turma.
5. Clique em **Pré-visualizar** para conferir a animação. **Publicar laboratório** salva e disponibiliza a experiência aos alunos matriculados.

O laboratório aparece na biblioteca do laboratório visual e em **Minhas turmas**. Ao criar ou editar uma aula, o campo **Laboratório visual** oferece os seis exemplos e os laboratórios daquela turma. O professor responsável pode editar ou excluir o que publicou; excluir retira a associação das aulas, preservando os desafios. Não é possível mover um laboratório existente para outra turma.

Na animação, use **Aplicar entrada**, os exemplos prontos, os controles de reprodução e **Ir para o quadro**. Essas mudanças de entrada são pessoais e não alteram o material publicado. As previsões e explicações ficam neste navegador, separadas por pessoa, laboratório, entrada e passo; elas não são enviadas ao acompanhamento do professor. A animação demonstra os algoritmos disponíveis, sem executar código escrito pelo professor.

O modo conectado usa a migration `202612030003_teacher_labs.sql`, já aplicada ao ambiente local em Docker. Outros ambientes precisam aplicar essa migration antes de usar a criação de laboratórios.

## Aulas com ilustrações e atividades

O conteúdo aceita subtítulos (`##`), listas, código entre três crases, **destaques**, imagens, tabelas e respostas que o aluno abre quando quiser conferir seu raciocínio. O índice da aula é montado a partir dos subtítulos; o tempo de leitura é uma estimativa, sem incluir o tempo dos exercícios.

Exemplo para o campo **Conteúdo**:

```text
## Visualize antes de programar
![135 minutos: duas horas completas e uma sobra de 15.](/lessons/divisao.svg)

| Entrada | Horas | Minutos |
| --- | --- | --- |
| 135 | 2 | 15 |

## Tente resolver
Converta 367 segundos em minutos e segundos restantes.

:::resposta Conferir o raciocínio
São **6 minutos e 7 segundos**, porque `367 = 60 * 6 + 7`.
:::
```

Imagens podem usar os arquivos locais em `/lessons/` ou endereços HTTPS públicos. Use uma descrição que transmita o significado do desenho: ela aparece como legenda e como alternativa caso a imagem não carregue. HTML não é executado. As tabelas e ilustrações têm rolagem interna em telas estreitas.

As seis aulas de exemplo foram ampliadas em 03/12/2026: divisão e resto, laços, busca binária, estruturas de dados, algoritmos gulosos e programação dinâmica. Cada uma reúne objetivos, pré-requisitos, explicação ilustrada, exemplos, testes de fronteira, erros frequentes, exercícios com respostas comentadas, desafios da própria turma e materiais de apoio. As seis ilustrações são originais e ficam no projeto, sem depender de serviços externos.

Os textos editáveis estão em `content/lessons/`. O comando `node scripts/build-lesson-content.mjs` gera as ilustrações e a migration `202612030002_enrich_lessons.sql`, que atualiza somente as seis aulas de exemplo conhecidas. Essa migration já foi aplicada ao ambiente local. Para alterar um banco que já a aplicou, use o editor de aulas ou uma nova migration; não apague os dados nem edite uma migration aplicada esperando que seja executada novamente.
