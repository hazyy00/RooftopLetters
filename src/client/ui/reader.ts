import { fetchRandomMessage } from '../api';
import { getState, transition, onTransition } from '../state';
import { AppState } from '../../shared/types';
import { animationQueue } from '../animation/queue';
import { createDriftInAnimation, createUnfoldAnimation } from '../animation/airplane';
import { hidePaper, showPaper } from '../scene/paper';
import { mapToViewport, getScaleFactor } from './overlay';
import { PAPER_X, PAPER_Y, PAPER_W, PAPER_H } from '../scene/paper';

let readerOverlay: HTMLElement;
let readerText: HTMLElement;
let btnDismiss: HTMLButtonElement;
let scheduleTimer: ReturnType<typeof setTimeout>;

function randomInterval() {
  return (20 + Math.random() * 40) * 1000;
}

function positionReader() {
  const pos = mapToViewport(PAPER_X + 18, PAPER_Y + 4, PAPER_W - 22, PAPER_H - 8);
  const scale = getScaleFactor();

  readerText.style.left = `${pos.left}px`;
  readerText.style.top = `${pos.top}px`;
  readerText.style.width = `${pos.width}px`;
  readerText.style.height = `${pos.height}px`;
  readerText.style.fontSize = `${Math.max(8, 9 * scale)}px`;

  const btnPos = mapToViewport(PAPER_X, PAPER_Y + PAPER_H + 8, PAPER_W, 20);
  btnDismiss.style.left = `${btnPos.left}px`;
  btnDismiss.style.top = `${btnPos.top}px`;
  btnDismiss.style.fontSize = `${Math.max(8, 10 * scale)}px`;
}

function showReaderUI(text: string) {
  positionReader();
  readerText.textContent = text;
  readerOverlay.classList.add('visible');
}

function hideReaderUI() {
  readerOverlay.classList.remove('visible');
}

function scheduleIncoming() {
  clearTimeout(scheduleTimer);
  scheduleTimer = setTimeout(tryFetch, randomInterval());
}

async function tryFetch() {
  if (getState() !== AppState.Idle) {
    scheduleIncoming();
    return;
  }

  const text = await fetchRandomMessage();
  if (!text) {
    scheduleIncoming();
    return;
  }

  transition(AppState.Animating);
  hidePaper();

  animationQueue.enqueue(
    createDriftInAnimation(
      // onLand
      () => {
        animationQueue.enqueue(
          createUnfoldAnimation(),
          {
            duration: 0.1,
            easing: (t: number) => t,
            onFrame() {},
            onComplete() {
              showPaper();
              transition(AppState.Reading);
              showReaderUI(text);
            },
          }
        );
      },
      // onMiss
      () => {
        transition(AppState.Idle);
        showPaper();
        scheduleIncoming();
      }
    )
  );
}

export function initReader() {
  readerOverlay = document.getElementById('reader-overlay') as HTMLElement;
  readerText = document.getElementById('reader-text') as HTMLElement;
  btnDismiss = document.getElementById('btn-dismiss') as HTMLButtonElement;

  btnDismiss.addEventListener('click', () => {
    if (getState() !== AppState.Reading) return;
    hideReaderUI();
    transition(AppState.Idle);
    scheduleIncoming();
  });

  // Reposition on resize
  const canvas = document.getElementById('scene') as HTMLCanvasElement;
  const observer = new ResizeObserver(() => {
    if (getState() === AppState.Reading) positionReader();
  });
  observer.observe(canvas);

  // Start scheduling when idle
  onTransition((from, to) => {
    if (to === AppState.Idle && from !== AppState.Writing) {
      scheduleIncoming();
    }
  });

  // Initial schedule
  scheduleIncoming();
}
