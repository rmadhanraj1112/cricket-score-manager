import * as THREE from "three";
import { DRS_CONFIG } from "./config";

export class BallManager {
  public mesh: THREE.Group;
  public ballSphere: THREE.Mesh;
  public seamRing: THREE.Mesh;

  constructor() {
    this.mesh = new THREE.Group();

    // 3D Cricket Ball Red Sphere
    const sphereGeo = new THREE.SphereGeometry(DRS_CONFIG.BALL_RADIUS, 32, 32);
    const sphereMat = new THREE.MeshStandardMaterial({
      color: DRS_CONFIG.COLOR_BALL,
      roughness: 0.35,
      metalness: 0.2,
    });
    this.ballSphere = new THREE.Mesh(sphereGeo, sphereMat);
    this.ballSphere.castShadow = true;
    this.ballSphere.receiveShadow = true;
    this.mesh.add(this.ballSphere);

    // White Seam Ring
    const seamGeo = new THREE.TorusGeometry(
      DRS_CONFIG.BALL_RADIUS + 0.001,
      0.002,
      12,
      32,
    );
    const seamMat = new THREE.MeshBasicMaterial({
      color: DRS_CONFIG.COLOR_SEAM,
    });
    this.seamRing = new THREE.Mesh(seamGeo, seamMat);
    this.ballSphere.add(this.seamRing);
  }

  public setPosition(pos: THREE.Vector3) {
    this.mesh.position.copy(pos);
  }

  public spin(delta: number) {
    this.ballSphere.rotation.x += delta * 15;
    this.ballSphere.rotation.y += delta * 20;
  }
}
