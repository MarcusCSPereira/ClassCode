import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, BookOpen, Lightbulb, Pencil, Plus, Trash2 } from 'lucide-react';
import { modules } from '../lib/catalog';
import type { ProblemSummary } from '../data/repository';
import type { Classroom } from '../lib/types';
import type { LabExperiment } from '../lib/labExperiments';
import Visualizer from '../components/Visualizer';
import {
  getVisualLab,
  visualLabIdFromProblem,
  visualLabs,
  type VisualLabId,
} from '../lib/visualLabs';

interface ReflectionDraft {
  prediction: string;
  explanation: string;
}
const STORAGE_KEY = 'classcode:visual-reflections:v1';
function readDrafts(): Record<string, ReflectionDraft> {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}');
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return Object.fromEntries(
      Object.entries(parsed).filter(
        ([, v]) => v && typeof v.prediction === 'string' && typeof v.explanation === 'string',
      ),
    );
  } catch {
    return {};
  }
}
export default function LabPage({
  onOpenProblem,
  contextProblemId,
  contextLabId,
  experiments,
  classes,
  problems,
  teacher,
  reflectionScope,
  onCreate,
  onEdit,
  onDelete,
  onSelectLab,
}: {
  onOpenProblem: (p: ProblemSummary) => void;
  contextProblemId?: string | null;
  contextLabId?: string | null;
  experiments: LabExperiment[];
  classes: Classroom[];
  problems: ProblemSummary[];
  teacher: boolean;
  reflectionScope: string;
  onCreate: () => void;
  onEdit: (lab: LabExperiment) => void;
  onDelete: (lab: LabExperiment) => void;
  onSelectLab: (id: string) => void;
}) {
  const initialLab = () =>
    experiments.find((l) => l.id === contextLabId)?.id ??
    visualLabs.find((l) => l.id === contextLabId)?.id ??
    visualLabIdFromProblem(contextProblemId);
  const [selectedId, setSelectedId] = useState(initialLab);
  function selectLab(id: string) {
    setSelectedId(id);
    onSelectLab(id);
  }
  const [classroomFilter, setClassroomFilter] = useState('');
  const [playback, setPlayback] = useState({ step: 0, total: 1, message: '', inputKey: '' });
  const [drafts, setDrafts] = useState<Record<string, ReflectionDraft>>(readDrafts);
  useEffect(() => {
    setSelectedId(initialLab());
  }, [contextProblemId, contextLabId]);
  useEffect(() => {
    if (
      !experiments.some((l) => l.id === selectedId) &&
      !visualLabs.some((l) => l.id === selectedId)
    )
      setSelectedId('binary');
  }, [experiments, selectedId]);
  const experiment = experiments.find((l) => l.id === selectedId);
  const algorithmId =
    experiment?.algorithmId ?? visualLabs.find((l) => l.id === selectedId)?.id ?? 'binary';
  const algorithm = getVisualLab(algorithmId);
  const selectedLab = experiment ?? algorithm;
  const selectedProblem = problems.find((p) => p.id === selectedLab.problemId);
  const selectedModule = modules.find((m) => m.id === selectedLab.moduleId);
  const canEdit =
    teacher && experiment && classes.some((c) => c.id === experiment.classroomId && c.code);
  const draftKey = `${reflectionScope}:${selectedId}:${playback.inputKey}:${playback.step}`;
  const currentDraft = drafts[draftKey] ?? { prediction: '', explanation: '' };
  function updateDraft(field: keyof ReflectionDraft, value: string) {
    const next = {
      ...drafts,
      [draftKey]: {
        prediction: drafts[draftKey]?.prediction ?? '',
        explanation: drafts[draftKey]?.explanation ?? '',
        [field]: value,
      },
    };
    // Persist before navigation/reload can interrupt React's passive effects.
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* Still usable in memory. */
    }
    setDrafts(next);
  }
  const handleStepChange = useCallback(
    ({
      frame,
      step,
      total,
      inputKey,
    }: Parameters<NonNullable<React.ComponentProps<typeof Visualizer>['onStepChange']>>[0]) =>
      setPlayback({ step, total, message: frame.message, inputKey }),
    [],
  );
  const filtered = experiments.filter((l) => !classroomFilter || l.classroomId === classroomFilter);
  return (
    <>
      <div className="page-title">
        <div>
          <div className="eyebrow">ALÉM DAS LINHAS DE CÓDIGO</div>
          <h1>Veja. Pause. Entenda.</h1>
          <p>Experimente entradas diferentes, acompanhe cada passo e explique suas descobertas.</p>
        </div>
        {teacher ? (
          <button className="button primary" onClick={onCreate}>
            <Plus size={17} />
            Criar laboratório
          </button>
        ) : (
          <span className="badge blue">
            {visualLabs.length} experiências + laboratórios da turma
          </span>
        )}
      </div>
      <section className="lab-library" aria-labelledby="classroom-labs">
        <div className="section-heading">
          <div>
            <h2 id="classroom-labs">Laboratórios das turmas</h2>
            <p>
              {teacher
                ? 'Publique experiências com seus exemplos e perguntas para os alunos.'
                : 'Experimente as atividades preparadas pelo seu professor.'}
            </p>
          </div>
          {classes.length > 1 && (
            <label className="lab-class-filter">
              Turma dos laboratórios
              <select value={classroomFilter} onChange={(e) => setClassroomFilter(e.target.value)}>
                <option value="">Todas as turmas</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        {filtered.length ? (
          <div className="lab-experiment-grid">
            {filtered.map((l) => (
              <button
                className={`card lab-experiment ${l.id === selectedId ? 'selected' : ''}`}
                key={l.id}
                onClick={() => selectLab(l.id)}
                aria-pressed={l.id === selectedId}
              >
                <strong>{l.title}</strong>
                <span>
                  {classes.find((c) => c.id === l.classroomId)?.name} ·{' '}
                  {getVisualLab(l.algorithmId).title}
                </span>
                <small>
                  {l.values.length} valores{l.problemId ? ' · desafio associado' : ''}
                </small>
              </button>
            ))}
          </div>
        ) : (
          <p className="card lab-empty">
            {teacher
              ? 'Crie o primeiro laboratório da turma. Os seis exemplos abaixo já estão prontos para explorar.'
              : 'Ainda não há laboratórios para esta turma. Explore os exemplos abaixo enquanto isso.'}
          </p>
        )}
      </section>
      <div className="lab-layout">
        <section className="card lab-workspace">
          <div className="lab-association">
            <div>
              <span className="badge blue">Tópico: {selectedModule?.title}</span>
              {selectedProblem && (
                <span className="badge neutral">Desafio: {selectedProblem.title}</span>
              )}
            </div>
            {experiment && <h2>{experiment.title}</h2>}
            <p>{selectedLab.summary}</p>
            {canEdit && (
              <div className="lesson-actions">
                <button className="text-button" onClick={() => onEdit(experiment)}>
                  <Pencil size={15} />
                  Editar laboratório
                </button>
                <button className="text-button danger" onClick={() => onDelete(experiment)}>
                  <Trash2 size={15} />
                  Excluir laboratório
                </button>
              </div>
            )}
          </div>
          <Visualizer
            key={`${selectedId}:${JSON.stringify(experiment ?? null)}`}
            labId={algorithmId}
            experiment={experiment}
            onLabChange={(id: VisualLabId) => selectLab(id)}
            onStepChange={handleStepChange}
          />
        </section>
        <aside className="card lab-notes">
          <span className="topic-icon peach">
            <Lightbulb size={24} />
          </span>
          <h2>Primeiro, faça uma previsão.</h2>
          <p>{selectedLab.predictionPrompt}</p>
          <ol>
            <li>Observe os valores e o passo destacado.</li>
            <li>Preveja o que muda antes de avançar.</li>
            <li>Confira a previsão e explique o resultado.</li>
          </ol>
          <div className="lab-reflection">
            <label>
              Previsão do passo {Math.min(playback.step + 2, playback.total)}
              <textarea
                value={currentDraft.prediction}
                onChange={(e) => updateDraft('prediction', e.target.value)}
                placeholder={selectedLab.predictionPrompt}
                rows={4}
                maxLength={2000}
              />
            </label>
            <label>
              Explicação do quadro {playback.step + 1}
              <textarea
                value={currentDraft.explanation}
                onChange={(e) => updateDraft('explanation', e.target.value)}
                placeholder={selectedLab.explanationPrompt}
                rows={4}
                maxLength={2000}
              />
            </label>
          </div>
          <div className="info-strip">
            <BookOpen size={19} />
            <p>
              {experiment ? selectedLab.explanationPrompt : algorithm.helper} Suas anotações ficam
              neste navegador, separadas por entrada e passo.
            </p>
          </div>
          {selectedProblem && (
            <button
              className="button secondary full"
              onClick={() => onOpenProblem(selectedProblem)}
            >
              Praticar desafio associado <ArrowRight size={16} />
            </button>
          )}
          <p className="aside-footnote">
            Quadro atual: {playback.message || 'Preparando visualização...'}
          </p>
        </aside>
      </div>
    </>
  );
}
