#!/usr/bin/env node
/**
 * Report-only gate: a grammar heading in a non-Latin-script locale that keeps an
 * English LABEL word where the locale has a sourced local term for it.
 *
 * The course teaches English, so the names of the structures it teaches
 * (Past Simple, Be Going To, Modal Verb, the conditionals, Passive Voice) stay in
 * Latin on purpose. What must not stay English is the vocabulary a heading uses to
 * *describe* grammar: "Nouns", "Parts of Speech", "Reported Speech". Those are
 * declared in LABELS, and the glossary must carry a `sourced-label` term for the
 * language before anything is reported — a language with no sourced term is not a
 * defect.
 *
 * This is a gate: a hit fails the build, and a gate that checks nothing must not report success: this script prints how many
 * locales and headings it read, and exits non-zero when that is zero. `--self-test`
 * feeds the detector a known-bad value and fails if it stays quiet.
 *
 * Run from anywhere: paths resolve from this file, not from the working directory.
 *
 * Known coverage gap, measured 1 Jan 2027: strings under public/data/app-i18n/**
 * that are not rule titles parsed from src/data/allGrammarRules.ts are not scanned.
 * That measurement found 84 Latin-label matches across 13 locales, every one of them
 * `canonical-english` in the glossary (the language itself uses the English term),
 * so 0 defects. Widening the scan to them would add thousands of rows and 84 declared
 * exceptions to catch nothing, which teaches people to ignore the gate. If a heading
 * starts living outside allGrammarRules.ts, extend this file instead of widening it.
 */
const fs = require('node:fs');
const path = require('node:path');
const candidates = [path.resolve(__dirname, '..'), process.cwd(), path.resolve(process.cwd(), '..')];
const root = candidates.find((c) => fs.existsSync(path.join(c, 'scripts/i18n/grammar-glossary.json')));
if (!root) {
  console.error('cannot find the repo root: no scripts/i18n/grammar-glossary.json above this file or this directory');
  process.exit(1);
}
const at = (...p) => path.join(root, ...p);

const glossary = JSON.parse(fs.readFileSync(at('scripts/i18n/grammar-glossary.json'), 'utf8'));

// English stays: the structures the course teaches.
const TEACHING = new Set([
  'presentSimple','presentContinuous','presentPerfect','presentPerfectContinuous',
  'pastSimple','pastContinuous','pastPerfect','pastPerfectContinuous',
  'futureSimple','futureContinuous','futurePerfect','futurePerfectContinuous',
  'conditional','zeroConditional','firstConditional','secondConditional','thirdConditional',
  'mixedConditionals','beGoingTo','modalVerb','passiveVoice',
]);
// Must be localized when the language has a sourced term.
const LABELS = new Set([
  'partsOfSpeech','noun','verb','adjective','adverb','pronoun','preposition',
  'article','conjunction','interjection','relativeClause','reportedSpeech',
]);
// Scripts that are not Latin: a Latin label inside one of these is a mixed heading.
const NON_LATIN = ['ar','bn','el','fa','he','hi','ja','ko','ru','th','uk','ur','vi','zh'];

const aliases = [];
for (const [id, t] of Object.entries(glossary.terms)) {
  if (!LABELS.has(id) || TEACHING.has(id)) continue;
  for (const a of [t.english, ...(t.aliases || [])]) aliases.push([a, id]);
}
aliases.sort((a, b) => b[0].length - a[0].length);
const escaped = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const matcher = new RegExp(`\\b(?:${aliases.map((a) => escaped(a[0])).join('|')})\\b`, 'gi');
const byAlias = new Map(aliases.map(([a, id]) => [a.toLowerCase(), id]));

function labelsIn(locale, value) {
  if (typeof value !== 'string') return [];
  const bad = [];
  for (const m of value.matchAll(matcher)) {
    const id = byAlias.get(m[0].toLowerCase());
    const loc = glossary.terms[id]?.locales?.[locale];
    if (loc?.status === 'sourced-label') bad.push(`${m[0]} -> ${loc.term}`);
  }
  return bad;
}

// Only rule titles are headings. The rest of the file is explanation text, where an
// English pattern formula ("noun + who/which/that + verb") is the thing being taught.
const tsPath = at('src/data/allGrammarRules.ts');
const titles = new Set();
if (fs.existsSync(tsPath)) {
  const ts = fs.readFileSync(tsPath, 'utf8');
  for (const m of ts.matchAll(/titleAr:\s*'([^']*)'/g)) titles.add(m[1]);
}

if (process.argv.includes('--self-test')) {
  const probe = labelsIn('ru', 'Указательные формы и множественное число Nouns');
  const clean = labelsIn('ru', 'Указательные местоимения и множественное число существительных');
  const ok = probe.length > 0 && clean.length === 0 && titles.size > 0;
  console.log(`self-test: injected value flagged ${probe.length}, clean value flagged ${clean.length}, titles found ${titles.size} -> ${ok ? 'PASS' : 'FAIL'}`);
  process.exit(ok ? 0 : 1);
}

const hits = [];
const perLocale = {};
let localesScanned = 0;
let headingsChecked = 0;

for (const locale of NON_LATIN) {
  const appPath = at('public/data/app-i18n/allGrammarRules', `${locale}.json`);
  const uiPath = at('src/i18n/locales', `${locale}.json`);
  let scannedHere = false;
  if (fs.existsSync(appPath)) {
    scannedHere = true;
    for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(appPath, 'utf8')))) {
      if (!titles.has(k)) continue;
      headingsChecked++;
      const bad = labelsIn(locale, v);
      if (bad.length) { hits.push({ locale, where: 'academy', key: k, value: v, bad }); perLocale[locale] = (perLocale[locale] || 0) + 1; }
    }
  }
  if (fs.existsSync(uiPath)) {
    scannedHere = true;
    for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(uiPath, 'utf8')))) {
      if (!k.startsWith('grammar.item.') && !k.startsWith('header.quickLesson.')) continue;
      headingsChecked++;
      const bad = labelsIn(locale, v);
      if (bad.length) { hits.push({ locale, where: 'ui', key: k, value: v, bad }); perLocale[locale] = (perLocale[locale] || 0) + 1; }
    }
  }
  if (scannedHere) localesScanned++;
}

const summary = Object.entries(perLocale).sort((a, b) => b[1] - a[1]).map(([l, n]) => `${l} ${n}`).join(' · ');
console.log(`Heading Latin labels: ${hits.length} hit(s) in ${localesScanned} locale(s) scanned, ${headingsChecked} heading(s) checked${summary ? ` (${summary})` : ''}`);
if (process.argv.includes('--verbose')) {
  for (const h of hits) console.log(`${h.locale} | ${h.where} | ${h.key} | ${h.value} | ${h.bad.join(', ')}`);
}
if (localesScanned === 0 || headingsChecked === 0 || titles.size === 0) {
  console.error(`gate checked nothing: ${localesScanned} locale(s), ${headingsChecked} heading(s), ${titles.size} title(s) parsed. Run it inside the repo; an empty run is a failure, not a pass.`);
  process.exit(1);
}
// A hit is now a failure: main is at zero, so any new mixed heading is a
// regression rather than known debt.
if (hits.length) process.exit(1);
