#!/usr/bin/env node
/**
 * Report-only gate: a grammar heading in a non-Latin-script locale that keeps
 * an English LABEL word where the locale has a sourced local term for it.
 *
 * The course teaches English, so the English names of the structures it teaches
 * (Past Simple, Be Going To, Modal Verb, the conditionals, Passive Voice) stay in
 * Latin on purpose. What must not stay English is the vocabulary the heading uses
 * to *describe* grammar: "Nouns", "Parts of Speech", "Reported Speech". Those are
 * declared in LABELS below, and the glossary must carry a `sourced-label` term for
 * the language before anything is reported — a language with no sourced term is
 * not a defect.
 *
 * Fixing a hit means either a localized heading (template or heading override) or
 * a deliberate addition to LABELS' counterpart TEACHING set when the English is
 * the thing being taught.
 */
const fs = require('node:fs');
const path = require('node:path');
const root = 'public/data/app-i18n';
const glossary = JSON.parse(fs.readFileSync('scripts/i18n/grammar-glossary.json', 'utf8'));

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
// Scripts that are not Latin: a Latin word inside one of these is a mixed heading.
const NON_LATIN = new Set(['ar','bn','el','fa','he','hi','ja','ko','ru','th','uk','ur','vi','zh']);

const aliases = [];
for (const [id, t] of Object.entries(glossary.terms)) {
  if (!LABELS.has(id) || TEACHING.has(id)) continue;
  for (const a of [t.english, ...(t.aliases || [])]) aliases.push([a, id]);
}
aliases.sort((a, b) => b[0].length - a[0].length);
const escaped = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const matcher = new RegExp(`\\b(?:${aliases.map((a) => escaped(a[0])).join('|')})\\b`, 'gi');
const byAlias = new Map(aliases.map(([a, id]) => [a.toLowerCase(), id]));

const hits = [];
const perLocale = {};
let scannedTitles = 0;
const scannedLocales = new Set();
function scan(locale, where, key, value) {
  if (typeof value !== 'string') return;
  scannedTitles++;scannedLocales.add(locale);
  const bad = [];
  for (const m of value.matchAll(matcher)) {
    const id = byAlias.get(m[0].toLowerCase());
    const loc = glossary.terms[id]?.locales?.[locale];
    if (loc?.status === 'sourced-label') bad.push(`${m[0]} -> ${loc.term}`);
  }
  if (bad.length) {
    hits.push({ locale, where, key, value, bad });
    perLocale[locale] = (perLocale[locale] || 0) + 1;
  }
}

// Only the rule titles are headings. The rest of the file is explanation text,
// where an English pattern formula ("noun + who/which/that + verb") is the thing
// being taught and must stay English.
const titles = new Set();
const ts = fs.readFileSync('src/data/allGrammarRules.ts', 'utf8');
for (const m of ts.matchAll(/titleAr:\s*'([^']*)'/g)) titles.add(m[1]);
for (const locale of NON_LATIN) {
  const appPath = path.join(root, 'allGrammarRules', `${locale}.json`);
  if (fs.existsSync(appPath)) {
    for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(appPath, 'utf8')))) {
      if (titles.has(k)) scan(locale, 'academy', k, v);
    }
  }
  const uiPath = path.join('src/i18n/locales', `${locale}.json`);
  if (fs.existsSync(uiPath)) {
    for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(uiPath, 'utf8')))) {
      if (k.startsWith('grammar.item.') || k.startsWith('header.quickLesson.')) scan(locale, 'ui', k, v);
    }
  }
}

// --self-test proves the scanner can still see a defect: it feeds one known
// mixed heading through the same matcher and fails when nothing is reported. A
// gate nobody has watched fail is not evidence.
if (process.argv.includes('--self-test')) {
  const before = hits.length;
  scan('ru', 'self-test', '__self__', 'Исчисляемые и неисчисляемые Noun');
  const seen = hits.length - before;
  if (seen < 1) {
    console.error('check-heading-latin --self-test: a known mixed heading was not reported; the scanner is not reading');
    process.exit(1);
  }
  console.log(`Self-test: ${seen} known defect(s) reported, scanner is live`);
  process.exit(0);
}
const summary = Object.entries(perLocale).sort((a, b) => b[1] - a[1]).map(([l, n]) => `${l} ${n}`).join(' · ');
console.log(`Heading Latin labels: ${hits.length} hit(s) in ${Object.keys(perLocale).length} locales${summary ? ` (${summary})` : ''}`);
// "0 hit(s) in 0 locales" used to be indistinguishable from "nothing was read": the
// second number counted only locales that had a hit. Print what was scanned, and
// treat an empty scan as a failure, because a gate that reads nothing passes.
console.log(`Scanned ${scannedTitles} title(s) in ${scannedLocales.size} locale(s)`);
if (scannedTitles === 0 || scannedLocales.size === 0) {
  console.error('check-heading-latin: nothing was scanned; refusing to report a clean result');
  process.exitCode = 1;
}
if (process.argv.includes('--verbose')) {
  for (const h of hits) console.log(`${h.locale} | ${h.where} | ${h.key} | ${h.value} | ${h.bad.join(', ')}`);
}
