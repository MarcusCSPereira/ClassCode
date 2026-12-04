# ClassCode

## Aprendizagem de algoritmos com prática orientada e mediação docente

UNIVERSIDADE ESTADUAL DO SUDOESTE DA BAHIA - UESB

Departamento de Ciências Exatas e Tecnológicas

Curso de Ciência da Computação

Marcus César Santos Pereira

Kauan Rubem Fausto Matos

Lucca Fernandes Trancoso Nolasco

Franco Ribeiro Borba

Hércules Sampaio Oliveira

Relatório final de desenvolvimento apresentado à disciplina Software Educativo do Curso de Ciência da Computação da Universidade Estadual do Sudoeste da Bahia, como requisito parcial de avaliação.

Professor: Prof. Gidevaldo Novais dos Santos.

Vitória da Conquista - BA

2026

<!-- FRONT_END -->

# Resumo

O projeto ClassCode aborda a dificuldade de transformar enunciados em soluções algorítmicas e de acompanhar esse processo em turmas iniciantes. Propõe uma prática orientada em que o estudante resolve desafios, consulta dicas, acompanha visualizações e explica sua solução, com apoio do professor. A equipe desenvolveu uma aplicação acessada pelo navegador, com editor de código, sequência de conteúdos, criação de questões e acompanhamento por turma. O desenvolvimento ocorreu em etapas, com revisão do código e testes automatizados. Em 20 de novembro de 2026, a equipe apresentou o protótipo ao professor da disciplina e discutiu erros e melhorias. A análise das alterações posteriores identificou correções nas respostas do serviço que executa os programas, na preparação de questões e no retorno do professor ao estudante. Na verificação local de 25 de novembro, passaram 99 testes de regras e componentes, 32 execuções de tarefas de interface, verificações do banco de dados e a geração da aplicação para publicação. O resultado é um protótipo que reúne resolução de problemas, ajuda gradual e revisão das atividades. A avaliação confirmou seu funcionamento nas condições locais examinadas, mas não mediu ganhos de aprendizagem nem validou o funcionamento dos serviços externos em uma turma real.

Palavras-chave: Software educativo. Ensino de algoritmos. Resolução de problemas. Visualização de algoritmos.

# 1 Introdução

## 1.1 Contexto e problema

Aprender programação envolve relacionar um problema expresso em linguagem natural, uma estratégia de solução e um programa executável. Um estudante pode reconhecer a sintaxe de uma condição e ainda não saber quando empregá-la. Também pode obter a saída esperada para um exemplo sem perceber que sua solução falha em outras entradas. O problema que orienta o ClassCode é a articulação entre essas etapas da atividade, acompanhada de oportunidades para explicar decisões e rever erros.

Estudos sobre ferramentas introdutórias de programação tratam dificuldades de formulação de soluções, apoio visual e acompanhamento de estudantes. O HelpBlock, de Gomes, Pretto e Schorr (2018), e o sistema CFacil+, de Lopes, Dantas e Amaral (2018), exemplificam duas respostas: apoiar a construção da solução e tornar dificuldades observáveis para o professor. Esses trabalhos contextualizam a proposta; seus resultados não constituem diagnóstico de uma turma da UESB.

O ClassCode foi desenvolvido na disciplina Software Educativo, do curso de Ciência da Computação da Universidade Estadual do Sudoeste da Bahia, no semestre 2026.2. O público pretendido é formado por estudantes que iniciam o estudo de algoritmos. Nesta etapa, não foram coletadas notas, respostas a questionários de perfil ou observações sistemáticas desse público. O cenário apresentado é uma proposta fundamentada na literatura e materializada no protótipo, cuja utilização em uma turma ainda precisa ser estudada.

Na prática sem acompanhamento, uma lista de exercícios registra sobretudo respostas finais. Uma dúvida sobre entrada e saída, uma escolha inadequada de estrutura ou uma interpretação incorreta da busca binária podem permanecer invisíveis. O professor, por sua vez, precisa decidir quem necessita de intervenção e quais problemas merecem retomada coletiva. O projeto busca oferecer registros para essa decisão sem reduzir a aprendizagem à contagem de acertos.

## 1.2 Cenário pedagógico visado

O cenário proposto consiste em uma sessão de prática de algoritmos para iniciantes, realizada em laboratório ou em estudo complementar, com computador e navegador. O professor seleciona ou produz questões relacionadas ao conteúdo da aula, organiza uma turma e combina uma breve explicação inicial com resolução individual. O estudante interpreta o desafio, elabora código em Python 3, Java ou C++17, utiliza dicas graduais quando necessário e registra uma reflexão. Em atividades de busca e ordenação, prevê e explica passos no laboratório visual. O professor acompanha registros, lê evidências e devolve comentários para orientar a revisão da solução. Uma sessão de aproximadamente 50 a 90 minutos constitui uma proposta de organização, não uma duração observada em experimento.

## 1.3 Questão orientadora

Como um ambiente que articula desafios de programação, dicas progressivas, visualizações e revisão docente pode sustentar a prática orientada de algoritmos por estudantes iniciantes?

A questão delimita o objeto avaliável: o suporte oferecido à atividade de ensino e aprendizagem. Uma resposta sobre melhoria do desempenho exige dados de estudantes que ainda não foram coletados. Nesta entrega, a resposta se apoia na coerência entre objetivos, requisitos e componentes, no funcionamento dos fluxos e na avaliação formativa relatada pela equipe.

## 1.4 Objetivos

O objetivo geral é desenvolver e avaliar um protótipo de software educativo que apoie a resolução e a explicação de problemas algorítmicos em um cenário de prática orientada com mediação docente.

Quadro 1 - Objetivos específicos e evidências de atendimento

| Código | Objetivo específico | Evidência e seção |
| --- | --- | --- |
| OE1 | Caracterizar o cenário e derivar objetivos e requisitos pedagógicos. | Cenário proposto e matriz de rastreabilidade, seções 3 e 4. |
| OE2 | Projetar arquitetura, dados e interação coerentes com o cenário. | Diagramas e decisões comentadas, seção 5. |
| OE3 | Implementar um protótipo funcional de prática e acompanhamento. | Componentes, capturas e histórico de desenvolvimento, seção 6. |
| OE4 | Avaliar funcionamento técnico e adequação ao uso pretendido. | Testes locais e avaliação formativa, com alcance e limites explicitados na seção 7. |

Fonte: elaboração da equipe, 2026.

## 1.5 Justificativa

A contribuição esperada está na continuidade entre propor uma atividade, praticar, pedir ajuda e receber uma intervenção. Material impresso continua adequado para enunciados, explicações e discussão de soluções. A aplicação acrescenta preservação de rascunhos, registro temporal de ajuda, execução de testes e consolidação da atividade por turma, tarefas cujo acompanhamento manual aumenta conforme cresce o número de estudantes.

Essa justificativa não pressupõe que informatizar seja sempre a melhor solução. Se a turma não tiver acesso regular a computadores, ou se o objetivo da aula for apenas discutir uma estratégia no quadro, o custo de preparar contas e serviços pode superar o benefício. O recorte escolhido exige uma atividade em que observar tentativas e revisar explicações tenha valor para o professor.

## 1.6 Organização do relatório

A seção 2 apresenta os fundamentos e os trabalhos correlatos. A seção 3 descreve a atividade pedagógica e suas condições de realização. A seção 4 relaciona objetivos e requisitos. As seções 5 e 6 apresentam o projeto e a implementação. A seção 7 descreve a avaliação, e as seções 8 e 9 discutem os resultados, seus limites e a continuidade do trabalho. Os apêndices complementam o texto com orientações de uso, descrição das principais tarefas e roteiro de avaliação.

# 2 Fundamentação teórica e trabalhos correlatos

## 2.1 Software educativo e a relação entre artefato e cenário

Tchounikine (2011) propõe considerar as relações entre situações pedagógicas e concepção de software. Essa perspectiva orienta uma escolha metodológica do ClassCode: avaliar cada recurso pela atividade que permite realizar. O editor precisa servir à elaboração de soluções; a visualização, à análise de estados; o painel, à intervenção docente. Sua presença isolada não demonstra que ocorreu aprendizagem.

O ClassCode combina ambiente de programação, exercício e prática, visualização de algoritmos e autoria de atividades. A classificação descreve funções do protótipo, não uma filiação exclusiva. A obra organizada por Valente (1999) contextualiza usos educacionais do computador e a formação do professor; neste projeto, a classificação funcional ajuda a explicitar que automatizar a correção é apenas uma parte da experiência proposta.

O sistema não implementa um tutor inteligente que diagnostica concepções alternativas a partir do código. A trilha segue regras fixas, e as dicas são previamente redigidas. Não existe um modelo cognitivo individual validado. A distinção impede que o termo adaptação seja interpretado como uma inferência automática da compreensão do estudante.

## 2.2 Concepção de aprendizagem adotada

A orientação de projeto privilegia construir, testar, explicar e revisar uma solução com apoio do professor. Valente (1999, p. 91) analisa a programação pelo ciclo de descrição, execução, reflexão e depuração: o programa explicita uma estratégia, e o resultado de sua execução oferece elementos para revê-la. O ClassCode adota esse ciclo como referência de projeto ao associar código, retorno e evidência reflexiva. O compromisso operacional é fazer do programa e da explicação produtos examináveis, sem afirmar que a disponibilidade desses recursos assegure a aprendizagem.

