/* ==========================================================================
   Through My Lens — Editorial Justified Gallery + Lightbox + Guide Photo API
   ========================================================================== */

(function () {
  const HEBREW_MONTHS = [
    'ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני',
    'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'
  ];

  function getGalleryPhotos() {
    const gd = window.GALLERY_DATA;
    return gd && Array.isArray(gd.photos) ? gd.photos : [];
  }

  function formatDateHe(dateStr) {
    if (!dateStr) return '';
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
    if (!m) return dateStr;
    const year = m[1];
    const monthIdx = Number(m[2]) - 1;
    const day = Number(m[3]);
    const monthName = HEBREW_MONTHS[monthIdx] || m[2];
    return `${day} ב${monthName} ${year}`;
  }

  function formatMonthGroupHe(ym) {
    if (!ym || ym === 'unknown') return 'ללא תאריך';
    const [y, m] = ym.split('-');
    const name = HEBREW_MONTHS[Number(m) - 1] || m;
    return `${name} ${y}`;
  }

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ========================================================================
     Justified Editorial Row Layout (Preserves 100% Original Aspect Ratios)
     ======================================================================== */
  function buildJustifiedRows(items, containerW, gap, isMobile) {
    const baseTargetH = isMobile ? 215 : (containerW >= 1220 ? 305 : 255);
    const featuredTargetH = isMobile ? 260 : (containerW >= 1220 ? 430 : 350);
    const maxRowH = isMobile ? 340 : 480;

    const rows = [];
    let row = [];
    let rowAspectSum = 0;

    function flushRow(isLast, forceFeatured) {
      if (!row.length) return;
      const totalGap = gap * (row.length - 1);
      const availW = Math.max(200, containerW - totalGap);
      const targetH = forceFeatured ? featuredTargetH : baseTargetH;

      let rowH = availW / rowAspectSum;
      let fillFull = true;

      if (isLast) {
        // Avoid stretching a lone trailing photo awkwardly tall
        if (rowH > targetH * 1.22) {
          rowH = Math.min(targetH * 1.06, maxRowH);
          fillFull = false;
        }
      } else {
        rowH = Math.min(rowH, maxRowH);
      }

      const sized = row.map((item) => {
        const ar = item.aspectRatio || (item.width && item.height ? item.width / item.height : 1.5);
        return {
          photo: item,
          w: Math.max(80, Math.round(rowH * ar)),
          h: Math.round(rowH),
        };
      });

      // Eliminate rounding seam on full justified rows
      if (fillFull && sized.length > 0) {
        const usedW = sized.reduce((acc, s) => acc + s.w, 0) + totalGap;
        const diff = Math.round(containerW - usedW);
        if (Math.abs(diff) <= sized.length * 2) {
          sized[sized.length - 1].w += diff;
        }
      }

      rows.push({ items: sized, fillFull });
      row = [];
      rowAspectSum = 0;
    }

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const ar = item.aspectRatio || (item.width && item.height ? item.width / item.height : 1.5);

      // Give featured shots generous editorial prominence (solo or paired large row)
      if (item.featured && !isMobile) {
        if (row.length) flushRow(false, false);
        row.push(item);
        rowAspectSum = ar;
        // Pair a featured shot with the next photo only if it's portrait/narrow so it doesn't shrink too small
        const next = items[i + 1];
        if (ar < 1.32 && next && !next.featured) {
          const nextAr = next.aspectRatio || 1.5;
          row.push(next);
          rowAspectSum += nextAr;
          i++;
        }
        flushRow(row.length === 1 && ar < 1.25, true);
        continue;
      }

      row.push(item);
      rowAspectSum += ar;

      const totalGap = gap * (row.length - 1);
      const naturalW = rowAspectSum * baseTargetH + totalGap;
      const maxPerRow = isMobile ? 2 : 4;

      if (naturalW >= containerW * 0.94 || row.length >= maxPerRow) {
        flushRow(false, false);
      }
    }

    if (row.length) flushRow(true, false);
    return rows;
  }

  /* ========================================================================
     Fullscreen Lightbox Controller (Arrows, Keyboard, Swipe, Esc)
     ======================================================================== */
  let lightboxList = [];
  let lightboxIdx = 0;
  let lightboxOpen = false;
  let onOpenBirdGuide = null;
  let onLightboxToggle = null;

  function setupLightbox() {
    const lb = document.getElementById('lens-lightbox');
    if (!lb) return;

    const imgEl = document.getElementById('lb-img');
    const titleEl = document.getElementById('lb-title');
    const sciEl = document.getElementById('lb-sci');
    const metaEl = document.getElementById('lb-meta');
    const creditEl = document.getElementById('lb-credit');
    const counterEl = document.getElementById('lb-counter');
    const guideBtn = document.getElementById('lb-guide-btn');
    const prevBtn = document.getElementById('lb-prev');
    const nextBtn = document.getElementById('lb-next');
    const closeBtn = document.getElementById('lb-close');
    const stageEl = document.getElementById('lb-stage');
    const zoomInBtn = document.getElementById('lb-zoom-in');
    const zoomOutBtn = document.getElementById('lb-zoom-out');
    const zoomValEl = document.getElementById('lb-zoom-val');
    const zoomResetBtn = document.getElementById('lb-zoom-reset');
    const hdPillEl = document.getElementById('lb-hd-pill');

    const MIN_ZOOM = 1;
    const MAX_ZOOM = 4.5;
    let zoom = 1;
    let panX = 0;
    let panY = 0;
    let pointerDown = false;
    let pointerTargetWasImg = false;
    let hasDragged = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let panStartX = 0;
    let panStartY = 0;
    let suppressBackdropClick = false;
    const fullLoadedIds = new Set();
    const fullLoadingIds = new Set();

    function updateHdPill(p) {
      if (!hdPillEl) return;
      if (!p || !p.full || p.full === p.large) {
        hdPillEl.classList.add('hidden');
        return;
      }
      if (fullLoadedIds.has(p.id)) {
        hdPillEl.textContent = '4K';
        hdPillEl.classList.remove('hidden', 'is-loading');
      } else if (fullLoadingIds.has(p.id)) {
        hdPillEl.textContent = '4K...';
        hdPillEl.classList.remove('hidden');
        hdPillEl.classList.add('is-loading');
      } else {
        hdPillEl.classList.add('hidden');
      }
    }

    function maybeUpgradeToFull() {
      const p = lightboxList[lightboxIdx];
      if (!p || !p.full || p.full === p.large) return;
      if (fullLoadedIds.has(p.id)) {
        if (!imgEl.src.endsWith(p.full)) imgEl.src = p.full;
        updateHdPill(p);
        return;
      }
      if (fullLoadingIds.has(p.id)) return;
      fullLoadingIds.add(p.id);
      updateHdPill(p);

      const targetId = p.id;
      const fullUrl = p.full;
      const hi = new Image();
      hi.onload = () => {
        fullLoadingIds.delete(targetId);
        fullLoadedIds.add(targetId);
        const cur = lightboxList[lightboxIdx];
        if (lightboxOpen && cur && cur.id === targetId) {
          imgEl.onload = null;
          imgEl.src = fullUrl;
          updateHdPill(cur);
        }
      };
      hi.onerror = () => {
        fullLoadingIds.delete(targetId);
        const cur = lightboxList[lightboxIdx];
        if (cur && cur.id === targetId) updateHdPill(cur);
      };
      hi.src = fullUrl;
    }

    function clampPan(nextX, nextY, z) {
      if (z <= 1.01) return { x: 0, y: 0 };
      const stRect = stageEl.getBoundingClientRect();
      const baseW = imgEl.offsetWidth || stRect.width * 0.7;
      const baseH = imgEl.offsetHeight || stRect.height * 0.7;
      const maxX = Math.max(60, (baseW * z - stRect.width) * 0.5 + 90);
      const maxY = Math.max(60, (baseH * z - stRect.height) * 0.5 + 90);
      return {
        x: Math.max(-maxX, Math.min(maxX, nextX)),
        y: Math.max(-maxY, Math.min(maxY, nextY)),
      };
    }

    function applyZoomTransform(instant = false) {
      if (instant) imgEl.classList.add('is-dragging');
      imgEl.style.transform = `translate3d(${panX.toFixed(1)}px, ${panY.toFixed(1)}px, 0) scale(${zoom.toFixed(3)})`;
      const isZoomed = zoom > 1.02;
      imgEl.classList.toggle('is-zoomed', isZoomed);
      if (zoomValEl) zoomValEl.textContent = `${Math.round(zoom * 100)}%`;
      if (zoomResetBtn) zoomResetBtn.classList.toggle('hidden', !isZoomed);
    }

    function resetZoom(instant = false) {
      zoom = 1;
      panX = 0;
      panY = 0;
      imgEl.classList.remove('is-dragging');
      applyZoomTransform(instant);
      if (instant) {
        requestAnimationFrame(() => imgEl.classList.remove('is-dragging'));
      }
    }

    function zoomAt(targetZoom, clientX, clientY, instant = false) {
      const prevZoom = zoom;
      const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, targetZoom));
      if (nextZoom <= 1.02) {
        resetZoom(instant);
        return;
      }

      const stRect = stageEl.getBoundingClientRect();
      const cx = stRect.left + stRect.width / 2;
      const cy = stRect.top + stRect.height / 2;
      const ox = (typeof clientX === 'number' ? clientX : cx) - cx;
      const oy = (typeof clientY === 'number' ? clientY : cy) - cy;

      const ratio = nextZoom / prevZoom;
      const rawX = ox - (ox - panX) * ratio;
      const rawY = oy - (oy - panY) * ratio;
      const clamped = clampPan(rawX, rawY, nextZoom);
      zoom = nextZoom;
      panX = clamped.x;
      panY = clamped.y;
      applyZoomTransform(instant);
      if (zoom > 1.25) maybeUpgradeToFull();
      if (instant) {
        requestAnimationFrame(() => { if (!pointerDown) imgEl.classList.remove('is-dragging'); });
      }
    }

    function renderLightbox() {
      const p = lightboxList[lightboxIdx];
      if (!p) return;

      resetZoom(true);
      imgEl.classList.add('is-loading');
      imgEl.onload = () => imgEl.classList.remove('is-loading');
      imgEl.src = (fullLoadedIds.has(p.id) && p.full) ? p.full : (p.large || p.medium);
      imgEl.alt = p.hebrewName || p.englishName || 'צילום ציפור';
      updateHdPill(p);

      titleEl.textContent = p.hebrewName || p.englishName || '';
      const subParts = [];
      if (p.englishName) subParts.push(p.englishName);
      if (p.scientificName) subParts.push(p.scientificName);
      sciEl.textContent = subParts.join(' · ');

      const metaParts = [];
      if (p.dateTaken) metaParts.push(formatDateHe(p.dateTaken));
      if (p.location) metaParts.push(p.location);
      if (p.note) metaParts.push(p.note);
      metaEl.textContent = metaParts.join('  ·  ');

      creditEl.textContent = p.credit || '© Sagi Appelbaum';
      counterEl.textContent = `${lightboxIdx + 1} / ${lightboxList.length}`;

      if (p.guideSpeciesId && typeof onOpenBirdGuide === 'function') {
        guideBtn.classList.remove('hidden');
        guideBtn.dataset.birdId = p.guideSpeciesId;
      } else {
        guideBtn.classList.add('hidden');
      }

      const single = lightboxList.length <= 1;
      prevBtn.style.visibility = single ? 'hidden' : 'visible';
      nextBtn.style.visibility = single ? 'hidden' : 'visible';

      // Preload neighbor high-res WebPs
      [-1, 1].forEach((d) => {
        const nIdx = (lightboxIdx + d + lightboxList.length) % lightboxList.length;
        const np = lightboxList[nIdx];
        if (np && np.large) {
          const pre = new Image();
          pre.src = np.large;
        }
      });
    }

    function open(list, startIndex) {
      if (!list || !list.length) return;
      lightboxList = list;
      lightboxIdx = Math.max(0, Math.min(list.length - 1, startIndex || 0));
      lightboxOpen = true;
      lb.classList.add('open');
      lb.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      renderLightbox();
      closeBtn.focus({ preventScroll: true });
      if (typeof onLightboxToggle === 'function') onLightboxToggle(true);
    }

    function close() {
      if (!lightboxOpen) return;
      lightboxOpen = false;
      resetZoom(true);
      lb.classList.remove('open');
      lb.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (typeof onLightboxToggle === 'function') onLightboxToggle(false);
    }

    function step(delta) {
      if (lightboxList.length <= 1) return;
      lightboxIdx = (lightboxIdx + delta + lightboxList.length) % lightboxList.length;
      renderLightbox();
    }

    prevBtn.addEventListener('click', (e) => { e.stopPropagation(); step(-1); });
    nextBtn.addEventListener('click', (e) => { e.stopPropagation(); step(1); });
    closeBtn.addEventListener('click', close);

    if (zoomInBtn) zoomInBtn.addEventListener('click', (e) => { e.stopPropagation(); zoomAt(zoom * 1.35); });
    if (zoomOutBtn) zoomOutBtn.addEventListener('click', (e) => { e.stopPropagation(); zoomAt(zoom / 1.35); });
    if (zoomResetBtn) zoomResetBtn.addEventListener('click', (e) => { e.stopPropagation(); resetZoom(); });

    // Mouse wheel zoom anchored to cursor
    stageEl.addEventListener('wheel', (e) => {
      if (!lightboxOpen) return;
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
      zoomAt(zoom * factor, e.clientX, e.clientY, true);
    }, { passive: false });

    // Mouse click to toggle zoom + drag to pan when zoomed
    imgEl.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      pointerDown = true;
      pointerTargetWasImg = true;
      hasDragged = false;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      panStartX = panX;
      panStartY = panY;
      if (zoom > 1.02) imgEl.classList.add('is-dragging');
    });

    window.addEventListener('mousemove', (e) => {
      if (!pointerDown || !lightboxOpen) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      if (Math.hypot(dx, dy) > 6) hasDragged = true;
      if (zoom > 1.02 && hasDragged) {
        const clamped = clampPan(panStartX + dx, panStartY + dy, zoom);
        panX = clamped.x;
        panY = clamped.y;
        applyZoomTransform(true);
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (!pointerDown) return;
      const wasDrag = hasDragged;
      const wasImg = pointerTargetWasImg;
      pointerDown = false;
      pointerTargetWasImg = false;
      imgEl.classList.remove('is-dragging');

      if (wasDrag) {
        suppressBackdropClick = true;
        setTimeout(() => { suppressBackdropClick = false; }, 60);
        return;
      }

      if (wasImg && lightboxOpen) {
        if (zoom <= 1.02) {
          zoomAt(2.4, e.clientX, e.clientY, false);
        } else {
          resetZoom(false);
        }
      }
    });

    guideBtn.addEventListener('click', () => {
      const bid = guideBtn.dataset.birdId;
      close();
      if (bid && typeof onOpenBirdGuide === 'function') onOpenBirdGuide(bid);
    });

    lb.addEventListener('click', (e) => {
      if (suppressBackdropClick) return;
      if (e.target === lb || e.target === stageEl) close();
    });

    document.addEventListener('keydown', (e) => {
      if (!lightboxOpen) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); step(1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); step(-1); }
      else if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomAt(zoom * 1.3); }
      else if (e.key === '-') { e.preventDefault(); zoomAt(zoom / 1.3); }
      else if (e.key === '0') { e.preventDefault(); resetZoom(); }
    });

    // Touch swipe (at 1x), pan (when zoomed), and pinch-to-zoom on mobile
    let touchStartX = null;
    let touchStartY = null;
    let touchPanStartX = 0;
    let touchPanStartY = 0;
    let pinchStartDist = null;
    let pinchStartZoom = 1;

    stageEl.addEventListener('touchstart', (e) => {
      if (!lightboxOpen) return;
      if (e.touches.length === 2) {
        pinchStartDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        pinchStartZoom = zoom;
        touchStartX = null;
      } else if (e.touches.length === 1) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        touchPanStartX = panX;
        touchPanStartY = panY;
      }
    }, { passive: true });

    stageEl.addEventListener('touchmove', (e) => {
      if (!lightboxOpen) return;
      if (e.touches.length === 2 && pinchStartDist) {
        e.preventDefault();
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
        zoomAt(pinchStartZoom * (dist / pinchStartDist), midX, midY, true);
      } else if (e.touches.length === 1 && touchStartX !== null && zoom > 1.02) {
        e.preventDefault();
        const dx = e.touches[0].clientX - touchStartX;
        const dy = e.touches[0].clientY - touchStartY;
        const clamped = clampPan(touchPanStartX + dx, touchPanStartY + dy, zoom);
        panX = clamped.x;
        panY = clamped.y;
        applyZoomTransform(true);
      }
    }, { passive: false });

    stageEl.addEventListener('touchend', (e) => {
      if (e.touches.length < 2) pinchStartDist = null;
      if (touchStartX === null || !e.changedTouches.length) return;
      if (zoom <= 1.02) {
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          step(dx < 0 ? 1 : -1);
        }
      }
      touchStartX = null;
      touchStartY = null;
      imgEl.classList.remove('is-dragging');
    }, { passive: true });

    return { open, close, isOpen: () => lightboxOpen };
  }

  /* ========================================================================
     Through My Lens Section Controller
     ======================================================================== */
  let lightboxApi = null;

  function initGallery(options = {}) {
    onOpenBirdGuide = options.openBirdPanel || null;
    onLightboxToggle = options.onLightboxToggle || null;
    lightboxApi = setupLightbox();

    const photos = getGalleryPhotos();
    const groupsEl = document.getElementById('lens-groups');
    if (!groupsEl) return;

    const locSel = document.getElementById('lens-filter-location');
    const spSel = document.getElementById('lens-filter-species');
    const yearSel = document.getElementById('lens-filter-year');
    const searchInput = document.getElementById('lens-filter-search');
    const resetBtn = document.getElementById('lens-filter-reset');
    const countEl = document.getElementById('lens-count-status');
    const emptyEl = document.getElementById('lens-empty-state');
    const emptyResetBtn = document.getElementById('lens-empty-reset');
    const subEl = document.getElementById('lens-subtitle');

    if (subEl) {
      const uniqueSp = new Set(photos.map((p) => p.scientificName || p.hebrewName).filter(Boolean)).size;
      subEl.innerHTML = `${photos.length} צילומים · ${uniqueSp} מינים בישראל · <span dir="ltr" style="white-space:nowrap;">© Sagi Appelbaum</span>`;
    }

    // Populate Filter Dropdowns
    const locations = Array.from(new Set(photos.map((p) => p.location).filter(Boolean)))
      .sort((a, b) => a.localeCompare(b, 'he'));
    locations.forEach((loc) => {
      const opt = document.createElement('option');
      opt.value = loc;
      opt.textContent = loc;
      locSel.appendChild(opt);
    });

    const speciesMap = new Map();
    photos.forEach((p) => {
      const key = p.hebrewName || p.englishName;
      if (key) speciesMap.set(key, (speciesMap.get(key) || 0) + 1);
    });
    Array.from(speciesMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0], 'he'))
      .forEach(([name, cnt]) => {
        const opt = document.createElement('option');
        opt.value = name;
        opt.textContent = `${name} (${cnt})`;
        spSel.appendChild(opt);
      });

    const years = Array.from(new Set(photos.map((p) => p.year).filter(Boolean)))
      .sort((a, b) => b - a);
    years.forEach((y) => {
      const opt = document.createElement('option');
      opt.value = String(y);
      opt.textContent = String(y);
      yearSel.appendChild(opt);
    });

    let currentFiltered = photos.slice();

    function norm(s) {
      return (s || '').toLowerCase().replace(/[-–—'"״׳]/g, ' ').replace(/\s+/g, ' ').trim();
    }

    function applyFilters() {
      const locVal = locSel.value;
      const spVal = spSel.value;
      const yrVal = yearSel.value;
      const q = norm(searchInput.value);

      const hasActive = Boolean(locVal || spVal || yrVal || q);
      resetBtn.classList.toggle('is-active', hasActive);
      resetBtn.disabled = !hasActive;

      currentFiltered = photos.filter((p) => {
        if (locVal && p.location !== locVal) return false;
        if (spVal && (p.hebrewName || p.englishName) !== spVal) return false;
        if (yrVal && String(p.year) !== yrVal) return false;
        if (q) {
          const hay = norm(`${p.hebrewName} ${p.englishName} ${p.scientificName} ${p.location} ${p.note} ${p.dateTaken}`);
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      countEl.textContent = hasActive
        ? `מציג ${currentFiltered.length} מתוך ${photos.length} צילומים`
        : `${photos.length} צילומים`;

      renderGroups();
    }

    function renderGroups() {
      if (!currentFiltered.length) {
        groupsEl.innerHTML = '';
        emptyEl.classList.remove('hidden');
        return;
      }
      emptyEl.classList.add('hidden');

      const containerW = Math.max(280, Math.floor(groupsEl.getBoundingClientRect().width || (window.innerWidth - 40)));
      const isMobile = containerW < 680;
      const gap = isMobile ? 10 : 14;

      // Group newest-first by YYYY-MM
      const monthOrder = [];
      const byMonth = new Map();
      currentFiltered.forEach((p, flatIdx) => {
        const ym = p.dateTaken && p.dateTaken.length >= 7 ? p.dateTaken.slice(0, 7) : 'unknown';
        if (!byMonth.has(ym)) {
          byMonth.set(ym, []);
          monthOrder.push(ym);
        }
        byMonth.get(ym).push({ ...p, _flatIdx: flatIdx });
      });

      const fragHtml = monthOrder.map((ym) => {
        const items = byMonth.get(ym);
        const rows = buildJustifiedRows(items, containerW, gap, isMobile);
        const rowsHtml = rows.map((r) => {
          const tilesHtml = r.items.map((tile) => {
            const p = tile.photo;
            return `
              <button type="button"
                class="lens-tile ${p.featured ? 'is-featured' : ''}"
                data-flat-idx="${p._flatIdx}"
                style="width:${tile.w}px; height:${tile.h}px;"
                aria-label="${escapeHtml(p.hebrewName)}${p.location ? ' — ' + escapeHtml(p.location) : ''}">
                <img
                  src="${p.medium}"
                  srcset="${p.thumb} 480w, ${p.medium} 1100w"
                  sizes="${tile.w}px"
                  width="${p.width}"
                  height="${p.height}"
                  alt="${escapeHtml(p.hebrewName)}"
                  loading="lazy"
                  decoding="async"
                />
                <span class="lens-tile-caption">
                  <strong class="lens-tile-sp">${escapeHtml(p.hebrewName)}</strong>
                  <span class="lens-tile-meta">${escapeHtml([p.location, formatDateHe(p.dateTaken)].filter(Boolean).join(' · '))}</span>
                </span>
              </button>
            `;
          }).join('');
          return `<div class="lens-row" style="gap:${gap}px;">${tilesHtml}</div>`;
        }).join('');

        return `
          <div class="lens-month-group">
            <header class="lens-month-head">
              <h3 class="lens-month-title">${escapeHtml(formatMonthGroupHe(ym))}</h3>
              <span class="lens-month-count">${items.length} ${items.length === 1 ? 'צילום' : 'צילומים'}</span>
            </header>
            <div class="lens-rows" style="gap:${gap}px;">${rowsHtml}</div>
          </div>
        `;
      }).join('');

      groupsEl.innerHTML = fragHtml;

      groupsEl.querySelectorAll('.lens-tile').forEach((tile) => {
        tile.addEventListener('click', () => {
          const idx = Number(tile.dataset.flatIdx);
          if (lightboxApi) lightboxApi.open(currentFiltered, idx);
        });
      });
    }

    function resetAllFilters() {
      locSel.value = '';
      spSel.value = '';
      yearSel.value = '';
      searchInput.value = '';
      applyFilters();
    }

    locSel.addEventListener('change', applyFilters);
    spSel.addEventListener('change', applyFilters);
    yearSel.addEventListener('change', applyFilters);
    searchInput.addEventListener('input', applyFilters);
    resetBtn.addEventListener('click', resetAllFilters);
    if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetAllFilters);

    // Recalculate justified rows smoothly on viewport resize
    let lastW = 0;
    let resizeTimer = null;
    function onResize() {
      const w = Math.floor(groupsEl.getBoundingClientRect().width);
      if (Math.abs(w - lastW) > 6) {
        lastW = w;
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(renderGroups, 120);
      }
    }
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(onResize);
      ro.observe(groupsEl);
    } else {
      window.addEventListener('resize', onResize);
    }

    applyFilters();
  }

  /* ========================================================================
     Public API for Guide Integration (Bird Detail Panel + 38-Bird Grid)
     ======================================================================== */
  window.GalleryApp = {
    init: initGallery,
    getPhotosForSpecies(birdId) {
      if (!birdId) return [];
      return getGalleryPhotos().filter((p) => p.guideSpeciesId === birdId);
    },
    openLightbox(list, startIndex) {
      if (lightboxApi) lightboxApi.open(list, startIndex);
    },
    isLightboxOpen() {
      return lightboxApi ? lightboxApi.isOpen() : false;
    },
    formatDateHe,
  };
})();
