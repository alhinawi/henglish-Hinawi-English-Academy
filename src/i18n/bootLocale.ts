// ==============================================================================
// HENGLISH - PRE-PAINT UI LANGUAGE
// The interface language must be settled before the first paint. Without this,
// a static page paints its prerendered Arabic/English shell, then the app reads
// ?lang= and swaps: a cold load of /real-life?lang=es showed English for several
// seconds. This script runs in <head>, before any body content is painted, and
// records the choice for the app to reuse.
//
// It only reads a URL preference, a saved preference and the browser locale.
// No IP lookup, country service or paid API.
// ==============================================================================
import { LANGUAGES } from './languages';

const CODES = LANGUAGES.map((language) => language.code);
const RTL = LANGUAGES.filter((language) => language.dir === 'rtl').map((language) => language.code);

export const BOOT_LANG_GLOBAL = '__henglishBootLang';

// Kept as a plain string: it is inlined into the prerendered HTML and must run
// without the app bundle. index.html carries the same logic for the Vite build.
export const BOOT_LOCALE_SCRIPT = `(function(){try{
var codes=${JSON.stringify(CODES)},rtl=${JSON.stringify(RTL)},lang=null;
try{var q=new URLSearchParams(window.location.search).get('lang');if(q&&codes.indexOf(q)>-1)lang=q;}catch(e){}
if(!lang){try{var s=localStorage.getItem('henglish_ui_lang_v1');if(s&&codes.indexOf(s)>-1)lang=s;}catch(e){}}
if(!lang){var list=(navigator.languages&&navigator.languages.length)?navigator.languages:[navigator.language||''];var tag=(list[0]||'').replace(/_/g,'-').split('-');var primary=(tag[0]||'').toLowerCase();var cut=-1;for(var i=0;i<tag.length;i++){if(tag[i].length===1){cut=i;break;}}var base=cut<0?tag:tag.slice(0,cut);var region=null;for(var j=1;j<base.length;j++){if(/^[A-Za-z]{2}$|^[0-9]{3}$/.test(base[j])){region=base[j].toUpperCase();break;}}if(/^[a-z]{2,3}$/.test(primary)){lang=(primary==='ar'||region==='EG')?'ar':'en';}}
if(!lang)lang='ar';
window.${BOOT_LANG_GLOBAL}=lang;
document.documentElement.setAttribute('lang',lang);
document.documentElement.setAttribute('dir',rtl.indexOf(lang)>-1?'rtl':'ltr');
document.documentElement.setAttribute('data-lang',lang);
}catch(e){}})();`;
