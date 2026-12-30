// Run once: creates data/content/<slug>.md from your CSV text. Existing .md files are kept.
const fs = require('node:fs');
const Papa = require('papaparse');
const read = (f) => fs.existsSync(f)
  ? Papa.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''), { header: true, skipEmptyLines: 'greedy' }).data : [];

fs.mkdirSync('data/content', { recursive: true });
for (const { slug } of read('data/planets.csv')) {
  const out = `data/content/${slug}.md`;
  if (fs.existsSync(out)) continue;
  let rows = read(`data/content/${slug}.csv`);
  if (!rows.length) rows = read('data/content.csv').filter((r) => r.planet === slug);
  const text = rows.map((r) => `## ${r.heading}\n\n${r.body}\n` +
    (r.link ? `\n[${r.linkLabel || r.link}](${r.link})\n` : '')).join('\n');
  fs.writeFileSync(out, text || 'Write your content here.\n');
  console.log('Created', out);
}
