import { Component } from '@angular/core';
import { PrimaryButton } from '@components/ui/buttons/primary/primary-button';
import { QuantumComputer } from './quantum-computer/quantum-computer';
import { injectSitePath, injectTranslator } from '../../../core/i18n/locale';

@Component({
  selector: 'app-hero',
  imports: [PrimaryButton, QuantumComputer],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
})
export class Hero {
  protected readonly t = injectTranslator();
  protected readonly link = injectSitePath();
}
