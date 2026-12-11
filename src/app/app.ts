import { afterNextRender, Component, DOCUMENT, inject, Injector } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { distinctUntilChanged, filter, map, skip, take } from 'rxjs';
import { LanguagePreference } from './core/i18n/language-preference';
import { sitePath } from './core/i18n/locale';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
export class App {
  constructor() {
    const document = inject(DOCUMENT);
    const injector = inject(Injector);
    const router = inject(Router);
    const preference = inject(LanguagePreference);
    const navigationEnd = router.events.pipe(filter(event => event instanceof NavigationEnd));

    navigationEnd.pipe(
      take(1),
      filter(event => event.urlAfterRedirects === '/'),
      takeUntilDestroyed(),
    ).subscribe(() => {
      // Restore the preference after the initial render of the bare home URL.
      afterNextRender(() => {
        if (router.url === '/' && preference.read() === 'es') {
          void router.navigateByUrl(sitePath('es'), { replaceUrl: true });
        }
      }, { injector });
    });

    navigationEnd.pipe(
      map(event => event.urlAfterRedirects.split(/[?#]/, 1)[0]),
      distinctUntilChanged(),
      skip(1),
      takeUntilDestroyed(),
    ).subscribe(() => {
      afterNextRender(() => {
        document.querySelector<HTMLElement>('h1[tabindex="-1"]')?.focus({ preventScroll: true });
      }, { injector });
    });
  }
}
