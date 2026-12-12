// Tests for plugins/toolkit/scripts/front-check.mjs. Run: node --test tests/
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { buildContext } from '../plugins/toolkit/scripts/front-check.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const script = path.join(here, '..', 'plugins', 'toolkit', 'scripts', 'front-check.mjs');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'front-check-'));
after(() => fs.rmSync(root, { recursive: true, force: true }));

// files: relative path -> content (objects are written as JSON)
function tempDir(files = {}) {
  const dir = fs.mkdtempSync(path.join(root, 'p-'));
  for (const [name, content] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.writeFileSync(path.join(dir, name), typeof content === 'string' ? content : JSON.stringify(content));
  }
  return dir;
}

const startup = { source: 'startup' };
const plugin = (value) => ({ enabledPlugins: { 'impeccable@impeccable': value } });

test('front-end project without impeccable: suggests enabling it at project scope', () => {
  const dir = tempDir({ 'package.json': { dependencies: { react: '^19.0.0' } } });
  const context = buildContext(startup, dir);
  assert.match(context, /claude plugin install impeccable@impeccable --scope project` themselves/);
  assert.match(context, /do not run it for them/);
  assert.match(context, /\/reload-plugins/);
  assert.match(context, /ask the user/i);
});

test('front-end markers: framework in devDependencies, or an index.html', () => {
  assert.ok(buildContext(startup, tempDir({ 'package.json': { devDependencies: { tailwindcss: '4.0.0' } } })));
  assert.ok(buildContext(startup, tempDir({ 'index.html': '<!doctype html>' })));
  assert.ok(buildContext(startup, tempDir({ 'src/index.html': '<!doctype html>' })));
  assert.ok(buildContext(startup, tempDir({ 'public/index.html': '<!doctype html>' })));
});

test('no front end: nothing is injected', () => {
  assert.equal(buildContext(startup, tempDir()), null);
  assert.equal(buildContext(startup, tempDir({ 'package.json': { dependencies: { express: '5.0.0' } } })), null);
});

test('the project already decided, either way: nothing is injected', () => {
  const pkg = { dependencies: { vue: '3.5.0' } };
  for (const file of ['.claude/settings.json', '.claude/settings.local.json']) {
    for (const value of [true, false]) {
      const dir = tempDir({ 'package.json': pkg, [file]: plugin(value) });
      assert.equal(buildContext(startup, dir), null, `${file} = ${value}`);
    }
  }
});

test('malformed files never throw', () => {
  const dir = tempDir({ 'package.json': '{not json', '.claude/settings.json': '{not json', 'index.html': '' });
  assert.ok(buildContext(startup, dir));
  for (const pkg of ['null', '[]', '"react"', '{"dependencies":"react","devDependencies":null}']) {
    assert.equal(buildContext(startup, tempDir({ 'package.json': pkg })), null, pkg);
  }
});

test('a UTF-8 BOM, common on Windows, does not hide the files', () => {
  const bom = String.fromCharCode(0xfeff);
  assert.ok(buildContext(startup, tempDir({ 'package.json': bom + JSON.stringify({ dependencies: { react: '19.0.0' } }) })));
  const decided = tempDir({ 'index.html': '', '.claude/settings.json': bom + JSON.stringify(plugin(false)) });
  assert.equal(buildContext(startup, decided), null);
});

test('only startup and clear', () => {
  const dir = tempDir({ 'index.html': '' });
  assert.ok(buildContext({ source: 'clear' }, dir));
  assert.equal(buildContext({ source: 'resume' }, dir), null);
  assert.equal(buildContext({ source: 'compact' }, dir), null);
});

test('hook output: JSON with additionalContext, or nothing', () => {
  const front = tempDir({ 'index.html': '' });
  const run = (dir) => spawnSync(process.execPath, [script], {
    input: JSON.stringify({ source: 'startup', cwd: dir }),
    env: { ...process.env, CLAUDE_PROJECT_DIR: dir },
    encoding: 'utf8',
  });
  const out = run(front);
  assert.equal(out.status, 0);
  const parsed = JSON.parse(out.stdout);
  assert.equal(parsed.hookSpecificOutput.hookEventName, 'SessionStart');
  assert.match(parsed.hookSpecificOutput.additionalContext, /impeccable/);
  assert.equal(run(tempDir()).stdout, '');
});
