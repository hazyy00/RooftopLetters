import { AppState } from '../shared/types';

type Listener = (from: AppState, to: AppState) => void;

const validTransitions: Record<AppState, AppState[]> = {
  [AppState.Idle]: [AppState.Writing, AppState.Animating],
  [AppState.Writing]: [AppState.Animating, AppState.Idle],
  [AppState.Animating]: [AppState.Idle, AppState.Reading],
  [AppState.Reading]: [AppState.Idle],
};

let current = AppState.Idle;
const listeners: Listener[] = [];

export function getState(): AppState {
  return current;
}

export function transition(to: AppState): boolean {
  if (current === to) return false;
  if (!validTransitions[current].includes(to)) {
    console.warn(`Invalid transition: ${current} → ${to}`);
    return false;
  }
  const from = current;
  current = to;
  for (const fn of listeners) fn(from, to);
  return true;
}

export function onTransition(fn: Listener) {
  listeners.push(fn);
}
