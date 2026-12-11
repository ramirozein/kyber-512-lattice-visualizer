import { afterRenderEffect, Directive, ElementRef, inject, input } from '@angular/core';
import { animate } from 'animejs/animation';

@Directive({
  selector: '[exerciseMotionValue]',
  host: {
    '[style.--exercise-value]': 'target()',
  },
})
export class ExerciseMotionValue {
  readonly target = input.required<number>({ alias: 'exerciseMotionValue' });
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private frame?: { value: number };

  constructor() {
    afterRenderEffect({
      write: onCleanup => {
        const target = this.target();
        const style = this.element.style;
        if (!this.frame || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          this.frame = { value: target };
          style.removeProperty('--exercise-animated-value');
          return;
        }

        const frame = this.frame;
        style.setProperty('--exercise-animated-value', String(frame.value));
        const animation = animate(frame, {
          value: target,
          duration: 320,
          ease: 'outCubic',
          onUpdate: () => style.setProperty('--exercise-animated-value', String(frame.value)),
          onComplete: () => style.removeProperty('--exercise-animated-value'),
        });
        onCleanup(() => animation.cancel());
      },
    });
  }
}
