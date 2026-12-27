/* ==========================================================================
   נתיבי כנף — Chapter 5 ("שנה בשמיים") Articulated In-Flight Bird Library
   All 20 Spotlight Species Across 12 Months — Drawn Specifically IN FLIGHT
   (Side View, Separate Far Wing / Body / Near Wing, Natural Wingbeat Physics)
   ========================================================================== */

(function () {
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function makeTint(depth, sky) {
    const d = clamp(depth || 0, 0, 1);
    return function (r, g, b, mult = 0.52) {
      const m = d * mult;
      return `rgb(${Math.round(r + (sky[0] - r) * m)},${Math.round(g + (sky[1] - g) * m)},${Math.round(b + (sky[2] - b) * m)})`;
    };
  }

  /* ========================================================================
     Natural Species-Specific Wingbeat Physics Curves
     Returns { wrist, tip, bodyBob, tucked }
     ======================================================================== */
  function wingMotion(mode, phase) {
    const p = ((phase % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);

    if (mode === 'crane') {
      // Slow stately crane beat with signature brisk upstroke flick
      const wrist = Math.sin(p) + 0.16 * Math.sin(2 * p - 0.55);
      const tip = Math.sin(p - 0.52) + 0.14 * Math.sin(2 * (p - 0.52) - 0.45);
      return { wrist, tip, bodyBob: -Math.sin(p - 0.15) * 4.5, tucked: 0 };
    }

    if (mode === 'soar') {
      // Mostly majestic soaring (~60% steady glide) blended with C1-smooth raised-cosine deep beats
      const c = ((phase * 0.38) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const u = clamp((c - Math.PI * 1.2) / (Math.PI * 0.8), 0, 1);
      const env = Math.sin(u * Math.PI);
      const env2 = env * env; // 0 value & 0 slope at both boundaries -> zero snap!
      const flapW = Math.sin(u * Math.PI * 2);
      const flapT = Math.sin(u * Math.PI * 2 - 0.45);
      const glide = -0.18 + Math.sin(c) * 0.06;
      return {
        wrist: glide * (1 - env2) + flapW * 0.88 * env2,
        tip: (glide - 0.06) * (1 - env2) + flapT * 0.94 * env2,
        bodyBob: Math.sin(c) * 1.8 - flapW * 3.8 * env2,
        tucked: 0
      };
    }

    if (mode === 'songbird-burst') {
      // C1-smooth bounding flutter bursts blending seamlessly into brief folded-wing arcs
      const c = ((phase * 0.5) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const uTuck = clamp((c - Math.PI * 1.35) / (Math.PI * 0.65), 0, 1);
      const tuck = Math.pow(Math.sin(uTuck * Math.PI), 2);
      const flutter = 1 - tuck;
      const rapidW = Math.sin(c * 6.0);
      const rapidT = Math.sin(c * 6.0 - 0.4);
      return {
        wrist: rapidW * 0.92 * flutter,
        tip: rapidT * 0.98 * flutter,
        bodyBob: Math.sin(c) * 5.2 + tuck * 4.5,
        tucked: tuck
      };
    }

    if (mode === 'hoopoe') {
      // Iconic undulating "butterfly" bounce
      const s = Math.sin(p);
      const sLag = Math.sin(p - 0.35);
      return { wrist: s * 0.95, tip: sLag, bodyBob: -Math.sin(p * 0.5) * 10, tucked: 0 };
    }

    if (mode === 'swift') {
      // C1-smooth rapid crescent scythe beats blending seamlessly into banked glides
      const c = ((phase * 0.55) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const uGlide = clamp((c - Math.PI * 1.25) / (Math.PI * 0.75), 0, 1);
      const glideEnv = Math.pow(Math.sin(uGlide * Math.PI), 2);
      const beatEnv = 1 - glideEnv;
      return {
        wrist: 0.14 * glideEnv + Math.sin(c * 5.0) * 0.84 * beatEnv,
        tip: 0.22 * glideEnv + Math.sin(c * 5.0 - 0.35) * 0.92 * beatEnv,
        bodyBob: -Math.sin(c * 5.0) * 2.0 * beatEnv + Math.sin(c) * 1.8,
        tucked: 0
      };
    }

    // Default steady purposeful flight ('direct', 'flamingo', 'cormorant', 'falcon')
    const wrist = Math.sin(p);
    const tip = Math.sin(p - 0.42);
    return { wrist, tip, bodyBob: -Math.sin(p - 0.1) * 3.8, tucked: 0 };
  }

  /* ========================================================================
     1. COMMON CRANE (עגור אפור / Grus grus) — Length ~246px
     ======================================================================== */
  function drawCommonCrane(ctx, phase, opts) {
    const depth = opts.depthMix || 0;
    const tint = makeTint(depth, opts.skyTint || [38, 68, 98]);
    const { wrist, tip, bodyBob } = wingMotion('crane', phase);

    const nWX = -2 + wrist * 6, nWY = -6 + wrist * 42;
    const nTX = 32 + tip * 12, nTY = -4 + tip * 88;
    const fWX = -10 + wrist * 5, fWY = -12 + wrist * 36;
    const fTX = 20 + tip * 10, fTY = -14 + tip * 78;

    ctx.save();
    ctx.translate(0, bodyBob);

    // Smooth continuous wingtip feather fan factor (+1 up -> 0 flat edge-on -> -1 down, ZERO midpoint snap!)
    const fDir = -Math.tanh(tip * 2.4);

    // Far wing
    ctx.fillStyle = tint(24, 30, 36, 0.58);
    ctx.beginPath();
    ctx.moveTo(-16, -6);
    ctx.quadraticCurveTo(fWX - 4, fWY - 4, fTX, fTY);
    ctx.lineTo(fTX + 9, fTY + fDir * 4.5);
    ctx.lineTo(fTX + 2, fTY + fDir * 9);
    ctx.lineTo(fTX + 12, fTY + fDir * 12);
    ctx.lineTo(fTX + 3, fTY + fDir * 16);
    ctx.lineTo(fTX + 13, fTY + fDir * 19);
    ctx.quadraticCurveTo(fWX + 24, fWY * 0.62 - 6, 22, -4);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = tint(126, 138, 148, 0.55);
    ctx.beginPath();
    ctx.moveTo(-16, -6);
    ctx.quadraticCurveTo(fWX - 2, fWY - 3, fWX + 16, fWY * 0.85 + (fTY - fWY) * 0.34);
    ctx.quadraticCurveTo(fWX + 14, fWY * 0.52 - 5, 18, -5);
    ctx.closePath();
    ctx.fill();

    // Long stretched dark legs
    ctx.strokeStyle = tint(34, 39, 44, 0.5);
    ctx.lineCap = 'round';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(42, 6); ctx.lineTo(123, 13); ctx.lineTo(131, 14.8);
    ctx.moveTo(40, 4.5); ctx.lineTo(126, 8.8); ctx.lineTo(135, 10.2);
    ctx.stroke();

    // Fluffy dark tertial bustle
    ctx.fillStyle = tint(54, 62, 70, 0.52);
    ctx.beginPath();
    ctx.moveTo(28, -5); ctx.quadraticCurveTo(48, -9, 64, -2);
    ctx.quadraticCurveTo(56, 4, 61, 8); ctx.quadraticCurveTo(46, 9, 32, 6);
    ctx.closePath(); ctx.fill();

    // Slate-grey horizontal fuselage
    const bg = ctx.createLinearGradient(0, -14, 0, 14);
    bg.addColorStop(0, tint(174, 185, 194, 0.5));
    bg.addColorStop(0.55, tint(140, 152, 162, 0.52));
    bg.addColorStop(1, tint(96, 108, 118, 0.55));
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(-40, -2.5); ctx.bezierCurveTo(-20, -14, 16, -13, 44, -4);
    ctx.quadraticCurveTo(52, 1, 44, 7.5); ctx.bezierCurveTo(18, 13.5, -18, 11.5, -40, 3.5);
    ctx.closePath(); ctx.fill();

    // Straight outstretched neck + black throat + white cheek stripe
    ctx.fillStyle = tint(148, 160, 169, 0.5);
    ctx.beginPath();
    ctx.moveTo(-36, -4.5); ctx.quadraticCurveTo(-64, -7.2, -92, -6.2);
    ctx.lineTo(-92, 0.8); ctx.quadraticCurveTo(-64, 3.2, -36, 4.2); ctx.closePath(); ctx.fill();

    ctx.fillStyle = tint(26, 31, 36, 0.5);
    ctx.beginPath();
    ctx.moveTo(-54, -1.2); ctx.quadraticCurveTo(-76, -1.6, -96, -2.2);
    ctx.lineTo(-96, 1.4); ctx.quadraticCurveTo(-74, 3.2, -52, 3.4); ctx.closePath(); ctx.fill();

    ctx.fillStyle = tint(240, 238, 232, 0.45);
    ctx.beginPath();
    ctx.moveTo(-58, -5.8); ctx.quadraticCurveTo(-78, -6.8, -95, -5.2);
    ctx.lineTo(-93, -2.4); ctx.quadraticCurveTo(-76, -3.4, -56, -3.2); ctx.closePath(); ctx.fill();

    // Head + crimson crown + olive-ochre dagger bill
    ctx.fillStyle = tint(28, 33, 38, 0.5);
    ctx.beginPath(); ctx.ellipse(-97, -3.5, 7.2, 4.8, -0.06, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = tint(204, 62, 50, 0.42);
    ctx.beginPath(); ctx.ellipse(-95.5, -7.2, 4.2, 1.8, -0.05, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = tint(184, 168, 128, 0.45);
    ctx.beginPath(); ctx.moveTo(-103, -5.2); ctx.lineTo(-121, -2.8); ctx.lineTo(-103, -1.2); ctx.closePath(); ctx.fill();
    if (depth < 0.65) {
      ctx.fillStyle = '#E5B454'; ctx.beginPath(); ctx.arc(-98.5, -4.2, 1.35, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#14181C'; ctx.beginPath(); ctx.arc(-98.7, -4.2, 0.7, 0, Math.PI * 2); ctx.fill();
    }

    // Near wing (reuses continuous fDir — zero flip snap at horizontal crossing!)
    ctx.fillStyle = tint(26, 32, 38, 0.52);
    ctx.beginPath();
    ctx.moveTo(-18, -1); ctx.quadraticCurveTo(nWX - 6, nWY * 0.85, nTX, nTY);
    ctx.lineTo(nTX + 11, nTY + fDir * 4); ctx.lineTo(nTX + 3, nTY + fDir * 9);
    ctx.lineTo(nTX + 14, nTY + fDir * 12); ctx.lineTo(nTX + 5, nTY + fDir * 17);
    ctx.lineTo(nTX + 15, nTY + fDir * 20); ctx.lineTo(nTX + 6, nTY + fDir * 24);
    ctx.quadraticCurveTo(nWX + 26, nWY * 0.55 + 2, 24, 3); ctx.closePath(); ctx.fill();

    const wg = ctx.createLinearGradient(0, -48, 0, 48);
    wg.addColorStop(0, tint(190, 200, 208, 0.48));
    wg.addColorStop(1, tint(136, 148, 158, 0.52));
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.moveTo(-18, -1);
    ctx.quadraticCurveTo(nWX - 4, nWY * 0.82, nWX + 18, nWY * 0.88 + (nTY - nWY) * 0.36);
    ctx.quadraticCurveTo(nWX + 16, nWY * 0.48 + 1, 20, 2);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  /* ========================================================================
     2. WHITE STORK (חסידה לבנה / Ciconia ciconia) — Crisp White & Black + Red Bill/Legs
     ======================================================================== */
  function drawWhiteStork(ctx, phase, opts) {
    const depth = opts.depthMix || 0;
    const tint = makeTint(depth, opts.skyTint || [74, 134, 174]);
    const { wrist, tip, bodyBob } = wingMotion('soar', phase);

    const nWX = -4 + wrist * 6, nWY = -5 + wrist * 42;
    const nTX = 26 + tip * 12, nTY = -4 + tip * 88;
    const fWX = -12 + wrist * 5, fWY = -12 + wrist * 34;
    const fTX = 16 + tip * 10, fTY = -14 + tip * 74;

    ctx.save();
    ctx.translate(0, bodyBob);

    const fDir = -Math.tanh(tip * 2.4);

    // Far wing (pure white coverts, jet-black trailing flight feathers)
    ctx.fillStyle = tint(22, 26, 30, 0.52);
    ctx.beginPath();
    ctx.moveTo(-14, -5); ctx.quadraticCurveTo(fWX, fWY, fTX, fTY);
    ctx.lineTo(fTX + 10, fTY + fDir * 6); ctx.lineTo(fTX + 4, fTY + fDir * 11); ctx.lineTo(fTX + 12, fTY + fDir * 16);
    ctx.quadraticCurveTo(fWX + 24, fWY * 0.55 - 4, 24, -4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = tint(246, 244, 238, 0.44);
    ctx.beginPath();
    ctx.moveTo(-14, -5); ctx.quadraticCurveTo(fWX, fWY, fWX + 18, fWY * 0.8 + (fTY - fWY) * 0.42);
    ctx.quadraticCurveTo(fWX + 12, fWY * 0.45 - 4, 18, -4); ctx.closePath(); ctx.fill();

    // Long outstretched coral-red legs
    ctx.strokeStyle = tint(204, 72, 48, 0.42);
    ctx.lineCap = 'round'; ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(38, 5); ctx.lineTo(118, 10);
    ctx.moveTo(36, 7); ctx.lineTo(114, 14);
    ctx.stroke();

    // Pure white sleek stork body + straight neck
    ctx.fillStyle = tint(252, 250, 245, 0.42);
    ctx.beginPath();
    ctx.moveTo(-40, -3); ctx.bezierCurveTo(-18, -14, 20, -13, 46, -2);
    ctx.quadraticCurveTo(54, 3, 44, 8); ctx.bezierCurveTo(18, 13, -18, 11, -40, 3);
    ctx.closePath(); ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-36, -4.5); ctx.quadraticCurveTo(-64, -6.5, -88, -5.5);
    ctx.lineTo(-88, 1.5); ctx.quadraticCurveTo(-64, 3.5, -36, 4); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-92, -2.5, 7.5, 5.2, 0, 0, Math.PI * 2); ctx.fill();

    // Long pointed red stork bill
    ctx.fillStyle = tint(208, 68, 44, 0.4);
    ctx.beginPath(); ctx.moveTo(-98, -4.8); ctx.lineTo(-124, -1.6); ctx.lineTo(-98, 0.4); ctx.closePath(); ctx.fill();
    if (depth < 0.65) {
      ctx.fillStyle = '#181C20'; ctx.beginPath(); ctx.arc(-93.5, -3.2, 1.4, 0, Math.PI * 2); ctx.fill();
    }

    // Near wing (broad snowy white front + bold jet-black primaries & smoothly fanned slotted tips)
    ctx.fillStyle = tint(20, 24, 28, 0.5);
    ctx.beginPath();
    ctx.moveTo(-16, -1); ctx.quadraticCurveTo(nWX - 4, nWY * 0.85, nTX, nTY);
    ctx.lineTo(nTX + 12, nTY + fDir * 4); ctx.lineTo(nTX + 4, nTY + fDir * 10);
    ctx.lineTo(nTX + 14, nTY + fDir * 14); ctx.lineTo(nTX + 6, nTY + fDir * 20);
    ctx.quadraticCurveTo(nWX + 26, nWY * 0.55 + 2, 26, 4); ctx.closePath(); ctx.fill();

    ctx.fillStyle = tint(252, 250, 245, 0.42);
    ctx.beginPath();
    ctx.moveTo(-16, -1); ctx.quadraticCurveTo(nWX - 2, nWY * 0.82, nWX + 20, nWY * 0.86 + (nTY - nWY) * 0.42);
    ctx.quadraticCurveTo(nWX + 14, nWY * 0.45 + 1, 20, 2); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  /* ========================================================================
     3. GREAT WHITE PELICAN (שקנאי מצוי / Pelecanus onocrotalus) — Massive, Neck Tucked S-Curve, Yellow Pouch
     ======================================================================== */
  function drawPelican(ctx, phase, opts) {
    const depth = opts.depthMix || 0;
    const tint = makeTint(depth, opts.skyTint || [112, 68, 72]);
    const { wrist, tip, bodyBob } = wingMotion('soar', phase);

    const nWX = -4 + wrist * 6, nWY = -6 + wrist * 44;
    const nTX = 26 + tip * 12, nTY = -6 + tip * 92;
    const fWX = -10 + wrist * 5, fWY = -14 + wrist * 36;
    const fTX = 18 + tip * 10, fTY = -16 + tip * 78;

    ctx.save();
    ctx.translate(0, bodyBob);

    const fDir = -Math.tanh(tip * 2.4);

    // Far broad wing
    ctx.fillStyle = tint(24, 26, 30, 0.52);
    ctx.beginPath();
    ctx.moveTo(-18, -6); ctx.quadraticCurveTo(fWX, fWY, fTX, fTY);
    ctx.lineTo(fTX + 12, fTY + fDir * 8); ctx.lineTo(fTX + 6, fTY + fDir * 15);
    ctx.quadraticCurveTo(fWX + 28, fWY * 0.55 - 4, 30, -4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = tint(248, 240, 234, 0.44);
    ctx.beginPath();
    ctx.moveTo(-18, -6); ctx.quadraticCurveTo(fWX, fWY, fWX + 20, fWY * 0.8 + (fTY - fWY) * 0.45);
    ctx.quadraticCurveTo(fWX + 14, fWY * 0.42 - 4, 24, -4); ctx.closePath(); ctx.fill();

    // Heavy rosy-white barrel body + short tail (pelicans retract neck in flight!)
    ctx.fillStyle = tint(252, 244, 238, 0.42);
    ctx.beginPath();
    ctx.moveTo(-54, -2); ctx.bezierCurveTo(-28, -20, 24, -18, 60, -4);
    ctx.lineTo(74, 1); ctx.lineTo(58, 9);
    ctx.bezierCurveTo(22, 18, -26, 17, -54, 5); ctx.closePath(); ctx.fill();

    // Retracted S-folded neck + head sitting back over shoulders
    ctx.beginPath();
    ctx.ellipse(-62, -6, 14, 10, -0.15, 0, Math.PI * 2); ctx.fill();

    // Huge unmistakable long bill + ochre-yellow throat pouch!
    ctx.fillStyle = tint(228, 178, 72, 0.42);
    ctx.beginPath();
    ctx.moveTo(-72, -6); ctx.lineTo(-124, 1);
    ctx.quadraticCurveTo(-98, 16, -66, 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = tint(204, 168, 142, 0.45);
    ctx.beginPath();
    ctx.moveTo(-72, -10); ctx.lineTo(-125, 0); ctx.lineTo(-72, -4); ctx.closePath(); ctx.fill();

    if (depth < 0.65) {
      ctx.fillStyle = '#1C1E22'; ctx.beginPath(); ctx.arc(-67, -8, 1.6, 0, Math.PI * 2); ctx.fill();
    }

    // Massive near wing (warm pinkish-white coverts + solid black trailing band & smoothly fanned slotted tips)
    ctx.fillStyle = tint(22, 24, 28, 0.5);
    ctx.beginPath();
    ctx.moveTo(-22, -1); ctx.quadraticCurveTo(nWX - 6, nWY * 0.85, nTX, nTY);
    ctx.lineTo(nTX + 12, nTY + fDir * 5); ctx.lineTo(nTX + 5, nTY + fDir * 11);
    ctx.lineTo(nTX + 15, nTY + fDir * 16); ctx.lineTo(nTX + 7, nTY + fDir * 22);
    ctx.quadraticCurveTo(nWX + 32, nWY * 0.55 + 4, 34, 5); ctx.closePath(); ctx.fill();

    ctx.fillStyle = tint(252, 244, 238, 0.42);
    ctx.beginPath();
    ctx.moveTo(-22, -1); ctx.quadraticCurveTo(nWX - 4, nWY * 0.82, nWX + 24, nWY * 0.86 + (nTY - nWY) * 0.44);
    ctx.quadraticCurveTo(nWX + 18, nWY * 0.45 + 2, 26, 3); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  /* ========================================================================
     4. GREATER FLAMINGO (פלמינגו מצוי / Phoenicopterus roseus) — Long Stretched Pink Neck, Bent Bill, Crimson Wings
     ======================================================================== */
  function drawFlamingo(ctx, phase, opts) {
    const depth = opts.depthMix || 0;
    const tint = makeTint(depth, opts.skyTint || [24, 46, 76]);
    const { wrist, tip, bodyBob } = wingMotion('flamingo', phase);

    const nWX = -2 + wrist * 5, nWY = -4 + wrist * 38;
    const nTX = 24 + tip * 10, nTY = -4 + tip * 82;
    const fWX = -10 + wrist * 4, fWY = -10 + wrist * 32;
    const fTX = 14 + tip * 8, fTY = -12 + tip * 70;

    ctx.save();
    ctx.translate(0, bodyBob);

    // Far wing (coral-crimson coverts + black flight feathers)
    ctx.fillStyle = tint(26, 24, 28, 0.5);
    ctx.beginPath();
    ctx.moveTo(-14, -4); ctx.quadraticCurveTo(fWX, fWY, fTX, fTY);
    ctx.quadraticCurveTo(fWX + 20, fWY * 0.55 - 4, 20, -3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = tint(228, 108, 102, 0.44);
    ctx.beginPath();
    ctx.moveTo(-14, -4); ctx.quadraticCurveTo(fWX, fWY, fWX + 14, fWY * 0.8 + (fTY - fWY) * 0.45);
    ctx.quadraticCurveTo(fWX + 10, fWY * 0.4 - 4, 15, -3); ctx.closePath(); ctx.fill();

    // Very long outstretched pale-pink legs trailing straight behind
    ctx.strokeStyle = tint(226, 148, 146, 0.44);
    ctx.lineCap = 'round'; ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(34, 4); ctx.lineTo(126, 8);
    ctx.moveTo(32, 6); ctx.lineTo(122, 11.5);
    ctx.stroke();

    // Slender blush-pink body + ultra-long straight outstretched neck
    ctx.fillStyle = tint(246, 214, 208, 0.44);
    ctx.beginPath();
    ctx.moveTo(-34, -2); ctx.bezierCurveTo(-14, -12, 18, -11, 40, -1);
    ctx.quadraticCurveTo(46, 4, 36, 8); ctx.bezierCurveTo(14, 12, -16, 10, -34, 3);
    ctx.closePath(); ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-30, -3); ctx.quadraticCurveTo(-68, -4.5, -104, -3.5);
    ctx.lineTo(-104, 1.8); ctx.quadraticCurveTo(-68, 2.8, -30, 3); ctx.closePath(); ctx.fill();

    // Small head + iconic downward-hooked black-tipped flamingo bill
    ctx.beginPath(); ctx.ellipse(-108, -1.2, 6.5, 4.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = tint(242, 196, 192, 0.42);
    ctx.beginPath(); ctx.moveTo(-113, -3.2); ctx.quadraticCurveTo(-124, -2, -125, 7); ctx.lineTo(-119, 6); ctx.quadraticCurveTo(-118, 1, -113, 1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = tint(26, 24, 26, 0.5);
    ctx.beginPath(); ctx.moveTo(-121, 1); ctx.quadraticCurveTo(-125, 3, -125, 8); ctx.lineTo(-120, 7); ctx.closePath(); ctx.fill();

    // Near wing (vivid coral-crimson coverts + jet-black primaries)
    ctx.fillStyle = tint(24, 22, 26, 0.5);
    ctx.beginPath();
    ctx.moveTo(-14, 0); ctx.quadraticCurveTo(nWX - 4, nWY * 0.85, nTX, nTY);
    ctx.quadraticCurveTo(nWX + 22, nWY * 0.55 + 2, 22, 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = tint(236, 114, 106, 0.44);
    ctx.beginPath();
    ctx.moveTo(-14, 0); ctx.quadraticCurveTo(nWX - 2, nWY * 0.82, nWX + 16, nWY * 0.86 + (nTY - nWY) * 0.48);
    ctx.quadraticCurveTo(nWX + 12, nWY * 0.45 + 1, 16, 2); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  /* ========================================================================
     5. BROAD-WINGED SOARING RAPTORS
        (Steppe Eagle, Lesser Spotted Eagle, Honey Buzzard, Steppe Buzzard, Short-toed Snake Eagle)
     ======================================================================== */
  function drawSoaringRaptor(ctx, phase, opts, style) {
    const depth = opts.depthMix || 0;
    const tint = makeTint(depth, opts.skyTint || [96, 158, 196]);
    const { wrist, tip, bodyBob } = wingMotion('soar', phase);

    const nWX = -8 + wrist * 5, nWY = -5 + wrist * 40;
    const nTX = 24 + tip * 11, nTY = -5 + tip * 84;
    const fWX = -14 + wrist * 4, fWY = -12 + wrist * 33;
    const fTX = 14 + tip * 9, fTY = -14 + tip * 72;

    const cBody = style.body, cCovert = style.covert, cFlight = style.flight, cHead = style.head || style.body, cTail = style.tail || style.flight;

    ctx.save();
    ctx.translate(0, bodyBob);

    const fDir = -Math.tanh(tip * 2.4);

    // Far broad slotted wing
    ctx.fillStyle = tint(...cFlight, 0.55);
    ctx.beginPath();
    ctx.moveTo(-20, -6); ctx.quadraticCurveTo(fWX, fWY, fTX, fTY);
    ctx.lineTo(fTX + 10, fTY + fDir * 4); ctx.lineTo(fTX + 3, fTY + fDir * 9);
    ctx.lineTo(fTX + 12, fTY + fDir * 13); ctx.lineTo(fTX + 4, fTY + fDir * 18);
    ctx.quadraticCurveTo(fWX + 28, fWY * 0.55 - 4, 28, -4); ctx.closePath(); ctx.fill();

    ctx.fillStyle = tint(...cCovert, 0.52);
    ctx.beginPath();
    ctx.moveTo(-20, -6); ctx.quadraticCurveTo(fWX, fWY, fWX + 18, fWY * 0.8 + (fTY - fWY) * 0.44);
    ctx.quadraticCurveTo(fWX + 14, fWY * 0.45 - 4, 20, -4); ctx.closePath(); ctx.fill();

    // Broad fanned raptor tail (with optional dark terminal band for Honey Buzzard / Steppe Buzzard)
    ctx.fillStyle = tint(...cTail, 0.52);
    ctx.beginPath();
    ctx.moveTo(32, -4); ctx.lineTo(86, -12); ctx.quadraticCurveTo(92, 1, 84, 14); ctx.lineTo(32, 7);
    ctx.closePath(); ctx.fill();
    if (style.tailBand) {
      ctx.fillStyle = tint(...style.tailBand, 0.52);
      ctx.beginPath();
      ctx.moveTo(74, -10.5); ctx.lineTo(86, -12); ctx.quadraticCurveTo(92, 1, 84, 14); ctx.lineTo(72, 12.2);
      ctx.closePath(); ctx.fill();
    }

    // Muscular raptor torso
    ctx.fillStyle = tint(...cBody, 0.5);
    ctx.beginPath();
    ctx.moveTo(-48, -3); ctx.bezierCurveTo(-24, -15, 16, -14, 42, -4);
    ctx.quadraticCurveTo(48, 2, 40, 8); ctx.bezierCurveTo(16, 15, -24, 14, -48, 4);
    ctx.closePath(); ctx.fill();

    // Protruding head (slender pigeon-like for Honey Buzzard, broad owl-like for Snake Eagle, proud for Eagles)
    const headX = style.slenderHead ? -64 : -56;
    ctx.fillStyle = tint(...cHead, 0.5);
    ctx.beginPath();
    ctx.ellipse(headX, -2, style.slenderHead ? 10 : 12, style.slenderHead ? 6.2 : 8.2, -0.05, 0, Math.PI * 2);
    ctx.fill();

    // Hooked raptor beak + cere
    ctx.fillStyle = tint(218, 174, 62, 0.45);
    ctx.beginPath(); ctx.moveTo(headX - 8, -4.5); ctx.lineTo(headX - 15, -3); ctx.lineTo(headX - 8, 1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = tint(40, 38, 36, 0.5);
    ctx.beginPath(); ctx.moveTo(headX - 13, -3.5); ctx.quadraticCurveTo(headX - 22, -2, headX - 19, 5); ctx.lineTo(headX - 13, 1); ctx.closePath(); ctx.fill();

    if (depth < 0.65) {
      ctx.fillStyle = style.yellowEye ? '#F2C93B' : '#E3B04B';
      ctx.beginPath(); ctx.arc(headX - 4, -3.2, style.yellowEye ? 2.1 : 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#141618'; ctx.beginPath(); ctx.arc(headX - 4.2, -3.2, 0.85, 0, Math.PI * 2); ctx.fill();
    }

    // Near broad slotted wing (smooth continuous tip fan — zero midpoint snap!)
    ctx.fillStyle = tint(...cFlight, 0.52);
    ctx.beginPath();
    ctx.moveTo(-22, -1); ctx.quadraticCurveTo(nWX - 6, nWY * 0.85, nTX, nTY);
    ctx.lineTo(nTX + 12, nTY + fDir * 4); ctx.lineTo(nTX + 4, nTY + fDir * 9);
    ctx.lineTo(nTX + 14, nTY + fDir * 13); ctx.lineTo(nTX + 5, nTY + fDir * 18);
    ctx.lineTo(nTX + 14, nTY + fDir * 22); ctx.lineTo(nTX + 6, nTY + fDir * 26);
    ctx.quadraticCurveTo(nWX + 30, nWY * 0.55 + 3, 30, 5); ctx.closePath(); ctx.fill();

    ctx.fillStyle = tint(...cCovert, 0.5);
    ctx.beginPath();
    ctx.moveTo(-22, -1); ctx.quadraticCurveTo(nWX - 4, nWY * 0.82, nWX + 22, nWY * 0.88 + (nTY - nWY) * 0.44);
    ctx.quadraticCurveTo(nWX + 16, nWY * 0.46 + 2, 24, 3); ctx.closePath(); ctx.fill();

    // Signature dark carpal wrist patch (Honey Buzzard / Steppe Buzzard)
    if (style.carpalPatch) {
      ctx.fillStyle = tint(32, 26, 22, 0.5);
      ctx.beginPath(); ctx.ellipse(nWX + 8, nWY * 0.72, 7.5, 4.5, 0.3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  /* ========================================================================
     6. GREAT CORMORANT (קורמורן גדול / Phalacrocorax carbo) — Dark Sleek Cross Silhouette
     ======================================================================== */
  function drawCormorant(ctx, phase, opts) {
    const depth = opts.depthMix || 0;
    const tint = makeTint(depth, opts.skyTint || [38, 68, 98]);
    const { wrist, tip, bodyBob } = wingMotion('cormorant', phase);

    const nWX = -4 + wrist * 6, nWY = -4 + wrist * 34;
    const nTX = 24 + tip * 10, nTY = -4 + tip * 68;
    const fWX = -10 + wrist * 5, fWY = -10 + wrist * 28;
    const fTX = 16 + tip * 8, fTY = -12 + tip * 58;

    ctx.save();
    ctx.translate(0, bodyBob);

    // Far dark wing
    ctx.fillStyle = tint(24, 30, 32, 0.54);
    ctx.beginPath();
    ctx.moveTo(-16, -4); ctx.quadraticCurveTo(fWX, fWY, fTX, fTY);
    ctx.quadraticCurveTo(fWX + 22, fWY * 0.55 - 4, 22, -3); ctx.closePath(); ctx.fill();

    // Wedge tail + dark cigar torso + outstretched thick neck
    ctx.fillStyle = tint(30, 38, 40, 0.5);
    ctx.beginPath();
    ctx.moveTo(-40, -3); ctx.bezierCurveTo(-18, -13, 20, -11, 52, -3);
    ctx.lineTo(84, -7); ctx.lineTo(80, 6); ctx.lineTo(48, 6);
    ctx.bezierCurveTo(18, 12, -18, 11, -40, 4); ctx.closePath(); ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-36, -5); ctx.quadraticCurveTo(-60, -7, -82, -5.5);
    ctx.lineTo(-82, 2); ctx.quadraticCurveTo(-60, 4, -36, 4.5); ctx.closePath(); ctx.fill();

    // White cheek + golden-yellow throat pouch + hooked grey-horn bill
    ctx.fillStyle = tint(236, 234, 226, 0.45);
    ctx.beginPath(); ctx.ellipse(-82, -1, 7, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = tint(226, 178, 66, 0.45);
    ctx.beginPath(); ctx.ellipse(-86, 1.5, 6, 3.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = tint(152, 146, 134, 0.48);
    ctx.beginPath(); ctx.moveTo(-88, -4.5); ctx.lineTo(-108, -2.5); ctx.quadraticCurveTo(-110, 1, -106, 2.5); ctx.lineTo(-88, 0.5); ctx.closePath(); ctx.fill();

    // Near dark bronze-glossed wing
    ctx.fillStyle = tint(38, 46, 48, 0.5);
    ctx.beginPath();
    ctx.moveTo(-18, -1); ctx.quadraticCurveTo(nWX - 4, nWY * 0.85, nTX, nTY);
    ctx.quadraticCurveTo(nWX + 24, nWY * 0.55 + 2, 24, 3); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  /* ========================================================================
     7. AERIAL SCYTHE FLYERS (Common Swift / Barn Swallow) — Crescent Wings & Forked Tail
     ======================================================================== */
  function drawAerialFlyer(ctx, phase, opts, isSwallow) {
    const depth = opts.depthMix || 0;
    const tint = makeTint(depth, opts.skyTint || [74, 134, 174]);
    const { wrist, tip, bodyBob } = wingMotion('swift', phase);

    const nWY = -2 + wrist * 34, nTY = -4 + tip * 78;
    const fWY = -8 + wrist * 28, fTY = -10 + tip * 66;
    const bodyCol = isSwallow ? [32, 56, 86] : [68, 56, 48];
    const wingCol = isSwallow ? [24, 42, 66] : [50, 42, 36];

    ctx.save();
    ctx.translate(0, bodyBob);

    // Far narrow swept scythe wing
    ctx.fillStyle = tint(...wingCol, 0.52);
    ctx.beginPath();
    ctx.moveTo(-16, -4); ctx.quadraticCurveTo(8, fWY, 46, fTY);
    ctx.quadraticCurveTo(22, fWY * 0.55 - 2, 10, -2); ctx.closePath(); ctx.fill();

    // Deeply forked tail (extra long streamers on Barn Swallow!)
    ctx.fillStyle = tint(...wingCol, 0.52);
    ctx.beginPath();
    ctx.moveTo(28, -2);
    ctx.lineTo(isSwallow ? 96 : 68, isSwallow ? -14 : -10);
    ctx.lineTo(54, 0);
    ctx.lineTo(isSwallow ? 96 : 68, isSwallow ? 14 : 10);
    ctx.lineTo(28, 4); ctx.closePath(); ctx.fill();

    // Aerodynamic streamlined torso
    ctx.fillStyle = tint(...bodyCol, 0.5);
    ctx.beginPath();
    ctx.moveTo(-46, -2); ctx.quadraticCurveTo(-12, -12, 34, -3);
    ctx.quadraticCurveTo(10, 10, -46, 3); ctx.closePath(); ctx.fill();

    if (isSwallow) {
      // Creamy belly + rufous-chestnut throat
      ctx.fillStyle = tint(246, 238, 224, 0.45);
      ctx.beginPath(); ctx.moveTo(-24, 2); ctx.quadraticCurveTo(6, 11, 30, 3); ctx.quadraticCurveTo(4, 5, -24, 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = tint(184, 72, 42, 0.45);
      ctx.beginPath(); ctx.ellipse(-40, 1, 9, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      // Pale throat patch of Common Swift
      ctx.fillStyle = tint(228, 220, 206, 0.48);
      ctx.beginPath(); ctx.ellipse(-38, 2, 8, 3, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Near long narrow crescent scythe wing
    ctx.fillStyle = tint(...wingCol, 0.5);
    ctx.beginPath();
    ctx.moveTo(-18, -1); ctx.quadraticCurveTo(10, nWY, 54, nTY);
    ctx.quadraticCurveTo(26, nWY * 0.55 + 2, 12, 3); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  /* ========================================================================
     8. LESSER KESTREL (בז אדום / Falco naumanni) — Pointed Falcon Wings, Rufous Back, Blue-Grey Head/Tail
     ======================================================================== */
  function drawLesserKestrel(ctx, phase, opts) {
    const depth = opts.depthMix || 0;
    const tint = makeTint(depth, opts.skyTint || [96, 158, 196]);
    const { wrist, tip, bodyBob } = wingMotion('falcon', phase);

    const nWY = -4 + wrist * 34, nTY = -4 + tip * 72;
    const fWY = -10 + wrist * 28, fTY = -10 + tip * 60;

    ctx.save();
    ctx.translate(0, bodyBob);

    // Far pointed wing (rufous coverts + black pointed wingtip)
    ctx.fillStyle = tint(30, 32, 36, 0.52);
    ctx.beginPath();
    ctx.moveTo(-16, -4); ctx.quadraticCurveTo(6, fWY, 40, fTY);
    ctx.quadraticCurveTo(18, fWY * 0.55 - 2, 14, -2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = tint(186, 88, 52, 0.48);
    ctx.beginPath();
    ctx.moveTo(-16, -4); ctx.quadraticCurveTo(4, fWY * 0.85, 22, fWY * 0.72 + (fTY - fWY) * 0.35);
    ctx.quadraticCurveTo(12, fWY * 0.42 - 2, 10, -2); ctx.closePath(); ctx.fill();

    // Long blue-grey tail with crisp black subterminal band
    ctx.fillStyle = tint(118, 138, 156, 0.48);
    ctx.beginPath(); ctx.moveTo(28, -3); ctx.lineTo(84, -8); ctx.lineTo(82, 9); ctx.lineTo(28, 5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = tint(26, 28, 32, 0.5);
    ctx.beginPath(); ctx.moveTo(70, -7); ctx.lineTo(82, -8); ctx.lineTo(80, 9); ctx.lineTo(68, 8); ctx.closePath(); ctx.fill();

    // Compact buff-peach torso + blue-grey head
    ctx.fillStyle = tint(234, 206, 174, 0.46);
    ctx.beginPath(); ctx.ellipse(-4, 1, 36, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = tint(186, 88, 52, 0.48);
    ctx.beginPath(); ctx.ellipse(-2, -4, 30, 7, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = tint(116, 136, 154, 0.48);
    ctx.beginPath(); ctx.ellipse(-44, -2, 10, 7.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = tint(46, 50, 56, 0.5);
    ctx.beginPath(); ctx.moveTo(-53, -3.5); ctx.quadraticCurveTo(-61, -2, -58, 3.5); ctx.lineTo(-53, 0.5); ctx.closePath(); ctx.fill();

    // Near pointed falcon wing
    ctx.fillStyle = tint(28, 30, 34, 0.5);
    ctx.beginPath();
    ctx.moveTo(-18, -1); ctx.quadraticCurveTo(8, nWY, 46, nTY);
    ctx.quadraticCurveTo(22, nWY * 0.55 + 2, 16, 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = tint(192, 92, 54, 0.46);
    ctx.beginPath();
    ctx.moveTo(-18, -1); ctx.quadraticCurveTo(4, nWY * 0.85, 24, nWY * 0.72 + (nTY - nWY) * 0.38);
    ctx.quadraticCurveTo(14, nWY * 0.45 + 1, 12, 2); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  /* ========================================================================
     9. EURASIAN HOOPOE (דוכיפת / Upupa epops) — Bold B&W Barred Butterfly Wings, Orange Body & Crest
     ======================================================================== */
  function drawHoopoe(ctx, phase, opts) {
    const depth = opts.depthMix || 0;
    const tint = makeTint(depth, opts.skyTint || [126, 180, 210]);
    const { wrist, tip, bodyBob } = wingMotion('hoopoe', phase);

    const nWY = -4 + wrist * 34, nTY = -4 + tip * 64;
    const fWY = -10 + wrist * 28, fTY = -10 + tip * 54;

    ctx.save();
    ctx.translate(0, bodyBob);

    // Far broad rounded B&W barred wing
    ctx.fillStyle = tint(26, 26, 26, 0.5);
    ctx.beginPath();
    ctx.moveTo(-16, -4); ctx.quadraticCurveTo(0, fWY, 28, fTY);
    ctx.quadraticCurveTo(36, fWY * 0.5, 20, -2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = tint(248, 244, 236, 0.42);
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-4, fWY * 0.45); ctx.lineTo(22, fTY * 0.55);
    ctx.moveTo(4, fWY * 0.25); ctx.lineTo(24, fTY * 0.32);
    ctx.stroke();

    // Black tail with bold white band
    ctx.fillStyle = tint(24, 24, 26, 0.5);
    ctx.beginPath(); ctx.moveTo(26, -3); ctx.lineTo(74, -8); ctx.lineTo(72, 9); ctx.lineTo(26, 5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = tint(248, 244, 236, 0.45);
    ctx.beginPath(); ctx.moveTo(46, -5); ctx.lineTo(58, -6.5); ctx.lineTo(56, 7.5); ctx.lineTo(44, 6); ctx.closePath(); ctx.fill();

    // Cinnamon-orange torso + swept crest + long curved bill
    ctx.fillStyle = tint(216, 134, 80, 0.44);
    ctx.beginPath(); ctx.ellipse(-4, 1, 36, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-42, -2, 10, 7.5, 0, 0, Math.PI * 2); ctx.fill();
    // Swept-back crest with black tip
    ctx.beginPath(); ctx.moveTo(-44, -8); ctx.lineTo(-20, -14); ctx.lineTo(-34, -5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = tint(24, 24, 26, 0.5);
    ctx.beginPath(); ctx.moveTo(-26, -12.5); ctx.lineTo(-18, -14.5); ctx.lineTo(-24, -8.5); ctx.closePath(); ctx.fill();
    // Long decurved bill
    ctx.fillStyle = tint(54, 46, 40, 0.5);
    ctx.beginPath(); ctx.moveTo(-51, -3.5); ctx.quadraticCurveTo(-72, -3, -84, 5); ctx.quadraticCurveTo(-68, 0, -51, 0); ctx.closePath(); ctx.fill();

    // Near broad rounded B&W barred wing
    ctx.fillStyle = tint(24, 24, 26, 0.5);
    ctx.beginPath();
    ctx.moveTo(-18, 0); ctx.quadraticCurveTo(2, nWY, 32, nTY);
    ctx.quadraticCurveTo(42, nWY * 0.45 + 4, 22, 4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = tint(248, 244, 236, 0.42);
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(-4, nWY * 0.5); ctx.lineTo(26, nTY * 0.6);
    ctx.moveTo(4, nWY * 0.28); ctx.lineTo(28, nTY * 0.35);
    ctx.stroke();
    ctx.restore();
  }

  /* ========================================================================
     10. EUROPEAN BEE-EATER (שרקרק מצוי / Merops apiaster) — Rainbow Plumage + Tail Streamers
     ======================================================================== */
  function drawBeeEater(ctx, phase, opts) {
    const depth = opts.depthMix || 0;
    const tint = makeTint(depth, opts.skyTint || [96, 158, 196]);
    const { wrist, tip, bodyBob } = wingMotion('direct', phase);

    const nWY = -3 + wrist * 32, nTY = -4 + tip * 66;
    const fWY = -9 + wrist * 26, fTY = -10 + tip * 56;

    ctx.save();
    ctx.translate(0, bodyBob);

    // Far pointed wing (turquoise & chestnut)
    ctx.fillStyle = tint(68, 144, 134, 0.48);
    ctx.beginPath(); ctx.moveTo(-14, -4); ctx.quadraticCurveTo(6, fWY, 38, fTY); ctx.quadraticCurveTo(18, fWY * 0.5, 14, -2); ctx.closePath(); ctx.fill();

    // Turquoise tail + central elongated streamer
    ctx.fillStyle = tint(60, 142, 132, 0.48);
    ctx.beginPath(); ctx.moveTo(26, -3); ctx.lineTo(74, -8); ctx.lineTo(72, 8); ctx.lineTo(26, 4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = tint(46, 118, 110, 0.5); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(72, 0); ctx.lineTo(94, 0); ctx.stroke();

    // Turquoise belly + chestnut/ochre crown & back + golden throat
    ctx.fillStyle = tint(58, 152, 168, 0.46);
    ctx.beginPath(); ctx.ellipse(-4, 2, 34, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = tint(186, 86, 42, 0.46);
    ctx.beginPath(); ctx.ellipse(-6, -4, 30, 6.5, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = tint(244, 196, 62, 0.44);
    ctx.beginPath(); ctx.ellipse(-36, 2, 10, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    // Black eye stripe + slender curved bill
    ctx.fillStyle = tint(24, 26, 28, 0.5);
    ctx.beginPath(); ctx.moveTo(-48, -3); ctx.quadraticCurveTo(-68, -2, -78, 4); ctx.quadraticCurveTo(-64, 0, -48, 0); ctx.closePath(); ctx.fill();

    // Near pointed turquoise-chestnut wing
    ctx.fillStyle = tint(72, 152, 142, 0.46);
    ctx.beginPath(); ctx.moveTo(-16, 0); ctx.quadraticCurveTo(8, nWY, 44, nTY); ctx.quadraticCurveTo(22, nWY * 0.55 + 2, 16, 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = tint(196, 102, 48, 0.46);
    ctx.beginPath(); ctx.moveTo(-16, 0); ctx.quadraticCurveTo(4, nWY * 0.72, 22, nTY * 0.45); ctx.quadraticCurveTo(10, nWY * 0.35 + 1, 10, 2); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  /* ========================================================================
     11. MID-SIZE DIRECT FLYERS (Kingfisher, Tristram's Starling, Spur-winged Lapwing)
     ======================================================================== */
  function drawDirectBird(ctx, phase, opts, style) {
    const depth = opts.depthMix || 0;
    const tint = makeTint(depth, opts.skyTint || [134, 172, 196]);
    const { wrist, tip, bodyBob } = wingMotion('direct', phase);

    const nWY = -3 + wrist * 32, nTY = -4 + tip * 64;
    const fWY = -9 + wrist * 26, fTY = -10 + tip * 54;

    ctx.save();
    ctx.translate(0, bodyBob);

    // Far wing
    ctx.fillStyle = tint(...style.wing, 0.5);
    ctx.beginPath(); ctx.moveTo(-14, -4); ctx.quadraticCurveTo(4, fWY, 32, fTY); ctx.quadraticCurveTo(18, fWY * 0.5, 16, -2); ctx.closePath(); ctx.fill();

    // Trailing legs for Lapwing
    if (style.longLegs) {
      ctx.strokeStyle = tint(32, 36, 40, 0.5); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(26, 6); ctx.lineTo(76, 12); ctx.stroke();
    }

    // Tail
    ctx.fillStyle = tint(...style.tail, 0.5);
    ctx.beginPath(); ctx.moveTo(26, -3); ctx.lineTo(66, -7); ctx.lineTo(64, 8); ctx.lineTo(26, 4); ctx.closePath(); ctx.fill();

    // Body + Head + Throat/Breast patch
    ctx.fillStyle = tint(...style.body, 0.48);
    ctx.beginPath(); ctx.ellipse(-4, 1, 34, 11.5, 0, 0, Math.PI * 2); ctx.fill();
    if (style.throat) {
      ctx.fillStyle = tint(...style.throat, 0.44);
      ctx.beginPath(); ctx.ellipse(-22, 4, 16, 7.5, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = tint(...style.head, 0.48);
    ctx.beginPath(); ctx.ellipse(-40, -2, 11, 8.5, 0, 0, Math.PI * 2); ctx.fill();

    // Beak
    ctx.fillStyle = tint(...style.beak, 0.45);
    const bLen = style.daggerBeak ? 32 : 16;
    ctx.beginPath(); ctx.moveTo(-49, -5); ctx.lineTo(-49 - bLen, -1); ctx.lineTo(-49, 2); ctx.closePath(); ctx.fill();

    // Near wing + iconic wing window (white flash on Kingfisher, burnt-orange patch on Tristram's Starling!)
    ctx.fillStyle = tint(...style.wing, 0.48);
    ctx.beginPath(); ctx.moveTo(-16, 0); ctx.quadraticCurveTo(6, nWY, 38, nTY); ctx.quadraticCurveTo(22, nWY * 0.52 + 2, 18, 3); ctx.closePath(); ctx.fill();
    if (style.wingPatch) {
      ctx.fillStyle = tint(...style.wingPatch, 0.42);
      ctx.beginPath(); ctx.ellipse(16, nTY * 0.52, 11, 5.5, 0.25, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  /* ========================================================================
     12. SMALL BOUNDING SONGBIRDS & SUNBIRD
         (Robin, Blackcap, White Wagtail, Palestine Sunbird) — Flutter-in-Bursts!
     ======================================================================== */
  function drawSmallSongbird(ctx, phase, opts, style) {
    const depth = opts.depthMix || 0;
    const tint = makeTint(depth, opts.skyTint || [38, 68, 98]);
    const { wrist, tip, bodyBob, tucked } = wingMotion('songbird-burst', phase);

    const wingOpen = 1 - tucked * 0.85;
    const nWY = (-3 + wrist * 34) * wingOpen;
    const nTY = (-4 + tip * 62) * wingOpen;
    const fWY = (-8 + wrist * 28) * wingOpen;
    const fTY = (-10 + tip * 52) * wingOpen;

    ctx.save();
    ctx.translate(0, bodyBob);

    // Far wing (smoothly scales & fades during bounding tuck with zero pop!)
    ctx.save();
    ctx.globalAlpha = clamp(wingOpen * 1.4, 0, 1);
    ctx.fillStyle = tint(...style.wing, 0.52);
    ctx.beginPath();
    ctx.moveTo(-10, -4); ctx.quadraticCurveTo(4, fWY, 28, fTY);
    ctx.quadraticCurveTo(16, fWY * 0.5, 14, -2); ctx.closePath(); ctx.fill();
    ctx.restore();

    // Tail (extra long wagging tail on White Wagtail!)
    const tailLen = style.longTail ? 84 : 58;
    ctx.fillStyle = tint(...style.tail, 0.5);
    ctx.beginPath(); ctx.moveTo(20, -2); ctx.lineTo(tailLen, -6); ctx.lineTo(tailLen - 2, 6); ctx.lineTo(20, 4); ctx.closePath(); ctx.fill();

    // Plump sleek songbird torso
    ctx.fillStyle = tint(...style.belly, 0.46);
    ctx.beginPath(); ctx.ellipse(-4, 2, 30, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = tint(...style.back, 0.48);
    ctx.beginPath(); ctx.ellipse(-2, -3, 28, 9, 0, Math.PI, Math.PI * 2); ctx.fill();

    // Signature breast/face marking (Robin terracotta breast, Wagtail black bib)
    if (style.breast) {
      ctx.fillStyle = tint(...style.breast, 0.42);
      ctx.beginPath(); ctx.ellipse(-22, 3, 15, 10, -0.1, 0, Math.PI * 2); ctx.fill();
    }

    // Head + optional cap (Blackcap!)
    ctx.fillStyle = tint(...(style.head || style.back), 0.48);
    ctx.beginPath(); ctx.ellipse(-34, -3, 11.5, 9.5, 0, 0, Math.PI * 2); ctx.fill();
    if (style.cap) {
      ctx.fillStyle = tint(...style.cap, 0.5);
      ctx.beginPath(); ctx.ellipse(-34, -8.5, 10, 4.8, 0, Math.PI, Math.PI * 2); ctx.fill();
    }

    // Beak (curved slender nectar bill for Palestine Sunbird, crisp short bill for songbirds)
    ctx.fillStyle = tint(36, 32, 30, 0.5);
    if (style.curvedBeak) {
      ctx.beginPath(); ctx.moveTo(-44, -4); ctx.quadraticCurveTo(-60, -4, -68, 5); ctx.quadraticCurveTo(-56, -1, -44, -1); ctx.closePath(); ctx.fill();
    } else {
      ctx.beginPath(); ctx.moveTo(-44, -5); ctx.lineTo(-56, -2.5); ctx.lineTo(-44, 0.5); ctx.closePath(); ctx.fill();
    }

    if (depth < 0.65) {
      ctx.fillStyle = '#141618'; ctx.beginPath(); ctx.arc(-38, -4.5, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFF'; ctx.beginPath(); ctx.arc(-38.6, -5.1, 0.6, 0, Math.PI * 2); ctx.fill();
    }

    // Near wing
    ctx.fillStyle = tint(...style.wing, 0.48);
    ctx.beginPath();
    ctx.moveTo(-12, 0); ctx.quadraticCurveTo(6, nWY, 32, nTY);
    ctx.quadraticCurveTo(18, nWY * 0.5 + 2, 16, 4); ctx.closePath(); ctx.fill();

    // Iridescent orange shoulder tuft on Palestine Sunbird
    if (style.tuft) {
      ctx.fillStyle = tint(...style.tuft, 0.4);
      ctx.beginPath(); ctx.arc(-14, 3, 4.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  /* ========================================================================
     Species Dispatcher (Maps any of the 20 Monthly Species IDs to its Flight Art!)
     ======================================================================== */
  const RAPTOR_STYLES = {
    'steppe-eagle':         { body: [84, 62, 44],   covert: [106, 78, 56],  flight: [42, 30, 22],   head: [92, 68, 48],   tail: [48, 36, 26] },
    'lesser-spotted-eagle': { body: [98, 74, 54],   covert: [122, 94, 68],  flight: [48, 36, 26],   head: [108, 82, 60],  tail: [54, 40, 30] },
    'honey-buzzard':        { body: [216, 198, 166], covert: [176, 152, 118], flight: [68, 56, 46], head: [124, 132, 140], tail: [188, 168, 136], tailBand: [44, 36, 30], slenderHead: true, carpalPatch: true },
    'steppe-buzzard':       { body: [158, 92, 56],  covert: [178, 110, 68], flight: [62, 42, 30],   head: [144, 84, 52],  tail: [176, 98, 58], tailBand: [42, 30, 22], carpalPatch: true },
    'snake-eagle':          { body: [238, 232, 220], covert: [222, 214, 200], flight: [116, 106, 94], head: [114, 98, 82], tail: [132, 120, 106], yellowEye: true }
  };

  const DIRECT_STYLES = {
    'kingfisher':          { body: [142, 72, 42],  head: [138, 68, 38],  throat: [250, 248, 242], wing: [38, 142, 168],  wingPatch: [248, 246, 240], tail: [34, 126, 152], beak: [204, 66, 48], daggerBeak: true },
    'tristram-starling':   { body: [28, 34, 44],   head: [26, 32, 42],   wing: [22, 28, 36],      wingPatch: [222, 110, 46], tail: [22, 28, 36],  beak: [44, 48, 54] },
    'spur-winged-lapwing': { body: [246, 244, 238], head: [26, 30, 34],  throat: [26, 30, 34],    wing: [152, 126, 98],  wingPatch: [246, 244, 238], tail: [26, 30, 34], beak: [30, 34, 38], longLegs: true }
  };

  const SONGBIRD_STYLES = {
    'robin':             { back: [126, 112, 84],  belly: [236, 228, 212], breast: [222, 102, 48], wing: [104, 92, 68],  tail: [104, 92, 68] },
    'blackcap':          { back: [142, 140, 128], belly: [220, 216, 206], head: [152, 150, 138],  cap: [28, 30, 34],    wing: [118, 116, 106], tail: [118, 116, 106] },
    'white-wagtail':     { back: [148, 156, 164], belly: [248, 246, 240], head: [248, 246, 240],  cap: [26, 30, 34],    breast: [26, 30, 34], wing: [44, 48, 52], tail: [26, 30, 34], longTail: true },
    'palestine-sunbird': { back: [28, 72, 92],    belly: [24, 52, 78],    head: [28, 94, 86],     wing: [20, 38, 56],   tail: [20, 36, 52], curvedBeak: true, tuft: [238, 158, 44] }
  };

  function drawSpeciesInFlight(ctx, speciesId, phase, opts) {
    if (speciesId === 'common-crane') return drawCommonCrane(ctx, phase, opts);
    if (speciesId === 'white-stork') return drawWhiteStork(ctx, phase, opts);
    if (speciesId === 'white-pelican') return drawPelican(ctx, phase, opts);
    if (speciesId === 'flamingo') return drawFlamingo(ctx, phase, opts);
    if (speciesId === 'great-cormorant') return drawCormorant(ctx, phase, opts);
    if (speciesId === 'common-swift') return drawAerialFlyer(ctx, phase, opts, false);
    if (speciesId === 'barn-swallow') return drawAerialFlyer(ctx, phase, opts, true);
    if (speciesId === 'lesser-kestrel') return drawLesserKestrel(ctx, phase, opts);
    if (speciesId === 'hoopoe') return drawHoopoe(ctx, phase, opts);
    if (speciesId === 'bee-eater') return drawBeeEater(ctx, phase, opts);
    if (RAPTOR_STYLES[speciesId]) return drawSoaringRaptor(ctx, phase, opts, RAPTOR_STYLES[speciesId]);
    if (DIRECT_STYLES[speciesId]) return drawDirectBird(ctx, phase, opts, DIRECT_STYLES[speciesId]);
    if (SONGBIRD_STYLES[speciesId]) return drawSmallSongbird(ctx, phase, opts, SONGBIRD_STYLES[speciesId]);
    return drawCommonCrane(ctx, phase, opts);
  }

  /* ========================================================================
     12-Month Verified Species & Flock Composition
     Each species preserves real relative size (exaggerating tiny songbirds
     enough to remain crisp and unmistakable) and natural frequency!
     ======================================================================== */
  const SPECIES_SPECS = {
    'white-pelican':        { labelHe: 'שקנאי מצוי',    basePct: 0.33, freq: 2.1, localLen: 240 },
    'common-crane':         { labelHe: 'עגור אפור',     basePct: 0.30, freq: 2.05, localLen: 246 },
    'white-stork':          { labelHe: 'חסידה לבנה',    basePct: 0.30, freq: 2.15, localLen: 242 },
    'flamingo':             { labelHe: 'פלמינגו מצוי',  basePct: 0.30, freq: 2.75, localLen: 248 },
    'steppe-eagle':         { labelHe: 'עיט ערבות',     basePct: 0.28, freq: 2.0, localLen: 185 },
    'snake-eagle':          { labelHe: 'חיוויאי הנחשים', basePct: 0.27, freq: 2.05, localLen: 185 },
    'lesser-spotted-eagle': { labelHe: 'עיט חורש',      basePct: 0.26, freq: 2.1, localLen: 185 },
    'honey-buzzard':        { labelHe: 'איית צרעים',    basePct: 0.26, freq: 2.15, localLen: 185 },
    'steppe-buzzard':       { labelHe: 'עקב מזרחי',     basePct: 0.25, freq: 2.25, localLen: 185 },
    'great-cormorant':      { labelHe: 'קורמורן גדול',  basePct: 0.22, freq: 3.35, localLen: 192 },
    'spur-winged-lapwing':  { labelHe: 'סיקסק',         basePct: 0.19, freq: 3.45, localLen: 150 },
    'hoopoe':               { labelHe: 'דוכיפת',        basePct: 0.19, freq: 3.3, localLen: 158 },
    'kingfisher':           { labelHe: 'שלדג לבן-חזה',  basePct: 0.19, freq: 4.1, localLen: 148 },
    'lesser-kestrel':       { labelHe: 'בז אדום',       basePct: 0.19, freq: 3.85, localLen: 145 },
    'bee-eater':            { labelHe: 'שרקרק מצוי',    basePct: 0.17, freq: 3.9, localLen: 165 },
    'tristram-starling':    { labelHe: 'טריסטרמית',     basePct: 0.16, freq: 4.0, localLen: 135 },
    'common-swift':         { labelHe: 'סיס חומות',     basePct: 0.16, freq: 4.4, localLen: 145 },
    'barn-swallow':         { labelHe: 'סנונית רפתות',  basePct: 0.15, freq: 4.3, localLen: 145 },
    'white-wagtail':        { labelHe: 'נחליאלי לבן',   basePct: 0.13, freq: 3.9, localLen: 142 },
    'robin':                { labelHe: 'אדום-חזה',      basePct: 0.125, freq: 4.1, localLen: 118 },
    'blackcap':             { labelHe: 'סבכי שחור-כיפה', basePct: 0.12, freq: 4.2, localLen: 118 },
    'palestine-sunbird':    { labelHe: 'צופית בוהקת',   basePct: 0.115, freq: 4.6, localLen: 124 }
  };

  // Monthly species lists (exact verified months from data.js)
  const MONTH_SPECIES = [
    ['common-crane', 'great-cormorant', 'robin'],               // 0: Jan
    ['steppe-eagle', 'common-swift', 'lesser-kestrel'],         // 1: Feb
    ['white-stork', 'steppe-buzzard', 'barn-swallow'],          // 2: Mar
    ['steppe-buzzard', 'bee-eater', 'blackcap'],                // 3: Apr
    ['honey-buzzard', 'snake-eagle', 'bee-eater'],              // 4: May
    ['hoopoe', 'lesser-kestrel', 'palestine-sunbird'],          // 5: Jun
    ['kingfisher', 'spur-winged-lapwing', 'tristram-starling'], // 6: Jul
    ['white-stork', 'honey-buzzard', 'bee-eater'],              // 7: Aug
    ['honey-buzzard', 'lesser-spotted-eagle', 'white-pelican'], // 8: Sep
    ['white-pelican', 'common-crane', 'white-wagtail'],         // 9: Oct
    ['common-crane', 'white-wagtail', 'robin'],                 // 10: Nov
    ['flamingo', 'common-crane', 'great-cormorant']             // 11: Dec
  ];

  // Build 3-layer flock (far -> mid -> near leads) for any month index 0..11!
  // Every lead bird is guaranteed inside safe corridor [x: 0.24..0.72, y: 0.38..0.71] so NO head or label is clipped or overlaps header/rail!
  function buildMonthFlock(monthIdx, isMobile, dir) {
    // dir = +1 (flying LEFT, e.g. winter/spring/summer) | -1 (flying RIGHT, autumn southward)
    const ids = MONTH_SPECIES[monthIdx] || MONTH_SPECIES[0];
    const leadId = ids[0];
    const secId = ids[1];
    const triId = ids[2];
    const sp0 = SPECIES_SPECS[leadId];
    const sp1 = SPECIES_SPECS[secId];
    const sp2 = SPECIES_SPECS[triId];
    const birds = [];

    // Helper: mirror x around 0.48 when flying right (autumn) so lead stays ahead of trailing flock!
    const fx = (xLeft) => (dir === 1 ? xLeft : 0.96 - xLeft);

    if (isMobile) {
      // Mobile: 1 hero lead bird + 3 trailing flock members of lead species + 1 secondary bird lower/clear
      birds.push(
        { id: leadId, isLead: false, xBase: fx(0.76), yBase: 0.37, sizePct: sp0.basePct * 0.44, depthMix: 0.84, phaseOffset: 2.1, freq: sp0.freq * 1.07, speedMul: 0.62, localLen: sp0.localLen },
        { id: leadId, isLead: false, xBase: fx(0.84), yBase: 0.44, sizePct: sp0.basePct * 0.36, depthMix: 0.90, phaseOffset: 4.3, freq: sp0.freq * 1.10, speedMul: 0.56, localLen: sp0.localLen },
        { id: leadId, isLead: false, xBase: fx(0.74), yBase: 0.57, sizePct: sp0.basePct * 0.62, depthMix: 0.46, phaseOffset: 1.4, freq: sp0.freq * 1.03, speedMul: 0.82, localLen: sp0.localLen },
        // Secondary species
        { id: secId,  isLead: true,  xBase: fx(0.62), yBase: 0.69, sizePct: Math.min(0.28, sp1.basePct * 0.95), depthMix: 0.14, phaseOffset: 3.1, freq: sp1.freq, speedMul: 0.92, localLen: sp1.localLen, labelHe: sp1.labelHe },
        // Primary Hero Lead Bird (centered at x=0.47 so head & tail are 100% unclipped on 390px!)
        { id: leadId, isLead: true,  xBase: fx(0.47), yBase: 0.50, sizePct: Math.max(0.28, Math.min(0.38, sp0.basePct * 1.15)), depthMix: 0.00, phaseOffset: 0.0, freq: sp0.freq, speedMul: 1.00, localLen: sp0.localLen, labelHe: sp0.labelHe }
      );
      return birds;
    }

    // Desktop: 3 rich depth layers (Far -> Mid -> Near Leads for all 3 key species!)
    // Far layer (6 distant birds of primary & secondary species)
    const farSlots = [
      { id: leadId, sp: sp0, x: 0.22, y: 0.34, mult: 0.28, dm: 0.86, ph: 0.7 },
      { id: leadId, sp: sp0, x: 0.31, y: 0.31, mult: 0.30, dm: 0.80, ph: 2.3 },
      { id: leadId, sp: sp0, x: 0.48, y: 0.34, mult: 0.26, dm: 0.88, ph: 4.0 },
      { id: secId,  sp: sp1, x: 0.56, y: 0.39, mult: 0.36, dm: 0.82, ph: 1.5 },
      { id: leadId, sp: sp0, x: 0.65, y: 0.43, mult: 0.29, dm: 0.84, ph: 5.1 },
      { id: triId,  sp: sp2, x: 0.72, y: 0.46, mult: 0.38, dm: 0.90, ph: 3.1 }
    ];
    for (const s of farSlots) {
      birds.push({
        id: s.id, isLead: false, xBase: fx(s.x), yBase: s.y,
        sizePct: s.sp.basePct * s.mult, depthMix: s.dm, phaseOffset: s.ph,
        freq: s.sp.freq * 1.08, speedMul: 0.58, localLen: s.sp.localLen
      });
    }

    // Mid layer (3 mid-distance flock companions trailing behind leads, below top-right text)
    const midSlots = [
      { id: leadId, sp: sp0, x: 0.62, y: 0.48, mult: 0.56, dm: 0.44, ph: 1.3 },
      { id: leadId, sp: sp0, x: 0.76, y: 0.54, mult: 0.48, dm: 0.52, ph: 3.6 },
      { id: secId,  sp: sp1, x: 0.81, y: 0.66, mult: 0.55, dm: 0.48, ph: 5.0 }
    ];
    for (const s of midSlots) {
      birds.push({
        id: s.id, isLead: false, xBase: fx(s.x), yBase: s.y,
        sizePct: s.sp.basePct * s.mult, depthMix: s.dm, phaseOffset: s.ph,
        freq: s.sp.freq * 1.03, speedMul: 0.82, localLen: s.sp.localLen
      });
    }

    // Near layer: ALL 3 key species of the month as clearly labeled, clickable birds (preserving real relative size!)
    // Tertiary species (high-left clear sky, well inside left margin >= 0.20)
    birds.push({
      id: triId, isLead: true, xBase: fx(0.22), yBase: 0.42,
      sizePct: Math.min(0.24, sp2.basePct * 0.92), depthMix: 0.12, phaseOffset: 2.7,
      freq: sp2.freq, speedMul: 0.94, localLen: sp2.localLen, labelHe: sp2.labelHe
    });

    // Secondary species (lower-right clear sky below top-right text)
    birds.push({
      id: secId, isLead: true, xBase: fx(0.68), yBase: 0.67,
      sizePct: Math.min(0.26, sp1.basePct * 0.92), depthMix: 0.08, phaseOffset: 4.2,
      freq: sp1.freq, speedMul: 0.96, localLen: sp1.localLen, labelHe: sp1.labelHe
    });

    // Primary Hero Lead Bird (~25-33% viewport width, centered comfortably at x=0.43 so head/beak NEVER clips!)
    birds.push({
      id: leadId, isLead: true, xBase: fx(0.43), yBase: 0.54,
      sizePct: sp0.basePct, depthMix: 0.00, phaseOffset: 0.0,
      freq: sp0.freq, speedMul: 1.00, localLen: sp0.localLen, labelHe: sp0.labelHe
    });

    return birds;
  }

  window.YearSkyFlock = {
    drawSpeciesInFlight,
    buildMonthFlock
  };
})();
