// Publică site-ul pe GitHub Pages: build, apoi conținutul din dist/ urcat pe ramura gh-pages.
// Merge de pe PC (`npm run deploy`) și din GitHub Actions (.github/workflows/deploy.yml, după fiecare salvare
// din editorul de pe pagină). Folosește numele și emailul din configul repo-ului (pseudonimul), nu pe cele globale.
//
// Mentenanța se pornește din Organizator (și din editor) direct pe gh-pages: starea de acolo se păstrează la
// fiecare publicare. Push-ul e „force-with-lease” pe commit-ul citit: dacă gh-pages s-a schimbat între timp
// (cineva a pornit mentenanța chiar atunci), se reia de la citire, ca starea nouă să nu se piardă.
import { execSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';

const run = (cmd, cwd) => execSync(cmd, { cwd, stdio: 'inherit' });
const get = (cmd, cwd) => execSync(cmd, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

// în GitHub Actions: tokenul job-ului (repo-ul din dist/ nu are credențialele checkout-ului)
const ci = process.env.GITHUB_ACTIONS === 'true' && process.env.GITHUB_TOKEN && process.env.GITHUB_REPOSITORY;
const remote = ci ? `https://x-access-token:${process.env.GITHUB_TOKEN}@github.com/${process.env.GITHUB_REPOSITORY}.git` : get('git remote get-url origin');
const who = `-c user.name="${get('git config user.name')}" -c user.email="${get('git config user.email')}"`;
const rev = get('git rev-parse --short HEAD');

run('npx astro build');
const fallback = readFileSync('dist/maintenance.json', 'utf8');

for (let attempt = 1; ; attempt++) {
  // starea de acum de pe gh-pages
  let base = '';
  let live = null;
  try {
    run(`git fetch -q ${ci ? remote : 'origin'} gh-pages`);
    base = get('git rev-parse FETCH_HEAD');
    live = get('git show FETCH_HEAD:maintenance.json');
  } catch {
    // prima publicare (sau fișierul încă lipsește): rămâne cel din public/
  }
  writeFileSync('dist/maintenance.json', live ? `${live}\n` : fallback);

  rmSync('dist/.git', { recursive: true, force: true });
  run('git init -q -b gh-pages', 'dist');
  run('git add -A', 'dist');
  run(`git ${who} commit -q -m "Deploy ${rev}"`, 'dist');
  try {
    // ramura gh-pages e doar rezultatul build-ului: se înlocuiește, dar numai dacă e tot cea citită mai sus
    run(`git push -q --force-with-lease=gh-pages:${base} ${remote} gh-pages`, 'dist');
    break;
  } catch (e) {
    if (attempt >= 3) throw e;
    console.log(`gh-pages s-a schimbat între timp, reiau (${attempt})`);
  } finally {
    rmSync('dist/.git', { recursive: true, force: true });
  }
}
console.log('\nPublicat: https://rocketknife1.github.io/sodoberki-hub/');
