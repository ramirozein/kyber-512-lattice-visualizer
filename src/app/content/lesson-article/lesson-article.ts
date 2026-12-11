import { Component, input } from '@angular/core';
import { LessonLink } from './learning-path';

@Component({
  selector: 'app-lesson-article',
  templateUrl: './lesson-article.html',
  styleUrl: './lesson-article.scss',
})
export class LessonArticle {
  readonly lesson = input.required<LessonLink>();
}
