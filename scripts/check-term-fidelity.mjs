#!/usr/bin/env node
/** Term-fidelity gate for the 30 locales.
 * Catches the four defect classes that shipped in uk/hu/el:
 *   A. an ambiguous English term translated with the wrong sense (drill = boring tool)
 *   B. an English value left untranslated in a unit/count key (rle.scoreUnit = "points")
 *   C. a unit key that is a verb where the code prints a count (pz.moves = "moves/moving")
 *   D. a number-first key whose value starts with a definite article (renders "5 the questions")
 * Run from the repo root:  node scripts/check-term-fidelity.mjs [--check]
 * Exit 1 on any hit. No repo keys or source content change.
 */
import fs from 'node:fs';

const DIR = 'src/i18n/locales';
const en = JSON.parse(fs.readFileSync(`${DIR}/en.json`, 'utf8'));
const locales = fs.readdirSync(DIR).map(f => f.replace(/\.json$/, '')).filter(l => l !== 'en').sort();
const dict = Object.fromEntries(locales.map(l => [l, JSON.parse(fs.readFileSync(`${DIR}/${l}.json`, 'utf8'))]));

/* A. Wrong-sense words for "drill" (the boring tool, not a practice).
 * Languages that borrowed "drill" as the practice word (ja ドリル, ko 드릴, bn ড্রিল, ur ڈرل,
 * hi ड्रिल) are deliberately absent: there the loanword is correct usage. */
const TOOL = {
  uk: /свердл|\bбур[а-я]*\b|дрел/i, ru: /сверл|дрел|\bбур[а-я]*\b/i, pl: /wiertł|wiertar|świdr/i,
  cs: /vrt[áa]k|vrtáč/i, hu: /fúr[óá]/i, el: /τρυπ[άα]ν|τρ[υύ]πημ/i, de: /bohrer|bohrma/i,
  fr: /foret|perceu|perçeuse/i, es: /taladro|broca/i, pt: /broca|furadeira/i, it: /trapano/i,
  tr: /matkap/i, nl: /\bboor/i, sv: /\bborr/i, ro: /burghi/i, vi: /mũi khoan/i, th: /สว่าน/,
  zh: /钻/, fa: /مته/, he: /מקדח/, id: /\bbor\b/i, ms: /\bbor\b/i, sw: /kuchimba/i,
};

/* B. Keys the code prints next to a number. An English value here is always a bug. */
const UNIT_KEYS = [
  'rle.scoreUnit', 'ml.tabCerts', 'pg.quizUnit', 'lb.pointUnit', 'ah.gameUnit', 'pg.flashcardUnit',
  'listen.statDrills', 'listen.statTracks', 'listen.drillCount', 'listen.ctaContinue',
  'pb.unitIdioms', 'pb.unitSlang', 'pb.unitGenZ', 'avm.wordUnit', 'pz.pairs', 'pz.moves',
  'ex.expressions', 'fs.results', 'wl.reviewUnit', 'sg.accountUnit', 'gl.exCount', 'gl.quizCount',
  'rle.stops', 'so.categories', 'as.points', 'rs.pages', 'ms.clipCount',
];

/* C. Unit keys that must name the same noun the count sentence uses. */
const NOUN_PAIRS = [['pz.moves', 'mm.result']];

/* D. Keys the code renders as `{n} {value}` — a leading definite article breaks the phrase. */
const NUMFIRST = ['qb.matching', 'gl.exCount', 'gl.quizCount', 'rle.stops', 'sg.accountUnit',
  'pb.unitIdioms', 'pb.unitSlang', 'pb.unitGenZ', 'pz.pairs', 'fs.results', 'wl.reviewUnit',
  'avm.wordUnit', 'ex.expressions', 'listen.statTracks', 'listen.statDrills', 'ah.gameUnit',
  'so.categories', 'st.sub', 'lw.textCount', 'ms.tabLibrary'];
