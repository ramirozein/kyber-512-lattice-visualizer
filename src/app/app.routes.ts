import { Routes } from '@angular/router';

export const routes: Routes = [{
  path: '',
  loadComponent: () => import('./kyber-visualization/kyber-visualization.component')
    .then(module => module.KyberVisualizationComponent),
}];
