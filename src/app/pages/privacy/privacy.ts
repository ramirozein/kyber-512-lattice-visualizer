import { Component } from '@angular/core';
import { LegalDocument } from '../../content/legal-document/legal-document';

@Component({
  selector: 'app-privacy',
  imports: [LegalDocument],
  template: `
    <app-legal-document title="Privacy policy">
      <section>
        <h2>1. Laboratory data</h2>
        <p>
          The laboratory generates demonstration data in the browser. The application keeps simulation
          data and activity history in memory while the laboratory is open.
        </p>
      </section>

      <section>
        <h2>2. Accounts, cookies, and tracking</h2>
        <p>
          The application runs without accounts or forms and uses no cookies, persistent browser
          storage, analytics, or tracking services.
        </p>
      </section>

      <section>
        <h2>3. Site requests</h2>
        <p>
          The browser requests pages and their resources from the server hosting the site.
          Depending on its configuration, the host may log request data such as the IP address
          and the requested path.
        </p>
      </section>
    </app-legal-document>
  `,
})
export class Privacy {}
