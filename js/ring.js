/* "Build Without Limits": project cards on a curved 3D ring around the silhouette.
   Scrolling turns the ring; the card in front drives the detail panel. */
(function () {
  const stageH = () => (document.querySelector('.ring-stage') || {}).clientHeight || innerHeight;
  const sec = document.getElementById('work');
  if (!sec) return;
  const car = document.getElementById('ringCarousel');
  const panel = document.getElementById('ringPanel');
  const numEl = document.getElementById('ringNum');
  const P = [
    { tag: 'Agentic AI · 3D', title: 'RISHARA HQ', sub: 'AI office · 10 agents',
      text: 'A 3D AI headquarters where <b>10 specialised agents</b> work across 4 departments: Creative (Pixel, Reel, Relay), Sales (Scout, Echo), Finance (Ledger, Quill) and Management (Radar, Atlas, the Rishara CEO agent). They all share <b>one central brain</b>. Walking robot agents, live data wires to the Brain crystal, and a day/night office.',
      chips: ['React Three Fiber', 'Three.js', 'Node.js', 'SQLite', 'Groq', 'Gemini'],
      media: '<img src="assets/rishara-hq.jpg" alt="Rishara HQ 3D AI office">' },
    { tag: 'Voice AI · Personal', title: 'AUREN', sub: 'Voice AI business partner',
      text: 'A private AI partner for my studio that I <b>talk to by voice</b> on laptop or phone. It answers from <b>real business records</b> (clients, leads, projects, invoices, tasks and content plans), with a live transcript, barge-in, and a summary after every conversation.',
      chips: ['LiveKit Agents', 'Python', 'SQLite', 'STT · LLM · TTS'],
      media: `<div class="mock aur"><div class="mk-top"><b>AUREN</b><span>● listening</span></div><div class="aur-orb"><i></i><i></i><i></i></div><div class="aur-tx"><p class="u">How much is still unpaid this month?</p><p class="a">RM 2,450 across 3 invoices. Want me to remind them?</p></div></div>` },
    { tag: 'AI · EdTech', title: 'KERTAS', sub: 'SPM paper generator',
      text: 'Finds <b>real SPM past and trial papers</b> from requests in English or Bahasa Melayu, checks every PDF and never hands over the same paper twice. Gemini studies the exam format and writes <b>new practice papers</b> with worked answer schemes.',
      chips: ['Gemini', 'n8n', 'Supabase', 'Python', 'Docker'], link: 'https://kertas-spm.vercel.app',
      media: '<img src="assets/kertas.jpg" alt="Kertas">' },
    { tag: 'Agentic AI · MCP', title: 'FLIGHTMATE', sub: 'AI travel agent',
      text: 'An agentic travel planner that compares <b>live Kiwi.com flight prices</b>, checks the weather where you land and builds <b>day-by-day itineraries</b>. Tools run through an MCP server, with AI guardrails.',
      chips: ['React', 'Python', 'MCP', 'Gemini', 'Kiwi.com API'], link: 'https://flightmate-ai.vercel.app',
      media: '<img src="assets/flightmate.jpg" alt="FlightMate AI">' },
    { tag: 'Voice AI · SaaS', title: 'VOXDESK', sub: 'AI voice receptionist',
      text: 'Businesses configure <b>their own AI voice agents</b> that customers talk to in the browser. A live call monitor streams intent and sentiment, with AI call summaries, analytics, an agent builder and order lookup during calls.',
      chips: ['LiveKit', 'Next.js', 'FastAPI', 'PostgreSQL', 'Docker'],
      media: `<div class="mock vox"><div class="mk-top"><b>VoxDesk</b><span class="live-pill">● LIVE 02:14</span></div><div class="vox-wave">${'<i></i>'.repeat(20)}</div><div class="vox-row"><div class="vox-chat"><p class="u">Check my order?</p><p class="a">Sure, what's the number?</p><p class="u">RS-2048</p></div><div class="vox-side"><div><span>Intent</span><b>order_lookup</b></div><div><span>Sentiment</span><b class="pos">Positive ▲</b></div></div></div></div>` },
    { tag: 'Voice AI · Tamil', title: 'TAMIL VOICE PA', sub: 'AI assistant on a phone call',
      text: 'My phone rings and I just <b>talk to it in Tamil, Tanglish or English</b>, interrupting whenever I like. Gemini Live listens, thinks and speaks in one real-time session over a Twilio phone line, with tools for <b>calendar, tasks, reminders, email and long-term memory</b>.',
      chips: ['Gemini Live', 'Twilio', 'TypeScript', 'PostgreSQL', 'Docker'],
      media: `<div class="mock tph"><div class="mk-top"><b>Incoming call</b><span class="live-pill">● 00:42</span></div><div class="tph-av">அ</div><div class="tph-l"><p>வணக்கம்! இன்னைக்கு 3 meetings இருக்கு.</p><p class="en">Hi! You have 3 meetings today.</p></div><div class="tph-btns"><i></i><i class="end"></i></div></div>` },
    { tag: 'AI Automation · SaaS', title: 'WHATSAPP AI', sub: 'Enquiries into qualified leads',
      text: 'Answers customer enquiries on <b>WhatsApp</b> using only the business\'s own information, collects lead details naturally, <b>hands over to a human</b> when needed and alerts the owner. Owners manage leads, FAQs and AI rules from a dashboard. Built on the official WhatsApp Business Cloud API.',
      chips: ['Next.js', 'Gemini', 'WhatsApp Cloud API', 'TypeScript'], link: 'https://ai-business-auto.vercel.app',
      media: `<div class="mock lead"><div class="mk-top"><b>New lead</b><span>WhatsApp</span></div><div class="lead-row"><div class="lead-chat"><p class="u">Bridal makeup on 14 March?</p><p class="a">Yes, that date is free! How many people?</p></div><div class="lead-card"><span>Lead</span><b>Qualified ✓</b><span>Date</span><b>14 Mar</b><span>Handoff</span><b>Not needed</b></div></div></div>` },
    { tag: 'Multi-Agent ML', title: 'MARKETMIND', sub: 'Agent council',
      text: 'Explainable <b>multi-agent</b> stock analysis for US stocks and Bursa Malaysia. Scanner, technical, ML and risk agents feed a coordinator that makes a <b>BUY / SELL / HOLD call with its reasons</b>. Paper trades only, each one needs a human to approve it.',
      chips: ['Python', 'scikit-learn', 'Gemini', 'Groq', 'Vercel'],
      media: `<div class="mock mm"><div class="mk-top"><b>MARKETMIND</b><span>US · Bursa</span></div><svg class="mm-chart" viewBox="0 0 400 140" preserveAspectRatio="none"><polyline fill="none" stroke="#5ab0ff" stroke-width="3" points="0,110 40,96 80,102 120,78 160,84 200,58 240,64 280,40 320,46 360,22 400,14"/></svg><div class="mm-agents"><div><span>Scanner</span><b>Breakout</b></div><div><span>Tech</span><b>RSI 58</b></div><div><span>ML</span><b>0.67</b></div><div><span>Risk</span><b>1%</b></div></div><div class="mm-call"><b>BUY</b><span>needs approval</span></div></div>` },
    { tag: 'AI · Healthcare', title: 'SIHAT.AI', sub: 'Health companion',
      text: 'A Malaysia-focused AI healthcare platform with <b>symptom analysis</b>, <b>medical image scanning</b>, healthcare recommendations and <b>location-based hospital search</b>, in English and Bahasa Melayu.',
      chips: ['Claude API', 'Computer Vision', 'Geolocation', 'JavaScript'],
      media: `<div class="mock sihat"><div class="mk-top"><b>Sihat.AI</b><span>EN · BM</span></div><div class="sh-grid"><div class="sh-card"><span>Symptoms</span><b>Viral pharyngitis</b></div><div class="sh-card scan"><span>Scan</span><div class="scanbox"><i></i></div></div><div class="sh-card wide"><span>Nearby</span><p>📍 Hospital Selayang · 9.4 km</p></div></div></div>` },
    { tag: 'Automation · n8n', title: 'CLINIC BOT', sub: 'WhatsApp AI receptionist',
      text: 'An n8n workflow that <b>answers patients on WhatsApp</b>, detects emergencies and <b>books appointments</b> straight into Google Calendar.',
      chips: ['n8n', 'Gemini', 'WhatsApp', 'Google Calendar'],
      media: '<div class="art wa"><span class="bubble me">Can I see the doctor tomorrow?</span><span class="bubble">Yes! 10:30 AM is free. Shall I book it? 📅</span><span class="bubble me">Yes please</span><span class="bubble">Booked ✓ See you tomorrow</span></div>' },
    { tag: 'AI · Data', title: 'ASKYOURDB', sub: 'Talk to your database',
      text: 'Upload a CSV or SQL database and <b>ask questions in plain English</b>. OpenAI writes the SQL, and the results come back as <b>interactive Plotly charts</b>.',
      chips: ['Python', 'Flask', 'OpenAI', 'SQL', 'Plotly'],
      media: '<div class="art db"><div class="sql">› top 5 products by revenue?<br/>SELECT name, SUM(total) …</div><div class="bars"><i style="height:90%"></i><i style="height:70%"></i><i style="height:55%"></i><i style="height:40%"></i><i style="height:28%"></i></div></div>' },
    { tag: 'Computer Vision', title: 'AIR KEYS', sub: 'Virtual keyboard',
      text: 'A touchless keyboard: <b>real-time hand tracking</b> and gesture recognition let you type in the air with just a webcam.',
      chips: ['Python', 'OpenCV', 'MediaPipe', 'cvzone'],
      media: `<div class="art kb"><div class="big">✋</div><div class="keys">${'<i></i>'.repeat(30)}</div><p>hand-tracked typing</p></div>` }
  ];
  const n = P.length, step = 360 / n;
  document.getElementById('ringTotal').textContent = String(n).padStart(2, '0');
  // about two-thirds of a screen of scrolling per project, however many there are
  sec.style.height = Math.round(n * 66) + 'vh';

  P.forEach((p, i) => {
    const c = document.createElement('div');
    c.className = 'ring-card';
    c.innerHTML = p.media + `<div class="rc-label"><span>${p.tag}</span>${p.title}</div>`;
    c.addEventListener('click', () => goTo(i));
    car.appendChild(c); p.el = c;
  });

  let R = 600, cw = 300;
  function layout() {
    cw = Math.max(200, Math.min(360, innerWidth * .24));
    car.style.setProperty('--cw', cw + 'px');
    [...car.children].forEach(c => c.style.setProperty('--cw', cw + 'px'));
    R = (cw * 1.08) / (2 * Math.tan(Math.PI / n));
  }

  function progress() {
    const r = sec.getBoundingClientRect();
    return Math.min(1, Math.max(0, -r.top / (r.height - stageH())));
  }
  function goTo(i) {
    const top = sec.getBoundingClientRect().top + scrollY;
    const y = top + (i / (n - 1)) * (sec.offsetHeight - stageH()) + 2;
    window.__lenis ? window.__lenis.scrollTo(y, { duration: 1.4 }) : scrollTo({ top: y, behavior: 'smooth' });
  }

  let cur = 0, active = -1, visible = false, drawn = false;
  function show(i) {
    const p = P[i];
    panel.innerHTML = `<div class="rp-inner"><span class="rp-idx">${String(i + 1).padStart(2, '0')} / ${p.tag}</span>
      <h3 class="rp-title">${p.title}</h3><div class="rp-sub">${p.sub}</div>
      <p class="rp-text">${p.text}</p>
      <div class="chips">${p.chips.map(c => `<span>${c}</span>`).join('')}</div>
      ${p.link ? `<a class="btn-line" href="${p.link}" target="_blank" rel="noopener">Live site ↗</a>` : ''}</div>`;
    numEl.textContent = String(i + 1).padStart(2, '0');
    P.forEach((q, k) => q.el.classList.toggle('front', k === i));
  }

  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    const target = progress() * (n - 1);
    if (Math.abs(target - cur) < .0004 && drawn) return;
    cur += (target - cur) * .09; drawn = true;
    const i = Math.round(cur);
    if (i !== active) { active = i; show(i); }
    // viewer sits inside the ring; cards face inward and wrap around behind the figure
    car.style.transform = `translateZ(${R * .55}px) rotateX(-4deg) rotateY(${cur * step}deg)`;
    P.forEach((p, k) => {
      let rel = ((k - cur) * step) % 360; if (rel > 180) rel -= 360; if (rel < -180) rel += 360;
      const ar = Math.abs(rel);
      p.el.style.transform = `rotateY(${-k * step}deg) translateZ(${-R}px)`;
      p.el.style.opacity = ar > 95 ? 0 : Math.max(.15, 1 - ar / 110);
      p.el.style.filter = ar < 15 ? 'none' : `brightness(${Math.max(.35, 1 - ar / 120)})`;
      p.el.style.pointerEvents = ar > 95 ? 'none' : 'auto';
    });
  }

  layout();
  let lw = innerWidth; window.addEventListener('resize', () => { if (innerWidth === lw) return; lw = innerWidth; layout(); drawn = false; });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '100px' }).observe(sec);
  show(0);
  requestAnimationFrame(frame);
})();
