
const BACKGROUNDS = {
  intro: "", // behind the shooting target screen
  main: ""   // behind the portfolio
};


const CERTIFICATE_IMAGES = [
  "", // >>> CERTIFICATE 01 image
  "", // >>> CERTIFICATE 02 image
  "", // >>> CERTIFICATE 03 image
  ""  // >>> CERTIFICATE 04 image
];


const SOUNDS = {
  masterVolume: 0.8,
  gunshot:    { src: "", volume: 0.8 }, // every shot at the target
  kill:       { src: "", volume: 1.0 }, // the final shot that destroys it
  hover:      { src: "", volume: 0.4 }, // mouse over a button
  click:      { src: "", volume: 0.6 }, // any other button click
  tabSwitch:  { src: "", volume: 0.6 }, // sidebar / hobby tabs
  typing:     { src: "", volume: 0.3 }, // typewriter text (every 3rd letter)
  reveal:     { src: "", volume: 0.8 }, // when the portfolio appears
  modalOpen:  { src: "", volume: 0.6 }, // certificate preview opens
  modalClose: { src: "", volume: 0.6 }  // certificate preview closes
};


const TEXT_FX = {
  enabled: true,
  glitch: true,
  typewriter: true,
  scramble: true,
  stagger: true,
  floatingText: true,
  typeSpeedMs: 18,
  scrambleChars: "!<>-_\\/[]{}=+*^?#01ABCDEFXZ"
};

const PORTFOLIO_DATA = {
  // 1. PERSONAL INFORMATION
  personal: {
    firstName: "Mark",
    lastName: "Baguilet",
    fullName: "Mark Zjerneil L. Baguilet",
    age: "18 YEARS OLD",
    sex: "MALE",
    role: "SOON TO BE Animator, Character Designer & Game Developer",
    // ============ PROFILE PICTURE ============
    
    avatarUrl: "profile.jpeg",
    intro:
      "Creative Animator, Character Designer, and Game Developer passionate about crafting expressive 3D characters, dynamic combat mechanics, and immersive game-inspired interfaces.",
    contacts: [
      { label: "Email", value: "zjerneil@gmail.com" },
      { label: "Phone", value: "09979653880" },
      { label: "Instagram", value: "Zjerneil" }
    ]
  },

  // 2. HOBBIES (GUNDAM COLLECTING, GYM, GAMING)
  hobbies: {
    gundam: {
      // ============ GUNDAM PICTURE ============
     
      videoUrl: "./gundammm.mp4",
posterUrl: "c:\Users\Admin\Desktop\Website\gundammm.mp4",
      featuredKit: "Barbartos Wolf Technology and Bai qi Motor Nuclear",
      grade: "1/100",
      totalBuilt: "2 Kits",
      notes:
        "I always enjoy buying gundam models and enjoy building it"
    },
    gym: {
      split: "Push / Pull / Legs (5 Days/Week)",
      goal: "Strength, Conditioning & Hypertrophy",
      benchPR: "Pull up",
      squatPR: "Leg extension",
      deadliftPR: "Tricep pushdown",
      // ============ GYM VIDEO ============
    
      videoUrl: "./gym.mp4",
      posterUrl: "./assets/images/gym.svg",
      notes:
        "Stressed???? Just lift and be consistent.A bad workout is better than no workouts"
    },
    gaming: {
      ign: "RedComet_Solare",
      platform: "Action,Shooting,Survival and Simulation",
      favoriteTitles: "CODM,MLBB,TEKKEN,MUDRUNNER",
      // ============ GAMING VIDEO ============
   
      videoUrl: "./gaming.mp4",
      posterUrl: "./assets/images/gaming.svg",
      notes:
        "Play to enjoy not always to win"
    }
  }

};


function on(id, evt, fn) { const el = document.getElementById(id); if (el) el.addEventListener(evt, fn); }
function setText(id, value) { const el = document.getElementById(id); if (el) el.textContent = value; }

