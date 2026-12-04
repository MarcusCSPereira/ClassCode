import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { modules } from '../lib/catalog';
import { belongsToClassroom, LESSON_LIMITS, normalizeLesson, validateLesson } from '../lib/domain';
import type { LessonInput, ProblemSummary } from '../data/repository';
import type { Classroom, Lesson, LessonMaterial } from '../lib/types';
import Modal from '../components/Modal';

const STATUS_LABEL = { draft: 'rascunho', archived: 'arquivada', published: '' } as const;

/**
 * Creates or edits a complete lesson: date, objectives, structured content, a code example,
 * challenges and a visual lab of the class, and external materials.
 */
export default function LessonEditorModal({
  classes,
  problems,
  labs,
  initial,
  onSave,
  onClose,
}: {
  classes: Classroom[];
  /** The teacher's problems, drafts included; the list shows those of the chosen class. */
  problems: ProblemSummary[];
  labs: { id: string; title: string; classroomId?: string }[];
  initial?: Lesson;
  onSave: (lesson: LessonInput) => Promise<string | null>;
  onClose: () => void;
}) {
  const [classroomId, setClassroomId] = useState(initial?.classroomId ?? classes[0]?.id ?? '');
  const [moduleId, setModuleId] = useState(initial?.moduleId ?? modules[0].id);
  const [title, setTitle] = useState(initial?.title ?? '');
  const [scheduledFor, setScheduledFor] = useState(initial?.scheduledFor ?? '');
  const [objectives, setObjectives] = useState((initial?.objectives ?? []).join('\n'));
  const [content, setContent] = useState(initial?.content ?? '');
  const [codeExample, setCodeExample] = useState(initial?.codeExample ?? '');
  const [problemIds, setProblemIds] = useState<string[]>(initial?.problemIds ?? []);
  const [labId, setLabId] = useState(initial?.labId ?? '');
  const [materials, setMaterials] = useState<LessonMaterial[]>(initial?.materials ?? []);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const classProblems = problems.filter(
    (p) => belongsToClassroom(p, classroomId) && p.status !== 'archived',
  );
  const setMaterial = (index: number, change: Partial<LessonMaterial>) =>
    setMaterials((current) => current.map((m, i) => (i === index ? { ...m, ...change } : m)));

  return (
    <Modal title={initial ? 'Editar aula' : 'Nova aula'} onClose={onClose} wide>
      <form
        className="form-stack lesson-editor"
        noValidate
        onSubmit={async (event) => {
          event.preventDefault();
          if (saving) return;
          const lesson = normalizeLesson({
            classroomId,
            moduleId,
            title,
            content,
            scheduledFor,
            objectives: objectives.split('\n'),
            codeExample,
            // Challenges of another class may remain selected after switching classes.
            problemIds: problemIds.filter((id) => classProblems.some((p) => p.id === id)),
            labId,
            materials,
          });
          const failure = validateLesson(lesson);
          if (failure) {
            setError(failure);
            return;
          }
          setError('');
          setSaving(true);
          try {
            const result = await onSave(initial ? { ...lesson, id: initial.id } : lesson);
            if (result) setError(result);
          } finally {
            setSaving(false);
          }
        }}
      >
        <p className="helper">
          A aula fica disponível em Minhas turmas para os alunos matriculados, com os desafios e o
          laboratório que você associar.
        </p>
        <label>
          Título da aula
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={LESSON_LIMITS.title}
            required
          />
        </label>
        <div className="form-grid three">
          <label>
            Turma
            <select
              value={classroomId}
              onChange={(e) => {
                setClassroomId(e.target.value);
                setLabId((id) =>
                  labs.some(
                    (l) => l.id === id && (!l.classroomId || l.classroomId === e.target.value),
                  )
                    ? id
                    : '',
                );
              }}
              disabled={Boolean(initial)}
              required
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Tópico
            <select value={moduleId} onChange={(e) => setModuleId(e.target.value)} required>
              {modules.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            Data da aula
            <input
              type="date"
              value={scheduledFor}
              onChange={(e) => setScheduledFor(e.target.value)}
            />
          </label>
        </div>
        {initial && <p className="helper">A turma de uma aula não muda depois de publicada.</p>}
        <label>
          Objetivos da aula (um por linha)
          <textarea
            rows={3}
            value={objectives}
            onChange={(e) => setObjectives(e.target.value)}
            placeholder={
              'Ex.: Ler dois inteiros da entrada\nExplicar por que a soma não transborda'
            }
          />
        </label>
        <label>
          Conteúdo da aula
          <textarea
            rows={10}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={LESSON_LIMITS.content}
            required
          />
          <span className="field-hint">
            Use <code>## </code> para subtítulos, <code>- </code> para listas, <code>1. </code> para
            passos e linhas com <code>```</code> para abrir e fechar blocos de código. Para imagens,
            use <code>![Descrição](https://endereco/imagem.png)</code>. Tabelas usam colunas
            separadas por <code>|</code> e uma linha de separação com <code>---</code>. Use{' '}
            <code>:::resposta Conferir resposta</code> e feche com <code>:::</code> para uma
            resposta recolhível.
          </span>
        </label>
        <label>
          Exemplo de código (opcional)
          <textarea
            className="mono"
            rows={5}
            value={codeExample}
            onChange={(e) => setCodeExample(e.target.value)}
            maxLength={LESSON_LIMITS.codeExample}
            spellCheck={false}
          />
        </label>
        <fieldset className="lesson-problems">
          <legend>Desafios da aula</legend>
          {classProblems.length ? (
            classProblems.map((p) => {
              const checked = problemIds.includes(p.id);
              return (
                <label key={p.id} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={!checked && problemIds.length >= LESSON_LIMITS.problems}
                    onChange={() =>
                      setProblemIds((ids) =>
                        checked ? ids.filter((id) => id !== p.id) : [...ids, p.id],
                      )
                    }
                  />
                  {p.title}
                  {p.status && STATUS_LABEL[p.status] && (
                    <span className="badge neutral">{STATUS_LABEL[p.status]}</span>
                  )}
                </label>
              );
            })
          ) : (
            <p className="helper">Esta turma ainda não tem desafios. Crie um em Suas questões.</p>
          )}
          <p className="helper">Alunos só veem os desafios publicados.</p>
        </fieldset>
        <label>
          Laboratório visual
          <select value={labId} onChange={(e) => setLabId(e.target.value)}>
            <option value="">Nenhum</option>
            {labs
              .filter((lab) => !lab.classroomId || lab.classroomId === classroomId)
              .map((lab) => (
                <option key={lab.id} value={lab.id}>
                  {lab.title}
                </option>
              ))}
          </select>
        </label>
        <fieldset className="lesson-materials">
          <legend>Materiais de apoio</legend>
          {materials.map((m, i) => (
            <div className="material-row" key={i}>
              <input
                aria-label={`Nome do material ${i + 1}`}
                placeholder="Ex.: Slides da aula"
                value={m.label}
                maxLength={LESSON_LIMITS.materialLabel}
                onChange={(e) => setMaterial(i, { label: e.target.value })}
              />
              <input
                aria-label={`Link do material ${i + 1}`}
                placeholder="https://"
                type="url"
                value={m.url}
                maxLength={LESSON_LIMITS.materialUrl}
                onChange={(e) => setMaterial(i, { url: e.target.value })}
              />
              <button
                type="button"
                className="icon-button"
                aria-label={`Remover material ${i + 1}`}
                onClick={() => setMaterials((current) => current.filter((_, k) => k !== i))}
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
          <button
            type="button"
            className="text-button"
            disabled={materials.length >= LESSON_LIMITS.materials}
            onClick={() => setMaterials((current) => [...current, { label: '', url: '' }])}
          >
            <Plus size={15} /> Adicionar material
          </button>
        </fieldset>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <button className="button primary" disabled={saving}>
          {saving ? 'Salvando…' : initial ? 'Salvar alterações' : 'Publicar aula'}
        </button>
      </form>
    </Modal>
  );
}
