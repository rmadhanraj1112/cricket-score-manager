// ─── DRS Ball Tracking Configuration ──────────────────────────────────────────

export const DRS_CONFIG = {
  // Pitch dimensions (in meters)
  PITCH_LENGTH: 20.12, // 22 yards
  PITCH_WIDTH: 3.05, // 10 feet
  POPPING_CREASE_DIST: 1.22, // 4 feet from stumps

  // Stump dimensions
  STUMP_HEIGHT: 0.711, // 28 inches
  STUMP_RADIUS: 0.019, // 1.5 inches diameter
  STUMP_SPACING: 0.114, // 4.5 inches center-to-center

  // Ball dimensions & physics
  BALL_RADIUS: 0.036, // ~72mm diameter
  GRAVITY: -9.81,
  BOUNCE_COEFF: 0.65,
  AIR_RESISTANCE: 0.05,

  // Colors (TV DRS Hawk-Eye style)
  COLOR_CYAN: 0x06b6d4, // Actual trajectory
  COLOR_PREDICTED_HIT: 0xef4444, // Predicted hitting stumps
  COLOR_PREDICTED_MISS: 0x10b981, // Predicted missing stumps
  COLOR_PREDICTED_WARN: 0xf59e0b, // Inconclusive / Umpire's Call
  COLOR_STUMP_WOOD: 0xf59e0b,
  COLOR_BALL: 0xdc2626,
  COLOR_SEAM: 0xffffff,

  // Camera Presets
  CAMERAS: {
    bowler: { pos: [0, 2.2, 12], target: [0, 0.5, -9] },
    stump: { pos: [0, 0.9, -10.5], target: [0, 0.6, -7] },
    side: { pos: [9, 1.8, -4], target: [0, 0.6, -6] },
    top: { pos: [0, 14, -5], target: [0, 0, -5] },
    orbit: { pos: [5, 4, 3], target: [0, 0.6, -7] },
  },
};
