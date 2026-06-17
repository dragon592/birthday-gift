/* global confetti */

const LETTER_TEXT = `Любимая мама ❤️

С Днём Рождения!

Сегодня особенный день, и мы хотим сказать тебе самые важные слова.

Прежде всего — спасибо. Спасибо за твою бесконечную любовь, заботу и поддержку. Спасибо за каждый день, который ты посвящаешь нашей семье. Спасибо за твое доброе сердце, за терпение, за силы, которые ты вкладываешь в нас, даже когда самой бывает нелегко.

Ты всегда была и остаешься человеком, который согревает наш дом своим теплом. Благодаря тебе мы знаем, что такое настоящая любовь, поддержка и семейное счастье. Ты научила нас быть добрыми, честными и никогда не сдаваться перед трудностями.

Мы понимаем, сколько всего ты сделала для нас за эти годы. Сколько переживала, сколько помогала, сколько раз ставила наше счастье выше своего. И мы хотим, чтобы ты знала: мы очень ценим каждое мгновение, которое ты подарила нам.

Мама, ты — самый дорогой человек в нашей жизни. Никакие слова не смогут полностью передать, насколько сильно мы тебя любим и как сильно благодарны тебе за всё.

В этот день мы желаем тебе крепкого здоровья, счастья, душевного спокойствия и исполнения всех желаний. Пусть рядом всегда будут люди, которые любят тебя так же сильно, как любишь нас ты. Пусть каждый день приносит радость, улыбки, хорошие новости и много счастливых моментов.

Мы хотим, чтобы ты чаще отдыхала, меньше переживала и всегда помнила, что для нас нет человека дороже и важнее тебя.

Спасибо тебе за жизнь.
Спасибо за любовь.
Спасибо за заботу.
Спасибо за всё, что ты для нас делаешь.

Мы очень тебя любим и всегда будем рядом.

С любовью,

Твои дети —
Айзере и Муратбек ❤️`;

const GALLERY_IMAGES = [
  { src: "photos/photo1.jpg", label: "Теплый момент 1" },
  { src: "photos/photo2.jpg", label: "Теплый момент 2" },
  { src: "photos/photo3.jpg", label: "Теплый момент 3" },
  { src: "photos/photo4.jpg", label: "Теплый момент 4" },
  { src: "photos/photo5.jpg", label: "Теплый момент 5" },
  { src: "photos/photo6.jpg", label: "Теплый момент 6" }
];

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

const body = document.body;
const sceneNames = ["intro", "cake", "gift", "letter", "gallery", "final"];
const scenes = new Map(sceneNames.map((name) => [name, document.querySelector(`.scene--${name}`)]));

const openGiftBtn = document.getElementById("openGiftBtn");
const soundToggle = document.getElementById("soundToggle");
const micStatusChip = document.getElementById("micStatusChip");
const micStatusText = document.getElementById("micStatusText");
const manualBlowBtn = document.getElementById("manualBlowBtn");
const birthdayMessage = document.getElementById("birthdayMessage");
const wishMessage = document.getElementById("wishMessage");
const openLetterMessage = document.getElementById("openLetterMessage");
const envelopeStage = document.getElementById("envelopeStage");
const envelopeButton = document.getElementById("envelopeButton");
const letterText = document.getElementById("letterText");
const galleryTrack = document.getElementById("galleryTrack");
const galleryDots = document.getElementById("galleryDots");
const galleryPrev = document.getElementById("galleryPrev");
const galleryNext = document.getElementById("galleryNext");
const toFinalBtn = document.getElementById("toFinalBtn");
const galleryFrame = document.getElementById("galleryFrame");
const heartButton = document.getElementById("heartButton");
const finalLines = document.getElementById("finalLines");
const particleField = document.getElementById("particleField");
const starField = document.getElementById("starField");
const floatingHearts = document.getElementById("floatingHearts");
const fireworksCanvas = document.getElementById("fireworksCanvas");
const confettiCanvas = document.getElementById("confettiCanvas");
const toast = document.getElementById("toast");

