import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PrimaryButton } from './primary/primary-button';
import { SecondaryButton } from './secondary/secondary-button';

@Component({
  imports: [PrimaryButton, SecondaryButton],
  template: `
    <app-primary-button text="Home" link="/" fragment="foundations" />
    <app-secondary-button text="Lesson" link="/mathematics" />
    <app-primary-button text="Start" (pressed)="start()" />
    <app-secondary-button text="Reset" [disabled]="disabled()" (pressed)="reset()" />
  `,
})
class ButtonExamples {
  readonly disabled = signal(true);
  readonly start = jasmine.createSpy('start');
  readonly reset = jasmine.createSpy('reset');
}

describe('Shared buttons', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  it('renders real links with their routes and fragments', async () => {
    const fixture = TestBed.createComponent(ButtonExamples);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('app-primary-button a')?.getAttribute('href')).toBe('/#foundations');
    expect(page.querySelector('app-secondary-button a')?.getAttribute('href')).toBe('/mathematics');
  });

  it('emits only enabled actions from native buttons', async () => {
    const fixture = TestBed.createComponent(ButtonExamples);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    const start = page.querySelector<HTMLButtonElement>('app-primary-button button')!;
    const reset = page.querySelector<HTMLButtonElement>('app-secondary-button button')!;
    expect(start.type).toBe('button');
    start.click();
    expect(fixture.componentInstance.start).toHaveBeenCalledTimes(1);
    expect(reset.disabled).toBeTrue();
    reset.click();
    expect(fixture.componentInstance.reset).not.toHaveBeenCalled();

    fixture.componentInstance.disabled.set(false);
    await fixture.whenStable();
    expect(reset.disabled).toBeFalse();
    reset.click();
    expect(fixture.componentInstance.reset).toHaveBeenCalledTimes(1);
  });
});
