import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { InstancedMesh, Scene } from 'three';
import { KyberCryptoService } from '../../core/services/kyber-crypto.service';
import { KyberVisualizationComponent } from './kyber-visualization.component';
import { SceneService } from './services/scene.service';
import { TorusPolynomial } from './entities';

describe('Kyber visualization playback', () => {
  let fixture: ComponentFixture<KyberVisualizationComponent>;
  let component: KyberVisualizationComponent;
  let crypto: KyberCryptoService;
  let scene: Scene;
  let frame: (delta: number, elapsed: number) => void;
  let elapsed: number;
  const zoomCamera = vi.fn();

  beforeEach(async () => {
    scene = new Scene();
    elapsed = 0;
    zoomCamera.mockClear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.overrideComponent(KyberVisualizationComponent, {
      set: { providers: [KyberCryptoService, { provide: SceneService, useValue: {
        initialize() {},
        resize() {},
        resetView() {},
        zoomCamera,
        getScene: () => scene,
        addAnimationCallback: (callback: typeof frame) => { frame = callback; },
        dispose() {},
      } }] },
    });
    fixture = TestBed.createComponent(KyberVisualizationComponent);
    component = fixture.componentInstance;
    crypto = fixture.debugElement.injector.get(KyberCryptoService);
    await fixture.whenStable();
  });

  async function advanceUntil(condition: () => boolean): Promise<void> {
    for (let i = 0; i < 250; i++) {
      await Promise.resolve();
      if (condition()) return;
      frame(1, ++elapsed);
    }
    throw new Error('Playback did not reach the expected state');
  }

  async function finish(action: Parameters<typeof component.run>[0]): Promise<void> {
    const operation = component.run(action);
    await advanceUntil(() => !component.isRunning());
    await operation;
  }

  it('runs each stage, clears the activity log and resets from the shared controls', async () => {
    const page: HTMLElement = fixture.nativeElement;
    const buttons = Array.from(page.querySelectorAll<HTMLButtonElement>('.controls button'));
    const [demo, keygen, encrypt, recover, reset] = buttons;
    const clear = page.querySelector<HTMLButtonElement>('.activity-log button')!;
    expect(demo.disabled).toBe(false);
    expect(encrypt.disabled).toBe(true);
    expect(recover.disabled).toBe(true);

    keygen.click();
    await fixture.whenStable();
    expect(demo.disabled).toBe(true);
    expect(reset.disabled).toBe(false);
    await advanceUntil(() => component.hasKeys());
    await fixture.whenStable();

    encrypt.click();
    await advanceUntil(() => component.hasCipher());
    await fixture.whenStable();
    expect(recover.disabled).toBe(false);

    recover.click();
    await advanceUntil(() => !component.isRunning());
    await fixture.whenStable();
    expect(component.currentState().subPhase).toContain('Recovered');

    clear.click();
    await fixture.whenStable();
    expect(page.querySelectorAll('.log-entry').length).toBe(1);
    expect(page.querySelector('.log-entry')?.textContent).toContain('Activity log cleared');

    reset.click();
    await fixture.whenStable();
    expect(encrypt.disabled).toBe(true);
    expect(recover.disabled).toBe(true);
  });

  it('exposes the camera to keyboard users and handles zoom without overriding browser shortcuts', () => {
    const canvas: HTMLCanvasElement = fixture.nativeElement.querySelector('canvas');
    expect(canvas.tabIndex).toBe(0);
    expect(canvas.getAttribute('aria-describedby')).toBe('camera-instructions');

    const press = (key: string, ctrlKey = false) => canvas.dispatchEvent(
      new KeyboardEvent('keydown', { key, ctrlKey, bubbles: true, cancelable: true }),
    );
    expect(press('+')).toBe(false);
    expect(press('-')).toBe(false);
    expect(press('+', true)).toBe(true);
    expect(press('Tab')).toBe(true);
    expect(zoomCamera.mock.calls).toEqual([[true], [false]]);
  });

  for (const bit of [0, 1]) {
    it(`shows computed coefficients and the same result in both playback modes for m = ${bit}`, async () => {
      const encrypt = crypto.encrypt.bind(crypto);
      vi.spyOn(crypto, 'encrypt').mockImplementation(() => encrypt(bit));
      await finish('keygen');
      let polynomial: TorusPolynomial | undefined;
      scene.traverse(object => {
        if (object instanceof TorusPolynomial && object.getLabel() === 'A[0][0]') polynomial = object;
      });
      expect(polynomial!.getCoefficients()).toEqual(crypto.currentState.A[0][0].coeffs);
      const markers = polynomial!.children.find(child => child instanceof InstancedMesh);
      expect(markers?.count).toBe(256);
      await finish('encaps');
      await finish('decaps');
      const result = component.currentState();
      expect(result.subPhase).toContain(`Sent ${bit} · Recovered ${bit}`);
      await finish('demo');
      expect(component.currentState()).toEqual(result);
      await finish('keygen');
      expect(crypto.hasCiphertext()).toBe(false);
      expect(component.hasCipher()).toBe(false);
    });
  }

  it('shows a decryption mismatch', async () => {
    await finish('keygen');
    await finish('encaps');
    vi.spyOn(crypto, 'decrypt').mockResolvedValue(1 - crypto.currentState.msgBit);
    await finish('decaps');
    expect(component.currentState().mismatch).toBe(true);
    expect(component.currentState().subPhase).toContain('Mismatch');
  });

  for (const moment of ['transition', 'pause']) {
    it(`resets during the ${moment} and allows another run to start immediately`, async () => {
      const old = component.run('demo');
      await advanceUntil(() => moment === 'pause' ? component.hasKeys() : component.currentState().phase === 'keygen');
      component.reset();
      const next = component.run('keygen');
      await old;
      expect(component.isRunning()).toBe(true);
      await advanceUntil(() => !component.isRunning());
      await next;
      expect(component.hasKeys()).toBe(true);
      expect(component.hasCipher()).toBe(false);
      expect(component.currentState().phase).toBe('keygen');
    });
  }

  it('disposes of the scene and stops playback when the view is destroyed', async () => {
    const operation = component.run('demo');
    await advanceUntil(() => component.hasKeys());
    fixture.destroy();
    await operation;
    frame(60, elapsed + 60);
    expect(scene.children.every(group => group.children.length === 0)).toBe(true);
    expect(crypto.hasCiphertext()).toBe(false);
  });
});
