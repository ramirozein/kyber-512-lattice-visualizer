import {
  Component,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnDestroy,
  signal,
  HostListener,
  inject,
  PLATFORM_ID,
} from '@angular/core';
import { DatePipe, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import {SceneService} from './services/scene.service';
import {idleState, KyberOrchestrator, KyberState} from './animations/kyber-orchestrator';
import {LogService} from '../services/log.service';
import {KyberCryptoService} from '../core/services/kyber-crypto.service';

import { AnimationCancelled, AnimationTimeline } from './animations/animation-timeline';

type Action = 'keygen' | 'encaps' | 'decaps' | 'demo';

@Component({
  selector: 'app-kyber-visualization',
  standalone: true,
  imports: [DatePipe, RouterLink],
  providers: [SceneService, KyberCryptoService, LogService],
  template: `
    <header class="lab-header">
      <a routerLink="/">← Inicio</a>
      <h1 tabindex="-1">CRYSTALS-Kyber-512</h1>
    </header>
    <main #stage class="visualization-container">
      <canvas #canvas></canvas>

      <div class="overlay">
        <div class="controls">
          <button
            (click)="run('keygen')"
            [disabled]="!ready() || isRunning()"
            [class.active]="currentState().phase === 'keygen'"
            class="btn-keygen">
            KeyGen
          </button>
          <button
            (click)="run('encaps')"
            [disabled]="!ready() || isRunning() || !hasKeys()"
            [class.active]="currentState().phase === 'encaps'"
            class="btn-encaps">
            Encaps
          </button>
          <button
            (click)="run('decaps')"
            [disabled]="!ready() || isRunning() || !hasCipher()"
            [class.active]="currentState().phase === 'decaps'"
            class="btn-decaps">
            Decaps
          </button>
          <button (click)="run('demo')" [disabled]="!ready() || isRunning()" class="btn-demo">
            Demo Completa
          </button>
          <button class="btn-reset" (click)="reset()" [disabled]="!ready()">Reiniciar</button>
        </div>

        <div class="status-panel" [class.mismatch]="currentState().mismatch">
          <div class="phase">{{ phaseNames[currentState().phase] }}</div>
          <div class="sub-phase" role="status">{{ currentState().subPhase }}</div>
          <progress aria-label="Progreso de la fase" max="1" [value]="currentState().progress"></progress>
        </div>

        <div class="legend">
          <h3>Elementos</h3>
          <div class="legend-item">
            <span class="color-box matrix-a"></span>
            <span>A : matriz pública</span>
          </div>
          <div class="legend-item">
            <span class="color-box secret-s"></span>
            <span>s : secreto (sk)</span>
          </div>
          <div class="legend-item">
            <span class="color-box vector-t"></span>
            <span>t = As + e</span>
          </div>
          <div class="legend-item">
            <span class="color-box error-e"></span>
            <span>e : error CBD</span>
          </div>
          <div class="legend-item">
            <span class="color-box cipher"></span>
            <span>c = (u, v)</span>
          </div>
          <div class="legend-item">
            <span class="color-box message"></span>
            <span>m : mensaje</span>
          </div>
        </div>

        <div class="info-panel">
          <p><strong>Rq = Zq[X]/(X^256+1)</strong>, q=3329</p>
          <p>Kyber-512 (k=2, η₁=3, η₂=2)</p>
        </div>
      </div>
      <section class="activity-log" aria-labelledby="activity-log-title">
        <div class="log-header">
          <h2 id="activity-log-title" class="log-title" lang="en">Activity Log</h2>
          <button class="log-clear" (click)="clearLogs()">Limpiar</button>
        </div>
        <div class="log-entries">
          @for (entry of log.logs(); track entry) {
            <div class="log-entry" [class]="'log-' + entry.type">
              <span class="log-time">{{ entry.timestamp | date:'HH:mm:ss' }}</span>
              <span class="log-message">{{ entry.message }}</span>
            </div>
          }
        </div>
      </section>
    </main>
  `,
  styleUrl: './activity-log.scss',
  styles: [`
    :host {
      display: grid;
      grid-template-rows: auto minmax(0, 1fr);
      height: 100dvh;
      background: #000;
      font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
    }

    .lab-header {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 0 1rem;
      padding-inline: 1rem;
      background: #101b18;
      border-bottom: 1px solid #334a41;
      color: #cdeee0;
    }

    .lab-header a {
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      color: inherit;
      text-underline-offset: 3px;
    }

    .lab-header h1 {
      font-size: 0.875rem;
      font-weight: 500;
    }

    a:focus-visible,
    button:focus-visible {
      outline: 2px solid #a1f2d2;
      outline-offset: 2px;
    }

    .visualization-container {
      width: 100%;
      position: relative;
      overflow: hidden;
      background: #000000;
    }

    canvas {
      width: 100%;
      height: 100%;
      display: block;
    }

    .overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      pointer-events: none;
      display: flex;
      flex-direction: column;
      padding: 20px;
    }

    .status-panel {
      position: absolute;
      top: 12px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(15, 20, 25, 0.85);
      padding: 16px 32px;
      border-radius: 2px;
      border: 1px solid rgba(255, 255, 255, 0.05);
      text-align: center;
      min-width: 300px;
      box-shadow: none;
    }

    .phase {
      font-family: 'Consolas', 'Monaco', monospace;
      font-size: 0.9rem;
      color: #888;
      font-weight: 400;
      letter-spacing: 2px;
    }

    .sub-phase {
      color: #ddd;
      font-size: 0.875rem;
      margin-top: 4px;
      font-family: 'Consolas', monospace;
    }

    .status-panel progress { width: 100%; height: 6px; accent-color: #44bed1; }
    .status-panel.mismatch { border-color: #ef6666; }

    .controls {
      position: absolute;
      bottom: 12px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      gap: 6px;
      pointer-events: auto;
    }

    .controls button {
      font-family: 'Consolas', 'Monaco', monospace;
      padding: 10px 14px;
      font-size: 0.85rem;
      font-weight: 400;
      letter-spacing: 1px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 2px;
      cursor: pointer;
      transition: all 0.2s ease;
      text-transform: uppercase;
      background: transparent;
      color: #999;
      box-shadow: none;
    }

    .controls button:hover:not(:disabled) {
      background: rgba(255, 255, 255, 0.03);
      border-color: rgba(255, 255, 255, 0.2);
      color: #ccc;
    }

    .controls button:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }

    .controls button.active {
      background: rgba(255, 255, 255, 0.05);
      border-color: rgba(255, 255, 255, 0.3);
      color: #fff;
    }

    .controls button.btn-demo {
      background: rgba(6, 182, 212, 0.15);
      border-color: rgba(6, 182, 212, 0.3);
      color: #06b6d4;
    }

    .controls button.btn-demo:hover:not(:disabled) {
      background: rgba(6, 182, 212, 0.25);
      border-color: rgba(6, 182, 212, 0.5);
    }

    .controls button.btn-reset {
      background: rgba(239, 68, 68, 0.1);
      border-color: rgba(239, 68, 68, 0.3);
      color: #ef4444;
    }

    .controls button.btn-reset:hover:not(:disabled) {
      background: rgba(239, 68, 68, 0.2);
      border-color: rgba(239, 68, 68, 0.5);
    }

    .legend {
      position: absolute;
      right: 20px;
      top: 50%;
      transform: translateY(-50%);
      background: rgba(15, 20, 25, 0.85);
      padding: 14px 18px;
      border-radius: 2px;
      border: 1px solid rgba(255, 255, 255, 0.05);
      color: #bbb;
      font-family: 'Consolas', 'Monaco', monospace;
      box-shadow: none;
    }

    .legend h3 {
      margin: 0 0 10px 0;
      font-size: 0.7rem;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      color: #666;
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
      padding-bottom: 6px;
      font-weight: 400;
    }

    .legend-item {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 7px;
      font-size: 0.75rem;
      font-family: 'Consolas', monospace;
    }

    .color-box {
      width: 10px;
      height: 10px;
      border-radius: 1px;
      border: 1px solid rgba(255, 255, 255, 0.15);
    }

    /* Colors match KYBER_COLORS in colors.ts exactly */
    .matrix-a  { background: #c0c0c0; }
    .secret-s  { background: #8b0000; }
    .vector-t  { background: #ffd700; }
    .error-e   { background: #9400d3; }
    .cipher    { background: #50c878; }
    .message   { background: #ffffff; }

    .info-panel {
      position: absolute;
      left: 20px;
      top: 12px;
      background: rgba(15, 20, 25, 0.85);
      padding: 12px 16px;
      border-radius: 2px;
      border: 1px solid rgba(255, 255, 255, 0.05);
      color: #888;
      font-family: 'Consolas', 'Monaco', monospace;
      font-size: 0.7rem;
      box-shadow: none;
    }

    .info-panel p {
      margin: 3px 0;
    }

    .info-panel strong {
      color: #aaa;
    }
    @media (max-width: 960px) {
      .info-panel { top: 105px; left: 8px; }
      .controls { width: calc(100% - 16px); justify-content: center; flex-wrap: wrap; }
      .status-panel { width: min(400px, 90%); min-width: 0; padding: 8px; }
      .legend { right: 8px; padding: 8px; }
    }
  `],
})
export class KyberVisualizationComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('stage') private stageRef!: ElementRef<HTMLElement>;

  private readonly sceneService = inject(SceneService);
  private readonly platform = inject(PLATFORM_ID);
  protected readonly log = inject(LogService);
  private readonly crypto = inject(KyberCryptoService);
  private orchestrator?: KyberOrchestrator;
  private execution?: AnimationTimeline;

  readonly currentState = signal<KyberState>(idleState);
  readonly isRunning = signal(false);
  readonly hasKeys = signal(false);
  readonly hasCipher = signal(false);
  readonly ready = signal(false);
  readonly phaseNames = { idle: 'Inicio', keygen: 'KeyGen', encaps: 'Encaps', decaps: 'Decaps', complete: 'Resultado' };

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platform)) return;
    try {
      const stage = this.stageRef.nativeElement;
      this.sceneService.initialize(this.canvasRef, stage.clientWidth, stage.clientHeight);
    } catch {
      this.currentState.set({ ...idleState, subPhase: 'La escena necesita un navegador con WebGL 2 disponible.' });
      return;
    }
    const orchestrator = new KyberOrchestrator(this.sceneService.getScene(), state => {
      this.currentState.set(state);
      if (state.mismatch) this.log.error(state.subPhase);
      else if (state.progress === 1) this.log.success(state.subPhase);
      else if (state.phase !== 'idle') this.log.info(state.subPhase);
    });
    this.orchestrator = orchestrator;
    this.sceneService.addAnimationCallback((delta, elapsed) => orchestrator.update(delta, elapsed));
    this.ready.set(true);
  }

  @HostListener('window:resize')
  onResize(): void {
    if (this.ready()) {
      const stage = this.stageRef.nativeElement;
      this.sceneService.resize(stage.clientWidth, stage.clientHeight);
    }
  }

  protected clearLogs(): void {
    this.log.clear();
    this.log.info('Log limpiado');
  }

  async run(action: Action): Promise<void> {
    const scene = this.orchestrator;
    if (!scene || this.isRunning()) return;
    if (action === 'encaps' && !this.hasKeys()) return;
    if (action === 'decaps' && !this.hasCipher()) return;
    const time = scene.begin();
    this.execution = time;
    this.isRunning.set(true);
    try {
      if (action === 'keygen' || action === 'demo') {
        this.hasKeys.set(false);
        this.hasCipher.set(false);
        await this.crypto.generateKeys();
        time.check();
        await scene.keyGen(this.crypto.currentState, time);
        time.check();
        this.hasKeys.set(true);
      }
      if (action === 'demo') await time.wait(1000);
      if (action === 'encaps' || action === 'demo') {
        this.hasCipher.set(false);
        await this.crypto.encrypt(Math.round(Math.random()));
        time.check();
        await scene.encaps(this.crypto.currentState, time);
        time.check();
        this.hasCipher.set(true);
      }
      if (action === 'demo') await time.wait(1000);
      if (action === 'decaps' || action === 'demo') {
        const recovered = await this.crypto.decrypt();
        time.check();
        await scene.decaps(this.crypto.currentState.msgBit, recovered, time);
      }
    } catch (error) {
      if (this.execution === time && !(error instanceof AnimationCancelled)) {
        this.reset();
        const message = error instanceof Error ? error.message : 'Error durante la reproducción';
        this.log.error(message);
        this.currentState.set({ ...idleState, subPhase: message });
      }
    } finally {
      if (this.execution === time) {
        this.execution = undefined;
        this.isRunning.set(false);
      }
    }
  }

  reset(): void {
    this.execution = undefined;
    this.orchestrator?.reset();
    if (this.ready()) this.sceneService.resetView();
    this.crypto.reset();
    this.isRunning.set(false);
    this.hasKeys.set(false);
    this.hasCipher.set(false);
    this.log.info('Escena reiniciada');
  }

  ngOnDestroy(): void {
    this.execution = undefined;
    this.orchestrator?.reset();
    if (this.ready()) this.sceneService.dispose();
  }
}
