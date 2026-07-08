/* ============================================================
   CAMPUSHUB — INTERACTION ENGINE
   ============================================================ */
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const IMG = 'Attendance-IMG/';

/* ---------- preloader ---------- */
window.addEventListener('load', () => {
  setTimeout(() => document.getElementById('loader').classList.add('done'), 350);
});
setTimeout(() => document.getElementById('loader').classList.add('done'), 3200); // failsafe

/* ---------- nav ---------- */
const nav = document.getElementById('nav');
let lastY = 0;
addEventListener('scroll', () => {
  const y = scrollY;
  nav.classList.toggle('hide', y > 500 && y > lastY);
  lastY = y;
  document.getElementById('progress').style.width =
    (y / (document.documentElement.scrollHeight - innerHeight) * 100) + '%';
}, {passive:true});

const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobileMenu');
burger.addEventListener('click', () => {
  burger.classList.toggle('open');
  mobileMenu.classList.toggle('open');
});
mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  burger.classList.remove('open'); mobileMenu.classList.remove('open');
}));

/* ---------- spotlight follows cursor ---------- */
const spot = document.getElementById('spotlight');
let sx = innerWidth/2, sy = innerHeight*0.3, tx = sx, ty = sy;
addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; }, {passive:true});
(function spotLoop(){
  sx += (tx - sx) * .06; sy += (ty - sy) * .06;
  spot.style.left = sx + 'px'; spot.style.top = sy + 'px';
  requestAnimationFrame(spotLoop);
})();

/* ---------- starfield ---------- */
const cv = document.getElementById('stars'), cx = cv.getContext('2d');
let stars = [];
function buildStars(){
  cv.width = cv.offsetWidth * devicePixelRatio;
  cv.height = cv.offsetHeight * devicePixelRatio;
  const n = Math.min(160, Math.floor(cv.offsetWidth / 9));
  stars = Array.from({length:n}, () => ({
    x: Math.random()*cv.width, y: Math.random()*cv.height,
    r: (Math.random()*1.3 + .3) * devicePixelRatio,
    s: Math.random()*.22 + .05, tw: Math.random()*Math.PI*2
  }));
}
buildStars(); addEventListener('resize', buildStars);
(function starLoop(t){
  cx.clearRect(0,0,cv.width,cv.height);
  for (const st of stars){
    st.y -= st.s; st.tw += .02;
    if (st.y < -4) st.y = cv.height + 4;
    const a = .25 + Math.abs(Math.sin(st.tw)) * .55;
    cx.beginPath(); cx.arc(st.x, st.y, st.r, 0, 7);
    cx.fillStyle = `rgba(160,185,255,${a})`; cx.fill();
  }
  if (!reduceMotion) requestAnimationFrame(starLoop);
})();

/* ---------- hero phone parallax (mouse + scroll) ---------- */
const stage = document.getElementById('stage');
const phones = [...document.querySelectorAll('.ph')];
let mx = 0, my = 0, cmx = 0, cmy = 0;
addEventListener('pointermove', e => {
  mx = (e.clientX / innerWidth - .5);
  my = (e.clientY / innerHeight - .5);
}, {passive:true});
const baseT = ['translateX(26%) translateY(9%) rotateY(24deg) rotateZ(-3deg)',
               'translateX(13%) translateY(4%) rotateY(14deg) rotateZ(-1.5deg)',
               '',
               'translateX(-13%) translateY(4%) rotateY(-14deg) rotateZ(1.5deg)',
               'translateX(-26%) translateY(9%) rotateY(-24deg) rotateZ(3deg)'];
(function phLoop(){
  cmx += (mx - cmx) * .05; cmy += (my - cmy) * .05;
  const sc = Math.min(scrollY / innerHeight, 1);
  phones.forEach((p, i) => {
    const d = +p.dataset.depth;
    p.style.transform = baseT[i] +
      ` translate3d(${(-cmx*d).toFixed(2)}px, ${(-cmy*d*.7 + sc*d*1.7).toFixed(2)}px, 0)` +
      ` rotateX(${(cmy*4).toFixed(2)}deg)`;
  });
  if (!reduceMotion) requestAnimationFrame(phLoop);
})();

