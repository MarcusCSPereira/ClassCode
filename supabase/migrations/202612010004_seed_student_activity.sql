-- Realistic student activity (attempts, progress reports, and teacher reviews) across the
-- seeded classrooms so teacher dashboards and student histories start populated.
begin;

-- Attempts (only on published problems where the student is enrolled in the problem's classroom).
insert into public.attempts (problem_id, student_id, started_at) values
-- Turma 1: Algoritmos e Programação I
-- Ana Beatriz Lima (...0003): concluiu 3, em andamento na 4
('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000003', now() - interval '20 days'),
('30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000003', now() - interval '18 days'),
('30000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000003', now() - interval '14 days'),
('30000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000003', now() - interval '3 days'),

-- Bruno Henrique Souza (...0004): concluiu 2 (uma com pedido de ajuste), em andamento na 3
('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000004', now() - interval '19 days'),
('30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000004', now() - interval '15 days'),
('30000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000004', now() - interval '5 days'),

-- Camila Rodrigues (...0005): concluiu 1, aguardando revisão na 2
('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000005', now() - interval '17 days'),
('30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000005', now() - interval '6 days'),

-- Diego Ferreira (...0006): tentativa aberta na 1
('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000006', now() - interval '2 days'),

-- Eduarda Teixeira (...0007): concluiu todas as 4 publicadas da Turma 1
('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000007', now() - interval '21 days'),
('30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000007', now() - interval '19 days'),
('30000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000007', now() - interval '16 days'),
('30000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000007', now() - interval '10 days'),

-- Turma 2: Estruturas de Dados e Busca
-- Ana Beatriz Lima (...0003): concluiu 6 e 7, abriu 8
('30000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000003', now() - interval '15 days'),
('30000000-0000-4000-8000-000000000007', '10000000-0000-4000-8000-000000000003', now() - interval '11 days'),
('30000000-0000-4000-8000-000000000008', '10000000-0000-4000-8000-000000000003', now() - interval '4 days'),

-- Gabriela Pereira (...0009): concluiu 6, 7, 8 e 9
('30000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000009', now() - interval '16 days'),
('30000000-0000-4000-8000-000000000007', '10000000-0000-4000-8000-000000000009', now() - interval '13 days'),
('30000000-0000-4000-8000-000000000008', '10000000-0000-4000-8000-000000000009', now() - interval '9 days'),
('30000000-0000-4000-8000-000000000009', '10000000-0000-4000-8000-000000000009', now() - interval '5 days'),

-- Henrique Martins (...0010): concluiu 6, em andamento na 7
('30000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000010', now() - interval '14 days'),
('30000000-0000-4000-8000-000000000007', '10000000-0000-4000-8000-000000000010', now() - interval '3 days'),

-- Turma 3: Maratona de Programação · Avançado
-- Gabriela Pereira (...0009): concluiu 11 e 12, abriu 13
('30000000-0000-4000-8000-000000000011', '10000000-0000-4000-8000-000000000009', now() - interval '12 days'),
('30000000-0000-4000-8000-000000000012', '10000000-0000-4000-8000-000000000009', now() - interval '8 days'),
('30000000-0000-4000-8000-000000000013', '10000000-0000-4000-8000-000000000009', now() - interval '2 days'),

-- Isabela Carvalho (...0011): concluiu 11 (com pedido de ajuste)
('30000000-0000-4000-8000-000000000011', '10000000-0000-4000-8000-000000000011', now() - interval '9 days')
on conflict (problem_id, student_id) do nothing;

-- Progress reports (auto-relatos de conclusão).
insert into public.progress_reports (problem_id, student_id, evidence, reported_at) values
('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000003',
 'Implementei em Python usando divisão inteira // 60 e resto % 60; testado nos casos 0, 60 e 1439.',
 now() - interval '20 days' + interval '25 minutes'),
('30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000003',
 'Percorri múltiplos de 3 com range(3, n + 1, 3) e conferi com a fórmula de PA.',
 now() - interval '18 days' + interval '30 minutes'),
('30000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000003',
 'Solução iterativa tratando 0! = 1; passou em todos os casos até n = 20.',
 now() - interval '14 days' + interval '20 minutes'),

('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000004',
 'Usei divisão inteira e operador módulo em C++17.',
 now() - interval '19 days' + interval '35 minutes'),
('30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000004',
 'Somei com laço for até n usando int.',
 now() - interval '15 days' + interval '40 minutes'),

('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000005',
 'Testei 135 -> 2 15 e 0 -> 0 0 em Java.',
 now() - interval '17 days' + interval '22 minutes'),
('30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000005',
 'Laço somando múltiplos de 3 com long para evitar overflow.',
 now() - interval '6 days' + interval '28 minutes'),

('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000007',
 'Resolvido em Python com divmod(m, 60).',
 now() - interval '21 days' + interval '15 minutes'),
('30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000007',
 'Fórmula fechada em O(1): k = n // 3, resposta = 3 * k * (k + 1) // 2.',
 now() - interval '19 days' + interval '18 minutes'),
('30000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000007',
 'Laço iterativo em C++ usando unsigned long long.',
 now() - interval '16 days' + interval '20 minutes'),
('30000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000007',
 'Comparei nota * n > soma para evitar erro de ponto flutuante.',
 now() - interval '10 days' + interval '30 minutes'),

('30000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000003',
 'Ordenei com sorted() e imprimi o índice k - 1.',
 now() - interval '15 days' + interval '25 minutes'),
('30000000-0000-4000-8000-000000000007', '10000000-0000-4000-8000-000000000003',
 'Implementei lower_bound manual mantendo invariante l <= r e checando v[pos] == x.',
 now() - interval '11 days' + interval '40 minutes'),

('30000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000009',
 'std::sort em C++17 e acesso direto a v[k - 1].',
 now() - interval '16 days' + interval '18 minutes'),
('30000000-0000-4000-8000-000000000007', '10000000-0000-4000-8000-000000000009',
 'Busca binária esquerda em O(log n), testada com elementos repetidos e ausentes.',
 now() - interval '13 days' + interval '30 minutes'),
('30000000-0000-4000-8000-000000000008', '10000000-0000-4000-8000-000000000009',
 'Janela deslizante com dois ponteiros em O(n) usando long long para a soma.',
 now() - interval '9 days' + interval '35 minutes'),
('30000000-0000-4000-8000-000000000009', '10000000-0000-4000-8000-000000000009',
 'Pilha verificando correspondência de pares e pilha vazia ao final.',
 now() - interval '5 days' + interval '28 minutes'),

('30000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000010',
 'Ordenei o vetor em Java com Arrays.sort.',
 now() - interval '14 days' + interval '24 minutes'),

('30000000-0000-4000-8000-000000000011', '10000000-0000-4000-8000-000000000009',
 'Ordenei os intervalos pelo término r e selecionei gulosamente sempre que l >= fim.',
 now() - interval '12 days' + interval '32 minutes'),
('30000000-0000-4000-8000-000000000012', '10000000-0000-4000-8000-000000000009',
 'Lista de adjacência + BFS iterativa marcando visitados.',
 now() - interval '8 days' + interval '45 minutes'),

('30000000-0000-4000-8000-000000000011', '10000000-0000-4000-8000-000000000011',
 'Ordenei pela duração (r - l) e fui escolhendo as menores palestras sem sobreposição.',
 now() - interval '9 days' + interval '40 minutes')
on conflict (problem_id, student_id) do nothing;

-- Teacher reviews (mix of reviewed and changes_requested; some reports intentionally left unreviewed).
insert into public.progress_reviews (problem_id, student_id, status, comment, reviewer_id, reviewed_at) values
('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000003',
 'reviewed', 'Excelente atenção aos casos de borda.',
 '10000000-0000-4000-8000-000000000001', now() - interval '19 days'),

('30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000004',
 'changes_requested', 'Atenção ao tipo int em C++: para n = 10⁵ a soma chega a ~1.67 × 10⁹, mas vale usar long long para evitar overflow em limites maiores.',
 '10000000-0000-4000-8000-000000000001', now() - interval '14 days'),

('30000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000007',
 'reviewed', 'Ótima sacada evitando ponto flutuante com nota * n > soma.',
 '10000000-0000-4000-8000-000000000001', now() - interval '9 days'),

('30000000-0000-4000-8000-000000000007', '10000000-0000-4000-8000-000000000009',
 'reviewed', 'Invariante correto e bem testado com repetições.',
 '10000000-0000-4000-8000-000000000001', now() - interval '12 days'),

('30000000-0000-4000-8000-000000000011', '10000000-0000-4000-8000-000000000009',
 'reviewed', 'Escolha gulosa correta por menor tempo de término.',
 '10000000-0000-4000-8000-000000000002', now() - interval '11 days'),

('30000000-0000-4000-8000-000000000011', '10000000-0000-4000-8000-000000000011',
 'changes_requested', 'Ordenar pela menor duração falha no contraexemplo [0,4), [3,5), [4,8): a menor é [3,5), mas impede escolher as outras duas. Tente ordenar pelo menor término r.',
 '10000000-0000-4000-8000-000000000002', now() - interval '8 days')
on conflict (problem_id, student_id) do nothing;

commit;
