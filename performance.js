/* One visibility gate and clock for decorative layers. The same file can serve
   as a dedicated worker to rasterize either 3D illustration off the UI thread. */
(() => {
'use strict';
if (typeof window === 'undefined') {
  let surface, draw;
  self.onmessage = ({data: {kind, width, height, yaw, tilt, seconds}}) => {
    if (!draw) {
      importScripts(kind === 'health' ? 'brain3d.js' : 'models.js');
      surface = new OffscreenCanvas(width, height);
      draw = self.prepareRenderer(surface);
    }
    if (surface.width !== width) surface.width = width;
    if (surface.height !== height) surface.height = height;
    const start = performance.now();
    draw(yaw, tilt, seconds);
    const frame = surface.transferToImageBitmap();
    self.postMessage({frame, cost: performance.now() - start}, [frame]);
  };
  return;
}
const workerURL = document.currentScript?.src;
const root = document.documentElement, dialog = document.getElementById('panel');
const jobs = new Set();
const tier = () => Number(root.dataset.fx) || 1;
let handle = 0, previous = 0, debt = 0, stable = 0, limited = false, away = false;
function active(job) {
  return job.visible && !away && !document.hidden && !dialog?.open;
}
function schedule() {
  if (!handle && [...jobs].some(job => job.active && job.level > 1 && job.play)) {
    handle = requestAnimationFrame(tick);
  }
}
function sync() {
  for (const job of jobs) {
    const live = active(job), level = limited && job.play ? Math.min(2, tier()) : tier();
    if (job.active === live && job.level === level) continue;
    job.active = live;
    job.level = level;
    job.next = job.last = 0;
    job.change(live, level);
  }
  if (![...jobs].some(job => job.active && job.level > 1 && job.play)) {
    cancelAnimationFrame(handle);
    previous = handle = debt = stable = 0;
  } else schedule();
}
// Enter economy mode after sustained missed frames, recover only after a
// longer smooth interval. A single long page load or tab switch is ignored.
function tick(now) {
  handle = 0;
  const gap = now - previous;
  if (previous && gap < 250) {
    debt = Math.max(0, debt + (gap > 24 ? 2 : -1));
    stable = gap > 22 ? 0 : stable + gap;
    if ((!limited && debt >= 24) || (limited && stable > 8000)) {
      limited = !limited;
      debt = stable = 0;
      sync();
    }
  }
  previous = now;
  for (const job of jobs) {
    if (!job.active || job.level < 2 || !job.play || now + .5 < job.next) continue;
    const dt = job.last ? Math.min(.1, (now - job.last) / 1000) : 0;
    job.last = now;
    const fps = job.play(dt, job.level);
    const period = 1000 / fps;
    // Carry the fractional error across refreshes (e.g. 30 Hz on a 90 Hz screen).
    job.next = (now - job.next < period ? job.next : now) + period;
  }
  schedule();
}
function watch(el, change, play) {
  const job = {visible: !window.IntersectionObserver, change, play};
  jobs.add(job);
  const io = window.IntersectionObserver && new IntersectionObserver(entries => {
    job.visible = entries[entries.length - 1].isIntersecting;
    sync();
  });
  io?.observe(el);
  sync();
  return () => { io?.disconnect(); jobs.delete(job); sync(); };
}
new MutationObserver(sync).observe(root, {attributeFilter: ['data-fx']});
if (dialog) new MutationObserver(sync).observe(dialog, {attributeFilter: ['open']});
document.addEventListener('visibilitychange', sync);
window.addEventListener('pagehide', () => { away = true; sync(); });
window.addEventListener('pageshow', () => { away = false; sync(); });

function dust(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let w, h, dpr, particles, live, level, time = 0;
  function resize() {
    if (!live) return;
    const {width, height} = canvas.getBoundingClientRect();
    if (!(width && height)) return;
    const ratio = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(660000 / (width * height)));
    if (width === w && height === h && dpr === ratio) return;
    w = width; h = height; dpr = ratio;
    canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    particles = Array.from({length: Math.min(106, w / 13)}, (_, n) => {
      const x = Math.random() * w, y = Math.random() * h;
      return {x, y, s: .35 + Math.random() * 1.48, p: Math.random() * 6.28,
        v: Math.random() * .45 + .15, light: n % 5 === 0 ? '#f9cd75' : '#7cf9df',
        a: x > .24 * w && x < .76 * w && y < .68 * h ? .14 : .75};
    });
  }
  watch(canvas, (visible, quality) => {
    live = visible && quality > 1;
    level = quality;
    if (live) resize();
    else if (w) { canvas.width = canvas.height = 1; w = 0; }
  }, dt => {
    if (live && w) {
      time += dt;
      ctx.clearRect(0, 0, w, h);
      const count = particles.length * (level === 3 ? 1 : .44);
      for (let i = 0; i < count; i++) {
        const p = particles[i], theta = p.p + time * p.v;
        ctx.globalAlpha = p.a * (.5 + .48 * Math.cos(theta * 2.4));
        ctx.fillStyle = p.light;
        ctx.beginPath();
        ctx.arc(p.x + Math.sin(theta) * 11, p.y + Math.cos(theta) * 14, p.s, 0, 6.3);
        ctx.fill();
      }
    }
    return level === 3 ? 20 : 12;
  });
  new ResizeObserver(resize).observe(canvas);
}

// Render only a visible scene, with at most one bitmap in flight. Pointer
// events that arrive while rasterizing are folded into one latest camera pose.
function orbit(canvas, kind, motion, renderer) {
  const ctx = canvas.getContext('2d', {alpha: true});
  const brain = kind === 'health', home = brain ? -.295 : .104, level = brain ? .159 : .367;
  const previousStyle = [canvas.style.touchAction, canvas.style.cursor];
  canvas.style.touchAction = 'none';
  canvas.style.cursor = 'grab';
  let yaw = home, tilt = level, drag, live, quality, playing = motion, stopped = false;
  let last = 0, seconds = 0, hold = 0, due = 0, frameID = 0, wake = 0, release = 0;
  let dirty = true, busy = false, width, height, slow = 0, fast = 0, economy = false;
  let worker, draw, canThread = !!(workerURL && window.Worker && window.OffscreenCanvas &&
    OffscreenCanvas.prototype.transferToImageBitmap);
  function cancel() {
    cancelAnimationFrame(frameID);
    clearTimeout(wake);
    frameID = wake = last = 0;
  }
  function schedule() {
    if (!live || stopped || busy || frameID || !width || !height) return;
    if (!dirty && (!playing || drag || quality < 3)) { last = 0; return; }
    const wait = Math.max(due, hold) - performance.now();
    if (!dirty && wait > 16) {
      if (!wake) wake = setTimeout(() => { wake = 0; schedule(); }, wait - 12);
      return;
    }
    clearTimeout(wake);
    wake = 0;
    frameID = requestAnimationFrame(frame);
  }
  function invalidate() { dirty = true; schedule(); }
  function resize() {
    if (!live || stopped) return;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const light = economy || quality < 3;
    const scale = Math.min(devicePixelRatio || 1, brain ? 2 : 1.5,
      (light ? 660 : 920) / Math.max(1, w), (light ? 505 : 680) / Math.max(1, h));
    const x = Math.round(w * scale), y = Math.round(h * scale);
    if (width === x && height === y) return;
    width = x; height = y;
    invalidate();
  }
  function fit() {
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
  }
  function discard() {
    worker?.terminate();
    worker = draw = null;
    busy = false;
  }
  function fallback() {
    discard();
    canThread = false;
    invalidate();
  }
  function complete(cost) {
    busy = false;
    if (stopped || !live) return;
    if (!economy && cost > 52 && ++slow >= 4) {
      economy = true; fast = 0; resize();
    } else if (economy && cost < 24 && ++fast >= 90) {
      economy = false; slow = 0; resize();
    }
    schedule();
  }
  function frame(now) {
    frameID = 0;
    if (stopped || !live || !width || !height) return;
    const auto = playing && !drag && quality === 3 && now >= hold;
    if (!dirty && (!auto || now + .5 < due)) { schedule(); return; }
    if (auto) {
      const dt = last ? Math.min(.15, (now - last) / 1000) : 0;
      yaw += dt * (brain ? .062 : -.038);
      seconds += dt;
    }
    last = auto ? now : 0;
    const period = 1000 / (economy ? 12 : canThread ? 24 : 15);
    due = (dirty || now - due >= period ? now : due) + period;
    dirty = false;
    busy = true;
    if (canThread) {
      try {
        if (!worker) {
          worker = new Worker(workerURL);
          worker.onerror = error => { error.preventDefault(); fallback(); };
          worker.onmessageerror = fallback;
          worker.onmessage = ({data: {frame, cost}}) => {
            if (!stopped && live && width === frame.width && height === frame.height) {
              fit();
              ctx.clearRect(0, 0, width, height);
              ctx.drawImage(frame, 0, 0);
            }
            frame.close();
            complete(cost);
          };
        }
        worker.postMessage({kind, width, height, yaw, tilt, seconds});
        return;
      } catch { fallback(); return; }
    }
    fit();
    if (!draw) draw = renderer(canvas);
    const start = performance.now();
    draw(yaw, tilt, seconds);
    complete(performance.now() - start);
  }
  function start(e) {
    if (e.button !== 0 || drag || !live) return;
    drag = {id: e.pointerId, x: e.clientX, y: e.clientY};
    canvas.style.cursor = 'grabbing';
    canvas.setPointerCapture(e.pointerId);
  }
  function move(e) {
    if (!drag || drag.id !== e.pointerId) return;
    yaw += (e.clientX - drag.x) * 4 / Math.max(200, canvas.clientWidth);
    tilt = Math.min(brain ? 1.46 : .72, Math.max(brain ? -.78 : .27,
      tilt + (e.clientY - drag.y) * 1.65 / Math.max(200, canvas.clientHeight)));
    drag.x = e.clientX; drag.y = e.clientY;
    invalidate();
  }
  function end(e) {
    if (!drag || drag.id !== e.pointerId) return;
    drag = null;
    canvas.style.cursor = 'grab';
    hold = performance.now() + 1400;
    schedule();
  }
  const listeners = {pointerdown: start, pointermove: move, pointerup: end, pointercancel: end, lostpointercapture: end};
  for (const key in listeners) canvas.addEventListener(key, listeners[key]);
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  const unwatch = watch(canvas, (visible, budget) => {
    live = visible;
    quality = budget;
    cancel();
    clearTimeout(release);
    if (live) { resize(); invalidate(); }
    else release = setTimeout(discard, 15000);
  });
  return {
    destroy() {
      if (stopped) return;
      stopped = true;
      cancel(); clearTimeout(release); discard(); unwatch(); sizes.disconnect();
      for (const key in listeners) canvas.removeEventListener(key, listeners[key]);
      [canvas.style.touchAction, canvas.style.cursor] = previousStyle;
      canvas.width = canvas.height = 1;
    },
    setMotion(value) { playing = !!value; cancel(); schedule(); },
    rotate(rad) {
      if (!Number.isFinite(rad)) return;
      yaw += rad; hold = performance.now() + 1900; invalidate();
    },
    reset() { yaw = home; tilt = level; hold = performance.now() + 1900; invalidate(); }
  };
}
window.portfolioFX = {watch, orbit};
const skyDust = document.getElementById('dust');
if (skyDust) dust(skyDust);
})();
