const assert = require('node:assert/strict');
const fs = require('node:fs');
const data = JSON.parse(fs.readFileSync('src/data/realLifeSimulationsData.ts', 'utf8').split('export const REAL_LIFE_SCENARIOS: SimulationScenario[] = ')[1].trim().replace(/;$/, ''));
const overlays = fs.readdirSync('public/data/app-i18n/realLifeSimulationsData').filter(file => file.endsWith('.json'));
assert.equal(overlays.length, 29);

const en = JSON.parse(fs.readFileSync('public/data/app-i18n/realLifeSimulationsData/en.json', 'utf8'));
const problems = [];
for (const scene of data) {
  if (en[scene.titleAr] !== scene.title) problems.push(`${scene.id} title`);
  for (const turn of scene.turns) {
    if (en[turn.textAr] !== turn.textEn) problems.push(`${scene.id}/${turn.id} prompt`);
    for (const option of turn.options) {
      if (en[option.textAr] !== option.textEn) problems.push(`${scene.id}/${turn.id} reply "${option.textEn}"`);
    }
  }
}
assert.deepEqual(problems, [], 'English overlay must repeat the English source exactly');

// One Arabic key may not stand for two different English lines.
const meanings = new Map();
for (const scene of data) {
  for (const turn of scene.turns) {
    for (const [ar, text] of [[turn.textAr, turn.textEn], ...turn.options.map(option => [option.textAr, option.textEn])]) {
      if (meanings.has(ar) && meanings.get(ar) !== text) throw new Error(`shared Arabic key: ${ar} -> "${meanings.get(ar)}" and "${text}"`);
      meanings.set(ar, text);
    }
  }
}

// No reply falls back to a generic note instead of its own meaning.
const GENERIC = /صياغة غير طبيعية|تحتاج تصحيح/;
for (const scene of data) {
  for (const turn of scene.turns) {
    for (const option of turn.options) {
      assert(!GENERIC.test(option.textAr), `${scene.id}/${turn.id} generic note for "${option.textEn}"`);
    }
  }
}
for (const file of overlays) {
  const map = JSON.parse(fs.readFileSync(`public/data/app-i18n/realLifeSimulationsData/${file}`, 'utf8'));
  assert(Object.values(map).every(value => typeof value === 'string' && value.trim().length > 0), `${file} empty translation`);
  // Every scene title must be translated in every locale; a renamed scene may not
  // leave 27 overlays on the old name (they would fall back to the Arabic title).
  for (const scene of data) {
    assert(typeof map[scene.titleAr] === 'string' && map[scene.titleAr].trim().length > 0, `${file} missing scene title ${scene.titleAr}`);
  }
}

// German still covers the three rewritten supermarket replies.
const de = JSON.parse(fs.readFileSync('public/data/app-i18n/realLifeSimulationsData/de.json', 'utf8'));
for (const text of ['اللبن فين؟', 'السعر ده على المحل كله؟', 'عايز فلوس ورق؟']) {
  assert(typeof de[text] === 'string' && de[text].length > 5, 'de missing ' + text);
}

console.log('Real-Life overlays: every English value equals its source, no Arabic key carries two meanings, no generic reply note, every scene title in all 29 overlays: PASS');