Essa orientação aparece em três decisões verificáveis. O editor preserva o rascunho para permitir retomada. O laboratório solicita previsão e explicação, em vez de oferecer somente reprodução automática. O registro de conclusão pede uma evidência ou reflexão, que o professor pode revisar. A avaliação futura deverá observar se os estudantes efetivamente usam esses recursos para raciocinar ou apenas os preenchem para encerrar a atividade.

O erro é tratado como informação sobre a solução construída. Um erro de compilação pode exigir discutir sintaxe; uma resposta incorreta pode exigir produzir um contraexemplo; uma dificuldade para explicar a atualização dos limites pode indicar necessidade de retomar o invariante da busca. A aplicação apresenta informações e cria oportunidades para essa discussão, mas a interpretação pedagógica continua dependendo da mediação.

As dicas liberadas após 3, 7 e 12 minutos representam uma hipótese de apoio gradual. Esses tempos foram definidos pelo projeto e permanecem sem calibração empírica com o público-alvo. A espera pode incentivar tentativa própria ou prolongar uma dificuldade já identificada. O docente precisa examinar se esse custo é aceitável para a atividade e se há necessidade de adaptação para estudantes com outros ritmos ou condições de acesso.

## 2.3 Domínio de conteúdo

O domínio inicia em entrada e saída, variáveis, condições e laços, avança por vetores e textos e introduz ordenação e busca binária. A trilha mapeia 12 etapas, porém o catálogo inicial reúne sete desafios distribuídos nas cinco primeiras. As etapas posteriores organizam uma intenção curricular; a interface as distingue como conteúdo em preparação quando não há questões.

Os pré-requisitos pretendidos são leitura de enunciados curtos, operações aritméticas elementares e uso básico do computador. O trabalho com três linguagens permite aproveitar a linguagem adotada na disciplina, mas também cria esforço adicional de suporte. O mesmo objetivo algorítmico pode ter dificuldades sintáticas distintas em Python, Java e C++17, razão pela qual o professor deve preferir uma linguagem principal na sessão inicial.

Para o recorte de busca binária, o objeto de análise é manter um intervalo em que o alvo ainda pode existir, escolher o elemento central e justificar o descarte de uma parte do vetor. O resultado esperado é uma explicação acompanhada de implementação que trate posição inicial, posição final e ausência do alvo. Uma animação correta não permite concluir que o estudante conseguirá reproduzir esse raciocínio em outro problema.

## 2.4 Trabalhos correlatos

A consulta bibliográfica, realizada em 25 de novembro de 2026, foi exploratória. Foram consultadas a Revista Brasileira de Informática na Educação, a revista RENOTE, as publicações do Congresso Brasileiro de Informática na Educação e a literatura internacional. As buscas combinaram os termos “aprendizagem de algoritmos”, “visualização de algoritmos”, “ensino de programação” e “avaliação de software educativo”, além dos nomes ProgramSE e HelpBlock. Quatro trabalhos foram selecionados por sua relação com a construção de soluções, o acompanhamento pelo professor ou a visualização de algoritmos. A consulta não constitui uma revisão sistemática.

O ProgramSE propõe programação em blocos e desafios associados a ações cotidianas para iniciantes no ensino superior. Silva, Rivero e Santos (2021) relatam avaliação com duas turmas por meio de um questionário de avaliação da experiência com jogos educativos, com percepção favorável dos participantes. O estudo fornece uma referência de avaliação de experiência e aceitação; essa percepção não deve ser tomada como prova universal de ganho de aprendizagem. No ClassCode, a produção ocorre por código textual e reflexão, sem uma estrutura de jogo equivalente.

O CFacil+ adapta uma ferramenta para acompanhamento em rede das atividades de estudantes iniciantes. Lopes, Dantas e Amaral (2018) relatam avaliações de docentes sobre seu potencial de assistência. O ponto de aproximação é orientar o atendimento de quem necessita de apoio. O ClassCode combina essa finalidade com autoria de questões e revisão de evidências. Sua própria avaliação ainda não tem a mesma base de uso relatada pelo trabalho.

O HelpBlock associa blocos visuais à gestão de exercícios. Gomes, Pretto e Schorr (2018) descrevem um estudo com 23 estudantes, com pré-teste, intervenção e pós-teste. A referência contribui para pensar a passagem da formulação da estratégia à representação executável. O ClassCode mantém a escrita textual, oferecendo visualização como atividade complementar; a vantagem dessa combinação sobre blocos não foi medida.

Halim (2015) apresenta o VisuAlgo como conjunto de visualizações web com interface unificada, entradas configuráveis e questionários com correção automática. O artigo é uma apresentação do sistema e de sua evolução, sem ensaio causal de aprendizagem no texto consultado. O ClassCode adota um recorte menor, com dois algoritmos, e acrescenta campos de previsão e explicação ligados à prática.

Quadro 2 - Comparação do cenário e da avaliação dos correlatos

| Trabalho | Público e atividade | Avaliação relatada | Relação com o ClassCode |
| --- | --- | --- | --- |
| ProgramSE, 2021 | Iniciantes; desafios por blocos em jogo. | Questionário de experiência em duas turmas. | Experiência do estudante; ClassCode usa prática textual. |
| CFacil+, 2018 | Iniciantes; tarefas acompanhadas em rede. | Apreciação por docentes. | Painel para orientar assistência e intervenção. |
| HelpBlock, 2018 | 23 estudantes; construção visual de algoritmos. | Pré-teste, intervenção e pós-teste. | Apoio à elaboração e revisão de soluções. |
| VisuAlgo, 2015 | Estudo de estruturas e algoritmos com animação. | Relato do sistema e de recursos. | Controle de passos; ClassCode associa reflexão. |

Fonte: elaboração da equipe a partir das publicações citadas.

A proposta ocupa um recorte de continuidade da atividade: o professor produz uma questão, o estudante pratica e explica, e o professor devolve um comentário sobre a evidência. Isso caracteriza uma escolha de cenário, sem reivindicar exclusividade ou superioridade em relação aos sistemas analisados. A comparação indica também uma lacuna do próprio projeto: converter coerência de projeto em evidência de uso com o público.

## 2.5 Sistemas de autoria e objetos de aprendizagem

Leffa (2012) discute como sistemas de autoria permitem ao professor produzir objetos interativos e ampliar sua ação por meio de recursos que incorporam atividades e formas de ajuda. No ClassCode, esse papel se materializa no formulário de questão: o docente declara objetivo, enunciado, entradas, saídas, exemplos, dicas e testes. A aplicação transforma esse conteúdo em uma atividade utilizável pelo estudante.

A separação entre ambiente de edição e ambiente de uso é particularmente útil. O professor precisa formular a atividade e prever sua apresentação; o estudante precisa identificar o problema, produzir uma resposta e interpretar o retorno. A criação em rascunho e a possibilidade de validar uma solução de referência antes da publicação reduzem a distância entre essas duas perspectivas, embora não garantam a qualidade do enunciado.

Leffa destaca a possibilidade de adaptar, integrar e recuperar os objetos de aprendizagem. No ClassCode, o professor pode editar a questão e as dicas para sua turma, enquanto o estudante encontra desafios por tópico, dificuldade e título. O acesso pelo navegador facilita o uso em diferentes computadores. Contudo, a aplicação ainda não troca automaticamente atividades ou registros com outras plataformas de ensino.

Um desafio pode funcionar como unidade reutilizável, mas a atividade pedagógica é maior do que essa unidade. A sessão conecta explicação docente, resolução, análise visual e retorno. Importar sete questões para uma turma facilita a preparação inicial; ainda é necessário verificar sequência, linguagem e pertinência de cada exercício. A identificação de tópico e dificuldade apoia essa decisão sem substituí-la.

Leffa também problematiza o isolamento dos objetos e das pessoas. Essa crítica incide diretamente sobre o protótipo: turmas e comentários aproximam professor e estudante, porém não existe edição simultânea entre participantes, discussão entre pares ou acompanhamento compartilhado do código em tempo real. O trabalho em dupla pode ser organizado na aula, mas a aplicação não registra contribuições individuais nessa modalidade.

# 3 Análise do cenário pedagógico

## 3.1 Público-alvo

O público pretendido compreende estudantes de ensino superior em disciplinas introdutórias de algoritmos e programação, incluindo quem ainda precisa de apoio para decompor problemas e interpretar resultados. Essa delimitação deriva dos objetivos do produto e da literatura consultada. Não foi realizado levantamento de idade, renda, experiência de programação ou necessidades de acessibilidade da população de uso.

O projeto assume computador com teclado como dispositivo principal para escrever e depurar código. A interface móvel permite navegação e revisão de informações, e os fluxos são testados em telas de celular. Isso não demonstra que escrever soluções extensas em um telefone ofereça condições equivalentes. Uma adoção que dependa exclusivamente do celular deverá ser avaliada de forma específica.

## 3.2 Contexto de uso

Antes da sessão, o docente escolhe o objetivo, verifica o enunciado, prepara dicas e testa a solução de referência. Durante a prática, acompanha dificuldades, incentiva o registro do raciocínio e decide quando uma intervenção direta é preferível à espera pela próxima dica. Depois, revisa evidências e identifica um conceito a retomar em aula.

