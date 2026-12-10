---
title: Facets
---

# Facets

Every tag is `<facet>/<name>`. The core defines the facets; teams add values under them. The build enforces the list in the `FACET_INFO` table of `scripts/build-manifest.mjs`, so a new facet is added there as well as described here. Propose a new facet to the core group.

- `area`: the life domain the effort belongs to (home, work, health, fitness, finance, learning). Keep the list small and use one per note or bullet. Values are core only.
- `with`: who the effort involves, as a kind of person or group (family, team, customer, vendor). Core holds the generic kinds. A named organization is an `org`, a named team is a `team`, and a named person is a `person`.
- `objective`: a goal or direction of effort that several projects, techniques and tools serve; longer-lived than a project (a thrust or line of effort). The facet is core; values are owned by teams.
- `project`: a project or initiative, including bounded efforts such as a trip. The facet is core; values are owned by teams.
- `technique`: a capability or method, named by capability and not by tool. Use `technique/relationship-building` with a `with/` or `person/` tag for relationship effort.
- `tool`: a named service you use or depend on: a tool, software, product or system. Name it as the thing itself, not the project that uses it.
- `org`: a named organization the effort is for or about: an employer, school, club, agency, vendor or community group. The facet is core; values are owned by teams, never core.
- `team`: a named group of people inside one organization who work together: a work team, a committee, a household. Each team tag names its parent organization (see below). The facet is core; values are owned by teams, never core.
- `person`: a named individual you keep notes about. The facet is core; values never go in core. Keep them in a private registry or as local tag pages, and never share them with a team registry.

## Organizations, teams and people

The three facets chain, so a note needs only the most specific tag:

- **Team to org.** A team tag's note names its parent organization in front matter, `org: org/<name>`, and links it in the definition. A note tagged `#team/platform-on-call` belongs to that team's organization without also being tagged `#org/...`. Tag the organization directly only when the effort is for the organization as a whole and not one team.
- **Person to teams.** A person can be on several teams in several organizations. A person's tag page may list them in front matter, `teams: [team/<name>, ...]`. The list is optional and stays with the person's page; team tags never list their members.
- **Aliases are for spelling.** `aliases` holds the tag itself (and, in local tag pages, spelling variants). Never use an alias to express membership or hierarchy; that is what `org:` and `teams:` are for.
- **Tags alone work.** A tool that ignores `org:` and `teams:` still works on the plain tags. Resolving a team to its organization is an optional enrichment.
- **Where instances come from.** Organizations and teams that a directory service already knows (for example a company directory) can be supplied by a tool that reads that directory. Hand-curate in a registry only what such a directory can't see, such as a second affiliation, a club or a family household. A team tag's `org:` may name an organization that the directory supplies rather than one defined in this registry.

## Properties consumers may rely on

The manifest's `facetInfo` gives these properties for each facet:

| Facet | Values owned by | About people | Shared with team registries |
| --- | --- | --- | --- |
| `area` | core | no | yes |
| `with` | core and teams | yes | no |
| `objective` | teams | no | yes |
| `project` | teams | no | yes |
| `technique` | core and teams | no | yes |
| `tool` | core and teams | no | yes |
| `org` | teams | no | yes |
| `team` | teams | no | yes |
| `person` | teams | yes | no |

- **Stable names.** The core `area` values and `with/family` are stable: tools use them as privacy defaults (for example, a work digest drops `area/home`, `area/health`, `area/fitness` and `with/family`, and `area/work` selects work). They are never renamed.
- **About people.** Tools should hide facets about people (`with`, `person`) from audiences other than the user, and never propose their values to a shared registry.
