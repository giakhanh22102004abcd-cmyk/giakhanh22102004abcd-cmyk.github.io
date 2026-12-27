/* A pedestrian crossing in a Vietnamese street, late in the afternoon, for yolo.js. What stands near the people is
   modelled in full: the road with its wear, the kerb stones, the paving, the trees, the light for people on foot.
   The rest of the street, with its narrow houses, trees and traffic to both sides, is a model as well. It is drawn
   once all the way round from the middle of the crossing, put out of focus the way a lens does it, and shown on
   the fronts of the houses, so that they stay in place while the view moves. Units: metres. The road runs along x,
   people cross it along z. */
const STREET={kerb:[4.6,-9.5],middle:-2.45,front:[13,-14.5],end:34,eye:1.6,up:.9,down:.1};

/* Leaves: small folded blades round the ends of the branches, with a dark core that keeps the light out. */
const LEAF=(()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([0,-.5,0,.21,-.02,.07,0,.5,-.03,-.21,-.02,.07]),3));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();return g})();
function crown(parent,centres,{leaves=2400,size=.17,tints=[0x4b6f2d,0x618338,0x3b5b27,0x7d9546],core=0x2f4a22}={}){
 const m=new T.InstancedMesh(LEAF,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.6,emissive:0x2b3d10,emissiveIntensity:.30}),leaves),M=new T.Matrix4(),q=new T.Quaternion(),spin=new T.Quaternion(),n=v3(),p=v3(),tone=new T.Color(),front=v3(0,0,1);
 for(let i=0;i<leaves;i++){
  const [x,y,z,r]=centres[i%centres.length],a=2*PI*random(),h=2*random()-1,s=sqrt(1-h*h),d=r*(.50+.58*random()**.55);n.set(s*cos(a),h,s*sin(a));p.set(x+n.x*d*1.12,y+n.y*d*.80,z+n.z*d*1.12);
  n.y+=.55;n.x+=1.1*(random()-.5);n.z+=1.1*(random()-.5);n.normalize();q.setFromUnitVectors(front,n).multiply(spin.setFromAxisAngle(front,2*PI*random()));const k=size*(.7+.7*random());m.setMatrixAt(i,M.compose(p,q,v3(k,k,k)));
  m.setColorAt(i,tone.setHex(tints[floor(random()*tints.length)]).multiplyScalar(.62+.34*(h+1)/2+.22*random()));
 }
 m.castShadow=m.receiveShadow=true;m.frustumCulled=false;parent.add(m);const dark=new T.InstancedMesh(new T.IcosahedronGeometry(.56,2),clay(core,{roughness:1,emissive:0x14210a}),centres.length);q.identity();centres.forEach(([x,y,z,r],i)=>dark.setMatrixAt(i,M.compose(p.set(x,y,z),q,v3(1.12*r,.78*r,1.12*r))));dark.castShadow=dark.receiveShadow=true;dark.frustumCulled=false;parent.add(dark);
}
let rind;const barkOf=()=>rind||=grain(['#6b5846','#453629','#8d7862','#382c22'],{w:512,h:256,lines:420});
function streetTree(parent,x,z,{high=5.2,leaves=2400,size=.17,clumps=8,far=false}={}){
 const g=group(parent),bark=new T.MeshStandardMaterial({map:barkOf(),bumpMap:barkOf(),bumpScale:2,roughness:.95}),lean=.16*(random()-.5),fork=v3(lean,high*.44,.1*(random()-.5));g.position.set(x,0,z);g.rotation.y=2*PI*random();
 tubeOf([v3(0,0,0),v3(lean*.3,high*.2,.02),fork],.0165*high,bark,g);put(new T.CylinderGeometry(.018*high,.03*high,.3,14),bark,0,.13,0,g);
 const centres=[];for(let i=0;i<clumps;i++){const a=i*2.4+.5*random(),r=(i<clumps-2?.19+.09*random():.05)*high,y=high*(i<clumps-2?.62+.17*random():.88),c=v3(r*cos(a),y,r*sin(a));centres.push([c.x,c.y,c.z,high*(.135+.04*random())]);if(!far)tubeOf([fork,fork.clone().lerp(c,.55).add(v3(0,-.08,0)),c],.034,bark,g)}
 crown(g,centres,{leaves,size});return g;
}

