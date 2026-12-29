'use strict';
const get = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const root = document.documentElement, desk = get('.desk'), plate = get('#plate'), pass = get('.pass'), shelf = get('.shelf');
const pageURL = get('link[rel="canonical"]').href;
const calm = matchMedia('(prefers-reduced-motion: reduce)'), mouse = matchMedia('(hover: hover) and (pointer: fine)'), broad = matchMedia('(min-width: 760px) and (min-aspect-ratio: 9/10)');
const store = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch {} }
};
let live = null, robot = null, blocks = null, raised = null, tiles = null, board = null, asked = '';          // live: the room as a place, once the browser draws it; robot, blocks, raised (the figures of his number), tiles (the keys below it), board (the slab under the list): what else is drawn in it; asked: which code is up, '' being the way to this page

/* The number is made of solid figures: five layers behind the text are their sides. --nx and --ny say where the eye is, seen from the number. */
const figures = get('.number');
for (let k = 5; k; k--) { const side = document.createElement('i'), text = figures.lastElementChild; side.setAttribute('aria-hidden', 'true'); side.style.setProperty('--k', k); side.dataset.en = text.dataset.en; side.textContent = text.textContent; text.before(side); }
const slabs = all('.call, .reach .key, .rows');
function stand() {
  const it = get('.things').getBoundingClientRect(), said = what => parseFloat(getComputedStyle(desk).getPropertyValue(what)) || 0, m = it.width / said('--tw'); if (!it.width) return;
  const eye = {x: it.left + (said('--him') - said('--tx')) * m, y: it.top + said('--ty') * m}, own = figures.getBoundingClientRect(), areas = slabs.map(slab => slab.getBoundingClientRect());
  figures.style.setProperty('--nx', `${(eye.x - own.left).toFixed(1)}px`); figures.style.setProperty('--ny', `${(eye.y - own.top).toFixed(1)}px`);
  slabs.forEach((slab, i) => { slab.style.setProperty('--bx', `${(eye.x - areas[i].left - areas[i].width / 2).toFixed(1)}px`); slab.style.setProperty('--by', `${(eye.y - areas[i].top - areas[i].height / 2).toFixed(1)}px`); });
  desk.classList.add('solid');
}
stand(); if (window.ResizeObserver) { const seen = new ResizeObserver(() => { largePrint(); stand(); }); seen.observe(desk); seen.observe(figures); } else addEventListener('resize', () => { largePrint(); stand(); });

/* Language ---------------------------------------------------------------- */
const lang = get('#lang');
const isEn = () => root.lang === 'en';
const say = (vi, en) => isEn() ? en : vi;
const NUMBER = ['0941 761 768', '+84 941 761 768'], EMAIL = 'khanhdgqe180087@fpt.edu.vn';
const translated = all('[data-en]'), labelled = all('[data-label]'), pictures = all('[data-alt]');
for (const el of translated) el.dataset.vi = el.textContent;
for (const el of labelled) el.dataset.ariaVi = el.getAttribute('aria-label');
for (const el of pictures) el.dataset.altVi = el.alt;
function changeLanguage(english) {
  root.lang = english ? 'en' : 'vi';
  for (const el of translated) el.textContent = english ? el.dataset.en : el.dataset.vi;
  for (const el of labelled) {
    const label = english ? el.dataset.label : el.dataset.ariaVi;
    el.setAttribute('aria-label', label);
    if (el.tagName === 'BUTTON') el.title = label;
  }
  for (const el of pictures) el.alt = english ? el.dataset.alt : el.dataset.altVi;
  lang.lang = english ? 'vi' : 'en';
  lang.querySelector('span').textContent = english ? 'VI' : 'EN';
  lang.setAttribute('aria-label', say('EN, switch to English', 'VI, chuyển sang tiếng Việt'));
  const site = get('#website'), front = site.querySelector('img'), seen = `xem/trang${english ? '-en' : ''}.webp?v=2`; site.href = '../?lang=' + root.lang;
  if (front.getAttribute('src') !== seen) front.src = seen;
  const mail = get('[data-mail]');
  mail.href = `${mail.href.split('?')[0]}?subject=${encodeURIComponent(say('Trao đổi công việc', 'Let’s talk about work'))}&body=${encodeURIComponent(say('Chào Khánh,\n\n', 'Hi Khánh,\n\n'))}`;
  get('#text').href = `sms:+84941761768?&body=${encodeURIComponent(say('Chào Khánh, mình xem trang của bạn và muốn trao đổi. Mình là ', 'Hi Khánh, I found your page and would like to talk. I am '))}`;
  nameCodes(); tellTime(); tellAbout(true); leadOn();
}

/* Whether he is about: by the clock of Da Nang from six in the morning until eleven at night. While he is, his robot is up; while he is not, it sleeps.
   He can say otherwise himself (SWITCH, the number of an issue in the repository of this page): closed, he is off until the next morning; opened again, he is there. */
const HOURS = [6, 23], SWITCH = 57, sign_ = get('#about'); let flipped = null, present = null;
const clockThere = (at = Date.now()) => new Date(at + 252e5);
function isAbout() {
  const now = Date.now(), hour = clockThere().getUTCHours();
  if (flipped?.on && now - flipped.at < 108e5) return true;
  if (flipped && !flipped.on) { const morning = clockThere(flipped.at); morning.setUTCHours(HOURS[0], 0, 0, 0); if (now < morning - 252e5 + (morning - 252e5 > flipped.at ? 0 : 864e5)) return false; }
  return hour >= HOURS[0] && hour < HOURS[1];
}
function tellAbout(again) {
  const on = isAbout(); if (on === present && !again) return; const turned = present !== null && on !== present; present = on; root.classList.toggle('off', !on); sign_.className = `about ${on ? 'on' : 'gone'}`;
  sign_.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24">${on ? '<circle cx="12" cy="12" r="7"/>' : '<path d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a.7.7 0 0 0-.9-.9 9.9 9.9 0 1 0 12.9 12.9.7.7 0 0 0-.9-.9z"/>'}</svg><span>${on ? 'Online' : 'Off'}</span><em>${on ? say(', gọi được ngay', ', you can call him now') : say(', nhắn tin nhé', ', please write to him')}</em>`; sign_.hidden = false; const ready = get('#ready'); ready.textContent = on ? say('Khánh đang online', 'Online now') : say('Khánh đang nghỉ', 'Off right now'); ready.hidden = false; if (turned) robot?.off?.(!on);
}
async function askSwitch() {
  if (!SWITCH || document.hidden) return; try { const kept = JSON.parse(sessionStorage.getItem('gk-bio-off') || 'null'); if (kept && Date.now() - kept.asked < 24e4) { flipped = kept.flipped; return tellAbout(); } } catch {}
  try {
    const answer = await fetch(`https://api.github.com/repos/giakhanh22102004abcd-cmyk/giakhanh22102004abcd-cmyk.github.io/issues/${SWITCH}`, {signal: AbortSignal.timeout?.(5000)}); if (!answer.ok) return; const {state, closed_at, updated_at} = await answer.json();
    flipped = {on: state === 'open', at: Date.parse(state === 'open' ? updated_at : closed_at)}; tellAbout(); sessionStorage.setItem('gk-bio-off', JSON.stringify({asked: Date.now(), flipped}));
  } catch {}
}
tellAbout(); askSwitch(); setInterval(() => { tellAbout(); askSwitch(); }, 6e4);

/* Whoever looks at this from another part of the world sees what time it is where he is, before ringing him in the middle of the night */
const away = new Date().getTimezoneOffset() !== -420, there = get('#there');
function tellTime() { if (away) { there.textContent = new Date().toLocaleTimeString(say('vi-VN', 'en-US'), {timeZone: 'Asia/Ho_Chi_Minh', hour: 'numeric', minute: '2-digit'}); there.hidden = false; } }
if (away) setInterval(tellTime, 15000);

/* While one is on another page, to call or to write, the number stays in sight on the tab of this one */
const named = document.title;
document.addEventListener('visibilitychange', () => { document.title = document.hidden ? `${say(...NUMBER)} · ${say('Gọi Khánh', 'Call Khánh')}` : named; });

/* A computer hands over to the telephone in the visitor's hand ------------------
   The sign on the wall turns over and shows a code that rings him, writes to him or keeps his number. Pressed again while its
   code is up, a key does the same from the computer itself. Where there is no sign, the code comes up on a sheet. */