const ART = {
  el: /^(ο|η|το|οι|τα|τον|την|τους|τις)\s/i, de: /^(der|die|das)\s/i, fr: /^(le|la|les|l')\s*/i,
  es: /^(el|la|los|las)\s/i, pt: /^(o|a|os|as)\s/i, it: /^(il|lo|la|i|gli|le)\s/i,
  nl: /^(de|het)\s/i, sv: /^(den|det)\s/i, ro: /^(acest|această|niște)\s/i,
};

/* Known-good exceptions. Two kinds:
 *  - COGNATE: the locale word is genuinely the same word (fr "points" is French, it "quiz" is Italian).
 *  - ALLOW: a deliberate editorial choice. Keep this list short and dated. */
const COGNATE = new Set([
  'fr|rle.scoreUnit',   // points = French
  'fr|lb.pointUnit',    // points = French
  'fr|ex.expressions',  // expressions = French
  'fr|pg.quizUnit',     // quiz = French
  'it|pg.quizUnit',     // quiz = Italian
  'nl|pg.quizUnit',     // quiz = Dutch
  'tr|pg.quizUnit',     // quiz = Turkish
  'sv|pg.quizUnit',     // quiz = Swedish (SAOL headword)
]);
const ALLOW = new Set([]);


/* E. ADVISORY — mixed address register inside one value (formal verb + informal pronoun/verb).
 * Measured on hu at af6143b6: 7 of the 10 mixed values caught, 1 false positive (a quoted film
 * line inside a placeholder). Reported as a warning only: it never changes the exit code.
 * The lists are deliberately closed sets of pronouns and common imperatives. Anything not on
 * them is invisible to this check, so a clean run is not proof of consistent register.
 * Only hu and el are configured on purpose: in de/es/it/pt the formal pronoun is identical to a
 * third-person form (de "Sie" = she/they, es "su" = his/her), so a pronoun rule there is mostly noise. */
/* Word boundaries must be Unicode-aware: in JS without /u, an accented letter counts as a
 * non-word character, so \bkérj\b would match inside "Kérjük" and flood the report. */
const w = alt => new RegExp(`(?<![\\p{L}\\p{N}])(?:${alt})(?![\\p{L}\\p{N}])`, 'iu');

const REG_FORMAL = {
  hu: w('Próbálja|Próbálják|Kezdje|Válassza|Hallgassa|Hallgasson|Írja|Írjon|Nyissa|Zárja|Kattintson|Nézze|Nézzen|Használja|Tegye|Játsszon|Beszéljen|Olvassa|Mondja|Mondjon|Válaszoljon|Gyakoroljon|Szerezzen|Tartsa|Adja|Adjon|Hozza|Jelölje|Töltse|Vigye|Kérjen|Ellenőrizze|Nyomja|Nyomjon|Ismételje|Folytassa|Lépjen|Menjen|Jegyezze|Tekintse|Hasonlítsa|Fogalmazza|Készítsen|Fordítsa|Emlékezzen|Figyeljen|Keressen|Próbálkozzon|Dolgozzon|Változtasson|Helyezze|Húzza|Koppintson|Várjon|Küldje|Mentse|Nyugtázza|Erősítse|Nyújtsa|Görgessen|Végezze'),
  el: w('Επιλέξτε|Πατήστε|Γράψτε|Εισάγετε|Ανοίξτε|Δοκιμάστε|Χρησιμοποιήστε|Πληκτρολογήστε|Ελέγξτε|Ακούστε|Διαβάστε|Συνεχίστε|Ξεκινήστε|Προσθέστε|Κατεβάστε|Ανεβάστε|Αποθηκεύστε|Αναζητήστε|Δείτε|Επιστρέψτε|Κλείστε|Ρυθμίστε|Συνδεθείτε|Εγγραφείτε|Περιμένετε|Συμπληρώστε|Διορθώστε|Σβήστε|Αλλάξτε|Βάλτε|Βγάλτε|Παίξτε|Μάθετε|Δώστε|Πάρτε|Φέρτε|Στείλτε|Διαλέξτε|Κάντε|Θυμηθείτε|Σκεφτείτε|Απαντήστε|Ρωτήστε|Δείξτε'),
};
const REG_INFORMAL = {
  hu: w('magad|magadat|magadról|neked|téged|tied|veled|rád|nálad|hozzád|érted|kapsz|tudsz|fogsz|leszel|tanulsz|gyakorolsz|megtartsd|jegyzeteidet|ötleted|szavaid|életed|munkád|írd|írj|nézd|nézz|hallgasd|hallgass|válaszd|válassz|kattints|nyisd|zárd|tedd|mondd|mondj|menj|vedd|nyomd|olvasd|játssz|gyakorolj|állj|kezdd|próbáld|használd|jelöld|szerezz|tartsd|add|hozd|töltsd|vidd|gondold|képzeld|figyelj|emlékezz|fejezd|csináld|legyél|felejtsd|kérj|kérd|válaszolj|dolgozz|változtass|keresd|keress|hasonlítsd|fogalmazd|készíts|fordítsd|jegyezd|tekintsd|húzd|koppints|görgess|várj|küldd|mentsd'),
  el: w('Δοκίμασε|Γράψε|Ξεκίνα|Πες|Διάλεξε|Επίλεξε|Πάτα|Άκουσε|Διάβασε|Συνέχισε|Πρόσθεσε|Κατέβασε|Ανέβασε|Αποθήκευσε|Αναζήτησε|Δες|Επίστρεψε|Κλείσε|Συνδέσου|Εγγράψου|Περίμενε|Μπες|Βγες|Κάνε|Θυμήσου|Χρησιμοποίησε|Έλεγξε|Συμπλήρωσε|Διόρθωσε|Σβήσε|Βάλε|Βγάλε|Τρέξε|Παίξε|Μάθε|Γύρνα|Σταμάτα|Ρώτα|Σκέψου|Πάρε|Φέρε|Στείλε'),
};
/* Quoted examples inside a placeholder are not the UI speaking to the user. */
const REG_ALLOW = new Set(['ms.sentPlaceholder', 'ms.ytPlaceholder']);
/* Keys where addressing the reader in the singular is deliberate: slogans and prompts the user
 * sends to the AI. Extend with care; each entry hides a whole class. */
const SINGULAR_OK = /^(gp\.hero|at\.starter\.|at\.photo\.use$|at\.photo\.request\.)/;

const hits = [];
const warnings = [];
const add = (cls, loc, key, msg, value) => {
  if (COGNATE.has(`${loc}|${key}`) || ALLOW.has(`${loc}|${key}`)) return;
  hits.push({ cls, loc, key, msg, value });
};

for (const loc of locales) {
  const d = dict[loc];
  // A
  if (TOOL[loc]) {
    for (const [k, v] of Object.entries(en)) {
      if (typeof v !== 'string' || !/\bdrills?\b/i.test(v)) continue;
      const t = d[k];
      if (typeof t === 'string' && TOOL[loc].test(t)) add('A', loc, k, 'drill translated as the boring tool', t);
    }
  }
  // B
  for (const k of UNIT_KEYS) {
    const t = d[k], e = en[k];
    if (typeof t === 'string' && typeof e === 'string' && t.trim() === e.trim() && /[A-Za-z]{3,}/.test(t))
      add('B', loc, k, 'unit key left in English', t);
  }
  // C
  for (const [unitKey, sentenceKey] of NOUN_PAIRS) {
    const u = d[unitKey], s = d[sentenceKey];
    if (typeof u !== 'string' || typeof s !== 'string') continue;
    const stem = u.trim().slice(0, 4).toLowerCase();
    if (stem.length >= 3 && !s.toLowerCase().includes(stem))
      add('C', loc, unitKey, `unit word does not appear in ${sentenceKey} (verb vs noun?)`, `${u}  ||  ${s}`);
  }
  // D
  if (ART[loc]) for (const k of NUMFIRST) {
    const t = d[k];
    if (typeof t === 'string' && ART[loc].test(t)) add('D', loc, k, 'starts with a definite article after a number', t);
  }
  // E2 (advisory): informal-only value in a locale that is otherwise formal.
  // Self-calibrating: the ratio of formal-token values to informal-token values decides whether
  // singular address is out of place here. Quoted text (a film line in a placeholder) is skipped.
  if (REG_FORMAL[loc] && REG_INFORMAL[loc]) {
    const nF = Object.values(d).filter(t => typeof t === 'string' && REG_FORMAL[loc].test(t)).length;
    const nI = Object.values(d).filter(t => typeof t === 'string' && REG_INFORMAL[loc].test(t)).length;
    if (nF >= 10 * Math.max(nI, 1)) for (const [k, t] of Object.entries(d)) {
      if (typeof t !== 'string' || REG_ALLOW.has(k) || SINGULAR_OK.test(k)) continue;
      if (/[«»"”„]/.test(t)) continue;
      if (REG_INFORMAL[loc].test(t) && !REG_FORMAL[loc].test(t)) warnings.push({ loc, key: k, value: t, kind: 'informal-only' });
    }
  }
  // E (advisory)
  if (REG_FORMAL[loc] && REG_INFORMAL[loc]) for (const [k, t] of Object.entries(d)) {
    if (typeof t !== 'string' || REG_ALLOW.has(k)) continue;
    if (REG_FORMAL[loc].test(t) && REG_INFORMAL[loc].test(t))
      warnings.push({ loc, key: k, value: t });
  }
}

for (const x of warnings) console.log(`  [E advisory] ${x.loc}  ${x.key}  — ${x.kind || 'mixed address register'}\n      ${x.value.slice(0, 120)}`);
if (warnings.length) console.log(`\n[E] ${warnings.length} advisory hit(s) — review by eye, does not fail the run`);
if (!hits.length) { console.log('term-fidelity: clean'); process.exit(0); }
const byCls = hits.reduce((a, h) => ((a[h.cls] = a[h.cls] || []).push(h), a), {});
for (const cls of Object.keys(byCls).sort()) {
  console.log(`\n[${cls}] ${byCls[cls].length} hit(s)`);
  for (const h of byCls[cls]) console.log(`  ${h.loc}  ${h.key}  — ${h.msg}\n      ${String(h.value).slice(0, 120)}`);
}
console.log(`\nterm-fidelity: ${hits.length} hit(s) in ${new Set(hits.map(h => h.loc)).size} locale(s)`);
process.exit(process.argv.includes('--check') ? 1 : 0);
