/** Rebuilds the authored lesson illustrations and the one-time curriculum migration. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const escape = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const text = (x, y, value, size = 24, color = '#e8edff', anchor = 'start') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}">${escape(value)}</text>`;
const box = (x, y, w, h, fill = '#1e2946', stroke = '#435074') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${fill}" stroke="${stroke}"/>`;
const arrow = (x1, y1, x2, y2) =>
  `<path d="M${x1},${y1} L${x2},${y2}" stroke="#ad9cff" stroke-width="3" marker-end="url(#arrow)" fill="none"/>`;
const svg = (title, subtitle, body, height = 480) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="${height}" viewBox="0 0 720 ${height}" role="img"><title>${escape(title)}</title><desc>${escape(subtitle)}</desc><defs><marker id="arrow" markerWidth="9" markerHeight="9" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6" fill="#ad9cff"/></marker></defs><rect width="720" height="${height}" rx="16" fill="#11172b"/><g font-family="Arial, sans-serif">${text(36, 38, 'CLASSCODE  /  IDEIA EM IMAGEM', 14, '#b3a3ff')}${text(36, 83, title, 32)}${text(36, 117, subtitle, 18, '#b9c5df')}${body}</g></svg>\n`;
const images = {};
images.divisao = svg(
  'Grupos completos e uma sobra',
  'A divisão conta os grupos; o resto mede o que ficou.',
  box(36, 148, 648, 58) +
    text(360, 186, '135 minutos', 30, '#ffffff', 'middle') +
    [
      [36, '60', '1 hora'],
      [268, '60', '1 hora'],
      [500, '15', 'minutos restantes'],
    ]
      .map(
        ([x, value, label]) =>
          box(
            x,
            240,
            184,
            100,
            value === '15' ? '#163c3b' : '#30274e',
            value === '15' ? '#66d7bc' : '#aa94f1',
          ) +
          text(x + 92, 283, value, 36, '#fff', 'middle') +
          text(x + 92, 318, label, 16, '#d9e4fa', 'middle'),
      )
      .join('') +
    text(244, 298, '+', 30, '#c3b3ff', 'middle') +
    text(476, 298, '+', 30, '#c3b3ff', 'middle') +
    text(360, 405, '135 = 60 × 2 + 15', 32, '#b6a4ff', 'middle') +
    text(360, 445, 'A sobra é sempre menor que o tamanho de um grupo.', 18, '#c0cbe1', 'middle'),
);
images.lacos = svg(
  'O acumulador tem um significado',
  'Somar de 1 até 4: cada passo inclui um novo termo.',
  [0, 1, 3, 6, 10]
    .map(
      (v, i) =>
        box(30 + i * 140, 203, 100, 80, i === 4 ? '#163c3b' : '#30274e') +
        text(80 + i * 140, 255, v, 34, '#fff', 'middle') +
        text(80 + i * 140, 318, i === 0 ? 'início' : `após i = ${i}`, 16, '#b9c5df', 'middle') +
        (i < 4
          ? arrow(137 + i * 140, 243, 164 + i * 140, 243) +
            text(150 + i * 140, 183, `+ ${i + 1}`, 22, '#b9a6ff', 'middle')
          : ''),
    )
    .join('') +
    text(360, 383, 'Antes de processar i, soma guarda', 24, '#e8edff', 'middle') +
    text(360, 421, 'a soma dos valores de 1 até i − 1.', 24, '#b9a6ff', 'middle'),
);
images['busca-binaria'] = svg(
  'Encontrar a primeira ocorrência',
  'Vetor ordenado; alvo = 4; extremo direito exclusivo.',
  [1, 2, 4, 4, 4, 7, 9]
    .map(
      (v, i) =>
        box(36 + i * 84, 157, 72, 62, i === 2 ? '#163c3b' : i === 3 ? '#30274e' : '#1e2946') +
        text(72 + i * 84, 198, v, 30, '#fff', 'middle') +
        text(72 + i * 84, 247, i, 18, '#b9c5df', 'middle'),
    )
    .join('') +
    text(360, 291, 'meio = 3: encontrar 4 ainda não basta.', 22, '#c6b7ff', 'middle') +
    text(360, 339, '[0, 7) → [0, 3) → [2, 3) → [2, 2)', 25, '#fff', 'middle') +
    box(36, 379, 648, 66, '#163c3b', '#66d7bc') +
    text(360, 421, 'Primeiro valor ≥ 4: índice 2', 28, '#a6edd9', 'middle') +
    text(360, 480, 'Se os limites se encontram, a busca termina.', 19, '#c0cbe1', 'middle'),
  510,
);
images.estruturas = svg(
  'A pergunta determina a estrutura',
  'Pilha e fila recebem A, depois B, depois C.',
  [36, 268, 500].map((x) => box(x, 155, 184, 235)).join('') +
    text(128, 190, 'PILHA', 23, '#c4b5fd', 'middle') +
    text(360, 190, 'FILA', 23, '#c4b5fd', 'middle') +
    text(592, 190, 'MAPA', 23, '#c4b5fd', 'middle') +
    ['C', 'B', 'A']
      .map(
        (v, i) =>
          box(77, 210 + i * 47, 102, 38, i === 0 ? '#3e3260' : '#243253') +
          text(128, 237 + i * 47, v, 23, '#fff', 'middle'),
      )
      .join('') +
    ['A', 'B', 'C']
      .map(
        (v, i) =>
          box(309, 210 + i * 47, 102, 38, i === 0 ? '#163c3b' : '#243253') +
          text(360, 237 + i * 47, v, 23, '#fff', 'middle'),
      )
      .join('') +
    text(128, 373, 'Sai C primeiro', 18, '#e3d9ff', 'middle') +
    text(360, 373, 'Sai A primeiro', 18, '#a6edd9', 'middle') +
    text(592, 248, '4 → 3 vezes', 22, '#fff', 'middle') +
    text(592, 295, '2 → 2 vezes', 22, '#fff', 'middle') +
    text(592, 373, 'Chave → valor', 18, '#d1ddf5', 'middle') +
    text(
      360,
      444,
      'Aninhar ações · respeitar chegada · consultar por chave',
      19,
      '#c0cbe1',
      'middle',
    ),
);
images.gulosos = svg(
  'Terminar cedo deixa espaço',
  'Intervalos [início, fim): extremos adjacentes são compatíveis.',
  Array.from(
    { length: 9 },
    (_, i) =>
      `<path d="M${146 + i * 63},153 V425" stroke="#34405d" stroke-dasharray="4 5"/>` +
      text(146 + i * 63, 453, i, 17, '#b9c5df', 'middle'),
  ).join('') +
    [
      ['A', 1, 3, true],
      ['B', 2, 5, false],
      ['C', 3, 6, true],
      ['D', 6, 8, true],
    ]
      .map(
        ([label, start, end, chosen], i) =>
          text(49, 192 + i * 66, label, 24, chosen ? '#a6edd9' : '#aeb9d0') +
          box(
            146 + start * 63,
            160 + i * 66,
            (end - start) * 63,
            45,
            chosen ? '#163c3b' : '#342b42',
            chosen ? '#66d7bc' : '#817089',
          ) +
          text(146 + (start + end) * 31.5, 190 + i * 66, `${start} → ${end}`, 20, '#fff', 'middle'),
      )
      .join(''),
  490,
);
images['programacao-dinamica'] = svg(
  'Qual pode ser a última moeda?',
  'Moedas 1, 5 e 7. Queremos formar exatamente 11.',
  [
    [36, 4, 4, 7],
    [268, 6, 2, 5],
    [500, 10, 2, 1],
  ]
    .map(
      ([x, value, cost, coin]) =>
        box(x, 156, 184, 100) +
        text(x + 92, 193, `dp[${value}] = ${cost}`, 26, '#fff', 'middle') +
        text(x + 92, 232, `última moeda: ${coin}`, 17, '#c5b3ff', 'middle') +
        arrow(x + 92, 270, 360, 337),
    )
    .join('') +
    box(105, 352, 510, 72, '#163c3b', '#66d7bc') +
    text(360, 397, 'dp[11] = min(5, 3, 3) = 3', 27, '#b8f2df', 'middle') +
    text(360, 467, 'Uma solução mínima: 5 + 5 + 1.', 24, '#e8edff', 'middle'),
  500,
);
mkdirSync(path.join(root, 'public/lessons'), { recursive: true });
for (const [name, content] of Object.entries(images))
  writeFileSync(path.join(root, `public/lessons/${name}.svg`), content);

const python = 'https://docs.python.org/3/';
const mit =
  'https://ocw.mit.edu/courses/6-046j-design-and-analysis-of-algorithms-spring-2015/pages/lecture-notes/';
const lessons = [
  {
    key: 'divisao',
    problems: [1],
    goals: [
      'Usar divisão inteira e resto para converter unidades.',
      'Conferir o resultado pela recomposição e pelos limites da sobra.',
      'Escolher tipos numéricos e testes conforme as restrições.',
    ],
    materials: [
      { label: 'Python: números e operadores', url: python + 'tutorial/introduction.html' },
    ],
    code: 'total = int(input())\nhoras = total // 60\nminutos = total % 60\nprint(horas, minutos)',
  },
  {
    key: 'lacos',
    problems: [2, 3],
    goals: [
      'Descrever o significado de um acumulador antes de cada iteração.',
      'Justificar inicialização, manutenção e término de um laço.',
      'Testar casos de fronteira e identificar erros de inicialização.',
    ],
    materials: [{ label: 'Python: laços e range', url: python + 'tutorial/controlflow.html' }],
    code: 'n = int(input())\nresultado = 1\nfor i in range(2, n + 1):\n    resultado *= i\nprint(resultado)',
  },
  {
    key: 'busca-binaria',
    problems: [7, 6],
    lab: 'binary',
    goals: [
      'Distinguir encontrar um valor de encontrar sua primeira ocorrência.',
      'Manter o invariante de uma busca com extremo direito exclusivo.',
      'Tratar repetições e ausência sem acessar posições inválidas.',
    ],
    materials: [{ label: 'Python: contrato de bisect_left', url: python + 'library/bisect.html' }],
    code: 'def primeira_ocorrencia(v, alvo):\n    l, r = 0, len(v)\n    while l < r:\n        m = l + (r - l) // 2\n        if v[m] < alvo:\n            l = m + 1\n        else:\n            r = m\n    return l if l < len(v) and v[l] == alvo else -1',
  },
  {
    key: 'estruturas',
    problems: [9],
    goals: [
      'Relacionar ordem de processamento e estrutura de dados.',
      'Validar delimitadores mantendo as aberturas pendentes em uma pilha.',
      'Distinguir fila, conjunto e mapa de frequências.',
    ],
    materials: [
      {
        label: 'Python: pilhas, filas e dicionários',
        url: python + 'tutorial/datastructures.html',
      },
    ],
    code: "def balanceados(texto):\n    pares = {')': '(', ']': '[', '}': '{'}\n    pilha = []\n    for c in texto:\n        if c in '([{':\n            pilha.append(c)\n        elif c in pares and pilha and pilha[-1] == pares[c]:\n            pilha.pop()\n        else:\n            return False\n    return not pilha",
  },
  {
    key: 'gulosos',
    problems: [11],
    goals: [
      'Construir contraexemplos para regras gulosas incorretas.',
      'Justificar a escolha do menor término por argumento de troca.',
      'Implementar seleção de atividades respeitando intervalos semiabertos.',
    ],
    materials: [{ label: 'MIT: notas de análise e projeto de algoritmos', url: mit }],
    code: 'n = int(input())\natividades = [tuple(map(int, input().split())) for _ in range(n)]\natividades.sort(key=lambda atividade: atividade[1])\nquantidade, ultimo_fim = 0, None\nfor inicio, fim in atividades:\n    if ultimo_fim is None or inicio >= ultimo_fim:\n        quantidade += 1\n        ultimo_fim = fim\nprint(quantidade)',
  },
  {
    key: 'programacao-dinamica',
    problems: [13],
    goals: [
      'Definir estado, caso base e transição para troco mínimo.',
      'Justificar a ordem de preenchimento pelas dependências.',
      'Distinguir valores impossíveis, mínimo de moedas e quantidade de combinações.',
    ],
    materials: [{ label: 'MIT: notas de programação dinâmica e algoritmos', url: mit }],
    code: 'def minimo_moedas(moedas, alvo):\n    infinito = alvo + 1\n    dp = [infinito] * (alvo + 1)\n    dp[0] = 0\n    for valor in range(1, alvo + 1):\n        for moeda in moedas:\n            if moeda <= valor and dp[valor - moeda] != infinito:\n                dp[valor] = min(dp[valor], dp[valor - moeda] + 1)\n    return -1 if dp[alvo] == infinito else dp[alvo]',
  },
];
const quote = (s) => "'" + s.replaceAll("'", "''") + "'";
let sql =
  '-- Authored teaching content for the six existing fictitious course lessons.\n-- Generated by scripts/build-lesson-content.mjs; edit content/lessons/*.md for prose.\nbegin;\n';
lessons.forEach((lesson, index) => {
  const id = `50000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`;
  const content = readFileSync(path.join(root, `content/lessons/${lesson.key}.md`), 'utf8').trim();
  if (content.length > 10000)
    throw new Error(`${lesson.key}: limite de conteúdo excedido (${content.length})`);
  sql += `\nupdate private.lessons set\n  content = $lesson$${content}$lesson$,\n  objectives = array[${lesson.goals.map(quote).join(',')}],\n  code_example = $code$${lesson.code}$code$,\n  lab_id = ${lesson.lab ? quote(lesson.lab) : 'null'},\n  materials = ${quote(JSON.stringify(lesson.materials))}::jsonb,\n  updated_at = now()\nwhere id = '${id}';\n`;
  lesson.problems.forEach((problem, position) => {
    const pid = `30000000-0000-4000-8000-${String(problem).padStart(12, '0')}`;
    sql += `insert into private.lesson_problems(lesson_id, problem_id, position)\nselect l.id, p.id, ${position + 1} from private.lessons l join public.problems p on p.classroom_id = l.classroom_id\nwhere l.id = '${id}' and p.id = '${pid}'\non conflict (lesson_id, problem_id) do nothing;\n`;
  });
});
sql += '\ncommit;\n';
writeFileSync(path.join(root, 'supabase/migrations/202612030002_enrich_lessons.sql'), sql);
console.log('Geradas 6 ilustrações e a migration das 6 aulas completas.');
