import { PerspectiveCamera, Scene, Vector3 } from 'three';
import { LabelLayout, labelSprite } from './label-sprite';
import { disposeObject } from './dispose-object';

describe('Labels while orbiting', () => {
  it('separates labels along the same line of sight and caps their size as the camera zooms in', () => {
    const scene = new Scene();
    const camera = new PerspectiveCamera(45, 2, 0.1, 1000);
    const labels = [labelSprite('A[0][0]', 9, 0), labelSprite('A[1][0]', 9, 0)];
    labels[1].position.z = -25;
    scene.add(...labels);
    const layout = new LabelLayout();
    for (const distance of [75, 200, 75]) {
      camera.position.z = distance;
      layout.update(scene, camera, 1000, 500);
      const intervals = labels.map(label => {
        expect(label.visible).toBeTrue();
        const depth = distance - label.getWorldPosition(new Vector3()).z;
        const height = label.scale.y * 250 / (depth * Math.tan(Math.PI / 8));
        expect(height).toBeLessThanOrEqual(22.0001);
        const top = (label.center.y - 1) * height;
        return [top, top + height];
      }).sort((a, b) => a[0] - b[0]);
      expect(intervals[0][1]).toBeLessThan(intervals[1][0]);
    }
    disposeObject(scene);
  });
});
