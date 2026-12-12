# Willow Street Dental

Willow Street Dental is a fictional dental practice website built to test and demonstrate Toofi.
It is not a real practice: its people, address, and phone number are made up.
Every page shows a notice saying so and carries a `noindex` robots tag.

The site is built like Manawaroa's other dental sites (Vite, React, TypeScript, and Tailwind).

## Layout

- `site/`: the website source. Every fact lives once in `site/src/content/practice.ts`.
- `toofi.rules.md`: the practice rules Toofi checks every change against.
- `scripts/`: the demo reset script (`reset-demo.mjs`) and its tests.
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

`scripts/reset-demo.mjs` points `demo` back at `main`, resets Toofi, and deletes every `toofi/*` branch on the remote.
Make sure nobody is using the demo while it runs. A request started between steps 2 and 3 loses its branch.

For a dev-mode Toofi on the same machine, run this (it sends `POST <url>/api/reset` as that operator; only a 200 response counts):

```sh
node scripts/reset-demo.mjs --toofi-url http://127.0.0.1:<port> --dev-user <operator id>
```

For a deployed Toofi, stop Toofi, run this where its work directory is mounted, then start Toofi again (on start it fetches `demo`, now back at `main`):

```sh
node scripts/reset-demo.mjs --work-dir <its SITE_AGENT_WORK directory>
```

Optional flags: `--remote <git url>` (default `git@github.com:elderfo-labs/willow-street-dental-site.git`), `--from <ref>` (default `main`), and `--branch <name>` (default `demo`).

The script runs three steps in order and never touches `main`:

1. Force-points `demo` at `main`'s commit (creates `demo` the first time).
2. Resets Toofi, either through `/api/reset` or by removing every entry in the work directory except `access/` and names starting with `prototype-archive-`.
3. Deletes every `toofi/*` branch on the remote, which closes their pull requests.

Why this order: Toofi's reset fetches and builds `demo` as its last step, so `demo` must already be at `main` or Toofi would come back serving the old demo.
Any publish Toofi tries between steps 1 and 2 is refused by its own lease, because `demo` no longer holds the commit it was checked on.
Step 2 stops Toofi's agents and forgets every request, so step 3 also deletes any branch an agent pushed before stopping and deletes nothing Toofi still holds.

Before changing anything, the script refuses `--branch` equal to `--from`, `--branch main`, a `--branch` starting with `toofi`, neither or both Toofi forms, a `--from` the remote does not have, or a `--work-dir` that does not exist or has no `access/`.

On success it prints `demo -> <sha> (main)`, `toofi: reset`, and `deleted N toofi/ branches`, and exits 0.
If the Toofi step fails (any response but 200, no connection, or a failed removal), it prints `toofi: NOT reset (<reason>); demo was reset, toofi/ branches kept; run it again`, skips step 3, and exits 1.
Fix the cause (start Toofi, wait for a running reset, or check the operator id) and run it again. Running it twice gives the same result. Any other failure names its step and exits 1.

What survives: Toofi's team, audit log, usage ledger, and email journal (all in `access/`), prototype archives (`prototype-archive-*`), and `main`'s git history. Pull requests for deleted `toofi/` branches are closed, not deleted.

Access: needs Node 22, `git`, and push access to the repository via your own git credentials (it reads no token). No checkout is needed; it runs from any directory using a temporary bare git repository under the system temp directory and removes it on exit.

Run its tests from the repository root with `node --test scripts/`; CI runs them in the `site` check.