O modo demonstrativo serve para apresentar a experiência sem cadastro e ensaiar fluxos no mesmo navegador. Uma turma real com participantes em dispositivos diferentes exige o modo compartilhado, contas individuais e serviços configurados. A alternância de perspectiva da demonstração não representa autenticação institucional e não deve ser usada para separar dados de pessoas reais.

Não existe integração automática com o Classroom ou outra plataforma de ensino. O Classroom é o contexto de organização da disciplina em que o projeto foi desenvolvido; não é um módulo conectado ao produto. Links para a aplicação e orientações podem ser distribuídos manualmente pelo professor, preservando a distinção entre ambiente da disciplina e sistema de prática.

## 3.3 Objetivos de aprendizagem

Quadro 3 - Objetivos observáveis e evidências esperadas

| Código | Ao final da atividade, o estudante deverá conseguir | Evidência esperada |
| --- | --- | --- |
| OA1 | Identificar entradas, saídas e restrições de um problema simples. | Explicação e solução coerentes com o enunciado. |
| OA2 | Construir e depurar uma solução com condições, laços ou sequências. | Código, testes escolhidos e reflexão sobre correções. |
| OA3 | Prever e justificar uma transição na busca binária ou ordenação. | Previsão e explicação do quadro visual. |
| OA4 | Revisar a solução ou sua explicação a partir de ajuda e comentário docente. | Evidência atualizada e comparação com o registro anterior, quando preservado pelo avaliador. |

Fonte: elaboração da equipe, 2026. As evidências são critérios de avaliação propostos, não resultados de estudantes.

OA4 exige uma ressalva: a aplicação substitui a evidência quando o aluno a atualiza e limpa a revisão anterior. Para analisar a evolução entre versões em um estudo, o avaliador deverá preservar registros de pesquisa autorizados. Não há histórico completo de revisões do texto na versão examinada.

## 3.4 Atividade cognitiva pretendida

A atividade central é formular uma estratégia, confrontá-la com exemplos e contraexemplos e explicitar por que funciona. Em uma questão de paridade, executar o programa para 7 e obter a saída correta é insuficiente para explicar o tratamento de zero. Em busca binária, visualizar o valor central é insuficiente para justificar por que um intervalo pode ser descartado.

O software procura tornar visíveis esses pontos por meio de exemplos, dicas em camadas e perguntas de previsão e explicação. A ajuda não é ajustada automaticamente ao erro do código: seu conteúdo é fixo. Assim, a adequação do apoio depende do que o docente antecipou e do que observa durante a sessão.

O painel oferece indícios comportamentais para decidir uma conversa. Abrir um desafio registra uma tentativa, mas pode significar somente leitura. Demorar para concluir pode significar estudo fora da página ou interrupção. Ler várias dicas pode indicar uma estratégia produtiva de estudo. Esses eventos precisam ser interpretados no contexto, sem equivalência automática entre tempo, ajuda e capacidade.

## 3.5 Roteiro do cenário

1. O professor apresenta um objetivo da aula e publica uma questão adequada aos pré-requisitos da turma.
2. O estudante entra na turma, lê objetivo, enunciado, entrada, saída e restrições e descreve uma estratégia inicial.
3. O estudante escreve o programa, verifica exemplos e solicita a execução quando o serviço está disponível.
4. Se necessário, o estudante revela uma dica liberada e registra como ela alterou sua estratégia; o docente intervém em bloqueios persistentes.
5. Na atividade visual relacionada, o estudante prevê o próximo passo, avança o quadro e explica a relação entre valores, índices e pseudocódigo.
6. O estudante registra uma reflexão ou evidência de conclusão. Esse registro continua explicitamente autodeclarado.
7. O professor examina o painel e a evidência, marca a revisão ou pede ajuste com comentário. O estudante retoma a explicação e o docente encerra com uma discussão dos casos relevantes.

A sequência é flexível: nem toda questão usa o laboratório, e o professor pode interromper a prática para discutir um erro recorrente. Sua utilidade depende da conexão entre o desafio selecionado e o objetivo da aula, e não da execução obrigatória de todos os recursos.

## 3.6 O preço do cenário

A preparação exige revisar conteúdo, produzir três dicas e selecionar casos de teste que representem limites do problema. A revisão docente cria uma tarefa adicional de leitura de evidências e elaboração de comentários. O painel reduz a dispersão de registros, mas não elimina o tempo necessário para compreender a solução de um estudante.

A infraestrutura mínima da demonstração é um navegador com armazenamento local. O uso remoto acrescenta autenticação, um banco compartilhado e um serviço de execução de programas. Publicar as páginas não disponibiliza automaticamente a execução dos programas. Não foram medidos custos monetários, consumo por turma, tempo de resposta na rede da instituição ou capacidade de atendimento simultâneo.

O cenário exige combinar com a turma o significado dos indicadores, da revisão e do resultado da execução, discutidos nas seções 5 e 8.

# 4 Requisitos

## 4.1 Requisitos pedagógicos

Os requisitos pedagógicos derivam dos objetivos de aprendizagem e das escolhas discutidas nas seções anteriores. Eles antecedem a organização das telas para que o critério de sucesso não se limite à disponibilidade de botões ou páginas.

Quadro 4 - Requisitos pedagógicos

| Código | Requisito | Origem |
| --- | --- | --- |
| RP1 | Explicitar o objetivo e as condições de resolução de cada desafio. | OA1; leitura e formulação do problema. |
| RP2 | Oferecer ajuda gradual sem impor consulta automática à solução. | OA2 e OA4; hipótese de tentativa e revisão. |
| RP3 | Solicitar previsão e explicação de estados de algoritmos. | OA3; construção de explicação. |
| RP4 | Permitir autoria, seleção e revisão de atividades pelo docente. | OA1 a OA4; autoria discutida por Leffa. |
| RP5 | Registrar evidência e permitir retorno docente com pedido de ajuste. | OA2 e OA4; mediação formativa. |
| RP6 | Apresentar progressão e sinais com critérios explícitos e limites interpretativos. | OA2 e OA4; acompanhamento sem diagnóstico automático. |

Fonte: elaboração da equipe, 2026.

## 4.2 Requisitos funcionais

As prioridades distinguem funções essenciais, apoios importantes, ampliações desejáveis e funções fora desta entrega. Essa classificação indica a importância de cada recurso para a proposta; seu estado de implementação é apresentado separadamente na seção 6.2. Os códigos dos quadros permitem relacionar objetivos, requisitos e resultados sem repetir suas descrições em cada seção.

Quadro 5 - Requisitos funcionais e vínculo pedagógico

| Código | Função requerida | Prioridade | Atende a |
| --- | --- | --- | --- |
| RF1 | Listar desafios com objetivo, enunciado, exemplos e filtros. | Essencial | RP1 |
| RF2 | Editar e preservar rascunhos por linguagem. | Essencial | RP1, RP5 |
| RF3 | Liberar três dicas e registrar sua primeira leitura. | Essencial | RP2, RP6 |
| RF4 | Controlar passos visuais e registrar previsão e explicação. | Importante | RP3 |
| RF5 | Criar turmas, matricular por convite e importar a trilha-base. | Essencial | RP4, RP5 |
| RF6 | Criar rascunho, editar, testar, publicar e arquivar questões. | Essencial | RP1, RP4 |
| RF7 | Registrar conclusão com evidência e permitir reabertura. | Essencial | RP5 |
| RF8 | Recomendar próximo desafio com justificativa. | Importante | RP6 |
| RF9 | Apresentar métricas por turma e exportar dados para planilha. | Importante | RP5, RP6 |
| RF10 | Executar código por serviço e apresentar retorno compreensível. | Importante | RP1, RP5 |
| RF11 | Revisar evidência e pedir ajuste com comentário. | Essencial | RP4, RP5 |
| RF12 | Trocar convite e restringir ações por identidade e vínculo. | Essencial | RP4, RP5 |
| RF13 | Armazenar resultados de execução e distinguir conclusão verificada pelo serviço de execução. | Desejável | RP5, RP6 |
| RF14 | Trocar atividades e registros com outras plataformas de ensino. | Fora da entrega | RP4, RP5 |

Fonte: elaboração da equipe, 2026.

RF12 também atende a uma necessidade operacional: proteger os registros usados no acompanhamento. Sua relação com a aprendizagem é indireta, pois uma interpretação confiável exige que os eventos pertençam ao estudante e à turma corretos. RF14 foi delimitado como trabalho futuro, sem transformar simples publicação web em compatibilidade com outras plataformas.

## 4.3 Requisitos não funcionais

A norma internacional de qualidade de software de 2023 orienta a organização destes requisitos. Foram priorizados facilidade de uso, confiabilidade, segurança, funcionamento em diferentes dispositivos e facilidade de manutenção. A norma serve como referência para o projeto, sem constituir certificação do produto (ISO/IEC, 2023).

Os dois primeiros requisitos de qualidade tratam da experiência de uso. RNF1 estabelece legibilidade, navegação previsível e mensagens que diferenciem erro na solução de indisponibilidade do serviço. RNF2 exige funcionamento em computador e celular nos cenários testados, sem que tabelas provoquem rolagem horizontal da página inteira.

Os requisitos seguintes tratam da continuidade e da segurança. RNF3 determina que a ausência de armazenamento ou de configuração dos serviços seja informada claramente. RNF4 exige organização do código e testes que ajudem a detectar falhas após mudanças. RNF5 restringe as ações conforme a identidade do usuário e protege os testes que o estudante não deve visualizar. RNF6 preserva o vínculo entre a explicação entregue e o comentário do professor: alterar a explicação invalida a revisão anterior; reabrir a atividade remove sua conclusão e revisão.

