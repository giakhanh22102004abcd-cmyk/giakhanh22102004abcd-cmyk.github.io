/* What the robot says when somebody asks it to speak: who he is, and his number, whose figures come out one by one as they are named.
   The words are spoken by a machine (voice.txt tells by which one), and can be read on the page as well.
   robot-vi.json, robot-en.json: when it says what, in seconds. lines: when each sentence begins; does: when the robot turns to what;
   figures: when each figure is named; end: when it is over. */
'use strict';
window.liveVoice = (() => {
  const near = name => fetch(new URL(name, document.baseURI)).then(answer => { if (!answer.ok) throw new Error('no voice'); return answer; }), known = {};
  const heard = (bytes, ctx) => new Promise((done, failed) => { const later = ctx.decodeAudioData(bytes, done, failed); if (later) later.then(done, failed); });
  const brought = {}, bring = lang => brought[lang] = brought[lang] || Promise.all([near(`robot-${lang}.json?v=1`).then(answer => answer.json()), near(`robot-${lang}.mp3?v=1`).then(answer => answer.arrayBuffer())]).catch(error => { delete brought[lang]; throw error; });
  const learn = (lang, ctx) => known[lang] = known[lang] || bring(lang).then(async ([when, bytes]) => [when, await heard(bytes, ctx)]).catch(error => { delete known[lang]; delete brought[lang]; throw error; });
  return {
    bring: lang => { bring(lang).catch(() => {}); },      // somebody is about to ask: then there is nothing left to wait for
    /* ctx: where it is heard, woken by the press that asked for it; robot, number, write, act: who takes part; over: what comes after. Gives back how to stop it. */
    async speak(lang, ctx, {robot, number, write, act, over}) {
      const late = new Promise((_, no) => setTimeout(no, 12e3, new Error('too slow'))), [{end, lines, does, figures}, sound] = await Promise.race([learn(lang, ctx), late]), from = ctx.createBufferSource(), ear = ctx.createAnalyser(), wave = new Uint8Array(ear.fftSize = 512), louder = ctx.createGain(); from.buffer = sound; from.connect(ear); ear.connect(louder); louder.connect(ctx.destination); louder.gain.value = 1.35;      // clear on the loudspeaker of a telephone too
      const loud = () => { ear.getByteTimeDomainData(wave); let sum = 0; for (const v of wave) sum += (v - 128) ** 2; return Math.min(1, Math.sqrt(sum / wave.length) / 30); };
      const plan = [...lines.map(([at, text], i) => [at, () => write(text, ((lines[i + 1] || [end + .8])[0] - at) * 1000 + 150)]), ...does.map(([at, what]) => [at, () => { if (robot.does(what)) write(lines.find(line => line[0] === at)[1], (figures[0] - at) * 1000 - 450); if (what === 'call') { number()?.count(-1); act(); } }]), ...figures.map((at, i) => [at, () => number()?.count(i)]), ...figures.map((at, i) => [at - .29, () => robot.names(i)])].sort((a, b) => a[0] - b[0]);
      let timer = 0, deaf = 0; const began = ctx.currentTime + .12, start = performance.now(), passed = () => (performance.now() - start) / 1000;      // deaf: since when it is known that this device has nothing to be heard with. What is said can be read all the same
      const stop = () => { if (!timer) return; clearInterval(timer); timer = 0; try { from.stop(); } catch {} from.disconnect(); number()?.count(-1); robot.talks(null); over(); };
      from.start(began); robot.talks(() => deaf ? .3 + .3 * Math.sin(passed() * 17) : loud());
      timer = setInterval(() => { if (!deaf && passed() > 1.5 && ctx.currentTime < began) deaf = passed(); const now = deaf ? passed() - deaf : ctx.currentTime - began; while (plan.length && plan[0][0] <= now) plan.shift()[1](); if (now > end + .3) stop(); }, 30);
      return stop;
    }
  };
})();