/* ---- Error banner: if you break something while editing, this shows what and where ---- */
window.addEventListener('error', (e) => {
  if (!e.message || e.message === 'Script error.') return;
  let box = document.getElementById('error-banner');
  if (!box) {
    box = document.createElement('div');
    box.id = 'error-banner';
    box.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:99999;background:#7f1d1d;color:#fff;font:12px monospace;padding:8px 12px;white-space:pre-wrap;';
    document.body.appendChild(box);
  }
  box.textContent = 'SCRIPT ERROR: ' + e.message + '  (script.js line ' + e.lineno + ')';
});

const shootingIntro = document.getElementById('shooting-intro');
const mainHud = document.getElementById('main-hud');
const targetArena = document.getElementById('target-arena');
const targetSvg = document.getElementById('shooting-target');
const targetWrapper = document.getElementById('target-wrapper');
const bulletHolesGroup = document.getElementById('bullet-holes');
const hitmarkerX = document.getElementById('hitmarker-x');
const muzzleFlash = document.getElementById('muzzle-flash');
const targetHpBar = document.getElementById('target-hp-bar');
const targetHpText = document.getElementById('target-hp-text');
const lockStatus = document.getElementById('lock-status');

let targetHP = 100;
let isUnlocked = false;
let targetTime = 0;
let recoilOffsetX = 0;
let recoilOffsetY = 0;
let sfxEnabled = true;
let audioCtx = null;

function playGunshotSFX(isKill = false) {
  if (!sfxEnabled) return;
  const sfxKey = isKill ? 'kill' : 'gunshot';
  if (SOUNDS[sfxKey] && SOUNDS[sfxKey].src) { playSound(sfxKey); return; }
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const now = audioCtx.currentTime;

    // Short filtered noise burst for gunshot punch
    const bufferSize = Math.floor(audioCtx.sampleRate * (isKill ? 0.24 : 0.12));
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }

    const whiteNoise = audioCtx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(isKill ? 950 : 1400, now);
    filter.Q.setValueAtTime(1.2, now);

    const gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(isKill ? 0.35 : 0.22, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + (isKill ? 0.24 : 0.12));

    whiteNoise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    whiteNoise.start(now);
    whiteNoise.stop(now + (isKill ? 0.24 : 0.12));

    // Low-end thump / hit confirmation tone
    const osc = audioCtx.createOscillator();
    const oscGain = audioCtx.createGain();
    osc.type = isKill ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(isKill ? 190 : 140, now);
    osc.frequency.exponentialRampToValueAtTime(isKill ? 55 : 42, now + (isKill ? 0.28 : 0.11));

    oscGain.gain.setValueAtTime(isKill ? 0.22 : 0.14, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + (isKill ? 0.28 : 0.11));

    osc.connect(oscGain);
    oscGain.connect(audioCtx.destination);

    osc.start(now);
    osc.stop(now + (isKill ? 0.28 : 0.11));
  } catch (err) {
    console.warn('Audio playback skipped:', err);
  }
}

setTimeout(() => {
  lockStatus.textContent = 'MOVING // WEAPON HOT';
  lockStatus.classList.replace('text-red-400', 'text-emerald-400');
}, 500);

// Smooth tactical figure-8 / strafe patrol movement loop for the shooting target
function animateMovingTarget() {
  if (!isUnlocked && !shootingIntro.classList.contains('hidden')) {
    targetTime += 0.024;

    const arenaRect = targetArena.getBoundingClientRect();
    const targetRect = targetWrapper.getBoundingClientRect();
    const maxRangeX = Math.max(40, (arenaRect.width - targetRect.width) * 0.44);
    const maxRangeY = Math.max(16, (arenaRect.height - targetRect.height) * 0.38);

    // Smooth figure-8 patrol trajectory
    const patrolX = Math.sin(targetTime) * maxRangeX;
    const patrolY = Math.sin(targetTime * 2) * maxRangeY;

    // Dampen reactive hit recoil smoothly
    recoilOffsetX *= 0.82;
    recoilOffsetY *= 0.82;

    const tiltDeg = Math.cos(targetTime) * 4;
    targetWrapper.style.transform = `translate3d(${(patrolX + recoilOffsetX).toFixed(1)}px, ${(patrolY + recoilOffsetY).toFixed(1)}px, 0) rotate(${tiltDeg.toFixed(2)}deg)`;
  }
  requestAnimationFrame(animateMovingTarget);
}
requestAnimationFrame(animateMovingTarget);

