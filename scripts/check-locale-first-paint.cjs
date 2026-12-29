// The interface language must be settled before the first paint, no other
// language's copy may paint while the requested table loads, and the pre-paint
// script must agree with initialUiLanguage on every input.
const fs = require('fs');
const vm = require('vm');
const ts = require('typescript');
const assert = require('assert/strict');

function load(path, deps = {}) {
  const c = { exports: {}, require: (name) => deps[name] };
  vm.runInNewContext(
    ts.transpileModule(fs.readFileSync(path, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    }).outputText,
    c,
  );
  return c.exports;
}

const languages = load('src/i18n/languages.ts');
const initial = load('src/i18n/initialLanguage.ts', { './languages': languages });
const boot = load('src/i18n/bootLocale.ts', { './languages': languages });
const SCRIPT = boot.BOOT_LOCALE_SCRIPT;
assert(typeof SCRIPT === 'string' && SCRIPT.length > 200, 'boot script must be a real script string');

// Run the shipped script exactly as the browser would, then compare it with the
// rule the app uses after hydration.
function runScript(script, search, saved, browserLanguages) {
  const attrs = {};
  const sandbox = {
    window: { location: { search } },
    document: {
      documentElement: {
        setAttribute(name, value) { attrs[name] = value; },
        getAttribute(name) { return attrs[name] ?? null; },
      },
    },
    localStorage: { getItem: () => saved ?? null },
    navigator: { languages: browserLanguages, language: browserLanguages[0] },
    URLSearchParams,
    console,
  };
  vm.runInNewContext(script, sandbox);
  return {
    lang: sandbox.window[boot.BOOT_LANG_GLOBAL],
    attrs,
  };
}

const CASES = [
  ['?lang=es', null, ['ar-EG']],
  ['?lang=tr', null, ['en-US']],
  ['?lang=ur', 'fr', ['en-GB']],
  ['?lang=xx', 'nl', ['en-US']],
  ['', 'pt', ['ar-EG']],
  ['', 'bad-code', ['ar-EG']],
  ['', null, ['ar']],
  ['', null, ['ar-EG']],
  ['', null, ['AR_ma']],
  ['', null, ['ar-SA']],
  ['', null, ['en-EG']],
  ['', null, ['en_EG']],
  ['', null, ['en-Latn-EG']],
  ['', null, ['fr-EG']],
  ['', null, ['en-US']],
  ['', null, ['de-DE']],
  ['', null, ['es-MX']],
  ['', null, ['ur-PK']],
  ['', null, ['en-x-EG']],
  ['', null, ['en-US-x-EG']],
  ['', null, ['en-US-u-rg-egzzzz']],
  ['', null, ['']],
  ['', null, ['???']],
  ['', null, []],
];

// index.html carries its own copy for the Vite build: run that one too, so the two
// shipped scripts cannot drift apart.
const htmlSource = fs.readFileSync('index.html', 'utf8');
const inlineStart = htmlSource.indexOf('(function(){try{');
const inlineEnd = htmlSource.indexOf('</script>', inlineStart);
assert(inlineStart > 0 && inlineEnd > inlineStart, 'index.html must carry the inline boot script');
const INLINE = htmlSource.slice(inlineStart, inlineEnd);

for (const [search, saved, nav] of CASES) {
  const fromUrl = new URLSearchParams(search).get('lang');
  const expected = initial.initialUiLanguage(fromUrl, saved, nav[0]);
  const info = languages.languageInfo(expected);
  const got = runScript(SCRIPT, search, saved, nav);
  const inline = runScript(INLINE, search, saved, nav);
  const label = `search=${JSON.stringify(search)} saved=${JSON.stringify(saved)} nav=${JSON.stringify(nav)}`;
  assert.equal(got.lang, expected, `boot language disagrees with initialUiLanguage for ${label}`);
  assert.equal(got.attrs.lang, expected, `html lang not set to ${expected} for ${label}`);
  assert.equal(got.attrs.dir, info.dir, `html dir not ${info.dir} for ${label}`);
  assert.equal(got.attrs['data-lang'], expected, `data-lang not ${expected} for ${label}`);
  assert.equal(inline.lang, expected, `index.html boot language disagrees for ${label}`);
  assert.equal(inline.attrs.lang, expected, `index.html html lang not ${expected} for ${label}`);
  assert.equal(inline.attrs.dir, info.dir, `index.html html dir not ${info.dir} for ${label}`);
}

// Behaviour, not just presence: the splash must outlive the wait, the fallback
// must correct lang/dir, and a runtime switch must use the same gate.
const layout = fs.readFileSync('src/app/layout.tsx', 'utf8');
const ctx = fs.readFileSync('src/i18n/LanguageContext.tsx', 'utf8');
const loader = fs.readFileSync('src/app/AppLoader.tsx', 'utf8');
const html = fs.readFileSync('index.html', 'utf8');

assert(layout.indexOf('<script dangerouslySetInnerHTML={{ __html: BOOT_LOCALE_SCRIPT }} />') > layout.indexOf('<head>'), 'boot script must be inlined in <head>');
assert(html.includes('id="boot-splash"'), 'index.html needs a pre-JS splash');
assert(!loader.includes('boot-splash'), 'AppLoader must not remove the splash on mount');
assert(ctx.includes("document.getElementById(SPLASH_ID)?.remove()"), 'the provider must remove the splash once ready');
const removeAt = ctx.indexOf("document.getElementById(SPLASH_ID)?.remove()");
assert(ctx.lastIndexOf('if (!messages) return;', removeAt) > ctx.lastIndexOf('useEffect', removeAt), 'the splash may only be removed when the table is in memory');
assert(ctx.includes('if (!messages) return <LocaleSplash />;'), 'the wait must show a splash, not a blank page');
assert(/setMessages\(STATIC\[FALLBACK_LANG\] as Messages\);\s*\n\s*setBootTimedOut\(true\);/.test(ctx), 'the fallback must render the fallback table');
// Both failure paths (a chunk that never lands, and a chunk that fails outright)
// must put the document on the fallback language.
assert(ctx.includes('const applyDocumentLanguage = (code: string) => {'), 'one helper must own the document language');
assert(ctx.includes("document.documentElement.setAttribute('data-lang', info.code);"), 'the helper must set lang, dir and data-lang');
const failureAt = ctx.indexOf('if (!m) {');
const timeoutAt = ctx.indexOf('setBootTimedOut(true);');
assert(failureAt > -1, 'the load path must handle a failed chunk');
assert(ctx.slice(failureAt, failureAt + 400).includes('applyDocumentLanguage(FALLBACK_LANG);'), 'a failed chunk must correct the document language');
assert(ctx.slice(timeoutAt, timeoutAt + 200).includes('applyDocumentLanguage(FALLBACK_LANG);'), 'the timeout must correct the document language');
assert(/if \(!STATIC\[lang\]\) \{\s*\n\s*setMessages\(null\);/.test(ctx), 'a runtime switch to a lazy locale must clear the table first');

console.log(`Locale settled before first paint, boot script agrees with initialUiLanguage on ${CASES.length} cases, splash until ready, fallback corrects lang/dir, switches gated: PASS`);
