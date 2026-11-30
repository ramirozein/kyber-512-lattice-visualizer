import { labelSprite } from './label-sprite';
import * as THREE from 'three';
import { TorusPolynomial } from './torus-polynomial';
import { KYBER_COLORS } from './colors';

/**
 * Matriz k x k de polinomios en R_q.
 * Visualizada como una cuadrícula de toros en el plano XZ.
 */
export class MatrixPolynomial extends THREE.Group {
  private tori: TorusPolynomial[][] = [];

  private readonly TORUS_SPACING = 78;
  private readonly k: number;
  private baseColor: THREE.Color;
  private label: string;

  constructor(k: number, color: THREE.Color = KYBER_COLORS.MATRIX_A, label = 'A') {
    super();
    this.k = k;
    this.baseColor = color;
    this.label = label;

    this.createToriGrid();
    this.add(labelSprite(this.label, 12, 30));
  }

  /** Crea la cuadrícula de toros */
  private createToriGrid(): void {
    const offset = ((this.k - 1) * this.TORUS_SPACING) / 2;

    for (let i = 0; i < this.k; i++) {
      this.tori[i] = [];
      for (let j = 0; j < this.k; j++) {
        const torus = new TorusPolynomial(this.baseColor, `${this.label}[${i}][${j}]`);
        torus.position.x = j * this.TORUS_SPACING - offset;
        torus.position.z = i * this.TORUS_SPACING - offset;
        this.tori[i][j] = torus;
        this.add(torus);
      }
    }
  }

  get rows(): readonly TorusPolynomial[][] {
    return this.tori;
  }
}
