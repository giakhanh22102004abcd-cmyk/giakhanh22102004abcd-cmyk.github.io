/* What stands out of focus behind the scenes, for the live scenes of the site. The film builds it, this file keeps it:
     node surroundings.mjs [film ...]          for example: node surroundings.mjs yolo
   writes assets/live/<name>.avif and, in surroundings.json, where the random numbers stand after it was drawn. Run it
   again whenever a room, the clinic or the street has changed, or anything that a film builds before them. */
import fs from 'node:fs';import path from 'node:path';import {open,sharp,site} from './studio.mjs';
const all=['attend','pdf','video','retail','health','yolo'],names=process.argv.slice(2).length?process.argv.slice(2):all,to=path.join(site,'assets/live'),list=path.join(to,'surroundings.json');
fs.mkdirSync(to,{recursive:true});const told=fs.existsSync(list)?JSON.parse(fs.readFileSync(list,'utf8')):{};
for(const name of names){
 const film=await open(name,1280,800);
 for(const {name:file,room,seed,bytes} of await film.surroundings()){
  await sharp(bytes).avif({quality:72,effort:7,chromaSubsampling:'4:4:4'}).toFile(path.join(to,file+'.avif'));told[file]={room,seed};
  const {width,height}=await sharp(bytes).metadata();console.log(file,width+' x '+height,(fs.statSync(path.join(to,file+'.avif')).size/1024).toFixed(0)+' KB',seed);
 }
 await film.close();
}
fs.writeFileSync(list,JSON.stringify(told)+'\n');
