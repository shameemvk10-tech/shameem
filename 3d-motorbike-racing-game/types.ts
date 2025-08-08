export type GameStatus = 'loading' | 'playing' | 'gameover' | 'error';

export interface GameState {
  speed: number;
  lap: number;
  time: number;
  status: GameStatus;
  message: string;
}

export interface Controls {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
}

export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

export interface TrackSegment {
    width: number;
    length: number;
    position: Vector3;
    rotation: Vector3;
}