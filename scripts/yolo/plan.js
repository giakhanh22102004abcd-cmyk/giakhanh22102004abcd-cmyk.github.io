/* Street scenes for testing: where the camera and the people stand in scene n. The numbers follow from n alone,
   so the drawing (scripts/films/street.js) and the measuring (scripts/yolo/make.mjs) know the same distances. */
self.streetPlan=n=>{
 let seed=(n+1)*2654435761>>>0;const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},between=(a,b)=>a+(b-a)*rnd();
 const eye=[between(-1.4,1.4),between(1.25,3.1),5.2],lens=between(36,54),aim=[eye[0]+between(-1,1),between(.7,1.15),-1.6],dx=aim[0]-eye[0],dz=aim[2]-eye[2],way=Math.atan2(dx,-dz),half=Math.atan(Math.tan(lens*Math.PI/360)*1.6);
 const order=[0,1,2,3,4,5,6].map(k=>[rnd(),k]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]),many=3+Math.floor(rnd()*5),people=[];
 for(const who of order){if(people.length===many)break;
  for(let tries=0;tries<60;tries++){
   const far=Math.exp(between(Math.log(2.6),Math.log(15))),a=way+between(-.84,.84)*half,x=eye[0]+far*Math.sin(a),z=eye[2]-far*Math.cos(a);
   if(people.some(p=>Math.hypot(p.x-x,p.z-z)<.85))continue;
   people.push({who,x,z,far,turn:Math.floor(rnd()*4)*Math.PI/2+between(-.5,.5),step:rnd()*3});break}}
 return{eye,aim,lens,people};
};
