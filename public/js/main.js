/* ==========================================================================
   Forever With You ❤️ – Main Storybook Application Orchestrator
   ========================================================================== */

(function () {
  'use strict';

  const appState = {
    config: null,
    typingTimer: null,
    fullLetterText: '',
    letterOpened: false,
    lightboxIndex: 0,
    lightboxItems: null,
    autoGlide: true,
    glidePausedByHover: false,
    pledgedIds: new Set()
  };

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }
  window.showToast = showToast;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ------------------------------------------------------------------------
     API Calls
  ------------------------------------------------------------------------ */
  async function loadConfig() {
    try {
      const res = await fetch('/api/config');
      if (!res.ok) throw new Error('Failed to load config');
      appState.config = await res.json();
    } catch (err) {
      console.warn('Using fallback config:', err.message);
      appState.config = {
        recipientName: 'My Future Wife',
        senderName: 'Forever Yours',
        targetDate: '2027-01-01T00:00:00',
        introText: 'Something Special Is Waiting For You...',
        introButtonText: 'Open Your Surprise ❤️',
        heroTitle: 'Happy New Year 2027, My Love ❤️',
        heroSubtitle: 'Another year, another chapter, and another million reasons to love you.',
        loveLetter: 'My Dearest Future Wife,\n\nHappy New Year, My Love! ❤️\n\nForever Yours.',
        promises: [],
        fireworksQuote: '365 New Days, 365 New Chances to Love You More.',
        finalLine1: 'Whatever the year brings, I want every tomorrow to begin with you.',
        finalLine2: 'Happy New Year, My Future Wife ❤️',
        finalSignature: 'Forever & Always – Yours.',
        gallery: []
      };
    }
    applyConfigToDOM();
  }

  /* ------------------------------------------------------------------------
     Apply Configuration to DOM
  ------------------------------------------------------------------------ */
  function applyConfigToDOM() {
    const cfg = appState.config;
    if (!cfg) return;

    document.querySelectorAll('.js-recipient-name').forEach((el) => {
      el.textContent = cfg.recipientName || 'My Future Wife';
    });

    const introText = document.getElementById('intro-text');
    if (introText && cfg.introText) introText.textContent = cfg.introText;

    const introBtn = document.getElementById('intro-btn-label');
    if (introBtn && cfg.introButtonText) introBtn.textContent = cfg.introButtonText;

    const heroTitle = document.getElementById('hero-title');
    if (heroTitle && cfg.heroTitle) heroTitle.textContent = cfg.heroTitle;

    const heroSubtitle = document.getElementById('hero-subtitle');
    if (heroSubtitle && cfg.heroSubtitle) heroSubtitle.textContent = cfg.heroSubtitle;

    const fwQuote = document.getElementById('fireworks-quote');
    if (fwQuote && cfg.fireworksQuote) fwQuote.textContent = cfg.fireworksQuote;

    const finalLine1 = document.getElementById('final-line-1');
    if (finalLine1 && cfg.finalLine1) finalLine1.textContent = cfg.finalLine1;

    const finalLine2 = document.getElementById('final-line-2');
    if (finalLine2) {
      const recipient = cfg.recipientName || 'My Future Wife';
      finalLine2.textContent = recipient !== 'My Future Wife'
        ? `Happy New Year, ${recipient} ❤️`
        : (cfg.finalLine2 || 'Happy New Year, My Future Wife ❤️');
    }

    const finalSig = document.getElementById('final-signature');
    if (finalSig) {
      finalSig.textContent = cfg.senderName && cfg.senderName !== 'Forever Yours'
        ? `Forever & Always – ${cfg.senderName}.`
        : (cfg.finalSignature || 'Forever & Always – Yours.');
    }

    appState.fullLetterText = cfg.loveLetter || '';
    if (appState.letterOpened) {
      const contentEl = document.getElementById('letter-typed-content');
      if (contentEl && !appState.typingTimer) {
        contentEl.textContent = appState.fullLetterText;
      }
    }

    renderPromises();
    renderGallery();
    populateSettingsForm();
  }

  /* ------------------------------------------------------------------------
     Cover Opening Trigger
  ------------------------------------------------------------------------ */
  function initCoverOpen() {
    const openBtn = document.getElementById('open-surprise-btn');
    if (!openBtn) return;

    openBtn.addEventListener('click', () => {
      const rect = openBtn.getBoundingClientRect();
      if (window.EffectsEngine) {
        window.EffectsEngine.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 68, 'mixed');
      }
      if (window.BookController) window.BookController.openBook();
      setTimeout(() => {
        if (window.EffectsEngine) window.EffectsEngine.shower();
      }, 720);
    });
  }

  /* ------------------------------------------------------------------------
     Pages 3 & 4: Envelope Seal Break -> Facing Parchment Typewriter Letter
  ------------------------------------------------------------------------ */
  function stopTyping() {
    if (appState.typingTimer) { clearTimeout(appState.typingTimer); appState.typingTimer = null; }
  }

  function startTypewriter(text) {
    stopTyping();
    const target = document.getElementById('letter-typed-content');
    if (!target) return;
    target.innerHTML = '<span id="typed-text"></span><span class="typing-cursor"></span>';
    const textSpan = document.getElementById('typed-text');
    let idx = 0;

    function typeNext() {
      if (idx >= text.length) { appState.typingTimer = null; return; }
      const ch = text.charAt(idx);
      textSpan.textContent += ch;
      idx++;
      let delay = 26;
      if (ch === '.' || ch === '!' || ch === '?') delay = 240;
      else if (ch === ',') delay = 100;
      else if (ch === '\n') delay = 190;
      appState.typingTimer = setTimeout(typeNext, delay);
    }
    typeNext();
  }

  function initEnvelope() {
    const wrapper = document.getElementById('envelope-wrapper');
    const quickOpenBtn = document.getElementById('quick-open-letter-btn');
    const lockedState = document.getElementById('letter-locked-state');
    const paper = document.getElementById('letter-paper');
    const actions = document.getElementById('letter-actions');
    const skipBtn = document.getElementById('letter-skip-btn');
    const replayBtn = document.getElementById('letter-replay-btn');
    const closeBtn = document.getElementById('letter-close-btn');
    const hint = document.getElementById('envelope-hint-text');

    if (!wrapper || !paper) return;

    function breakSealAndReveal() {
      if (!wrapper.classList.contains('opened')) {
        wrapper.classList.add('opened');
        const rect = wrapper.getBoundingClientRect();
        if (window.EffectsEngine && rect.width > 0) {
          window.EffectsEngine.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 48, 'hearts');
        }
      }
      appState.letterOpened = true;
      if (hint) hint.innerHTML = '<i class="fa-solid fa-heart"></i> Read my letter on the facing page &rarr;';

      const showLetter = () => {
        if (lockedState) lockedState.classList.add('hidden');
        paper.classList.remove('hidden');
        if (actions) actions.classList.remove('hidden');
        startTypewriter(appState.fullLetterText);
      };

      // On mobile single-page view, smoothly flip from Page 3 to Page 4
      if (window.BookController && window.BookController.isMobile()) {
        setTimeout(() => {
          window.BookController.goToPage(4);
          showLetter();
        }, 420);
      } else {
        setTimeout(showLetter, 520);
      }
    }

    wrapper.addEventListener('click', breakSealAndReveal);
    wrapper.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); breakSealAndReveal(); }
    });
    if (quickOpenBtn) quickOpenBtn.addEventListener('click', breakSealAndReveal);

    if (skipBtn) {
      skipBtn.addEventListener('click', () => {
        stopTyping();
        const target = document.getElementById('letter-typed-content');
        if (target) target.textContent = appState.fullLetterText;
      });
    }
    if (replayBtn) {
      replayBtn.addEventListener('click', () => startTypewriter(appState.fullLetterText));
    }
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        stopTyping();
        appState.letterOpened = false;
        paper.classList.add('hidden');
        if (actions) actions.classList.add('hidden');
        if (lockedState) lockedState.classList.remove('hidden');
        wrapper.classList.remove('opened');
        if (hint) hint.innerHTML = '<i class="fa-solid fa-hand-pointer"></i> Tap the seal to reveal my letter';
        if (window.BookController && window.BookController.isMobile()) {
          window.BookController.goToPage(3);
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     Page 5: Our Beautiful Memories Album + Lightbox + Upload
  ------------------------------------------------------------------------ */
  function renderGallery() {
    const track = document.getElementById('gallery-track');
    if (!track || !appState.config) return;
    const items = appState.config.gallery || [];

    if (items.length === 0) {
      track.innerHTML = `
        <div class="memory-card" style="cursor:default;text-align:center;padding:30px 20px;">
          <h3>No Memories Yet</h3>
          <p style="margin-top:8px;color:var(--text-secondary)">Click "+ Add Photo" to upload your favorite photographs.</p>
        </div>
      `;
      return;
    }

    track.innerHTML = items.map((item, idx) => `
      <article class="memory-card" data-idx="${idx}" tabindex="0" role="button" aria-label="View ${escapeHtml(item.title)}">
        <div class="memory-img-frame">
          <img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.title)}" loading="lazy" />
          <span class="memory-date-badge">${escapeHtml(item.date || 'Memory')}</span>
          <span class="memory-zoom-icon"><i class="fa-solid fa-expand"></i></span>
        </div>
        <div class="memory-caption">
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.caption)}</p>
        </div>
      </article>
    `).join('');

    track.querySelectorAll('.memory-card').forEach((card) => {
      card.addEventListener('click', () => {
        if (track.dataset.justDragged === 'true') return;
        openLightbox(parseInt(card.dataset.idx, 10));
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(parseInt(card.dataset.idx, 10));
        }
      });
    });
  }

  function initGalleryInteractions() {
    const viewport = document.getElementById('gallery-viewport');
    const track = document.getElementById('gallery-track');
    const prevBtn = document.getElementById('gallery-prev-btn');
    const nextBtn = document.getElementById('gallery-next-btn');
    const autoBtn = document.getElementById('gallery-auto-btn');
    if (!viewport || !track) return;

    if (prevBtn) prevBtn.addEventListener('click', () => viewport.scrollBy({ left: -270, behavior: 'smooth' }));
    if (nextBtn) nextBtn.addEventListener('click', () => viewport.scrollBy({ left: 270, behavior: 'smooth' }));

    if (autoBtn) {
      autoBtn.addEventListener('click', () => {
        appState.autoGlide = !appState.autoGlide;
        autoBtn.setAttribute('aria-pressed', String(appState.autoGlide));
        autoBtn.innerHTML = appState.autoGlide
          ? '<i class="fa-solid fa-pause"></i> <span>Glide</span>'
          : '<i class="fa-solid fa-play"></i> <span>Paused</span>';
      });
    }

    viewport.addEventListener('mouseenter', () => { appState.glidePausedByHover = true; });
    viewport.addEventListener('mouseleave', () => { appState.glidePausedByHover = false; });

    let isDown = false, startX = 0, scrollLeft = 0, moved = false;
    viewport.addEventListener('mousedown', (e) => {
      isDown = true; moved = false;
      startX = e.pageX - viewport.offsetLeft;
      scrollLeft = viewport.scrollLeft;
      viewport.classList.add('dragging');
    });
    window.addEventListener('mouseup', () => {
      if (!isDown) return;
      isDown = false;
      viewport.classList.remove('dragging');
      if (moved) {
        track.dataset.justDragged = 'true';
        setTimeout(() => { track.dataset.justDragged = 'false'; }, 120);
      }
    });
    viewport.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      const walk = (e.pageX - viewport.offsetLeft) - startX;
      if (Math.abs(walk) > 6) moved = true;
      viewport.scrollLeft = scrollLeft - walk * 1.15;
    });

    let direction = 1;
    function glideStep() {
      requestAnimationFrame(glideStep);
      if (!appState.autoGlide || appState.glidePausedByHover || isDown) return;
      if (window.EffectsEngine && window.EffectsEngine.isGentleMode()) return;
      const bookState = window.BookController && window.BookController.getState();
      if (!bookState || !bookState.isOpen || bookState.currentSpread !== 2) return;
      const maxScroll = viewport.scrollWidth - viewport.clientWidth;
      if (maxScroll <= 10) return;
      viewport.scrollLeft += 0.42 * direction;
      if (viewport.scrollLeft >= maxScroll - 2) direction = -1;
      if (viewport.scrollLeft <= 1) direction = 1;
    }
    glideStep();
  }

  const TEMPLE_PHOTOS = [
    { src: '/images/temples/temple-1.jpg', date: '01 • Temples 2026', title: 'Temple Visit 1', caption: '', isDefault: true },
    { src: '/images/temples/temple-2.jpg', date: '02 • Temples 2026', title: 'Temple Visit 2', caption: '', isDefault: true },
    { src: '/images/temples/temple-3.jpg', date: '03 • Temples 2026', title: 'Temple Visit 3', caption: '', isDefault: true },
    { src: '/images/temples/temple-4.jpg', date: '04 • Temples 2026', title: 'Temple Visit 4', caption: '', isDefault: true }
  ];

  const FESTIVAL_PHOTOS = [
    { src: '/images/festival/festival-1.jpg', date: '01 • First Festival', title: 'First Festival – 1', caption: '', isDefault: true },
    { src: '/images/festival/festival-2.jpg', date: '02 • First Festival', title: 'First Festival – 2', caption: '', isDefault: true }
  ];

  const MEMORIES_2026_PHOTOS = [
    { src: '/images/memories-2026/memory-1.jpg', date: 'Memories of 2026', title: 'Sweetest Moment', caption: 'Every twirl, every laugh, every moment together.', isDefault: true }
  ];

  function initMemories2026Gallery() {
    const cards = document.querySelectorAll('[data-mem2026-idx]');
    cards.forEach((card) => {
      const open = () => openLightbox(parseInt(card.dataset.mem2026Idx, 10), MEMORIES_2026_PHOTOS);
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  const BIRTHDAY_2026_PHOTOS = [
    { src: '/images/birthday-2026/birthday-1.jpg', date: 'Birthday 2026', title: 'Birthday 2026', caption: 'Wishing you endless smiles and magic.', isDefault: true }
  ];

  function initBirthday2026Gallery() {
    const cards = document.querySelectorAll('[data-bday2026-idx]');
    cards.forEach((card) => {
      const open = () => openLightbox(parseInt(card.dataset.bday2026Idx, 10), BIRTHDAY_2026_PHOTOS);
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  const MEMORY_2026_PHOTOS = [
    { src: '/images/memory-2026/memory-1.jpg', date: 'Memory 2026', title: 'Memory 2026', caption: 'Drawn with love, held close forever.', isDefault: true }
  ];

  function initSingleMemory2026Gallery() {
    const cards = document.querySelectorAll('[data-singlemem2026-idx]');
    cards.forEach((card) => {
      const open = () => openLightbox(parseInt(card.dataset.singlemem2026Idx, 10), MEMORY_2026_PHOTOS);
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  const CUTE_2026_PHOTOS = [
    { src: '/images/cute-2026/cute-1.jpg', date: 'Cute 2026', title: 'Cute 2026', caption: 'One smile that brightens my entire world.', isDefault: true }
  ];

  function initCute2026Gallery() {
    const cards = document.querySelectorAll('[data-cute2026-idx]');
    cards.forEach((card) => {
      const open = () => openLightbox(parseInt(card.dataset.cute2026Idx, 10), CUTE_2026_PHOTOS);
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  const WITH_LOVE_2026_PHOTOS = [
    { src: '/images/with-love-2026/love-1.jpg', date: 'With love 2026', title: 'With love 2026', caption: 'A pinky promise to hold onto forever.', isDefault: true }
  ];

  function initWithLove2026Gallery() {
    const cards = document.querySelectorAll('[data-withlove2026-idx]');
    cards.forEach((card) => {
      const open = () => openLightbox(parseInt(card.dataset.withlove2026Idx, 10), WITH_LOVE_2026_PHOTOS);
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  const HAILAND_2026_PHOTOS = [
    { src: '/images/hailand-trip-2026/trip-1.jpg', date: 'Hailand Trip 2026', title: 'Hailand Trip 2026', caption: 'Every road is sweeter with you beside me.', isDefault: true }
  ];

  function initHailand2026Gallery() {
    const cards = document.querySelectorAll('[data-hailand2026-idx]');
    cards.forEach((card) => {
      const open = () => openLightbox(parseInt(card.dataset.hailand2026Idx, 10), HAILAND_2026_PHOTOS);
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  const PARK_2026_PHOTOS = [
    { src: '/images/park-2026/park-1.jpg', date: 'Park 2026', title: 'Park 2026', caption: 'Lost in each other\'s eyes under the trees.', isDefault: true }
  ];

  function initPark2026Gallery() {
    const cards = document.querySelectorAll('[data-park2026-idx]');
    cards.forEach((card) => {
      const open = () => openLightbox(parseInt(card.dataset.park2026Idx, 10), PARK_2026_PHOTOS);
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  const HAPPY_MEMORIES_2026_PHOTOS = [
    { src: '/images/happy-memories-2026/happy-1.jpg', date: 'Happy Memories of 2026', title: 'Happy Memories of 2026', caption: 'Side by side, laughing through every moment.', isDefault: true }
  ];

  function initHappyMemories2026Gallery() {
    const cards = document.querySelectorAll('[data-happymem2026-idx]');
    cards.forEach((card) => {
      const open = () => openLightbox(parseInt(card.dataset.happymem2026Idx, 10), HAPPY_MEMORIES_2026_PHOTOS);
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function initTemplesGallery() {
    const cards = document.querySelectorAll('.temple-card[data-temple-idx]');
    cards.forEach((card) => {
      const open = () => openLightbox(parseInt(card.dataset.templeIdx, 10), TEMPLE_PHOTOS);
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function initFestivalGallery() {
    const cards = document.querySelectorAll('.festival-card[data-festival-idx]');
    cards.forEach((card) => {
      const open = () => openLightbox(parseInt(card.dataset.festivalIdx, 10), FESTIVAL_PHOTOS);
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function getActiveLightboxItems() {
    return appState.lightboxItems || (appState.config && appState.config.gallery) || [];
  }

  function openLightbox(idx, customItems) {
    if (customItems) appState.lightboxItems = customItems;
    else if (!appState.lightboxItems) appState.lightboxItems = (appState.config && appState.config.gallery) || [];
    const items = getActiveLightboxItems();
    if (!items[idx]) return;
    appState.lightboxIndex = idx;
    const item = items[idx];

    document.getElementById('lb-img').src = item.src;
    document.getElementById('lb-img').alt = item.title || 'Memory';
    document.getElementById('lb-date').textContent = item.date || '';
    document.getElementById('lb-title').textContent = item.title || '';
    document.getElementById('lb-text').textContent = item.caption || '';

    const delBtn = document.getElementById('lb-delete-btn');
    if (delBtn) {
      delBtn.classList.toggle('hidden', Boolean(item.isDefault));
      delBtn.dataset.id = item.id || '';
    }
    document.getElementById('lightbox-modal').classList.remove('hidden');
  }

  function initLightbox() {
    const prev = document.getElementById('lb-prev');
    const next = document.getElementById('lb-next');
    const delBtn = document.getElementById('lb-delete-btn');

    if (prev) {
      prev.addEventListener('click', () => {
        const items = getActiveLightboxItems();
        if (items.length) openLightbox((appState.lightboxIndex - 1 + items.length) % items.length, items);
      });
    }
    if (next) {
      next.addEventListener('click', () => {
        const items = getActiveLightboxItems();
        if (items.length) openLightbox((appState.lightboxIndex + 1) % items.length, items);
      });
    }
    if (delBtn) {
      delBtn.addEventListener('click', async () => {
        const id = delBtn.dataset.id;
        if (!id || !confirm('Remove this uploaded photo from the album?')) return;
        try {
          const res = await fetch(`/api/photos/${encodeURIComponent(id)}`, { method: 'DELETE' });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'Could not remove photo');
          appState.config.gallery = data.gallery;
          renderGallery();
          closeModal('lightbox-modal');
          showToast('Photo removed from album.');
        } catch (err) {
          showToast(err.message);
        }
      });
    }
  }

  function initPhotoUpload() {
    const openBtn = document.getElementById('open-upload-btn');
    const fileInput = document.getElementById('photo-file-input');
    const preview = document.getElementById('upload-preview-img');
    const placeholder = document.getElementById('dropzone-placeholder');
    const dropzone = document.getElementById('photo-dropzone');
    const form = document.getElementById('upload-photo-form');

    if (openBtn) openBtn.addEventListener('click', () => document.getElementById('upload-modal').classList.remove('hidden'));

    function showPreview(file) {
      if (!file || !file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        preview.src = ev.target.result;
        preview.classList.remove('hidden');
        placeholder.classList.add('hidden');
      };
      reader.readAsDataURL(file);
    }

    if (fileInput) fileInput.addEventListener('change', () => showPreview(fileInput.files[0]));
    if (dropzone) {
      ['dragenter', 'dragover'].forEach((evt) => dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.classList.add('dragover'); }));
      ['dragleave', 'drop'].forEach((evt) => dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.classList.remove('dragover'); }));
      dropzone.addEventListener('drop', (e) => {
        const files = e.dataTransfer && e.dataTransfer.files;
        if (files && files[0]) { fileInput.files = files; showPreview(files[0]); }
      });
    }

    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const submitBtn = document.getElementById('upload-submit-btn');
        const labelEl = submitBtn ? submitBtn.querySelector('.btn-label') : null;
        if (submitBtn) submitBtn.disabled = true;
        if (labelEl) labelEl.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Uploading...';
        try {
          const res = await fetch('/api/photos', { method: 'POST', body: new FormData(form) });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'Upload failed.');
          appState.config.gallery = data.gallery;
          renderGallery();
          form.reset();
          preview.classList.add('hidden');
          placeholder.classList.remove('hidden');
          closeModal('upload-modal');
          showToast('Memory added to our album! ❤️');
          const vp = document.getElementById('gallery-viewport');
          if (vp) setTimeout(() => vp.scrollTo({ left: vp.scrollWidth, behavior: 'smooth' }), 200);
        } catch (err) {
          showToast(err.message);
        } finally {
          if (submitBtn) submitBtn.disabled = false;
          if (labelEl) labelEl.innerHTML = '<i class="fa-solid fa-upload"></i> Save To Our Album';
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     Page 6: Five Interactive 2027 Promises
  ------------------------------------------------------------------------ */
  function renderPromises() {
    const grid = document.getElementById('promises-grid');
    if (!grid || !appState.config) return;
    const roman = ['I', 'II', 'III', 'IV', 'V'];
    const promises = appState.config.promises || [];

    grid.innerHTML = promises.map((p, idx) => {
      const pledged = appState.pledgedIds.has(p.id);
      return `
        <div class="promise-card ${pledged ? 'pledged' : ''}" data-id="${escapeHtml(p.id)}" tabindex="0" role="button" aria-pressed="${pledged}">
          <div class="promise-icon">
            <i class="${escapeHtml(p.icon || 'fa-solid fa-heart')}"></i>
          </div>
          <div class="promise-copy">
            <h3>${escapeHtml(p.title)}</h3>
            <p>${escapeHtml(p.detail)}</p>
          </div>
          <div class="promise-badge">
            <span class="promise-num">${roman[idx] || idx + 1}</span>
            <i class="fa-solid ${pledged ? 'fa-heart-circle-check' : 'fa-heart'}"></i>
          </div>
        </div>
      `;
    }).join('');

    grid.querySelectorAll('.promise-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        if (window.innerWidth < 900) return;
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(700px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-2px)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });

      function sealPromise() {
        const id = card.dataset.id;
        appState.pledgedIds.add(id);
        card.classList.add('pledged', 'just-pledged');
        card.setAttribute('aria-pressed', 'true');
        const iconEl = card.querySelector('.promise-badge i');
        if (iconEl) iconEl.className = 'fa-solid fa-heart-circle-check';
        const rect = card.getBoundingClientRect();
        if (window.EffectsEngine) {
          window.EffectsEngine.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 22, 'hearts');
        }
        setTimeout(() => card.classList.remove('just-pledged'), 850);
        if (appState.pledgedIds.size === promises.length) {
          showToast('All five 2027 promises sealed forever! ❤️');
          if (window.EffectsEngine) window.EffectsEngine.shower();
        }
      }

      card.addEventListener('click', sealPromise);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sealPromise(); }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Pages 7 & 8: Fireworks & Final Surprise Controls
  ------------------------------------------------------------------------ */
  function initCelebrationButtons() {
    const finaleBtn = document.getElementById('fw-finale-btn');
    const heartBtn = document.getElementById('fw-heart-btn');
    const autoBtn = document.getElementById('fw-auto-btn');
    const clearBtn = document.getElementById('fw-clear-btn');
    const showerBtn = document.getElementById('shower-love-btn');
    const replayBtn = document.getElementById('replay-experience-btn');

    if (finaleBtn) finaleBtn.addEventListener('click', () => window.EffectsEngine && window.EffectsEngine.fireworks.launchGrandFinale());
    if (heartBtn) {
      heartBtn.addEventListener('click', () => {
        const fw = window.EffectsEngine && window.EffectsEngine.fireworks;
        if (!fw || !fw.canvas) return;
        fw.explode(fw.canvas.width * 0.5, fw.canvas.height * 0.36, true);
        setTimeout(() => fw.explode(fw.canvas.width * 0.3, fw.canvas.height * 0.32, true), 260);
        setTimeout(() => fw.explode(fw.canvas.width * 0.7, fw.canvas.height * 0.32, true), 480);
      });
    }
    if (autoBtn) {
      let enabled = true;
      autoBtn.addEventListener('click', () => {
        enabled = !enabled;
        if (window.EffectsEngine) window.EffectsEngine.fireworks.setAuto(enabled);
        autoBtn.setAttribute('aria-pressed', String(enabled));
        autoBtn.innerHTML = enabled
          ? '<i class="fa-solid fa-play"></i> <span>Auto: ON</span>'
          : '<i class="fa-solid fa-pause"></i> <span>Auto: OFF</span>';
      });
    }
    if (clearBtn) clearBtn.addEventListener('click', () => window.EffectsEngine && window.EffectsEngine.fireworks.clear());
    if (showerBtn) {
      showerBtn.addEventListener('click', () => {
        if (window.EffectsEngine) window.EffectsEngine.shower();
        showToast('Sending you a million hearts for 2027! ❤️');
      });
    }
    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        if (window.BookController) window.BookController.closeBook();
      });
    }
  }

  /* ------------------------------------------------------------------------
     Personalize / Settings Modal
  ------------------------------------------------------------------------ */
  function populateSettingsForm() {
    const cfg = appState.config;
    if (!cfg) return;
    const rec = document.getElementById('cfg-recipient');
    const snd = document.getElementById('cfg-sender');
    const dt = document.getElementById('cfg-target-date');
    const ht = document.getElementById('cfg-hero-title');
    const ll = document.getElementById('cfg-love-letter');
    const gm = document.getElementById('gentle-mode-toggle');

    if (rec) rec.value = cfg.recipientName || '';
    if (snd) snd.value = cfg.senderName || '';
    if (ht) ht.value = cfg.heroTitle || '';
    if (ll) ll.value = cfg.loveLetter || '';
    if (dt && cfg.targetDate) {
      const parsed = new Date(cfg.targetDate);
      if (!Number.isNaN(parsed.getTime())) {
        const pad = (n) => String(n).padStart(2, '0');
        dt.value = `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}T${pad(parsed.getHours())}:${pad(parsed.getMinutes())}`;
      }
    }
    if (gm && window.EffectsEngine) gm.checked = window.EffectsEngine.isGentleMode();
  }

  function initSettingsModal() {
    const openBtn = document.getElementById('open-settings-btn');
    const modal = document.getElementById('settings-modal');
    const form = document.getElementById('settings-form');
    const gentleToggle = document.getElementById('gentle-mode-toggle');

    if (openBtn && modal) {
      openBtn.addEventListener('click', () => { populateSettingsForm(); modal.classList.remove('hidden'); });
    }
    document.querySelectorAll('.modal-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.tab;
        document.querySelectorAll('.modal-tab').forEach((t) => t.classList.toggle('active', t === tab));
        document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
          recipientName: document.getElementById('cfg-recipient').value,
          senderName: document.getElementById('cfg-sender').value,
          heroTitle: document.getElementById('cfg-hero-title').value,
          loveLetter: document.getElementById('cfg-love-letter').value
        };
        const dateVal = document.getElementById('cfg-target-date').value;
        if (dateVal) payload.targetDate = dateVal;
        try {
          const res = await fetch('/api/config', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'Save failed.');
          appState.config = data.config;
          applyConfigToDOM();
          if (window.CountdownController && payload.targetDate) {
            window.CountdownController.setTargetDate(payload.targetDate);
          }
          closeModal('settings-modal');
          showToast('Saved! Your storybook is updated. ❤️');
        } catch (err) {
          showToast(err.message);
        }
      });
    }

    if (gentleToggle) {
      gentleToggle.addEventListener('change', () => {
        if (window.EffectsEngine) {
          window.EffectsEngine.setGentleMode(gentleToggle.checked);
          showToast(gentleToggle.checked ? 'Gentle Performance Mode enabled.' : 'Full 3D book effects enabled.');
        }
      });
    }
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  }

  function initModals() {
    document.querySelectorAll('[data-close]').forEach((el) => {
      el.addEventListener('click', () => closeModal(el.dataset.close));
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') ['lightbox-modal', 'upload-modal', 'settings-modal'].forEach(closeModal);
      const lbOpen = !document.getElementById('lightbox-modal').classList.contains('hidden');
      if (lbOpen && e.key === 'ArrowLeft') document.getElementById('lb-prev').click();
      if (lbOpen && e.key === 'ArrowRight') document.getElementById('lb-next').click();
    });
  }

  function initRotateButton() {
    const btn = document.getElementById('rotate-book-btn');
    const label = document.getElementById('rotate-btn-text');
    if (!btn) return;

    function syncLabel() {
      const inLandscape = window.BookController && window.BookController.isLandscapePhone();
      if (label) label.textContent = inLandscape ? 'Portrait' : 'Landscape';
      btn.title = inLandscape ? 'Return to portrait view' : 'Switch to landscape 2-page book view';
      btn.setAttribute('aria-label', btn.title);
    }

    btn.addEventListener('click', async () => {
      const inLandscape = window.BookController && window.BookController.isLandscapePhone();
      try {
        if (inLandscape) {
          if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock();
          if (document.fullscreenElement && document.exitFullscreen) {
            await document.exitFullscreen().catch(() => {});
          }
          showToast('Rotate your phone upright for portrait mode.');
        } else {
          if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
            await document.documentElement.requestFullscreen().catch(() => {});
          }
          if (screen.orientation && screen.orientation.lock) {
            await screen.orientation.lock('landscape');
            showToast('Landscape 2-page book view enabled! 📖');
          } else {
            showToast('Rotate your phone sideways for the 2-page book view!');
          }
        }
      } catch {
        showToast(inLandscape
          ? 'Rotate your phone upright for portrait mode.'
          : 'Rotate your phone sideways for the 2-page book view!');
      }
    });

    window.addEventListener('resize', syncLabel, { passive: true });
    window.addEventListener('orientationchange', () => setTimeout(syncLabel, 240), { passive: true });
    syncLabel();
  }

  /* ------------------------------------------------------------------------
     Bootstrap
  ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', async () => {
    initCoverOpen();
    initRotateButton();
    initEnvelope();
    initGalleryInteractions();
    initTemplesGallery();
    initFestivalGallery();
    initMemories2026Gallery();
    initBirthday2026Gallery();
    initSingleMemory2026Gallery();
    initCute2026Gallery();
    initWithLove2026Gallery();
    initHailand2026Gallery();
    initPark2026Gallery();
    initHappyMemories2026Gallery();
    initLightbox();
    initPhotoUpload();
    initCelebrationButtons();
    initSettingsModal();
    initModals();

    if (window.EffectsEngine) window.EffectsEngine.init();
    await loadConfig();

    if (window.CountdownController) {
      window.CountdownController.init(appState.config && appState.config.targetDate);
    }

    if (window.BookController) {
      window.BookController.init({
        onSpreadChange: (spreadIdx) => {
          // Auto-celebrate with a joyful firework burst when landing on Spread 7 (Pages 15–16)
          if (spreadIdx === 7 && window.EffectsEngine && window.EffectsEngine.fireworks) {
            setTimeout(() => {
              window.EffectsEngine.fireworks.launchRandom(true);
            }, 250);
          }
        }
      });
    }
  });
})();
