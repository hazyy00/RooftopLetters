let el: HTMLElement;
let hideTimer: ReturnType<typeof setTimeout>;

export function initStatus() {
  el = document.getElementById('status-text') as HTMLElement;
}

export function setStatus(text: string, durationMs = 3000) {
  clearTimeout(hideTimer);
  el.textContent = text;
  el.classList.add('visible');
  hideTimer = setTimeout(() => {
    el.classList.remove('visible');
  }, durationMs);
}
