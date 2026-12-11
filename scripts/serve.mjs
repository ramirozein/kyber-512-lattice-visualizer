import { fileURLToPath } from 'node:url';

const browserDirectory = new URL('./browser/', import.meta.url);
const files = new Map();
const notFound = {
  en: Bun.file(new URL('404.html', browserDirectory)),
  es: Bun.file(new URL('es/404.html', browserDirectory)),
};

for (const filename of new Bun.Glob('**/*').scanSync({
  cwd: fileURLToPath(browserDirectory),
  onlyFiles: true,
})) {
  if (filename === '404.html' || filename === 'es/404.html') continue;

  const relativeUrl = filename.split('/').map(encodeURIComponent).join('/');
  const file = Bun.file(new URL(relativeUrl, browserDirectory));
  const pathname = `/${relativeUrl}`;
  files.set(pathname, file);

  if (pathname.endsWith('/index.html')) {
    const directoryPath = pathname.slice(0, -'index.html'.length);
    files.set(directoryPath, file);
    if (directoryPath !== '/') files.set(directoryPath.slice(0, -1), file);
  }
}

Bun.serve({
  hostname: '0.0.0.0',
  port: Number(process.env.PORT ?? 8080),
  fetch(request) {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
    }

    const { pathname } = new URL(request.url);
    const file = files.get(pathname);
    const locale = pathname === '/es' || pathname.startsWith('/es/') ? 'es' : 'en';
    const body = file ?? notFound[locale];
    const status = file ? 200 : 404;
    const headers = { 'Content-Type': body.type, 'Content-Length': String(body.size) };

    return new Response(request.method === 'HEAD' ? null : body, { status, headers });
  },
});
