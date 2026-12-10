// Generates registry.json (manifest v2) by merging core/ and every team folder under teams/ (teams may nest).
// Usage: node scripts/build-manifest.mjs [--check]
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
// Facet properties, published as facetInfo. values: who owns the values (core, teams, or core-and-teams);
// person: the facet is about people; shareable: its values may be proposed to a team registry.
const FACET_INFO = {
  area: { description: 'The life domain the effort belongs to.', values: 'core', person: false, shareable: true },
  with: { description: 'Who the effort involves, as a kind of person or group.', values: 'core-and-teams', person: true, shareable: false },
  objective: { description: 'A goal or direction of effort that several projects serve.', values: 'teams', person: false, shareable: true },
  project: { description: 'A project or initiative, including a bounded effort such as a trip.', values: 'teams', person: false, shareable: true },
  technique: { description: 'A capability or method, named by capability and not by tool.', values: 'core-and-teams', person: false, shareable: true },
  tool: { description: 'A named tool, service, software, product or system you use.', values: 'core-and-teams', person: false, shareable: true },
  org: { description: 'A named organization the effort is for or about.', values: 'teams', person: false, shareable: true },
  team: { description: 'A named group of people inside one organization; its note names the organization in org:.', values: 'teams', person: false, shareable: true },
  person: { description: 'A named individual you keep notes about.', values: 'teams', person: true, shareable: false },
};
const FACETS = Object.keys(FACET_INFO);
const STATUSES = ['active', 'proposed', 'deprecated'];
const EFFORT_STATUSES = ['planned', 'active', 'closed'];
const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const check = process.argv.includes('--check');

function frontMatter(text) {
  const m = /^---\n([\s\S]*?)\n---/.exec(text);
  const meta = {};
  if (!m) return meta;
  for (const line of m[1].split('\n')) {
    const kv = /^([A-Za-z_]+):\s*(.*?)\s*(?:#.*)?$/.exec(line);
    if (kv) meta[kv[1]] = kv[2].replace(/^["']|["']$/g, '');
  }
  return meta;
}

// A one-line list such as `key: ["a", "b"]  # comment`, read from the front matter only. Null when absent.
function listField(text, key) {
  const block = /^---\n([\s\S]*?)\n---/.exec(text)?.[1] ?? '';
  const m = new RegExp(`^${key}:\\s*\\[(.*?)\\]\\s*(?:#.*)?$`, 'm').exec(block);
  return m ? [...m[1].matchAll(/"([^"]+)"|'([^']+)'/g)].map((x) => x[1] ?? x[2]) : null;
}

function aliasList(text) {
  return listField(text, 'aliases') ?? [];
}

function isoDate(v) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v || '')) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v);
}

function definition(text) {
  const m = /^Definition:[ \t]*(.*)$/m.exec(text);
  return m ? m[1].trim() : '';
}

const errors = [];
const tags = [];
const teams = [];
const priorities = [];

function scan(source, baseDir, baseRel, isTeam) {
  for (const facet of readdirSync(baseDir).filter((d) => statSync(join(baseDir, d)).isDirectory()).sort()) {
    if (facet === 'priorities') {
      if (isTeam) scanPriorities(source, join(baseDir, facet), `${baseRel}/priorities`);
      else errors.push(`${baseRel}/priorities: priority efforts belong in a team folder, not core`);
      continue;
    }
    if (!FACETS.includes(facet)) {
      if (isTeam && existsSync(join(baseDir, facet, 'team.md'))) addTeam(join(baseDir, facet), `${baseRel}/${facet}`, source);
      else errors.push(`${baseRel}/${facet}: unknown facet folder (facets: ${FACETS.join(', ')}) and no team.md`);
      continue;
    }
    const dir = join(baseDir, facet);
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.md')).sort()) {
      const path = `${baseRel}/${facet}/${file}`;
      const text = readFileSync(join(dir, file), 'utf8');
      if (text.includes('\r')) errors.push(`${path}: contains CR characters (use LF)`);
      const meta = frontMatter(text);
      const tag = `${facet}/${file.slice(0, -3)}`;
      if (meta.tag !== tag) errors.push(`${path}: tag should be "${tag}"`);
      if (meta.facet !== facet) errors.push(`${path}: facet should be "${facet}"`);
      if (!NAME.test(file.slice(0, -3))) errors.push(`${path}: name must be lowercase-hyphenated`);
      if (!text.includes(`aliases: ["#${tag}"]`)) errors.push(`${path}: aliases must be ["#${tag}"]`);
      if (!STATUSES.includes(meta.status)) errors.push(`${path}: status must be one of ${STATUSES.join('|')}`);
      if (!isTeam && FACET_INFO[facet].values === 'teams') errors.push(`${path}: ${facet} values belong in a team folder, not core`);
      const extra = {};
      if (facet === 'team') {
        // a team names its parent organization; the org may be defined here or supplied by a directory
        const m = /^org\/([a-z0-9-]+)$/.exec(meta.org || '');
        if (!m || !NAME.test(m[1])) errors.push(`${path}: a team tag needs org: org/<name> naming its parent organization`);
        extra.org = meta.org || null;
      }
      tags.push({
        tag,
        facet,
        source,
        status: meta.status ?? '',
        replaced_by: meta.replaced_by || null,
        aliases: aliasList(text),
        definition: definition(text),
        path,
        hash: createHash('sha256').update(text).digest('hex'),
        ...extra,
      });
    }
  }
}

