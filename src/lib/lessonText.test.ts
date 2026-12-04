import { describe, expect, it } from 'vitest';
import { isSafeLessonImage, parseInline, parseLessonBlocks } from './lessonText';

describe('conteúdo da aula', () => {
  it('separa figuras, tabelas e respostas do texto, sem exigir linhas em branco', () => {
    expect(
      parseLessonBlocks(
        'Antes\n![Grupos de 60](/lessons/divisao.svg)\n| Entrada | Saída |\n| --- | --- |\n| `60` | **1 0** |\n:::resposta Conferir\nUm grupo e nenhuma sobra.\n:::\nDepois',
      ),
    ).toEqual([
      { kind: 'paragraph', lines: ['Antes'] },
      { kind: 'image', alt: 'Grupos de 60', src: '/lessons/divisao.svg' },
      { kind: 'table', headers: ['Entrada', 'Saída'], rows: [['`60`', '**1 0**']] },
      { kind: 'answer', title: 'Conferir', lines: ['Um grupo e nenhuma sobra.'] },
      { kind: 'paragraph', lines: ['Depois'] },
    ]);
  });
  it('mantém resposta aberta e marcação de imagem dentro do código como texto', () => {
    expect(parseLessonBlocks(':::resposta\nResposta sem fechamento')).toEqual([
      { kind: 'answer', title: 'Conferir resposta', lines: ['Resposta sem fechamento'] },
    ]);
    expect(parseLessonBlocks('```\n![teste](/lessons/divisao.svg)\n```')).toEqual([
      { kind: 'code', code: '![teste](/lessons/divisao.svg)' },
    ]);
  });
  it('não transforma URLs executáveis ou com credenciais em requisições de imagem', () => {
    for (const url of [
      'javascript:alert(1)',
      'data:image/svg+xml,abc',
      '//example.com/a.png',
      '/lessons/../api/test.svg',
      '/lessons/%2e%2e/test.svg',
      'https://user:secret@example.com/a.png',
      'https://example.com/a\\b.png',
    ]) {
      expect(isSafeLessonImage(url), url).toBe(false);
      expect(parseLessonBlocks(`![Imagem](${url})`)[0].kind).toBe('paragraph');
    }
    expect(isSafeLessonImage('/lessons/divisao.svg')).toBe(true);
    expect(isSafeLessonImage('https://example.com/diagrama.png')).toBe(true);
  });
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
