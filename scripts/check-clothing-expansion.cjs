const assert = require('node:assert/strict');
const fs = require('node:fs');
const data = JSON.parse(fs.readFileSync('src/data/realLifeSimulationsData.ts', 'utf8').split('export const REAL_LIFE_SCENARIOS: SimulationScenario[] = ')[1].trim().replace(/;$/, ''));
const scene = data.find(item => item.id === 'sim-clothing-shopping');

assert.deepEqual(scene.turns.map(turn => turn.id), ['turn-1', 'turn-2', 'turn-3', 'turn-4']);
assert.equal(scene.level, 'A1');
assert.equal(scene.rewardXp, 60);
assert.equal(scene.backdropImage, '/images/reallife/clothing-fitting-help.webp');
assert.equal(scene.topicPhoto, '/images/reallife/clothing-fitting-help.webp');
assert(fs.statSync('public' + scene.backdropImage).size > 4000);
assert(fs.existsSync('public' + scene.turns[0].speakerAvatar));

// The glossary has to be trained by this dialogue, in Egyptian Arabic, one term per line.
assert.deepEqual(scene.keyVocabulary.map(term => term.en), ['Size', 'Fitting room', 'Try it on', 'Fits well', 'Pay by card']);
assert.deepEqual(scene.keyVocabulary.map(term => term.ar), ['مقاس', 'غرفة قياس', 'تجرّبه', 'مقاسه مظبوط', 'الدفع بالكارت']);
const dialogue = scene.turns.flatMap(turn => [turn.textEn, ...turn.options.map(option => option.textEn)]).join(' ').toLowerCase();
for (const term of ['size', 'fitting room', 'try it on', 'fits well', 'card']) assert(dialogue.includes(term), term);

// One best answer per turn, rotated, and never the same position twice running.
assert.deepEqual(scene.turns.map(turn => turn.options.findIndex(option => option.isOptimal)), [1, 2, 3, 0]);
for (const turn of scene.turns) {
  assert.equal(turn.options.length, 4);
  assert.equal(new Set(turn.options.map(option => option.textEn)).size, 4);
  assert.equal(turn.options.filter(option => option.isOptimal).length, 1);
  assert(turn.options.every(option => (option.isOptimal ? option.score === 10 : option.score < 10)));
  assert(turn.textEn && turn.textAr && turn.grammarTipAr);
  assert.equal(turn.speakerAvatar, '/images/reallife/clothing-assistant-avatar.webp');
}

// English page: every overlay value repeats its English source, never a paraphrase.
const en = JSON.parse(fs.readFileSync('public/data/app-i18n/realLifeSimulationsData/en.json', 'utf8'));
assert.equal(en[scene.titleAr], scene.title);
for (const turn of scene.turns) {
  assert.equal(en[turn.textAr], turn.textEn, turn.id);
  assert(typeof en[turn.grammarTipAr] === 'string' && en[turn.grammarTipAr].length > 10, turn.id);
  for (const option of turn.options) {
    assert.equal(en[option.textAr], option.textEn, option.textEn);
    assert(typeof en[option.feedbackAr] === 'string' && en[option.feedbackAr].length > 10, option.feedbackAr);
  }
  for (const example of turn.grammarTipAr.match(/"[^"]+"/g) || []) assert(en[turn.grammarTipAr].includes(example.slice(1, -1)), turn.id + example);
}

// German covers the whole scene; the other locales fall back to English.
const de = JSON.parse(fs.readFileSync('public/data/app-i18n/realLifeSimulationsData/de.json', 'utf8'));
for (const text of [scene.descriptionAr, ...scene.keyVocabulary.map(term => term.ar), ...scene.turns.flatMap(turn => [turn.textAr, turn.grammarTipAr, ...turn.options.flatMap(option => [option.textAr, option.feedbackAr])])]) {
  assert(typeof de[text] === 'string' && de[text].length > 3, 'de missing ' + text.slice(0, 40));
}

// Egyptian Arabic, and no leftover generic note standing in for three different replies.
const arabic = [scene.descriptionAr, ...scene.keyVocabulary.map(term => term.ar), ...scene.turns.flatMap(turn => [turn.textAr, turn.grammarTipAr, ...turn.options.flatMap(option => [option.textAr, option.feedbackAr])])];
for (const text of arabic) {
  for (const formal of ['لدي', 'أريد', 'ليس', 'هل ', 'إن لم', 'يمكنك أن', 'أرجو أن']) assert(!text.includes(formal), text);
  assert(text !== 'صياغة غير طبيعية تحتاج تصحيح.', 'generic note returned');
}
const markers = ['مش', 'دلوقتي', 'عايز', 'لسه', 'كده', 'بس', 'أوي', 'خلاص', 'هاتلي', 'اتفضل', 'تحب', 'مفيش', 'إحنا', 'هاخد', 'قولت', 'وكمان', 'عندك', 'ممكن'];
assert(markers.filter(marker => arabic.some(text => text.includes(marker))).length >= 6);

console.log('Clothing scene: 4 A1 turns, 16 replies with rotated keys, Egyptian glossary trained by the dialogue, generated shop photo and assistant avatar, English overlay equal to the source, German covered: PASS');
