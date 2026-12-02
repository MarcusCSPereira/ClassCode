-- Sample problems across curriculum modules (with progressive hints and hidden judge tests),
-- problem lists (listas de exercícios), and lessons (aulas) for the three seeded classrooms.
begin;

-- 1. Problems (inserted as draft first so the require_hints trigger is satisfied before publishing).
insert into public.problems (
  id, classroom_id, module_id, title, difficulty, minutes,
  objective, statement, input_spec, output_spec, constraints_spec,
  example_input, example_output, external_url, published, archived_at, created_at
) values
-- Turma 1: Algoritmos e Programação I
('30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 'foundations',
 'Conversor de minutos', 'basic', 10,
 'Aplicar divisão inteira e resto para converter unidades de tempo.',
 'Um cronômetro registrou a duração total de uma prova em minutos. Converta esse valor para horas inteiras e minutos restantes.',
 'Um único inteiro m representando o total de minutos.',
 'Dois inteiros h e r separados por espaço: horas completas e minutos restantes.',
 '0 ≤ m ≤ 10⁶', '135', '2 15', null, false, null, now() - interval '25 days'),

('30000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', 'loops',
 'Soma dos múltiplos de 3', 'basic', 15,
 'Usar laços de repetição com filtragem condicional e acumulador.',
 'Dado um inteiro positivo n, calcule a soma de todos os múltiplos de 3 no intervalo fechado de 1 até n.',
 'Um inteiro n.',
 'Um inteiro com a soma dos múltiplos de 3 entre 1 e n.',
 '1 ≤ n ≤ 10⁵', '10', '18', null, false, null, now() - interval '23 days'),

('30000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000001', 'loops',
 'Fatorial iterativo', 'basic', 15,
 'Acumular produtos em um laço e lidar com o caso base 0! = 1.',
 'Dado um inteiro não negativo n, calcule e imprima o valor de n! (fatorial de n).',
 'Um único inteiro n.',
 'O valor exato de n!.',
 '0 ≤ n ≤ 20 (cabe em inteiro de 64 bits)', '5', '120', null, false, null, now() - interval '21 days'),

('30000000-0000-4000-8000-000000000004', '20000000-0000-4000-8000-000000000001', 'arrays',
 'Contagem acima da média', 'basic', 20,
 'Percorrer um vetor em duas passagens para calcular uma média e contar ocorrências.',
 'Dadas as notas inteiras de n estudantes, informe quantos obtiveram nota estritamente maior que a média aritmética da turma.',
 'Na primeira linha, o inteiro n. Na segunda linha, n inteiros separados por espaço.',
 'Um único inteiro: a quantidade de notas estritamente acima da média.',
 '1 ≤ n ≤ 10⁵; 0 ≤ nota ≤ 1000', E'5\n10 20 30 40 50', '2', null, false, null, now() - interval '18 days'),

-- Rascunho (draft) na Turma 1 para exercitar o fluxo de revisão/publicação do professor
('30000000-0000-4000-8000-000000000005', '20000000-0000-4000-8000-000000000001', 'arrays',
 'Palíndromo sem espaços', 'intermediate', 20,
 'Manipular strings removendo espaços e comparando extremidades.',
 'Dada uma frase formada apenas por letras minúsculas sem acento e espaços, determine se ela é um palíndromo ignorando os espaços.',
 'Uma única linha contendo a frase.',
 'Imprima SIM se for palíndromo ignorando espaços, ou NAO caso contrário.',
 '1 ≤ comprimento da linha ≤ 10⁴', 'socorram me subi no onibus em marrocos', 'SIM', null, false, null, now() - interval '5 days'),

-- Turma 2: Estruturas de Dados e Busca
('30000000-0000-4000-8000-000000000006', '20000000-0000-4000-8000-000000000002', 'complexity',
 'K-ésimo menor elemento', 'intermediate', 20,
 'Aplicar ordenação O(n log n) para consultas por posição.',
 'Dado um vetor de n inteiros e um inteiro k (1-indexado), encontre o k-ésimo menor elemento considerando elementos repetidos.',
 'Primeira linha: n e k. Segunda linha: n inteiros separados por espaço.',
 'O k-ésimo menor valor do vetor.',
 '1 ≤ k ≤ n ≤ 2 × 10⁵; |valores| ≤ 10⁹', E'5 3\n9 1 7 3 5', '5', null, false, null, now() - interval '20 days'),

