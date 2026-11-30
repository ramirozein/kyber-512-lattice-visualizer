import { Component } from '@angular/core';

@Component({
  selector: 'app-privacy',
  template: `
    <article class="page-width document">
      <h1 tabindex="-1">Política de privacidad</h1>
      <h2>Datos del laboratorio</h2>
      <p>
        El laboratorio genera datos de demostración dentro del navegador. La aplicación mantiene
        los datos y el historial de actividad de la simulación en memoria mientras el laboratorio
        está abierto.
      </p>
      <h2>Cuentas, cookies y seguimiento</h2>
      <p>
        La aplicación funciona sin cuentas ni formularios y no utiliza cookies, almacenamiento
        persistente en el navegador ni servicios de analítica o seguimiento.
      </p>
      <h2>Solicitudes al sitio</h2>
      <p>
        El navegador solicita las páginas y sus recursos al servidor que aloja el sitio.
        El alojamiento puede registrar datos de esas solicitudes, como la dirección IP
        y la ruta solicitada, según su configuración.
      </p>
    </article>
  `,
})
export class Privacy {}