RNF7 toma as diretrizes internacionais de acessibilidade para conteúdo na web, versão 2.2, como referência. Considera navegação por teclado, identificação do foco, rótulos, informação que não dependa apenas de cor e controle das animações. Há recursos nessa direção, mas não foi realizada uma auditoria completa com tecnologias assistivas. A Lei Brasileira de Inclusão também orienta as condições de acesso digital (W3C, 2024; Brasil, 2015).

RNF8 trata da proteção dos dados de identificação e atividade. Exige finalidade definida, acesso restrito e regras de conservação e exclusão antes do uso institucional. As permissões implementadas ajudam a restringir o acesso, mas não demonstram, por si sós, cumprimento integral da Lei Geral de Proteção de Dados Pessoais. O uso com crianças ou adolescentes também exige considerar seu melhor interesse e as condições específicas de tratamento dos dados (Brasil, 2018).

Não se fixou um limite de tempo de resposta como se tivesse sido medido. A execução depende da fila e da disponibilidade do serviço externo. A validação em uso real deverá estabelecer tempos aceitáveis para a aula, limites de frequência e comportamento de retomada após falha. Esses critérios permanecem requisitos de operação a validar.

## 4.4 Matriz de rastreabilidade

Quadro 6 - Rastreabilidade entre aprendizagem, requisitos e avaliação

| OA | RP | RF | Componente | Critério de avaliação |
| --- | --- | --- | --- | --- |
| OA1 | RP1, RP4 | RF1, RF2, RF6 | Lista, editor docente e prática. | Questão completa; estudante identifica entrada e saída. |
| OA2 | RP1, RP2, RP5 | RF2, RF3, RF7, RF10 | Editor, dicas, execução e conclusão. | Rascunho preservado; solução e explicação examináveis. |
| OA3 | RP3 | RF4 | Laboratório visual. | Previsão justificada e correspondência com o próximo quadro. |
| OA4 | RP2, RP4, RP5 | RF3, RF7, RF11 | Evidência e revisão docente. | Comentário chega ao aluno; nova evidência limpa revisão antiga. |
| OA2, OA4 | RP6 | RF8, RF9, RF13 | Trilha e métricas. | Regra reproduzível; RF13 não implementado nesta versão. |
| OA1 a OA4 | RP4, RP5 | RF5, RF12, RF14 | Turmas e camada de dados. | Isolamento e convite; RF14 fora do recorte. |

Fonte: elaboração da equipe, 2026.

Todos os objetivos possuem recursos associados. A gravação da previsão pode ser testada automaticamente; a qualidade da justificativa exige análise por um avaliador. A seção 7 separa funcionamento e evidência de aprendizagem.

# 5 Projeto e modelagem

## 5.1 Processo de desenvolvimento

O desenvolvimento ocorreu por entregas sucessivas. A equipe iniciou com uma demonstração navegável e acrescentou a organização da progressão, o painel da turma, a conexão com serviços externos, a execução de programas e a revisão das atividades pelo professor. Cada etapa ampliou o protótipo e foi acompanhada de verificações. O processo documentado não inclui participação continuada de estudantes do público-alvo.

Os cinco integrantes participaram do desenvolvimento e da organização da entrega. Os registros do projeto identificam contribuições na execução de programas, na progressão, nos indicadores e nas ferramentas do professor. Esses registros não permitem medir o esforço individual nem atribuir retrospectivamente todas as tarefas a cada integrante.

Quadro 7 - Marcos observáveis do desenvolvimento

| Período | Marco | Evidência |
| --- | --- | --- |
| 02/11/2026 | Base demonstrativa, editor, organização de telas, progressão e métricas. | Histórico e registro da segunda entrega. |
| 09 e 10/11/2026 | Laboratório associado ao desafio e preparação do acesso por contas individuais. | Histórico da terceira entrega. |
| 16/11/2026 | Primeira integração da execução de programas e painel de resultado. | Histórico da integração de execução. |
| 20/11/2026 | Apresentação rápida ao professor e análise de melhorias. | Relato da equipe; sem ata detalhada. |
| 24/11/2026 | Correções do serviço de execução, ciclo de questões e revisão docente. | Alterações registradas na quarta entrega. |
| 25/11/2026 | Atualização local, inspeção e execução dos testes. | Resultados da seção 7 e registro de verificação. |

Fonte: repositório ClassCode e relato da equipe. Datas do histórico não equivalem à duração de trabalho.

A análise utilizou a entrega de 24 de novembro, que reúne as correções de execução e as novas ferramentas do professor. Essa entrega é posterior à versão que estava disponível na linha principal do projeto. A identificação precisa do código está na seção 6.6, permitindo consultar o mesmo estado da aplicação descrito no relatório.

## 5.2 Arquitetura

![Figura 1 - Componentes e separação entre demonstração, armazenamento compartilhado e execução](assets/arquitetura.png)

Fonte: elaboração da equipe a partir do código da entrega de 24/11/2026.

A arquitetura separa a apresentação das atividades, o armazenamento dos registros e a execução dos programas. A interface reúne os recursos que o estudante e o professor utilizam. Uma camada de acesso aos dados permite guardar informações no próprio navegador, durante a demonstração, ou em um banco compartilhado, no modo de uso entre dispositivos. Essa separação facilita testar a mesma atividade nas duas condições.

A execução segue um caminho próprio: o sistema recebe o programa, verifica o acesso à atividade, recupera os testes permitidos e solicita seu processamento a um serviço externo. Depois, interpreta a resposta e a apresenta ao estudante. O endereço desse serviço varia conforme a forma de instalação. Quando a execução não está disponível, a aplicação informa essa condição.

A arquitetura materializa uma decisão pedagógica: a falha de infraestrutura deve ser distinguível da falha do programa do aluno. Um erro no endereço do serviço não pode ser apresentado como resposta incorreta. A separação entre telas, permissões e execução também permite proteger testes usados para examinar a generalidade da solução.

## 5.3 Modelagem

![Figura 2 - Relações principais dos dados de atividade e revisão](assets/dados.png)

Fonte: elaboração da equipe a partir da estrutura do banco de dados. Modelo simplificado; registros restritos estão indicados.

O modelo associa professor proprietário, turma, matrícula e questão. Uma tentativa relaciona estudante e questão, com horário de início. Leituras de dica e conclusão referenciam essa atividade. A revisão docente se vincula à conclusão e guarda estado, comentário e data. O desenho permite separar começar, solicitar ajuda, declarar conclusão e receber retorno, acontecimentos que têm significados diferentes no cenário.

O identificador da questão é preservado na edição. Entretanto, não há versionamento de enunciados e testes: uma alteração pode mudar a tarefa que um estudante já abriu. O editor avisa sobre tentativas existentes, mas a comparação longitudinal exige cuidado. A restauração de uma questão arquivada a devolve como rascunho, deixando a republicação sob controle do docente.

![Figura 3 - Fluxo da atividade entre estudante, software e professor](assets/atividade.png)

Fonte: elaboração da equipe, 2026.

O fluxo evidencia dois retornos distintos. A execução produz informações técnicas sobre testes; a revisão docente comenta a evidência registrada. Um resultado Aceito não produz automaticamente a conclusão registrada. Pedagogicamente, a distinção preserva o espaço da explicação, mas a ausência de ligação registrada entre execução e acompanhamento também limita o que o professor pode verificar.

Os casos de uso principais são praticar um desafio, produzir e publicar uma questão, revisar uma evidência e administrar o convite. O estudante acessa apenas atividades disponíveis para sua turma no modo compartilhado. O professor precisa ser proprietário para editar e revisar. O responsável técnico prepara os serviços e autoriza as contas de professor; o usuário não pode atribuir esse papel a si mesmo. O Apêndice B detalha pré-condições e exceções.

## 5.4 Design de interação e interface

A navegação organiza visão geral, trilha, desafios, laboratório e turmas. Para o estudante, a visão geral apresenta uma recomendação com motivo. Para o professor, o painel reúne autoria e acompanhamento. A intenção é reduzir o esforço de localizar a próxima atividade sem retirar a possibilidade de consultar outros tópicos.

![Figura 4 - Visão geral com recomendação de prática na versão examinada](assets/visao-geral.png)

Fonte: captura local em 25/11/2026, modo demonstrativo.

O espaço de prática aproxima objetivo, enunciado e editor. As abas distinguem enunciado e dicas, e o retorno da execução aparece junto ao código. O registro de conclusão usa uma ação explícita, para evitar que um resultado transitório do serviço seja confundido com evidência já entregue ao professor.

O layout responsivo reorganiza cartões e navegação, e os estados também usam texto. Há controles de reprodução e avanço no laboratório, rótulos de campos e suporte a preferência de movimento reduzido. Essas decisões permitem inspeção e teste de tarefas, mas não autorizam afirmar que todos os fluxos sejam acessíveis por leitor de tela.

O registro visual do projeto é composto pelas telas implementadas de alta fidelidade e pelas capturas históricas do repositório. O processo documentado concentrou-se na evolução do protótipo executável; não incluiu uma etapa formal de avaliação de protótipos de baixa fidelidade com usuários.

## 5.5 Design do conteúdo e das atividades

