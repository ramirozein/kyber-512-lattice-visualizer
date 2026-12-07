import {Injectable, ElementRef} from '@angular/core';
import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';

export interface SceneConfiguration {
  backgroundColor?: number;
  fogDensity?: number;
  enableShadows?: boolean;
  antialias?: boolean;
  toneMappingExposure?: number;
}

export interface CameraConfiguration {
  /** Vertical field of view in degrees. */
  fov?: number;
  near?: number;
  far?: number;
  position?: THREE.Vector3;
  target?: THREE.Vector3;
}

export interface LightingConfiguration {
  ambientIntensity?: number;
  ambientColor?: number;
  enableDirectional?: boolean;
  directionalIntensity?: number;
  directionalColor?: number;
}

export interface ControlConfiguration {
  enableDamping?: boolean;
  /** Only applies when damping is enabled. */
  dampingFactor?: number;
  minDistance?: number;
  maxDistance?: number;
  /** Maximum polar angle in radians. */
  maxPolarAngle?: number;
  autoRotate?: boolean;
  autoRotateSpeed?: number;
}

export interface GridConfiguration {
  size?: number;
  divisions?: number;
  colorCenterLine?: number;
  colorGrid?: number;
  enableGroundPlane?: boolean;
}

const DEFAULT_CONFIG = {
  BACKGROUND_COLOR: 0x020617,
  FOG_DENSITY: 0.015,

  CAMERA_FOV: 40,
  CAMERA_NEAR: 0.1,
  CAMERA_FAR: 1000,
  CAMERA_POSITION: new THREE.Vector3(0, 30, 55),
  CAMERA_TARGET: new THREE.Vector3(0, 0, 0),

  AMBIENT_INTENSITY: 0.4,
  AMBIENT_COLOR: 0xffffff,
  MAIN_LIGHT_COLOR: 0x22d3ee,
  MAIN_LIGHT_INTENSITY: 1.0,
  FILL_LIGHT_COLOR: 0xd946ef,
  FILL_LIGHT_INTENSITY: 0.4,
  RIM_LIGHT_COLOR: 0x6366f1,
  RIM_LIGHT_INTENSITY: 0.3,

  GRID_SIZE: 100,
  GRID_DIVISIONS: 50,
  GRID_COLOR_CENTER: 0x1e293b,
  GRID_COLOR_GRID: 0x0f172a,

  DAMPING_FACTOR: 0.05,
  MIN_DISTANCE: 20,
  MAX_DISTANCE: 100,
  MAX_POLAR_ANGLE: Math.PI / 2 - 0.1,
  AUTO_ROTATE_SPEED: 0.5,

  PIXEL_RATIO_LIMIT: 2,
  TONE_MAPPING_EXPOSURE: 1.2,
  SHADOW_MAP_SIZE: 2048,
} as const;

@Injectable({
  providedIn: 'root',
})
export class ThreeVisualizationService {

  private scene!: THREE.Scene;

  private camera!: THREE.PerspectiveCamera;

  private renderer!: THREE.WebGLRenderer;

  private controls!: OrbitControls;

  private animationFrameId: number | null = null;

  private isInitialized = false;

  private config: Required<SceneConfiguration> = {
    backgroundColor: DEFAULT_CONFIG.BACKGROUND_COLOR,
    fogDensity: DEFAULT_CONFIG.FOG_DENSITY,
    enableShadows: true,
    antialias: true,
    toneMappingExposure: DEFAULT_CONFIG.TONE_MAPPING_EXPOSURE,
  };

  constructor() {
  }

  public initialize(
    container: ElementRef<HTMLDivElement>,
    sceneConfig?: SceneConfiguration,
    cameraConfig?: CameraConfiguration,
    lightingConfig?: LightingConfiguration,
    controlConfig?: ControlConfiguration,
    gridConfig?: GridConfiguration
  ): void {
    if (this.isInitialized) {
      console.warn('[ThreeVisualizationService] Already initialized. Call dispose() first to reinitialize.');
      return;
    }

    this.config = {...this.config, ...sceneConfig};

    this.initScene();
    this.initCamera(cameraConfig);
    this.initRenderer(container);
    this.initControls(controlConfig);
    this.initLighting(lightingConfig);
    this.initGrid(gridConfig);

    this.isInitialized = true;
    this.startAnimation();

    window.addEventListener('resize', () => this.onWindowResize());

    console.log('[ThreeVisualizationService] Initialized successfully');
  }

