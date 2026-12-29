#!/usr/bin/env node
/**
 * Fails on English copy written directly into JSX instead of coming from a locale key.
 *
 * A hardcoded badge ("IMMERSIVE LIVING SIMULATOR • …") renders in English in every
 * locale, and no key-parity or identical-value gate can see it: the string never
 * passes through the locale files. This gate reads the components themselves.
 *
 * Two shapes count as copy:
 *   - ALL-CAPS runs of two or more words, or four or more letters
 *   - a run of three or more capitalised words (a sentence)
 *
 * Text inside {…}, string literals, comments, code and className attributes is not
 * copy. Existing sites are listed in scripts/i18n-hardcoded-baseline.json, which may
 * only shrink: a listed site that is gone fails until the entry is removed.
 *
 * Limit: covers JSX text nodes only; strings inside data arrays and object literals
 * are reviewed by hand, because flagging every literal would bury the real hits.
 *
 * Usage: node scripts/check-hardcoded-jsx.cjs [--update]
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const BASELINE = path.join(__dirname, 'i18n-hardcoded-baseline.json');
const update = process.argv.includes('--update');

// Proper nouns and unit codes that are correct as-is. Add a file+text pair only when
// the text is a name, not copy.
const ALLOW = new Set([
  'src/views/GrammarLessonPage.tsx|PAST',
  'src/views/GrammarLessonPage.tsx|FUTURE',
  'src/components/vocabulary/AdminVocabularyModal.tsx|CEFR',
  'src/views/PronunciationAcademyPage.tsx|British Council Sounds Right',
  // Film titles shown as examples on the dashboard, not copy.
  'src/views/DashboardPage.tsx|The Dark Knight',
]);

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules') continue;
      out.push(...walk(p));
    } else if (/\.(tsx|jsx)$/.test(entry.name) && !/\.test\./.test(entry.name)) {
      out.push(p);
    }
  }
  return out;
}

// Blank out everything that is not rendered JSX text: comments, string literals and
// template literals. Braces are handled per candidate below.
function strip(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/\/\/[^\n]*/g, ' ')
    .replace(/'(?:[^'\\\n]|\\.)*'/g, "''")
    .replace(/"(?:[^"\\\n]|\\.)*"/g, '""')
    .replace(/`(?:[^`\\]|\\.)*`/g, '``');
}

// A text node ends at the next tag or at the start of an expression, so `>TEXT{` is
// copy too: "HENGLISH ACADEMY • {appText ? … }" renders the English lead in every locale.
// The whole node is captured, then searched for a copy-shaped run inside it, so a node
// that mixes Arabic and an English lead is caught as well.
const NODE = />([^<>{}]{3,})(?:<|\{)/g;
const CAPS_RUN = /(?<![A-Za-z0-9])(?:[A-Z][A-Z0-9&/+.'’\-]*\s+){1,}[A-Z][A-Z0-9&/+.'’\-]*/g;
const SENTENCE_RUN = /(?<![A-Za-z])(?:[A-Z][a-z]+\s+){2,}[A-Z][a-z]+/g;

function isCapsCopy(text) {
  const letters = text.replace(/[^A-Za-z]/g, '');
  if (letters.length < 4) return false;
  if (text.split(/\s+/).length >= 2) return true;
  return letters.length >= 4 && text === text.toUpperCase() && /^[A-Z]{4,}$/.test(text.trim());
}

function scan() {
  const hits = [];
  for (const file of walk(SRC)) {
    const rel = path.relative(ROOT, file).split(path.sep).join('/');
    const raw = fs.readFileSync(file, 'utf8');
    const code = strip(raw);
    NODE.lastIndex = 0;
    let m;
    while ((m = NODE.exec(code))) {
      const node = m[1];
      const line = code.slice(0, m.index).split('\n').length;
      const seen = new Set();
      for (const re of [CAPS_RUN, SENTENCE_RUN]) {
        re.lastIndex = 0;
        let r;
        while ((r = re.exec(node))) {
          const text = r[0].trim().replace(/[•·]+$/, '').trim();
          if (!text || seen.has(text)) continue;
          seen.add(text);
          if (!isCapsCopy(text) && text.split(/\s+/).length < 3) continue;
          if (ALLOW.has(`${rel}|${text}`)) continue;
          hits.push({ file: rel, line, kind: re === CAPS_RUN ? 'caps' : 'sentence', text });
        }
      }
    }
  }
  return hits;
}

const hits = scan();
const key = (h) => `${h.file}:${h.line}|${h.kind}|${h.text}`;
const previous = fs.existsSync(BASELINE) ? JSON.parse(fs.readFileSync(BASELINE, 'utf8')) : [];
const known = new Set(previous);

if (update) {
  fs.writeFileSync(BASELINE, JSON.stringify(hits.map(key).sort(), null, 2) + '\n');
  console.log(`Hardcoded JSX copy: baseline written with ${hits.length} site(s)`);
  process.exit(0);
}

const added = hits.filter((h) => !known.has(key(h)));
const gone = previous.filter((k) => !hits.some((h) => key(h) === k));
let fail = false;
if (added.length) {
  fail = true;
  for (const h of added.slice(0, 20)) console.log(`FAIL hardcoded ${h.file}:${h.line} ${h.kind}: ${h.text}`);
  if (added.length > 20) console.log(`FAIL hardcoded: ${added.length - 20} more site(s) not shown`);
}
if (gone.length) {
  fail = true;
  for (const k of gone.slice(0, 10)) console.log(`FAIL baseline: ${k} is fixed or gone (remove it from scripts/i18n-hardcoded-baseline.json)`);
}
console.log(`Hardcoded JSX copy: ${hits.length} site(s) outstanding (baseline ${previous.length})`);
process.exit(fail ? 1 : 0);
