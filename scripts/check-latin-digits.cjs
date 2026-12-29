#!/usr/bin/env node
/**
 * Fails when a translation locale uses non-Latin digits.
 *
 * House rule: every locale writes numbers with Latin digits (0-9), even when
 * the script has its own numeral forms (Arabic-Indic, Persian, Devanagari,
 * Bengali, Thai, Adlam, fullwidth, ...). Matching every \p{Nd} digit and then
 * excluding ASCII 0-9 keeps this future-proof without a block list.
 * Arabic (ar.json) is the source language and is exempt. English (en.json) is
 * the reference and is exempt too.
 */
const fs = require('fs');
const path = require('path');

const DIR = path.join(process.cwd(), 'src/i18n/locales');
const EXEMPT = new Set(['ar.json', 'en.json']);
// Every Unicode decimal-digit character (\p{Nd}), then ignore plain ASCII 0-9.
const ANY_DECIMAL_DIGIT = /\p{Nd}/u;
const ASCII_DIGITS = /[0-9]/g;

function hasNonLatinDigit(value) {
  return ANY_DECIMAL_DIGIT.test(value.replace(ASCII_DIGITS, ''));
}

function walk(value, prefix, out) {
  if (typeof value === 'string') {
    if (hasNonLatinDigit(value)) out.push([prefix, value]);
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
