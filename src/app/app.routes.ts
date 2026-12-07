import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import {
  CRYPTOGRAPHY,
  MATHEMATICS,
  POST_QUANTUM_CRYPTOGRAPHY,
  QUANTUM_COMPUTING,
} from './content/lesson-article/learning-path';
import { Layout } from './layouts/layout';

export const routes: Routes = [
  {
    path: 'kyber-512-lattice-visualizer',
    title: 'CRYSTALS-Kyber-512 | Ciphermath',
    loadComponent: () => import('./pages/kyber-512-lattice-visualizer/kyber-visualization.component')
      .then(module => module.KyberVisualizationComponent),
  },
  {
    path: '',
    component: Layout,
    children: [
      { path: '', pathMatch: 'full', component: Home, title: 'CRYSTALS-Kyber in 3D | Ciphermath' },
      {
        path: MATHEMATICS.path,
        title: `${MATHEMATICS.title} | Ciphermath`,
        loadComponent: () => import('./pages/learning/mathematics').then(module => module.Mathematics),
      },
      {
        path: CRYPTOGRAPHY.path,
        title: `${CRYPTOGRAPHY.title} | Ciphermath`,
        loadComponent: () => import('./pages/learning/cryptography').then(module => module.Cryptography),
      },
      {
        path: QUANTUM_COMPUTING.path,
        title: `${QUANTUM_COMPUTING.title} | Ciphermath`,
        loadComponent: () => import('./pages/learning/quantum-computing')
          .then(module => module.QuantumComputing),
      },
      {
        path: POST_QUANTUM_CRYPTOGRAPHY.path,
        title: `${POST_QUANTUM_CRYPTOGRAPHY.title} | Ciphermath`,
        loadComponent: () => import('./pages/learning/post-quantum-cryptography')
          .then(module => module.PostQuantumCryptography),
      },
      {
        path: 'terms',
        title: 'Terms of use | Ciphermath',
        loadComponent: () => import('./pages/terms/terms').then(module => module.Terms),
      },
      {
        path: 'privacy',
        title: 'Privacy | Ciphermath',
        loadComponent: () => import('./pages/privacy/privacy').then(module => module.Privacy),
      },
    ],
  },
  {
    path: '404',
    title: 'Page not found | Ciphermath',
    loadComponent: () => import('./pages/not-found/not-found').then(module => module.NotFound),
  },
  { path: '**', redirectTo: '/404' },
];
