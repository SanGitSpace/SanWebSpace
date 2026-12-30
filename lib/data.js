// Runs at build time only.
import fs from 'node:fs';
import path from 'node:path';
import Papa from 'papaparse';
import { marked } from 'marked';

function read(file) {
  const text = fs.readFileSync(path.join(process.cwd(), 'data', file), 'utf8').replace(/^\uFEFF/, '');
  const { data, errors } = Papa.parse(text, { header: true, skipEmptyLines: 'greedy' });
  if (errors.length) throw new Error(`${file}, data row ${errors[0].row + 1}: ${errors[0].message}`);
  return data;
}

export function getPlanets() {
  const planets = read('planets.csv');
  const seen = new Set();
  for (const p of planets) {
    if (!/^[a-z0-9-]+$/.test(p.slug) || seen.has(p.slug))
      throw new Error(`planets.csv: slug "${p.slug}" must be unique, using a-z, 0-9 and hyphens`);
    seen.add(p.slug);
  }
  return planets;
}

export const getContent = (slug) =>
  fs.existsSync(path.join(process.cwd(), 'data', 'content', `${slug}.csv`))
    ? read(path.join('content', `${slug}.csv`))
    : [];

// A page written in Markdown: data/content/<slug>.md
export function getPage(slug) {
  const file = path.join(process.cwd(), 'data', 'content', `${slug}.md`);
  if (!fs.existsSync(file)) return null;
  // GitHub Pages serves the site from a sub-folder, so prefix image paths.
  const base = process.env.PAGES_BASE_PATH || '';
  return marked.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''))
    .replace(/src="\/images\//g, `src="${base}/images/`);
}

export const getSite = () => read('site.csv')[0];
