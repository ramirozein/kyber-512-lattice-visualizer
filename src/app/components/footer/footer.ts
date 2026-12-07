import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { version } from '../../../../package.json';
import { LEARNING_PATH } from '../../content/lesson-article/learning-path';
import {NgOptimizedImage} from '@angular/common';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, RouterLinkActive, NgOptimizedImage],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  protected readonly version = version;
  protected readonly lessons = LEARNING_PATH;
}
