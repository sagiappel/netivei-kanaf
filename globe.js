/* ==========================================================================
   נתיבי כנף — Cinematic Scroll-Scrubbed 3D Migration Globe (Canvas 60fps)
   Supports GSAP ScrollTrigger scrubbing of:
   - Camera rotation (rotLon, rotLat) & zoom into Israel
   - Progressive great-circle route drawing (northProgress, southProgress)
   - Smooth atmosphere transition from orbital night-blue to sunlit daylight
   ========================================================================== */

(function () {
  const DEG = Math.PI / 180;
  const RAD = 180 / Math.PI;

  const CONTINENTS = [
    // Africa
    {
      biome: 'temperate',
      coords: [
        [-17, 15], [-17, 21], [-13, 28], [-6, 35.8], [3, 36.8], [10.5, 37], [11.5, 33],
        [20, 32.5], [25, 31.5], [32.3, 31.2], [34.5, 28], [37.5, 21], [40.5, 15],
        [43.4, 11.8], [51.3, 11.8], [48.5, 4.5], [41.5, -1.5], [39.5, -7], [40.6, -11],
        [40.4, -15.5], [35, -20], [35.5, -24], [32.8, -26.5], [28, -33], [20, -34.8],
        [18.3, -34], [15, -26], [12, -17], [13.2, -9], [11.8, -4.5], [9.4, 1],
        [9.5, 4], [5, 4.5], [1, 6], [-4, 5], [-8, 4.5], [-13.5, 9], [-16.5, 12.5], [-17, 15]
      ]
    },
    // Sahara Belt
    {
      biome: 'arid',
      coords: [
        [-16.5, 16.5], [-16.5, 21], [-13, 27.5], [-6, 32], [5, 33.5], [11, 32.5],
        [20, 32], [25, 31.2], [32.2, 31], [34.2, 27.5], [37, 21], [39.5, 16.5],
        [33, 15], [24, 14.5], [14, 14.5], [2, 15.5], [-8, 16], [-16.5, 16.5]
      ]
    },
    // Madagascar
    {
      biome: 'temperate',
      coords: [[49.3, -12.3], [50.4, -15.5], [49.2, -19], [47, -25], [44, -25.2], [43.5, -20.5], [46.5, -15.5], [49.3, -12.3]]
    },
    // Arabian Peninsula & Levant
    {
      biome: 'arid',
      coords: [
        [34.5, 31.5], [35.5, 33.2], [36, 36.2], [42, 37], [48.5, 30.2], [50.5, 26],
        [56.2, 26.2], [59.8, 22.5], [54, 17], [45, 12.8], [43.3, 12.6], [41, 18],
        [39, 21.5], [35.5, 27.8], [34.9, 29.5], [34.5, 31.5]
      ]
    },
    // Europe
    {
      biome: 'temperate',
      coords: [
        [-9.3, 38.7], [-9.2, 43], [-2, 43.3], [-4.5, 48.4], [2, 51], [6, 53.5],
        [8.5, 55.5], [10.5, 57.7], [11, 54], [14.5, 54], [19, 54.5], [21, 56],
        [24.5, 59.4], [28.5, 60], [21.5, 61.5], [25, 65.5], [20, 63.5], [17, 59],
        [13, 55.6], [10.5, 59.5], [5, 59], [5.5, 62.5], [10.5, 64.5], [16, 68.5],
        [25, 71], [31, 70], [40, 67], [44, 66], [58, 69], [65, 68], [60, 56],
        [50, 48], [47, 45.5], [40, 44.5], [36.5, 45.2], [33.5, 44.5], [31, 46.5],
        [28.5, 43], [29, 41.2], [26.2, 40.5], [23.8, 38], [22.5, 36.5], [20, 40],
        [13.8, 45.6], [12.5, 44], [18.4, 40.2], [15.8, 38], [13.5, 41.2], [9, 44.4],
        [5, 43.3], [3.2, 42.3], [0, 38.5], [-5.5, 36], [-9, 37], [-9.3, 38.7]
      ]
    },
    // UK & Ireland
    { biome: 'temperate', coords: [[-5.5, 50.1], [-3, 51.4], [-4.8, 55], [-5.2, 58.6], [-2, 57.6], [1.7, 52.5], [1.4, 51.2], [-2.5, 50.6], [-5.5, 50.1]] },
    { biome: 'temperate', coords: [[-10, 51.8], [-9.5, 54.4], [-6, 55.2], [-6, 52.3], [-10, 51.8]] },
    // Asia & Siberia
    {
      biome: 'temperate',
      coords: [
        [26.2, 40], [29, 41.2], [35, 42], [41.5, 41.5], [40, 44.5], [47, 45.5],
        [50, 47], [53, 45], [53, 40], [50, 37.5], [53, 37], [60, 56], [65, 68],
        [75, 72], [90, 74], [110, 73], [135, 71], [160, 69], [178, 66], [162, 59],
        [156, 51], [142, 53], [135, 44], [129, 35], [122, 37], [121, 31],
        [114, 22], [108, 16], [104, 10], [100, 13], [98, 16], [92, 22], [87, 21.5],
        [80, 12], [77.5, 8], [73, 19], [68, 23.5], [62, 25], [56.5, 27], [48.5, 30.2],
        [42, 37], [36, 36.2], [32, 36.5], [27, 37], [26.2, 40]
      ]
    },
    // Central Asia Arid Belt
    { biome: 'arid', coords: [[48.5, 30.5], [56, 27.5], [62, 26], [68, 30], [72, 38], [66, 44], [55, 45], [51, 38], [48.5, 30.5]] },
    // Greenland
    { biome: 'arid', coords: [[-45, 60], [-52, 66], [-56, 74], [-42, 82], [-20, 81], [-19, 71], [-35, 65], [-45, 60]] }
  ];

  const ISRAEL = { lat: 31.5, lon: 34.8 };

  const CONTINENT_LABELS = [
    { nameHe: 'אירופה', lon: 16, lat: 50 },
    { nameHe: 'סיביר', lon: 64, lat: 57 },
    { nameHe: 'אפריקה', lon: 22, lat: 4 }
  ];

  function lerp(a, b, t) { return a + (b - a) * t; }
  function lerpColor(c1, c2, t) {
    const r = Math.round(lerp(c1[0], c2[0], t));
    const g = Math.round(lerp(c1[1], c2[1], t));
    const b = Math.round(lerp(c1[2], c2[2], t));
    return `rgb(${r},${g},${b})`;
  }

  class CinematicGlobe {
    constructor(canvas, flyways) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.flyways = flyways || [];

      // Scrubbed camera & animation state driven by GSAP ScrollTrigger
      this.state = {
        rotLon: 34,
        rotLat: 46,
        zoom: 1.0,
        northProgress: 0,
        southProgress: 0,
        israelGlow: 0.3,
        daylightMix: 0,
        centerOffsetX: 0
      };

      // Pre-sample great-circle arcs for ultra-fast 60fps rendering
      this.sampledRoutes = this._precomputeRoutes();
      this.time = 0;
      this.running = false;
      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      this.resize();
      window.addEventListener('resize', () => this.resize());
    }

    _slerpGeo(p1, p2, t) {
      const toVec = (lon, lat) => {
        const la = lat * DEG, lo = lon * DEG;
        return [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)];
      };
      const v1 = toVec(p1.lon, p1.lat);
      const v2 = toVec(p2.lon, p2.lat);
      const dot = Math.max(-1, Math.min(1, v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]));
      const omega = Math.acos(dot);
      let vx, vy, vz;
      if (omega < 0.0001) { vx = v1[0]; vy = v1[1]; vz = v1[2]; }
      else {
        const sinO = Math.sin(omega);
        const a = Math.sin((1 - t) * omega) / sinO;
        const b = Math.sin(t * omega) / sinO;
        vx = a * v1[0] + b * v2[0];
        vy = a * v1[1] + b * v2[1];
        vz = a * v1[2] + b * v2[2];
      }
      return {
        lat: Math.asin(Math.max(-1, Math.min(1, vz))) * RAD,
        lon: Math.atan2(vy, vx) * RAD
      };
    }

    _precomputeRoutes() {
      // Split each flyway into northern leg (Europe/Asia <-> Israel) and southern leg (Israel <-> Africa)
      const list = [];
      for (const fw of this.flyways) {
        const mid = fw.via || ISRAEL;
        const sampleLeg = (a, b, steps) => {
          const pts = [];
          for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const g = this._slerpGeo(a, b, t);
            pts.push({ lon: g.lon, lat: g.lat, lift: 1 + Math.sin(t * Math.PI) * 0.095 });
          }
          return pts;
        };

        const isAutumnOrWinter = fw.season === 'autumn' || fw.season === 'winter';
        list.push({
          id: fw.id,
          season: fw.season,
          isPrimary: fw.season === 'autumn' || fw.season === 'spring',
          leg1: sampleLeg(fw.from, mid, 32),
          leg2: sampleLeg(mid, fw.to, 32),
          startsNorth: isAutumnOrWinter,
          from: fw.from,
          to: fw.to
        });
      }
      return list;
    }

    resize() {
      const parent = this.canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(320, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = w;
      this.height = h;
      this.canvas.width = w * dpr;
      this.canvas.height = h * dpr;
      this.canvas.style.width = w + 'px';
      this.canvas.style.height = h + 'px';
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.baseRadius = Math.min(w, h) * (w < 768 ? 0.39 : 0.4);
      this.render();
    }

    setScrubState(partial) {
      Object.assign(this.state, partial);
    }

    start() {
      if (this.running) return;
      this.running = true;
      const tick = () => {
        if (!this.running) return;
        if (!this.reducedMotion) this.time += 0.016;
        this.render();
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }

    _project(lon, lat, rScale = 1) {
      const phi = lat * DEG;
      const lam = (lon - this.state.rotLon) * DEG;
      const phi0 = this.state.rotLat * DEG;

      const cosPhi = Math.cos(phi), sinPhi = Math.sin(phi);
      const cosPhi0 = Math.cos(phi0), sinPhi0 = Math.sin(phi0);
      const cosLam = Math.cos(lam), sinLam = Math.sin(lam);

      const x = cosPhi * sinLam;
      const y = cosPhi0 * sinPhi - sinPhi0 * cosPhi * cosLam;
      const z = sinPhi0 * sinPhi + cosPhi0 * cosPhi * cosLam;

      const R = this.baseRadius * this.state.zoom * rScale;
      const cx = this.width * 0.5 + this.state.centerOffsetX * this.width;
      const cy = this.height * (this.width < 768 ? 0.43 : 0.5);
      return { x: cx + x * R, y: cy - y * R, z };
    }

    render() {
      const ctx = this.ctx;
      const w = this.width, h = this.height;
      const cx = w * 0.5 + this.state.centerOffsetX * w;
      const cy = h * (w < 768 ? 0.43 : 0.5);
      const R = this.baseRadius * this.state.zoom;
      const day = Math.max(0, Math.min(1, this.state.daylightMix));

      ctx.clearRect(0, 0, w, h);

      // Atmospheric orbital halo
      const halo = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.24);
      halo.addColorStop(0, `rgba(${Math.round(lerp(82, 232, day))}, ${Math.round(lerp(154, 184, day))}, ${Math.round(lerp(220, 128, day))}, ${lerp(0.32, 0.24, day)})`);
      halo.addColorStop(0.55, `rgba(232, 168, 92, ${lerp(0.08, 0.14, day)})`);
      halo.addColorStop(1, 'rgba(10, 22, 40, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.24, 0, Math.PI * 2);
      ctx.fill();

      // Clipped Ocean Sphere
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.clip();

      const oceanGrad = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.06, cx, cy, R * 1.04);
      oceanGrad.addColorStop(0, lerpColor([28, 60, 94], [64, 114, 146], day));
      oceanGrad.addColorStop(0.58, lerpColor([14, 34, 58], [38, 76, 104], day));
      oceanGrad.addColorStop(1, lerpColor([7, 17, 32], [20, 44, 66], day));
      ctx.fillStyle = oceanGrad;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

      // Subtle Graticule
      ctx.strokeStyle = `rgba(240, 246, 255, ${lerp(0.06, 0.09, day)})`;
      ctx.lineWidth = 0.7;
      for (let lat = -60; lat <= 60; lat += 30) {
        ctx.beginPath();
        let on = false;
        for (let lon = -180; lon <= 180; lon += 8) {
          const p = this._project(lon, lat);
          if (p.z > 0) { if (!on) { ctx.moveTo(p.x, p.y); on = true; } else ctx.lineTo(p.x, p.y); }
          else on = false;
        }
        ctx.stroke();
      }
      for (let lon = -180; lon < 180; lon += 30) {
        ctx.beginPath();
        let on = false;
        for (let lat = -84; lat <= 84; lat += 8) {
          const p = this._project(lon, lat);
          if (p.z > 0) { if (!on) { ctx.moveTo(p.x, p.y); on = true; } else ctx.lineTo(p.x, p.y); }
          else on = false;
        }
        ctx.stroke();
      }

      // Continents
      const landTemp = lerpColor([42, 72, 68], [136, 158, 126], day);
      const landArid = lerpColor([102, 88, 66], [208, 184, 144], day);
      const coastStroke = lerpColor([124, 168, 158], [76, 98, 78], day);

      for (const c of CONTINENTS) {
        this._drawContinent(c.coords, c.biome === 'arid' ? landArid : landTemp, c.biome === 'arid' ? null : coastStroke, cx, cy, R);
      }

      // Spherical Limb Shadow
      const limb = ctx.createRadialGradient(cx - R * 0.24, cy - R * 0.24, R * 0.55, cx, cy, R);
      limb.addColorStop(0, 'rgba(255,255,255,0.05)');
      limb.addColorStop(0.76, 'rgba(0,0,0,0)');
      limb.addColorStop(1, 'rgba(4,10,20,0.44)');
      ctx.fillStyle = limb;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

      ctx.restore();

      // Subtle Crisp Edge Rim
      ctx.strokeStyle = 'rgba(218, 234, 250, 0.22)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();

      // Minimal Continent Labels (fade gently when zoomed deep into Israel)
      const labelAlpha = Math.max(0, 1 - (this.state.zoom - 1.35) * 1.6);
      if (labelAlpha > 0.04) {
        ctx.save();
        ctx.font = '300 13px Heebo, sans-serif';
        ctx.fillStyle = `rgba(244, 246, 250, ${(0.55 * labelAlpha).toFixed(2)})`;
        ctx.textAlign = 'center';
        for (const cl of CONTINENT_LABELS) {
          const p = this._project(cl.lon, cl.lat);
          if (p.z > 0.15) ctx.fillText(cl.nameHe, p.x, p.y);
        }
        ctx.restore();
      }

      // Progressive Migration Flyway Arcs
      const np = Math.max(0, Math.min(1, this.state.northProgress));
      const sp = Math.max(0, Math.min(1, this.state.southProgress));

      for (const route of this.sampledRoutes) {
        const leg1P = route.startsNorth ? np : sp;
        const leg2P = route.startsNorth ? sp : np;
        const colNorth = route.startsNorth ? '#F2B866' : '#7BC4E2';
        const colSouth = route.startsNorth ? '#E57A4F' : '#82C896';

        if (leg1P > 0.01) this._drawArcSegment(route.leg1, leg1P, colNorth, route.isPrimary ? 2.4 : 1.4, route.isPrimary ? 0.9 : 0.45);
        if (leg2P > 0.01) this._drawArcSegment(route.leg2, leg2P, colSouth, route.isPrimary ? 2.4 : 1.4, route.isPrimary ? 0.9 : 0.45);
      }

      // Pulsing Israel Focal Beacon
      const il = this._project(ISRAEL.lon, ISRAEL.lat, 1.006);
      if (il.z > 0.02) {
        const pulse = (Math.sin(this.time * 3.0) + 1) * 0.5;
        const glow = this.state.israelGlow;
        ctx.save();
        ctx.beginPath();
        ctx.arc(il.x, il.y, (8 + pulse * 14) * (0.7 + glow * 0.7), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(235, 134, 78, ${(0.36 - pulse * 0.28) * glow})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(il.x, il.y, 4.5 + glow * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = '#E87446';
        ctx.strokeStyle = '#FFFDF9';
        ctx.lineWidth = 2;
        ctx.fill();
        ctx.stroke();

        ctx.font = `700 ${Math.round(13 + glow * 4)}px Heebo, sans-serif`;
        ctx.fillStyle = '#FFFDF9';
        ctx.shadowColor = 'rgba(8, 16, 28, 0.85)';
        ctx.shadowBlur = 8;
        ctx.textAlign = 'right';
        ctx.fillText('ישראל', il.x - 13, il.y + 5);
        ctx.restore();
      }
    }

    _drawContinent(coords, fill, stroke, cx, cy, R) {
      const ctx = this.ctx;
      const pts = [];
      let vis = false;
      for (let i = 0; i < coords.length; i++) {
        const p = this._project(coords[i][0], coords[i][1]);
        if (p.z > -0.1) vis = true;
        pts.push(p);
      }
      if (!vis) return;
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        let { x, y, z } = pts[i];
        if (z < 0) {
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy) || 1;
          x = cx + (dx / d) * R;
          y = cy + (dy / d) * R;
        }
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }
    }

    _drawArcSegment(pts, progress, color, width, maxAlpha) {
      const ctx = this.ctx;
      const maxIdx = Math.max(1, Math.floor(progress * (pts.length - 1)));
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = color;
      ctx.lineWidth = width;

      for (let i = 1; i <= maxIdx; i++) {
        const a = this._project(pts[i - 1].lon, pts[i - 1].lat, pts[i - 1].lift);
        const b = this._project(pts[i].lon, pts[i].lat, pts[i].lift);
        if (a.z < -0.02 && b.z < -0.02) continue;
        const alpha = Math.max(0.06, Math.min(1, (b.z + 0.14) * 1.4)) * maxAlpha;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      // Luminous leading tip / moving flock glint
      const tipT = progress < 0.98 ? progress : ((this.time * 0.28) % 1);
      const tIdx = Math.min(pts.length - 2, Math.floor(tipT * (pts.length - 1)));
      const p0 = this._project(pts[tIdx].lon, pts[tIdx].lat, pts[tIdx].lift);
      const p1 = this._project(pts[tIdx + 1].lon, pts[tIdx + 1].lat, pts[tIdx + 1].lift);
      if (p0.z > 0.05) {
        const ang = Math.atan2(p1.y - p0.y, p1.x - p0.x);
        ctx.translate(p0.x, p0.y);
        ctx.rotate(ang);
        ctx.globalAlpha = Math.min(1, p0.z * 1.6);
        ctx.fillStyle = '#FFF9EC';
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(6, 0);
        ctx.lineTo(-4.5, -4.5);
        ctx.lineTo(-1.5, 0);
        ctx.lineTo(-4.5, 4.5);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  window.CinematicGlobe = CinematicGlobe;
})();
