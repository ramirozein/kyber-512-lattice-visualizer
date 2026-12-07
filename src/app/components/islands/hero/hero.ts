import { Component } from '@angular/core';
import { PrimaryButton } from '@components/ui/buttons/primary/primary-button';
import { QuantumComputer } from './quantum-computer/quantum-computer';

@Component({
  selector: 'app-hero',
  imports: [PrimaryButton, QuantumComputer],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
})
export class Hero {}
