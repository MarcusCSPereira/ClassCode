import { Fragment } from 'react';
import { parseInline, parseLessonBlocks } from '../lib/lessonText';

function Inline({ text }: { text: string }) {
  return (
    <>
      {parseInline(text).map((part, i) =>
        part.code ? (
          <code key={i}>{part.text}</code>
        ) : part.bold ? (
          <strong key={i}>{part.text}</strong>
        ) : (
          <Fragment key={i}>{part.text}</Fragment>
        ),
      )}
    </>
  );
}

/** Lesson text with its light markup (see lessonText.ts), rendered without HTML injection. */
export default function LessonContent({ text }: { text: string }) {
  return (
    <div className="lesson-content">
      {parseLessonBlocks(text).map((block, i) => {
        switch (block.kind) {
          case 'heading':
            return (
              <h3 key={i}>
                <Inline text={block.text} />
              </h3>
            );
          case 'paragraph':
            return (
              <p key={i}>
                {block.lines.map((line, j) => (
                  <Fragment key={j}>
                    {j > 0 && <br />}
                    <Inline text={line} />
                  </Fragment>
                ))}
              </p>
            );
          case 'list': {
            const List = block.ordered ? 'ol' : 'ul';
            return (
              <List key={i}>
                {block.items.map((item, j) => (
                  <li key={j}>
                    <Inline text={item} />
                  </li>
                ))}
              </List>
            );
          }
          case 'code':
            return (
              <pre key={i} className="lesson-code" data-language={block.language}>
                <code>{block.code}</code>
              </pre>
            );
        }
      })}
    </div>
  );
}
