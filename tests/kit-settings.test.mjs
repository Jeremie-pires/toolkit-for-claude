// Tests for the shared user settings in global/settings.base.json. Run: node --test
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const base = JSON.parse(fs.readFileSync(path.join(here, '..', 'global', 'settings.base.json'), 'utf8'));

test('the impeccable marketplace is known and auto-updates', () => {
  const marketplace = base.extraKnownMarketplaces.impeccable;
  assert.equal(marketplace.source.url, 'https://github.com/pbakaus/impeccable.git');
  assert.equal(marketplace.autoUpdate, true);
});

test('impeccable stays off at user scope, so its hooks run only in projects that enable it', () => {
  assert.equal(base.enabledPlugins['impeccable@impeccable'], false);
});

test('the superseded frontend-design plugin is disabled', () => {
  assert.equal(base.enabledPlugins['frontend-design@claude-plugins-official'], false);
});
