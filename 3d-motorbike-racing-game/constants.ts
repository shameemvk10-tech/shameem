import { Vector3, TrackSegment } from './types';

// Declare type for CANNON object from CDN
declare var CANNON: any;

export const BIKE_SETTINGS = {
  chassisMass: 150,
  wheelRadius: 0.4,
  maxForce: 1500,
  steerValue: 0.5,
  wheelOptions: [
    // Front wheel
    {
      chassisConnectionPointLocal: new CANNON.Vec3(0, 0.3, 1),
      isFrontWheel: true,
      axleLocal: new CANNON.Vec3(1, 0, 0),
      wheelDirectionLocal: new CANNON.Vec3(0, -1, 0),
      radius: 0.4,
      suspensionStiffness: 40,
      suspensionRestLength: 0.5,
      frictionSlip: 5,
      dampingRelaxation: 2.3,
      dampingCompression: 4.4,
      maxSuspensionForce: 100000,
      maxSuspensionTravel: 0.3,
      customSlidingRotationalSpeed: -30,
      useCustomSlidingRotationalSpeed: true,
    },
    // Rear wheel
    {
      chassisConnectionPointLocal: new CANNON.Vec3(0, 0.3, -1),
      isFrontWheel: false,
      axleLocal: new CANNON.Vec3(1, 0, 0),
      wheelDirectionLocal: new CANNON.Vec3(0, -1, 0),
      radius: 0.4,
      suspensionStiffness: 40,
      suspensionRestLength: 0.5,
      frictionSlip: 5,
      dampingRelaxation: 2.3,
      dampingCompression: 4.4,
      maxSuspensionForce: 100000,
      maxSuspensionTravel: 0.3,
      customSlidingRotationalSpeed: -30,
      useCustomSlidingRotationalSpeed: true,
    },
  ],
};

export const OBSTACLE_POSITIONS: Vector3[] = [
    { x: 5, y: 1, z: 20 },
    { x: -5, y: 1, z: 25 },
    { x: 0, y: 1, z: 40 },
    { x: 25, y: 1, z: 80 },
    { x: -18, y: 1, z: 120 },
    { x: -35, y: 1, z: 150 },
    { x: -45, y: 1, z: 120 },
    { x: -30, y: 1, z: 80 },
    { x: -20, y: 1, z: 40 },
];

export const TRACK_SEGMENTS: TrackSegment[] = [
    // Start straight
    { width: 12, length: 110, position: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0 } },
    // First curve
    { width: 12, length: 50, position: { x: 28, y: 0, z: 55 }, rotation: { x: 0, y: -Math.PI / 4, z: 0 } },
    { width: 12, length: 50, position: { x: 55, y: 0, z: 82 }, rotation: { x: 0, y: -Math.PI / 2, z: 0 } },
    // Ramp
    { width: 12, length: 30, position: { x: 55, y: 2, z: 122 }, rotation: { x: Math.PI / 16, y: -Math.PI / 2, z: 0 } },
    { width: 12, length: 20, position: { x: 55, y: 5.8, z: 138 }, rotation: { x: 0, y: -Math.PI / 2, z: 0 } },
    { width: 12, length: 30, position: { x: 55, y: 2, z: 154 }, rotation: { x: -Math.PI / 16, y: -Math.PI / 2, z: 0 } },
    // Back straight
    { width: 12, length: 50, position: { x: 55, y: 0, z: 190 }, rotation: { x: 0, y: -Math.PI / 2, z: 0 } },
    // Second curve
    { width: 12, length: 50, position: { x: 28, y: 0, z: 217 }, rotation: { x: 0, y: -Math.PI * 3 / 4, z: 0 } },
    { width: 12, length: 110, position: { x: 0, y: 0, z: 244 }, rotation: { x: 0, y: -Math.PI, z: 0 } },
    // Third curve
    { width: 12, length: 50, position: { x: -28, y: 0, z: 217 }, rotation: { x: 0, y: -Math.PI * 5 / 4, z: 0 } },
    { width: 12, length: 50, position: { x: -55, y: 0, z: 190 }, rotation: { x: 0, y: -Math.PI * 6 / 4, z: 0 } },
    // S-curve and small ramp
    { width: 12, length: 40, position: { x: -55, y: 0, z: 150 }, rotation: { x: 0, y: -Math.PI * 6 / 4, z: 0 } },
    { width: 12, length: 30, position: { x: -45, y: 1, z: 125 }, rotation: { x: -Math.PI / 20, y: -Math.PI * 5 / 4, z: 0 } },
    { width: 12, length: 30, position: { x: -25, y: 1, z: 105 }, rotation: { x: Math.PI / 20, y: -Math.PI * 7 / 4, z: 0 } },
    // Final curve
    { width: 12, length: 50, position: { x: -28, y: 0, z: 55 }, rotation: { x: 0, y: -Math.PI * 7 / 4, z: 0 } },
];