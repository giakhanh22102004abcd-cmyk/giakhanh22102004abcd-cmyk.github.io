'use strict';
const get = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const root = document.documentElement, desk = get('.desk'), card = get('.card'), flip = get('#flip');
const pageURL = get('link[rel="canonical"]').href;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const store = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch {} }
};
let live = null, front = true;          // live: the card as an object, once the browser draws it

/* Language ---------------------------------------------------------------- */
const lang = get('#lang');
const isEn = () => root.lang === 'en';
const say = (vi, en) => isEn() ? en : vi;
const translated = all('[data-en]'), labelled = all('[data-label]'), portrait = get('.things');
for (const el of translated) el.dataset.vi = el.textContent;
for (const el of labelled) el.dataset.ariaVi = el.getAttribute('aria-label');
portrait.dataset.altVi = portrait.alt;
const words = () => ({
  name: 'Đặng Gia Khánh', role: 'AI Engineer', phone: say('0941 761 768', '+84 941 761 768'), email: 'khanhdgqe180087@fpt.edu.vn',
  scan: say(['Quét để', 'liên hệ'], ['Scan to', 'contact me']), city: say('Đà Nẵng, Việt Nam', 'Da Nang, Vietnam')
});
function changeLanguage(english) {
  root.lang = english ? 'en' : 'vi';
  document.title = say('Đặng Gia Khánh · Danh thiếp', 'Đặng Gia Khánh · Business card');
  for (const el of translated) el.textContent = english ? el.dataset.en : el.dataset.vi;
  for (const el of labelled) {
    const label = english ? el.dataset.label : el.dataset.ariaVi;
    el.setAttribute('aria-label', label);
    if (el.tagName === 'BUTTON') el.title = label;
  }
  portrait.alt = english ? portrait.dataset.alt : portrait.dataset.altVi;
  lang.lang = english ? 'vi' : 'en';
  lang.querySelector('span').textContent = english ? 'VI' : 'EN';
  lang.setAttribute('aria-label', say('EN, switch to English', 'VI, chuyển sang tiếng Việt'));
  get('.more a').href = '../?lang=' + root.lang;
  showSide(front);
  live?.speak(words());
}

/* Two sides of a card ------------------------------------------------------- */
function showSide(state) {
  front = state;
  desk.classList.toggle('turned', !front);
  flip.lastElementChild.textContent = front ? say('Mã QR', 'QR code') : say('Lật lại', 'Flip back');
  card.setAttribute('aria-label', front
    ? say('Danh thiếp của Đặng Gia Khánh, AI Engineer. Lật xem mã QR', 'Business card of Đặng Gia Khánh, AI Engineer. Flip to see the QR code')
    : say('Mặt sau danh thiếp, có mã QR mở trang này. Lật lại mặt trước', 'Back of the card, with a QR code that opens this page. Flip to the front'));
}
const turn = () => live ? live.flip() : showSide(!front);
card.addEventListener('turned', event => showSide(event.detail.front));
card.addEventListener('click', () => { if (!live) turn(); });
flip.addEventListener('click', () => {
  turn();
  if (card.getBoundingClientRect().top < 0) scrollTo({top: 0, behavior: calm.matches ? 'auto' : 'smooth'});
});
addEventListener('keydown', event => { if (event.key === 'Escape' && !front) turn(); });
const openQR = () => { if (location.hash === '#qr' && front) turn(); };
addEventListener('hashchange', openQR);

