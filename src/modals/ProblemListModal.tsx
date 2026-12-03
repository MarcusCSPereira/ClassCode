import { useState } from 'react';
import { belongsToClassroom } from '../lib/domain';
import type { ProblemListInput, ProblemSummary } from '../data/repository';
import type { Classroom, ProblemList } from '../lib/types';
import Modal from '../components/Modal';

function toDateInputValue(iso?: string) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function ProblemListModal({
  classes,
  problems,
  initial,
  onSave,
  onClose,
}: {
  classes: Classroom[];
  problems: ProblemSummary[];
  initial?: ProblemList;
  onSave: (list: ProblemListInput) => Promise<string | null>;
  onClose: () => void;
}) {
  const [classroomId, setClassroomId] = useState(initial?.classroomId ?? classes[0]?.id ?? '');
  const [selectedIds, setSelectedIds] = useState<string[]>(initial?.problemIds ?? []);
  const [published, setPublished] = useState(initial?.published ?? true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const classProblems = problems.filter((p) => belongsToClassroom(p, classroomId));
  const initialDueDate = toDateInputValue(initial?.dueAt);

  function toggleProblem(problemId: string) {
    setSelectedIds((prev) =>
      prev.includes(problemId) ? prev.filter((id) => id !== problemId) : [...prev, problemId],
    );
  }

  return (
    <Modal title={initial ? 'Editar lista de exercícios' : 'Nova lista de exercícios'} onClose={onClose} wide>
      <form
        className="form-stack"
        onSubmit={async (event) => {
          event.preventDefault();
          if (saving) return;
          const data = new FormData(event.currentTarget);
          const title = String(data.get('title') ?? '').trim();
          const description = String(data.get('description') ?? '').trim();
          const dueRaw = String(data.get('dueAt') ?? '').trim();
          if (!title) {
            setError('Informe o título da lista.');
            return;
          }
          const validIds = selectedIds.filter((id) => classProblems.some((p) => p.id === id));
          const dueAt =
            dueRaw &&
            (dueRaw === initialDueDate
              ? initial?.dueAt
              : new Date(`${dueRaw}T23:59:59`).toISOString());
          const payload: ProblemListInput = {
            ...(initial && { id: initial.id }),
            classroomId,
            title,
            description,
            ...(dueAt && { dueAt }),
            published,
            problemIds: validIds,
          };
          setError('');
          setSaving(true);
          try {
            const failure = await onSave(payload);
            if (failure) setError(failure);
          } finally {
            setSaving(false);
          }
        }}
      >
        <p className="helper">
          Agrupe os desafios da turma em uma sequência organizada com prazo opcional.
        </p>
        <label>
          Título da lista
          <input
            name="title"
            required
            maxLength={120}
            defaultValue={initial?.title}
            placeholder="Ex.: Lista 01 — Fundamentos e Laços"
          />
        </label>
        <div className="form-grid">
          <label>
            Turma
            <select
              name="classroom"
              value={classroomId}
              disabled={Boolean(initial)}
              onChange={(e) => {
                setClassroomId(e.target.value);
                setSelectedIds([]);
              }}
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Prazo (opcional)
            <input type="date" name="dueAt" defaultValue={initialDueDate} />
          </label>
        </div>
        <label>
          Descrição (opcional)
          <textarea
            name="description"
            rows={3}
            maxLength={2000}
            defaultValue={initial?.description}
            placeholder="Orientações gerais ou foco da lista."
          />
        </label>
        <fieldset className="form-stack">
          <legend>Questões da lista ({selectedIds.length} selecionadas)</legend>
          {classProblems.length ? (
            <div className="list-picker">
              {classProblems.map((p) => {
                const checked = selectedIds.includes(p.id);
                return (
                  <label key={p.id} className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleProblem(p.id)}
                    />
                    <span>
                      {p.title}
                      {p.status && p.status !== 'published' && (
                        <small> · {p.status === 'draft' ? 'Rascunho' : 'Arquivada'}</small>
                      )}
                    </span>
                  </label>
                );
              })}
            </div>
          ) : (
            <p className="helper">Esta turma ainda não possui questões cadastradas.</p>
          )}
        </fieldset>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
          />
          <span>Publicar lista para os alunos da turma</span>
        </label>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <button className="button primary" disabled={saving}>
          {saving ? 'Salvando…' : initial ? 'Salvar alterações' : 'Criar lista'}
        </button>
      </form>
    </Modal>
  );
}
