import { Component } from '@angular/core';
import { LegalDocument } from '../../content/legal-document/legal-document';
import { injectTranslator } from '../../core/i18n/locale';

@Component({
  selector: 'app-privacy',
  imports: [LegalDocument],
  template: `
    <app-legal-document [title]="t('Privacy policy', 'Política de privacidad')">
      <section>
        <h2>{{ t('1. Laboratory data', '1. Datos del laboratorio') }}</h2>
        <p>
          {{ t(
            'The laboratory generates demonstration data in the browser. The application keeps simulation data and activity history in memory while the laboratory is open.',
            'El laboratorio genera los datos de demostración en el navegador. La aplicación conserva los datos de la simulación y el historial de actividad en memoria mientras el laboratorio está abierto.'
          ) }}
        </p>
      </section>

      <section>
        <h2>{{ t('2. Accounts, cookies, and tracking', '2. Cuentas, cookies y seguimiento') }}</h2>
        <p>
          {{ t(
            'The application runs without accounts or forms and uses no cookies, analytics, or tracking services. The language selector saves your choice in this browser so the home page can use it on your next visit.',
            'La aplicación funciona sin cuentas ni formularios y no usa cookies, herramientas de analítica ni servicios de seguimiento. El selector guarda el idioma que elegiste en este navegador para recuperarlo cuando vuelvas a la portada.'
          ) }}
        </p>
      </section>

      <section>
        <h2>{{ t('3. Site requests', '3. Solicitudes al sitio') }}</h2>
        <p>
          {{ t(
            'The browser requests pages and their resources from the server hosting the site. Depending on its configuration, the host may log request data such as the IP address and the requested path.',
            'El navegador solicita las páginas y sus recursos al servidor que aloja el sitio. Según su configuración, el servidor puede registrar datos de la solicitud, como la dirección IP y la ruta solicitada.'
          ) }}
        </p>
      </section>
    </app-legal-document>
  `,
})
export class Privacy {
  protected readonly t = injectTranslator();
}
