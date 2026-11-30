import { AnimationTimeline } from '../animations/animation-timeline';
import * as THREE from 'three';
import { VectorPolynomial } from './vector-polynomial';
import { TorusPolynomial } from './torus-polynomial';
import { KYBER_COLORS } from './colors';

/**
 * Cápsula de cifrado que contiene el ciphertext (u, v).
 * Visualizada como una esfera translúcida con partículas internas.
 */
export class CipherCapsule extends THREE.Group {
  private outerSphere!: THREE.Mesh;
  private innerGlow!: THREE.Mesh;
  private particles!: THREE.Points;

  private readonly RADIUS = 40;

  constructor() {
    super();
    this.createOuterSphere();
    this.createInnerGlow();
    this.createParticles();
  }

  private createOuterSphere(): void {
    const geometry = new THREE.SphereGeometry(this.RADIUS, 64, 64);
    const material = new THREE.MeshPhysicalMaterial({
      color: KYBER_COLORS.CIPHERTEXT,
      transparent: true,
      opacity: 0.3,
      metalness: 0.1,
      roughness: 0.1,
      transmission: 0.7,
      depthWrite: false,
      thickness: 2,
      envMapIntensity: 1,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
      side: THREE.DoubleSide,
    });

    this.outerSphere = new THREE.Mesh(geometry, material);
    this.add(this.outerSphere);
  }

  private createInnerGlow(): void {
    const geometry = new THREE.SphereGeometry(this.RADIUS * 0.9, 32, 32);
    const material = new THREE.MeshBasicMaterial({
      color: KYBER_COLORS.CIPHERTEXT,
      transparent: true,
      opacity: 0.1,
      side: THREE.BackSide,
    });

    this.innerGlow = new THREE.Mesh(geometry, material);
    this.add(this.innerGlow);
  }

  /** Crea partículas con movimiento browniano dentro de la cápsula */
  private createParticles(): void {
    const particleCount = 500;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = Math.random() * this.RADIUS * 0.8;

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      velocities[i * 3] = (Math.random() - 0.5) * 0.5;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.5;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.userData['velocities'] = velocities;

    const material = new THREE.PointsMaterial({
      color: KYBER_COLORS.CIPHERTEXT,
      size: 0.5,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
    });

    this.particles = new THREE.Points(geometry, material);
    this.add(this.particles);
  }

  /** Inserta el vector u y el toro v dentro de la cápsula */
  async pack(u: VectorPolynomial, v: TorusPolynomial, time: AnimationTimeline): Promise<void> {
    this.attach(u);
    this.attach(v);
    await Promise.all([
      time.move(u, new THREE.Vector3(-16, -4, 0), 1200),
      time.move(v, new THREE.Vector3(18, 0, 0), 1200),
      time.tween(1200, p => {
        u.scale.setScalar(1 - 0.55 * p);
        v.scale.copy(u.scale);
      }),
    ]);
  }

  setOpenness(open: number): void {
    const material = this.outerSphere.material as THREE.MeshPhysicalMaterial;
    this.outerSphere.visible = open < 1;
    this.innerGlow.visible = open < 1;
    material.opacity = 0.5 * (1 - open);
    this.outerSphere.scale.setScalar(1 + open * 0.5);
  }

  /** Actualiza el movimiento browniano de partículas */
  update(delta: number): void {
    const positions = this.particles.geometry.attributes['position'].array as Float32Array;
    const velocities = this.particles.geometry.userData['velocities'] as Float32Array;
    const particleCount = positions.length / 3;

    const diffusion = 0.1 * Math.sqrt(60 * delta);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] += velocities[i * 3] * delta;
      positions[i * 3 + 1] += velocities[i * 3 + 1] * delta;
      positions[i * 3 + 2] += velocities[i * 3 + 2] * delta;

      const dist = Math.sqrt(
        positions[i * 3] ** 2 + positions[i * 3 + 1] ** 2 + positions[i * 3 + 2] ** 2
      );

      if (dist > this.RADIUS * 0.8) {
        velocities[i * 3] *= -1;
        velocities[i * 3 + 1] *= -1;
        velocities[i * 3 + 2] *= -1;
      }

      velocities[i * 3] += (Math.random() - 0.5) * diffusion;
      velocities[i * 3 + 1] += (Math.random() - 0.5) * diffusion;
      velocities[i * 3 + 2] += (Math.random() - 0.5) * diffusion;
    }

    this.particles.geometry.attributes['position'].needsUpdate = true;
    this.particles.rotation.y += delta * 0.1;
  }

}
