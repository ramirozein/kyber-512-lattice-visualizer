import type { SiteLocale } from '../../core/i18n/locale';

export interface LessonLink {
  readonly path: string;
  readonly title: string;
  readonly summary: string;
}

interface Lesson {
  readonly path: string;
  readonly es: Omit<LessonLink, 'path'>;
  readonly en: Omit<LessonLink, 'path'>;
}

export function lessonLink(lesson: Lesson, locale: SiteLocale): LessonLink {
  return { path: lesson.path, ...lesson[locale] };
}

export const MATHEMATICS: Lesson = {
  path: 'mathematics',
  en: {
    title: 'Modular arithmetic and lattices',
    summary: 'Use a modular clock to understand the residues in Kyber512 coefficients.',
  },
  es: {
    title: 'Aritmética modular y retículas',
    summary: 'Usa un reloj modular para entender los residuos de los coeficientes en Kyber512.',
  },
};

export const CRYPTOGRAPHY: Lesson = {
  path: 'cryptography',
  en: {
    title: 'The problem of sharing a key',
    summary: 'A small Diffie–Hellman example introduces the problem Kyber addresses through encapsulation.',
  },
  es: {
    title: 'El problema de compartir una clave',
    summary: 'Un ejemplo sencillo de Diffie–Hellman introduce el problema que Kyber aborda mediante la encapsulación.',
  },
};

export const QUANTUM_COMPUTING: Lesson = {
  path: 'quantum-computing',
  en: {
    title: 'Why study post-quantum alternatives?',
    summary: 'A one-qubit circuit introduces interference. Shor’s algorithm helps explain why researchers study schemes like Kyber.',
  },
  es: {
    title: '¿Por qué estudiar alternativas poscuánticas?',
    summary: 'Un circuito con un cúbit introduce la interferencia. El algoritmo de Shor ayuda a explicar por qué se estudian esquemas como Kyber.',
  },
};

export const POST_QUANTUM_CRYPTOGRAPHY: Lesson = {
  path: 'post-quantum-cryptography',
  en: {
    title: 'How to recover a bit from noise',
    summary: 'Practice choosing between 0 and 1 on a circle with 16 positions before following the same decision in the Kyber512 laboratory.',
  },
  es: {
    title: 'Cómo recuperar un bit en presencia de ruido',
    summary: 'Practica cómo elegir entre 0 y 1 en un círculo de 16 posiciones y luego sigue la misma decisión en el laboratorio de Kyber512.',
  },
};

export const LEARNING_PATH = [
  MATHEMATICS, CRYPTOGRAPHY, QUANTUM_COMPUTING, POST_QUANTUM_CRYPTOGRAPHY,
] as const;
