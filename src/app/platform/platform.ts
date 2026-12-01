import { Component } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { version } from '../../../package.json';

@Component({
  selector: 'app-platform',
  imports: [MatToolbarModule, RouterLink, RouterLinkActive, RouterOutlet],
  host: { class: 'platform' },
  templateUrl: './platform.html',
  styleUrl: './platform.scss',
})
export class Platform {
  protected readonly version = version;
}
