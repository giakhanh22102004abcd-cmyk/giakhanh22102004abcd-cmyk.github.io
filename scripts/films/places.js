/* Real places for the films. The far view is one of the site's own photographs, thrown out of focus
   the way a lens does it, wrapped round the scene. The ground in front of it is modelled. */
/* The orchard and the apiary lie in the low sun of the late afternoon. It stands still (light.from, see engine.js). */
const EVENING=v3(-.82,.50,.46).normalize(),evening=(o={})=>({from:EVENING.clone().multiplyScalar(20).toArray(),sun:6.2,sky:.85,fill:.50,rim:.6,warm:0xffd8a4,above:0xc6dcee,below:0x64743a,...o});
/* What shines on things in the open from all round: a blue sky that is golden near the sun, low: what stands along the horizon, brighter
   where the sun shines on it, under: the ground. */
const skyRound=(sun,{low=[.20,.24,.10],under=[.09,.12,.045]}={})=>{
 const room=new T.Scene(),dome=new T.Mesh(new T.SphereGeometry(10,48,32),new T.ShaderMaterial({side:T.BackSide,toneMapped:false,uniforms:{sun:{value:sun},low:{value:v3(...low)},under:{value:v3(...under)}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform vec3 sun,low,under;
void main(){vec3 n=normalize(d);float h=n.y,s=max(0.,dot(n,sun));vec3 sky=mix(vec3(1.05,.88,.66),vec3(.30,.46,.76),smoothstep(0.,.55,h))+vec3(1.7,1.05,.50)*pow(s,9.)+vec3(16.,11.,6.5)*pow(s,260.);
float lit=.55+.75*max(0.,-dot(normalize(vec3(n.x,0.,n.z)),normalize(vec3(sun.x,0.,sun.z))));
gl_FragColor=vec4(h>.0?mix(low*lit,sky,smoothstep(.14,.32,h)):mix(under,low*lit,smoothstep(-.12,0.,h)),1.);}`}));
 room.add(dome);const maker=new T.PMREMGenerator(renderer),map=maker.fromScene(room,.02).texture;maker.dispose();return map;
};
/* A leaf is thin: with the sun behind it, it glows. Its two sides are one surface, so the place where its shadow is looked up is always
   moved towards the sun, whichever side is seen. Otherwise it would lie half in its own shade and show a pattern of dots. */
const thin=(m,{tint=[1.44,1.72,.48]}={})=>{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey.call(m);m.customProgramCacheKey=()=>key+'thin'+tint;
 m.onBeforeCompile=(q,r)=>{before.call(m,q,r);
  q.vertexShader=q.vertexShader.replace('#include <shadowmap_vertex>',T.ShaderChunk.shadowmap_vertex.replace('vec4 shadowWorldPosition;',`vec4 shadowWorldPosition;
#if NUM_DIR_LIGHT_SHADOWS>0
{vec3 away=vec3(directionalShadowMatrix[0][0][2],directionalShadowMatrix[0][1][2],directionalShadowMatrix[0][2][2]);shadowWorldNormal*=dot(shadowWorldNormal,away)>0.?-1.5:1.5;}
#endif`));
  q.fragmentShader=q.fragmentShader.replace('#include <lights_physical_pars_fragment>',`#include <lights_physical_pars_fragment>
void RE_Direct_Leaf(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){
RE_Direct_Physical(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
reflectedLight.directDiffuse+=saturate(-dot(geometryNormal,directLight.direction))*directLight.color*RECIPROCAL_PI*material.diffuseColor*vec3(${tint.map(x=>x.toFixed(3)).join(',')});}
#undef RE_Direct
#define RE_Direct RE_Direct_Leaf`)};
 return m;
};
/* The leaves of the durian tree of durian-model.js: those of its crown, and the large one in front. */
const thinLeaves=root=>root.traverse(o=>{const m=o.material;if(m?.isMeshStandardMaterial&&m.map&&(m.roughness===.52||m.bumpMap===m.map)&&!m.userData.thin){m.userData.thin=true;thin(m)}});
async function plateOf(n){ // the four photographs in film-scenes.webp: 0 living room, 1 clinic, 2 durian orchard, 3 apiary
 const image=await createImageBitmap(await(await fetch('/assets/film-scenes.webp')).blob()),s=image.width/2,c=new OffscreenCanvas(s,s);
 c.getContext('2d').drawImage(image,(n%2)*s+5,floor(n/2)*s+5,s-10,s-10,0,0,s,s);return c;
}
/* radius: how far away the photograph stands. horizon: where eye level lies in it, from the top. */
/* tile: how often the picture of the soil is repeated. eye: where the viewer stands, seen from the middle; on his side the ground then
   goes on, because no photograph stands there that it could pass into. bump: small heights in the soil, for fast machines. */
async function outdoors(scene,{plate=2,radius=17,tile=9,eye=null,bump=true,horizon=.66,eyeLevel=1.6,copies=4,power=1,soil=['#3c4a22','#5b5a2c','#2c3a1a','#6d6236'],near=6.4,blades=9000,tufts=orbit?9000:14000,height=.15,bare=()=>false,tint=[0x74922f,0x55802d,0x8a9c3c,0x446f2b,0xa89f4a],flowers=0}={}){
 const picture=await plateOf(plate),map=new T.CanvasTexture(picture);map.colorSpace=T.SRGBColorSpace;map.wrapS=T.MirroredRepeatWrapping;map.repeat.set(copies,1);
 const wide=2*PI*radius/copies,wall=new T.Mesh(new T.CylinderGeometry(radius,radius,wide,96,1,true),new T.MeshBasicMaterial({map,side:T.BackSide,toneMapped:false,color:new T.Color(power,power,power),fog:false}));
 wall.position.y=eyeLevel+wide*(horizon-.5);scene.add(self.around=wall);
 // The ground: soil, moss and dry leaves, painted once and repeated.
 const c=new OffscreenCanvas(1024,1024),x=c.getContext('2d');x.fillStyle=soil[0];x.fillRect(0,0,1024,1024);
 const dab=(n,r0,r1,colours,a)=>{for(let i=0;i<n;i++){x.globalAlpha=a*(.4+.6*random());x.fillStyle=colours[floor(random()*colours.length)];const px=1024*random(),py=1024*random(),r=mix(r0,r1,random()**2),e=.5+.8*random(),t=PI*random();for(const dx of [-1024,0,1024])for(const dy of [-1024,0,1024]){if(px+dx<-r*2||px+dx>1024+r*2||py+dy<-r*2||py+dy>1024+r*2)continue;x.beginPath();x.ellipse(px+dx,py+dy,r,r*e,t,0,2*PI);x.fill()}}x.globalAlpha=1};
 dab(500,20,90,soil,.20);dab(2600,3,14,soil,.45);dab(2600,1,4,['#8a7a45','#a08a52','#6b5a34','#2a2614'],.55);dab(420,5,11,['#8d6a35','#a67c3c','#6e4e28','#7d8a3a'],.8);
 const earth=new T.CanvasTexture(c);earth.colorSpace=T.SRGBColorSpace;earth.wrapS=earth.wrapT=T.RepeatWrapping;earth.repeat.set(tile,tile);earth.anisotropy=8;
 const ground=new T.Mesh(new T.CircleGeometry(radius*.985,96),new T.MeshStandardMaterial({map:earth,...(bump?{bumpMap:earth,bumpScale:1.2}:{}),roughness:1,transparent:true}));ground.rotation.x=-PI/2;ground.receiveShadow=true;ground.material.userData.env=true;ground.material.envMapIntensity=.25;
 ground.material.onBeforeCompile=s=>{if(eye)s.uniforms.eye={value:eye};s.vertexShader='varying vec2 vFar;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFar=position.xy;');s.fragmentShader='varying vec2 vFar;\n'+(eye?'uniform vec2 eye;\n':'')+s.fragmentShader.replace('#include <dithering_fragment>',`#include <dithering_fragment>\ngl_FragColor.a*=1.-smoothstep(${(radius*.42).toFixed(2)},${(radius*.93).toFixed(2)},length(vFar))${eye?`*(1.-smoothstep(-.1,.4,dot(vFar,eye)/${radius.toFixed(1)}))`:''};`)};
 ground.renderOrder=-1;scene.add(ground);
 // Grass: tufts of seven blades, each darker at its foot, where the others take the light, and lighter towards the tip.
 // It grows in patches, and further away the tufts are larger and stand less close: nobody can tell them apart there.
 let r0=48271;const dice=()=>(r0=(Math.imul(r0,1664525)+1013904223)>>>0)/2**32,at=[],up=[],shade=[],ix=[];
 for(let b=0;b<7;b++){const a=(b+.8*dice())/7*2*PI,q=.05+.24*dice(),long=.55+.45*dice(),wide2=.034+.022*dice(),lean=.16+.50*dice()**1.3,side2=a+PI/2+(dice()-.5)*1.5,o=at.length/3;
  for(let i=0;i<=2;i++){const t=[0,.52,1][i],x0=cos(a)*(q+lean*long*t*t),z0=sin(a)*(q+lean*long*t*t),y0=long*t*(1-.22*lean*t),w=wide2*(1-t)**.75,g=mix(.26,1.16,t**.85);for(const e of i<2?[-1,1]:[0]){at.push(x0+cos(side2)*w*e,y0,z0+sin(side2)*w*e);const n=v3(cos(a)*.35,1,sin(a)*.35).normalize();up.push(n.x,n.y,n.z);shade.push(g,g,g*mix(.8,1,t))}}
  ix.push(o,o+1,o+2,o+1,o+3,o+2,o+2,o+3,o+4)}
 const tuft=new T.BufferGeometry();tuft.setAttribute('position',new T.Float32BufferAttribute(at,3));tuft.setAttribute('normal',new T.Float32BufferAttribute(up,3));tuft.setAttribute('color',new T.Float32BufferAttribute(shade,3));tuft.setIndex(ix);
 const patch=(x,z)=>{const n=(a,b)=>{const q=sin(a*127.1+b*311.7)*43758.5453;return q-floor(q)},f=(x,z)=>{const i=floor(x),j=floor(z),u=x-i,v=z-j,e=u*u*(3-2*u),k=v*v*(3-2*v);return mix(mix(n(i,j),n(i+1,j),e),mix(n(i,j+1),n(i+1,j+1),e),k)};return .6*f(x*.9+7,z*.9)+.4*f(x*2.3,z*2.3+5)};
 const grass=new T.InstancedMesh(tuft,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.9,vertexColors:true,envMapIntensity:.18,userData:{env:true}}),tufts),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),tone=new T.Color();let n=0;
 // Both sides of a blade are lit like the meadow as a whole, not like a sheet of paper that stands upright.
 grass.material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};
 const reach=near*1.5;for(let i=0;i<tufts*4&&n<tufts;i++){const a=2*PI*dice(),d=reach*dice()**.62,gx=d*cos(a),gz=d*sin(a),thick=patch(gx,gz);if(bare(gx,gz)||dice()>.25+1.05*thick||dice()<(d/reach)**5*.7)continue;
  const far=S(near*.6,reach,d),h=height*(.55+.75*thick)*(.62+.62*dice())*(1+.55*far);e.set((dice()-.5)*.24,2*PI*dice(),(dice()-.5)*.24);q.setFromEuler(e);m.compose(v3(gx,-.006,gz),q,v3(h*(1+.5*far),h,h*(1+.5*far)));grass.setMatrixAt(n,m);tone.setHex(tint[floor(dice()*tint.length)]).multiplyScalar(mix(.50,.82,dice())*mix(.82,1.08,thick));grass.setColorAt(n,tone);n++}
 // Small flowers stand among the grass, where bees are at home: five petals round a yellow middle, each on its stalk.
 if(flowers){const at=[],shade=[],up=[],leaf=(p,c)=>{at.push(...p);for(let i=0;i<3;i++){shade.push(...c);up.push(0,1,0)}};for(let k=0;k<5;k++){const a=k/5*2*PI,b=a+.52,d=a-.52,l=[1,1,1],i=[.72,.74,.80];leaf([0,.10,0,.62*cos(d),.22,.62*sin(d),cos(a),.16,sin(a)],i);leaf([0,.10,0,cos(a),.16,sin(a),.62*cos(b),.22,.62*sin(b)],l);leaf([.24*cos(a),.24,.24*sin(a),0,.30,0,.24*cos(a+1.257),.24,.24*sin(a+1.257)],[1,.62,.10])}leaf([-.05,-9,0,.05,-9,0,0,.1,0],[.10,.20,.05]);
  const head=new T.BufferGeometry();head.setAttribute('position',new T.Float32BufferAttribute(at,3));head.setAttribute('normal',new T.Float32BufferAttribute(up,3));head.setAttribute('color',new T.Float32BufferAttribute(shade,3));const bed=new T.InstancedMesh(head,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.8,vertexColors:true,envMapIntensity:.3,userData:{env:true}}),flowers);bed.material.onBeforeCompile=grass.material.onBeforeCompile;let k=0;
  for(let i=0;i<flowers*9&&k<flowers;i++){const a=2*PI*dice(),d=1.05*near*dice()**.6,gx=d*cos(a),gz=d*sin(a),thick=patch(gx*.7+31,gz*.7);if(bare(gx,gz)||dice()>2.4*thick-.75)continue;const size=.017+.012*dice();e.set((dice()-.5)*.7,2*PI*dice(),(dice()-.5)*.7);q.setFromEuler(e);bed.setMatrixAt(k,m.compose(v3(gx,height*(.95+.65*dice()),gz),q,v3(size,size*1.3,size)));bed.setColorAt(k,tone.set([0xffffff,0xfdf6ff,0xffe27a,0xffffff,0xd9b6f2][floor(5*dice()*dice()+.3*dice())]));k++}bed.count=k;bed.userData.open=true;bed.receiveShadow=true;bed.frustumCulled=false;grass.add(bed)}
 grass.count=n;grass.userData.open=true;grass.receiveShadow=true;grass.castShadow=false;grass.frustumCulled=false;scene.add(grass);
 // The films were made with another meadow. What is built after it takes its chance numbers from here on, so they are used up as before.
 for(let i=0,k=0;i<blades*3&&k<blades;i++){const a=2*PI*random(),r=near*sqrt(random());if(bare(r*cos(a),r*sin(a))||random()<(r/near)**4*.8)continue;for(let c=0;c<7;c++)random();k++}
 return {wall,ground,grass,picture};
}
/* A clinic has tiles that can be wiped: sixty-five centimetres wide, hardly different from each other, with narrow joints.
   One picture shows four by four of them. */