const CODES = {                                             // how many dots wide, the dots, how far the sign in the middle reaches, the sign
    call: [29, '/suL/Bd9UG6XkLt1wDXbrRyuwW85B/qqr+APsAASJEHfzSLk0fXihbD3y+XxOTXKM4igraIJPreHMEdakMEMcsFp3RGmEkUOOChm/oBoxFf5WKuQSicfujxP3dQ4vW6EY2METmev5fAnAA==', 3, 'M7 3H4.9a2 2 0 0 0-2 2.3A18.4 18.4 0 0 0 18.7 21a2 2 0 0 0 2.3-2v-2.5a2 2 0 0 0-1.6-2l-3.4-.8a1.9 1.9 0 0 0-1.8.5l-1.6 1.6a15.4 15.4 0 0 1-4.5-4.5l1.5-1.5a2 2 0 0 0 .6-1.9L9 4.4A2 2 0 0 0 7 3Z'],
    text: [33, '/ucOv8EdqFButO3rt0/Q9duu3rrsEor1B/qqqv4BhIQABhI5qtp/Xby4gr0ihSpsGEjzl3cKACqvixsDQo2rtdJb/nHIenCMVclI9kxAJ66hZPd2m5yuSd4MSvik81kJyCEl4whk+IBS+ET/m7lqEFdkUdugOF+t0NUqlukhF6cEeR6g/koC6QA=', 3, 'M6 3.5h12a3.5 3.5 0 0 1 3.5 3.5v7a3.5 3.5 0 0 1-3.5 3.5h-6.5L6.5 21.5v-4H6A3.5 3.5 0 0 1 2.5 14V7A3.5 3.5 0 0 1 6 3.5ZM8 10.5v.01M12 10.5v.01M16 10.5v.01'],
    save: [49, '/pHkNsi/wT81kX/Qbpwixvprt11s0cKl262YPzTC7BXisaQxB/qqqqqq/gGjvGk3AIu6k/O8/K5dRQdonjyvaSkQaJkXCVWUvVB+bq758KWqCMcQG4Q5ZkooRGkYNYz0etciaTWw3aqCrfbfjRql3KJnMdaWpfPzuYNc+lf9PPedR/h5UruVvqlf1eP4EYBMbVsSyv5StOaonG5nG0JHQ+q1/7d/BTU5QzivYyOrz92qLo0OFVjd5hrDpMoHCHLoNvAzXjeZFtO+dsxkduWhhhex/RLj5BgLgHvzaW5rL84ewRuu0102HEEb+bVR9kTg3Vwt0ojiFHfqhvoAWOUeLMY/uIavXKpQQ0bENvFLrD6+Ge+t00D5WD/O6CbWDh5PBIsPHXsu/vdUcK7XgA==', 4, 'M13.75 7.5a4.25 4.25 0 1 1-8.5 0a4.25 4.25 0 1 1 8.5 0M2 21v-1.5a5 5 0 0 1 5-5h5a5 5 0 0 1 5 5V21M20 7v6m-3-3h6']
};
const SCAN = {
  call: {key: get('.call'), title: ['Quét để gọi ngay', 'Scan to call me'], again: ['Gọi từ máy này', 'Call from here'], does: ['gọi số 0941 761 768', 'call +84 941 761 768'], told: ['Đã chép số. Quét mã để gọi bằng điện thoại', 'Number copied. Scan the code to call']},
  text: {key: get('#text'), title: ['Quét để nhắn tin', 'Scan to text me'], again: ['Từ máy này', 'From here'], does: ['nhắn tin cho số 0941 761 768', 'text +84 941 761 768'], told: ['Đã chép số. Quét mã để nhắn tin', 'Number copied. Scan the code to text']},
  save: {key: get('.save'), title: ['Quét để lưu số', 'Scan to save me'], again: ['Tải tệp', 'Get file'], does: ['lưu tên, số và email của Khánh', 'save my name, phone and email'], told: ['Quét mã để lưu số vào điện thoại', 'Scan the code to save my number']}
};
const nameCodes = () => {
  for (const which in SCAN) { const word = SCAN[which].key.querySelector('[data-en]'); word.textContent = asked === which && desk.classList.contains('turned') ? say(...SCAN[which].again) : say(word.dataset.vi, word.dataset.en); }
  const {title, does} = SCAN[asked] || {title: ['Quét để liên hệ', 'Scan to contact me'], does: ['mở trang này trên điện thoại', 'open this page on a phone']};
  get('#scan').textContent = say(...title);
  if (asked) get('.back b').textContent = say(...title);
  plate.title = say('Xem mã to hơn', 'See a larger code'); plate.setAttribute('aria-label', say(`${title[0]}. Mã QR để ${does[0]}, bấm để xem to hơn`, `${title[1]}. QR code to ${does[1]}, press to see it larger`));
};
function drawCode(svg, which) {
  const [n, code, half, sign] = CODES[which], bits = atob(code), mid = (n - 1) / 2, k = (2 * half + .1) / 24; let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const at = y * n + x, eye = (x < 7 || x > n - 8) && y < 7 || x < 7 && y > n - 8;
    if (!eye && !(Math.abs(x - mid) <= half && Math.abs(y - mid) <= half) && bits.charCodeAt(at >> 3) >> 7 - at % 8 & 1) d += `M${x} ${y}h1v1h-1z`;
  }
  const eyes = [[0, 0], [n - 7, 0], [0, n - 7]].map(([x, y]) => `<rect class="line" x="${x + .5}" y="${y + .5}" width="6" height="6" rx="1.1" stroke-width="1"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx=".7"/>`).join('');
  svg.setAttribute('viewBox', '0 0 53.4 53.4');
  svg.innerHTML = `<rect class="line" x=".75" y=".75" width="51.9" height="51.9" rx="3.7" stroke-width="1.1"/><g transform="translate(6.2 6.2) scale(${41 / n})"><path shape-rendering="crispEdges" d="${d}"/>${eyes}<path class="line" transform="translate(${n / 2 - 12 * k} ${n / 2 - 12 * k}) scale(${k})" stroke-width="2.5" d="${sign}"/></g>`;
}
const sides = all('.sides button');
function setCode(which) {
  asked = which;
  if (which) for (const svg of all('.code')) drawCode(svg, which);
  if (!pass.open) desk.classList.toggle('turned', !!which && broad.matches);
  pass.classList.toggle('asked', !!which);
  for (const side of sides) side.setAttribute('aria-pressed', side.value === which);
  nameCodes();
}
// The robot holds the card up, or else it comes out of what was pressed, and turns over on its way; the sign itself leaves the wall. As long as it is shown to somebody, the screen of a telephone stays awake.
let awake = null, before = '', going = false, tidy = 0; const layers = [];      // layers: what lies over the page, the last one on top; going: this page is on its way back by itself
const touch = matchMedia('(hover: none)');
// On a telephone the key that leads back closes what was opened last, and does not leave the page
// Each thing that lies over it has its own place in the history of the browser, which knows how many lie there (over). What is closed and opened again in a hurry keeps that place: so the page never steps back further than it has gone
const deep = () => history.state?.over || 0, over_ = thing => { layers.push(thing); if (deep() < layers.length) history.pushState({over: layers.length}, ''); }, under_ = thing => { const at = layers.indexOf(thing); if (at < 0) return; layers.splice(at, 1); clearTimeout(tidy); tidy = setTimeout(() => { const more = deep() - layers.length; if (more > 0) { going = true; history.go(-more); setTimeout(() => { going = false; }, 1500); } }, 60); };
const lay = box => { box.showModal(); if (touch.matches && navigator.userActivation?.isActive !== false) over_(box); };
addEventListener('popstate', () => { if (going) { going = false; if (deep() < layers.length) history.pushState({over: layers.length}, ''); return; } while (layers.length > deep()) layers.pop().close(); }); if (deep()) history.replaceState(null, '');
for (const box of all('dialog')) box.addEventListener('close', () => under_(box));
const REST = 'rotateY(calc(var(--ex,0)*-1*var(--lean))) rotateX(calc(var(--ey,0)*-1*var(--lean)))', EASE = 'cubic-bezier(.2,.8,.25,1)';
function openPass(which, from) {
  if (!pass.showModal || pass.open) return;
  const own = from === plate, by = robot?.touch.getBoundingClientRect(), given = from && !own && by?.top > 0 && by.bottom < innerHeight && robot.gives();
  const {left, top, width, height} = (given ? by : from?.getBoundingClientRect()) || {}, small = Math.min(1, width * (given ? .8 : 1) / Math.min(372, innerWidth - 28));
  before = asked; pass.classList.toggle('single', which === 'call' || which === 'text'); setCode(which); if (from) lay(pass); else pass.showModal(); desk.classList.toggle('taken', own);
  if (width && !calm.matches) pass.animate?.({opacity: [own || given ? 1 : 0, 1, 1], transform: [
    `perspective(1200px) translate(${(left + width / 2 - innerWidth / 2).toFixed(1)}px,${(top + height * (given ? -.1 : .5) - innerHeight / 2).toFixed(1)}px) scale(${small.toFixed(3)}) rotateY(${own ? -40 : given ? -32 : -170}deg) rotateX(0deg)`,
    `perspective(1200px) translate(0px,0px) scale(1) ${REST}`]}, {duration: given ? 800 : 640, delay: given ? 140 : 0, fill: 'backwards', easing: given ? 'cubic-bezier(.5,0,.15,1)' : EASE});
  if (touch.matches) navigator.wakeLock?.request('screen').then(lock => { if (pass.open) awake = lock; else lock.release(); }).catch(() => {});
}
// On its other side is his number for the contacts of whoever scans it, without any page in between
for (const side of sides) side.addEventListener('click', () => {
  if (side.value === asked) return; if (calm.matches || !pass.animate) return setCode(side.value);
  const way = side.value ? 1 : -1, edge = turn => `perspective(1200px) translate(0px,0px) scale(.94) rotateY(${turn}deg) rotateX(0deg)`, rest = `perspective(1200px) translate(0px,0px) scale(1) ${REST}`;
  pass.animate({transform: [rest, edge(90 * way), edge(-90 * way), rest], offset: [0, .36, .36, 1], easing: ['ease-in', 'linear', EASE]}, {duration: 620}); setTimeout(() => { if (pass.open) setCode(side.value); }, 224);
});
function handOver(which, event) {
  if (!mouse.matches || !pass.showModal || asked === which && (pass.open || desk.classList.contains('turned'))) return false;
  event.preventDefault();
  if (broad.matches) { setCode(which); live?.nod(); if (plate.getBoundingClientRect().top < 0) scrollTo({top: 0, behavior: calm.matches ? 'auto' : 'smooth'}); }
  else openPass(which, SCAN[which].key);
  return true;
}
pass.addEventListener('close', () => { setCode(broad.matches ? before : ''); desk.classList.remove('taken'); awake?.release().catch(() => {}); awake = null; });
pass.addEventListener('click', event => { if (event.target === pass || event.target.closest('.close')) pass.close(); });      // beside it, or the cross
plate.addEventListener('click', () => { if (pass.open || !pass.showModal) return; const which = asked; openPass(which, plate); });
for (const from of all('#show, .him')) from.addEventListener('click', () => openPass('', from));
addEventListener('keydown', event => { if (event.key === 'Escape' && asked && !pass.open) setCode(''); });
broad.addEventListener?.('change', () => setCode(''));
const openQR = () => { if (location.hash === '#qr' || /[?&]the\b/.test(location.search)) openPass(''); };
addEventListener('hashchange', openQR);

