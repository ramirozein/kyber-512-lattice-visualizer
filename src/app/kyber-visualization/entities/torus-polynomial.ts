import { labelSprite } from './label-sprite';
import * as THREE from 'three';
import { createGlassMaterial, createEmissiveMaterial, KYBER_COLORS } from './colors';
import { RING_PARAMS, VISUALIZATION_PARAMS, MathUtils } from './kyber-constants';

/**
 * Representación visual de un elemento del anillo R_q.
 * Usa un toro donde cada punto representa un coeficiente del polinomio.
 */
export class TorusPolynomial extends THREE.Group {
  private torus!: THREE.Mesh;
  private markers!: THREE.InstancedMesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>;

  private readonly n = RING_PARAMS.N;
  private readonly q = RING_PARAMS.Q;
  private readonly majorRadius = VISUALIZATION_PARAMS.TORUS_MAJOR_RADIUS;
  private readonly minorRadius = VISUALIZATION_PARAMS.TORUS_MINOR_RADIUS;
  private readonly sphereMinRadius = VISUALIZATION_PARAMS.COEFF_SPHERE_MIN_RADIUS;

  private coefficients: number[] = [];
  private baseColor: THREE.Color;
  private label: string;
  private isSmallNorm = false;

  constructor(color: THREE.Color = KYBER_COLORS.MATRIX_A, label = '') {
    super();
    this.baseColor = color;
    this.label = label;
    this.coefficients = new Array(this.n).fill(0);
    this.createTorus();
    this.createCoefficientMarkers();
    if (label) {
      this.add(labelSprite(this.label, 9, this.minorRadius + 8));
    }
  }

  /** Crea la geometría toroidal base */
  private createTorus(): void {
    const geometry = new THREE.TorusGeometry(this.majorRadius, this.minorRadius, 16, 96);
    const material = createGlassMaterial(this.baseColor, 0.35);
    this.torus = new THREE.Mesh(geometry, material);
    this.torus.rotation.x = Math.PI / 2;
    this.torus.castShadow = true;
    this.torus.receiveShadow = true;
    this.add(this.torus);
  }

  /** Crea esferas para visualizar cada coeficiente */
  private createCoefficientMarkers(): void {
    const sphereGeometry = new THREE.SphereGeometry(this.sphereMinRadius, 8, 6);

    const material = createEmissiveMaterial(this.baseColor, 0.25);
    this.markers = new THREE.InstancedMesh(sphereGeometry, material, this.n);
    this.add(this.markers);
    this.setCoefficients(this.coefficients);
  }

  /** Establece los coeficientes y actualiza la visualización */
  setCoefficients(coeffs: number[]): void {
    this.coefficients = coeffs.slice(0, this.n);

    const maxCentered = Math.max(
      ...this.coefficients.map((c) => Math.abs(MathUtils.centerReduce(c, this.q)))
    );
    this.isSmallNorm = maxCentered <= 3;

    const transform = new THREE.Object3D();
    const color = new THREE.Color();
    const maxMarkerRadius = Math.PI * this.majorRadius / this.n;
    for (let i = 0; i < this.n; i++) {
      const angle = i * 2 * Math.PI / this.n;
      const intensity = MathUtils.logScale(this.coefficients[i] ?? 0, this.q);
      // El desplazamiento radial muestra el valor sin fusionar los 256 marcadores.
      const radius = this.majorRadius + intensity * this.minorRadius;
      const height = Math.sqrt(Math.max(0, this.minorRadius ** 2 - (radius - this.majorRadius) ** 2));
      transform.position.set(Math.cos(angle) * radius, height, Math.sin(angle) * radius);
      const size = maxMarkerRadius * (0.7 + intensity * 0.3);
      transform.scale.setScalar(size / this.sphereMinRadius);
      transform.updateMatrix();
      this.markers.setMatrixAt(i, transform.matrix);
      this.markers.setColorAt(i, color.setScalar(0.35 + 0.65 * intensity));
    }
    this.markers.instanceMatrix.needsUpdate = true;
    this.markers.instanceColor!.needsUpdate = true;
    this.markers.computeBoundingSphere();
  }

  revealCoefficients(progress: number): void {
    this.markers.count = Math.round(this.n * progress);
  }

  setHighlight(amount: number): void {
    this.markers.material.emissiveIntensity = 0.25 + amount;
  }

  getCoefficients(): number[] {
    return this.coefficients.slice();
  }

  getLabel(): string {
    return this.label;
  }

  hasSmallNorm(): boolean {
    return this.isSmallNorm;
  }

  getInfinityNorm(): number {
    return MathUtils.infinityNorm(this.coefficients);
  }

  getRingParams(): { n: number; q: number } {
    return { n: this.n, q: this.q };
  }
}