/* ---------- reveal on scroll ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
}), {threshold:.12, rootMargin:'0px 0px -40px 0px'});
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* ---------- counters ---------- */
const cio = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target, target = +el.dataset.count, t0 = performance.now();
  (function tick(t){
    const p = Math.min((t - t0)/1400, 1), ease = 1 - Math.pow(1-p, 4);
    el.textContent = Math.round(target * ease).toLocaleString() + (p === 1 && target >= 50 ? '+' : '');
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
  cio.unobserve(el);
}), {threshold:.6});
document.querySelectorAll('[data-count]').forEach(el => cio.observe(el));

/* ---------- roles sticky scrolly ---------- */
const steps = [...document.querySelectorAll('.role-step')];
const roleImgs = [...document.querySelectorAll('#roleDevice .scr img')];
const roleTag = document.getElementById('roleTag');
const tags = ['UNI · ADMIN', 'COLLEGE · ADMIN', 'TEACHER', 'STUDENT'];
const rio = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const i = +e.target.dataset.role;
  steps.forEach(s => s.classList.toggle('active', s === e.target));
  roleImgs.forEach((img, j) => {
    img.classList.toggle('show', j === i);
  });
  roleTag.textContent = tags[i];
}), {
  rootMargin: '-40% 0px -40% 0px',
  threshold: 0
});
steps.forEach(s => rio.observe(s));

/* ---------- bento tilt + cursor glow ---------- */
document.querySelectorAll('[data-tilt]').forEach(card => {
  card.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    card.style.setProperty('--mx', (px*100) + '%');
    card.style.setProperty('--my', (py*100) + '%');
    if (!reduceMotion)
      card.style.transform = `perspective(900px) rotateY(${(px-.5)*7}deg) rotateX(${(.5-py)*7}deg) translateY(-3px)`;
  });
  card.addEventListener('pointerleave', () => { card.style.transform = ''; });
});

/* ---------- 3D carousel ---------- */
const carImgs = [
  'Student/Student_Dashboard.jpg',
  'Teacher/Teacher_Dash.jpeg',
  'College_Admin/College_Admin_Dash.jpeg',
  'Student/Attendance.jpg',
  'Student/Marks.jpg',
  'Student/Live_Tracking_Class.jpg',
  'Student/Notification.jpg',
  'Teacher/Take_Attendance.jpeg',
  'Teacher/Post_Notice.jpg',
  'Student/TimeTable.jpg',
  'Inquire/Mail.jpg',
  'Login/APP_Login_Page.jpg',
];

const carStage = document.getElementById('carStage');
const carZone = document.getElementById('carZone');
const N = carImgs.length, STEP = 360 / N;
carStage.innerHTML = carImgs.map(p =>
  `<div class="car-item"><div class="device"><div class="scr"><img loading="lazy" decoding="async" src="${IMG}${encodeURI(p)}" alt="CampusHub screen"/></div></div></div>`
).join('');
const items = [...carStage.children];

let angle = 0, vel = 0, autoSpin = .045, dragging = false, lastX = 0, radius = 480;
function carRadius(){
  radius = Math.max(330, Math.min(620, carZone.offsetWidth * .42));
  items.forEach(el => el.style.top = (carZone.offsetHeight/2 - el.offsetHeight/2) + 'px');
}
addEventListener('resize', carRadius);

carZone.addEventListener('pointerdown', e => {
  dragging = true; lastX = e.clientX; vel = 0;
  carZone.setPointerCapture(e.pointerId);
});
carZone.addEventListener('pointermove', e => {
  if (!dragging) return;
  const dx = e.clientX - lastX; lastX = e.clientX;
  angle += dx * .25; vel = dx * .25;
});
['pointerup','pointercancel'].forEach(ev => carZone.addEventListener(ev, () => dragging = false));
document.getElementById('carPrev').addEventListener('click', () => vel = STEP * .26);
document.getElementById('carNext').addEventListener('click', () => vel = -STEP * .26);

