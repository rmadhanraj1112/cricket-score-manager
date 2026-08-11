import * as THREE from "three";
import { DRS_CONFIG } from "./config";

export interface BallDeliveryParams {
  id: string;
  speedKmh: number;
  deliveryType: string;
  releasePos: THREE.Vector3;
  pitchPos: THREE.Vector3;
  impactPos: THREE.Vector3;
  projectedStumpPos: THREE.Vector3;
  pitchingResult: "In Line" | "Outside Off" | "Outside Leg";
  impactResult: "In Line" | "Outside Off" | "Outside Leg";
  finalDecision: "OUT" | "NOT OUT" | "Inconclusive";
  stumpHit: "Off Stump" | "Middle Stump" | "Leg Stump" | "Miss Wickets";
  confidence: number;
  reason: string;
}

export class PhysicsEngine {
  /**
   * Generates 150+ trajectory points using CatmullRomCurve3 interpolation
   */
  public generateTrajectoryCurves(params: BallDeliveryParams) {
    const { releasePos, pitchPos, impactPos, projectedStumpPos } = params;

    // Create control points for Phase 1 & 2 (Pre-Impact Actual Path)
    // High arc apex point between release and pitch
    const arcApex = new THREE.Vector3(
      (releasePos.x + pitchPos.x) / 2,
      Math.max(releasePos.y, pitchPos.y) + 0.35,
      (releasePos.z + pitchPos.z) / 2,
    );

    // Pre-impact control points
    const preControlPoints = [releasePos, arcApex, pitchPos, impactPos];
    const preCurve = new THREE.CatmullRomCurve3(
      preControlPoints,
      false,
      "catmullrom",
      0.5,
    );
    const prePoints = preCurve.getPoints(90);

    // Post-impact control points (Predicted Path straight to stumps)
    const postControlPoints = [impactPos, projectedStumpPos];
    const postCurve = new THREE.CatmullRomCurve3(
      postControlPoints,
      false,
      "catmullrom",
      0.2,
    );
    const postPoints = postCurve.getPoints(60);

    return {
      preCurve,
      prePoints,
      postCurve,
      postPoints,
      totalPoints: [...prePoints, ...postPoints],
    };
  }

  /**
   * Check intersection with stumps
   */
  public checkStumpHit(projectedPos: THREE.Vector3) {
    const stumpWidth =
      DRS_CONFIG.STUMP_SPACING * 2 + DRS_CONFIG.STUMP_RADIUS * 2;
    const isHittingHeight =
      projectedPos.y >= 0 && projectedPos.y <= DRS_CONFIG.STUMP_HEIGHT + 0.05;
    const isHittingWidth =
      Math.abs(projectedPos.x) <= stumpWidth / 2 + DRS_CONFIG.BALL_RADIUS;

    return isHittingHeight && isHittingWidth;
  }
}
