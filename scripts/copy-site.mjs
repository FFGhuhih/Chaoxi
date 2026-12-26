import { cpSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const output = resolve(root, 'dist');
const bundleFiles = readdirSync(output).filter((file) => file.endsWith('.js'));
for (const file of bundleFiles) {
  cpSync(resolve(output, file), resolve(root, file));
}
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });

for (const file of [
  'index.html', 'announcements.html', 'auth-complete.html', 'auth-complete.js',
  '404.html', 'maintenance.html', 'maintenance.js',
  'common.js', 'motion.js', 'styles.css',
]) {
  cpSync(resolve(root, file), resolve(output, file));
}
for (const file of bundleFiles) {
  cpSync(resolve(root, file), resolve(output, file));
}
for (const directory of ['admin', 'assets', 'quizzes', 'workspaces']) {
  cpSync(resolve(root, directory), resolve(output, directory), { recursive: true });
}
