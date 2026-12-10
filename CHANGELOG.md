# Changelog

Each entry starts with one plain sentence for users, then the technical detail. No release has been tagged yet, so everything so far is listed under Unreleased. Dates come from the git history.

## Unreleased

**Summary:** The README now speaks to everyday users first, then administrators, then developers, and a new page shows how the pieces work together.

Priority efforts: a team can now record a time-boxed priority (a window of dates and the existing tags it points at) in a `priorities/` folder, and the manifest lists them in a new optional `priorities` field. The build checks status, dates, goal and tag references, but never compares dates with today. Manifest `version` stays 2.

Facets: new `org`, `team` and `person` kinds of tag (named organizations, teams and individuals), a `facetInfo` map in `registry.json` describing each facet, and build checks for team-owned facets and team-to-org links.

Documentation:
- README restructured into three layers (users, administrators, developers). Existing content was moved, not removed.
- Rewrote the README opening around people and teams seeing how their work and interests relate, and added a matching section to `docs/why.md` and two ideas to `docs/ideas.md`.
- Added `docs/how-it-works.md` with sequence diagrams for proposing a tag and for a client importing tags.
- Added troubleshooting for every message `npm run check` can print.
- Fixed links in `docs/why.md` and `docs/building-clients.md` that pointed to the old plugin name and repository; they now point to Tag Registry Client.
- Updated `core/facets.md` and `docs/specification.md` to say the facet list is set by the facet table in `scripts/build-manifest.mjs`.
- Documented that the facet list the build enforces is the `FACET_INFO` table in `scripts/build-manifest.mjs`, in `README.md` and `CONTRIBUTING.md`.

## Before this file (2026-10-27 to 2026-11-07)

**Summary:** A shared tag list with six kinds of tag (area, with, objective, project, technique, tool), shared core tags, team-owned tags that can nest, and a plugin for Obsidian to import them.

Technical:
- 2026-10-27: first scaffold, manifest script and generic seed notes.
- 2026-11-05: restructured into `core/` plus `teams/` with manifest version 2.
- 2026-11-07: project renamed to `tag-registry` and `glossary.json` to `registry.json`; facets settled as area, with, objective, project, technique, tool; nested teams with a placeholder `example-org` tree; developer docs (why, specification, building clients, ideas, showcase); `Use when` and `Don't use when` guidance added to ambiguous core tags; README and showcase linked to the Obsidian client plugin.
- CONTRIBUTING records that tags were renamed in place a few times before any other adopters existed. Do not rename tags that way again.
