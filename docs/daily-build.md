# CodeMark Daily Build

A standing daily job (5:40 pm Eastern) that ships one slice of the next planned place. It is not tied to one region: Gloomwild (v0.11 to v0.11.2) is just the first queue. Later places, such as Kingdom 1 (v0.12), use the same loop.

## How a place gets in the queue
1. Write a plan doc in `docs/plans/` with a "Release split" table (one row per release) and "Schedule rules".
2. Add a row to the roadmap in the README and the release table in docs/RELEASES.md.
3. The job finds the next unbuilt slice by comparing the plans and roadmap with `js/version.js` and `versions/versions.json` on `main`, in version order.

## Each firing
- Builds exactly one slice, and only if the previous release is live (its Pages deploy succeeded).
- Follows `CLAUDE.md`: data in `data/*.json`, map from `tools/build_world.py`, new state in `defaults()`, a real fixture exported from the live version before a save-shape change, every `tools/test_*.mjs`, browser checks at 1100px and 390px, frozen `versions/<v>/`, README row, screenshots.
- Merges and deploys unattended only if everything is green. Otherwise it leaves a draft PR and says what failed. It never skips or weakens a test.
- If a Pages deploy fails with a GitHub-side error, it starts a fresh `workflow_dispatch` run instead of re-running failed jobs.
- New characters are `proposed: true`; lore is DRAFT until Nate reviews it.

## Empty queue
If every planned slice is built, the job changes nothing and reports that the queue is empty. It stays on and never invents a region.
