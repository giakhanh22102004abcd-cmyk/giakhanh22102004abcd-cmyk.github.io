/* Paints the rooms that stand out of focus behind the people, with the light of a real room (paint.c). Films and live scenes
   both show the picture that this file keeps:
     node paint.mjs clinic                     one room or several; draft: a rough one in a minute
   writes assets/live/<name>.avif and notes in surroundings.json that it is painted. After that, draw the films again. */
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {execFileSync} from 'node:child_process';import {open,sharp,site,here} from './studio.mjs';
const args=process.argv.slice(2),draft=args.includes('draft'),names=args.filter(a=>a!=='draft'),to=path.join(site,'assets/live'),list=path.join(to,'surroundings.json'),told=JSON.parse(fs.readFileSync(list,'utf8'));
const work=fs.mkdtempSync(path.join(os.tmpdir(),'paint-')),tool=path.join(work,'paint');execFileSync('cc',['-O3','-march=native','-ffast-math','-o',tool,path.join(here,'paint.c'),'-lm','-lpthread']);
// How far out of focus: the radius of a disc in degrees. How bright: as with the shutter of a camera.
const [size,ways]=draft?[700,16]:[1200,49],film=await open('rooms',320,200);
for(const {name,seed,bytes,look} of await film.surroundings()){
 if(names.length&&!names.includes(name))continue;const {soft=.20,light=.5,fov}=look,bin=path.join(work,'room.bin'),out=path.join(work,'room.ppm');fs.writeFileSync(bin,bytes);
 execFileSync(tool,[bin,out,size,ways,soft*size/fov,light,os.cpus().length].map(String),{stdio:['ignore','inherit','inherit']});
 const raw=fs.readFileSync(out),from=raw.indexOf('255\n')+4;await sharp(raw.subarray(from),{raw:{width:size,height:size,channels:3}}).avif({quality:66,effort:7,chromaSubsampling:'4:4:4'}).toFile(path.join(to,name+'.avif'));
 told[name]={room:true,seed:told[name]?.seed??seed,painted:true};console.log(name,size+' x '+size,(fs.statSync(path.join(to,name+'.avif')).size/1024).toFixed(0)+' KB');
}
await film.close();fs.writeFileSync(list,JSON.stringify(told)+'\n');fs.rmSync(work,{recursive:true});