const layTiles=(x,tiles)=>{let r=77;const dice=()=>(r=(Math.imul(r,1664525)+1013904223)>>>0)/2**32;for(let i=0;i<16;i++){const u=i%4*256,v=(i>>2)*256;x.fillStyle=tiles[floor(dice()*tiles.length)];x.fillRect(u,v,256,256);
  for(let k=0;k<420;k++){x.fillStyle=dice()<.5?'rgba(255,255,255,.07)':'rgba(40,48,50,.06)';const q=1+2.6*dice()**2;x.fillRect(u+256*dice(),v+256*dice(),q,q)}}
  x.fillStyle='rgba(66,76,78,.62)';for(let i=0;i<4;i++){x.fillRect(i*256-1.5,0,3,1024);x.fillRect(0,i*256-1.5,1024,3)}x.fillRect(1022.5,0,1.5,1024);x.fillRect(0,1022.5,1024,1.5)};
// The same for a floor of wood: eight boards, their grain, one joint in each.
const layBoards=(x,wood)=>{let r=41;const dice=()=>(r=(Math.imul(r,1664525)+1013904223)>>>0)/2**32;for(let i=0;i<8;i++){x.fillStyle=wood[i%wood.length];x.fillRect(0,i*128,1024,128);for(let k=0;k<90;k++){x.strokeStyle=`rgba(${dice()<.5?'30,22,14':'190,160,120'},${.05+.10*dice()})`;x.lineWidth=.6+1.6*dice();const y=i*128+128*dice();x.beginPath();x.moveTo(0,y);x.bezierCurveTo(300,y+6*(dice()-.5),700,y+6*(dice()-.5),1024,y);x.stroke()}x.fillStyle='#1d150e';x.fillRect(0,i*128,1024,2.5);x.fillRect(1024*dice(),i*128,2.5,128)}};
/* A room: the photograph stands behind, a modelled floor runs up to it. feet: the picture shows its own floor well enough,
   so the modelled one ends before the things that stand along the wall. */
