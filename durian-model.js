// Stylized durian for inspection. Seeded surface colours are illustrative, not predictions.
window.buildDurianModel = function (T) {
 'use strict';
 const group=new T.Group(), fruit=new T.Group(), V=T.Vector3;
 group.add(fruit);
 fruit.position.y=-.16;
 fruit.rotation.z=-.105;
 const {PI,sin,cos,min,max}=Math, tau=2*PI;
 let seed=683;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const positions=[],colors=[],C=hex=>new T.Color(hex);
 const triangle=(p,q,r,a,b,c)=>{
   positions.push(...p.toArray(),...q.toArray(),...r.toArray());
   colors.push(...a.toArray(),...b.toArray(),...c.toArray());
 };
 const point=(u,v,grow=0)=>{
   const t=v*PI,rad=sin(t)**.92*(.846+.052*cos(t)+.035*sin(5*u+.4*sin(t*3))+.012*sin(u*8+t*2));
   return new V(rad*sin(u)+.037*sin(t*4),1.045*cos(t),rad*cos(u)).addScaledVector(new V(sin(u)*sin(t),cos(t),cos(u)*sin(t)),grow);
 };
 const stain=(u,v)=>{
   const d=Math.hypot(Math.atan2(sin(u),cos(u))/.53,(v-.46)/.14);
   return min(1,max(0,(1.04-d+.10*sin(19*u+v*17)+.07*cos(v*65-u*3))*6));
 };
 // Each spine shares a rim with its neighbours. Five long ridges follow the husk.
 const n=37,m=20,ring=[];
 for(let j=0;j<=m;j++){
   const row=[];
   for(let i=0;i<n;i++){
     const u=tau*(i+.51*(j%2)+.46*(random()-.5))/n;
     const v=j===0||j===m?j/m:(j+.5*(random()-.5))/m;
     row.push(point(u,v));
   }
   ring.push(row);
 }
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){
   const u=(i+.755)*tau/n,v=(j+.5)/m,c=(i+1)%n;
   const corners=[ring[j][i],ring[j+1][i],ring[j+1][c],ring[j][c]];
   const disease=stain(u,v);
   const h=(.103+.085*random())*(.26+.74*sin(v*PI))*(1-.5*disease);
   const tip=point(u+.061*(random()-.5),v+.022*(random()-.5),h);
   tip.y-=.041*sin(v*PI);
   const rim=corners.map(a=>a.clone().lerp(tip,.27+random()*.15));
   const base=C(0x274921).lerp(C(0x663522),disease);
   const mid=C(0x427322).lerp(C(0x91a331),random()*.83).lerp(C(0x73351d),disease);
   const end=C(0xd6d965).lerp(C(0xcf913c),random()*.43).lerp(C(0x3b1d0d),disease);
   for(let k=0;k<4;k++){
     const next=(k+1)%4,a=corners[k],b=corners[next],d=rim[k],e=rim[next];
     const side=mid.clone().multiplyScalar(.64+random()*.52);
     triangle(a,b,e,base,base,side);triangle(a,e,d,base,side,side);triangle(d,e,tip,side,side,end);
   }
 }
 function mesh(){
   const geo=new T.PlaneGeometry(),Attr=geo.attributes.position.constructor;
   geo.setIndex(null);geo.deleteAttribute('uv');
   geo.setAttribute('position',new Attr(positions,3));geo.setAttribute('color',new Attr(colors,3));
   geo.computeVertexNormals();
   fruit.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.79,side:T.DoubleSide})));
 }
 function tube(pts,r,col){
   const path=new T.CatmullRomCurve3(pts);
   fruit.add(new T.Mesh(new T.TubeGeometry(path,12,r,9,false),new T.MeshStandardMaterial({color:col,roughness:.9})));
 }
 tube([new V(0,.98,0),new V(-.026,1.19,0),new V(.094,1.51,0)],.075,0x976332);
 const cut=new T.Mesh(new T.CylinderGeometry(.084,.087,.04,10),new T.MeshStandardMaterial({color:0xce9a4d}));
 cut.position.set(.094,1.51,0);cut.rotation.z=-.35;fruit.add(cut);
 // A gently drooping blade with a central rib and swept secondary veins.
 for(const dir of [-1,1]){
   function blade(t,f){
     const w=.22*Math.pow(sin(PI*t),.81),offset=w*f;
     return new V(dir*(.04+1.27*t),1.30+.15*sin(t*PI)-(.59+.16*dir)*t*t+offset,.08+.245*dir*t+.16*sin(PI*t)-Math.abs(offset)*.58);
   }
   tube([new V(.015,1.25,0),blade(.11,0),blade(.35,0)],.015,0x92a34b);
   for(let j=0;j<32;j++){
     const t=j/32,u=(j+1)/32;
     for(const side of [-1,1]){
       const a=blade(t,0),b=blade(t,side),c=blade(u,side),d=blade(u,0);
       const shade=C(side>0?0x42814a:0x296931).multiplyScalar(.96+.09*cos(j*PI));
       const edge=C(0x173e20);
       triangle(a,b,c,shade,edge,edge);triangle(a,c,d,shade,edge,shade);
       if(j%3===0&&j>2&&j<27)tube([blade(t,0),blade(t+.05,side*.34),blade(t+.105,side*.83)],.0027,0x76a64a);
     }
   }
   tube(Array.from({length:10},(_,i)=>blade(i/9,0)),.0065,0xa4bc5b);
 }
 mesh();
 const tint=new T.MeshBasicMaterial({color:0x72ffcf});
 for(const x of [-1,1])for(const y of [-1,1]){
   const bracket=new T.Group();bracket.position.set(.49*x,.13+.47*y,1.04);
   const horiz=new T.Mesh(new T.BoxGeometry(.155,.019,.018),tint);
   const vert=new T.Mesh(new T.BoxGeometry(.019,.155,.018),tint);
   horiz.position.x=-.068*x;vert.position.y=-.068*y;
   bracket.add(horiz,vert);fruit.add(bracket);
 }
 return {group,tick(){}};
};
