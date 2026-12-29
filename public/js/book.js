/* ==========================================================================
   Forever With You ❤️ – 3D Interactive Storybook Controller
   Handles:
   - Opening/closing the leather front hardcover in 3D
   - Two-page facing spreads (desktop/tablet) with real 3D flipping sheet
   - Single-page flip fallback on narrow mobile screens (< 900px)
   - Subtle Web Audio paper-turn sound (respects mute state)
   - Touch swipe, arrow keys, page-corner curls & chapter bookmarks
   ========================================================================== */

(function (global) {
  'use strict';

  const MOBILE_BREAKPOINT = 900;

  const state = {
    isOpen: false,
    isFlipping: false,
    currentSpread: 0,
    totalSpreads: 8,
    // Mobile single-page index (0..15)
    currentPageIndex: 0,
    totalPages: 16,
    spreadLabels: [
      'Pages 1–2 • Hero & Countdown',
      'Pages 3–4 • Personal Love Letter',
      'Pages 5–6 • Temples 2026 & First Festival',
      'Pages 7–8 • Memories & Birthday 2026',
      'Pages 9–10 • Memory & Cute 2026',
      'Pages 11–12 • With love & Hailand Trip 2026',
      'Pages 13–14 • Park & Happy Memories 2026',
      'Pages 15–16 • Fireworks & Forever'
    ],
    pageLabels: [
      'Page 1 • Happy New Year 2027',
      'Page 2 • Midnight Countdown',
      'Page 3 • Sealed Envelope',
      'Page 4 • Love Letter',
      'Page 5 • Temples 2026',
      'Page 6 • First Festival',
      'Page 7 • Memories of 2026',
      'Page 8 • Birthday 2026',
      'Page 9 • Memory 2026',
      'Page 10 • Cute 2026',
      'Page 11 • With love 2026',
      'Page 12 • Hailand Trip 2026',
      'Page 13 • Park 2026',
      'Page 14 • Happy Memories of 2026',
      'Page 15 • Fireworks 2027',
      'Page 16 • Final Surprise'
    ],
    audioCtx: null,
    onSpreadChange: null
  };

  const els = {};

  function isLandscapePhone() {
    return window.matchMedia('(orientation: landscape) and (max-height: 580px)').matches;
  }

  function isMobile() {
    return window.innerWidth < MOBILE_BREAKPOINT && !isLandscapePhone();
  }

  function cacheElements() {
    els.coverView = document.getElementById('book-cover-view');
    els.closedBook = document.getElementById('closed-book');
    els.coverFront = document.getElementById('book-cover-front');
    els.openShell = document.getElementById('open-book-shell');
    els.bookmarks = document.getElementById('book-bookmarks');
    els.indicator = document.getElementById('chapter-indicator');
    els.prevBtn = document.getElementById('book-prev-btn');
    els.nextBtn = document.getElementById('book-next-btn');
    els.closeBtn = document.getElementById('close-book-btn');
    els.viewport = document.getElementById('book-spread-viewport');
    els.spreads = Array.from(document.querySelectorAll('.book-spread'));
    els.pages = Array.from(document.querySelectorAll('.book-page'));
    els.turningSheet = document.getElementById('turning-sheet');
    els.turningFront = document.getElementById('turning-front');
    els.turningBack = document.getElementById('turning-back');
    els.bmTabs = Array.from(document.querySelectorAll('.bm-tab'));
    state.totalSpreads = els.spreads.length || 8;
    state.totalPages = els.pages.length || 16;
  }

  /* Subtle synthesized paper-turn whoosh (respects music mute) */
  function playPageTurnSound() {
    const audioEl = document.getElementById('bg-music');
    if (audioEl && audioEl.muted) return;
    try {
      if (!state.audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        state.audioCtx = new AudioContextClass();
      }
      if (state.audioCtx.state === 'suspended') {
        state.audioCtx.resume().catch(() => {});
      }
      const ctx = state.audioCtx;
      const dur = 0.28;
      const bufferSize = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const env = Math.sin((i / bufferSize) * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env * 0.28;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(950, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(2100, ctx.currentTime + dur);
      filter.Q.value = 0.9;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.09, ctx.currentTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start();
    } catch {
      // Ignore audio errors silently
    }
  }

  function clonePageVisual(pageEl) {
    if (!pageEl) return '';
    const clone = pageEl.cloneNode(true);
    // Strip IDs & canvases from temporary visual sheet so live DOM IDs stay unique
    clone.removeAttribute('id');
    clone.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
    clone.querySelectorAll('canvas').forEach((c) => c.remove());
    clone.classList.remove('active', 'mobile-active');
    return clone.outerHTML;
  }

  function updateChrome() {
    if (!state.isOpen) {
      if (els.indicator) els.indicator.textContent = 'Cover • A New Beginning 2027';
      return;
    }

    if (isMobile()) {
      const idx = state.currentPageIndex;
      if (els.indicator) {
        els.indicator.textContent = state.pageLabels[idx] || `Page ${idx + 1}`;
      }
      if (els.prevBtn) els.prevBtn.disabled = idx <= 0;
      if (els.nextBtn) els.nextBtn.disabled = idx >= state.totalPages - 1;
      const spreadIdx = Math.floor(idx / 2);
      els.bmTabs.forEach((tab) => {
        tab.classList.toggle('active', tab.dataset.gotoSpread === String(spreadIdx));
      });
    } else {
      const s = state.currentSpread;
      if (els.indicator) {
        els.indicator.textContent = state.spreadLabels[s] || `Spread ${s + 1}`;
      }
      if (els.prevBtn) els.prevBtn.disabled = s <= 0;
      if (els.nextBtn) els.nextBtn.disabled = s >= state.totalSpreads - 1;
      els.bmTabs.forEach((tab) => {
        tab.classList.toggle('active', tab.dataset.gotoSpread === String(s));
      });
    }
  }

  function syncActivePages() {
    if (isMobile()) {
      const spreadIdx = Math.floor(state.currentPageIndex / 2);
      els.spreads.forEach((sp, i) => {
        sp.classList.toggle('active', i === spreadIdx);
      });
      els.pages.forEach((pg, i) => {
        pg.classList.toggle('mobile-active', i === state.currentPageIndex);
      });
    } else {
      els.spreads.forEach((sp, i) => {
        sp.classList.toggle('active', i === state.currentSpread);
      });
      els.pages.forEach((pg) => pg.classList.remove('mobile-active'));
    }

    updateChrome();

    // Notify listeners (e.g., resize fireworks/hero canvases when their spread becomes visible)
    setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
      if (typeof state.onSpreadChange === 'function') {
        state.onSpreadChange(isMobile() ? Math.floor(state.currentPageIndex / 2) : state.currentSpread);
      }
    }, 60);
  }

  function openBook() {
    if (state.isOpen) return;
    state.isOpen = true;
    state.currentSpread = 0;
    state.currentPageIndex = 0;

    playPageTurnSound();

    if (els.closedBook) {
      els.closedBook.classList.add('opening');
    }

    setTimeout(() => {
      if (els.coverView) els.coverView.classList.add('hidden');
      if (els.openShell) {
        els.openShell.classList.remove('hidden');
        els.openShell.classList.add('book-entered');
      }
      if (els.bookmarks) els.bookmarks.classList.remove('hidden');
      syncActivePages();
    }, 760);
  }

  function closeBook() {
    if (!state.isOpen || state.isFlipping) return;
    state.isOpen = false;
    playPageTurnSound();

    if (els.openShell) {
      els.openShell.classList.remove('book-entered');
      els.openShell.classList.add('hidden');
    }
    if (els.bookmarks) els.bookmarks.classList.add('hidden');
    if (els.coverView) els.coverView.classList.remove('hidden');
    if (els.closedBook) {
      els.closedBook.classList.remove('opening');
      els.closedBook.classList.add('closing');
      setTimeout(() => els.closedBook.classList.remove('closing'), 650);
    }
    updateChrome();
  }

  function flipSpread(targetSpread) {
    if (!state.isOpen || state.isFlipping) return;
    const clamped = Math.max(0, Math.min(state.totalSpreads - 1, targetSpread));
    if (clamped === state.currentSpread) return;

    const goingForward = clamped > state.currentSpread;
    const fromSpreadEl = els.spreads[state.currentSpread];
    const toSpreadEl = els.spreads[clamped];
    if (!fromSpreadEl || !toSpreadEl) return;

    state.isFlipping = true;
    playPageTurnSound();

    const reduced = global.EffectsEngine && global.EffectsEngine.isGentleMode();
    if (reduced || !els.turningSheet || !els.turningFront || !els.turningBack) {
      state.currentSpread = clamped;
      state.currentPageIndex = clamped * 2;
      syncActivePages();
      state.isFlipping = false;
      return;
    }

    // Build realistic two-sided flipping sheet
    const fromRight = fromSpreadEl.querySelector('.page-right');
    const fromLeft = fromSpreadEl.querySelector('.page-left');
    const toLeft = toSpreadEl.querySelector('.page-left');
    const toRight = toSpreadEl.querySelector('.page-right');

    els.turningSheet.className = `turning-sheet ${goingForward ? 'flip-forward-start' : 'flip-backward-start'}`;

    if (goingForward) {
      els.turningFront.innerHTML = clonePageVisual(fromRight);
      els.turningBack.innerHTML = clonePageVisual(toLeft);
      // Reveal destination spread's right side underneath immediately, keep left side on top until flip finishes
      fromSpreadEl.classList.add('stay-left');
      toSpreadEl.classList.add('active', 'under-right');
    } else {
      els.turningFront.innerHTML = clonePageVisual(toRight);
      els.turningBack.innerHTML = clonePageVisual(fromLeft);
      fromSpreadEl.classList.add('stay-right');
      toSpreadEl.classList.add('active', 'under-left');
    }

    els.turningSheet.classList.remove('hidden');
    void els.turningSheet.offsetWidth;

    els.turningSheet.classList.add(goingForward ? 'flip-forward-run' : 'flip-backward-run');

    setTimeout(() => {
      fromSpreadEl.classList.remove('active', 'stay-left', 'stay-right');
      toSpreadEl.classList.remove('under-right', 'under-left');
      els.turningSheet.className = 'turning-sheet hidden';
      els.turningFront.innerHTML = '';
      els.turningBack.innerHTML = '';

      state.currentSpread = clamped;
      state.currentPageIndex = clamped * 2;
      state.isFlipping = false;
      syncActivePages();
    }, 860);
  }

  function flipMobilePage(targetPageIdx) {
    if (!state.isOpen || state.isFlipping) return;
    const clamped = Math.max(0, Math.min(state.totalPages - 1, targetPageIdx));
    if (clamped === state.currentPageIndex) return;

    const goingForward = clamped > state.currentPageIndex;
    state.isFlipping = true;
    playPageTurnSound();

    const targetPage = els.pages[clamped];
    state.currentPageIndex = clamped;
    state.currentSpread = Math.floor(clamped / 2);
    syncActivePages();

    if (targetPage) {
      const animClass = goingForward ? 'mobile-enter-next' : 'mobile-enter-prev';
      targetPage.classList.remove('mobile-enter-next', 'mobile-enter-prev');
      void targetPage.offsetWidth;
      targetPage.classList.add(animClass);
      setTimeout(() => {
        targetPage.classList.remove(animClass);
        state.isFlipping = false;
      }, 480);
    } else {
      state.isFlipping = false;
    }
  }

  function next() {
    if (isMobile()) flipMobilePage(state.currentPageIndex + 1);
    else flipSpread(state.currentSpread + 1);
  }

  function prev() {
    if (isMobile()) flipMobilePage(state.currentPageIndex - 1);
    else flipSpread(state.currentSpread - 1);
  }

  function goToSpread(spreadIdx) {
    if (!state.isOpen) {
      openBook();
      if (spreadIdx > 0) {
        setTimeout(() => {
          if (isMobile()) flipMobilePage(spreadIdx * 2);
          else flipSpread(spreadIdx);
        }, 900);
      }
      return;
    }
    if (isMobile()) flipMobilePage(spreadIdx * 2);
    else flipSpread(spreadIdx);
  }

  function goToPage(pageOneBased) {
    const idx = Math.max(0, Math.min(state.totalPages - 1, pageOneBased - 1));
    if (isMobile()) flipMobilePage(idx);
    else flipSpread(Math.floor(idx / 2));
  }

  function bindEvents() {
    if (els.prevBtn) els.prevBtn.addEventListener('click', prev);
    if (els.nextBtn) els.nextBtn.addEventListener('click', next);
    if (els.closeBtn) els.closeBtn.addEventListener('click', closeBook);

    // Corner curl clicks
    document.querySelectorAll('[data-flip="next"]').forEach((btn) => {
      btn.addEventListener('click', next);
    });
    document.querySelectorAll('[data-flip="prev"]').forEach((btn) => {
      btn.addEventListener('click', prev);
    });

    // Bookmarks & jump buttons
    document.querySelectorAll('[data-goto-spread]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.gotoSpread;
        if (val === 'cover') closeBook();
        else goToSpread(parseInt(val, 10));
      });
    });

    // Keyboard ArrowLeft / ArrowRight when no modal or input is focused
    window.addEventListener('keydown', (e) => {
      if (!state.isOpen) return;
      const activeTag = document.activeElement && document.activeElement.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;
      const anyModalOpen = Array.from(document.querySelectorAll('.modal')).some((m) => !m.classList.contains('hidden'));
      if (anyModalOpen) return;
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    });

    // Touch swipe for turning pages on phones/tablets (ignores horizontal gallery swipes)
    let touchStartX = 0;
    let touchStartY = 0;
    let ignoreSwipe = false;

    if (els.viewport) {
      els.viewport.addEventListener('touchstart', (e) => {
        ignoreSwipe = Boolean(e.target.closest('.gallery-viewport, .fireworks-canvas, input, button, textarea'));
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }, { passive: true });

      els.viewport.addEventListener('touchend', (e) => {
        if (ignoreSwipe || !state.isOpen) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 58 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          if (dx < 0) next();
          else prev();
        }
      }, { passive: true });
    }

    // Handle desktop <-> mobile portrait <-> mobile landscape transitions smoothly
    let lastMobile = isMobile();
    let orientTimer = null;
    function handleViewportChange() {
      const nowMobile = isMobile();
      if (nowMobile !== lastMobile) {
        lastMobile = nowMobile;
        if (state.isOpen) syncActivePages();
      } else if (state.isOpen) {
        updateChrome();
      }
    }
    window.addEventListener('resize', handleViewportChange, { passive: true });
    window.addEventListener('orientationchange', () => {
      if (orientTimer) clearTimeout(orientTimer);
      orientTimer = setTimeout(() => {
        handleViewportChange();
        window.dispatchEvent(new Event('resize'));
      }, 220);
    }, { passive: true });
  }

  global.BookController = {
    init(options = {}) {
      cacheElements();
      state.onSpreadChange = options.onSpreadChange || null;
      bindEvents();
      updateChrome();
    },
    openBook,
    closeBook,
    next,
    prev,
    goToSpread,
    goToPage,
    isMobile,
    isLandscapePhone,
    getState: () => ({ ...state })
  };
})(window);
