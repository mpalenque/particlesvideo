import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { setTimeout as delay } from 'node:timers/promises';

const require = createRequire(import.meta.url);
const treeKill = require('tree-kill');
const project = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cli = join(dirname(require.resolve('concurrently/package.json')), 'dist/bin/concurrently.js');
const alive = pid => { try { process.kill(pid, 0); return true; } catch (error) { return error.code !== 'ESRCH'; } };
const killTree = pid => new Promise(resolveKill => treeKill(pid, 'SIGKILL', () => resolveKill()));

test('show supervisor restarts failed service twice and stops owned children', { timeout: 25000 }, async t => {
  const pkg = JSON.parse(await readFile(join(project, 'package.json'), 'utf8'));
  // Run the actual npm start arguments against private npm scripts. They never
  // open a listener, MIDI port, browser, or any of the real show processes.
  const tokens = [...pkg.scripts.start.matchAll(/"([^"]*)"|(\S+)/g)].map(match => match[1] ?? match[2]);
  assert.equal(tokens.shift(), 'concurrently');
  assert.ok(!tokens.includes('-k') && !tokens.includes('--kill-others'));
  assert.equal(tokens[tokens.indexOf('--restart-tries') + 1], '-1');
  assert.equal(tokens[tokens.indexOf('--restart-after') + 1], '2000');
  const directory = await mkdtemp(join(tmpdir(), 'vis-midi-supervisor-'));
  const events = [], errors = [];
  let buffer = '', supervisor, exitInfo = null;
  const consume = chunk => {
    buffer += chunk;
    let end;
    while ((end = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, end); buffer = buffer.slice(end + 1);
      const start = line.indexOf('{"fixture":');
      if (start >= 0) {
        try { events.push(JSON.parse(line.slice(start))); } catch { errors.push(line); }
      }
    }
  };
  const waitUntil = async (predicate, message, timeout = 10000) => {
    const deadline = Date.now() + timeout;
    while (!predicate() && Date.now() < deadline) await delay(25);
    assert.ok(predicate(), `${message}; exit=${JSON.stringify(exitInfo)}; errors=${errors.join('\n')}`);
  };
  try {
    await writeFile(join(directory, 'package.json'), JSON.stringify({
      private: true, scripts: { dev: 'node service.cjs healthy', osc: 'node service.cjs crash' },
    }));
    await writeFile(join(directory, 'service.cjs'), `
const fs = require('node:fs');
const kind = process.argv[2];
const report = type => process.stdout.write(JSON.stringify({fixture:true, kind, type, pid:process.pid, at:Date.now()})+'\\n');
report('start');
const pulse = setInterval(() => report('pulse'), 50);
// Fixtures expire independently even if the test runner crashes.
setTimeout(() => process.exit(0), 15000);
if (kind === 'crash') {
  let count = 0;
  try { count = Number(fs.readFileSync('attempts.txt', 'utf8')); } catch {}
  fs.writeFileSync('attempts.txt', String(count + 1));
  if (count < 2) setTimeout(() => { report('crash'); process.exit(1); }, 150);
}
`);
    await writeFile(join(directory, 'supervisor.cjs'), `
process.argv = [process.execPath, ${JSON.stringify(cli)}, ...${JSON.stringify(tokens)}];
// Exercise the CLI's normal Ctrl+C handler. Sending an OS signal with kill()
// on Windows would forcibly terminate it, bypassing JavaScript cleanup.
process.on('message', message => {
  if (message === 'stop') process.emit('SIGINT', 'SIGINT');
});
require(${JSON.stringify(cli)});
`);
    supervisor = spawn(process.execPath, [join(directory, 'supervisor.cjs')], {
      cwd: directory, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
      env: { ...process.env, FORCE_COLOR: '0', NO_COLOR: '1' },
    });
    supervisor.stdout.setEncoding('utf8'); supervisor.stdout.on('data', consume);
    supervisor.stderr.setEncoding('utf8'); supervisor.stderr.on('data', text => errors.push(text.trim()));
    supervisor.on('error', error => errors.push(error.message));
    supervisor.on('exit', (code, signal) => { exitInfo = { code, signal }; });

    await waitUntil(() => events.filter(event => event.kind === 'crash' && event.type === 'start').length === 3,
      'failed service did not restart twice', 13000);
    const starts = events.filter(event => event.kind === 'crash' && event.type === 'start');
    const failures = events.filter(event => event.kind === 'crash' && event.type === 'crash');
    const intervals = failures.map((failure, index) => starts[index + 1].at - failure.at);
    for (const interval of intervals) {
      assert.ok(interval >= 1900 && interval < 5000, `unexpected recovery delay: ${interval} ms`);
    }
    const healthyStarts = events.filter(event => event.kind === 'healthy' && event.type === 'start');
    assert.equal(healthyStarts.length, 1, 'healthy sibling must not restart when the other fails');
    const healthyPid = healthyStarts[0].pid;
    assert.ok(alive(healthyPid));
    assert.ok(events.some(event => event.kind === 'healthy' && event.type === 'pulse' && event.at > starts[2].at - 150));

    supervisor.send('stop');
    await waitUntil(() => exitInfo !== null, 'supervisor stop handler did not finish', 7000);
    const childPids = [...new Set(events.filter(event => event.type === 'start').map(event => event.pid))];
    await waitUntil(() => childPids.every(pid => !alive(pid)), 'a fixture child survived normal supervisor shutdown', 3000);
    assert.equal(exitInfo.code, 0);
    t.diagnostic(`Restart delays: ${intervals.join(', ')} ms; healthy PID unchanged; ${childPids.length} child PIDs gone after normal SIGINT handler.`);
  } finally {
    // Kill only PIDs created and recorded by this isolated test, if necessary.
    if (supervisor?.pid && alive(supervisor.pid)) await killTree(supervisor.pid);
    for (const pid of new Set(events.map(event => event.pid))) if (alive(pid)) await killTree(pid);
    const target = resolve(directory), base = resolve(tmpdir());
    const pathFromTemp = relative(base, target);
    assert.ok(pathFromTemp && !pathFromTemp.startsWith(`..${sep}`) && !pathFromTemp.startsWith('..') && !pathFromTemp.includes(':'));
    await rm(target, { recursive: true, force: true, maxRetries: 20, retryDelay: 100 });
  }
});
