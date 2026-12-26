/* Draws the pictures of the list of projects: the thing that a project is about, alone on a plain ground.

   node plates.mjs               all ten, saved in assets/works
   node plates.mjs leaf hive     only these

   Every film names what its plate shows in self.show. The rest of the scene is left out. */
import fs from 'node:fs';import path from 'node:path';import {open,picture,site} from './studio.mjs';
// The second of the film, the room around the thing (more than 1 leaves more), and the point of the
// picture, from 0 to 1, where the middle of the scene stands.
const plates={
 leaf:[14.9,1.02],hive:[2.6,.98],health:[18.72,1.1],airway:[8.5,1.09,.5,.556],
 attend:[14.55,.94,.555],intern:[15,1.2,.5,.52],pdf:[17.9,1,.5,.54],video:[14.8,.97,.5,.48],
 retail:[14.8,1.24,.5,.52],yolo:[11.3,.95]
};
const large=['leaf','hive','health','airway'],to=path.join(site,'assets/works');fs.mkdirSync(to,{recursive:true});
for(const name of process.argv.length>2?process.argv.slice(2):Object.keys(plates)){
 const [second,zoom,cx=.5,cy=.5]=plates[name],film=await open(name,1600,1000,{cx,cy,zoom},true),[w,h]=large.includes(name)?[1400,875]:[760,475];
 await picture(await film.frame(second),w,h,path.join(to,name),[large.includes(name)?56:58,82]);await film.close();console.log(name);
}
