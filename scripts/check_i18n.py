#!/usr/bin/env python3
"""i18n gates for CI:
1. Key parity - the reviewed locales (ar/en/de) must carry exactly the same
   key set as en.json (the fallback). Machine-generated locales only warn on
   drift: missing keys fall back to English at runtime, and delta translation
   PRs catch them up.
2. Arabic ratchet - no new hardcoded Arabic UI strings in components. Counts
   per file may only shrink against scripts/i18n-arabic-baseline.json.
"""
import glob, json, os, re, sys

fail = False

# --- gate 1: locale key parity (strict for reviewed locales, warn-only for machine ones) ---
REVIEWED = {'ar', 'en', 'de'}
locales = sorted(glob.glob('src/i18n/locales/*.json'))
sets = {}
for path in locales:
    sets[path] = set(json.load(open(path, encoding='utf-8')).keys())
base = sets.get('src/i18n/locales/en.json')
if base is None:
    print('FAIL: src/i18n/locales/en.json missing'); sys.exit(1)
for path, keys in sets.items():
    missing = base - keys
    extra = keys - base
    if not missing and not extra:
        continue
    lang = os.path.basename(path).removesuffix('.json')
    detail = f'missing {len(missing)} {sorted(missing)[:5]} extra {len(extra)} {sorted(extra)[:5]}'
    if lang in REVIEWED:
        fail = True
        print(f'FAIL parity {path}: {detail}')
    else:
        print(f'WARN parity {path}: {detail} (falls back to en until next delta)')

# --- gate 3: no value may be the English source string (ratcheted baseline) ---
# Key parity only proves a key exists. A locale can carry the English sentence as its
# value and still pass, which is how untranslated copy reached the French and Turkish
# UI. Every value must differ from en.json unless the key is language-neutral (exam
# names, unit codes, voice names) or the pair is listed as outstanding debt in
# scripts/i18n-identical-baseline.json. That baseline may only shrink: a listed pair
# that is now translated, or whose key changed, fails until the file is updated.
NEUTRAL_KEYS = {'at.defaultVoice', 'dash.heroXp', 'as.seconds'}
# Words the product keeps in English in every market on purpose: they are its own
# vocabulary, not untranslated copy. Declared here so the exception is explicit and
# reviewable instead of hiding as a per-locale line in the baseline file.
COGNATE = {
    'sport', 'model', 'media', 'video', 'slang', 'bronze', 'leaderboard',
    'hindi', 'quiz', 'avatar',
}
# Keys scripts/grammar-glossary.mjs writes into the locale files. Read from its own
# overrides file so a newly generated key is covered without editing this gate.
GENERATED_KEYS = set()
if os.path.exists('scripts/i18n/grammar-overrides.json'):
    for _entry in json.load(open('scripts/i18n/grammar-overrides.json', encoding='utf-8')).values():
        GENERATED_KEYS.update((_entry.get('ui') or {}).keys())
# Labels the sourced glossary keeps as canonical English (some tense names have no
# sourced translation) are correct English by policy, not untranslated debt.
GLOSSARY = json.load(open('scripts/i18n/grammar-glossary.json', encoding='utf-8'))
GLOSSARY_BY_EN = {t['english'].strip().lower(): tid for tid, t in GLOSSARY['terms'].items()}
def glossary_english(lang, key, value):
    tid = GLOSSARY_BY_EN.get(value.strip().lower())
    if not tid:
        return False
    entry = GLOSSARY['terms'][tid]['locales'].get(lang)
    return bool(entry and entry.get('status') == 'canonical-english')
