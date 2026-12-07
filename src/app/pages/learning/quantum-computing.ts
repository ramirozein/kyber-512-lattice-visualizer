import { Component, computed, signal } from '@angular/core';
import { QUANTUM_COMPUTING } from '../../content/lesson-article/learning-path';
import { LessonArticle } from '../../content/lesson-article/lesson-article';

const CIRCUITS = [
  {
    title: 'H',
    amplitudes: ['1/√2', '1/√2'],
    probabilities: [50, 50],
    explanation: 'Hadamard splits the probability equally between 0 and 1.',
  },
  {
    title: 'H → Z',
    amplitudes: ['1/√2', '−1/√2'],
    probabilities: [50, 50],
    explanation: 'Z flips the sign of the second amplitude. The probabilities remain equal.',
  },
  {
    title: 'H → H',
    amplitudes: ['1', '0'],
    probabilities: [100, 0],
    explanation: 'The final H adds the amplitudes for 0 and cancels them for 1.',
  },
  {
    title: 'H → Z → H',
    amplitudes: ['0', '1'],
    probabilities: [0, 100],
    explanation: 'After Z flips the sign, the final H cancels the amplitude for 0 and reinforces the amplitude for 1.',
  },
] as const;

@Component({
  selector: 'app-quantum-computing',
  imports: [LessonArticle],
  templateUrl: './quantum-computing.html',
})
export class QuantumComputing {
  protected readonly lesson = QUANTUM_COMPUTING;
  protected readonly circuits = CIRCUITS;
  protected readonly selectedCircuit = signal(0);
  protected readonly circuit = computed(() => this.circuits[this.selectedCircuit()]);
}