/* Save, copy, share --------------------------------------------------------- */
const toast = get('.notice');
let noticeTimer;
// It is the robot that says it, wherever it can be seen: on a wide window beside itself on the step, where nothing else stands, else on a line of its
// own above the number. --x, --y: the corner that stays where it is, --t: how far along it the robot is
function beside() {
  const of = (what, el = get(what)) => el.getBoundingClientRect(), own = robot?.touch || get('.still'), here = own && of('', own), seen = here && here.top > 0 && here.bottom < innerHeight, set = values => { for (const k in values) toast.style.setProperty(k, values[k].toFixed(1) + 'px'); };
  const row = of('.number'), room = seen && robot?.canvas.classList.contains('out') ? here.left - row.left - 20 : 0; toast.classList.toggle('before', room > 150);      // it stands on the number itself: then its words stand there too, to its left
  if (broad.matches) { const b = of('.role b'), m = get('.things').offsetWidth / parseFloat(getComputedStyle(desk).getPropertyValue('--tw')); const ex = parseFloat(get('.reach').style.getPropertyValue('--ex')) || 0; set({'--x': b.left + (.50 + .1085 * ex) * m, '--y': scrollY + Math.max(b.bottom + .012 * m, sign_.hidden ? 0 : of('', sign_).bottom) + .014 * m, '--u': m}); if (room > 150) { const line = of('.role em'); set({'--x': here.left - 14, '--y': scrollY + (line.height ? line.top : row.top) - 5}); } toast.classList.toggle('aside', b.bottom > 0); }
  else { if (seen) set({'--x': row.left, '--y': scrollY + row.top - 1, '--t': (here.left + here.right) / 2 - row.left, '--room': room > 150 ? room : 9999}); toast.classList.toggle('aside', !!seen); }
  toast.classList.toggle('said', !!seen);
}
// No wider than its longest line
function fitted() {
  const words = toast.lastElementChild, lines = document.createRange(); toast.style.width = toast.style.marginLeft = ''; if (!toast.classList.contains('aside')) return;
  lines.selectNodeContents(words); toast.style.width = Math.ceil(lines.getBoundingClientRect().width * words.offsetWidth / words.getBoundingClientRect().width + 1) + toast.offsetWidth - words.offsetWidth + 'px';
  if (toast.classList.contains('before') && !broad.matches) toast.style.marginLeft = Math.max(0, parseFloat(toast.style.getPropertyValue('--room')) - toast.offsetWidth) + 'px';      // close to the one who says it
}
function message(value, {done = false, time = 2600} = {}) {
  clearTimeout(noticeTimer); beside(); robot?.stays();
  toast.classList.remove('did');
  toast.lastElementChild.textContent = value; fitted();
  toast.classList.add('show');
  if (done) { void toast.offsetWidth; toast.classList.add('did'); }
  noticeTimer = setTimeout(quiet, time); desk.classList.toggle('telling', toast.classList.contains('aside'));
}
function quiet() { toast.classList.remove('show'); desk.classList.remove('telling'); }
// A state that lasts for a moment, and starts anew when it is asked for again
const states = new WeakMap();
function briefly(el, state, time) {
  const running = states.get(el) || {}; states.set(el, running);
  clearTimeout(running[state]); el.classList.remove(state); void el.getBoundingClientRect(); el.classList.add(state);
  running[state] = setTimeout(() => el.classList.remove(state), time);
}
for (const el of all('.reach a, .reach button, .places a, .places button, .tools button, .reachable>*, .ways>*')) el.addEventListener('pointerdown', event => { if (!event.button) briefly(el, 'act', 950); });
// iPhones open the contact sheet straight away when the card is a plain link.
// Browsers inside Facebook, Zalo and the like may hold files back, so there the way out is named as well.
const keep = get('.save'), iPhone = /iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
const inApp = /FBA[NV]|FB_IAB|Instagram|Zalo|TikTok|musical_ly|BytedanceWebview|Line\//i.test(navigator.userAgent);
if (iPhone) keep.removeAttribute('download');
// Whoever keeps his number or passes him on is thanked by the robot, as soon as the page is in sight again, and the five blocks jump along
const cheer = () => { robot?.thanks(); setTimeout(() => blocks?.wave(), 450); };
const thank = after => setTimeout(() => {
  if (!document.hidden) return cheer();
  const back = () => { if (document.hidden) return; document.removeEventListener('visibilitychange', back); setTimeout(cheer, 600); }; document.addEventListener('visibilitychange', back);
}, after);
keep.addEventListener('click', event => {
  if (handOver('save', event)) return message(say(...SCAN.save.told), {time: 4200});
  briefly(keep, 'did', 2600); store.set('gk-bio-kept', '1');
  if (inApp) message(say('Chưa lưu được? Bấm dấu ba chấm, chọn mở bằng trình duyệt', 'Not saved? Tap the three dots and open in your browser'), {time: 7000});
  else { thank(1100); if (!iPhone) message(say('Mở tệp vừa tải để lưu số của Khánh', 'Open the downloaded file to save my number'), {done: true, time: 3600}); }
});

function legacyCopy(value) {
  const area = document.createElement('textarea'), previous = document.activeElement;
  area.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
  area.value = value; area.readOnly = true;      // so that no keyboard comes up
  document.body.append(area);
  try { area.select(); area.setSelectionRange(0, value.length); return document.execCommand('copy'); }
  catch { return false; }
  finally { area.remove(); previous?.focus({preventScroll: true}); }
}
async function copy(value, done, time) {
  try { await navigator.clipboard.writeText(value); }
  catch { if (!legacyCopy(value)) { message(say('Máy không cho chép: ', 'Copying is blocked: ') + value, {time: 9000}); return false; } }
  message(done, {done: true, time});
  robot?.shows('tick', desk.classList.contains('turned') ? plate : null, 1.7);      // it looks at the code, when one has just come up
  return true;
}
for (const button of all('[data-copy]')) {
  button.addEventListener('click', async () => {
    const phone = button.dataset.copy === 'phone', value = phone ? say('0941761768', '+84941761768') : button.parentElement.querySelector('a').getAttribute('href').split(/[:?]/)[1];
    if (!await copy(value, phone ? say('Đã sao chép số điện thoại', 'Phone number copied') : say('Đã sao chép email', 'Email copied'))) return;
    briefly(button, 'did', 1900); if (phone) shine(); else briefly(button.parentElement, 'copied', 1500);      // what was copied lights up
    const name = button.querySelector('span');
    if (name) { name.textContent = say('Đã chép', 'Copied'); clearTimeout(button.timer); button.timer = setTimeout(() => { name.textContent = say(name.dataset.vi, name.dataset.en); }, 1900); }
  });
}
// At a computer, which often has nothing to call or to write with, the number or the address is copied as well.
for (const which of ['call', 'text']) SCAN[which].key.addEventListener('click', event => {
  if (!mouse.matches) return;
  const shown = handOver(which, event);
  copy(say('0941761768', '+84941761768'), shown ? say(...SCAN[which].told) : say('Đã chép số ', 'Copied ') + say(...NUMBER), 4200);
});
get('[data-mail]').addEventListener('click', () => { if (mouse.matches) copy(EMAIL, say('Đã chép email. Dán vào Gmail là gửi được', 'Email copied. Paste it where you write'), 3600); });

// The large number does what the key below it does.
for (const number of all('.number, .who a')) number.addEventListener('click', event => { if (mouse.matches) { event.preventDefault(); if (pass.open) { before = 'call'; pass.close(); } if (asked === 'call') setCode(''); SCAN.call.key.click(); } });

