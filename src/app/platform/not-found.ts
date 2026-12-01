import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [MatButtonModule, RouterLink],
  template: `
    <section class="page-width document">
      <h1 tabindex="-1">Página no encontrada</h1>
      <p>Comprueba la dirección o vuelve al inicio para explorar CipherMath.</p>
      <a matButton="filled" class="document-action" routerLink="/">Volver al inicio</a>
    </section>
  `,
})
export class NotFound {}
