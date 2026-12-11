import { spawnSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const origin = new URL(process.env.SITE_ORIGIN || 'https://kyber.ciphermath.org');

if (
  !['https:', 'http:'].includes(origin.protocol) || origin.username || origin.password ||
  origin.pathname !== '/' || origin.search || origin.hash
) {
  throw new Error('SITE_ORIGIN must be an HTTP(S) origin, such as https://kyber.ciphermath.org');
}

const ng = fileURLToPath(new URL('../node_modules/@angular/cli/bin/ng.js', import.meta.url));
const build = spawnSync(process.execPath, [
  ng, 'build', ...args, '--define', `CIPHERMATH_SITE_ORIGIN=${JSON.stringify(origin.origin)}`,
], { stdio: 'inherit' });

if (build.error) throw build.error;
if (build.status !== 0) process.exit(build.status ?? 1);

const outputFlag = args.findIndex(arg => arg === '--output-path' || arg.startsWith('--output-path='));
const output = outputFlag < 0
  ? 'dist/kyber-512-lattice-visualizer'
  : args[outputFlag].split('=')[1] ?? args[outputFlag + 1];
const { routes } = JSON.parse(await readFile(join(output, 'prerendered-routes.json'), 'utf8'));
const entries = Object.keys(routes).map(path => `  <url><loc>${new URL(path, origin).href}</loc></url>`);
const browser = join(output, 'browser');

await Promise.all([
  writeFile(join(browser, 'sitemap.xml'), [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n')),
  writeFile(join(browser, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${origin.origin}/sitemap.xml\n`),
]);