(function carLoop(){
  if (!dragging){
    angle += vel + autoSpin;
    vel *= .94;
  }
  for (let i = 0; i < N; i++){
    const a = (i * STEP + angle) * Math.PI / 180;
    const z = Math.cos(a), x = Math.sin(a);
    const el = items[i];
    el.style.transform =
      `translate3d(${(x*radius).toFixed(1)}px,0,${(z*radius - radius).toFixed(1)}px) rotateY(${(i*STEP+angle).toFixed(2)}deg)`;
    el.style.opacity = (.35 + ((z+1)/2) * .65).toFixed(2);
    el.style.filter = `brightness(${(.5 + ((z+1)/2)*.6).toFixed(2)})`;
    el.style.zIndex = Math.round((z+1) * 50);
  }
  requestAnimationFrame(carLoop);
})();
window.addEventListener('load', carRadius);
carRadius();

// Yeh images aapke actual folder structure ke hisaab se set karo
const guideScreens = {
  univ: {
    main: 'Attendance-IMG/UNI_Admin/UNI_Admin_Dash.jpg',
    side: 'Attendance-IMG/UNI_Admin/View_College.jpg',
    badge: '🏛️ University Admin'
  },
  college: {
    main: 'Attendance-IMG/College_Admin/College_Admin_Dash.jpeg',
    side: 'Attendance-IMG/College_Admin/Admin_Home.jpeg',
    badge: '🎓 College Admin'
  },
  teacher: {
    main: 'Attendance-IMG/Teacher/Teacher_Dash.jpeg',
    side: 'Attendance-IMG/Teacher/Take_Attendance.jpeg',
    badge: '👨‍🏫 Teacher'
  },
  student: {
    main: 'Attendance-IMG/Student/Student_Dashboard.jpg',
    side: 'Attendance-IMG/Student/Attendance.jpg',
    badge: '🎒 Student'
  }
};

/* ============================================================
   FEATURES — TAB SWITCHER
   ============================================================ */
function switchFeat(id, btn) {
  document.querySelectorAll('.feat-panel').forEach(p => p.classList.remove('on'));
  document.querySelectorAll('.feat-tab').forEach(b => b.classList.remove('on'));
  const panel = document.getElementById('fp-' + id);
  if (panel) panel.classList.add('on');
  if (btn) btn.classList.add('on');
}

/* ============================================================
   FAQ TOGGLE
   ============================================================ */
function toggleFaq(el) {
  const item = el.parentElement;
  const isOpen = item.classList.contains('open');
  // Close all
  document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
  // Open if wasn't open
  if (!isOpen) item.classList.add('open');
}

/* ============================================================
   COST CALCULATOR (merged from abc.html)
   ============================================================ */
function calcNow() {
  const c = parseInt(document.getElementById('cC').value) || 0;
  const t = parseInt(document.getElementById('cT').value) || 0;
  const s = parseInt(document.getElementById('cS').value) || 0;
  const cc = c * 3000, ct = t * 50, cs = s * 10, tot = cc + ct + cs;
  const f = n => '₹' + n.toLocaleString('en-IN');
  document.getElementById('dC').textContent = f(cc);
  document.getElementById('dT').textContent = f(ct);
  document.getElementById('dS').textContent = f(cs);
  document.getElementById('dTot').textContent = f(tot);
  document.getElementById('d6').textContent = f(Math.round(tot * 6 * .95));
  document.getElementById('dA').textContent = f(Math.round(tot * 12 * .90));
}
// Run on page load
calcNow();


// ▼▼▼ YAHAN APNI VALUES DAALO ▼▼▼
const EMAILJS_PUBLIC_KEY  = 'SL4rfDaibg5Q-Dzmm';    // Step 4 se
const EMAILJS_SERVICE_ID  = 'service_x1h94ls';    // Step 2 se
const EMAILJS_TEMPLATE_ID = 'template_9gdb1cb';   // Step 3 se
// ▲▲▲ BUS YAHI 3 VALUES CHANGE KARO ▲▲▲

/* ---------- EmailJS load (CDN se auto) ---------- */
(function loadEmailJS() {
  if (window.emailjs) return;
  const s = document.createElement('script');
  s.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js';
  s.onload = () => {
    if (EMAILJS_PUBLIC_KEY !== 'YOUR_PUBLIC_KEY') {
      emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
    }
  };
  document.head.appendChild(s);
})();