const fireworksCtx = fireworksCanvas.getContext("2d");
const confettiCtx = confettiCanvas.getContext("2d");

const state = {
  scene: "intro",
  soundEnabled: true,
  musicStarted: false,
  envelopeOpen: false,
  microphoneReady: false,
  microphoneDenied: false,
  microphoneListening: false,
  blowScore: 0,
  cakeComplete: false,
  galleryIndex: 0,
  galleryTimer: null,
  finalAutoTimer: null,
  typingDone: false,
  finalCelebrationDone: false,
  parallaxRaf: 0,
  targetPX: 0,
  targetPY: 0,
  currentPX: 0,
  currentPY: 0,
  sequenceToken: 0,
  fireworksTimer: null,
  fireworkParticles: [],
  confettiParticles: [],
  confettiAnimation: 0,
  activeMicStream: null,
  audioContext: null,
  analyser: null,
  analyserData: null,
  confetti: null
};

let backgroundMusic;

function $(selector, root = document) {
  return root.querySelector(selector);
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function delay(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function safeStorageGet(key) {
  try {
    return window.localStorage.getItem(key);
  } catch (error) {
    return null;
  }
}

function safeStorageSet(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch (error) {
    // Ignore storage errors in strict privacy modes.
  }
}

function ensureBackgroundMusic() {
  if (!backgroundMusic) {
    backgroundMusic = new Audio("audio/birthday.mp3");
    backgroundMusic.loop = true;
    backgroundMusic.preload = "auto";
    backgroundMusic.volume = 0.32;
  }
  return backgroundMusic;
}

async function ensureMusicPlaying() {
  if (!state.soundEnabled) {
    return;
  }

  const audio = ensureBackgroundMusic();
  if (!audio.paused && state.musicStarted) {
    return;
  }

  try {
    await audio.play();
    state.musicStarted = true;
  } catch (error) {
    console.warn("Background music playback was blocked:", error);
  }
}

function setSoundToggleLabel() {
  soundToggle.textContent = state.soundEnabled ? "Музыка: вкл" : "Музыка: выкл";
  soundToggle.setAttribute("aria-pressed", String(state.soundEnabled));
}

function toggleSound(forceValue) {
  state.soundEnabled = typeof forceValue === "boolean" ? forceValue : !state.soundEnabled;
  setSoundToggleLabel();
  safeStorageSet("hb-mom-sound-enabled", String(state.soundEnabled));

  const audio = ensureBackgroundMusic();
  if (!state.soundEnabled) {
    audio.pause();
    return;
  }

  ensureMusicPlaying();
}

function showToast(message) {
  toast.innerHTML = "";
  const bubble = document.createElement("div");
  bubble.className = "toast__bubble";
  bubble.textContent = message;
  toast.appendChild(bubble);

  window.setTimeout(() => {
    bubble.remove();
  }, 2800);
}

function updateMicroStatus(text) {
  micStatusChip.textContent = text;
  micStatusText.textContent = text;
}

function createAmbientNodes() {
  const starCount = window.innerWidth < 500 ? 20 : 32;
  const particleCount = window.innerWidth < 500 ? 10 : 16;

  for (let i = 0; i < starCount; i += 1) {
    const star = document.createElement("span");
    star.className = "star";
    star.style.setProperty("--x", `${Math.random() * 100}%`);
    star.style.setProperty("--y", `${Math.random() * 100}%`);
    star.style.setProperty("--size", `${1 + Math.random() * 2.8}px`);
    star.style.setProperty("--duration", `${2.2 + Math.random() * 3.6}s`);
    star.style.setProperty("--delay", `${Math.random() * 3.5}s`);
    starField.appendChild(star);
  }

  for (let i = 0; i < particleCount; i += 1) {
    const particle = document.createElement("span");
    particle.className = "particle";
    particle.style.setProperty("--x", `${Math.random() * 100}%`);
    particle.style.setProperty("--y", `${Math.random() * 100}%`);
    particle.style.setProperty("--size", `${2 + Math.random() * 4}px`);
    particle.style.setProperty("--duration", `${12 + Math.random() * 16}s`);
    particle.style.setProperty("--delay", `${Math.random() * 8}s`);
    particleField.appendChild(particle);
  }
}

function setupParallax() {
  const update = () => {
    const nextX = state.currentPX + (state.targetPX - state.currentPX) * 0.08;
    const nextY = state.currentPY + (state.targetPY - state.currentPY) * 0.08;

    state.currentPX = nextX;
    state.currentPY = nextY;

    document.documentElement.style.setProperty("--px", `${nextX.toFixed(2)}px`);
    document.documentElement.style.setProperty("--py", `${nextY.toFixed(2)}px`);

    if (Math.abs(state.targetPX - nextX) > 0.02 || Math.abs(state.targetPY - nextY) > 0.02) {
      state.parallaxRaf = window.requestAnimationFrame(update);
    } else {
      state.parallaxRaf = 0;
    }
  };

  window.addEventListener("pointermove", (event) => {
    if (isCoarsePointer) {
      return;
    }

    const x = (event.clientX / window.innerWidth - 0.5) * 18;
    const y = (event.clientY / window.innerHeight - 0.5) * 18;
    state.targetPX = x;
    state.targetPY = y;

    if (!state.parallaxRaf) {
      state.parallaxRaf = window.requestAnimationFrame(update);
    }
  }, { passive: true });
}

function resizeCanvas(canvas, context) {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function resizeFxCanvases() {
  resizeCanvas(fireworksCanvas, fireworksCtx);
  resizeCanvas(confettiCanvas, confettiCtx);
}

function initConfetti() {
  if (window.confetti && typeof window.confetti.create === "function") {
    state.confetti = window.confetti.create(confettiCanvas, {
      resize: true,
      useWorker: true
    });
  } else {
    state.confetti = launchLocalConfettiBurst;
    ensureConfettiLoop();
  }
}

function burstConfetti({ originX = 0.5, originY = 0.45, spread = 75, count = 110, scalar = 1 }) {
  if (!state.confetti) {
    return;
  }

  const bursts = prefersReducedMotion ? 1 : 3;
  for (let i = 0; i < bursts; i += 1) {
    state.confetti({
      particleCount: Math.round(count * (0.55 + i * 0.2)),
      spread: spread + i * 10,
      origin: { x: originX, y: originY },
      startVelocity: 28 + i * 4,
      gravity: 0.9,
      scalar,
      ticks: 240,
      drift: (Math.random() - 0.5) * 0.2,
      colors: ["#fffdf7", "#f5d89f", "#f0b9c3", "#dca46b", "#fff1dc"]
    });
  }
}

function launchLocalConfettiBurst(options = {}) {
  const particleCount = options.particleCount || 120;
  const originX = (options.origin && options.origin.x ? options.origin.x : 0.5) * window.innerWidth;
  const originY = (options.origin && options.origin.y ? options.origin.y : 0.45) * window.innerHeight;
  const palette = options.colors || ["#fffdf7", "#f5d89f", "#f0b9c3", "#dca46b", "#fff1dc"];

  for (let i = 0; i < particleCount; i += 1) {
    const angle = ((Math.PI * 2) * i) / particleCount + (Math.random() - 0.5) * (options.spread || 75) * 0.01;
    const velocity = (options.startVelocity || 28) * (0.35 + Math.random() * 0.95);
    state.confettiParticles.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * velocity * 0.65 + (Math.random() - 0.5) * 2.3,
      vy: Math.sin(angle) * velocity * 0.65 - (Math.random() * 2.2),
      size: 3 + Math.random() * 5 * (options.scalar || 1),
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.18,
      life: 1,
      decay: 0.012 + Math.random() * 0.01,
      color: palette[i % palette.length]
    });
  }

  ensureConfettiLoop();
}

function drawConfettiLoop() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  confettiCtx.clearRect(0, 0, width, height);

  for (let i = state.confettiParticles.length - 1; i >= 0; i -= 1) {
    const particle = state.confettiParticles[i];
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vy += 0.16 * (prefersReducedMotion ? 0.65 : 1);
    particle.vx *= 0.992;
    particle.vy *= 0.992;
    particle.rotation += particle.rotationSpeed;
    particle.life -= particle.decay;

    if (particle.life <= 0 || particle.y > height + 40) {
      state.confettiParticles.splice(i, 1);
      continue;
    }

    confettiCtx.save();
    confettiCtx.globalAlpha = clamp(particle.life, 0, 1);
    confettiCtx.translate(particle.x, particle.y);
    confettiCtx.rotate(particle.rotation);
    confettiCtx.fillStyle = particle.color;
    confettiCtx.fillRect(-particle.size * 0.5, -particle.size * 0.18, particle.size, particle.size * 0.36);
    confettiCtx.restore();
  }

  if (state.confettiParticles.length) {
    state.confettiAnimation = requestAnimationFrame(drawConfettiLoop);
  } else {
    state.confettiAnimation = 0;
  }
}