('30000000-0000-4000-8000-000000000007', '20000000-0000-4000-8000-000000000002', 'search',
 'Primeira ocorrência no vetor', 'intermediate', 25,
 'Implementar busca binária do limite inferior (lower_bound).',
 'Dado um vetor ordenado de n inteiros (que pode conter repetições) e um alvo x, informe o menor índice (começando em 0) onde x aparece, ou -1 se não existir.',
 'Primeira linha: n e x. Segunda linha: n inteiros em ordem não decrescente.',
 'O primeiro índice de x ou -1.',
 '1 ≤ n ≤ 2 × 10⁵; |valores|, |x| ≤ 10⁹', E'7 4\n1 2 4 4 4 7 9', '2', null, false, null, now() - interval '18 days'),

('30000000-0000-4000-8000-000000000008', '20000000-0000-4000-8000-000000000002', 'pointers',
 'Subvetor com soma alvo', 'intermediate', 25,
 'Usar janela deslizante (dois ponteiros) em vetor de inteiros positivos.',
 'Dado um vetor de n inteiros positivos e uma soma alvo s, determine se existe algum subvetor contíguo cuja soma dos elementos seja exatamente s.',
 'Primeira linha: n e s. Segunda linha: n inteiros positivos.',
 'Imprima SIM se existir tal subvetor, ou NAO caso contrário.',
 '1 ≤ n ≤ 2 × 10⁵; 1 ≤ valores ≤ 10⁹; 1 ≤ s ≤ 10¹⁴', E'5 12\n1 2 3 7 5', 'SIM', null, false, null, now() - interval '15 days'),

('30000000-0000-4000-8000-000000000009', '20000000-0000-4000-8000-000000000002', 'structures',
 'Parênteses balanceados', 'intermediate', 25,
 'Utilizar pilha para validar aninhamento de delimitadores.',
 'Dada uma sequência contendo apenas os caracteres (), [] e {}, verifique se os delimitadores estão corretamente balanceados e aninhados.',
 'Uma linha com a string de delimitadores.',
 'Imprima SIM se a sequência for válida, ou NAO caso contrário.',
 '1 ≤ |s| ≤ 10⁵', '{[()]}', 'SIM', null, false, null, now() - interval '12 days'),

-- Arquivada (archived) na Turma 2 para exercitar restauração no painel do professor
('30000000-0000-4000-8000-000000000010', '20000000-0000-4000-8000-000000000002', 'recursion',
 'Potência rápida', 'intermediate', 25,
 'Aplicar exponenciação binária em O(log b).',
 'Dados três inteiros a, b e m, calcule (a^b) mod m de forma eficiente.',
 'Uma linha com três inteiros a, b e m.',
 'Um inteiro representando (a^b) mod m.',
 '0 ≤ a, b ≤ 10⁹; 1 ≤ m ≤ 10⁹ + 7', '2 10 1000', '24', null, false, now() - interval '4 days', now() - interval '14 days'),

-- Turma 3: Maratona de Programação · Avançado
('30000000-0000-4000-8000-000000000011', '20000000-0000-4000-8000-000000000003', 'greedy',
 'Seleção de atividades', 'advanced', 30,
 'Formular e provar uma escolha gulosa por menor tempo de término.',
 'Você recebeu n palestras com intervalos semiabertos [l, r). Determine o número máximo de palestras a que é possível assistir sem sobreposição.',
 'Primeira linha: n. Próximas n linhas: dois inteiros l e r.',
 'Um único inteiro: a quantidade máxima de palestras compatíveis.',
 '1 ≤ n ≤ 2 × 10⁵; 0 ≤ l < r ≤ 10⁹', E'4\n1 3\n2 5\n3 6\n6 8', '3', null, false, null, now() - interval '16 days'),

