/* ==========================================================================
   נתיבי כנף — Full Cinematic Scrollytelling Engine (Chapters 1–7)
   GSAP ScrollTrigger + 60fps Canvas Scenes + Verified 38-Bird Atlas
   ========================================================================== */

(function () {
  const DATA = window.ATLAS_DATA;
  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STORAGE_KEY = 'netivei_kanaf_nb_v3';
  const MONTH_SHORT = ['ינו׳', 'פבר׳', 'מרץ', 'אפר׳', 'מאי', 'יוני', 'יולי', 'אוג׳', 'ספט׳', 'אוק׳', 'נוב׳', 'דצמ׳'];
  const SEASON_LABELS = { autumn: 'סתיו', winter: 'חורף', spring: 'אביב', summer: 'קיץ' };

  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  /* ========================================================================
     Shared Notebook State & Bird Detail Side Panel
     ======================================================================== */
  let stamped = {};
  try { stamped = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch (_) { stamped = {}; }

  let openBirdId = null;
  let ch5ScrollTrigger = null;
  const stepTriggersByKey = {};
  const notebookListeners = [];
  const panelVisibilityListeners = [];

  function notifyPanelChange() {
    panelVisibilityListeners.forEach((fn) => fn());
  }

  function isStamped(id) { return Boolean(stamped[id]); }

  function toggleStamp(id) {
    if (stamped[id]) delete stamped[id];
    else stamped[id] = true;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(stamped)); } catch (_) {}
    notebookListeners.forEach((fn) => fn());
    if (openBirdId === id) renderBirdPanel(id);
  }

  /* ========================================================================
     Minimal Auto-Hiding Navbar (Hides on Scroll Down, Returns on Scroll Up)
     ======================================================================== */
  function setupNavbar() {
    const nav = document.getElementById('top-nav');
    const chLinks = Array.from(document.querySelectorAll('.nav-ch'));
    const chapters = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ n, el: document.getElementById(`chapter-${n}`) }));
    let lastY = window.scrollY;

    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (y > 90 && y > lastY + 4) nav.classList.add('hidden');
      else if (y < lastY - 4 || y <= 40) nav.classList.remove('hidden');
      lastY = y;

      let active = 1;
      for (const c of chapters) {
        if (c.el && c.el.getBoundingClientRect().top <= window.innerHeight * 0.45) active = c.n;
      }
      chLinks.forEach((a) => a.classList.toggle('active', Number(a.dataset.ch) === active));

      // Chapters 3 & 4 are sunlit warm daylight; all others are dawn/orbital/dusk/night
      const isLight = active === 3 || active === 4;
      nav.classList.toggle('on-light', isLight);
      const nextBtn = document.getElementById('next-stop-btn');
      if (nextBtn) nextBtn.classList.toggle('on-light', isLight);
    }, { passive: true });
  }

  /* ========================================================================
     Side-Panel Field Notebook (Opens from Navbar)
     ======================================================================== */
  function setupNotebookPanel() {
    const panel = document.getElementById('notebook-panel');
    const backdrop = document.getElementById('notebook-backdrop');
    const listEl = document.getElementById('nb-panel-list');
    const countEl = document.getElementById('nav-nb-count');
    const subEl = document.getElementById('nb-panel-sub');

    function render() {
      const n = Object.keys(stamped).length;
      const total = DATA.birds.length;
      countEl.textContent = `${n}/${total}`;
      subEl.textContent = `${n} מתוך ${total} מינים סומנו`;

      listEl.innerHTML = DATA.birds
        .map((b) => {
          const on = isStamped(b.id);
          return `
            <button class="nb-row ${on ? 'stamped' : ''}" data-nb-id="${b.id}">
              <span class="nb-row-name">${b.nameHe}</span>
              <span class="nb-row-status">${on ? 'בפנקס' : 'הוסף'}</span>
            </button>`;
        })
        .join('');

      listEl.querySelectorAll('[data-nb-id]').forEach((btn) => {
        btn.addEventListener('click', () => toggleStamp(btn.dataset.nbId));
      });
    }

    function open() { panel.classList.add('open'); backdrop.classList.add('open'); notifyPanelChange(); }
    function close() { panel.classList.remove('open'); backdrop.classList.remove('open'); notifyPanelChange(); }

    document.getElementById('open-notebook').addEventListener('click', open);
    document.getElementById('close-notebook').addEventListener('click', close);
    backdrop.addEventListener('click', close);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (window.GalleryApp && window.GalleryApp.isLightboxOpen()) return;
        close();
        closeBirdPanel();
      }
    });

    notebookListeners.push(render);
    render();
  }

  /* ========================================================================
     Bird Detail Side Panel (Wingspan vs Human 170cm + Add to Notebook)
     ======================================================================== */
  function openBirdPanel(birdId) {
    openBirdId = birdId;
    renderBirdPanel(birdId);
    document.getElementById('bird-panel').classList.add('open');
    document.getElementById('bird-backdrop').classList.add('open');
    notifyPanelChange();
  }

  function closeBirdPanel() {
    document.getElementById('bird-panel').classList.remove('open');
    document.getElementById('bird-backdrop').classList.remove('open');
    openBirdId = null;
    notifyPanelChange();
  }

  function renderBirdPanel(birdId) {
    const b = DATA.birds.find((x) => x.id === birdId);
    if (!b) return;
    const on = isStamped(birdId);

    // Visual scale comparing bird wingspan (cm) against human outstretched arm-span (170 cm)
    const HUMAN_CM = 170;
    const maxScale = Math.max(HUMAN_CM, b.wingspanAvgCm, 200);
    const barMaxW = 310;
    const humanW = Math.max(24, (HUMAN_CM / maxScale) * barMaxW);
    const birdW = Math.max(12, (b.wingspanAvgCm / maxScale) * barMaxW);
    const ratio = (b.wingspanAvgCm / HUMAN_CM).toFixed(2);
    const ratioText = b.wingspanAvgCm >= HUMAN_CM
      ? `רחב פי ${(b.wingspanAvgCm / HUMAN_CM).toFixed(1)} ממוטת זרועות אדם`
      : `${Math.round((b.wingspanAvgCm / HUMAN_CM) * 100)}% ממוטת זרועות אדם`;

    document.getElementById('bird-panel-body').innerHTML = `
      <div class="bp-art-stage">${window.getBirdArtHTML(b, 'minimal')}</div>
      <h2 id="bird-panel-title" style="font-size:2rem; font-weight:900; line-height:1.1;">${b.nameHe}</h2>
      <div style="font-size:0.9rem; font-weight:300; opacity:0.65; margin-top:4px; direction:ltr; text-align:right;">${b.scientificName}</div>
      <div style="font-size:0.9rem; color:var(--accent-amber); margin-top:6px;">${b.statusHe}</div>
      <p style="font-size:0.96rem; font-weight:300; color:var(--ink-light-muted); margin-top:12px; line-height:1.55;">${b.shortNoteHe}</p>

      <div class="bp-metrics">
        <div class="bp-metric"><small>מוטת כנפיים</small><strong>${b.wingspanCm} ס״מ</strong></div>
        <div class="bp-metric"><small>משקל</small><strong>${b.weightG} גר׳</strong></div>
        <div class="bp-metric"><small>מרחק נדידה</small><strong>${b.maxMigrationKm ? b.maxMigrationKm.toLocaleString('he-IL') + ' ק״מ' : 'יציב בארץ'}</strong></div>
      </div>

      <!-- Wingspan Compared to Human (170 cm) -->
      <div class="human-scale-box">
        <div style="display:flex; justify-content:space-between; font-size:0.8rem;">
          <span style="font-weight:700;">השוואת מוטת כנפיים לאדם</span>
          <span style="color:var(--accent-amber); font-weight:700;">${ratioText}</span>
        </div>
        <svg class="human-scale-svg" viewBox="0 0 360 112" aria-label="השוואת מוטת כנפיים לאדם">
          <!-- Human Silhouette with Arms Spread (170 cm) -->
          <g transform="translate(180, 32)">
            <line x1="${-humanW / 2}" y1="0" x2="${humanW / 2}" y2="0" stroke="rgba(247,245,240,0.45)" stroke-width="3" stroke-linecap="round"/>
            <circle cx="0" cy="-11" r="4.5" fill="rgba(247,245,240,0.55)"/>
            <line x1="0" y1="-6" x2="0" y2="14" stroke="rgba(247,245,240,0.45)" stroke-width="3" stroke-linecap="round"/>
            <text x="0" y="28" text-anchor="middle" fill="rgba(247,245,240,0.58)" font-size="10.5">אדם (170 ס״מ)</text>
          </g>
          <!-- Bird Proportional Wingspan Arc -->
          <g transform="translate(180, 82)">
            <path d="M${-birdW / 2} 2 Q${-birdW / 4} -12 0 -2 Q${birdW / 4} -12 ${birdW / 2} 2"
                  fill="none" stroke="#E8A652" stroke-width="4" stroke-linecap="round"/>
            <circle cx="0" cy="-2" r="3" fill="#E8A652"/>
            <text x="0" y="20" text-anchor="middle" fill="#E8A652" font-size="11" font-weight="700">${b.nameHe} (~${b.wingspanAvgCm} ס״מ)</text>
          </g>
        </svg>
      </div>

      <div style="margin:16px 0;">
        <div style="font-size:0.8rem; font-weight:700; color:var(--ink-light-muted);">נוכחות בישראל לאורך השנה</div>
        <div class="bp-months">
          ${MONTH_SHORT.map((m, i) => `<div class="bp-m ${b.activeMonths.includes(i + 1) ? 'on' : ''}">${m}</div>`).join('')}
        </div>
      </div>

      <div style="margin-top:16px; font-size:0.88rem; color:var(--ink-light-muted); line-height:1.5;">
        <div style="color:var(--ink-light); font-weight:700; margin-bottom:4px;">איפה ומתי לראות</div>
        <div>${b.spottingTipHe}</div>
      </div>

      <div style="margin-top:14px; font-size:0.88rem; color:var(--ink-light-muted); line-height:1.5;">
        <div style="color:var(--accent-amber); font-weight:700; margin-bottom:4px;">עובדה מאומתת</div>
        <div>${b.factHe}</div>
      </div>

      ${(() => {
        const spPhotos = window.GalleryApp ? window.GalleryApp.getPhotosForSpecies(birdId) : [];
        if (!spPhotos.length) return '';
        const fmt = window.GalleryApp.formatDateHe;
        return `
          <div class="bp-photos-section">
            <div class="bp-photos-head">
              <span class="bp-photos-title">צילומים (${spPhotos.length})</span>
              <span class="bp-photos-credit" dir="ltr">© Sagi Appelbaum</span>
            </div>
            <div class="bp-photos-grid ${spPhotos.length === 1 ? 'single' : ''}">
              ${spPhotos.map((p, idx) => `
                <button type="button" class="bp-photo-btn" data-bp-photo-idx="${idx}" aria-label="פתיחת צילום ${b.nameHe} במסך מלא">
                  <img src="${p.thumb}" alt="${b.nameHe}" width="${p.width}" height="${p.height}" loading="lazy" decoding="async" />
                  <span class="bp-photo-meta">${[p.location, fmt(p.dateTaken)].filter(Boolean).join(' · ')}</span>
                </button>
              `).join('')}
            </div>
          </div>
        `;
      })()}
    `;

    const bpBody = document.getElementById('bird-panel-body');
    const spPhotos = window.GalleryApp ? window.GalleryApp.getPhotosForSpecies(birdId) : [];
    if (spPhotos.length) {
      bpBody.querySelectorAll('[data-bp-photo-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.GalleryApp.openLightbox(spPhotos, Number(btn.dataset.bpPhotoIdx));
        });
      });
    }

    document.getElementById('bird-panel-nb-btn').textContent = on ? 'בפנקס שלי (לחצו להסרה)' : 'הוסף לפנקס שלי';
  }

  function setupBirdPanel() {
    document.getElementById('close-bird-panel').addEventListener('click', closeBirdPanel);
    document.getElementById('bird-backdrop').addEventListener('click', closeBirdPanel);
    document.getElementById('bird-panel-nb-btn').addEventListener('click', () => {
      if (openBirdId) toggleStamp(openBirdId);
    });
  }

  /* ========================================================================
     CHAPTER 1: OPENING — Dawn Sky, 200-Bird 3D Flock, Opens into Globe
     ======================================================================== */
  function setupChapter1() {
    const canvas = document.getElementById('sky-canvas');
    const ctx = canvas.getContext('2d');
    const titleWrap = document.getElementById('opening-title-wrap');
    const scrollHint = document.getElementById('scroll-hint');
    let w = 1280, h = 720;

    const BIRDS = [];
    for (let i = 0; i < 200; i++) {
      const u = i / 200;
      BIRDS.push({
        x: Math.sin(u * Math.PI * 2.4) * 0.34 + (Math.random() - 0.5) * 0.42,
        y: Math.cos(u * Math.PI * 1.9) * 0.16 + (Math.random() - 0.5) * 0.28 - 0.04,
        z: 0.25 + Math.random() * 1.65,
        speed: 0.7 + Math.random() * 0.75,
        wingPhase: Math.random() * Math.PI * 2,
        wingFreq: 2.2 + Math.random() * 1.8,
        size: 5 + Math.random() * 7.5
      });
    }

    const ch1State = { progress: 0 };
    let time = 0;

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      w = Math.max(320, Math.floor(rect.width));
      h = Math.max(320, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawSky() {
      const p = ch1State.progress;
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      const dawnFade = Math.max(0, 1 - p * 1.35);
      grad.addColorStop(0, '#081324');
      grad.addColorStop(0.45, `rgb(${Math.round(14 + 18 * dawnFade)}, ${Math.round(32 + 34 * dawnFade)}, ${Math.round(58 + 46 * dawnFade)})`);
      grad.addColorStop(0.82, `rgb(${Math.round(18 + 86 * dawnFade)}, ${Math.round(42 + 78 * dawnFade)}, ${Math.round(70 + 78 * dawnFade)})`);
      grad.addColorStop(1, `rgb(${Math.round(11 + 216 * dawnFade)}, ${Math.round(25 + 144 * dawnFade)}, ${Math.round(44 + 78 * dawnFade)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      if (dawnFade > 0.02) {
        const sunY = h * (0.86 + p * 0.25);
        const glow = ctx.createRadialGradient(w * 0.5, sunY, 10, w * 0.5, sunY, Math.max(w, h) * 0.58);
        glow.addColorStop(0, `rgba(244, 192, 132, ${0.42 * dawnFade})`);
        glow.addColorStop(0.45, `rgba(218, 134, 88, ${0.14 * dawnFade})`);
        glow.addColorStop(1, 'rgba(9, 21, 38, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);
      }

      const globeReveal = Math.max(0, Math.min(1, (p - 0.48) / 0.52));
      if (globeReveal > 0.01) {
        const ease = 1 - Math.pow(1 - globeReveal, 3);
        const R = Math.min(w, h) * (0.28 + ease * 0.14);
        const gx = w * (w <= 768 ? 0.5 : 0.5 - ease * 0.17);
        const gy = h * (0.98 - ease * 0.48);

        const gHalo = ctx.createRadialGradient(gx, gy, R * 0.85, gx, gy, R * 1.35);
        gHalo.addColorStop(0, `rgba(88, 162, 224, ${0.34 * ease})`);
        gHalo.addColorStop(1, 'rgba(11, 25, 44, 0)');
        ctx.fillStyle = gHalo;
        ctx.beginPath();
        ctx.arc(gx, gy, R * 1.35, 0, Math.PI * 2);
        ctx.fill();

        const gBody = ctx.createRadialGradient(gx - R * 0.3, gy - R * 0.3, R * 0.08, gx, gy, R);
        gBody.addColorStop(0, '#1C3C5E');
        gBody.addColorStop(0.65, '#0F243C');
        gBody.addColorStop(1, '#081324');
        ctx.save();
        ctx.globalAlpha = ease;
        ctx.fillStyle = gBody;
        ctx.beginPath();
        ctx.arc(gx, gy, R, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(210, 232, 252, 0.28)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      }

      const cx = w * 0.5, cy = h * 0.48;
      for (let i = 0; i < BIRDS.length; i++) {
        const b = BIRDS[i];
        const z = b.z - p * 1.55 * b.speed;
        if (z <= 0.04) continue;

        const persp = 1 / z;
        const sx = cx + (b.x - p * 0.18 * b.speed + Math.sin(time * 0.4 + b.wingPhase) * 0.008) * w * 0.72 * persp;
        const sy = cy + (b.y - p * 0.12 + Math.cos(time * 0.5 + b.wingPhase) * 0.006) * h * 0.72 * persp;
        if (sx < -60 || sx > w + 60 || sy < -60 || sy > h + 60) continue;

        const sz = Math.min(34, b.size * persp * 0.78);
        const flap = Math.sin(time * b.wingFreq + b.wingPhase + p * 9) * sz * 0.36;
        const fadeOut = Math.max(0, Math.min(1, (z - 0.06) * 3.2)) * Math.max(0, 1 - globeReveal * 1.35);
        if (fadeOut <= 0.02) continue;

        ctx.save();
        ctx.translate(sx, sy);
        ctx.globalAlpha = Math.min(0.92, (0.28 + 0.62 * Math.min(1, persp * 0.7)) * fadeOut);
        ctx.fillStyle = z < 0.7 ? '#0A1320' : '#DCE7F3';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-sz * 0.55, -sz * 0.42 + flap, -sz, flap * 1.15);
        ctx.quadraticCurveTo(-sz * 0.45, -sz * 0.1 + flap * 0.4, 0, sz * 0.18);
        ctx.quadraticCurveTo(sz * 0.45, -sz * 0.1 + flap * 0.4, sz, flap * 1.15);
        ctx.quadraticCurveTo(sz * 0.55, -sz * 0.42 + flap, 0, 0);
        ctx.fill();
        ctx.restore();
      }
    }

    function loop() {
      if (!REDUCED_MOTION) time += 0.022;
      drawSky();
      requestAnimationFrame(loop);
    }

    resize();
    window.addEventListener('resize', resize);
    requestAnimationFrame(loop);

    if (!REDUCED_MOTION && window.gsap && window.ScrollTrigger) {
      gsap.to(ch1State, {
        progress: 1,
        ease: 'none',
        scrollTrigger: { trigger: '#chapter-1', start: 'top top', end: 'bottom bottom', scrub: 0.45 }
      });
      gsap.to(titleWrap, {
        y: -90, opacity: 0, ease: 'none',
        scrollTrigger: { trigger: '#chapter-1', start: 'top top', end: '48% top', scrub: 0.4 }
      });
      gsap.to(scrollHint, {
        opacity: 0, y: 12, ease: 'none',
        scrollTrigger: { trigger: '#chapter-1', start: 'top top', end: '18% top', scrub: true }
      });
    }
  }

  /* ========================================================================
     CHAPTER 2: THE JOURNEY — 3D Globe Rotates, Draws Routes, Zooms to Israel
     ======================================================================== */
  function setupChapter2() {
    const canvas = document.getElementById('journey-globe-canvas');
    const globe = new window.CinematicGlobe(canvas, DATA.globalFlyways);
    const baseOffset = () => (window.innerWidth <= 768 ? 0 : -0.17);

    if (REDUCED_MOTION) {
      globe.setScrubState({ rotLon: 34.8, rotLat: 31.5, zoom: 1.55, northProgress: 1, southProgress: 1, israelGlow: 1, daylightMix: 0.3, centerOffsetX: baseOffset() });
      globe.render();
      return;
    }

    globe.setScrubState({ rotLon: 36, rotLat: 47, zoom: 1.0, northProgress: 0.08, southProgress: 0, israelGlow: 0.35, daylightMix: 0, centerOffsetX: baseOffset() });
    globe.start();
    window.addEventListener('resize', () => globe.setScrubState({ centerOffsetX: baseOffset() }));

    const tl = gsap.timeline({
      scrollTrigger: { trigger: '#chapter-2', start: 'top top', end: 'bottom bottom', scrub: 0.55 }
    });

    tl.to(globe.state, { rotLon: 31, rotLat: 34, zoom: 1.04, northProgress: 1, israelGlow: 0.7, duration: 0.36, ease: 'power1.inOut' })
      .to(globe.state, { rotLon: 28, rotLat: 11, zoom: 0.96, southProgress: 1, israelGlow: 0.85, duration: 0.34, ease: 'power1.inOut' })
      .to(globe.state, { rotLon: 34.8, rotLat: 31.5, zoom: 2.55, israelGlow: 1.35, daylightMix: 0.85, duration: 0.30, ease: 'power2.inOut' });
  }

  /* ========================================================================
     CHAPTER 3: WHY HERE — Regional Map, Sea Barrier, Desert Barrier, Corridor
     ======================================================================== */
  function setupChapter3() {
    const canvas = document.getElementById('corridor-canvas');
    const ctx = canvas.getContext('2d');
    let w = 1280, h = 720;
    const LAT_MIN = 26.5, LAT_MAX = 38.8;

    const MED_SEA = [
      [25.0, 36.8], [27.2, 36.7], [29.5, 36.2], [30.7, 36.85], [33.0, 36.1],
      [35.5, 36.5], [36.1, 36.85], [35.9, 35.7], [35.85, 34.45], [35.5, 33.85],
      [35.1, 33.08], [34.98, 32.82], [34.86, 32.45], [34.76, 32.08],
      [34.55, 31.65], [34.25, 31.32], [33.1, 31.12], [32.3, 31.25], [31.1, 31.55],
      [29.85, 31.2], [27.2, 31.35], [25.0, 31.65], [25.0, 36.8]
    ];
    const CYPRUS = [[32.3, 35.05], [33.0, 35.35], [34.55, 35.68], [34.05, 34.98], [33.0, 34.65], [32.3, 35.05]];
    const RED_SEA = [
      [32.55, 29.95], [33.7, 28.2], [34.25, 27.72], [34.75, 29.15], [34.95, 29.54],
      [35.04, 29.52], [34.92, 28.4], [35.55, 26.5], [33.6, 26.5], [32.55, 29.95]
    ];
    const ARABIAN_DESERT_ZONE = [
      [36.5, 36.8], [39.2, 36.4], [43.0, 35.8], [52.0, 36.5],
      [52.0, 25.0], [35.8, 25.0], [35.65, 29.6], [36.05, 31.8], [36.2, 34.4], [36.5, 36.8]
    ];
    const ISRAEL_CORRIDOR = [
      [35.1, 33.08], [35.78, 33.28], [35.85, 32.72], [35.58, 32.3],
      [35.48, 31.5], [35.36, 30.8], [35.02, 29.54], [34.9, 29.5],
      [34.55, 30.6], [34.28, 31.32], [34.76, 32.08], [34.98, 32.82], [35.1, 33.08]
    ];
    const WAYPOINTS = [
      { nameHe: 'החולה', lon: 35.6, lat: 33.1 },
      { nameHe: 'בית שאן', lon: 35.55, lat: 32.48 },
      { nameHe: 'אילת', lon: 34.95, lat: 29.56 }
    ];

    const mapState = { seaReveal: 0, desertReveal: 0, squeeze: 0, waypointsAlpha: 0 };
    const PARTICLES = [];
    for (let i = 0; i < 380; i++) {
      PARTICLES.push({ t: Math.random(), lane: (Math.random() - 0.5) * 2, speed: 0.0014 + Math.random() * 0.0015, wobble: Math.random() * Math.PI * 2, size: 2.8 + Math.random() * 2.4 });
    }

    function geoToXY(lon, lat) {
      const minLon = w <= 768 ? 26.0 : 26.5;
      const maxLon = w <= 768 ? 43.0 : 47.5;
      return [((lon - minLon) / (maxLon - minLon)) * w, (1 - (lat - LAT_MIN) / (LAT_MAX - LAT_MIN)) * h];
    }

    function fillPoly(coords, fillStyle, strokeStyle, lineWidth = 1) {
      ctx.beginPath();
      for (let i = 0; i < coords.length; i++) {
        const [x, y] = geoToXY(coords[i][0], coords[i][1]);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
      if (fillStyle) { ctx.fillStyle = fillStyle; ctx.fill(); }
      if (strokeStyle) { ctx.strokeStyle = strokeStyle; ctx.lineWidth = lineWidth; ctx.stroke(); }
    }

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      w = Math.max(320, Math.floor(rect.width));
      h = Math.max(320, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    let time = 0;
    function drawMap() {
      const seaP = mapState.seaReveal, desP = mapState.desertReveal, sqP = mapState.squeeze;
      ctx.fillStyle = '#E6DEC9';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(130, 118, 96, 0.14)';
      ctx.lineWidth = 1;
      for (let lat = 27; lat <= 38; lat += 1.5) {
        const [, y] = geoToXY(34, lat);
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      const desAlpha = 0.2 + desP * 0.54;
      const [desL] = geoToXY(35.8, 32);
      const desGrad = ctx.createLinearGradient(desL, 0, w, 0);
      desGrad.addColorStop(0, `rgba(216, 174, 104, ${(desAlpha * 0.85).toFixed(2)})`);
      desGrad.addColorStop(0.55, `rgba(214, 166, 92, ${desAlpha.toFixed(2)})`);
      desGrad.addColorStop(1, `rgba(204, 152, 80, ${(desAlpha * 0.92).toFixed(2)})`);
      fillPoly(ARABIAN_DESERT_ZONE, desGrad, null, 0);

      if (desP > 0.08) {
        ctx.save();
        ctx.globalAlpha = desP * 0.32;
        ctx.strokeStyle = '#A86E2E';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([6, 8]);
        for (let r = 0; r < 5; r++) {
          const [dx, dy] = geoToXY(38.2 + r * 0.9, 34.8 - r * 1.4);
          ctx.beginPath(); ctx.arc(dx, dy, 48 + r * 12, 0.2, 2.2); ctx.stroke();
        }
        ctx.restore();
      }

      const seaColor = `rgb(${Math.round(168 - seaP * 116)}, ${Math.round(196 - seaP * 92)}, ${Math.round(206 - seaP * 68)})`;
      fillPoly(MED_SEA, seaColor, 'rgba(32, 66, 92, 0.35)', 1.2);
      fillPoly(RED_SEA, seaColor, 'rgba(32, 66, 92, 0.35)', 1.1);
      fillPoly(CYPRUS, '#DFD5BE', 'rgba(72, 68, 56, 0.35)', 1);

      if (seaP > 0.08) {
        ctx.save();
        ctx.globalAlpha = seaP * 0.32;
        ctx.strokeStyle = '#D8ECF8';
        ctx.lineWidth = 1.1;
        for (let row = 0; row < 6; row++) {
          const [sx, sy] = geoToXY(28.5 + (row % 2) * 1.4, 32.0 + row * 0.65);
          ctx.beginPath(); ctx.moveTo(sx - 34, sy); ctx.quadraticCurveTo(sx, sy - 4, sx + 34, sy); ctx.stroke();
        }
        ctx.restore();
      }

      fillPoly(ISRAEL_CORRIDOR, `rgba(204, 90, 51, ${(0.08 + sqP * 0.26).toFixed(2)})`, `rgba(204, 90, 51, ${(0.35 + sqP * 0.65).toFixed(2)})`, 1.5 + sqP * 1.2);

      ctx.save();
      ctx.textAlign = 'center';
      if (seaP > 0.15) {
        const [mx, my] = geoToXY(30.4, 33.9);
        ctx.globalAlpha = Math.min(1, seaP * 1.2);
        ctx.font = '700 15px Heebo, sans-serif'; ctx.fillStyle = '#F7F5F0';
        ctx.fillText('הים התיכון', mx, my);
        ctx.font = '300 12px Heebo, sans-serif'; ctx.fillStyle = 'rgba(247,245,240,0.85)';
        ctx.fillText('ללא זרמי אוויר חמים', mx, my + 18);
      }
      if (desP > 0.15) {
        const [dx, dy] = geoToXY(39.4, 28.9);
        ctx.globalAlpha = Math.min(1, desP * 1.2);
        ctx.font = '700 15px Heebo, sans-serif'; ctx.fillStyle = '#523414';
        ctx.fillText('המדבר הערבי', dx, dy);
        ctx.font = '300 12px Heebo, sans-serif'; ctx.fillStyle = 'rgba(82,52,20,0.82)';
        ctx.fillText('מעט מים ומזון', dx, dy + 18);
      }
      if (mapState.waypointsAlpha > 0.1) {
        ctx.globalAlpha = mapState.waypointsAlpha;
        for (const wp of WAYPOINTS) {
          const [wx, wy] = geoToXY(wp.lon, wp.lat);
          ctx.beginPath(); ctx.arc(wx, wy, 4, 0, Math.PI * 2);
          ctx.fillStyle = '#CC5A33'; ctx.strokeStyle = '#FFFDF9'; ctx.lineWidth = 1.6;
          ctx.fill(); ctx.stroke();
          ctx.font = '700 12px Heebo, sans-serif';
          ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(235, 228, 214, 0.92)';
          ctx.textAlign = 'right'; ctx.strokeText(wp.nameHe, wx - 11, wy + 4);
          ctx.fillStyle = '#141C21'; ctx.fillText(wp.nameHe, wx - 11, wy + 4);
        }
      }
      ctx.restore();

      for (let i = 0; i < PARTICLES.length; i++) {
        const pt = PARTICLES[i];
        if (!REDUCED_MOTION) {
          pt.t += pt.speed * (1 + sqP * 0.45);
          if (pt.t > 1) pt.t -= 1;
        }
        const lat = 38.5 - pt.t * 11.7;
        const wideLon = 35.3 + pt.lane * 6.8;
        const funnelBell = Math.exp(-Math.pow((lat - 31.6) / 2.6, 2));
        let targetLon = wideLon;
        if (pt.lane < 0) targetLon = wideLon + (35.15 - wideLon) * funnelBell * Math.min(1, seaP * 0.72 + sqP * 0.48);
        else targetLon = wideLon + (35.35 - wideLon) * funnelBell * Math.min(1, desP * 0.72 + sqP * 0.48);

        const israelAxisLon = 35.25 - (33.2 - lat) * 0.08;
        const lon = targetLon + (israelAxisLon + pt.lane * 0.42 - targetLon) * funnelBell * sqP * 0.88 + Math.sin(time * 2.2 + pt.wobble) * 0.07;
        const [px, py] = geoToXY(lon, lat);
        const inside = funnelBell > 0.45 && sqP > 0.35;

        ctx.save();
        ctx.translate(px, py);
        const s = pt.size * (inside ? 1.15 : 0.92);
        ctx.fillStyle = inside ? '#B83D18' : '#1E2A34';
        ctx.globalAlpha = inside ? 0.88 : 0.52;
        ctx.beginPath();
        ctx.moveTo(0, s); ctx.lineTo(-s * 1.15, -s * 0.4); ctx.lineTo(0, s * 0.15); ctx.lineTo(s * 1.15, -s * 0.4);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }

    function loop() { if (!REDUCED_MOTION) time += 0.025; drawMap(); requestAnimationFrame(loop); }
    resize();
    window.addEventListener('resize', resize);

    if (REDUCED_MOTION) {
      Object.assign(mapState, { seaReveal: 1, desertReveal: 1, squeeze: 1, waypointsAlpha: 1 });
      drawMap();
      return;
    }
    requestAnimationFrame(loop);

    const tl = gsap.timeline({
      scrollTrigger: { trigger: '#chapter-3', start: 'top top', end: 'bottom bottom', scrub: 0.55 }
    });
    tl.to(mapState, { seaReveal: 1, duration: 0.33, ease: 'power1.inOut' })
      .to(mapState, { desertReveal: 1, duration: 0.33, ease: 'power1.inOut' })
      .to(mapState, { squeeze: 1, waypointsAlpha: 1, duration: 0.34, ease: 'power2.inOut' });
  }

  /* ========================================================================
     CHAPTER 4: HOW THEY FLY — Side-View Landscape, Thermal Spiral, Altitude Meter, Long Glide
     ======================================================================== */
  function setupChapter4() {
    const canvas = document.getElementById('flight-canvas');
    const ctx = canvas.getContext('2d');
    let w = 1280, h = 720;

    // 45 rising warm-air convection specks inside the thermal column
    const AIR_SPECKS = [];
    for (let i = 0; i < 45; i++) {
      AIR_SPECKS.push({
        phase: Math.random(),
        rad: (Math.random() - 0.5) * 2,
        speed: 0.004 + Math.random() * 0.004,
        len: 14 + Math.random() * 20
      });
    }

    const flight = { p: REDUCED_MOTION ? 0.85 : 0 };
    let time = 0;

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      w = Math.max(320, Math.floor(rect.width));
      h = Math.max(320, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // Compute exact bird position & altitude (meters) from scrubbed progress p in [0, 1]
    function sampleBirdPos(u) {
      const isMob = w <= 768;
      // Thermal column sits cleanly left-center on desktop (0.43 * w) so right caption never overlaps!
      const thermX = isMob ? w * 0.62 : w * 0.44;
      const groundY = isMob ? h * 0.64 : h * 0.82;
      const topY = isMob ? h * 0.16 : h * 0.18;
      const lowY = groundY - (groundY - topY) * 0.18;
      const spiralRx = isMob ? Math.min(54, w * 0.15) : Math.min(82, w * 0.08);
      const spiralRy = 18;

      if (u <= 0.18) {
        // Approach thermal at low altitude
        const t = u / 0.18;
        return {
          x: thermX + (1 - t) * (isMob ? 90 : 140),
          y: lowY + (1 - t) * 16,
          altM: Math.round(280 + t * 120),
          bank: 0.12,
          scale: 1,
          facingLeft: true
        };
      } else if (u <= 0.64) {
        // 3.5 clear rising helical loops inside the warm air column!
        const t = (u - 0.18) / 0.46;
        const angle = t * Math.PI * 2 * 3.25;
        const x = thermX + Math.cos(angle) * spiralRx * (0.85 + t * 0.25);
        const y = lowY - t * (lowY - topY) + Math.sin(angle) * spiralRy;
        const depth = Math.sin(angle); // -1 back, +1 front
        return {
          x,
          y,
          altM: Math.round(400 + t * 1800),
          bank: Math.cos(angle) * 0.32,
          scale: 0.86 + (depth + 1) * 0.16,
          facingLeft: Math.sin(angle) > 0
        };
      } else {
        // Long effortless descending glide across the sky!
        const t = (u - 0.64) / 0.36;
        const startX = thermX;
        const endX = isMob ? w * 0.1 : w * 0.09;
        const x = startX + (endX - startX) * t;
        const y = topY + Math.pow(t, 1.15) * ((lowY - topY) * 0.48);
        return {
          x,
          y,
          altM: Math.round(2200 - t * 850),
          bank: -0.14,
          scale: 1.06 - t * 0.14,
          facingLeft: true
        };
      }
    }

    function drawFlight() {
      const p = flight.p;
      const isMob = w <= 768;
      const thermX = isMob ? w * 0.62 : w * 0.44;
      const groundY = isMob ? h * 0.64 : h * 0.82;
      const topY = isMob ? h * 0.16 : h * 0.18;

      // 1. Warm Sunlit Valley Sky (smoothly transitions from Ch 3's daylight into golden warmth)
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, '#D7E0E3');
      skyGrad.addColorStop(0.45, '#EAE1CE');
      skyGrad.addColorStop(1, '#DFC092');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Subtle Afternoon Sun Disk
      const sunX = isMob ? w * 0.82 : w * 0.56;
      const sunY = h * 0.18;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 180);
      sunGlow.addColorStop(0, 'rgba(244, 184, 88, 0.55)');
      sunGlow.addColorStop(0.5, 'rgba(232, 166, 82, 0.16)');
      sunGlow.addColorStop(1, 'rgba(232, 166, 82, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath(); ctx.arc(sunX, sunY, 180, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E8A652';
      ctx.beginPath(); ctx.arc(sunX, sunY, 24, 0, Math.PI * 2); ctx.fill();

      // 2. Side-View Rift Valley Landscape Cliffs
      // Distant ridge
      ctx.fillStyle = '#B8BEA8';
      ctx.beginPath();
      ctx.moveTo(0, groundY + 12);
      ctx.quadraticCurveTo(w * 0.2, groundY - 58, w * 0.44, groundY - 22);
      ctx.quadraticCurveTo(w * 0.72, groundY - 72, w, groundY - 18);
      ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();

      // Foreground warm sun-baked valley & rocky slope under thermal
      ctx.fillStyle = '#C9A26E';
      ctx.beginPath();
      ctx.moveTo(0, groundY + 34);
      ctx.quadraticCurveTo(w * 0.24, groundY + 10, thermX - 90, groundY + 4);
      ctx.quadraticCurveTo(thermX, groundY - 16, thermX + 120, groundY + 18);
      ctx.quadraticCurveTo(w * 0.82, groundY + 26, w, groundY + 6);
      ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();

      // 3. Buttery-Smooth Rising Warm-Air Thermal Column (single soft elliptical gradient, zero banding!)
      const thermIntensity = Math.min(1, Math.max(0.25, p * 2.4));
      ctx.save();
      const colMidY = (groundY + topY) * 0.52;
      const colRy = (groundY - topY) * 0.58;
      const colRx = isMob ? 74 : 112;
      ctx.translate(thermX, colMidY);
      ctx.scale(1, colRy / colRx);
      const colGrad = ctx.createRadialGradient(0, 0, 8, 0, 0, colRx);
      colGrad.addColorStop(0, `rgba(218, 118, 56, ${(0.28 * thermIntensity).toFixed(3)})`);
      colGrad.addColorStop(0.55, `rgba(232, 166, 82, ${(0.12 * thermIntensity).toFixed(3)})`);
      colGrad.addColorStop(1, 'rgba(232, 166, 82, 0)');
      ctx.fillStyle = colGrad;
      ctx.beginPath();
      ctx.arc(0, 0, colRx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Rising convection wave ribbons & warm-air upward strokes
      ctx.save();
      ctx.strokeStyle = `rgba(204, 90, 51, ${(0.45 * thermIntensity).toFixed(2)})`;
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      for (let i = 0; i < AIR_SPECKS.length; i++) {
        const sp = AIR_SPECKS[i];
        if (!REDUCED_MOTION) {
          sp.phase += sp.speed;
          if (sp.phase > 1) sp.phase -= 1;
        }
        const y = groundY - sp.phase * (groundY - topY + 20);
        const spread = 36 + sp.phase * 48;
        const x = thermX + sp.rad * spread + Math.sin(sp.phase * 10 + i) * 7;
        const a = Math.sin(sp.phase * Math.PI) * 0.65 * thermIntensity;
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.sin(sp.phase * 8) * 3, y - sp.len);
        ctx.stroke();
      }
      ctx.restore();

      // Label under thermal column
      ctx.save();
      ctx.font = '700 12px Heebo, sans-serif';
      ctx.fillStyle = '#7A3218';
      ctx.textAlign = 'center';
      ctx.fillText('אוויר חם עולה', thermX, groundY + 26);
      ctx.restore();

      // 4. Traced Flight Trajectory Path up to current scrubbed progress p!
      ctx.save();
      ctx.beginPath();
      const steps = 110;
      const maxStep = Math.max(1, Math.floor(p * steps));
      for (let i = 0; i <= maxStep; i++) {
        const pt = sampleBirdPos(i / steps);
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.strokeStyle = 'rgba(20, 28, 33, 0.36)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 6]);
      ctx.stroke();
      ctx.restore();

      // 5. The Hero Soaring Bird — Crisp Minimalist White Stork with Slotted Dark Wingtips
      const bird = sampleBirdPos(p);
      ctx.save();
      ctx.translate(bird.x, bird.y);
      ctx.rotate(bird.bank * 0.75);
      const dir = bird.facingLeft ? 1 : -1;
      const sc = bird.scale * (isMob ? 1.15 : 1.38);
      ctx.scale(dir * sc, sc);

      // Soft atmospheric shadow under bird
      ctx.shadowColor = 'rgba(20, 28, 33, 0.18)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;

      // Far wing (swept gracefully upward, white coverts + dark primary flight feathers)
      ctx.fillStyle = '#1D252B';
      ctx.beginPath();
      ctx.moveTo(-4, -2);
      ctx.bezierCurveTo(2, -16, 16, -26, 30, -28);
      ctx.lineTo(35, -24); // slotted finger 1
      ctx.lineTo(29, -20);
      ctx.lineTo(34, -17); // slotted finger 2
      ctx.lineTo(26, -13);
      ctx.lineTo(30, -10); // slotted finger 3
      ctx.bezierCurveTo(18, -6, 8, -2, -4, -2);
      ctx.closePath();
      ctx.fill();

      // White inner coverts of far wing
      ctx.fillStyle = '#FAF6EE';
      ctx.beginPath();
      ctx.moveTo(-5, -2);
      ctx.bezierCurveTo(1, -13, 12, -20, 22, -22);
      ctx.bezierCurveTo(15, -13, 8, -7, -2, -2);
      ctx.closePath();
      ctx.fill();

      // Long trailing coral-red stork legs behind tail
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.strokeStyle = '#C84B31';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(12, 3);
      ctx.lineTo(28, 7);
      ctx.moveTo(11, 4.5);
      ctx.lineTo(26, 9.5);
      ctx.stroke();

      // Sleek streamlined white stork torso, outstretched neck & head
      ctx.fillStyle = '#FDFBF7';
      ctx.strokeStyle = 'rgba(20, 28, 33, 0.25)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(-22, -1.5); // head
      ctx.quadraticCurveTo(-12, -4.5, -2, -3.5);
      ctx.quadraticCurveTo(8, -2.5, 16, 2.5); // tail
      ctx.quadraticCurveTo(6, 6.5, -6, 4.5); // belly
      ctx.quadraticCurveTo(-15, 2.5, -22, 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sharp coral-red pointed bill
      ctx.fillStyle = '#CC4E35';
      ctx.beginPath();
      ctx.moveTo(-21, -1.6);
      ctx.lineTo(-33, 0.4);
      ctx.lineTo(-21, 1.1);
      ctx.closePath();
      ctx.fill();

      // Tiny crisp eye
      ctx.fillStyle = '#141C21';
      ctx.beginPath();
      ctx.arc(-19.5, -0.5, 0.9, 0, Math.PI * 2);
      ctx.fill();

      // Near wing (gracefully arched forward/downward with crisp white leading edge & dark slotted tips)
      ctx.fillStyle = '#1D252B';
      ctx.beginPath();
      ctx.moveTo(-7, 1);
      ctx.bezierCurveTo(-4, 14, 4, 24, 15, 28);
      ctx.lineTo(19, 25); // finger 1
      ctx.lineTo(15, 21);
      ctx.lineTo(20, 19); // finger 2
      ctx.lineTo(15, 15);
      ctx.lineTo(19, 13); // finger 3
      ctx.bezierCurveTo(11, 8, 5, 3, -2, 0);
      ctx.closePath();
      ctx.fill();

      // Crisp ivory-white leading coverts of near wing
      ctx.fillStyle = '#FAF6EE';
      ctx.beginPath();
      ctx.moveTo(-7, 1);
      ctx.bezierCurveTo(-4, 11, 2, 18, 10, 22);
      ctx.bezierCurveTo(7, 12, 3, 5, -2, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(20, 28, 33, 0.22)';
      ctx.lineWidth = 0.7;
      ctx.stroke();

      ctx.restore();

      // 6. Clean Minimalist Vertical Altitude Meter (Left Edge — Zero Boxes!)
      const meterX = isMob ? 36 : 64;
      const meterTop = topY;
      const meterBot = groundY;
      const altNorm = Math.max(0, Math.min(1, (bird.altM - 200) / 2000));
      const markerY = meterBot - altNorm * (meterBot - meterTop);

      ctx.save();
      // Vertical hairline track
      ctx.strokeStyle = 'rgba(20, 28, 33, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(meterX, meterTop); ctx.lineTo(meterX, meterBot); ctx.stroke();

      // Active altitude fill bar
      ctx.strokeStyle = '#CC5A33';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(meterX, meterBot); ctx.lineTo(meterX, markerY); ctx.stroke();

      // Scale ticks (0, 1000, 2000)
      ctx.font = '300 11px Heebo, sans-serif';
      ctx.fillStyle = 'rgba(20, 28, 33, 0.56)';
      ctx.textAlign = 'left';
      [0, 1000, 2000].forEach((m) => {
        const ty = meterBot - (m / 2000) * (meterBot - meterTop);
        ctx.beginPath(); ctx.moveTo(meterX - 5, ty); ctx.lineTo(meterX + 5, ty); ctx.strokeStyle = 'rgba(20,28,33,0.3)'; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillText(`${m} מ׳`, meterX + 10, ty + 4);
      });

      // Live current altitude readout badge next to marker
      ctx.beginPath(); ctx.arc(meterX, markerY, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#CC5A33'; ctx.fill();
      ctx.font = '900 15px Heebo, sans-serif';
      ctx.fillStyle = '#141C21';
      ctx.fillText(`${bird.altM.toLocaleString('he-IL')} מ׳`, meterX + 14, markerY + 5);
      ctx.restore();
    }

    function loop() { if (!REDUCED_MOTION) time += 0.02; drawFlight(); requestAnimationFrame(loop); }
    resize();
    window.addEventListener('resize', resize);

    if (REDUCED_MOTION) { drawFlight(); return; }
    requestAnimationFrame(loop);

    gsap.to(flight, {
      p: 1,
      ease: 'none',
      scrollTrigger: { trigger: '#chapter-4', start: 'top top', end: 'bottom bottom', scrub: 0.45 }
    });
  }

  /* ========================================================================
     CHAPTER 5: A YEAR IN THE SKY — Articulated Species Flocks in Flight
     Phase 1: January with 3-layer Common Crane (Grus grus) flock + click-to-open
     ======================================================================== */
  function setupChapter5() {
    const section = document.getElementById('chapter-5');
    const canvas = document.getElementById('year-canvas');
    const ctx = canvas.getContext('2d');
    const monthNameEl = document.getElementById('year-month-name');
    const monthCapEl = document.getElementById('year-month-caption');
    const dirLineEl = document.getElementById('year-direction-line');
    const railEl = document.getElementById('year-month-rail');

    let w = 1280, h = 720;
    const months = DATA.migrationOverview.monthlyPhenology;

    const MONTH_META = [
      { dir: 'חריפה בישראל', short: 'עשרות אלפי עגורים באגמון החולה וציפורי שיר אירופיות בגינות.', sky: [[14, 30, 54], [38, 68, 98], [94, 128, 152]], flightDir: 1, pitch: 0 },
      { dir: 'תחילת נדידת האביב · צפונה', short: 'סיסי החומות שבים לכותל ועיטי ערבות פותחים את עונת אילת.', sky: [[18, 42, 74], [52, 92, 128], [148, 168, 174]], flightDir: 1, pitch: -0.05 },
      { dir: 'נדידת אביב · צפונה', short: 'מאות אלפי חסידות לבנות ועקבים מזרחיים שוטפים את שמי אילת.', sky: [[22, 62, 102], [74, 134, 174], [214, 198, 156]], flightDir: 1, pitch: -0.08 },
      { dir: 'שיא האביב · צפונה', short: 'מיליוני ציפורי שיר, שרקרקים ודורסים חוצים את המדבר צפונה.', sky: [[26, 78, 124], [96, 158, 196], [234, 212, 162]], flightDir: 1, pitch: -0.08 },
      { dir: 'סוף האביב · צפונה', short: 'שיא איות הצרעים באביב ותחילת עונת הקינון ברחבי הארץ.', sky: [[32, 92, 138], [116, 172, 204], [242, 216, 158]], flightDir: 1, pitch: -0.06 },
      { dir: 'קיץ · עונת קינון', short: 'שמיים רגועים יחסית בזמן שהמינים היציבים והמקייצים מגדלים גוזלים.', sky: [[36, 98, 146], [126, 180, 210], [246, 214, 148]], flightDir: 1, pitch: 0 },
      { dir: 'שיא הקיץ', short: 'היציבים פעילים בשעות הבוקר ובסוף החודש מתחילה תנועה ראשונה דרומה.', sky: [[38, 90, 134], [134, 172, 196], [244, 196, 126]], flightDir: 1, pitch: 0 },
      { dir: 'פתיחת הסתיו · דרומה', short: 'להקות ענק של חסידות לבנות פותחות את זרם הסתיו דרומה.', sky: [[30, 56, 94], [126, 114, 124], [238, 170, 102]], flightDir: -1, pitch: 0.07 },
      { dir: 'שיא הסתיו · דרומה', short: 'מאות אלפי איות צרעים ועיטי חורש ממלאים את שמי ישראל.', sky: [[22, 36, 66], [138, 78, 66], [236, 150, 84]], flightDir: -1, pitch: 0.08 },
      { dir: 'סתיו · דרומה', short: 'עשרות אלפי שקנאים חונים לתדלוק והעגורים נוחתים בעמק החולה.', sky: [[18, 30, 56], [112, 68, 72], [220, 138, 86]], flightDir: -1, pitch: 0.07 },
      { dir: 'סוף הסתיו · התבססות', short: 'אדומי-חזה, נחליאלים ועגורים מתמקמים בישראל לחודשי החורף.', sky: [[13, 24, 46], [56, 62, 86], [156, 118, 98]], flightDir: -1, pitch: 0.04 },
      { dir: 'ליל חורף בישראל', short: 'עמק החולה, בריכות החוף ובריכות אילת מלאים בעופות מים חורפים.', sky: [[9, 19, 38], [24, 46, 76], [62, 92, 122]], flightDir: 1, pitch: 0 }
    ];

    railEl.innerHTML = MONTH_SHORT
      .map((m, i) => `<button class="ym-tick ${i === 0 ? 'active' : ''}" data-ym="${i}">${m}</button>`)
      .join('');

    const yearState = { monthFloat: 0 };
    let lastRenderedMonth = -1;
    let allMonthFlocks = [];
    let leadHitTargets = [];
    let hoveredBirdId = null;
    let animTime = 0;
    let lastTs = 0;
    let isOnScreen = true;
    let rafId = null;

    function smoothstep(x) {
      const t = Math.max(0, Math.min(1, x));
      return t * t * (3 - 2 * t);
    }

    function updateMonthUI(idx) {
      if (idx === lastRenderedMonth) return;
      lastRenderedMonth = idx;
      monthNameEl.textContent = months[idx].nameHe;
      monthCapEl.textContent = MONTH_META[idx].short;
      dirLineEl.textContent = MONTH_META[idx].dir;
      railEl.querySelectorAll('.ym-tick').forEach((btn, i) => btn.classList.toggle('active', i === idx));
    }

    railEl.querySelectorAll('[data-ym]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.ym);
        if (REDUCED_MOTION) {
          yearState.monthFloat = idx;
          updateMonthUI(idx);
          drawYear();
          return;
        }
        const top = section.offsetTop;
        const maxScroll = Math.max(1, section.offsetHeight - window.innerHeight);
        window.scrollTo({ top: top + (idx / 11) * maxScroll, behavior: 'smooth' });
      });
    });

    function lerp(a, b, t) { return a + (b - a) * t; }
    function lerpRGB(c1, c2, t) {
      return `rgb(${Math.round(lerp(c1[0], c2[0], t))},${Math.round(lerp(c1[1], c2[1], t))},${Math.round(lerp(c1[2], c2[2], t))})`;
    }

    function rebuildFlocks() {
      const isMob = w <= 768;
      allMonthFlocks = MONTH_META.map((m, idx) => window.YearSkyFlock.buildMonthFlock(idx, isMob, m.flightDir));
    }

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      w = Math.max(320, Math.floor(rect.width));
      h = Math.max(320, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rebuildFlocks();
      drawYear();
    }

    function findHitTarget(px, py) {
      // Iterate in reverse so foreground (lead) bird wins over background if ever near
      for (let i = leadHitTargets.length - 1; i >= 0; i--) {
        const hb = leadHitTargets[i];
        if (px >= hb.x1 && px <= hb.x2 && py >= hb.y1 && py <= hb.y2) return hb.id;
      }
      return null;
    }

    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      const hit = findHitTarget(e.clientX - r.left, e.clientY - r.top);
      hoveredBirdId = hit;
      canvas.style.cursor = hit ? 'pointer' : 'default';
    });

    canvas.addEventListener('mouseleave', () => {
      hoveredBirdId = null;
      canvas.style.cursor = 'default';
    });

    canvas.addEventListener('click', (e) => {
      const r = canvas.getBoundingClientRect();
      const hit = findHitTarget(e.clientX - r.left, e.clientY - r.top);
      if (hit) openBirdPanel(hit);
    });

    function drawYear() {
      const mf = Math.max(0, Math.min(11, yearState.monthFloat));
      const i0 = Math.floor(mf);
      const i1 = Math.min(11, i0 + 1);
      const frac = mf - i0;
      const activeIdx = Math.round(mf);
      updateMonthUI(activeIdx);

      // 1. Smoothly Interpolated 12-Month Sky Gradient
      const s0 = MONTH_META[i0].sky;
      const s1 = MONTH_META[i1].sky;
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, lerpRGB(s0[0], s1[0], frac));
      grad.addColorStop(0.55, lerpRGB(s0[1], s1[1], frac));
      grad.addColorStop(1, lerpRGB(s0[2], s1[2], frac));
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      const midTint = [
        Math.round(lerp(s0[1][0], s1[1][0], frac)),
        Math.round(lerp(s0[1][1], s1[1][1], frac)),
        Math.round(lerp(s0[1][2], s1[1][2], frac))
      ];

      leadHitTargets = [];

      // 2. Render only visible active/transitioning month flocks (|mf - m| < 0.96 -> max 2 months at 60fps!)
      const DWELL = 0.22; // Comfortable dwell plateau around each month center so NO head/beak ever clips!
      for (let m = 0; m < 12; m++) {
        const delta = mf - m; // <0: approaching from previous month | 0: active | >0: exiting to next month
        if (Math.abs(delta) >= 0.96) continue;

        const meta = MONTH_META[m];
        const flock = allMonthFlocks[m];
        if (!flock) continue;

        // Smooth fly-in (-1 -> 0) and fly-out (0 -> +1) curve with clean center dwell!
        let travel = 0;
        if (delta > DWELL) {
          travel = smoothstep((delta - DWELL) / (0.96 - DWELL));
        } else if (delta < -DWELL) {
          travel = -smoothstep((-delta - DWELL) / (0.96 - DWELL));
        }

        // dir = +1 means birds face LEFT (fly from right -> left, so travel>0 moves -x)
        // dir = -1 means birds face RIGHT (fly from left -> right, so travel>0 moves +x)
        const dir = meta.flightDir;
        const pitch = meta.pitch;

        for (let i = 0; i < flock.length; i++) {
          const b = flock[i];
          const targetPxW = w * b.sizePct;
          const sc = targetPxW / (b.localLen || 220);

          // Scroll moves flock smoothly across full viewport width in its natural flight direction
          const spanX = w * 1.38 * b.speedMul;
          const scrollDx = -dir * travel * spanX;
          const scrollDy = travel * h * (pitch * 2.2) * b.speedMul;

          // Subtle gentle living drift even when scrolling stops
          const idleX = REDUCED_MOTION ? 0 : Math.sin(animTime * 0.36 + b.phaseOffset) * (b.isLead ? 8 : 5);
          const idleY = REDUCED_MOTION ? 0 : Math.cos(animTime * 0.48 + b.phaseOffset) * (b.isLead ? 5 : 3);

          const cx = b.xBase * w + scrollDx + idleX;
          const cy = b.yBase * h + scrollDy + idleY;

          // Cull cleanly if fully outside screen
          if (cx + targetPxW * 0.85 < -30 || cx - targetPxW * 0.85 > w + 30) continue;

          const phase = REDUCED_MOTION ? (0.45 + b.phaseOffset * 0.5) : (animTime * b.freq + b.phaseOffset);

          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(pitch);
          ctx.scale(dir * sc, sc);
          window.YearSkyFlock.drawSpeciesInFlight(ctx, b.id, phase, {
            depthMix: b.depthMix,
            skyTint: midTint
          });
          ctx.restore();

          // Species label next to each Lead Bird + Click Hitbox (only when cleanly inside viewport)
          if (b.isLead && b.labelHe && Math.abs(travel) < 0.72) {
            const isHovered = hoveredBirdId === b.id;
            const halfW = targetPxW * 0.5;
            const halfH = Math.max(38, targetPxW * 0.28);

            // Clamp label strictly inside safe corridor (never over top-right text, raised month rail, or Next button)
            const labelX = Math.max(58, Math.min(w - 58, cx));
            const labelY = Math.min(h - 148, Math.max(h * 0.34, cy + halfH * 0.68));
            const labelAlpha = Math.max(0, 1 - Math.abs(travel) * 1.45);

            ctx.save();
            ctx.globalAlpha = labelAlpha;
            ctx.font = '700 13.5px Heebo, sans-serif';
            ctx.textAlign = 'center';
            const textW = ctx.measureText(b.labelHe).width;

            // Crisp readable label over both dark winter & bright summer skies
            ctx.shadowColor = 'rgba(9, 21, 38, 0.82)';
            ctx.shadowBlur = 9;
            ctx.fillStyle = isHovered ? '#E8A652' : '#F7F5F0';
            ctx.fillText(b.labelHe, labelX, labelY);

            ctx.strokeStyle = isHovered ? '#E8A652' : 'rgba(247, 245, 240, 0.42)';
            ctx.lineWidth = isHovered ? 1.8 : 1;
            ctx.beginPath();
            ctx.moveTo(labelX - textW * 0.5, labelY + 5);
            ctx.lineTo(labelX + textW * 0.5, labelY + 5);
            ctx.stroke();
            ctx.restore();

            if (labelAlpha > 0.35) {
              leadHitTargets.push({
                id: b.id,
                x1: cx - halfW,
                x2: cx + halfW,
                y1: cy - halfH,
                y2: Math.max(cy + halfH, labelY + 14)
              });
            }
          }
        }
      }
    }

    function loop(ts) {
      if (!isOnScreen) {
        rafId = null;
        return;
      }
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (!REDUCED_MOTION) animTime += dt;
      drawYear();
      rafId = requestAnimationFrame(loop);
    }

    function startLoop() {
      if (REDUCED_MOTION || rafId) return;
      lastTs = 0;
      rafId = requestAnimationFrame(loop);
    }

    function stopLoop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    // Pause animation completely whenever Chapter 5 is off screen!
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          isOnScreen = entries[0].isIntersecting;
          if (isOnScreen) startLoop();
          else stopLoop();
        },
        { rootMargin: '140px 0px' }
      );
      obs.observe(section);
    }

    resize();
    window.addEventListener('resize', resize);
    updateMonthUI(0);

    if (REDUCED_MOTION) {
      drawYear();
      return;
    }

    startLoop();

    const ch5Tween = gsap.to(yearState, {
      monthFloat: 11,
      ease: 'none',
      scrollTrigger: {
        trigger: '#chapter-5',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.4,
        onUpdate: () => {
          if (isOnScreen) drawYear();
        }
      }
    });
    ch5ScrollTrigger = ch5Tween.scrollTrigger;
  }

  /* ========================================================================
     CHAPTER 6: BIRDS NEAR YOU — Clear Large Map + Season Selector
     ======================================================================== */
  function setupChapter6() {
    let regionId = 'hula';
    let season = 'autumn';
    let customLabel = null;

    const input = document.getElementById('near-location-input');
    const ac = document.getElementById('near-autocomplete');

    function render() {
      const h = DATA.hotspots.find((x) => x.id === regionId) || DATA.hotspots[0];

      document.querySelectorAll('#near-map-pins .near-pin').forEach((p) => {
        p.classList.toggle('active', p.dataset.region === h.id);
      });
      document.querySelectorAll('#near-season-switch .season-tab').forEach((b) => {
        b.classList.toggle('active', b.dataset.season === season);
      });

      const rank = { high: 3, medium: 2, low: 1, none: 0 };
      const matched = DATA.birds
        .filter((b) => ((b.regionsBySeason && b.regionsBySeason[season]) || []).includes(h.id) && b.seasonalPresence[season] !== 'none')
        .sort((a, b) => rank[b.seasonalPresence[season]] - rank[a.seasonalPresence[season]]);

      document.getElementById('near-region-title').textContent = `${customLabel || h.nameHe} · ${SEASON_LABELS[season]}`;
      document.getElementById('near-region-count').textContent = `${matched.length} מינים`;

      const grid = document.getElementById('near-birds-grid');
      grid.innerHTML = matched
        .map((b) => `
          <button class="near-bird-item" data-open-bird="${b.id}">
            <span class="near-bird-art">${window.getBirdArtHTML(b, 'minimal')}</span>
            <span style="min-width:0;">
              <strong style="display:block; font-size:0.98rem;">${b.nameHe}</strong>
              <span style="display:block; font-size:0.78rem; font-weight:300; opacity:0.68;">${b.wingspanAvgCm} ס״מ</span>
            </span>
          </button>`)
        .join('');

      grid.querySelectorAll('[data-open-bird]').forEach((btn) => {
        btn.addEventListener('click', () => openBirdPanel(btn.dataset.openBird));
      });
    }

    document.querySelectorAll('#near-map-pins .near-pin').forEach((pin) => {
      pin.addEventListener('click', () => {
        regionId = pin.dataset.region;
        customLabel = null;
        input.value = '';
        ac.classList.remove('open');
        render();
      });
    });

    document.querySelectorAll('#near-season-switch .season-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        season = btn.dataset.season;
        ac.classList.remove('open');
        render();
      });
    });

    input.addEventListener('input', () => {
      const q = input.value.trim();
      if (!q) { ac.classList.remove('open'); return; }
      const seen = new Set();
      const matches = DATA.locationAliases
        .filter((a) => {
          if (!(a.query.includes(q) || a.displayHe.includes(q))) return false;
          if (seen.has(a.displayHe)) return false;
          seen.add(a.displayHe);
          return true;
        })
        .slice(0, 6);

      if (matches.length) {
        ac.innerHTML = matches.map((m) => `<button class="near-ac-item" data-r="${m.regionId}" data-l="${m.displayHe}">${m.displayHe}</button>`).join('');
        ac.classList.add('open');
        regionId = matches[0].regionId;
        customLabel = matches[0].displayHe;
        render();

        ac.querySelectorAll('[data-r]').forEach((it) => {
          it.addEventListener('click', () => {
            regionId = it.dataset.r;
            customLabel = it.dataset.l;
            input.value = it.dataset.l;
            ac.classList.remove('open');
            render();
          });
        });
      } else {
        ac.classList.remove('open');
      }
    });

    input.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === 'Escape') ac.classList.remove('open'); });
    document.addEventListener('click', (e) => { if (!e.target.closest('.near-search-wrap')) ac.classList.remove('open'); });

    render();
  }

  /* ========================================================================
     CHAPTER 7: ALL 38 BIRDS — Visual Grid with Search & Filters
     ======================================================================== */
  function setupChapter7() {
    let activeCat = 'all';
    let query = '';

    const filterRow = document.getElementById('cat-filter-row');
    const grid = document.getElementById('birds-visual-grid');

    function renderFilters() {
      filterRow.innerHTML = DATA.categories
        .map((c) => {
          const cnt = c.id === 'all' ? DATA.birds.length : DATA.birds.filter((b) => b.category === c.id).length;
          return `<button class="cat-pill ${c.id === activeCat ? 'active' : ''}" data-cat="${c.id}">${c.labelHe} (${cnt})</button>`;
        })
        .join('');

      filterRow.querySelectorAll('[data-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeCat = btn.dataset.cat;
          renderFilters();
          renderGrid();
        });
      });
    }

    function renderGrid() {
      const list = DATA.birds.filter((b) => {
        const catOk = activeCat === 'all' || b.category === activeCat;
        const qOk = !query || b.nameHe.includes(query) || b.scientificName.toLowerCase().includes(query) || b.nameEn.toLowerCase().includes(query);
        return catOk && qOk;
      });

      grid.innerHTML = list
        .map((b) => {
          const spCount = window.GalleryApp ? window.GalleryApp.getPhotosForSpecies(b.id).length : 0;
          const camBadge = spCount > 0
            ? `<span class="bird-cam-badge" title="${spCount} צילומים" aria-label="כולל צילומים"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg></span>`
            : '';
          return `
          <button class="bird-grid-item" data-open-bird="${b.id}">
            ${isStamped(b.id) ? '<span class="nb-dot" title="בפנקס שלי"></span>' : ''}
            ${camBadge}
            <span class="bird-grid-art">${window.getBirdArtHTML(b, 'minimal')}</span>
            <span class="bird-grid-name">${b.nameHe}</span>
            <span class="bird-grid-meta">
              <span>${b.wingspanAvgCm} ס״מ</span>
              <span>${b.maxMigrationKm ? 'נודד' : 'יציב'}</span>
            </span>
          </button>`;
        })
        .join('');

      grid.querySelectorAll('[data-open-bird]').forEach((btn) => {
        btn.addEventListener('click', () => openBirdPanel(btn.dataset.openBird));
      });
    }

    document.getElementById('birds-search-input').addEventListener('input', (e) => {
      query = e.target.value.trim().toLowerCase();
      renderGrid();
    });

    notebookListeners.push(renderGrid);
    renderFilters();
    renderGrid();
  }

  /* ========================================================================
     Center-Screen Text Step Activation (Chapters 2, 3, 4 — Strictly 50% Center!)
     ======================================================================== */
  function setupCenterStepTriggers() {
    if (REDUCED_MOTION || !window.ScrollTrigger) return;

    function activateCaption(prefix, stepKey) {
      document.querySelectorAll(`.story-caption[data-caption^="${prefix}-"]`).forEach((el) => {
        el.classList.toggle('is-active', el.dataset.caption === stepKey);
      });
    }

    document.querySelectorAll('.step-trigger').forEach((triggerEl) => {
      const stepKey = triggerEl.dataset.step;
      const prefix = stepKey.split('-')[0];

      const st = ScrollTrigger.create({
        trigger: triggerEl,
        start: 'top center',
        end: 'bottom center',
        onEnter: () => activateCaption(prefix, stepKey),
        onEnterBack: () => activateCaption(prefix, stepKey),
        onLeave: () => {
          if (!triggerEl.nextElementSibling) activateCaption(prefix, stepKey);
        },
        onLeaveBack: () => {
          if (!triggerEl.previousElementSibling) {
            document.querySelectorAll(`.story-caption[data-caption^="${prefix}-"]`).forEach((el) => el.classList.remove('is-active'));
          }
        }
      });
      stepTriggersByKey[stepKey] = st;
    });
  }

  /* ========================================================================
     Presentation "Next" Button — Smooth Real-Page Scroll Between Story Stops
     - Never locks scroll, never calls preventDefault on scroll events
     - Immediately cancels on wheel, touch, scrollbar drag, or scroll keys
     ======================================================================== */
  function setupNextStopButton() {
    const btn = document.getElementById('next-stop-btn');
    if (!btn) return;

    let stops = [];
    let animRaf = null;
    let activeTargetIdx = -1;
    let lastWrittenY = null;

    function getDocMaxY() {
      return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    }

    function clampY(y) {
      return Math.max(0, Math.min(getDocMaxY(), Math.round(y)));
    }

    function stepPos(key, frac) {
      const st = stepTriggersByKey[key];
      if (st && typeof st.start === 'number' && typeof st.end === 'number') {
        return clampY(st.start + (st.end - st.start) * frac);
      }
      const el = document.querySelector(`.step-trigger[data-step="${key}"]`);
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      return clampY(top - window.innerHeight * 0.5 + rect.height * frac);
    }

    function computeStops() {
      const list = [];
      const push = (id, y) => {
        if (typeof y === 'number' && !Number.isNaN(y)) {
          list.push({ id, y: clampY(y) });
        }
      };

      // 1. Opening
      push('ch1-open', 0);

      // 2. Chapter 2 — The Journey (Europe/Siberia -> Africa -> Zoom to Israel)
      push('2-0', stepPos('2-0', 0.55));
      push('2-1', stepPos('2-1', 0.55));
      push('2-2', stepPos('2-2', 0.78));

      // 3. Chapter 3 — Why Here (Sea -> Desert -> Israel Corridor)
      push('3-0', stepPos('3-0', 0.55));
      push('3-1', stepPos('3-1', 0.55));
      push('3-2', stepPos('3-2', 0.78));

      // 4. Chapter 4 — How They Fly (Warm Air -> Thermal Spiral -> Long Glide)
      push('4-0', stepPos('4-0', 0.50));
      push('4-1', stepPos('4-1', 0.55));
      push('4-2', stepPos('4-2', 0.80));

      // 5. Chapter 5 — All 12 Months (Derived directly from ScrollTrigger start/end)
      const ch5El = document.getElementById('chapter-5');
      const ch5Start = ch5ScrollTrigger ? ch5ScrollTrigger.start : (ch5El ? ch5El.offsetTop : null);
      const ch5End = ch5ScrollTrigger ? ch5ScrollTrigger.end : (ch5El ? ch5El.offsetTop + Math.max(0, ch5El.offsetHeight - window.innerHeight) : null);
      if (ch5Start !== null && ch5End !== null) {
        for (let m = 0; m < 12; m++) {
          push(`5-m${m}`, ch5Start + (m / 11) * (ch5End - ch5Start));
        }
      }

      // 6. Chapter 6 — Birds Near You
      const ch6El = document.getElementById('chapter-6');
      if (ch6El) push('ch6-near', ch6El.offsetTop);

      // 7. Chapter 7 — All 38 Birds
      const ch7El = document.getElementById('chapter-7');
      if (ch7El) push('ch7-all', ch7El.offsetTop);

      // 8. Chapter 8 — Through My Lens (End of story)
      const ch8El = document.getElementById('chapter-8');
      if (ch8El) push('ch8-lens', ch8El.offsetTop);

      // Ensure strictly ascending order with clean minimum separation
      stops = list
        .sort((a, b) => a.y - b.y)
        .filter((s, idx, arr) => idx === 0 || s.y - arr[idx - 1].y > 16);

      updateVisibility();
    }

    function cancelAutoScroll() {
      if (animRaf) {
        cancelAnimationFrame(animRaf);
        animRaf = null;
      }
      activeTargetIdx = -1;
      lastWrittenY = null;
    }

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function scrollToStop(idx) {
      if (idx < 0 || idx >= stops.length) return;
      const targetY = stops[idx].y;

      if (REDUCED_MOTION) {
        cancelAutoScroll();
        window.scrollTo({ top: targetY, behavior: 'auto' });
        updateVisibility();
        return;
      }

      if (animRaf) cancelAnimationFrame(animRaf);

      activeTargetIdx = idx;
      const startY = window.scrollY;
      const dist = targetY - startY;
      if (Math.abs(dist) < 4) {
        cancelAutoScroll();
        updateVisibility();
        return;
      }

      // Duration: ~1.2s–2.5s depending on scroll distance so every animation reads clearly
      const duration = Math.max(1200, Math.min(2500, 1200 + (Math.abs(dist) / 1450) * 950));
      const startTime = performance.now();
      lastWrittenY = startY;

      function step(now) {
        // Detect manual scrollbar drag or external scroll jump -> immediately yield to user!
        if (lastWrittenY !== null && Math.abs(window.scrollY - lastWrittenY) > 10) {
          cancelAutoScroll();
          return;
        }

        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / duration);
        const nextY = startY + dist * easeInOutCubic(t);
        lastWrittenY = nextY;
        window.scrollTo({ top: nextY, behavior: 'instant' });

        if (t < 1) {
          animRaf = requestAnimationFrame(step);
        } else {
          cancelAutoScroll();
          updateVisibility();
        }
      }

      animRaf = requestAnimationFrame(step);
    }

    function findNextStopIndex() {
      if (animRaf && activeTargetIdx >= 0) {
        return Math.min(stops.length - 1, activeTargetIdx + 1);
      }
      const curY = window.scrollY;
      for (let i = 0; i < stops.length; i++) {
        if (stops[i].y > curY + 28) return i;
      }
      return -1;
    }

    function updateVisibility() {
      const birdOpen = document.getElementById('bird-panel').classList.contains('open');
      const nbOpen = document.getElementById('notebook-panel').classList.contains('open');
      const lbOpen = window.GalleryApp ? window.GalleryApp.isLightboxOpen() : false;
      const ch8El = document.getElementById('chapter-8');
      const atLens = ch8El ? ch8El.getBoundingClientRect().top <= window.innerHeight * 0.35 : false;
      const lastY = stops.length ? stops[stops.length - 1].y : getDocMaxY();
      const atEnd = atLens || window.scrollY >= lastY - 36 || (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40);
      const hide = birdOpen || nbOpen || lbOpen || atEnd;

      btn.classList.toggle('is-hidden', hide);
      btn.setAttribute('aria-hidden', String(hide));
      btn.tabIndex = hide ? -1 : 0;
    }

    // Native button click handles pointer, Enter, and Space cleanly!
    btn.addEventListener('click', () => {
      if (!stops.length) computeStops();
      const nextIdx = findNextStopIndex();
      if (nextIdx >= 0) scrollToStop(nextIdx);
    });

    // Immediate cancellation on ANY user scroll gesture (passive, ZERO preventDefault!)
    window.addEventListener('wheel', cancelAutoScroll, { passive: true });
    window.addEventListener('touchstart', cancelAutoScroll, { passive: true });
    window.addEventListener('touchmove', cancelAutoScroll, { passive: true });

    const SCROLL_KEYS = new Set(['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' ']);
    window.addEventListener('keydown', (e) => {
      if (!animRaf) return;
      if (!SCROLL_KEYS.has(e.key)) return;
      // Let Space/Enter on the Next button itself advance to the following stop!
      if ((e.key === ' ' || e.key === 'Enter') && document.activeElement === btn) return;
      cancelAutoScroll();
    });

    // Cancel if user clicks any navbar anchor or month rail tick
    document.querySelectorAll('.nav-ch, .nav-brand, .ym-tick').forEach((el) => {
      el.addEventListener('click', cancelAutoScroll);
    });

    window.addEventListener('scroll', updateVisibility, { passive: true });
    window.addEventListener('resize', () => {
      cancelAutoScroll();
      computeStops();
    });

    if (window.ScrollTrigger) {
      ScrollTrigger.addEventListener('refresh', computeStops);
    }

    panelVisibilityListeners.push(() => {
      cancelAutoScroll();
      updateVisibility();
    });

    computeStops();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (window.ScrollTrigger) ScrollTrigger.refresh();
        else computeStops();
      });
    }
  }

  /* ========================================================================
     Boot
     ======================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    setupNavbar();
    setupNotebookPanel();
    setupBirdPanel();
    setupChapter1();
    setupChapter2();
    setupChapter3();
    setupChapter4();
    setupChapter5();
    setupChapter6();
    if (window.GalleryApp) {
      window.GalleryApp.init({
        openBirdPanel,
        onLightboxToggle: () => notifyPanelChange(),
      });
    }
    setupChapter7();
    setupCenterStepTriggers();
    setupNextStopButton();
  });
})();
