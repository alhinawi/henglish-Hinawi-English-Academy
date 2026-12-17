# Doctor visit dialogue

The fictional B1 doctor visit grows from one turn to four. Learners describe symptoms, explain a time-of-day pattern, compare a change since the start, and ask for the meaning of an unfamiliar phrase. This is language practice only. The dialogue does not diagnose conditions or tell learners what treatment to take.

Each turn has four replies and one best answer, with its position rotated. Partial-credit replies explain the detail that is missing. A consultation illustration shows the doctor listening, with both faces visible in the card. The glossary uses phrases from this dialogue. Reply writing, end-of-dialogue review, replay, and reward are unchanged. A stethoscope icon replaces the unrelated portrait.

New copy is authored in Egyptian Arabic and has English and German overlays. Other languages keep their existing translations; new copy without an overlay falls back to English rather than Arabic. An identical translation is not repeated beneath an English prompt or answer.

Checks: `node scripts/check-doctor-visit-expansion.cjs` verifies the content and is part of `pnpm test:regressions`. After `pnpm build`, `python scripts/check-doctor-visit-expansion-production.py` runs the four-turn dialogue against the locally served static export in Arabic and English at 320 and 390 pixels. Set `TEST_ORIGIN` to run the same checks on a deployed copy. The browser test checks the photo, correct and incorrect feedback, answer gating, review drafts and replay; it does not run synthesis or make backend writes.
