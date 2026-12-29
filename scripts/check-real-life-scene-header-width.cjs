// The focused scene header keeps the back button, the scene title and the score
// chip on one row on desktop. On a narrow phone the title must take its own full
// width row instead of being squeezed between them: at 320px the old single row
// left the title a 24px column and it wrapped one letter per line.
const fs = require('fs');
const assert = require('assert/strict');
const source = fs.readFileSync('src/views/RealLifeEnglishPage.tsx', 'utf8');
assert(source.includes('flex flex-wrap items-center gap-x-3 gap-y-1.5'), 'scene header row must wrap');
assert(source.includes('order-3 w-full min-w-0 sm:order-none sm:w-auto sm:flex-1'), 'scene title block must take a full width row below 640px and flex again on desktop');
assert(!source.includes('<div className="flex-1 min-w-0">\n            <h1 className="text-sm font-black'), 'scene title may not sit in a flexible single row at 320px');
console.log('Real-life scene header wraps the title onto its own full width row below 640px, so a 320px screen keeps a readable title PASS');
