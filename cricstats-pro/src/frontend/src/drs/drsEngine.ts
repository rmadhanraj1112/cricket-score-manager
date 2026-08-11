import * as THREE from "three";
import { BallManager } from "./ball";
import { CameraController, type CameraPresetKey } from "./camera";
import { DRS_CONFIG } from "./config";
import { type BallDeliveryParams, PhysicsEngine } from "./physics";
export type { BallDeliveryParams };
import { PitchBuilder } from "./pitch";
import { StumpsBuilder } from "./stumps";
import { TrajectoryBuilder } from "./trajectory";

export class DRSEngine {
  public scene: THREE.Scene;
  public renderer: THREE.WebGLRenderer;
  public cameraController: CameraController;
  public pitchBuilder: PitchBuilder;
  public stumpsBuilder: StumpsBuilder;
  public ballManager: BallManager;
  public trajectoryBuilder: TrajectoryBuilder;
  public physicsEngine: PhysicsEngine;

  private animFrameId: number | null = null;
  private isPlaying = true;
  private isPausedAtImpact = false;
  private animSpeed = 1.0;
  private progress = 0.0; // 0.0 to 1.0
  private lastTime: number = performance.now();

  public currentParams: BallDeliveryParams;
  private preCurve: THREE.CatmullRomCurve3 | null = null;
  private postCurve: THREE.CatmullRomCurve3 | null = null;
  private prePoints: THREE.Vector3[] = [];
  private postPoints: THREE.Vector3[] = [];

  private onProgressCallback?: (p: number) => void;
  private onDecisionCallback?: (params: BallDeliveryParams) => void;

  constructor(canvas: HTMLCanvasElement) {
    // 1. Three.js Scene Setup
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a1128); // Stadium dark night background

    // 2. WebGL Renderer with Shadows
    const width = canvas.clientWidth || 800;
    const height = canvas.clientHeight || 450;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance",
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // 3. Camera Controller
    this.cameraController = new CameraController(canvas, width / height);

    // 4. Lighting Setup (Stadium Floodlights + Ambient)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
    this.scene.add(ambientLight);

    const floodLight = new THREE.DirectionalLight(0xffffff, 1.4);
    floodLight.position.set(10, 20, 10);
    floodLight.castShadow = true;
    floodLight.shadow.mapSize.width = 2048;
    floodLight.shadow.mapSize.height = 2048;
    floodLight.shadow.bias = -0.0001;
    this.scene.add(floodLight);

    // 5. Scene Objects
    this.pitchBuilder = new PitchBuilder();
    this.scene.add(this.pitchBuilder.group);

    this.stumpsBuilder = new StumpsBuilder(-DRS_CONFIG.PITCH_LENGTH / 2);
    this.scene.add(this.stumpsBuilder.group);

    this.ballManager = new BallManager();
    this.scene.add(this.ballManager.mesh);

    this.trajectoryBuilder = new TrajectoryBuilder();
    this.scene.add(this.trajectoryBuilder.group);

    this.physicsEngine = new PhysicsEngine();

    // Default Sample Delivery
    this.currentParams = this.getDefaultDelivery("out-plumb");
    this.loadDelivery(this.currentParams);

