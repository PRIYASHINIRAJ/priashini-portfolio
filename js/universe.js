/* "The Tech Universe": skill tiles orbit Priashini's photo, light ribbons swirl,
   and each category lights up in turn as you scroll through the pinned scene.
   Performance: transforms/opacity only on tiles, no CSS filters, glow drawn
   with a few wide low-alpha strokes instead of shadowBlur. */
(function () {
  const sec = document.getElementById('skills');
  if (!sec) return;
  const orbit = document.getElementById('uniOrbit');
  const catsEl = document.getElementById('uniCats');
  const canvas = document.getElementById('uni-canvas');
  const ctx = canvas.getContext('2d');
  const DPR = Math.min(window.devicePixelRatio || 1, 1.5);

  const CATS = [
    { name: 'AI & LLM', desc: 'LLM apps, agents and MCP tools on Claude, Gemini, OpenAI and Groq, voice agents on LiveKit, plus classic ML and computer vision.',
      items: [['anthropic', 'Claude'], ['googlegemini', 'Gemini'], [null, 'OpenAI', 'AI'], [null, 'Groq', 'GQ'], ['livekit', 'LiveKit'], ['langchain', 'LangChain'], ['scikitlearn', 'scikit-learn'], ['opencv', 'OpenCV'], ['mediapipe', 'MediaPipe']] },
    { name: 'Languages', desc: 'Python for AI and backends, Go in production at Telekom Malaysia, TypeScript and JavaScript on the web.',
      items: [['python', 'Python'], ['go', 'Go'], ['typescript', 'TypeScript'], ['javascript', 'JavaScript']] },
    { name: 'Backend & Web', desc: 'GraphQL and REST APIs, FastAPI and Flask services, and Next.js, React and Angular frontends.',
      items: [['graphql', 'GraphQL'], ['fastapi', 'FastAPI'], ['flask', 'Flask'], ['nodedotjs', 'Node.js'], ['nextdotjs', 'Next.js'], ['react', 'React'], ['angular', 'Angular'], ['threedotjs', 'Three.js'], ['tailwindcss', 'Tailwind']] },
    { name: 'Data & IoT', desc: 'Postgres and Supabase with row-level security, time-series with InfluxDB, MQTT and Node-RED for IoT, and n8n automations.',
      items: [['postgresql', 'Postgres'], ['supabase', 'Supabase'], ['mysql', 'MySQL'], ['mongodb', 'MongoDB'], ['influxdb', 'InfluxDB'], ['mqtt', 'MQTT'], ['nodered', 'Node-RED'], ['n8n', 'n8n']] },
    { name: 'DevOps & QA', desc: 'Docker, CI/CD on GitHub, Vercel and Render deploys, Ubuntu servers, and Grafana dashboards.',
      items: [['docker', 'Docker'], ['git', 'Git'], ['github', 'GitHub'], ['vercel', 'Vercel'], ['render', 'Render'], ['ubuntu', 'Ubuntu'], ['grafana', 'Grafana']] },
    { name: 'Design', desc: 'Google-certified UX: research, wireframes and high-fidelity Figma prototypes, plus conversation design for voice agents.',
      items: [['figma', 'Figma'], [null, 'UX Research', 'UX'], [null, 'Prototyping', '✦']] }
  ];

  const tiles = [];
  CATS.forEach((c, ci) => {
    const li = document.createElement('div');
    li.className = 'uni-cat'; li.textContent = c.name; catsEl.appendChild(li); c.el = li;
    c.items.forEach(([slug, label, txt]) => {
      const t = document.createElement('div');
      t.className = 'uni-tile';
      t.innerHTML = (slug ? `<img src="assets/icons/${slug}.svg" alt="" width="36" height="36" decoding="async">` : `<span class="tx">${txt}</span>`) + `<small>${label}</small>`;
      orbit.appendChild(t);
      tiles.push({ el: t, cat: ci, z: -1 });
    });
  });
  const desc = document.createElement('p'); desc.className = 'uni-desc'; catsEl.appendChild(desc);

  const RINGS = [{ r: .30, tilt: -.16, sp: .00016 }, { r: .40, tilt: .10, sp: -.00011 }, { r: .50, tilt: -.05, sp: .00008 }];
  tiles.forEach((t, i) => { t.ring = i % 3; });
  RINGS.forEach((R, ri) => {
    const mine = tiles.filter(t => t.ring === ri);
    mine.forEach((t, k) => { t.a0 = (k / mine.length) * Math.PI * 2 + ri * .7; });
  });

  let W = 0, H = 0, visible = false, active = -1;
  let stars = new Float32Array(0), starCount = 0;
  function resize() {
    if (canvas.clientWidth === W && Math.abs(canvas.clientHeight - H) < 2) return;
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    starCount = Math.min(260, Math.round(W * H / 9000));
    stars = new Float32Array(starCount * 5);
    for (let i = 0; i < starCount; i++) {
      stars.set([Math.random() * W, Math.random() * H, Math.random() * 1.6 + .4, Math.random() * 6.28, Math.random() * .25 + .05], i * 5);
    }
  }

  function progress() {
    const r = sec.getBoundingClientRect();
    return Math.min(1, Math.max(0, -r.top / (r.height - (canvas.clientHeight || innerHeight))));
  }

  // one ribbon = trail split into a few chunks, each stroked twice (glow + core)
  const CHUNKS = 6, PER = 10;
  function ribbon(t, cx, cy, R, ph, speed, rgb) {
    const head = t * speed + ph;
    const tilt = -.22 + .1 * Math.sin(ph);
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    for (let c = 0; c < CHUNKS; c++) {
      const f = (c + 1) / CHUNKS;
      ctx.beginPath();
      for (let k = 0; k <= PER; k++) {
        const a = head - ((CHUNKS - c) * PER - k) * 0.035;
        const r = R * (1 + .18 * Math.sin(a * 2.3 + ph));
        const x = Math.cos(a) * r, y = Math.sin(a) * r * .34;
        const px = cx + x * ct - y * st, py = cy + x * st + y * ct;
        k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.strokeStyle = `rgba(${rgb},${.08 * f})`; ctx.lineWidth = 14 * f; ctx.stroke();
      ctx.strokeStyle = `rgba(255,${200 + 40 * f},${150 + 80 * f},${.85 * f})`; ctx.lineWidth = 1 + 2.6 * f; ctx.stroke();
    }
  }

  function frame(t) {
    requestAnimationFrame(frame);
    if (!visible) return;
    const p = progress();
    const intro = Math.min(1, p / .12);
    const ease = 1 - Math.pow(1 - intro, 3);
    const mobile = W < 700;
    const cx = W / 2, cy = H * (mobile ? .52 : .56);
    const base = mobile ? W * .95 : Math.min(W, H * 1.9);
    const ryF = mobile ? .95 : .3;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = 'rgb(255,214,170)';
    for (let i = 0; i < starCount; i++) {
      const o = i * 5;
      stars[o + 1] -= stars[o + 4];
      if (stars[o + 1] < 0) { stars[o + 1] = H; stars[o] = Math.random() * W; }
      ctx.globalAlpha = .2 + .55 * Math.abs(Math.sin(t * .001 + stars[o + 3]));
      ctx.fillRect(stars[o], stars[o + 1], stars[o + 2], stars[o + 2]);
    }
    ctx.globalAlpha = ease;
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ribbon(t, cx, cy, base * .34, 0, .0011, '255,110,40');
    ribbon(t, cx, cy + 20, base * .44, 2.1, -.0008, '255,140,60');
    ribbon(t, cx, cy - 30, base * .26, 4.2, .0014, '255,80,30');
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;

    const ai = Math.min(CATS.length - 1, Math.floor(Math.max(0, (p - .1) / .86) * CATS.length));
    if (ai !== active) {
      active = ai;
      CATS.forEach((c, i) => c.el.classList.toggle('on', i === ai));
      desc.textContent = CATS[ai].desc;
      tiles.forEach(tl => tl.el.classList.toggle('hot', tl.cat === ai));
    }

    const spin = p * Math.PI * 1.2;
    for (let i = 0; i < tiles.length; i++) {
      const tl = tiles[i], R = RINGS[tl.ring];
      const a = tl.a0 + t * R.sp + spin * (tl.ring === 1 ? -1 : 1);
      const rx = base * R.r * (.4 + .6 * ease), ry = rx * ryF;
      const x0 = Math.cos(a) * rx, y0 = Math.sin(a) * ry;
      const x = cx + x0 * Math.cos(R.tilt) - y0 * Math.sin(R.tilt);
      const y = cy + x0 * Math.sin(R.tilt) + y0 * Math.cos(R.tilt) - (mobile ? 0 : H * .08);
      const depth = (Math.sin(a) + 1) / 2;
      const hot = tl.cat === active;
      const sc = (.55 + .5 * depth) * ease * (hot ? 1.12 : 1);
      tl.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${sc.toFixed(3)})`;
      tl.el.style.opacity = ((.3 + .7 * depth) * ease * (hot ? 1 : .7)).toFixed(3);
      const z = depth > .5 ? 5 : 1;
      if (z !== tl.z) { tl.z = z; tl.el.style.zIndex = z; }
    }
  }

  resize();
  let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 150); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '100px' }).observe(sec);
  requestAnimationFrame(frame);
})();
