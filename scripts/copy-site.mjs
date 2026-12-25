import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const output = resolve(root, 'dist');
cpSync(resolve(output, 'test-mode-ocean.bundle.js'), resolve(root, 'test-mode-ocean.bundle.js'));
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });

for (const file of [
  'index.html', 'announcements.html', 'auth-complete.html', 'auth-complete.js',
  'common.js', 'motion.js', 'styles.css', 'test-mode-ocean.bundle.js',
]) {
  cpSync(resolve(root, file), resolve(output, file));
}
for (const directory of ['admin', 'assets', 'quizzes', 'workspaces']) {
  cpSync(resolve(root, directory), resolve(output, directory), { recursive: true });
}
