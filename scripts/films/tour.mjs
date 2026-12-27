// The overview film: the ten project films in about a minute.
//   node tour.mjs [folder of the films] [output folder]    for example: node tour.mjs ../../assets/film ../../assets/film
// It takes <name>-master.mp4 when there is one, otherwise <name>-hd.mp4, and writes tour-master.mp4, tour.mp4 and tour-hd.mp4.
// It opens with all ten at once, then gives every project two short scenes: the AI at work and the person it helps.
import {spawnSync} from 'node:child_process';import fs from 'node:fs';
const from=process.argv[2]||'out',to=process.argv[3]||'out',rate=24,wide=1280,high=800;
const master=name=>['master','hd'].map(kind=>`${from}/${name}-${kind}.mp4`).find(f=>fs.existsSync(f));
// name, [start, end] of the first scene, [start, end] of the second, and the second shown in the opening
const shots=[
 ['leaf',[11.4,14.4],[16.2,19.4],17.2],['hive',[1.7,4.7],[16.0,19.1],12.2],['health',[12,14.8],[22.0,25.1],22.0],['airway',[6.3,9.3],[21.0,24.1],6.3],
 ['attend',[12,15],[19.1,22.1],12.3],['intern',[11.7,14.7],[21.9,24.9],12.5],['pdf',[13.6,16.6],[22.6,25.7],13.7],['video',[12.1,15.1],[18.2,21.2],15.25],
 ['retail',[11.8,14.8],[21.7,24.8],12],['yolo',[6.4,9.4],[15.6,18.6],16.6]];
const lead=3.2,soft=.3,inner=.25;
const inputs=[],graph=[];
const input=(name,at,long)=>{inputs.push('-ss',at.toFixed(3),'-t',long.toFixed(3),'-i',master(name));return inputs.filter(x=>x==='-i').length-1};
const same=`fps=${rate},format=yuv420p,settb=AVTB,setpts=PTS-STARTPTS`;
// The opening: rows of three, four and three films with a thin dark line between them.
const rows=[['leaf','hive','health'],['airway','attend','intern','pdf'],['video','retail','yolo']],gap=6;
const heights=[263,262,263];let y=0;const places=[],cells=[];
rows.forEach((row,r)=>{let x=0;row.forEach((name,c)=>{const w=Math.round((wide-gap*(row.length-1))/row.length/2)*2,h=heights[r]-heights[r]%2,last=c===row.length-1,cw=last?wide-x:w;
 const n=input(name,shots.find(s=>s[0]===name)[3],lead+.1),W=cw-cw%2;
 graph.push(`[${n}:v]scale=${W}:${h}:force_original_aspect_ratio=increase:flags=lanczos,crop=${W}:${h},${same}[c${n}]`);cells.push(`[c${n}]`);places.push(`${x}_${y}`);x+=W+gap});y+=heights[r]-heights[r]%2+gap+(r===0?2:2)});
graph.push(`${cells.join('')}xstack=inputs=${cells.length}:layout=${places.join('|')}:fill=0x07141d,scale=${wide}:${high},setsar=1,${same}[open]`);
// The scenes, joined by short dissolves.
let last='open',long=lead;const seconds=[];
const join=(next,d,by)=>{const out='j'+graph.length;graph.push(`[${last}][${next}]xfade=transition=fade:duration=${by}:offset=${(long-by).toFixed(3)}[${out}]`);last=out;long+=d-by};
for(const [name,a,b] of shots){
 const began=long-soft/2;
 for(const [i,[s,e]] of [a,b].entries()){const n=input(name,s,e-s+.05);graph.push(`[${n}:v]scale=${wide}:${high}:flags=lanczos,setsar=1,${same}[s${n}]`);join('s'+n,e-s,i?inner:soft)}
 seconds.push(began);
}
// The end dissolves into the opening, so that the film can repeat.
const again=input('leaf',0,.1);graph.push(`[${again}:v]nullsink`);
graph.push(`[${last}]trim=duration=${(long-.05).toFixed(3)},${same}[out]`);
const steps=seconds.map((s,i)=>+((i<seconds.length-1?seconds[i+1]:long-.05)-s).toFixed(2));
console.log('lead',seconds[0].toFixed(2),'steps',JSON.stringify(steps),'total',(long-.05).toFixed(2));
if(process.argv[4]!=='plan'){
 const r=spawnSync('ffmpeg',['-y','-loglevel','error',...inputs,'-filter_complex',graph.join(';'),'-map','[out]','-r',String(rate),'-c:v','libx264','-preset','medium','-crf','14','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-an',`${to}/tour-master.mp4`],{stdio:'inherit'});
 if(r.status)process.exit(r.status);
 for(const [size,crf,end] of [['960:600',30,''],['1280:800',31,'-hd']]){
  const small=spawnSync('ffmpeg',['-y','-loglevel','error','-i',`${to}/tour-master.mp4`,'-vf',`scale=${size}:flags=lanczos`,'-c:v','libx264','-preset','slower','-crf',String(crf),'-pix_fmt','yuv420p','-profile:v','high','-g','120','-x264-params','aq-mode=3:aq-strength=0.8','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-movflags','+faststart','-an',`${to}/tour${end}.mp4`],{stdio:'inherit'});
  if(small.status)process.exit(small.status);
  console.log(`tour${end}.mp4`,fs.statSync(`${to}/tour${end}.mp4`).size);
 }
}
