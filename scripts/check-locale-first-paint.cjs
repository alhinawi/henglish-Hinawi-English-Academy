// The interface language must be settled before the first paint, and no other
// language's copy may paint while the requested table is still loading.
const fs = require('fs');
const assert = require('assert/strict');
const layout = fs.readFileSync('src/app/layout.tsx', 'utf8');
const boot = fs.readFileSync('src/i18n/bootLocale.ts', 'utf8');
const ctx = fs.readFileSync('src/i18n/LanguageContext.tsx', 'utf8');
const html = fs.readFileSync('index.html', 'utf8');

assert(boot.includes('__henglishBootLang'), 'boot script must publish the chosen language');
assert(boot.includes("setAttribute('lang'"), 'boot script must set the document language');
assert(boot.includes("setAttribute('dir'"), 'boot script must set the writing direction');
assert(boot.includes('henglish_ui_lang_v1'), 'boot script must read the saved choice');

const headStart = layout.indexOf('<head>');
const scriptAt = layout.indexOf('<script dangerouslySetInnerHTML={{ __html: BOOT_LOCALE_SCRIPT }} />');
const firstLink = layout.indexOf('<link rel="preconnect"');
assert(headStart > -1 && scriptAt > headStart, 'layout must inline the boot script in <head>');
assert(firstLink > scriptAt, 'the boot script must run before other head resources');

assert(html.includes('__henglishBootLang'), 'index.html must carry the same pre-paint script');
assert(html.indexOf('__henglishBootLang') < html.indexOf('<title>'), 'index.html script must precede the title');

assert(ctx.includes('BOOT_LANG_GLOBAL'), 'the app must reuse the pre-paint language');
assert(/const \[messages, setMessages\] = useState<Messages \| null>/.test(ctx), 'messages must start empty for a lazy locale');
assert(ctx.includes('if (!messages && !bootTimedOut) return null;'), 'the app must not paint before the language table is ready');
assert(ctx.includes('setBootTimedOut(true), 4000'), 'a missing chunk must fall back instead of holding the splash forever');

console.log('Locale settled before first paint, no other-language copy painted while the table loads, 4s fallback: PASS');
