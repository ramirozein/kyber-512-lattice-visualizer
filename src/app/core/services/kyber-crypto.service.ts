import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import {
  KyberState,
  Poly,
  PolyVector,
  PolyMatrix,
  KYBER_512_PARAMS,
  CryptoOperation,
  computePolyStatistics,
} from '../models/kyber.types';

export { CryptoOperation } from '../models/kyber.types';

export interface CryptoEvent {
  operation: CryptoOperation;
  step: string;
  message: string;
  type: 'info' | 'action' | 'success' | 'error';
  timestamp: Date;
  data?: Record<string, unknown>;
}

/** Computes the single-bit educational model used by the visualization. */
@Injectable({
  providedIn: 'root',
})
export class KyberCryptoService {
  private stateSubject = new BehaviorSubject<KyberState>(this.createEmptyState());
  public state$: Observable<KyberState> = this.stateSubject.asObservable();

  private eventsSubject = new BehaviorSubject<CryptoEvent[]>([]);
  public events$: Observable<CryptoEvent[]> = this.eventsSubject.asObservable();

  constructor() {
    this.logEvent({
      operation: CryptoOperation.KEY_GENERATION,
      step: 'init',
      message: 'Map initialized',
      type: 'info',
      timestamp: new Date(),
    });
  }

  get currentState(): KyberState {
    return this.stateSubject.value;
  }

  private createEmptyState(): KyberState {
    return {
      A: [],
      s: [],
      e: [],
      t: [],
      r: [],
      e1: [],
      e2: null,
      u: [],
      v: null,
      msgBit: 0,
    };
  }

  private logEvent(event: CryptoEvent): void {
    const events = [...this.eventsSubject.value, event];
    this.eventsSubject.next(events);
  }

  public clearEvents(): void {
    this.eventsSubject.next([]);
  }

  public async generateKeys(): Promise<void> {
    const { K } = KYBER_512_PARAMS;

    this.logEvent({
      operation: CryptoOperation.KEY_GENERATION,
      step: 'start',
      message: `Starting Kyber-512 key generation (N=${KYBER_512_PARAMS.N}, Q=${KYBER_512_PARAMS.Q}, K=${K})`,
      type: 'action',
      timestamp: new Date(),
    });

    const A: PolyMatrix = Array(K)
      .fill(null)
      .map(() =>
        Array(K)
          .fill(null)
          .map(() => Poly.random())
      );

    this.logEvent({
      operation: CryptoOperation.KEY_GENERATION,
      step: 'matrix_A',
      message: `Generated public matrix A (${K}×${K} uniform polynomials in Zq[X])`,
      type: 'info',
      timestamp: new Date(),
      data: { matrixSize: K * K },
    });

    const s: PolyVector = Array(K)
      .fill(null)
      .map(() => Poly.noise(KYBER_512_PARAMS.ETA1));

    this.logEvent({
      operation: CryptoOperation.KEY_GENERATION,
      step: 'secret_s',
      message: `Generated secret vector s using CBD with η₁=${KYBER_512_PARAMS.ETA1}`,
      type: 'info',
      timestamp: new Date(),
      data: { vectorStats: s.map(computePolyStatistics) },
    });

    const e: PolyVector = Array(K)
      .fill(null)
      .map(() => Poly.noise(KYBER_512_PARAMS.ETA1));

    const As: PolyVector = A.map((row) => {
      let sum = new Poly();
      row.forEach((poly, i) => {
        sum = sum.add(poly.mul(s[i]));
      });
      return sum;
    });

    const t: PolyVector = As.map((poly, i) => poly.add(e[i]));

    this.logEvent({
      operation: CryptoOperation.KEY_GENERATION,
      step: 'public_key',
      message: 'Computed public key t = As + e',
      type: 'success',
      timestamp: new Date(),
      data: { publicKeyStats: t.map(computePolyStatistics) },
    });

    this.stateSubject.next({
      ...this.createEmptyState(),
      A,
      s,
      e,
      t,
    });

    this.logEvent({
      operation: CryptoOperation.KEY_GENERATION,
      step: 'complete',
      message: 'Key generation complete. Ready for encryption.',
      type: 'success',
      timestamp: new Date(),
    });
  }

