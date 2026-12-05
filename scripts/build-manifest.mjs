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

function aliasList(text) {
  const m = /^aliases:\s*\[(.*)\]\s*$/m.exec(text);
  return m ? [...m[1].matchAll(/"([^"]+)"|'([^']+)'/g)].map((x) => x[1] ?? x[2]) : [];
}

function definition(text) {
  const m = /^Definition:[ \t]*(.*)$/m.exec(text);
  return m ? m[1].trim() : '';
}

const errors = [];
const tags = [];
const teams = [];

function scan(source, baseDir, baseRel, isTeam) {
  for (const facet of readdirSync(baseDir).filter((d) => statSync(join(baseDir, d)).isDirectory()).sort()) {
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
    if (!existsSync(join(teamsDir, id, 'team.md'))) errors.push(`teams/${id}: team.md is missing`);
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
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}

const manifestPath = join(root, 'registry.json');
const next = JSON.stringify({ version: 2, facets: FACETS, facetInfo: FACET_INFO, teams, tags }, null, 2) + '\n';
if (check) {
  const current = existsSync(manifestPath) ? readFileSync(manifestPath, 'utf8') : '';
  if (current !== next) {
    console.error('registry.json is stale. Run: npm run manifest');
    process.exit(1);
  }
  console.log(`registry.json up to date (${tags.length} tags, ${teams.length} teams)`);
} else {
  writeFileSync(manifestPath, next);
  console.log(`Wrote registry.json (${tags.length} tags, ${teams.length} teams)`);
}
