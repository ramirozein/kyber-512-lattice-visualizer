import { labelSprite } from './label-sprite';
import * as THREE from 'three';

/** Represents the single bit processed by the educational model. */
export class MessageSphere extends THREE.Group {
  constructor(bit: number) {
    super();
    const color = bit === 1 ? 0xf4f4f4 : 0x8d8d8d;
    const material = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.35 });
    this.add(new THREE.Mesh(new THREE.IcosahedronGeometry(12, 2), material));
    this.add(labelSprite(String(bit), 16, 21));
  }
}
