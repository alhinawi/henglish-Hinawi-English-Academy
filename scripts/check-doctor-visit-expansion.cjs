const assert = require('node:assert/strict');
const fs = require('node:fs');
const data = JSON.parse(fs.readFileSync('src/data/realLifeSimulationsData.ts', 'utf8').split('export const REAL_LIFE_SCENARIOS: SimulationScenario[] = ')[1].trim().replace(/;$/, ''));
const visit = data.find(scenario => scenario.id === 'sim-doctor-appointment');
assert.deepEqual(visit.turns.map(turn => turn.id), [1, 2, 3, 4].map(i => `doc-turn-${i}`));
assert.equal(visit.rewardXp, 150);
assert(fs.existsSync(`public${visit.backdropImage}`));
assert.equal(visit.backdropImage, '/images/reallife/doctor-history-taking.webp');
assert.deepEqual(visit.keyVocabulary.map(term => term.en), [
  'Throbbing headache', 'Fever', 'Gets worse', 'Eases', 'Has changed', 'Follow-up appointment',
]);
assert.equal(visit.turns[0].textAr, 'أهلاً بيك، اتفضل اقعد. إيه المشكلة اللي جايباك النهاردة؟');
assert.equal(visit.turns[0].options[1].textAr, 'دكتورة، عندي صداع نابض شديد وسخونية من 3 أيام.');
assert.equal(visit.turns[1].options[3].textAr, 'غالبًا الصداع بيزيد الصبح وبعد الضهر بيخفّ شوية.');
assert.equal(visit.turns[3].options[1].textAr, 'ممكن تقولي «زيارة متابعة» تاني، من فضلك؟');
const pharmacy = data.find(scenario => scenario.id === 'sim-pharmacy-visit');
assert.equal(pharmacy.keyVocabulary.find(term => term.en === 'Side effects').ar, 'الآثار الجانبية للدواء');

assert.deepEqual(visit.turns.map(turn => turn.options.findIndex(answer => answer.isOptimal)), [1, 3, 0, 2]);
for (const turn of visit.turns) {
  assert.equal(turn.speakerAvatar, undefined, 'Fictional doctor uses an icon instead of an unrelated portrait');
  assert.equal(turn.options.length, 4);
  assert.equal(new Set(turn.options.map(answer => answer.textEn)).size, 4);
  assert.equal(turn.options.filter(answer => answer.isOptimal).length, 1);
  assert(turn.options.every(answer => answer.textAr && answer.feedbackAr && (answer.isOptimal ? answer.score === 10 : answer.score < 10)));
}
for (const code of ['en', 'de']) {
  const map = JSON.parse(fs.readFileSync(`public/data/app-i18n/realLifeSimulationsData/${code}.json`, 'utf8'));
  assert(map[visit.titleAr]);
  assert(map[visit.descriptionAr]);
  assert(visit.keyVocabulary.every(term => map[term.ar]));
  for (const turn of visit.turns.slice(1)) {
    assert(map[turn.textAr]);
    assert(map[turn.grammarTipAr]);
    for (const example of turn.grammarTipAr.match(/"[^"]+"/g)) assert(map[turn.grammarTipAr].includes(example));
    for (const answer of turn.options) {
      assert(map[answer.textAr]);
      assert(map[answer.feedbackAr]);
    }
  }
}
console.log('Doctor visit: 4 illustrated language-practice turns, 16 choices, rotated keys, English and German overlays, original reward');
