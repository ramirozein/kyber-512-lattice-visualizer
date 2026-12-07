import { Injectable, ElementRef, NgZone } from '@angular/core';
import { LabelLayout } from '../entities/label-sprite';
import { KYBER_COLORS } from '../entities/colors';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

@Injectable({
  providedIn: 'root',
})
export class SceneService {
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private controls!: OrbitControls;
  private readonly labels = new LabelLayout();
  private readonly viewport = new THREE.Vector2();
  private animationId: number | null = null;
  private visibilityObserver?: IntersectionObserver;
  private isVisible = true;
  private animationCallbacks: ((delta: number, elapsed: number) => void)[] = [];

  constructor(private ngZone: NgZone) {}

  initialize(canvas: ElementRef<HTMLCanvasElement>, width: number, height: number): void {
    this.scene = new THREE.Scene();
    this.scene.background = KYBER_COLORS.BACKGROUND_DARK;
    const grid = new THREE.GridHelper(400, 20, 0x547096, 0x314562);
    grid.position.y = -24;
    this.scene.add(grid);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 2000);

    this.renderer = new THREE.WebGLRenderer({
      canvas: canvas.nativeElement,
      antialias: true,
      alpha: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height, false);
    this.renderer.transmissionResolutionScale = 0.5;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.minDistance = 50;
    this.controls.maxDistance = 800;
    this.controls.listenToKeyEvents(canvas.nativeElement);

    this.resetView();
    this.setupLighting();
    this.visibilityObserver = new IntersectionObserver(([entry]) => {
      this.isVisible = entry.isIntersecting;
    });
    this.visibilityObserver.observe(canvas.nativeElement);
    this.startAnimationLoop();
  }

  zoomCamera(closer: boolean): void {
    const scale = 0.9;
    if (closer) this.controls.dollyIn(scale);
    else this.controls.dollyOut(scale);
  }

  resetView(): void {
    const target = new THREE.Vector3(-5, 48, 12);
    const distance = this.fitDistance(this.camera.aspect);
    this.controls.maxDistance = Math.max(800, distance * 1.5);
    this.controls.target.copy(target);
    this.camera.position.set(0.28, 0.85, 1).normalize().multiplyScalar(distance).add(target);
    this.controls.update();
  }

  private fitDistance(aspect: number): number {
    return Math.max(420, 490 / aspect);
  }

  private setupLighting(): void {
    const ambientLight = new THREE.HemisphereLight(0xf4f4f4, 0x6f6f6f, 1.45);
    this.scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 2.2);
    mainLight.position.set(100, 200, 100);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.set(1024, 1024);
    Object.assign(mainLight.shadow.camera, { left: -220, right: 220, top: 220, bottom: -220 });
    mainLight.shadow.camera.updateProjectionMatrix();
    this.scene.add(mainLight);

    const rimLight = new THREE.PointLight(0x3c8eff, 0.5, 500);
    rimLight.position.set(-100, 100, -100);
    this.scene.add(rimLight);

    const fillLight = new THREE.PointLight(0xc6c6c6, 0.3, 400);
    fillLight.position.set(100, 50, -200);
    this.scene.add(fillLight);
  }

  private startAnimationLoop(): void {
    this.ngZone.runOutsideAngular(() => {
      let previous: number | undefined;
      let elapsed = 0;
      const animate = (now: number) => {
        this.animationId = requestAnimationFrame(animate);

        const delta = previous === undefined ? 0 : (now - previous) / 1000;
        previous = now;
        elapsed += delta;

        this.animationCallbacks.forEach((cb) => cb(delta, elapsed));
        // Keep playback and its text status advancing while skipping offscreen WebGL work.
        if (!this.isVisible) return;
        this.controls.update();
        this.renderer.getSize(this.viewport);
        this.labels.update(this.scene, this.camera, this.viewport.x, this.viewport.y);
        this.renderer.render(this.scene, this.camera);
      };
      this.animationId = requestAnimationFrame(animate);
    });
  }

  addAnimationCallback(callback: (delta: number, elapsed: number) => void): void {
    this.animationCallbacks.push(callback);
  }

  removeAnimationCallback(callback: (delta: number, elapsed: number) => void): void {
    const index = this.animationCallbacks.indexOf(callback);
    if (index > -1) {
      this.animationCallbacks.splice(index, 1);
    }
  }

  addToScene(object: THREE.Object3D): void {
    this.scene.add(object);
  }

  removeFromScene(object: THREE.Object3D): void {
    this.scene.remove(object);
  }

  getScene(): THREE.Scene {
    return this.scene;
  }

  getCamera(): THREE.PerspectiveCamera {
    return this.camera;
  }

  resize(width: number, height: number): void {
    const previousFit = this.fitDistance(this.camera.aspect);
    this.camera.aspect = width / height;
    const nextFit = this.fitDistance(this.camera.aspect);
    this.controls.maxDistance = Math.max(800, nextFit * 1.5);
    // Keep the user's view direction and zoom relative to the fitted view.
    this.camera.position.sub(this.controls.target)
      .multiplyScalar(nextFit / previousFit)
      .add(this.controls.target);
    this.controls.update();
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  setCameraPosition(x: number, y: number, z: number): void {
    this.camera.position.set(x, y, z);
  }

  setCameraTarget(x: number, y: number, z: number): void {
    this.controls.target.set(x, y, z);
    this.controls.update();
  }

  dispose(): void {
    this.visibilityObserver?.disconnect();
    this.visibilityObserver = undefined;
    this.isVisible = true;
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
    this.animationCallbacks = [];
    this.scene.traverse(child => {
      if (child instanceof THREE.DirectionalLight) child.dispose();
      if (child instanceof THREE.GridHelper) child.dispose();
    });
    this.controls.dispose();
    this.renderer.dispose();
  }
}
