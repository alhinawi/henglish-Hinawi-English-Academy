const assert = require('node:assert/strict');
const fs = require('node:fs');
const data = JSON.parse(fs.readFileSync('src/data/realLifeSimulationsData.ts', 'utf8').split('export const REAL_LIFE_SCENARIOS: SimulationScenario[] = ')[1].trim().replace(/;$/, ''));
const restaurant = data.find(scenario => scenario.id === 'sim-restaurant-ordering');

assert.deepEqual(restaurant.turns.map(turn => turn.id), [1, 2, 3, 4].map(i => `rest-turn-${i}`));
assert.equal(restaurant.rewardXp, 140);
assert.equal(restaurant.backdropImage, '/images/reallife/restaurant-order-taking.webp');
assert.equal(restaurant.topicPhoto, '/images/reallife/restaurant-order-taking.webp');
assert(fs.existsSync(`public${restaurant.backdropImage}`));
assert(fs.statSync(`public${restaurant.backdropImage}`).size > 4000);
assert.equal(restaurant.locationName, 'The Willow Room - London');
assert(restaurant.descriptionAr.includes('أربع محطات'));

// Every glossary term has to be trained by the dialogue itself.
assert.deepEqual(restaurant.keyVocabulary.map(term => term.en), [
  'Appetizer / Starter', 'Main course', 'Allergic to', 'Could we have the bill?', 'Sparkling or still water',
]);
const dialogue = restaurant.turns.flatMap(turn => [turn.textEn, ...turn.options.map(option => option.textEn)]).join(' ').toLowerCase();
for (const term of ['starter', 'main', 'allergic', 'bill', 'sparkling']) {
  assert(dialogue.includes(term), `glossary term missing from dialogue: ${term}`);
}

// One best answer per turn, rotated so the key never sits in the same place twice running.
assert.deepEqual(restaurant.turns.map(turn => turn.options.findIndex(option => option.isOptimal)), [3, 0, 2, 1]);
for (const turn of restaurant.turns) {
  assert.equal(turn.options.length, 4);
  assert.equal(new Set(turn.options.map(option => option.textEn)).size, 4);
  assert.equal(turn.options.filter(option => option.isOptimal).length, 1);
  assert(turn.options.every(option => option.textAr && option.feedbackAr));
  assert(turn.options.every(option => (option.isOptimal ? option.score === 10 : option.score < 10)));
  assert(turn.textEn && turn.textAr && turn.grammarTipAr);
  assert.equal(turn.speakerAvatar, '/images/reallife/restaurant-waiter-avatar.webp');
  assert(fs.existsSync('public' + turn.speakerAvatar));
}

// The waiter is one fictional character in one fictional restaurant.
assert.equal(new Set(restaurant.turns.map(turn => turn.speaker)).size, 1);
assert.equal(restaurant.turns[0].speaker, 'Marco Rossi');

// Arabic copy is Egyptian colloquial, not formal standard Arabic.
const arabic = [restaurant.descriptionAr, ...restaurant.keyVocabulary.map(term => term.ar), ...restaurant.turns.flatMap(turn => [turn.textAr, turn.grammarTipAr, ...turn.options.flatMap(option => [option.textAr, option.feedbackAr])])];
for (const text of arabic) {
  for (const formal of ['لدي', 'أريد', 'ليس', 'هل ', 'إن لم', 'يمكنك أن', 'أرجو أن', 'قم ب']) {
    assert(!text.includes(formal), `formal Arabic "${formal}" in: ${text}`);
  }
}
const egyptianMarkers = ['مش', 'دلوقتي', 'عايز', 'لسه', 'كده', 'بس', 'أوي', 'خلاص', 'هاتلي', 'اتفضل', 'تحب', 'مفيش', 'إحنا', 'هاخد', 'قولت', 'وكمان'];
const markerHits = new Set(egyptianMarkers.filter(marker => arabic.some(text => text.includes(marker))));
assert(markerHits.size >= 10, `only ${markerHits.size} Egyptian markers across the scene`);
for (const turn of restaurant.turns) {
  assert(turn.options.some(option => egyptianMarkers.some(marker => option.feedbackAr.includes(marker))), `no Egyptian feedback in ${turn.id}`);
}