('30000000-0000-4000-8000-000000000012', '20000000-0000-4000-8000-000000000003', 'graphs',
 'Componentes conexas', 'advanced', 35,
 'Percorrer um grafo não direcionado com BFS ou DFS para contar componentes.',
 'Dado um grafo não direcionado com n vértices (numerados de 1 a n) e m arestas, calcule quantas componentes conexas ele possui.',
 'Primeira linha: n e m. Próximas m linhas: dois inteiros u e v indicando uma aresta.',
 'Um único inteiro: o número de componentes conexas.',
 '1 ≤ n ≤ 10⁵; 0 ≤ m ≤ 2 × 10⁵', E'5 3\n1 2\n2 3\n4 5', '2', null, false, null, now() - interval '13 days'),

('30000000-0000-4000-8000-000000000013', '20000000-0000-4000-8000-000000000003', 'dp',
 'Troco com menos moedas', 'advanced', 40,
 'Modelar estados e transições de programação dinâmica unidimensional.',
 'Dadas n denominações de moedas (em quantidade ilimitada) e um valor alvo x, encontre o menor número de moedas necessário para formar exatamente x, ou imprima -1 se for impossível.',
 'Primeira linha: n e x. Segunda linha: n inteiros positivos com os valores das moedas.',
 'O número mínimo de moedas ou -1.',
 '1 ≤ n ≤ 100; 0 ≤ x ≤ 10⁵; 1 ≤ moeda ≤ 10⁵', E'3 11\n1 5 7', '3', null, false, null, now() - interval '10 days')
on conflict (id) do nothing;

-- 2. Three progressive hints per problem (180s, 420s, 720s).
insert into private.problem_hints (problem_id, ordinal, after_seconds, content) values
('30000000-0000-4000-8000-000000000001', 1, 180, 'Quantos minutos cabem em uma hora completa?'),
('30000000-0000-4000-8000-000000000001', 2, 420, 'A parte inteira da divisão por 60 dá as horas; o resto dá os minutos.'),
('30000000-0000-4000-8000-000000000001', 3, 720, 'Calcule h = m // 60 e r = m % 60 e imprima h seguido de espaço e r.'),

('30000000-0000-4000-8000-000000000002', 1, 180, 'Como testar se um número i é múltiplo de 3?'),
('30000000-0000-4000-8000-000000000002', 2, 420, 'Percorra i de 3 até n de 3 em 3 (ou verifique i % 3 == 0) somando em um acumulador de 64 bits.'),
('30000000-0000-4000-8000-000000000002', 3, 720, 'Inicialize soma = 0; para i = 3, 6, 9, ... <= n, faça soma += i. Também é possível usar PA: k = n // 3, resposta = 3 * k * (k + 1) // 2.'),

('30000000-0000-4000-8000-000000000003', 1, 180, 'Qual é o elemento neutro da multiplicação e o valor de 0!?'),
('30000000-0000-4000-8000-000000000003', 2, 420, 'Comece com fat = 1 e multiplique por cada inteiro de 2 até n usando inteiro de 64 bits.'),
('30000000-0000-4000-8000-000000000003', 3, 720, 'Use long long (C++) / long (Java) / int (Python): fat = 1; for i in range(2, n + 1): fat *= i.'),

('30000000-0000-4000-8000-000000000004', 1, 180, 'Você consegue saber quem está acima da média antes de ler todas as notas?'),
('30000000-0000-4000-8000-000000000004', 2, 420, 'Guarde as notas num vetor, some todas e depois compare nota * n > soma para evitar imprecisão de ponto flutuante.'),
('30000000-0000-4000-8000-000000000004', 3, 720, 'Leia o vetor v, calcule soma = sum(v) e conte quantos elementos satisfazem v[i] * n > soma.'),

('30000000-0000-4000-8000-000000000005', 1, 180, 'O que muda se você primeiro filtrar todos os espaços da frase?'),
('30000000-0000-4000-8000-000000000005', 2, 420, 'Construa uma string limpa sem espaços e compare o caractere da posição i com o da posição len - 1 - i.'),
('30000000-0000-4000-8000-000000000005', 3, 720, 'Remova espaços: t = s.replace(" ", ""). Se t == t[::-1], imprima SIM; senão, NAO.'),

