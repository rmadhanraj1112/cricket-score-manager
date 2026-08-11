import * as THREE from "three";
import { DRS_CONFIG } from "./config";

export class TrajectoryBuilder {
  public group: THREE.Group;
  private preMesh: THREE.Mesh | null = null;
  private postMesh: THREE.Mesh | null = null;

  constructor() {
    this.group = new THREE.Group();
  }

  public buildTubes(
    preCurve: THREE.CatmullRomCurve3,
    postCurve: THREE.CatmullRomCurve3,
    decisionColor: number,
  ) {
    // Clear old meshes
    this.clear();

    // Pre-Impact Actual Path Tube (Glowing Cyan)
    const preGeo = new THREE.TubeGeometry(preCurve, 90, 0.02, 12, false);
    const preMat = new THREE.MeshStandardMaterial({
      color: DRS_CONFIG.COLOR_CYAN,
      emissive: DRS_CONFIG.COLOR_CYAN,
      emissiveIntensity: 0.6,
      transparent: true,
      opacity: 0.85,
      roughness: 0.2,
    });
    this.preMesh = new THREE.Mesh(preGeo, preMat);
    this.group.add(this.preMesh);

    // Post-Impact Predicted Path Tube (Glowing Red/Green)
    const postGeo = new THREE.TubeGeometry(postCurve, 60, 0.025, 12, false);
    const postMat = new THREE.MeshStandardMaterial({
      color: decisionColor,
      emissive: decisionColor,
      emissiveIntensity: 0.8,
      transparent: true,
      opacity: 0.9,
      roughness: 0.2,
    });
    this.postMesh = new THREE.Mesh(postGeo, postMat);
    this.group.add(this.postMesh);
  }

  public clear() {
    if (this.preMesh) {
      this.group.remove(this.preMesh);
      this.preMesh.geometry.dispose();
      this.preMesh = null;
    }
    if (this.postMesh) {
      this.group.remove(this.postMesh);
      this.postMesh.geometry.dispose();
      this.postMesh = null;
    }
  }
}
