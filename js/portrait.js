/* Particle portrait: a contrast-enhanced photo sampled into dots that assemble,
   react to the cursor and dissolve on scroll. Typed arrays + "sleep when still":
   once every dot has settled and nothing changes, no frames are drawn. */
(function () {
  const canvas = document.getElementById('portrait');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const DPR = Math.min(window.devicePixelRatio || 1, 1.75);
  const LEVELS = 12;
  let W = 0, H = 0, img = null, N = 0;
  let TX, TY, X, Y, VX, VY, S, L, DX, DY;      // particle fields
  let order = null, levelStart = null;         // particles sorted by brightness level
  const mouse = { x: -9999, y: -9999 };
  let dissolve = 0, assembled = false, assembleT = 0, visible = true, awake = true;

  window.Portrait = {
    assemble() { assembled = true; awake = true; },
    setDissolve(v) { if (Math.abs(v - dissolve) > 1e-4) { dissolve = v; awake = true; } }
  };

  function build() {
    if (!img) return;
    W = canvas.clientWidth; H = canvas.clientHeight;
    if (!W || !H) return;
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    const mobile = W < 700;
    let targetH = H * (mobile ? 0.78 : 0.97);
    let drawW = img.width * targetH / img.height;
    if (drawW > W * 0.98) { drawW = W * 0.98; targetH = img.height * drawW / img.width; }
    const ox = (W - drawW) / 2, oy = H * (mobile ? 0.07 : 0.015);

    const step = mobile ? 3 : Math.max(3, Math.round(drawW / 185));
    const cols = Math.floor(drawW / step), rows = Math.floor(targetH / step);
    const off = document.createElement('canvas');
    off.width = cols; off.height = rows;
    const o = off.getContext('2d', { willReadFrequently: true });
    o.drawImage(img, 0, 0, cols, rows);
    const d = o.getImageData(0, 0, cols, rows).data;

    const hist = new Uint32Array(256); let fg = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 90) { hist[d[i]]++; fg++; }
    const pct = q => { let acc = 0; for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= fg * q) return v / 255; } return 1; };
    const lo = pct(.02), hi = pct(.995), span = Math.max(.05, hi - lo);

    const tmp = [];
    for (let y = 0; y < rows; y++) {
      const fy = y / rows, fade = fy < .5 ? 1 : Math.max(0, 1 - (fy - .5) / .5 * .85);
      for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 4;
        if (d[i + 3] < 90) continue;
        const b = Math.min(1, Math.max(0, (d[i] / 255 - lo) / span));
        if (b < .05) continue;
        const lvl = Math.min(LEVELS - 1, Math.floor(Math.pow(b, 1.1) * fade * LEVELS));
        if (lvl < 1) continue;
        tmp.push(ox + x * step + (Math.random() - .5) * step * .15, oy + y * step + (Math.random() - .5) * step * .15, Math.max(1, step * (.38 + b * .6)), lvl);
      }
    }
    const prevN = N, pX = X, pY = Y;
    N = tmp.length / 4;
    TX = new Float32Array(N); TY = new Float32Array(N); X = new Float32Array(N); Y = new Float32Array(N);
    VX = new Float32Array(N); VY = new Float32Array(N); S = new Float32Array(N); L = new Uint8Array(N);
    DX = new Float32Array(N); DY = new Float32Array(N);
    const counts = new Uint32Array(LEVELS);
    for (let i = 0; i < N; i++) {
      TX[i] = tmp[i * 4]; TY[i] = tmp[i * 4 + 1]; S[i] = tmp[i * 4 + 2]; L[i] = tmp[i * 4 + 3];
      X[i] = i < prevN ? pX[i] : W / 2 + (Math.random() - .5) * 30;
      Y[i] = i < prevN ? pY[i] : H / 2 + (Math.random() - .5) * 30;
      DX[i] = Math.random() - .5; DY[i] = -Math.random() * 1.4 - .2;
      counts[L[i]]++;
    }
    levelStart = new Uint32Array(LEVELS + 1);
    for (let l = 0; l < LEVELS; l++) levelStart[l + 1] = levelStart[l] + counts[l];
    const fill = levelStart.slice(0, LEVELS);
    order = new Uint32Array(N);
    for (let i = 0; i < N; i++) order[fill[L[i]]++] = i;
    awake = true;
  }

  const colors = [];
  for (let l = 0; l < LEVELS; l++) {
    const q = l / (LEVELS - 1);
    colors.push([Math.round(170 + q * 85), Math.round(175 + q * 80), Math.round(190 + q * 65), .1 + .9 * q]);
  }

  function frame() {
    requestAnimationFrame(frame);
    if (!visible || !N || !awake) return;
    if (assembled) assembleT = Math.min(1, assembleT + .012);
    const k = .02 + assembleT * .07, ds = dissolve * dissolve;
    const sw = ds * W * .9, sh = ds * H * .9, mx0 = mouse.x, my0 = mouse.y;
    let maxV = 0;
    for (let i = 0; i < N; i++) {
      let ax = (TX[i] + DX[i] * sw - X[i]) * k, ay = (TY[i] + DY[i] * sh - Y[i]) * k;
      const mx = X[i] - mx0, my = Y[i] - my0, d2 = mx * mx + my * my;
      if (d2 < 9000) { const f = (9000 - d2) / 9000 * 4, dd = Math.sqrt(d2) || 1; ax += mx / dd * f; ay += my / dd * f; }
      const vx = (VX[i] + ax) * .8, vy = (VY[i] + ay) * .8;
      VX[i] = vx; VY[i] = vy; X[i] += vx; Y[i] += vy;
      const v = vx * vx + vy * vy; if (v > maxV) maxV = v;
    }
    ctx.clearRect(0, 0, W, H);
    const base = (assembled ? .3 + assembleT * .7 : .15) * (1 - ds * .9);
    for (let l = 1; l < LEVELS; l++) {
      const a = levelStart[l], b = levelStart[l + 1];
      if (a === b) continue;
      const c = colors[l];
      ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${c[3] * base})`;
      for (let j = a; j < b; j++) { const i = order[j]; ctx.fillRect(X[i], Y[i], S[i], S[i]); }
    }
    // sleep once everything has settled
    if (maxV < .0004 && (!assembled || assembleT >= 1)) awake = false;
  }

  const im = new Image();
  im.decoding = 'async';
  im.onload = () => { img = im; build(); };
  im.src = 'assets/portrait-fx.png';

  let rt, lastW = 0, lastH = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      // ignore mobile URL-bar height jitter
      if (Math.abs(canvas.clientWidth - lastW) < 2 && Math.abs(canvas.clientHeight - lastH) < 120) return;
      lastW = canvas.clientWidth; lastH = canvas.clientHeight; build();
    }, 180);
  });
  window.addEventListener('pointermove', e => {
    if (!visible) return;
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; awake = true;
  }, { passive: true });
  document.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; awake = true; });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) awake = true; }).observe(canvas);
  requestAnimationFrame(frame);
})();