  public dispose(): void {
    if (!this.isInitialized) return;

    console.log('[ThreeVisualizationService] Disposing resources...');

    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    this.controls?.dispose();

    this.renderer?.dispose();

    this.scene?.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry?.dispose();
        if (Array.isArray(object.material)) {
          object.material.forEach((mat) => mat.dispose());
        } else {
          object.material?.dispose();
        }
      }
    });

    window.removeEventListener('resize', () => this.onWindowResize());

    this.isInitialized = false;
    console.log('[ThreeVisualizationService] Disposed successfully');
  }

  public getScene(): THREE.Scene {
    return this.scene;
  }

  public getCamera(): THREE.PerspectiveCamera {
    return this.camera;
  }

  public getRenderer(): THREE.WebGLRenderer {
    return this.renderer;
  }

  public getControls(): OrbitControls {
    return this.controls;
  }

  public isReady(): boolean {
    return this.isInitialized;
  }

  public addObject(object: THREE.Object3D): void {
    if (!this.isInitialized) {
      console.warn('[ThreeVisualizationService] Cannot add object: not initialized');
      return;
    }
    this.scene.add(object);
  }

  public removeObject(object: THREE.Object3D): void {
    if (!this.isInitialized) return;
    this.scene.remove(object);
  }

  /** Clears the objects while preserving lights and permanent scene helpers. */
  public clearScene(): void {
    if (!this.isInitialized) return;

    const objectsToRemove: THREE.Object3D[] = [];
    this.scene.traverse((object) => {
      if (
        object !== this.scene &&
        !(object instanceof THREE.Light) &&
        !(object instanceof THREE.GridHelper) &&
        !(object.userData['isPermanent'])
      ) {
        objectsToRemove.push(object);
      }
    });

    objectsToRemove.forEach((obj) => this.scene.remove(obj));
  }

  public setCameraPosition(position: THREE.Vector3): void {
    if (!this.isInitialized) return;
    this.camera.position.copy(position);
  }

  public setCameraTarget(target: THREE.Vector3): void {
    if (!this.isInitialized) return;
    this.controls.target.copy(target);
    this.controls.update();
  }

  private initScene(): void {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(this.config.backgroundColor);
    this.scene.fog = new THREE.FogExp2(
      this.config.backgroundColor,
      this.config.fogDensity
    );
  }

  private initCamera(config?: CameraConfiguration): void {
    const fov = config?.fov ?? DEFAULT_CONFIG.CAMERA_FOV;
    const near = config?.near ?? DEFAULT_CONFIG.CAMERA_NEAR;
    const far = config?.far ?? DEFAULT_CONFIG.CAMERA_FAR;
    const aspect = window.innerWidth / window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(fov, aspect, near, far);

    const position = config?.position ?? DEFAULT_CONFIG.CAMERA_POSITION;
    this.camera.position.copy(position);

    if (config?.target) {
      this.camera.lookAt(config.target);
    }

    this.updateCameraPosition();
  }

  private initRenderer(container: ElementRef<HTMLDivElement>): void {
    this.renderer = new THREE.WebGLRenderer({
      antialias: this.config.antialias,
      alpha: true,
    });

    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, DEFAULT_CONFIG.PIXEL_RATIO_LIMIT)
    );

    if (this.config.enableShadows) {
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = this.config.toneMappingExposure;

    container.nativeElement.appendChild(this.renderer.domElement);
  }

  private initControls(config?: ControlConfiguration): void {
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);

    this.controls.enableDamping = config?.enableDamping ?? true;
    this.controls.dampingFactor = config?.dampingFactor ?? DEFAULT_CONFIG.DAMPING_FACTOR;
    this.controls.maxPolarAngle = config?.maxPolarAngle ?? DEFAULT_CONFIG.MAX_POLAR_ANGLE;
    this.controls.minDistance = config?.minDistance ?? DEFAULT_CONFIG.MIN_DISTANCE;
    this.controls.maxDistance = config?.maxDistance ?? DEFAULT_CONFIG.MAX_DISTANCE;
    this.controls.autoRotate = config?.autoRotate ?? false;
    this.controls.autoRotateSpeed = config?.autoRotateSpeed ?? DEFAULT_CONFIG.AUTO_ROTATE_SPEED;
  }

  private initLighting(config?: LightingConfiguration): void {
    const ambientIntensity = config?.ambientIntensity ?? DEFAULT_CONFIG.AMBIENT_INTENSITY;
    const ambientColor = config?.ambientColor ?? DEFAULT_CONFIG.AMBIENT_COLOR;
    const ambientLight = new THREE.AmbientLight(ambientColor, ambientIntensity);
    ambientLight.userData['isPermanent'] = true;
    this.scene.add(ambientLight);

    if (config?.enableDirectional !== false) {
      const mainIntensity = config?.directionalIntensity ?? DEFAULT_CONFIG.MAIN_LIGHT_INTENSITY;
      const mainColor = config?.directionalColor ?? DEFAULT_CONFIG.MAIN_LIGHT_COLOR;
      const dirLight = new THREE.DirectionalLight(mainColor, mainIntensity);
      dirLight.position.set(15, 30, 15);
      dirLight.castShadow = this.config.enableShadows;

      if (this.config.enableShadows) {
        dirLight.shadow.mapSize.width = DEFAULT_CONFIG.SHADOW_MAP_SIZE;
        dirLight.shadow.mapSize.height = DEFAULT_CONFIG.SHADOW_MAP_SIZE;
        dirLight.shadow.camera.near = 0.5;
        dirLight.shadow.camera.far = 100;
        dirLight.shadow.camera.left = -30;
        dirLight.shadow.camera.right = 30;
        dirLight.shadow.camera.top = 30;
        dirLight.shadow.camera.bottom = -30;
      }

      dirLight.userData['isPermanent'] = true;
      this.scene.add(dirLight);

      const fillLight = new THREE.DirectionalLight(
        DEFAULT_CONFIG.FILL_LIGHT_COLOR,
        DEFAULT_CONFIG.FILL_LIGHT_INTENSITY
      );
      fillLight.position.set(-15, 10, -15);
      fillLight.userData['isPermanent'] = true;
      this.scene.add(fillLight);

      const rimLight = new THREE.DirectionalLight(
        DEFAULT_CONFIG.RIM_LIGHT_COLOR,
        DEFAULT_CONFIG.RIM_LIGHT_INTENSITY
      );
      rimLight.position.set(0, 5, -20);
      rimLight.userData['isPermanent'] = true;
      this.scene.add(rimLight);
    }
  }

  private initGrid(config?: GridConfiguration): void {
    const size = config?.size ?? DEFAULT_CONFIG.GRID_SIZE;
    const divisions = config?.divisions ?? DEFAULT_CONFIG.GRID_DIVISIONS;
    const colorCenter = config?.colorCenterLine ?? DEFAULT_CONFIG.GRID_COLOR_CENTER;
    const colorGrid = config?.colorGrid ?? DEFAULT_CONFIG.GRID_COLOR_GRID;

    // Keep the grid hidden for a minimal scene.
    if (config?.enableGroundPlane !== false && this.config.enableShadows) {
      const planeGeometry = new THREE.PlaneGeometry(300, 300);
      const planeMaterial = new THREE.ShadowMaterial({opacity: 0.4});
      const plane = new THREE.Mesh(planeGeometry, planeMaterial);
      plane.rotation.x = -Math.PI / 2;
      plane.position.y = -0.01;
      plane.receiveShadow = true;
      plane.userData['isPermanent'] = true;
      this.scene.add(plane);
    }
  }

  private startAnimation(): void {
    const animate = () => {
      this.animationFrameId = requestAnimationFrame(animate);

      this.controls.update();

      this.renderer.render(this.scene, this.camera);
    };

    animate();
  }

  /** Moves the camera back and up in portrait view to keep objects in frame. */
  private updateCameraPosition(): void {
    const aspect = window.innerWidth / window.innerHeight;
    const baseZ = DEFAULT_CONFIG.CAMERA_POSITION.z;
    const baseY = DEFAULT_CONFIG.CAMERA_POSITION.y;

    if (aspect < 1.0) {
      this.camera.position.set(
        0,
        baseY + (1 / aspect) * 15,
        baseZ / (aspect * 0.7)
      );
    } else {
      this.camera.position.set(0, baseY, baseZ);
    }
  }

  private onWindowResize(): void {
    if (!this.isInitialized) return;

    const aspect = window.innerWidth / window.innerHeight;

    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(window.innerWidth, window.innerHeight);

    this.updateCameraPosition();
  }
}
