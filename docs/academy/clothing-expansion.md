# Clothes shopping dialogue

The A1 clothes-shopping scene grows from three turns to four. Learners ask for a shirt, ask about the size, try it on in the fitting room, then say how it fits, decide to buy it and ask to pay by card. The shop, the assistant and the customer are invented.

Each turn has four replies and one best answer, with its position rotated so the key never sits in the same place twice running. The last turn keeps a partial-credit reply that answers the fit but never says whether the learner will take the item. A generated photograph of an assistant holding up a blue shirt, with both faces visible, replaces the dimmed backdrop, and the assistant's avatar is cropped from the same photograph so the character stays the same person across the four turns.

The glossary is Egyptian Arabic and only lists words this dialogue trains: size, fitting room, try it on, fits well, pay by card. The three wrong replies that shared one generic note ("unnatural wording") now each carry their own Arabic meaning, so the English page shows what each reply actually says.

English overlay values repeat the English source exactly, so the English page never prints the same sentence twice. German covers the whole scene; other languages fall back to English rather than Arabic.

Checks: `node scripts/check-clothing-expansion.cjs` verifies the content and is part of `pnpm test:regressions`. After `pnpm build`, `SCENARIO_ID=sim-clothing-shopping python scripts/check-restaurant-expansion-production.py` runs the four-turn dialogue against the locally served static export in Arabic and English at 320 and 390 pixels. Set `TEST_ORIGIN` to run it on a deployed copy.
