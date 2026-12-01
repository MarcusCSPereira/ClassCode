import { useState } from 'react';
import { modules } from '../lib/catalog';
import type { NewLesson } from '../data/repository';
import type { Classroom } from '../lib/types';
import Modal from '../components/Modal';

export default function CreateLessonModal({
  classes,
  onSave,
  onClose,
}: {
  classes: Classroom[];
  onSave: (lesson: NewLesson) => Promise<string | null>;
  onClose: () => void;
}) {
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  return (
    <Modal title="Nova aula" onClose={onClose}>
      <form
        className="form-stack"
        onSubmit={async (event) => {
          event.preventDefault();
          if (saving) return;
          const data = new FormData(event.currentTarget);
          const get = (key: string) => String(data.get(key) ?? '').trim();
          const lesson = {
            title: get('title'),
            classroomId: get('classroom'),
            moduleId: get('module'),
            content: get('content'),
          };
          if (!lesson.title || !lesson.content) {
            setError('Preencha o título e o conteúdo da aula.');
            return;
          }
          setError('');
          setSaving(true);
          try {
            const failure = await onSave(lesson);
            if (failure) setError(failure);
          } finally {
            setSaving(false);
          }
        }}
      >
        <p className="helper">
          A aula ficará disponível em Minhas turmas para os alunos matriculados.
        </p>
        <label>
          Título da aula
          <input name="title" required maxLength={100} />
        </label>
        <div className="form-grid">
          <label>
            Turma
            <select name="classroom" required>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Tópico
            <select name="module" required>
              {modules.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Conteúdo da aula
          <textarea name="content" rows={7} required maxLength={10000} />
        </label>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <button className="button primary" disabled={saving}>
          {saving ? 'Publicando…' : 'Publicar aula'}
        </button>
      </form>
    </Modal>
  );
}
