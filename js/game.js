/* "Break it if you can": dot-matrix text that scatters under the cursor and reassembles. */
(function () {
  const canvas = document.getElementById('game');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  const hitsEl = document.getElementById('g-hits');
  const blastEl = document.getElementById('g-blasts');
  let W, H, dots = [], hits = 0, blasts = 0, visible = false;
  const m = { x: -999, y: -999, down: false };

  function build() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const gap = W < 600 ? 7 : 11;
    const off = document.createElement('canvas');
    off.width = Math.floor(W / gap); off.height = Math.floor(H / gap);
    const o = off.getContext('2d');
    const lines = ['AI THAT', 'TALKS'];
    let fs = off.height * 0.36;
    o.font = `900 ${fs}px Archivo, sans-serif`;
    const maxW = Math.max(...lines.map(l => o.measureText(l).width));
    if (maxW > off.width * 0.86) { fs *= off.width * 0.86 / maxW; o.font = `900 ${fs}px Archivo, sans-serif`; }
    o.fillStyle = '#fff'; o.textAlign = 'center'; o.textBaseline = 'middle';
    o.fillText(lines[0], off.width / 2, off.height * 0.36);
    o.fillText(lines[1], off.width / 2, off.height * 0.72);
    const d = o.getImageData(0, 0, off.width, off.height).data;
    dots = [];
    for (let y = 0; y < off.height; y++) for (let x = 0; x < off.width; x++) {
      if (d[(y * off.width + x) * 4 + 3] > 128) {
        const hx = x * gap + gap / 2, hy = y * gap + gap / 2;
        dots.push({ hx, hy, x: hx, y: hy, vx: 0, vy: 0, r: gap * 0.36, out: false });
      }
    }
  }

  function blast(x, y) {
    blasts++; blastEl.textContent = blasts;
    for (const p of dots) {
      const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy) || 1;
      if (d < 260) { const f = (260 - d) / 260 * 28; p.vx += dx / d * f + (Math.random() - .5) * 6; p.vy += dy / d * f + (Math.random() - .5) * 6; }
    }
  }

  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    ctx.fillStyle = 'rgba(6,6,7,0.35)';
    ctx.fillRect(0, 0, W, H);
    for (const p of dots) {
      const dx = p.x - m.x, dy = p.y - m.y, d2 = dx * dx + dy * dy;
      if (d2 < 7000) { const d = Math.sqrt(d2) || 1, f = (7000 - d2) / 7000 * 3.2; p.vx += dx / d * f; p.vy += dy / d * f; }
      p.vx += (p.hx - p.x) * 0.035; p.vy += (p.hy - p.y) * 0.035;
      p.vx *= 0.86; p.vy *= 0.86;
      p.x += p.vx; p.y += p.vy;
      const away = Math.abs(p.x - p.hx) + Math.abs(p.y - p.hy);
      if (!p.out && away > 14) { p.out = true; hits++; }
      else if (p.out && away < 2) p.out = false;
      const heat = Math.min(1, away / 60);
      ctx.fillStyle = heat > .05 ? `rgb(255,${Math.round(230 - heat * 150)},${Math.round(220 - heat * 190)})` : '#e9ebf2';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
    }
    hitsEl.textContent = hits;
  }

  canvas.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; });
  canvas.addEventListener('pointerleave', () => { m.x = m.y = -999; });
  canvas.addEventListener('pointerdown', e => { const r = canvas.getBoundingClientRect(); blast(e.clientX - r.left, e.clientY - r.top); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
  let rt, gw = innerWidth; window.addEventListener('resize', () => { if (innerWidth === gw) return; gw = innerWidth; clearTimeout(rt); rt = setTimeout(build, 200); });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { build(); requestAnimationFrame(frame); });
})();