/* Save, copy, share --------------------------------------------------------- */
const toast = get('.notice');
let noticeTimer;
function message(value, time = 2600) {
  clearTimeout(noticeTimer);
  toast.textContent = value;
  toast.classList.add('show');
  noticeTimer = setTimeout(() => toast.classList.remove('show'), time);
}
// iPhones open the contact sheet straight away when the card is a plain link.
// Browsers inside Facebook, Zalo and the like may hold files back, so there the way out is named as well.
const keep = get('.keep'), iPhone = /iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
const inApp = /FBA[NV]|FB_IAB|Instagram|Zalo|TikTok|musical_ly|BytedanceWebview|Line\//i.test(navigator.userAgent);
if (iPhone) keep.removeAttribute('download');
if (inApp) keep.addEventListener('click', () => message(say('Chưa lưu được? Bấm dấu ba chấm, chọn mở bằng trình duyệt', 'Not saved? Tap the three dots and open in your browser'), 7000));
else if (!iPhone) keep.addEventListener('click', () => message(say('Mở tệp vừa tải để lưu số của Khánh', 'Open the downloaded file to save my number')));

function legacyCopy(value) {
  const area = document.createElement('textarea'), previous = document.activeElement;
  area.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
  area.value = value;
  document.body.append(area);
  try { area.select(); area.setSelectionRange(0, value.length); return document.execCommand('copy'); }
  catch { return false; }
  finally { area.remove(); previous?.focus({preventScroll: true}); }
}
async function copy(value, done) {
  try { await navigator.clipboard.writeText(value); }
  catch { if (!legacyCopy(value)) { window.prompt(say('Sao chép nội dung này', 'Copy this text'), value); return false; } }
  message(done);
  live?.glance();
  return true;
}
for (const button of all('[data-copy]')) {
  let reset;
  button.addEventListener('click', async () => {
    const value = button.parentElement.querySelector('a').getAttribute('href').split(':')[1];
    if (!await copy(value, button.dataset.copy === 'phone' ? say('Đã sao chép số điện thoại', 'Phone number copied') : say('Đã sao chép email', 'Email copied'))) return;
    const mark = button.querySelector('use');
    mark.setAttribute('href', '#check');
    clearTimeout(reset);
    reset = setTimeout(() => mark.setAttribute('href', '#copy'), 1600);
  });
}
get('#send').addEventListener('click', async () => {
  if (navigator.share) {
    try { return await navigator.share({title: say('Danh thiếp của Đặng Gia Khánh', 'Business card of Đặng Gia Khánh'), url: pageURL}); }
    catch (error) { if (error.name === 'AbortError') return; }
  }
  copy(pageURL, say('Đã sao chép liên kết', 'Link copied'));
});

/* Day and night ------------------------------------------------------------- */
const theme = get('#theme');
function applyTheme(dark) {
  root.classList.toggle('dark', dark);
  theme.setAttribute('aria-pressed', dark);
  get('meta[name="theme-color"]').content = dark ? '#2b221b' : '#d9d1c8';
  live?.night(dark);
}
theme.addEventListener('click', () => {
  const dark = !root.classList.contains('dark');
  applyTheme(dark);
  store.set('gk-bio-theme', dark ? 'dark' : 'light');
});

changeLanguage((new URL(location.href).searchParams.get('lang') || store.get('gk-bio-language')) === 'en');
lang.addEventListener('click', () => {
  changeLanguage(!isEn());
  store.set('gk-bio-language', root.lang);
  const url = new URL(location.href);
  if (!url.searchParams.has('lang')) return;
  url.searchParams.set('lang', root.lang);
  try { history.replaceState(null, '', url); } catch {}
});
applyTheme(root.classList.contains('dark'));
openQR();

/* The living picture. If it cannot be drawn, or takes too long, the photographed card is shown. */
const settle = () => { live = null; card.style.translate = ''; root.classList.remove('arriving'); desk.classList.remove('alive'); };
card.addEventListener('lost', settle);
if (root.classList.contains('arriving')) {
  setTimeout(() => root.classList.remove('arriving'), 3500);
  Promise.resolve().then(() => window.liveDesk({desk, things: portrait, card, reach: get('.reach'), words, still: calm.matches, state: () => ({dark: root.classList.contains('dark'), front, landed: !root.classList.contains('arriving')})}))
    .then(picture => { live = picture; }).catch(settle);
}
