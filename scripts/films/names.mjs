/* Writes into film-names.js where every named thing stands on the project films. No picture is drawn.
   node names.mjs            all films
   node names.mjs leaf pdf   only these */
import fs from 'node:fs';import path from 'node:path';import {Script} from 'node:vm';import {open,site} from './studio.mjs';
const file=path.join(site,'film-names.js'),text=fs.readFileSync(file,'utf8'),page={window:{},tr:vi=>vi};new Script(text).runInNewContext(page);
const {names,tracks}=page.window.filmNames,only=process.argv.slice(2),scripts={m1:'airway'};
for(const [id,rows] of Object.entries(names)){
 if(only.length&&!only.includes(id))continue;
 const film=await open(scripts[id]||id,1280,800),at=t=>Math.max(0,Math.min(film.total-.001,t));tracks[id]=[];
 for(const [thing,from,to] of rows){
  if(!thing){tracks[id].push(0);continue}
  const times=Array.from({length:Math.round((to-from+.8)*5)+1},(_,i)=>at(from-.4+i/5)),all=await film.places(times);
  if(!all[0][thing])throw Error(id+' has no '+thing);tracks[id].push(all.flatMap(p=>p[thing].map(v=>Math.round(v*1000))));
 }
 await film.close();console.log(id,rows.length,'names');
}
const lines=Object.entries(tracks).map(([id,list])=>` ${id}:${JSON.stringify(list)}`).join(',\n');
fs.writeFileSync(file,text.replace(/const tracks=\{[\s\S]*?\};\/\* end of tracks \*\//,()=>`const tracks={\n${lines}\n};/* end of tracks */`));
