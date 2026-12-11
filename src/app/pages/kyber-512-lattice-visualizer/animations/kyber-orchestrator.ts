import * as THREE from 'three';
import type { Translator } from '../../../core/i18n/locale';
import type { KyberState as CryptoState, PolyVector } from '../../../core/models/kyber.types';
import { CipherCapsule, KYBER_COLORS, MatrixPolynomial, MessageSphere, SharedKeySphere, TorusPolynomial, VectorPolynomial } from '../entities';
import { disposeObject } from '../entities/dispose-object';
import { AnimationTimeline } from './animation-timeline';

export type KyberPhase = 'idle' | 'keygen' | 'encaps' | 'decaps' | 'complete';
export interface KyberState {
  phase: KyberPhase;
  subPhase: string;
  progress: number;
  mismatch?: boolean;
}

export function createIdleState(t: Translator): KyberState {
  return { phase: 'idle', subPhase: t('Ready to start', 'Todo listo para comenzar'), progress: 0 };
}

export class KyberOrchestrator {
  private readonly keys = new THREE.Group();
  private readonly cipher = new THREE.Group();
  private readonly result = new THREE.Group();
  private readonly privateZone = new THREE.Vector3(100, 0, -100);
  private readonly cipherZone = new THREE.Vector3(112, 55, 85);
  private matrix?: MatrixPolynomial;
  private secret?: VectorPolynomial;
  private capsule?: CipherCapsule;
  private emitter?: SharedKeySphere;
  private receiver?: SharedKeySphere;
  private timeline?: AnimationTimeline;

  constructor(
    scene: THREE.Scene,
    private readonly publish: (state: KyberState) => void,
    private readonly t: Translator,
  ) {
    scene.add(this.keys, this.cipher, this.result);
  }

  begin(): AnimationTimeline {
    this.timeline?.cancel();
    this.timeline = new AnimationTimeline();
    return this.timeline;
  }

  update(delta: number, elapsed: number): void {
    this.timeline?.advance(delta * 1000);
    this.capsule?.update(Math.min(delta, 0.1));
    this.emitter?.update(delta, elapsed);
    this.receiver?.update(delta, elapsed);
  }

  private clear(group: THREE.Group): void {
    for (const child of [...group.children]) disposeObject(child);
  }

  private clearCipher(): void {
    this.clear(this.result);
    this.clear(this.cipher);
    this.receiver = this.emitter = undefined;
    this.capsule = undefined;
    this.secret?.position.copy(this.privateZone);
  }

  reset(): void {
    this.timeline?.cancel();
    this.timeline = undefined;
    this.clearCipher();
    this.clear(this.keys);
    this.matrix = undefined;
    this.secret = undefined;
    this.publish(createIdleState(this.t));
  }

  private vector(group: THREE.Group, data: PolyVector, color: THREE.Color, label: string, x: number, y: number, z: number): VectorPolynomial {
    const vector = new VectorPolynomial(data.length, color, label);
    vector.setCoefficients(data.map(poly => poly.coeffs));
    vector.position.set(x, y, z);
    group.add(vector);
    return vector;
  }

