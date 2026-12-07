import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Footer } from '../components/footer/footer';
import { Header } from '../components/header/header';

@Component({
  selector: 'app-universal-layout',
  imports: [Footer, Header, RouterOutlet],
  host: { class: 'platform' },
  templateUrl: './layout.html',
  styleUrl: './layout.scss',
})
export class Layout {}
