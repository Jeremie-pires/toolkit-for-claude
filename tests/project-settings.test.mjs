// Tests for the committed project settings in .claude/settings.json. Run: node --test
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const file = path.join(here, '..', '.claude', 'settings.json');
const testCommands = [
  'Bash(node --test)',
  'Bash(powershell -NoProfile -File tests/review-guard.tests.ps1)',
  'Bash(powershell -NoProfile -File tests/bootstrap-checks.tests.ps1)',
];

function settings() {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

test('project settings allow exactly the kit test commands', () => {
  assert.deepEqual(settings().permissions.allow, testCommands);
});

test('project allow rules have no wildcard', () => {
  for (const rule of settings().permissions.allow) assert.doesNotMatch(rule, /\*/, rule);
});

test('project settings hold only permissions', () => {
  assert.deepEqual(Object.keys(settings()), ['permissions']);
  assert.deepEqual(Object.keys(settings().permissions), ['allow']);
});
