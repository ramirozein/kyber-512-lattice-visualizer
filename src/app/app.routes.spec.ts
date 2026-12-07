import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { LEARNING_PATH } from './content/lesson-article/learning-path';
import { KyberVisualizationComponent } from './pages/kyber-512-lattice-visualizer/kyber-visualization.component';
import { SceneService } from './pages/kyber-512-lattice-visualizer/services/scene.service';

describe('Page layouts', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    TestBed.overrideComponent(KyberVisualizationComponent, {
      add: {
        providers: [{
          provide: SceneService,
          useValue: { initialize: () => { throw new Error('WebGL unavailable in the routing test'); } },
        }],
      },
    });
  });

  it('shares the site header and footer across home, lessons and legal pages', async () => {
    const harness = await RouterTestingHarness.create();
    for (const path of ['/', ...LEARNING_PATH.map(lesson => '/' + lesson.path), '/terms', '/privacy']) {
      await harness.navigateByUrl(path);
      const page = harness.routeNativeElement!;
      expect(page.querySelector('app-header header')).withContext(path).not.toBeNull();
      expect(page.querySelector('app-footer footer')).withContext(path).not.toBeNull();
      expect(page.querySelectorAll('main').length).withContext(path).toBe(1);
    }
  });

  it('uses the laboratory bar and returns to the shared layout via Home', async () => {
    const harness = await RouterTestingHarness.create('/kyber-512-lattice-visualizer');
    const page = harness.routeNativeElement!;
    expect(page.querySelector('header a')?.getAttribute('href')).toBe('/');
    expect(page.querySelector('app-header, footer')).toBeNull();
    expect(page.querySelectorAll('main').length).toBe(1);
    page.querySelector<HTMLAnchorElement>('header a')!.click();
    await harness.fixture.whenStable();
    expect(harness.routeNativeElement?.querySelector('app-header')).not.toBeNull();
  });

  it('renders a standalone 404 for both direct and redirected navigation', async () => {
    const harness = await RouterTestingHarness.create('/');
    for (const path of ['/404', '/missing/nested']) {
      await harness.navigateByUrl(path);
      const page = harness.routeNativeElement!;
      expect(TestBed.inject(Router).url).toBe('/404');
      expect(page.querySelector('header, footer')).toBeNull();
      expect(page.querySelectorAll('main').length).toBe(1);
      expect(page.querySelector('h1')?.textContent).toBe('Page not found');
      expect(page.querySelector('main a')?.getAttribute('href')).toBe('/');
    }
  });
});
