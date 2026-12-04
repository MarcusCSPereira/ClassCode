import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Circle,
  CircleDot,
  Code2,
  ExternalLink,
  Pencil,
  Target,
  Trash2,
  Waypoints,
} from 'lucide-react';
import { modules } from '../lib/catalog';
import { isSafeMaterialUrl } from '../lib/domain';
import type { ProblemSummary } from '../data/repository';
import type { Classroom, Lesson } from '../lib/types';
import LessonContent from '../components/LessonContent';
import { parseLessonBlocks } from '../lib/lessonText';

const longDate = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'long',
  day: '2-digit',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});
/** `2026-12-10` → "quinta-feira, 10 de dezembro de 2026". */
export const lessonDate = (day: string) => longDate.format(new Date(`${day}T00:00:00Z`));

/** One lesson for reading: objectives, content, example, challenges, lab and materials. */
export default function LessonPage({
  lesson,
  classroom,
  problems,
  solved,
  started,
  labTitle,
  canEdit,
  onBack,
  onOpenProblem,
  onOpenLab,
  onEdit,
  onDelete,
  backLabel,
}: {
  lesson: Lesson;
  classroom?: Classroom;
  /** Problems the viewer can open; linked ones missing here are not shown. */
  problems: ProblemSummary[];
  solved: string[];
  started: string[];
  labTitle?: string;
  /** The class owner sees the edit and delete actions and no personal progress. */
  canEdit: boolean;
  onBack: () => void;
  onOpenProblem: (p: ProblemSummary) => void;
  onOpenLab: (labId: string) => void;
  onEdit: () => void;
  onDelete: () => void;
  backLabel?: string;
}) {
  const topic = modules.find((m) => m.id === lesson.moduleId);
  const linked = (lesson.problemIds ?? [])
    .map((id) => problems.find((p) => p.id === id))
    .filter((p): p is ProblemSummary => Boolean(p));
  const materials = (lesson.materials ?? []).filter((m) => isSafeMaterialUrl(m.url));
  const doneCount = linked.filter((p) => solved.includes(p.id)).length;
  const outline = parseLessonBlocks(lesson.content).flatMap((block, index) =>
    block.kind === 'heading' ? [{ text: block.text, id: `lesson-section-${index}` }] : [],
  );
  const readingMinutes = Math.max(1, Math.ceil(lesson.content.split(/\s+/).length / 180));
  return (
    <>
      <button className="text-button back-button" onClick={onBack}>
        <ArrowLeft size={16} />{' '}
        {backLabel ?? (canEdit ? 'Voltar às aulas e desafios' : 'Voltar às minhas turmas')}
      </button>
      <div className="page-title lesson-title">
        <div>
          <div className="eyebrow">
            {[classroom?.name, topic?.title].filter(Boolean).join(' · ').toUpperCase()}
          </div>
          <h1>{lesson.title}</h1>
          <p className="lesson-reading-meta">
            Leitura estimada: {readingMinutes} min <span aria-hidden="true">·</span>{' '}
            {outline.length} tópicos{' '}
            {linked.length > 0 && (
              <>
                {' '}
                <span aria-hidden="true">·</span> {linked.length}{' '}
                {linked.length === 1 ? 'desafio para praticar' : 'desafios para praticar'}
              </>
            )}
          </p>
          {lesson.scheduledFor && (
            <p className="lesson-date">
              <CalendarDays size={16} /> Aula de {lessonDate(lesson.scheduledFor)}
            </p>
          )}
        </div>
        {canEdit && (
          <div className="lesson-actions">
            <button className="button secondary" onClick={onEdit}>
              <Pencil size={16} /> Editar aula
            </button>
            <button className="text-button danger" onClick={onDelete}>
              <Trash2 size={16} /> Excluir aula
            </button>
          </div>
        )}
      </div>
      <div className="lesson-layout">
        <article className="card lesson-main">
          {lesson.objectives && lesson.objectives.length > 0 && (
            <section className="lesson-objectives" aria-labelledby="lesson-objectives">
              <h2 id="lesson-objectives">
                <Target size={18} /> Ao final desta aula, você vai
              </h2>
              <ul>
                {lesson.objectives.map((objective, i) => (
                  <li key={i}>{objective}</li>
                ))}
              </ul>
            </section>
          )}
          {outline.length > 2 && (
            <details className="lesson-outline" open>
              <summary>Nesta aula</summary>
              <ol>
                {outline.map((item, i) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        const heading = document.getElementById(item.id);
                        heading?.focus({ preventScroll: true });
                        heading?.scrollIntoView({
                          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
                            ? 'instant'
                            : 'smooth',
                          block: 'start',
                        });
                      }}
                    >
                      <span>{String(i + 1).padStart(2, '0')}</span>
                      {item.text}
                    </button>
                  </li>
                ))}
              </ol>
            </details>
          )}
          <section aria-labelledby="lesson-body">
            <h2 id="lesson-body">
              <BookOpen size={18} /> Conteúdo
            </h2>
            <LessonContent text={lesson.content} />
          </section>
          {lesson.codeExample && (
            <section aria-labelledby="lesson-example">
              <details className="lesson-reference">
                <summary id="lesson-example">
                  <Code2 size={18} /> Exemplo de código
                </summary>
                <pre className="lesson-code">
                  <code>{lesson.codeExample}</code>
                </pre>
              </details>
            </section>
          )}
        </article>
        <aside className="lesson-aside">
          <section className="card" aria-labelledby="lesson-challenges">
            <h2 id="lesson-challenges">Desafios da aula</h2>
            {linked.length ? (
              <>
                {!canEdit && (
                  <p className="helper">
                    {doneCount} de {linked.length} concluídos
                  </p>
                )}
                <div className="class-challenges">
                  {linked.map((p) => {
                    const done = solved.includes(p.id);
                    const open = !done && started.includes(p.id);
                    return (
                      <button key={p.id} onClick={() => onOpenProblem(p)}>
                        <span>
                          {!canEdit &&
                            (done ? (
                              <CheckCircle2 size={15} aria-label="Concluído" />
                            ) : open ? (
                              <CircleDot size={15} aria-label="Em andamento" />
                            ) : (
                              <Circle size={15} aria-label="Não iniciado" />
                            ))}{' '}
                          {p.title}
                        </span>
                        <ChevronRight size={16} />
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <p className="helper">Nenhum desafio associado a esta aula.</p>
            )}
          </section>
          {lesson.labId && labTitle && (
            <section className="card lesson-lab" aria-labelledby="lesson-lab">
              <h2 id="lesson-lab">
                <Waypoints size={18} /> Laboratório visual
              </h2>
              <p>
                Antes de programar, acompanhe <strong>{labTitle}</strong> passo a passo.
              </p>
              <button className="button secondary full" onClick={() => onOpenLab(lesson.labId!)}>
                Abrir laboratório <ArrowUpRight size={16} />
              </button>
            </section>
          )}
          {materials.length > 0 && (
            <section className="card" aria-labelledby="lesson-materials">
              <h2 id="lesson-materials">Materiais de apoio</h2>
              <ul className="lesson-links">
                {materials.map((m, i) => (
                  <li key={i}>
                    <a href={m.url} target="_blank" rel="noopener noreferrer">
                      {m.label} <ExternalLink size={14} />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </>
  );
}
