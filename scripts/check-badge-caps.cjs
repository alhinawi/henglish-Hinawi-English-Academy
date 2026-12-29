#!/usr/bin/env node
/*
 * Gate: no translated badge may keep an English CAPS label in front of a «•».
 *
 * The badge pattern the UI uses is "LABEL • description". When a locale keeps the
 * English label verbatim, a student on that locale reads English on a page that is
 * otherwise translated (the Arabic course badge read "GRAMMAR ACADEMY • كورس...").
 *
 * Rule: for every non-English locale, a value containing «•» fails when
 *   - a segment next to the separator holds an ALL-CAPS Latin token that is not a
 *     real mark (brand, exam name, level code), and
 *   - another segment is written in a non-Latin script.
 * Latin-script locales are reviewed by hand; this gate covers non-Latin scripts only.
 * A Latin word such as ROUTER or VIDEO is legitimately the same word in several of
 * those locales, so the rule never guesses whether a Latin word is English or local.
 * scripts/i18n-badge-caps-allowlist.json carries the reviewed exceptions.
 */
const fs = require('fs');
const path = require('path');

const LOCALES = path.join(__dirname, '..', 'src', 'i18n', 'locales');
const ALLOWLIST = path.join(__dirname, 'i18n-badge-caps-allowlist.json');

// Real marks and codes that are legitimately identical in every language.
const MARKS = new Set([
  'HENGLISH', 'HINAWI', 'GAMEVERSE', 'CEFR', 'MCER', 'CECR', 'QCER',
  'IPA', 'IELTS', 'TOEFL', 'TOEIC', 'SAT', 'GRE',
  'V3', 'PRO', 'AI', '3D', 'US', 'UK', 'EU', 'PDF', 'MP3', 'MP4',
]);
const LEVEL = /^[A-C][12]$/;
const CAPS_TOKEN = /[A-Z][A-Z0-9'’-]{1,}/g;
// Anything outside ASCII and the Latin script blocks counts as another script.
const NON_LATIN = /[^\x00-\x7F\u00A0-\u024F\u1E00-\u1EFF]/;

const allowlist = fs.existsSync(ALLOWLIST)
  ? JSON.parse(fs.readFileSync(ALLOWLIST, 'utf8'))
  : [];
const allowed = (key, locale) => allowlist.some(
  (e) => e.key === key && (!e.locales || e.locales.includes(locale)),
);

const files = fs.readdirSync(LOCALES).filter((f) => f.endsWith('.json'));
const failures = [];

for (const file of files) {
  const locale = file.replace(/\.json$/, '');
  if (locale === 'en') continue;
  const dict = JSON.parse(fs.readFileSync(path.join(LOCALES, file), 'utf8'));
  for (const [key, value] of Object.entries(dict)) {
    if (typeof value !== 'string' || !value.includes('•')) continue;
    const segments = value.split('•').map((s) => s.trim());
    const foreign = segments.some((s) => NON_LATIN.test(s));
    if (!foreign) continue;
    const english = [];
    for (const segment of segments) {
      for (const token of segment.match(CAPS_TOKEN) || []) {
        const word = token.replace(/['’-]+$/, '');
        if (word.length < 2 || MARKS.has(word) || LEVEL.test(word)) continue;
        if (/^\d+$/.test(word)) continue;
        english.push(word);
      }
    }
    if (!english.length) continue;
    if (allowed(key, locale)) continue;
    failures.push({ key, locale, words: [...new Set(english)], value });
  }
}

if (failures.length) {
  for (const f of failures) {
    console.error(`FAIL badge caps src/i18n/locales/${f.locale}.json ${f.key}: English label "${f.words.join(' ')}" in front of «•» — ${f.value}`);
  }
  console.error(`Badge caps: ${failures.length} value(s) keep an English CAPS label (allowlist: scripts/i18n-badge-caps-allowlist.json)`);
  process.exit(1);
}
console.log('Badge caps: every «•» badge label is translated (or a listed mark)');