('30000000-0000-4000-8000-000000000006', 1, 180, 'Em que posição fica o k-ésimo menor elemento depois que o vetor está ordenado?'),
('30000000-0000-4000-8000-000000000006', 2, 420, 'Ordene o vetor em ordem crescente e lembre-se de converter k (1-indexado) para índice 0-indexado.'),
('30000000-0000-4000-8000-000000000006', 3, 720, 'Ordene v com sort em O(n log n) e imprima v[k - 1].'),

('30000000-0000-4000-8000-000000000007', 1, 180, 'Quando v[m] == x, você já pode parar ou pode existir outro x à esquerda?'),
('30000000-0000-4000-8000-000000000007', 2, 420, 'Se v[m] >= x, registre m como candidato (se v[m] == x) e continue procurando na metade esquerda (r = m - 1).'),
('30000000-0000-4000-8000-000000000007', 3, 720, 'Faça lower_bound: encontre o menor índice pos com v[pos] >= x; se pos < n e v[pos] == x, imprima pos, senão -1.'),

('30000000-0000-4000-8000-000000000008', 1, 180, 'Como todos os números são positivos, o que acontece com a soma da janela quando você avança a borda direita ou a esquerda?'),
('30000000-0000-4000-8000-000000000008', 2, 420, 'Expanda o ponteiro direito somando v[r]; enquanto soma > s, subtraia v[l] e avance l.'),
('30000000-0000-4000-8000-000000000008', 3, 720, 'Mantenha l = 0 e soma = 0. Para cada r de 0 a n-1: soma += v[r]; while soma > s: soma -= v[l]; l += 1; se soma == s retorne SIM.'),

('30000000-0000-4000-8000-000000000009', 1, 180, 'Qual delimitador de abertura precisa ser fechado primeiro quando encontramos um fechamento?'),
('30000000-0000-4000-8000-000000000009', 2, 420, 'Empilhe cada abertura (, [, {. Ao ler um fechamento, verifique se o topo da pilha é o par correspondente.'),
('30000000-0000-4000-8000-000000000009', 3, 720, 'Se encontrar fechamento com pilha vazia ou topo incompatível, imprima NAO. Ao final, a pilha deve estar vazia para imprimir SIM.'),

('30000000-0000-4000-8000-000000000010', 1, 180, 'Multiplicar a por si mesmo b vezes é lento quando b = 10⁹. Como reduzir b pela metade?'),
('30000000-0000-4000-8000-000000000010', 2, 420, 'Use a^(2k) = (a^2)^k e a^(2k+1) = a * (a^2)^k, aplicando módulo m a cada multiplicação.'),
('30000000-0000-4000-8000-000000000010', 3, 720, 'res = 1 % m; base = a % m; enquanto b > 0: se b é ímpar, res = (res * base) % m; base = (base * base) % m; b //= 2.'),

('30000000-0000-4000-8000-000000000011', 1, 180, 'Entre duas palestras disponíveis, escolher a que termina mais cedo deixa mais ou menos tempo livre depois?'),
('30000000-0000-4000-8000-000000000011', 2, 420, 'Ordene os intervalos pelo tempo de término r em ordem crescente e selecione sempre o próximo que começa em l >= ultimo_r.'),
('30000000-0000-4000-8000-000000000011', 3, 720, 'Ordene por (r, l). Mantenha fim = -1 e cont = 0. Para cada (l, r): se l >= fim, cont += 1 e fim = r.'),

('30000000-0000-4000-8000-000000000012', 1, 180, 'Se você iniciar uma busca a partir de um vértice não visitado, quais vértices serão alcançados?'),
('30000000-0000-4000-8000-000000000012', 2, 420, 'Monte a lista de adjacência e um vetor visitado[1..n]. Cada vez que encontrar um vértice não visitado, rode BFS/DFS e incremente o contador.'),
('30000000-0000-4000-8000-000000000012', 3, 720, 'Use BFS (fila) ou DFS iterativa para evitar estouro de recursão quando n = 10⁵; conte quantas buscas foram iniciadas.'),

