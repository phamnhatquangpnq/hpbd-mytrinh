/* =====================================================
   CẤU HÌNH — sửa nội dung ở đây
   ===================================================== */
const CONFIG = {
  birthday: '2006-12-06T00:00:00+07:00',

  // Nhạc nền: chép file mp3 vào thư mục music/ với đúng tên này
  music: 'music/happy-birthday.mp3',
  // Giây bắt đầu phát (để vào đoạn "happy birthday" sớm 1–2s)
  musicStart: 17,

  // Lá thư trong hộp bí mật
  letterTitle: 'Gửi Mỹ Trinh,',
  letter: [
    'Hôm nay là ngày 6 tháng 12 — ngày mà thế giới có thêm một cô gái thật đáng yêu tên Trinh. Tròn 20 tuổi rồi đó, em biết không?',
    'Chúc em tuổi 20 thật rực rỡ: luôn khỏe mạnh, luôn cười thật tươi, mọi dự định đều suôn sẻ, đi đâu cũng gặp điều tốt đẹp và những người tử tế.',
    'Mong em luôn được yêu thương nhiều như cách em xứng đáng, và dù có chuyện gì xảy ra, em vẫn giữ được sự dịu dàng và mạnh mẽ của riêng mình.',
    'Cảm ơn em vì đã xuất hiện và làm mọi thứ xung quanh trở nên đẹp hơn.',
  ],
  letterEnd: 'Sinh nhật vui vẻ nha, Trinh! 🎂',
};

/* =====================================================
   TIỆN ÍCH
   ===================================================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[(Math.random() * arr.length) | 0];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isSmall = () => Math.min(innerWidth, innerHeight) < 700;
const buzz = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

/* Tách chữ (giữ nguyên dấu tiếng Việt) */
function splitChars(el) {
  const text = el.textContent.normalize('NFC').trim();
  el.setAttribute('aria-label', text);
  el.textContent = '';
  const seg = (window.Intl && Intl.Segmenter)
    ? (w) => [...new Intl.Segmenter('vi', { granularity: 'grapheme' }).segment(w)].map((s) => s.segment)
    : (w) => Array.from(w);
  let i = 0;
  text.split(' ').forEach((word, wi, arr) => {
    const w = document.createElement('span');
    w.className = 'word';
    w.setAttribute('aria-hidden', 'true');
    seg(word).forEach((ch) => {
      const c = document.createElement('span');
      c.className = 'char';
      c.style.setProperty('--i', i++);
      c.textContent = ch;
      w.appendChild(c);
    });
    el.appendChild(w);
    if (wi < arr.length - 1) { el.appendChild(document.createTextNode(' ')); i++; }
  });
}
splitChars($('#heroName'));

/* =====================================================
   CANVAS: BẦU TRỜI SAO + HIỆU ỨNG
   ===================================================== */
const sky = $('#sky'), fx = $('#fx');
const sc = sky.getContext('2d'), fc = fx.getContext('2d');
let W = 0, H = 0, DPR = 1, lastW = 0;

function makeGlow(r, g, b) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, `rgba(255,255,255,1)`);
  gr.addColorStop(0.18, `rgba(${r},${g},${b},1)`);
  gr.addColorStop(0.45, `rgba(${r},${g},${b},.35)`);
  gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
  x.fillStyle = gr;
  x.fillRect(0, 0, 64, 64);
  return c;
}
const GLOW = {
  gold: makeGlow(255, 214, 120),
  pink: makeGlow(255, 110, 170),
  lav: makeGlow(180, 150, 255),
  blue: makeGlow(120, 190, 255),
  mint: makeGlow(120, 255, 200),
  white: makeGlow(255, 245, 230),
};
const FW_COLORS = [GLOW.gold, GLOW.pink, GLOW.lav, GLOW.blue, GLOW.mint, GLOW.white];
const CONF_COLORS = ['#f6d27a', '#ff7eb3', '#b79cff', '#ffffff', '#ff4f8b', '#7fd8ff', '#ffe27a'];

let stars = [], motes = [], shooting = null;

