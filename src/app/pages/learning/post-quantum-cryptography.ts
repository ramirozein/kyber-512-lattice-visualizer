import { Component, computed, inject, signal } from '@angular/core';
import { POST_QUANTUM_CRYPTOGRAPHY, lessonLink } from '../../content/lesson-article/learning-path';
import { LessonArticle } from '../../content/lesson-article/lesson-article';
import { modulo } from './modular-arithmetic';
import { injectTranslator, SITE_LOCALE } from '../../core/i18n/locale';
import { ExerciseMotionValue } from './exercise-motion-value';

const MODULUS = 16;
const ONE_POSITION = MODULUS / 2;

function circularDistance(position: number, target: number): number {
  const distance = Math.abs(position - target);
  return Math.min(distance, MODULUS - distance);
}

@Component({
  selector: 'app-post-quantum-cryptography',
  imports: [LessonArticle, ExerciseMotionValue],
  templateUrl: './post-quantum-cryptography.html',
})
export class PostQuantumCryptography {
  protected readonly t = injectTranslator();
  protected readonly lesson = lessonLink(POST_QUANTUM_CRYPTOGRAPHY, inject(SITE_LOCALE));
  protected readonly positions = Array.from({ length: MODULUS }, (_, index) => index);
  protected readonly onePosition = ONE_POSITION;
  protected readonly bit = signal(0);
  protected readonly noise = signal(0);

  protected readonly encoded = computed(() => this.bit() * ONE_POSITION);
  protected readonly shifted = computed(() => this.encoded() + this.noise());
  protected readonly received = computed(() => modulo(this.shifted(), MODULUS));
  protected readonly distanceToZero = computed(() => circularDistance(this.received(), 0));
  protected readonly distanceToOne = computed(() => circularDistance(this.received(), ONE_POSITION));
  protected readonly recovered = computed(() => {
    const difference = this.distanceToZero() - this.distanceToOne();
    return difference === 0 ? null : Number(difference > 0);
  });
}
