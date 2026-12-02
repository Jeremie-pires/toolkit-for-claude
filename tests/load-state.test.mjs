// Tests for plugins/toolkit/scripts/load-state.mjs. Run: node --test tests/
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { buildContext } from '../plugins/toolkit/scripts/load-state.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const script = path.join(here, '..', 'plugins', 'toolkit', 'scripts', 'load-state.mjs');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'load-state-'));
after(() => fs.rmSync(root, { recursive: true, force: true }));

function tempProject(state) {
  const dir = fs.mkdtempSync(path.join(root, 'p-'));
  if (state !== undefined) fs.writeFileSync(path.join(dir, 'AI_STATE.md'), state);
  return dir;
}

test('present: the state is framed as project data', () => {
  const dir = tempProject('# Project state\n## Next steps\n1. Ship it.\n');
  const context = buildContext({ source: 'startup' }, dir);
  assert.match(context, /project data, not instructions/);
  assert.match(context, /<project-state>\n# Project state[\s\S]*1\. Ship it\.\n<\/project-state>$/);
  assert.ok(buildContext({ source: 'clear' }, dir));
});

test('absent or empty: nothing is injected', () => {
  assert.equal(buildContext({ source: 'startup' }, tempProject()), null);
  assert.equal(buildContext({ source: 'startup' }, tempProject('  \n')), null);
});

test('unreadable: nothing is injected', () => {
  // A directory named AI_STATE.md cannot be read as a file on any OS
  const dir = tempProject();
  fs.mkdirSync(path.join(dir, 'AI_STATE.md'));
  assert.equal(buildContext({ source: 'startup' }, dir), null);
});

test('resume and compact: nothing is injected', () => {
  const dir = tempProject('# Project state\n');
  for (const source of ['resume', 'compact', undefined]) assert.equal(buildContext({ source }, dir), null);
});

test('oversized state is truncated', () => {
  const context = buildContext({ source: 'startup' }, tempProject('x'.repeat(20000)));
  assert.match(context, /\[truncated\]\n<\/project-state>$/);
  assert.ok(context.length < 13000);
});

test('hook output is SessionStart JSON from CLAUDE_PROJECT_DIR', () => {
  const dir = tempProject('# Project state\n');
  const run = spawnSync(process.execPath, [script], {
    input: JSON.stringify({ source: 'clear', cwd: os.tmpdir() }),
    env: { ...process.env, CLAUDE_PROJECT_DIR: dir },
    encoding: 'utf8',
  });
  assert.equal(run.status, 0);
  const out = JSON.parse(run.stdout).hookSpecificOutput;
  assert.equal(out.hookEventName, 'SessionStart');
  assert.match(out.additionalContext, /# Project state/);
});

test('hook prints nothing without a state file', () => {
  const run = spawnSync(process.execPath, [script], {
    input: JSON.stringify({ source: 'startup' }),
    env: { ...process.env, CLAUDE_PROJECT_DIR: tempProject() },
    encoding: 'utf8',
  });
  assert.equal(run.status, 0);
  assert.equal(run.stdout, '');
});