function newMote(init) {
  return {
    x: Math.random() * W,
    y: init ? Math.random() * H : H + 30,
    r: rand(6, 20),
    vy: -rand(0.12, 0.45),
    vx: rand(-0.1, 0.1),
    a: rand(0.12, 0.5),
    spr: Math.random() < 0.55 ? GLOW.gold : (Math.random() < 0.5 ? GLOW.pink : GLOW.lav),
    w: Math.random() * 6.28,
  };
}

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  for (const [cv, ctx] of [[sky, sc], [fx, fc]]) {
    cv.width = Math.round(W * DPR);
    cv.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  // chỉ tạo lại sao khi đổi chiều ngang (tránh giật khi thanh địa chỉ mobile ẩn/hiện)
  if (Math.abs(W - lastW) > 40 || !stars.length) {
    lastW = W;
    const n = Math.round(Math.min(260, (W * H) / 4200));
    stars = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: rand(0.25, 1.5), p: Math.random() * 6.28, s: rand(0.5, 2),
    }));
    motes = Array.from({ length: isSmall() ? 16 : 32 }, () => newMote(true));
  }
}
addEventListener('resize', resize);
resize();

function drawSky(t) {
  sc.clearRect(0, 0, W, H);
  const sy = scrollY;
  sc.fillStyle = '#fff8e7';
  for (const s of stars) {
    const a = 0.2 + 0.8 * (0.5 + 0.5 * Math.sin(t * 0.001 * s.s + s.p));
    let y = (s.y - sy * 0.04 * s.r) % H; if (y < 0) y += H;
    sc.globalAlpha = a;
    sc.beginPath();
    sc.arc(s.x, y, s.r, 0, 6.283);
    sc.fill();
  }
  sc.globalCompositeOperation = 'lighter';
  for (const m of motes) {
    m.y += m.vy;
    m.x += m.vx + Math.sin(t * 0.0006 + m.w) * 0.15;
    if (m.y < -40) Object.assign(m, newMote(false));
    sc.globalAlpha = m.a;
    sc.drawImage(m.spr, m.x - m.r, m.y - m.r, m.r * 2, m.r * 2);
  }
  // sao băng
  if (!shooting && Math.random() < 0.004) {
    shooting = { x: rand(W * 0.2, W), y: rand(0, H * 0.4), vx: -rand(7, 11), vy: rand(3, 5), life: 0 };
  }
  if (shooting) {
    const s = shooting;
    s.x += s.vx; s.y += s.vy; s.life++;
    const g = sc.createLinearGradient(s.x, s.y, s.x - s.vx * 12, s.y - s.vy * 12);
    g.addColorStop(0, 'rgba(255,240,200,.95)');
    g.addColorStop(1, 'rgba(255,240,200,0)');
    sc.globalAlpha = 1;
    sc.strokeStyle = g; sc.lineWidth = 2; sc.lineCap = 'round';
    sc.beginPath(); sc.moveTo(s.x, s.y); sc.lineTo(s.x - s.vx * 12, s.y - s.vy * 12); sc.stroke();
    if (s.life > 70 || s.x < -100 || s.y > H + 100) shooting = null;
  }
  sc.globalCompositeOperation = 'source-over';
  sc.globalAlpha = 1;
}

/* ---------- Hạt hiệu ứng ---------- */
const parts = [];
const MAX_PARTS = 1600;

function confetti(x, y, n = 120, spread = 1, power = 1) {
  if (reduceMotion) n = Math.round(n / 3);
  if (isSmall()) n = Math.round(n * 0.7);
  for (let i = 0; i < n && parts.length < MAX_PARTS; i++) {
    const ang = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * spread;
    const sp = rand(5, 13) * power;
    parts.push({
      type: 'c', x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
      g: 0.22, drag: 0.982, life: 0, max: rand(150, 240),
      w: rand(5, 10), h: rand(7, 14), rot: Math.random() * 6.28, vr: rand(-0.25, 0.25),
      tilt: Math.random() * 6.28, color: pick(CONF_COLORS),
    });
  }
}

function burst(x, y) {
  const spr = pick(FW_COLORS), spr2 = pick(FW_COLORS);
  const n = isSmall() ? 60 : 90;
  for (let i = 0; i < n && parts.length < MAX_PARTS; i++) {
    const ang = (i / n) * 6.283 + Math.random() * 0.1;
    const sp = (i % 3 === 0 ? rand(1.5, 3) : rand(3.5, 5.5));
    parts.push({
      type: 's', x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
      g: 0.045, drag: 0.975, life: 0, max: rand(65, 100), size: rand(2, 3.4),
      spr: i % 4 === 0 ? spr2 : spr, tw: Math.random() < 0.3,
    });
  }
  parts.push({ type: 'f', x, y, vx: 0, vy: 0, g: 0, drag: 1, life: 0, max: 14, size: 40, spr });
}

function rocket(tx, ty) {
  const sy = H + 10;
  const g = 0.12;
  parts.push({
    type: 'r', x: tx + rand(-40, 40), y: sy, vx: rand(-0.6, 0.6),
    vy: -Math.sqrt(2 * g * (sy - ty)), g, drag: 1, life: 0, max: 400, size: 2.6, spr: GLOW.gold, ty,
  });
}

