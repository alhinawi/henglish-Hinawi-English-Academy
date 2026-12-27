# Restaurant ordering dialogue

The fictional B1 restaurant scene grows from two turns to four. Learners confirm a reservation, order a drink, order a starter and a main course while mentioning an allergy, then respond to a check about the meal and ask for the bill. The restaurant, the waiter and the guests are invented; no real venue is described.

Each turn has four replies and one best answer, with its position rotated so the key never sits in the same place twice running. Partial-credit replies explain the detail that is missing. A generated photograph of a waiter taking an order, with both guests' faces visible, replaces the dimmed backdrop, and the waiter's avatar is cropped from the same photograph so the character stays consistent across the four turns. The glossary uses phrases this dialogue trains: starter, main course, allergic to, could we have the bill, sparkling water.

Arabic copy for the scene is Egyptian colloquial, including the feedback for wrong replies. New copy has English and German overlays; other languages keep their existing translations, and new copy without an overlay falls back to English rather than Arabic. An identical translation is not repeated beneath an English prompt or answer.

The scene now shares the topic-photo layout with the doctor visit: `topicPhoto` on a scenario shows the photo in full instead of the dimmed backdrop, and a scenario without a speaker avatar falls back to its own category icon instead of a medical one.

Checks: `node scripts/check-restaurant-expansion.cjs` verifies the content and is part of `pnpm test:regressions`. After `pnpm build`, `python scripts/check-restaurant-expansion-production.py` runs the four-turn dialogue against the locally served static export in Arabic and English at 320 and 390 pixels. Set `TEST_ORIGIN` to run the same checks on a deployed copy. The browser test checks the photo, the avatar, correct and incorrect feedback, answer gating, review drafts and replay; it does not run synthesis or make backend writes.
