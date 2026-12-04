import { Fragment, useState } from 'react';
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

function LessonImage({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  const imageUrl = src.startsWith('/lessons/') ? `${import.meta.env.BASE_URL}${src.slice(1)}` : src;
  return (
    <figure className="lesson-figure">
      {failed ? (
        <p className="lesson-image-fallback">Ilustração indisponível. {alt}</p>
      ) : (
        <div className="lesson-image-scroll">
          <img
            src={imageUrl}
            alt={alt}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
          />
        </div>
      )}
      <figcaption>{alt}</figcaption>
    </figure>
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
              <h3 key={i} id={`lesson-section-${i}`} tabIndex={-1}>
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
          case 'image':
            return <LessonImage key={`${i}:${block.src}`} src={block.src} alt={block.alt} />;
          case 'table':
            return (
              <div
                className="lesson-table-scroll"
                key={i}
                role="region"
                aria-label="Quadro explicativo"
                tabIndex={0}
              >
                <table>
                  <thead>
                    <tr>
                      {block.headers.map((cell, j) => (
                        <th scope="col" key={j}>
                          <Inline text={cell} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, j) => (
                      <tr key={j}>
                        {row.map((cell, k) => (
                          <td key={k}>
                            <Inline text={cell} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case 'answer':
            return (
              <details className="lesson-answer" key={i}>
                <summary>{block.title}</summary>
                <p>
                  {block.lines.map((line, j) => (
                    <Fragment key={j}>
                      {j > 0 && <br />}
                      <Inline text={line} />
                    </Fragment>
                  ))}
                </p>
              </details>
            );
        }
      })}
    </div>
  );
}