/* ---------- Star Rating ---------- */
let selectedRating = 0;
const ratingStars = document.querySelectorAll('.star');
const ratingLabel = document.getElementById('ratingLabel');
const ratingTexts = ['', 'Poor ⭐', 'Fair ⭐⭐', 'Good ⭐⭐⭐', 'Great ⭐⭐⭐⭐', 'Excellent ⭐⭐⭐⭐⭐'];

ratingStars.forEach(star => {
  star.addEventListener('click', () => {
    selectedRating = +star.dataset.val;
    updateStars(selectedRating);
    ratingLabel.textContent = ratingTexts[selectedRating] || 'Click to rate';
  });
  star.addEventListener('mouseenter', () => updateStars(+star.dataset.val));
  star.addEventListener('mouseleave', () => updateStars(selectedRating));
});

function updateStars(val) {
  ratingStars.forEach(s => s.classList.toggle('active', +s.dataset.val <= val));
}

/* ---------- Form Validation ---------- */
function validateForm() {
  const fields = [
    { id: 'fb_name',    label: 'Name' },
    { id: 'fb_email',   label: 'Email' },
    { id: 'fb_subject', label: 'Subject' },
    { id: 'fb_msg',     label: 'Message' },
  ];
  let valid = true;
  // Clear previous errors
  document.querySelectorAll('.form-group input, .form-group textarea, .form-group select')
    .forEach(el => el.classList.remove('invalid'));

  for (const f of fields) {
    const el = document.getElementById(f.id);
    if (!el || !el.value.trim()) {
      el && el.classList.add('invalid');
      valid = false;
    }
  }

  // Email format check
  const emailEl = document.getElementById('fb_email');
  if (emailEl && emailEl.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value)) {
    emailEl.classList.add('invalid');
    valid = false;
  }

  return valid;
}

/* ---------- Submit Feedback ---------- */
async function submitFeedback() {
  if (!validateForm()) {
    // Scroll to first invalid field
    const firstInvalid = document.querySelector('.form-group input.invalid, .form-group textarea.invalid');
    if (firstInvalid) firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  const btn       = document.getElementById('submitBtn');
  const spinner   = btn.querySelector('.submit-spinner');
  const text      = btn.querySelector('.submit-text');
  const arrow     = btn.querySelector('.submit-arrow');
  const successEl = document.getElementById('formSuccess');
  const errorEl   = document.getElementById('formError');

  // Loading state
  btn.disabled  = true;
  spinner.style.display = 'inline';
  text.textContent = 'Sending…';
  arrow.style.display = 'none';
  successEl.style.display = 'none';
  errorEl.style.display = 'none';

  const templateParams = {
    from_name:    document.getElementById('fb_name').value.trim(),
    from_email:   document.getElementById('fb_email').value.trim(),
    user_role:    document.getElementById('fb_role').value || 'Not specified',
    message_type: document.getElementById('fb_type').value || 'General',
    subject:      document.getElementById('fb_subject').value.trim(),
    message:      document.getElementById('fb_msg').value.trim(),
    rating:       selectedRating ? `${selectedRating}/5 — ${ratingTexts[selectedRating]}` : 'Not rated',
    reply_to:     document.getElementById('fb_email').value.trim(),
  };

  try {
    if (EMAILJS_PUBLIC_KEY === 'YOUR_PUBLIC_KEY') {
      // Demo mode — show success without actually sending
      await new Promise(r => setTimeout(r, 1200));
      throw new Error('EmailJS not configured yet. Please follow setup instructions in script.js');
    }

    await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams);

    // SUCCESS
    successEl.style.display = 'flex';
    document.getElementById('formBody').style.opacity = '.35';
    document.getElementById('formBody').style.pointerEvents = 'none';
    successEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

  } catch (err) {
    console.error('EmailJS error:', err);
    errorEl.style.display = 'flex';
  } finally {
    btn.disabled = false;
    spinner.style.display = 'none';
    text.textContent = 'Send Message';
    arrow.style.display = 'inline';
  }
}

