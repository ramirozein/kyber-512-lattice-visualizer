import * as THREE from 'three';

/** Semantic colors for Kyber objects against the Carbon Gray 100 scene. */
export const KYBER_COLORS = {
  MATRIX_A: new THREE.Color(0x8d8d8d),
  SECRET_S: new THREE.Color(0xff8389),
  ERROR_E: new THREE.Color(0xbe95ff),
  EPHEMERAL_R: new THREE.Color(0x33b1ff),
  VECTOR_T: new THREE.Color(0xf1c21b),
  CIPHERTEXT: new THREE.Color(0x42be65),
  MESSAGE_M: new THREE.Color(0xf4f4f4),
  OPERATION_RAY: new THREE.Color(0xa6c8ff),
  SUCCESS: new THREE.Color(0x42be65),
  FAILURE: new THREE.Color(0xfa4d56),
  BACKGROUND_DARK: new THREE.Color(0x161616),
  BACKGROUND_LIGHT: new THREE.Color(0x262626),
};

/** Material tipo vidrio con transmisión de luz */
export function createGlassMaterial(color: THREE.Color, opacity = 0.7): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: color,
    transparent: true,
    opacity,
    emissive: color,
    emissiveIntensity: 0.18,
    depthWrite: false,
    metalness: 0.1,
    roughness: 0.1,
    transmission: 0.6,
    thickness: 0.5,
    envMapIntensity: 1,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
  });
}

/** Material emisivo para elementos que brillan */
export function createEmissiveMaterial(
  color: THREE.Color,
  intensity = 0.5
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: color,
    emissive: color,
    emissiveIntensity: intensity,
    metalness: 0.35,
    roughness: 0.2,
  });
}

/** Material para líneas wireframe */
export function createWireframeMaterial(color: THREE.Color): THREE.LineBasicMaterial {
  return new THREE.LineBasicMaterial({
    color: color,
    transparent: true,
    opacity: 0.5,
  });
}
