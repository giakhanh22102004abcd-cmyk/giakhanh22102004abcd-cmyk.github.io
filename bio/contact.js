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
let live = null, front = true, dialling = false;          // live: the card as an object, once the browser draws it; dialling: its back shows a code that rings him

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
  dial: dialling, scan: dialling ? say(['Quét để', 'gọi ngay'], ['Scan to', 'call me']) : say(['Quét để', 'liên hệ'], ['Scan to', 'contact me']), city: dialling ? say('0941 761 768', '+84 941 761 768') : say('Đà Nẵng, Việt Nam', 'Da Nang, Vietnam')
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
  const mail = get('[data-mail]');
  mail.href = `${mail.href.split('?')[0]}?subject=${encodeURIComponent(say('Trao đổi công việc', 'Let’s talk about work'))}&body=${encodeURIComponent(say('Chào Khánh,\n\n', 'Hi Khánh,\n\n'))}`;
  showSide(front);
  nameCall();
  live?.speak(words());
}

/* Two sides of a card ------------------------------------------------------- */
let settled;
function showSide(state) {
  front = state;
  desk.classList.toggle('turned', !front);
  flip.lastElementChild.textContent = front ? say('Mã QR', 'QR code') : say('Lật lại', 'Flip back');
  card.setAttribute('aria-label', front
    ? say('Danh thiếp của Đặng Gia Khánh, AI Engineer. Lật xem mã QR', 'Business card of Đặng Gia Khánh, AI Engineer. Flip to see the QR code')
    : dialling ? say('Mặt sau danh thiếp, có mã QR gọi số 0941 761 768. Lật lại mặt trước', 'Back of the card, with a QR code that calls +84 941 761 768. Flip to the front')
    : say('Mặt sau danh thiếp, có mã QR mở trang này. Lật lại mặt trước', 'Back of the card, with a QR code that opens this page. Flip to the front'));
  clearTimeout(settled);
  if (front) settled = setTimeout(() => setCode(false), 1300); else fetchPicture();
}
const turn = () => live ? live.flip() : showSide(!front);
const bringCard = () => { if (card.getBoundingClientRect().top < 0) scrollTo({top: 0, behavior: calm.matches ? 'auto' : 'smooth'}); };
/* The code on the back opens this page or, for a visitor at a computer, rings him from the visitor's telephone. */
const calling = get('.call small');
const nameCall = () => { calling.textContent = dialling ? say('Gọi từ máy này', 'Call from here') : say(calling.dataset.vi, calling.dataset.en); };
function setCode(calls) {
  if (dialling === calls) return;
  dialling = calls;
  desk.classList.toggle('calls', calls);
  nameCall();
  live?.code(words());
}
card.addEventListener('turned', event => showSide(event.detail.front));
card.addEventListener('click', () => { if (!live) turn(); });
flip.addEventListener('click', () => {
  turn();
  bringCard();
});
addEventListener('keydown', event => { if (event.key === 'Escape' && !front) turn(); });
const openQR = () => { if (location.hash === '#qr' && front) turn(); };
addEventListener('hashchange', openQR);

/* Save, copy, share --------------------------------------------------------- */
const toast = get('.notice');
let noticeTimer;
function message(value, {done = false, time = 2600} = {}) {
  clearTimeout(noticeTimer);
  toast.classList.remove('did');
  toast.lastElementChild.textContent = value;
  toast.classList.add('show');
  if (done) { void toast.offsetWidth; toast.classList.add('did'); }
  noticeTimer = setTimeout(() => toast.classList.remove('show'), time);
}
// A state that lasts for a moment, and starts anew when it is asked for again
const states = new WeakMap();
function briefly(el, state, time) {
  const running = states.get(el) || {}; states.set(el, running);
  clearTimeout(running[state]); el.classList.remove(state); void el.getBoundingClientRect(); el.classList.add(state);
  running[state] = setTimeout(() => el.classList.remove(state), time);
}
for (const el of all('.reach a, .reach button, .tools button, .reachable>*, .picture')) el.addEventListener('pointerdown', event => { if (!event.button) briefly(el, 'act', 950); });
// iPhones open the contact sheet straight away when the card is a plain link.
// Browsers inside Facebook, Zalo and the like may hold files back, so there the way out is named as well.
const keep = get('.save'), iPhone = /iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
const inApp = /FBA[NV]|FB_IAB|Instagram|Zalo|TikTok|musical_ly|BytedanceWebview|Line\//i.test(navigator.userAgent);
if (iPhone) keep.removeAttribute('download');
keep.addEventListener('click', () => {
  briefly(keep, 'did', 2600);
  live?.offer();                                              // the card on the desk is held out to whoever takes it
  if (inApp) message(say('Chưa lưu được? Bấm dấu ba chấm, chọn mở bằng trình duyệt', 'Not saved? Tap the three dots and open in your browser'), {time: 7000});
  else if (!iPhone) message(say('Mở tệp vừa tải để lưu số của Khánh', 'Open the downloaded file to save my number'), {done: true, time: 3600});
});

