import { afterRenderEffect, Component, computed, ElementRef, inject, signal, Signal, viewChild } from '@angular/core';
import { animate } from 'animejs/animation';
import { CRYPTOGRAPHY, lessonLink } from '../../content/lesson-article/learning-path';
import { LessonArticle } from '../../content/lesson-article/lesson-article';
import { injectTranslator, SITE_LOCALE } from '../../core/i18n/locale';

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
  protected readonly t = injectTranslator();
  protected readonly lesson = lessonLink(CRYPTOGRAPHY, inject(SITE_LOCALE));
  protected readonly aliceExponent = signal(6);
  protected readonly bobExponent = signal(15);

  protected readonly alicePublic = computed(() => modularPower(BASE, this.aliceExponent()));
  protected readonly bobPublic = computed(() => modularPower(BASE, this.bobExponent()));
  protected readonly aliceShared = computed(() => modularPower(this.bobPublic(), this.aliceExponent()));
  protected readonly bobShared = computed(() => modularPower(this.alicePublic(), this.bobExponent()));

  private readonly alicePacket = viewChild.required<ElementRef<HTMLElement>>('alicePacket');
  private readonly bobPacket = viewChild.required<ElementRef<HTMLElement>>('bobPacket');

  constructor() {
    this.animatePublication(this.aliceExponent, this.alicePacket, ['0%', '100%']);
    this.animatePublication(this.bobExponent, this.bobPacket, ['100%', '0%']);
  }

  private animatePublication(
    exponent: Signal<number>,
    packet: Signal<ElementRef<HTMLElement>>,
    travel: [string, string],
  ): void {
    let previousExponent: number | undefined;
    afterRenderEffect(onCleanup => {
      const currentExponent = exponent();
      const changed = previousExponent !== undefined && previousExponent !== currentExponent;
      previousExponent = currentExponent;
      if (!changed || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const animation = animate(packet().nativeElement, {
        left: travel,
        opacity: [
          { from: 0, to: 1, duration: 80 },
          { to: 1, duration: 400 },
          { to: 0, duration: 140 },
        ],
        duration: 620,
        ease: 'outQuad',
      });
      onCleanup(() => animation.revert());
    });
  }
}