// Priority efforts: time-boxed team priorities that point at existing tags. Dates are checked for form only,
// never against today, so the check gives the same answer on any day. Tag references are checked after the full scan.
function scanPriorities(team, dir, rel) {
  if (existsSync(join(dir, 'team.md'))) errors.push(`${rel}: priorities is a reserved folder name and cannot be a team`);
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.md') && f !== 'team.md').sort()) {
    const path = `${rel}/${file}`;
    const text = readFileSync(join(dir, file), 'utf8');
    const effort = file.slice(0, -3);
    if (text.includes('\r')) errors.push(`${path}: contains CR characters (use LF)`);
    const meta = frontMatter(text);
    if (!NAME.test(effort)) errors.push(`${path}: effort name must be lowercase-hyphenated`);
    if (meta.effort !== effort) errors.push(`${path}: effort should be "${effort}"`);
    if (!EFFORT_STATUSES.includes(meta.status)) errors.push(`${path}: status must be one of ${EFFORT_STATUSES.join('|')}`);
    if (!isoDate(meta.starts)) errors.push(`${path}: starts must be a date as YYYY-MM-DD`);
    if (!isoDate(meta.ends)) errors.push(`${path}: ends must be a date as YYYY-MM-DD`);
    if (isoDate(meta.starts) && isoDate(meta.ends) && meta.ends < meta.starts) errors.push(`${path}: ends must not be before starts`);
    const tagList = listField(text, 'tags');
    if (!tagList || tagList.length === 0) errors.push(`${path}: tags must be a non-empty list such as ["project/example"]`);
    if (tagList && new Set(tagList).size !== tagList.length) errors.push(`${path}: tags lists the same tag twice`);
    let share = null;
    if ('target_share' in meta) {
      share = /^\d+$/.test(meta.target_share) ? Number(meta.target_share) : NaN;
      if (!(share >= 0 && share <= 100)) errors.push(`${path}: target_share must be a whole number from 0 to 100`);
    }
    const goal = /^Goal:[ \t]*(.*)$/m.exec(text)?.[1].trim() ?? '';
    if (!goal) errors.push(`${path}: needs a Goal: line`);
    priorities.push({
      team,
      effort,
      status: meta.status ?? '',
      starts: meta.starts ?? '',
      ends: meta.ends ?? '',
      tags: tagList ?? [],
      target_share: share,
      goal,
      path,
      hash: createHash('sha256').update(text).digest('hex'),
    });
  }
}

function addTeam(dir, rel, parent) {
  const name = rel.split('/').pop();
  const id = parent ? `${parent}/${name}` : name;
  if (!NAME.test(name)) errors.push(`${rel}: team folder must be lowercase-hyphenated`);
  const meta = frontMatter(readFileSync(join(dir, 'team.md'), 'utf8'));
  teams.push({
    id,
    name: meta.name || name,
    description: meta.description || '',
    level: meta.level || '',
    parent: parent || null,
    example: meta.example === 'true',
  });
  scan(id, dir, rel, true);
}

if (!existsSync(join(root, 'core'))) errors.push('core/ is missing');
else scan('core', join(root, 'core'), 'core', false);

const teamsDir = join(root, 'teams');
if (existsSync(teamsDir)) {
  for (const id of readdirSync(teamsDir).filter((d) => statSync(join(teamsDir, d)).isDirectory()).sort()) {
    if (id === 'priorities') errors.push('teams/priorities: priorities is a reserved folder name and cannot be a team');
    else if (!existsSync(join(teamsDir, id, 'team.md'))) errors.push(`teams/${id}: team.md is missing`);
    else addTeam(join(teamsDir, id), `teams/${id}`, null);
  }
}

const seen = new Map();
for (const t of tags) {
  if (seen.has(t.tag)) errors.push(`${t.path}: tag "${t.tag}" is already defined in ${seen.get(t.tag)}`);
  else seen.set(t.tag, t.path);
}
for (const t of tags) {
  if (t.status === 'deprecated' && !t.replaced_by) errors.push(`${t.path}: deprecated tags need replaced_by`);
  if (t.replaced_by && !seen.has(t.replaced_by)) errors.push(`${t.path}: replaced_by "${t.replaced_by}" does not exist`);
}
// A priority effort may point at tags its team can see: core, its own, and those of the teams above it.
const byTag = new Map(tags.map((t) => [t.tag, t]));
for (const p of priorities) {
  const visible = new Set(['core']);
  const parts = p.team.split('/');
  for (let i = 1; i <= parts.length; i++) visible.add(parts.slice(0, i).join('/'));
  for (const tag of p.tags) {
    const t = byTag.get(tag);
    if (!t) errors.push(`${p.path}: tag "${tag}" does not exist`);
    else if (!visible.has(t.source)) errors.push(`${p.path}: tag "${tag}" is not visible to team ${p.team}`);
    else if (t.status === 'deprecated' && p.status !== 'closed') errors.push(`${p.path}: tag "${tag}" is deprecated; use ${t.replaced_by} or close the effort`);
  }
}
// Code-unit order, like the readdir sorts above, so every machine writes the same bytes.
const effortKey = (p) => `${p.team}/${p.effort}`;
priorities.sort((a, b) => (effortKey(a) < effortKey(b) ? -1 : effortKey(a) > effortKey(b) ? 1 : 0));
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}

const manifestPath = join(root, 'registry.json');
const next = JSON.stringify({ version: 2, facets: FACETS, facetInfo: FACET_INFO, teams, priorities, tags }, null, 2) + '\n';
if (check) {
  const current = existsSync(manifestPath) ? readFileSync(manifestPath, 'utf8') : '';
  if (current !== next) {
    console.error('registry.json is stale. Run: npm run manifest');
    process.exit(1);
  }
  console.log(`registry.json up to date (${tags.length} tags, ${teams.length} teams, ${priorities.length} priority efforts)`);
} else {
  writeFileSync(manifestPath, next);
  console.log(`Wrote registry.json (${tags.length} tags, ${teams.length} teams, ${priorities.length} priority efforts)`);
}
