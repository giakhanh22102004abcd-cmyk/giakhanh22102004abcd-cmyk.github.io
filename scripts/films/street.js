/* A street with people at known distances. scripts/yolo/make.mjs draws many of these scenes to measure how well
   the size of a person in the picture tells who is near and who is far. Not part of any film. The street and
   the walkers are those of yolo.js; only its cars are left out, because people stand where they would be. */
importScripts('/scripts/films/kit.js','/scripts/films/crossing.js','/scripts/yolo/plan.js');
self.film={
 name:'street',tone:'slate',steps:[1e6],reach:9.5,exposure:1.06,light:{sun:3.3,sky:1.25,fill:1.0,rim:2.0,warm:0xffdcae,above:0xdfe8f2,below:0x5b5650},
 camera(t){const p=streetPlan(Math.round(t)),[x,y,z]=p.eye.map((v,i)=>v-p.aim[i]),far=Math.hypot(x,y,z);return{at:p.aim,far,tilt:Math.asin(y/far),turn:Math.atan2(x,z),lens:p.lens}},
 async build(scene){
  await crossing(scene,{cars:false});
  const bag=colour=>{const g=new T.Group(),m=clay(colour,{roughness:.8});put(rbox(.46,.60,.22,.08),m,0,.45,-.27,g);put(rbox(.32,.24,.09,.04),m,0,.32,-.40,g);for(const s of [-1,1])tubeOf([v3(s*.16,.78,-.21),v3(s*.185,.882,-.05),v3(s*.19,.838,.125),v3(s*.19,.70,.196),v3(s*.195,.54,.212),v3(s*.225,.38,.180),v3(s*.335,.27,.02),v3(s*.24,.22,-.20)],.024,m,g);return g};
  const all=[];for(const [who,colour] of [['producer',0x24323f],['helper'],['runner',0x7a3f2f],['cardigan'],['courier',0x2f4f3f],['intern'],['blue']]){const m=await man({who});if(colour)m.torso.add(bag(colour));scene.add(m.root);all.push(m)}
  // The road ends at a kerb; behind it the pavement lies fifteen centimetres higher.
  const height=z=>z<STREET.kerb[1]||z>STREET.kerb[0]?.15:0;
  self.anchors={};all.forEach((m,k)=>{self.anchors['foot'+k]=p=>p.copy(m.root.position);self.anchors['top'+k]=p=>p.copy(m.root.position).add(v3(0,m.height,0))});
  return t=>{const plan=streetPlan(Math.round(t));all.forEach((m,k)=>{const p=plan.people.find(q=>q.who===k);m.root.visible=!!p;if(!p)return;m.root.position.set(p.x,height(p.z),p.z);m.root.rotation.y=p.turn;m.pose(m.walk(p.step))})};
 }
};
