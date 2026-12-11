// Builds public/data/atlas.json from the monorepo ontology (ml/ontology) and its sources.
// Run from the monorepo checkout: `node scripts/build-atlas.js`. The output is committed,
// because this app's own repo does not contain ml/.
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

const ROOT = path.resolve(__dirname, '../../../ml/ontology');
const KINDS = ['aesthetic', 'textile', 'craft'];

const onto = yaml.load(fs.readFileSync(path.join(ROOT, 'ontology.yaml'), 'utf8'));
const sources = {};
for (const f of fs.readdirSync(path.join(ROOT, 'sources'))) {
  if (f.endsWith('.yaml')) Object.assign(sources, yaml.load(fs.readFileSync(path.join(ROOT, 'sources', f), 'utf8')));
}

// Every node of every facet, so related ids resolve to names.
const names = {};
for (const facet of onto.facets) for (const n of onto[facet] || []) names[n.id] = n.name;

// Smaller copies of museum images: Commons thumbnails, the Met's web-large size.
const small = (src) => {
  const m = src.match(/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/(.)\/(..)\/(.+)$/);
  if (m) return `https://upload.wikimedia.org/wikipedia/commons/thumb/${m[1]}/${m[2]}/${m[3]}/960px-${m[3]}`;
  return src.replace('/CRDImages/is/original/', '/CRDImages/is/web-large/');
};

const slugOf = (id) => id.split('.').slice(1).join('.');
const entries = [];
const seen = new Set();
for (const kind of KINDS) {
  for (const n of onto[kind] || []) {
    const src = sources[n.id] || {};
    if (!n.definition && !src.references) continue; // group nodes
    const slug = slugOf(n.id);
    if (seen.has(slug)) throw new Error(`slug collision: ${slug}`);
    seen.add(slug);
    entries.push({
      slug,
      kind,
      name: n.name,
      aliases: n.aliases || [],
      region: (n.region || []).map((r) => names[r]).filter(Boolean),
      definition: n.definition || '',
      context: n.context || '',
      article: src.article || [],
      related: (n.related || [])
        .filter((r) => KINDS.includes(r.split('.')[0]) && names[r])
        .map((r) => ({ slug: slugOf(r), name: names[r] })),
      references: (src.references || []).map((r) => ({
        title: r.title, author: r.author || '', publisher: r.publisher || '', year: r.year || '', url: r.url,
      })),
      images: (src.images || []).map((i) => ({
        src: small(i.src), page: i.page, license: i.license, author: i.author || '', depicts: i.depicts || '',
      })),
    });
  }
}

entries.sort((a, b) => a.name.localeCompare(b.name));
const out = path.resolve(__dirname, '../public/data/atlas.json');
fs.writeFileSync(out, JSON.stringify({ built: new Date().toISOString().slice(0, 10), entries }));
const count = (k) => entries.filter((e) => e.kind === k).length;
console.log(`atlas: ${entries.length} entries (${KINDS.map((k) => `${count(k)} ${k}`).join(', ')}), ${entries.filter((e) => !e.definition).length} without a definition`);
