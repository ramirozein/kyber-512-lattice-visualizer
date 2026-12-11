import { Component, computed, inject, signal } from '@angular/core';
import { MATHEMATICS, lessonLink } from '../../content/lesson-article/learning-path';
import { LessonArticle } from '../../content/lesson-article/lesson-article';
import { modulo } from './modular-arithmetic';
import { injectTranslator, SITE_LOCALE } from '../../core/i18n/locale';
import { ExerciseMotionValue } from './exercise-motion-value';

@Component({
  selector: 'app-mathematics',
  imports: [LessonArticle, ExerciseMotionValue],
  templateUrl: './mathematics.html',
})
export class Mathematics {
  protected readonly t = injectTranslator();
  protected readonly lesson = lessonLink(MATHEMATICS, inject(SITE_LOCALE));
  protected readonly hours = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  protected readonly value = signal(14);
  protected readonly residue = computed(() => modulo(this.value(), 12));
}
