import { BufferGeometry, InstancedMesh, Line, Material, Mesh, Object3D, Points, Sprite, Texture } from 'three';

/** Dispose resources owned by the group once, even when children share a material or geometry. */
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
