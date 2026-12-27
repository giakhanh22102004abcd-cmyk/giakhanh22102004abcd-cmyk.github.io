/* One visibility gate and clock for decorative layers. The same file can serve
   as a dedicated worker to rasterize either 3D illustration off the UI thread. */
(() => {
'use strict';
if (typeof window === 'undefined') {
  let surface, draw;
  self.onmessage = async ({data: {kind, width, height, yaw, tilt, seconds, lod = 0, magnification = 1, epoch}}) => {
    if (!draw) {
      importScripts((kind === 'health' ? 'brain3d.js' : 'models.js') + '?v=16');
      if(kind!=='health')await self.loadOrchardMaterials?.();
      surface = new OffscreenCanvas(width, height);
      draw = self.prepareRenderer(surface);
    }
    if (surface.width !== width) surface.width = width;
    if (surface.height !== height) surface.height = height;
    const start = performance.now();
    draw(yaw, tilt, seconds, lod, magnification);
    const frame = surface.transferToImageBitmap();
    self.postMessage({frame, epoch, cost: performance.now() - start}, [frame]);
  };
  return;
}
const workerURL = document.currentScript?.src;
const root = document.documentElement, dialog = document.getElementById('panel');
const zoom = document.getElementById('scene-zoom');
const jobs = new Set();
const tier = () => Number(root.dataset.fx) || 1;
let handle = 0, previous = 0, debt = 0, stable = 0, limited = false, away = false;
function active(job) {
  return job.visible && (!zoom?.open || zoom.contains(job.el)) && !away && !document.hidden && !dialog?.open;
}
function moving() {
  for (const job of jobs) if (job.active && job.level > 1 && job.play) return true;
  return false;
}
function schedule() {
  if (!handle && moving()) {
    handle = requestAnimationFrame(tick);
  }
}
function sync() {
  for (const job of jobs) {
    const live = active(job), level = job.heavy && flat ? 1 : limited && job.play ? Math.min(2, tier()) : tier();
    if (job.active === live && job.level === level) continue;
    job.active = live;
    job.level = level;
    job.next = job.last = 0;
    job.change(live, level);
  }
  if (!moving()) {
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
// heavy: a 3D figure. On a machine that cannot draw it in time it stays at level 1, a still picture.
function watch(el, change, play, heavy = false) {
  const job = {el, visible: !window.IntersectionObserver, change, play, heavy};
  jobs.add(job);
  const io = window.IntersectionObserver && new IntersectionObserver(entries => {
    job.visible = entries[entries.length - 1].isIntersecting;
    sync();
  }, {rootMargin: '-2px 0px'}); // a scene that only touches the edge of the window from outside cannot be seen
  io?.observe(el);
  sync();
  return () => { io?.disconnect(); jobs.delete(job); sync(); };
}
new MutationObserver(sync).observe(root, {attributeFilter: ['data-fx']});
if (zoom) new MutationObserver(sync).observe(zoom, {attributeFilter: ['open']});
if (dialog) new MutationObserver(sync).observe(dialog, {attributeFilter: ['open']});
document.addEventListener('visibilitychange', sync);
window.addEventListener('pagehide', () => { away = true; sync(); });
window.addEventListener('pageshow', () => { away = false; sync(); });

/* Strong and weak machines. Every 3D figure draws in a worker and tells its pacer how long each
   frame took. When frames come late, the picture gets coarser, but never coarser than the page
   itself: a sharp still picture is better than a blurred model. If that is not enough, the page
   goes down to the light effects, and after that the figures become still pictures. What was
   learned holds for the rest of the visit, so the next figure starts where the last one ended. */
const note = (key, value) => {
  try {
    if (value === undefined) return sessionStorage.getItem(key);
    if (value === null) sessionStorage.removeItem(key); else sessionStorage.setItem(key, value);
  } catch {}
};
let flat = note('gk-flat') === '1', learnt = Number(note('gk-sharp')) || 1;
// Tests set window.stageAnyGPU to true to draw without a graphics chip, however slow that is.
const testing = () => window.stageAnyGPU === true;
function flatten() {
  flat = true;
  note('gk-flat', '1');
  sync();
}
function forget() {
  flat = false; learnt = 1;
  note('gk-flat', null); note('gk-sharp', null);
  sync();
}
function pacer(resize) {
  let share = learnt, full = 1, late = 0, calm = 0, skip = 8, rises = 0, stalls = [];
  const least = () => testing() ? .55 * full : Math.min(full, .9);
  const settle = value => { share = learnt = value; note('gk-sharp', value.toFixed(3)); skip = 3; resize(); };
  return {
    // Pixels to draw for each pixel of the page.
    density(area, level, limit) {
      full = Math.min(devicePixelRatio || 1, level === 3 ? 2 : 1.35, Math.sqrt(limit / Math.max(1, area)));
      return Math.max(least(), full * share);
    },
    // The first frames after a start build shaders and shadows. They do not count.
    begin() { skip = 8; late = calm = 0; stalls = []; },
    frame(wait, level) {
      if (skip > 0) { skip -= Math.max(1, Math.round(wait / 300)); return; }
      // Half of the last six frames took over 0.3 s: no graphics chip is at work here, and a smaller
      // picture would not help. The figures become still pictures at once.
      stalls = [...stalls, wait > 300].slice(-6);
      if (stalls.filter(Boolean).length > 2 && !testing()) { flatten(); return; }
      const goal = level === 3 ? 35 : 58;
      late = Math.max(0, late + Math.min(240, wait) - goal);
      calm = wait < .6 * goal ? calm + 1 : 0;
      if (late > 700) {
        late = 0;
        if (full * share > least() * 1.02) settle(Math.max(least() / full, .8 * share));
        else if (testing()) return;
        else if (level === 3) { skip = 20; dispatchEvent(new Event('gk-slow')); }
        else flatten();
      } else if (calm > 900 && share < 1 && rises < 2) {
        calm = 0; rises++;
        settle(Math.min(1, share / .8));
      }
    }
  };
}
/* Calls near() when a figure is about one window away, and far() once it has been further away
   for a while. Out there it needs neither its worker nor its graphics memory. */
function nearby(el, near, far, margin = '100% 0px') {
  let timer = 0, inside = false;
  new IntersectionObserver(entries => {
    clearTimeout(timer);
    if (entries[entries.length - 1].isIntersecting) { inside = true; near(); }
    else if (inside) timer = setTimeout(() => { inside = false; far(); }, tier() === 3 ? 12000 : 4000);
  }, {rootMargin: margin}).observe(el);
}
// A canvas that a worker has drawn on cannot be handed over again. A fresh one takes its place.
function renew(canvas) {
  const fresh = canvas.cloneNode(false);
  fresh.hidden = true;
  canvas.replaceWith(fresh);
  return fresh;
}

// One outstanding worker frame per illustration. Orchard gestures only resize the
// render buffer. Every frame retains the same leaves and ground cover.
function orbit(canvas, kind, motion, renderer) {
  const ctx = canvas.getContext('2d', {alpha: true});
  const brain = kind === 'health', home = brain ? -.295 : -.015, level = brain ? .159 : .238;
  const previousStyle = [canvas.style.touchAction, canvas.style.cursor];
  canvas.style.touchAction = 'none';
  canvas.style.cursor = 'grab';
  let yaw = home, tilt = level, magnification = 1, drag, live, quality, playing = motion, stopped = false;
  let last = 0, seconds = 0, hold = 0, due = 0, frameID = 0, wake = 0, release = 0;
  if (!brain) hold = performance.now()+3200;
  let dirty = true, busy = false, width, height, slow = 0, fast = 0, economy = false;
  let cssWidth, cssHeight, interval = 0, transition, generation = 0, preview = 0;
  let worker, draw, canThread = !!(workerURL && window.Worker && window.OffscreenCanvas &&
    OffscreenCanvas.prototype.transferToImageBitmap);
  const clip = (x,a,b) => Math.min(b, Math.max(a,x));
  const clampTilt = angle => clip(angle, brain ? -.78 : .17, brain ? 1.46 : .72);
  const animated = () => playing && quality === 3;
  function cancel() {
    cancelAnimationFrame(frameID);
    clearTimeout(wake);
    frameID = wake = last = due = interval = 0;
  }
  function schedule() {
    if (!live || stopped || busy || frameID || !width || !height) return;
    if (!dirty && !transition) {
      if (drag || !animated()) { last = interval = 0; return; }
      const wait = hold - performance.now();
      if (wait > 32) {
        if (!wake) wake = setTimeout(() => { wake = 0; schedule(); }, wait - 10);
        return;
      }
    }
    clearTimeout(wake);
    wake = 0;
    frameID = requestAnimationFrame(frame);
  }
  function invalidate() { dirty = true; schedule(); }
  function resize() {
    if (!live || stopped) return;
    cssWidth = canvas.clientWidth; cssHeight = canvas.clientHeight;
    const light = quality < 3, wide = !!canvas.closest('#scene-zoom');
    // Supersample the resting orchard. The moving bees reuse a cached still.
    // Cap both axes independently to limit total memory on large displays.
    const density = devicePixelRatio || 1;
    const scale = brain ? Math.min(density, 2,
      (light ? 660 : wide ? 1320 : 920) / Math.max(1, cssWidth),
      (light ? 505 : wide ? 920 : 680) / Math.max(1, cssHeight))
      : Math.min(Math.max(density, light ? 1.45 : 1.9), 2.5,
        (wide ? (light ? 1610 : 2220) : light ? 1152 : 1536) / Math.max(1, cssWidth),
        (wide ? (light ? 1170 : 1540) : light ? 850 : 1120) / Math.max(1, cssHeight));
    const x = Math.round(cssWidth * scale), y = Math.round(cssHeight * scale);
    if (width === x && height === y) return;
    // Show a crisp, still view while the reader inspects an expanded model.
    if (wide && !drag) hold = performance.now() + 4500;
    width = x; height = y; generation++;
    invalidate();
  }
  function fit(w, h) {
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
  }
  function discard() {
    worker?.terminate();
    worker = draw = null;
    busy = false;
  }
  function fallback() {
    discard();
    canThread = false;
    if(!brain&&window.loadOrchardMaterials){
      window.loadOrchardMaterials().then(()=>{draw=null;invalidate()});
    }
    invalidate();
  }
  function complete(cost) {
    busy = false;
    if (stopped || !live) return;
    // A slow first paint or isolated GC should not permanently lower quality.
    if (preview && !drag && !transition) {
      slow = cost > 34 ? slow + 1 : Math.max(0, slow - 1);
      fast = cost < 16 ? fast + 1 : 0;
      if ((!economy && slow >= 4) || (economy && fast >= 100)) {
        economy = !economy;
        fast = slow = 0;
      }
    }
    // If the worker has already used a full refresh interval, send the latest
    // gesture immediately. No second frame is queued behind a pending paint.
    const now = performance.now();
    if (canThread && !frameID && (dirty || transition || (animated() && !drag && now >= hold)) &&
        (dirty || now >= due)) frame(now);
    else schedule();
  }
  function finish() {
    if (transition) {
      yaw = transition.toYaw; tilt = transition.toTilt;
      transition = null;
    }
    last = interval = 0;
  }
  function frame(now) {
    frameID = 0;
    if (stopped || !live || !width || !height || busy) return;
    const auto = animated() && !drag && !transition && now >= hold;
    if (!dirty && !transition && (!auto || now + .5 < due)) { schedule(); return; }
    if (transition) {
      const u = clip((now - transition.start) / transition.ms, 0, 1);
      const ease = transition.coast ? 1 - (1-u)**3 : u*u*(3-2*u);
      yaw = transition.fromYaw + (transition.toYaw - transition.fromYaw) * ease;
      tilt = transition.fromTilt + (transition.toTilt - transition.fromTilt) * ease;
      if (u >= 1) finish();
    } else if (auto) {
      if (last) {
        const elapsed = clip((now - last) / 1000, 0, .09);
        interval = interval ? interval + (elapsed - interval) * .42 : elapsed;
        // Ease back into the orbit after the inspection pause.
        const ramp = hold ? clip((now - hold) / 480, 0, 1) : 1;
        // The orchard stays framed like the photograph until the visitor rotates it.
        if (brain) yaw += interval * .062 * ramp;
        seconds += interval;
      }
    }
    last = auto ? now : 0;
    const period = 1000 / (!brain && auto ? (economy ? 12 : 20) : economy ? 20 : canThread ? 30 : 24);
    due = (dirty || now - due >= period ? now : due) + period;
    // A fixed size per stage avoids reallocating pixel buffers as the pointer
    // speeds up or slows down. Render the final pose at native resolution.
    const manual = !!(drag || transition);
    preview = manual ? 2 : auto && brain ? (economy || !canThread ? 2 : 1) : 0;
    const interactiveWidth = brain ? 500 : quality < 3 ? 748 : cssWidth > 810 ? 1280 : 960;
    const scale = preview === 2 ? Math.min(1, interactiveWidth / width, interactiveWidth * .76 / height)
      : preview === 1 ? Math.min(1, 700 / width, 520 / height) : 1;
    const w = Math.max(1, Math.round(width * scale)), h = Math.max(1, Math.round(height * scale));
    dirty = false; busy = true;
    if (canThread) {
      try {
        if (!worker) {
          worker = new Worker(workerURL);
          worker.onerror = error => { error.preventDefault(); fallback(); };
          worker.onmessageerror = fallback;
          worker.onmessage = ({data: {frame, cost, epoch}}) => {
            if (!stopped && live && (epoch === undefined || epoch === generation)) {
              fit(width, height);
              ctx.clearRect(0, 0, width, height);
              ctx.drawImage(frame, 0, 0, width, height);
            }
            frame.close();
            complete(cost);
          };
        }
        worker.postMessage({kind, width: w, height: h, yaw, tilt, seconds, lod: preview, magnification, epoch: generation});
        return;
      } catch { fallback(); return; }
    }
    fit(w, h);
    if (!draw) draw = renderer(canvas);
    const start = performance.now();
    draw(yaw, tilt, seconds, preview, magnification);
    complete(performance.now() - start);
  }
  function start(e) {
    if (e.button !== 0 || drag || !live) return;
    transition = null;
    last = interval = 0;
    drag = {id: e.pointerId, x: e.clientX, y: e.clientY, at: performance.now(), vx: 0, vy: 0};
    canvas.style.cursor = 'grabbing';
    canvas.setPointerCapture(e.pointerId);
  }
  function move(e) {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = (e.clientX - drag.x) * 4 / Math.max(200, cssWidth);
    const dy = (e.clientY - drag.y) * 1.65 / Math.max(200, cssHeight);
    const now = performance.now(), dt = Math.max(5, now - drag.at);
    // Use event time, not the number of sampled events, for a short flick.
    const a = 1 - Math.exp(-dt / 26);
    drag.vx += (dx / dt - drag.vx) * a;
    drag.vy += (dy / dt - drag.vy) * a;
    yaw += dx; tilt = clampTilt(tilt + dy);
    drag.x = e.clientX; drag.y = e.clientY; drag.at = now;
    invalidate();
  }
  function end(e) {
    if (!drag || drag.id !== e.pointerId) return;
    const now = performance.now();
    if (animated() && e.type === 'pointerup' && now - drag.at < 65) {
      const dx = clip(drag.vx * 62, -.28, .28), dy = clip(drag.vy * 62, -.11, .11);
      if (Math.abs(dx) + Math.abs(dy) > .012) {
        transition = {fromYaw:yaw, fromTilt:tilt, toYaw:yaw+dx, toTilt:clampTilt(tilt+dy),
          start:now, ms:185, coast:true};
      }
    }
    drag = null; canvas.style.cursor = 'grab';
    hold = now + (zoom?.open ? 4500 : 1400);
    invalidate();
  }
  function camera(toYaw, toTilt) {
    const now = performance.now();
    hold = now + (zoom?.open ? 4800 : 1900);
    last = interval = 0;
    if (animated() && !drag && live) {
      transition = {fromYaw:yaw, fromTilt:tilt, toYaw, toTilt, start:now, ms:315, coast:false};
    } else {
      transition = null; yaw = toYaw; tilt = toTilt;
    }
    invalidate();
  }
  const listeners = {pointerdown: start, pointermove: move, pointerup: end, pointercancel: end, lostpointercapture: end};
  for (const key in listeners) canvas.addEventListener(key, listeners[key]);
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  const unwatch = watch(canvas, (visible, budget) => {
    live = visible; quality = budget; generation++;
    cancel(); finish();
    clearTimeout(release);
    if (live) { resize(); invalidate(); }
    else {
      drag = null; canvas.style.cursor = 'grab';
      release = setTimeout(discard, 15000);
    }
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
    setMotion(value) {
      playing = !!value; cancel(); finish(); generation++;
      invalidate();
    },
    zoom(step) {
      magnification = clip(Math.round(100 * magnification + 15 * step) / 100, 1, 1.75);
      hold = performance.now()+3600;
      generation++;
      invalidate();
      return magnification;
    },
    rotate(rad) {
      if (!Number.isFinite(rad)) return;
      camera((transition?.toYaw ?? yaw) + rad, transition?.toTilt ?? tilt);
    },
    reset() {
      magnification = 1; generation++;
      const turn = 2*Math.PI;
      camera(home + Math.round((yaw-home)/turn)*turn, level);
    }
  };
}
window.portfolioFX = {watch, orbit, pacer, nearby, renew, flatten, forget};
})();
