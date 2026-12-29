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

// No reply falls back to a generic note instead of its own meaning. The note may
// hide in the reply text itself or in the feedback that explains the mistake, so
// both are checked. A wrong reply also may not reuse another reply's feedback.
const GENERIC = /صياغة غير طبيعية|تحتاج تصحيح/;
function assertReplySpecificity(scenarios, label = '') {
  for (const scene of scenarios) {
    for (const turn of scene.turns) {
      const feedbacks = new Map();
      for (const option of turn.options) {
        const where = `${label}${scene.id}/${turn.id} "${option.textEn}"`;
        assert(!GENERIC.test(option.textAr), `${where} generic note in the reply text`);
        const feedback = option.feedbackAr ?? '';
        assert(!GENERIC.test(feedback), `${where} generic note in the feedback`);
        assert(feedback.trim().length > 0, `${where} has no feedback`);
        const shared = feedbacks.get(feedback.trim());
        assert(!shared, `${where} reuses the feedback of "${shared}"`);
        feedbacks.set(feedback.trim(), option.textEn);
      }
    }
  }
}
assertReplySpecificity(data);

// Self-check: the guard must reject a generic note injected into the feedback,
// which is the shape that once slipped through a reply-text-only check.
const injectedFeedback = JSON.parse(JSON.stringify(data));
injectedFeedback[0].turns[0].options[1].feedbackAr = 'صياغة غير طبيعية.';
assert.throws(() => assertReplySpecificity(injectedFeedback, 'self-check: '), /generic note in the feedback/, 'guard must reject a generic note in feedbackAr');
const copiedFeedback = JSON.parse(JSON.stringify(data));
copiedFeedback[0].turns[0].options[1].feedbackAr = copiedFeedback[0].turns[0].options[0].feedbackAr;
assert.throws(() => assertReplySpecificity(copiedFeedback, 'self-check: '), /reuses the feedback/, 'guard must reject copied feedback');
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

console.log('Real-Life overlays: every English value equals its source, no Arabic key carries two meanings, no generic reply note in text or feedback, no copied feedback, every scene title in all 29 overlays: PASS');
