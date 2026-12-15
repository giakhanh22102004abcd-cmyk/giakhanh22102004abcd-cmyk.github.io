'use strict';
const get = selector => document.querySelector(selector);
const pageURL = get('link[rel="canonical"]').href;
const panel = get('#sharePanel');
const lang = get('#lang');
const toast = get('.notice');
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
  get('#home').href = english ? '../?lang=en' : '../?lang=vi';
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
    setTimeout(() => mark.setAttribute('href', '#copy'), 1600);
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
document.body.classList.add('enhanced');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
if (!motion.matches) {
  const lights = get('.lights');
  for (let i = 0; i < 24; i++) {
    const spot = document.createElement('i');
    spot.style.cssText = '--top:' + (12 + (i * 19.7) % 85) + '%;--left:' +
      ((i * 43.4 + 3) % 98) + '%;--size:' + (1.5 + i % 3) + 'px;--offset:-' + (i * .73) + 's';
    lights.append(spot);
  }
  const bee = get('.bee');
  let flight;
  bee.addEventListener('click', () => {
    if (motion.matches || !bee.animate || flight?.playState === 'running') return;
    flight = bee.animate([
      {transform:'translate(0,0)'},
      {transform:'translate(4vw,3vh) scaleX(-1)'},
      {transform:'translate(21vw,6vh) scaleX(-1) rotate(-13deg)'},
      {transform:'translate(32vw,-2vh) scaleX(-1)'},
      {transform:'translate(33vw,-4vh)'},
      {transform:'translate(15vw,-2vh) rotate(-15deg)'},
      {transform:'translate(0,0)'}
    ], {duration:3200,easing:'ease-in-out'});
  });
}