function revealPortfolio() {
  mainHud.classList.remove('hidden');
  requestAnimationFrame(() => {
    mainHud.classList.remove('opacity-0');
    playSound('reveal');
    if (typeof onPortfolioRevealed === 'function') onPortfolioRevealed();
  });
}

function unlockPortfolioHUD() {
  if (isUnlocked) return;
  isUnlocked = true;
  targetWrapper.classList.add('target-destroyed');

  setTimeout(() => {
    shootingIntro.classList.add('opacity-0');
    setTimeout(() => {
      shootingIntro.classList.add('hidden');
      revealPortfolio();
    }, 450);
  }, 400);
}

targetSvg.addEventListener('click', (e) => {
  if (isUnlocked) return;

  const rect = targetSvg.getBoundingClientRect();
  const scaleX = 300 / rect.width;
  const scaleY = 300 / rect.height;
  const svgX = (e.clientX - rect.left) * scaleX;
  const svgY = (e.clientY - rect.top) * scaleY;

  const dist = Math.hypot(svgX - 150, svgY - 150);
  const damage = dist < 35 ? 100 : 50;
  targetHP = Math.max(0, targetHP - damage);

  // Apply subtle reactive knockback on hit
  recoilOffsetX = (Math.random() - 0.5) * 28;
  recoilOffsetY = (Math.random() - 0.5) * 20;

  muzzleFlash.style.opacity = '1';
  hitmarkerX.style.opacity = '1';
  setTimeout(() => {
    muzzleFlash.style.opacity = '0';
    hitmarkerX.style.opacity = '0';
  }, 130);

  const hole = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  hole.innerHTML = `
    <circle cx="${svgX}" cy="${svgY}" r="7.5" fill="#ff2a2a" opacity="0.65" />
    <circle cx="${svgX}" cy="${svgY}" r="4.5" fill="#050507" stroke="#fca5a5" stroke-width="1" />
  `;
  bulletHolesGroup.appendChild(hole);

  targetHpBar.style.width = `${targetHP}%`;
  targetHpText.textContent = `${targetHP}%`;

  const isKill = targetHP === 0;
  if (typeof spawnFloatText === 'function') {
    const crit = dist < 35;
    spawnFloatText(e.clientX, e.clientY - 20, isKill ? 'GALING MO' : (crit ? 'HEADSHOT -' + damage : '-' + damage), isKill ? '#ffffff' : (crit ? '#fde047' : '#ff2a2a'));
  }
  playGunshotSFX(isKill);

  if (isKill) {
    unlockPortfolioHUD();
  }
});

on('skip-intro-btn', 'click', () => {
  unlockPortfolioHUD();
});

on('toggle-sfx-btn', 'click', () => {
  sfxEnabled = !sfxEnabled;
  setText('sfx-state', sfxEnabled ? 'ENABLED' : 'MUTED');
});


(function () {
  const cur = document.getElementById('tactical-cursor');
  if (window.matchMedia('(pointer: coarse)').matches) return;
  let x = 0, y = 0, rx = 0, ry = 0, shown = false;

  window.addEventListener('mousemove', (e) => {
    x = e.clientX; y = e.clientY;
    if (!shown) { rx = x; ry = y; shown = true; cur.classList.add('visible'); }
    const t = e.target.closest && e.target.closest('button, a, #shooting-target, .cert-img, [data-section], [data-hobby]');
    cur.classList.toggle('hovering', !!t);
  });
  document.addEventListener('mouseleave', () => cur.classList.remove('visible'));
  document.addEventListener('mouseenter', () => { if (shown) cur.classList.add('visible'); });
  window.addEventListener('mousedown', (e) => {
    cur.classList.add('firing');
    const r = document.createElement('div');
    r.className = 'click-ripple';
    r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px';
    document.body.appendChild(r);
    setTimeout(() => r.remove(), 480);
  });
  window.addEventListener('mouseup', () => cur.classList.remove('firing'));

  (function loop() {
    rx += (x - rx) * 0.35; ry += (y - ry) * 0.35;   // slight smooth lag
    cur.style.left = rx + 'px'; cur.style.top = ry + 'px';
    requestAnimationFrame(loop);
  })();

  // Backgrounds
  if (typeof BACKGROUNDS !== 'undefined') {
    if (BACKGROUNDS.intro) document.getElementById('shooting-intro').style.backgroundImage = `url("${BACKGROUNDS.intro}")`;
    if (BACKGROUNDS.main) document.getElementById('main-hud').style.backgroundImage = `url("${BACKGROUNDS.main}")`;
  }
})();
// Backgrounds also apply on touch devices
if (typeof BACKGROUNDS !== 'undefined') {
  if (BACKGROUNDS.intro) document.getElementById('shooting-intro').style.backgroundImage = `url("${BACKGROUNDS.intro}")`;
  if (BACKGROUNDS.main) document.getElementById('main-hud').style.backgroundImage = `url("${BACKGROUNDS.main}")`;
}


