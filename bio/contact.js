'use strict';
const get = selector => document.querySelector(selector);
const pageURL = get('link[rel="canonical"]').href;
const panel = get('#sharePanel');
const lang = get('#lang');
const toast = get('.notice');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const isEn = () => document.documentElement.lang === 'en';
const labelled = [...document.querySelectorAll('[data-label]')];
const translated = [...document.querySelectorAll('[data-en]')];
for (const el of labelled) el.dataset.ariaVi = el.getAttribute('aria-label');
for (const el of translated) el.dataset.vi = el.textContent;
function changeLanguage(english) {
  document.documentElement.lang = english ? 'en' : 'vi';
  document.title = english ? 'Đặng Gia Khánh · Contact & portfolio' : 'Đặng Gia Khánh · Liên hệ và hồ sơ';
  for (const el of translated) el.textContent = english ? el.dataset.en : el.dataset.vi;
  for (const el of labelled) {
    const label = english ? el.dataset.label : el.dataset.ariaVi;
    el.setAttribute('aria-label', label);
    if (el.tagName === 'BUTTON') el.title = label;
  }
  lang.lang = english ? 'vi' : 'en';
  lang.querySelector('span').textContent = english ? 'VI' : 'EN';
  lang.setAttribute('aria-label', english ? 'Chuyển sang tiếng Việt' : 'Switch to English');
  for (const link of document.querySelectorAll('.brand, #home, .cards a')) {
    link.href = '../?lang=' + document.documentElement.lang + link.hash;
  }
  get('.code').alt = english ? 'QR code for Đặng Gia Khánh' : 'Mã QR của Đặng Gia Khánh';
}
const requested = new URL(location.href).searchParams.get('lang');
let saved;
try { saved = localStorage.getItem('gk-bio-language'); } catch {}
changeLanguage((requested || saved) === 'en');
lang.addEventListener('click', () => {
  changeLanguage(!isEn());
  const value = document.documentElement.lang;
  try {
    localStorage.setItem('gk-bio-language', value);
    if (requested) {
      const url = new URL(location.href);
      url.searchParams.set('lang', value);
      history.replaceState(null, '', url);
    }
  } catch {}
});
let noticeTimer;
function message(value) {
  clearTimeout(noticeTimer);
  toast.textContent = value;
  toast.classList.add('shown');
  noticeTimer = setTimeout(() => toast.classList.remove('shown'), 2150);
}
function legacyCopy(value) {
  const area = document.createElement('textarea');
  area.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px;';
  area.value = value;
  const previous = document.activeElement;
  (panel.open ? panel : document.body).append(area);
  try {
    area.select();
    area.setSelectionRange(0, value.length);
    return document.execCommand('copy');
  } catch { return false; }
  finally { area.remove(); previous?.focus({preventScroll:true}); }
}
const copyMessages = {
  email: ['Đã sao chép email', 'Email copied'],
  phone: ['Đã sao chép số điện thoại', 'Phone number copied'],
  link: ['Đã sao chép liên kết', 'Link copied']
};
for (const button of document.querySelectorAll('[data-copy]')) {
  let resetTimer;
  button.addEventListener('click', async () => {
    const key = button.dataset.copy;
    const value = key === 'link' ? pageURL : button.parentElement.querySelector('a').getAttribute('href').split(':')[1];
    try { await navigator.clipboard.writeText(value); }
    catch {
      if (!legacyCopy(value)) {
        window.prompt(isEn() ? 'Copy this text' : 'Sao chép nội dung này', value);
        return;
      }
    }
    const mark = button.querySelector('use');
    mark.setAttribute('href', '#check');
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => mark.setAttribute('href', '#copy'), 1600);
    message(copyMessages[key][Number(isEn())]);
  });
}
if (typeof panel.showModal === 'function') {
  get('#showQR').setAttribute('aria-haspopup', 'dialog');
  get('#showQR').addEventListener('click', event => {
    event.preventDefault();
    toast.classList.remove('shown');
    panel.append(toast);
    panel.showModal();
  });
  get('#dismiss').addEventListener('click', () => panel.close());
  panel.addEventListener('click', event => {
    if (event.target !== panel) return;
    const rect = panel.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) panel.close();
  });
  panel.addEventListener('close', () => {
    toast.classList.remove('shown');
    document.body.append(toast);
  });
}
if (navigator.share) {
  get('#native').hidden = false;
  get('#native').addEventListener('click', async () => {
    try { await navigator.share({title: document.title, url: pageURL}); }
    catch (error) {
      if (error.name !== 'AbortError') message(isEn() ? 'Use Copy link to share.' : 'Hãy chọn Sao chép liên kết để chia sẻ.');
    }
  });
}
const theme = get('#theme');
function applyTheme(dark) {
  document.documentElement.classList.toggle('dark', dark);
  theme.setAttribute('aria-pressed', String(dark));
  get('meta[name="theme-color"]').content = dark ? '#06111b' : '#f8f7f1';
}
applyTheme(document.documentElement.classList.contains('dark'));
theme.addEventListener('click', () => {
  function toggle() {
    const dark = !document.documentElement.classList.contains('dark');
    applyTheme(dark);
    try { localStorage.setItem('gk-bio-theme', dark ? 'dark' : 'light'); } catch {}
  }
  if (!motion.matches || !document.startViewTransition) return toggle();
  const {left, top, width, height} = theme.getBoundingClientRect();
  document.documentElement.style.setProperty('--origin', (left + width/2) + 'px ' + (top + height/2) + 'px');
  document.startViewTransition(toggle);
});

const clock = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
});
function updateTime() {
  get('.location time').textContent = clock.format(new Date());
}
updateTime();
setInterval(updateTime, 15000);
document.body.classList.add('enhanced');

// Pause only the entrances that would otherwise play below the fold.
if (motion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.replace('queued', 'arrived');
      observer.unobserve(entry.target);
    }
  }, {rootMargin:'0px 0px 32px'});
  for (const el of document.querySelectorAll('.contact, .social, #featured, .cards a')) {
    if (el.getBoundingClientRect().top < innerHeight) continue;
    el.classList.add('queued');
    observer.observe(el);
  }
}

// Focusing a control must never wait for the entrance or replay it on blur.
get('main').addEventListener('focusin', event => {
  event.target.closest('.portfolio, .contact, .social, .cards a')?.classList.add('seen');
});

// The image and the reflected light move in opposite directions within the frame.
const portrait = get('.portrait');
const tracking = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
portrait.addEventListener('pointermove', event => {
  if (!tracking.matches || event.pointerType === 'touch') return;
  const bounds = portrait.getBoundingClientRect();
  portrait.style.setProperty('--x', (event.clientX - bounds.left) / bounds.width - .5);
  portrait.style.setProperty('--y', (event.clientY - bounds.top) / bounds.height - .5);
});
function resetPortrait() {
  portrait.style.removeProperty('--x');
  portrait.style.removeProperty('--y');
}
portrait.addEventListener('pointerleave', resetPortrait);
portrait.addEventListener('pointercancel', resetPortrait);
