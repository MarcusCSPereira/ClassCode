/**
 * Light markup of lesson content, written by teachers in a plain textarea:
 * `## Subtítulo`, `- item` or `* item`, `1. item`, blocks between ``` lines, and inline
 * `código` and **destaque**, images, pipe tables and :::resposta sections.
 * Everything else is text: the result is rendered as React
 * elements, never as HTML.
 */
export type LessonBlock =
  | { kind: 'heading'; text: string }
  | { kind: 'paragraph'; lines: string[] }
  | { kind: 'list'; ordered: boolean; items: string[] }
  | { kind: 'code'; code: string; language?: string }
  | { kind: 'image'; alt: string; src: string }
  | { kind: 'table'; headers: string[]; rows: string[][] }
  | { kind: 'answer'; title: string; lines: string[] };
export interface InlinePart {
  text: string;
  code?: boolean;
  bold?: boolean;
}

const HEADING = /^#{1,3}\s+(.*)$/;
const BULLET = /^\s*[-*]\s+(.*)$/;
const NUMBERED = /^\s*\d+[.)]\s+(.*)$/;
const FENCE = /^\s*```\s*([\w+#-]*)\s*$/;
const IMAGE = /^!\[([^\]]+)\]\(([^\s)]+)\)\s*$/;
const ANSWER = /^:::resposta(?:\s+(.+))?\s*$/;
const cells = (line: string) =>
  line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
const tableSeparator = (line: string) =>
  line.includes('|') && cells(line).every((cell) => /^:?-{3,}:?$/.test(cell));

/** Images are opt-in resources; HTML, data URLs and authenticated URLs remain plain text. */
export function isSafeLessonImage(src: string): boolean {
  if (/[\s\\\u0000-\u001f\u007f]/.test(src)) return false;
  if (/^\/lessons\/[a-z0-9/_-]+\.(?:svg|png|jpe?g|webp)$/.test(src)) return true;
  try {
    const url = new URL(src);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function parseLessonBlocks(text: string): LessonBlock[] {
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const blocks: LessonBlock[] = [];
  let i = 0;
  const special = (line: string) =>
    !line.trim() ||
    FENCE.test(line) ||
    HEADING.test(line) ||
    BULLET.test(line) ||
    NUMBERED.test(line);
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i += 1;
      continue;
    }
    const image = IMAGE.exec(line);
    if (image && isSafeLessonImage(image[2])) {
      blocks.push({ kind: 'image', alt: image[1], src: image[2] });
      i += 1;
      continue;
    }
    const answer = ANSWER.exec(line);
    if (answer) {
      const answerLines: string[] = [];
      i += 1;
      while (i < lines.length && lines[i].trim() !== ':::') answerLines.push(lines[i++]);
      if (i < lines.length) i += 1;
      blocks.push({
        kind: 'answer',
        title: answer[1]?.trim() || 'Conferir resposta',
        lines: answerLines,
      });
      continue;
    }
    if (line.trim().startsWith('|') && i + 1 < lines.length && tableSeparator(lines[i + 1])) {
      const headers = cells(line);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        const row = cells(lines[i++]);
        rows.push(headers.map((_, column) => row[column] ?? ''));
      }
      blocks.push({ kind: 'table', headers, rows });
      continue;
    }
    const fence = FENCE.exec(line);
    if (fence) {
      const code: string[] = [];
      i += 1;
      // An unclosed block runs to the end, so nothing the teacher wrote disappears.
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) code.push(lines[i++]);
      i += 1;
      blocks.push({ kind: 'code', code: code.join('\n'), ...(fence[1] && { language: fence[1] }) });
      continue;
    }
    const heading = HEADING.exec(line);
    if (heading) {
      blocks.push({ kind: 'heading', text: heading[1].trim() });
      i += 1;
      continue;
    }
    const list = BULLET.test(line) ? BULLET : NUMBERED.test(line) ? NUMBERED : null;
    if (list) {
      const items: string[] = [];
      while (i < lines.length && list.test(lines[i])) items.push(list.exec(lines[i++])![1].trim());
      blocks.push({ kind: 'list', ordered: list === NUMBERED, items });
      continue;
    }
    const paragraph: string[] = [];
    while (
      i < lines.length &&
      !special(lines[i]) &&
      !(IMAGE.test(lines[i]) && isSafeLessonImage(IMAGE.exec(lines[i])![2])) &&
      !ANSWER.test(lines[i]) &&
      !(lines[i].trim().startsWith('|') && i + 1 < lines.length && tableSeparator(lines[i + 1]))
    )
      paragraph.push(lines[i++].trim());
    blocks.push({ kind: 'paragraph', lines: paragraph });
  }
  return blocks;
}

/** Splits `código` and **destaque** out of a line; unmatched markers stay as text. */
export function parseInline(text: string): InlinePart[] {
  const parts: InlinePart[] = [];
  const pattern = /`([^`]+)`|\*\*([^*]+)\*\*/g;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > last) parts.push({ text: text.slice(last, match.index) });
    parts.push(
      match[1] !== undefined ? { text: match[1], code: true } : { text: match[2], bold: true },
    );
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}