const navButtons = document.querySelectorAll('.nav-btn');
const contentSections = document.querySelectorAll('.content-section');

navButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.section;
    navButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');

    contentSections.forEach((sec) => {
      sec.classList.toggle('hidden', sec.id !== `section-${target}`);
    });
  });
});

const hobbyTabs = document.querySelectorAll('.hobby-tab');
const hobbyPanels = document.querySelectorAll('.hobby-panel');

hobbyTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    const target = tab.dataset.hobby;
    hobbyTabs.forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');

    hobbyPanels.forEach((panel) => {
      panel.classList.toggle('hidden', panel.id !== `hobby-${target}`);
    });
  });
});


(function () {
  let current = null;

  // size/position of the expanded picture (centered, up to 90% x 88% of the screen)
  function targetBox(img, fallbackRatio) {
    const ratio = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : fallbackRatio;
    let w = window.innerWidth * 0.9;
    let h = w / ratio;
    const maxH = window.innerHeight * 0.88;
    if (h > maxH) { h = maxH; w = h * ratio; }
    return { left: (window.innerWidth - w) / 2, top: (window.innerHeight - h) / 2, width: w, height: h };
  }
  function setBox(el, b) {
    el.style.left = b.left + 'px'; el.style.top = b.top + 'px';
    el.style.width = b.width + 'px'; el.style.height = b.height + 'px';
  }

  function expand(img) {
    if (current) return;
    const r = img.getBoundingClientRect();
    const back = document.createElement('div');
    back.className = 'cert-backdrop';
    const big = document.createElement('img');
    big.className = 'cert-expanded';
    big.src = img.currentSrc || img.getAttribute('src');
    big.alt = img.alt || '';
    setBox(big, { left: r.left, top: r.top, width: r.width, height: r.height });
    document.body.append(back, big);
    img.style.visibility = 'hidden';
    current = { img, big, back, ratio: r.width / r.height };

    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!current) return;
      back.classList.add('show');
      setBox(big, targetBox(img, current.ratio));
    }));
    playSound('modalOpen');
  }

  function shrink() {
    if (!current) return;
    const { img, big, back } = current;
    current = null;
    const r = img.getBoundingClientRect();
    back.classList.remove('show');
    setBox(big, { left: r.left, top: r.top, width: r.width, height: r.height });
    playSound('modalClose');
    setTimeout(() => { big.remove(); back.remove(); img.style.visibility = ''; }, 450);
  }

  // click the picture (or the "click image to expand" line) of any certificate card
  document.addEventListener('click', (e) => {
    if (current) { shrink(); return; }
    const card = e.target.closest && e.target.closest('.cert-card');
    if (!card) return;
    const img = card.querySelector('.cert-img');
    if (!img || img.style.display === 'none') return;
    if (img.parentElement.contains(e.target) || e.target.closest('.cert-hint')) expand(img);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') shrink(); });
  window.addEventListener('resize', () => {
    if (current) setBox(current.big, targetBox(current.img, current.ratio));
  });
})();

