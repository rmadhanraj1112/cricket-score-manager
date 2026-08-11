import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { DRS_CONFIG } from "./config";

export type CameraPresetKey = "bowler" | "stump" | "side" | "top" | "orbit";

export class CameraController {
  public camera: THREE.PerspectiveCamera;
  public controls: OrbitControls;
  private targetPos: THREE.Vector3;
  private targetLookAt: THREE.Vector3;
  private isLerping = false;

  constructor(domElement: HTMLCanvasElement, aspect: number) {
    this.camera = new THREE.PerspectiveCamera(50, aspect, 0.1, 100);
    this.controls = new OrbitControls(this.camera, domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;

    this.targetPos = new THREE.Vector3();
    this.targetLookAt = new THREE.Vector3();

    // Default to Bowler view
    this.setPreset("bowler", false);
  }

  public setPreset(preset: CameraPresetKey, smooth = true) {
    const config = DRS_CONFIG.CAMERAS[preset];
    if (!config) return;

    const [px, py, pz] = config.pos;
    const [tx, ty, tz] = config.target;

    this.targetPos.set(px, py, pz);
    this.targetLookAt.set(tx, ty, tz);

    if (preset === "orbit") {
      this.controls.enabled = true;
    } else {
      this.controls.enabled = false;
    }

    if (!smooth) {
      this.camera.position.copy(this.targetPos);
      this.controls.target.copy(this.targetLookAt);
      this.controls.update();
      this.isLerping = false;
    } else {
      this.isLerping = true;
    }
  }

  public update(delta: number) {
    if (this.isLerping) {
      this.camera.position.lerp(this.targetPos, delta * 4);
      this.controls.target.lerp(this.targetLookAt, delta * 4);
      this.controls.update();

      if (this.camera.position.distanceTo(this.targetPos) < 0.05) {
        this.isLerping = false;
      }
    } else if (this.controls.enabled) {
      this.controls.update();
    }
  }

  public resize(aspect: number) {
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
  }
}
