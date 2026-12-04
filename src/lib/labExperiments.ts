import { modules } from './catalog';
import { visualLabs, type VisualLabId } from './visualLabs';

/** A teacher-authored, deterministic experiment shared with one classroom. */
export interface LabExperiment {
  id: string;
  classroomId: string;
  moduleId: string;
  title: string;
  algorithmId: VisualLabId;
  values: number[];
  target?: number;
  summary: string;
  predictionPrompt: string;
  explanationPrompt: string;
  problemId?: string;
}
export type LabExperimentInput = Omit<LabExperiment, 'id'> & { id?: string };
export const isSearchLab = (id: VisualLabId) => id === 'binary' || id === 'linear';

export function parseLabValues(text: string): number[] | null {
  const tokens = text.trim().split(/[\s,;]+/);
  if (!text.trim() || tokens.some((t) => !/^-?\d+$/.test(t))) return null;
  const values = tokens.map(Number);
  return values.length <= 16 && values.every((v) => Number.isInteger(v) && Math.abs(v) <= 999)
    ? values
    : null;
}

export function validateLabInput(input: Omit<LabExperimentInput, 'id'>): string | null {
  if (!input.classroomId) return 'Escolha uma turma.';
  if (!input.title.trim() || input.title.trim().length > 100)
    return 'Informe um título de até 100 caracteres.';
  if (
    !modules.some((m) => m.id === input.moduleId) ||
    !visualLabs.some((l) => l.id === input.algorithmId)
  )
    return 'Escolha um tópico e um algoritmo da lista.';
  if (
    !Array.isArray(input.values) ||
    input.values.length < 1 ||
    input.values.length > 16 ||
    input.values.some((v) => !Number.isInteger(v) || Math.abs(v) > 999)
  )
    return 'Use de 1 a 16 números inteiros entre -999 e 999.';
  if (
    input.algorithmId === 'binary' &&
    input.values.some((v, i) => i > 0 && v < input.values[i - 1])
  )
    return 'A busca binária precisa de valores em ordem crescente. Ordene o vetor antes de continuar.';
  if (
    isSearchLab(input.algorithmId) &&
    (!Number.isInteger(input.target) || Math.abs(input.target!) > 999)
  )
    return 'Informe um alvo inteiro entre -999 e 999.';
  if (!input.summary.trim() || input.summary.trim().length > 1500)
    return 'Descreva a atividade em até 1500 caracteres.';
  if (
    [input.predictionPrompt, input.explanationPrompt].some(
      (p) => !p.trim() || p.trim().length > 500,
    )
  )
    return 'Preencha as duas perguntas, com até 500 caracteres cada.';
  return null;
}