function ensureConfettiLoop() {
  if (!state.confettiAnimation) {
    state.confettiAnimation = requestAnimationFrame(drawConfettiLoop);
  }
}

function spawnGoldSpark(x, y) {
  burstConfetti({
    originX: x,
    originY: y,
    spread: 55,
    count: prefersReducedMotion ? 28 : 60,
    scalar: 0.7
  });
}

function spawnFloatingHearts(target, amount = 12) {
  const rect = target.getBoundingClientRect();
  const heartChars = ["❤", "♥", "❥", "♡"];

  for (let i = 0; i < amount; i += 1) {
    const heart = document.createElement("span");
    heart.className = "float-heart";
    heart.textContent = heartChars[i % heartChars.length];
    heart.style.left = `${rect.width * 0.15 + Math.random() * rect.width * 0.7}px`;
    heart.style.top = `${rect.height * 0.6 + Math.random() * rect.height * 0.16}px`;
    heart.style.setProperty("--size", `${14 + Math.random() * 18}px`);
    heart.style.setProperty("--dx", `${(Math.random() - 0.5) * 160}px`);
    heart.style.setProperty("--dy", `${180 + Math.random() * 180}px`);
    heart.style.setProperty("--duration", `${1800 + Math.random() * 1100}ms`);
    floatingHearts.appendChild(heart);

    window.setTimeout(() => {
      heart.remove();
    }, 3200);
  }
}