('30000000-0000-4000-8000-000000000013', 1, 180, 'Um algoritmo guloso (pegar sempre a maior moeda) funciona para moedas {1, 3, 4} e alvo 6?'),
('30000000-0000-4000-8000-000000000013', 2, 420, 'Defina dp[v] como o mínimo de moedas para formar a quantia v, com dp[0] = 0 e dp[v] = infinito inicialmente.'),
('30000000-0000-4000-8000-000000000013', 3, 720, 'Para v de 1 até x e cada moeda c <= v: dp[v] = min(dp[v], dp[v - c] + 1). Imprima dp[x] ou -1 se continuar infinito.')
on conflict (problem_id, ordinal) do nothing;

-- 3. Judge test cases (ordinal 1 = public example, 2..4 = hidden cases).
insert into private.problem_tests (problem_id, ordinal, stdin, expected_output, is_example) values
('30000000-0000-4000-8000-000000000001', 1, E'135\n', E'2 15\n', true),
('30000000-0000-4000-8000-000000000001', 2, E'0\n', E'0 0\n', false),
('30000000-0000-4000-8000-000000000001', 3, E'60\n', E'1 0\n', false),
('30000000-0000-4000-8000-000000000001', 4, E'1439\n', E'23 59\n', false),

('30000000-0000-4000-8000-000000000002', 1, E'10\n', E'18\n', true),
('30000000-0000-4000-8000-000000000002', 2, E'2\n', E'0\n', false),
('30000000-0000-4000-8000-000000000002', 3, E'3\n', E'3\n', false),
('30000000-0000-4000-8000-000000000002', 4, E'15\n', E'45\n', false),

('30000000-0000-4000-8000-000000000003', 1, E'5\n', E'120\n', true),
('30000000-0000-4000-8000-000000000003', 2, E'0\n', E'1\n', false),
('30000000-0000-4000-8000-000000000003', 3, E'1\n', E'1\n', false),
('30000000-0000-4000-8000-000000000003', 4, E'12\n', E'479001600\n', false),

('30000000-0000-4000-8000-000000000004', 1, E'5\n10 20 30 40 50\n', E'2\n', true),
('30000000-0000-4000-8000-000000000004', 2, E'3\n5 5 5\n', E'0\n', false),
('30000000-0000-4000-8000-000000000004', 3, E'4\n1 2 3 10\n', E'1\n', false),
('30000000-0000-4000-8000-000000000004', 4, E'1\n42\n', E'0\n', false),

('30000000-0000-4000-8000-000000000005', 1, E'socorram me subi no onibus em marrocos\n', E'SIM\n', true),
('30000000-0000-4000-8000-000000000005', 2, E'algoritmo\n', E'NAO\n', false),
('30000000-0000-4000-8000-000000000005', 3, E'a man a plan a canal panama\n', E'SIM\n', false),
('30000000-0000-4000-8000-000000000005', 4, E'arara\n', E'SIM\n', false),

('30000000-0000-4000-8000-000000000006', 1, E'5 3\n9 1 7 3 5\n', E'5\n', true),
('30000000-0000-4000-8000-000000000006', 2, E'4 1\n8 2 6 4\n', E'2\n', false),
('30000000-0000-4000-8000-000000000006', 3, E'4 4\n8 2 6 4\n', E'8\n', false),
('30000000-0000-4000-8000-000000000006', 4, E'5 2\n4 4 2 2 9\n', E'2\n', false),

('30000000-0000-4000-8000-000000000007', 1, E'7 4\n1 2 4 4 4 7 9\n', E'2\n', true),
('30000000-0000-4000-8000-000000000007', 2, E'5 1\n1 1 1 1 1\n', E'0\n', false),
('30000000-0000-4000-8000-000000000007', 3, E'5 6\n1 2 4 7 9\n', E'-1\n', false),
('30000000-0000-4000-8000-000000000007', 4, E'4 9\n1 3 5 9\n', E'3\n', false),

('30000000-0000-4000-8000-000000000008', 1, E'5 12\n1 2 3 7 5\n', E'SIM\n', true),
('30000000-0000-4000-8000-000000000008', 2, E'4 10\n1 2 3 8\n', E'NAO\n', false),
('30000000-0000-4000-8000-000000000008', 3, E'3 5\n5 1 2\n', E'SIM\n', false),
('30000000-0000-4000-8000-000000000008', 4, E'4 15\n4 5 6 1\n', E'SIM\n', false),

