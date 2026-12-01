import { BookOpen, Braces, ChevronRight, Code2, LockKeyhole, Plus, Users } from 'lucide-react';
import type { ComponentProps } from 'react';
import type { Classroom } from '../lib/types';
import type { ClassroomActivity, ProblemSummary } from '../data/repository';
import ClassMetrics from '../components/ClassMetrics';

export function TeacherAccess({
  onChangeProfile,
  remote,
}: {
  onChangeProfile: () => void;
  remote: boolean;
}) {
  return (
    <div className="empty card">
      <LockKeyhole size={30} />
      <h1>Área do professor</h1>
      <p>
        {remote
          ? 'Acesse esta área com uma conta de professor.'
          : 'Selecione o perfil de professor na demonstração para acessar esta área.'}
      </p>
      {!remote && (
        <button className="button primary" onClick={onChangeProfile}>
          Alterar perfil
        </button>
      )}
    </div>
  );
}

export default function TeacherPage({
  classes,
  metricsClasses,
  problems,
  lessonCount,
  problemCount,
  loadActivity,
  onReviewProgress,
  onCreateClass,
  onCreateLesson,
  onCreateProblem,
  onOpenClasses,
  onOpenContent,
}: {
  classes: Classroom[];
  metricsClasses: Classroom[];
  problems: ProblemSummary[];
  lessonCount: number;
  problemCount: number;
  loadActivity: (classroomId: string) => Promise<ClassroomActivity>;
  onReviewProgress: ComponentProps<typeof ClassMetrics>['onReview'];
  onCreateClass: () => void;
  onCreateLesson: () => void;
  onCreateProblem: () => void;
  onOpenClasses: () => void;
  onOpenContent: () => void;
}) {
  return (
    <>
      <div className="page-title">
        <div>
          <h1>Painel do professor</h1>
          <p>Planeje aulas, publique desafios e acompanhe o progresso das suas turmas.</p>
        </div>
        <button className="button primary" onClick={onCreateLesson}>
          <Plus size={17} /> Nova aula
        </button>
      </div>
      <div className="teacher-stats">
        <section className="card">
          <Users />
          <strong>{classes.length}</strong>
          <span>Turmas sob sua responsabilidade</span>
        </section>
        <section className="card">
          <BookOpen />
          <strong>{lessonCount}</strong>
          <span>Aulas publicadas</span>
        </section>
        <section className="card">
          <Code2 />
          <strong>{problemCount}</strong>
          <span>Desafios publicados</span>
        </section>
      </div>
      <div className="teacher-layout">
        <section className="card teacher-actions">
          <h2>Planejamento das aulas</h2>
          <button onClick={onCreateProblem}>
            <span className="topic-icon peach">
              <Braces />
            </span>
            <span>
              <strong>Criar desafio</strong>
              <small>Defina o enunciado, os exemplos e as dicas progressivas</small>
            </span>
            <Plus size={19} />
          </button>
          <button onClick={onOpenContent}>
            <span className="topic-icon lavender">
              <BookOpen />
            </span>
            <span>
              <strong>Gerenciar aulas e desafios</strong>
              <small>Consulte aulas, rascunhos e desafios das suas turmas</small>
            </span>
            <ChevronRight size={19} />
          </button>
        </section>
        <section className="card teacher-actions">
          <h2>Gestão das turmas</h2>
          <button onClick={onCreateClass}>
            <span className="topic-icon blue">
              <Users />
            </span>
            <span>
              <strong>Criar uma turma</strong>
              <small>Gere um código de convite para os alunos</small>
            </span>
            <Plus size={19} />
          </button>
          <button onClick={onOpenClasses}>
            <span className="topic-icon lavender">
              <Users />
            </span>
            <span>
              <strong>Ver minhas turmas</strong>
              <small>Consulte os convites e o conteúdo de cada turma</small>
            </span>
            <ChevronRight size={19} />
          </button>
        </section>
      </div>
      <ClassMetrics
        classes={metricsClasses}
        problems={problems}
        loadActivity={loadActivity}
        onReview={onReviewProgress}
      />
    </>
  );
}