function spawnGalleryHearts() {
  const heart = document.createElement("span");
  heart.className = "gallery-heart";
  heart.textContent = "❤";
  heart.style.left = `${16 + Math.random() * 72}%`;
  heart.style.top = `${22 + Math.random() * 54}%`;
  galleryFrame.appendChild(heart);
  window.setTimeout(() => heart.remove(), 1800);
}

function startFireworks(duration = 5000) {
  const colors = ["#fff8ef", "#f4d08b", "#f7b9c9", "#d99762", "#ffe7c5"];
  const spawnBurst = () => {
    const burstCount = prefersReducedMotion ? 1 : 2;
    for (let i = 0; i < burstCount; i += 1) {
      const x = window.innerWidth * (0.22 + Math.random() * 0.56);
      const y = window.innerHeight * (0.18 + Math.random() * 0.38);
      const particles = 26 + Math.floor(Math.random() * 18);
      for (let p = 0; p < particles; p += 1) {
        const angle = (Math.PI * 2 * p) / particles + (Math.random() - 0.5) * 0.22;
        const speed = 1.8 + Math.random() * 5.6;
        state.fireworkParticles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.012 + Math.random() * 0.01,
          size: 1.6 + Math.random() * 2.6,
          color: colors[(p + i) % colors.length]
        });
      }
    }
  };

  spawnBurst();
  if (state.fireworksTimer) {
    clearInterval(state.fireworksTimer);
  }
  state.fireworksTimer = window.setInterval(spawnBurst, prefersReducedMotion ? 850 : 520);
  ensureFireworksLoop();
  window.setTimeout(() => {
    clearInterval(state.fireworksTimer);
    state.fireworksTimer = null;
  }, duration);
}

