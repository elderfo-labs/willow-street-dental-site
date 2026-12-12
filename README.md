# Willow Street Dental

Willow Street Dental is a fictional dental practice website built to test and demonstrate Toofi.
It is not a real practice: its people, address, and phone number are made up.
Every page shows a notice saying so and carries a `noindex` robots tag.

The site is built like Manawaroa's other dental sites (Vite, React, TypeScript, and Tailwind).

## Layout

- `site/`: the website source. Every fact lives once in `site/src/content/practice.ts`.
- `toofi.rules.md`: the practice rules Toofi checks every change against.
- `.github/workflows/ci.yml`: CI configuration (check `site`).

## Run it

Needs Node 22.18 or later and pnpm 12. Run these commands from the repository root:

```sh
pnpm --dir site install --frozen-lockfile
pnpm --dir site dev
pnpm --dir site build
pnpm --dir site lint
pnpm --dir site test
pnpm --dir site pages
```

- `dev`: starts a local server.
- `test`: checks that `toofi.rules.md` agrees with the site's facts and that every tracked file holds only the fictional practice's details.
- `pages`: run after `build`; opens every page and a missing page in Chromium at desktop and phone widths and checks the notice, `noindex`, one heading, no horizontal overflow, no errors, and nothing loaded from another host.

`pages` finds Chromium at `CHROMIUM_PATH`, else `/usr/bin/chromium`, else `/usr/bin/google-chrome`.

It also takes `--dist <dir>` and `--base <path>`.
CI runs it a second time on a build under Toofi's preview path (`--base /v/live/`).

## Branches

- `main`: the starting site, as Manawaroa built it. It changes only by reviewed pull request.
- `demo`: Toofi's live branch (Toofi's `SITE_BASE_BRANCH=demo`). Toofi publishes approved changes here, and each request is a `toofi/<id>` branch with a pull request.

## Reset

The reset script, `scripts/reset-demo.mjs`, arrives in a later change.
It will point `demo` back at `main`, reset Toofi's work directory, and delete the `toofi/*` branches, run by an operator with push access.
Until then, there is no reset.