  async keyGen(data: CryptoState, time: AnimationTimeline): Promise<void> {
    this.clearCipher();
    this.clear(this.keys);
    const step = (subPhase: string, progress: number) => this.publish({ phase: 'keygen', subPhase, progress });
    step(this.t('Generating public matrix A', 'Generando la matriz pública A'), 0.1);
    const matrix = this.matrix = new MatrixPolynomial(data.A.length);
    matrix.position.set(-50, 0, 0);
    this.keys.add(matrix);
    matrix.rows.forEach((row, i) => row.forEach((torus, j) => torus.setCoefficients(data.A[i][j].coeffs)));
    for (const row of matrix.rows) {
      for (const torus of row) torus.revealCoefficients(0);
    }
    await time.appear(matrix, 1000);
    for (const row of matrix.rows) {
      await time.tween(600, p => row.forEach(torus => torus.revealCoefficients(p)));
    }

    step(this.t('Generating secret vector s', 'Generando el vector secreto s'), 0.3);
    const secret = this.secret = this.vector(this.keys, data.s, KYBER_COLORS.SECRET_S, 's', 80, 0, 0);
    await secret.appear(time, 400);
    step(this.t('Generating error vector e', 'Generando el vector de error e'), 0.4);
    const error = this.vector(this.keys, data.e, KYBER_COLORS.ERROR_E, 'e', 150, 0, 0);
    await error.appear(time, 400);

    step(this.t('Computing t = A·s + e', 'Calculando t = A·s + e'), 0.5);
    const material = new THREE.LineBasicMaterial({ color: KYBER_COLORS.OPERATION_RAY, transparent: true });
    const points = matrix.rows.flatMap(row => row.flatMap((torus, j) => [
      torus.getWorldPosition(new THREE.Vector3()), secret.getTori()[j].getWorldPosition(new THREE.Vector3()),
    ]));
    const rays = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(points), material);
    this.keys.add(rays);
    await time.tween(1200, p => { material.opacity = 1 - p; });
    disposeObject(rays);
    const t = this.vector(this.keys, data.t, KYBER_COLORS.VECTOR_T, 't', 80, 0, 80);
    await t.appear(time, 400);
    step(this.t('Separating the public and private keys', 'Separando las claves pública y privada'), 0.8);
    await Promise.all([
      time.move(matrix, new THREE.Vector3(-111, 0, 28), 1400),
      time.move(t, new THREE.Vector3(0, 0, 50), 1400),
      time.tween(750, p => error.scale.setScalar(1 - p)),
    ]);
    await time.move(secret, this.privateZone, 1200);
    disposeObject(error);
    step(this.t('Keys generated · pk = (A, t), sk = s', 'Claves generadas · pk = (A, t), sk = s'), 1);
  }

  async encaps(data: CryptoState, time: AnimationTimeline): Promise<void> {
    if (!this.matrix || !data.v || !data.e2) throw new Error('Encryption data is missing');
    this.clearCipher();
    const step = (subPhase: string, progress: number) => this.publish({ phase: 'encaps', subPhase, progress });
    step(this.t('Bit to encrypt · m = ', 'Bit que se va a cifrar · m = ') + data.msgBit, 0.1);
    const message = new MessageSphere(data.msgBit);
    message.position.set(0, 150, 0);
    this.cipher.add(message);
    await time.appear(message, 1000);

    step(this.t('Sampling r, e₁, and e₂', 'Muestreando r, e₁ y e₂'), 0.2);
    const noise = new THREE.Group();
    this.cipher.add(noise);
    const r = this.vector(noise, data.r, KYBER_COLORS.EPHEMERAL_R, 'r', 0, 100, 50);
    await r.appear(time, 350);
    const e1 = this.vector(noise, data.e1, KYBER_COLORS.ERROR_E, 'e₁', -80, 100, 50);
    await e1.appear(time, 350);
    const e2 = new TorusPolynomial(KYBER_COLORS.ERROR_E, 'e₂');
    e2.position.set(80, 100, 50);
    e2.setCoefficients(data.e2.coeffs);
    noise.add(e2);
    await time.appear(e2, 700);

    step(this.t('Computing u = Aᵀ·r + e₁', 'Calculando u = Aᵀ·r + e₁'), 0.4);
    // Transpose A for the product, then restore its original layout.
    const transpositions = this.matrix.rows.flat().map(torus => {
      const start = torus.position.clone();
      const end = new THREE.Vector3(start.z, start.y, start.x);
      return (p: number) => {
        torus.position.lerpVectors(start, end, p);
        torus.position.y += Math.sign(start.x - start.z) * 32 * Math.sin(Math.PI * p);
      };
    });
    await time.tween(700, p => transpositions.forEach(move => move(p)));
    const u = this.vector(this.cipher, data.u, KYBER_COLORS.CIPHERTEXT, 'u', -28, 54, -16);
    await u.appear(time, 400);
    await time.tween(700, p => transpositions.forEach(move => move(1 - p)));

    step(this.t('Computing v = tᵀ·r + e₂ + encode(m)', 'Calculando v = tᵀ·r + e₂ + encode(m)'), 0.6);
    const v = new TorusPolynomial(KYBER_COLORS.CIPHERTEXT, 'v');
    v.position.set(52, 54, -16);
    v.setCoefficients(data.v.coeffs);
    this.cipher.add(v);
    await time.appear(v, 800);

    step(this.t('Packing ciphertext (u, v)', 'Empaquetando el texto cifrado (u, v)'), 0.8);
    const capsule = this.capsule = new CipherCapsule();
    capsule.position.copy(this.cipherZone);
    capsule.setOpenness(1);
    this.cipher.add(capsule);
    await time.appear(capsule, 800);
    await capsule.pack(u, v, time);
    await time.tween(700, p => capsule.setOpenness(1 - p));
    disposeObject(noise);
    step(this.t('Conceptual step · Deriving shared key K', 'Paso conceptual · Derivando la clave compartida K'), 0.9);
    this.emitter = new SharedKeySphere(this.t('K · conceptual', 'K · concepto'));
    this.emitter.position.set(-105, 91, -65);
    this.cipher.add(this.emitter);
    await time.appear(this.emitter, 1100);
    step(this.t('Ciphertext ready · c = (u, v)', 'Texto cifrado listo · c = (u, v)'), 1);
  }

  async decaps(expected: number, recovered: number, time: AnimationTimeline): Promise<void> {
    if (!this.capsule || !this.secret || !this.emitter) throw new Error('Ciphertext is missing');
    this.clear(this.result);
    this.receiver = undefined;
    const step = (subPhase: string, progress: number) => this.publish({ phase: 'decaps', subPhase, progress });
    step(this.t('Receiving and opening the capsule', 'Recibiendo y abriendo la cápsula'), 0.1);
    const capsule = this.capsule;
    capsule.position.copy(this.cipherZone);
    capsule.setOpenness(0);
    this.secret.position.copy(this.privateZone);
    await Promise.all([
      time.move(capsule, new THREE.Vector3(0, 50, 0), 1200),
      time.tween(1200, progress => { capsule.rotation.y = progress * Math.PI / 2; }),
    ]);
    await time.tween(800, p => capsule.setOpenness(p));
    step(this.t('Computing sᵀ·u', 'Calculando sᵀ·u'), 0.3);
    await time.move(this.secret, new THREE.Vector3(80, 50, 0), 900);
    for (const torus of this.secret.getTori()) {
      await time.tween(500, p => torus.setHighlight(Math.sin(p * Math.PI)));
    }
    const comparison = this.t(
      `Sent ${expected} · Recovered ${recovered}`,
      `Enviado ${expected} · Recuperado ${recovered}`,
    );
    step(`m′ = decode(v − sᵀ·u) · ${comparison}`, 0.5);
    const message = new MessageSphere(recovered);
    message.position.set(0, 108, 0);
    this.result.add(message);
    await time.appear(message, 1000);
    const matches = recovered === expected;
    step(this.t('Conceptual step · Fujisaki–Okamoto verification', 'Paso conceptual · Verificación de Fujisaki–Okamoto'), 0.7);
    await time.wait(1200);
    if (matches) {
      step(this.t('Conceptual step · Shared key K', 'Paso conceptual · Clave compartida K'), 0.9);
      this.receiver = new SharedKeySphere(this.t('K · conceptual', 'K · concepto'));
      this.receiver.position.set(65, 100, -68);
      this.result.add(this.receiver);
      await time.appear(this.receiver, 1000);
      this.result.add(this.emitter.createConnectionTo(this.receiver));
    }
    this.publish({ phase: 'complete', subPhase: `${matches ? this.t('Match', 'Coincide') : this.t('Mismatch', 'No coincide')} · ${comparison}`, progress: 1, mismatch: !matches });
  }
}
