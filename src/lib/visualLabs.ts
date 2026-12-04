import {
  binaryFrames,
  bubbleFrames,
  linearFrames,
  selectionFrames,
  insertionFrames,
  prefixFrames,
  type Frame,
} from './algorithms';

export type VisualLabId = 'binary' | 'bubble' | 'linear' | 'selection' | 'insertion' | 'prefix';

export interface VisualLabDefinition {
  id: VisualLabId;
  title: string;
  complexity: string;
  moduleId: string;
  problemId: string;
  summary: string;
  predictionPrompt: string;
  explanationPrompt: string;
  helper: string;
  pseudocode: string[];
  values: number[];
  target?: number;
  buildFrames: (options?: { target?: number; values?: number[] }) => Frame[];
}

export const visualLabs: VisualLabDefinition[] = [
  {
    id: 'binary',
    values: [2, 5, 8, 13, 19, 24, 31],
    target: 19,
    title: 'Busca binária',
    complexity: 'O(log n)',
    moduleId: 'search',
    problemId: 'binary',
    summary: 'Veja como cada comparação reduz o intervalo pela metade.',
    predictionPrompt: 'Antes de avançar, qual metade do vetor será descartada no próximo passo?',
    explanationPrompt: 'Depois do quadro atual, como você justificaria a atualização de l e r?',
    helper: 'Compare o alvo com o valor do meio e explique o invariante do intervalo.',
    pseudocode: [
      'l = 0; r = n - 1',
      'enquanto l ≤ r:',
      '    meio = (l + r) // 2',
      '    se vetor[meio] == alvo: retorne meio',
      '    se vetor[meio] < alvo: l = meio + 1',
      '    senão: r = meio - 1',
      'retorne -1',
    ],
    buildFrames: (options) =>
      binaryFrames(options?.values ?? [2, 5, 8, 13, 19, 24, 31], options?.target ?? 19),
  },
  {
    id: 'bubble',
    values: [24, 8, 19, 5, 31, 13, 2],
    title: 'Bubble sort',
    complexity: 'O(n²)',
    moduleId: 'complexity',
    problemId: 'distinct',
    summary: 'Acompanhe comparações locais até que os maiores valores cheguem ao fim.',
    predictionPrompt: 'Antes de avançar, quais dois valores serão comparados ou trocados agora?',
    explanationPrompt: 'Explique por que este passo aproxima o vetor de uma ordem crescente.',
    helper: 'Relacione a visualização com o custo de ordenar antes de contar distintos.',
    pseudocode: [
      'para i de 0 até n - 2:',
      '    para j de 0 até n - i - 2:',
      '        se vetor[j] > vetor[j + 1]:',
      '            troque(vetor[j], vetor[j + 1])',
      'retorne vetor',
    ],
    buildFrames: (options) => bubbleFrames(options?.values ?? [24, 8, 19, 5, 31, 13, 2]),
  },
  {
    id: 'linear',
    title: 'Busca linear',
    complexity: 'O(n)',
    moduleId: 'foundations',
    problemId: 'binary',
    values: [8, 3, 8, -2, 11, 5],
    target: 8,
    summary: 'Procure a primeira ocorrência, mesmo sem ordenar os valores.',
    predictionPrompt: 'Qual índice será visitado agora? É possível parar antes de ler tudo?',
    explanationPrompt: 'Por que os índices já visitados podem ser descartados?',
    helper: 'Compare esta busca com a busca binária: qual delas exige ordenação?',
    pseudocode: [
      'para i de 0 até n - 1:',
      '    se vetor[i] == alvo:',
      '        retorne i',
      'retorne -1',
    ],
    buildFrames: (options) =>
      linearFrames(options?.values ?? [8, 3, 8, -2, 11, 5], options?.target ?? 8),
  },
  {
    id: 'selection',
    title: 'Ordenação por seleção',
    complexity: 'O(n²)',
    moduleId: 'complexity',
    problemId: 'distinct',
    values: [7, 3, 5, 3, 1],
    summary: 'Encontre o menor restante e amplie o prefixo ordenado.',
    predictionPrompt: 'Qual será o menor elemento da parte ainda não ordenada?',
    explanationPrompt: 'Por que esta posição pode ficar fixa após a busca do mínimo?',
    helper: 'Conte comparações e trocas: procurar o mínimo não é a mesma operação que trocar.',
    pseudocode: [
      'para i de 0 até n - 2:',
      '    menor = i',
      '    para j de i + 1 até n - 1:',
      '        se vetor[j] < vetor[menor]:',
      '            menor = j',
      '    troque(vetor[i], vetor[menor])',
      'retorne vetor',
    ],
    buildFrames: (options) => selectionFrames(options?.values ?? [7, 3, 5, 3, 1]),
  },
  {
    id: 'insertion',
    title: 'Ordenação por inserção',
    complexity: 'O(n²) · melhor caso O(n)',
    moduleId: 'complexity',
    problemId: 'distinct',
    values: [5, 2, 4, 1, 3],
    summary: 'Insira cada elemento no prefixo ordenado, usando trocas entre vizinhos.',
    predictionPrompt: 'Quantas posições o próximo elemento precisa voltar?',
    explanationPrompt: 'Qual prefixo já está ordenado? Por que elementos iguais não são trocados?',
    helper: 'Teste valores já ordenados e em ordem inversa para comparar o trabalho necessário.',
    pseudocode: [
      'para i de 1 até n - 1:',
      '    j = i',
      '    enquanto j > 0 e vetor[j - 1] > vetor[j]:',
      '        troque(vetor[j - 1], vetor[j])',
      '        j = j - 1',
      '    // prefixo até i ordenado',
      'retorne vetor',
    ],
    buildFrames: (options) => insertionFrames(options?.values ?? [5, 2, 4, 1, 3]),
  },
  {
    id: 'prefix',
    title: 'Somas prefixadas',
    complexity: 'O(n) · consulta O(1)',
    moduleId: 'pointers',
    problemId: 'sum',
    values: [3, -1, 4, 2, -2],
    summary: 'Transforme valores em somas acumuladas e descubra como consultar intervalos.',
    predictionPrompt: 'Qual soma acumulada deve aparecer na próxima posição?',
    explanationPrompt: 'Como recuperar a soma de um intervalo a partir dos prefixos?',
    helper:
      'A posição destacada é um resultado parcial; a visualização começa com os valores de entrada e os substitui pelas somas.',
    pseudocode: [
      'prefixo = cópia(vetor)',
      'para i de 1 até n - 1:',
      '    // o prefixo anterior já está pronto',
      '    prefixo[i] += prefixo[i - 1]',
      'retorne prefixo',
    ],
    buildFrames: (options) => prefixFrames(options?.values ?? [3, -1, 4, 2, -2]),
  },
];

export function getVisualLab(id: VisualLabId): VisualLabDefinition {
  const lab = visualLabs.find((candidate) => candidate.id === id);
  if (!lab) throw new Error(`Visual lab not found: ${id}`);
  return lab;
}

export function findVisualLabByProblemId(problemId: string): VisualLabDefinition | undefined {
  return visualLabs.find((lab) => lab.problemId === problemId);
}

export function visualLabIdFromProblem(problemId?: string | null): VisualLabId {
  return findVisualLabByProblemId(problemId ?? '')?.id ?? 'binary';
}
