/* Draws street scenes with known distances: node scripts/yolo/make.mjs <folder> [how many]
   Every scene becomes a JPEG and a line in truth.json: how far each person stands from the camera and where in the
   picture. scripts/yolo/measure.py then lets YOLO11 look at the pictures. */
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import {open,here} from '../films/studio.mjs';
const [,,to='street',many='60']=process.argv;fs.mkdirSync(to,{recursive:true});
const world={self:{}};vm.runInNewContext(fs.readFileSync(path.join(here,'../yolo/plan.js'),'utf8'),world);
const film=await open('street',1280,800),truth=[],list=Array.from({length:+many},(_,n)=>n),places=await film.places(list);
for(const n of list){
 fs.writeFileSync(path.join(to,n+'.jpg'),await film.frame(n));const {eye,aim,lens,people}=world.self.streetPlan(n),way=Math.atan2(aim[0]-eye[0],eye[2]-aim[2]);
 // far: metres on the ground. side: how far to the right of the camera's axis. wide: what the camera sees from left to right. Angles in degrees.
 truth.push({n,wide:360/Math.PI*Math.atan(1.6*Math.tan(lens*Math.PI/360)),people:people.map(p=>({far:p.far,side:180/Math.PI*(Math.atan2(p.x-eye[0],eye[2]-p.z)-way),foot:places[n]['foot'+p.who],top:places[n]['top'+p.who]}))});
}
fs.writeFileSync(path.join(to,'truth.json'),JSON.stringify(truth));await film.close();console.log(many,'scenes');
