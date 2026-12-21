import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const cwd = fileURLToPath(root);
const require = createRequire(import.meta.url);
const revision = execFileSync('git', ['rev-parse', 'HEAD'], { cwd, encoding: 'utf8' }).trim();

console.log(`Building Firebase Hosting from ${revision}`);
execFileSync(process.execPath, [require.resolve('next/dist/bin/next'), 'build'], {
  cwd,
  env: { ...process.env, NEXT_PUBLIC_BASE_PATH: '', WAROX_BUILD_REVISION: revision },
  stdio: 'inherit',
});

const home = readFileSync(new URL('out/index.html', root), 'utf8');
const rootAssets = [...home.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)];
if (
  !home.includes(`name="warox-build-revision" content="${revision}"`) ||
  !rootAssets.length ||
  rootAssets.some(([, asset]) => !existsSync(new URL(`out${asset}`, root)))
) {
  throw new Error('Firebase Hosting export is missing its revision or root assets.');
}
