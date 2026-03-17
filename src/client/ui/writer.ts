import { hitTest, hidePaper, showPaper, PAPER_X, PAPER_Y, PAPER_W, PAPER_H } from '../scene/paper';
import { clientToNative, mapToViewport, getScaleFactor } from './overlay';
import { getState, transition } from '../state';
import { AppState } from '../../shared/types';
import { sendMessage } from '../api';
import { animationQueue } from '../animation/queue';
import { createFoldAnimation, createFlyAwayAnimation } from '../animation/airplane';
import { createCrumpleAnimation, createTossAnimation } from '../animation/crumple';
import { registerLayer } from '../scene/renderer';
import { setStatus } from './status';

let textarea: HTMLTextAreaElement;
let buttonsDiv: HTMLElement;
let btnRelease: HTMLButtonElement;
let btnLetgo: HTMLButtonElement;
let canvas: HTMLCanvasElement;

function positionOverlays() {
  const pos = mapToViewport(PAPER_X + 18, PAPER_Y + 4, PAPER_W - 22, PAPER_H - 8);
  const scale = getScaleFactor();

  textarea.style.left = `${pos.left}px`;
  textarea.style.top = `${pos.top}px`;
  textarea.style.width = `${pos.width}px`;
  textarea.style.height = `${pos.height}px`;
  textarea.style.fontSize = `${Math.max(8, 10 * scale)}px`;

  const btnPos = mapToViewport(PAPER_X + PAPER_W + 10, PAPER_Y, 0, 0);
  buttonsDiv.style.left = `${btnPos.left}px`;
  buttonsDiv.style.top = `${btnPos.top}px`;
  buttonsDiv.style.transform = 'none';
  buttonsDiv.style.width = 'auto';
}

function showWriterUI() {
  positionOverlays();
  textarea.classList.add('visible');
  buttonsDiv.classList.add('visible');
  textarea.value = '';
  textarea.focus();
}

function hideWriterUI() {
  textarea.classList.remove('visible');
  buttonsDiv.classList.remove('visible');
}

async function handleRelease() {
  const text = textarea.value.trim();
  if (text.length < 5) {
    setStatus('Write at least 5 characters...');
    return;
  }
  if (text.length > 500) {
    setStatus('Message too long (max 500)');
    return;
  }

  hideWriterUI();
  hidePaper();
  transition(AppState.Animating);

  const result = await sendMessage(text);

  animationQueue.enqueue(
    createFoldAnimation(),
    createFlyAwayAnimation(() => {
      if (!result.ok) {
        setStatus(result.error || 'Could not send.');
      } else {
        setStatus('Released into the night...');
      }
      transition(AppState.Idle);
      setTimeout(() => showPaper(), 2000);
    })
  );
}

function handleLetGo() {
  hideWriterUI();
  hidePaper();
  transition(AppState.Animating);

  animationQueue.enqueue(
    createCrumpleAnimation(),
    createTossAnimation(() => {
      transition(AppState.Idle);
      setTimeout(() => showPaper(), 2000);
    })
  );
}

export function initWriter() {
  canvas = document.getElementById('scene') as HTMLCanvasElement;
  textarea = document.getElementById('writer-textarea') as HTMLTextAreaElement;
  buttonsDiv = document.getElementById('writer-buttons') as HTMLElement;
  btnRelease = document.getElementById('btn-release') as HTMLButtonElement;
  btnLetgo = document.getElementById('btn-letgo') as HTMLButtonElement;

  // Register animation layer to draw above scene
  registerLayer(5, (ctx) => {
    animationQueue.update(ctx);
  });

  canvas.addEventListener('click', (e) => {
    if (getState() !== AppState.Idle) return;
    const { x, y } = clientToNative(e.clientX, e.clientY);
    if (hitTest(x, y)) {
      transition(AppState.Writing);
      showWriterUI();
    }
  });

  btnRelease.addEventListener('click', handleRelease);
  btnLetgo.addEventListener('click', handleLetGo);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && getState() === AppState.Writing) {
      handleLetGo();
    }
  });

  // Reposition on resize
  const observer = new ResizeObserver(() => {
    if (getState() === AppState.Writing) positionOverlays();
  });
  observer.observe(canvas);
}
