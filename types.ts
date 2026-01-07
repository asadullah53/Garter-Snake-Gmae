
export interface Point {
  x: number;
  y: number;
}

export interface Food {
  point: Point;
  typeIndex: number;
}

export enum Direction {
  UP = 'UP',
  DOWN = 'DOWN',
  LEFT = 'LEFT',
  RIGHT = 'RIGHT'
}

export enum GameStatus {
  IDLE = 'IDLE',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  GAMEOVER = 'GAMEOVER'
}

export interface GameState {
  head: Point;
  segments: Point[];
  path: Point[]; 
  food: Food;
  direction: Direction;
  nextDirection: Direction;
  status: GameStatus;
  score: number;
  highScore: number;
  level: number;
  wallHitEnabled: boolean;
  isVoiceEnabled: boolean; // New feature
}