O padrão da questão exige objetivo, enunciado, entrada, saída, restrições, exemplos e três dicas. O professor associa o desafio a tópico, dificuldade e tempo sugerido, acrescenta casos ocultos e salva como rascunho. Pode executar uma solução de referência antes de publicar. A opção explícita de publicar sem validar permite uso sem o serviço de execução, mas transfere ao docente a responsabilidade por outras formas de conferência.

A coleção inicial contém sete questões: quatro elaboradas pela equipe e três relacionadas a um catálogo público de problemas de algoritmos, identificado como CSES. As questões relacionadas mantêm o encaminhamento ao enunciado original. Não há importação automática de catálogos externos nem registro de revisão independente de toda a coleção por especialistas em ensino de algoritmos.

A progressão apresenta as etapas como disponíveis, em andamento, concluídas ou dominadas. Uma etapa exige até duas questões concluídas, respeitando a quantidade de questões que possui. Para atribuir o rótulo de domínio, o sistema considera o número de dicas abertas antes da conclusão: a pontuação começa em 1 e diminui 0,25 por dica, até o mínimo de 0,25. Uma média de pelo menos 0,75 permite esse rótulo.

Essa pontuação é uma regra do produto e não foi validada como medida de aprendizagem. A métrica exibida como autonomia no painel usa outra definição: proporção de conclusões sem dica. As duas grandezas não devem ser usadas como se fossem equivalentes, e nenhuma delas mede sozinha a capacidade de resolver problemas novos.

As recomendações priorizam continuar uma tentativa incompleta, avançar em módulo disponível ou reforçar conteúdo concluído com mais ajuda. A justificativa é apresentada em português. A transparência permite ao professor discutir a regra e identificar quando uma recomendação decorre de leitura exploratória, uso intenso de dicas ou escassez de conteúdo, em vez de uma necessidade real de aprendizagem.

## 5.6 Dados de aprendizagem

O sistema registra início da tentativa, primeira leitura de cada dica, evidência e data da conclusão e revisão docente. O painel combina esses eventos para apresentar questões abertas, conclusões, distribuição por etapa e sinais de atenção. No modo compartilhado, consultas e políticas associam o acesso ao estudante ou ao professor proprietário da turma.

O sinal de inatividade usa sete dias sem atividade registrada. O sinal de bloqueio considera pelo menos dois desafios sem conclusão, com dica aberta e início há mais de 48 horas. O sinal de dependência usa pelo menos três conclusões e média de dicas de 2,5 ou mais. Esses parâmetros são critérios programados para chamar a atenção do professor e continuam sujeitos a calibração.

Rascunhos de código e reflexões do laboratório permanecem locais. A aplicação não envia automaticamente as reflexões por quadro para o painel e não registra uma cronologia completa das edições. O tempo entre abertura e conclusão inclui interrupções; não representa tempo efetivo de dedicação. Os resultados do serviço de execução também não compõem um histórico armazenado de desempenho.

Ainda não foi definida uma política institucional para o tempo de conservação dos registros, conforme o requisito de proteção de dados. O professor pode exportar um arquivo de acompanhamento para abrir em uma planilha, mas a aplicação não transfere esses dados automaticamente para outra plataforma de ensino.

# 6 Implementação

## 6.1 Tecnologias utilizadas

Quadro 8 - Tecnologias e finalidade no projeto

| Parte da aplicação | Tecnologia | Finalidade |
| --- | --- | --- |
| Páginas e interação | React e TypeScript | Organizar telas, ações e verificações do código. |
| Preparação da aplicação | Vite | Executar o projeto localmente e gerar os arquivos de publicação. |
| Editor de código | CodeMirror | Escrever programas com destaque da sintaxe. |
| Armazenamento | Navegador e Supabase | Guardar a demonstração local e oferecer uma estrutura de dados compartilhados. |
| Execução dos programas | Judge0 | Processar soluções e devolver os resultados dos testes. |
| Verificação automatizada | Vitest e Playwright | Testar regras e percorrer tarefas nas telas. |
| Publicação da demonstração | GitHub Pages | Disponibilizar as páginas; os serviços de dados e execução são separados. |

Fonte: código e configuração da entrega de 24/11/2026.

A aplicação web foi escolhida para permitir acesso pelo navegador. O estudante não precisa instalar um editor de programação para utilizar as atividades. A separação entre telas e regras facilita verificar cálculos e decisões sem percorrer toda a interface. O armazenamento local permite apresentar o protótipo rapidamente; já o compartilhamento entre dispositivos exige contas e serviços externos configurados.

## 6.2 Funcionalidades implementadas

Quadro 9 - Estado dos requisitos funcionais

| RF | Estado no código examinado | Limite relevante |
| --- | --- | --- |
| RF1, RF2 | Implementados e testados localmente. | Rascunhos permanecem no navegador. |
| RF3 | Implementado na demonstração e no modo compartilhado. | Relógio local não é controle de acesso; serviço compartilhado sem validação em uso real. |
| RF4 | Dois algoritmos e reflexão por quadro implementados. | Reflexões locais; não há análise automática da explicação. |
| RF5, RF12 | Turmas, importação e troca de convite implementadas. | Verificação local; sem validação com usuários em serviço real. |
| RF6 | Ciclo de rascunho, validação, publicação, edição e arquivo implementado. | Publicação sem validação é possível; não há versionamento. |
| RF7, RF11 | Conclusão, reabertura e revisão implementadas. | Revisão não converte conclusão em resultado de execução verificado. |
| RF8, RF9 | Regras, painel e exportação implementados. | Indicadores não validados como medida de aprendizagem. |
| RF10 | Serviço de execução integrado; testes com respostas controladas. | Sem execução real no serviço externo nesta verificação. |
| RF13 | Não implementado. | Resultado não armazenado nem incorporado ao progresso verificado. |
| RF14 | Fora do recorte. | Não há troca automática com outras plataformas de ensino. |

Fonte: inspeção do código e execução local em 25/11/2026.

![Figura 5 - Espaço de prática com editor e ação de execução](assets/pratica.png)

Fonte: captura local em 25/11/2026. Código de soma inserido apenas para ilustrar o editor; a figura não comprova execução no serviço externo.

O editor oferece seleção de Python 3, Java ou C++17, realce de sintaxe e preservação de rascunho independente por linguagem. O resultado da execução pode informar a situação da solução, os casos aprovados, tempo, memória e saída do exemplo público. O estudante ainda registra a conclusão em um fluxo separado, com reflexão ou evidência.

![Figura 6 - Laboratório de busca binária com previsão e explicação](assets/laboratorio.png)

Fonte: captura local em 25/11/2026. Atividade demonstrativa, sem participante de pesquisa.

O laboratório reproduz passos previamente definidos de busca binária e ordenação por trocas sucessivas. Ele não executa o código escrito no editor. Essa decisão torna controlável a correspondência entre quadro e pseudocódigo, ao custo de não visualizar programas arbitrários ou erros particulares de implementação do estudante.

![Figura 7 - Acompanhamento docente com dados fictícios identificados](assets/professor.png)

Fonte: captura local em 25/11/2026, turma fictícia com oito estudantes gerados pelo sistema. Nenhum resultado de aluno real é representado.

O painel exibe tabela de estudantes, questões que exigiram mais ajuda, distribuição por etapa e mapa de atividade. O detalhe de um estudante permite ler a evidência, marcar revisão ou solicitar ajuste. Solicitar ajuste exige comentário, e o estudante o recebe na página do desafio. A turma fictícia demonstra estados e permanece somente para leitura, sem autorização para revisar pessoas inexistentes.

## 6.3 Decisões técnicas relevantes

A primeira decisão é manter duas fontes de dados com as mesmas operações. Uma implementação exclusivamente remota exigiria configuração para qualquer demonstração; uma implementação somente local impediria uso entre dispositivos. A solução escolhida permite ensaio rápido e preparação de fluxo remoto. O custo é testar diferenças de identidade, armazenamento e autorização sem sugerir que a troca de perfil local oferece isolamento real.

A segunda decisão é utilizar um serviço externo para executar os programas, em vez de construir um ambiente de execução próprio. O serviço processa o código, enquanto o ClassCode organiza os testes, controla o acesso e apresenta o resultado. Isso concentra o desenvolvimento nas atividades educativas, mas cria dependência de conexão e disponibilidade externa. A atualização de 24/11 também retirou do navegador a responsabilidade de fornecer os testes ocultos.

A terceira decisão é usar progressão explicável por regras. O produto poderia adotar seleção fixa ou um modelo estatístico; o recorte escolheu regras que a equipe consegue inspecionar e testar. A justificativa aparece para o estudante. O custo é uma adaptação limitada aos eventos disponíveis e a necessidade de rever os limites das regras que ainda não foram validados com estudantes.

A quarta decisão é distinguir execução, declaração e revisão. O resultado técnico responde aos casos cadastrados, a declaração registra o que o aluno afirma ter realizado e a revisão documenta a intervenção docente. A ausência de armazenamento do primeiro resultado é uma limitação de implementação, e não uma prova de que integrá-lo seria pedagogicamente desnecessário. A evolução deve registrar essa informação mantendo os três significados distinguíveis.

## 6.4 Uso de inteligência artificial

A aplicação não produz dicas ou soluções por inteligência artificial. As dicas são escritas previamente, as recomendações seguem regras e o serviço de execução compara resultados com os testes cadastrados.

