/* ==========================================================================
   Forever With You ❤️ – New Year 2027 Countdown Controller
   Features:
   - Live Days / Hours / Minutes / Seconds countdown
   - Smooth digit pop animation & radial seconds ring
   - Automatic Fireworks Celebration when countdown hits zero
   - Safe "Preview Midnight Celebration" mode for testing before Jan 1, 2027
   ========================================================================== */

(function (global) {
  'use strict';

  const RING_CIRCUMFERENCE = 2 * Math.PI * 54; // r = 54

  const state = {
    targetMs: new Date('2027-01-01T00:00:00').getTime(),
    timerId: null,
    celebrated: false,
    previewMode: false,
    prev: { d: null, h: null, m: null, s: null }
  };

  const els = {};

  function cacheElements() {
    els.days = document.getElementById('cd-days');
    els.hours = document.getElementById('cd-hours');
    els.minutes = document.getElementById('cd-minutes');
    els.seconds = document.getElementById('cd-seconds');
    els.ring = document.getElementById('cd-sec-ring');
    els.grid = document.getElementById('countdown-grid');
    els.banner = document.getElementById('countdown-celebration');
    els.targetLabel = document.getElementById('countdown-target-label');
    els.previewBtn = document.getElementById('preview-celebration-btn');
    els.exitPreviewBtn = document.getElementById('exit-preview-btn');
  }

  function pad(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, '0');
  }

  function updateDigit(el, value, key) {
    if (!el) return;
    const text = pad(value);
    if (state.prev[key] !== text) {
      el.textContent = text;
      el.classList.remove('tick');
      void el.offsetWidth; // trigger reflow for smooth replay
      el.classList.add('tick');
      state.prev[key] = text;
    }
  }

  function formatTargetLabel(ms) {
    try {
      const dt = new Date(ms);
      const dateStr = dt.toLocaleDateString(undefined, {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      });
      const timeStr = dt.toLocaleTimeString(undefined, {
        hour: 'numeric',
        minute: '2-digit'
      });
      return `Target: ${dateStr} • ${timeStr}`;
    } catch {
      return 'Target: January 1, 2027 • 12:00 AM';
    }
  }

  function showCelebration(isPreview = false) {
    state.previewMode = isPreview;
    if (els.grid) els.grid.classList.add('hidden');
    if (els.banner) els.banner.classList.remove('hidden');
    if (els.exitPreviewBtn) {
      els.exitPreviewBtn.classList.toggle('hidden', !isPreview);
    }
    if (els.previewBtn) {
      els.previewBtn.classList.toggle('hidden', isPreview);
    }
    if (global.EffectsEngine) {
      global.EffectsEngine.shower();
      global.EffectsEngine.fireworks.launchGrandFinale();
    }
  }

  function showLiveCountdown() {
    state.previewMode = false;
    state.celebrated = false;
    if (els.grid) els.grid.classList.remove('hidden');
    if (els.banner) els.banner.classList.add('hidden');
    if (els.exitPreviewBtn) els.exitPreviewBtn.classList.add('hidden');
    if (els.previewBtn) els.previewBtn.classList.remove('hidden');
    tick();
  }

  function tick() {
    if (state.previewMode) return;
    const now = Date.now();
    const diff = state.targetMs - now;

    if (diff <= 0) {
      updateDigit(els.days, 0, 'd');
      updateDigit(els.hours, 0, 'h');
      updateDigit(els.minutes, 0, 'm');
      updateDigit(els.seconds, 0, 's');
      if (els.ring) els.ring.style.strokeDashoffset = RING_CIRCUMFERENCE;

      if (!state.celebrated) {
        state.celebrated = true;
        showCelebration(false);
      }
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    updateDigit(els.days, days, 'd');
    updateDigit(els.hours, hours, 'h');
    updateDigit(els.minutes, minutes, 'm');
    updateDigit(els.seconds, seconds, 's');

    if (els.ring) {
      const progress = (60 - seconds) / 60;
      els.ring.style.strokeDashoffset = RING_CIRCUMFERENCE * (1 - progress);
    }
  }

  function setTargetDate(dateStr) {
    const parsed = Date.parse(dateStr);
    if (Number.isNaN(parsed)) return;
    state.targetMs = parsed;
    state.celebrated = false;
    state.previewMode = false;
    if (els.targetLabel) {
      els.targetLabel.innerHTML = `<i class="fa-regular fa-calendar-check"></i> ${formatTargetLabel(parsed)}`;
    }
    showLiveCountdown();
  }

  function init(initialDateStr) {
    cacheElements();
    if (els.ring) {
      els.ring.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;
    }

    if (initialDateStr) {
      const parsed = Date.parse(initialDateStr);
      if (!Number.isNaN(parsed)) {
        state.targetMs = parsed;
      }
    }

    if (els.targetLabel) {
      els.targetLabel.innerHTML = `<i class="fa-regular fa-calendar-check"></i> ${formatTargetLabel(state.targetMs)}`;
    }

    if (els.previewBtn) {
      els.previewBtn.addEventListener('click', () => {
        showCelebration(true);
        if (global.showToast) {
          global.showToast('Happy New Year 2027 Preview! Enjoy the fireworks ✨');
        }
      });
    }

    if (els.exitPreviewBtn) {
      els.exitPreviewBtn.addEventListener('click', () => {
        showLiveCountdown();
      });
    }

    tick();
    if (state.timerId) clearInterval(state.timerId);
    state.timerId = setInterval(tick, 1000);
  }

  global.CountdownController = {
    init,
    setTargetDate,
    triggerPreview: () => showCelebration(true)
  };
})(window);
