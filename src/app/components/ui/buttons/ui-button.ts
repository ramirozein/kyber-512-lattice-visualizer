import { booleanAttribute, Component, input, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-ui-button',
  imports: [MatButton, RouterLink],
  templateUrl: './ui-button.html',
  styleUrl: './ui-button.scss',
})
export class UiButton {
  readonly appearance = input.required<'filled' | 'outlined'>();
  readonly text = input.required<string>();
  readonly link = input<string>();
  readonly fragment = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly pressed = output<void>();

  protected press(): void {
    if (!this.disabled()) {
      this.pressed.emit();
    }
  }
}
