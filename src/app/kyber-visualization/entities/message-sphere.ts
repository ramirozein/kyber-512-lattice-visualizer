import { labelSprite } from './label-sprite';
import * as THREE from 'three';

/** Un único bit, como el mensaje que procesa el servicio educativo. */
export class MessageSphere extends THREE.Group {
  constructor(bit: number) {
    super();
    const color = bit === 1 ? 0xffffff : 0x8797a5;
    const material = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.35 });
    this.add(new THREE.Mesh(new THREE.IcosahedronGeometry(12, 2), material));
    this.add(labelSprite(String(bit), 16, 21));
  }
}
