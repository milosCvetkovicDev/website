# Architecture decision records

An architecture decision record (ADR) captures a single significant decision: the context that
forced it, the option chosen, and the consequences the repository now lives with. Add one when a
decision outlives the pull request that introduced it, such as the toolchain, the formatting and
linting standards, the CI gates, the hosting platform, or a cross-cutting implementation pattern
that other code is expected to follow. Files are named `NNNN-kebab-case-title.md` and numbered
sequentially from `0001`, and a number is never reused, even if the record it belongs to is later
superseded. A record is `Proposed` while the decision is still open and `Accepted` once the pull
request carrying it is ready to merge. To change a decision, add a new record and set the status of
the old one to `Superseded by ADR-NNNN`. There is no `Deprecated` status: a decision that is
dropped with nothing replacing it is superseded by the record that drops it. A record's
`## Decision` is never edited after it is accepted; its remaining sections may be corrected when
they state something that was false when the record was accepted, which sets the status to
`Accepted (corrected YYYY-MM-DD)` and adds a dated `## Corrections` entry quoting the text that was
wrong and what replaced it. A claim that was true then and has been overtaken since is not
corrected.

The process itself is a decision. [ADR 0012](0012-correcting-accepted-records.md) is the
authoritative statement of these rules, including the test for what counts as architecturally
significant and the line between correcting a record and superseding it. It supersedes [ADR
0001](0001-record-architecture-decisions.md), which remains the fuller argument for why these
records exist at all. Records here sit beside [docs/plans](../plans/README.md), which say how a
specific piece of work is executed, and [docs/runbooks](../runbooks/deploy.md), which say how to
perform an operation.

