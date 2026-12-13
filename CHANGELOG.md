# Changelog

Each entry starts with one plain sentence for users, then the technical detail. Dates come from the git history.

## Unreleased

**Summary:** The registry now proposes 51 technique tags, one for each building block of the Agentic AI framework, so the cards on the [PM Agentic AI framework page](https://github.com/dstaulcu/pm-agentic-ai-framework) and the notes in your vault can use the same names.

- Added 51 notes under `core/technique/`, all `status: proposed`, such as `technique/retrieval-augmented-generation`, `technique/prompt-engineering`, `technique/agent-memory` and `technique/ai-guardrails`. Two framework cards reuse existing tags instead: Human-in-the-Loop Oversight (`technique/human-in-the-loop`) and Task Scheduling & Prioritisation (`technique/agent-scheduling`).
- Overlapping tags say which to pick in `Use when:` / `Don't use when:` lines (context management, agent memory and state persistence; tool use and tool orchestration).
- `docs/showcase.md` lists the framework page as a consumer.
- `registry.json` regenerated (78 tags).

## 0.2.0 (2026-12-09)

**Summary:** You can now tag organizations, teams and people, teams can record time-boxed priorities, and the README explains the registry for everyday users, administrators and developers in turn.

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