function drawFireworks() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  fireworksCtx.clearRect(0, 0, width, height);

  for (let i = state.fireworkParticles.length - 1; i >= 0; i -= 1) {
    const particle = state.fireworkParticles[i];
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vy += 0.032 * (prefersReducedMotion ? 0.7 : 1);
    particle.vx *= 0.992;
    particle.vy *= 0.992;
    particle.life -= particle.decay;

    if (particle.life <= 0) {
      state.fireworkParticles.splice(i, 1);
      continue;
    }

    fireworksCtx.globalAlpha = clamp(particle.life, 0, 1);
    fireworksCtx.fillStyle = particle.color;
    fireworksCtx.shadowBlur = 18;
    fireworksCtx.shadowColor = particle.color;
    fireworksCtx.beginPath();
    fireworksCtx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    fireworksCtx.fill();
  }

  fireworksCtx.globalAlpha = 1;
  fireworksCtx.shadowBlur = 0;
}

function animateFireworksLoop() {
  drawFireworks();
  if (state.fireworkParticles.length || state.fireworksTimer) {
    state.fireworkAnimation = requestAnimationFrame(animateFireworksLoop);
  } else {
    state.fireworkAnimation = 0;
  }
}

function ensureFireworksLoop() {
  if (!state.fireworkAnimation) {
    state.fireworkAnimation = requestAnimationFrame(animateFireworksLoop);
  }
}

function showSceneMessage(element, delayMs = 0) {
  window.setTimeout(() => element.classList.add("is-visible"), delayMs);
}

function handleSceneReveal(sceneName) {
  const delayMap = {
    intro: [120, 240, 360, 520, 680],
    cake: [0, 180, 360, 540],
    gift: [0, 320, 760, 1080],
    letter: [0],
    gallery: [0, 220],
    final: [0, 250]
  };

  const selectors = {
    intro: [".intro-card .eyebrow", ".hero-title", ".hero-subtitle", ".hero-copy", ".intro-actions"],
    cake: [".scene--cake .scene-head", ".cake-stage", ".micro-panel"],
    gift: [".scene--gift .scene-head", "#birthdayMessage", "#wishMessage", "#openLetterMessage", "#envelopeStage"],
    letter: [".letter-panel"],
    gallery: [".scene--gallery .scene-head", ".gallery-shell"],
    final: [".scene--final .scene-head", ".heart-button"]
  }[sceneName];

  if (!selectors) {
    return;
  }

  selectors.forEach((selector, index) => {
    const el = $(selector);
    if (!el) {
      return;
    }
    window.setTimeout(() => el.classList.add("is-visible"), delayMap[sceneName][index] || 0);
  });
}

function runInitialScene() {
  handleSceneReveal("intro");
}

