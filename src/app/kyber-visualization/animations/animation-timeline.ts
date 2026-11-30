import { Object3D, Vector3 } from 'three';

export class AnimationCancelled extends Error {}

/** Tiempo de reproducción, avanzado exclusivamente por el renderizador. */
export class AnimationTimeline {
  private elapsed = 0;
  private cancelled = false;
  private readonly tracks = new Set<{
    frame: (now: number) => boolean;
    reject: (reason: Error) => void;
  }>();

  check(): void {
    if (this.cancelled) throw new AnimationCancelled();
  }

  advance(milliseconds: number): void {
    this.elapsed += milliseconds;
    for (const track of this.tracks) {
      if (track.frame(this.elapsed)) this.tracks.delete(track);
    }
  }

  cancel(): void {
    this.cancelled = true;
    for (const track of this.tracks) track.reject(new AnimationCancelled());
    this.tracks.clear();
  }

  tween(duration: number, update: (progress: number) => void): Promise<void> {
    this.check();
    const start = this.elapsed;
    update(0);
    return new Promise((resolve, reject) => {
      this.tracks.add({
        reject,
        frame: (now) => {
          const progress = Math.min((now - start) / duration, 1);
          update(progress);
          if (progress === 1) resolve();
          return progress === 1;
        },
      });
    });
  }

  wait(milliseconds: number): Promise<void> {
    return this.tween(milliseconds, () => {});
  }

  appear(object: Object3D, duration: number): Promise<void> {
    return this.tween(duration, p => object.scale.setScalar(1 - (1 - p) ** 3));
  }

  move(object: Object3D, target: Vector3, duration: number): Promise<void> {
    const start = object.position.clone();
    return this.tween(duration, p => object.position.lerpVectors(start, target, 1 - (1 - p) ** 3));
  }
}
