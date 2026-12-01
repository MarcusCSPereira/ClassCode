# Nova área do professor no ClassCode

O perfil de professor abre diretamente no **Painel do professor**, com navegação para **Aulas e desafios**, **Minhas turmas**, **Catálogo de desafios** e **Laboratório visual**. O painel apresenta os totais de turmas, aulas e desafios publicados e mantém o acompanhamento das turmas com exportação de métricas em CSV.

## Publicação e acesso ao conteúdo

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
