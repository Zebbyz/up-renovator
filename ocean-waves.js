(function () {
  if (customElements.get('ocean-waves')) return;

  class OceanWaves extends HTMLElement {
    connectedCallback() {
      if (this._init) return;
      this._init = true;
      this.style.display = 'block';
      this.style.width = '100%';
      this.style.height = '100%';
      this.style.overflow = 'hidden';
      this.style.pointerEvents = 'none';
      const canvas = document.createElement('canvas');
      canvas.style.cssText = 'width:100%;height:100%;display:block;';
      this.appendChild(canvas);
      this._canvas = canvas;
      this._ctx = canvas.getContext('2d');
      this._t = Math.random() * 100;
      this._last = performance.now();
      this._ro = new ResizeObserver(() => this._resize());
      this._ro.observe(this);
      this._resize();
      this._reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (this._reduce) { this._draw(); return; }
      const loop = (now) => {
        this._raf = requestAnimationFrame(loop);
        const dt = Math.min(50, now - this._last);
        this._last = now;
        if (this.getAttribute('motion') !== 'off') {
          this._t += dt * 0.00022 * this._num('speed', 1);
          this._draw();
        }
      };
      this._raf = requestAnimationFrame(loop);
    }
    disconnectedCallback() {
      if (this._raf) cancelAnimationFrame(this._raf);
      if (this._ro) this._ro.disconnect();
      if (this._canvas) this._canvas.remove();
      this._init = false;
    }
    _num(name, d) {
      const v = parseFloat(this.getAttribute(name));
      return isNaN(v) ? d : v;
    }
    _resize() {
      const r = this.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      this._w = Math.max(1, r.width);
      this._h = Math.max(1, r.height);
      this._canvas.width = this._w * dpr;
      this._canvas.height = this._h * dpr;
      this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this._draw();
    }
    _draw() {
      const ctx = this._ctx;
      if (!ctx) return;
      const w = this._w, h = this._h, t = this._t;
      const lines = Math.max(1, Math.round(this._num('lines', 7)));
      const amp = this._num('amp', 24);
      const top = this._num('top', 0.42);
      const bottom = this._num('bottom', 0.94);
      const alpha = this._num('alpha', 0.5);
      const weight = this._num('weight', 1);
      const rgb = this.getAttribute('color') || '75,224,203';
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < lines; i++) {
        const f = lines === 1 ? 0 : i / (lines - 1);
        const baseY = h * (top + (bottom - top) * f);
        const a = alpha * (1 - f * 0.72);
        const ph = i * 1.7;
        const grad = ctx.createLinearGradient(0, 0, w, 0);
        grad.addColorStop(0, 'rgba(' + rgb + ',0)');
        grad.addColorStop(0.18, 'rgba(' + rgb + ',' + (a * 0.7).toFixed(3) + ')');
        grad.addColorStop(0.55, 'rgba(' + rgb + ',' + a.toFixed(3) + ')');
        grad.addColorStop(0.85, 'rgba(' + rgb + ',' + (a * 0.5).toFixed(3) + ')');
        grad.addColorStop(1, 'rgba(' + rgb + ',0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = weight * (1.8 - f * 1.2);
        if (f < 0.4) { ctx.shadowColor = 'rgba(' + rgb + ',' + Math.min(1, a * 1.2).toFixed(3) + ')'; ctx.shadowBlur = 16 * weight; } else { ctx.shadowBlur = 0; }
        ctx.beginPath();
        const step = Math.max(3, w / 240);
        for (let x = 0; x <= w + step; x += step) {
          const k = x / w;
          const y = baseY
            + amp * (1 - f * 0.45) * Math.sin(k * 6.1 + t * (1 + f * 0.6) + ph)
            + amp * 0.5 * Math.sin(k * 13.7 - t * 1.4 + ph * 2.3)
            + amp * 0.22 * Math.sin(k * 27.3 + t * 2.1 + ph * 4.1);
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }
  }
  customElements.define('ocean-waves', OceanWaves);
})();
