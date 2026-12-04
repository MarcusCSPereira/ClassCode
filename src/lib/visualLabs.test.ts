import { describe, expect, it } from 'vitest';
import { modules, problems } from './catalog';
import { getVisualLab, visualLabIdFromProblem, visualLabs } from './visualLabs';
import { parseLabValues, validateLabInput } from './labExperiments';
import {
  linearFrames,
  selectionFrames,
  insertionFrames,
  prefixFrames,
  bubbleFrames,
  binaryFrames,
} from './algorithms';

describe('visual labs', () => {
  it('associa cada visualização a um tópico e a um desafio válidos', () => {
    for (const lab of visualLabs) {
      expect(modules.some((module) => module.id === lab.moduleId)).toBe(true);
      expect(problems.some((problem) => problem.id === lab.problemId)).toBe(true);
    }
  });

  it('abre a visualização correspondente ao desafio quando houver associação', () => {
    expect(visualLabIdFromProblem('binary')).toBe('binary');
    expect(visualLabIdFromProblem('distinct')).toBe('bubble');
    expect(visualLabIdFromProblem('sum')).toBe('prefix');
    expect(visualLabIdFromProblem('unknown')).toBe('binary');
  });

  it('mantém o replay determinístico para a mesma entrada', () => {
    expect(getVisualLab('binary').buildFrames({ target: 13 })).toEqual(
      getVisualLab('binary').buildFrames({ target: 13 }),
    );
    expect(getVisualLab('bubble').buildFrames()).toEqual(getVisualLab('bubble').buildFrames());
  });

  it('ordena entradas variadas sem mudar a entrada nem perder valores nos quadros', () => {
    for (const build of [bubbleFrames, selectionFrames, insertionFrames]) {
      for (const input of [
        [],
        [1],
        [4, -3, 0, 4, 2],
        [5, 4, 3, 2, 1],
        [1, 2, 3, 4],
        Array(16).fill(-999),
      ]) {
        const original = [...input];
        const frames = build(input);
        const ordered = [...input].sort((a, b) => a - b);
        expect(frames.at(-1)?.values).toEqual(ordered);
        for (const frame of frames) {
          expect([...frame.values].sort((a, b) => a - b)).toEqual(ordered);
          expect(frame.active.every((i) => i >= 0 && i < input.length)).toBe(true);
        }
        expect(input).toEqual(original);
      }
    }
  });

  it('buscas tratam repetidos, ausência, extremos e vetor unitário', () => {
    for (const input of [[], [3], [-4, -4, 0, 2, 2, 9]])
      for (const target of [-4, 0, 2, 3, 9, 999]) {
        expect(linearFrames(input, target).at(-1)?.found ?? -1).toBe(input.indexOf(target));
        const found = binaryFrames(input, target).at(-1)?.found;
        if (input.includes(target)) expect(input[found!]).toBe(target);
        else expect(found).toBeUndefined();
      }
  });

  it('prefixos correspondem às somas independentes de cada faixa', () => {
    for (const input of [[], [5], [3, -1, 4, 2, -2], [-999, 999, 0, 4]]) {
      const frames = prefixFrames(input);
      expect(frames.at(-1)?.values).toEqual(
        input.map((_, i) => input.slice(0, i + 1).reduce((sum, v) => sum + v, 0)),
      );
      expect(frames[0].values).toEqual(input);
    }
  });

  it('valida a entrada e exige ordenação antes da busca binária', () => {
    expect(parseLabValues('-3, 2; 2 9')).toEqual([-3, 2, 2, 9]);
    for (const text of ['', '1.2', 'NaN', '1000', '1,,a', Array(17).fill(1).join(' ')])
      expect(parseLabValues(text)).toBeNull();
    const input = {
      ...getVisualLab('binary'),
      classroomId: 'class',
      algorithmId: 'binary' as const,
    };
    expect(validateLabInput(input)).toBeNull();
    expect(validateLabInput({ ...input, values: [9, 2] })).toMatch(/ordem crescente/);
    expect(validateLabInput({ ...input, target: undefined })).toMatch(/alvo/);
    expect(validateLabInput({ ...input, values: [1, 1], target: 1 })).toBeNull();
  });
});
