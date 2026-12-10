# How it works

Two flows matter. Both use the actors named below.

| Actor | What it is |
| --- | --- |
| Contributor | A person adding or changing a tag note |
| `build-manifest.mjs` | `scripts/build-manifest.mjs`, the only code in this repository |
| `registry.json` | The generated manifest, committed to the repository |
| `manifest` workflow | `.github/workflows/manifest.yml`, which runs the check on GitHub |
| CODEOWNERS | `.github/CODEOWNERS`, which routes review to the core group or a team |
| Client | A tool that reads the registry, for example the Tag Registry Client plugin for Obsidian |
| Registry host | Wherever the repository is served, for example GitHub |

## 1. Proposing a tag

A contributor adds a note, rebuilds the manifest, and opens a pull request. The same script runs again in CI with `--check`, so a stale or invalid manifest cannot merge unnoticed.

```mermaid
sequenceDiagram
    actor Contributor
    participant Script as build-manifest.mjs
    participant Manifest as registry.json
    participant GitHub as GitHub (pull request)
    participant CI as manifest workflow
    participant Owners as CODEOWNERS reviewers

    Contributor->>Contributor: Add note under core/ or teams/ (status: proposed)
    Contributor->>Script: npm run manifest
    Script->>Script: Read notes, check naming, status, aliases, duplicates
    alt a rule is broken
        Script-->>Contributor: Error messages, exit 1
    else all notes valid
        Script->>Manifest: Write facets, teams, tags with hashes
    end
    Contributor->>GitHub: Push branch, open pull request
    GitHub->>CI: Run npm run check
    CI->>Script: --check (rebuild in memory, compare)
    Script-->>CI: Up to date, or "registry.json is stale"
    GitHub->>Owners: Request review for the changed paths
    Owners-->>GitHub: Approve
    GitHub->>GitHub: Merge to main, CI runs again
```

What the script checks, from `scripts/build-manifest.mjs`:

- `tag` equals `<facet>/<file name>` and `facet` equals the folder.
- The name is lowercase and hyphenated, and `aliases` is exactly `["#<tag>"]`.
- `status` is `active`, `proposed` or `deprecated`; a deprecated tag names an existing `replaced_by`.
- A tag is defined once across core and all teams, and files use LF line endings.
- Values of team-owned facets (org, team, person, objective, project) are not placed under `core/`.
- A `team/` tag names its parent organization in `org: org/<name>`.
- A priority effort (`teams/<team>/priorities/<effort>.md`) has a valid status, real dates in order, a goal, and tags that exist, are visible to its team, and are not deprecated unless the effort is closed.
- Folders under `core/` are facets; folders under a team are facets or child teams (they hold a `team.md`).

## 2. A client importing tags

This flow is the contract in the [specification](specification.md) and [building a client](building-clients.md). The Tag Registry Client plugin follows it. The repository itself runs no code in this flow.

```mermaid
sequenceDiagram
    actor User
    participant Client
    participant Host as Registry host
    participant Vault as Local notes (vault)

    User->>Client: Run "Import / update tags"
    Client->>Host: Fetch registry.json
    Host-->>Client: Manifest
    Client->>Client: Refuse an unknown version, keep core plus chosen teams
    Client->>Host: Fetch each subscribed note
    Host-->>Client: Note text
    Client->>Client: Check sha256 against tags[].hash
    alt any hash fails
        Client-->>User: Abort, change nothing
    else all hashes match
        Client->>Vault: Compare with local copies
        Client-->>User: Preview: new, updated, unchanged, conflict
        User->>Client: Apply
        Client->>Vault: Write new and updated notes, keep local edits
    end
```

Rules the client follows that matter here:

- It reads `facet` and `source` from the manifest, never from `path`.
- It never deletes a note because a tag or team disappeared upstream.
- A deprecated tag shows its `replaced_by`; rewriting existing notes is the user's choice.
- Teams marked `example: true` stay hidden unless the user asks.
