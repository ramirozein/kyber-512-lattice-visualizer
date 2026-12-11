import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { Footer } from '../components/footer/footer';
import { Header } from '../components/header/header';
import { injectTranslator } from '../core/i18n/locale';

@Component({
  selector: 'app-universal-layout',
  imports: [Footer, Header, RouterLink, RouterOutlet],
  host: { class: 'platform' },
  templateUrl: './layout.html',
  styleUrl: './layout.scss',
})
export class Layout {
  protected readonly t = injectTranslator();
}
