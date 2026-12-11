import { Component, computed, inject } from '@angular/core';
import { PRIMARY_OUTLET, Router, RouterLink } from '@angular/router';
import { LanguagePreference } from '../../core/i18n/language-preference';
import { injectTranslator, SITE_LOCALE, SITE_LOCALES, sitePath } from '../../core/i18n/locale';

@Component({
  selector: 'app-language-switcher',
  imports: [RouterLink],
  template: `
    <nav [attr.aria-label]="t('Language', 'Idioma')">
      @for (language of languages(); track language.code) {
        <a [routerLink]="language.url" [attr.lang]="language.code" [attr.hreflang]="language.code"
          [attr.aria-current]="language.code === locale ? 'page' : null"
          (click)="preference.save(language.code)">
          {{ language.code === 'en' ? 'English' : 'Español' }}
        </a>
      }
    </nav>
  `,
  styles: `
    nav { display: flex; flex-wrap: wrap; gap: 1rem; }

    a {
      display: inline-flex;
      align-items: center;
      min-block-size: 2.75rem;
      color: inherit;
      text-decoration: none;
    }

    a:hover, a[aria-current] {
      text-decoration: underline;
      text-underline-offset: 0.25em;
    }
  `,
})
export class LanguageSwitcher {
  private readonly router = inject(Router);
  protected readonly preference = inject(LanguagePreference);
  protected readonly locale = inject(SITE_LOCALE);
  protected readonly t = injectTranslator();

  protected readonly languages = computed(() => {
    const current = this.router.lastSuccessfulNavigation()?.finalUrl ?? this.router.parseUrl(this.router.url);
    const segments = current.root.children[PRIMARY_OUTLET]?.segments ?? [];
    const path = segments.slice(this.locale === 'es' ? 1 : 0).map(segment => segment.path).join('/');

    return SITE_LOCALES.map(code => ({
      code,
      url: this.router.createUrlTree([sitePath(code, path)], {
        queryParams: current.queryParams,
        fragment: current.fragment ?? undefined,
      }),
    }));
  });
}
