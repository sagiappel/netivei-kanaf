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

    function renderLightbox() {
      const p = lightboxList[lightboxIdx];
      if (!p) return;

      imgEl.classList.add('is-loading');
      imgEl.onload = () => imgEl.classList.remove('is-loading');
      imgEl.src = p.large || p.medium;
      imgEl.alt = p.hebrewName || p.englishName || 'צילום ציפור';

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

    guideBtn.addEventListener('click', () => {
      const bid = guideBtn.dataset.birdId;
      close();
      if (bid && typeof onOpenBirdGuide === 'function') onOpenBirdGuide(bid);
    });

    lb.addEventListener('click', (e) => {
      if (e.target === lb || e.target === stageEl) close();
    });

    document.addEventListener('keydown', (e) => {
      if (!lightboxOpen) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); step(1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); step(-1); }
    });

    // Touch swipe support on mobile
    let touchStartX = null;
    let touchStartY = null;
    lb.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    lb.addEventListener('touchend', (e) => {
      if (touchStartX === null || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      touchStartX = null;
      touchStartY = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        // Swipe left advances forward, swipe right goes back
        step(dx < 0 ? 1 : -1);
      }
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
