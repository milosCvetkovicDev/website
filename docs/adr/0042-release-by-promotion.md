# 0042. A merge to `main` builds a staged deployment, and the owner promotes it to release it

## Status

Accepted

## Date

2026-12-30

## Context

Until this record a merge to `main` was also a release. Vercel built the commit and moved
`https://miloscvetkovic.dev` to it as soon as the build was ready, with no step in between. One
decision, "this change belongs in the repository", therefore made a second one, "visitors get it
now". A merged change could not wait, several merges could not go out together, and nobody could open
the finished production build before visitors did.

Vercel separates the two with one project setting, **Auto-assign Custom Production Domains**
(**Settings → Environments → Production → Branch Tracking**). Its documentation, read on 2026-12-30,
says what happens with the setting off
([promoting a deployment](https://vercel.com/docs/deployments/promoting-a-deployment)):

- A new production build is **Staged**, and the custom production domains stay on the deployment
  marked **Current**.
- Promoting a staged build moves the domains to it without rebuilding it.
- "If a deployment has already been promoted in the past, you can't promote it again. If you want to
  use a previously promoted deployment, you must do a rollback to it."

[ADR 0016](0016-vercel-deployment-budget.md) counts on the old behaviour. Its paragraph "Production
always builds by default" uses the newest production deployment's commit being equal to `main`'s HEAD
as a health check, which worked because that deployment was the live site. With the setting off it is
a build waiting for a promotion. An accepted `## Decision` is not edited, so this record supersedes
that rule.

## Decision

**Auto-assign Custom Production Domains is off.** A merge to `main` builds a staged production
deployment and leaves the live site where it is.

**The site moves when the owner promotes a staged deployment in Vercel**, from the dashboard or with
`vercel promote <deployment-url>`. The steps are in
[docs/runbooks/deploy.md](../runbooks/deploy.md), under **Routine deployments**.

**The live check follows promotions.** `.github/workflows/live-check.yml` runs on Vercel's promotion
event, once a day and on a manual dispatch. It has no `deployment_status` trigger: if Vercel reports
success for a staged build, that trigger would test the old site after every merge.

This supersedes one rule of ADR 0016: that the newest production deployment's commit being equal to
`main`'s HEAD is a health check of the live site. The equality now shows only that a deployment was
created for `main`'s newest commit. Its build can still fail, so it has to be Ready before it is
promoted, and visitors get it only after that. The rest of 0016 stands: Dependabot branches never deploy, a
preview with no changed build input is skipped, the script builds when it cannot tell, and production
is not skipped by default, now so that `main`'s newest commit gets a build to promote.

## Consequences

### Positive

- Merging and releasing are two decisions. A merge can wait, and one promotion can release several.
- The production build exists before visitors get it, so it can be opened first. Its own URL is
  behind a Vercel login.
- A promotion does not rebuild, so what goes live is the build that was staged.

### Trade-offs

- **`main` no longer equals the live site.** The newest commit on `main`, its `Vercel` commit status
  and the newest production deployment say nothing about what visitors get. The Vercel dashboard marks
  the live deployment **Current**.
- **A release needs a second step.** Forgetting it leaves the site old, and nothing in this
  repository reminds anyone.
- **A rollback can turn the setting back on.** Vercel's documentation
  ([instant rollback](https://vercel.com/docs/instant-rollback), read on 2026-12-30) says that a
  rollback turns auto-assignment off, and that undoing the rollback by promoting a deployment
  "restores auto-assignment of production domains". The next merge would then go live by itself.
  Whether that also happens when the setting was already off before the rollback is not known, so the
  setting is checked after every rollback that is undone.
- **The daily live check can fail on a healthy site.** The schedule checks out `main`'s newest
  commit. `main` is now normally ahead of the site, so its newer routes and specs can run against an
  older site and fail while nothing is broken. This record names that cost and does not fix it.
- **A staged build may be public before its promotion.** Vercel documents that a project's generated
  production URL "points to the latest production deployment", and this project's alias
  `portfolio-theta-gold-77.vercel.app` answers anyone. Whether that alias serves a staged build has
  not been checked, so a merge is not a way to keep something private.
- Two more things are not known until they are seen: whether Vercel reports a `success` deployment
  status for a staged build, and whether a promotion by hand sends the event that starts the live
  check. An automatic promotion did send it (Actions run 52755222463, 2026-12-30).

## Alternatives considered

- **Keep releasing on every merge.** Nothing to remember, and `main` equals the site. Rejected: it
  keeps the two decisions in one click, which is what this record is about.
- **A release branch as Vercel's production branch.** Merging `main` into it would be the release, and
  Git would record it. Rejected: it adds a second long-lived branch to protect and keep in step, for
  what one setting does.
- **Production deployments from the CLI with `vercel --prod --skip-domain`.** Vercel documents the
  same effect on the custom domains. Rejected: a deployment from the CLI uploads the working tree
  instead of building a commit from Git, and running it from a workflow needs a production token, which
  ADR 0016 already declined.
- **Fixing the daily live check in the same change**, by having it check out the live commit.
  Deferred: nothing here can yet read which commit is live, and the promotion event has not been seen
  for a promotion by hand.