  public async encrypt(bit: number): Promise<void> {
    if (bit !== 0 && bit !== 1) {
      throw new Error('Message must be a single bit (0 or 1)');
    }

    if (this.currentState.t.length === 0) {
      throw new Error('Keys must be generated before encryption');
    }

    const { K, Q, N } = KYBER_512_PARAMS;

    this.logEvent({
      operation: CryptoOperation.ENCRYPTION,
      step: 'start',
      message: `Encrypting bit m = ${bit}`,
      type: 'action',
      timestamp: new Date(),
    });

    const r: PolyVector = Array(K)
      .fill(null)
      .map(() => Poly.noise(KYBER_512_PARAMS.ETA2));

    const e1: PolyVector = Array(K)
      .fill(null)
      .map(() => Poly.noise(KYBER_512_PARAMS.ETA2));
    const e2: Poly = Poly.noise(KYBER_512_PARAMS.ETA2);

    this.logEvent({
      operation: CryptoOperation.ENCRYPTION,
      step: 'randomness',
      message: `Sampled r, e1, and e2 using CBD(η₂=${KYBER_512_PARAMS.ETA2})`,
      type: 'info',
      timestamp: new Date(),
    });

    // FIPS 203 uses Decompress₁(b) = round(q/2) · b.
    const encodedVal = bit === 1 ? Math.round(Q / 2) : 0;
    const msgPoly = new Poly([encodedVal, ...new Array(N - 1).fill(0)]);

    this.logEvent({
      operation: CryptoOperation.ENCRYPTION,
      step: 'encode',
      message: `Encoded bit ${bit} as the constant coefficient ${encodedVal}`,
      type: 'info',
      timestamp: new Date(),
    });

    const { A } = this.currentState;
    const u_vec: PolyVector = Array(K)
      .fill(null)
      .map(() => new Poly());

    for (let i = 0; i < K; i++) {
      for (let j = 0; j < K; j++) {
        u_vec[j] = u_vec[j].add(A[i][j].mul(r[i]));
      }
    }
    const u: PolyVector = u_vec.map((poly, i) => poly.add(e1[i]));

    this.logEvent({
      operation: CryptoOperation.ENCRYPTION,
      step: 'ciphertext_u',
      message: 'Computed ciphertext component u = A^T·r + e1',
      type: 'info',
      timestamp: new Date(),
    });

    const { t } = this.currentState;
    let t_dot_r = new Poly();
    t.forEach((poly, i) => {
      t_dot_r = t_dot_r.add(poly.mul(r[i]));
    });
    const v: Poly = t_dot_r.add(e2).add(msgPoly);

    this.logEvent({
      operation: CryptoOperation.ENCRYPTION,
      step: 'ciphertext_v',
      message: 'Computed ciphertext component v = t^T·r + e2 + encode(m)',
      type: 'info',
      timestamp: new Date(),
    });

    this.stateSubject.next({
      ...this.currentState,
      r,
      e1,
      e2,
      u,
      v,
      msgBit: bit,
    });

    this.logEvent({
      operation: CryptoOperation.ENCRYPTION,
      step: 'complete',
      message: `Encryption complete. Generated ciphertext (u, v) for m=${bit}`,
      type: 'success',
      timestamp: new Date(),
      data: {
        ciphertextStats: {
          u: u.map(computePolyStatistics),
          v: computePolyStatistics(v),
        },
      },
    });
  }

  public async decrypt(): Promise<number> {
    const { s, u, v, msgBit } = this.currentState;

    if (s.length === 0 || u.length === 0 || !v) {
      throw new Error('Invalid state for decryption');
    }

    const { Q } = KYBER_512_PARAMS;

    this.logEvent({
      operation: CryptoOperation.DECRYPTION,
      step: 'start',
      message: 'Decrypting with secret key s',
      type: 'action',
      timestamp: new Date(),
    });

    let s_dot_u = new Poly();
    s.forEach((poly, i) => {
      s_dot_u = s_dot_u.add(poly.mul(u[i]));
    });

    this.logEvent({
      operation: CryptoOperation.DECRYPTION,
      step: 'inner_product',
      message: 'Computed inner product s^T·u',
      type: 'info',
      timestamp: new Date(),
    });

    const noisyM = v.sub(s_dot_u);

    const coeff = noisyM.coeffs[0];
    const lowerBound = Math.floor(Q / 4);
    const upperBound = Math.floor((3 * Q) / 4);
    const decryptedBit = coeff > lowerBound && coeff < upperBound ? 1 : 0;

    this.logEvent({
      operation: CryptoOperation.DECRYPTION,
      step: 'decode',
      message: `Decoding: coefficient=${coeff}, bounds=[${lowerBound}, ${upperBound}] → m'=${decryptedBit}`,
      type: 'info',
      timestamp: new Date(),
      data: {
        coefficient: coeff,
        bounds: { lower: lowerBound, upper: upperBound },
        noisyStats: computePolyStatistics(noisyM),
      },
    });

    const success = decryptedBit === msgBit;
    this.logEvent({
      operation: CryptoOperation.DECRYPTION,
      step: 'complete',
      message: success
        ? `Successfully recovered bit ${decryptedBit}`
        : `Decoding failed: expected ${msgBit}, recovered ${decryptedBit}`,
      type: success ? 'success' : 'error',
      timestamp: new Date(),
    });

    return decryptedBit;
  }

  public reset(): void {
    this.stateSubject.next(this.createEmptyState());
    this.clearEvents();
    this.logEvent({
      operation: CryptoOperation.KEY_GENERATION,
      step: 'reset',
      message: 'System reset',
      type: 'info',
      timestamp: new Date(),
    });
  }

  public hasKeys(): boolean {
    return this.currentState.t.length > 0;
  }

  public hasCiphertext(): boolean {
    return this.currentState.u.length > 0 && this.currentState.v !== null;
  }
}
