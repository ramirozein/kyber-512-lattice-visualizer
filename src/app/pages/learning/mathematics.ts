import { Component, computed, signal } from '@angular/core';
import { MATHEMATICS } from '../../content/lesson-article/learning-path';
import { LessonArticle } from '../../content/lesson-article/lesson-article';
import { modulo } from './modular-arithmetic';
import { SecondaryButton } from '@components/ui/buttons/secondary/secondary-button';

@Component({
  selector: 'app-mathematics',
  imports: [LessonArticle, SecondaryButton],
  templateUrl: './mathematics.html',
})
export class Mathematics {
  protected readonly lesson = MATHEMATICS;
  protected readonly hours = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  protected readonly value = signal(14);
  protected readonly residue = computed(() => modulo(this.value(), 12));
}
