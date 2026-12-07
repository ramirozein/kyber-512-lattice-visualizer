import { Component } from '@angular/core';
import { Hero } from '@components/islands/hero/hero';
import { KyberOverview } from '../../content/kyber-overview/kyber-overview';

@Component({
  selector: 'app-home',
  imports: [Hero, KyberOverview],
  templateUrl: './home.html',
})
export class Home {}
