---
paths:
  - 'apps/web/next.config.ts'
  - 'apps/web/production-alias.ts'
  - 'apps/web/src/test/next-config.test.ts'
  - '.vercelignore'
  - '.gitignore'
  - 'scripts/vercel-ignore-build.mjs'
  - 'docs/runbooks/deploy.md'
  - '.env.example'
---

# Next.js config and deployment

Split out of `CLAUDE.md` on 2026-09-24. Claude Code loads this file when it reads a
file matching `paths`; `CLAUDE.md` keeps the summary and the index of rules.

## Routes (App Router)

The security headers come from one static `headers()` entry in `apps/web/next.config.ts` whose
source, `/:path*`, matches every path, `/_next/static` assets and the 404s included:
`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, a Content-Security-Policy, a
`Permissions-Policy` and a `Cross-Origin-Opener-Policy` (ADR 0023). A second entry, over the same
source and keyed on `has: [{ type: 'host', ... }]`, adds `X-Robots-Tag: noindex` on the public
production alias and on no other host (ADR 0025); the alias host is `PRODUCTION_ALIAS_HOST` in
`apps/web/production-alias.ts`, which has to change if the Vercel project is renamed. Never key it
on `missing` the apex: a typo there would noindex production. Next's router sends a few answers
before it applies `headers()`, and those carry none of them: the 308s that strip a trailing slash
or collapse repeated slashes, and the plain 500 for a malformed percent-encoding.

The same file negotiates the Markdown twins (#59,
`docs/adr/0030-generated-endpoints-as-static-route-handlers.md`). `rewrites()` returns one
`beforeFiles` rule per route in `MARKDOWN_ROUTES` (the keys of `STATIC_ROUTE_UPDATED` plus
`/work/<slug>` per case study and `/blog/<slug>` per published post), each a literal source with `/`
among them, rewriting to `markdownTwinPath(route)` when the `accept` header lists the media range
`text/markdown` (`ACCEPTS_MARKDOWN` in `has`) and does not give it a weight of zero
(`REFUSES_MARKDOWN` in `missing`, so `text/markdown;q=0` gets the page). Never widen a source to
`/:path*`: a Markdown-asking request for `robots.txt`, the sitemap, an Open Graph image or a
`/_next/static` chunk would then be rewritten to an `index.md` that does not exist. Next matches
both values as anchored, case-sensitive regular expressions, so a non-zero weight is not ranked
(`text/html, text/markdown;q=0.1` still gets Markdown; ranking needs the middleware ADR 0017
refuses) and `Text/Markdown` gets the page. `varyOnAccept()` appends one `headers()` entry per
negotiating route with `Vary: Accept`, after the two entries above, which stay as they are; the
twin URLs get none, since each serves one representation. Next applies `headers()` to the requested
path, before the rewrite, so under `next start` a negotiated Markdown answer carries Next's own
`Vary` and `Accept` both; on an HTML page Next's App Router handler sets its `Vary` after
`headers()`, so `Accept` is absent there, and ADR 0030 says what that leaves open. On Vercel the
negotiated Markdown answer loses `Accept` too: the platform sends the prerendered answer's own
`Vary`, Next's, while the other `headers()` entries arrive (measured 2026-10-07, #217, ADR 0030's
correction of that date). There `Cache-Control: public, max-age=0, must-revalidate` and a different
ETag per representation keep a downstream cache from handing the twin to a browser. That
`Cache-Control` is Vercel's default for prerendered output, not a value `headers()` sets.
`src/test/next-config.test.ts` pins the rules through `unstable_getResponseFromNextConfig` and
fails when the negotiated routes and the twin handlers under `src/app` differ;
`e2e/markdown-negotiation.spec.ts` checks them on the wire, `Vary: Accept` included, and
`e2e-live/markdown-negotiation.spec.ts`, run by the live check when Vercel reports a promotion
and daily, checks that Vercel's CDN keeps the two apart and that a cache downstream could not hand
the twin to a browser: `Accept` in the Markdown answer's `Vary`, or forced revalidation under an
ETag of its own that the site answers with the other representation
(`.github/workflows/live-check.yml`, `ci-and-scripts.md`).

## Gotchas

- `apps/web/next.config.ts` pins `turbopack.root` (which is also the file tracing root) to the
  workspace root, found by walking up from the directory Next evaluates the config in until a
  `pnpm-workspace.yaml` appears, and left to Next's own inference when there is none. Without it
  Next.js takes the outermost lockfile above the app as the root, so a git worktree nested under
  `.claude/worktrees/` was built against the parent checkout with a "multiple lockfiles" warning.
  Do not replace the search with a fixed `'..', '..'` hop: under the default loader the config is
  evaluated as `<projectDir>/next.config.compiled.js`, so the starting directory is whatever Next
  was invoked on, not this file, and `next info` from a subdirectory then resolves outside the
  repository. `apps/web/src/test/next-config.test.ts` pins all of this.
- `apps/web/next.config.ts` imports `src/data/static-routes.ts`, `src/data/case-studies.ts`,
  `src/data/posts.ts` and `src/lib/pathname.ts` for the negotiated routes. Next's config loader
  compiles every module it requires with the same options and no file name, so an `@/` import
  becomes `./src/...`, right only beside the config: every module that chain reaches imports by
  relative path. The last test in `src/test/next-config.test.ts` loads the config through that
  loader in a child process and fails on an alias there, which Vitest's own `resolve.alias` would
  hide. `next dev` restarts only when a `next.config.*` file itself changes, not a module it
  imports, so a static route or case study added, or a post published, under a running dev server is
  served, twin included, but not negotiated until the server is restarted.
- `apps/web/next.config.ts` also sends the security headers (ADR 0023), and its CSP allows this
  origin only: a script, stylesheet, font, image (a `data:` one included) or connection from
  anywhere else is refused, and the browser logs the refusal as a console error.
  `e2e/console-clean.spec.ts` fails on it in the desktop `chromium` project, the only one that runs
  that spec; no WebKit project has a console gate, so a refusal only WebKit makes is not caught in
  CI. Adding an origin means widening `contentSecurityPolicy()` and its test in
  `src/test/next-config.test.ts` in the same change. `'unsafe-inline'` is in `script-src`
  on purpose: the theme script and the RSC payload are inline, and a per-request token instead is
  refused by ADR 0017 (`scripts/ai-refusals.test.mjs` fails on the word anywhere in the config).
  `next dev` alone adds `'unsafe-eval'` and `ws:` (NODE_ENV=development), and a Vercel preview
  build alone adds the Vercel Toolbar's origins and relaxes `Cross-Origin-Opener-Policy` from
  `same-origin` to `same-origin-allow-popups` (VERCEL_ENV=preview). `turbo.json` declares
  `VERCEL_ENV` in the `build` task's `env` so that it splits the cache key: Turborepo's strict mode
  passes `VERCEL_*` through to `next build` anyway, but leaves an undeclared one out of the hash.
  `VERCEL_ENV` also gates `<WebAnalytics />` in the root layout: Vercel's tracker renders only when
  it is `production` or `preview`, because only a Vercel deployment serves its script (ADR 0026).
  There it loads from `/<seed>/script.js`, a seed Vercel generates at random for each build and
  inlines, not from the package's `/_vercel/insights/` default.
  `app/global-error.tsx` renders it too, and is a client component, where only `NEXT_PUBLIC_*`
  variables reach, so the config's `env` inlines `VERCEL_ENV` into client bundles at build time;
  it is not a secret, and dropping that entry silently turns the tracker off on that page.
  Never gate on `VERCEL`: `vercel env pull` writes `VERCEL="1"` into a local `.env.local`.
  Never add `upgrade-insecure-requests`: WebKit applies it to `http://localhost`, which breaks the
  `mobile-safari` project.
