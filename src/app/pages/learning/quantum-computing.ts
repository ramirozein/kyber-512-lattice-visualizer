import { afterRenderEffect, Component, computed, ElementRef, inject, signal, viewChildren } from '@angular/core';
import { animate } from 'animejs/animation';
import { stagger } from 'animejs/utils';
import { QUANTUM_COMPUTING, lessonLink } from '../../content/lesson-article/learning-path';
import { LessonArticle } from '../../content/lesson-article/lesson-article';
import { injectTranslator, SITE_LOCALE } from '../../core/i18n/locale';
import { ExerciseMotionValue } from './exercise-motion-value';

const CIRCUITS = [
  {
    title: 'H',
    amplitudes: ['1/√2', '1/√2'],
    probabilities: [50, 50],
    explanation: { en: 'Hadamard splits the probability equally between 0 and 1.', es: 'Hadamard reparte la probabilidad por igual entre 0 y 1.' },
  },
  {
    title: 'H → Z',
    amplitudes: ['1/√2', '−1/√2'],
    probabilities: [50, 50],
    explanation: { en: 'Z flips the sign of the second amplitude. The probabilities remain equal.', es: 'Z invierte el signo de la segunda amplitud. Las probabilidades siguen siendo iguales.' },
  },
  {
    title: 'H → H',
    amplitudes: ['1', '0'],
    probabilities: [100, 0],
    explanation: { en: 'The final H adds the amplitudes for 0 and cancels them for 1.', es: 'La H final suma las amplitudes para 0 y las cancela para 1.' },
  },
  {
    title: 'H → Z → H',
    amplitudes: ['0', '1'],
    probabilities: [0, 100],
    explanation: { en: 'After Z flips the sign, the final H cancels the amplitude for 0 and reinforces the amplitude for 1.', es: 'Después de que Z invierte el signo, la H final cancela la amplitud de 0 y refuerza la de 1.' },
  },
] as const;

@Component({
  selector: 'app-quantum-computing',
  imports: [LessonArticle, ExerciseMotionValue],
  templateUrl: './quantum-computing.html',
})
export class QuantumComputing {
  protected readonly t = injectTranslator();
  protected readonly lesson = lessonLink(QUANTUM_COMPUTING, inject(SITE_LOCALE));
  protected readonly circuits = CIRCUITS.map(circuit => ({
    ...circuit,
    gates: circuit.title.split(' → '),
    explanation: this.t(circuit.explanation.en, circuit.explanation.es),
  }));
  protected readonly selectedCircuit = signal(0);
  protected readonly circuit = computed(() => this.circuits[this.selectedCircuit()]);
  private readonly gateElements = viewChildren<ElementRef<HTMLElement>>('gateElement');

  constructor() {
    let previousCircuit: number | undefined;
    afterRenderEffect(onCleanup => {
      const selected = this.selectedCircuit();
      const gates = this.gateElements();
      const changed = previousCircuit !== undefined && previousCircuit !== selected;
      previousCircuit = selected;
      if (!changed || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const animation = animate(gates.map(gate => gate.nativeElement), {
        scale: [0.82, 1],
        opacity: [0.6, 1],
        delay: stagger(85),
        duration: 250,
        ease: 'outCubic',
      });
      onCleanup(() => animation.revert());
    });
  }
}
