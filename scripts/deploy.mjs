// Publică site-ul pe GitHub Pages: build, apoi conținutul din dist/ urcat pe ramura gh-pages.
// Folosește numele și emailul din configul repo-ului (pseudonimul), nu pe cele globale.
import { execSync } from 'node:child_process';
import { rmSync, writeFileSync } from 'node:fs';

const run = (cmd, cwd) => execSync(cmd, { cwd, stdio: 'inherit' });
const get = (cmd) => execSync(cmd, { encoding: 'utf8' }).trim();

const remote = get('git remote get-url origin');
const who = `-c user.name="${get('git config user.name')}" -c user.email="${get('git config user.email')}"`;
const rev = get('git rev-parse --short HEAD');

run('npx astro build');
// mentenanța se pornește din Organizator direct pe gh-pages: starea de acolo se păstrează la publicare
run('git fetch -q origin gh-pages');
let live = null;
try {
  live = execSync('git show FETCH_HEAD:maintenance.json', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
} catch {
  // prima publicare cu fișierul: rămâne cel din public/
}
if (live) writeFileSync('dist/maintenance.json', live);
rmSync('dist/.git', { recursive: true, force: true });
run('git init -q -b gh-pages', 'dist');
run('git add -A', 'dist');
run(`git ${who} commit -q -m "Deploy ${rev}"`, 'dist');
// ramura gh-pages e doar rezultatul build-ului: se înlocuiește de fiecare dată
run(`git push -q -f ${remote} gh-pages`, 'dist');
rmSync('dist/.git', { recursive: true, force: true });
console.log('\nPublicat: https://rocketknife1.github.io/sodoberki-hub/');
