import { Component, computed, signal } from '@angular/core';
import { CRYPTOGRAPHY } from '../../content/lesson-article/learning-path';
import { LessonArticle } from '../../content/lesson-article/lesson-article';

const MODULUS = 23;
const BASE = 5;

function modularPower(base: number, exponent: number): number {
  let residue = 1;
  for (let step = 0; step < exponent; step++) {
    residue = (residue * base) % MODULUS;
  }
  return residue;
}

@Component({
  selector: 'app-cryptography',
  imports: [LessonArticle],
  templateUrl: './cryptography.html',
})
export class Cryptography {
  protected readonly lesson = CRYPTOGRAPHY;
  protected readonly aliceExponent = signal(6);
  protected readonly bobExponent = signal(15);

  protected readonly alicePublic = computed(() => modularPower(BASE, this.aliceExponent()));
  protected readonly bobPublic = computed(() => modularPower(BASE, this.bobExponent()));
  protected readonly aliceShared = computed(() => modularPower(this.bobPublic(), this.aliceExponent()));
  protected readonly bobShared = computed(() => modularPower(this.alicePublic(), this.bobExponent()));
}