function renderPortfolioFromConfig() {
  const { personal, hobbies } = PORTFOLIO_DATA;

  // Header & Personal Info
  const headerCallsign = document.getElementById('header-callsign');
  if (headerCallsign) {
    headerCallsign.innerHTML = `${personal.firstName} <span class="text-red-500">${personal.lastName}</span>`;
  }
  const headerSubtitle = document.getElementById('header-subtitle');
  if (headerSubtitle) {
    headerSubtitle.textContent = personal.role.toUpperCase();
  }

  const avatarEl = document.getElementById('display-avatar');
  if (avatarEl) {
    avatarEl.src = personal.avatarUrl;
    avatarEl.onerror = () => {
      avatarEl.src = './assets/images/profile.svg';
    };
  }

  setText('display-role-badge', personal.role.toUpperCase());
  setText('display-name', personal.fullName);
  setText('display-age', personal.age);
  setText('display-sex', personal.sex);
  setText('display-role', personal.role);
  setText('display-intro', personal.intro);

  const contactsContainer = document.getElementById('display-contacts');
  if (contactsContainer) {
    contactsContainer.innerHTML = (personal.contacts || [])
      .map(
        (c) => `
      <div class="bg-zinc-900/90 border border-red-900/40 rounded-lg p-3">
        <div class="font-mono-tech text-[10px] text-red-400 uppercase">${c.label}</div>
        <div class="text-sm font-semibold text-zinc-100 mt-0.5 break-all">${c.value}</div>
      </div>
    `
      )
      .join('');
  }

  // Hobbies: Gundam
  setText('display-gundam-kit', hobbies.gundam.featuredKit);
  setText('display-gundam-grade', hobbies.gundam.grade);
  setText('display-gundam-count', hobbies.gundam.totalBuilt);
  setText('display-gundam-notes', hobbies.gundam.notes);

  // Hobbies: Gym
  setText('display-gym-split', hobbies.gym.split);
  setText('display-gym-goal', hobbies.gym.goal);
  setText('display-gym-bench', hobbies.gym.benchPR);
  setText('display-gym-squat', hobbies.gym.squatPR);
  setText('display-gym-deadlift', hobbies.gym.deadliftPR);
  setText('display-gym-notes', hobbies.gym.notes);

  setupVideoSlot('display-gym-video', hobbies.gym.videoUrl, hobbies.gym.posterUrl);

  // Hobbies: Gaming
  setText('display-gaming-ign', hobbies.gaming.ign);
  setText('display-gaming-platform', hobbies.gaming.platform);
  setText('display-gaming-titles', hobbies.gaming.favoriteTitles);
  setText('display-gaming-notes', hobbies.gaming.notes);

  setupVideoSlot('display-gaming-video', hobbies.gaming.videoUrl, hobbies.gaming.posterUrl);

  // Certificates are written directly in index.html (see the CERTIFICATES section there).
}


const SYNTH = {
  hover:      { f: [900, 1200], d: 0.05, t: 'square',   v: 0.04 },
  click:      { f: [500, 250],  d: 0.08, t: 'square',   v: 0.08 },
  tabSwitch:  { f: [300, 700],  d: 0.14, t: 'sawtooth', v: 0.06 },
  typing:     { f: [1800, 1500], d: 0.025, t: 'square', v: 0.03 },
  reveal:     { f: [400, 900],  d: 0.35, t: 'triangle', v: 0.10 },
  modalOpen:  { f: [400, 800],  d: 0.12, t: 'triangle', v: 0.08 },
  modalClose: { f: [800, 400],  d: 0.12, t: 'triangle', v: 0.08 }
};

function playSound(name) {
  if (!sfxEnabled) return;
  const cfg = SOUNDS[name];
  if (!cfg) return;
  const master = SOUNDS.masterVolume == null ? 1 : SOUNDS.masterVolume;
  const vol = Math.max(0, Math.min(1, (cfg.volume == null ? 1 : cfg.volume) * master));
  if (cfg.src) {
    try {
      const a = new Audio(cfg.src);
      a.volume = vol;
      a.play().catch(() => {});
    } catch (err) { /* ignore */ }
    return;
  }
  const p = SYNTH[name];
  if (!p) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = p.t;
    osc.frequency.setValueAtTime(p.f[0], now);
    osc.frequency.exponentialRampToValueAtTime(p.f[1], now + p.d);
    g.gain.setValueAtTime(p.v * vol * 1.6, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + p.d);
    osc.connect(g); g.connect(audioCtx.destination);
    osc.start(now); osc.stop(now + p.d + 0.02);
  } catch (err) { /* ignore */ }
}

