import { Box2, CanvasTexture, PerspectiveCamera, Scene, Sprite, SpriteMaterial, Vector3 } from 'three';

/** Etiqueta orientada a la cámara, con un borde oscuro para leerla sobre la geometría. */
export function labelSprite(text: string, height: number, offset: number): Sprite {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d')!;
  const font = 'bold 42px monospace';
  context.font = font;
  canvas.width = Math.ceil(context.measureText(text).width) + 16;
  canvas.height = 64;
  context.font = font;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.lineWidth = 5;
  context.strokeStyle = '#161616';
  context.fillStyle = '#fff';
  context.strokeText(text, canvas.width / 2, 32);
  context.fillText(text, canvas.width / 2, 32);
  const label = new Sprite(new SpriteMaterial({
    map: new CanvasTexture(canvas),
    depthWrite: false,
    depthTest: false,
    transparent: true,
  }));
  label.userData['labelHeight'] = height;
  label.userData['aspect'] = canvas.width / canvas.height;
  label.renderOrder = 1;
  label.scale.set(height * canvas.width / canvas.height, height, 1);
  label.position.y = offset;
  return label;
}

/** Ajusta en píxeles los rótulos que comparten una línea de visión al orbitar. */
export class LabelLayout {
  private readonly labels: Sprite[] = [];
  private readonly occupied: Box2[] = [];
  private readonly world = new Vector3();
  private readonly scale = new Vector3();
  private readonly bounds = new Box2();

  update(scene: Scene, camera: PerspectiveCamera, width: number, height: number): void {
    scene.updateMatrixWorld();
    camera.updateMatrixWorld();
    this.labels.length = 0;
    scene.traverse(child => {
      if (child instanceof Sprite && child.userData['labelHeight']) this.labels.push(child);
    });
    const focalLength = height / (2 * Math.tan(camera.fov * Math.PI / 360));
    let placed = 0;
    for (const label of this.labels) {
      const parent = label.parent!;
      this.world.setFromMatrixPosition(label.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
      const depth = -this.world.z;
      label.visible = false;
      if (depth < camera.near || depth > camera.far) continue;
      parent.getWorldScale(this.scale);
      const pixelsPerUnit = focalLength / depth;
      const projected = label.userData['labelHeight'] * this.scale.y * pixelsPerUnit;
      if (projected < 4) continue;
      const labelHeight = Math.max(14, Math.min(22, projected));
      const aspect: number = label.userData['aspect'];
      const labelWidth = labelHeight * aspect;
      const x = width / 2 + this.world.x * pixelsPerUnit;
      const y = height / 2 - this.world.y * pixelsPerUnit;
      const localHeight = labelHeight / (this.scale.y * pixelsPerUnit);
      label.scale.set(localHeight * aspect, localHeight, 1);
      for (const offset of [0, -1, 1, -2, 2]) {
        const dy = offset * (labelHeight + 2);
        this.bounds.min.set(x - labelWidth / 2 - 1, y + dy - labelHeight / 2 - 1);
        this.bounds.max.set(x + labelWidth / 2 + 1, y + dy + labelHeight / 2 + 1);
        if (this.bounds.min.x < 0 || this.bounds.min.y < 0 ||
            this.bounds.max.x > width || this.bounds.max.y > height) continue;
        let overlaps = false;
        for (let i = 0; i < placed; i++) {
          if (this.bounds.intersectsBox(this.occupied[i])) { overlaps = true; break; }
        }
        if (overlaps) continue;
        label.center.set(0.5, 0.5 + dy / labelHeight);
        label.visible = true;
        (this.occupied[placed] ??= new Box2()).copy(this.bounds);
        placed++;
        break;
      }
    }
  }
}
