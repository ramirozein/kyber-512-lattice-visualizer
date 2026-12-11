import { Component, signal } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterLink } from '@angular/router';
import { LucideMenu, LucideX } from '@lucide/angular';
import { injectSitePath, injectTranslator } from '../../core/i18n/locale';

@Component({
  selector: 'app-header',
  imports: [LucideMenu, LucideX, MatToolbarModule, RouterLink],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  protected readonly t = injectTranslator();
  protected readonly link = injectSitePath();
  protected readonly menuOpen = signal(false);

  protected closeMenu(toggle: HTMLButtonElement): void {
    if (this.menuOpen()) {
      this.menuOpen.set(false);
      toggle.focus();
    }
  }
}
