import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { version } from '../../../../package.json';
import { LEARNING_PATH, lessonLink } from '../../content/lesson-article/learning-path';
import {NgOptimizedImage} from '@angular/common';
import { injectSitePath, injectTranslator, SITE_LOCALE } from '../../core/i18n/locale';
import { LanguageSwitcher } from '../language-switcher/language-switcher';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, RouterLinkActive, NgOptimizedImage, LanguageSwitcher],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  protected readonly t = injectTranslator();
  protected readonly link = injectSitePath();
  protected readonly version = version;
  protected readonly lessons = LEARNING_PATH.map(lesson => lessonLink(lesson, inject(SITE_LOCALE)));
}
