#!/usr/bin/env node
/**
 * Fails when a translation locale uses non-Latin digits.
 *
 * House rule: every locale writes numbers with Latin digits (0-9), even when
 * the script has its own numeral forms (Arabic-Indic, Persian, Devanagari,
 * Bengali, Thai, fullwidth, ...). Arabic (ar.json) is the source language and
 * is exempt. English (en.json) is the reference and is exempt too.
 */
const fs = require('fs');
const path = require('path');

const DIR = path.join(process.cwd(), 'src/i18n/locales');
const EXEMPT = new Set(['ar.json', 'en.json']);
const NON_LATIN_DIGIT =
  /[\u0660-\u0669\u06f0-\u06f9\u0966-\u096f\u09e6-\u09ef\u0a66-\u0a6f\u0ae6-\u0aef\u0b66-\u0b6f\u0be6-\u0bef\u0c66-\u0c6f\u0ce6-\u0cef\u0d66-\u0d6f\u0de6-\u0def\u0e50-\u0e59\u0ed0-\u0ed9\u0f20-\u0f29\u1040-\u1049\u17e0-\u17e9\u1810-\u1819\uff10-\uff19]/;

function walk(value, prefix, out) {
  if (typeof value === 'string') {
    if (NON_LATIN_DIGIT.test(value)) out.push([prefix, value]);
    return;
  }
  if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) walk(v, prefix ? `${prefix}.${k}` : k, out);
  }
}

let failures = 0;
const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.json')).sort();
for (const file of files) {
  if (EXEMPT.has(file)) continue;
  const data = JSON.parse(fs.readFileSync(path.join(DIR, file), 'utf8'));
  const hits = [];
  walk(data, '', hits);
  if (!hits.length) continue;
  failures += hits.length;
  console.log(`\n${file}: ${hits.length} value(s) with non-Latin digits`);
  for (const [key, value] of hits) {
    console.log(`  ${key} | ${value.slice(0, 120)}`);
  }
}

if (failures) {
  console.log(`\nFAIL: ${failures} value(s) use non-Latin digits. Use Latin digits 0-9 in every locale.`);
  process.exit(1);
}
console.log(`Latin digits: ${files.length - EXEMPT.size} locales clean`);
