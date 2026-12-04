import { ArrowDownToLine, BookOpen, ChevronRight, ListChecks, Plus } from 'lucide-react';
import type { ProblemSummary } from '../data/repository';
import type { Classroom, Lesson, ProblemList } from '../lib/types';
import { modules } from '../lib/catalog';
import { lessonHighlights } from '../lib/domain';
import TeacherProblemList from '../components/TeacherProblemList';

function formatDueDate(iso?: string) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

export default function TeacherContentPage({
  classes,
  lessons,
  problemLists,
  problems,
  onCreateLesson,
  onCreateList,
  onCreateProblem,
  onOpenLesson,
  onEditList,
  onOpenProblem,
  onEditProblem,
  onPublishProblem,
  onArchiveProblem,
  onRestoreProblem,
  onExport,
  selectedClassroomId,
  onSelectClassroom,
  onOpenClassroom,
}: {
  classes: Classroom[];
  lessons: Lesson[];
  problemLists: ProblemList[];
  problems: ProblemSummary[];
  onCreateLesson: () => void;
  onCreateList: () => void;
  onCreateProblem: () => void;
  onOpenLesson: (lesson: Lesson) => void;
  onEditList: (list: ProblemList) => void;
  onOpenProblem: (problem: ProblemSummary) => void;
  onEditProblem: (problem: ProblemSummary) => void;
  onPublishProblem: (problem: ProblemSummary) => void;
  onArchiveProblem: (problem: ProblemSummary) => void;
  onRestoreProblem: (problem: ProblemSummary) => void;
  onExport: () => void;
  selectedClassroomId?: string;
  onSelectClassroom: (id?: string) => void;
  onOpenClassroom: (id: string) => void;
}) {
  const selected = classes.find((c) => c.id === selectedClassroomId);
  // An invalid/inaccessible id must never turn into an unfiltered content view.
  const filteredLessons = selectedClassroomId
    ? lessons.filter((l) => l.classroomId === selectedClassroomId)
    : lessons;
  const filteredLists = selectedClassroomId
    ? problemLists.filter((l) => l.classroomId === selectedClassroomId)
    : problemLists;
  const filteredProblems = selectedClassroomId
    ? problems.filter((p) => p.authorClassId === selectedClassroomId)
    : problems;
  return (
    <>
      <div className="page-title">
        <div>
          <h1>Aulas e desafios</h1>
          <p>
            Monte aulas completas, com objetivos, conteúdo, desafios, laboratório e materiais, e
            gerencie os desafios das suas turmas.
          </p>
        </div>
        <button
          className="button secondary"
          onClick={onExport}
          disabled={!classes.length || Boolean(selectedClassroomId && !selected)}
        >
          <ArrowDownToLine size={17} /> Exportar conteúdo
        </button>
      </div>
      <div className="classroom-filter card">
        <label>
          Conteúdo da turma
          <select
            value={selectedClassroomId ?? ''}
            onChange={(event) => onSelectClassroom(event.target.value || undefined)}
          >
            <option value="">Todas as turmas</option>
            {selectedClassroomId && !selected && (
              <option value={selectedClassroomId}>Turma indisponível</option>
            )}
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        {selected && (
          <button className="text-button" onClick={() => onOpenClassroom(selected.id)}>
            Ver dados da turma <ChevronRight size={16} />
          </button>
        )}
      </div>
      {selectedClassroomId && !selected ? (
        <section className="empty card">
          <h2>Turma indisponível</h2>
          <p>Selecione uma das suas turmas para gerenciar o conteúdo.</p>
        </section>
      ) : (
        <>
          <section className="published-content" aria-labelledby="published-lessons">
            <div className="section-heading">
              <h2 id="published-lessons">Aulas publicadas</h2>
              <button className="button primary" onClick={onCreateLesson}>
                <Plus size={17} /> Nova aula
              </button>
            </div>
            {filteredLessons.length ? (
              <div className="card teacher-actions">
                {filteredLessons.map((lesson) => (
                  <button key={lesson.id} onClick={() => onOpenLesson(lesson)}>
                    <span className="topic-icon blue">
                      <BookOpen />
                    </span>
                    <span>
                      <strong>{lesson.title}</strong>
                      <small>
                        {[
                          classes.find((c) => c.id === lesson.classroomId)?.name,
                          modules.find((module) => module.id === lesson.moduleId)?.title,
                          ...lessonHighlights(lesson),
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </small>
                    </span>
                    <ChevronRight size={18} />
                  </button>
                ))}
              </div>
            ) : (
              <div className="empty card">
                <BookOpen size={28} />
                <p>Publique o material da próxima aula para sua turma.</p>
              </div>
            )}
          </section>
          <section className="published-content" aria-labelledby="published-lists">
            <div className="section-heading">
              <div>
                <h2 id="published-lists">Listas de exercícios</h2>
                <p>Organize os desafios de cada turma em listas com prazo opcional.</p>
              </div>
              <button className="button primary" onClick={onCreateList}>
                <Plus size={17} /> Nova lista
              </button>
            </div>
            {filteredLists.length ? (
              <div className="card teacher-actions">
                {filteredLists.map((list) => {
                  const due = formatDueDate(list.dueAt);
                  const count = list.problemIds.length;
                  return (
                    <button key={list.id} onClick={() => onEditList(list)}>
                      <span className="topic-icon blue">
                        <ListChecks />
                      </span>
                      <span>
                        <strong>{list.title}</strong>
                        <small>
                          {classes.find((c) => c.id === list.classroomId)?.name} ·{' '}
                          {count === 1 ? '1 questão' : `${count} questões`}
                          {due ? ` · prazo ${due}` : ''}
                          {!list.published ? ' · Rascunho' : ''}
                        </small>
                      </span>
                      <ChevronRight size={18} />
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="empty card">
                <ListChecks size={28} />
                <p>Crie listas para agrupar os desafios da turma por tema ou semana.</p>
              </div>
            )}
          </section>
          <section className="published-content" aria-labelledby="published-problems">
            <div className="section-heading">
              <div>
                <h2 id="published-problems">Suas questões</h2>
                <p>Rascunhos ficam disponíveis para os alunos após a publicação.</p>
              </div>
              <button className="button primary" onClick={onCreateProblem}>
                <Plus size={17} /> Criar desafio
              </button>
            </div>
            <TeacherProblemList
              problems={filteredProblems}
              classes={classes}
              onCreate={onCreateProblem}
              onOpen={onOpenProblem}
              onEdit={onEditProblem}
              onPublish={onPublishProblem}
              onArchive={onArchiveProblem}
              onRestore={onRestoreProblem}
            />
          </section>
        </>
      )}
    </>
  );
}
