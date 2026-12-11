import { DOCUMENT, inject, Injectable } from '@angular/core';
import type { SiteLocale } from './locale';

const STORAGE_KEY = 'ciphermath.language';

@Injectable({ providedIn: 'root' })
export class LanguagePreference {
  private readonly document = inject(DOCUMENT);

  read(): SiteLocale | undefined {
    try {
      const locale = this.document.defaultView?.localStorage.getItem(STORAGE_KEY);
      return locale === 'en' || locale === 'es' ? locale : undefined;
    } catch {
      return undefined;
    }
  }

  save(locale: SiteLocale): void {
    try {
      this.document.defaultView?.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // The selector still navigates when browser storage is unavailable.
    }
  }
}