| ADR  | Title                                                                                                                                    | Status                                        | Date       |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- | ---------- |
| 0001 | [Record architecture decisions](0001-record-architecture-decisions.md)                                                                   | Superseded by ADR-0012                        | 2026-09-08 |
| 0002 | [Monorepo toolchain and version pinning](0002-monorepo-toolchain.md)                                                                     | Superseded by ADR-0018 (corrected 2026-09-13) | 2026-09-08 |
| 0003 | [Formatting and linting standards](0003-formatting-and-linting-standards.md)                                                             | Superseded by ADR-0018                        | 2026-09-08 |
| 0004 | [CI pipeline and quality gates](0004-ci-pipeline-and-quality-gates.md)                                                                   | Superseded by ADR-0021                        | 2026-09-08 |
| 0005 | [Hosting on Vercel](0005-hosting-on-vercel.md)                                                                                           | Superseded by ADR-0016 (corrected 2026-09-13) | 2026-09-08 |
| 0006 | [Hydration-safe client state](0006-hydration-safe-client-state.md)                                                                       | Accepted (corrected 2026-09-16)               | 2026-09-08 |
| 0007 | [Dependency build scripts stay disabled](0007-dependency-build-scripts.md)                                                               | Superseded by ADR-0013 (corrected 2026-09-10) | 2026-09-09 |
| 0008 | [Accent colour roles](0008-accent-colour-roles.md)                                                                                       | Superseded by ADR-0011                        | 2026-09-09 |
| 0009 | [Animation performance rules for the home page](0009-animation-performance-rules.md)                                                     | Accepted (corrected 2026-09-10)               | 2026-09-09 |
| 0010 | [Status colour tokens](0010-status-colour-tokens.md)                                                                                     | Accepted (corrected 2026-09-10)               | 2026-09-09 |
| 0011 | [Colour roles, corrected for scoped surfaces and stacked tints](0011-colour-roles-on-scoped-surfaces.md)                                 | Accepted                                      | 2026-09-10 |
| 0012 | [Correcting factual errors in accepted records](0012-correcting-accepted-records.md)                                                     | Accepted                                      | 2026-09-10 |
| 0013 | [Dependency build scripts stay disabled, and the reviewed versions are enforced](0013-dependency-build-scripts-reviewed.md)              | Superseded by ADR-0027                        | 2026-09-10 |
| 0014 | [Playwright starts the server it tests, on a port of its own](0014-playwright-owns-its-server.md)                                        | Accepted (corrected 2026-09-16)               | 2026-09-10 |
| 0015 | [Case-study slugs are fixed at build time, so unknown ones 404 at the router](0015-static-case-study-params.md)                          | Accepted (corrected 2026-09-12)               | 2026-09-10 |
| 0016 | [Dependabot branches never deploy, and commits that change nothing the site is built from never build](0016-vercel-deployment-budget.md) | Superseded by ADR-0042                        | 2026-09-12 |
| 0017 | [AI discoverability policy, and what is deliberately not built](0017-ai-discoverability-policy.md)                                       | Accepted                                      | 2026-09-12 |
| 0018 | [Dependency update policy](0018-dependency-update-policy.md)                                                                             | Accepted (corrected 2026-10-06)               | 2026-09-12 |
| 0019 | [Next.js does not generate agent instruction files](0019-next-agent-rules-disabled.md)                                                   | Superseded by ADR-0037                        | 2026-09-27 |
| 0020 | [`main` is protected, and the two required checks are CI job names](0020-branch-protection-on-main.md)                                   | Superseded by ADR-0021                        | 2026-09-12 |
| 0021 | [Squash-only merges, and `main`'s three required checks are job names](0021-squash-only-merges-and-required-checks.md)                   | Accepted                                      | 2026-09-13 |
| 0022 | [The home page renders no boot loader](0022-no-boot-loader.md)                                                                           | Superseded by ADR-0024                        | 2026-09-23 |
| 0023 | [Six static security headers on every page and asset](0023-static-security-headers.md)                                                   | Superseded by ADR-0025                        | 2026-09-23 |
| 0024 | [GSAP loads on the visitor's first intent](0024-gsap-loads-on-first-intent.md)                                                           | Accepted                                      | 2026-09-24 |
| 0025 | [The public `vercel.app` production alias answers `X-Robots-Tag: noindex`](0025-production-alias-noindex.md)                             | Accepted                                      | 2026-09-25 |
| 0026 | [Vercel Web Analytics loads in Vercel deployments only](0026-vercel-web-analytics.md)                                                    | Accepted (corrected 2026-09-27)               | 2026-09-26 |
| 0027 | [vite 8 is declared in `apps/web`, and `allowBuilds` keeps one entry](0027-vite-8-in-apps-web.md)                                        | Accepted                                      | 2026-09-28 |
| 0028 | [Blog posts are typed data, and the owner writes every one](0028-blog-posts-as-typed-data.md)                                            | Superseded by ADR-0034                        | 2026-09-29 |
| 0029 | [A read-only, unauthenticated MCP server at /mcp is the site's one server function](0029-read-only-mcp-server.md)                        | Proposed                                      | 2026-09-30 |
| 0030 | [Generated endpoints are static route handlers; pages negotiate twins by rewrite](0030-generated-endpoints-as-static-route-handlers.md)  | Accepted (corrected 2026-10-07)               | 2026-10-01 |
| 0031 | [Structured data is one graph joined by @id, in separate blocks, asserting only what a page shows](0031-structured-data-graph.md)        | Accepted                                      | 2026-10-02 |
| 0032 | [Playwright's Chromium keeps V8's garbage collector on the main thread](0032-e2e-chromium-single-threaded-gc.md)                         | Accepted                                      | 2026-10-05 |
| 0033 | [Dependabot's catch-all groups exclude the packages that have groups of their own](0033-dependabot-group-exclusions.md)                  | Accepted                                      | 2026-10-06 |
| 0034 | [Blog posts are drafted with Claude and approved by the owner, line by line](0034-blog-posts-drafted-with-claude.md)                     | Accepted                                      | 2026-10-06 |
| 0035 | [A value only the owner can supply is a registered placeholder with a deadline the owner sets](0035-owner-placeholder-convention.md)     | Accepted                                      | 2026-09-29 |
| 0036 | [Content dates move with served text, and a pull request check holds them together](0036-content-dates-move-with-served-text.md)         | Proposed                                      | 2026-10-08 |
| 0037 | [Next.js keeps its agent instruction blocks out of the app, on 16.4's sync](0037-next-agent-files-synced-off.md)                         | Accepted                                      | 2026-10-20 |
| 0038 | [Hold @playwright/test below 1.64 until mobile-safari passes on it](0038-playwright-held-below-1-64.md)                                  | Accepted                                      | 2026-10-30 |
| 0042 | [A merge to `main` builds a staged deployment, and the owner promotes it to release it](0042-release-by-promotion.md)                    | Accepted                                      | 2026-12-30 |

`Accepted` means the decision stands, not that it is implemented. ADR 0005 records the hosting
choice; it was carried out on 2026-09-09 and the site is live, see
[docs/runbooks/deploy.md](../runbooks/deploy.md). It is marked superseded for one sentence only, the
one that said no `vercel.json` is added, which [ADR 0016](0016-vercel-deployment-budget.md) replaces;
the hosting decision itself stands, and the one-line pointer under 0005's status says which part
went. ADR 0002 is superseded the same partial way: [ADR 0018](0018-dependency-update-policy.md)
replaces its pin table, the sentence about tightening `engines.node` to `22.x` and its rules for
`apps/playground`, which ADR 0018 retired, while its monorepo toolchain decision stands. ADR 0003
is superseded in part by the same record: its clauses about the playground no longer apply, while
its formatting and linting standards stand. ADR 0004 is superseded in part too:
[ADR 0021](0021-squash-only-merges-and-required-checks.md) replaces the paragraph of its decision
that opens "CI is not yet a merge gate", a role ADR 0021 took over when it superseded
[ADR 0020](0020-branch-protection-on-main.md) in full, while the rest of 0004's decision stands.
ADR 0022 is superseded in part as well: [ADR 0024](0024-gsap-loads-on-first-intent.md) replaces the
clause of its fourth Decision bullet saying `load-gsap.ts` fetches GSAP once the browser is idle
after hydration, and the rest of 0022's decision stands.
ADR 0023 is superseded in part too: [ADR 0025](0025-production-alias-noindex.md) replaces the
sentence of its first Decision bullet saying there is no second `headers()` entry, since a second
one now sends `X-Robots-Tag: noindex` on the production alias alone, and the six security headers
and the rest of 0023's decision stand.
ADR 0013 is superseded in part as well: [ADR 0027](0027-vite-8-in-apps-web.md) replaces the
sentence of its decision saying `allowBuilds` keeps two entries, the two-entry block beneath it and
what its bullets say about esbuild, since esbuild left the dependency tree with vite 8 and its entry
went under 0013's own rule, and the rest of 0013's decision stands.
ADR 0016 is superseded in part too: [ADR 0042](0042-release-by-promotion.md) replaces its use of the
newest production deployment's commit as a health check of the live site, since a merge now builds a
staged deployment that waits for a promotion, and the rest of 0016's decision stands.
The bodies of 0002, 0003, 0004 and 0005 still describe the state on 2026-09-08, when they were
accepted.
A record's decision is never edited afterwards, and its other sections only to correct a claim
that is untrue, which [ADR 0007](0007-dependency-build-scripts.md) carries an example of.

## Writing a new ADR

1. Take the next unused number from the table above, checking open branches too, since two records
   must not claim the same number. Copy the record closest in shape to yours as the starting point,
   for example `cp docs/adr/0005-hosting-on-vercel.md docs/adr/NNNN-my-decision.md`, with
   `NNNN` replaced by that next number.
2. Replace the body, keeping the heading set new records use: an H1 of the form `# NNNN. Title`,
   then `## Status`, `## Date`, `## Context`, `## Decision`, `## Consequences` with
   `### Positive` and `### Trade-offs` (or `### Negative`) beneath it, and
   `## Alternatives considered`, optionally followed by `## Corrections`. Three existing records
   do not subdivide their Consequences — 0008, 0011 and 0014 have no `### Positive` — so this is
   the shape to write, not a claim about every record already here. Adding the subheadings to an
   accepted record is reformatting rather than the removal of a false statement, which
   [ADR 0012](0012-correcting-accepted-records.md) does not authorise.
3. Under `## Status` write `Proposed` while the decision is still open, and change it to `Accepted`
   before the pull request merges. Under `## Date` write the day the decision is made, in
   `YYYY-MM-DD` form.
4. If the new record replaces an earlier one, change that record's `## Status` to
   `Superseded by ADR-NNNN`, add a one-line pointer beneath it saying which of its rules no longer
   apply, update the same record's `Status` cell in the table above to match, and leave the rest of
   its text untouched.
5. Add a row to the table above, linking the title to the new file.
6. To correct a factual error in a record that is already accepted, rather than to change its
   decision, follow [ADR 0012](0012-correcting-accepted-records.md): leave `## Decision` alone, add
   no guidance the record did not already carry, set the status to `Accepted (corrected YYYY-MM-DD)`
   in both the record and the table, and add a dated entry under `## Corrections` that quotes the
   text that was wrong, quotes what replaced it, and cites the evidence. `## Corrections` is
   append-only: an error in a correction is fixed by a further entry, never by editing one.
7. Run `pnpm check:adrs`, which CI's `quality` job also runs. It fails when a record's status, H1
   title or date disagrees with its row in the table above, when a row's link does not resolve,
   when a status is not one of the six forms ADR 0012 allows, when a corrected status disagrees
   with the newest `## Corrections` entry, or when a superseded record's pointer does not link the
   record that supersedes it, and it never rewrites either side. It reads a record strictly: the
   first non-blank line is the `# NNNN. Title` H1 (no front matter or HTML comment above it), the
   headings are written exactly `## Status`, `## Date` and `## Corrections`, the pointer is the
   paragraph directly beneath the status line, and nothing but this file and `NNNN-*.md` records
   may sit in `docs/adr`, so a template, a notes file or an image fails it. Nothing checks the
   links inside a record, so check by hand that each of them resolves. Then run `pnpm format` and commit on a
   `docs/` branch with a `docs(adr): ...` message. The pre-commit hook runs lint-staged, which applies
   `prettier --write` to `*.md`, so a missed format is corrected before the commit lands.
8. Before pushing, run `git fetch origin` and then `pnpm check:adr-history`,
   which the `quality` job also runs. It compares each record with its text where the branch left
   `origin/main`, their merge base (in CI, the tip of the branch the pull request merges into). For
   a record that was `Accepted` or `Superseded` there, in any of their forms, it fails when the
   record is deleted or set back to `Proposed` or `Withdrawn`, when a superseded record is accepted
   again or points at another successor, when its `## Decision` changes by more than whitespace
   (inside a code fence, whitespace counts), or when a `## Corrections` entry that already existed
   is reworded, removed or has another inserted before it; an entry appended after the last one
   passes. A record that was `Proposed` or `Withdrawn` at the base, or is new, is exempt, though one
   accepted in the branch must have exactly one `## Decision`. What it cannot judge stays with the
   reviewer: whether an in-place edit of `## Context`, `## Consequences` or
   `## Alternatives considered` fixes a claim that was false when the record was accepted rather
   than one overtaken since, whether it adds guidance the record did not carry, that no rejected
   alternative was removed, that the status line matches the change, and that a new entry quotes
   the text that was wrong and cites evidence that settles it.
