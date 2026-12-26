(() => {
  'use strict';
  const gallery = document.querySelector('.portraits');
  const initial = gallery?.querySelector('#portrait');
  const strip = gallery?.querySelector('.strip');
  if (!initial || !strip) return;

  // Focal positions account for the different aspect ratios of the four originals.
  const photos = [
    ['khanh', tr('Đặng Gia Khánh trong bộ vest đen', 'Đặng Gia Khánh in a black suit'), '65% 24%'],
    ['robot', tr('Khánh bên mô hình phi hành gia', 'Khánh beside a model of an astronaut'), '40% 12%'],
    ['referee', tr('Khánh trong vai trò trọng tài tại sự kiện', 'Khánh refereeing at an event'), '84% 5%'],
    ['portrait', tr('Khánh trong trang phục truyền thống', 'Khánh in traditional attire'), '46% 25%']
  ];
  const interval = 9500;
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const panel = document.getElementById('panel');
  const stage = document.createElement('div');
  stage.className = 'portrait-stage';
  gallery.setAttribute('role', 'group');
  gallery.setAttribute('aria-label', tr('Bộ ảnh Đặng Gia Khánh', 'Photos of Đặng Gia Khánh'));
  initial.before(stage);

  const toggle = document.createElement('button');
  toggle.className = 'portrait-toggle';
  toggle.type = 'button';
  toggle.innerHTML = '<svg viewBox="0 0 44 44" aria-hidden="true">' +
    '<circle cx="22" cy="22" r="19" fill="#06111bba" stroke="#ffffff65"/>' +
    '<circle class="portrait-meter" cx="22" cy="22" r="19" pathLength="100" transform="rotate(-90 22 22)"/>' +
    '<path class="portrait-pause" d="M19 17v10 M25 17v10"/>' +
    '<path class="portrait-play" d="M19 16l9.5 6-9.5 6z"/></svg>';
  const meter = toggle.querySelector('.portrait-meter');
  const announce = document.createElement('span');
  announce.className = 'portrait-status';
  announce.setAttribute('role', 'status');
  strip.before(toggle, announce);
  strip.replaceChildren();

  const frames = photos.map(([id, alt, position], i) => {
    const layer = document.createElement('div');
    layer.className = 'portrait-layer';
    layer.dataset.shot = id;
    layer.style.setProperty('--focus', position);
    layer.hidden = i !== 0;
    const img = i ? new Image() : initial;
    img.loading = 'lazy';
    img.draggable = false;
    img.alt = alt;
    if (i) img.src = 'assets/' + id + '.webp';
    layer.append(img);
    stage.append(layer);

    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.photo = i;
    button.setAttribute('aria-label', tr('Ảnh ', 'Photo ') + (i + 1) + ' / ' + photos.length + '. ' + alt);
    button.setAttribute('aria-pressed', i === 0);
    // The strip uses its own small crops. A full photo loads when it is selected.
    const thumb = new Image(47, 56);
    thumb.loading = 'lazy';
    thumb.alt = '';
    thumb.src = 'assets/' + id + '-thumb.webp';
    button.append(thumb);
    button.addEventListener('click', () => select(i, i > current ? 1 : -1));
    strip.append(button);
    return {layer, img, button};
  });

  let current = 0, target = 0, request = 0;
  let visible = false, paused = true, minimal, drag = null, timer, dissolve;
  const canPlay = () => visible && !document.hidden && !panel?.open && !paused && !minimal && !drag;
  const wrap = n => (n + frames.length) % frames.length;

  // The progress ring is also the clock. Pausing it preserves the remaining time.
  function sync() {
    if (document.hidden || panel?.open || !visible) settle();
    const running = canPlay() && current === target;
    gallery.classList.toggle('portrait-running', running);
    if (!timer) return;
    if (!running) timer.pause();
    else {
      if (timer.playState === 'finished') timer.currentTime = 0;
      timer.play();
    }
  }
  function resetClock() {
    timer?.cancel();
    timer = null;
    if (minimal) return;
    const clock = meter.animate([{strokeDashoffset: '100'}, {strokeDashoffset: '0'}],
      {duration: interval, fill: 'both'});
    timer = clock;
    clock.onfinish = () => {
      if (clock === timer && canPlay()) select(wrap(current + 1), 1, true);
    };
    sync();
  }
  function settle() {
    if (!dissolve) return;
    dissolve.old.hidden = true;
    dissolve.out.cancel();
    dissolve.into.cancel();
    dissolve = null;
  }
  async function select(index, direction, automatic = false) {
    const token = ++request;
    target = index;
    if (current === index) { resetClock(); return; }
    sync();
    const next = frames[index], prev = frames[current];
    next.img.loading = 'eager';
    try {
      if (next.img.decode) await next.img.decode();
    } catch {
      if (request !== token) return;
      target = current;
      announce.textContent = tr('Chưa tải được ảnh. Vui lòng thử lại.', 'The photo could not be loaded. Please try again.');
      resetClock();
      return;
    }
    if (token !== request) return;
    if (automatic && !canPlay()) { target = current; resetClock(); return; }
    settle();
    prev.img.removeAttribute('id');
    prev.layer.setAttribute('aria-hidden', 'true');
    prev.button.setAttribute('aria-pressed', 'false');
    next.img.id = 'portrait';
    next.layer.removeAttribute('aria-hidden');
    next.layer.hidden = false;
    next.button.setAttribute('aria-pressed', 'true');
    current = index;
    if (!automatic) announce.textContent = next.button.getAttribute('aria-label');

    // Keep the previous frame opaque until the incoming portrait covers it.
    if (!minimal && visible && !document.hidden && !panel?.open) {
      const timing = {duration: 800, easing: 'cubic-bezier(.23,.04,.22,1)', fill: 'both'};
      const out = prev.layer.animate([
        {opacity: 1}, {opacity: 1}
      ], timing);
      const into = next.layer.animate([
        {opacity: 0}, {opacity: 1}
      ], timing);
      dissolve = {old: prev.layer, out, into};
      into.onfinish = () => { if (dissolve?.into === into) settle(); };
    } else prev.layer.hidden = true;
    resetClock();
  }

  function motion() {
    const quiet = media.matches || document.documentElement.dataset.fx === '1' || !meter.animate;
    if (minimal === quiet) return;
    minimal = quiet;
    if (minimal) settle();
    gallery.classList.toggle('portrait-static', minimal);
    toggle.hidden = minimal;
    resetClock();
    sync();
  }
  function updateToggle() {
    toggle.dataset.paused = paused;
    toggle.title = paused ? tr('Tự động chuyển ảnh', 'Play slideshow') : tr('Tạm dừng chuyển ảnh', 'Pause slideshow');
    toggle.setAttribute('aria-label', toggle.title);
  }
  toggle.addEventListener('click', () => {
    paused = !paused;
    updateToggle();
    sync();
  });
  gallery.addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const to = {ArrowLeft: wrap(target - 1), ArrowRight: wrap(target + 1), Home: 0, End: frames.length - 1};
    if (!(e.key in to)) return;
    e.preventDefault();
    const i = to[e.key];
    select(i, e.key === 'ArrowLeft' || e.key === 'Home' ? -1 : 1);
    if (strip.contains(e.target)) frames[i].button.focus({preventScroll: true});
  });
  stage.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    drag = {x: e.clientX, y: e.clientY, id: e.pointerId};
    stage.setPointerCapture(e.pointerId);
    sync();
  });
  function endDrag(e) {
    if (drag?.id !== e.pointerId) return;
    const x = e.clientX - drag.x, y = e.clientY - drag.y;
    drag = null;
    if (e.type === 'pointerup' && Math.abs(x) > Math.max(32, 1.4 * Math.abs(y))) {
      const d = x < 0 ? 1 : -1;
      select(wrap(target + d), d);
    } else sync();
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) stage.addEventListener(type, endDrag);

  updateToggle();
  motion();
  media.addEventListener?.('change', motion);
  new MutationObserver(motion).observe(document.documentElement, {attributeFilter: ['data-fx']});
  if (panel) new MutationObserver(sync).observe(panel, {attributeFilter: ['open']});
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      visible = entries[entries.length - 1].intersectionRatio >= .55;
      sync();
    }, {threshold: .55, rootMargin: '-70px 0px 0px'}).observe(gallery);
  } else toggle.hidden = true;
})();