function sparkle(x, y, n = 3, spread = 1.5) {
  for (let i = 0; i < n && parts.length < MAX_PARTS; i++) {
    parts.push({
      type: 't', x, y, vx: rand(-spread, spread), vy: rand(-spread, spread * 0.5),
      g: 0.03, drag: 0.96, life: 0, max: rand(30, 55), size: rand(1.5, 3),
      spr: pick([GLOW.gold, GLOW.pink, GLOW.white]),
    });
  }
}

let showTimer = null;
function fireworkShow(ms = 6000) {
  clearInterval(showTimer);
  const end = performance.now() + ms;
  const launch = () => rocket(rand(W * 0.12, W * 0.88), rand(H * 0.12, H * 0.42));
  launch(); setTimeout(launch, 200);
  showTimer = setInterval(() => {
    if (performance.now() > end) return clearInterval(showTimer);
    launch();
    if (Math.random() < 0.4) setTimeout(launch, 180);
  }, isSmall() ? 520 : 380);
}

function drawFx() {
  fc.clearRect(0, 0, W, H);
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.life++;
    p.vx *= p.drag;
    p.vy = p.vy * p.drag + p.g;
    p.x += p.vx; p.y += p.vy;
    const k = 1 - p.life / p.max;
    if (k <= 0 || p.y > H + 60) { parts.splice(i, 1); continue; }

    if (p.type === 'c') {
      p.rot += p.vr; p.tilt += 0.12;
      p.vx += Math.sin(p.tilt) * 0.05;
      fc.globalCompositeOperation = 'source-over';
      fc.globalAlpha = Math.min(1, k * 2.5);
      fc.save();
      fc.translate(p.x, p.y);
      fc.rotate(p.rot);
      fc.scale(1, Math.cos(p.tilt));
      fc.fillStyle = p.color;
      fc.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      fc.restore();
      continue;
    }

    fc.globalCompositeOperation = 'lighter';
    if (p.type === 'r') {
      fc.globalAlpha = 1;
      if (Math.random() < 0.8) parts.push({ type: 't', x: p.x, y: p.y + 4, vx: rand(-.4, .4), vy: rand(.5, 1.5), g: 0.02, drag: .95, life: 0, max: rand(18, 30), size: rand(1.2, 2.2), spr: GLOW.gold });
      if (p.vy >= -0.8 || p.y <= p.ty) { parts.splice(i, 1); burst(p.x, p.y); buzz(8); continue; }
    } else if (p.type === 'f') {
      fc.globalAlpha = k * 0.6;
    } else {
      fc.globalAlpha = p.tw ? k * (0.5 + 0.5 * Math.sin(p.life * 0.8)) : k;
    }
    const s = p.size * (p.type === 's' ? 4 : 3) * (p.type === 'f' ? (1 + (1 - k) * 2) : 1);
    fc.drawImage(p.spr, p.x - s, p.y - s, s * 2, s * 2);
  }
  fc.globalAlpha = 1;
  fc.globalCompositeOperation = 'source-over';
}

let fxDirty = false;
function loop(t) {
  requestAnimationFrame(loop);
  if (document.hidden) return;
  drawSky(t);
  if (parts.length) { drawFx(); fxDirty = true; }
  else if (fxDirty) { fc.clearRect(0, 0, W, H); fxDirty = false; }
}
requestAnimationFrame(loop);

/* Vệt lấp lánh theo ngón tay / chuột */
let lastTrail = 0;
addEventListener('pointermove', (e) => {
  const now = performance.now();
  if (now - lastTrail < (e.pointerType === 'mouse' ? 28 : 40)) return;
  lastTrail = now;
  sparkle(e.clientX, e.clientY, 2, 0.8);
}, { passive: true });

/* Chạm vào khoảng trống → bung lấp lánh */
addEventListener('click', (e) => {
  if (e.target.closest('button, a, .letter')) return;
  sparkle(e.clientX, e.clientY, 18, 3);
});

/* =====================================================
   NÚT: hiệu ứng gợn sóng
   ===================================================== */
$$('.btn-magic').forEach((btn) => {
  btn.addEventListener('pointerdown', (e) => {
    const r = btn.getBoundingClientRect();
    const s = document.createElement('span');
    s.className = 'ripple';
    s.style.left = e.clientX - r.left + 'px';
    s.style.top = e.clientY - r.top + 'px';
    btn.appendChild(s);
    setTimeout(() => s.remove(), 700);
  });
  btn.addEventListener('click', () => {
    const r = btn.getBoundingClientRect();
    sparkle(r.left + r.width / 2, r.top + r.height / 2, 26, 4);
    buzz(15);
  });
});

