#!/usr/bin/env node
// SessionStart hook: in a front-end project that has not decided about the impeccable plugin,
// asks Claude to offer enabling it. It never installs or runs anything itself.
// User scope is not read: the kit owns that entry and bootstrap resets it to false on every sync.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const PLUGIN = 'impeccable@impeccable';
const SOURCES = new Set(['startup', 'clear']);
const FRONT_PACKAGES = ['react', 'vue', 'svelte', 'astro', 'next', 'nuxt', 'vite', 'tailwindcss', '@angular/core', 'solid-js'];
const HTML_ENTRIES = ['index.html', 'src/index.html', 'public/index.html'];
const PROJECT_SETTINGS = ['.claude/settings.local.json', '.claude/settings.json'];

function readJson(file) {
  try {
    // Windows editors and PowerShell 5 often write a UTF-8 BOM, which JSON.parse rejects
    const text = fs.readFileSync(file, 'utf8');
    return JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);
  } catch {
    return null;
  }
}

function isFrontEnd(projectDir) {
  const pkg = readJson(path.join(projectDir, 'package.json'));
  const deps = { ...pkg?.dependencies, ...pkg?.devDependencies };
  if (FRONT_PACKAGES.some((name) => Object.hasOwn(deps, name))) return true;
  return HTML_ENTRIES.some((entry) => fs.existsSync(path.join(projectDir, entry)));
}

// The project decided once either settings file sets the plugin, to true or false
function decided(projectDir) {
  return PROJECT_SETTINGS.some((file) => typeof readJson(path.join(projectDir, file))?.enabledPlugins?.[PLUGIN] === 'boolean');
}

// Returns the context to inject, or null when there is nothing to say
export function buildContext(input, projectDir) {
  if (!SOURCES.has(input?.source)) return null;
  if (!isFrontEnd(projectDir) || decided(projectDir)) return null;
  return [
    `This project has a front end and the ${PLUGIN} design plugin is not enabled for it.`,
    'When the work touches UI or visual design, ask the user once whether to enable it.',
    `If they agree, they run \`claude plugin install ${PLUGIN} --scope project\` themselves, then \`/reload-plugins\`; do not run it for them.`,
    `If they decline, suggest \`"enabledPlugins": {"${PLUGIN}": false}\` in \`.claude/settings.local.json\` so this is not asked again.`,
    'Do not raise it for work unrelated to the front end.',
  ].join('\n');
}

function readStdin() {
  try {
    return JSON.parse(fs.readFileSync(0, 'utf8'));
  } catch {
    return {};
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const input = readStdin();
  const projectDir = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  const context = buildContext(input, projectDir);
  if (context) {
    process.stdout.write(JSON.stringify({
      hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: context },
    }));
  }
}
