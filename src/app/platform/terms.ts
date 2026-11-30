import { Component } from '@angular/core';

@Component({
  selector: 'app-terms',
  template: `
    <article class="page-width document">
      <h1 tabindex="-1">Términos de uso</h1>
      <h2>Finalidad educativa</h2>
      <p>
        Aula Cuántica ofrece explicaciones y demostraciones para aprender sobre computación cuántica
        y criptografía poscuántica.
      </p>
      <h2>Uso del laboratorio</h2>
      <p>
        El visualizador de CRYSTALS-Kyber-512 utiliza un modelo simplificado para ilustrar la
        generación de claves y el cifrado y descifrado de un bit. Usa el laboratorio para estudiar
        estas operaciones. Para proteger datos o construir sistemas de seguridad se necesitan
        implementaciones criptográficas adecuadas para producción.
      </p>
    </article>
  `,
})
export class Terms {}
