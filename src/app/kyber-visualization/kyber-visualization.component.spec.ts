import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { InstancedMesh, Scene } from 'three';
import { KyberCryptoService } from '../core/services/kyber-crypto.service';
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
    throw new Error('La reproducción no alcanzó el estado esperado');
  }

  async function finish(action: Parameters<typeof component.run>[0]): Promise<void> {
    const operation = component.run(action);
    await advanceUntil(() => !component.isRunning());
    await operation;
  }

  for (const bit of [0, 1]) {
    it(`muestra coeficientes calculados y el mismo resultado en ambos recorridos para m = ${bit}`, async () => {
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
      expect(result.subPhase).toContain(`Enviado ${bit} · Recuperado ${bit}`);
      await finish('demo');
      expect(component.currentState()).toEqual(result);
      await finish('keygen');
      expect(crypto.hasCiphertext()).toBeFalse();
      expect(component.hasCipher()).toBeFalse();
    });
  }

  it('muestra la discrepancia del descifrado', async () => {
    await finish('keygen');
    await finish('encaps');
    spyOn(crypto, 'decrypt').and.resolveTo(1 - crypto.currentState.msgBit);
    await finish('decaps');
    expect(component.currentState().mismatch).toBeTrue();
    expect(component.currentState().subPhase).toContain('Discrepancia');
  });

  for (const moment of ['transición', 'pausa']) {
    it(`reinicia durante la ${moment} y permite comenzar otra ejecución inmediatamente`, async () => {
      const old = component.run('demo');
      await advanceUntil(() => moment === 'pausa' ? component.hasKeys() : component.currentState().phase === 'keygen');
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

  it('libera la escena y detiene la secuencia al destruir la vista', async () => {
    const operation = component.run('demo');
    await advanceUntil(() => component.hasKeys());
    fixture.destroy();
    await operation;
    frame(60, elapsed + 60);
    expect(scene.children.every(group => group.children.length === 0)).toBeTrue();
    expect(crypto.hasCiphertext()).toBeFalse();
  });
});
