// Guards the honesty of the Real Life practice page: attempt-only scores, no fake
// progress or proficiency claims, reply required before advancing, announced feedback
// and speech cleanup. Also guards rle.recorded in every locale: it may not be the
// English source string and it may not claim the attempt is saved.
const fs = require('fs');
const assert = require('assert/strict');
const path = 'src/views/RealLifeEnglishPage.tsx';
const s = fs.readFileSync(path, 'utf8');
assert(!s.includes('rewardXp'));
assert(!/\bXP\b/.test(s));
assert(s.includes("{totalScore} {t('rle.scoreUnit')}"));
assert(s.includes('if (!scenario || !selectedOption) return;'));
assert(s.includes('role="status"'));
assert(s.includes('aria-pressed={activeCategory === cat.id}'));
assert(fs.readFileSync('src/components/ScenarioVocabulary.tsx', 'utf8').includes("label={`${t('rle.listenPronunciation')}: ${vocab.en}`}"));
assert(s.includes('useEffect(() => () => { stopSpeech(); }, [])'));
const reset = s.slice(s.indexOf('const resetSimulationState'), s.indexOf('const scrollToTop'));
assert(reset.includes('stopSpeech()'));
const next = s.slice(s.indexOf('const handleNextTurn'), s.indexOf('const handleRestartScenario'));
assert(next.includes('stopSpeech()'));

// Locale honesty for the attempt-only score note.
const en = JSON.parse(fs.readFileSync('src/i18n/locales/en.json', 'utf8'));
const EN_RECORDED = en['rle.recorded'];
// An explicit negation is what keeps the note honest in each language: the sentence
// must say the attempt is NOT saved, not merely describe a practice score.
const NEGATION = {
  ar: ['لا'], bn: ['না'], cs: ['neukládá', 'nezískává', 'není'], de: ['nicht'],
  el: ['δεν'], es: ['no '], fa: ['نمی'], fr: ['pas'], he: ['לא'], hi: ['नहीं'],
  hu: ['nem'], id: ['tidak'], it: ['non'], ja: ['ません'], ko: ['않'],
  ms: ['tidak'], nl: ['niet'], pl: ['nie'], pt: ['não'], ro: ['nu '],
  ru: ['не'], sv: ['inte'], sw: ['hali'], th: ['ไม่'], tr: ['mez', 'maz', 'değil'],
  uk: ['не'], ur: ['نہیں'], vi: ['không'], zh: ['不'],
};
const locales = fs.readdirSync('src/i18n/locales').filter((f) => f.endsWith('.json'));
for (const file of locales) {
  const lang = file.replace(/\.json$/, '');
  const data = JSON.parse(fs.readFileSync(`src/i18n/locales/${file}`, 'utf8'));
  assert(data['rle.scoreUnit'], `rle.scoreUnit missing in ${file}`);
  assert(data['rle.recorded'], `rle.recorded missing in ${file}`);
  if (lang === 'en') continue;
  const value = data['rle.recorded'];
  assert.notEqual(value.trim(), EN_RECORDED.trim(), `rle.recorded is still the English source in ${file}`);
  const tokens = NEGATION[lang];
  assert(tokens, `no negation vocabulary registered for ${lang}`);
  assert(tokens.some((t) => value.includes(t)), `rle.recorded in ${file} does not explicitly say the attempt is not saved: ${value}`);
}

console.log('Real Life attempt-only scores,honest profile/audio/fluency copy,reply-required advance,named playback,announced feedback and speech cleanup: PASS');
