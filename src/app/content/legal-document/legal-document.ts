import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-legal-document',
  imports: [RouterLink],
  template: `
    <article class="page-width document" aria-labelledby="legal-title">
      <header>
        <a routerLink="/">Back to home</a>
        <p class="category">Legal</p>
        <h1 id="legal-title" tabindex="-1">{{ title() }}</h1>
      </header>

      <ng-content />
    </article>
  `,
  styles: `
    header {
      max-inline-size: 64ch;
      padding-block-end: 1.25rem;
      border-block-end: 1px solid var(--paper-outline);
    }

    .category {
      margin-block-start: 1.5rem;
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.1em;
      text-transform: uppercase;
    }

    .document h1 {
      margin-block: 0.5rem 0;
    }
  `,
})
export class LegalDocument {
  readonly title = input.required<string>();
}
