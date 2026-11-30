import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <section class="page-width document">
      <h1 tabindex="-1">Página no encontrada</h1>
      <p>Comprueba la dirección o vuelve al inicio para explorar Aula Cuántica.</p>
      <a class="filled-button" routerLink="/">Volver al inicio</a>
    </section>
  `,
})
export class NotFound {}