function legacyCopy(value) {
  const area = document.createElement('textarea'), previous = document.activeElement;
  area.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
  area.value = value;
  document.body.append(area);
  try { area.select(); area.setSelectionRange(0, value.length); return document.execCommand('copy'); }
  catch { return false; }
  finally { area.remove(); previous?.focus({preventScroll: true}); }
}
async function copy(value, done, time) {
  try { await navigator.clipboard.writeText(value); }
  catch { if (!legacyCopy(value)) { window.prompt(say('Sao chép nội dung này', 'Copy this text'), value); return false; } }
  message(done, {done: true, time});
  if (front) live?.glance();
  return true;
}
for (const button of all('[data-copy]')) {
  button.addEventListener('click', async () => {
    const phone = button.dataset.copy === 'phone', value = phone ? say('0941761768', '+84941761768') : button.parentElement.querySelector('a').getAttribute('href').split(/[:?]/)[1];
    if (!await copy(value, phone ? say('Đã sao chép số điện thoại', 'Phone number copied') : say('Đã sao chép email', 'Email copied'))) return;
    briefly(button, 'did', 1900);
    const name = button.querySelector('small');
    if (name) { name.textContent = say('Đã chép', 'Copied'); clearTimeout(button.timer); button.timer = setTimeout(() => { name.textContent = say(name.dataset.vi, name.dataset.en); }, 1900); }
  });
}
// A computer often has nothing to make a call with. There the number is copied, and the card turns to a code that rings him
// from the visitor's telephone. Pressed again while the code is up, the computer tries to call by itself.
get('.call').addEventListener('click', async event => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const show = live && !(dialling && !front);
  if (show) { event.preventDefault(); setCode(true); if (front) turn(); else showSide(false); bringCard(); }
  await copy(say('0941761768', '+84941761768'), show ? say('Đã chép số. Quét mã trên thẻ để gọi', 'Number copied. Scan the code to call') : say('Đã chép số 0941 761 768', 'Copied +84 941 761 768'), 4200);
});

// Whoever gets it sees his name and his number at once. A computer copies the same words and turns the card to the QR code.
const send = async () => {
  const {name, role, phone} = words(), text = say(`${name}, ${role}. Gọi ${phone} hoặc xem ở đây:`, `${name}, ${role}. Call ${phone} or have a look:`);
  if (navigator.share && matchMedia('(hover: none)').matches) {
    try { return await navigator.share({title: `${name} · ${role}`, text, url: pageURL}); }
    catch (error) { if (error.name === 'AbortError') return; }
  }
  if (innerWidth >= 760) { setCode(false); if (front) turn(); }
  copy(`${text} ${pageURL}`, say('Đã chép tên, số và link. Dán là gửi được', 'Name, number and link copied. Paste to send'));
};
get('#send').addEventListener('click', send);

/* The card as a picture, for a chat. A telephone hands it on to Zalo or Messenger, a computer saves it. Browsers inside other
   apps often can do neither: there it is shown large, to be held and saved. */
const picture = get('.picture'), sheet = get('.sheet'), touch = matchMedia('(hover: none)');
let photo = null;
function fetchPicture() {
  if (photo || !touch.matches) return;
  photo = fetch(picture.href).then(answer => answer.ok ? answer.blob() : null).then(blob => { photo = blob && new File([blob], picture.download, {type: 'image/jpeg'}); }).catch(() => { photo = null; });
}
picture.addEventListener('click', async event => {
  if (!touch.matches) { message(say('Đã lưu ảnh danh thiếp. Kéo vào Zalo, Messenger là gửi được', 'Card picture saved. Drop it into any chat to send'), {done: true, time: 4200}); return; }
  if (!sheet.showModal) return;
  event.preventDefault();
  if (photo instanceof File && navigator.canShare?.({files: [photo]})) {
    try { return await navigator.share({files: [photo]}); }
    catch (error) { if (error.name === 'AbortError') return; }
  }
  sheet.querySelector('img').src = picture.href;
  sheet.showModal();
});
sheet.addEventListener('click', event => { if (event.target.tagName !== 'IMG') sheet.close(); });

/* The small call button of a phone: there only while the large one is not. */
const bar = get('.reachable');
bar.querySelector('button').addEventListener('click', send);
if (window.IntersectionObserver) {
  bar.classList.add('away'); bar.hidden = false;
  new IntersectionObserver(([entry]) => bar.classList.toggle('away', entry.isIntersecting), {threshold: .55}).observe(get('.call'));
}