('30000000-0000-4000-8000-000000000009', 1, E'{[()]}\n', E'SIM\n', true),
('30000000-0000-4000-8000-000000000009', 2, E'([)]\n', E'NAO\n', false),
('30000000-0000-4000-8000-000000000009', 3, E'(([])){}()\n', E'SIM\n', false),
('30000000-0000-4000-8000-000000000009', 4, E'(((\n', E'NAO\n', false),

('30000000-0000-4000-8000-000000000010', 1, E'2 10 1000\n', E'24\n', true),
('30000000-0000-4000-8000-000000000010', 2, E'3 0 7\n', E'1\n', false),
('30000000-0000-4000-8000-000000000010', 3, E'5 3 13\n', E'8\n', false),
('30000000-0000-4000-8000-000000000010', 4, E'2 20 1000000007\n', E'1048576\n', false),

('30000000-0000-4000-8000-000000000011', 1, E'4\n1 3\n2 5\n3 6\n6 8\n', E'3\n', true),
('30000000-0000-4000-8000-000000000011', 2, E'3\n1 10\n2 3\n4 5\n', E'2\n', false),
('30000000-0000-4000-8000-000000000011', 3, E'1\n0 5\n', E'1\n', false),
('30000000-0000-4000-8000-000000000011', 4, E'3\n1 4\n1 4\n1 4\n', E'1\n', false),

('30000000-0000-4000-8000-000000000012', 1, E'5 3\n1 2\n2 3\n4 5\n', E'2\n', true),
('30000000-0000-4000-8000-000000000012', 2, E'4 0\n', E'4\n', false),
('30000000-0000-4000-8000-000000000012', 3, E'4 3\n1 2\n2 3\n3 4\n', E'1\n', false),
('30000000-0000-4000-8000-000000000012', 4, E'6 3\n1 2\n3 4\n5 6\n', E'3\n', false),

('30000000-0000-4000-8000-000000000013', 1, E'3 11\n1 5 7\n', E'3\n', true),
('30000000-0000-4000-8000-000000000013', 2, E'2 3\n2 4\n', E'-1\n', false),
('30000000-0000-4000-8000-000000000013', 3, E'3 6\n1 3 4\n', E'2\n', false),
('30000000-0000-4000-8000-000000000013', 4, E'3 0\n1 2 5\n', E'0\n', false)
on conflict (problem_id, ordinal) do nothing;

-- Publish all problems except the draft (...0005) and the archived one (...0010).
update public.problems
   set published = true
 where id in (
   '30000000-0000-4000-8000-000000000001',
   '30000000-0000-4000-8000-000000000002',
   '30000000-0000-4000-8000-000000000003',
   '30000000-0000-4000-8000-000000000004',
   '30000000-0000-4000-8000-000000000006',
   '30000000-0000-4000-8000-000000000007',
   '30000000-0000-4000-8000-000000000008',
   '30000000-0000-4000-8000-000000000009',
   '30000000-0000-4000-8000-000000000011',
   '30000000-0000-4000-8000-000000000012',
   '30000000-0000-4000-8000-000000000013'
 );

-- 4. Problem lists (listas de exercícios) organizing the problems per classroom.
insert into public.problem_lists (id, classroom_id, title, description, due_at, published, created_at) values
('40000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001',
 'Lista 01 — Fundamentos e Laços',
 'Prática inicial de operadores aritméticos, acumuladores e repetição.',
 now() + interval '7 days', true, now() - interval '22 days'),

('40000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001',
 'Lista 02 — Vetores e Strings',
 'Exercícios de percurso de vetores e manipulação de texto.',
 now() + interval '14 days', true, now() - interval '15 days'),

('40000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000002',
 'Lista 01 — Ordenação e Busca Binária',
 'Consultas eficientes após ordenação e busca do limite inferior.',
 now() + interval '10 days', true, now() - interval '18 days'),

('40000000-0000-4000-8000-000000000004', '20000000-0000-4000-8000-000000000002',
 'Lista 02 — Dois Ponteiros e Pilhas',
 'Janela deslizante em tempo linear e validação estrutural com pilha.',
 now() + interval '17 days', true, now() - interval '12 days'),

