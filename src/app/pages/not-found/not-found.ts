import { Component } from '@angular/core';
import { PrimaryButton } from '@components/ui/buttons/primary/primary-button';
import { injectSitePath, injectTranslator } from '../../core/i18n/locale';

@Component({
  selector: 'app-not-found',
  imports: [PrimaryButton],
  host: { class: 'not-found' },
  template: `
    <main class="page-width document" aria-labelledby="not-found-title">
      <h1 id="not-found-title" tabindex="-1">{{ t('Page not found', 'Página no encontrada') }}</h1>
      <p>{{ t('Check the address or return home to explore Ciphermath.', 'Revisa la dirección o vuelve al inicio para explorar Ciphermath.') }}</p>
      <app-primary-button class="document-action" [link]="link()" [text]="t('Back to home', 'Volver al inicio')" />
    </main>
  `,
  styles: `
    :host {
      display: block;
      min-block-size: 100dvh;
    }
  `,
})
export class NotFound {
  protected readonly t = injectTranslator();
  protected readonly link = injectSitePath();
}
