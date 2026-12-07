export const KYBER_512_PARAMS = {
  /** Degree N of the modulus polynomial in Z_q[X]/(X^N + 1). */
  N: 256,
  Q: 3329,
  K: 2,
  ETA1: 3,
  /** The demonstration uses η₂ for r, e1, and e2. Kyber512 samples r with η₁. */
  ETA2: 2,
  SECURITY_LEVEL: 128,
} as const;

/** A polynomial in Z_q[X]/(X^N + 1), with coefficients in [0, q). */
export class Poly {
  readonly coeffs: number[];

  constructor(coeffs: number[] = []) {
    this.coeffs = new Array(KYBER_512_PARAMS.N)
      .fill(0)
      .map((_, i) => coeffs[i] ?? 0);
  }

  toString(): string {
    const first = this.coeffs.slice(0, 3).join(',');
    const last = this.coeffs[KYBER_512_PARAMS.N - 1];
    return `Poly([${first},...,${last}])`;
  }

  add(other: Poly): Poly {
    return new Poly(
      this.coeffs.map((c, i) => mod(c + other.coeffs[i], KYBER_512_PARAMS.Q))
    );
  }

  sub(other: Poly): Poly {
    return new Poly(
      this.coeffs.map((c, i) => mod(c - other.coeffs[i], KYBER_512_PARAMS.Q))
    );
  }

  mul(other: Poly): Poly {
    const {N, Q} = KYBER_512_PARAMS;
    const res = new Array(2 * N).fill(0);

    for (let i = 0; i < N; i++) {
      if (this.coeffs[i] === 0) continue;
      for (let j = 0; j < N; j++) {
        res[i + j] += this.coeffs[i] * other.coeffs[j];
      }
    }

    // In the quotient ring, X^N = −1. Subtract the high-degree terms at their reduced indices.
    for (let i = 2 * N - 2; i >= N; i--) {
      res[i - N] -= res[i];
    }

    return new Poly(res.slice(0, N).map((c) => mod(c, Q)));
  }

  static random(): Poly {
    return new Poly(
      Array(KYBER_512_PARAMS.N)
        .fill(0)
        .map(() => randInt(KYBER_512_PARAMS.Q))
    );
  }

  static noise(eta: number = KYBER_512_PARAMS.ETA2): Poly {
    return new Poly(
      Array(KYBER_512_PARAMS.N)
        .fill(0)
        .map(() => mod(cbd(eta), KYBER_512_PARAMS.Q))
    );
  }

  clone(): Poly {
    return new Poly([...this.coeffs]);
  }
}

export type PolyVector = Poly[];

export type PolyMatrix = Poly[][];

export interface KyberState {
  A: PolyMatrix;
  s: PolyVector;
  e: PolyVector;
  t: PolyVector;
  r: PolyVector;
  e1: PolyVector;
  e2: Poly | null;
  u: PolyVector;
  v: Poly | null;
  msgBit: number;
}

export enum CryptoOperation {
  KEY_GENERATION = 'keygen',
  ENCRYPTION = 'encrypt',
  DECRYPTION = 'decrypt',
}

export interface PolyStatistics {
  mean: number;
  stdDev: number;
  max: number;
  min: number;
  norm: number;
}

/** Returns n modulo m in [0, m) for a positive modulus m. */
export function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

/** Uses Math.random for the educational model. */
export function randInt(max: number): number {
  return Math.floor(Math.random() * max);
}

/** Samples a centered binomial value in [−eta, eta]. */
export function cbd(eta: number = KYBER_512_PARAMS.ETA2): number {
  let a = 0;
  let b = 0;

  for (let i = 0; i < eta; i++) {
    a += randInt(2);
    b += randInt(2);
  }

  return a - b;
}

export function computePolyStatistics(poly: Poly): PolyStatistics {
  const coeffs = poly.coeffs;
  const n = coeffs.length;

  const sum = coeffs.reduce((acc, val) => acc + val, 0);
  const mean = sum / n;

  const variance =
    coeffs.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / n;
  const stdDev = Math.sqrt(variance);

  const max = Math.max(...coeffs);
  const min = Math.min(...coeffs);

  const norm = Math.sqrt(coeffs.reduce((acc, val) => acc + val * val, 0));

  return {mean, stdDev, max, min, norm};
}
