import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, TitleStrategy } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { App } from './app';
import { routes } from './app.routes';
import { LanguagePreference } from './core/i18n/language-preference';
import { SeoTitleStrategy } from './core/seo-title-strategy';
import { LEARNING_PATH } from './content/lesson-article/learning-path';
import { KyberVisualizationComponent } from './pages/kyber-512-lattice-visualizer/kyber-visualization.component';
import { SceneService } from './pages/kyber-512-lattice-visualizer/services/scene.service';

describe('Page layouts', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), { provide: TitleStrategy, useClass: SeoTitleStrategy }],
    });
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
      expect(page.querySelector('app-header header'), path).not.toBeNull();
      expect(page.querySelector('app-footer footer'), path).not.toBeNull();
      expect(page.querySelectorAll('main').length, path).toBe(1);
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

  it('switches to the equivalent lesson and updates its metadata', async () => {
    const preference = TestBed.inject(LanguagePreference);
    const save = vi.spyOn(preference, 'save').mockImplementation(() => {});
    const harness = await RouterTestingHarness.create('/mathematics?exercise=1#congruences');
    const document = TestBed.inject(DOCUMENT);
    const spanish = harness.routeNativeElement!.querySelector<HTMLAnchorElement>(
      'footer app-language-switcher a[hreflang="es"]',
    )!;
    expect(spanish.getAttribute('href')).toBe('/es/mathematics?exercise=1#congruences');
    expect(document.documentElement.lang).toBe('en');

    spanish.click();
    await harness.fixture.whenStable();

    const page = harness.routeNativeElement!;
    expect(TestBed.inject(Router).url).toBe('/es/mathematics?exercise=1#congruences');
    expect(save).toHaveBeenLastCalledWith('es');
    expect(page.querySelector('h1')?.textContent).toBe('Aritmética modular y retículas');
    expect(page.querySelector('footer a[aria-current="page"][hreflang="es"]')).not.toBeNull();
    expect(page.querySelector('.skip-link')?.getAttribute('href')).toBe('/es/mathematics?exercise=1#main-content');
    expect(document.documentElement.lang).toBe('es');
    expect(document.title).toBe('Aritmética modular y retículas | Ciphermath');
    expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toContain('reloj modular');
    expect(document.querySelector('meta[property="og:locale"]')?.getAttribute('content')).toBe('es_MX');

    page.querySelector<HTMLAnchorElement>('footer app-language-switcher a[hreflang="en"]')!.click();
    await harness.fixture.whenStable();
    expect(save).toHaveBeenLastCalledWith('en');
    expect(document.documentElement.lang).toBe('en');
    expect(document.title).toBe('Modular arithmetic and lattices | Ciphermath');
  });

  it.each([
    ['/', '/es'],
    ['/mathematics', '/mathematics'],
    ['/#references', '/#references'],
  ])('restores a saved Spanish preference only on a bare home visit to %s', async (initial, expected) => {
    vi.spyOn(TestBed.inject(LanguagePreference), 'read').mockReturnValue('es');
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const router = TestBed.inject(Router);

    await router.navigateByUrl(initial);
    await fixture.whenStable();

    expect(router.url).toBe(expected);
  });

  it('renders standalone 404s in the requested language', async () => {
    const harness = await RouterTestingHarness.create('/');
    const document = TestBed.inject(DOCUMENT);
    for (const [path, home, title, locale] of [
      ['/404', '/', 'Page not found', 'en'],
      ['/missing/nested', '/', 'Page not found', 'en'],
      ['/es/404', '/es', 'Página no encontrada', 'es'],
      ['/es/missing/nested', '/es', 'Página no encontrada', 'es'],
    ]) {
      await harness.navigateByUrl(path);
      const page = harness.routeNativeElement!;
      expect(TestBed.inject(Router).url).toBe(path);
      expect(page.querySelector('header, footer')).toBeNull();
      expect(page.querySelectorAll('main').length).toBe(1);
      expect(page.querySelector('h1')?.textContent).toBe(title);
      expect(page.querySelector('main a')?.getAttribute('href')).toBe(home);
      expect(document.documentElement.lang).toBe(locale);
      expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex');
    }
  });
});
