import { Component } from '@angular/core';
import { LegalDocument } from '../../content/legal-document/legal-document';
import { injectTranslator } from '../../core/i18n/locale';

@Component({
  selector: 'app-terms',
  imports: [LegalDocument],
  template: `
    <app-legal-document [title]="t('Terms of use', 'Términos de uso')">
      <section>
        <h2>{{ t('1. Educational purpose', '1. Propósito educativo') }}</h2>
        <p>
          {{ t(
            'Ciphermath provides an educational laboratory for exploring the mathematical foundations of CRYSTALS-Kyber.',
            'Ciphermath ofrece un laboratorio educativo para explorar los fundamentos matemáticos de CRYSTALS-Kyber.'
          ) }}
        </p>
      </section>

      <section>
        <h2>{{ t('2. Using the laboratory', '2. Uso del laboratorio') }}</h2>
        <p>
          {{ t(
            'The CRYSTALS-Kyber-512 visualizer uses a simplified model to illustrate key generation and the encryption and decryption of a single bit. Use the laboratory to study these operations. Protecting data or building security systems requires cryptographic implementations suitable for production.',
            'El visualizador de CRYSTALS-Kyber-512 usa un modelo simplificado para ilustrar la generación de claves y el cifrado y descifrado de un solo bit. Usa el laboratorio para estudiar estas operaciones. Proteger datos o construir sistemas de seguridad requiere implementaciones criptográficas aptas para producción.'
          ) }}
        </p>
      </section>
    </app-legal-document>
  `,
})
export class Terms {
  protected readonly t = injectTranslator();
}
