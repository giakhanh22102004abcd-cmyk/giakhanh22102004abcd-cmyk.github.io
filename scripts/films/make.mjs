/* Draws the project films of the site.

   npm install                          once, in this folder. ffmpeg has to be installed as well.
   node make.mjs leaf sheet 1,3,5.5     a contact sheet of single moments, saved as leaf-sheet.jpg
   node make.mjs leaf film 18.6         the whole film and its poster at second 18.6, saved in assets/film

   Every film is a file with the same shape: steps, a camera path and a build function that returns
   what happens at second t. A frame depends on t alone, so it can be drawn again exactly. */
import fs from 'node:fs';import path from 'node:path';import {open,sheet,shoot,picture,site} from './studio.mjs';
const [,,name,mode='sheet',a='']=process.argv,FPS=24,film=await open(name,1600,1000),{steps}=film.info,{total}=film;
if(mode==='sheet'){
 const times=a?a.split(',').map(Number):steps.map((s,i)=>steps.slice(0,i).reduce((x,y)=>x+y,0)+s*.6);
 await sheet(film,times,640,400,Math.min(3,times.length),name);
}else{
 // Two sizes: 960 pixels wide for most screens, 1280 for large sharp ones.
 const out=path.join(site,'assets/film',name);fs.mkdirSync(path.dirname(out),{recursive:true});
 await shoot(film,Array.from({length:Math.round(total*FPS)},(_,i)=>i/FPS),FPS,[[960,600,30,'slower',out+'.mp4'],[1280,800,31,'slower',out+'-hd.mp4']]);
 await picture(await film.frame(Number(a)||total*.7),960,600,out,[58,80]);
}
console.log(name,mode,steps.map(s=>+s.toFixed(1)).join(' + '),'=',total.toFixed(1),'s');await film.close();
