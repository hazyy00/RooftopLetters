export type EasingFn = (t: number) => number;

export const easeInQuad: EasingFn = (t) => t * t;
export const easeOutQuad: EasingFn = (t) => t * (2 - t);
export const easeInOutCubic: EasingFn = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOutBack: EasingFn = (t) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

export interface Animation {
  duration: number;
  easing: EasingFn;
  onFrame: (progress: number, ctx: CanvasRenderingContext2D) => void;
  onComplete?: () => void;
}

class AnimationQueue {
  private queue: Animation[] = [];
  private current: Animation | null = null;
  private startTime = 0;
  private _isPlaying = false;

  enqueue(...anims: Animation[]) {
    this.queue.push(...anims);
    if (!this._isPlaying) this.next();
  }

  private next() {
    if (this.queue.length === 0) {
      this.current = null;
      this._isPlaying = false;
      return;
    }
    this.current = this.queue.shift()!;
    this.startTime = performance.now();
    this._isPlaying = true;
  }

  update(ctx: CanvasRenderingContext2D) {
    if (!this.current) return;

    const elapsed = performance.now() - this.startTime;
    const rawProgress = Math.min(1, elapsed / (this.current.duration * 1000));
    const progress = this.current.easing(rawProgress);

    this.current.onFrame(progress, ctx);

    if (rawProgress >= 1) {
      this.current.onComplete?.();
      this.next();
    }
  }

  get isPlaying() {
    return this._isPlaying;
  }

  clear() {
    this.queue = [];
    this.current = null;
    this._isPlaying = false;
  }
}

export const animationQueue = new AnimationQueue();