/* ---------- Nav update: add About + Contact links ---------- */
// Ye existing nav links me About aur Contact add karta hai

function switchGuide(id, btn) {

  document.querySelectorAll('.how-panel').forEach(p =>
    p.classList.remove('on')
  );

  document.querySelectorAll('.how-tab').forEach(t =>
    t.classList.remove('on')
  );

  document.getElementById('g-' + id).classList.add('on');

  if (btn) btn.classList.add('on');

  const screens = guideScreens[id];

  if (screens) {
    document.getElementById('howMain').src = screens.main;
    document.getElementById('howSide').src = screens.side;
    document.getElementById('howBadge').textContent = screens.badge;
  }
}

document.querySelectorAll('.dock-icon').forEach(icon => {
  icon.addEventListener('click', function (e) {
    const ripple = document.createElement('span');
    ripple.className = 'dock-ripple';
    const size = this.offsetWidth * 0.6;
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (e.offsetX - size / 2) + 'px';
    ripple.style.top = (e.offsetY - size / 2) + 'px';
    this.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  });
});


/* ---------- APK Download Counter (Google Apps Script) ---------- */
const COUNTER_API_URL = 'https://script.google.com/macros/s/AKfycbyg8Pk9Z8V9gzgjFtbwIpQN1x_xuPgBmnMmwu24Zfk8SyGKTpcWdqidf_nmsJOT6Afo/exec';

const downloadCountEl = document.getElementById('downloadCount');
const downloadCounterEl = document.getElementById('downloadCounter');

