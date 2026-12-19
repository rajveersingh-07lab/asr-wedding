/* ============================================================================
   Abhimanyu Singh Rathore — Royal Rajputana Wedding Theme Demo
   Interactive logic: Gold Dust cover canvas, Scratch-to-Reveal foil with
   sparkles, live countdown, filterable Hindi/English ceremony cards,
   scroll reveals, silent music placeholder, address copy & demo RSVP preview.
   ============================================================================ */

(function () {
  'use strict';

  // ==========================================================================
  // EASY CONFIGURATION (Update these two values when ready!)
  // ==========================================================================
  const CONFIG = {
    // Deployed Google Apps Script Web App URL (logs every RSVP + live headcounts)
    GOOGLE_SHEET_WEBHOOK_URL: 'https://script.google.com/macros/s/AKfycbw9y0wKFoIT8Yn3N4EgfntylWUUxCjQX5M4R-_giYfrBDIH2MvrjohDIwDW7A-x-m-D/exec',

    // Background Music — pre-configured for the exact 0:39 -> 1:19 loop window!
    // Once you place your licensed audio file at ./audio/wedding-song.mp3,
    // set AUDIO_URL to './audio/wedding-song.mp3' (zero manual trimming needed).
    AUDIO_URL: './audio/wedding-song.mp3',
    AUDIO_START_SEC: 39,   // 0:39
    AUDIO_END_SEC: 79,     // 1:19
    AUDIO_VOLUME: 0.55,    // Gentle background level (0.0 to 1.0)
    AUDIO_FADE_SEC: 1.1    // Smooth fade-in/out at loop boundaries
  };

  const VENUE_COPY_TEXT =
    'Royal Mayura Palace, Foy Sagar Road, near BSNL Exchange, Dayanand Colony, Ajmer, Rajasthan 305004\n' +
    'GPS: 26.460438, 74.603688 (Plus Code: 7JRPFJ63+5F)\n' +
    'Maps: https://www.google.com/maps/search/?api=1&query=26.460438,74.603688';

  const WEDDING_TARGET_IST = new Date('2027-02-21T10:00:00+05:30').getTime();
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Wedding Ceremonies Skeleton (names in Hindi; basic descriptions in English; dates TBD except 21 Feb)
  const EVENTS = [
    {
      id: 'haldi',
      dayGroup: 'pre',
      hindiTitle: 'हल्दी समारोह',
      subtitle: 'Haldi Ceremony',
      dateLabel: 'Date To Be Finalized',
      timeLabel: 'Time TBD',
      tag: 'पूर्व विवाह',
      desc: 'Traditional blessings, auspicious turmeric rituals, and warm family moments.',
      svgIcon: `
        <svg class="w-16 h-16 text-[#B08A42]" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="32" cy="24" r="7" opacity="0.85"/>
          <path d="M32 10v5M32 33v5M18 24h5M41 24h5M22 14l3.5 3.5M38.5 30.5L42 34M42 14l-3.5 3.5M25.5 30.5L22 34" stroke-linecap="round"/>
          <path d="M16 42h32c-1 9-7 13-16 13s-15-4-16-13z" fill="rgba(176,138,66,0.12)"/>
          <path d="M22 42c3-4 17-4 20 0" stroke-linecap="round"/>
        </svg>`
    },
    {
      id: 'sangeet',
      dayGroup: 'pre',
      hindiTitle: 'मेहंदी एवं संगीत',
      subtitle: 'Mehendi & Sangeet',
      dateLabel: 'Date To Be Finalized',
      timeLabel: 'Time TBD',
      tag: 'पूर्व विवाह',
      desc: 'An evening of folk melodies, family performances, and festive togetherness.',
      svgIcon: `
        <svg class="w-16 h-16 text-[#B08A42]" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M22 46V20l24-6v26" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="17" cy="46" r="5" fill="rgba(176,138,66,0.12)"/>
          <circle cx="41" cy="40" r="5" fill="rgba(176,138,66,0.12)"/>
          <path d="M22 27l24-6" stroke-linecap="round" opacity="0.7"/>
          <path d="M12 16l2 2M15 11v3M51 22l2 2M54 17v3" stroke-linecap="round" opacity="0.65"/>
        </svg>`
    },
    {
      id: 'baraat',
      dayGroup: 'wedding',
      hindiTitle: 'निकासी एवं बारात',
      subtitle: 'Nikasi & Baraat',
      dateLabel: '21 February 2027',
      timeLabel: 'Time TBD',
      tag: 'विवाह दिवस',
      desc: 'The royal groom’s procession departing with traditional music and family celebrations.',
      svgIcon: `
        <svg class="w-16 h-16 text-[#B08A42]" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M10 46h44" stroke-linecap="round"/>
          <path d="M16 46V28c0-8 16-14 16-18 0 4 16 10 16 18v18" fill="rgba(176,138,66,0.1)"/>
          <path d="M25 46V34c0-4 7-7 7-7s7 3 7 7v12"/>
          <path d="M32 6v4" stroke-linecap="round"/>
          <circle cx="32" cy="5.5" r="1.5" fill="currentColor"/>
        </svg>`
    },
    {
      id: 'vivah',
      dayGroup: 'wedding',
      hindiTitle: 'पाणिग्रहण संस्कार एवं फेरे',
      subtitle: 'Wedding Ceremony',
      dateLabel: '21 February 2027',
      timeLabel: 'Time TBD',
      tag: 'शुभ विवाह',
      desc: 'Sacred Vedic rituals and Pheras at Royal Mayura Palace, Ajmer as both families unite.',
      svgIcon: `
        <svg class="w-16 h-16 text-[#B08A42]" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M18 50h28l4-8H14l4 8z" fill="rgba(176,138,66,0.12)" stroke-linejoin="round"/>
          <path d="M32 14c-6 9-10 14-10 20a10 10 0 0 0 20 0c0-6-4-11-10-20z" fill="rgba(176,138,66,0.16)"/>
          <path d="M32 24c-2.8 4.4-4.5 7-4.5 9.8a4.5 4.5 0 0 0 9 0c0-2.8-1.7-5.4-4.5-9.8z"/>
          <circle cx="32" cy="9" r="1.5" fill="currentColor"/>
        </svg>`
    }
  ];

  // ==========================================================================
  // 1. SEAMLESS LOOPING AUDIO PLAYER (0:39 -> 1:19 Window + Smooth Fade)
  // ==========================================================================
  const inviteAudio = document.getElementById('inviteAudio');
  const audioBtn = document.getElementById('audioPlaceholderBtn');
  const audioMutedIcon = document.getElementById('audioMutedIcon');
  const audioEqBars = document.getElementById('audioEqBars');
  const audioBtnLabel = document.getElementById('audioBtnLabel');
  const audioToast = document.getElementById('audioToast');
  let toastTimer = null;
  let audioEnabled = Boolean(CONFIG.AUDIO_URL);
  let audioStartedOnce = false;

  function showAudioToast(msg) {
    if (!audioToast) return;
    if (msg) audioToast.textContent = msg;
    audioToast.classList.add('is-shown');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      audioToast.classList.remove('is-shown');
    }, 3400);
  }

  function updateAudioUi(isPlaying) {
    if (!audioBtn) return;
    audioBtn.classList.toggle('is-playing', isPlaying);
    audioBtn.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
    audioBtn.setAttribute('aria-label', isPlaying ? 'Pause wedding music' : 'Play wedding music');
    if (audioEnabled) {
      if (audioMutedIcon) audioMutedIcon.classList.add('hidden');
      if (audioEqBars) audioEqBars.classList.remove('hidden');
      if (audioBtnLabel) audioBtnLabel.textContent = isPlaying ? 'Playing' : 'Play';
    }
  }

  function getLoopBounds() {
    const start = Math.max(0, Number(CONFIG.AUDIO_START_SEC) || 0);
    const hasCustomEnd = Number(CONFIG.AUDIO_END_SEC) > start;
    const duration = inviteAudio && isFinite(inviteAudio.duration) ? inviteAudio.duration : 0;
    const end = hasCustomEnd ? (duration > 0 ? Math.min(Number(CONFIG.AUDIO_END_SEC), duration) : Number(CONFIG.AUDIO_END_SEC)) : duration;
    return { start: start, end: end };
  }

  function startWeddingMusic() {
    if (!audioEnabled || !inviteAudio) return;
    const bounds = getLoopBounds();
    if (!audioStartedOnce || inviteAudio.currentTime < bounds.start || (bounds.end > 0 && inviteAudio.currentTime >= bounds.end)) {
      try { inviteAudio.currentTime = bounds.start; } catch (e) {}
      audioStartedOnce = true;
    }
    inviteAudio.volume = 0.05;
    const p = inviteAudio.play();
    if (p && p.catch) {
      p.catch(function () { updateAudioUi(false); });
    }
  }

  if (audioEnabled && inviteAudio) {
    inviteAudio.src = CONFIG.AUDIO_URL;
    inviteAudio.addEventListener('loadedmetadata', function () {
      const bounds = getLoopBounds();
      if (bounds.start > 0 && inviteAudio.currentTime < bounds.start) {
        try { inviteAudio.currentTime = bounds.start; } catch (e) {}
      }
      updateAudioUi(!inviteAudio.paused);
    });
    inviteAudio.addEventListener('timeupdate', function () {
      const bounds = getLoopBounds();
      const targetVol = Math.min(1, Math.max(0.05, Number(CONFIG.AUDIO_VOLUME) || 0.55));
      const fade = Math.max(0.2, Number(CONFIG.AUDIO_FADE_SEC) || 1);
      const t = inviteAudio.currentTime;

      if (bounds.end > bounds.start && t >= bounds.end - 0.12) {
        try { inviteAudio.currentTime = bounds.start; } catch (e) {}
        return;
      }

      // Smooth fade-in after start & fade-out before loop seam
      if (t - bounds.start < fade) {
        const ratio = Math.max(0.05, (t - bounds.start) / fade);
        inviteAudio.volume = targetVol * ratio;
      } else if (bounds.end > bounds.start && bounds.end - t < fade) {
        const ratio = Math.max(0.05, (bounds.end - t) / fade);
        inviteAudio.volume = targetVol * ratio;
      } else {
        inviteAudio.volume = targetVol;
      }
    });
    inviteAudio.addEventListener('ended', function () {
      startWeddingMusic();
    });
    inviteAudio.addEventListener('play', function () { updateAudioUi(true); });
    inviteAudio.addEventListener('pause', function () { updateAudioUi(false); });
    updateAudioUi(false);
  }

  if (audioBtn) {
    audioBtn.addEventListener('click', function () {
      if (!audioEnabled || !inviteAudio) {
        showAudioToast('Music player is ready (0:39–1:19 loop). Add wedding-song.mp3 inside /audio/ to activate.');
        return;
      }
      if (inviteAudio.paused) {
        startWeddingMusic();
      } else {
        inviteAudio.pause();
      }
    });
  }

  // ==========================================================================
  // 2. COVER OVERLAY & SOFT ANTIQUE GOLD-DUST CANVAS
  // ==========================================================================
  const coverOverlay = document.getElementById('coverOverlay');
  const goldDustCanvas = document.getElementById('goldDustCanvas');
  const openInviteBtn = document.getElementById('openInviteBtn');
  const openInviteLabel = document.getElementById('openInviteLabel');
  const skipCoverBtn = document.getElementById('skipCoverBtn');
  const replayCoverBtn = document.getElementById('replayCoverBtn');

  const ORIGINAL_OPEN_HTML = openInviteLabel ? openInviteLabel.innerHTML : 'Open Invitation';
  let particles = [];
  let dustRafId = null;
  let openingTimer = null;
  let isOpening = false;

  function initDustParticles() {
    if (!goldDustCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    goldDustCanvas.width = w * dpr;
    goldDustCanvas.height = h * dpr;
    goldDustCanvas.style.width = w + 'px';
    goldDustCanvas.style.height = h + 'px';

    const count = w < 640 ? 28 : 48;
    particles = Array.from({ length: count }, function () {
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.9 + Math.random() * 2.1,
        vy: 0.16 + Math.random() * 0.36,
        vx: (Math.random() - 0.5) * 0.18,
        alpha: 0.18 + Math.random() * 0.52,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.008 + Math.random() * 0.015
      };
    });
  }

  function renderGoldDust() {
    if (!goldDustCanvas || !coverOverlay || coverOverlay.classList.contains('is-hidden')) {
      dustRafId = null;
      return;
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = goldDustCanvas.width / dpr;
    const h = goldDustCanvas.height / dpr;
    const ctx = goldDustCanvas.getContext('2d');

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const speedBoost = isOpening ? 3.2 : 1;

    particles.forEach(function (p) {
      p.y -= p.vy * speedBoost;
      p.x += p.vx * speedBoost;
      p.phase += p.twinkleSpeed;

      if (p.y < -10) {
        p.y = h + 10;
        p.x = Math.random() * w;
      }
      if (p.x < -10) p.x = w + 10;
      if (p.x > w + 10) p.x = -10;

      const glowAlpha = Math.max(0.06, p.alpha * (0.65 + 0.35 * Math.sin(p.phase)));
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.6);
      grad.addColorStop(0, 'rgba(248, 234, 202, ' + glowAlpha + ')');
      grad.addColorStop(0.45, 'rgba(214, 178, 102, ' + (glowAlpha * 0.45) + ')');
      grad.addColorStop(1, 'rgba(214, 178, 102, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 3.6, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
    dustRafId = requestAnimationFrame(renderGoldDust);
  }

  function startDustLoop() {
    if (prefersReducedMotion || dustRafId) return;
    dustRafId = requestAnimationFrame(renderGoldDust);
  }

  function closeCoverNow() {
    if (openingTimer) {
      clearTimeout(openingTimer);
      openingTimer = null;
    }
    coverOverlay.classList.remove('is-opening');
    coverOverlay.classList.add('is-hidden');
    isOpening = false;
    if (dustRafId) {
      cancelAnimationFrame(dustRafId);
      dustRafId = null;
    }
    initScratchCard();
  }

  function startOpenSequence() {
    if (isOpening) {
      closeCoverNow();
      return;
    }
    startWeddingMusic();
    isOpening = true;
    coverOverlay.classList.add('is-opening');
    if (openInviteLabel) openInviteLabel.textContent = 'Opening…';
    if (skipCoverBtn) skipCoverBtn.classList.remove('hidden');

    openingTimer = setTimeout(closeCoverNow, prefersReducedMotion ? 100 : 750);
  }

  if (openInviteBtn) openInviteBtn.addEventListener('click', startOpenSequence);
  if (skipCoverBtn) skipCoverBtn.addEventListener('click', closeCoverNow);

  if (replayCoverBtn) {
    replayCoverBtn.addEventListener('click', function () {
      isOpening = false;
      if (openingTimer) {
        clearTimeout(openingTimer);
        openingTimer = null;
      }
      if (openInviteLabel) openInviteLabel.innerHTML = ORIGINAL_OPEN_HTML;
      if (skipCoverBtn) skipCoverBtn.classList.add('hidden');
      coverOverlay.classList.remove('is-opening');
      coverOverlay.classList.remove('is-hidden');
      initDustParticles();
      startDustLoop();
    });
  }

  window.addEventListener('load', function () {
    initDustParticles();
    startDustLoop();
  });
  window.addEventListener('resize', initDustParticles);

  // ==========================================================================
  // 3. MOBILE NAV TOGGLE
  // ==========================================================================
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', function () {
      const hidden = mobileMenu.classList.toggle('hidden');
      mobileMenuBtn.setAttribute('aria-expanded', String(!hidden));
    });
    document.querySelectorAll('.mobile-nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileMenu.classList.add('hidden');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ==========================================================================
  // 4. SCRATCH-TO-REVEAL ANTIQUE GOLD FOIL CARD (with subtle sparkle bursts)
  // ==========================================================================
  const scratchCanvas = document.getElementById('scratchCanvas');
  const revealDateBtn = document.getElementById('revealDateBtn');
  const resetScratchBtn = document.getElementById('resetScratchBtn');
  let isScratching = false;
  let isRevealed = false;
  let lastSparkleAt = 0;

  function spawnMicroSparkles(clientX, clientY, count) {
    if (prefersReducedMotion) return;
    const n = count || 3;
    for (let i = 0; i < n; i++) {
      const dot = document.createElement('span');
      dot.className = 'sparkle-dot';
      const angle = Math.random() * Math.PI * 2;
      const dist = 16 + Math.random() * 28;
      dot.style.left = clientX + 'px';
      dot.style.top = clientY + 'px';
      dot.style.setProperty('--tx', (Math.cos(angle) * dist).toFixed(1) + 'px');
      dot.style.setProperty('--ty', (Math.sin(angle) * dist - 10).toFixed(1) + 'px');
      document.body.appendChild(dot);
      setTimeout(function () {
        if (dot.parentNode) dot.parentNode.removeChild(dot);
      }, 780);
    }
  }

  function initScratchCard() {
    if (!scratchCanvas) return;
    const rect = scratchCanvas.parentElement.getBoundingClientRect();
    const width = Math.max(Math.round(rect.width), 240);
    const height = Math.max(Math.round(rect.height), 160);
    scratchCanvas.width = width;
    scratchCanvas.height = height;
    scratchCanvas.style.opacity = '1';
    scratchCanvas.style.pointerEvents = 'auto';
    isRevealed = false;
    if (revealDateBtn) revealDateBtn.classList.remove('hidden');
    if (resetScratchBtn) resetScratchBtn.classList.add('hidden');

    const ctx = scratchCanvas.getContext('2d');
    ctx.globalCompositeOperation = 'source-over';

    // Burnished Antique Gold Foil Gradient
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#B88F44');
    grad.addColorStop(0.28, '#E7CC8E');
    grad.addColorStop(0.55, '#C49A4E');
    grad.addColorStop(0.78, '#F2DEB0');
    grad.addColorStop(1, '#A67E36');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle woven zari sheen lines
    ctx.strokeStyle = 'rgba(255, 248, 224, 0.22)';
    ctx.lineWidth = 1;
    for (let x = -height; x < width + height; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + height, height);
      ctx.stroke();
    }

    // Double filigree border inside foil
    ctx.strokeStyle = 'rgba(58, 10, 22, 0.42)';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(10, 10, width - 20, height - 20);
    ctx.strokeStyle = 'rgba(58, 10, 22, 0.2)';
    ctx.lineWidth = 0.8;
    ctx.strokeRect(15, 15, width - 30, height - 30);

    // Center prompt copy
    ctx.fillStyle = '#3A0A16';
    ctx.textAlign = 'center';
    ctx.font = '600 12px "Cinzel", Georgia, serif';
    ctx.fillText('✦  SCRATCH HERE  ✦', width / 2, height / 2 - 10);
    ctx.font = 'italic 600 19px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Reveal the Shubh Vivah Date', width / 2, height / 2 + 16);
    ctx.font = '600 12px "Noto Serif Devanagari", serif';
    ctx.fillStyle = 'rgba(58, 10, 22, 0.72)';
    ctx.fillText('तिथि देखने के लिए खुरचें', width / 2, height / 2 + 38);
  }

  function checkScratchProgress() {
    const ctx = scratchCanvas.getContext('2d');
    const data = ctx.getImageData(0, 0, scratchCanvas.width, scratchCanvas.height).data;
    let cleared = 0;
    let sampled = 0;
    for (let i = 3; i < data.length; i += 24) {
      sampled++;
      if (data[i] < 128) cleared++;
    }
    if (sampled > 0 && cleared / sampled > 0.38) {
      completeReveal();
    }
  }

  function scratchAt(clientX, clientY) {
    if (isRevealed || !scratchCanvas) return;
    const rect = scratchCanvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * scratchCanvas.width;
    const y = ((clientY - rect.top) / rect.height) * scratchCanvas.height;

    const ctx = scratchCanvas.getContext('2d');
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.fill();

    const now = Date.now();
    if (now - lastSparkleAt > 85) {
      spawnMicroSparkles(clientX, clientY, 2);
      lastSparkleAt = now;
    }
    checkScratchProgress();
  }

  function completeReveal() {
    if (!scratchCanvas || isRevealed) return;
    isRevealed = true;
    scratchCanvas.style.opacity = '0';
    scratchCanvas.style.pointerEvents = 'none';
    if (revealDateBtn) revealDateBtn.classList.add('hidden');
    if (resetScratchBtn) resetScratchBtn.classList.remove('hidden');
    const rect = scratchCanvas.getBoundingClientRect();
    if (rect.width > 0) {
      spawnMicroSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 10);
    }
  }

  if (scratchCanvas) {
    scratchCanvas.addEventListener('pointerdown', function (e) {
      isScratching = true;
      scratchAt(e.clientX, e.clientY);
    });
    scratchCanvas.addEventListener('pointermove', function (e) {
      if (!isScratching) return;
      scratchAt(e.clientX, e.clientY);
    });
    window.addEventListener('pointerup', function () {
      isScratching = false;
    });
  }

  if (revealDateBtn) revealDateBtn.addEventListener('click', completeReveal);
  if (resetScratchBtn) resetScratchBtn.addEventListener('click', initScratchCard);
  window.addEventListener('load', initScratchCard);

  // ==========================================================================
  // 5. LIVE COUNTDOWN TIMER (21 February 2027 IST)
  // ==========================================================================
  const cdDays = document.getElementById('cdDays');
  const cdHours = document.getElementById('cdHours');
  const cdMinutes = document.getElementById('cdMinutes');
  const cdSeconds = document.getElementById('cdSeconds');
  const countdownStatus = document.getElementById('countdownStatus');
  let countdownTimer = null;

  function updateCountdown() {
    const diff = WEDDING_TARGET_IST - Date.now();
    if (diff <= 0) {
      if (cdDays) cdDays.textContent = '00';
      if (cdHours) cdHours.textContent = '00';
      if (cdMinutes) cdMinutes.textContent = '00';
      if (cdSeconds) cdSeconds.textContent = '00';
      if (countdownStatus) {
        countdownStatus.textContent = 'The wedding celebrations have begun!';
        countdownStatus.classList.remove('hidden');
      }
      if (countdownTimer) {
        clearInterval(countdownTimer);
        countdownTimer = null;
      }
      return;
    }

    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff / 3600000) % 24);
    const m = Math.floor((diff / 60000) % 60);
    const s = Math.floor((diff / 1000) % 60);

    if (cdDays) cdDays.textContent = String(d).padStart(2, '0');
    if (cdHours) cdHours.textContent = String(h).padStart(2, '0');
    if (cdMinutes) cdMinutes.textContent = String(m).padStart(2, '0');
    if (cdSeconds) cdSeconds.textContent = String(s).padStart(2, '0');
  }
  updateCountdown();
  countdownTimer = setInterval(updateCountdown, 1000);

  // ==========================================================================
  // 6. FILTERABLE EVENTS GRID (Accurate live counts!)
  // ==========================================================================
  const eventFilterRow = document.getElementById('eventFilterRow');
  const eventsGrid = document.getElementById('eventsGrid');
  let activeFilter = 'all';

  const FILTERS = [
    { key: 'all', label: 'All (' + EVENTS.length + ')' },
    { key: 'pre', label: 'पूर्व विवाह • Pre-Wedding' },
    { key: 'wedding', label: 'विवाह दिवस • 21 Feb' }
  ];

  function renderFilterButtons() {
    if (!eventFilterRow) return;
    eventFilterRow.innerHTML = FILTERS.map(function (f) {
      const selected = f.key === activeFilter;
      const cls = selected
        ? 'btn-maroon px-5 py-2 text-xs font-semibold'
        : 'btn-gold-outline px-5 py-2 text-xs font-semibold';
      return '<button type="button" data-filter="' + f.key + '" class="' + cls + '">' + f.label + '</button>';
    }).join('');

    eventFilterRow.querySelectorAll('button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeFilter = btn.getAttribute('data-filter');
        renderFilterButtons();
        renderEvents();
      });
    });
  }

  function renderEvents() {
    if (!eventsGrid) return;
    const list = activeFilter === 'all'
      ? EVENTS
      : EVENTS.filter(function (ev) { return ev.dayGroup === activeFilter; });

    eventsGrid.innerHTML = list.map(function (ev, idx) {
      const spanClass = (list.length % 2 === 1 && idx === list.length - 1)
        ? 'md:col-span-2 md:max-w-lg md:mx-auto md:w-full'
        : '';
      return (
        '<article class="gotapatti-subcard rounded-2xl overflow-hidden flex flex-col ' + spanClass + '">' +
          '<div class="blank-event-media">' +
            ev.svgIcon +
            '<span class="absolute top-3 left-3 rounded-full bg-[#4A0E1C]/90 border border-[#E6CB91]/45 px-3 py-1 font-hindi text-[11px] font-semibold text-[#F6E8C6]">' + ev.tag + '</span>' +
            '<span class="absolute bottom-3 right-3 rounded-full bg-[#FFFDF9]/95 border border-[#B08A42]/55 px-3 py-1 text-[11px] font-semibold text-[#4A0E1C]">' + ev.timeLabel + '</span>' +
          '</div>' +
          '<div class="p-6 flex-1 flex flex-col">' +
            '<h3 class="font-hindi-display text-2xl font-bold text-[#3A0A16] leading-snug">' + ev.hindiTitle + '</h3>' +
            '<p class="font-editorial italic text-lg font-semibold text-[#7E5B20]">' + ev.subtitle + '</p>' +
            '<div class="mt-3 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#5E1224]">' +
              '<span class="rounded-md border border-[#B08A42]/45 bg-[#F4EAD8] px-2.5 py-0.5">' + ev.dateLabel + '</span>' +
            '</div>' +
            '<p class="mt-3 text-sm text-[#58343B] leading-relaxed">' + ev.desc + '</p>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  renderFilterButtons();
  renderEvents();

  // Populate RSVP Event Checkboxes dynamically from EVENTS
  const rsvpEventOptions = document.getElementById('rsvpEventOptions');
  if (rsvpEventOptions) {
    rsvpEventOptions.innerHTML = EVENTS.map(function (ev) {
      return (
        '<label class="rsvp-check-card">' +
          '<input type="checkbox" name="rsvpEvents" data-event-id="' + ev.id + '" value="' + ev.hindiTitle + ' (' + ev.subtitle + ')" />' +
          '<span class="text-sm leading-tight">' +
            '<span class="block font-hindi font-semibold text-[#F6E8C6]">' + ev.hindiTitle + '</span>' +
            '<span class="block text-xs text-[#E6CB91]/80 mt-0.5">' + ev.subtitle + ' &bull; ' + ev.dateLabel + '</span>' +
          '</span>' +
        '</label>'
      );
    }).join('');
  }

  // ==========================================================================
  // 7. SCROLL-REVEAL INTERSECTION OBSERVER
  // ==========================================================================
  const revealEls = document.querySelectorAll('.reveal-on-scroll');
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  // ==========================================================================
  // 8. CLIPBOARD COPY HELPER & VENUE COPY
  // ==========================================================================
  function copyText(text, onDone) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onDone).catch(function () { fallbackCopy(text, onDone); });
    } else {
      fallbackCopy(text, onDone);
    }
  }

  function fallbackCopy(text, onDone) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); onDone(); } catch (e) {}
    document.body.removeChild(ta);
  }

  const copyAddressBtn = document.getElementById('copyAddressBtn');
  const addressCopiedMsg = document.getElementById('addressCopiedMsg');
  if (copyAddressBtn && addressCopiedMsg) {
    copyAddressBtn.addEventListener('click', function () {
      copyText(VENUE_COPY_TEXT, function () {
        addressCopiedMsg.classList.remove('hidden');
        setTimeout(function () { addressCopiedMsg.classList.add('hidden'); }, 2800);
      });
    });
  }

  // ==========================================================================
  // 9. GOOGLE SHEET RSVP WITH ANIMATED SEND -> SENT BUTTON
  // ==========================================================================
  let guestCount = 1;
  const guestCountDisplay = document.getElementById('guestCountDisplay');
  const decGuestsBtn = document.getElementById('decGuestsBtn');
  const incGuestsBtn = document.getElementById('incGuestsBtn');
  const selectAllEventsBtn = document.getElementById('selectAllEventsBtn');
  const rsvpForm = document.getElementById('rsvpForm');
  const rsvpError = document.getElementById('rsvpError');
  const rsvpSubmitBtn = document.getElementById('rsvpSubmitBtn');
  const rsvpSentNote = document.getElementById('rsvpSentNote');
  const rsvpResetBtn = document.getElementById('rsvpResetBtn');

  function setRsvpButtonState(state) {
    if (!rsvpSubmitBtn) return;
    rsvpSubmitBtn.classList.remove('is-sending', 'is-sent');
    if (state === 'sending') {
      rsvpSubmitBtn.classList.add('is-sending');
      rsvpSubmitBtn.setAttribute('aria-busy', 'true');
      rsvpSubmitBtn.disabled = true;
    } else if (state === 'sent') {
      rsvpSubmitBtn.classList.add('is-sent');
      rsvpSubmitBtn.removeAttribute('aria-busy');
      rsvpSubmitBtn.disabled = true;
    } else {
      rsvpSubmitBtn.removeAttribute('aria-busy');
      rsvpSubmitBtn.disabled = false;
    }
  }

  function resetRsvpForm() {
    if (rsvpForm) rsvpForm.reset();
    guestCount = 1;
    if (guestCountDisplay) guestCountDisplay.textContent = '1';
    if (selectAllEventsBtn) selectAllEventsBtn.textContent = 'Select All';
    if (rsvpError) rsvpError.classList.add('hidden');
    if (rsvpSentNote) rsvpSentNote.classList.add('hidden');
    setRsvpButtonState('idle');
  }

  if (decGuestsBtn && guestCountDisplay) {
    decGuestsBtn.addEventListener('click', function () {
      if (guestCount > 1) {
        guestCount -= 1;
        guestCountDisplay.textContent = String(guestCount);
      }
    });
  }
  if (incGuestsBtn && guestCountDisplay) {
    incGuestsBtn.addEventListener('click', function () {
      if (guestCount < 20) {
        guestCount += 1;
        guestCountDisplay.textContent = String(guestCount);
      }
    });
  }
  if (selectAllEventsBtn) {
    selectAllEventsBtn.addEventListener('click', function () {
      const boxes = document.querySelectorAll('input[name="rsvpEvents"]');
      const allChecked = Array.from(boxes).every(function (b) { return b.checked; });
      boxes.forEach(function (b) { b.checked = !allChecked; });
      selectAllEventsBtn.textContent = allChecked ? 'Select All' : 'Clear All';
    });
  }
  if (rsvpResetBtn) {
    rsvpResetBtn.addEventListener('click', resetRsvpForm);
  }

  if (rsvpForm) {
    rsvpForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (rsvpError) rsvpError.classList.add('hidden');

      const name = document.getElementById('guestName').value.trim();
      const phoneInput = document.getElementById('guestPhone');
      const phone = phoneInput ? phoneInput.value.trim() : '';
      const checkedBoxes = Array.from(document.querySelectorAll('input[name="rsvpEvents"]:checked'));
      const selectedLabels = checkedBoxes.map(function (cb) { return cb.value; });
      const selectedIds = checkedBoxes.map(function (cb) { return cb.getAttribute('data-event-id') || ''; });
      const note = document.getElementById('guestNote').value.trim();

      if (!name) {
        rsvpError.textContent = 'Please enter your name before sending.';
        rsvpError.classList.remove('hidden');
        return;
      }
      if (selectedLabels.length === 0) {
        rsvpError.textContent = 'Please select at least one function you plan to attend.';
        rsvpError.classList.remove('hidden');
        return;
      }

      const payload = {
        timestamp: new Date().toISOString(),
        guestName: name,
        phone: phone,
        totalGuests: guestCount,
        functions: selectedLabels.join(', '),
        haldi: selectedIds.indexOf('haldi') !== -1 ? guestCount : 0,
        sangeet: selectedIds.indexOf('sangeet') !== -1 ? guestCount : 0,
        baraat: selectedIds.indexOf('baraat') !== -1 ? guestCount : 0,
        vivah: selectedIds.indexOf('vivah') !== -1 ? guestCount : 0,
        note: note
      };

      setRsvpButtonState('sending');
      const minSpinMs = 550;
      const startedAt = Date.now();

      fetch(CONFIG.GOOGLE_SHEET_WEBHOOK_URL, {
        method: 'POST',
        mode: 'no-cors',
        keepalive: true,
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      })
        .then(function () {
          const wait = Math.max(0, minSpinMs - (Date.now() - startedAt));
          setTimeout(function () {
            setRsvpButtonState('sent');
            if (rsvpSentNote) rsvpSentNote.classList.remove('hidden');
            if (rsvpSubmitBtn) {
              const rect = rsvpSubmitBtn.getBoundingClientRect();
              spawnMicroSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 10);
            }
          }, wait);
        })
        .catch(function () {
          setRsvpButtonState('idle');
          if (rsvpError) {
            rsvpError.textContent = 'Could not send right now. Please check your internet connection and try again.';
            rsvpError.classList.remove('hidden');
          }
        });
    });
  }

  // ==========================================================================
  // 10. AUTO-FIT SINGLE-LINE HOST NAME (Mobile Safe)
  // ==========================================================================
  function fitHostLine() {
    const el = document.getElementById('hostNameLine');
    if (!el || el.clientWidth === 0) return;
    el.style.fontSize = '';
    let size = parseFloat(getComputedStyle(el).fontSize);
    let guard = 0;
    while (el.scrollWidth > el.clientWidth && size > 9 && guard++ < 50) {
      size -= 0.3;
      el.style.fontSize = size + 'px';
    }
  }
  window.addEventListener('resize', fitHostLine);
  window.addEventListener('load', fitHostLine);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHostLine);
  if (window.ResizeObserver) {
    const hostEl = document.getElementById('hostNameLine');
    if (hostEl && hostEl.parentElement) {
      new ResizeObserver(fitHostLine).observe(hostEl.parentElement);
    }
  }
})();
