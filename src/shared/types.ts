export interface Message {
  id: number;
  text: string;
  created_at: number;
  flagged: number;
}

export enum AppState {
  Idle = 'idle',
  Writing = 'writing',
  Animating = 'animating',
  Reading = 'reading',
}
