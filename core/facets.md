---
title: Facets
---

# Facets

Every tag is `<facet>/<name>`. The core defines the facets; teams add values under them. The build enforces the list in the `FACETS` constant of `scripts/build-manifest.mjs`, so a new facet is added there as well as described here. Propose a new facet to the core group.

- `area`: the life domain the effort belongs to (home, work, health, fitness, finance, learning). Keep the list small and use one per note or bullet.
- `with`: who the effort involves. Core holds generic kinds (family, team, customer); named people and organizations belong in a team folder, not core.
- `objective`: a goal or direction of effort that several projects, techniques and tools serve; longer-lived than a project (a thrust or line of effort). The facet is core; values are owned by teams.
- `project`: a project or initiative, including bounded efforts such as a trip. The facet is core; values are owned by teams.
- `technique`: a capability or method, named by capability and not by tool. Use `technique/relationship-building` with a `with/` tag for relationship effort.
- `tool`: a named service you use or depend on: a tool, software, product or system. Name it as the thing itself, not the project that uses it.