    // Start Animation Loop
    this.startLoop();
  }

  public getDefaultDelivery(id: string): BallDeliveryParams {
    const halfLen = DRS_CONFIG.PITCH_LENGTH / 2;

    if (id === "notout-pitching-outside-leg") {
      return {
        id,
        speedKmh: 144.2,
        deliveryType: "Right Arm Fast",
        releasePos: new THREE.Vector3(-0.4, 2.1, halfLen - 1.5),
        pitchPos: new THREE.Vector3(0.65, 0.036, -3.0), // Pitching Outside Leg
        impactPos: new THREE.Vector3(0.2, 0.38, -halfLen + 1.2), // Impact In Line
        projectedStumpPos: new THREE.Vector3(0.05, 0.45, -halfLen), // Hitting Leg Stump
        pitchingResult: "Outside Leg",
        impactResult: "In Line",
        finalDecision: "NOT OUT",
        stumpHit: "Leg Stump",
        confidence: 96,
        reason:
          "Ball pitched outside the leg stump line according to Law 36.2.",
      };
    }

    if (id === "notout-inside-edge") {
      return {
        id,
        speedKmh: 138.8,
        deliveryType: "Right Arm Medium Fast",
        releasePos: new THREE.Vector3(-0.3, 2.0, halfLen - 1.5),
        pitchPos: new THREE.Vector3(-0.15, 0.036, -2.5),
        impactPos: new THREE.Vector3(-0.1, 0.4, -halfLen + 1.2),
        projectedStumpPos: new THREE.Vector3(-0.35, 0.5, -halfLen),
        pitchingResult: "In Line",
        impactResult: "In Line",
        finalDecision: "NOT OUT",
        stumpHit: "Miss Wickets",
        confidence: 92,
        reason:
          "UltraEdge confirms clear spike as ball passed the inside edge of the bat.",
      };
    }

    if (id === "inconclusive-low-light") {
      return {
        id,
        speedKmh: 141.0,
        deliveryType: "Left Arm Fast",
        releasePos: new THREE.Vector3(0.5, 2.15, halfLen - 1.5),
        pitchPos: new THREE.Vector3(-0.25, 0.036, -3.2),
        impactPos: new THREE.Vector3(0.45, 0.42, -halfLen + 1.2),
        projectedStumpPos: new THREE.Vector3(0.6, 0.65, -halfLen),
        pitchingResult: "In Line",
        impactResult: "Outside Off",
        finalDecision: "Inconclusive",
        stumpHit: "Miss Wickets",
        confidence: 78,
        reason: "Umpire's Call on impact location outside off stump line.",
      };
    }

    // Default: Out Plumb
    return {
      id: "out-plumb",
      speedKmh: 145.8,
      deliveryType: "Right Arm Fast",
      releasePos: new THREE.Vector3(-0.35, 2.1, halfLen - 1.5),
      pitchPos: new THREE.Vector3(-0.3, 0.036, -3.5),
      impactPos: new THREE.Vector3(-0.05, 0.38, -halfLen + 1.2),
      projectedStumpPos: new THREE.Vector3(0.02, 0.42, -halfLen),
      pitchingResult: "In Line",
      impactResult: "In Line",
      finalDecision: "OUT",
      stumpHit: "Middle Stump",
      confidence: 98,
      reason:
        "Delivery pitched in line, impact in line, and predicted path is hitting Middle Stump.",
    };
  }

  public loadDelivery(params: BallDeliveryParams) {
    this.currentParams = params;
    this.stumpsBuilder.resetLed();

    // Generate CatmullRomCurve3 Trajectory (150+ points)
    const { preCurve, prePoints, postCurve, postPoints } =
      this.physicsEngine.generateTrajectoryCurves(params);

    this.preCurve = preCurve;
    this.prePoints = prePoints;
    this.postCurve = postCurve;
    this.postPoints = postPoints;

    const decisionColor =
      params.finalDecision === "OUT"
        ? DRS_CONFIG.COLOR_PREDICTED_HIT
        : params.finalDecision === "NOT OUT"
          ? DRS_CONFIG.COLOR_PREDICTED_MISS
          : DRS_CONFIG.COLOR_PREDICTED_WARN;

    // Build 3D Tube Meshes along curve
    this.trajectoryBuilder.buildTubes(preCurve, postCurve, decisionColor);

    // Reset ball animation progress
    this.progress = 0;
    this.isPausedAtImpact = false;
    this.isPlaying = true;
  }

  public setSpeed(speed: number) {
    this.animSpeed = speed;
  }

  public setCameraPreset(preset: CameraPresetKey) {
    this.cameraController.setPreset(preset, true);
  }

  public play() {
    this.isPlaying = true;
  }

  public pause() {
    this.isPlaying = false;
  }

  public replay() {
    this.progress = 0;
    this.isPausedAtImpact = false;
    this.stumpsBuilder.resetLed();
    this.isPlaying = true;
  }

  public scrubTo(p: number) {
    this.progress = Math.max(0, Math.min(1, p));
    this.updateBallPosition();
  }

  public setOnProgress(cb: (p: number) => void) {
    this.onProgressCallback = cb;
  }

  public setOnDecision(cb: (params: BallDeliveryParams) => void) {
    this.onDecisionCallback = cb;
  }

  private updateBallPosition() {
    if (!this.preCurve || !this.postCurve) return;

    let currentPos: THREE.Vector3;
    if (this.progress <= 0.6) {
      // Pre-impact trajectory (0.0 to 0.6)
      const t = this.progress / 0.6;
      currentPos = this.preCurve.getPointAt(t);
    } else {
      // Post-impact projected trajectory (0.6 to 1.0)
      const t = (this.progress - 0.6) / 0.4;
      currentPos = this.postCurve.getPointAt(t);
    }

    this.ballManager.setPosition(currentPos);

    // Trigger LED stump flash when reaching target stumps
    if (this.progress >= 0.95) {
      const isHit = this.currentParams.finalDecision === "OUT";
      this.stumpsBuilder.triggerLedFlash(isHit);
    }
  }

  private startLoop() {
    const render = (now: number) => {
      const delta = (now - this.lastTime) / 1000;
      this.lastTime = now;

      if (this.isPlaying && !this.isPausedAtImpact) {
        this.progress += 0.25 * this.animSpeed * delta;

        // Brief pause at pad impact spot (at progress = 0.6)
        if (
          this.progress >= 0.6 &&
          this.progress < 0.62 &&
          !this.isPausedAtImpact
        ) {
          this.isPausedAtImpact = true;
          setTimeout(() => {
            this.isPausedAtImpact = false;
          }, 400);
        }

        if (this.progress >= 1.0) {
          this.progress = 0; // Loop seamlessly
          this.stumpsBuilder.resetLed();
        }

        this.updateBallPosition();
        this.ballManager.spin(delta * this.animSpeed);

        if (this.onProgressCallback) {
          this.onProgressCallback(this.progress);
        }
      }

      // Update Camera Lerp & OrbitControls
      this.cameraController.update(delta);

      // Render Three.js Scene
      this.renderer.render(this.scene, this.cameraController.camera);

      this.animFrameId = requestAnimationFrame(render);
    };

    this.animFrameId = requestAnimationFrame(render);
  }

  public resize(width: number, height: number) {
    this.renderer.setSize(width, height);
    this.cameraController.resize(width / height);
  }

  public destroy() {
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
    }
    this.renderer.dispose();
  }
}
