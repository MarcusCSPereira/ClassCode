/** Local Supabase containers + ClassCode web container. Never links to a hosted project. */
import { spawn, execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const cli = path.join(root, 'node_modules', 'supabase', 'dist', 'supabase.js');
const action = process.argv[2] || 'up';
const redact = (value) =>
  value
    .replace(/("[^"]*(?:KEY|SECRET|TOKEN|PASSWORD)[^"]*"\s*:\s*")[^"]*"/gi, '$1[oculto]"')
    .replace(/eyJ[A-Za-z0-9_-]*\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g, '[chave local]')
    .replace(/sb_(?:secret|publishable)_[A-Za-z0-9_-]+/g, '[chave local]')
    .replace(/(postgres(?:ql)?:\/\/[^:]+:)[^@\s]+@/g, '$1[senha]@');

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: root,
      env: process.env,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    for (const stream of [child.stdout, child.stderr]) {
      let pending = '';
      stream.setEncoding('utf8');
      stream.on('data', (chunk) => {
        pending += chunk;
        const lines = pending.split(/\r?\n/);
        pending = lines.pop();
        for (const line of lines) console.log(redact(line));
      });
      stream.on('end', () => {
        if (pending) console.log(redact(pending));
      });
    }
    child.on('error', reject);
    child.on('exit', (code) =>
      code === 0
        ? resolve()
        : reject(new Error(`${path.basename(command)} encerrou com código ${code}.`)),
    );
  });
}

function localStatus() {
  return JSON.parse(
    execFileSync(process.execPath, [cli, 'status', '--output', 'json'], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }),
  );
}

try {
  if (action === 'up') {
    await run(process.execPath, [cli, 'start']);
    // CLI v3 targets the local database by default; never pass --remote here.
    await run(process.execPath, [cli, 'migration', 'up']);
    const status = localStatus();
    const apiUrl = status.API_URL;
    const key = status.PUBLISHABLE_KEY || status.ANON_KEY;
    if (!apiUrl || !key || !['127.0.0.1', 'localhost'].includes(new URL(apiUrl).hostname))
      throw new Error('O Supabase local não retornou endereço e chave publicável válidos.');
    writeFileSync(
      path.join(root, '.env.docker.local'),
      [
        'VITE_DATA_MODE=remote',
        `VITE_SUPABASE_URL=${apiUrl}`,
        `VITE_SUPABASE_PUBLISHABLE_KEY=${key}`,
        `VITE_JUDGE_URL=${apiUrl}/functions/v1/judge-submit`,
        '',
      ].join('\n'),
      { mode: 0o600 },
    );
    await run('docker', ['compose', 'up', '--build', '--detach', '--wait']);
    console.log('ClassCode: http://127.0.0.1:5173');
    console.log('Studio: http://127.0.0.1:54323 | E-mails locais: http://127.0.0.1:54324');
  } else if (action === 'down') {
    await run('docker', ['compose', 'stop']);
    await run(process.execPath, [cli, 'stop']);
    console.log('Ambiente parado; dados mantidos nos volumes locais.');
  } else if (action === 'status') {
    const status = localStatus();
    console.log(
      JSON.stringify(
        {
          app: 'http://127.0.0.1:5173',
          api: status.API_URL,
          studio: status.STUDIO_URL,
          email: status.MAILPIT_URL || status.INBUCKET_URL,
        },
        null,
        2,
      ),
    );
    await run('docker', ['compose', 'ps']);
  } else {
    throw new Error('Use up, down ou status.');
  }
} catch (error) {
  console.error(redact(error instanceof Error ? error.message : String(error)));
  process.exitCode = 1;
}
