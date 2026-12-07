import { Component } from '@angular/core';
import { LegalDocument } from '../../content/legal-document/legal-document';

@Component({
  selector: 'app-terms',
  imports: [LegalDocument],
  template: `
    <app-legal-document title="Terms of use">
      <section>
        <h2>1. Educational purpose</h2>
        <p>
          Ciphermath provides an educational laboratory for exploring the mathematical foundations of CRYSTALS-Kyber.
        </p>
      </section>

      <section>
        <h2>2. Using the laboratory</h2>
        <p>
          The CRYSTALS-Kyber-512 visualizer uses a simplified model to illustrate key generation
          and the encryption and decryption of a single bit. Use the laboratory to study these
          operations. Protecting data or building security systems requires cryptographic
          implementations suitable for production.
        </p>
      </section>
    </app-legal-document>
  `,
})
export class Terms {}
