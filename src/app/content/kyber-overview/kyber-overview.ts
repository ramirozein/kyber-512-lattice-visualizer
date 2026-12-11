import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { injectSitePath, injectTranslator } from '../../core/i18n/locale';

@Component({
  selector: 'app-kyber-overview',
  imports: [RouterLink],
  templateUrl: './kyber-overview.html',
  styleUrl: './kyber-overview.scss',
})
export class KyberOverview {
  protected readonly t = injectTranslator();
  protected readonly link = injectSitePath();
}
