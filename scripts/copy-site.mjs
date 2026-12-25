import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const output = resolve(root, 'dist');
cpSync(resolve(output, 'ocean-background.bundle.js'), resolve(root, 'ocean-background.bundle.js'));
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });

for (const file of [
  'index.html', 'announcements.html', 'auth-complete.html', 'auth-complete.js',
  '404.html', 'maintenance.html', 'maintenance.js',
  'common.js', 'motion.js', 'styles.css', 'ocean-background.bundle.js',
]) {
  cpSync(resolve(root, file), resolve(output, file));
}
for (const directory of ['admin', 'assets', 'quizzes', 'workspaces']) {
  cpSync(resolve(root, directory), resolve(output, directory), { recursive: true });
}