function requestMicrophoneAccess() {
  if (state.microphoneReady || state.microphoneDenied || state.microphoneListening) {
    return;
  }

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    state.microphoneDenied = true;
    updateMicroStatus("Микрофон недоступен. Можно продолжить касанием.");
    manualBlowBtn.classList.remove("hidden");
    showToast("Если микрофон недоступен, просто нажми на кнопку ниже.");
    return;
  }

  updateMicroStatus("Запрашиваем доступ к микрофону...");

  navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true
    }
  }).then((stream) => {
    state.activeMicStream = stream;
    state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const source = state.audioContext.createMediaStreamSource(stream);
    state.analyser = state.audioContext.createAnalyser();
    state.analyser.fftSize = 1024;
    state.analyser.smoothingTimeConstant = 0.78;
    state.analyserData = new Uint8Array(state.analyser.fftSize);
    source.connect(state.analyser);
    state.microphoneReady = true;
    state.microphoneListening = true;
    updateMicroStatus("Подуй в микрофон, чтобы погасить свечи");
    showToast("Подуй в микрофон, когда будешь готова.");
    requestAnimationFrame(listenForBlow);
  }).catch((error) => {
    console.warn("Microphone access denied or unavailable:", error);
    state.microphoneDenied = true;
    updateMicroStatus("Микрофон не разрешен. Можно продолжить касанием.");
    manualBlowBtn.classList.remove("hidden");
    showToast("Не удалось включить микрофон. Нажми на кнопку, чтобы продолжить.");
  });
}

function listenForBlow() {
  if (!state.microphoneListening || !state.analyser) {
    return;
  }

  state.analyser.getByteTimeDomainData(state.analyserData);

  let sumSquares = 0;
  let maxDeviation = 0;
  for (let i = 0; i < state.analyserData.length; i += 1) {
    const value = (state.analyserData[i] - 128) / 128;
    sumSquares += value * value;
    maxDeviation = Math.max(maxDeviation, Math.abs(value));
  }

  const rms = Math.sqrt(sumSquares / state.analyserData.length);
  const activeThreshold = prefersReducedMotion ? 0.12 : 0.17;
  const peakThreshold = prefersReducedMotion ? 0.26 : 0.34;

  if (rms > activeThreshold && maxDeviation > peakThreshold) {
    state.blowScore += 1;
  } else {
    state.blowScore = Math.max(0, state.blowScore - 0.4);
  }

  if (state.blowScore > (prefersReducedMotion ? 4 : 7)) {
    extinguishCandles();
    return;
  }

  requestAnimationFrame(listenForBlow);
}

function extinguishCandles() {
  if (state.cakeComplete) {
    return;
  }

  state.cakeComplete = true;
  state.microphoneListening = false;
  updateMicroStatus("Свечи потухли. Желание начинает сбываться...");

  const candles = Array.from(document.querySelectorAll(".candle"));
  candles.forEach((candle, index) => {
    window.setTimeout(() => {
      candle.classList.add("is-blowing");
      candle.classList.add("is-out");
      spawnGoldSpark(0.5, 0.45);
    }, index * 180);
  });

  window.setTimeout(async () => {
    burstConfetti({ originX: 0.5, originY: 0.42, spread: 88, count: prefersReducedMotion ? 90 : 170, scalar: 1.06 });
    startFireworks(4200);
    showToast("С Днем Рождения, мама!");
    await delay(650);
    setScene("gift");
  }, 1000 + candles.length * 180);
}

function buildGallery() {
  galleryTrack.innerHTML = "";
  galleryDots.innerHTML = "";

  GALLERY_IMAGES.forEach((item, index) => {
    const slide = document.createElement("article");
    slide.className = "gallery-slide";
    slide.dataset.index = String(index);

    const img = document.createElement("img");
    img.className = "gallery-slide__img";
    img.src = item.src;
    img.alt = item.label;

    img.addEventListener("error", () => {
      slide.classList.add("gallery-slide--missing");
      img.remove();
      slide.style.background = "linear-gradient(145deg, #fff7ef, #f2d0c4)";
    }, { once: true });

    const overlay = document.createElement("div");
    overlay.className = "gallery-slide__overlay";

    const caption = document.createElement("div");
    caption.className = "gallery-caption";
    caption.textContent = item.label;

    slide.append(img, overlay, caption);
    galleryTrack.appendChild(slide);

    const dot = document.createElement("button");
    dot.className = "gallery-dot";
    dot.type = "button";
    dot.setAttribute("aria-label", `Фото ${index + 1}`);
    dot.addEventListener("click", () => setGalleryIndex(index, true));
    galleryDots.appendChild(dot);
  });
}

