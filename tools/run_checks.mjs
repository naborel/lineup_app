// Runs every browser check (tools/check*.mjs) one after another; a file that fails is run once more, since a few
// checks time animations and a busy machine can miss one. Exits non-zero if any file fails twice, which stops a
// deploy. Needs Lineup.html and site/ built first: python3 app.py --no-open --site
//   node tools/run_checks.mjs [check3 check16 ...]   (default: all of them)
import { spawnSync } from 'child_process';
import fs from 'fs';
const all = fs.readdirSync('tools').filter(f => /^check\d*\.mjs$/.test(f)).sort((a, b) => (+a.match(/\d+/)?.[0] || 1) - (+b.match(/\d+/)?.[0] || 1));
const pick = process.argv.slice(2).map(a => a.replace(/\.mjs$/, '') + '.mjs');
const files = pick.length ? all.filter(f => pick.includes(f)) : all;
const results = [];
for (const f of files) {
  let run, tries = 0;
  do {
    tries++;
    const t0 = Date.now();
    run = spawnSync(process.execPath, [`tools/${f}`], { encoding: 'utf8', timeout: 15 * 60 * 1000 });
    const out = (run.stdout || '') + (run.stderr || '');
    const okN = (out.match(/^ok /gm) || []).length, failN = (out.match(/^FAIL/gm) || []).length;
    const passed = run.status === 0;
    console.log(`${passed ? 'pass' : 'FAIL'}  ${f.padEnd(14)} ${okN} ok, ${failN} failed  (${Math.round((Date.now() - t0) / 1000)}s${tries > 1 ? ', second try' : ''})`);
    if (!passed) console.log(out.split('\n').filter(l => /^FAIL|PAGEERROR|CONSOLE|Error/.test(l)).slice(0, 8).map(l => '      ' + l.slice(0, 300)).join('\n'));
  } while (run.status !== 0 && tries < 2);
  results.push({ f, passed: run.status === 0, tries });
}
const failed = results.filter(r => !r.passed);
const flaky = results.filter(r => r.passed && r.tries > 1);
console.log(`\n${results.length - failed.length} of ${results.length} check files pass${flaky.length ? ` (${flaky.map(r => r.f).join(', ')} on a second try)` : ''}.`);
process.exit(failed.length ? 1 : 0);
