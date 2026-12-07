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

  beforeEach(async () => {
    scene = new Scene();
    elapsed = 0;
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.overrideComponent(KyberVisualizationComponent, {
      set: { providers: [KyberCryptoService, { provide: SceneService, useValue: {
        initialize() {},
        resize() {},
        resetView() {},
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
    expect(demo.disabled).toBeFalse();
    expect(encrypt.disabled).toBeTrue();
    expect(recover.disabled).toBeTrue();

    keygen.click();
    await fixture.whenStable();
    expect(demo.disabled).toBeTrue();
    expect(reset.disabled).toBeFalse();
    await advanceUntil(() => component.hasKeys());
    await fixture.whenStable();

    encrypt.click();
    await advanceUntil(() => component.hasCipher());
    await fixture.whenStable();
    expect(recover.disabled).toBeFalse();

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
    expect(encrypt.disabled).toBeTrue();
    expect(recover.disabled).toBeTrue();
  });

  for (const bit of [0, 1]) {
    it(`shows computed coefficients and the same result in both playback modes for m = ${bit}`, async () => {
      const encrypt = crypto.encrypt.bind(crypto);
      spyOn(crypto, 'encrypt').and.callFake(() => encrypt(bit));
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
      expect(crypto.hasCiphertext()).toBeFalse();
      expect(component.hasCipher()).toBeFalse();
    });
  }

  it('shows a decryption mismatch', async () => {
    await finish('keygen');
    await finish('encaps');
    spyOn(crypto, 'decrypt').and.resolveTo(1 - crypto.currentState.msgBit);
    await finish('decaps');
    expect(component.currentState().mismatch).toBeTrue();
    expect(component.currentState().subPhase).toContain('Mismatch');
  });

  for (const moment of ['transition', 'pause']) {
    it(`resets during the ${moment} and allows another run to start immediately`, async () => {
      const old = component.run('demo');
      await advanceUntil(() => moment === 'pause' ? component.hasKeys() : component.currentState().phase === 'keygen');
      component.reset();
      const next = component.run('keygen');
      await old;
      expect(component.isRunning()).toBeTrue();
      await advanceUntil(() => !component.isRunning());
      await next;
      expect(component.hasKeys()).toBeTrue();
      expect(component.hasCipher()).toBeFalse();
      expect(component.currentState().phase).toBe('keygen');
    });
  }

  it('disposes of the scene and stops playback when the view is destroyed', async () => {
    const operation = component.run('demo');
    await advanceUntil(() => component.hasKeys());
    fixture.destroy();
    await operation;
    frame(60, elapsed + 60);
    expect(scene.children.every(group => group.children.length === 0)).toBeTrue();
    expect(crypto.hasCiphertext()).toBeFalse();
  });
});
