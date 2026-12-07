export interface LessonLink {
  readonly path: string;
  readonly title: string;
  readonly summary: string;
}

export const MATHEMATICS: LessonLink = {
  path: 'mathematics',
  title: 'Modular arithmetic and lattices',
  summary: 'Use a modular clock to understand the residues in Kyber512 coefficients.',
};

export const CRYPTOGRAPHY: LessonLink = {
  path: 'cryptography',
  title: 'The problem of sharing a key',
  summary: 'A small Diffie–Hellman example introduces the problem Kyber addresses through encapsulation.',
};

export const QUANTUM_COMPUTING: LessonLink = {
  path: 'quantum-computing',
  title: 'Why study post-quantum alternatives?',
  summary: 'A one-qubit circuit introduces interference. Shor’s algorithm helps explain why researchers study schemes like Kyber.',
};

export const POST_QUANTUM_CRYPTOGRAPHY: LessonLink = {
  path: 'post-quantum-cryptography',
  title: 'How to recover a bit from noise',
  summary: 'Practice choosing between 0 and 1 on a circle with 16 positions before following the same decision in the Kyber512 laboratory.',
};

export const LEARNING_PATH = [
  MATHEMATICS, CRYPTOGRAPHY, QUANTUM_COMPUTING, POST_QUANTUM_CRYPTOGRAPHY,
] as const;
