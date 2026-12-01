import { Component } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-platform',
  imports: [MatToolbarModule, RouterLink, RouterLinkActive, RouterOutlet],
  host: { class: 'platform' },
  templateUrl: './platform.html',
  styleUrl: './platform.scss',
})
export class Platform {}
