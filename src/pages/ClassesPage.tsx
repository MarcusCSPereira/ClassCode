import {
  ArrowLeft,
  Braces,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  GraduationCap,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { belongsToClassroom, shortDay } from '../lib/domain';
import type { Classroom, Lesson, ProblemList } from '../lib/types';
import type { ProblemSummary } from '../data/repository';
import type { LabExperiment } from '../lib/labExperiments';

function formatDueDate(iso?: string) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

export default function ClassesPage({
  teacher,
  classes,
  problems: all,
  lessons,
  problemLists = [],
  solved = [],
  onPrimaryAction,
  onOpenProblem,
  onOpenLesson,
  onAnnounce,
  onRotateInvite,
  remote = false,
  selectedClassroomId,
  onOpenClass,
  onBack,
  onManageContent,
  labExperiments,
  onOpenLab,
}: {
  teacher: boolean;
  classes: Classroom[];
  problems: ProblemSummary[];
  lessons: Lesson[];
  problemLists?: ProblemList[];
  solved?: string[];
  onPrimaryAction: () => void;
  onOpenProblem: (p: ProblemSummary) => void;
  onOpenLesson: (lesson: Lesson) => void;
  onAnnounce: (message: string) => void;
  /** Shown on classes whose invite code the teacher can see, that is, their own. */
  onRotateInvite?: (c: Classroom) => void;
  remote?: boolean;
  selectedClassroomId?: string;
  onOpenClass: (classroom: Classroom) => void;
  onBack: () => void;
  onManageContent: (classroom: Classroom) => void;
  labExperiments: LabExperiment[];
  onOpenLab: (id: string) => void;
}) {
  const selected = classes.find((c) => c.id === selectedClassroomId);
  if (selectedClassroomId && !selected)
    return (
      <section className="empty card">
        <GraduationCap size={30} />
        <h1>Turma indisponível</h1>
        <p>Esta turma não está entre as suas turmas.</p>
        <button className="button secondary" onClick={onBack}>
          Voltar às minhas turmas
        </button>
      </section>
    );
  return (
    <>
      {selected && (
        <button className="text-button back-button" onClick={onBack}>
          <ArrowLeft size={16} /> Voltar às minhas turmas
        </button>
      )}
      <div className="page-title">
        <div>
          <div className="eyebrow">
            {selected ? 'MINHAS TURMAS' : 'CONHECIMENTO SE CONSTRÓI EM CONJUNTO'}
          </div>
          <h1>{selected?.name ?? 'Seu espaço em turma.'}</h1>
          <p>
            {selected
              ? `${selected.teacher} · ${selected.term}`
              : teacher
                ? 'Consulte os convites, as aulas e os desafios de cada turma.'
                : 'Acesse as aulas e os desafios publicados para a sua turma.'}
          </p>
        </div>
        {selected && teacher && selected.code ? (
          <button className="button primary" onClick={() => onManageContent(selected)}>
            Gerenciar aulas e desafios <ChevronRight size={17} />
          </button>
        ) : (
          !selected && (
            <button className="button primary" onClick={onPrimaryAction}>
              <Plus size={17} /> {teacher ? 'Criar turma' : 'Entrar em uma turma'}
            </button>
          )
        )}
      </div>
      <div className={selected ? 'class-detail' : 'class-grid'}>
        {(selected ? [selected] : classes).map((c) => {
          const classroomLessons = lessons.filter((lesson) => lesson.classroomId === c.id);
          const classroomLists = problemLists.filter((list) => list.classroomId === c.id);
          const classroomProblems = all.filter((p) => belongsToClassroom(p, c.id));
          return (
            <section className="card classroom-card" key={c.id}>
              <div className="classroom-top">
                <span className="topic-icon blue">
                  <GraduationCap size={27} />
                </span>
                <span className="badge neutral">{c.term}</span>
              </div>
              {!selected && (
                <h2>
                  <button className="classroom-name" onClick={() => onOpenClass(c)}>
                    {c.name}
                    <ChevronRight size={19} />
                  </button>
                </h2>
              )}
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
              <p className="classroom-summary">
                {classroomLessons.length} aulas · {classroomLists.length} listas ·{' '}
                {classroomProblems.length} desafios publicados
              </p>
              {!selected && (
                <button
                  className="button secondary classroom-open"
                  aria-label={`Abrir turma ${c.name}`}
                  onClick={() => onOpenClass(c)}
                >
                  Abrir turma <ChevronRight size={16} />
                </button>
              )}
              <div className="class-challenges">
                <strong>Aulas da turma</strong>
                {classroomLessons.map((lesson) => (
                  <button key={lesson.id} onClick={() => onOpenLesson(lesson)}>
                    <span>
                      {lesson.title}
                      {lesson.scheduledFor && <small> · {shortDay(lesson.scheduledFor)}</small>}
                    </span>
                    <ChevronRight size={16} />
                  </button>
                ))}
                {!classroomLessons.length && <p className="helper">Nenhuma aula publicada.</p>}
              </div>
              <div className="class-challenges">
                <strong>Listas de exercícios</strong>
                {classroomLists.map((list) => {
                  const listProblems = list.problemIds
                    .map((id) => all.find((p) => p.id === id))
                    .filter((p): p is ProblemSummary => Boolean(p));
                  const doneCount = listProblems.filter((p) => solved.includes(p.id)).length;
                  const due = formatDueDate(list.dueAt);
                  return (
                    <div key={list.id} className="class-list-group">
                      <div className="class-list-header">
                        <span>{list.title}</span>
                        <small>
                          {!teacher && listProblems.length > 0
                            ? `${doneCount}/${listProblems.length} concluídas`
                            : `${listProblems.length} ${listProblems.length === 1 ? 'questão' : 'questões'}`}
                          {due ? ` · prazo ${due}` : ''}
                          {!list.published ? ' · Rascunho' : ''}
                        </small>
                      </div>
                      {list.description && <p className="helper">{list.description}</p>}
                      {listProblems.map((p) => (
                        <button key={p.id} onClick={() => onOpenProblem(p)}>
                          <span>
                            {solved.includes(p.id) && <CheckCircle2 size={14} />} {p.title}
                          </span>
                          <ChevronRight size={16} />
                        </button>
                      ))}
                      {!listProblems.length && (
                        <p className="helper">Nenhuma questão publicada nesta lista.</p>
                      )}
                    </div>
                  );
                })}
                {!classroomLists.length && <p className="helper">Nenhuma lista publicada.</p>}
              </div>
              <div className="class-challenges">
                <strong>Desafios da turma</strong>
                {classroomProblems.map((p) => (
                  <button key={p.id} onClick={() => onOpenProblem(p)}>
                    <span>{p.title}</span>
                    <ChevronRight size={16} />
                  </button>
                ))}
                {!classroomProblems.length && (
                  <p className="helper">O primeiro desafio ainda será publicado.</p>
                )}
              </div>
              <div className="class-challenges">
                <strong>Laboratórios da turma</strong>
                {labExperiments
                  .filter((l) => l.classroomId === c.id)
                  .map((l) => (
                    <button key={l.id} onClick={() => onOpenLab(l.id)}>
                      <span>{l.title}</span>
                      <ChevronRight size={16} />
                    </button>
                  ))}
                {!labExperiments.some((l) => l.classroomId === c.id) && (
                  <p className="helper">Nenhum laboratório publicado.</p>
                )}
              </div>
            </section>
          );
        })}
      </div>
      {!classes.length && (
        <section className="empty card">
          <GraduationCap size={30} />
          <h2>Nenhuma turma por aqui ainda.</h2>
          <p>
            {teacher
              ? 'Crie uma turma para organizar suas aulas e desafios.'
              : 'Entre em uma turma com o código recebido do professor.'}
          </p>
        </section>
      )}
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