/* The front of a narrow house: plaster that the rain has marked, windows with the sky in them, a shop below. */
function houseFront(w,h,wall,k){
 const P=36,map=sheet(round(w*P),round(h*P),(x,W,H)=>{
  const at=(a,b,c,d,f)=>{x.fillStyle=f;x.fillRect(a*P,H-(b+d)*P,c*P,d*P)};x.fillStyle=wall;x.fillRect(0,0,W,H);
  for(let i=0;i<70;i++){const l=W*random(),t=H*random()*.8,n=H*(.05+.25*random()),g=x.createLinearGradient(0,t,0,t+n);g.addColorStop(0,`rgba(52,46,38,${.04+.10*random()})`);g.addColorStop(1,'rgba(52,46,38,0)');x.fillStyle=g;x.fillRect(l,t,2+12*random(),n)}
  const floors=round((h-4)/3.3),n=w>4.7?3:2;
  for(let f=0;f<floors;f++)for(let i=0;i<n;i++){
   const b=4.25+f*3.3,c=w/n*(i+.5),tall=(i+f+k)%3===0,a=tall?.95:1.15,d=tall?2.35:1.45,y=tall?b-.30:b+.35;at(c-a/2-.09,y-.09,a+.18,d+.18,['#e9e4d8','#6b4a33','#3b4a4c'][k%3]);
   const g=x.createLinearGradient(0,H-(y+d)*P,0,H-y*P);if(random()<.10){g.addColorStop(0,'#ffe9b8');g.addColorStop(1,'#e7a95a')}else{g.addColorStop(0,'#a9bfcd');g.addColorStop(.35,'#5d717d');g.addColorStop(1,'#1d272d')}x.fillStyle=g;x.fillRect((c-a/2)*P,H-(y+d)*P,a*P,d*P);
   at(c-.03,y,.06,d,['#e9e4d8','#6b4a33','#3b4a4c'][k%3]);if(random()<.3)at(c-a/2,y,a*(.3+.3*random()),d,'rgba(226,214,190,.55)');at(c-a/2,y+d-.12,a,.12,'rgba(10,14,16,.55)');
  }
  // The shop: a deep dark room, goods in it, lamps, a board above the door.
  if(random()<.12){at(.25,.05,w-.5,2.95,'#7d8488');for(let i=0;i<20;i++)at(.25,.1+i*.145,w-.5,.03,'rgba(20,24,26,.45)')}
  else{const g=x.createLinearGradient(0,H-3*P,0,H);g.addColorStop(0,'#8d7354');g.addColorStop(.5,'#5d4d3c');g.addColorStop(1,'#3a332c');x.fillStyle=g;x.fillRect(.25*P,H-3*P,(w-.5)*P,3*P);
   // What is sold there: goods on shelves, a room with tables, flowers, clothes on rails, or screens.
   const kind=k%8,dot=(a,b,r,f)=>{x.fillStyle=f;x.beginPath();x.arc(a*P,H-b*P,r*P,0,2*PI);x.fill()};
   if(kind===0||kind===3)for(let q=0;q<5;q++){const y=.22+q*.50;at(.35,y-.05,w-.7,.05,'#d8c7a4');let a=.4;while(a<w-.62){const n=.10+.20*random(),t=.16+.24*random();x.globalAlpha=.55+.35*random();if(random()<.86)at(a,y,n,t,['#c9b79a','#94493d','#55788a','#c39546','#6f8a5c','#dcdcd4','#7d6f86','#b9a184','#e4d9c0'][floor(9*random())]);a+=n+.02}x.globalAlpha=1}
   else if(kind===5)for(let i=0;i<150;i++)dot(.4+(w-.8)*random(),.25+1.5*random()**1.4,.05+.09*random(),['#d8455a','#e9a93a','#f1ead9','#c25a9a','#5f8a45','#4c7538','#e8743b'][floor(7*random())]);
   else if(kind===6)for(const y of [1.35,2.55])for(let i=.4;i<w-.5;i+=.10+.05*random())at(i,y-1.0,.09,.95,['#8a3f38','#d9d2c2','#3f5f78','#b98f4a','#2f3a40','#6f7f5a'][floor(6*random())]);
   else if(kind===7)for(let r=0;r<3;r++)for(let i=.45;i<w-1;i+=.95){at(i,.45+r*.75,.82,.54,'#14181b');at(i+.05,.50+r*.75,.72,.44,['#4f86a8','#7fb0c4','#365f86','#9cc2c9'][floor(4*random())])}
   else{at(.3,.9,w-.6,1.7,'rgba(214,170,110,.35)');at(.5,.05,(w-1)*.55,1.02,'#5a3f2a');at(.5,1.02,(w-1)*.55,.07,'#c9a878');for(let i=0;i<4;i++){const a=.6+(w-1.6)*random();at(a,.05,.55,.62,['#2f3b40','#7a4b30','#39543f'][i%3]);at(a+.1,.66,.35,.05,'#d9c39c')}for(let i=0;i<7;i++)at(.55+i*(w-1.3)/7,1.75+.2*random(),.10+.16*random(),.30+.2*random(),['#e6dcc4','#8a4a34','#4f6a52'][i%3])}
   for(let i=0;i<5;i++)at(.5+(w-1.1)*random(),2.3+.35*random(),.18,.11,'#fff4d6')}
  at(.12,3.08,w-.24,.72,['#8e2f28','#254b70','#2d5f47','#c79a34','#ddd8cc','#5a2f4a'][k%6]);x.fillStyle=k%6===3||k%6===4?'#5a2a22':'#f2ecdd';x.font=`700 ${.50*P}px "DejaVu Sans",sans-serif`;x.textAlign='center';x.fillText(['TẠP HÓA','CÀ PHÊ','BÁNH MÌ','NHÀ SÁCH','PHỞ BÒ','HOA TƯƠI','MAY ĐO','ĐIỆN TỬ'][k%8],W/2,H-3.26*P,(w-.6)*P);
  for(let i=0;i<W*H/900;i++){x.fillStyle=random()<.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.06)';x.fillRect(W*random(),H*random(),2,2)}
 });return map;
}
function townHouse(parent,x,z,w,h,k,back){
 const g=group(parent),walls=['#d8c59a','#e4dfd2','#c5a488','#b9c2bd','#d9b783','#cfd2cc','#b98d74','#c9cfae'],wall=walls[k%8],plaster=clay(wall,{roughness:.95});g.position.set(x,0,z);if(back)g.rotation.y=PI;
 const side2=new T.MeshStandardMaterial({map:houseFront(w,h,wall,k),roughness:.85});put(new T.BoxGeometry(w-.04,h,8),[plaster,plaster,plaster,plaster,side2,plaster],0,h/2,-4,g);put(new T.BoxGeometry(w,.32,.5),plaster,0,h-.05,.05,g);
 const bars=[],floors=round((h-4)/3.3),railing=clay([0x2a3236,0xe6e2d8,0x55402f][k%3],{roughness:.6});
 for(let f=0;f<floors;f++)if((f+k)%4!==3){const y=3.92+f*3.3;put(new T.BoxGeometry(w-.3,.13,1.0),plaster,0,y,.5,g);put(new T.BoxGeometry(w-.3,.05,.05),railing,0,y+.98,.97,g);for(let i=0;i<w*3.4;i++)bars.push([-w/2+.2+i*.29,y+.5,.97,.035,.95,.035,railing.color]);
  if(random()<.55){const c=[[(random()-.5)*(w-1.6),y+.78,.75,.42],[(random()-.5)*(w-1.6),y+.62,.8,.30]];crown(g,c,{leaves:70,size:.24})}}
 if(bars.length)boxes(bars,g,{r:.01}).castShadow=false;
 if(k%4!==1){const a=put(new T.BoxGeometry(w-.3,.05,1.5),clay([0x8e3a30,0x3f6a5a,0xb9b2a2,0x3d5672][k%4],{roughness:.8}),0,2.98,.78,g);a.rotation.x=.24}
 if(k%3===0){const t=put(new T.CylinderGeometry(.55,.55,1.3,18),metal(0xb9bec2,{roughness:.3}),.6,h+.85,-2.2,g);t.rotation.z=PI/2}
}
/* A car: the body and the cabin are drawn from the side and drawn in towards the roof. */
let gloom;const underCar=()=>gloom||=sheet(256,128,(x,w,h)=>{x.filter='blur(9px)';x.fillStyle='rgba(14,16,20,.82)';x.beginPath();x.roundRect(26,24,w-52,h-48,18);x.fill();x.filter='none'});
function carAt(parent,x,z,turn,colour,lamps=1){
 const g=group(parent),paint=clay(colour,{roughness:.28,metalness:.3}),pane=clay(0x2c3940,{roughness:.05,metalness:.65}),tyre=clay(0x141517,{roughness:.9}),dark=clay(0x0f1214,{roughness:.6}),rim=metal(0xb9bec2,{roughness:.3,metalness:.85});g.position.set(x,0,z);g.rotation.y=turn;
 const shape=(...p)=>new T.Shape(new T.SplineCurve(p.map(([a,b])=>new T.Vector2(a,b))).getPoints(90)),side2=(s,w,bend)=>{const e=new T.ExtrudeGeometry(s,{depth:w-.16,bevelEnabled:true,bevelSize:.05,bevelThickness:.08,bevelSegments:5});e.translate(0,0,-(w-.16)/2);const q=e.attributes.position;for(let i=0;i<q.count;i++)q.setZ(i,q.getZ(i)*bend(q.getY(i),q.getX(i)));e.computeVertexNormals();return e};
 const low=shape([-2.12,.34],[-1.2,.26],[0,.26],[1.3,.26],[2.10,.34],[2.20,.58],[2.02,.76],[1.10,.90],[0,.93],[-1.5,.96],[-2.08,.90],[-2.20,.62],[-2.12,.34]),top=shape([-1.86,.90],[-1.45,1.16],[-.88,1.40],[-.15,1.45],[.42,1.36],[1.24,.88],[0,.86],[-1.86,.90]);
 put(side2(low,1.78,(y,a)=>1-.10*S(1.5,2.3,abs(a))-.07*S(.7,.95,y)),paint,0,0,0,g);put(side2(top,1.60,y=>1-.20*S(.95,1.5,y)),pane,0,0,0,g);
 const roof=shape([-1.02,1.40],[-.80,1.455],[-.15,1.485],[.36,1.41],[.40,1.38],[-.15,1.45],[-.88,1.40],[-1.02,1.40]);put(side2(roof,1.36,()=>1),paint,0,0,0,g);
 for(const s of [-1,1]){tubeOf([v3(1.20,.90,s*.74),v3(.80,1.16,s*.70),v3(.38,1.40,s*.63)],.030,paint,g);tubeOf([v3(-.28,.92,s*.775),v3(-.27,1.18,s*.72),v3(-.24,1.43,s*.645)],.026,dark,g);tubeOf([v3(-1.72,.95,s*.74),v3(-1.36,1.20,s*.69),v3(-.94,1.41,s*.62)],.055,paint,g);put(rbox(.10,.12,.20,.03),paint,.86,1.0,s*.93,g);
  const front=put(rbox(.09,.12,.40,.035),lit(0xfff1d0,1.35*lamps),2.175,.665,s*.585,g),rear=put(rbox(.09,.14,.38,.035),lit(0xb3261a,1.0),-2.18,.74,s*.585,g);front.rotation.y=s*-.16;rear.rotation.y=s*.16;
  for(const a of [-1.36,1.34]){const arch=put(new T.CylinderGeometry(.385,.385,.05,36),dark,a,.33,s*.868,g),t=put(new T.CylinderGeometry(.325,.325,.20,36),tyre,a,.325,s*.80,g),d=put(new T.CylinderGeometry(.205,.205,.02,30),rim,a,.325,s*.905,g);for(const q of [arch,t,d])q.rotation.x=PI/2;for(let i=0;i<5;i++){const h=put(new T.CylinderGeometry(.042,.042,.024,12),dark,a+.125*cos(i*1.257),.325+.125*sin(i*1.257),s*.907,g);h.rotation.x=PI/2}}}
 put(rbox(.06,.17,1.05,.03),dark,2.185,.46,0,g);put(rbox(.02,.11,.42,.01),clay(0xf2f2ee,{roughness:.5}),2.225,.45,0,g);
 const under=put(new T.PlaneGeometry(5.3,2.7),new T.MeshBasicMaterial({map:underCar(),transparent:true,depthWrite:false}),0,.0085,0,g);under.rotation.x=-PI/2;return g;
}

