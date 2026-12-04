import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  ArrowRight,
  BookOpen,
  ChartNoAxesCombined,
  Check,
  ChevronRight,
  CircleHelp,
  Code2,
  FolderKanban,
  GraduationCap,
  Map,
  Menu,
  Moon,
  Settings2,
  Sprout,
  Sun,
  Users,
  Waypoints,
  X,
} from 'lucide-react';
import { dataConfigurationError, dataMode, demoStore, judge, repository, supabase } from './data';
import { FICTITIOUS_CLASS } from './data/fictitiousClass';
import {
  describeError,
  RepositoryError,
  type EditableProblem,
  type LessonInput,
  type ProblemInput,
  type ProblemListInput,
  type ProblemSummary,
  type UserProfile,
} from './data/repository';
import type { ActivityRow } from './data/repository';
import { modules, problems } from './lib/catalog';
import {
  downloadJson,
  isPublished,
  visibleLessons,
  visibleProblemLists,
  visibleProblems,
} from './lib/domain';
import { currentModule, moduleStatuses, recommendNext } from './lib/progression';
import { pageNames, problemIdFromHash, readPage, type Page } from './lib/navigation';
import type { Classroom, Language, Lesson, Module, ProblemList, Role } from './lib/types';
import { useTheme } from './lib/useTheme';
import Modal from './components/Modal';
import AuthPanel from './components/AuthPanel';
import PasswordRecoveryPanel from './components/PasswordRecoveryPanel';
import ProblemEditor, { type AfterSave } from './components/ProblemEditor';
import ClassesPage from './pages/ClassesPage';
import LabPage from './pages/LabPage';
import OverviewPage from './pages/OverviewPage';
import ProblemPage, { type ProblemTab } from './pages/ProblemPage';
import ProblemsPage from './pages/ProblemsPage';
import RoadmapPage from './pages/RoadmapPage';
import TeacherPage, { TeacherAccess } from './pages/TeacherPage';
import TeacherContentPage from './pages/TeacherContentPage';
import ConfirmModal from './modals/ConfirmModal';
import CreateClassModal from './modals/CreateClassModal';
import LessonEditorModal from './modals/LessonEditorModal';
import LessonPage from './pages/LessonPage';
import { visualLabs } from './lib/visualLabs';
import { type LabExperiment, type LabExperimentInput } from './lib/labExperiments';
import LabEditorModal from './modals/LabEditorModal';
import HelpModal from './modals/HelpModal';
import JoinClassModal from './modals/JoinClassModal';
import ProblemListModal from './modals/ProblemListModal';
import ProfileModal from './modals/ProfileModal';
import PublishProblemModal from './modals/PublishProblemModal';
import ReportModal from './modals/ReportModal';
import TopicModal from './modals/TopicModal';

