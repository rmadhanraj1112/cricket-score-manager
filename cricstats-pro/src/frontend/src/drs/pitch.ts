import * as THREE from "three";
import { DRS_CONFIG } from "./config";

export class PitchBuilder {
  public group: THREE.Group;

  constructor() {
    this.group = new THREE.Group();
    this.buildGround();
    this.buildPitchMat();
    this.buildCreaseLines();
  }

  private buildGround() {
    // Outer Grass Field (Dark Green / Turf)
    const grassGeo = new THREE.PlaneGeometry(60, 60);
    const grassMat = new THREE.MeshStandardMaterial({
      color: 0x224411,
      roughness: 0.8,
      metalness: 0.1,
    });
    const grass = new THREE.Mesh(grassGeo, grassMat);
    grass.rotation.x = -Math.PI / 2;
    grass.position.y = -0.01;
    grass.receiveShadow = true;
    this.group.add(grass);

    // Subtle grass mowing stripes
    for (let i = -20; i < 20; i += 2) {
      const stripeGeo = new THREE.PlaneGeometry(60, 2);
      const stripeMat = new THREE.MeshStandardMaterial({
        color: i % 4 === 0 ? 0x2d5516 : 0x1f3c0f,
        roughness: 0.9,
      });
      const stripe = new THREE.Mesh(stripeGeo, stripeMat);
      stripe.rotation.x = -Math.PI / 2;
      stripe.position.set(0, -0.005, i);
      stripe.receiveShadow = true;
      this.group.add(stripe);
    }
  }

  private buildPitchMat() {
    // Sandy Khaki Turf Pitch Mat
    const pitchGeo = new THREE.PlaneGeometry(
      DRS_CONFIG.PITCH_WIDTH,
      DRS_CONFIG.PITCH_LENGTH,
    );
    const pitchMat = new THREE.MeshStandardMaterial({
      color: 0xa89f81, // Realistic sandy turf
      roughness: 0.95,
      metalness: 0.05,
    });
    const pitch = new THREE.Mesh(pitchGeo, pitchMat);
    pitch.rotation.x = -Math.PI / 2;
    pitch.position.set(0, 0, 0);
    pitch.receiveShadow = true;
    this.group.add(pitch);
  }

  private buildCreaseLines() {
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const lineWidth = 0.05;
    const halfLength = DRS_CONFIG.PITCH_LENGTH / 2;
    const poppingDist = halfLength - DRS_CONFIG.POPPING_CREASE_DIST;

    // Batter Popping Crease (at z = -poppingDist)
    const popGeo = new THREE.PlaneGeometry(DRS_CONFIG.PITCH_WIDTH, lineWidth);
    const popLine = new THREE.Mesh(popGeo, lineMat);
    popLine.rotation.x = -Math.PI / 2;
    popLine.position.set(0, 0.002, -poppingDist);
    this.group.add(popLine);

    // Bowler Popping Crease (at z = +poppingDist)
    const bowlerPopLine = new THREE.Mesh(popGeo, lineMat);
    bowlerPopLine.rotation.x = -Math.PI / 2;
    bowlerPopLine.position.set(0, 0.002, poppingDist);
    this.group.add(bowlerPopLine);

    // Bowling crease line at stumps (z = -halfLength)
    const stumpLineGeo = new THREE.PlaneGeometry(1.83, lineWidth);
    const stumpLine = new THREE.Mesh(stumpLineGeo, lineMat);
    stumpLine.rotation.x = -Math.PI / 2;
    stumpLine.position.set(0, 0.002, -halfLength);
    this.group.add(stumpLine);
  }
}
