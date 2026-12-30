const CONFETTI_COLORS = [
  '#ff6fa5',
  '#ff9f5a',
  '#ffd44c',
  '#57d996',
  '#5ab3ff',
  '#a678ff',
  '#ff85d0',
  '#ffffff',
];

export class Celebrator {
  constructor(canvas, bannerEl, emojiEl, titleEl, subtitleEl) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.bannerEl = bannerEl;
    this.emojiEl = emojiEl;
    this.titleEl = titleEl;
    this.subtitleEl = subtitleEl;

    this.particles = [];
    this.running = false;
    this.rafId = null;
    this.bannerTimer = null;
    this.lastTime = 0;
  }

  prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, parent.clientWidth);
    const height = Math.max(1, parent.clientHeight);
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.width = width;
    this.height = height;
  }

  show({ isAllComplete = false } = {}) {
    const emoji = isAllComplete ? '🏆' : '🎉';
    const title = isAllComplete ? 'Đỉnh quá Mango!' : 'Tuyệt vời Mango!';
    const subtitle = isAllComplete
      ? 'Đã Pop hết cả hai mặt! Bấm Chơi lại nhé!'
      : 'Đã Pop hết mặt này! Lật mặt để chơi tiếp nhé!';

    this.emojiEl.textContent = emoji;
    this.titleEl.textContent = title;
    this.subtitleEl.textContent = subtitle;
    this.bannerEl.hidden = false;

    clearTimeout(this.bannerTimer);
    this.bannerTimer = setTimeout(() => {
      if (!isAllComplete) {
        this.bannerEl.hidden = true;
      }
    }, isAllComplete ? 6000 : 3800);

    if (this.prefersReducedMotion()) {
      return;
    }

    this.launchConfetti(isAllComplete ? 260 : 150);
  }

  hide() {
    clearTimeout(this.bannerTimer);
    this.bannerEl.hidden = true;
    this.particles = [];
    this.running = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.resize();
    this.ctx.clearRect(0, 0, this.width || 0, this.height || 0);
  }

  launchConfetti(count) {
    this.resize();
    const w = this.width || 600;
    const h = this.height || 400;

    for (let i = 0; i < count; i++) {
      const spreadX = (Math.random() - 0.5) * w * 0.72;
      const fromLeft = i % 2 === 0;
      const startX = w * 0.5 + spreadX * 0.55 + (fromLeft ? -w * 0.08 : w * 0.08);
      const startY = h + 10 + Math.random() * 24;
      const speedY = -(360 + Math.random() * 340);
      const speedX = (Math.random() - 0.5) * 320;
      const size = 6 + Math.random() * 8;
      const shapes = ['rect', 'circle', 'strip'];

      this.particles.push({
        x: startX,
        y: startY,
        vx: speedX,
        vy: speedY,
        size,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 12,
        life: 0,
        maxLife: 2.3 + Math.random() * 0.7,
        wobble: Math.random() * Math.PI * 2,
      });
    }

    if (!this.running) {
      this.running = true;
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame((now) => this.tick(now));
    }
  }

  tick(now) {
    if (!this.running) return;
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    const w = this.width || 600;
    const h = this.height || 400;
    this.ctx.clearRect(0, 0, w, h);

    const alive = [];
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) continue;

      p.vy += 430 * dt;
      p.vx *= 0.992;
      p.wobble += dt * 6;
      p.x += (p.vx + Math.sin(p.wobble) * 28) * dt;
      p.y += p.vy * dt;
      p.rotation += p.rotSpeed * dt;

      const fade = p.life > p.maxLife * 0.72
        ? Math.max(0, 1 - (p.life - p.maxLife * 0.72) / (p.maxLife * 0.28))
        : 1;

      this.ctx.save();
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate(p.rotation);
      this.ctx.globalAlpha = fade;
      this.ctx.fillStyle = p.color;

      if (p.shape === 'circle') {
        this.ctx.beginPath();
        this.ctx.arc(0, 0, p.size * 0.48, 0, Math.PI * 2);
        this.ctx.fill();
      } else if (p.shape === 'strip') {
        this.ctx.fillRect(-p.size * 0.75, -p.size * 0.22, p.size * 1.5, p.size * 0.44);
      } else {
        this.ctx.fillRect(-p.size * 0.5, -p.size * 0.35, p.size, p.size * 0.7);
      }

      this.ctx.restore();
      alive.push(p);
    }

    this.particles = alive;
    if (this.particles.length > 0) {
      this.rafId = requestAnimationFrame((t) => this.tick(t));
    } else {
      this.running = false;
      this.rafId = null;
      this.ctx.clearRect(0, 0, w, h);
    }
  }
}
