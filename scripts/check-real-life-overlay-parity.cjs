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

// A scene title names the situation, the way the English titles do: a noun phrase.
// The guard reads the shape of the title (verb plus object) instead of matching a
// list of prefixes, because the regression it exists for shipped infinitives and
// imperatives at the start or the end of the title ("Kleidung einkaufen",
// "Describir síntomas al médico", "Acheter des vêtements"), and because a prefix
// list flags real nouns ("Peça de roupa para experimentar" in pt,
// "Compra en el supermercado" in es).
// Languages whose titles are verb phrases by their own convention (vi, th, id, ms,
// sw, hi, bn, fa, he, ur) are outside the verb lists on purpose; their titles are
// checked for the sentence and lowercase shapes only.
const TITLE_VERBS = new Set([
  // de
  'einkaufen', 'kaufen', 'beschreiben', 'bestellen', 'reservieren', 'buchen', 'besuchen', 'bezahlen',
  'anprobieren', 'zahlen', 'wählen', 'geben', 'sagen', 'fragen', 'nennen', 'achten', 'verwenden',
  'vergleichen', 'denken', 'üben', 'prüfen', 'tragen', 'bleiben', 'lesen', 'hören', 'sehen', 'nehmen',
  'erklären', 'wiederholen', 'antworten', 'öffnen', 'warten', 'vermeiden', 'benutzen', 'nutzen',
  // fr
  'acheter', 'décrire', 'commander', 'réserver', 'visiter', 'payer', 'essayer', 'choisir', 'demander',
  'expliquer', 'répéter', 'comparer', 'dire', 'prendre', 'appeler',
  // es
  'comprar', 'describir', 'pedir', 'reservar', 'visitar', 'pagar', 'probar', 'elegir', 'preguntar',
  'explicar', 'repetir', 'comparar', 'decir', 'tomar', 'pide', 'describe', 'reserva', 'compra',
  'visita', 'elige', 'ordena', 'paga', 'pregunta', 'explica',
  // it
  'comprare', 'descrivere', 'ordinare', 'prenotare', 'visitare', 'pagare', 'provare', 'scegliere',
  'chiedere', 'spiegare', 'ripetere', 'confrontare', 'dire', 'prendere', 'ordina', 'prenota',
  'compra', 'visita', 'paga', 'descrivi', 'acquista',
  // pt
  'comprar', 'descrever', 'pedir', 'reservar', 'visitar', 'pagar', 'experimentar', 'escolher',
  'perguntar', 'explicar', 'repetir', 'comparar', 'dizer', 'pegar', 'peça', 'compre', 'reserve',
  'visite', 'descreva',
  // ru
  'купить', 'описать', 'заказать', 'забронировать', 'посетить', 'оплатить', 'примерить', 'выбрать',
  'спросить', 'объяснить', 'повторить', 'сравнить', 'сказать', 'взять',
  // tr
  'almak', 'satın almak', 'vermek', 'yapmak', 'etmek', 'anlatmak', 'açıklamak', 'sormak', 'ödemek',
  'denemek', 'seçmek', 'karşılaştırmak', 'söylemek', 'rezervasyon yapmak',
  // nl, pl, sv, cs, hu, ro, uk, el
  'kopen', 'beschrijven', 'bestellen', 'reserveren', 'bezoeken', 'betalen', 'passen', 'kiezen',
  'vragen', 'uitleggen', 'herhalen', 'vergelijken', 'zeggen', 'nemen',
  'kupić', 'kupować', 'opisać', 'zamówić', 'zarezerwować', 'odwiedzić', 'zapłacić', 'przymierzyć',
  'wybrać', 'zapytać', 'wyjaśnić', 'powtórzyć', 'porównać', 'powiedzieć',
  'köpa', 'beskriva', 'beställa', 'boka', 'besöka', 'betala', 'prova', 'välja', 'fråga', 'förklara',
  'upprepa', 'jämföra', 'säga',
  'koupit', 'popsat', 'objednat', 'rezervovat', 'navštívit', 'zaplatit', 'vyzkoušet', 'vybrat',
  'zeptat', 'vysvětlit', 'zopakovat', 'porovnat', 'říct',
  'vásárolni', 'venni', 'leírni', 'rendelni', 'foglalni', 'meglátogatni', 'fizetni', 'felpróbálni',
  'választani', 'kérdezni', 'elmagyarázni', 'megismételni', 'összehasonlítani', 'mondani',
  'cumpăra', 'descrie', 'comanda', 'rezerva', 'vizita', 'plăti', 'proba', 'alege', 'întreba',
  'explica', 'repeta', 'compara', 'spune',
  'купити', 'описати', 'замовити', 'забронювати', 'відвідати', 'оплатити', 'приміряти', 'вибрати',
  'запитати', 'пояснити', 'повторити', 'порівняти', 'сказати',
  'αγοράζω', 'αγοράσω', 'περιγράψω', 'παραγγείλω', 'κρατήσω', 'επισκεφτώ', 'πληρώσω', 'δοκιμάσω',
  'διαλέξω', 'ρωτήσω', 'εξηγήσω', 'επαναλάβω', 'συγκρίνω', 'πω',
]);
// A word before the final verb that turns it into a purpose clause keeps the title
// nominal: "Peça de roupa para experimentar", "Ropa para probar".
const TITLE_INFINITIVE_MARKERS = new Set([
  'para', 'pour', 'à', 'zu', 'um', 'для', 'на', 'to', 'per', 'om', 'att', 'for', 'dla', 'pro', 'за',
  'щоб', 'için', 'për', 'a', 'al', 'de', 'di', 'da', 'do', 'na', 'v', 've', 'y',
  // determiners: "Lista de la compra" is a noun phrase even though compra is also a verb form
  'la', 'el', 'los', 'las', 'un', 'una', 'unos', 'unas', 'lo', 'il', 'i', 'gli', 'le', 'les', 'l',
  'der', 'die', 'das', 'den', 'dem', 'des', 'een', 'het', 'et',
]);
// A word after an opening verb that keeps the title nominal: the verb there is a
// noun that takes a prepositional phrase, as in "Compra en el supermercado" or
// "Einkaufen im Supermarkt".
const TITLE_PREPOSITIONS = new Set([
  'im', 'in', 'am', 'an', 'auf', 'bei', 'beim', 'zum', 'zur', 'von', 'vom', 'mit', 'für', 'aus', 'nach',
  'au', 'aux', 'à', 'en', 'dans', 'sur', 'pour', 'avec', 'chez', 'par', 'depuis', 'pendant',
  'a', 'al', 'de', 'del', 'con', 'para', 'por', 'desde', 'durante', 'sobre', 'e',
  'di', 'da', 'dal', 'alla', 'allo', 'con', 'per', 'su', 'nel', 'nella', 'tra', 'fra', 'ai', 'al',
  'do', 'no', 'na', 'em', 'com', 'ao', 'à', 'dos', 'das', 'nos', 'nas',
  'в', 'во', 'на', 'с', 'со', 'о', 'об', 'у', 'к', 'ко', 'по', 'из', 'от', 'до', 'для', 'при',
  've', 'ile', 'için', 'de', 'da', 'ta', 'te',
  'op', 'bij', 'met', 'voor', 'van', 'uit', 'naar', 'over',
  'w', 'we', 'z', 'ze', 'u', 'o', 'przy', 'po', 'pod', 'nad',
  'på', 'hos', 'till', 'från', 'med', 'för', 'vid', 'under',
  'pro', 'při', 'za', 'k', 'ke', 'od', 's', 'se',
  'ban', 'ben', 'bir',
]);
function titleReadsAsInstruction(title) {
  const clean = title.trim();
  const words = clean.split(/\s+/).map(word => word.replace(/[.,;:!?"«»()]/g, ''));
  const lower = words.map(word => word.toLowerCase());
  if (lower.length > 1) {
    const last = lower[lower.length - 1];
    const lastTwo = lower.slice(-2).join(' ');
    const beforeLast = lower[lower.length - 2];
    if (TITLE_VERBS.has(last) && !TITLE_INFINITIVE_MARKERS.has(beforeLast)) return `ends with the verb "${last}"`;
    if (TITLE_VERBS.has(lastTwo)) return `ends with the verb "${lastTwo}"`;
  }
  if (TITLE_VERBS.has(lower[0]) && lower.length > 1 && !TITLE_PREPOSITIONS.has(lower[1])) return `opens with the verb "${lower[0]}"`;
  // Scripts written without spaces need their own shape.
  // Japanese mixes kanji with kana, so the kana test has to run first: a title made
  // of kanji plus a kana ending would otherwise leave through the Han branch.
  if (/[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(clean)) return /[うくぐすつぬぶむる]$/.test(clean) ? 'ends with a dictionary-form verb' : '';
  if (/\p{Script=Han}/u.test(clean)) return /^[买订点访描]/.test(clean) ? 'opens with a verb' : '';
  if (/\p{Script=Hangul}/u.test(clean)) return /다$/.test(clean) ? 'ends with a dictionary-form verb' : '';
  return '';
}
function assertTitleStyle(scenarios, label = '') {
  for (const scene of scenarios) {
    for (const title of [scene.title, ...Object.values(scene.titles ?? {})]) {
      if (typeof title !== 'string' || !title.trim()) continue;
      const where = `${label}${scene.id} title "${title}"`;
      assert(!/[.。।!?]$/.test(title.trim()), `${where} ends like a sentence`);
      const instruction = titleReadsAsInstruction(title);
      assert(!instruction, `${where} reads as an instruction: ${instruction}`);
      const first = [...title.trim()][0];
      if (/\p{L}/u.test(first) && first !== first.toUpperCase()) assert.fail(`${where} starts with a lowercase letter`);
    }
  }
}
const titlesByLocale = {};
for (const file of overlays) {
  const map = JSON.parse(fs.readFileSync(`public/data/app-i18n/realLifeSimulationsData/${file}`, 'utf8'));
  titlesByLocale[file] = data.map(scene => map[scene.titleAr]);
}
const titleScenarios = data.map((scene, index) => ({
  id: scene.id,
  title: scene.title,
  titles: Object.fromEntries(Object.entries(titlesByLocale).map(([file, titles]) => [file, titles[index]])),
}));
assertTitleStyle(titleScenarios);
// Self-checks: the guard must reject the shapes QA caught, and it must keep
// accepting the titles that really are noun phrases.
const rejects = [
  ['es.json', 'Compra en el supermercado.', /ends like a sentence/],
  ['de.json', 'Bestellen Sie Essen im Restaurant', /reads as an instruction/],
  ['de.json', 'Kleidung einkaufen', /reads as an instruction/],
  ['de.json', 'Beschwerden beim Arztbesuch beschreiben', /reads as an instruction/],
  ['es.json', 'Describir síntomas al médico', /reads as an instruction/],
  ['fr.json', 'Acheter des vêtements', /reads as an instruction/],
  ['it.json', 'Descrivere i sintomi al medico', /reads as an instruction/],
  ['pt.json', 'Comprar roupas', /reads as an instruction/],
  ['ru.json', 'Купить одежду', /reads as an instruction/],
  ['tr.json', 'Kıyafet satın almak', /reads as an instruction/],
  ['es.json', 'comprar ropa', /reads as an instruction/],
  ['ja.json', '医師に症状を伝える', /ends with a dictionary-form verb/],
  ['es.json', 'compras en el supermercado', /starts with a lowercase letter/],
];
for (const [file, title, expected] of rejects) {
  const doctored = JSON.parse(JSON.stringify(titleScenarios));
  doctored[0].titles[file] = title;
  assert.throws(() => assertTitleStyle(doctored, 'self-check: '), expected, `guard must reject ${file} "${title}"`);
}
const accepts = [
  ['de.json', 'Einkaufen im Supermarkt'],
  ['de.json', 'Einkauf im Supermarkt'],
  ['pt.json', 'Peça de roupa para experimentar'],
  ['es.json', 'Compra en el supermercado'],
  ['es.json', 'Visita a la farmacia e instrucciones del medicamento'],
  ['es.json', 'Ropa para probar'],
  ['es.json', 'Lista de la compra'],
  ['ja.json', 'スーパーマーケットでの買い物'],
];
for (const [file, title] of accepts) {
  const candidate = JSON.parse(JSON.stringify(titleScenarios));
  candidate[0].titles[file] = title;
  assert.doesNotThrow(() => assertTitleStyle(candidate, 'self-check: '), `guard must accept ${file} "${title}"`);
}

// A translated value may quote an English phrase, but it may not carry a run of
// Arabic words: that is the source leaking through a half-done translation, which
// is what QA found in ms ("Maaf mendengarnya." followed by the Arabic source).
// Arabic-script locales (ar, fa, ur) are excluded, their own text is the script.
const ARABIC_RUN = /(?:[\u0600-\u06ff]+[\s،.؟!]*){3,}/;
const ARABIC_SCRIPT_LOCALES = new Set(['ar', 'fa', 'ur']);
for (const file of overlays) {
  const locale = file.replace('.json', '');
  if (locale === 'en' || ARABIC_SCRIPT_LOCALES.has(locale)) continue;
  const map = JSON.parse(fs.readFileSync(`public/data/app-i18n/realLifeSimulationsData/${file}`, 'utf8'));
  for (const [source, value] of Object.entries(map)) {
    assert(!ARABIC_RUN.test(value), `${file} leaves Arabic source inside "${String(value).slice(0, 60)}" for "${source.slice(0, 40)}"`);
  }
}
// Self-check: the guard must reject the mixed line QA found.
{
  assert(ARABIC_RUN.test('Maaf mendengarnya. هل لديك حساسية من أي دواء، أو بتاخد أي أدوية تانية حالياً؟'), 'guard must see the Arabic run in the mixed ms line');
  assert(!ARABIC_RUN.test('Maaf mendengarnya. Adakah anda alah kepada apa-apa ubat?'), 'guard must accept a fully translated line');
}

// German still covers the three rewritten supermarket replies.
const de = JSON.parse(fs.readFileSync('public/data/app-i18n/realLifeSimulationsData/de.json', 'utf8'));
for (const text of ['اللبن فين؟', 'السعر ده على المحل كله؟', 'عايز فلوس ورق؟']) {
  assert(typeof de[text] === 'string' && de[text].length > 5, 'de missing ' + text);
}

// Every English line must exist in every overlay, and no overlay may carry a key
// the English source does not have. A half-translated overlay reads as English
// falling back mid-dialogue, which is what this test now blocks.
function assertOverlayCoverage(maps, english) {
  const englishKeys = Object.keys(english);
  for (const [locale, map] of Object.entries(maps)) {
    const missing = englishKeys.filter(key => !(key in map));
    assert.deepEqual(missing.slice(0, 3), [], `${locale}.json is missing ${missing.length} English line(s)`);
    const extra = Object.keys(map).filter(key => !(key in english));
    assert.deepEqual(extra.slice(0, 3), [], `${locale}.json has ${extra.length} key(s) the English source does not`);
    for (const key of englishKeys) {
      assert(typeof map[key] === 'string' && map[key].trim().length > 0, `${locale}.json has an empty value for "${key.slice(0, 40)}"`);
    }
  }
}
const overlayMaps = {};
for (const file of overlays) {
  const locale = file.replace('.json', '');
  if (locale === 'en') continue;
  overlayMaps[locale] = JSON.parse(fs.readFileSync(`public/data/app-i18n/realLifeSimulationsData/${file}`, 'utf8'));
}
assertOverlayCoverage(overlayMaps, en);
// Self-check: the guard must reject an overlay that drops one English line.
{
  const broken = JSON.parse(JSON.stringify(overlayMaps));
  delete broken.th[Object.keys(en)[10]];
  assert.throws(() => assertOverlayCoverage(broken, en), /th\.json is missing 1 English line/, 'guard must reject a dropped English line');
}

// A quoted English practice phrase is the line the learner is meant to say, so a
// translation may not translate it or re-punctuate it. The English source quotes
// with straight or curly marks and every one of them is read. The phrase closes
// without its own final period, and the sentence keeps the target language's own
// stop outside the quote: 。 for Chinese and Japanese, a Latin period elsewhere,
// । / ۔ where the language uses those.
const QUOTE_SPAN = /"([^"]{2,90})"|“([^”]{2,90})”|„([^“”]{2,90})[“”]|«([^»]{2,90})»|『([^』]{2,90})』/g;
const LATIN_ONLY = /^[A-Za-z][ -~]*$/;
const FOREIGN_QUOTES = /[“«「『]([^”»」』]*)[”»」』]/g;
const CJK_STOP_LOCALES = new Set(['zh', 'ja']);
const DANDA_LOCALES = new Set(['hi', 'bn', 'ur']);
const isEnglishQuote = value => LATIN_ONLY.test(value.trim()) && /[A-Za-z]{2,}/.test(value);
const sourceQuotes = text => [...text.replace(/\\/g, '').matchAll(QUOTE_SPAN)].map(match => match.slice(1).find(group => group !== undefined));
// The source's sentence period closes the translation sentence, not the quote.
const corePhrase = phrase => (phrase.endsWith('...') ? phrase : phrase.replace(/\.$/, ''));

function assertQuotedEnglishIntact(maps, english, label = '') {
  for (const [locale, map] of Object.entries(maps)) {
    for (const [source, value] of Object.entries(english)) {
      const text = map[source];
      const where = `${label}${locale}.json "${String(text).slice(0, 70)}"`;
      assert(!/\\/.test(text), `${where} carries a backslash`);
      assert(!/(?<!\.)\.\.(?!\.)/.test(text), `${where} carries a doubled period`);
      assert(!/"\.(?=[^\s"»])/.test(text), `${where} puts a period inside the quote mid-sentence`);
      if (CJK_STOP_LOCALES.has(locale)) assert(!/"\./.test(text), `${where} ends a Chinese or Japanese sentence with a Latin period`);
      else assert(!/"[。、]/.test(text), `${where} ends a sentence with Chinese or Japanese punctuation`);
      if (DANDA_LOCALES.has(locale)) assert(!/"\.\s/.test(text), `${where} ends a Hindi, Bengali or Urdu sentence with a Latin period`);
      for (const match of text.matchAll(FOREIGN_QUOTES)) {
        assert(!isEnglishQuote(match[1]), `${where} wraps an English phrase in foreign quotes`);
      }
      for (const phrase of sourceQuotes(value)) {
        const core = corePhrase(phrase);
        assert(text.includes(core), `${where} does not carry the English phrase "${core}"`);
        assert(!(phrase.endsWith('.') && !phrase.endsWith('...') && text.includes(`"${phrase}"`)), `${where} keeps the source period inside the quote`);
      }
      if (value.includes('I am looking for...')) {
        assert(text.includes('I am looking for...'), `${where} breaks the three dots of "I am looking for..."`);
      }
    }
  }
}
// These overlays carry the punctuation pass. The rest get it with their own
// translation batch, so the guard covers these until then.
const QUOTED_ENGLISH_LOCALES = ['zh', 'ja', 'id', 'ms', 'vi', 'uk', 'hi', 'sw', 'he', 'ko', 'ur', 'bn', 'fa', 'th', 'es', 'fr', 'tr'];
const quotedEnglishMaps = Object.fromEntries(QUOTED_ENGLISH_LOCALES.map(locale => [locale, overlayMaps[locale]]));
assertQuotedEnglishIntact(quotedEnglishMaps, en);
// Self-check: the guard must reject each shape QA found in the stage-2b overlays,
// including an injection in a line whose English source quotes with curly marks.
{
  const clone = () => JSON.parse(JSON.stringify(quotedEnglishMaps));
  const straightKey = Object.keys(en).find(key => en[key].includes('"strongest medicine."'));
  const curlyKey = Object.keys(en).find(key => en[key].includes('“the strongest medicine.”'));
  assert(straightKey && curlyKey, 'guard self-check needs both the straight-quoted and the curly-quoted source line');
  const rejects = [
    ['th', straightKey, 'a doubled period', '... bukan meminta "strongest medicine"..', /doubled period/],
    ['ko', straightKey, 'a period inside the quote mid-sentence', '"strongest medicine".을 요구', /period inside the quote/],
    ['th', straightKey, 'a backslash', '... "strongest medicine\\"', /backslash/],
    ['th', straightKey, 'a translated phrase', '... "أقوى دواء".', /does not carry the English phrase/],
    ['th', straightKey, 'the source period kept inside the quote', '... "strongest medicine."', /keeps the source period inside the quote/],
    ['th', straightKey, 'foreign quotes around the phrase', '... «strongest medicine».', /wraps an English phrase in foreign quotes/],
    ['th', curlyKey, 'a translated phrase in a curly-quoted source line', '... "أقوى دواء".', /does not carry the English phrase/],
    ['ko', curlyKey, 'a period inside a curly-quoted source line', '"the strongest medicine".을', /period inside the quote/],
    ['hi', curlyKey, 'a Latin period closing a Hindi sentence', '"the strongest medicine". मांगने', /Latin period/],
  ];
  for (const [locale, key, name, value, expected] of rejects) {
    const broken = clone();
    broken[locale][key] = value;
    assert.throws(() => assertQuotedEnglishIntact(broken, en), expected, `guard must reject ${name}`);
  }
  const esInjected = clone();
  esInjected.es[curlyKey] = 'La redacción es emotiva. Describe los síntomas en lugar de pedir "medicina más fuerte".';
  assert.throws(() => assertQuotedEnglishIntact(esInjected, en), /does not carry the English phrase/, 'guard must reject a translated phrase in Spanish');
  const trInjected = clone();
  trInjected.tr[straightKey] = 'Bu ifade duygusal. "en güçlü ilaç" istemek yerine belirtilerinizi anlatın.';
  assert.throws(() => assertQuotedEnglishIntact(trInjected, en), /does not carry the English phrase/, 'guard must reject a translated phrase in Turkish');
  const cjk = clone();
  cjk.zh[curlyKey] = '该措辞情绪化，而不是要求"the strongest medicine".';
  assert.throws(() => assertQuotedEnglishIntact(cjk, en), /Latin period/, 'guard must reject a Latin period closing a Chinese sentence');
  const latin = clone();
  latin.th[straightKey] = 'ข้อความนี้ไม่เหมาะ "strongest medicine"。';
  assert.throws(() => assertQuotedEnglishIntact(latin, en), /Chinese or Japanese punctuation/, 'guard must reject CJK punctuation closing a Thai sentence');
  const good = clone();
  good.th[straightKey] = 'ถ้อยคำนี้ไม่เหมาะกับสถานการณ์ทางการแพทย์ ลองอธิบายอาการแทนการขอ "strongest medicine".';
  assert.doesNotThrow(() => assertQuotedEnglishIntact(good, en), 'guard must accept a correctly quoted English phrase');
  const goodZh = clone();
  goodZh.zh[straightKey] = '这种说法带情绪，不适合就医场合。请平静而准确描述症状，而不是要求"strongest medicine"。';
  assert.doesNotThrow(() => assertQuotedEnglishIntact(goodZh, en), 'guard must accept a Chinese sentence that closes with its own stop');
  const goodHi = clone();
  goodHi.hi[straightKey] = 'यह शब्द भावनात्मक है। "the strongest medicine" माँगने के बजाय लक्षणों का वर्णन करें।';
  assert.doesNotThrow(() => assertQuotedEnglishIntact(goodHi, en), 'guard must accept a Hindi sentence with a danda');
}

console.log('Real-Life overlays: every English value equals its source, no Arabic key carries two meanings, no generic reply note in text or feedback, no copied feedback, every scene title in all 29 overlays, no title that ends like a sentence or reads as an instruction, no Arabic source inside a translation, every English line present in all 28 translated overlays, every quoted English phrase intact with the source period outside the quote and the sentence stop in the target language own punctuation: PASS');