/* =====================================================
   NHẠC
   ===================================================== */
const bgm = $('#bgm');
const musicBtn = $('#musicBtn');
let musicReady = true;

bgm.src = CONFIG.musicStart ? `${CONFIG.music}#t=${CONFIG.musicStart}` : CONFIG.music;
// Nếu lần tua đầu bị trình duyệt bỏ qua thì tua lại khi nhạc bắt đầu chạy
let firstSeekChecked = false;
bgm.addEventListener('playing', () => {
  if (firstSeekChecked) return;
  firstSeekChecked = true;
  if (CONFIG.musicStart && bgm.currentTime < CONFIG.musicStart - 1) seekStart();
});
bgm.addEventListener('error', () => {
  musicReady = false;
  musicBtn.classList.remove('show');
  console.warn('Không tìm thấy file nhạc:', CONFIG.music);
});

function seekStart() {
  try { bgm.currentTime = CONFIG.musicStart || 0; } catch (e) {}
}
bgm.addEventListener('ended', () => { seekStart(); bgm.play().catch(() => {}); });

function fadeVolume(to, ms) {
  const from = bgm.volume, t0 = performance.now();
  const step = (t) => {
    const k = Math.min(1, (t - t0) / ms);
    bgm.volume = Math.max(0, Math.min(1, from + (to - from) * k));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function playMusic(first) {
  if (!musicReady) return;
  if (first) {
    if (bgm.readyState >= 1) seekStart();
    else bgm.addEventListener('loadedmetadata', seekStart, { once: true });
    bgm.volume = 0;
  }
  bgm.play().then(() => {
    musicBtn.classList.add('playing');
    fadeVolume(1, first ? 1500 : 500);
  }).catch(() => musicBtn.classList.remove('playing'));
}

musicBtn.addEventListener('click', () => {
  if (bgm.paused) playMusic(false);
  else { bgm.pause(); musicBtn.classList.remove('playing'); }
});

/* =====================================================
   MÀN MỞ ĐẦU
   ===================================================== */
const hero = $('#hero');
$('#startBtn').addEventListener('click', () => {
  playMusic(true);
  $('#intro').classList.add('hide');
  setTimeout(() => $('#intro').remove(), 1300);
  document.body.classList.remove('locked');
  if (musicReady) musicBtn.classList.add('show');
  setTimeout(() => {
    hero.classList.add('play');
    confetti(W * 0.2, H * 0.95, 80, 0.6, 1.2);
    confetti(W * 0.8, H * 0.95, 80, 0.6, 1.2);
  }, 450);
  setTimeout(() => {
    rocket(W * 0.3, H * 0.25);
    setTimeout(() => rocket(W * 0.7, H * 0.2), 350);
  }, 1600);
}, { once: true });

/* =====================================================
   LƯỚT TRANG
   ===================================================== */
const progress = $('#progress');
const heroInner = $('#heroInner');
const balloons = $('#balloons');
let ticking = false;

function onScroll() {
  ticking = false;
  const y = scrollY;
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
  if (y < innerHeight * 1.3) {
    heroInner.style.transform = `translate3d(0, ${y * 0.38}px, 0) scale(${1 - Math.min(y / innerHeight, 1) * 0.12})`;
    heroInner.style.opacity = Math.max(0, 1 - y / (innerHeight * 0.75));
    balloons.style.transform = `translate3d(0, ${-y * 0.45}px, 0)`;
  }
}
addEventListener('scroll', () => {
  if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
}, { passive: true });

/* Hiện dần khi lướt tới */
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (en.isIntersecting) {
      en.target.classList.add('in');
      io.unobserve(en.target);
    }
  });
}, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
$$('.reveal').forEach((el) => io.observe(el));

/* Bộ đếm số */
const born = new Date(CONFIG.birthday).getTime();
function liveValue(kind) {
  const ms = Date.now() - born;
  if (kind === 'days') return Math.floor(ms / 864e5);
  if (kind === 'weeks') return Math.floor(ms / 6048e5);
  if (kind === 'hours') return Math.floor(ms / 36e5);
  return 0;
}
const fmt = (n) => n.toLocaleString('vi-VN');

