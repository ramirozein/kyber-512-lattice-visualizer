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
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { LucideArrowLeft } from '@lucide/angular';
import { PrimaryButton } from '@components/ui/buttons/primary/primary-button';
import { SecondaryButton } from '@components/ui/buttons/secondary/secondary-button';
import { KYBER_COLORS } from './entities/colors';
import {SceneService} from './services/scene.service';
import {createIdleState, KyberOrchestrator, KyberState} from './animations/kyber-orchestrator';
import {LogService} from './services/log.service';
import {KyberCryptoService} from '../../core/services/kyber-crypto.service';

import { AnimationCancelled, AnimationTimeline } from './animations/animation-timeline';
import { injectSitePath, injectTranslator } from '../../core/i18n/locale';

type Action = 'keygen' | 'encaps' | 'decaps' | 'demo';

@Component({
  selector: 'app-kyber-visualization',
  standalone: true,
  host: { class: 'kyber-lab' },
  imports: [DatePipe, LucideArrowLeft, MatProgressBarModule, PrimaryButton, RouterLink, SecondaryButton],
  providers: [SceneService, KyberCryptoService, LogService],
  templateUrl: './kyber-visualization.component.html',
  styleUrls: ['./kyber-visualization.component.scss', './activity-log.scss'],
})
export class KyberVisualizationComponent implements AfterViewInit, OnDestroy {
  protected readonly t = injectTranslator();
  protected readonly link = injectSitePath();
  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('stage') private stageRef!: ElementRef<HTMLElement>;

  private readonly sceneService = inject(SceneService);
  private readonly platform = inject(PLATFORM_ID);
  protected readonly log = inject(LogService);
  private readonly crypto = inject(KyberCryptoService);
  private orchestrator?: KyberOrchestrator;
  private execution?: AnimationTimeline;
  private stageObserver?: ResizeObserver;

  readonly currentState = signal<KyberState>(createIdleState(this.t));
  readonly isRunning = signal(false);
  readonly hasKeys = signal(false);
  readonly hasCipher = signal(false);
  readonly ready = signal(false);
  readonly phaseNames = {
    idle: this.t('Ready', 'Listo'),
    keygen: this.t('Key generation', 'Generación de claves'),
    encaps: this.t('Encryption', 'Cifrado'),
    decaps: this.t('Bit recovery', 'Recuperación del bit'),
    complete: this.t('Result', 'Resultado'),
  };

  protected readonly legend = [
    { symbol: 'A', description: this.t('Public matrix', 'Matriz pública'), color: KYBER_COLORS.MATRIX_A },
    { symbol: 's', description: this.t('Secret vector', 'Vector secreto'), color: KYBER_COLORS.SECRET_S },
    { symbol: 't', description: this.t('Public vector (As + e)', 'Vector público (As + e)'), color: KYBER_COLORS.VECTOR_T },
    { symbol: 'e', description: this.t('CBD error', 'Error con distribución binomial centrada'), color: KYBER_COLORS.ERROR_E },
    { symbol: 'r', description: this.t('Ephemeral vector', 'Vector efímero'), color: KYBER_COLORS.EPHEMERAL_R },
    { symbol: 'c', description: this.t('Ciphertext (u, v)', 'Texto cifrado (u, v)'), color: KYBER_COLORS.CIPHERTEXT },
    { symbol: 'm', description: this.t('Message bit', 'Bit del mensaje'), color: KYBER_COLORS.MESSAGE_M },
  ].map(entry => ({ ...entry, color: '#' + entry.color.getHexString() }));

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platform)) return;
    const stage = this.stageRef.nativeElement;
    try {
      this.sceneService.initialize(this.canvasRef, stage.clientWidth, stage.clientHeight);
    } catch {
      this.currentState.set({ ...createIdleState(this.t), subPhase: this.t('The scene requires a browser with WebGL 2 support.', 'La escena requiere un navegador compatible con WebGL 2.') });
      return;
    }
    const orchestrator = new KyberOrchestrator(this.sceneService.getScene(), state => {
      this.currentState.set(state);
      if (state.mismatch) this.log.error(state.subPhase);
      else if (state.progress === 1) this.log.success(state.subPhase);
      else if (state.phase !== 'idle') this.log.info(state.subPhase);
    }, this.t);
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
    this.log.info(this.t('Activity log cleared', 'Se borró el registro de actividad'));
  }

  protected zoomCamera(event: KeyboardEvent): void {
    if (!this.ready() || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== '+' && event.key !== '=' && event.key !== '-') return;

    event.preventDefault();
    this.sceneService.zoomCamera(event.key !== '-');
  }

  protected zoomCamera(event: KeyboardEvent): void {
    if (!this.ready() || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== '+' && event.key !== '=' && event.key !== '-') return;

    event.preventDefault();
    this.sceneService.zoomCamera(event.key !== '-');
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
        const message = error instanceof Error
          ? this.t(error.message, 'Error al ejecutar la simulación')
          : this.t('Playback error', 'Error al ejecutar la simulación');
        this.log.error(message);
        this.currentState.set({ ...createIdleState(this.t), subPhase: message });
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
    this.log.info(this.t('Scene reset', 'Se reinició la escena'));
  }

  ngOnDestroy(): void {
    this.stageObserver?.disconnect();
    this.execution = undefined;
    this.orchestrator?.reset();
    if (this.ready()) this.sceneService.dispose();
  }
}
