// Builds, then checks everything. Prints one line per part, and details only for what is wrong.
//   npm run check         everything (about a minute)
//   npm run quick         no browser (a few seconds)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ESLint } from 'eslint';
import { build, bundles, DEV } from './build.mjs';
import { content } from './test/content.mjs';
import { rules } from './test/rules.mjs';

const quick = process.argv.includes('quick');
let bad = 0;
const say = (name, problems, note = '') => {
  bad += problems.length;
  console.log(`${problems.length ? 'BAD ' : 'ok  '} ${name} ${note}`);
  for (const p of problems.slice(0, 25)) console.log('     ' + p);
};

say('build', [], JSON.stringify(build()));

// Every name in every file, seen together, because the files share names
const all = Object.values(bundles()).join('\n');
const lint = new ESLint({
  overrideConfigFile: true,
  overrideConfig: {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'script',
      globals: Object.fromEntries(
        'window document localStorage navigator matchMedia addEventListener innerWidth innerHeight getComputedStyle requestAnimationFrame cancelAnimationFrame setTimeout clearTimeout setInterval clearInterval performance console Image Audio TextEncoder TextDecoder Response Blob CompressionStream DecompressionStream btoa atob AudioContext OfflineAudioContext Path2D devicePixelRatio URL location fetch module'
          .split(' ')
          .map(k => [k, 'readonly']),
      ),
    },
    rules: {
      'no-undef': 2,
      'no-unused-vars': [2, { args: 'none', caughtErrors: 'none' }],
      'no-dupe-keys': 2,
      'no-redeclare': 2,
      'no-const-assign': 2,
      'no-unreachable': 2,
      'no-self-assign': 2,
      'no-cond-assign': 2,
      'use-isnan': 2,
      'valid-typeof': 2,
      'no-dupe-else-if': 2,
      'no-fallthrough': 2,
    },
  },
});
const lines = all.split('\n');
say(
  'names',
  (await lint.lintText(all))[0].messages.map(m => `${m.message}  ->  ${(lines[m.line - 1] || '').trim().slice(0, 90)}`),
);
say('content', ...content());
say('rules', ...(await rules()));

if (!quick) {
  let out = '';
  try {
    out = execFileSync('python3', [path.join(DEV, 'test/browser.py')], { encoding: 'utf8', timeout: 400000 });
  } catch (e) {
    out = (e.stdout || '') + '\nFAIL browser: ' + (e.stderr || e.message).trim().split('\n').slice(-4).join(' | ');
  }
  const l = out.trim().split('\n');
  say(
    'browser',
    l.filter(x => x.startsWith('FAIL')),
    l.filter(x => x.startsWith('ok')).length + ' checks',
  );
}
fs.mkdirSync(path.join(DEV, 'out'), { recursive: true });
process.exit(bad ? 1 : 0);