// Whoever gets it sees his name and his number at once. A telephone hands it on by itself, a computer shows what there is to pass on.
const about = () => say(`Đặng Gia Khánh, AI Engineer. Gọi ${NUMBER[0]} hoặc xem ở đây:`, `Đặng Gia Khánh, AI Engineer. Call ${NUMBER[1]} or have a look:`);
const send = async event => {
  if (navigator.share && matchMedia('(hover: none)').matches) {
    try { await navigator.share({title: 'Đặng Gia Khánh · AI Engineer', text: about(), url: pageURL}); return thank(400); }
    catch (error) { if (error.name === 'AbortError') return; }
  }
  if (pass.showModal) openPass('', event?.currentTarget); else get('#words').click();
};
get('#send').addEventListener('click', send);
get('#words').addEventListener('click', async () => {
  if (await copy(`${about()} ${pageURL}`, say('Đã chép tên, số và link. Dán là gửi được', 'Name, number and link copied. Paste to send')) && pass.open) pass.close();
});

/* The card as a picture, for a chat. A telephone hands it on to Zalo or Messenger, a computer saves it. Browsers inside other
   apps often can do neither: there it is shown large, to be held and saved. */
const picture = get('.picture'), sheet = get('.sheet');
let photo = null;

/* Browsers inside other apps do not always let one ring. There the same press copies the number, and whoever is still here a moment later is told so. */
if (inApp) for (const key of all('a[href^="tel:"], #text')) key.addEventListener('click', () => {
  const number = say('0941761768', '+84941761768'); navigator.clipboard?.writeText(number).catch(() => legacyCopy(number)) ?? legacyCopy(number);
  setTimeout(() => { if (!document.hidden) message(key.id ? say('Đã chép số. Chưa mở được thì dán vào phần tin nhắn', 'Number copied. If nothing opens, paste it into your messages') : say('Đã chép số. Chưa gọi được thì dán vào phần gọi điện', 'Number copied. If no call starts, paste it into your dialler'), {done: true, time: 5600}); }, 1600);
});

if (inApp) get('[type="application/pdf"]').addEventListener('click', () => setTimeout(() => { if (!document.hidden) message(say('Chưa thấy CV? Bấm dấu ba chấm, chọn mở bằng trình duyệt', 'No CV yet? Tap the three dots and open in your browser'), {time: 7000}); }, 2200));

/* Whoever comes back from ringing him is shown how to keep the number: once, and not whoever has it already. Back within a minute, he has probably not been reached: then one writes to him. */
let rang = 0;
if (touch.matches) for (const key of all('a[href^="tel:"]')) key.addEventListener('click', () => { rang = Date.now(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden || !rang || Date.now() - rang < 3000) return; const early = Date.now() - rang < 5e4; rang = 0;
  const points = (key, text) => setTimeout(() => {
    if (pass.open) return; message(text, {time: 5200}); const {top, bottom} = key.getBoundingClientRect(); if (top < 0 || bottom > innerHeight) return;
    briefly(key, 'called', 3300); signOf(key).then(sign => robot?.shows(sign, key, 2.8, true)).catch(() => {});
  }, 700);
  if (early) return points(get('.quick a'), say('Chưa gọi được à? Nhắn Khánh một tin nhé!', 'No answer? Send me a message instead'));
  if (store.get('gk-bio-kept')) return thank(700); store.set('gk-bio-kept', '1'); points(keep, say('Lưu số Khánh để lần sau gọi nhanh hơn', 'Save my number for the next call'));      // whoever has it is thanked for the call
});

function fetchPicture() {
  if (photo || !touch.matches) return;
  photo = fetch(picture.href).then(answer => answer.ok ? answer.blob() : null).then(blob => { photo = blob && new File([blob], picture.download, {type: 'image/jpeg'}); }).catch(() => { photo = null; });
}
get('#show').addEventListener('click', fetchPicture);
picture.addEventListener('click', async event => {
  if (!touch.matches) { message(say('Đã lưu ảnh danh thiếp. Kéo vào Zalo, Messenger là gửi được', 'Card picture saved. Drop it into any chat to send'), {done: true, time: 4200}); return; }
  if (!sheet.showModal) return;
  event.preventDefault();
  if (photo instanceof File && navigator.canShare?.({files: [photo]})) {
    try { await navigator.share({files: [photo]}); return thank(400); }
    catch (error) { if (error.name === 'AbortError') return; }
  }
  sheet.querySelector('img').src = picture.href;
  lay(sheet);
});
sheet.addEventListener('click', event => { if (event.target.tagName !== 'IMG') sheet.close(); });

/* The small call button of a phone: there only while the large one is not. */
const bar = get('.reachable');
bar.querySelector('button').addEventListener('click', send);
if (window.IntersectionObserver) {
  bar.classList.add('away'); bar.hidden = false;
  const inSight = new Set(), watch = new IntersectionObserver(entries => { for (const {target, isIntersecting} of entries) inSight[isIntersecting ? 'add' : 'delete'](target); bar.classList.toggle('away', inSight.size > 0); }, {threshold: .55});
  for (const el of all('.number, .call')) watch.observe(el);
}

/* The prints that stand in the list come up when it is first seen, one after the other. As long as they are down in their slits no browser would fetch them by itself (loading=lazy):
   they are sent for when the robot is in, and the line is free. */
const list = get('.rows'), prints = all('.peek img');
if (window.IntersectionObserver) {
  list.classList.add('shut');
  new Promise(done => { document.addEventListener('robot', done, {once: true}); setTimeout(done, 2500); }).then(() => Promise.all(prints.map(print => { print.loading = 'eager'; return print.decode().catch(() => {}); }))).then(() => new IntersectionObserver((entries, watch) => {
    if (!entries.some(entry => entry.isIntersecting)) return; watch.disconnect();
    prints.forEach((print, i) => { print.style.transitionDelay = `${.12 * i}s`; }); list.classList.remove('shut'); setTimeout(() => { for (const print of prints) print.style.transitionDelay = ''; }, 900);
  }, {threshold: .4}).observe(list));
}

/* What he worked on last, straight from GitHub. Without an answer the line stays as it is written in the page. */
const WORK = {                                              // in his language, in English, its picture, its page on his website in both
  'beehive-audio-classification': ['AI nghe tổ ong', 'beehive AI', 'ong', 'nghe-tieng-ong', 'beehive-sounds'], 'durian-leaf-disease-classification': ['AI sầu riêng', 'durian AI', 'sau-rieng', 'benh-la-sau-rieng', 'durian-leaf-disease'],
  'stroke-risk-explainer': ['AI đột quỵ', 'stroke AI', 'dot-quy', 'uu-tien-kham-dot-quy', 'stroke-check-up-priority'], 'D-n-y-sinh': ['AI y sinh', 'health AI', 'co-the'],
  'AI-bproduction': ['AI dựng video', 'video AI', 'video', 'dung-video-quang-cao', 'ad-video-studio'], 'AttendSift-AI': ['AI chấm công', 'attendance AI', 'cham-cong', 'cham-cong-tu-tin-nhan', 'timesheets-from-chat'],
  'aio-main-': ['AI tra PDF', 'PDF AI', 'pdf', 'tra-cuu-pdf', 'pdf-search'], 'D-n-HR-Hoanh-': ['app quản lý nhân sự', 'an HR app', 'nhan-su', 'lich-thuc-tap', 'intern-scheduling'],
  'Retail-Analytics-Forecasting-main': ['dự báo bán hàng', 'sales AI', 'ban-hang', 'du-bao-doanh-thu', 'revenue-forecast'], 'D-n-coffee': ['dự án cà phê', 'a coffee app']
};
let shown = null;                                           // the two addresses the last line leads to, once it speaks of one project
function leadOn() { if (shown) get('#today').href = say(...shown); }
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
  if (!(ago >= 0 && ago < 7)) return;
  const line = get('#today'), tell = (el, vi, en) => { el.dataset.vi = vi; el.dataset.en = en; el.textContent = say(vi, en); };
  tell(line.querySelector('small'), ['Hôm nay', 'Hôm qua'][ago] || 'Tuần này', ['Today', 'Yesterday'][ago] || 'This week');
  tell(line.querySelector('b'), `Làm ${WORK[name][0]}`, `${ago === 1 ? 'Worked' : 'Working'} on ${WORK[name][1]}`);
  line.classList.add('fresh');
  // It leads to the page that tells about it, and to the source where there is none
  const [, , view, vi, en] = WORK[name], source = `https://github.com/giakhanh22102004abcd-cmyk/${name}`; shown = [source, source]; leadOn();
  if (vi) fetch(`../du-an/${vi}/`, {method: 'HEAD'}).then(answer => { if (!answer.ok) return; shown = [`../du-an/${vi}/`, `../en/projects/${en}/`]; line.removeAttribute('target'); leadOn(); }).catch(() => {});
  if (!view) return;
  const print = line.querySelector('.peek img'), next = new Image(); next.src = `xem/${view}.webp?v=2`; await next.decode();      // the picture of it takes the place of the one that stands there
  print.classList.add('down'); setTimeout(() => { print.src = next.src; print.classList.remove('down'); }, 260);
}
addEventListener('load', () => setTimeout(() => latest().catch(() => {}), 600));