- `next dev` writes a managed block into `apps/web/AGENTS.md` when it detects an agent shell (Claude
  Code sets `CLAUDECODE` and `AI_AGENT`) and the file does not hold the current one, and that
  includes the `next dev` a local e2e run boots (16.3 wrote `apps/web/CLAUDE.md` too).
  `agentRules: false` in `apps/web/next.config.ts` turns that off, and since 16.4 makes every
  `next dev` remove the block, deleting a file left with nothing else in it. The second block 16.4 adds stays off with
  `experimental.agentFeedback` unset (ADR 0037, `docs/adr/0037-next-agent-files-synced-off.md`,
  superseding ADR 0019). `apps/web/src/test/next-config.test.ts` pins both values, fails if either
  file is tracked, and reads the installed Next.js to check it still switches each sync on them and
  writes the blocks from nowhere else; when one of those checks fails after a Next.js bump, re-read
  ADR 0037 against the new code before updating the pattern. For Next.js documentation that matches
  the installed version, read `apps/web/node_modules/next/dist/docs` rather than the online docs. An
  `apps/web/CLAUDE.md` written by 16.3, or an `apps/web/AGENTS.md` holding more than Next's block,
  is untracked leftover that Claude Code still loads: delete it (never the root `CLAUDE.md`), never
  commit or ignore it.
- `.next-e2e` is known to seven places, not one: both `.gitignore` files, `.prettierignore`,
  `globalIgnores` in `apps/web/eslint.config.mjs`, the `include` list in `apps/web/tsconfig.json`,
  `.vercelignore` (the Vercel CLI never reads `.gitignore`, and the directory runs to ~150 MB) and
  the `clean` script in `apps/web/package.json`. The tsconfig entries are load-bearing: `next dev`
  appends its `distDir` type paths to that file itself, so without them every local e2e run rewrites
  a tracked file and `pnpm format:check` fails on the result. A different `NEXT_DIST_DIR` value would
  need all seven.
- To point the site at a non-default origin locally, copy the root `.env.example` to
  `apps/web/.env.local` yourself. The PreToolUse guards block an agent's `Edit` or `Write` of that
  file and the usual shell writes to it, though not every shell write (see the hooks bullet in
  `claude-code-config.md`).
- The site is live at `https://miloscvetkovic.dev` since 2026-09-09: Vercel project `portfolio`,
  production from `main`, DNS at Namecheap (`docs/runbooks/deploy.md` has the records and the
  rollback). Merging to `main` only builds a staged production deployment; the site moves when the
  owner promotes it (ADR 0042).
- `vercel deploy` from the repository root uploads the working tree as filtered by `.vercelignore`
  plus the CLI's built-in list, never `.gitignore`. Mirror new `.gitignore` entries there; without it
  the 1.9 GB `.turbo` cache goes up and the upload fails. Per-deployment and branch `*.vercel.app`
  URLs redirect to a Vercel login; the production alias `portfolio-theta-gold-77.vercel.app` is
  public. `vercel curl <path> --deployment <url>` fetches the protected ones but creates a
  project-wide protection-bypass secret on first use, see `docs/runbooks/deploy.md`.
