import { ArrowDownToLine, BookOpen, ChevronRight, Plus } from 'lucide-react';
import type { ProblemSummary } from '../data/repository';
import type { Classroom, Lesson } from '../lib/types';
import { modules } from '../lib/catalog';
import TeacherProblemList from '../components/TeacherProblemList';

export default function TeacherContentPage({
  classes,
  lessons,
  problems,
  onCreateLesson,
  onCreateProblem,
  onOpenLesson,
  onOpenProblem,
  onEditProblem,
  onPublishProblem,
  onArchiveProblem,
  onRestoreProblem,
  onExport,
}: {
  classes: Classroom[];
  lessons: Lesson[];
  problems: ProblemSummary[];
  onCreateLesson: () => void;
  onCreateProblem: () => void;
  onOpenLesson: (lesson: Lesson) => void;
  onOpenProblem: (problem: ProblemSummary) => void;
  onEditProblem: (problem: ProblemSummary) => void;
  onPublishProblem: (problem: ProblemSummary) => void;
  onArchiveProblem: (problem: ProblemSummary) => void;
  onRestoreProblem: (problem: ProblemSummary) => void;
  onExport: () => void;
}) {
  return (
    <>
      <div className="page-title">
        <div>
          <h1>Aulas e desafios</h1>
          <p>Consulte as aulas publicadas e gerencie os desafios das suas turmas.</p>
        </div>
        <button className="button secondary" onClick={onExport} disabled={!classes.length}>
          <ArrowDownToLine size={17} /> Exportar conteúdo
        </button>
      </div>
      <section className="published-content" aria-labelledby="published-lessons">
        <div className="section-heading">
          <h2 id="published-lessons">Aulas publicadas</h2>
          <button className="button primary" onClick={onCreateLesson}>
            <Plus size={17} /> Nova aula
          </button>
        </div>
        {lessons.length ? (
          <div className="card teacher-actions">
            {lessons.map((lesson) => (
              <button key={lesson.id} onClick={() => onOpenLesson(lesson)}>
                <span className="topic-icon blue">
                  <BookOpen />
                </span>
                <span>
                  <strong>{lesson.title}</strong>
                  <small>
                    {classes.find((c) => c.id === lesson.classroomId)?.name} ·{' '}
                    {modules.find((module) => module.id === lesson.moduleId)?.title}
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
          problems={problems}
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
  );
}