/* The street all the way round, seen from the middle of the crossing. */
async function streetAround({parts=24,size=orbit?2040:4080,soft=.30}={}){
 const s=new T.Scene(),haze=0xe9e2d2,{front:[near,far],eye:at,up,down}=STREET;s.background=sheet(8,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#7ea6cc');g.addColorStop(.42,'#c3d2da');g.addColorStop(.56,'#ebe3d2');g.addColorStop(1,'#ebe3d2');x.fillStyle=g;x.fillRect(0,0,w,h)});
 s.fog=new T.Fog(haze,26,150);const l=new T.DirectionalLight(0xffdcab,3.9);l.position.set(-62,52,36);l.castShadow=true;l.shadow.mapSize.setScalar(2048);Object.assign(l.shadow.camera,{left:-75,right:75,top:45,bottom:-45,near:1,far:200});l.shadow.bias=-.0006;l.shadow.normalBias=.06;s.add(l,new T.HemisphereLight(0xcfdcea,0x8a7c66,2.1));
 const ground=(w,d,color,z)=>{const m=put(new T.PlaneGeometry(w,d),clay(color,{roughness:.95}),0,0,z,s);m.rotation.x=-PI/2;return m};ground(400,14.1,0x74757a,STREET.middle);ground(400,8.6,0xb3aa9b,8.9);ground(400,5.2,0xb3aa9b,-12.1);
 let k=0;for(const [z,back] of [[far,false],[near,true]])for(let x=-92;x<92;k++){const w=4+1.6*random(),h=4+3.3*(1+floor(random()*3))-.4;townHouse(s,x+w/2,z,w,h,(k*5+floor(random()*3))%24,back);x+=w}
 for(let i=0;i<11;i++)for(const q of [-1,1]){const x=q*(17+i*7.5+2*random());streetTree(s,x,-10.9,{high:5.6+random(),leaves:900,size:.30,far:true});streetTree(s,x+3,6.1,{high:5.6+random(),leaves:900,size:.30,far:true})}
 // Right-hand traffic: what goes to +x keeps to +z. The first ones wait at the line, so their lamps face the crossing.
 const paints=[0xdfe1e2,0x23292e,0x8f1f1b,0x3d5a78,0xb9bdc0,0x6b7074];for(let i=0;i<7;i++){carAt(s,-36-i*9,-.6+(i%2)*3.2,0,paints[i%6]);carAt(s,36+i*9,-4.3-(i%2)*3.2,PI,paints[(i+3)%6])}
 for(const q of [-1,1])for(let i=0;i<4;i++){const x=q*(24+i*18),z=i%2?-9.9:5.0;put(new T.CylinderGeometry(.05,.07,6.5,10),metal(0x5d666b),x,3.25,z,s);put(ball3(.13,12),lit(i%2?0x7dffb0:0xffb347,2),x,3.4,z+.2,s)}
 const cam=new T.PerspectiveCamera(2*Math.atan(up)*180/PI,1,.2,220),c=new OffscreenCanvas(size,round(size/2/PI*(up+down))),x=c.getContext('2d',{willReadFrequently:true}),cw=canvas.width,ch=canvas.height,fullH=2*up/(up+down)*ch;cam.aspect=cw/fullH;cam.setViewOffset(cw,fullH,0,0,cw,ch);cam.position.set(0,at,0);
 renderer.compile(s,cam);const slice=2*Math.tan(PI/parts)*ch/(up+down);for(let i=0;i<parts;i++){const a=-(i+.5)/parts*2*PI;cam.lookAt(sin(a),at,cos(a));cam.updateMatrixWorld(true);renderer.render(s,cam);if(!i){renderer.render(s,cam)}renderer.shadowMap.autoUpdate=false;x.drawImage(canvas,(cw-slice)/2,0,slice,ch,i*size/parts,0,size/parts+.5,c.height)}
 renderer.shadowMap.autoUpdate=true;s.traverse(o=>{o.geometry?.dispose();for(const m of [].concat(o.material||[])){m.map?.dispose();m.dispose()}});l.shadow.map?.dispose();return outOfFocus(c,soft*size/360,true);
}
/* The picture on the fronts of the houses: every point shows what one sees in its direction from the middle. */
function fronts(scene,picture){
 const map=texture(picture),{front:[near,far],end,eye:at,up,down}=STREET;map.wrapS=T.RepeatWrapping;map.generateMipmaps=false;map.minFilter=T.LinearFilter;map.anisotropy=1;
 const m=new T.Mesh(new T.BoxGeometry(2*end,24.4,near-far),new T.ShaderMaterial({side:T.BackSide,toneMapped:false,uniforms:{map:{value:map}},vertexShader:'varying vec3 way;void main(){way=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(way,1.);}',
  fragmentShader:`uniform sampler2D map;varying vec3 way;void main(){vec3 d=way-vec3(0.,${at.toFixed(2)},0.);float t=d.y/length(d.xz);gl_FragColor=texture2D(map,vec2(-atan(d.x,d.z)/6.2831853,clamp((t+${down.toFixed(2)})/${(up+down).toFixed(2)},.004,.996)));\n#include <colorspace_fragment>\n}`}));
 m.position.set(0,11.9,(near+far)/2);scene.add(m);return m;
}

/* The road and the paving. Large wear is painted once for 34 metres, the grit of the surface is repeated and laid over it. */
const gritty=(map,grit,repeat,o={})=>{const m=new T.MeshStandardMaterial({map,roughness:.93,bumpMap:grit,bumpScale:.6,...o});grit.repeat.set(...repeat);m.onBeforeCompile=s=>{s.uniforms.grit={value:grit};s.uniforms.often={value:new T.Vector2(...repeat)};s.fragmentShader='uniform sampler2D grit;uniform vec2 often;varying vec2 vGrit;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat g=texture2D(grit,vGrit).g*.7+texture2D(grit,vGrit*.23+.4).g*.3;diffuseColor.rgb*=.45+1.1*g;');s.vertexShader='uniform vec2 often;varying vec2 vGrit;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGrit=uv*often;')};return m};
const gritOf=(n,a,b)=>{const m=sheet(512,512,(x,w,h)=>{x.fillStyle='#808080';x.fillRect(0,0,w,h);for(let i=0;i<n;i++){const v=floor(a+(b-a)*random()),r=.6+1.7*random()**2,p=w*random(),q=h*random();x.fillStyle=`rgba(${v},${v},${v},${.35+.5*random()})`;for(const dx of [-w,0,w])for(const dy of [-h,0,h]){if(p+dx<-4||p+dx>w+4||q+dy<-4||q+dy>h+4)continue;x.beginPath();x.ellipse(p+dx,q+dy,r,r*(.6+.4*random()),PI*random(),0,2*PI);x.fill()}}});m.colorSpace=T.NoColorSpace;m.wrapS=m.wrapT=T.RepeatWrapping;return m};
function road(scene){
 const {kerb:[near,far],end}=STREET,deep=near-far,P=58,map=sheet(34*P,round(deep*P),(x,W,H)=>{
  const zAt=z=>(z-far)*P,X=v=>v*P;x.fillStyle='#7c7a77';x.fillRect(0,0,W,H);const spot2=(a,b,r,f,o)=>{const g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,f);g.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=o;x.fillStyle=g;x.fillRect(a-r,b-r,2*r,2*r);x.globalAlpha=1};
  for(let i=0;i<150;i++)spot2(W*random(),H*random(),X(.4+2.4*random()),random()<.5?'#8f8b84':'#64635f',.16+.2*random());
  // Where the wheels run the stones are polished and darker, in the middle of a lane oil has dripped.
  for(const lane of [-7.75,-4.2,-.65,2.9])for(const s of [-.78,.78]){const y=zAt(lane+s),g=x.createLinearGradient(0,y-X(.42),0,y+X(.42));g.addColorStop(0,'rgba(58,57,56,0)');g.addColorStop(.5,'rgba(58,57,56,.22)');g.addColorStop(1,'rgba(58,57,56,0)');x.fillStyle=g;x.fillRect(0,y-X(.42),W,X(.84))}
  for(const lane of [-7.75,-4.2,-.65,2.9])for(let i=0;i<9;i++)spot2(W*random(),zAt(lane+.24*(random()-.5)),X(.04+.15*random()**2),'#2b2a29',.18+.3*random());
  // Two repairs with sealed edges, and cracks that were filled.
  for(const [a,b,c,d] of [[6.2,.35,3.1,1.25],[25.4,-7.9,2.2,1.6]]){x.fillStyle='rgba(66,65,64,.78)';x.fillRect(X(a),zAt(b),X(c),X(d));x.strokeStyle='rgba(28,27,26,.75)';x.lineWidth=3;x.strokeRect(X(a),zAt(b),X(c),X(d))}
  x.lineJoin='round';for(let i=0;i<16;i++){let a=W*random(),b=H*random(),q=2*PI*random();x.strokeStyle=`rgba(38,37,35,${.30+.3*random()})`;x.beginPath();x.moveTo(a,b);for(let n=0;n<34;n++){const e=q+2.1*(random()-.5);q+=.25*(random()-.5);a+=X(.055)*cos(e);b+=X(.055)*sin(e);x.lineTo(a,b)}x.lineWidth=.8+.9*random();x.stroke()}
  // Dust gathers along the kerb.
  for(const [y,d] of [[0,1],[H,-1]]){const g=x.createLinearGradient(0,y,0,y+d*X(.55));g.addColorStop(0,'rgba(164,150,126,.75)');g.addColorStop(1,'rgba(164,150,126,0)');x.fillStyle=g;x.fillRect(0,min(y,y+d*X(.55)),W,X(.55))}
 });map.wrapS=T.MirroredRepeatWrapping;map.repeat.set(2*end/34,1);
 const g=put(new T.PlaneGeometry(2*end,deep),gritty(map,gritOf(5200,40,205),[2*end/1.3,deep/1.3]),0,0,STREET.middle,scene);g.rotation.x=-PI/2;g.castShadow=false;
 // Paint: worn at the edges and where the wheels go over it.
 const wheels=[-7.75,-4.2,-.65,2.9].flatMap(z=>[z-.78,z+.78]),worn=(w,h,colour,n=1)=>{const m=sheet(w,h,(x)=>{x.fillStyle=colour;x.fillRect(0,0,w,h);for(let i=0;i<w*h/2600;i++){x.fillStyle=`rgba(96,92,86,${.03+.08*random()})`;x.beginPath();x.ellipse(w*random(),h*random(),4+30*random()**2,1+4*random(),.2*(random()-.5),0,2*PI);x.fill()}x.globalCompositeOperation='destination-out';for(let i=0;i<w*h/120*n;i++){const e=random()<.45,a=w*random(),b=e?(random()<.5?h*random()**3*.5:h-h*random()**3*.5):h*random();x.globalAlpha=.30+.6*random();x.beginPath();x.ellipse(a,b,.8+5*random()**4*n,.6+1.7*random()**3,.5*(random()-.5),0,2*PI);x.fill()}x.globalAlpha=1;x.globalCompositeOperation='source-over'});return new T.MeshStandardMaterial({map:m,transparent:true,roughness:.8})};
 const flat=(m,x,z,w,d)=>{const q=put(new T.PlaneGeometry(w,d),m,x,.006,z,scene);q.rotation.x=-PI/2;q.castShadow=false;q.receiveShadow=true;return q},white=[.7,.9,1.9,2.5].map(n=>worn(920,104,'#e9e6dc',n)),long=worn(700,40,'#e4e1d6',1.3),yellow=worn(1024,28,'#d8a83a',1.3);
 for(let i=0;i<13;i++){const z=3.9-i*1.02,run=wheels.some(q=>abs(q-z)<.36);flat(white[(run?2:0)+i%2],0,z,4.6,.52)}
 for(const s of [-1,1]){for(const d of [-.13,.13])flat(yellow,s*(4.2+(end-4.2)/2),STREET.middle+d,end-4.2,.12);for(const z of [1.08,-5.98])for(let x=6.4;x<end;x+=6)flat(long,s*x,z,3,.14)}
 const stop=worn(420,48,'#e6e3d8');for(const s of [-1,1]){const q=flat(stop,s*3.75,s<0?(near-.25+STREET.middle+.3)/2:(far+.25+STREET.middle-.3)/2,6.5,.36);q.rotation.z=PI/2}
 // A manhole and the gratings that take the rain.
 const iron=sheet(256,256,(x,w)=>{x.fillStyle='#4b4a48';x.fillRect(0,0,w,w);x.strokeStyle='#2b2a29';x.lineWidth=5;for(let i=-12;i<12;i++){x.beginPath();x.moveTo(i*22,0);x.lineTo(i*22+w,w);x.moveTo(i*22+w,0);x.lineTo(i*22,w);x.stroke()}x.lineWidth=14;x.strokeStyle='#5f5d5a';x.beginPath();x.arc(w/2,w/2,w/2-12,0,2*PI);x.stroke()}),lid=put(new T.CircleGeometry(.36,48),new T.MeshStandardMaterial({map:iron,roughness:.55,metalness:.5}),-5.1,.007,-3.9,scene);lid.rotation.x=-PI/2;lid.castShadow=false;
 const bars=sheet(256,96,(x,w,h)=>{x.fillStyle='#55534f';x.fillRect(0,0,w,h);x.fillStyle='#151413';for(let i=0;i<9;i++)x.fillRect(14+i*26,12,14,h-24)});for(const [x,z] of [[-6.6,near-.22],[7.4,near-.22],[-8.2,far+.22],[4.4,far+.22]]){const q=put(new T.PlaneGeometry(.7,.26),new T.MeshStandardMaterial({map:bars,roughness:.6,metalness:.4}),x,.007,z,scene);q.rotation.x=-PI/2;q.castShadow=false}
}
function pavement(scene){
 const {kerb:[near,far],front:[a,b],end}=STREET,tiles=sheet(1024,1024,(x,w)=>{const n=10,s=w/n;x.fillStyle='#8b857b';x.fillRect(0,0,w,w);for(let i=0;i<n;i++)for(let k=0;k<n;k++){const v=.90+.16*random(),warm=random()<.10,q=c=>floor(c*v);x.fillStyle=warm?`rgb(${q(184)},${q(166)},${q(148)})`:`rgb(${q(186)},${q(180)},${q(168)})`;x.fillRect(i*s+2,k*s+2,s-4,s-4);for(let j=0;j<90;j++){x.fillStyle=random()<.5?'rgba(70,64,56,.20)':'rgba(255,250,238,.18)';x.fillRect(i*s+3+(s-9)*random(),k*s+3+(s-9)*random(),1+2.6*random(),1+2.6*random())}}for(let i=0;i<16;i++){const p=w*random(),q=w*random(),r=30+110*random(),g=x.createRadialGradient(p,q,0,p,q,r);g.addColorStop(0,'rgba(74,66,54,.20)');g.addColorStop(1,'rgba(74,66,54,0)');x.fillStyle=g;x.fillRect(p-r,q-r,2*r,2*r)}});
 tiles.wrapS=tiles.wrapT=T.RepeatWrapping;const grit=gritOf(3000,95,165);
 for(const [from,to] of [[near+.16,a],[b,far-.16]]){const d=to-from,m=tiles.clone();m.repeat.set(2*end/4,d/4);m.needsUpdate=true;const g=grit.clone();g.needsUpdate=true;const q=put(new T.PlaneGeometry(2*end,d),gritty(m,g,[2*end/1.6,d/1.6],{bumpScale:.25,roughness:.88}),0,.15,(from+to)/2,scene);q.rotation.x=-PI/2;q.castShadow=false}
 const stone=rbox(.985,.17,.17,.022,3),row=new T.InstancedMesh(stone,clay(0xffffff,{roughness:.9}),2*2*end),M=new T.Matrix4(),tone=new T.Color();let n=0;for(const z of [near+.08,far-.08])for(let i=0;i<2*end;i++){row.setMatrixAt(n,M.makeTranslation(-end+i+.5,.071,z));row.setColorAt(n++,tone.setHex(0xb9b2a6).multiplyScalar(.86+.2*random()))}row.receiveShadow=true;row.castShadow=true;row.frustumCulled=false;scene.add(row);
}
/* The light for people on foot. It shows green while they walk. */
function walkLight(scene,x,z){
 const g=group(scene),k=metal(0x3a4449,{roughness:.5}),box=clay(0x15191c,{roughness:.5});g.position.set(x,.15,z);put(new T.CylinderGeometry(.045,.055,2.75,20),k,0,1.375,0,g);put(new T.CylinderGeometry(.10,.12,.10,24),k,0,.05,0,g);put(rbox(.30,.62,.20,.03),box,0,2.42,.13,g);
 for(const [y,on] of [[2.56,0],[2.28,1]]){const p=put(new T.CircleGeometry(.105,40),new T.MeshBasicMaterial({map:sheet(128,128,(q,w)=>{q.fillStyle=on?'#0b2418':'#1b0e0d';q.fillRect(0,0,w,w);q.strokeStyle=q.fillStyle=on?'#6dffb4':'#5a241f';q.lineWidth=11;q.lineCap=q.lineJoin='round';q.beginPath();q.arc(on?68:64,27,10,0,2*PI);q.fill();for(const l of on?[[66,46,60,76],[60,76,78,92,80,110],[60,76,50,94,36,106],[66,50,84,62,92,56],[64,50,48,60,44,72]]:[[64,46,64,76],[59,76,59,110],[69,76,69,110],[52,48,50,76],[76,48,78,76]]){q.beginPath();q.moveTo(l[0],l[1]);for(let i=2;i<l.length;i+=2)q.lineTo(l[i],l[i+1]);q.stroke()}}),toneMapped:false}),0,y,.235,g);p.castShadow=false;const hood=put(new T.CylinderGeometry(.118,.118,.09,32,1,true,-PI*.55,PI*1.1),clay(0x15191c,{side:T.DoubleSide}),0,y,.275,g);hood.rotation.x=PI/2;hood.rotation.order='YXZ'}
 return g;
}
/* Everything together. */
async function crossing(scene,{cars=true}={}){
 const picture=await behind('street',streetAround),wall=fronts(scene,picture);road(scene);pavement(scene);
 for(const [x,z,high] of [[-7.4,-11.3,6.6],[6.5,-11.3,6.2],[-15.2,-11.3,6.8],[14.2,-11.3,6.4],[-17,6.6,6.4],[17,6.6,6.4]]){const t=streetTree(scene,x,z,{high,leaves:8200,size:.25,clumps:11});t.position.y=.15;const pit=put(new T.PlaneGeometry(1.1,1.1),clay(0x5b4a38,{roughness:1}),x,.154,z,scene);pit.rotation.x=-PI/2;pit.castShadow=false}
 // Two cars wait at the line.
 if(cars){carAt(scene,-7.45,2.75,0,0xdcdfe0);carAt(scene,-6.90,-.80,0,0x31566f)}
 walkLight(scene,2.95,-10.0);return {wall,picture};
}
