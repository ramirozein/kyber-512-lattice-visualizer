import { labelSprite } from './label-sprite';
import { AnimationTimeline } from '../animations/animation-timeline';
import * as THREE from 'three';
import { TorusPolynomial } from './torus-polynomial';
import { KYBER_COLORS, createEmissiveMaterial } from './colors';

/**
 * Vector de k polinomios en R_q^k.
 * Visualizado como una torre de k toros apilados verticalmente.
 */
export class VectorPolynomial extends THREE.Group {
  private tori: TorusPolynomial[] = [];
  private connectors: THREE.Mesh[] = [];
  private platform!: THREE.Mesh;

  private readonly TORUS_SEPARATION = 20;
  private readonly PLATFORM_RADIUS = 30;
  private readonly k: number;
  private baseColor: THREE.Color;
  private label: string;

  constructor(k: number, color: THREE.Color = KYBER_COLORS.MATRIX_A, label = '') {
    super();
    this.k = k;
    this.baseColor = color;
    this.label = label;

    this.createPlatform();
    this.createTori();
    this.createConnectors();
    if (label) {
      this.add(labelSprite(this.label, 12, this.k * this.TORUS_SEPARATION + 10));
    }
  }

  /** Crea la plataforma hexagonal base */
  private createPlatform(): void {
    const shape = new THREE.Shape();
    const sides = 6;
    const radius = this.PLATFORM_RADIUS;

    for (let i = 0; i < sides; i++) {
      const angle = (i / sides) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (i === 0) {
        shape.moveTo(x, y);
      } else {
        shape.lineTo(x, y);
      }
    }
    shape.closePath();

    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 2,
      bevelEnabled: true,
      bevelThickness: 0.5,
      bevelSize: 0.5,
      bevelSegments: 3,
    });

    const material = new THREE.MeshStandardMaterial({
      color: 0x393939,
      metalness: 0.8,
      roughness: 0.3,
    });

    this.platform = new THREE.Mesh(geometry, material);
    this.platform.rotation.x = -Math.PI / 2;
    this.platform.position.y = -10;
    this.platform.castShadow = true;
    this.platform.receiveShadow = true;
    this.add(this.platform);
  }

  /** Crea los k toros apilados */
  private createTori(): void {
    for (let i = 0; i < this.k; i++) {
      const torus = new TorusPolynomial(this.baseColor, `${this.label}[${i}]`);
      torus.position.y = i * this.TORUS_SEPARATION;
      this.tori.push(torus);
      this.add(torus);
    }
  }

  /** Crea los conectores cilíndricos entre toros */
  private createConnectors(): void {
    const connectorGeometry = new THREE.CylinderGeometry(1, 1, this.TORUS_SEPARATION - 16, 16);
    const connectorMaterial = createEmissiveMaterial(this.baseColor, 0.4);

    for (let i = 0; i < this.k - 1; i++) {
      const connector = new THREE.Mesh(connectorGeometry, connectorMaterial);
      connector.position.y = i * this.TORUS_SEPARATION + this.TORUS_SEPARATION / 2;
      this.connectors.push(connector);
      this.add(connector);
    }
  }

  setCoefficients(coefficients: number[][]): void {
    coefficients.forEach((coeffs, i) => {
      if (this.tori[i]) {
        this.tori[i].setCoefficients(coeffs);
      }
    });
  }

  async appear(timeline: AnimationTimeline, duration: number): Promise<void> {
    for (const child of [...this.tori, ...this.connectors]) child.scale.setScalar(0);
    for (const [i, torus] of this.tori.entries()) {
      await timeline.appear(torus, duration);
      if (this.connectors[i]) await timeline.appear(this.connectors[i], duration / 2);
    }
  }

  getTori(): readonly TorusPolynomial[] {
    return this.tori;
  }
}
