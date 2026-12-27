/* Sample record 0142 of the stroke film, scored by the model of the project as it runs in demo/health, together with the
   seven records that differ from it in blood pressure, smoking or cholesterol. For every one of them: the score, and
   what each reason adds or takes away, in per cent points. node health-data.mjs writes ui/health-try.json. */
import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),page=fs.readFileSync(path.join(here,'../../demo/health/index.html'),'utf8'),mark='<script type="application/json" id="data">',from=page.indexOf(mark)+mark.length,data=JSON.parse(page.slice(from,page.indexOf('</script>',from)));
const at=page.indexOf('root.StrokeModel'),box={window:{},atob:t=>Buffer.from(t,'base64').toString('binary')};vm.createContext(box);vm.runInContext(page.slice(page.lastIndexOf('<script>',at)+8,page.indexOf('</script>',at)),box);
const model=new box.window.StrokeModel.Model(data.model),record={age:65,gender:'Male',bmi:26.4,hypertension:1,high_cholesterol:'yes',diabetes:'no',heart_attack:0,coronary_disease:0,kidney_disease:0,copd:0,depression:0,smoking_status:'smokes',heavy_drinking:'Unknown',physical_activity:'Unknown',pm25:null,ozone:null,no2:null,unhealthy_days:null,temperature:null};
const other=[{hypertension:0},{smoking_status:'never smoked'},{high_cholesterol:'no'}],up=['hypertension','smoking_status','age','high_cholesterol'],down=['depression','copd','heart_attack','diabetes'],pc=v=>Math.round(v*1e4)/100;
const list=Array.from({length:8},(_,m)=>{
 const e=model.explain(Object.assign({},record,...other.filter((_,b)=>m>>b&1))),adds=up.map(n=>pc(e.parts[n])),takes=down.map(n=>-pc(e.parts[n]));
 // What is left over, with the reasons that turned round, is the last balloon.
 const w=adds.map(v=>Math.max(0,v)),rest=pc(e.base)+w.reduce((a,b)=>a+b,0)-takes.reduce((a,b)=>a+b,0)-pc(e.risk);return {score:pc(e.risk),adds:w,takes:[...takes,Math.round(rest*100)/100]}});
fs.writeFileSync(path.join(here,'ui/health-try.json'),JSON.stringify({base:pc(model.base),list}));console.log(pc(model.base),list.map(q=>JSON.stringify(q)).join('\n'));