function countUp(el) {
  const to = el.dataset.live ? liveValue(el.dataset.live) : +el.dataset.to;
  const dur = 2200, t0 = performance.now();
  const step = (t) => {
    const k = Math.min(1, (t - t0) / dur);
    const e = 1 - Math.pow(1 - k, 4);
    el.textContent = fmt(Math.round(to * e));
    if (k < 1) requestAnimationFrame(step);
    else if (el.dataset.live === 'hours') {
      setInterval(() => { el.textContent = fmt(liveValue('hours')); }, 60000);
    }
  };
  requestAnimationFrame(step);
}
const cio = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (en.isIntersecting) {
      setTimeout(() => countUp(en.target), 300);
      cio.unobserve(en.target);
    }
  });
}, { threshold: 0.5 });
$$('.count').forEach((el) => cio.observe(el));

/* =====================================================
   BÁNH KEM
   ===================================================== */
const cake = $('#cake');
const blowBtn = $('#blowBtn');
const cakeMsg = $('#cakeMsg');
blowBtn.addEventListener('click', () => {
  const blown = cake.classList.toggle('blown');
  const r = cake.getBoundingClientRect();
  cakeMsg.classList.remove('pop'); void cakeMsg.offsetWidth;
  if (blown) {
    confetti(r.left + r.width / 2, r.top + r.height * 0.3, 160, 1.1, 1.1);
    cakeMsg.textContent = 'Điều ước đã bay lên trời rồi ✨';
    blowBtn.querySelector('span').textContent = '🕯️ Thắp lại nến';
    setTimeout(() => rocket(W / 2, H * 0.18), 300);
  } else {
    sparkle(r.left + r.width / 2, r.top + 30, 30, 3);
    cakeMsg.textContent = 'Ước thêm một điều nữa nhé 💫';
    blowBtn.querySelector('span').textContent = '🌬️ Thổi nến';
  }
  cakeMsg.classList.add('pop');
});

/* =====================================================
   BÍ MẬT + LÁ THƯ
   ===================================================== */
const gift = $('#gift');
const openBtn = $('#openSecret');
const overlay = $('#letterOverlay');
const letterEl = $('#letter');
const letterBody = $('#letterBody');
const skipBtn = $('#letterSkip');
let typing = null, typedDone = false;

$('#letterTitle').textContent = CONFIG.letterTitle;

function buildLetter(full) {
  letterBody.innerHTML = '';
  const items = [...CONFIG.letter.map((t) => ({ t, cls: '' })), { t: CONFIG.letterEnd, cls: 'sign' }];
  return items.map(({ t, cls }) => {
    const p = document.createElement('p');
    if (cls) p.className = cls;
    if (full) p.textContent = t;
    letterBody.appendChild(p);
    return { p, chars: Array.from(t) };
  });
}

function finishTyping() {
  clearTimeout(typing);
  buildLetter(true);
  typedDone = true;
  skipBtn.classList.add('hide');
}

function typeLetter() {
  typedDone = false;
  skipBtn.classList.remove('hide');
  const list = buildLetter(false);
  const caret = document.createElement('span');
  caret.className = 'caret';
  let pi = 0, ci = 0;
  const step = () => {
    if (pi >= list.length) { caret.remove(); typedDone = true; skipBtn.classList.add('hide'); return; }
    const { p, chars } = list[pi];
    ci++;
    p.textContent = chars.slice(0, ci).join('');
    p.appendChild(caret);
    const nearBottom = letterEl.scrollHeight - letterEl.scrollTop - letterEl.clientHeight < 80;
    if (nearBottom) letterEl.scrollTop = letterEl.scrollHeight;
    if (ci >= chars.length) { pi++; ci = 0; typing = setTimeout(step, 420); return; }
    const ch = chars[ci - 1];
    typing = setTimeout(step, /[.!?…]/.test(ch) ? 260 : /[,—:]/.test(ch) ? 150 : 34);
  };
  typing = setTimeout(step, 700);
}

let opening = false;
openBtn.addEventListener('click', () => {
  if (opening) return;
  opening = true;
  openBtn.disabled = true;
  gift.classList.add('open');
  buzz([20, 40, 30]);
  const r = gift.getBoundingClientRect();
  confetti(r.left + r.width / 2, r.top + r.height * 0.4, 200, 1.3, 1.25);
  fireworkShow(7000);
  setTimeout(() => {
    overlay.classList.add('show');
    document.body.classList.add('modal');
    letterEl.scrollTop = 0;
    typeLetter();
  }, 1200);
});

function closeLetter() {
  clearTimeout(typing);
  overlay.classList.remove('show');
  document.body.classList.remove('modal');
  setTimeout(() => {
    gift.classList.remove('open');
    openBtn.disabled = false;
    opening = false;
  }, 700);
}
$('#letterClose').addEventListener('click', closeLetter);
skipBtn.addEventListener('click', finishTyping);
overlay.addEventListener('click', (e) => { if (e.target === overlay) closeLetter(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && overlay.classList.contains('show')) closeLetter(); });