// Sounds for buttons: hover, tab switch, certificate modal, generic click
(function () {
  let lastHover = null;
  document.addEventListener('mouseover', (e) => {
    const b = e.target.closest && e.target.closest('button');
    if (b && b !== lastHover) { lastHover = b; playSound('hover'); }
    else if (!b) lastHover = null;
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('button');
    if (!b) return;
    if (b.id === 'toggle-sfx-btn') return;
    if (b.matches('[data-section], [data-hobby]')) playSound('tabSwitch');
    else if (b.matches('.inspect-cert-btn')) playSound('modalOpen');
    else if (b.id === 'close-modal-btn') playSound('modalClose');
    else playSound('click');
  });
})();


const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function fxOn() { return TEXT_FX.enabled && !reducedMotion; }

// Heading/menu text decodes from random characters (keeps inner <span> colors)
function scrambleNode(el, ms) {
  if (!el || !fxOn() || !TEXT_FX.scramble) return;
  ms = ms || 700;
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT)
  });
  const nodes = [];
  let n;
  while ((n = walker.nextNode())) {
    if (n._final === undefined) n._final = n.nodeValue;
    nodes.push(n);
  }
  const total = nodes.reduce((a, x) => a + x._final.length, 0);
  const token = (el._fxTok = (el._fxTok || 0) + 1);
  const start = performance.now();
  const chars = TEXT_FX.scrambleChars;
  (function step() {
    if (el._fxTok !== token) return;
    const p = Math.min(1, (performance.now() - start) / ms);
    const reveal = Math.floor(p * total);
    let idx = 0;
    nodes.forEach((node) => {
      let out = '';
      for (const ch of node._final) {
        out += (idx < reveal || /\s/.test(ch)) ? ch : chars[(Math.random() * chars.length) | 0];
        idx++;
      }
      node.nodeValue = out;
    });
    if (p < 1) requestAnimationFrame(step);
    else nodes.forEach((node) => { node.nodeValue = node._final; });
  })();
}

// Types a paragraph out letter by letter without shifting the layout
function typeText(el) {
  if (!el || !fxOn() || !TEXT_FX.typewriter) return;
  const full = el._full !== undefined ? el._full : (el._full = el.textContent);
  const token = (el._tt = (el._tt || 0) + 1);
  const a = document.createElement('span');
  const b = document.createElement('span');
  b.style.opacity = '0';
  el.replaceChildren(a, b);
  el.classList.add('type-caret');
  let i = 0;
  (function tick() {
    if (el._tt !== token) return;
    i += 1;
    a.textContent = full.slice(0, i);
    b.textContent = full.slice(i);
    if (i % 3 === 0) playSound('typing');
    if (i < full.length) setTimeout(tick, TEXT_FX.typeSpeedMs);
    else { el.classList.remove('type-caret'); el.textContent = full; }
  })();
}

// Cards fade/slide in one after another
function staggerIn(sec) {
  if (!fxOn() || !TEXT_FX.stagger || !sec) return;
  sec.querySelectorAll('.bg-zinc-950\\/80, .bg-zinc-900\\/90').forEach((c, i) => {
    c.classList.remove('fx-in');
    void c.offsetWidth;
    c.style.animationDelay = (i * 70) + 'ms';
    c.classList.add('fx-in');
  });
}

// Runs all effects for whatever section / tab is now visible
function playSectionFX(sec) {
  if (!fxOn() || !sec) return;
  sec.querySelectorAll('h2').forEach((h) => { if (h.offsetParent !== null) scrambleNode(h, 700); });
  staggerIn(sec);
  sec.querySelectorAll('[data-type]').forEach((el) => { if (el.offsetParent !== null) typeText(el); });
}

// Floating combat text at the click point
function spawnFloatText(x, y, text, color) {
  if (!fxOn() || !TEXT_FX.floatingText) return;
  const el = document.createElement('div');
  el.className = 'float-text';
  el.textContent = text;
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  el.style.color = color || '#ff2a2a';
  el.style.fontSize = (text.length > 8 ? 18 : 22) + 'px';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1000);
}

function onPortfolioRevealed() {
  playSectionFX(document.getElementById('section-personal'));
}

