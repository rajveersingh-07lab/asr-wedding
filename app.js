/* ============================================================================
   Abhimanyu Singh Chandawat & Ashwini Shekhawat — Royal Rajputana Wedding
   Interactive logic: Velvet curtain cover + Gold Dust & Rose Petals canvas,
   Scratch-to-Reveal foil with sparkles, live countdown (19 Feb 2027 8:15 AM),
   filterable Hindi/English ceremony cards, scroll reveals, 0:39-1:19 looping
   audio player, address copy & Google Sheet RSVP.
   ============================================================================ */

(function () {
  'use strict';

  // ==========================================================================
  // EASY CONFIGURATION (Update these two values when ready!)
  // ==========================================================================
  const CONFIG = {
    // Non-destructive cover theme toggle: 'diagonal-split' | 'classic-velvet'
    COVER_THEME: 'diagonal-split',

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

  const WEDDING_TARGET_IST = new Date('2027-02-19T08:15:00+05:30').getTime();
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Authentic 19 Feb + 20 Feb 2027 Wedding Schedule (Royal Hindi Descriptions)
  const EVENTS = [
    {
      id: 'ghritpaan',
      dayGroup: 'day1',
      hindiTitle: 'घृतपान',
      subtitle: 'Ghritpaan',
      dateLabel: 'Friday, 19 February 2027',
      timeLabel: '8:15 AM',
      tag: '19 फ़रवरी',
      image: './images/event-ghritpaan.jpg',
      desc: 'मंगल प्रभात की पावन वेला में शुद्ध घृत एवं कुलदेवता के आशीर्वाद के साथ राजपूती वैवाहिक संस्कारों का शुभ आरंभ।'
    },
    {
      id: 'kalash',
      dayGroup: 'day1',
      hindiTitle: 'कलश पूजन',
      subtitle: 'Kalash Pujan',
      dateLabel: 'Friday, 19 February 2027',
      timeLabel: '9:15 AM',
      tag: '19 फ़रवरी',
      image: './images/event-kalash-pujan.jpg',
      desc: 'वैदिक मंत्रोच्चार के मध्य आम्रपल्लव व श्रीफल से सुसज्जित मंगल कलश की स्थापना एवं श्री गणेश आराधना।'
    },
    {
      id: 'mayra',
      dayGroup: 'day1',
      hindiTitle: 'मायरा (भात)',
      subtitle: 'Mayra (Bhaat)',
      dateLabel: 'Friday, 19 February 2027',
      timeLabel: '11:00 AM',
      tag: '19 फ़रवरी',
      image: './images/event-mayra-bhaat.jpg',
      desc: 'ननिहाल पक्ष का स्नेहपूर्ण आगमन — पारंपरिक राजपूती पोशाक, मंगल उपहार एवं असीम आशीष का पावन उत्सव।'
    },
    {
      id: 'haldi',
      dayGroup: 'day1',
      hindiTitle: 'हल्दी समारोह',
      subtitle: 'Haldi Samaroh',
      dateLabel: 'Friday, 19 February 2027',
      timeLabel: '3:15 PM',
      tag: '19 फ़रवरी',
      image: './images/event-haldi.jpg',
      desc: 'गेंदे के पुष्पों की महक, लोकगीतों की मधुर गूँज एवं स्वजनों के स्नेह संग पावन पीठी व हल्दी की रस्म।'
    },
    {
      id: 'sangeet',
      dayGroup: 'day1',
      hindiTitle: 'महिला संगीत',
      subtitle: 'Mahila Sangeet',
      dateLabel: 'Friday, 19 February 2027',
      timeLabel: '4:30 PM',
      tag: '19 फ़रवरी',
      image: './images/event-mahila-sangeet.jpg',
      desc: 'ढोलक की थाप, पारंपरिक बन्ना-बन्नी गीतों की स्वरलहरी एवं राजस्थानी घूमर के संग उल्लासमय संध्या।'
    },
    {
      id: 'preetibhoj',
      dayGroup: 'day1',
      hindiTitle: 'प्रीतिभोज',
      subtitle: 'Preetibhoj',
      dateLabel: 'Friday, 19 February 2027',
      timeLabel: '7:30 PM',
      tag: '19 फ़रवरी',
      image: './images/event-preetibhoj.jpg',
      desc: 'राजसी आतिथ्य, पारंपरिक स्वादिष्ट व्यंजनों एवं आत्मीय स्नेह मिलन का भव्य सायंकालीन भोज।'
    },
    {
      id: 'vivah',
      dayGroup: 'day2',
      hindiTitle: 'बारात एवं शुभ विवाह',
      subtitle: 'Baraat & Shubh Vivah',
      dateLabel: 'Saturday, 20 February 2027',
      timeLabel: 'गोधूलि वेला',
      tag: '20 फ़रवरी • शुभ विवाह',
      image: './images/event-shubh-vivah.jpg',
      desc: 'शाही निकासी व बारात प्रस्थान के पश्चात् तोरण, वरमाला एवं अग्नि को साक्षी मानकर पाणिग्रहण के पावन फेरे।'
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
  // 2. COVER OVERLAY, DIAGONAL SPLIT THEME & RISING GLOWING BRASS DIYAS CANVAS
  // ==========================================================================
  const coverOverlay = document.getElementById('coverOverlay');
  const goldDustCanvas = document.getElementById('goldDustCanvas');
  const openInviteBtn = document.getElementById('openInviteBtn');
  const openInviteLabel = document.getElementById('openInviteLabel');
  const skipCoverBtn = document.getElementById('skipCoverBtn');
  const replayCoverBtn = document.getElementById('replayCoverBtn');

  if (coverOverlay) {
    coverOverlay.setAttribute('data-cover-theme', CONFIG.COVER_THEME || 'diagonal-split');
  }

  const ORIGINAL_OPEN_HTML = openInviteLabel ? openInviteLabel.innerHTML : 'Open Invitation';
  let particles = [];
  let petals = [];
  let diyas = [];
  let dustRafId = null;
  let openingTimer = null;
  let isOpening = false;

  function createIdleDiya(w, h, index, total) {
    // Keep idle diyas gracefully framed along the outer edges so center text stays crisp
    const onLeft = index % 2 === 0;
    const edgeBand = w < 640 ? Math.max(46, w * 0.16) : Math.max(120, w * 0.24);
    const x = onLeft
      ? 18 + Math.random() * edgeBand
      : w - 18 - Math.random() * edgeBand;
    const y = (h / total) * index + Math.random() * 60;
    return {
      x: x,
      y: y,
      scale: (w < 640 ? 0.65 : 0.8) + Math.random() * 0.35,
      vy: 0.18 + Math.random() * 0.22,
      swayAmp: 0.22 + Math.random() * 0.28,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.012 + Math.random() * 0.01,
      flickerPhase: Math.random() * Math.PI * 2,
      flickerSpeed: 0.08 + Math.random() * 0.06,
      alpha: 0.72 + Math.random() * 0.24,
      isBurst: false
    };
  }

  function spawnOpeningDiyaBurst() {
    if (!goldDustCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = goldDustCanvas.width / dpr;
    const h = goldDustCanvas.height / dpr;
    const burstCount = w < 640 ? 28 : 34;

    for (let i = 0; i < burstCount; i++) {
      diyas.push({
        x: 24 + Math.random() * Math.max(w - 48, 80),
        y: h * (0.48 + Math.random() * 0.65),
        scale: (w < 640 ? 0.68 : 0.85) + Math.random() * 0.48,
        vy: 1.9 + Math.random() * 2.5,
        swayAmp: 0.45 + Math.random() * 0.55,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.025 + Math.random() * 0.02,
        flickerPhase: Math.random() * Math.PI * 2,
        flickerSpeed: 0.12 + Math.random() * 0.08,
        alpha: 0.86 + Math.random() * 0.14,
        isBurst: true
      });
    }
  }

  function drawBrassDiya(ctx, d) {
    const flicker = 0.88 + 0.14 * Math.sin(d.flickerPhase);
    const s = d.scale;

    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.globalAlpha = d.alpha;

    // 1. Warm radial amber halo
    const haloR = 30 * s * flicker;
    const halo = ctx.createRadialGradient(0, -8 * s, 1 * s, 0, -8 * s, haloR);
    halo.addColorStop(0, 'rgba(255, 224, 145, 0.58)');
    halo.addColorStop(0.35, 'rgba(244, 174, 72, 0.28)');
    halo.addColorStop(0.7, 'rgba(214, 122, 40, 0.09)');
    halo.addColorStop(1, 'rgba(214, 122, 40, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, -8 * s, haloR, 0, Math.PI * 2);
    ctx.fill();

    // 2. Curved golden-bronze brass diya bowl
    const bowlGrad = ctx.createLinearGradient(-13 * s, 0, 13 * s, 9 * s);
    bowlGrad.addColorStop(0, '#E8C57B');
    bowlGrad.addColorStop(0.45, '#B78436');
    bowlGrad.addColorStop(1, '#6E4518');

    ctx.beginPath();
    ctx.moveTo(-13 * s, 1 * s);
    ctx.quadraticCurveTo(0, 11 * s, 13 * s, 1 * s);
    ctx.quadraticCurveTo(0, 4.5 * s, -13 * s, 1 * s);
    ctx.closePath();
    ctx.fillStyle = bowlGrad;
    ctx.fill();

    // Subtle brass rim highlight
    ctx.strokeStyle = 'rgba(248, 232, 186, 0.72)';
    ctx.lineWidth = Math.max(0.8, 1.1 * s);
    ctx.beginPath();
    ctx.moveTo(-12.5 * s, 1 * s);
    ctx.quadraticCurveTo(0, 4.2 * s, 12.5 * s, 1 * s);
    ctx.stroke();

    // 3. Flickering teardrop flame (outer saffron-amber + inner cream core)
    const flameH = 14 * s * flicker;
    const flameW = 4.6 * s;
    const flameGrad = ctx.createLinearGradient(0, 1 * s, 0, -flameH);
    flameGrad.addColorStop(0, 'rgba(255, 138, 36, 0.92)');
    flameGrad.addColorStop(0.5, 'rgba(255, 206, 86, 0.96)');
    flameGrad.addColorStop(1, 'rgba(255, 248, 224, 0.98)');

    ctx.beginPath();
    ctx.moveTo(0, -flameH);
    ctx.bezierCurveTo(flameW, -flameH * 0.42, flameW * 0.95, 0.5 * s, 0, 1.6 * s);
    ctx.bezierCurveTo(-flameW * 0.95, 0.5 * s, -flameW, -flameH * 0.42, 0, -flameH);
    ctx.closePath();
    ctx.fillStyle = flameGrad;
    ctx.fill();

    // Bright inner flame core
    ctx.beginPath();
    ctx.moveTo(0, -flameH * 0.58);
    ctx.bezierCurveTo(flameW * 0.42, -flameH * 0.22, flameW * 0.4, 0.2 * s, 0, 0.9 * s);
    ctx.bezierCurveTo(-flameW * 0.4, 0.2 * s, -flameW * 0.42, -flameH * 0.22, 0, -flameH * 0.58);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 253, 242, 0.96)';
    ctx.fill();

    ctx.restore();
  }

  function initDustParticles() {
    if (!goldDustCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    goldDustCanvas.width = w * dpr;
    goldDustCanvas.height = h * dpr;
    goldDustCanvas.style.width = w + 'px';
    goldDustCanvas.style.height = h + 'px';

    const count = w < 640 ? 26 : 44;
    particles = Array.from({ length: count }, function () {
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.9 + Math.random() * 2.0,
        vy: 0.16 + Math.random() * 0.34,
        vx: (Math.random() - 0.5) * 0.18,
        alpha: 0.18 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.008 + Math.random() * 0.015
      };
    });

    // Soft drifting translucent petals
    const petalCount = w < 640 ? 6 : 8;
    petals = Array.from({ length: petalCount }, function () {
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        size: 5.5 + Math.random() * 4.5,
        vy: 0.2 + Math.random() * 0.24,
        vx: (Math.random() - 0.5) * 0.22,
        swayAmp: 0.2 + Math.random() * 0.3,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.008 + Math.random() * 0.01,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.012,
        alpha: 0.14 + Math.random() * 0.15,
        tone: Math.random() > 0.5 ? '184, 59, 84' : '212, 106, 126'
      };
    });

    // 10-12 glowing brass diyas idling gracefully along the outer margins
    const idleDiyaCount = w < 640 ? 10 : 12;
    diyas = Array.from({ length: idleDiyaCount }, function (_, idx) {
      return createIdleDiya(w, h, idx, idleDiyaCount);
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

    const speedBoost = isOpening ? 2.6 : 1;

    // 1. Delicate antique gold sparks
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

    // 2. Soft drifting translucent rose petals
    petals.forEach(function (pt) {
      pt.swayPhase += pt.swaySpeed;
      pt.y += pt.vy * speedBoost;
      pt.x += (pt.vx + Math.sin(pt.swayPhase) * pt.swayAmp) * speedBoost;
      pt.rot += pt.rotSpeed * speedBoost;

      if (pt.y > h + 20) {
        pt.y = -18;
        pt.x = Math.random() * w;
      }
      if (pt.x < -24) pt.x = w + 20;
      if (pt.x > w + 24) pt.x = -20;

      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rot);
      ctx.beginPath();
      ctx.moveTo(0, -pt.size);
      ctx.bezierCurveTo(pt.size * 0.85, -pt.size * 0.6, pt.size * 0.9, pt.size * 0.55, 0, pt.size);
      ctx.bezierCurveTo(-pt.size * 0.75, pt.size * 0.45, -pt.size * 0.7, -pt.size * 0.55, 0, -pt.size);
      ctx.closePath();

      const pGrad = ctx.createRadialGradient(0, -pt.size * 0.2, 0, 0, 0, pt.size * 1.2);
      pGrad.addColorStop(0, 'rgba(246, 214, 210, ' + (pt.alpha * 1.1) + ')');
      pGrad.addColorStop(0.55, 'rgba(' + pt.tone + ', ' + pt.alpha + ')');
      pGrad.addColorStop(1, 'rgba(110, 20, 42, ' + (pt.alpha * 0.45) + ')');
      ctx.fillStyle = pGrad;
      ctx.fill();
      ctx.restore();
    });

    // 3. Warm glowing brass diyas (idle edge hover + celebratory rising wave on open)
    diyas.forEach(function (d) {
      d.swayPhase += d.swaySpeed;
      d.flickerPhase += d.flickerSpeed;
      const diyaBoost = d.isBurst ? 1 : (isOpening ? 4.2 : 1);
      d.y -= d.vy * diyaBoost;
      d.x += Math.sin(d.swayPhase) * d.swayAmp;

      if (!d.isBurst && d.y < -36) {
        d.y = h + 32;
      }

      if (d.y > -48 && d.y < h + 60) {
        drawBrassDiya(ctx, d);
      }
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

    if (!prefersReducedMotion) {
      spawnOpeningDiyaBurst();
      startDustLoop();
    }

    const durationMs = prefersReducedMotion
      ? 100
      : (CONFIG.COVER_THEME === 'diagonal-split' ? 1350 : 1200);
    openingTimer = setTimeout(closeCoverNow, durationMs);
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
  // 5. LIVE COUNTDOWN TIMER (19 February 2027 • 8:15 AM IST)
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

  const day1Count = EVENTS.filter(function (ev) { return ev.dayGroup === 'day1'; }).length;
  const day2Count = EVENTS.filter(function (ev) { return ev.dayGroup === 'day2'; }).length;

  const FILTERS = [
    { key: 'all', label: 'All (' + EVENTS.length + ')' },
    { key: 'day1', label: '19 फ़रवरी • मंगल उत्सव (' + day1Count + ')' },
    { key: 'day2', label: '20 फ़रवरी • बारात एवं शुभ विवाह (' + day2Count + ')' }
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
          '<div class="event-media-frame">' +
            '<img src="' + ev.image + '" alt="' + ev.hindiTitle + ' — ' + ev.subtitle + '" class="event-media-img" loading="lazy" />' +
            '<div class="event-media-scrim" aria-hidden="true"></div>' +
            '<span class="absolute top-3.5 left-3.5 z-10 rounded-full bg-[#3A0A16]/90 border border-[#E6CB91]/60 px-3 py-1 font-hindi text-[11px] font-semibold text-[#F6E8C6] shadow-md backdrop-blur-sm">' + ev.tag + '</span>' +
            '<span class="event-time-pill font-hindi absolute bottom-3.5 right-3.5 z-10 rounded-full px-3.5 py-1 text-xs font-bold tracking-wide">' + ev.timeLabel + '</span>' +
          '</div>' +
          '<div class="p-6 flex-1 flex flex-col">' +
            '<h3 class="font-hindi-display text-2xl font-bold text-[#3A0A16] leading-snug">' + ev.hindiTitle + '</h3>' +
            '<p class="font-editorial italic text-lg font-semibold text-[#7E5B20]">' + ev.subtitle + '</p>' +
            '<div class="mt-3 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#5E1224]">' +
              '<span class="rounded-md border border-[#B08A42]/45 bg-[#F4EAD8] px-2.5 py-0.5">' + ev.dateLabel + '</span>' +
            '</div>' +
            '<p class="mt-3 font-hindi text-sm text-[#58343B] leading-relaxed">' + ev.desc + '</p>' +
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
            '<span class="block text-xs text-[#E6CB91]/80 mt-0.5">' + ev.subtitle + ' &bull; ' + ev.dateLabel + ' &bull; ' + ev.timeLabel + '</span>' +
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
        ghritpaan: selectedIds.indexOf('ghritpaan') !== -1 ? guestCount : 0,
        kalash: selectedIds.indexOf('kalash') !== -1 ? guestCount : 0,
        mayra: selectedIds.indexOf('mayra') !== -1 ? guestCount : 0,
        haldi: selectedIds.indexOf('haldi') !== -1 ? guestCount : 0,
        sangeet: selectedIds.indexOf('sangeet') !== -1 ? guestCount : 0,
        preetibhoj: selectedIds.indexOf('preetibhoj') !== -1 ? guestCount : 0,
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