function setGalleryIndex(nextIndex, fromUser = false) {
  const slides = Array.from(galleryTrack.children);
  const dots = Array.from(galleryDots.children);
  const total = slides.length;
  const index = (nextIndex + total) % total;
  state.galleryIndex = index;

  slides.forEach((slide, i) => {
    const isActive = i === index;
    const isPrev = i === (index - 1 + total) % total;
    const isNext = i === (index + 1) % total;
    slide.classList.toggle("is-active", isActive);
    slide.classList.toggle("is-prev", isPrev);
    slide.classList.toggle("is-next", isNext);
  });

  dots.forEach((dot, i) => dot.classList.toggle("is-active", i === index));
  if (fromUser) {
    spawnGalleryHearts();
    showToast(`Фото ${index + 1}`);
  }
}

function startGalleryAutoplay() {
  if (state.galleryTimer) {
    clearInterval(state.galleryTimer);
  }

  const interval = prefersReducedMotion ? 5200 : 4100;
  state.galleryTimer = window.setInterval(() => {
    setGalleryIndex(state.galleryIndex + 1);
    spawnGalleryHearts();
  }, interval);
}

function galleryShellVisible() {
  const galleryShell = $(".gallery-shell");
  const galleryTitle = $(".gallery-layout .scene-head");
  galleryShell.classList.add("is-visible");
  galleryTitle.classList.add("is-visible");
}

function startGallerySequence() {
  buildGallery();
  setGalleryIndex(0);
  galleryShellVisible();
  startGalleryAutoplay();

  if (state.finalAutoTimer) {
    clearTimeout(state.finalAutoTimer);
  }

  state.finalAutoTimer = window.setTimeout(() => {
    setScene("final");
  }, prefersReducedMotion ? 16000 : 22000);
}

function playGiftSequence() {
  const token = ++state.sequenceToken;
  showSceneMessage(birthdayMessage, 120);
  window.setTimeout(async () => {
    if (token !== state.sequenceToken) {
      return;
    }
    showSceneMessage(wishMessage, 150);
    await delay(1250);
    if (token !== state.sequenceToken) {
      return;
    }
    showSceneMessage(openLetterMessage, 150);
    await delay(1100);
    if (token !== state.sequenceToken) {
      return;
    }
    envelopeStage.classList.add("is-visible");
    spawnFloatingHearts(envelopeStage, prefersReducedMotion ? 8 : 14);
  }, 950);
}

function openEnvelope() {
  if (state.envelopeOpen) {
    return;
  }

  state.envelopeOpen = true;
  envelopeButton.classList.add("envelope--open");
  spawnFloatingHearts(envelopeStage, prefersReducedMotion ? 10 : 16);
  burstConfetti({ originX: 0.5, originY: 0.58, spread: 82, count: prefersReducedMotion ? 54 : 110, scalar: 0.92 });
  window.setTimeout(() => {
    setScene("letter");
  }, 980);
}

function startLetterSequence() {
  state.typingDone = false;
  letterText.classList.add("is-typing");
  letterText.textContent = "";
  const pace = prefersReducedMotion ? 8 : 20;

  (async () => {
    for (let i = 0; i < LETTER_TEXT.length; i += 1) {
      letterText.textContent += LETTER_TEXT[i];
      await delay(pace);
    }

    letterText.classList.remove("is-typing");
    state.typingDone = true;

    await delay(1800);
    if (state.scene !== "letter") {
      return;
    }
    setScene("gallery");
  })();
}