A equipe utilizou assistentes de programação durante o desenvolvimento, conforme os registros do projeto. O Codex também auxiliou na inspeção do código, na organização deste relatório, na consulta às fontes e na geração dos arquivos. As saídas foram verificadas por leitura do código, comparação com o histórico, testes automatizados e revisão do documento.

Os autores permanecem responsáveis pelo conteúdo e pela interpretação dos resultados. O registro do uso de assistentes não permite afirmar que todos os arquivos ou decisões tenham sido produzidos por eles. No fluxo educativo examinado, o estudante continua responsável por elaborar sua solução, com apoio das dicas preparadas pelo professor.

## 6.5 Testes de software

A verificação combina testes de regras e componentes, tarefas realizadas automaticamente na interface e conferência das permissões do banco de dados. Também verifica se a aplicação pode ser preparada para publicação e procura amostras dos testes ocultos nos arquivos enviados ao navegador. No banco, as verificações utilizam uma base temporária, criada e removida apenas para esse fim.

Em 25/11/2026, foram aprovados 99 testes de regras e componentes, distribuídos em nove arquivos, e 32 execuções de tarefas da interface. Estas correspondem a 16 cenários, repetidos em tamanhos de tela de computador e celular. As verificações do banco e dos arquivos de publicação também passaram. Não foram medidos a capacidade de atendimento simultâneo, o tempo de realização das tarefas por usuários ou o desempenho do serviço externo real.

A execução de programas foi verificada com respostas simuladas. Os testes examinam permissões, mensagens de erro, espera pelo resultado e proteção das saídas dos casos ocultos. Nas telas, uma resposta controlada permite conferir o que o estudante recebe. Esse procedimento verifica o comportamento previsto, mas não comprova a execução real das três linguagens no serviço externo.

Os defeitos corrigidos após a apresentação concentram-se no endereço de execução, nas mensagens de falha e na separação de casos e autorização. Outros incrementos corrigem limitações do fluxo docente e legibilidade de formulários no tema escuro. A seção 7 apresenta a origem e a extensão dessa evidência.

## 6.6 Repositório, licença e instalação

O código está disponível em https://github.com/MarcusCSPereira/ClassCode. A análise corresponde à versão 0.1.0, na entrega de 24/11/2026. Para localizar exatamente o estado examinado no histórico, seu identificador é `78ccd9c`, na ramificação `feat/entrega-4-professor`. Essa identificação se refere ao código analisado, sem declarar sua publicação em um ambiente de uso real.

O repositório adota a licença MIT para código e conteúdo autoral. Materiais e marcas de terceiros conservam suas próprias condições de uso. A demonstração pode ser iniciada em um computador com o ambiente Node.js compatível, instalando as dependências e abrindo o endereço local. O Apêndice A apresenta os passos e orienta as tarefas de estudante e professor.

# 7 Avaliação

## 7.1 Desenho da avaliação

A avaliação reúne duas atividades efetivamente realizadas: uma apresentação formativa ao professor em 20/11/2026, relatada por integrante da equipe, e uma verificação técnica local da versão mais recente em 25/11/2026. A primeira produziu discussão de mudanças e identificação de erros, com destaque para respostas da execução. Não há ata detalhada, instrumento padronizado preenchido ou gravação disponibilizada para análise.

Os problemas apresentados a seguir foram reconstruídos a partir das alterações registradas em 24/11 e dos documentos do projeto. O levantamento descreve correções e melhorias realizadas após a apresentação; não é uma transcrição das falas do professor nem permite afirmar que todos os itens foram observados em 20/11.

Quadro 10 - Dimensões, método e alcance da avaliação

| Dimensão | Método e instrumento | Participantes ou base | Indicador e situação |
| --- | --- | --- | --- |
| Qualidade técnica | Testes automatizados e inspeção do código. | Código e cenários automatizados. | 99 testes, 32 execuções de tarefas e verificações do banco e da publicação aprovados. |
| Usabilidade | Discussão rápida na apresentação. | Um professor; equipe apresentadora. | Registro qualitativo; sem escala ou taxa de tarefas. |
| Acessibilidade | Inspeção de recursos e testes responsivos. | Interface e cenários automatizados. | Evidência parcial; sem auditoria assistiva completa. |
| Adequação pedagógica | Apresentação e discussão formativa. | Professor da disciplina e equipe. | Necessidade de melhorar retornos e mediação; sem escore. |
| Efeito na aprendizagem | Estudo proposto no Apêndice C. | Sem amostra de aprendizes avaliada. | Não medido. |

Fonte: testes locais e relato da equipe. As contagens de testes não são contagens de participantes.

## 7.2 Procedimentos éticos

A verificação técnica utiliza dados fictícios e não analisa notas, desempenho ou perfis de estudantes reais. As capturas da turma demonstrativa mostram pessoas fictícias. A confirmação dos nomes dos autores foi feita no Classroom da disciplina, sem incorporar ao relatório e-mails ou identificadores acadêmicos dos colegas.

A apresentação de 20/11 foi uma atividade de discussão do protótipo com o professor. Não foram analisados dados individuais de estudantes reais nem coletados questionários de aprendizagem. Não há registro de termos assinados ou de aprovação de comitê de ética para um estudo com participantes. Uma pesquisa futura deverá definir os procedimentos cabíveis antes da coleta, considerando a Resolução do Conselho Nacional de Saúde nº 510/2016 (Brasil, 2016).

O roteiro exploratório do Apêndice C é uma proposta para uma próxima avaliação. Está separado dos procedimentos e resultados desta entrega e não representa uma coleta já realizada ou um protocolo institucional aprovado.

## 7.3 Resultados

Na dimensão técnica, os 99 testes de regras e componentes, as 32 execuções de tarefas da interface e as verificações do banco foram aprovados. A aplicação também foi preparada para publicação sem erros, e a inspeção dos arquivos entregues ao navegador não encontrou as amostras de testes ocultos procuradas. Os comandos e seus resultados foram preservados no registro de verificação que acompanha a fonte deste relatório.

Esses resultados se referem ao ambiente local de teste. A identificação dos usuários foi simulada no banco para conferir permissões, e o serviço de execução foi substituído por respostas controladas. Não foram reproduzidas todas as condições de rede, contas e configuração dos serviços externos. Também não houve publicação ou validação com uma turma real em dispositivos separados.

O principal problema de retorno ao estudante era a execução funcionar no ambiente de desenvolvimento, mas falhar no site publicado. A aplicação procurava um endereço que não estava disponível naquela forma de hospedagem. A correção passou a selecionar o endereço adequado e, quando não há serviço configurado, a desabilitar a execução com uma explicação. Assim, uma falha do serviço não aparece como erro na solução do estudante.

Quadro 11 - Problemas identificados e melhorias após a apresentação

| Problema ou necessidade | Tratamento realizado em 24/11 | Situação verificada |
| --- | --- | --- |
| Execução falhava no site publicado. | Correção da escolha do endereço do serviço e aviso quando ele não está disponível. | Comportamento conferido com respostas simuladas. |
| Mensagens não explicavam suficientemente as falhas. | Distinção entre falha de acesso, problema de configuração e ausência de testes para a questão. | Mensagens verificadas nos testes. |
| Execução remota precisava verificar o acesso do usuário. | Conferência da identidade e recuperação dos testes autorizados no servidor. | Implementado e testado localmente; uso real ainda não validado. |
| Testes de uma questão dependiam de sua identificação pelo título. | Associação dos testes à questão no banco de dados. | Corrigido; 31 casos iniciais conferidos. |
| Preparação das questões tinha poucas etapas de revisão. | Inclusão de rascunho, teste da solução, edição, arquivamento e restauração. | Recursos implementados. |
| Professor precisava orientar o estudante após a entrega. | Leitura da explicação, marcação de revisão e pedido de ajuste com comentário. | Recursos implementados e verificados. |
| Código de convite não podia ser substituído. | Troca do convite, invalidando o anterior e mantendo os alunos já matriculados. | Verificado nas telas e no banco. |
| Campos eram pouco legíveis no tema escuro. | Ajuste das cores dos formulários. | Correção registrada na entrega. |
| Resultado da execução não aparecia no histórico de acompanhamento. | Limitação identificada; o resultado ainda não é armazenado. | Permanece como limitação do produto. |

Fonte: levantamento da equipe com base nas alterações e nos documentos da entrega de 24/11/2026. A relação não constitui ata literal da apresentação de 20/11.

A atualização também tornou mais clara a proteção dos testes ocultos, que ficam sob responsabilidade do servidor. A documentação informa que eles já eram removidos dos arquivos de publicação anteriores; portanto, não há demonstração de vazamento. A mudança acrescenta uma verificação preventiva para reduzir o risco de exposição após alterações futuras.

Na acessibilidade, a aplicação oferece estados textuais, rótulos e controles de animação, e os testes verificam ausência de rolagem horizontal indevida em fluxos selecionados. Não se obteve uma contagem completa de critérios de acessibilidade atendidos, teste com leitor de tela ou avaliação com participantes com deficiência. A correção de contraste de campos mostra que revisão visual continua necessária mesmo quando os testes de funcionamento passam.

Na adequação pedagógica, a apresentação rápida contribuiu para identificar a necessidade de um retorno mais útil e de maior capacidade de intervenção docente. A inspeção permite constatar que a versão recente oferece meios para revisar evidências e devolver comentários. Não se atribui ao professor um parecer formal favorável, nota, pontuação de instrumento ou validação de todos os parâmetros do produto.

