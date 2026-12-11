import { Route, Routes } from '@angular/router';
import {
  CRYPTOGRAPHY,
  MATHEMATICS,
  POST_QUANTUM_CRYPTOGRAPHY,
  QUANTUM_COMPUTING,
  lessonLink,
} from './content/lesson-article/learning-path';
import { SITE_LOCALE, SiteLocale } from './core/i18n/locale';
import type { PageSeo } from './core/seo-title-strategy';
import { Layout } from './layouts/layout';
import { Home } from './pages/home/home';

const lessons = [
  {
    lesson: MATHEMATICS,
    loadComponent: () => import('./pages/learning/mathematics').then(module => module.Mathematics),
  },
  {
    lesson: CRYPTOGRAPHY,
    loadComponent: () => import('./pages/learning/cryptography').then(module => module.Cryptography),
  },
  {
    lesson: QUANTUM_COMPUTING,
    loadComponent: () => import('./pages/learning/quantum-computing').then(module => module.QuantumComputing),
  },
  {
    lesson: POST_QUANTUM_CRYPTOGRAPHY,
    loadComponent: () => import('./pages/learning/post-quantum-cryptography')
      .then(module => module.PostQuantumCryptography),
  },
];

function localizedRoutes(locale: SiteLocale): Routes {
  const t = (english: string, spanish: string) => locale === 'es' ? spanish : english;
  const page = (path: string, title: string, seo?: PageSeo): Route => ({
    path,
    title: `${title} | Ciphermath`,
    data: { locale, seo },
  });

  const notFound = {
    ...page('404', t('Page not found', 'Página no encontrada')),
    loadComponent: () => import('./pages/not-found/not-found').then(module => module.NotFound),
  };

  return [
    {
      ...page('kyber-512-lattice-visualizer', 'CRYSTALS-Kyber-512', {
        description: t(
          'Explore CRYSTALS-Kyber-512 in an interactive 3D lab. Follow polynomial operations as you generate keys, encrypt a bit, and recover it.',
          'Explora CRYSTALS-Kyber-512 en un laboratorio 3D interactivo. Sigue las operaciones con polinomios al generar claves, cifrar un bit y recuperarlo.',
        ),
        image: 'lab',
      }),
      loadComponent: () => import('./pages/kyber-512-lattice-visualizer/kyber-visualization.component')
        .then(module => module.KyberVisualizationComponent),
    },
    {
      path: '',
      component: Layout,
      children: [
        {
          ...page('', t('CRYSTALS-Kyber in 3D', 'CRYSTALS-Kyber en 3D'), {
            description: t(
              'Learn the mathematics behind CRYSTALS-Kyber through interactive lessons on modular arithmetic and post-quantum cryptography, plus a 3D Kyber512 lab.',
              'Aprende las matemáticas de CRYSTALS-Kyber con lecciones interactivas de aritmética modular y criptografía poscuántica, y un laboratorio 3D de Kyber512.',
            ),
          }),
          pathMatch: 'full',
          component: Home,
        },
        ...lessons.map(({ lesson, loadComponent }) => {
          const { path, title, summary } = lessonLink(lesson, locale);
          return { ...page(path, title, { description: summary }), loadComponent };
        }),
        {
          ...page('terms', t('Terms of use', 'Términos de uso'), {
            description: t(
              'Read the terms of use for Ciphermath’s educational lessons and CRYSTALS-Kyber laboratory.',
              'Consulta los términos de uso de las lecciones de Ciphermath y del laboratorio de CRYSTALS-Kyber.',
            ),
          }),
          loadComponent: () => import('./pages/terms/terms').then(module => module.Terms),
        },
        {
          ...page('privacy', t('Privacy', 'Privacidad'), {
            description: t(
              'Learn how Ciphermath handles data when you browse its lessons or use the interactive Kyber laboratory.',
              'Consulta cómo maneja Ciphermath los datos al leer sus lecciones o usar el laboratorio interactivo de Kyber.',
            ),
          }),
          loadComponent: () => import('./pages/privacy/privacy').then(module => module.Privacy),
        },
      ],
    },
    notFound,
    { ...notFound, path: '**' },
  ];
}

// Match the Spanish branch before the default branch's wildcard.
export const routes: Routes = (['es', 'en'] as const).map(locale => ({
  path: locale === 'es' ? 'es' : '',
  providers: [{ provide: SITE_LOCALE, useValue: locale }],
  children: localizedRoutes(locale),
}));