function animateCount(target) {
  if (!downloadCountEl) return;
  const start = parseInt(downloadCountEl.textContent.replace(/,/g, '')) || 0;
  const t0 = performance.now();
  (function tick(t) {
    const p = Math.min((t - t0) / 700, 1);
    downloadCountEl.textContent = Math.round(start + (target - start) * p).toLocaleString();
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
  downloadCounterEl?.classList.add('pulse');
  setTimeout(() => downloadCounterEl?.classList.remove('pulse'), 400);
}

// page load par current count fetch karo
fetch(`${COUNTER_API_URL}?action=get`)
  .then(r => r.json())
  .then(d => animateCount(d.count || 0))
  .catch(err => console.error('Counter error:', err));

// download click par count +1
document.getElementById('apkDownloadBtn')?.addEventListener('click', () => {
  fetch(`${COUNTER_API_URL}?action=hit`)
    .then(r => r.json())
    .then(d => animateCount(d.count))
    .catch(err => console.error('Counter error:', err));
});

/* ============================================================
   CAMPUSHUB — EMOJI → PROFESSIONAL SVG ICON REPLACER
   Ye file apni script.js ke SABSE UPAR ya SABSE NEECHE add karo
   (DOMContentLoaded se pehle bhi chalega, koi dependency nahi)
   ============================================================ */

(function () {
  "use strict";

  // ---------- ICON LIBRARY (stroke-based, currentColor) ----------
  // Har icon ek 24x24 viewBox wala SVG path-set hai. Stroke icons
  // taaki CSS color/gradient inherit ho sake (jaise emoji text-color karta tha).
  const ICONS = {
    // Roles / Platform
    university: '<path d="M12 2 2 7l10 5 10-5-10-5Z"/><path d="M2 12v5c0 1 4.5 3 10 3s10-2 10-3v-5"/><path d="M6 10v6"/><path d="M18 10v6"/>',
    college:    '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
    teacher:    '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/><path d="M16 6.5 19 5"/><path d="M19 5v3"/>',
    student:    '<rect x="4" y="7" width="16" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M9 12h6"/>',

    // Features / dashboard
    home:        '<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9"/><path d="M9 20v-6h6v6"/>',
    students:    '<path d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    schedule:    '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="M8 14h2M14 14h2M8 17h2M14 17h2"/>',
    subject:     '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/>',
    alumni:      '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
    holiday:     '<path d="M17.5 19a4.5 4.5 0 1 0 0-9c-.4-2.8-2.8-5-5.7-5-3.2 0-5.8 2.6-5.8 5.8v.3A4 4 0 0 0 6 19h11.5Z"/>',
    dashboard:   '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
    attendanceCheck: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="m9 16 2 2 4-4"/>',
    pdf:         '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 15h1.5a1.5 1.5 0 0 0 0-3H9v5M13.5 12v5M13.5 12h1.2a1.3 1.3 0 1 1 0 5h-1.2"/>',
    marksUpload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8 12 3 7 8"/><path d="M12 3v12"/>',
    notice:      '<path d="M3 11v4a1 1 0 0 0 1 1h2l3 4V6L6 10H4a1 1 0 0 0-1 1Z"/><path d="M16 8a5 5 0 0 1 0 8"/><path d="M19 5a9 9 0 0 1 0 14"/>',
    timetable:   '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="M8 14h2M14 14h2M8 17h2M14 17h2"/>',
    progress:    '<path d="M3 3v18h18"/><path d="M18.7 8 13 13.7l-3-3L5 16.5"/>',
    marksTarget: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    notification: '<path d="M6 8a6 6 0 0 1 12 0c0 4 2 5 2 6H4c0-1 2-2 2-6"/><path d="M9.5 21a2.5 2.5 0 0 0 5 0"/>',
    settings:    '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6V21a2 2 0 1 1-4 0v-.2a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1H3a2 2 0 1 1 0-4h.2a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3h0a1.7 1.7 0 0 0 1-1.6V3a2 2 0 1 1 4 0v.2a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9v0a1.7 1.7 0 0 0 1.6 1H21a2 2 0 1 1 0 4h-.2a1.7 1.7 0 0 0-1.6 1Z"/>',
    college2:    '<rect x="3" y="7" width="18" height="13" rx="1"/><path d="M3 7l9-5 9 5"/><path d="M9 21v-4h6v4"/>',
    billing:     '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/><path d="M6 15h2"/>',
    quota:       '<path d="M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
    gift:        '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9"/><path d="M7.5 8a2.5 2.5 0 1 1 0-5C9 3 12 8 12 8S15 3 16.5 3a2.5 2.5 0 1 1 0 5"/>',

    // Brand / nav
    bolt:  '<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z"/>',
    bell:  '<path d="M6 8a6 6 0 0 1 12 0c0 4 2 5 2 6H4c0-1 2-2 2-6"/><path d="M9.5 21a2.5 2.5 0 0 0 5 0"/>',
    rupee: '<path d="M6 4h11M6 9h11M6 4c4 0 6.5 1.5 6.5 4.5S10 13 6 13l8 8"/>',
    chart: '<path d="M3 3v18h18"/><rect x="7" y="13" width="3" height="5"/><rect x="12" y="9" width="3" height="9"/><rect x="17" y="6" width="3" height="12"/>',

    // Pricing
    calendar:  '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    star:      '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1L12 2Z"/>',
    trophy:    '<path d="M8 21h8M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0Z"/><path d="M7 5H4a2 2 0 0 0 0 4h1.5M17 5h3a2 2 0 0 1 0 4h-1.5"/>',
    check:     '<path d="M20 6 9 17l-5-5"/>',

    // Contact / connect
    mail:    '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
    clock:   '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
    phone:   '<path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 4.2 2 2 0 0 1 5 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.9 10A16 16 0 0 0 14 15.1l1.3-1.3a2 2 0 0 1 2.1-.5c.9.4 1.9.6 2.9.7a2 2 0 0 1 1.7 2.1Z"/>',
    bulb:    '<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.5.4.8.9.9 1.5l.2.8h6l.2-.8c.1-.6.4-1.1.9-1.5A7 7 0 0 0 12 2Z"/>',

    // Get the app / platforms
    apk:    '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>',
    apple:  '<path d="M16.5 6.5c1.4-1.4 2-3 2-4.5-1.5 0-3.3.9-4.4 2.2-1 1.1-1.9 2.9-1.6 4.6 1.6.1 3.2-.9 4-2.3Z"/><path d="M20.8 17.4c-.6 1.3-1.2 2.2-2.1 3.1-1.2 1.2-2.5 2-3.7 2-1.3 0-2.1-.8-3.7-.8s-2.5.8-3.8.8c-1.3 0-2.7-1-3.9-2.4C1.4 17.4 0 13 1.6 9.9c.9-1.7 2.4-2.7 4-2.7 1.3 0 2.4.9 3.7.9 1.2 0 2.2-1 3.8-1 1.4 0 2.9.7 3.9 2-3.5 2-2.9 7 .8 8.3Z"/>',
    web:    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14.5 14.5 0 0 1 0 18"/><path d="M12 3a14.5 14.5 0 0 0 0 18"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    flame:    '<path d="M12 2c1 3-3 4-3 8a4 4 0 0 0 8 0c0-1.5-1-2-1-3.5 2 1 4 4 4 7a8 8 0 1 1-16 0c0-5.5 5-6 5-7s-1-2-1-4.5C9 1 10.5 1 12 2Z"/>',
    doc:    '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    layers: '<path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>',

    // Quick Navigation card icons
    sparkles: '<path d="M9.9 2 8 6.5 3.5 8.4l4.5 1.9L9.9 15l1.9-4.7 4.5-1.9L11.8 6.5 9.9 2Z"/><path d="M18.5 13 17 16.5 13.5 18l3.5 1.5L18.5 23l1.5-3.5L23.5 18 20 16.5 18.5 13Z"/>',
    gallery:  '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
    moneybag: '<path d="M9 2h6l1.5 3.5h-9z"/><path d="M7 5.5C4 9 3 12.5 3 15a6 6 0 0 0 12 0c0-2.5-1-6-4-9.5"/><path d="M12 11v4M10.5 12.5h3"/>',
    question: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7v.5"/><path d="M12 17h.01"/>',
    speech:   '<path d="M21 11.5a8.4 8.4 0 0 1-8.9 8.5 9.7 9.7 0 0 1-3.6-.7L3 21l1.7-5.5A8.4 8.4 0 1 1 21 11.5Z"/>',
  };

  function svg(name, extra) {
    const body = ICONS[name];
    if (!body) return null;
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="ico-svg ${extra||''}">${body}</svg>`;
  }

  // ---------- MAPPING: emoji text -> icon name ----------
  // Order matters for multi-char emoji like teacher (has ZWJ sequence).
  const EMOJI_MAP = [
    ["🏛️", "university"], ["🏛", "university"],
    ["🎓", "college"],
    ["👨‍🏫", "teacher"],
    ["🎒", "student"],
    ["🏠", "home"],
    ["👥", "students"],
    ["🗓️", "schedule"], ["🗓", "schedule"],
    ["📅", "calendar"],
    ["📚", "subject"],
    ["🏖️", "holiday"], ["🏖", "holiday"],
    ["🏫", "college2"],
    ["💳", "billing"],
    ["📦", "quota"],
    ["⚙️", "settings"], ["⚙", "settings"],
    ["🎁", "gift"],
    ["✅", "attendanceCheck"],
    ["📋", "pdf"],
    ["📊", "marksUpload"],
    ["📢", "notice"],
    ["📈", "progress"],
    ["🎯", "marksTarget"],
    ["📌", "notice"],
    ["🔔", "notification"],
    ["📧", "mail"],
    ["⏱️", "clock"], ["⏱", "clock"],
    ["💡", "bulb"],
    ["📲", "phone"],
    ["⭐", "star"],
    ["🏆", "trophy"],
    ["✓", "check"],
    ["✔️", "check"], ["✔", "check"],
    ["📱", "apk"],
    ["🔥", "flame"],
    ["📍", "notice"],
    ["💬", "speech"],
    ["✨", "sparkles"],
    ["🐛", "settings"],
    ["🤝", "students"],
    ["₹", "rupee"],
    ["💰", "moneybag"],
    ["🖼️", "gallery"], ["🖼", "gallery"],
    ["❓", "question"],
  ];

  // Compile a single regex (longest first to avoid partial matches eating ZWJ sequences)
  const sortedEmojis = EMOJI_MAP.map(p => p[0]).sort((a, b) => b.length - a.length);
  const emojiToIcon = new Map(EMOJI_MAP);
  const EMOJI_REGEX = new RegExp(sortedEmojis.map(e =>
    e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  ).join("|"), "g");

  // Elements whose emoji are purely decorative leading icons —
  // we replace the emoji text node with an inline SVG span.
  const TARGET_SELECTOR = [
    ".how-tab", ".feat-tab", ".how-role-badge",
    ".fcard-ico", ".about-icon", ".cinfo-ico",
    ".pcard-icon", ".dl-icon",
    ".guide-pill", ".guide-card-label",
    ".trial-banner div[style*='font-size:2rem']",
    ".cinfo-notice-icon", ".dock-title",
    ".nav-cta", ".btn-hero",
    "#downloadCounter span:first-child",
    ".plink-ico",
  ].join(",");

  function replaceEmojiInNode(node) {
    // Walk text nodes only, replace emoji runs with <span class="ico-wrap">SVG</span>
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, null);
    const textNodes = [];
    let n;
    while ((n = walker.nextNode())) textNodes.push(n);

    textNodes.forEach((textNode) => {
      const text = textNode.nodeValue;
      if (!EMOJI_REGEX.test(text)) return;
      EMOJI_REGEX.lastIndex = 0;

      const frag = document.createDocumentFragment();
      let lastIndex = 0;
      let match;
      while ((match = EMOJI_REGEX.exec(text)) !== null) {
        const before = text.slice(lastIndex, match.index);
        if (before) frag.appendChild(document.createTextNode(before));

        const iconName = emojiToIcon.get(match[0]);
        const markup = iconName ? svg(iconName) : null;
        if (markup) {
          const span = document.createElement("span");
          span.className = "ico-wrap";
          span.innerHTML = markup;
          frag.appendChild(span);
        } else {
          frag.appendChild(document.createTextNode(match[0]));
        }
        lastIndex = match.index + match[0].length;
      }
      const after = text.slice(lastIndex);
      if (after) frag.appendChild(document.createTextNode(after));

      textNode.parentNode.replaceChild(frag, textNode);
    });
  }

  function replaceAllEmoji() {
    document.querySelectorAll(TARGET_SELECTOR).forEach(replaceEmojiInNode);

    // Hero badge dot / chip icons that are plain emoji characters inside .ic spans
    document.querySelectorAll(".chip .ic").forEach(replaceEmojiInNode);

    // Status dot text (the small "✓" inside hero-badge) and general fallback:
    // also sweep any remaining top-level emoji in common containers once,
    // but skip places already converted (idempotent because emoji are gone).
    document.querySelectorAll(
      ".form-status span:first-child, .dock-icon, h4.dock-title, .guide-stat-ico"
    ).forEach((el) => {
      // these already have SVGs or are handled separately; skip if has svg
      if (!el.querySelector("svg")) replaceEmojiInNode(el);
    });
  }

  // ---------- Inject minimal CSS for icon sizing/alignment ----------
  function injectIconStyles() {
    const css = `
      .ico-wrap{display:inline-flex;align-items:center;justify-content:center;vertical-align:-0.18em;}
      .ico-svg{width:1em;height:1em;flex-shrink:0;}
      .fcard-ico .ico-svg, .about-icon .ico-svg{width:1.3em;height:1.3em;}
      .pcard-icon .ico-svg{width:1.6em;height:1.6em;}
      .cinfo-ico .ico-svg{width:1.3em;height:1.3em;}
      .plink-ico .ico-svg{width:1.5em;height:1.5em;}
      .how-tab .ico-wrap, .feat-tab .ico-wrap{margin-right:.4em;}
      .nav-cta .ico-wrap, .btn-hero .ico-wrap{margin-right:.3em;}
      .guide-pill .ico-wrap{margin-right:.35em;}
      .dl-icon .ico-svg{width:1.1em;height:1.1em;}
    `;
    const style = document.createElement("style");
    style.setAttribute("data-icon-replacer", "true");
    style.textContent = css;
    document.head.appendChild(style);
  }

  function run() {
    injectIconStyles();
    replaceAllEmoji();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else {
    run();
  }
})();