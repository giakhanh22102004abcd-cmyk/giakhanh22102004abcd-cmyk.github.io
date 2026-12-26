/* Draws the films of the first screen. They show the scenes of leaf.js, hive.js, health.js and airway.js
   again, framed for two shapes and at another pace. opening-plan.js holds both.

   node opening.mjs leaf wide sheet 1,8,13    single moments, saved as leaf-wide-sheet.jpg
   node opening.mjs leaf wide film            for computers: the film, a smaller copy and its first picture
   node opening.mjs leaf square film          for phones
   node opening.mjs names                     writes opening-marks.js, the places of all named things. No picture is drawn. */
import fs from 'node:fs';import path from 'node:path';import {open,sheet,shoot,picture,site} from './studio.mjs';
import './opening-plan.js';
const {views,pace,sizes,press,names,warp}=globalThis.openingPlan;
const [,,name,shape='wide',mode='sheet',a='']=process.argv,sum=list=>list.reduce((x,y)=>x+y,0);
async function begin(name,shape,finer=1){
 const [w,h]=sizes[shape],film=await open(name,2*Math.round(w*finer/2),2*Math.round(h*finer/2),views[name][shape]);
 return {film,total:sum(pace[name]),at:warp(film.info.steps,pace[name])};
}
if(name==='names'){
 // Every name follows its thing five times a second, from .4 s before it appears to .4 s after it has gone.
 const lines=[];
 for(const [id,rows] of Object.entries(names)){
  const tracks={};
  for(const shape of ['wide','square']){
   const {film,total,at}=await begin(id,shape);
   tracks[shape]=await film.places(Array.from({length:Math.round(total*10)+1},(_,i)=>at(i/10)));await film.close();
  }
  lines.push(` ${id}:[\n${rows.map(([thing,from,to])=>{
   const row={from,to};
   if(thing){
    const first=Math.round((from-.4)*5),last=Math.round((to+.4)*5);row.start=first/5;
    for(const shape of ['wide','square']){const all=tracks[shape];row[shape]=Array.from({length:last-first+1},(_,i)=>all[Math.max(0,Math.min(all.length-1,2*(first+i)))][thing].map(v=>Math.round(v*1000))).flat()}
   }
   return '  '+JSON.stringify(row).replace(/"(\w+)":/g,'$1:');
  }).join(',\n')}\n ]`);
 }
 fs.writeFileSync(path.join(site,'opening-marks.js'),`/* Made by scripts/films/opening.mjs. For every name on the opening films: from and to in seconds, and the place of\n   the thing it belongs to, five times a second from start, as x and y in thousandths of the picture. */\nwindow.openingMarks={\n${lines.join(',\n')}\n};\n`);
 console.log(Object.keys(names).join(', '),'→ opening-marks.js');
}else{
 const {film,total,at}=await begin(name,shape,mode==='film'?1.18:1),[W,H]=sizes[shape],out=path.join(site,'assets/opening',name+'-'+shape);
 if(mode==='sheet'){
  const times=(a?a.split(',').map(Number):pace[name].map((s,i)=>sum(pace[name].slice(0,i))+s*.6)).map(at);
  await sheet(film,times,shape==='wide'?800:500,shape==='wide'?400:500,Math.min(3,times.length),name+'-'+shape);
 }else{
  const FPS=30,[large,small,square]=press[name]||press.other;fs.mkdirSync(path.dirname(out),{recursive:true});
  await shoot(film,Array.from({length:Math.round(total*FPS)},(_,i)=>at(i/FPS)),FPS,shape==='wide'?[[1920,960,large,'slow',out+'.mp4'],[1280,640,small,'slow',out+'-small.mp4']]:[[840,840,square,'slow',out+'.mp4']]);
  await picture(await film.frame(0),W,H,out,[51,74]);
 }
 console.log(name,shape,mode,pace[name].join(' + '),'=',total.toFixed(1),'s');await film.close();
}