type ModalName =
  | 'join'
  | 'profile'
  | 'create-class'
  | 'create-problem'
  | 'create-lesson'
  | 'create-list'
  | 'create-lab'
  | 'help'
  | 'report';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const state = useSyncExternalStore(demoStore.subscribe, demoStore.getSnapshot);
  const storageError = demoStore.storageError();
  const [session, setSession] = useState<Session | null>(null);
  const [recoveryUserId, setRecoveryUserId] = useState<string | undefined>(
    () => window.history.state?.recoveryUserId,
  );
  const remoteUser = useRef<string | undefined>(undefined);
  const remoteRequest = useRef(0);
  const remoteRefreshing = useRef(false);
  const [authLoading, setAuthLoading] = useState(dataMode === 'remote');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [remoteClasses, setRemoteClasses] = useState<
    Awaited<ReturnType<typeof repository.listClassrooms>>
  >([]);
  const [remoteProblems, setRemoteProblems] = useState<ProblemSummary[]>([]);
  const [remoteLessons, setRemoteLessons] = useState<Lesson[]>([]);
  const [remoteLabExperiments, setRemoteLabExperiments] = useState<LabExperiment[]>([]);
  const [editingLab, setEditingLab] = useState<LabExperiment | null>(null);
  const [deletingLab, setDeletingLab] = useState<LabExperiment | null>(null);
  const [remoteProblemLists, setRemoteProblemLists] = useState<ProblemList[]>([]);
  const [remoteLoading, setRemoteLoading] = useState(dataMode === 'remote');
  const [activity, setActivity] = useState<ActivityRow[] | null>(null);
  const [requestedPage, setRequestedPage] = useState<Page>(readPage);
  const [requestedProblemId, setRequestedProblemId] = useState(problemIdFromHash);
  const [contentReturn, setContentReturn] = useState<{
    page: 'classes' | 'teacher-content';
    id: string;
  } | null>(null);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [deletingLesson, setDeletingLesson] = useState<Lesson | null>(null);
  const [modal, setModal] = useState<ModalName | null>(null);
  const [topic, setTopic] = useState<Module | null>(null);
  const [language, setLanguage] = useState<Language>('python');
  const [notice, setNotice] = useState('');
  const [mobileNav, setMobileNav] = useState(false);
  const [problemTab, setProblemTab] = useState<ProblemTab>('statement');
  const [visualContextProblemId, setVisualContextProblemId] = useState<string | null>(null);
  const [visualContextLabId, setVisualContextLabId] = useState<string | null>(null);
  // Problem lifecycle dialogs of the teacher panel.
  const [editing, setEditing] = useState<EditableProblem | null>(null);
  const [editingList, setEditingList] = useState<ProblemList | null>(null);
  const [validating, setValidating] = useState<{ id: string; title: string } | null>(null);
  const [archiving, setArchiving] = useState<ProblemSummary | null>(null);
  const [rotating, setRotating] = useState<Classroom | null>(null);
  const fail = (error: unknown) => setNotice(describeError(error));
  const sessionUserId = session?.user.id;
  const refreshRemote = useCallback(
    async (background = false) => {
      if (dataMode !== 'remote' || !sessionUserId || remoteUser.current !== sessionUserId) return;
      if (background && remoteRefreshing.current) return;
      const request = ++remoteRequest.current;
      const isCurrent = () =>
        remoteRequest.current === request && remoteUser.current === sessionUserId;
      remoteRefreshing.current = true;
      if (!background) setRemoteLoading(true);
      try {
        const [
          nextProfile,
          nextClasses,
          nextProblems,
          nextActivity,
          lessonResult,
          listResult,
          labResult,
        ] = await Promise.all([
          repository.getProfile(),
          repository.listClassrooms(),
          repository.listProblems(),
          repository.myActivity(),
          repository.listLessons().then(
            (lessons) => ({ lessons }),
            (error: unknown) => ({ error }),
          ),
          repository.listProblemLists().then(
            (lists) => ({ lists }),
            (error: unknown) => ({ error }),
          ),
          repository.listLabExperiments().then(
            (labs) => ({ labs }),
            (error: unknown) => ({ error }),
          ),
        ]);
        if (!isCurrent()) return;
        setProfile(nextProfile);
        setRemoteClasses(nextClasses);
        setRemoteProblems(nextProblems);
        setActivity(nextActivity);
        if ('lessons' in lessonResult) setRemoteLessons(lessonResult.lessons);
        else if (!background) fail(lessonResult.error);
        if ('lists' in listResult) setRemoteProblemLists(listResult.lists);
        else if (!background) fail(listResult.error);
        if ('labs' in labResult) setRemoteLabExperiments(labResult.labs);
        else if (!background) fail(labResult.error);
      } catch (error) {
        if (isCurrent() && !background) fail(error);
      } finally {
        if (isCurrent()) {
          remoteRefreshing.current = false;
          setRemoteLoading(false);
        }
      }
    },
    [sessionUserId],
  );
  const setPasswordRecovery = useCallback((userId: string | undefined) => {
    window.history.replaceState({ ...window.history.state, recoveryUserId: userId }, '');
    setRecoveryUserId(userId);
  }, []);
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    function acceptSession(nextSession: Session | null) {
      if (!active) return;
      const nextUser = nextSession?.user.id;
      if (remoteUser.current !== nextUser) {
        remoteUser.current = nextUser;
        remoteRequest.current += 1;
        remoteRefreshing.current = false;
        setRemoteLoading(Boolean(nextUser));
        setProfile(null);
        setRemoteClasses([]);
        setRemoteProblems([]);
        setRemoteLessons([]);
        setRemoteLabExperiments([]);
        setEditingLab(null);
        setDeletingLab(null);
        setRemoteProblemLists([]);
        setActivity(null);
        setContentReturn(null);
        setModal(null);
        setTopic(null);
        setEditingLesson(null);
        setDeletingLesson(null);
        setEditing(null);
        setEditingList(null);
        setValidating(null);
        setArchiving(null);
        setRotating(null);
      }
      setSession(nextSession);
      setAuthLoading(false);
    }
    const { data } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return;
      if (event === 'PASSWORD_RECOVERY' && nextSession) {
        setPasswordRecovery(nextSession.user.id);
      } else if (event === 'SIGNED_OUT') {
        setPasswordRecovery(undefined);
      }
      acceptSession(nextSession);
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [setPasswordRecovery]);
  const teacher = dataMode === 'remote' ? profile?.role === 'teacher' : state.role === 'teacher';
  const page = requestedPage === 'overview' && teacher ? 'teacher' : requestedPage;
  useEffect(() => {
    void refreshRemote();
  }, [requestedPage, requestedProblemId, refreshRemote]);
  useEffect(() => {
    if (dataMode !== 'remote' || !sessionUserId) return;
    const refreshVisiblePage = () => {
      if (document.visibilityState === 'visible') void refreshRemote(true);
    };
    const livePage =
      page === 'classes' || page === 'problem' || page === 'teacher' || page === 'visuals';
    const timer = livePage ? window.setInterval(refreshVisiblePage, 15_000) : undefined;
    window.addEventListener('focus', refreshVisiblePage);
    document.addEventListener('visibilitychange', refreshVisiblePage);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refreshVisiblePage);
      document.removeEventListener('visibilitychange', refreshVisiblePage);
    };
  }, [page, refreshRemote, sessionUserId]);
  const name = dataMode === 'remote' ? (profile?.displayName ?? 'Estudante') : state.name;
  const allProblems = useMemo(
    () => (dataMode === 'remote' ? remoteProblems : visibleProblems(problems, state)),
    [remoteProblems, state],
  );
  // Practice, trail and metrics use published problems; the teacher manages the rest.
  const all = useMemo(() => allProblems.filter(isPublished), [allProblems]);
  const myClasses =
    dataMode === 'remote'
      ? remoteClasses
      : state.classes.filter((c) => teacher || state.joinedClassIds.includes(c.id));
  // The server includes invite codes only for the caller's own classrooms.
  const ownedClasses = dataMode === 'remote' ? myClasses.filter((c) => c.code) : myClasses;
  const ownedClassIds = new Set(ownedClasses.map((c) => c.id));
  const lessons = dataMode === 'remote' ? remoteLessons : visibleLessons(state);
  const publishedLessons = lessons.filter((lesson) => ownedClassIds.has(lesson.classroomId));
  const problemLists = dataMode === 'remote' ? remoteProblemLists : visibleProblemLists(state);
  const ownedProblemLists = problemLists.filter((list) => ownedClassIds.has(list.classroomId));
  const ownedProblems = (dataMode === 'remote' ? allProblems : state.customProblems).filter(
    (problem) => problem.authorClassId && ownedClassIds.has(problem.authorClassId),
  );
  const selectedClassId =
    page === 'classes' || page === 'teacher-content' ? requestedProblemId : undefined;
  const selectedOwnedClass = ownedClasses.find((c) => c.id === selectedClassId);
  // Creation inside a classroom defaults to that classroom; edits keep their existing class.
  const creationClasses = selectedOwnedClass
    ? [selectedOwnedClass, ...ownedClasses.filter((c) => c.id !== selectedOwnedClass.id)]
    : ownedClasses;
  const returnClass =
    contentReturn && myClasses.some((c) => c.id === contentReturn.id) ? contentReturn : null;
  const activeLesson =
    requestedPage === 'lesson'
      ? lessons.find((lesson) => lesson.id === requestedProblemId)
      : undefined;
  const labExperiments =
    dataMode === 'remote'
      ? remoteLabExperiments
      : (state.labExperiments ?? []).filter(
          (l) => teacher || state.joinedClassIds.includes(l.classroomId),
        );
  const labOptions = [
    ...visualLabs.map((lab) => ({ id: lab.id, title: lab.title })),
    ...labExperiments.map((lab) => ({
      id: lab.id,
      title: lab.title,
      classroomId: lab.classroomId,
    })),
  ];
  const activityByProblem = useMemo(
    () => Object.fromEntries((activity ?? []).map((row) => [row.problemId, row])),
    [activity],
  );
  useEffect(() => {
    const handle = () => {
      setRequestedPage(readPage());
      setRequestedProblemId(problemIdFromHash());
    };
    handle();
    window.addEventListener('hashchange', handle);
    return () => window.removeEventListener('hashchange', handle);
  }, []);
  const activeProblem = all.find((problem) => problem.id === requestedProblemId);
  const activeProblemId = page === 'problem' ? activeProblem?.id : undefined;
  useEffect(() => {
    if (
      page === 'problem' &&
      !activeProblemId &&
      (dataMode === 'demo' || (profile && !remoteLoading))
    ) {
      location.hash = 'problems';
    }
  }, [page, activeProblemId, profile, remoteLoading]);
  // A lesson that does not exist (or was deleted) sends back to where lessons are listed.
  const lessonsReady = dataMode === 'demo' || (profile && !remoteLoading);
  useEffect(() => {
    if (page === 'lesson' && !activeLesson && lessonsReady)
      location.hash = teacher ? 'teacher-content' : 'classes';
  }, [page, activeLesson, lessonsReady, teacher]);
  useEffect(() => {
    if (!activeProblemId) return;
    repository.startAttempt(activeProblemId).then(() => {
      if (dataMode === 'remote') void refreshRemote();
    }, fail);
  }, [activeProblemId, refreshRemote]);
  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(''), 5000);
    return () => clearTimeout(t);
  }, [notice]);
  // The trail reacts to attempts, hint views and reports; drafts and names do not affect it.
  useEffect(() => {
    if (dataMode === 'remote') return;
    let cancelled = false;
    repository.myActivity().then((rows) => {
      if (!cancelled) setActivity(rows);
    }, fail);
    return () => {
      cancelled = true;
    };
  }, [state.startedAt, state.hintViews, state.reports, state.reviews]);
  const solved =
    dataMode === 'remote'
      ? (activity ?? []).filter((row) => row.reportedAt).map((row) => row.problemId)
      : Object.keys(state.reports);
  const progress = moduleStatuses(modules, all, activity ?? []);
  const current = activity && currentModule(modules, progress);
  const recommendation = activity && recommendNext(modules, all, activity);
  const recommended = recommendation && all.find((p) => p.id === recommendation.problemId);
  // A new function when the activity changes makes the teacher panel reload.
  const loadClassroomActivity = useCallback(
    (classroomId: string) => repository.classroomActivity(classroomId),
    [activity, state.startedAt, state.hintViews, state.reports, state.name, state.joinedClassIds],
  );
  function navigate(p: Page, problemId?: string) {
    const hash =
      ['problem', 'lesson', 'classes', 'teacher-content', 'visuals'].includes(p) && problemId
        ? `${p}/${problemId}`
        : p;
    if (location.hash.slice(1) !== hash) location.hash = hash;
    setRequestedPage(p);
    setRequestedProblemId(problemId);
    setMobileNav(false);
    window.scrollTo({ top: 0 });
  }
  function openProblem(p: ProblemSummary) {
    rememberClassroom();
    setTopic(null);
    setVisualContextProblemId(p.id);
    setProblemTab('statement');
    navigate('problem', p.id);
  }
  function openLesson(lesson: Lesson) {
    rememberClassroom();
    navigate('lesson', lesson.id);
  }
  function rememberClassroom() {
    if (
      (page === 'classes' || page === 'teacher-content') &&
      selectedClassId &&
      myClasses.some((c) => c.id === selectedClassId)
    ) {
      setContentReturn({ page, id: selectedClassId });
    } else if (page !== 'lesson') setContentReturn(null);
  }
  function openLab(labId: string) {
    setVisualContextLabId(labId);
    navigate('visuals', labId);
  }
  async function saveLesson(input: LessonInput): Promise<string | null> {
    try {
      const id = await repository.saveLesson(input);
      if (dataMode === 'remote') await refreshRemote();
      if (dataMode === 'remote' && remoteUser.current !== sessionUserId) return null;
      setModal(null);
      setEditingLesson(null);
      if (input.id) navigate('lesson', id);
      else navigate('teacher-content', selectedOwnedClass?.id);
      announce(input.id ? 'Aula atualizada.' : 'Aula publicada para a turma.');
      return null;
    } catch (error) {
      return describeError(error);
    }
  }
  function announce(message: string) {
    setNotice(message);
  }
  /** Saves from the editor; a draft can go straight on to validation and publishing. */
  async function saveProblem(input: ProblemInput, next: AfterSave): Promise<string | null> {
    try {
      const id = await repository.saveProblem(input);
      if (dataMode === 'remote') await refreshRemote();
      if (dataMode === 'remote' && remoteUser.current !== sessionUserId) return null;
      setModal(null);
      setEditing(null);
      navigate('teacher-content', selectedOwnedClass?.id);
      if (next === 'validate') setValidating({ id, title: input.title });
      else
        announce(
          input.id
            ? 'Questão atualizada.'
            : 'Rascunho salvo. Valide e publique quando estiver pronto.',
        );
      return null;
    } catch (error) {
      return describeError(error);
    }
  }
  async function editProblem(p: ProblemSummary) {
    try {
      const problem = await repository.getProblemForEdit(p.id);
      if (dataMode !== 'remote' || remoteUser.current === sessionUserId) setEditing(problem);
    } catch (error) {
      fail(error);
    }
  }
  async function changeProblemStatus(
    problemId: string,
    status: 'draft' | 'published' | 'archived',
    message: string,
  ) {
    try {
      await repository.setProblemStatus(problemId, status);
      if (dataMode === 'remote') await refreshRemote();
      announce(message);
    } catch (error) {
      fail(error);
    }
  }
  /** Opens the recommended problem; with the trail finished, shows the whole trail. */
  function practice() {
    if (recommended) openProblem(recommended);
    else navigate('roadmap');
  }
  const draftKey = sessionUserId
    ? `remote:${sessionUserId}:${activeProblemId}:${language}`
    : `${activeProblemId}:${language}`;
  const homePage = teacher ? 'teacher' : 'overview';
  const teacherArea = page === 'teacher' || page === 'teacher-content';

  const navItems: { page: Page; label: string; Icon: typeof Map; count?: number }[] = teacher
    ? [
        { page: 'teacher', label: 'Painel do professor', Icon: ChartNoAxesCombined },
        { page: 'teacher-content', label: 'Aulas e desafios', Icon: BookOpen },
        { page: 'classes', label: 'Minhas turmas', Icon: Users },
        { page: 'problems', label: 'Catálogo de desafios', Icon: Code2 },
        { page: 'visuals', label: 'Laboratório visual', Icon: Waypoints },
      ]
    : [
        { page: 'overview', label: 'Visão geral', Icon: FolderKanban },
        { page: 'roadmap', label: 'Minha trilha', Icon: Map },
        { page: 'problems', label: 'Desafios', Icon: Code2, count: all.length },
        { page: 'visuals', label: 'Laboratório visual', Icon: Waypoints },
        { page: 'classes', label: 'Minhas turmas', Icon: Users },
      ];

  if (dataConfigurationError)
    return (
      <main className="auth-shell">
        <section className="card auth-card" role="alert">
          <h1>Configuração incompleta</h1>
          <p>{dataConfigurationError}</p>
          <p className="helper">Revise o arquivo de ambiente e reinicie o servidor.</p>
        </section>
      </main>
    );

  if (supabase && recoveryUserId && recoveryUserId === sessionUserId)
    return (
      <PasswordRecoveryPanel
        client={supabase}
        onComplete={() => {
          setPasswordRecovery(undefined);
          announce('Senha atualizada.');
        }}
      />
    );

  if (dataMode === 'remote' && supabase && (authLoading || (session && remoteLoading && !profile)))
    return (
      <main className="auth-shell">
        <p className="card">Carregando seu espaço…</p>
      </main>
    );
  if (dataMode === 'remote' && supabase && !session) return <AuthPanel client={supabase} />;

  return (
    <div className="app-shell">
      {mobileNav && (
        <button
          className="nav-backdrop"
          aria-label="Fechar navegação"
          onClick={() => setMobileNav(false)}
        />
      )}
      <aside className={`sidebar ${mobileNav ? 'open' : ''}`}>
        <a className="brand" href={`#${homePage}`} onClick={() => navigate(homePage)}>
          <span className="brand-mark">
            <Code2 size={25} />
          </span>
          <span>
            class<span className="brand-light">code</span>
            <small>UM PASSO. UM ALGORITMO.</small>
          </span>
        </a>
        <div className="workspace-label">
          <span className="workspace-icon">
            <GraduationCap size={19} />
          </span>
          <span>
            {teacher ? 'Área do professor' : 'Espaço de aprendizagem'}
            <small>Semestre 2026.2</small>
          </span>
        </div>
        <div className="nav-label">{teacher ? 'ENSINAR' : 'APRENDER'}</div>
        <nav aria-label="Navegação principal">
          {navItems.map(({ page: p, label, Icon, count }) => (
            <button
              key={p}
              className={`nav-link ${page === p ? 'active' : ''}`}
              aria-current={page === p ? 'page' : undefined}
              onClick={() => navigate(p)}
            >
              <Icon size={19} />
              <span>{label}</span>
              {count !== undefined && <small>{count}</small>}
              {p === 'visuals' && <i />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          {!teacher && (
            <div className="sidebar-note">
              <Sprout size={25} />
              <h3>Consistência é o caminho.</h3>
              <p>Um desafio por vez. Uma ideia nova todos os dias.</p>
              <button onClick={practice} disabled={!activity}>
                Vamos praticar <ArrowRight size={15} />
              </button>
            </div>
          )}
          <button className="help-link" onClick={() => setModal('help')}>
            <CircleHelp size={18} /> Como funciona
          </button>
          <button className="profile" onClick={() => setModal('profile')}>
            <span className="avatar">{name.slice(0, 2).toUpperCase()}</span>
            <span>
              {name}
              <small>
                {teacher ? 'Professor' : 'Estudante'} ·{' '}
                {dataMode === 'remote' ? 'conectado' : 'demo local'}
              </small>
            </span>
            <Settings2 size={16} />
          </button>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="mobile-menu icon-button"
              onClick={() => setMobileNav(!mobileNav)}
              aria-label="Abrir navegação"
            >
              <Menu size={22} />
            </button>
            <span>{teacher ? 'Área do professor' : 'Meu espaço'}</span>
            <ChevronRight size={14} />
            <strong>{navItems.find((item) => item.page === page)?.label ?? pageNames[page]}</strong>
          </div>
          <div className="topbar-right">
            <button
              className="icon-button theme-toggle"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
              title={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
              aria-pressed={theme === 'dark'}
            >
              {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <span className="demo-pill">
              <span /> {dataMode === 'remote' ? 'Supabase conectado' : 'Demonstração local'}
            </span>
            <button
              className="topbar-avatar"
              aria-label={dataMode === 'remote' ? 'Abrir conta' : 'Alterar perfil da demonstração'}
              onClick={() => setModal('profile')}
            >
              {name.slice(0, 1).toUpperCase()}
            </button>
          </div>
        </header>
        <main id="main-content">
          {storageError && (
            <p role="alert" className="storage-warning">
              O navegador bloqueou o armazenamento. Suas alterações serão mantidas apenas enquanto
              esta página estiver aberta.
            </p>
          )}
          {page === 'overview' && (
            <OverviewPage
              name={name}
              problems={all}
              solved={solved}
              loading={!activity}
              progress={progress}
              current={current ?? null}
              recommendation={recommendation ?? null}
              onPractice={practice}
              onOpenProblem={openProblem}
              onNavigate={navigate}
              onPrimaryAction={() => setModal('join')}
              onSelectTopic={setTopic}
            />
          )}
          {page === 'roadmap' && (
            <RoadmapPage
              problems={all}
              progress={activity ? progress : null}
              current={current ?? null}
              onSelectTopic={setTopic}
            />
          )}
          {page === 'problems' && (
            <ProblemsPage
              problems={all}
              solved={solved}
              teacher={teacher}
              onCreateProblem={() => setModal('create-problem')}
              onOpenProblem={openProblem}
            />
          )}
          {page === 'visuals' && (
            <LabPage
              onOpenProblem={openProblem}
              contextProblemId={visualContextProblemId}
              contextLabId={requestedProblemId ?? visualContextLabId}
              experiments={labExperiments}
              classes={myClasses}
              problems={all}
              teacher={teacher}
              reflectionScope={sessionUserId ?? 'demo'}
              onCreate={() => setModal('create-lab')}
              onEdit={setEditingLab}
              onDelete={setDeletingLab}
              onSelectLab={openLab}
            />
          )}
          {page === 'classes' && (
            <ClassesPage
              teacher={teacher}
              classes={myClasses}
              problems={all}
              lessons={lessons}
              problemLists={problemLists}
              solved={solved}
              onPrimaryAction={() => setModal(teacher ? 'create-class' : 'join')}
              onOpenProblem={openProblem}
              onOpenLesson={openLesson}
              onAnnounce={announce}
              onRotateInvite={teacher ? setRotating : undefined}
              remote={dataMode === 'remote'}
              selectedClassroomId={selectedClassId}
              onOpenClass={(classroom) => navigate('classes', classroom.id)}
              onBack={() => navigate('classes')}
              onManageContent={(classroom) => navigate('teacher-content', classroom.id)}
              labExperiments={labExperiments}
              onOpenLab={openLab}
            />
          )}
          {teacherArea && !teacher && (
            <TeacherAccess
              onChangeProfile={() => setModal('profile')}
              remote={dataMode === 'remote'}
            />
          )}
          {page === 'teacher' && teacher && (
            <TeacherPage
              classes={ownedClasses}
              metricsClasses={
                dataMode === 'remote' ? ownedClasses : [...ownedClasses, FICTITIOUS_CLASS]
              }
              problems={all}
              lessonCount={publishedLessons.length}
              problemCount={ownedProblems.filter(isPublished).length}
              loadActivity={loadClassroomActivity}
              onReviewProgress={async (problemId, studentId, status, comment) => {
                // Failures reach the student detail dialog, which shows them inline.
                await repository.reviewProgress(problemId, studentId, status, comment);
                announce(
                  status === 'reviewed'
                    ? 'Conclusão marcada como revisada.'
                    : status === 'clear'
                      ? 'Revisão desfeita.'
                      : 'Pedido de ajuste enviado ao aluno.',
                );
              }}
              onCreateClass={() => setModal('create-class')}
              onCreateLesson={() => setModal('create-lesson')}
              onCreateProblem={() => setModal('create-problem')}
              onOpenClasses={() => navigate('classes')}
              onOpenContent={() => navigate('teacher-content')}
            />
          )}
          {page === 'teacher-content' && teacher && (
            <TeacherContentPage
              classes={ownedClasses}
              lessons={publishedLessons}
              problemLists={ownedProblemLists}
              problems={ownedProblems}
              selectedClassroomId={selectedClassId}
              onSelectClassroom={(id) => navigate('teacher-content', id)}
              onOpenClassroom={(id) => navigate('classes', id)}
              onCreateLesson={() => setModal('create-lesson')}
              onCreateList={() => setModal('create-list')}
              onCreateProblem={() => setModal('create-problem')}
              onOpenLesson={openLesson}
              onEditList={setEditingList}
              onOpenProblem={openProblem}
              onEditProblem={(p) => void editProblem(p)}
              onPublishProblem={(p) => setValidating({ id: p.id, title: p.title })}
              onArchiveProblem={setArchiving}
              onRestoreProblem={(p) =>
                void changeProblemStatus(
                  p.id,
                  'draft',
                  `“${p.title}” voltou como rascunho. Publique quando estiver pronto.`,
                )
              }
              onExport={() =>
                downloadJson(
                  {
                    classes: selectedClassId
                      ? ownedClasses.filter((c) => c.id === selectedClassId)
                      : ownedClasses,
                    problems: selectedClassId
                      ? ownedProblems.filter((p) => p.authorClassId === selectedClassId)
                      : ownedProblems,
                    lessons: selectedClassId
                      ? publishedLessons.filter((l) => l.classroomId === selectedClassId)
                      : publishedLessons,
                    problemLists: selectedClassId
                      ? ownedProblemLists.filter((l) => l.classroomId === selectedClassId)
                      : ownedProblemLists,
                  },
                  'classcode-conteudo.json',
                )
              }
            />
          )}
          {page === 'lesson' && activeLesson && (
            <LessonPage
              key={activeLesson.id}
              lesson={activeLesson}
              classroom={myClasses.find((c) => c.id === activeLesson.classroomId)}
              problems={teacher ? allProblems : all}
              solved={solved}
              started={(activity ?? []).map((row) => row.problemId)}
              labTitle={labOptions.find((lab) => lab.id === activeLesson.labId)?.title}
              canEdit={teacher && ownedClassIds.has(activeLesson.classroomId)}
              onBack={() =>
                returnClass
                  ? navigate(returnClass.page, returnClass.id)
                  : navigate(teacher ? 'teacher-content' : 'classes')
              }
              backLabel={returnClass ? 'Voltar à turma' : undefined}
              onOpenProblem={openProblem}
              onOpenLab={openLab}
              onEdit={() => setEditingLesson(activeLesson)}
              onDelete={() => setDeletingLesson(activeLesson)}
            />
          )}
          {page === 'problem' && activeProblem && (
            <ProblemPage
              key={`${sessionUserId ?? 'demo'}:${activeProblem.id}`}
              problem={activeProblem}
              judge={judge}
              review={activityByProblem[activeProblem.id]?.review}
              startedAt={
                dataMode === 'remote'
                  ? Date.parse(activityByProblem[activeProblem.id]?.startedAt ?? '') || undefined
                  : state.startedAt[activeProblem.id]
              }
              completedAt={
                dataMode === 'remote'
                  ? Date.parse(activityByProblem[activeProblem.id]?.reportedAt ?? '') || undefined
                  : state.reports[activeProblem.id]?.reportedAt
              }
              viewedHints={
                dataMode === 'remote'
                  ? (activityByProblem[activeProblem.id]?.hintViews ?? []).map((v) => v.ordinal)
                  : (state.hintViews[activeProblem.id] ?? []).map((v) => v.ordinal)
              }
              solved={solved.includes(activeProblem.id)}
              draft={state.drafts[draftKey]}
              language={language}
              theme={theme}
              storageError={storageError}
              tab={problemTab}
              onTabChange={setProblemTab}
              onLanguageChange={setLanguage}
              onDraftChange={(value) =>
                demoStore.update((s) => ({ ...s, drafts: { ...s.drafts, [draftKey]: value } }))
              }
              onRevealHint={async (ordinal) => {
                try {
                  const text = await repository.revealHint(activeProblem.id, ordinal);
                  if (
                    dataMode === 'remote' &&
                    !activityByProblem[activeProblem.id]?.hintViews.some(
                      (v) => v.ordinal === ordinal,
                    )
                  ) {
                    void refreshRemote();
                  }
                  return text;
                } catch (error) {
                  fail(error);
                  throw error;
                }
              }}
              onReport={() => setModal('report')}
              onBack={() =>
                returnClass ? navigate(returnClass.page, returnClass.id) : navigate('problems')
              }
              backLabel={returnClass ? 'Voltar à turma' : undefined}
              onOpenLab={() => {
                setVisualContextProblemId(activeProblem.id);
                setVisualContextLabId(null);
                navigate('visuals');
              }}
            />
          )}
          <footer className="page-footer">
            <span>
              classcode <span>· Aprender é um processo.</span>
            </span>
            <span>Feito para quem ensina e para quem descobre.</span>
          </footer>
        </main>
      </div>

      {topic && (
        <TopicModal
          topic={topic}
          problems={all}
          solved={solved}
          progress={activity ? progress[topic.id] : undefined}
          teacher={teacher}
          onOpenProblem={openProblem}
          onCreateProblem={() => {
            setTopic(null);
            setModal('create-problem');
          }}
          onClose={() => setTopic(null)}
        />
      )}
      {modal === 'profile' && dataMode === 'demo' && (
        <ProfileModal
          name={state.name}
          role={state.role}
          onSubmit={(name: string, role: Role) => {
            setContentReturn(null);
            // The perspective switch exists only in the demo; CC-02 replaces it with login.
            demoStore.update((s) => ({ ...s, name, role }));
            setModal(null);
            navigate(role === 'teacher' ? 'teacher' : 'overview');
            announce('Perfil da demonstração alterado.');
          }}
          onClose={() => setModal(null)}
        />
      )}
      {modal === 'profile' && dataMode === 'remote' && supabase && (
        <Modal title="Sua conta" onClose={() => setModal(null)}>
          <div className="form-stack">
            <p>
              <strong>{name}</strong>
            </p>
            <p className="helper">
              Papel: {teacher ? 'Professor' : 'Estudante'}. Papéis são concedidos por um operador
              autorizado e não podem ser alterados aqui.
            </p>
            <button className="button secondary" onClick={() => void supabase?.auth.signOut()}>
              Sair da conta
            </button>
          </div>
        </Modal>
      )}
      {modal === 'join' && (
        <JoinClassModal
          remote={dataMode === 'remote'}
          onJoin={async (code) => {
            try {
              const id = await repository.joinClassroom(code);
              const joined = (await repository.listClassrooms()).find((c) => c.id === id);
              if (dataMode === 'remote') await refreshRemote();
              setModal(null);
              navigate('classes');
              announce(`Você está na turma ${joined?.name}.`);
              return null;
            } catch (error) {
              if (error instanceof RepositoryError && error.code === 'invalid_invite')
                return dataMode === 'remote'
                  ? 'Código de turma inválido ou expirado.'
                  : 'Código não encontrado neste navegador. Experimente CLASS26.';
              return describeError(error);
            }
          }}
          onClose={() => setModal(null)}
        />
      )}
      {modal === 'create-class' && teacher && (
        <CreateClassModal
          remote={dataMode === 'remote'}
          onCreate={async (name, term, importTrail) => {
            try {
              const { id, code } = await repository.createClassroom(name, term);
              const imported = importTrail ? await repository.importBaseTrail(id) : 0;
              if (dataMode === 'remote') await refreshRemote();
              setModal(null);
              navigate('classes');
              announce(
                `Turma criada. Código: ${code}${imported ? ` · ${imported} desafios importados` : ''}`,
              );
            } catch (error) {
              fail(error);
            }
          }}
          onClose={() => setModal(null)}
        />
      )}
      {(modal === 'create-lesson' ||
        modal === 'create-problem' ||
        modal === 'create-list' ||
        modal === 'create-lab') &&
        teacher &&
        !ownedClasses.length && (
          <Modal title="Publique para uma turma" onClose={() => setModal(null)}>
            <div className="form-stack">
              <p>Crie uma turma para começar a publicar aulas e desafios.</p>
              <button className="button primary" onClick={() => setModal('create-class')}>
                Criar turma
              </button>
            </div>
          </Modal>
        )}
      {((modal === 'create-lab' && ownedClasses.length > 0) || editingLab) && teacher && (
        <LabEditorModal
          classes={creationClasses}
          problems={dataMode === 'remote' ? ownedProblems : allProblems}
          initial={editingLab ?? undefined}
          onClose={() => {
            setModal(null);
            setEditingLab(null);
          }}
          onSave={async (input: LabExperimentInput) => {
            try {
              const id = await repository.saveLabExperiment(input);
              if (dataMode === 'remote') await refreshRemote();
              if (dataMode === 'remote' && remoteUser.current !== sessionUserId) return null;
              setModal(null);
              setEditingLab(null);
              openLab(id);
              announce(
                input.id ? 'Laboratório atualizado.' : 'Laboratório publicado para a turma.',
              );
              return null;
            } catch (error) {
              return describeError(error);
            }
          }}
        />
      )}
      {deletingLab && teacher && (
        <ConfirmModal
          title="Excluir laboratório?"
          confirmLabel="Excluir laboratório"
          onClose={() => setDeletingLab(null)}
          onConfirm={async () => {
            try {
              await repository.deleteLabExperiment(deletingLab.id);
              if (dataMode === 'remote') await refreshRemote();
              setVisualContextLabId(null);
              navigate('visuals');
              announce('Laboratório excluído.');
            } catch (error) {
              fail(error);
            }
            setDeletingLab(null);
          }}
        >
          <p>
            O laboratório <strong>{deletingLab.title}</strong> deixa de aparecer para a turma e é
            retirado das aulas associadas. Os desafios continuam disponíveis.
          </p>
        </ConfirmModal>
      )}
      {((modal === 'create-lesson' && ownedClasses.length > 0) || editingLesson) && teacher && (
        <LessonEditorModal
          classes={editingLesson ? ownedClasses : creationClasses}
          problems={dataMode === 'remote' ? ownedProblems : allProblems}
          labs={labOptions}
          initial={editingLesson ?? undefined}
          onClose={() => {
            setModal(null);
            setEditingLesson(null);
          }}
          onSave={saveLesson}
        />
      )}
      {deletingLesson && teacher && (
        <ConfirmModal
          title="Excluir aula?"
          confirmLabel="Excluir aula"
          onConfirm={async () => {
            try {
              await repository.deleteLesson(deletingLesson.id);
              if (dataMode === 'remote') await refreshRemote();
              navigate('teacher-content');
              announce(`Aula “${deletingLesson.title}” excluída.`);
            } catch (error) {
              fail(error);
            }
            setDeletingLesson(null);
          }}
          onClose={() => setDeletingLesson(null)}
        >
          <p>
            <strong>{deletingLesson.title}</strong> deixa de aparecer para a turma. Os desafios
            associados continuam publicados e o progresso dos alunos não muda. Não é possível
            desfazer.
          </p>
        </ConfirmModal>
      )}
      {(modal === 'create-list' || editingList) && teacher && ownedClasses.length > 0 && (
        <ProblemListModal
          classes={editingList ? ownedClasses : creationClasses}
          problems={dataMode === 'remote' ? ownedProblems : allProblems}
          initial={editingList ?? undefined}
          onClose={() => {
            setModal(null);
            setEditingList(null);
          }}
          onSave={async (list: ProblemListInput) => {
            try {
              await repository.saveProblemList(list);
              if (dataMode === 'remote') await refreshRemote();
              if (dataMode === 'remote' && remoteUser.current !== sessionUserId) return null;
              setModal(null);
              setEditingList(null);
              navigate('teacher-content', selectedOwnedClass?.id);
              announce(list.id ? 'Lista atualizada.' : 'Lista de exercícios criada.');
              return null;
            } catch (error) {
              return describeError(error);
            }
          }}
        />
      )}
      {modal === 'create-problem' && teacher && ownedClasses.length > 0 && (
        <Modal title="Um desafio com propósito" onClose={() => setModal(null)} wide>
          <ProblemEditor
            classes={creationClasses}
            remote={dataMode === 'remote'}
            onSave={saveProblem}
          />
        </Modal>
      )}
      {editing && teacher && (
        <Modal title="Editar questão" onClose={() => setEditing(null)} wide>
          <ProblemEditor
            classes={ownedClasses}
            initial={editing}
            remote={dataMode === 'remote'}
            onSave={saveProblem}
          />
        </Modal>
      )}
      {validating && teacher && (
        <PublishProblemModal
          problem={validating}
          judge={judge}
          onPublish={async () => {
            await changeProblemStatus(
              validating.id,
              'published',
              `“${validating.title}” publicada para a turma.`,
            );
            setValidating(null);
          }}
          onClose={() => setValidating(null)}
        />
      )}
      {archiving && teacher && (
        <ConfirmModal
          title="Arquivar questão?"
          confirmLabel="Arquivar"
          onConfirm={async () => {
            await changeProblemStatus(
              archiving.id,
              'archived',
              `“${archiving.title}” arquivada. Você pode restaurá-la quando quiser.`,
            );
            setArchiving(null);
          }}
          onClose={() => setArchiving(null)}
        >
          <p>
            <strong>{archiving.title}</strong> deixa de aparecer para os alunos e sai do
            acompanhamento da turma. O que os alunos já fizeram fica guardado, e a questão pode ser
            restaurada como rascunho.
          </p>
        </ConfirmModal>
      )}
      {rotating && teacher && (
        <ConfirmModal
          title="Gerar novo código?"
          confirmLabel="Gerar novo código"
          onConfirm={async () => {
            try {
              const code = await repository.rotateInvite(rotating.id);
              if (dataMode === 'remote') await refreshRemote();
              announce(`Novo código de ${rotating.name}: ${code}. O anterior não funciona mais.`);
            } catch (error) {
              fail(error);
            }
            setRotating(null);
          }}
          onClose={() => setRotating(null)}
        >
          <p>
            O código atual de <strong>{rotating.name}</strong> deixa de funcionar imediatamente.
            Quem já está na turma continua matriculado; novos alunos precisam do código novo.
          </p>
        </ConfirmModal>
      )}
      {modal === 'report' && activeProblem && (
        <ReportModal
          problemTitle={activeProblem.title}
          evidence={
            dataMode === 'remote'
              ? activityByProblem[activeProblem.id]?.evidence
              : state.reports[activeProblem.id]?.evidence
          }
          solved={solved.includes(activeProblem.id)}
          onSave={(evidence) =>
            repository.reportProgress(activeProblem.id, evidence).then(async () => {
              if (dataMode === 'remote') await refreshRemote();
              setModal(null);
              announce('Conclusão autodeclarada registrada. Continue aprendendo!');
            }, fail)
          }
          onReopen={() =>
            repository.reopenProblem(activeProblem.id).then(async () => {
              if (dataMode === 'remote') await refreshRemote();
              setModal(null);
              announce('Desafio reaberto para praticar.');
            }, fail)
          }
          onClose={() => setModal(null)}
        />
      )}
      {modal === 'help' && <HelpModal onClose={() => setModal(null)} />}
      {notice && (
        <div role="status" className="toast">
          <Check size={18} />
          <span>{notice}</span>
          <button className="icon-button" aria-label="Fechar aviso" onClick={() => setNotice('')}>
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