O efeito na aprendizagem não foi medido: não houve avaliação antes e depois da atividade nem análise da resolução de problemas novos por estudantes. Os resultados automatizados mostram funcionamento do sistema nas condições testadas. Uma próxima avaliação deverá examinar a qualidade das soluções e das explicações produzidas pelo público-alvo.

## 7.4 Divergências entre avaliadores

Não houve aplicação do mesmo instrumento por avaliadores independentes, portanto não é possível calcular concordância ou listar divergências sistemáticas. O relato da apresentação não discrimina quem propôs cada mudança nem conserva os argumentos completos. As correções posteriores constituem registro de decisão de desenvolvimento, sem equivalência a um consenso pedagógico formal.

Para uma próxima rodada, propõe-se que professor e outro avaliador examinem separadamente as mesmas questões e explicações, registrem seus critérios e discutam discrepâncias depois. Uma diferença entre considerar uma dica suficiente e considerá-la reveladora demais é um dado útil para reformular o material. O roteiro do Apêndice C orienta o registro dessa justificativa.

# 8 Discussão e limitações

## 8.1 Resposta à questão orientadora

O ClassCode oferece suporte implementado para conectar proposta de desafio, produção de código, ajuda gradual, explicação e revisão docente. Os testes mostram que os fluxos centrais funcionam nas condições locais avaliadas. A apresentação formativa e as correções posteriores indicam problemas concretos tratados durante a evolução do protótipo, especialmente no retorno da execução.

A confiança é maior quanto à presença e ao comportamento desses mecanismos do que quanto aos seus efeitos educativos. Ainda não é possível afirmar que o uso reduz reprovação, aumenta motivação ou desenvolve autonomia. Essas proposições dependeriam de dados apropriados ao cenário e de comparação cuidadosa entre o que foi aprendido, o apoio recebido e os conhecimentos prévios.

A análise de Leffa ajuda a localizar a contribuição na relação entre autoria e uso. Criar uma questão com objetivo, pistas e retorno permite incorporar a intenção docente ao recurso. O novo fluxo de revisão amplia a possibilidade de retomar a atividade com o estudante. Persistem, porém, limites de integração: as reflexões visuais não chegam ao professor, não há colaboração em tempo real e o resultado do serviço de execução não alimenta o histórico.

A comparação com os correlatos fornece direções para avaliação, sem autorizar rankings. Experiência percebida, resultados de pré e pós-teste, assistência docente e recursos de visualização são evidências diferentes. O projeto precisa escolher instrumentos para suas próprias perguntas. A prioridade é observar se o estudante consegue explicar a solução e se o docente consegue transformar um registro em uma intervenção útil.

## 8.2 O que o software faz e o que depende do cenário

O protótipo organiza conteúdo, preserva parte dos registros, calcula regras e apresenta retornos. O professor define pertinência do desafio, sequência da aula, suficiência dos testes e qualidade da explicação. O estudante precisa interpretar, formular, experimentar e justificar. A instituição precisa assegurar acesso, operação e governança dos dados.

O resultado Aceito informa que o programa passou pelos testes cadastrados, dentro dos limites do serviço de execução. Um conjunto pequeno ou mal construído pode aprovar uma estratégia inadequada. A revisão de uma reflexão também não garante que o código foi produzido pelo estudante. A avaliação pedagógica deve articular execução, explicação e resolução de um caso novo.

O rótulo de domínio pode apoiar a navegação e, ao mesmo tempo, induzir certeza excessiva. Como decorre de conclusões declaradas e leitura de dicas, ele não equivale a domínio demonstrado. Recomenda-se apresentar o motivo ao estudante e evitar seu uso como critério isolado de nota ou de impedimento de acesso ao conteúdo.

Em uma lista usada apenas para acumular conclusões, a reflexão pode virar uma formalidade e o painel uma contagem de cliques. Sem conexão, os serviços externos deixam de funcionar. Em uma turma sem tempo docente para ler comentários, a revisão perde sua função. O valor do software depende, portanto, da organização da atividade e dos recursos disponíveis para mantê-la.

## 8.3 Limitações

As limitações do produto incluem a quantidade pequena de conteúdos, a ausência de histórico dos resultados de execução e de limites de uso por aluno e a falta de validação dos serviços externos em uma turma real. A demonstração guarda os dados no navegador e não separa pessoas que utilizem o mesmo perfil local. Rascunhos e reflexões do laboratório não são compartilhados entre dispositivos, e a edição das questões não conserva versões anteriores.

Os testes ocultos verificam entradas diferentes do exemplo apresentado ao estudante. A inspeção dos arquivos de publicação procura apenas amostras conhecidas desses testes e não prova a ausência de toda informação privada. As permissões do banco foram verificadas com identificação de usuários simulada. A avaliação de acessibilidade é parcial, e a experiência de escrever programas pelo celular ainda exige estudo próprio.

As limitações da avaliação incluem um único professor na apresentação relatada, ausência de instrumento padronizado, falta de ata detalhada e inexistência de estudo com aprendizes. A reconstrução retrospectiva favorece observar o que chegou a ser corrigido e pode deixar de fora problemas não registrados. A equipe que desenvolve e avalia também está sujeita a interpretar o produto de forma favorável.

No processo de desenvolvimento, os documentos registraram etapas diferentes, e algumas descrições ficaram desatualizadas após a integração da execução de programas. A entrega mais recente também estava separada da versão principal. Isso aponta a necessidade de manter, a cada entrega, uma identificação clara da versão, uma descrição atual das funções e o registro das decisões tomadas na avaliação.

# 9 Considerações finais

O projeto abordou a necessidade de apoiar a passagem entre interpretar um problema, construir uma solução e receber orientação. O cenário proposto articula prática individual e mediação docente, com uso de dicas, visualizações e evidência reflexiva. A principal contribuição implementada é reunir essas ações em um fluxo que o professor consegue preparar, acompanhar e revisar.

OE1 foi atendido por uma caracterização explícita do cenário e de requisitos rastreáveis, ainda dependente de diagnóstico do público em situação real. OE2 foi atendido pela arquitetura, modelagem e decisões de interação. OE3 foi atendido pelo protótipo executável na versão identificada. OE4 foi parcialmente atendido: os testes e a apresentação formativa produziram evidências de funcionamento e melhorias, mas não demonstraram efeito na aprendizagem nem validaram o uso compartilhado em serviço real.

As correções posteriores à apresentação de 20/11 trataram o endereço e a interpretação de erros do serviço de execução e ampliaram o trabalho docente com questões e evidências. A verificação de 25/11 confirmou os testes locais. O alcance desse resultado permanece o de um protótipo tecnicamente verificado nas condições descritas, com potencial de sustentar o cenário e com questões pedagógicas ainda abertas.

A continuidade do projeto deve priorizar a validação dos serviços externos com contas reais e limites de uso, o armazenamento dos resultados de execução, a avaliação com estudantes e professores e a revisão completa de acessibilidade e proteção de dados. Essas etapas permitem verificar as condições de uso e o valor educativo antes de ampliar o catálogo de conteúdos.

# Referências

BRASIL. **Lei nº 13.146, de 6 de julho de 2015**. Institui a Lei Brasileira de Inclusão da Pessoa com Deficiência. Brasília, DF: Presidência da República, 2015. Disponível em: https://planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13146.htm. Acesso em: 25 nov. 2026.

BRASIL. Conselho Nacional de Saúde. **Resolução nº 510, de 7 de abril de 2016**. Brasília, DF: CNS, 2016. Disponível em: https://www.gov.br/conselho-nacional-de-saude/pt-br/atos-normativos/resolucoes/2016/resolucao-no-510.pdf. Acesso em: 25 nov. 2026.

BRASIL. **Lei nº 13.709, de 14 de agosto de 2018**. Lei Geral de Proteção de Dados Pessoais. Texto compilado. Brasília, DF: Presidência da República, 2018. Disponível em: https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm. Acesso em: 25 nov. 2026.

CLASSCODE. **Plataforma educativa de algoritmos**. Versão 0.1.0, revisão 78ccd9c. [S. l.]: equipe ClassCode, 2026. Disponível em: https://github.com/MarcusCSPereira/ClassCode/tree/78ccd9c. Acesso em: 25 nov. 2026.

GOMES, Eduardo Rodrigues; PRETTO, Fabrício; SCHORR, Maria Claudete. Aprendizagem de Algoritmos e Programação por meio da ferramenta visual HelpBlock. In: WORKSHOPS DO CONGRESSO BRASILEIRO DE INFORMÁTICA NA EDUCAÇÃO, 7., 2018, Fortaleza. **Anais dos Workshops do VII Congresso Brasileiro de Informática na Educação**. Porto Alegre: Sociedade Brasileira de Computação, 2018. p. 560-568. DOI: https://doi.org/10.5753/cbie.wcbie.2018.560. Disponível em: https://repositorio.ufc.br/handle/riufc/44045. Acesso em: 25 nov. 2026.

HALIM, Steven. VisuAlgo - Visualising Data Structures and Algorithms Through Animation. **Olympiads in Informatics**, v. 9, p. 243-245, 2015. DOI: https://doi.org/10.15388/ioi.2015.20. Disponível em: https://ioinformatics.org/journal/v9_2015_243_245.pdf. Acesso em: 25 nov. 2026.

