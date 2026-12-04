import { useState } from 'react';
import Modal from '../components/Modal';
import Visualizer from '../components/Visualizer';
import { modules } from '../lib/catalog';
import { belongsToClassroom } from '../lib/domain';
import { getVisualLab, visualLabs, type VisualLabId } from '../lib/visualLabs';
import {
  isSearchLab,
  parseLabValues,
  validateLabInput,
  type LabExperiment,
  type LabExperimentInput,
} from '../lib/labExperiments';
import type { Classroom } from '../lib/types';
import type { ProblemSummary } from '../data/repository';

export default function LabEditorModal({
  classes,
  problems,
  initial,
  onSave,
  onClose,
}: {
  classes: Classroom[];
  problems: ProblemSummary[];
  initial?: LabExperiment;
  onSave: (input: LabExperimentInput) => Promise<string | null>;
  onClose: () => void;
}) {
  const base = getVisualLab(initial?.algorithmId ?? 'binary');
  const [classroomId, setClassroomId] = useState(initial?.classroomId ?? classes[0]?.id ?? '');
  const [title, setTitle] = useState(initial?.title ?? '');
  const [algorithmId, setAlgorithmId] = useState(base.id);
  const [moduleId, setModuleId] = useState(initial?.moduleId ?? base.moduleId);
  const [valuesText, setValuesText] = useState((initial?.values ?? base.values).join(', '));
  const [target, setTarget] = useState(String(initial?.target ?? base.target ?? 19));
  const [summary, setSummary] = useState(initial?.summary ?? base.summary);
  const [predictionPrompt, setPredictionPrompt] = useState(
    initial?.predictionPrompt ?? base.predictionPrompt,
  );
  const [explanationPrompt, setExplanationPrompt] = useState(
    initial?.explanationPrompt ?? base.explanationPrompt,
  );
  const [problemId, setProblemId] = useState(initial?.problemId ?? '');
  const [preview, setPreview] = useState<LabExperiment | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const classProblems = problems.filter(
    (p) => belongsToClassroom(p, classroomId) && p.status !== 'archived',
  );
  function prepare(): LabExperimentInput | null {
    const values = parseLabValues(valuesText);
    const input: LabExperimentInput = {
      ...(initial && { id: initial.id }),
      classroomId,
      title: title.trim(),
      moduleId,
      algorithmId,
      values: values ?? [],
      ...(isSearchLab(algorithmId) && { target: /^-?\d+$/.test(target) ? Number(target) : NaN }),
      summary: summary.trim(),
      predictionPrompt: predictionPrompt.trim(),
      explanationPrompt: explanationPrompt.trim(),
      ...(problemId && { problemId }),
    };
    const failure = validateLabInput(input);
    setError(failure ?? '');
    return failure ? null : input;
  }
  return (
    <Modal title={initial ? 'Editar laboratório' : 'Criar laboratório'} onClose={onClose} wide>
      <form
        className="form-stack"
        noValidate
        onSubmit={async (event) => {
          event.preventDefault();
          if (saving) return;
          const input = prepare();
          if (!input) return;
          setSaving(true);
          try {
            const failure = await onSave(input);
            if (failure) setError(failure);
          } finally {
            setSaving(false);
          }
        }}
      >
        <p className="helper">
          Escolha um algoritmo e monte a experiência. Ao publicar, os alunos matriculados nesta
          turma poderão abri-la e fazer suas previsões.
        </p>
        <label>
          Título do laboratório
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={100}
            required
          />
        </label>
        <div className="form-grid">
          <label>
            Turma
            <select
              value={classroomId}
              onChange={(e) => {
                setClassroomId(e.target.value);
                setProblemId('');
              }}
              disabled={Boolean(initial)}
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Algoritmo
            <select
              value={algorithmId}
              aria-label="Algoritmo"
              onChange={(e) => {
                const next = getVisualLab(e.target.value as VisualLabId);
                setAlgorithmId(next.id);
                setModuleId(next.moduleId);
                setValuesText(next.values.join(', '));
                setTarget(String(next.target ?? 19));
                setSummary(next.summary);
                setPredictionPrompt(next.predictionPrompt);
                setExplanationPrompt(next.explanationPrompt);
                setPreview(null);
              }}
            >
              {visualLabs.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.title}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Tópico
          <select value={moduleId} onChange={(e) => setModuleId(e.target.value)}>
            {modules.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
          </select>
        </label>
        <div className="form-grid">
          <label>
            Valores do vetor
            <input
              value={valuesText}
              aria-label="Valores do vetor"
              onChange={(e) => setValuesText(e.target.value)}
              maxLength={120}
            />
            <small>De 1 a 16 inteiros, entre -999 e 999, separados por vírgula ou espaço.</small>
          </label>
          {isSearchLab(algorithmId) && (
            <label>
              Valor a encontrar
              <input
                type="number"
                min={-999}
                max={999}
                value={target}
                onChange={(e) => setTarget(e.target.value)}
              />
            </label>
          )}
        </div>
        <label>
          Orientação da atividade
          <textarea
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            maxLength={1500}
            rows={3}
          />
        </label>
        <label>
          Pergunta de previsão
          <textarea
            value={predictionPrompt}
            onChange={(e) => setPredictionPrompt(e.target.value)}
            maxLength={500}
            rows={2}
          />
        </label>
        <label>
          Pergunta de explicação
          <textarea
            value={explanationPrompt}
            onChange={(e) => setExplanationPrompt(e.target.value)}
            maxLength={500}
            rows={2}
          />
        </label>
        <label>
          Desafio associado (opcional)
          <select value={problemId} onChange={(e) => setProblemId(e.target.value)}>
            <option value="">Sem desafio associado</option>
            {classProblems.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
                {p.status === 'draft' ? ' (rascunho)' : ''}
              </option>
            ))}
          </select>
        </label>
        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
        <div className="form-actions">
          <button
            className="button secondary"
            type="button"
            onClick={() => {
              const input = prepare();
              if (input) setPreview({ ...input, id: 'preview' });
            }}
          >
            Pré-visualizar
          </button>
          <button className="button primary" disabled={saving || !classes.length}>
            {saving ? 'Salvando…' : initial ? 'Salvar laboratório' : 'Publicar laboratório'}
          </button>
        </div>
        {preview && (
          <section className="card lab-preview" aria-label="Prévia do laboratório">
            <h3>{preview.title}</h3>
            <p>{preview.summary}</p>
            <Visualizer
              key={JSON.stringify(preview)}
              compact
              labId={preview.algorithmId}
              experiment={preview}
              onLabChange={() => undefined}
            />
          </section>
        )}
      </form>
    </Modal>
  );
}
