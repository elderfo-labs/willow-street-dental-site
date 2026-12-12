# AGENTS.md

Willow Street Dental is a fictional dental practice. This repository holds its website, used to test and demonstrate Toofi, Manawaroa's staff website assistant.

## Rules

- Fictional data only. Never add a real person's, practice's, phone number's or address's name. The only phone is (402) 555-0167 and the only email is hello@willowstreetdental.example. `site/test/fictional.test.mjs` enforces this over every tracked file.
- Every fact lives once, in `site/src/content/practice.ts`. Pages read it; never repeat a fact in page copy. Page wording lives in the other files of `site/src/content/`.
- The fictional-practice notice (`site/src/components/FictionalNotice.tsx`, shown on every route) and the `noindex` robots tag (`site/index.html`, `site/vercel.json`) must stay.
- `toofi.rules.md` holds the facts Toofi checks every change against. Keep its `toofi-rules` block in step with `practice.ts`; `site/test/rules.test.mjs` checks both agree.
- No forms, inputs, analytics, photos of people, or anything loaded from another host.
- `main` is the starting site and changes only by pull request. `demo` is Toofi's live branch, changed only by Toofi's publishes and by `scripts/reset-demo.mjs`: never push to it any other way.

## Commands

Run from the repository root, with Node 22.18 or later and pnpm 12:

```sh
pnpm --dir site install --frozen-lockfile
pnpm --dir site dev
pnpm --dir site build
pnpm --dir site lint
pnpm --dir site test
pnpm --dir site pages   # after build; needs Chromium (CHROMIUM_PATH)
node --test scripts/    # the reset script's tests
```

`pnpm test` is `node --test test/`. Node 22 to 25 run a directory argument as one module, `site/test/index.js`, which imports every `*.test.mjs` beside it; Node 26 runs those files itself. Name new test files `*.test.mjs`.

CI (`.github/workflows/ci.yml`, check `site`, Node 22) runs all of them, and `pages` again on a build under Toofi's preview path (`--base /v/live/`).
