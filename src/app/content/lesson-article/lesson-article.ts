import { Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { LessonLink } from './learning-path';

@Component({
  selector: 'app-lesson-article',
  imports: [MatButtonModule, RouterLink],
  templateUrl: './lesson-article.html',
  styleUrl: './lesson-article.scss',
})
export class LessonArticle {
  readonly lesson = input.required<LessonLink>();
}
