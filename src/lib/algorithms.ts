export interface Frame {
  values: number[];
  active: number[];
  discarded?: number[];
  found?: number;
  message: string;
  line: number;
}
export function binaryFrames(values: number[], target: number): Frame[] {
  const frames: Frame[] = [
    { values, active: [], message: `Procuramos ${target} em um vetor ordenado.`, line: 0 },
  ];
  let l = 0,
    r = values.length - 1;
  while (l <= r) {
    const m = Math.floor((l + r) / 2);
    const discarded = values.map((_, i) => i).filter((i) => i < l || i > r);
    frames.push({
      values,
      active: [m],
      discarded,
      message: `Intervalo [${l}, ${r}]. Meio = ${m}; valor = ${values[m]}.`,
      line: 2,
    });
    if (values[m] === target) {
      frames.push({
        values,
        active: [m],
        discarded,
        found: m,
        message: `Encontramos ${target} no índice ${m}.`,
        line: 3,
      });
      return frames;
    }
    if (values[m] < target) {
      l = m + 1;
      frames.push({
        values,
        active: [],
        discarded: values.map((_, i) => i).filter((i) => i < l || i > r),
        message: `${values[m]} < ${target}: descartamos a metade à esquerda.`,
        line: 4,
      });
    } else {
      r = m - 1;
      frames.push({
        values,
        active: [],
        discarded: values.map((_, i) => i).filter((i) => i < l || i > r),
        message: `${values[m]} > ${target}: descartamos a metade à direita.`,
        line: 5,
      });
    }
  }
  frames.push({
    values,
    active: [],
    discarded: values.map((_, i) => i),
    message: `${target} não está no vetor. Retornamos -1.`,
    line: 6,
  });
  return frames;
}
export function bubbleFrames(input: number[]): Frame[] {
  const a = [...input];
  const frames: Frame[] = [
    {
      values: [...a],
      active: [],
      message: 'Compare vizinhos e leve o maior valor para o fim.',
      line: 0,
    },
  ];
  for (let i = 0; i < a.length - 1; i++) {
    let swapped = false;
    for (let j = 0; j < a.length - i - 1; j++) {
      frames.push({
        values: [...a],
        active: [j, j + 1],
        message: `Compare ${a[j]} e ${a[j + 1]}.`,
        line: 2,
      });
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        swapped = true;
        frames.push({
          values: [...a],
          active: [j, j + 1],
          message: 'Fora de ordem: trocamos os dois valores.',
          line: 3,
        });
      }
    }
    if (!swapped) break;
  }
  frames.push({
    values: [...a],
    active: [],
    message: 'Vetor ordenado! Cada valor está na posição correta.',
    line: 4,
  });
  return frames;
}

export function linearFrames(values: number[], target: number): Frame[] {
  const frames: Frame[] = [
    {
      values: [...values],
      active: [],
      message: `Procuramos a primeira ocorrência de ${target}, da esquerda para a direita.`,
      line: 0,
    },
  ];
  for (let i = 0; i < values.length; i++) {
    const discarded = Array.from({ length: i }, (_, k) => k);
    frames.push({
      values: [...values],
      active: [i],
      discarded,
      message: `Índice ${i}: compare ${values[i]} com ${target}.`,
      line: 1,
    });
    if (values[i] === target) {
      frames.push({
        values: [...values],
        active: [i],
        discarded,
        found: i,
        message: `Primeira ocorrência de ${target} no índice ${i}.`,
        line: 2,
      });
      return frames;
    }
  }
  frames.push({
    values: [...values],
    active: [],
    discarded: values.map((_, i) => i),
    message: `${target} não está no vetor. Retornamos -1.`,
    line: 3,
  });
  return frames;
}

export function selectionFrames(input: number[]): Frame[] {
  const a = [...input];
  const frames: Frame[] = [
    {
      values: [...a],
      active: [],
      message: 'Escolha o menor valor da parte ainda não ordenada.',
      line: 0,
    },
  ];
  for (let i = 0; i < a.length - 1; i++) {
    let minimum = i;
    frames.push({
      values: [...a],
      active: [i],
      message: `Começamos a posição ${i}: menor candidato = ${a[i]}.`,
      line: 1,
    });
    for (let j = i + 1; j < a.length; j++) {
      frames.push({
        values: [...a],
        active: [minimum, j],
        message: `Compare o candidato ${a[minimum]} com ${a[j]}.`,
        line: 3,
      });
      if (a[j] < a[minimum]) {
        minimum = j;
        frames.push({
          values: [...a],
          active: [minimum],
          message: `Novo menor candidato: ${a[minimum]} no índice ${minimum}.`,
          line: 4,
        });
      }
    }
    [a[i], a[minimum]] = [a[minimum], a[i]];
    frames.push({
      values: [...a],
      active: [i, minimum],
      found: i,
      message: `Fixamos ${a[i]} na posição ${i}; o prefixo até aqui está ordenado.`,
      line: 5,
    });
  }
  frames.push({
    values: [...a],
    active: [],
    message: 'Vetor ordenado! Todas as posições estão definidas.',
    line: 6,
  });
  return frames;
}

export function insertionFrames(input: number[]): Frame[] {
  const a = [...input];
  const frames: Frame[] = [
    {
      values: [...a],
      active: [],
      message: 'O primeiro elemento já forma um prefixo ordenado.',
      line: 0,
    },
  ];
  for (let i = 1; i < a.length; i++) {
    let j = i;
    frames.push({
      values: [...a],
      active: [i],
      message: `Vamos inserir ${a[i]} no prefixo ordenado de tamanho ${i}.`,
      line: 1,
    });
    while (j > 0) {
      frames.push({
        values: [...a],
        active: [j - 1, j],
        message: `Compare ${a[j - 1]} e ${a[j]} no prefixo.`,
        line: 2,
      });
      if (a[j - 1] <= a[j]) break;
      [a[j - 1], a[j]] = [a[j], a[j - 1]];
      j--;
      frames.push({
        values: [...a],
        active: [j, j + 1],
        message: 'Trocamos vizinhos para inserir o valor na posição correta.',
        line: 3,
      });
    }
    frames.push({
      values: [...a],
      active: [j],
      found: j,
      message: `Prefixo de tamanho ${i + 1} ordenado.`,
      line: 5,
    });
  }
  frames.push({
    values: [...a],
    active: [],
    message: 'Vetor ordenado! O prefixo agora contém todos os elementos.',
    line: 6,
  });
  return frames;
}

export function prefixFrames(input: number[]): Frame[] {
  const sums = [...input];
  const frames: Frame[] = [
    {
      values: [...sums],
      active: [],
      message: 'Cada posição guardará a soma da entrada do índice 0 até ela.',
      line: 0,
    },
  ];
  for (let i = 1; i < sums.length; i++) {
    frames.push({
      values: [...sums],
      active: [i - 1, i],
      message: `Some o prefixo ${sums[i - 1]} ao valor original ${input[i]}.`,
      line: 2,
    });
    sums[i] += sums[i - 1];
    frames.push({
      values: [...sums],
      active: [i],
      found: i,
      message: `prefixo[${i}] = ${sums[i]}. Os índices de 0 até ${i} já estão resolvidos.`,
      line: 3,
    });
  }
  frames.push({
    values: [...sums],
    active: [],
    message: `Prefixos prontos. A soma total é ${sums.at(-1) ?? 0}. Para [l, r], use prefixo[r] − prefixo[l − 1] (ou prefixo[r] se l = 0).`,
    line: 4,
  });
  return frames;
}
