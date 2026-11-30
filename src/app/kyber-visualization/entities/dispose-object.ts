import { BufferGeometry, InstancedMesh, Line, Material, Mesh, Object3D, Points, Sprite, Texture } from 'three';

/** Libera recursos propiedad del grupo; varios hijos pueden compartir un material o geometría. */
export function disposeObject(root: Object3D): void {
  const geometries = new Set<BufferGeometry>();
  const materials = new Set<Material>();
  const textures = new Set<Texture>();
  root.traverse(child => {
    if (child instanceof InstancedMesh) child.dispose();
    if (child instanceof Mesh || child instanceof Points || child instanceof Line) {
      geometries.add(child.geometry);
      for (const material of [child.material].flat()) materials.add(material);
    } else if (child instanceof Sprite) {
      materials.add(child.material);
      if (child.material.map) textures.add(child.material.map);
    }
  });
  root.removeFromParent();
  for (const texture of textures) texture.dispose();
  for (const material of materials) material.dispose();
  for (const geometry of geometries) geometry.dispose();
}
