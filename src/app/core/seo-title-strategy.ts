import { DOCUMENT, inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

import { SITE_LOCALES, SiteLocale, sitePath } from './i18n/locale';

declare const CIPHERMATH_SITE_ORIGIN: string;
const siteOrigin = typeof CIPHERMATH_SITE_ORIGIN === 'string' ? CIPHERMATH_SITE_ORIGIN : '';

const openGraphLocales: Record<SiteLocale, string> = { en: 'en_US', es: 'es_MX' };

const SHARE_IMAGES = {
  site: {
    path: '/seo/ciphermath.jpg',
    alt: {
      en: 'Ciphermath’s CRYSTALS-Kyber in 3D title beside a quantum computer illustration.',
      es: 'El título de CRYSTALS-Kyber en 3D de Ciphermath junto a una ilustración de una computadora cuántica.',
    },
  },
  lab: {
    path: '/seo/kyber-512-3d.jpg',
    alt: {
      en: 'The Ciphermath laboratory showing a three-dimensional Kyber512 key generation scene.',
      es: 'Escena tridimensional de la generación de claves de Kyber512 en el laboratorio de Ciphermath.',
    },
  },
};

export interface PageSeo {
  description: string;
  image?: keyof typeof SHARE_IMAGES;
}

@Injectable()
export class SeoTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const title = this.buildTitle(snapshot) ?? this.title.getTitle();
    this.title.setTitle(title);

    let route = snapshot.root;
    while (route.firstChild) {
      route = route.firstChild;
    }

    const locale: SiteLocale = route.data['locale'] ?? 'en';
    const seo = route.data['seo'] as PageSeo | undefined;
    const path = route.routeConfig?.path ?? '';
    const canonical = seo && siteOrigin ? siteOrigin + sitePath(locale, path) : undefined;
    const image = seo && SHARE_IMAGES[seo.image ?? 'site'];
    const imageUrl = image && siteOrigin ? siteOrigin + image.path : undefined;
    const alternateLocale = locale === 'en' ? 'es' : 'en';

    this.document.documentElement.lang = locale;
    this.updateLink('link[rel="canonical"]', { rel: 'canonical' }, canonical);
    for (const language of [...SITE_LOCALES, 'x-default'] as const) {
      this.updateLink(
        `link[rel="alternate"][hreflang="${language}"]`,
        { rel: 'alternate', hreflang: language },
        canonical ? siteOrigin + sitePath(language === 'x-default' ? 'en' : language, path) : undefined,
      );
    }
    this.updateMeta('name', 'description', seo?.description);
    this.updateMeta('name', 'robots', seo ? undefined : 'noindex');

    const openGraph = {
      'og:type': seo && 'website',
      'og:site_name': seo && 'Ciphermath',
      'og:title': seo && title,
      'og:description': seo?.description,
      'og:url': canonical,
      'og:locale': seo && openGraphLocales[locale],
      'og:locale:alternate': seo && openGraphLocales[alternateLocale],
      'og:image': imageUrl,
      'og:image:type': imageUrl ? 'image/jpeg' : undefined,
      'og:image:width': imageUrl ? '1200' : undefined,
      'og:image:height': imageUrl ? '630' : undefined,
      'og:image:alt': imageUrl ? image?.alt[locale] : undefined,
    };

    for (const [key, value] of Object.entries(openGraph)) {
      this.updateMeta('property', key, value);
    }

    this.updateMeta('name', 'twitter:card', seo && (imageUrl ? 'summary_large_image' : 'summary'));
    this.updateMeta('name', 'twitter:title', seo && title);
    this.updateMeta('name', 'twitter:description', seo?.description);
    this.updateMeta('name', 'twitter:image', imageUrl);
    this.updateMeta('name', 'twitter:image:alt', imageUrl ? image?.alt[locale] : undefined);
  }

  private updateMeta(attribute: 'name' | 'property', key: string, content: string | undefined): void {
    const selector = `${attribute}="${key}"`;
    if (content === undefined) {
      this.meta.removeTag(selector);
      return;
    }
    this.meta.updateTag({ [attribute]: key, content }, selector);
  }

  private updateLink(selector: string, attributes: Record<string, string>, url?: string): void {
    const existing = this.document.head.querySelector(selector);
    if (url === undefined) {
      existing?.remove();
      return;
    }

    const link = existing ?? this.document.createElement('link');
    for (const [name, value] of Object.entries(attributes)) {
      link.setAttribute(name, value);
    }
    link.setAttribute('href', url);
    if (!existing) {
      this.document.head.appendChild(link);
    }
  }
}
