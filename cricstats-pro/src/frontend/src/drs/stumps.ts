import * as THREE from "three";
import { DRS_CONFIG } from "./config";

export class StumpsBuilder {
  public group: THREE.Group;
  public stumpMeshes: THREE.Mesh[] = [];
  public ledMaterials: THREE.MeshStandardMaterial[] = [];

  constructor(targetZ: number = -DRS_CONFIG.PITCH_LENGTH / 2) {
    this.group = new THREE.Group();
    this.buildStumps(targetZ);
  }

  private buildStumps(zPos: number) {
    const woodMat = new THREE.MeshStandardMaterial({
      color: DRS_CONFIG.COLOR_STUMP_WOOD,
      roughness: 0.4,
      metalness: 0.1,
    });

    const stumpGeo = new THREE.CylinderGeometry(
      DRS_CONFIG.STUMP_RADIUS,
      DRS_CONFIG.STUMP_RADIUS,
      DRS_CONFIG.STUMP_HEIGHT,
      16,
    );

    // Stumps positions: Off (-spacing), Middle (0), Leg (+spacing)
    const offsets = [-DRS_CONFIG.STUMP_SPACING, 0, DRS_CONFIG.STUMP_SPACING];

    for (const xOffset of offsets) {
      const stumpMat = woodMat.clone();
      const stump = new THREE.Mesh(stumpGeo, stumpMat);
      stump.position.set(xOffset, DRS_CONFIG.STUMP_HEIGHT / 2, zPos);
      stump.castShadow = true;
      stump.receiveShadow = true;
      this.group.add(stump);
      this.stumpMeshes.push(stump);

      // LED sensor cap top ring
      const ledGeo = new THREE.CylinderGeometry(
        DRS_CONFIG.STUMP_RADIUS + 0.002,
        DRS_CONFIG.STUMP_RADIUS + 0.002,
        0.04,
        16,
      );
      const ledMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0x000000,
        roughness: 0.2,
      });
      const ledCap = new THREE.Mesh(ledGeo, ledMat);
      ledCap.position.set(xOffset, DRS_CONFIG.STUMP_HEIGHT - 0.02, zPos);
      this.group.add(ledCap);
      this.ledMaterials.push(ledMat);
    }

    // 2 Bails on top
    const bailGeo = new THREE.CylinderGeometry(
      0.008,
      0.008,
      DRS_CONFIG.STUMP_SPACING * 1.1,
      12,
    );
    const bail1 = new THREE.Mesh(bailGeo, woodMat);
    bail1.rotation.z = Math.PI / 2;
    bail1.position.set(
      -DRS_CONFIG.STUMP_SPACING / 2,
      DRS_CONFIG.STUMP_HEIGHT + 0.01,
      zPos,
    );
    bail1.castShadow = true;
    this.group.add(bail1);

    const bail2 = new THREE.Mesh(bailGeo, woodMat);
    bail2.rotation.z = Math.PI / 2;
    bail2.position.set(
      DRS_CONFIG.STUMP_SPACING / 2,
      DRS_CONFIG.STUMP_HEIGHT + 0.01,
      zPos,
    );
    bail2.castShadow = true;
    this.group.add(bail2);
  }

  public triggerLedFlash(isHit: boolean) {
    const flashColor = isHit ? 0xef4444 : 0x06b6d4;
    for (const mat of this.ledMaterials) {
      mat.color.setHex(flashColor);
      mat.emissive.setHex(flashColor);
      mat.emissiveIntensity = 2.0;
    }
  }

  public resetLed() {
    for (const mat of this.ledMaterials) {
      mat.color.setHex(0xffffff);
      mat.emissive.setHex(0x000000);
      mat.emissiveIntensity = 0.0;
    }
  }
}