/* iPhones show that a key goes in only where somebody listens to the finger. */
document.body.addEventListener('touchstart', () => {}, {passive: true});
/* A tick in the hand when something is pressed, on phones that can. */
if (navigator.vibrate) for (const el of all('.reach a, .reach button, .places a, .places button, .reachable>*')) el.addEventListener('click', event => { if (event.detail && matchMedia('(hover: none)').matches) navigator.vibrate(12); });

// Someone abroad whose device knows no Vietnamese starts in English.
const abroad = ![...navigator.languages || []].some(code => /^vi/i.test(code)) && new Date().getTimezoneOffset() !== -420 && !/bot|crawl|spider/i.test(navigator.userAgent);
changeLanguage((new URL(location.href).searchParams.get('lang') || store.get('gk-bio-language') || (abroad ? 'en' : 'vi')) === 'en');
lang.addEventListener('click', () => {
  changeLanguage(!isEn()); hush?.(); voiced(); chat?.relabel();
  store.set('gk-bio-language', root.lang);
  robot?.shows(say('Chào', 'Hello'), null, 1.7);
  const url = new URL(location.href);
  if (!url.searchParams.has('lang')) return;
  url.searchParams.set('lang', root.lang);
  try { history.replaceState(null, '', url); } catch {}
});
openQR();

/* iPhones want a yes before a page may know how they are held. */
const tilt = get('#tilt');
tilt.addEventListener('click', async () => {
  const yes = await live?.follow();
  tilt.hidden = true;
  message(yes ? say('Nghiêng máy để nhìn quanh', 'Tilt your phone to look around') : say('Máy chưa cho phép. Bạn vuốt ngang trên ảnh nhé', 'Not allowed here. Swipe across the picture instead'), {time: 3600});
});

/* The robot in the visitor's own room, holding a plate with his name and number. Telephones can do that by themselves: iPhones with Quick Look,
   where a key below it rings him, others with the viewer that comes with Google. Browsers inside other apps cannot, and are not offered it. */
