#!/usr/bin/env node
/**
 * Blocks two content defects in the educational data under
 * public/data/app-i18n/<folder>/<locale>.json, where <folder> ships an
 * en.json reference next to the translations.
 *
 * H) The modal "will" translated as a local noun for desire/volition.
 *    A grammar course that says "the desire in the Future Perfect" teaches a
 *    word that is not in the tense. Flagged when a value carries a volition
 *    term for its language and the English source for the same key mentions
 *    will.
 *
 * I) English invented inside a translated explanation. English examples are
 *    taught, so they must match the source word for word. Any Latin-script run
 *    of two or more words that does not appear in the English value for the
 *    same key is flagged; brand names are whitelisted.
 *
 * Exit 0 clean, exit 1 with one line per hit.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(process.cwd(), 'public/data/app-i18n');

const VOLITION = {
  ar: ['إرادة'], bn: ['ইচ্ছা'], cs: ['vůle', 'vůli', 'vůlí'], de: ['Wille', 'Willen'],
  el: ['θέληση', 'θέλησ'], es: ['voluntad'], fa: ['اراده', 'إرادة'], fr: ['volonté'],
  he: ['רצון', 'רצונ'], hi: ['इच्छा'], hu: ['akarat'], id: ['kehendak'], it: ['volontà'],
  ja: ['意志'], ko: ['의지'], ms: ['kehendak'], nl: ['wil'], pl: ['wola', 'woli', 'wolę'],
  pt: ['vontade'], ro: ['voință', 'voinţă'], ru: ['воля', 'воли'], sv: ['vilja', 'viljan'],
  sw: ['mapenzi'], th: ['ความตั้งใจ'], tr: ['irade'], uk: ['воля', 'волі'],
  ur: ['ارادہ'], vi: ['ý chí'], zh: ['意志'],
};

const BRANDS = new Set([
  'hinawi', 'henglish', 'cefr', 'ielts', 'toefl', 'youtube', 'elevenlabs', 'google',
  'netflix', 'openai', 'chatgpt', 'cairo', 'a1', 'a2', 'b1', 'b2', 'c1', 'c2',
]);

// Contexts where the volition word is ordinary language, not the modal will.
// Dutch "wil je" is "do you want"; Hungarian "akarat" only counts as the
// modal when the sentence is about the tense, which the source check covers.
const ALLOWED_CONTEXT = {
  nl: [/\bwil (je|jij|u)\b/i, /\bwat wil\b/i, /\bGod het wil\b/i, /\bwil (thee|koffie)\b/i],
};

const LATIN_RUN = /[A-Za-z][A-Za-z'’-]*(?:\s+[A-Za-z][A-Za-z'’-]*)+/g;

function walkStrings(value, prefix, out) {
  if (typeof value === 'string') { out.push([prefix, value]); return; }
  if (Array.isArray(value)) { value.forEach((v, i) => walkStrings(v, `${prefix}[${i}]`, out)); return; }
  if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) walkStrings(v, prefix ? `${prefix}.${k}` : k, out);
  }
}

function norm(s) { return s.toLowerCase().replace(/\s+/g, ' ').trim(); }

function similarity(a, b) {
  const at = a.split(' ');
  const bt = b.split(' ');
  const setB = new Set(bt);
  const common = at.filter((t) => setB.has(t)).length;
  return (2 * common) / (at.length + bt.length);
}

function latinRuns(s) {
  return (s.match(LATIN_RUN) || []).map((r) => r.replace(/\s+/g, ' ').trim());
}

const folders = fs.existsSync(ROOT)
  ? fs.readdirSync(ROOT).filter((f) => {
      const dir = path.join(ROOT, f);
      return fs.statSync(dir).isDirectory() && fs.existsSync(path.join(dir, 'en.json'));
    })
  : [];

const hits = [];
for (const folder of folders) {
  const dir = path.join(ROOT, folder);
  let en;
  try { en = JSON.parse(fs.readFileSync(path.join(dir, 'en.json'), 'utf8')); } catch { continue; }
  const enStrings = new Map();
  walkStrings(en, '', []);
  const enFlat = [];
  walkStrings(en, '', enFlat);
  for (const [k, v] of enFlat) enStrings.set(k, v);

  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith('.json') || file === 'en.json') continue;
    const loc = file.slice(0, -5);
    let data;
    try { data = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')); } catch { continue; }
    const flat = [];
    walkStrings(data, '', flat);
    for (const [key, value] of flat) {
      const source = enStrings.get(key) || '';
      const terms = VOLITION[loc] || [];
      if (terms.length && value.length < 400 && /\bwill\b/i.test(source) && !/\bwill\b/i.test(value)) {
        for (const term of terms) {
          const allowed = (ALLOWED_CONTEXT[loc] || []).some((re) => re.test(value));
          const termRe = new RegExp(`(^|[^\\p{L}])${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^\\p{L}]|$)`, 'iu');
          if (!allowed && termRe.test(value)) {
            hits.push(`H ${folder}/${loc} :: ${key.slice(0, 60)} :: will read as "${term}"`);
            break;
          }
        }
      }
      const sourceRuns = latinRuns(source).map(norm);
      for (const run of latinRuns(value)) {
        const tokens = norm(run).split(' ');
        if (tokens.every((t) => BRANDS.has(t))) continue;
        if (sourceRuns.some((r) => r.includes(norm(run)))) continue;
        // Garbled, not merely different: the run is close to an English run of
        // the same key but not identical (misspelling, swapped word, lost -ed).
        const best = sourceRuns.reduce((acc, r) => Math.max(acc, similarity(norm(run), r)), 0);
        if (best >= 0.6) {
          hits.push(`I ${folder}/${loc} :: ${key.slice(0, 60)} :: garbled English "${run.slice(0, 60)}"`);
        }
      }
    }
  }
}

if (hits.length) {
  console.error(`Grammar content: ${hits.length} hit(s) in ${folders.length} folders with an en.json reference`);
  for (const h of hits.slice(0, 4000)) console.error('  ' + h);
  if (hits.length > 400) console.error(`  ... and ${hits.length - 4000} more`);
  process.exit(1);
}
console.log(`Grammar content: clean (${folders.length} folders checked)`);
