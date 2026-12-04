# Ambiente completo local com Docker

A aplicação roda em um container e utiliza o Supabase local em Docker: PostgreSQL, autenticação, API, armazenamento, funções, painel de administração e servidor de e-mails de teste. A configuração usa as migrations do repositório e as contas fictícias incluídas nelas. Nenhum projeto na nuvem é necessário.

## Iniciar e parar

Requisitos: Docker em execução, Node.js 24 e npm. Na primeira inicialização, o download das imagens pode levar alguns minutos.

```bash
npm ci
npm run local:up
```

O comando inicia o Supabase, aplica migrations ainda não executadas ao banco local, gera `.env.docker.local` com a chave publicável e sobe o container da aplicação. A CLI está fixada em `supabase@3.5.0`. A inicialização pode ser repetida sem apagar dados. Se outro `npm run dev` já ocupar a porta 5173, encerre esse servidor antes.

| Serviço                | Endereço               |
| ---------------------- | ---------------------- |
| ClassCode              | http://127.0.0.1:5173  |
| Supabase Studio        | http://127.0.0.1:54323 |
| API e funções          | http://127.0.0.1:54321 |
| Caixa de e-mails local | http://127.0.0.1:54324 |
| PostgreSQL             | 127.0.0.1:54322        |

```bash
npm run local:status
npm run local:down
```

`local:down` para os serviços e preserva os volumes do banco. A configuração e as contas são para desenvolvimento. O arquivo de ambiente gerado é ignorado pelo Git e não contém chave administrativa. As contas, registros e senhas abaixo são exemplos publicados no próprio repositório.

## Acessar a aplicação

| Papel              | E-mail fictício                  | Senha de desenvolvimento |
| ------------------ | -------------------------------- | ------------------------ |
| Professora Mariana | mariana.costa@classcode.edu.br   | ClassCode@2026           |
| Professor Ricardo  | ricardo.almeida@classcode.edu.br | ClassCode@2026           |
| Aluna Ana          | ana.lima@aluno.classcode.edu.br  | ClassCode@2026           |

Mariana administra duas turmas, e Ricardo administra uma terceira. A conta de Ana permite conferir o acesso de estudante às questões, aulas e listas das turmas em que está matriculada. As outras contas e os convites estão em [migration-alteracoes-e-acessos.md](migration-alteracoes-e-acessos.md).

## Execução de programas

O navegador envia a sessão à função `judge-submit`, executada no container do Supabase. A função confere a identidade, recupera os testes autorizados no banco e utiliza o Judge0 público para executar o programa. A execução exige internet; os programas não rodam dentro do servidor web. Não há resultados simulados nesse fluxo.

## Verificação

```bash
npm run check
npm run test:e2e
bash tests/test-db.sh
npm run test:local
```

Os testes de interface convencionais iniciam uma demonstração separada na porta 4173. `test:local` utiliza a API real do ambiente em Docker: autentica professor e aluno, confere turmas, questões, aulas, listas e permissões, executa uma solução com os casos do banco e verifica que o judge recusa acesso anônimo. Esse último teste também depende do Judge0 externo.

Base do procedimento: [documentação oficial da CLI do Supabase](https://supabase.com/docs/guides/local-development/cli/getting-started).
