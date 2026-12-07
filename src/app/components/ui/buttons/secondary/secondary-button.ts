import { booleanAttribute, Component, input, output } from '@angular/core';
import { UiButton } from '../ui-button';

@Component({
  selector: 'app-secondary-button',
  imports: [UiButton],
  templateUrl: './secondary-button.html',
  styles: ':host { display: inline-block; min-inline-size: 0; }',
})
export class SecondaryButton {
  readonly text = input.required<string>();
  readonly link = input<string>();
  readonly fragment = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly pressed = output<void>();
}
