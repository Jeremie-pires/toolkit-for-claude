// Enforces the ci-pipeline skill's own rules on its templates (docs/specs/SPEC-ci-pipeline.md). Run: node --test
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = path.join(here, '..', 'plugins', 'toolkit', 'skills', 'ci-pipeline', 'templates');
const workflows = ['ci.yml', 'image.yml', 'security-scan.yml', 'release.yml', 'deploy.yml'];
const publishing = ['release.yml', 'deploy.yml'];

function read(name) {
  return fs.readFileSync(path.join(dir, name), 'utf8');
}

// Lines that are not comments, so a rule quoted in a comment does not count as code
function code(text) {
  return text.split('\n').filter((line) => !line.trimStart().startsWith('#'));
}

test('every template the skill names exists', () => {
  for (const name of [...workflows, 'dependabot.yml', 'Dockerfile', 'dockerignore', 'trivyignore']) {
    assert.ok(fs.existsSync(path.join(dir, name)), name);
  }
  assert.ok(fs.existsSync(path.join(dir, '..', 'SKILL.md')), 'SKILL.md');
});

test('every action is pinned to a full commit SHA with a version comment', () => {
  for (const name of workflows) {
    const uses = code(read(name)).filter((line) => /^\s*(-\s*)?uses:/.test(line));
    assert.ok(uses.length > 0, `${name} uses no action`);
    for (const line of uses) {
      assert.match(line, /uses:\s*[\w.-]+\/[\w./-]+@[0-9a-f]{40}\s+#\s*v\d/, `${name}: ${line.trim()}`);
    }
  }
});

test('every workflow sets a top-level permissions block', () => {
  for (const name of workflows) assert.match(read(name), /^permissions:/m, name);
});

test('no workflow runs on pull_request_target', () => {
  for (const name of workflows) {
    assert.ok(!code(read(name)).some((line) => line.includes('pull_request_target')), name);
  }
});

test('every checkout drops its credentials', () => {
  for (const name of workflows) {
    const text = read(name);
    const checkouts = (text.match(/uses:\s*actions\/checkout@/g) ?? []).length;
    const dropped = (text.match(/persist-credentials:\s*false/g) ?? []).length;
    assert.equal(dropped, checkouts, `${name}: ${checkouts} checkouts, ${dropped} without credentials`);
  }
});

test('publishing workflows are never cancelled mid-run', () => {
  for (const name of publishing) {
    const text = read(name);
    assert.match(text, /cancel-in-progress:\s*false/, name);
    assert.doesNotMatch(text, /cancel-in-progress:\s*true/, name);
  }
});

test('nothing deploys or scans the latest tag', () => {
  for (const name of workflows) {
    assert.ok(!code(read(name)).some((line) => /:latest\b/.test(line)), name);
  }
});

test('the CI gate checks the result of every job it needs', () => {
  const text = read('ci.yml');
  const needs = text.match(/ci-gate:[\s\S]*?needs:\s*\[([^\]]+)\]/);
  assert.ok(needs, 'ci-gate has no needs list');
  assert.match(text, /ci-gate:[\s\S]*?if:\s*always\(\)/, 'ci-gate must run when a job fails');
  for (const job of needs[1].split(',').map((s) => s.trim())) {
    assert.match(text, new RegExp(`needs\\.${job}\\.result`), `ci-gate does not check ${job}`);
  }
});

test('the image runs as a non-root user', () => {
  const users = code(read('Dockerfile')).filter((line) => /^\s*USER\s/.test(line));
  assert.ok(users.length > 0, 'no USER instruction');
  assert.doesNotMatch(users.at(-1), /USER\s+(root|0)(\s|:|$)/);
});
