import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';

// Read the NPM package
const pkg = await import('@sparring/tech-catalog');

// Create a bundle with all the functions
const bundle = `
// @sparring/tech-catalog - Bundled version
const catalog = ${JSON.stringify(pkg.getTechnologies(), null, 2)};

export function getTechnologies() {
  return catalog;
}

export function getStatistics() {
  const total = catalog.length;
  const byCategory = {};
  let totalStacks = 0;

  catalog.forEach(tech => {
    byCategory[tech.tipo] = (byCategory[tech.tipo] || 0) + 1;
    if (tech.tipo === 'Stack') totalStacks++;
  });

  return {
    total,
    byCategory,
    totalStacks,
    totalSimpleTechnologies: total - totalStacks
  };
}

export function autocomplete(query, limit = 10) {
  if (!query || query.length < 2 || query.length > 80 || limit < 1) return [];

  const q = query.toLowerCase();
  const exact = [], partial = [], fuzzy = [];

  for (const tech of catalog) {
    const name = tech.nombre.toLowerCase();
    if (name === q) exact.push(tech);
    else if (name.includes(q)) partial.push(tech);
    else if (Math.abs(name.length - q.length) <= 2 && levenshtein(name, q) <= 2) fuzzy.push(tech);
  }

  return [...exact, ...partial, ...fuzzy].slice(0, limit);
}

export function getCategories() {
  return [...new Set(catalog.map(t => t.tipo))];
}

export function getCountByCategory(category) {
  return catalog.filter(t => t.tipo === category).length;
}

function levenshtein(a, b) {
  const matrix = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }

  return matrix[b.length][a.length];
}
`;

mkdirSync('dist', { recursive: true });
const dsn = process.env.GLITCHTIP_DSN || '';
const html = readFileSync('index.html', 'utf8');
if (dsn) {
  await build({
    entryPoints: ['telemetry.js'],
    outfile: 'dist/telemetry.js',
    bundle: true,
    minify: true,
    format: 'esm',
    define: { __GLITCHTIP_DSN__: JSON.stringify(dsn) },
  });
}
writeFileSync('dist/catalog.js', bundle);
writeFileSync('dist/index.html', html.replace(
  '<!-- OPTIONAL_TELEMETRY -->',
  dsn ? '<script type="module" src="./telemetry.js"></script>' : '',
));
console.log('Demo ready: dist/');
