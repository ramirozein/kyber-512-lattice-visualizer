import { inject, InjectionToken } from '@angular/core';

export const SITE_LOCALES = ['en', 'es'] as const;
export type SiteLocale = typeof SITE_LOCALES[number];
export type Translator = (english: string, spanish: string) => string;

export const SITE_LOCALE = new InjectionToken<SiteLocale>('Site locale', {
  factory: () => 'en',
});

export function sitePath(locale: SiteLocale, path = ''): string {
  const prefix = locale === 'es' ? '/es' : '';
  return (path ? `${prefix}/${path}` : prefix) || '/';
}

export function injectTranslator(): Translator {
  const locale = inject(SITE_LOCALE);
  return (english, spanish) => locale === 'es' ? spanish : english;
}

export function injectSitePath(): (path?: string) => string {
  const locale = inject(SITE_LOCALE);
  return path => sitePath(locale, path);
}
