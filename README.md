# tag-registry

A shared set of tags so people and teams can see how their work and interests relate to each other's.

A **tag** is a short label you put on a note or task, such as `#tool/github` or `#area/work`. This repository keeps the agreed list of tags, with a one-line meaning for each, so your tags mean the same thing to you, your team and any automated helper. When everyone uses the same names for projects, tools, methods and people, you can see where your work overlaps with other people's, and they can see where theirs overlaps with yours.

- [For everyday users](#for-everyday-users): what you get and how to start.
- [For administrators](#for-administrators): how to run a registry for yourself or a team.
- [For developers](#for-developers): how it works, layout, build and release.

---

## For everyday users

### What it does
- **One name for one thing.** Everyone writes `#tool/github`, not `#tools/gh` or `#git-hub`, so searches find everything.
- **Get on the same wavelength.** When two people tag `#technique/job-scheduling`, it is clear they mean the same thing, so you can find who shares your interests and what they are working on.
- **See how your work relates to others' work, and theirs to yours.** Tag your own activity and you can count how often each project, tool, method and colleague shows up. Others can do the same and compare.
- **You can see what a tag means.** Each tag has a short definition, so you do not have to guess whether something is a project or a tool.
- **Work from different people can be combined.** Tags let you roll up notes by goal, project, person or method without retagging by hand.
- **Your notes stay yours.** The registry never scans or rewrites your notes. Changing tags you already used is something you choose to do.
- **It is not tied to one app.** Any tool can read the list. [Obsidian](https://obsidian.md) is the first one that does, through the [Tag Registry Client](https://github.com/dstaulcu/obsidian-tag-registry-client) plugin.

Every tag has the form `<kind>/<name>`. The kind says what question the tag answers:

| Kind | Example | What it tells you |
| --- | --- | --- |
| area | `#area/<domain>` | Which part of life: home, work, health, fitness, finance, learning |
| with | `#with/<who>` | Who the effort involves, as a kind of person (family, team, customer) |
| objective | `#objective/<goal>` | A goal or direction that projects serve |
| project | `#project/<name>` | A project or initiative, including a trip |
| technique | `#technique/<capability>` | A capability or method, independent of tool |
| tool | `#tool/<name>` | A named tool, service, software, product or system you use |
| org | `#org/<name>` | A named organization the effort is for or about |
| team | `#team/<name>` | A named team inside one organization; its note names the org |
| person | `#person/<name>` | A named individual you keep notes about (never shared) |

Organizations, teams and people chain: a team tag's note names its parent organization (`org: org/<name>`), so a note tagged with a team needs no org tag, and a person's page may list their teams (`teams: [...]`). Tags alone still work for tools that ignore the chain. See [core/facets.md](core/facets.md).

The list of kinds can grow; the registry's manifest (`registry.json`) is the authoritative list.

A note can carry several tags. For example `#area/work #objective/faster-onboarding #project/new-hire-kit #tool/github` can be rolled up by goal, by project or by tool. For the longer story, read [why a shared tag registry helps](docs/why.md).

### Get started
You need [Obsidian](https://obsidian.md) on a computer (desktop, version 1.4.0 or newer).

1. **Install the plugin.** Follow the install steps in the [Tag Registry Client](https://github.com/dstaulcu/obsidian-tag-registry-client#install) README, then turn it on under Settings → Community plugins.
2. **Add a registry.** Open Settings → Tag Registry Client and enter the registry's address. To try the example list, use `https://github.com/dstaulcu/tag-registry`. Leave the branch as `main` and the access method as Anonymous HTTPS. The plugin contacts only the addresses you enter.
3. **Pick your teams (optional).** Press **Fetch teams** and tick any you belong to. The shared core tags are always included.
4. **Import.** Run **Import / update tags** from the command palette, look over the preview, and press **Apply**. Nothing changes until you do.

First result: one note per tag in a `Tags` folder in your vault, each with its definition. Your tag list and autocomplete now use the shared names.

Want your own list instead? Go to [For administrators](#for-administrators).

---

## For administrators

This section is for whoever sets up and looks after a registry for themselves or a team. You do not need to write code. You edit text notes and run one command.

Nothing here runs on its own except one automatic check on GitHub (see [What runs and what it touches](#what-runs-and-what-it-touches)).

### Set up your own registry
1. On GitHub, open this repository and choose **Use this template**. This copies the files without the history. Choose **Private** if your list will name real people, customers or internal systems.
2. Replace the example content:
   - Keep, edit or remove the sample notes under `core/`.
   - Copy `teams/example-org/`, rename its folders to match your organization, and delete the `example: true` line in each `team.md`. Placeholder teams marked `example: true` are hidden by clients by default.
3. Open `.github/CODEOWNERS` and replace the placeholder owners with your real people or groups. One line per team folder.
4. Install [Node.js](https://nodejs.org) (the automatic check uses version 22), then in the repository folder run `npm run manifest` to build `registry.json`, and commit it.
5. Give people the repository's address. They enter it in their client, as in [Get started](#get-started).

### Add, change or retire a tag
Follow [CONTRIBUTING.md](CONTRIBUTING.md). In short: make a branch, add or edit a note, run `npm run manifest`, commit `registry.json`, and open a pull request. CODEOWNERS sends the review to the right people.

- New tags start as `status: proposed`. Set them to `active` once accepted.
- **Never delete a tag.** Mark it `status: deprecated` and set `replaced_by` to its replacement. Clients show people the replacement and never delete their notes.
- Facets (the kinds of tag) are decided by the core group. See [For developers](#for-developers) for where to change them.

#### Naming rules
- Lowercase, hyphen-separated, no spaces.
- Techniques are named by capability, not tool.
- Tools are named by the name of the service, software, product or system itself, not by a project that uses it.
- Each part of a tag matches `^[a-z0-9]+(-[a-z0-9]+)*$`: lowercase letters and digits joined by single hyphens, so no trailing hyphen. `npm run check` enforces it.
- Named organizations, teams and people go under `org/`, `team/` and `person/` in a team folder, never in core. Hand-curate only what a directory service can't supply. Real people belong in a private registry or local tag pages, not a shared one.
- A team tag names its parent organization in front matter: `org: org/<name>`. Aliases are for spelling, never for hierarchy.
- Tag names are unique across core and all teams.

#### Note format
Each tag is one note named `<name>.md`, in the folder for its facet.

```
---
tag: technique/job-scheduling
aliases: ["#technique/job-scheduling"]
facet: technique
status: active        # active | proposed | deprecated
replaced_by:          # for deprecated tags
owner: core   # core, or the owning team id
org:          # team tags only: org/<name> of the parent organization
---

# technique/job-scheduling

Definition: one line.

Use when: ...                       # optional
Don't use when: ...                # optional
Related: [[tool/github]]           # optional
```

Only `Definition:` is required. Add `Use when:`, `Don't use when:` or `Related:` lines only when they say something; do not leave them empty. The `aliases` line equals the tag so Tag Wrangler treats the note as the tag page.

#### Priority efforts
A priority effort says which existing tags are a team's priorities for a window of time, such as a 90-day strategy. Tools can pin those tags in a picker or compare planned and actual time. It is a note in the team's `priorities/` folder, not a tag, so nothing is left behind in people's notes when the window ends.

```
---
effort: agentic-onboarding   # equals the file name
status: active               # planned | active | closed
starts: 2026-12-09
ends: 2027-03-09
tags: ["objective/faster-onboarding", "project/new-hire-kit"]
target_share: 40             # optional, percent of team time planned
---

# agentic-onboarding

Goal: one line on what the effort delivers in the window.
```

- The tags must already exist and be visible to the team. A deprecated tag is allowed only on a closed effort.
- The check never looks at today's date. A finished effort does not turn the check red; set it to `closed`.
- You may edit an active effort. To keep weekly history comparable, close it and start a new one instead.
- A parent team's efforts are visible to the teams below it, like its tags.
- `teams/example-org/example-component/priorities/example-effort.md` is a placeholder to copy.

#### Teams
A team is a folder containing a `team.md`. Teams nest to any depth, and a team's id is its folder path (for example `example-org/example-component`). Tags in a team are visible to every team below it. A tag used by several teams can be promoted into `core/` by moving the note and keeping the tag name.

`team.md` front matter the build reads:

| Field | Default | Meaning |
| --- | --- | --- |
| `name` | folder name | Display name |
| `description` | empty | One line shown in clients |
| `level` | empty | Free text for the tier (directorate, department, branch, ...) |
| `example` | `false` | `true` hides the team in clients by default |

`owners` in `team.md` is for people to read. The build ignores it, so the real review rules live in `.github/CODEOWNERS`.

### Keep it healthy
- **Automatic check.** The `manifest` workflow runs `npm run check` on every pull request and on pushes to `main`. It fails if a note breaks the rules or `registry.json` is out of date.
- **Make the check count.** In your GitHub settings, require the `check` status check (the job in the `manifest` workflow) and code-owner review on `main`. Without that, the check is advice, not a gate.
- **Pull in template improvements (optional).** A repository made from a template does not follow the original. To take later fixes, add it as a second remote and merge when you choose:
  ```
  git remote add upstream https://github.com/dstaulcu/tag-registry.git
  git fetch upstream
  git merge upstream/main --allow-unrelated-histories
  ```
  Expect conflicts on the first merge, because both repositories have a README, CONTRIBUTING.md and sample notes. Resolve them file by file. For `registry.json`, do not merge by hand: finish the other merges, then run `npm run manifest` to regenerate it.
- **Release.** When the vocabulary changes in a way people will notice, tag a release (`X.Y.Z`, for example `0.2.0`) and add a [CHANGELOG](CHANGELOG.md) entry. See [Release process](#release-process).
- **Retire a registry.** Delete or archive the repository. Clients keep the notes they already imported and never delete them.

### What runs and what it touches
- The only code is `scripts/build-manifest.mjs`. It reads the notes in this folder and writes `registry.json`. It does not use the network and does not read anything outside the repository.
- Nothing is installed on anyone's machine by this repository.
- The `manifest` workflow on GitHub checks out the repository and runs the same script. It stores no secrets.
- Clients download `registry.json` and the notes from wherever you host the repository. Anything you commit is as visible as the repository is. Keep personal details and credentials out of a public registry.
- Everything is off until someone chooses it. The repository has no default subscribers; each client contacts only the addresses its user enters.

### Troubleshooting
Run `npm run check` and read the first lines of the output.

| Message | What it means | Fix |
| --- | --- | --- |
| `registry.json is stale. Run: npm run manifest` | A note changed but the manifest was not rebuilt. | Run `npm run manifest` and commit `registry.json`. |
| `<path>: tag should be "<facet>/<name>"` | The `tag:` line does not match the folder and file name. | Make `tag:` equal the folder and file name without `.md`. |
| `<path>: facet should be "<facet>"` | The `facet:` line does not match the folder. | Fix the `facet:` line or move the note. |
| `<path>: name must be lowercase-hyphenated` | The file name has capitals, spaces or other characters. | Rename to lowercase words joined by hyphens. |
| `<path>: aliases must be ["#<tag>"]` | The `aliases:` line is missing or different. | Use exactly `aliases: ["#<facet>/<name>"]`. |
| `<path>: status must be one of active\|proposed\|deprecated` | Missing or unknown status. | Use one of the three values. |
| `<path>: deprecated tags need replaced_by` | A deprecated tag has no replacement. | Add `replaced_by: <facet>/<name>`. |
| `<path>: replaced_by "<tag>" does not exist` | The replacement tag is not in the registry. | Add that tag first, or fix the name. |
| `<path>: tag "<tag>" is already defined in <path>` | The same tag exists twice (for example in core and a team). | Keep one; promote or rename. |
| `<path>: contains CR characters (use LF)` | Windows line endings. | Save with LF endings. The repository's `.gitattributes` asks Git to use LF. |
| `core/ is missing` | The script cannot find the `core/` folder. | Run it from the repository root, and keep `core/` in place. |
| `<folder>: team folder must be lowercase-hyphenated` | A team folder name has capitals, spaces or other characters. | Rename the folder to lowercase words joined by hyphens. |
| `<path>: <facet> values belong in a team folder, not core` | A facet whose values teams own (org, team, person, objective, project) has a note under `core/`. | Move the note into a team folder. |
| `<path>: a team tag needs org: org/<name> naming its parent organization` | A `team/` note has no valid `org:` front-matter line. | Add `org: org/<name>` using a lowercase-hyphenated name. |
| `<path>: effort should be "<name>"` or `effort name must be lowercase-hyphenated` | The `effort:` line does not match the file name, or the name has capitals or spaces. | Make them equal and lowercase-hyphenated. |
| `<path>: status must be one of planned\|active\|closed` | Missing or unknown effort status. | Use one of the three values. |
| `<path>: starts must be a date as YYYY-MM-DD` (or `ends`) | A missing or impossible date. | Write a real date such as 2027-03-09. |
| `<path>: ends must not be before starts` | The window runs backwards. | Swap or fix the dates. |
| `<path>: tags must be a non-empty list` | An effort needs at least one tag. | Use `tags: ["project/<name>"]`. |
| `<path>: tag "<tag>" does not exist` or `is not visible to team <id>` | The effort names a tag that is missing or belongs to an unrelated team. | Fix the name, or promote the tag into core or a parent team. |
| `<path>: tag "<tag>" is deprecated; use <tag> or close the effort` | An open effort points at a deprecated tag. | Point at the replacement, or set the effort to `closed`. |
| `<path>: target_share must be a whole number from 0 to 100` | Not a whole percentage. | Use a number such as 40. |
| `<path>: tags lists the same tag twice` | A tag is repeated in an effort. | Remove the duplicate. |
| `<folder>: priorities is a reserved folder name and cannot be a team` | A team folder is named `priorities`, or a `team.md` sits inside a `priorities/` folder. | Rename the team folder, or move `team.md` out. |
| `<path>: needs a Goal: line` | The effort has no goal. | Add a line starting `Goal:`. |
| `<folder>/priorities: priority efforts belong in a team folder, not core` | A `priorities/` folder sits under `core/`. | Move it into a team folder. |
| `<folder>: unknown facet folder ... and no team.md` | A folder is neither a facet nor a team. | Rename it to a facet, or add a `team.md`. |
| `teams/<id>: team.md is missing` | A top-level team folder has no `team.md`. | Add one. |

---

## For developers

### How it works
A tag is a markdown note. A script reads every note, checks the rules, and writes one JSON file, `registry.json`, that clients download. A GitHub workflow re-runs the same check on every pull request. The [how it works](docs/how-it-works.md) page has sequence diagrams for the two main flows: proposing a tag, and a client importing tags.

Start with the [specification](docs/specification.md) if you are reading the manifest, and [building a client](docs/building-clients.md) if you are writing a client. The [docs index](docs/README.md) lists everything.

### Repo layout
```
core/
  facets.md              # describes the facets
  area/<name>.md         # home, work, health, ...
  with/<name>.md         # generic kinds only (family, team, customer)
  technique/<name>.md    # cross-team examples
  tool/<name>.md
teams/<team>/                  # teams nest to any depth: teams/<team>/<sub-team>/...
  team.md                # name, description, level, owners
  priorities/<effort>.md # time-boxed team priorities that point at existing tags
  project/<name>.md
  area/<name>.md         # other facet folders are allowed too, e.g. org/<name>, team/<name>
  <sub-team>/team.md     # a folder with a team.md is a child team
.github/CODEOWNERS       # core/ -> core group; each team folder -> that team
.github/workflows/manifest.yml   # runs the check
scripts/build-manifest.mjs
registry.json            # generated manifest (version 2)
```
- The core defines the facets and a few cross-team examples. Changes go through the core group.
- Teams add values under existing facets in their own folder. A new facet must be proposed to the core.
- The facet list the build enforces is the `FACET_INFO` table in `scripts/build-manifest.mjs` (`FACETS` is derived from it), and it is what `registry.json` publishes in `facets` and `facetInfo`. `core/facets.md` describes each facet in words. To add a facet, change both.

### Manifest (version 2)
`registry.json` is generated by `npm run manifest` and checked in CI (`npm run check`). It contains:
- `facets`: the facet names.
- `facetInfo`: per facet, `{ description, values, person, shareable }`: who owns its values (`core`, `teams` or `core-and-teams`), whether it is about people, and whether its values may be proposed to a team registry.
- `priorities`: `{ team, effort, status, starts, ends, tags, target_share, goal, path, hash }` for each priority effort (a list that older clients ignore).
- `teams`: `{ id, name, description, level, parent, example }` for each team. `parent` is the parent team id (or null) so tools can show a hierarchy picker and inherit parent tags; tools should hide teams with `example: true`.
- `tags`: `{ tag, facet, source, status, replaced_by, aliases, definition, path, hash }` for every tag, plus `org` (the parent organization) on `team/` tags. `source` is `core` or the team id; `hash` is the sha256 of the note.

Consumers fetch the manifest over HTTPS, keep the core plus the teams they chose, and may merge more than one source in this format (for example an internal or private registry that needs authentication). The full contract is in the [specification](docs/specification.md).

### Build and test
Requires Node.js (CI uses 22). There are no dependencies to install.

| Command | What it does |
| --- | --- |
| `npm run manifest` | Validates every note and rewrites `registry.json`. |
| `npm run check` | Validates every note and fails if `registry.json` is not up to date. This is the only automated test, and the one CI runs. |

### Release process
1. Land changes on `main` through pull requests (see [CONTRIBUTING.md](CONTRIBUTING.md)).
2. When the vocabulary changes in a way users will notice, add a [CHANGELOG](CHANGELOG.md) entry. Start it with one plain sentence for users, then the technical detail.
3. Tag the release `X.Y.Z` (for example `0.2.0`, with no leading v, like the earlier `0.1.0`). Nothing is published automatically; the tag marks a point in history that clients can pin to as a branch or tag.
4. Check that the repo description, this README and the diagrams in [how it works](docs/how-it-works.md) still match what changed since the last tag.

### Stage two: federation
If one repo is outgrown, each team gets its own repo from a template. The core repo keeps the facets and a list of team repo locations, and an aggregator still produces one combined manifest in the format above, so consuming tools do not change.

See [CONTRIBUTING.md](CONTRIBUTING.md) to propose a tag.