NEUTRAL_RE = re.compile(r'^[A-Z0-9][A-Z0-9 .+/-]{0,5}$')
en_all = json.load(open('src/i18n/locales/en.json', encoding='utf-8'))
baseline_path = 'scripts/i18n-identical-baseline.json'
baseline = json.load(open(baseline_path, encoding='utf-8')) if os.path.exists(baseline_path) else {}
debt_total = 0
for path, keys in sets.items():
    lang = os.path.basename(path).removesuffix('.json')
    if lang == 'en':
        continue
    data = json.load(open(path, encoding='utf-8'))
    grandfathered = set(baseline.get(lang, []))
    identical = []
    for k, v in data.items():
        src = en_all.get(k)
        if not isinstance(v, str) or not isinstance(src, str) or not v.strip() or v.strip() != src.strip():
            continue
        # Medal titles are names (exam name + number); grammar and quick-lesson labels
        # are emitted by scripts/grammar-glossary.mjs from the sourced glossary, so a hand
        # edit there would drift against the generator. Only the keys the generator
        # actually owns are skipped: anything it leaves to the locales, such as
        # grammar.item.relativeClauses, is checked like every other string.
        if k.startswith('badges.name.') or k.startswith('header.quickLesson.') or k in GENERATED_KEYS:
            continue
        # Names: sample names, studio signatures, theme and venue names.
        if k in NEUTRAL_KEYS or k.startswith('w3.loc.') and k.endswith('.name') or k in ('st.signature.name', 'st.mint.name', 'st.rose.name', 'am.gateTitle', 'reg.fullNamePlaceholder'):
            continue
        if v.strip().lower() in COGNATE:
            continue
        if k in NEUTRAL_KEYS or NEUTRAL_RE.fullmatch(v.strip()) or glossary_english(lang, k, v):
            continue
        identical.append(k)
    # Grandfathering covers single words and names only (Home, Email, Password).
    # A value that is a whole English phrase is never debt: it is a leak.
    multiword = sorted(k for k in identical if ' ' in (en_all.get(k) or '').strip())
    if multiword:
        fail = True
        print(f'FAIL sentence {path}: {len(multiword)} multi-word value(s) still the English source: {multiword[:5]}')
    new_leaks = sorted(set(identical) - grandfathered)
    if new_leaks:
        fail = True
        print(f'FAIL identical {path}: {len(new_leaks)} value(s) still the English source: {new_leaks[:5]}')
    stale = sorted(grandfathered - set(identical))
    if stale:
        fail = True
        print(f'FAIL baseline {path}: {len(stale)} listed key(s) no longer identical: {stale[:5]} (remove them from {baseline_path})')
    debt_total += len(grandfathered & set(identical))

# --- gate 2: arabic ratchet ---
baseline = json.load(open('scripts/i18n-arabic-baseline.json', encoding='utf-8'))
files = [f for f in glob.glob('src/**/*.ts', recursive=True) + glob.glob('src/**/*.tsx', recursive=True)
         if not f.startswith('src/i18n/') and not f.startswith('src/data/') and not f.startswith('src/services/')]
STR = re.compile(r'(["\'`])((?:(?!\1).)*[\u0600-\u06FF](?:(?!\1).)*)\1')
JSX = re.compile(r'>([^<>{}\n]*[\u0600-\u06FF][^<>{}\n]*)<')
new_total = 0
for f in files:
    src = open(f, encoding='utf-8').read()
    n = sum(1 for m in STR.finditer(src) if len(m.group(2).strip()) >= 2)
    n += sum(1 for m in JSX.finditer(src) if len(m.group(1).strip()) >= 2)
    new_total += n
    allowed = baseline.get(f, 0)
    if n > allowed:
        fail = True
        print(f'FAIL arabic {f}: {n} strings (baseline {allowed}). Move UI strings to src/i18n/locales.')

print(f'i18n check: {len(locales)} locales, {len(base)} keys each; arabic UI strings {new_total} (baseline {sum(baseline.values())}); English-identical values outstanding {debt_total}')
# Existing glossary-protected labels must not regress after machine emission.
import subprocess
if subprocess.run(['node', 'scripts/grammar-glossary.mjs', '--check']).returncode:
    fail = True
sys.exit(1 if fail else 0)
