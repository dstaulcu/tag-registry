# Contributing

1. Make a short-lived branch (no long-lived team branches; everything lands on `main`).
2. Add or edit a note under `core/<facet>/` (core group only) or `teams/<team>/<facet>/` following the README naming rules. New tags start as `status: proposed`. A new team (or sub-team, nested inside its parent) needs a `team.md` and a CODEOWNERS line.
3. Run `npm run manifest` and commit the updated `registry.json`.
4. Open a pull request (merge request on GitLab). CI runs `npm run check`. CODEOWNERS routes review to the core group or the team.
5. Accepted tags are set to `active`. Tag a release (`X.Y.Z`, for example `0.2.0`) when the vocabulary changes significantly.

Priority efforts: a team records a time-boxed priority as a note in `teams/<team>/priorities/<effort>.md` that points at existing tags (see the README and specification section 2a). Editing an active effort is allowed, but closing it and starting a new one keeps history comparable. Set an effort to `closed` when its window ends; the check does not do it for you.

Deprecating: set `status: deprecated` and `replaced_by: <facet>/<name>`. Never delete a note.

Showcase: add an entry to `docs/showcase.md` by pull request, in the format described there.

New facets: open an issue or pull request against `core/facets.md`; the core group decides. A new facet must also be added to the `FACET_INFO` table in `scripts/build-manifest.mjs`, which is what the build enforces.

History note: the registry has been restructured in place a few times while it had no other adopters: plural tags became singular (`project/`, `tool/`), then `tactic/` became `technique/` and `community/` was replaced by `area/` and `with/`. Do not rename tags this way again.
