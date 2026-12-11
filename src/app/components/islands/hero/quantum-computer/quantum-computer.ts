import { afterNextRender, Component, computed, DestroyRef, inject, signal } from '@angular/core';
import type { createAnimatable } from 'animejs/animatable';
import { QUANTUM_GRADIENTS, renderCryostat } from './quantum-geometry';
import { injectTranslator } from '../../../../core/i18n/locale';

interface Drag {
  pointerId: number;
  startX: number;
  startYaw: number;
  radiansPerPixel: number;
}

@Component({
  selector: 'app-quantum-computer',
  styleUrl: './quantum-computer.scss',
  templateUrl: './quantum-computer.html',
})
export class QuantumComputer {
  protected readonly t = injectTranslator();
  private readonly destroyRef = inject(DestroyRef);
  private readonly view = signal({ yaw: 0, tilt: 0 });
  private orbit?: ReturnType<typeof createAnimatable>;
  private restingYaw = 0;

  protected readonly gradients = QUANTUM_GRADIENTS;
  protected readonly paths = computed(() => {
    const { yaw, tilt } = this.view();
    return renderCryostat(yaw, tilt);
  });
  protected readonly drag = signal<Drag | null>(null);

  constructor() {
    afterNextRender(async () => {
      const { createAnimatable } = await import('animejs/animatable');
      if (this.destroyRef.destroyed) return;

      const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
      const configureMotion = () => {
        this.orbit?.revert();
        this.orbit = undefined;
        const camera = { yaw: this.restingYaw, tilt: 0 };
        this.view.set({ ...camera });
        if (preference.matches) return;

        const publishView = () => this.view.set({ ...camera });
        this.orbit = createAnimatable(camera, {
          yaw: 150, tilt: 150, ease: 'outQuad',
          onUpdate: publishView, onComplete: publishView,
        });
      };
      configureMotion();
      if (this.orbit && !this.drag() && this.restingYaw === 0) {
        this.restingYaw = Math.PI / 7;
        this.lookAt(this.restingYaw, 0, 900);
      }
      preference.addEventListener('change', configureMotion);
      this.destroyRef.onDestroy(() => {
        preference.removeEventListener('change', configureMotion);
        this.orbit?.revert();
      });
    });
  }

  protected startDrag(event: PointerEvent, surface: Element): void {
    if (!event.isPrimary || event.button !== 0 || this.drag()) return;
    const width = surface.getBoundingClientRect().width;
    if (!width) return;

    this.restingYaw = this.view().yaw;
    this.drag.set({
      pointerId: event.pointerId, startX: event.clientX, startYaw: this.restingYaw,
      radiansPerPixel: 2 * Math.PI / width,
    });
    surface.setPointerCapture(event.pointerId);
    this.lookAt(this.restingYaw, 0, 100);
  }

  protected movePointer(event: PointerEvent, surface: Element): void {
    const drag = this.drag();
    if (drag) {
      if (event.pointerId !== drag.pointerId) return;
      this.restingYaw = drag.startYaw + (event.clientX - drag.startX) * drag.radiansPerPixel;
      this.lookAt(this.restingYaw, 0, 90);
    } else if (event.pointerType === 'mouse' && !event.buttons && this.orbit) {
      const bounds = surface.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      this.lookAt(this.restingYaw + x * 0.5, y * 0.22, 180);
    }
  }

  protected endDrag(event: PointerEvent): void {
    if (event.pointerId === this.drag()?.pointerId) this.drag.set(null);
  }

  protected leaveSurface(): void {
    if (!this.drag()) this.lookAt(this.restingYaw, 0, 220);
  }

  protected rotate(direction: number): void {
    this.restingYaw += direction * Math.PI / 6;
    this.lookAt(this.restingYaw, 0, 260);
  }

  private lookAt(yaw: number, tilt: number, duration: number): void {
    if (this.orbit) {
      this.orbit['yaw'](yaw, duration);
      this.orbit['tilt'](tilt, duration);
    } else {
      this.view.set({ yaw, tilt });
    }
  }
}