const ar = get('#ar'), road = Object.assign(document.createElement('a'), {href: 'robot.glb'}), android = /Android/i.test(navigator.userAgent) && !/Firefox|OculusBrowser/i.test(navigator.userAgent);
const quick = iPhone && (window.webkit?.messageHandlers ? /CriOS\/|EdgiOS\/|FxiOS\/|GSA\/|DuckDuckGo\//.test(navigator.userAgent) : road.relList.supports?.('ar'));
if (!inApp && (android || quick)) {
  ar.hidden = false; road.style.display = 'none'; if (quick) { road.rel = 'ar'; road.append(new Image()); } document.body.append(road);
  road.addEventListener('message', event => { if (event.data === '_apple_ar_quicklook_button_tapped') location.href = 'tel:+84941761768'; });
  const pairs = what => Object.entries(what).map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join('&');
  ar.addEventListener('click', () => {
    road.href = quick ? `robot.usdz#${pairs({callToAction: say('Gọi ngay', 'Call me'), checkoutTitle: 'Đặng Gia Khánh', checkoutSubtitle: say('AI Engineer, Đà Nẵng', 'AI Engineer, Da Nang'), price: say(...NUMBER), canonicalWebPageURL: pageURL})}`
      : `intent://arvr.google.com/scene-viewer/1.2?${pairs({file: pageURL + 'robot.glb', mode: 'ar_preferred', title: `Đặng Gia Khánh, AI Engineer, ${say(...NUMBER)}`, link: pageURL})}#Intent;scheme=https;package=com.google.android.googlequicksearchbox;action=android.intent.action.VIEW;S.browser_fallback_url=${encodeURIComponent(pageURL + '#ar')};end;`;
    road.click();
  });
}
if (location.hash === '#ar') { message(say('Máy này chưa đặt được robot vào phòng', 'This phone cannot put the robot in your room'), {time: 5000}); history.replaceState(null, '', location.pathname + location.search); }

/* Kept on a home screen, the page is his card: it opens with the code, and does so without a network too (sw.js). */
addEventListener('beforeinstallprompt', event => event.preventDefault());      // it is not offered to passers-by: whoever wants it finds it in the browser's menu
if ((matchMedia('(display-mode: standalone)').matches || navigator.standalone) && navigator.serviceWorker) {
  const seen = () => [location.href.split('#')[0], ...performance.getEntriesByType('resource').map(entry => entry.name)];
  navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(({active}) => { active.postMessage(seen()); setTimeout(() => active.postMessage(seen()), 7000); }).catch(() => {});
}

/* His places are set on the shelf, one after the other. */
root.classList.remove('bare'); briefly(shelf, 'placed', 1700);

/* The living room. If it cannot be drawn, or takes too long, the photograph of it stays. Telephones take the drawing away from a page
   that is out of sight, while one writes to him elsewhere, say: whoever comes back finds it drawn anew. */
let staying = null;
const settle = () => { hush?.(); bubble.remove(); get('.still')?.remove(); blocks?.leave(); raised?.leave(); tiles?.leave(); board?.leave(); live = robot = blocks = raised = tiles = board = staying = null; tilt.hidden = true; root.classList.remove('arriving'); desk.classList.remove('alive'); };
let chances = 2;
desk.addEventListener('lost', event => {
  settle(); if (!event.detail) { weak(); return stay().catch(() => { settle(); plain(); }); } if (!chances) return plain(); chances--;
  const back = () => { if (document.hidden) return; document.removeEventListener('visibilitychange', back); setTimeout(begin, 500); };
  document.addEventListener('visibilitychange', back); back();
});
// Once, when everything has come to rest, a light runs over the number and the telephone rings.
const shine = () => { if (raised && figures.classList.contains('cast')) raised.shine(); else briefly(figures, 'shine', 1400); setTimeout(() => tiles?.shine(), 620); };      // from the number it runs on to the key that calls it
const greet = () => { shine(); briefly(get('.call'), 'act', 950); };
/* Where one presses: a hand of light shows it, twice, and the key goes down under it. While he is off, it is the key that writes to him. Whoever has pressed one of them already needs no showing. */
let handAt = -1e9, already = false, asks = 0;
const taps = key => {
  const hand = document.createElement('i'); hand.className = 'tap'; hand.setAttribute('aria-hidden', 'true'); hand.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8.6 12.6V4.4a1.9 1.9 0 0 1 3.8 0v5.5l5 1.1a2.7 2.7 0 0 1 2.1 3.1l-.7 4.2a3.7 3.7 0 0 1-3.7 3.1h-3.6a3.8 3.8 0 0 1-3-1.4l-4-5a1.6 1.6 0 0 1 2.3-2.2z"/></svg>'; key.append(hand);
  for (const at of [620, 1300]) setTimeout(() => tiles?.dip(key), at); setTimeout(() => hand.remove(), 2700);
};
const invites = event => {
  const on = isAbout(), scan = on && broad.matches && !touch.matches && asks++ % 2 > 0, key = scan ? plate : get(on ? '.call' : '.quick a'); if (event?.detail) event.detail.el = key; if (on) briefly(key, 'act', 950); if (on && !scan) tiles?.shine();      // at a computer, every other time, the code on the wall: that takes the number along to the telephone
  if (already || calm.matches || chat?.open || pass.open || performance.now() - handAt < 24e3) return; handAt = performance.now(); taps(key);
};
for (const key of all('.number, .reach :is(.call, .key), .reachable a')) key.addEventListener('click', () => { already = true; });
desk.addEventListener('landed', () => { if (!robot) greet(); }, {once: true});      // where the robot is, it does so when it points at the number
const drawers = new Promise(done => document.readyState === 'complete' ? done() : document.addEventListener('DOMContentLoaded', done, {once: true}));      // this script comes first, so that every key answers at once; what draws comes after it
const sized = () => new Promise(done => { if (desk.clientWidth || !window.ResizeObserver) return done(); const seen = new ResizeObserver(() => { if (desk.clientWidth) { seen.disconnect(); done(); } }); seen.observe(desk); });      // a page made ready out of sight has no width yet
const door = new Promise(done => window.liveRoom ? done() : document.addEventListener('room', done, {once: true})), shut = drawers.then(() => { if (!window.liveRoom) throw new Error('no room'); });      // the room is opened as soon as its script is there; who else is at home in it comes when all of them are
const meets = () => window.liveRobot({desk, chip, still: calm.matches, bubble, day: feast(), off: !isAbout()}); let early = null, none = false;      // the robot is made while the room still is: it is what one comes in to; none: this browser cannot draw in 3D, and to ask it once is enough
const begin = () => Promise.race([door, shut]).then(sized).then(() => { if (lately('gk-bio-weak')) throw new Error('no graphics chip'); return window.liveRoom({desk, things: get('.things'), name: get('#name'), craft: get('.role b'), sign: plate, near: [shelf, get('.reach'), get('.rows'), pass], chip, still: calm.matches}); })
  .then(room => { live = room; tilt.hidden = !live.asks; company().catch(() => {}); }, error => { if (/WebGL/.test(error.message)) { none = true; throw error; } if (/chip/.test(error.message)) weak(); if (!staying) settle(); return stay(); }).catch(() => { settle(); plain(); });

/* Where the room is too much for a device, its photograph stays, and those who are at home in it are drawn into that; the eye rests then.
   The device is not asked again for three days. */
const sure = store.get('gk-bio-3d'), weak = (what = 'gk-bio-weak') => { if (!sure) store.set(what, Date.now()); }, lately = what => Date.now() - store.get(what) < 2592e5, chip = {failIfMajorPerformanceCaveat: !sure};      // chip: a browser that has to reckon every dot by itself had better not begin
const stay = () => staying = staying || lodge();
async function lodge() {
  const things = get('.things'), guests = [], said = what => parseFloat(getComputedStyle(desk).getPropertyValue(what)) || 0; let where = null; await things.decode?.().catch(() => {});
  const measure = () => {
    const b = desk.getBoundingClientRect(), it = things.getBoundingClientRect(), m = it.width / said('--tw'); if (!it.width) return;
    where = [m, it.left - b.left + (said('--him') - said('--tx')) * m, it.top - b.top + said('--ty') * m, [0, 0, 2.3]]; for (const guest of guests) guest.at(...where);
  };
  measure(); if (!where) throw new Error('no page to stand on'); const seen = new ResizeObserver(measure); seen.observe(desk); desk.addEventListener('lost', () => seen.disconnect(), {once: true});
  live = {quiet: true, asks: false, canvas: things.parentElement, receive(who) { guests.push(who); who.at(...where); }, nod() {}, thud() {}, follow: async () => false};
  await company();
}
const nimble = who => sure || Math.min(who.cost(), who.cost()) < 26;      // whether this device draws it fast enough to move
// Where nothing can be drawn, the robot is there all the same: a photograph of it, at its work between its screens.
const plain = () => {
  const it = document.createElement('picture'), there = () => live || get('.still'); it.className = 'robot still'; it.innerHTML = '<source media="(max-width:759px), (max-aspect-ratio:899/1000)" srcset="robot-doc.webp?v=2"><img src="robot-ngang.webp?v=2" alt="">'; root.classList.remove('arriving');
  it.lastChild.decode().then(() => { get('.first')?.remove(); if (there()) return; const things = get('.things'); things.parentElement.after(it); voiced(); it.after(bubble); new ResizeObserver(() => { const a = desk.getBoundingClientRect(), b = it.getBoundingClientRect(), at = {'--l': broad.matches ? .62 : .335, '--r': broad.matches ? .735 : .67}, said = what => parseFloat(getComputedStyle(desk).getPropertyValue(what)); for (const k in at) bubble.style.setProperty(k, b.left - a.left + b.width * at[k] + 'px'); bubble.style.setProperty('--t', b.top - a.top + b.height * .14 + 'px'); bubble.classList.toggle('brief', things.offsetWidth / said('--tw') < said('--word')); }).observe(it);      // it can be asked all the same, and answers in writing
    greet(); setTimeout(() => { if (!live) welcome(''); }, 900); setTimeout(() => { if (!live) invites(); }, 1700); }, greet);
};
if (root.classList.contains('arriving') && !lately('gk-bio-cham')) { setTimeout(() => root.classList.remove('arriving'), 3500); early = Promise.race([drawers, new Promise(done => document.addEventListener('robot', done, {once: true}))]).then(() => { if (none) throw new Error('no WebGL 2'); return meets(); }); early.catch(() => {}); begin(); } else plain();

/* The sign on a key as a picture by itself, white on nothing. Ringing him has one of its own. */
const signs = new Map();
function signOf(key) {
  if (key.matches('.word')) return Promise.resolve(key.matches('.farm') ? 'sprout' : 'pulse');
  if (key.matches('.call, .number, .who a, .reachable a:first-child')) return Promise.resolve('phone');
  if (!signs.has(key)) signs.set(key, (async () => {
    const own = key.querySelector('svg:not(.code)') || get(key.value ? '.save svg' : '#qr'), from = key === plate ? get('#qr') : document.querySelector(own.querySelector('use')?.getAttribute('href') || 'nothing') || own, drawing = from.cloneNode(true), image = new Image();
    drawing.querySelector('.tick, .hush')?.remove();
    image.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="232" height="232" viewBox="${drawing.getAttribute('viewBox')}" color="#fff" fill="none" stroke="#fff" stroke-width="${drawing.getAttribute('stroke-width') || 2}" stroke-linecap="round" stroke-linejoin="round">${drawing.innerHTML}</svg>`);
    await image.decode(); return image;
  })());
  return signs.get(key);
}

/* A link made for somebody, …/bio/?chao=Anh Minh, tells the robot whom it is going to meet: it writes the name in light, and calls him by it. */
const meant = (text = '') => { const all = text.normalize('NFC').replace(/[^\p{L}\p{N} .&'’-]+/gu, ' ').replace(/\s+/g, ' ').trim(), name = all.length > 24 ? all.slice(0, 25).replace(/\s+\S*$/, '').slice(0, 24) : all; return /\p{L}{2}/u.test(name) && !/[<>{}=\\]|(\d\D*){4}|\.(com|net|vn|org|io|me|info|xyz|top|shop)(?!\p{L})/iu.test(text) && !/(^|[^\p{L}])(địt|đụ|đéo|lồn|cặc|buồi|đĩ|đm|dcm|đcm|vcl|chó|ngu|khùng|điên|lừa|lừa đảo|lua dao|scam\w*|trộm|cướp|giết|chết|sex\w*|fuck\w*|shit|bitch|cunt|whore|slut)(?!\p{L})/iu.test(name) ? name : ''; }, hailed = meant(new URLSearchParams(location.search).get('chao') || '');

/* On the first days of a year, by the sun and by the moon, it wishes one well: '2027', 'Tết' */
function feast() {
  const day = Math.floor((Date.now() + 7 * 36e5) / 864e5), now = new Date(day * 864e5), year = now.getUTCFullYear(), since = date => day - Date.parse(date) / 864e5;
  const within = (days, before, after) => days >= -before && days <= after; if (within(since(`${year}-01-01`), 0, 2)) return `${year}`; if (within(since(`${year + 1}-01-01`), 1, 0)) return `${year + 1}`;
  return ['2027-02-06', '2028-01-26', '2029-02-13', '2030-02-02', '2031-01-23'].some(first => within(since(first), 1, 5)) ? 'Tết' : '';
}
// again: it has seen this one before, some hours ago or longer; guest: what he has told it his name is. Both are kept on his own device, and nowhere else
const since = +store.get('gk-bio-gap'), again = since && Date.now() - since > 108e5, guest = () => store.get('gk-bio-khach') || hailed;
// It says hello in words too, once a visit
function welcome(from, able) {
  const day = feast(), on = isAbout(), name = guest(); store.set('gk-bio-gap', Date.now()); if (toast.classList.contains('show')) return;
  try { if (sessionStorage.getItem('gk-bio-chao')) return; sessionStorage.setItem('gk-bio-chao', '1'); } catch {}
  const to = hailed && `, ${hailed}`, hello = day === 'Tết' ? say(`Chúc mừng năm mới${to}!`, `Happy Lunar New Year${to}!`) : day ? say(`Chúc mừng năm mới ${day}${to}!`, `Happy New Year ${day}${to}!`) : !on ? (hailed && say(`Chào ${hailed}! `, `Hello ${hailed}! `)) + say('Khánh đang nghỉ.', 'He is off right now.') : hailed ? say(`Chào ${hailed}!`, `Hello ${hailed}!`) : again ? say(`Gặp lại ${name || 'bạn'} rồi!`, `Good to see you again${name && `, ${name}`}!`) : from ? say(`Chào bạn từ ${from} sang!`, `Hello to you from ${from}!`) : say('Chào bạn!', 'Hello!');
  if (!broad.matches) briefly(bubble, 'nudge', 2400); if (!on) return message(hello + say('\nBạn nhắn tin nhé, Khánh trả lời sau', '\nWrite to him, he will answer later'), {time: 5200});
  message(hello + (broad.matches ? say('\nKhánh đang online, bạn gọi ngay nhé!', '\nHe is online now, just call him!') : say(' Cần gì cứ hỏi mình nhé!', ' Just ask me anything!')), {time: 4600});      // on a telephone the key itself says that he is there
}

/* His number and the keys below it, cast in enamel. Whoever has colours of his own, or a device that is too slow for it, keeps those of the page. */
function cast(here) {
  if (matchMedia('(forced-colors: active)').matches) return;
  const enter = (made, keep) => made.then(own => { if (live !== here) return own.leave(); here.receive(own); if (own.show() > 60 && !sure) return own.leave(); keep(own); }).catch(() => {}), light = robotLight, still = calm.matches;
  enter(window.liveNumber({desk, number: figures, light, still}), own => { raised = own; });
  enter(window.liveKeys({desk, home: get('.reach'), keys: all('.reach .call, .reach .key'), after: 520, light, still}), own => { tiles = own; });
  enter(window.liveKeys({desk, home: get('.places'), keys: [get('.rows')], idle: true, after: 1000, light, still}), own => { board = own; });
}

/* One can talk with the robot: it answers aloud, and does what it is told (ask.js, voice.js). Nothing is heard before somebody asks for it. */
const bubble = document.createElement('button'); let hush = null, ears = null, chat = null, aside = null;      // aside: something it says by the way; hush: how to stop it; ears: where it is heard; chat: where it is asked
bubble.type = 'button'; bubble.className = 'bubble'; bubble.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path class="horn" d="M6 3.2h12a4 4 0 0 1 4 4v6.4a4 4 0 0 1-4 4h-5.8L6.8 21.6v-4H6a4 4 0 0 1-4-4V7.2a4 4 0 0 1 4-4Z"/><path class="wave" d="M9.6 8.5a2.4 2.4 0 1 1 3.4 2.4c-.7.4-1 .8-1 1.5M12 14.6v.01"/><rect class="hush" x="6.5" y="6.5" width="11" height="11" rx="1.5" fill="currentColor"/></svg><span></span>';
const voiced = () => { bubble.lastChild.textContent = hush ? say('Dừng', 'Stop') : say('Hỏi', 'Ask'); bubble.setAttribute('aria-label', hush ? say('Dừng, đừng nói nữa', 'Stop speaking') : say('Hỏi robot về Khánh: robot trả lời thành tiếng', 'Ask the robot about Khánh: it answers aloud')); bubble.setAttribute('aria-expanded', !!chat?.open); bubble.classList.toggle('on', !!hush); };
const voice = () => import('./voice.js?v=8'), asked_ = () => import('./ask.js?v=14'); for (const what of ['pointerenter', 'pointerdown', 'focus']) bubble.addEventListener(what, () => { voice().catch(() => {}); asked_().catch(() => {}); });
const aloud = how => { if (navigator.audioSession) navigator.audioSession.type = how; }, listens = (how = 'playback') => { const Sound = window.AudioContext || window.webkitAudioContext; if (!Sound) return; aloud(how); ears = ears || new Sound(); ears.resume(); };      // an iPhone switched to silent speaks as well, once it is asked to; only a press may open what one hears with
async function speaks({name, when, mute, feels, over, wanted}) {
  const who = robot; if (!who) throw new Error('nobody there'); hush?.(); aside?.(); await voice(); if (robot !== who) throw new Error('it has gone');
  const stop = await window.liveVoice.speak({name, when}, mute || !ears ? null : ears, {wanted, robot: who, number: () => raised, write: (text, time) => message(text, {time}), act: () => { briefly(get('.call'), 'act', 950); tiles?.shine(); }, over() { if (hush === stop) hush = null; voiced(); quiet(); toast.removeAttribute('aria-live'); ears?.suspend(); aloud('auto'); over?.(); }});
  if (!stop) return () => {}; hush = stop; toast.setAttribute('aria-live', 'off'); voiced(); if (feels) who.feels(feels); if (robot !== who || document.hidden) stop(); return stop;
}
// By the way: what it says while it works, or when it is touched. Only whoever has touched it or asked it something hears that, nobody who has told it to be quiet, and no telephone that is switched to silent.
const hushed = () => { try { return localStorage.getItem('gk-bio-im') === '1'; } catch { return false; } }; let still_ = 0;
function noises(name) {
  if (!ears || document.hidden || hushed() || !window.liveVoice?.noise) return; if (!hush && !aside) aloud(chat?.open ? 'playback' : 'ambient'); const at = performance.now(); ears.resume().then(() => { if (performance.now() - at < 300) window.liveVoice.noise(name, ears); }).catch(() => {}); clearTimeout(still_); still_ = setTimeout(() => { if (!hush && !aside && ears.state === 'running') ears.suspend(); }, 1500);
}
async function mumbles(name) {
  const who = robot; if (!ears || hush || !who || document.hidden || hushed() || chat?.hears) return;
  aside?.(); let over = false; const end = () => { over = true; }; aside = end; const quits = () => { if (aside === end) aside = null; }; await voice().catch(() => {}); if (over || hush || robot !== who || !window.liveVoice) return quits(); aloud(chat?.open ? 'playback' : 'ambient'); ears.resume();
  const stop = await window.liveVoice.mutter(`says/${isEn() ? 'en' : 'vi'}-${name}.mp3?v=1`, ears, {robot: who, kid: name.startsWith('kid'), wanted: () => !over && !hush, over() { if (aside === stop) aside = null; if (!hush) { ears.suspend(); aloud('auto'); } }}).catch(() => null); if (stop && !over) aside = stop; else { stop?.(); quits(); }
}
// It is going to dance. The music begins, and tells it so (go), once this device is ready for it; without music it dances all the same
function tunes(detail) {
  const who = robot; if (!ears || hush || !who || document.hidden || hushed() || chat?.hears) return; detail.wait = true; aside?.(); let over = false; const end = () => { over = true; }; aside = end;
  (async () => { await voice(); aloud(chat?.open ? 'playback' : 'ambient'); await ears.resume(); if (over || hush || robot !== who) return; const stop = window.liveVoice.beat(ears, () => { if (aside === stop) aside = null; if (!hush) { ears.suspend(); aloud('auto'); } }); aside = stop; setTimeout(() => detail.go(), (ears.outputLatency || ears.baseLatency || 0) * 1000); })().catch(() => { if (aside === end) aside = null; });
}
// Told to open one of his places, or to press a key, the robot goes there itself and does it with both feet. What takes too long for the browser to let it open a new page, opens in this one.
function sends(what) {
  const el = get(KEYS[what][2]); if (!el || calm.matches || !robot?.presses) return void el?.click();
  const opens = () => { if (el.matches('a[target="_blank"]')) { const page = window.open(el.href, '_blank'); if (page) page.opener = null; else location.href = el.href; return; }
    if (touch.matches && /^(tel|sms|mailto):/.test(el.href || '') && navigator.userActivation && !navigator.userActivation.isActive) { briefly(el, 'act', 2600); mumbles('press'); return message(say('Bạn bấm vào đây giúp mình nhé!', 'Please press right here for me!'), {time: 3600}); }      // a browser lets nobody ring by itself: that takes a finger
    el.click();
  };
  if (touch.matches || !broad.matches || el.closest('.rows')) chat?.shut(true); const seen = el.getBoundingClientRect(); if (seen.bottom > innerHeight - 8 || seen.top < 60) scrollBy({top: seen.bottom - innerHeight * .72, behavior: 'smooth'});
  const at = {messenger: 'message', sms: 'message', website: 'site'}[what] || what; if (!robot.presses(el, opens)) return opens(); mumbles(`go_${at}`);
}
// A message that the robot has written for somebody goes on its way. Messenger takes no words along: there it only has to be pasted. It is copied before anything opens, while this page still has the say
function post(how, text) {
  const own = encodeURIComponent(text + say('\n\nMình là ', '\n\nMy name is ') + guest()), kept = told => legacyCopy(text) ? message(told, {done: true, time: 5200}) : copy(text, told, 5200); already = true;
  if (how === 'copy') return copy(text, /^https:\S+$/.test(text) ? say('Đã chép link. Dán là gửi được', 'Link copied. Paste to send') : say('Đã chép lời nhắn', 'Message copied'), 5200); if (how === 'sms') return void (location.href = `sms:${get('.call').href.slice(4)}?&body=${own}`);
  if (how === 'mail') { if (!touch.matches) kept(say('Đang mở email. Mình cũng chép sẵn lời nhắn rồi', 'Opening your email. The message is copied too')); return void (location.href = `${get('[data-mail]').href.split('?')[0]}?subject=${encodeURIComponent(say('Trao đổi với Khánh', 'Hello Khánh'))}&body=${own}`); }
  kept(say('Đã chép lời nhắn. Dán vào Messenger là gửi được', 'Copied. Paste it in Messenger and send')); const page = window.open(get('.quick a').href, '_blank'); if (page) page.opener = null; else location.href = get('.quick a').href;
}
// Which key of the page goes with an answer: pressed there, it does what it does here
const KEYS = {call: ['Gọi ngay', 'Call him', '.call'], copy: ['Chép số', 'Copy number', '.reach .copy'], save: ['Lưu số', 'Save number', '.save'], messenger: ['Messenger', 'Messenger', '.quick a'], sms: ['Tin nhắn', 'Text message', '#text'], mail: ['Viết email', 'Write an email', '[data-mail]'], cv: ['Mở CV', 'Open his CV', '.rows a[type="application/pdf"]'], site: ['Xem các dự án', 'See his projects', '#website'], facebook: ['Facebook', 'Facebook', '.shelf .facebook'], instagram: ['Instagram', 'Instagram', '.shelf .instagram'], tiktok: ['TikTok', 'TikTok', '.shelf .tiktok'], github: ['GitHub', 'GitHub', '.shelf .github'], notion: ['Notion', 'Notion', '.shelf .notion'], qr: ['Mã QR', 'QR code', broad.matches ? '#plate' : '#show'], call115: ['Gọi 115', 'Call 115']};
const back = {close: () => chat?.shut(true)};      // on a telephone the key that leads back closes it
async function talks() {
  if (!chat) {
    await asked_();
    chat = window.liveAsk({root, rows: get('.rows'), wide: broad, say, inApp, robot: () => robot, message, ears: listens, voice: speaks, still: () => aside?.(), finger: () => touch.matches, below: () => get('.reach .call').getBoundingClientRect().bottom + scrollY, hour: () => clockThere().getUTCHours(), about: isAbout, again: () => again, hailed, clean: text => { const own = meant(text); return own && own + (/([!?])\s*$/.exec(text)?.[1] || ''); }, invites: text => { const name = meant(text); return name && [name, `${pageURL}?chao=${encodeURIComponent(name).replace(/%20/g, '+')}`]; }, label: what => say(...KEYS[what]), home(high) { const to = high ? Math.max(0, Math.round(get('.reach .call').getBoundingClientRect().bottom + scrollY + 10 - innerHeight + high)) : 0; if (Math.abs(scrollY - to) > (to ? 6 : 40)) scrollTo({top: to, behavior: calm.matches ? 'auto' : 'smooth'}); },      // high: how much of the page is covered from below. His number and the key that calls him stay in sight above that
      go(what) { if (what === 'call115') return void (location.href = 'tel:115'); (get(KEYS[what][2]) || get('#show')).click(); }, sends, post, english(on) { if (isEn() !== on) lang.click(); },
      open() { root.classList.add('talking'); if (touch.matches && !layers.includes(back)) over_(back); voiced(); }, close(focus) { root.classList.remove('talking'); quiet(); under_(back); voiced(); if (focus) bubble.focus({preventScroll: true}); }});
  }
  chat.show();
}
bubble.addEventListener('click', () => {
  if (hush && !chat?.open) return hush(); if (hush) return chat.hush(); if (!robot && !get('.still') || bubble.classList.contains('wait')) return; listens(); bubble.classList.add('wait');
  talks().catch(() => message(say('Chưa mở được. Bấm lại giúp mình', 'Not there yet. Please try again'))).finally(() => { bubble.classList.remove('wait'); voiced(); });
});
document.addEventListener('visibilitychange', () => { if (document.hidden) { hush?.(); aside?.(); } });
addEventListener('click', event => { const key = event.target.closest?.('a, button'); if (key && key !== bubble) hush?.(); }, true);      // whoever goes on to something else has heard enough

const max0 = time => Math.max(0, time);
/* Somebody keeps him company: a small robot that greets, looks at what one is about to press, and shows it on its face. */
async function company() {
  const here = live; await drawers; if (live !== here) return; const made = early || meets(); early = null; made.catch(() => {}).then(() => setTimeout(() => { if (live === here) cast(here); }, 60)); const who = await made; if (live !== here) return who.leave();
  if (here.quiet) { here.receive(who); if (!nimble(who)) { who.leave(); weak('gk-bio-cham'); throw new Error('no graphics chip'); } who.canvas.addEventListener('webglcontextlost', () => { if (live === here && robot === who) desk.dispatchEvent(new CustomEvent('lost', {detail: true})); }); }
  // Whoever comes from one of his places is greeted with its sign
  const trail = `${document.referrer} ${location.search} ${navigator.userAgent}`, place = [['tiktok', /tiktok|ttclid|musical_ly|bytedance/i], ['instagram', /instagram|igsh/i], ['facebook', /facebook\.com|fb\.com|fbclid|messenger\.com|FBA[NV]|FB_IAB/i], ['github', /\/\/github\.com/i], ['notion', /notion\.(so|site|com)/i]].find(([, known]) => known.test(trail))?.[0];
  const hello = feast() || place && await signOf(get(`.shelf .${place}`)).catch(() => null); if (live !== here) return who.leave();
  here.canvas.after(who.canvas, who.touch); if (!here.quiet) { here.receive(who); who.cost(); who.cost(); } robot = who; const known_ = hailed || again && guest(), waves = who.enter(greet, hello, known_ && {name: known_, text: hailed ? say(`Chào ${known_}!`, `Hello ${known_}!`) : say(`Chào lại ${known_}!`, `Hi again, ${known_}!`)}); get('.first')?.remove(); const after = calm.matches ? 0 : waves > 5.2 && waves < 9 ? waves * 1000 - 1100 : 2300;      // not in front of the number that it is just throwing
  setTimeout(() => {      // it says so while it waves
    if (robot !== who) return; const able = !!(window.AudioContext || window.webkitAudioContext); if (able) { voiced(); who.touch.after(bubble); } setTimeout(() => { if (robot === who && !hush && !chat?.open) welcome(place && get(`.shelf .${place} b`).textContent, able); }, calm.matches ? 0 : max0(waves * 1000 + 100 - after));
  }, after);
  const ears = new AbortController(), hear = (what, act, whom = document) => whom.addEventListener(what, act, {passive: true, signal: ears.signal}); desk.addEventListener('lost', () => ears.abort(), {once: true});
  // Whatever one is about to press, its sign comes up on its face. The keys below it, it points at; for the rest a glance will do.
  let over = null; const show = (key, long) => signOf(key).then(sign => { if (robot === who && (long || over === key)) who.shows(sign, key, long || (key.closest('.reach') ? 0 : 1.6), !!key.closest('.reach')); });
  hear('pointerover', event => {
    if (event.pointerType !== 'mouse') return; const key = event.target.closest('a, button:not(.ball), .word'), was = over; if (key === over) return; over = key === who.touch ? null : key;
    if (over) show(over); else if (was) who.rests();
  });
  hear('pointermove', event => { if (!over?.closest('.reach')) who.follow(event.clientX, event.clientY); });
  hear('pointerdown', event => { const key = event.target.closest('a, button'); if (event.pointerType === 'mouse' || key === who.touch) return; if (key) show(key, 1.8); else who.follow(event.clientX, event.clientY); });
  for (const word of all('.word')) hear('click', () => { if (touch.matches) show(word, 3); }, word);      // a finger may ask about his work as well
  hear('focusin', event => { const key = event.target.closest('a, button'); if (key && key !== who.touch && key.matches(':focus-visible')) show(key, 1.8); });      // whoever goes from key to key without a pointer sees it too
  let begged = false; hear('pointerleave', event => {      // goodbye. Whoever goes up to the bar of the browser without having pressed anything is asked, once, to take the number along
    if (event.pointerType !== 'mouse') return; if (begged || already || event.clientY > 8 || performance.now() < 12e3 || chat?.open || pass.open || hush || toast.classList.contains('show')) return who.waves();
    begged = true; const key = get('.reach .copy'); message(say('Khoan đã! Chép số Khánh trước nhé', 'Wait! Copy his number first'), {time: 4800}); show(key, 2.6); if (!calm.matches) taps(key);
  }, root);
  hear('field', event => { for (const word of all('.word')) word.classList.toggle('lit', word.classList.contains(event.detail)); }, desk);      // the word it speaks of lights up
  who.touch.addEventListener('pointerup', () => { if (hush) return; listens('ambient'); voice().catch(() => {}); setTimeout(() => { if (!hush && !aside && ears?.state === 'running') ears.suspend(); }, 2500); });
  who.touch.addEventListener('click', event => {
    who.poke(greet, event); if (!touch.matches || who.touch.dataset.known) return; who.touch.dataset.known = '1';      // a mouse finds out by itself, a finger is told once
    setTimeout(() => { if (robot === who) message(say('Giữ ngón tay trên robot để nhấc nó lên', 'Hold a finger on the robot to pick it up') + (ar.hidden ? '' : say('. Bấm AR để đặt nó vào phòng bạn', '. Tap AR to put it in your room')), {time: ar.hidden ? 3400 : 5200}); }, 1300);
  });
  hear('glance', () => { blocks?.wave(); if (!pass.open) live?.nod(.4); }, desk); hear('number', shine, desk); hear('calls', invites, desk); hear('tread', event => raised?.tap(event.detail), desk); hear('press', event => raised?.press(...event.detail), desk); hear('figures', event => Object.assign(event.detail, raised?.spots()), desk); hear('landed', event => tiles?.dip(event.detail), desk); hear('knock', event => { if (pass.open) return; live?.nod(.16); const ring = document.createElement('i'), [x, y] = event.detail; ring.className = 'ring'; Object.assign(ring.style, {left: x + 'px', top: y + 'px'}); desk.append(ring); setTimeout(() => ring.remove(), 700); }, desk);      // it knocks on the glass between it and the visitor      // what it looks at answers, and so do the figures below the edge it walks along
  hear('utter', event => { mumbles(event.detail); }, desk); hear('music', event => { if (event.detail) tunes(event.detail); else aside?.(); }, desk); hear('noise', event => noises(event.detail), desk);
  hear('ledge', event => { const at = blocks?.place(event.detail.el), a = desk.getBoundingClientRect(); if (at) event.detail.at = [at[0] - a.left, at[1] - a.top]; }, desk);
  hear('stomp', event => { const el = event.detail; blocks?.tread(el); tiles?.dip(el); if (el.closest('.rows')) briefly(el, 'trodden', 500); }, desk);
  hear('thud', event => { blocks?.wave(event.detail); live?.thud(event.detail); }, desk);      // it was dropped: the step shakes
  while (shelf.classList.contains('placed')) await new Promise(done => setTimeout(done, 150));      // the blocks of the page have come to rest: now they can be drawn as real ones
  if (live !== here) return; const five = await window.liveBlocks({shelf, sign: signOf, still: calm.matches}); if (live !== here) return five.leave(); here.receive(five); if (here.quiet && !nimble(five)) five.leave(); else blocks = five;
  for (const key of all('.desk a, .desk button, .reachable>*')) if (key !== who.touch) signOf(key).catch(() => {});      // ready before anybody comes near
}
