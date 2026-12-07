import { RenderMode, ServerRoute } from '@angular/ssr';
import { LEARNING_PATH } from './content/lesson-article/learning-path';

export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  ...LEARNING_PATH.map<ServerRoute>(({ path }) => ({ path, renderMode: RenderMode.Prerender })),
  { path: 'kyber-512-lattice-visualizer', renderMode: RenderMode.Prerender },
  { path: 'terms', renderMode: RenderMode.Prerender },
  { path: 'privacy', renderMode: RenderMode.Prerender },
  { path: '404', renderMode: RenderMode.Server, status: 404 },
  { path: '**', renderMode: RenderMode.Server },
];
