import { Component } from '@angular/core';
import { PrimaryButton } from '@components/ui/buttons/primary/primary-button';

@Component({
  selector: 'app-not-found',
  imports: [PrimaryButton],
  host: { class: 'not-found' },
  template: `
    <main class="page-width document" aria-labelledby="not-found-title">
      <h1 id="not-found-title" tabindex="-1">Page not found</h1>
      <p>Check the address or return home to explore Ciphermath.</p>
      <app-primary-button class="document-action" link="/" text="Back to home" />
    </main>
  `,
  styles: `
    :host {
      display: block;
      min-block-size: 100dvh;
    }
  `,
})
export class NotFound {}