INTERNATIONAL ORGANIZATION FOR STANDARDIZATION; INTERNATIONAL ELECTROTECHNICAL COMMISSION. **ISO/IEC 25010:2023**: Systems and software engineering - Systems and software Quality Requirements and Evaluation (SQuaRE) - Product quality model. Geneva: ISO, 2023. Disponível em: https://www.iso.org/standard/78176.html. Acesso em: 25 nov. 2026.

LEFFA, Vilson J. Sistemas de autoria para a produção de objetos de aprendizagem. In: BRAGA, Junia (org.). **Integrando tecnologias no ensino de Inglês nos anos finais do Ensino Fundamental**. São Paulo: Edições SM, 2012. p. 174-191. Texto pré-editado disponibilizado na disciplina Software Educativo.

LOPES, Patricia Padula; DANTAS, Thiago Ferreira; AMARAL, Érico Marcelo Hoff do. Um Sistema para o Monitoramento das Atividades de Programação Para Alunos Iniciantes. **RENOTE**, Porto Alegre, v. 16, n. 2, p. 464-473, 2018. DOI: https://doi.org/10.22456/1679-1916.89304. Acesso em: 25 nov. 2026.

SILVA, Rodrigo Ribeiro; RIVERO, Luis; SANTOS, Rodrigo Pereira dos. ProgramSE: Um Jogo para Aprendizagem de Conceitos de Lógica de Programação. **Revista Brasileira de Informática na Educação**, v. 29, p. 301-330, 2021. DOI: https://doi.org/10.5753/RBIE.2021.29.0.301. Disponível em: https://journals-sol.sbc.org.br/index.php/rbie/article/download/2984/2090/11915. Acesso em: 25 nov. 2026.

TCHOUNIKINE, Pierre. **Computer Science and Educational Software Design**: a resource for multidisciplinary work in technology enhanced learning. Berlin; Heidelberg: Springer, 2011. DOI: https://doi.org/10.1007/978-3-642-20003-8. Acesso em: 25 nov. 2026.

VALENTE, José Armando (org.). **O computador na sociedade do conhecimento**. Campinas: UNICAMP/NIED, 1999. Disponível em: https://www.nied.unicamp.br/biblioteca/o-computador-na-sociedade-do-conhecimento/. Acesso em: 25 nov. 2026.

WORLD WIDE WEB CONSORTIUM. **Web Content Accessibility Guidelines (WCAG) 2.2**. W3C Recommendation, 12 dez. 2024. Disponível em: https://www.w3.org/TR/2024/REC-WCAG22-20241212/. Acesso em: 25 nov. 2026.

# Apêndice A Orientações de instalação e uso

## A.1 Como iniciar a demonstração

A demonstração permite conhecer as telas e realizar atividades no próprio navegador, sem preparar contas de uma turma real. Para iniciá-la em um computador, é necessário instalar o Node.js 24, obter o projeto no endereço da seção 6.6 e abrir sua pasta em um terminal.

1. Selecionar a versão do projeto identificada na seção 6.6.
2. Executar `npm ci` para instalar as dependências.
3. Executar `npm run dev` para iniciar a aplicação.
4. Abrir, no navegador, o endereço exibido no terminal e utilizar o modo demonstrativo.

Os registros dessa modalidade ficam no navegador utilizado. Abrir a aplicação em outro computador não transfere os dados, e a troca de perfil da demonstração não substitui uma conta individual.

## A.2 Como realizar uma atividade

1. Abrir a lista de desafios e escolher uma questão disponível.
2. Ler o objetivo, o enunciado e os exemplos; selecionar a linguagem e escrever a solução no editor.
3. Consultar as dicas liberadas quando precisar de ajuda. Nas questões relacionadas, usar o laboratório para acompanhar e explicar os passos do algoritmo.
4. Executar a solução quando o serviço estiver disponível e interpretar a mensagem apresentada. Uma indisponibilidade do serviço não significa que a solução esteja errada.
5. Registrar uma reflexão ou evidência de conclusão e consultar, depois, o comentário do professor. Se houver pedido de ajuste, revisar a explicação ou reabrir a atividade para retomá-la.

O rascunho é preservado por linguagem no navegador. O resultado da execução e o registro de conclusão são ações distintas.

## A.3 Como organizar e acompanhar uma turma

1. Acessar a perspectiva do professor e criar uma turma. No uso compartilhado, a conta deve estar autorizada para esse papel.
2. Criar ou selecionar uma questão, conferir o objetivo e preencher enunciado, exemplos, dicas e testes.
3. Salvar como rascunho, conferir a apresentação e testar uma solução de referência quando a execução estiver disponível. Publicar a atividade após essa revisão.
4. Consultar o painel da turma e abrir o registro do estudante para ler sua explicação. Marcar a revisão ou solicitar um ajuste com comentário.
5. Quando necessário, arquivar a questão ou substituir o convite da turma. Restaurar uma questão a devolve como rascunho, exigindo nova publicação.

A turma fictícia serve apenas para demonstrar o acompanhamento e não permite alterar os registros apresentados.

## A.4 Condições para uso compartilhado

Uma turma em computadores diferentes exige contas individuais, banco compartilhado e serviço de execução configurado pelo responsável técnico. A configuração detalhada está na documentação do repositório. Antes de uma aula, o responsável deve conferir o acesso de professor e estudantes em navegadores separados, a abertura das atividades e as mensagens de execução.

Essa preparação não foi realizada em um serviço real durante a avaliação descrita. Sem o executor configurado, os demais recursos podem ser demonstrados, mas o botão de execução informa a indisponibilidade.

# Apêndice B Principais tarefas do estudante e do professor

## B.1 Preparar e publicar uma questão

O professor responsável pela turma preenche objetivo, enunciado, entradas, saídas, restrições, exemplo, três dicas e testes. Salva o rascunho, confere como a atividade aparece e executa uma solução de referência quando o serviço está disponível. Ao publicar, disponibiliza a questão aos estudantes matriculados. Dados incompletos ou falta de permissão impedem a ação. Publicar sem testar é uma escolha explícita do professor e não significa que a solução tenha sido aprovada pelo sistema.

## B.2 Resolver e registrar a atividade

O estudante matriculado abre uma questão publicada, escreve o programa, consulta ajuda e testa a solução quando possível. Depois, registra uma reflexão ou um endereço de evidência. Esse registro representa sua declaração de conclusão. Se a sessão expirar ou o serviço de execução estiver indisponível, a aplicação deve informar a condição. Uma falha do serviço não equivale a resposta incorreta nem encerra a atividade automaticamente.

## B.3 Revisar e solicitar ajustes

O professor abre a atividade concluída por um estudante da turma, lê sua explicação e marca a revisão ou solicita ajuste. O pedido exige um comentário, limitado a mil caracteres, que aparece ao estudante no espaço de prática. Uma explicação diferente invalida a revisão anterior; manter o mesmo texto a preserva. Reabrir a atividade remove a conclusão e a revisão. O sistema não transforma essas ações automaticamente em nota.

## B.4 Administrar atividades e acesso

Trocar o convite invalida o código anterior sem remover os estudantes já matriculados. Arquivar retira a questão das atividades publicadas e do acompanhamento; restaurar exige decidir novamente sobre sua publicação. No uso compartilhado, essas ações são restritas ao professor responsável. Alunos e professores de outras turmas não podem realizá-las.

# Apêndice C Registro e roteiro de avaliação

## C.1 Procedimentos realizados

Em 20/11/2026, a equipe apresentou o protótipo ao professor e discutiu erros e mudanças. A análise recuperou o relato dessa apresentação e o comparou com as correções posteriores, especialmente nas respostas da execução de programas. Não houve questionário padronizado ou medição de aprendizagem.

Em 25/11/2026, a equipe verificou a entrega de 24/11 com testes automatizados. Foram aprovados 99 testes de regras e componentes, 32 execuções de tarefas da interface, as verificações do banco e a preparação dos arquivos de publicação. O ambiente de teste utilizou dados fictícios e respostas simuladas do serviço de execução, conforme os limites apresentados na seção 7.

## C.2 Roteiro proposto para estudantes

O roteiro a seguir orienta uma próxima avaliação e ainda não foi aplicado. Preparar duas questões de dificuldade semelhante e uma atividade de busca binária. Antes da prática, pedir que o estudante identifique entradas e saídas e explique um passo do algoritmo. Durante a tarefa, observar a estratégia inicial, os testes escolhidos, o uso das dicas e a interpretação das mensagens. Ao final, propor um problema novo e solicitar que explique uma correção realizada.

Examinar cinco aspectos: identificação das condições do problema, adequação da estratégia, escolha de um teste que explore um caso-limite, justificativa do próximo passo e revisão a partir do comentário recebido. Registrar se cada aspecto foi observado com apoio, observado sem apoio ou não observado. A falta de registro deve ser tratada como ausência de evidência, sem se tornar automaticamente um erro do estudante.

## C.3 Roteiro proposto para professores

Pedir ao professor que prepare uma questão, localize um estudante com dificuldade e envie um comentário. Avaliar a coerência entre objetivo, exemplos, dicas e testes e a utilidade do painel para orientar a turma. Registrar um exemplo e uma mudança sugerida. Com dois avaliadores, comparar análises feitas separadamente e discutir as diferenças. O roteiro produz observações qualitativas, sem pontuação padronizada.
