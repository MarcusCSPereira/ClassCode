import { Braces, ChevronRight, CircleHelp, GraduationCap, Plus, RefreshCw } from 'lucide-react';
import { belongsToClassroom } from '../lib/domain';
import type { Classroom, Lesson } from '../lib/types';
import type { ProblemSummary } from '../data/repository';
export default function ClassesPage({
  teacher,
  classes,
  problems: all,
  lessons,
  onPrimaryAction,
  onOpenProblem,
  onOpenLesson,
  onAnnounce,
  onRotateInvite,
  remote = false,
}: {
  teacher: boolean;
  classes: Classroom[];
  problems: ProblemSummary[];
  lessons: Lesson[];
  onPrimaryAction: () => void;
  onOpenProblem: (p: ProblemSummary) => void;
  onOpenLesson: (lesson: Lesson) => void;
  onAnnounce: (message: string) => void;
  /** Shown on classes whose invite code the teacher can see, that is, their own. */
  onRotateInvite?: (c: Classroom) => void;
  remote?: boolean;
}) {
  return (
    <>
      <div className="page-title">
        <div>
          <div className="eyebrow">CONHECIMENTO SE CONSTRÓI EM CONJUNTO</div>
          <h1>Seu espaço em turma.</h1>
          <p>
            {teacher
              ? 'Consulte os convites, as aulas e os desafios de cada turma.'
              : 'Acesse as aulas e os desafios publicados para a sua turma.'}
          </p>
        </div>
        <button className="button primary" onClick={onPrimaryAction}>
          <Plus size={17} /> {teacher ? 'Criar turma' : 'Entrar em uma turma'}
        </button>
      </div>
      <div className="class-grid">
        {classes.map((c) => {
          const classroomLessons = lessons.filter((lesson) => lesson.classroomId === c.id);
          return (
            <section className="card classroom-card" key={c.id}>
              <div className="classroom-top">
                <span className="topic-icon blue">
                  <GraduationCap size={27} />
                </span>
                <span className="badge neutral">{c.term}</span>
              </div>
              <h2>{c.name}</h2>
              <p>
                {c.teacher}{' '}
                <span>· {remote ? 'Ambiente conectado' : 'Ambiente de demonstração'}</span>
              </p>
              {c.code && (
                <div className="class-code">
                  <span>
                    Código da turma<strong>{c.code}</strong>
                  </span>
                  <button
                    className="icon-button"
                    aria-label={`Copiar código ${c.code}`}
                    onClick={() => {
                      void navigator.clipboard
                        .writeText(c.code)
                        .then(() => onAnnounce('Código da turma copiado.'))
                        .catch(() => onAnnounce(`Código da turma: ${c.code}`));
                    }}
                  >
                    <Braces size={19} />
                  </button>
                </div>
              )}
              {teacher && c.code && !c.fictitious && onRotateInvite && (
                <button
                  className="text-button rotate-invite"
                  aria-label={`Gerar novo código para ${c.name}`}
                  onClick={() => onRotateInvite(c)}
                >
                  <RefreshCw size={14} /> Gerar novo código
                </button>
              )}
              <div className="class-challenges">
                <strong>Aulas da turma</strong>
                {classroomLessons.map((lesson) => (
                  <button key={lesson.id} onClick={() => onOpenLesson(lesson)}>
                    <span>{lesson.title}</span>
                    <ChevronRight size={16} />
                  </button>
                ))}
                {!classroomLessons.length && <p className="helper">Nenhuma aula publicada.</p>}
              </div>
              <div className="class-challenges">
                <strong>Desafios da turma</strong>
                {all
                  .filter((p) => belongsToClassroom(p, c.id))
                  .map((p) => (
                    <button key={p.id} onClick={() => onOpenProblem(p)}>
                      <span>{p.title}</span>
                      <ChevronRight size={16} />
                    </button>
                  ))}
                {!all.some((p) => belongsToClassroom(p, c.id)) && (
                  <p className="helper">O primeiro desafio ainda será publicado.</p>
                )}
              </div>
            </section>
          );
        })}
      </div>
      {!remote && (
        <div className="info-strip">
          <CircleHelp size={19} />
          <p>
            Nesta demonstração, turmas e participações são locais. Para experimentar a entrada, use{' '}
            <strong>CLASS26</strong>. Códigos criados aqui só existem neste navegador.
          </p>
        </div>
      )}
    </>
  );
}