async function indoors(scene,{plate=0,picture=null,far=5.2,size=9.4,floorAt=.60,power=1,wood=['#6e5a46','#8a735a','#58483a'],tiles=null,ground:tone=0xffffff,feet=false}={}){
 picture??=await plateOf(plate);const map=new T.CanvasTexture(picture);map.colorSpace=T.SRGBColorSpace;map.wrapS=T.MirroredRepeatWrapping;
 // The wall goes all the way round, so that the view can turn. The picture stands in the middle of the back.
 const R=far*1.9,n=2*Math.round(PI*R/size);map.repeat.set(n,1);map.offset.x=.5-(n/2)%1;const wall=new T.Mesh(new T.CylinderGeometry(R,R,size,128,1,true),new T.MeshBasicMaterial({map,side:T.BackSide,toneMapped:false,color:new T.Color(power,power,power)}));
 wall.position.set(0,size*(floorAt-.5),R-far);scene.add(self.around=wall);
 const c=new OffscreenCanvas(1024,1024),x=c.getContext('2d');for(let i=0;i<8;i++){x.fillStyle=wood[i%wood.length];x.fillRect(0,i*128,1024,128);for(let k=0;k<90;k++){x.strokeStyle=`rgba(${random()<.5?'30,22,14':'190,160,120'},${.05+.10*random()})`;x.lineWidth=.6+1.6*random();const y=i*128+128*random();x.beginPath();x.moveTo(0,y);x.bezierCurveTo(300,y+6*(random()-.5),700,y+6*(random()-.5),1024,y);x.stroke()}x.fillStyle='#1d150e';x.fillRect(0,i*128,1024,2.5);const s=1024*random();x.fillRect(s,i*128,2.5,128)}
 if(tiles)layTiles(x,tiles);
 const boards=new T.CanvasTexture(c);boards.colorSpace=T.SRGBColorSpace;boards.wrapS=boards.wrapT=T.RepeatWrapping;boards.anisotropy=8;
 // The floor reaches the wall on every side. The wall is near at the back and far away to the sides and to the front, where only
 // somebody who turns the scene looks. Close to it the floor passes into the painted one.
 const wide=2*R-far+.3,many=5*wide/(far*1.25);boards.repeat.set(many,many);boards.offset.set(2.5-many/2,2.5-many/2);
 const ground=new T.Mesh(new T.CircleGeometry(wide,96),new T.MeshStandardMaterial({map:boards,color:tone,roughness:.42,metalness:0,transparent:true}));ground.rotation.x=-PI/2;ground.receiveShadow=true;
 ground.material.onBeforeCompile=s=>{s.vertexShader='varying vec2 vFar;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFar=position.xy;');s.fragmentShader='varying vec2 vFar;\n'+s.fragmentShader.replace('#include <dithering_fragment>',`#include <dithering_fragment>
{float r=length(vFar),q=${(R-far).toFixed(3)}*vFar.y/max(r,.001),wall=sqrt(q*q+${(R*R-(R-far)**2).toFixed(3)})-q,k=smoothstep(${(far*1.05).toFixed(2)},${(far*1.6).toFixed(2)},wall);gl_FragColor.a*=1.-smoothstep(wall*mix(${feet?'.58':'.62'},.86,k),wall*mix(${feet?'.76':'1.18'},1.05,k),r);}`)};
 // A film never looks against the lamp. A visitor does, and the wiped floor would dazzle him.
 if(feet){ground.material.roughness=orbit?.80:.55;ground.material.userData.env=true;ground.material.envMapIntensity=.30}
 ground.renderOrder=-1;scene.add(ground);
 return {wall,ground,picture};
}