window.addEventListener('DOMContentLoaded', () => {
  // glitch titles
  if (fxOn() && TEXT_FX.glitch) {
    const intro = document.querySelector('#shooting-intro h1');
    const callsign = document.getElementById('header-callsign');
    [intro, callsign].forEach((el) => {
      if (!el) return;
      el.classList.add('glitch');
      el.dataset.text = el.textContent.replace(/\s+/g, ' ').trim();
    });
  }
  // flickering ONLINE badge
  document.querySelectorAll('header span').forEach((sp) => {
    if (sp.textContent.trim() === 'ONLINE') sp.classList.add('fx-flicker');
  });
  // paragraphs that type themselves
  ['display-intro', 'display-gundam-notes', 'display-gym-notes', 'display-gaming-notes']
    .forEach((id) => { const el = document.getElementById(id); if (el) el.setAttribute('data-type', ''); });
  // intro screen prompt line types out on load
  typeText(document.querySelector('#shooting-intro p'));
  // menu labels scramble on hover
  document.querySelectorAll('.nav-btn, .hobby-tab').forEach((btn) => {
    const label = btn.querySelector('.font-orbitron') || btn;
    btn.addEventListener('mouseenter', () => scrambleNode(label, 350));
  });
  // section / hobby tab switching
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => setTimeout(() => playSectionFX(document.getElementById('section-' + btn.dataset.section)), 0));
  });
  document.querySelectorAll('.hobby-tab').forEach((tab) => {
    tab.addEventListener('click', () => setTimeout(() => playSectionFX(document.getElementById('hobby-' + tab.dataset.hobby)), 0));
  });
});

// Loads a video into a slot; shows a "VIDEO NOT FOUND" label if the file is missing
function setupVideoSlot(id, videoUrl, posterUrl) {
  const video = document.getElementById(id);
  if (!video) return;
  if (posterUrl) video.poster = posterUrl;
  const label = document.createElement('div');
  label.className = 'video-missing';
  label.style.display = 'none';
  label.innerHTML = '<strong>VIDEO SLOT</strong><span>Put your file at:<br>' + videoUrl + '</span>';
  video.parentElement.appendChild(label);
  video.addEventListener('error', () => { label.style.display = 'flex'; });
  video.addEventListener('loadeddata', () => { label.style.display = 'none'; });
  video.src = videoUrl;
}

// Pause videos when you leave a tab / section
document.addEventListener('click', (e) => {
  if (e.target.closest && e.target.closest('[data-section], [data-hobby]')) {
    document.querySelectorAll('video').forEach((v) => v.pause());
  }
});

// Initialize content on load
window.addEventListener('DOMContentLoaded', () => {
  renderPortfolioFromConfig();
});


// ===== Apply CERTIFICATE_IMAGES to the certificate cards =====
document.querySelectorAll('.cert-img').forEach((img, i) => {
  if (CERTIFICATE_IMAGES[i]) img.setAttribute('src', CERTIFICATE_IMAGES[i]);
});

// ===== Certificate image check: shows the exact path if an image can't be loaded =====
function markCertImageMissing(img) {
  const box = img.parentElement;
  if (!box || box.querySelector('.video-missing')) return;
  img.style.display = 'none';
  box.style.position = 'relative';
  const label = document.createElement('div');
  label.className = 'video-missing';
  label.innerHTML = '<strong>IMAGE NOT FOUND</strong><span>Looking for:<br>' + img.getAttribute('src') + '<br>Check the file name, extension and folder.</span>';
  box.appendChild(label);
}
document.addEventListener('error', (e) => {
  if (e.target instanceof HTMLImageElement && (e.target.classList.contains('cert-img') || e.target.classList.contains('slot-img'))) markCertImageMissing(e.target);
}, true);
document.querySelectorAll('.cert-img, .slot-img').forEach((img) => {
  if (img.complete && img.naturalWidth === 0) markCertImageMissing(img); // failed before this script ran
});


// ===== Make sure style.css is the latest version (an old one breaks the zoom effects) =====
if (!getComputedStyle(document.documentElement).getPropertyValue('--fx-css').trim()) {
  const b = document.createElement('div');
  b.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99999;background:#7f1d1d;color:#fff;font:12px monospace;padding:8px 12px;';
  b.textContent = 'style.css is out of date: replace it with the latest style.css (zoom effects need it).';
  document.body.appendChild(b);
}
