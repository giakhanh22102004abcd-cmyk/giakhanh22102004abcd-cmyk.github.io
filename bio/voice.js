/* What the robot says aloud: who he is, and his number, whose figures come out one by one as they are named; and what it answers when it is asked (ask.js).
   The words are spoken by a machine (voice.txt tells by which one), and can be read on the page as well.
   robot-vi.json, robot-en.json, says/vi.json, says/en.json: when it says what, in seconds. lines: when each sentence begins; does: when the robot turns to what;
   figures: when each figure is named; end: when it is over. */
'use strict';
window.liveVoice = (() => {
  const near = name => fetch(new URL(name, document.baseURI)).then(answer => { if (!answer.ok) throw new Error('no voice'); return answer; }), known = {};
  const heard = (bytes, ctx) => new Promise((done, failed) => { const later = ctx.decodeAudioData(bytes, done, failed); if (later) later.then(done, failed); });
  const brought = {}, bring = (name, when) => brought[name] = brought[name] || Promise.all([when || near(name.replace(/\.mp3/, '.json')).then(answer => answer.json()), near(name).then(answer => answer.arrayBuffer())]).catch(error => { delete brought[name]; throw error; });
  const learn = (name, when, ctx) => known[name] = known[name] || bring(name, when).then(async ([when, bytes]) => [when, await heard(bytes, ctx)]).catch(error => { delete known[name]; delete brought[name]; throw error; });
  const planned = ({end, lines, does, figures}, {robot, number, write, act}) => [...lines.map(([at, text], i) => [at, () => write(text, ((lines[i + 1] || [end + .8])[0] - at) * 1000 + 150)]), ...does.map(([at, what]) => [at, () => { if (robot.does(what) && figures.length) write(lines.find(line => line[0] === at)[1], (figures[0] - at) * 1000 - 450); if (what === 'call') { number()?.count(-1); act(); } }]), ...figures.map((at, i) => [at, () => number()?.count(i)]), ...figures.map((at, i) => [at - .29, () => robot.names(i)])].sort((a, b) => a[0] - b[0]);
  // Without a sound: only its mouth moves, and its words come one after the other
  const silent = (when, {robot, number, write, act, over}) => {
    const plan = planned(when, {robot, number, write, act}), start = performance.now(), passed = () => (performance.now() - start) / 1000; let timer = 0; const stop = () => { if (!timer) return; clearInterval(timer); timer = 0; number()?.count(-1); robot.talks(null); over(); };
    robot.talks(() => .3 + .3 * Math.sin(passed() * 17), () => Math.sin(passed() * 7.3) * .8); timer = setInterval(() => { while (plan.length && plan[0][0] <= passed()) plan.shift()[1](); if (passed() > when.end + .3) stop(); }, 30); return stop;
  };
  const ends = (from, ctx) => { const ear = ctx.createAnalyser(), wave = new Uint8Array(ear.fftSize = 512), bands = new Uint8Array(256), louder = ctx.createGain(), mean = (from, to) => { let sum = 0; for (let i = from; i < to; i++) sum += bands[i]; return sum / (to - from); }; ear.smoothingTimeConstant = .3; from.connect(ear); ear.connect(louder); louder.connect(ctx.destination); louder.gain.value = 1.35; const loud = () => { ear.getByteTimeDomainData(wave); let sum = 0; for (const v of wave) sum += (v - 128) ** 2; return Math.min(1, Math.sqrt(sum / wave.length) / 30); }; loud.wide = () => { ear.getByteFrequencyData(bands); return Math.max(-1, Math.min(1, (mean(20, 33) - mean(5, 12) + 48) / 42)); }; return loud; };      // clear on the loudspeaker of a telephone too. How loud it is just now, and which mouth makes such a sound: from -1, round as for an o, to 1, wide as for an i
  return {
    // Something it says by the way: nothing but the sound, and a mouth that moves. kid: it is the little one that speaks
    async mutter(name, ctx, {robot, kid, wanted, over}) {
      const [, sound] = await learn(name, {}, ctx); if (!wanted()) return null; const from = ctx.createBufferSource(); from.buffer = sound; const loud = ends(from, ctx); let done = false;
      const stop = () => { if (done) return; done = true; clearTimeout(timer); try { from.stop(); } catch {} from.disconnect(); robot.mutters(null, kid ? 'kid' : ''); over(); }, timer = setTimeout(stop, sound.duration * 1000 + 400); from.onended = stop; from.start(); robot.mutters(loud, kid ? 'kid' : '', loud.wide); return stop;
    },
    // Small noises, made on the spot: a key, a spark, a landing, a screen that opens, something that is switched on, or goes wrong, or right
    noise(name, ctx) {
      const t = ctx.currentTime + .01, out = ctx.createGain(); out.gain.value = .15; out.connect(ctx.destination);
      const tone = (from, to, at, long, loud, how = 'sine') => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = how; o.frequency.setValueAtTime(from, t + at); o.frequency.exponentialRampToValueAtTime(to, t + at + long); g.gain.setValueAtTime(0, t + at); g.gain.linearRampToValueAtTime(loud, t + at + .006); g.gain.exponentialRampToValueAtTime(.001, t + at + long); o.connect(g); g.connect(out); o.start(t + at); o.stop(t + at + long + .02); };
      const hiss = (at, long, pitch, loud) => { const n = Math.floor(ctx.sampleRate * long), sound = ctx.createBuffer(1, n, ctx.sampleRate), wave = sound.getChannelData(0), from = ctx.createBufferSource(), band = ctx.createBiquadFilter(), g = ctx.createGain(); for (let i = 0; i < n; i++) wave[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; from.buffer = sound; band.type = 'bandpass'; band.frequency.value = pitch; g.gain.value = loud; from.connect(band); band.connect(g); g.connect(out); from.start(t + at); };
      ({key: () => hiss(0, .028, 2300 + Math.random() * 900, 1.3), spark: () => { hiss(0, .15, 5200, 1.1); hiss(.05, .10, 7400, .8); }, land: () => { tone(180, 66, 0, .13, 1); hiss(0, .04, 700, .5); }, open: () => { tone(420, 1260, 0, .20, .35); tone(840, 2100, .05, .20, .18); }, power: () => [330, 440, 554, 660, 880].forEach((f, i) => tone(f, f * 1.01, i * .075, .20, .5, 'triangle')), wrong: () => { tone(290, 210, 0, .16, .34, 'square'); tone(220, 150, .18, .26, .34, 'square'); }, right: () => { tone(660, 664, 0, .12, .5, 'triangle'); tone(990, 996, .09, .26, .5, 'triangle'); }}[name] || (() => {}))();
    },
    bring: (name, when) => { bring(name, when).catch(() => {}); },      // somebody is about to ask: then there is nothing left to wait for
    /* name: the sound; when: when it says what, if that is known already; ctx: where it is heard, woken by the press that asked for it, or nothing: then it only moves its mouth; robot, number, write, act: who takes part; over: what comes after; wanted: whether it is still to be said when it has come. Gives back how to stop it. */
    async speak({name, when}, ctx, {robot, number, write, act, over, wanted}) {
      const [{end, lines, does, figures = []}, sound] = ctx ? await Promise.race([learn(name, when, ctx), new Promise((_, no) => setTimeout(no, 12e3, new Error('too slow')))]) : [when]; if (wanted && !wanted()) return null; if (!ctx) return silent({end, lines, does, figures}, {robot, number, write, act, over});
      const from = ctx.createBufferSource(); from.buffer = sound; const loud = ends(from, ctx);
      const plan = planned({end, lines, does, figures}, {robot, number, write, act});
      let timer = 0, deaf = 0; const began = ctx.currentTime + .12, start = performance.now(), passed = () => (performance.now() - start) / 1000;      // deaf: since when it is known that this device has nothing to be heard with. What is said can be read all the same
      const stop = () => { if (!timer) return; clearInterval(timer); timer = 0; try { from.stop(); } catch {} from.disconnect(); number()?.count(-1); robot.talks(null); over(); };
      from.start(began); robot.talks(() => deaf ? .3 + .3 * Math.sin(passed() * 17) : loud(), () => deaf ? 0 : loud.wide());
      timer = setInterval(() => { if (!deaf && passed() > 1.5 && ctx.currentTime < began) deaf = passed(); const now = deaf ? passed() - deaf : ctx.currentTime - began; while (plan.length && plan[0][0] <= now) plan.shift()[1](); if (now > end + .3) stop(); }, 30);
      return stop;
    }
  };
})();
