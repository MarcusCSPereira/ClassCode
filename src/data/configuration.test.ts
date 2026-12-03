import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

it('rejeita o endereço S3 do Storage como URL da API do Supabase', async () => {
  vi.stubEnv('VITE_DATA_MODE', 'remote');
  vi.stubEnv('VITE_SUPABASE_URL', 'http://127.0.0.1:54321/storage/v1/s3');
  vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test');

  const { dataConfigurationError, supabase } = await import('./index');

  expect(dataConfigurationError).toContain('Use a URL base da API do projeto');
  expect(supabase).toBeNull();
});