// English and German overlays cover every Arabic string this scene shows, English examples included.
const strings = [
  restaurant.descriptionAr,
  ...restaurant.keyVocabulary.map(term => term.ar),
  ...restaurant.turns.flatMap(turn => [turn.textAr, turn.grammarTipAr, ...turn.options.flatMap(option => [option.textAr, option.feedbackAr])]),
];
for (const code of ['en', 'de']) {
  const map = JSON.parse(fs.readFileSync(`public/data/app-i18n/realLifeSimulationsData/${code}.json`, 'utf8'));
  for (const text of strings) assert(typeof map[text] === 'string' && map[text].length > 3, `${code} overlay missing: ${text.slice(0, 40)}`);
  for (const turn of restaurant.turns) {
    for (const example of turn.grammarTipAr.match(/"[^"]+"/g) || []) assert(map[turn.grammarTipAr].includes(example.slice(1, -1)), `${code} dropped ${example}`);
  }
}

// No overlay keeps the wording this pass replaced.
const removed = [
  'مساء الخير يا سيدي. أهلاً بكم في The Ivy. هل لديكم حجز مسبق لهذه الليلة؟',
  'تفضل من هنا من فضلك. تفضل قوائم الطعام. هل يمكنني تقديم مشروب لكم أثناء اختيار الوجبة؟',
  'أحضر لي ماء سريعاً.',
  'صياغة نموذجية وأنيقة جداً لمحاضرات المطاعم الراقية.',
];
const overlays = fs.readdirSync('public/data/app-i18n/realLifeSimulationsData').filter(file => file.endsWith('.json'));
assert.equal(overlays.length, 29);
for (const file of overlays) {
  const map = JSON.parse(fs.readFileSync(`public/data/app-i18n/realLifeSimulationsData/${file}`, 'utf8'));
  for (const old of removed.slice(0, 3)) assert(!(old in map), `${file} keeps stale wording: ${old.slice(0, 30)}`);
  assert(Object.values(map).every(value => typeof value === 'string' && value.trim().length > 0), `${file} has an empty translation`);
}

// Every real-life scene now has at least three dialogue stops.
for (const scenario of data) assert(scenario.turns.length >= 3, `${scenario.id} still has ${scenario.turns.length} turns`);

// The glossary heading is shared by all nine scenes; "automatic" was a mistranslation
// of the Arabic source and has to stay out of every locale.
const AUTOMATIC = /automat|αυτόματ|خودکار|אוטומטי|स्वचालित|স্বয়ংক্রিয়|otomatis|อัตโนมัติ|自动|自動|자동|автоматичн|tự động|kiotomatiki|تلقائ/i;
const localeFiles = fs.readdirSync('src/i18n/locales').filter(file => file.endsWith('.json'));
assert.equal(localeFiles.length, 30);
for (const file of localeFiles) {
  const value = JSON.parse(fs.readFileSync(`src/i18n/locales/${file}`, 'utf8'))['rle.glossaryTitle'];
  assert(typeof value === 'string' && value.length > 3, `${file} glossary heading missing`);
  assert(!AUTOMATIC.test(value), `${file} still calls the glossary words automatic: ${value}`);
}
assert.equal(JSON.parse(fs.readFileSync('src/i18n/locales/en.json', 'utf8'))['rle.glossaryTitle'], 'Top key words and phrases for');

console.log('Restaurant scene: 4 turns, 16 choices with rotated keys, Egyptian Arabic feedback, dialogue-matched glossary, generated order photo and waiter avatar, 29 clean overlays, every scenario at three stops or more: PASS');
