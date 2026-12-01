import { Routes } from '@angular/router';
import { Home } from './platform/home';
import { Platform } from './platform/platform';

export const routes: Routes = [
  {
    path: 'kyber-512-lattice-visualizer',
    title: 'CRYSTALS-Kyber-512 | CipherMath',
    loadComponent: () => import('./kyber-visualization/kyber-visualization.component')
      .then(module => module.KyberVisualizationComponent),
  },
  {
    path: '',
    component: Platform,
    children: [
      { path: '', pathMatch: 'full', component: Home, title: 'CipherMath' },
      {
        path: 'terms',
        title: 'Términos de uso | CipherMath',
        loadComponent: () => import('./platform/terms').then(module => module.Terms),
      },
      {
        path: 'privacy',
        title: 'Privacidad | CipherMath',
        loadComponent: () => import('./platform/privacy').then(module => module.Privacy),
      },
      {
        path: '404',
        title: 'Página no encontrada | CipherMath',
        loadComponent: () => import('./platform/not-found').then(module => module.NotFound),
      },
      { path: '**', redirectTo: '/404' },
    ],
  },
];
