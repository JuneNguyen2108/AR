// Vitest breaks when Windows reports the folder as "c:\" instead of "C:\" (as VS Code terminals do).
import { spawnSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { join } from 'node:path';

const cwd = realpathSync.native(process.cwd()).replace(/^[a-z]:/, (d) => d.toUpperCase());
const args = process.argv.slice(2);
const run = spawnSync(process.execPath, [join(cwd, 'node_modules/vitest/vitest.mjs'), ...(args.length ? args : ['run'])],
  { cwd, stdio: 'inherit' });
process.exit(run.status ?? 1);