/* What he worked on last, straight from GitHub. Without an answer the line stays as it is written in the page. */
const WORK = {
  'beehive-audio-classification': ['AI nghe tiếng tổ ong', 'beehive audio AI'], 'durian-leaf-disease-classification': ['AI xem bệnh lá sầu riêng', 'durian leaf AI'], 'D-n-y-sinh': ['dự án y sinh', 'health AI project'],
  'stroke-risk-explainer': ['AI về nguy cơ đột quỵ', 'stroke risk AI'], 'AI-bproduction': ['AI dựng video quảng cáo', 'AI for ad videos'], 'AttendSift-AI': ['AI chấm công', 'attendance AI'], 'aio-main-': ['AI tra cứu PDF', 'PDF search AI'],
  'D-n-HR-Hoanh-': ['quản lý thực tập sinh', 'intern manager'], 'Retail-Analytics-Forecasting-main': ['dự báo doanh thu', 'sales forecasting'], 'D-n-coffee': ['dự án cà phê', 'coffee project']
};
async function latest() {
  let repos = null;
  try { const kept = JSON.parse(store.get('gk-bio-work')); if (Date.now() - kept.at < 36e5) repos = kept.repos; } catch {}      // asked once an hour at most
  if (!repos) {
    const answer = await fetch('https://api.github.com/users/giakhanh22102004abcd-cmyk/repos?sort=pushed&per_page=12', {signal: AbortSignal.timeout?.(5000)});
    if (!answer.ok) return;
    repos = (await answer.json()).filter(repo => WORK[repo.name]).map(repo => [repo.name, repo.pushed_at]);
    store.set('gk-bio-work', JSON.stringify({at: Date.now(), repos}));
  }
  if (!repos.length) return;
  const [name, when] = repos[0], day = time => Math.floor((time + 7 * 36e5) / 864e5), ago = day(Date.now()) - day(Date.parse(when));       // days as they are counted in Vietnam
  if (!(ago >= 0 && ago < 14)) return;
  const line = get('#github small'), vi = ['Hôm nay', 'Hôm qua'][ago] || `${ago} ngày trước`, en = ['Today', 'Yesterday'][ago] || `${ago} days ago`;
  line.dataset.vi = `${vi}: ${WORK[name][0]}`; line.dataset.en = `${en}: ${WORK[name][1]}`; line.textContent = say(line.dataset.vi, line.dataset.en);
}
addEventListener('load', () => setTimeout(() => latest().catch(() => {}), 600));

/* A tick in the hand when something is pressed, on phones that can; and when the card that was turned lies still again. */
if (navigator.vibrate) card.addEventListener('rested', () => { if (matchMedia('(hover: none)').matches && navigator.userActivation?.hasBeenActive !== false) navigator.vibrate(8); });
if (navigator.vibrate) for (const el of all('.reach a, .reach button, .card, .reachable>*')) el.addEventListener('click', event => { if (event.detail && matchMedia('(hover: none)').matches) navigator.vibrate(12); });

/* Day and night ------------------------------------------------------------- */
const theme = get('#theme');
function applyTheme(dark) {
  root.classList.toggle('dark', dark);
  theme.setAttribute('aria-pressed', dark);
  get('meta[name="theme-color"]').content = dark ? '#2b221b' : '#d9d1c8';
  live?.night(dark);
}
// A page that stays open lights the lamp when evening comes, unless the visitor has chosen the light.
document.addEventListener('visibilitychange', () => { if (!document.hidden && !store.get('gk-bio-theme') && evening() !== root.classList.contains('dark')) applyTheme(evening()); });
theme.addEventListener('click', () => {
  const dark = !root.classList.contains('dark');
  briefly(root, 'dusk', 700);                                 // the words change with the light, not before it
  applyTheme(dark);
  store.set('gk-bio-theme', dark ? 'dark' : 'light');
});

// Someone abroad whose device knows no Vietnamese starts in English.
const abroad = ![...navigator.languages || []].some(code => /^vi/i.test(code)) && new Date().getTimezoneOffset() !== -420 && !/bot|crawl|spider/i.test(navigator.userAgent);
changeLanguage((new URL(location.href).searchParams.get('lang') || store.get('gk-bio-language') || (abroad ? 'en' : 'vi')) === 'en');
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

/* iPhones want a yes before a page may know how they are held. */
const tilt = get('#tilt');
tilt.addEventListener('click', async () => {
  const yes = await live?.follow();
  tilt.hidden = true;
  message(yes ? say('Nghiêng máy để nhìn quanh', 'Tilt your phone to look around') : say('Máy chưa cho phép. Bạn vuốt ngang trên ảnh nhé', 'Not allowed here. Swipe across the photo instead'), {time: 3600});
});

/* The living picture. If it cannot be drawn, or takes too long, the photographed card is shown. */
const settle = () => { live = null; setCode(false); tilt.hidden = true; card.style.translate = ''; root.classList.remove('arriving'); desk.classList.remove('alive'); };
card.addEventListener('lost', settle);
card.addEventListener('landed', () => briefly(get('.call'), 'act', 950));       // once, when everything has come to rest, the telephone rings
if (root.classList.contains('arriving')) {
  setTimeout(() => root.classList.remove('arriving'), 3500);
  Promise.resolve().then(() => window.liveDesk({desk, things: portrait, card, reach: get('.reach'), words, still: calm.matches, state: () => ({dark: root.classList.contains('dark'), front, landed: !root.classList.contains('arriving')})}))
    .then(picture => { live = picture; tilt.hidden = !live.asks; }).catch(settle);
}
