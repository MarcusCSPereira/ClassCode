import { describe, expect, it } from 'vitest';
import { parseInline, parseLessonBlocks } from './lessonText';

describe('conteúdo da aula', () => {
  it('reconhece subtítulos, parágrafos, listas e blocos de código', () => {
    const text = [
      '## Ideia central',
      'Leia os dois valores',
      'e some.',
      '',
      '- entrada',
      '* saída',
      '1. ler',
      '2) somar',
      '```python',
      'a, b = map(int, input().split())',
      '',
      'print(a + b)',
      '```',
      'Fim.',
    ].join('\r\n');
    expect(parseLessonBlocks(text)).toEqual([
      { kind: 'heading', text: 'Ideia central' },
      { kind: 'paragraph', lines: ['Leia os dois valores', 'e some.'] },
      { kind: 'list', ordered: false, items: ['entrada', 'saída'] },
      { kind: 'list', ordered: true, items: ['ler', 'somar'] },
      {
        kind: 'code',
        language: 'python',
        code: 'a, b = map(int, input().split())\n\nprint(a + b)',
      },
      { kind: 'paragraph', lines: ['Fim.'] },
    ]);
  });
  it('texto sem marcação vira parágrafos e bloco aberto vai até o fim', () => {
    expect(parseLessonBlocks('Um.\n\n\nDois.')).toEqual([
      { kind: 'paragraph', lines: ['Um.'] },
      { kind: 'paragraph', lines: ['Dois.'] },
    ]);
    expect(parseLessonBlocks('```\nx = 1')).toEqual([{ kind: 'code', code: 'x = 1' }]);
    expect(parseLessonBlocks('')).toEqual([]);
  });
  it('separa código e destaque dentro da linha e mantém HTML como texto', () => {
    expect(parseInline('Use `print(x)` e **não** esqueça <b>isto</b>.')).toEqual([
      { text: 'Use ' },
      { text: 'print(x)', code: true },
      { text: ' e ' },
      { text: 'não', bold: true },
      { text: ' esqueça <b>isto</b>.' },
    ]);
    expect(parseInline('sem marcação `aberta')).toEqual([{ text: 'sem marcação `aberta' }]);
  });
});
