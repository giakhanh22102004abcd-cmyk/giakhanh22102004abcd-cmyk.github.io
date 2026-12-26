// Replays the recorded storyboards with the Python of the browser. Run: node scripts/video/check.mjs
// demo/video runs the prompt control of the project's workshop in Pyodide. The same code under
// ordinary Python wrote answers.json (build.py), so any difference between the two would show here.
import fs from 'node:fs';import assert from 'node:assert/strict';import {python as start,root} from '../python.mjs';
const json=p=>JSON.parse(fs.readFileSync(root+p,'utf8')),python=await start('demo/video/app.zip'),main=python.runPython('run.main'),ask=request=>JSON.parse(main(JSON.stringify(request)));
const short=a=>({project:a.project.map(i=>i.code),shots:a.shots.map(f=>f.map(i=>[i.level,i.code,i.text])),prompts:a.prompts.map(p=>p.text.length)});
let same=0;const errors=[],rounds=json('scripts/video/answers.json');
for(const [request,answer] of rounds){try{assert.deepEqual(short(ask(request)),answer);same++}catch(e){errors.push(e.message.slice(0,300))}}
for(const language of ['vi','en']){
 const page=json(`demo/video/data/${language}.json`);assert.deepEqual(ask(page.request),page.answer,'the first view differs: '+language);
 // The mended storyboard on the page has to be clean, or "mend this shot" would be a false promise.
 const mended=ask({...page.request,shots:page.request.shots.map((s,i)=>({...s,...page.fixes[i]}))});assert(mended.shots.every(f=>!f.length)&&!mended.project.length,'a mended shot still has findings: '+language);
}
if(errors.length){console.error(errors.slice(0,5).join('\n'));process.exitCode=1}
console.log(`${same}/${rounds.length} storyboards alike (${rounds.reduce((a,[r])=>a+r.shots.length,0)} shots)`);
process.exit();
