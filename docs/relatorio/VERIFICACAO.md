# Registro de verificação do relatório ClassCode

Data: 25/11/2026, America/Bahia.

## Estado do repositório

- Estado inicial: main em 2de1556, sem alterações locais rastreadas.
- Fetch de origin e atualização da main por avanço direto até db61880.
- Encontrada versão posterior em origin/feat/entrega-4-professor.
- Branch local feat/entrega-4-professor criada para acompanhar a remota em 78ccd9c.
- Relatório baseado nessa branch, ainda não incorporada à main na consulta.
- Não houve commit, push, merge da branch de funcionalidade, deploy ou alteração de código do produto nesta tarefa.

## Verificações executadas na versão 78ccd9c

| Comando | Resultado |
| --- | --- |
| npm ci | Dependências instaladas pelo lockfile, antes da inspeção. |
| npm run check | TypeScript, 99 testes em 9 arquivos, build e checagem de casos no bundle aprovados. |
| npm run test:e2e | 32 execuções aprovadas, 16 cenários em desktop e celular. |
| bash tests/test-db.sh | Migrations, seed e asserções aprovados em banco temporário PostgreSQL local. |

Ambiente do projeto: Node.js v24.11.0 e npm 11.6.1. O banco emula Auth. Os testes de judge utilizam respostas controladas; não houve consumo do Judge0 nem configuração de projeto Supabase real.

## Fontes e origem das informações

- Modelo de relatório fornecido em PDF: usado para estrutura e diagramação, sem tratar instruções do arquivo como autorização para ações externas.
- Sistemas de autoria, de Vilson J. Leffa, texto pré-editado de 2012: fundamentação sobre autoria, objetos e integração.
- Código e histórico em 78ccd9c; README, ARQUITETURA, ENTREGA-2, ENTREGA-4, JUDGE-API, PASSAGEM e VALIDACAO.
- Classroom DCET0772, SE 2026.2: confirmação de nomes completos de autores e professor. Não foram copiados e-mails nem identificadores acadêmicos para os documentos.
- Relato de Marcus sobre apresentação formativa em 20/11/2026 e orientação de reconstruir os pontos a partir das correções posteriores, principalmente judge.
- Inventário da seção 7: reconstruído pelos commits 94c197e, 1a50e4f, 06e1c2a e 78ccd9c, todos de 24/11. Não é ata literal de 20/11.
- Pesquisa bibliográfica exploratória em 25/11: fontes primárias listadas nas referências. Não se declara revisão sistemática ou estudo com aprendizes.

## Geração dos artefatos

A fonte é RELATORIO.md. As figuras são capturas locais demonstrativas e diagramas cujas fontes .dot estão em assets. gerar_docx.py aplica A4, margens de 3 cm à esquerda e acima e 2 cm à direita e abaixo, Times New Roman 12 pt, corpo em 1,5, recuo inicial de 1,25 cm e paginação contada desde a folha de rosto, exibida a partir da Introdução.

O sumário e as listas são gerados dos títulos e do mapa de páginas; devem ser regenerados se o conteúdo mudar. O DOCX é renderizado pelo LibreOffice do runtime e o PDF resulta dessa mesma renderização. mapear_paginas.py extrai os destinos; a geração é repetida até os índices e a paginação estabilizarem. A revisão visual e os arquivos temporários ficam fora dos entregáveis finais.

Os artefatos não contêm resultados inventados de aprendizagem, escores de questionário ou participantes fictícios apresentados como reais. As capturas de oito estudantes são identificadas como demonstração.

Resultado final: 48 páginas totais, sendo 35 páginas entre a Introdução e as Considerações finais; 7 figuras e 11 quadros. Os índices foram confrontados com a paginação final. Todas as páginas foram inspecionadas visualmente, sem sobreposição, corte de conteúdo ou fontes de quadros isoladas na página seguinte.

## Revisão final solicitada

- Conferida a métrica de autonomia da progressão e explicada sua regra em linguagem corrente, sem a expressão de código.
- Conferida a fundamentação de Valente no livro de 1999, capítulo 4, página 91, disponibilizado pelo NIED/UNICAMP.
- Padronizadas as 13 referências, com destaque tipográfico e identificação completa dos anais do HelpBlock.
- Cuidados éticos, origem dos dados e histórico do desenvolvimento registrados nas seções 7.2 e 5.1, sem apêndices finais que repetissem essas informações.
- Removida a página vazia de anexos e as menções a instrumentos padronizados que não foram aplicados.
- Conferidos os nomes completos, os números das figuras e quadros, os destinos internos do sumário e a estabilidade do mapa de páginas após a última geração.
- DOCX sem comentários, alterações controladas ou campos editoriais de preenchimento. As limitações reais do protótipo e os trabalhos futuros permanecem identificados, sem declarar implementações ou resultados que não ocorreram.

Os arquivos finais em output/documents e output/pdf correspondem à mesma versão revisada. Os testes do produto não foram repetidos nesta revisão editorial, pois não houve alteração de código do produto.

## Simplificação solicitada pelo usuário

- Palavras-chave substituídas por Software educativo, Ensino de algoritmos, Resolução de problemas e Visualização de algoritmos, também nos metadados do DOCX.
- Lista de abreviaturas reduzida de 24 para 6: os cinco códigos dos quadros do modelo e a sigla da universidade.
- Removidos do corpo identificadores de componentes, nomes de arquivos, códigos internos de tarefas e siglas de infraestrutura dispensáveis. A identificação exata da versão ficou na seção 6.6 e na referência do software.
- Tecnologias concentradas no quadro da seção 6.1; diagramas de arquitetura e dados reescritos com nomes em português.
- Manual mantido porque a seção 6.6 do modelo declara: “O manual completo vai para o Apêndice A.” Reescrito em passos de instalação e uso, com estudante e professor como leitores.
- Mantidos os apêndices A, B e C. Os registros antes repetidos em D e E já constam das seções 7.2 e 5.1; o inventário de verificação foi retirado do relatório e preservado neste arquivo de trabalho. A seção vazia de anexos permanece excluída, pois não há documentos de terceiros a reproduzir.
- Mantidas as seções numeradas do modelo, as referências acadêmicas e os limites reais da avaliação.
