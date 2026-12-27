/* Looks through the films for hands and feet that are sent farther than the limb is long: such an arm is stretched
   like a rod, and the hand does not touch what it should. node reach.mjs [film ...] prints who, when and how far. */
import {open} from './studio.mjs';
const names=process.argv.slice(2),all=names.length?names:['leaf','hive','health','airway','attend','intern','pdf','video','retail','yolo'];let bad=0;
for(const name of all){
 const film=await open(name,160,100),times=Array.from({length:Math.floor(film.total*5)},(_,i)=>i/5+.02),list=await film.strains(times),runs=new Map();
 list.forEach((q,i)=>q.forEach(([who,d])=>{const r=runs.get(who)||[];const l=r.at(-1);if(l&&times[i]-l.to<.41){l.to=times[i];l.most=Math.max(l.most,d)}else r.push({from:times[i],to:times[i],most:d});runs.set(who,r)}));
 for(const [who,r] of runs)for(const q of r){bad++;console.log(name.padEnd(7),who.padEnd(16),q.from.toFixed(1)+' to '+q.to.toFixed(1)+' s',(q.most*1000).toFixed(0)+' mm')}
 await film.close();
}
console.log(bad?bad+' places':'All hands and feet arrive');
