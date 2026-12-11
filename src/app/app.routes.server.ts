import { RenderMode, ServerRoute } from '@angular/ssr';
import { routes } from './app.routes';
import { SITE_LOCALES, sitePath } from './core/i18n/locale';

export const serverRoutes: ServerRoute[] = [
  ...routes.flatMap(({ path: prefix, children = [] }) =>
    children.flatMap(({ path, children: nested }) =>
      (nested?.map(route => route.path) ?? [path])
        .filter(path => path !== '404' && path !== '**')
        .map<ServerRoute>(path => ({
          path: [prefix, path].filter(Boolean).join('/'),
          renderMode: RenderMode.Prerender,
        })),
    ),
  ),
  ...SITE_LOCALES.map<ServerRoute>(locale => ({
    path: sitePath(locale, '404').slice(1),
    renderMode: RenderMode.Server,
    status: 404,
  })),
  { path: '**', renderMode: RenderMode.Server, status: 404 },
];
