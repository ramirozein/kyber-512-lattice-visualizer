import {
  Component,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnDestroy,
  signal,
  inject,
  PLATFORM_ID,
} from '@angular/core';
import { DatePipe, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { LucideArrowLeft } from '@lucide/angular';
import { KYBER_COLORS } from './entities/colors';
import {SceneService} from './services/scene.service';
import {idleState, KyberOrchestrator, KyberState} from './animations/kyber-orchestrator';
import {LogService} from '../services/log.service';
import {KyberCryptoService} from '../core/services/kyber-crypto.service';

import { AnimationCancelled, AnimationTimeline } from './animations/animation-timeline';

type Action = 'keygen' | 'encaps' | 'decaps' | 'demo';

@Component({
  selector: 'app-kyber-visualization',
  standalone: true,
  host: { class: 'kyber-lab' },
  imports: [DatePipe, LucideArrowLeft, MatButtonModule, MatProgressBarModule, RouterLink],
  providers: [SceneService, KyberCryptoService, LogService],
  templateUrl: './kyber-visualization.component.html',
  styleUrls: ['./kyber-visualization.component.scss', './activity-log.scss'],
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
  private stageObserver?: ResizeObserver;

  readonly currentState = signal<KyberState>(idleState);
  readonly isRunning = signal(false);
  readonly hasKeys = signal(false);
  readonly hasCipher = signal(false);
  readonly ready = signal(false);
  readonly phaseNames = { idle: 'Inicio', keygen: 'KeyGen', encaps: 'Encaps', decaps: 'Decaps', complete: 'Resultado' };

  protected readonly legend = [
    { symbol: 'A', description: 'Matriz pública', color: KYBER_COLORS.MATRIX_A },
    { symbol: 's', description: 'Vector secreto', color: KYBER_COLORS.SECRET_S },
    { symbol: 't', description: 'Vector público (As + e)', color: KYBER_COLORS.VECTOR_T },
    { symbol: 'e', description: 'Error CBD', color: KYBER_COLORS.ERROR_E },
    { symbol: 'r', description: 'Vector efímero', color: KYBER_COLORS.EPHEMERAL_R },
    { symbol: 'c', description: 'Cifrado (u, v)', color: KYBER_COLORS.CIPHERTEXT },
    { symbol: 'm', description: 'Bit del mensaje', color: KYBER_COLORS.MESSAGE_M },
  ].map(entry => ({ ...entry, color: '#' + entry.color.getHexString() }));

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platform)) return;
    const stage = this.stageRef.nativeElement;
    try {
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
    this.stageObserver = new ResizeObserver(() => {
      const { clientWidth, clientHeight } = stage;
      if (clientWidth > 0 && clientHeight > 0) {
        this.sceneService.resize(clientWidth, clientHeight);
      }
    });
    this.stageObserver.observe(stage);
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
    this.stageObserver?.disconnect();
    this.execution = undefined;
    this.orchestrator?.reset();
    if (this.ready()) this.sceneService.dispose();
  }
}