('40000000-0000-4000-8000-000000000005', '20000000-0000-4000-8000-000000000003',
 'Lista 01 — Guloso, Grafos e Programação Dinâmica',
 'Aquecimento competitivo cobrindo intervalos, componentes conexas e troco mínimo.',
 now() + interval '12 days', true, now() - interval '10 days')
on conflict (id) do nothing;

insert into public.problem_list_items (list_id, problem_id, position) values
('40000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', 1),
('40000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000002', 2),
('40000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000003', 3),
('40000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000004', 1),
('40000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000005', 2),
('40000000-0000-4000-8000-000000000003', '30000000-0000-4000-8000-000000000006', 1),
('40000000-0000-4000-8000-000000000003', '30000000-0000-4000-8000-000000000007', 2),
('40000000-0000-4000-8000-000000000004', '30000000-0000-4000-8000-000000000008', 1),
('40000000-0000-4000-8000-000000000004', '30000000-0000-4000-8000-000000000009', 2),
('40000000-0000-4000-8000-000000000005', '30000000-0000-4000-8000-000000000011', 1),
('40000000-0000-4000-8000-000000000005', '30000000-0000-4000-8000-000000000012', 2),
('40000000-0000-4000-8000-000000000005', '30000000-0000-4000-8000-000000000013', 3)
on conflict (list_id, problem_id) do nothing;

-- 5. Lessons (aulas publicadas por turma e módulo).
insert into private.lessons (id, classroom_id, module_id, title, content, created_at) values
('50000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 'foundations',
 'Divisão inteira, resto e tipos numéricos',
 E'Quando convertemos unidades (como minutos em horas e minutos), a divisão inteira entrega quantos blocos completos cabem no total, e o operador de resto (%) entrega o que sobrou.\n\nAtenção aos limites: sempre verifique se o resultado pode ultrapassar 2 × 10⁹ e prefira inteiros de 64 bits quando houver somas ou produtos acumulados.',
 now() - interval '25 days'),

('50000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', 'loops',
 'Invariantes de laço e casos de borda',
 E'Antes de escrever um laço, defina o que o acumulador representa ao final de cada iteração.\n\nTeste sempre os menores valores permitidos nas restrições (como n = 0 ou n = 1): eles costumam revelar inicializações incorretas.',
 now() - interval '21 days'),

('50000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000002', 'search',
 'Busca binária: exatamente igual vs. limite inferior',
 E'Quando o vetor possui elementos repetidos, parar no primeiro índice encontrado não garante a primeira ocorrência.\n\nNo padrão lower_bound, mantemos o invariante de que tudo antes de l é estritamente menor que x e tudo a partir de r é maior ou igual a x.',
 now() - interval '18 days'),

('50000000-0000-4000-8000-000000000004', '20000000-0000-4000-8000-000000000002', 'structures',
 'Quando escolher pilha, fila ou mapa',
 E'Use pilha (LIFO) para problemas de aninhamento, histórico e desfazer.\nUse fila (FIFO) para simulações por ordem de chegada e busca em largura (BFS).\nUse conjuntos e mapas para consultas rápidas de pertinência e frequência.',
 now() - interval '12 days'),

('50000000-0000-4000-8000-000000000005', '20000000-0000-4000-8000-000000000003', 'greedy',
 'Provando escolhas gulosas por argumento de troca',
 E'Antes de confiar em uma heurística gulosa, tente construir um contraexemplo pequeno.\n\nNo problema de seleção de atividades, ordenar pelo menor término funciona porque trocar qualquer outra primeira atividade pela que termina mais cedo nunca reduz o espaço disponível para o restante.',
 now() - interval '15 days'),

('50000000-0000-4000-8000-000000000006', '20000000-0000-4000-8000-000000000003', 'dp',
 'Modelagem de estados em Programação Dinâmica',
 E'Toda DP começa respondendo a três perguntas:\n1. O que significa o estado dp[i]?\n2. Qual é a transição a partir de subproblemas menores?\n3. Qual é o caso base e a ordem de preenchimento?\n\nComece sempre escrevendo a recorrência no papel antes de codificar.',
 now() - interval '9 days')
on conflict (id) do nothing;

commit;
