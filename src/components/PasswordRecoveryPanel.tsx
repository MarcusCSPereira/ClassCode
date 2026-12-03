import { useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';

export default function PasswordRecoveryPanel({
  client,
  onComplete,
}: {
  client: SupabaseClient;
  onComplete: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function reset(form: HTMLFormElement) {
    const data = new FormData(form);
    const password = String(data.get('password') ?? '');
    if (password !== data.get('confirmation')) {
      setMessage('As senhas precisam ser iguais.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      const { error } = await client.auth.updateUser({ password });
      if (error) setMessage(error.message);
      else onComplete();
    } catch {
      setMessage('Não foi possível atualizar a senha. Tente novamente.');
    } finally {
      setBusy(false);
    }
  }

  async function cancel() {
    setBusy(true);
    try {
      const { error } = await client.auth.signOut({ scope: 'local' });
      if (error) setMessage(error.message);
    } catch {
      setMessage('Não foi possível voltar ao login. Tente novamente.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-card card">
        <h1>Definir nova senha</h1>
        <p>Use pelo menos oito caracteres.</p>
        <form
          className="form-stack"
          onSubmit={(event) => {
            event.preventDefault();
            void reset(event.currentTarget);
          }}
        >
          <label>
            Nova senha
            <input
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
            />
          </label>
          <label>
            Confirmar nova senha
            <input
              name="confirmation"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
            />
          </label>
          {message && (
            <p role="alert" className="error">
              {message}
            </p>
          )}
          <button className="button primary" disabled={busy}>
            {busy ? 'Aguarde…' : 'Salvar nova senha'}
          </button>
          <button
            className="text-button"
            type="button"
            disabled={busy}
            onClick={() => void cancel()}
          >
            Voltar ao login
          </button>
        </form>
      </section>
    </main>
  );
}