function startFinalScene() {
  const finalHead = $(".scene--final .scene-head");
  finalHead.classList.add("is-visible");
  heartButton.classList.add("is-visible");
}

function launchFinalCelebration() {
  if (state.finalCelebrationDone) {
    return;
  }

  state.finalCelebrationDone = true;
  burstConfetti({
    originX: 0.5,
    originY: 0.76,
    spread: 110,
    count: prefersReducedMotion ? 140 : 220,
    scalar: 1.08
  });
  startFireworks(5200);
  spawnFloatingHearts(heartButton, prefersReducedMotion ? 24 : 36);
  showToast("С любовью, Айзере и Муратбек ❤️");

  window.setTimeout(() => {
    finalLines.classList.add("is-visible");
  }, 700);
}

function setScene(nextScene) {
  if (!scenes.has(nextScene) || state.scene === nextScene) {
    return;
  }

  state.scene = nextScene;
  body.dataset.scene = nextScene;
  sceneNames.forEach((name) => {
    const el = scenes.get(name);
    el.classList.toggle("is-active", name === nextScene);
  });

  if (state.galleryTimer && nextScene !== "gallery") {
    clearInterval(state.galleryTimer);
    state.galleryTimer = null;
  }

  if (state.finalAutoTimer && nextScene !== "gallery") {
    clearTimeout(state.finalAutoTimer);
    state.finalAutoTimer = null;
  }

  runSceneEntry(nextScene);
}

function runSceneEntry(sceneName) {
  if (sceneName === "cake") {
    requestMicrophoneAccess();
  }

  if (sceneName === "gift") {
    playGiftSequence();
  }

  if (sceneName === "letter") {
    startLetterSequence();
  }

  if (sceneName === "gallery") {
    startGallerySequence();
  }

  if (sceneName === "final") {
    startFinalScene();
  }

  handleSceneReveal(sceneName);
}

function bindEvents() {
  openGiftBtn.addEventListener("click", async () => {
    await ensureMusicPlaying();
    setScene("cake");
    showToast("Сейчас мы попросим микрофон.");
  });

  soundToggle.addEventListener("click", () => {
    toggleSound();
    showToast(state.soundEnabled ? "Музыка включена" : "Музыка выключена");
  });

  manualBlowBtn.addEventListener("click", () => {
    if (!state.cakeComplete) {
      extinguishCandles();
    }
  });

  envelopeButton.addEventListener("click", openEnvelope);

  galleryPrev.addEventListener("click", () => {
    setGalleryIndex(state.galleryIndex - 1, true);
  });

  galleryNext.addEventListener("click", () => {
    setGalleryIndex(state.galleryIndex + 1, true);
  });

  toFinalBtn.addEventListener("click", () => {
    setScene("final");
  });

  heartButton.addEventListener("click", launchFinalCelebration);

  window.addEventListener("resize", () => {
    resizeFxCanvases();
  });

  window.addEventListener("visibilitychange", () => {
    if (document.hidden && backgroundMusic) {
      backgroundMusic.pause();
    } else if (!document.hidden && state.soundEnabled) {
      ensureMusicPlaying();
    }
  });
}

function bootstrap() {
  const savedSound = safeStorageGet("hb-mom-sound-enabled");
  if (savedSound !== null) {
    state.soundEnabled = savedSound === "true";
  }
  setSoundToggleLabel();

  createAmbientNodes();
  setupParallax();
  resizeFxCanvases();
  initConfetti();
  buildGallery();
  bindEvents();
  runInitialScene();

  if (!prefersReducedMotion) {
    window.setInterval(() => {
      if (state.scene === "gallery") {
        spawnGalleryHearts();
      }
    }, 7000);
  }

  if (isCoarsePointer) {
    document.documentElement.style.setProperty("--px", "0px");
    document.documentElement.style.setProperty("--py", "0px");
  }

  if (state.soundEnabled) {
    ensureBackgroundMusic();
  }
}

bootstrap();
