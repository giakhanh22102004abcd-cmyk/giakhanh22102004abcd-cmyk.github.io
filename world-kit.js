/* Shared by the live 3D scenes of the page: the garden (field-world.js) and the anatomy plates
   (atlas-world.js). Each scene runs in a worker of its own, so building the models never holds up
   the page. The trees and the hives come from the project viewer: durian-model.js, hive-model.js. */
'use strict';
self.window=self;
// The models paint their textures on canvas elements. A worker has the off-screen kind.
self.document={createElement:()=>new OffscreenCanvas(1,1)};
importScripts('vendor/three-films.min.js'+self.location.search);
const T=self.THREE,{sin,cos,min,max,PI,sqrt,abs,floor}=Math;
const v3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const Attribute=new T.PlaneGeometry().attributes.position.constructor;
let seed=9182;const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);

/* When is a frame really on the screen? Not when its orders are written: the graphics chip may still build the
   shaders of another scene. With sure, the answer waits for this very frame. Firefox passes the orders on and
   returns at once, so a slow chip would fall behind further and further and show nothing: there every answer
   waits for the frame before. */
const passed=(gl,sync)=>new Promise(resolve=>{
 const until=performance.now()+4000;
 (function look(){
  if(sync&&performance.now()<until&&gl.getSyncParameter(sync,gl.SYNC_STATUS)!==gl.SIGNALED)setTimeout(look,4);
  else{gl.deleteSync(sync);resolve()}
 })();
});
const fence=gl=>{const sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();return sync};
const piles=/firefox/i.test(navigator.userAgent);
let earlier=null;
async function shown(gl,sure){
 if(sure)return passed(gl,fence(gl));
 if(!piles)return;
 const last=earlier;earlier=fence(gl);
 if(last)await passed(gl,last);
}
async function picture(file){
 const image=await createImageBitmap(await (await fetch('assets/'+file)).blob());
 const canvas=new OffscreenCanvas(image.width,image.height);
 canvas.getContext('2d').drawImage(image,0,0);
 canvas.naturalWidth=image.width;canvas.naturalHeight=image.height;
 return canvas;
}
function geometry(position,color,index){
 const g=new T.PlaneGeometry();
 g.deleteAttribute('uv');g.deleteAttribute('normal');
 g.setAttribute('position',new Attribute(new Float32Array(position),3));
 g.setAttribute('color',new Attribute(new Float32Array(color),3));
 g.setIndex(index);g.computeVertexNormals();
 return g;
}
/* A piece of garden: a low mound on a body of soil, tapered grass blades and a few white
   flowers. wide stretches the ground sideways, bare keeps grass away from a place. */
function meadow(radius,{blades,height,bright=1,wide=1,depth=.27*radius,blade=.012*radius,sides=64,stones=26,flowers=blades/70,bare=()=>false}){
 const xyz=[],rgb=[],ix=[],tint=new T.Color();
 const soil=(x,z)=>.085*radius*(1-((x/wide)**2+z*z)/(radius*radius));
 const put=(x,y,z,c,k)=>{xyz.push(x,y,z);rgb.push(c.r*k,c.g*k,c.b*k);return xyz.length/3-1};
 const outline=a=>1+.035*sin(a*5)+.025*cos(a*9);
 const earth=new T.Color(0x2f4a22),path=new T.Color(0x4a3a24),rings=wide>1?16:9;
 for(let i=0;i<=rings;i++)for(let j=0;j<=sides;j++){
  const a=j/sides*2*PI,r=radius*i/rings*outline(a),x=wide*r*cos(a),z=r*sin(a);
  const k=put(x,soil(x,z)-(i===rings?.03*radius:0),z,bare(x,z)?path:earth,(.75+.4*random())*(1-.55*(i/rings)**4));
  if(i&&j)ix.push(k-sides-2,k-1,k,k-sides-2,k,k-sides-1);
 }
 // The cut side of the soil: dark on top, a lighter band, then a rough underside.
 const strata=[[0,.985,0x33251a],[.12,.995,0x46321f],[.3,.98,0x6e4e30],[.48,.93,0x5f432a],[.66,.85,0x4a3320],[.84,.7,0x37261a],[1,.48,0x2a1d13],[1.1,0,0x20160e]];
 const rough=(a,s)=>.022*sin(a*7+s*6)+.018*sin(a*13-s*11)+.012*sin(a*23+s*17);
 strata.forEach(([s,width,shade],i)=>{
  const dirt=new T.Color(shade);
  for(let j=0;j<=sides;j++){
   const a=j/sides*2*PI,r=radius*width*(outline(a)+(i?rough(a,s):0)),wave=i?.074*depth*sin(a*4+s*9):0;
   const k=put(wide*r*cos(a),-.03*radius-s*depth+wave,r*sin(a),dirt,.62+.7*random());
   if(i&&j)ix.push(k-sides-2,k-sides-1,k,k-sides-2,k,k-1);
  }
 });
 const share=s=>{const i=strata.findIndex(row=>row[0]>=s),[a,b]=[strata[i-1],strata[i]];return a[1]+(b[1]-a[1])*(s-a[0])/(b[0]-a[0])};
 const stone=new T.Color(0x5d5347);
 for(let i=0;i<stones;i++){
  const a=2*PI*random(),s=.2+.5*random(),size=1.17*blade*(1+2.1*random()**2),r=radius*share(s)*(outline(a)+rough(a,s))-.4*size,y=-.03*radius-s*depth+.074*depth*sin(a*4+s*9);
  const first=xyz.length/3,shade=.6+.5*random();
  for(let p=0;p<=5;p++)for(let q=0;q<8;q++){
   const u=p/5*PI,w=q/8*2*PI,l=size*(.85+.3*random());
   put(wide*r*cos(a)+1.5*l*sin(u)*cos(w),y+l*cos(u),r*sin(a)+1.5*l*sin(u)*sin(w),stone,shade);
   if(p)ix.push(first+(p-1)*8+q,first+(p-1)*8+(q+1)%8,first+p*8+(q+1)%8,first+(p-1)*8+q,first+p*8+(q+1)%8,first+p*8+q);
  }
 }
 const greens=[0x8fae3c,0x5f9440,0xa9bf52,0x4f7f3a,0xc9c268];
 // The last blades stand on the edge and hang over it.
 const fringe=floor(blades*.42/sqrt(wide));
 for(let i=0;i<blades+fringe;i++){
  const over=i>=blades,a=over?2*PI*(i-blades+random())/fringe:2*PI*random();
  const r=radius*outline(a)*(over?.93+.06*random():min(1,sqrt(random())*1.02)),x=wide*r*cos(a),z=r*sin(a),y=soil(x,z);
  if(!over&&bare(x,z))continue;
  const rim=over?1:(r/radius)**6,h=height*(over?.35+.45*random():.45+.8*random()),lean=over?height*(.35+.55*random()):h*(.45*random()+.35*rim),b=over?a+.9*(random()-.5):random()<rim?a:2*PI*random(),w=blade*(.6+.7*random()),hang=over?height*(.3+.75*random()):0;
  tint.setHex(greens[floor(random()*greens.length)]);
  let last;
  for(let k=0;k<4;k++){
   const t=k/3,s=w*(1-t*t),cx=x+lean*(over?t:t*t)*cos(b),cz=z+lean*(over?t:t*t)*sin(b),light=bright*(over?.36+.46*t:.34+.86*t),up=h*t-hang*t*t;
   const p=put(cx-s*sin(b),y+up,cz+s*cos(b),tint,light),q=put(cx+s*sin(b),y+up,cz-s*cos(b),tint,light);
   if(k)ix.push(last,last+1,q,last,q,p);
   last=p;
  }
 }
 const petal=new T.Color(0xfff6dc),heart=new T.Color(0xf2b632);
 for(let i=0;i<flowers;i++){
  const a=2*PI*random(),r=radius*(.45+.5*random()),x=wide*r*cos(a),z=r*sin(a),y=soil(x,z)+height*(.75+.4*random()),s=1.83*blade;
  if(bare(x,z))continue;
  const c=put(x,y+.3*s,z,heart,1);
  for(let k=0;k<12;k++){const b=k*PI/6,q=k%2?.45:1;put(x+s*q*cos(b),y,z+s*q*sin(b),k%2?heart:petal,1)}
  for(let k=0;k<12;k++)ix.push(c,c+1+k,c+1+(k+1)%12);
 }
 const mesh=new T.Mesh(geometry(xyz,rgb,ix),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.92}));
 mesh.receiveShadow=true;mesh.geometry.userData.ground=true;mesh.soil=soil;
 return mesh;
}

// Where the stalk of the marked leaf meets its twig.
const PETIOLE=v3(-.153,-1.98,.016);
// The point of the blade that shows a given place of its picture. The largest brown spot is
// at .73, .585 and the next one at .27, .6.
const onLeaf=(leaf,x,y)=>{
 const g=leaf.children[0].geometry,uv=g.attributes.uv,p=g.attributes.position;
 let best=0,near=9;
 for(let i=0;i<uv.count;i++){const d=(uv.getX(i)-x)**2+(uv.getY(i)-y)**2;if(d<near){near=d;best=i}}
 return v3().fromBufferAttribute(p,best);
};
async function durianModel(){
 const [blade,bark]=await Promise.all([picture('leaf-surface.webp?v=2'),picture('bark.webp')]);
 return self.buildDurianModel(T,blade,bark);
}
// More fruit on the far side of the trunk.
function addFruit(canopy){
 const rind=canopy.children[2],trunk=v3(-.1,0,-.24);
 for(const [angle,y,size] of [[2.15,-.12,.92],[4.0,.14,.96]]){
  const ring=new T.Group(),more=new T.Mesh(rind.geometry,rind.material);
  ring.position.copy(trunk);ring.position.y=y;ring.rotation.y=angle;ring.scale.setScalar(size);
  more.position.copy(trunk).multiplyScalar(-1);more.position.y=0;
  ring.add(more);canopy.add(ring);
 }
}
function soften(root,reflection=.55){
 root.traverse(o=>{
  if(!o.isMesh)return;
  const m=o.material,solid=!m.transparent&&!m.isMeshBasicMaterial;
  if(!o.geometry.userData.ground){o.castShadow=solid;o.receiveShadow=solid}
  if('envMapIntensity' in m)m.envMapIntensity=reflection;
 });
}
function makeRenderer(canvas,anyGPU,exposure){
 const options={alpha:true,antialias:true,depth:true,stencil:false,premultipliedAlpha:true,powerPreference:'high-performance',failIfMajorPerformanceCaveat:!anyGPU};
 const context=canvas.getContext('webgl2',options);
 if(!context)throw Error('WebGL2');
 canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();postMessage({type:'failed',reason:'context lost'})});
 const renderer=new T.WebGLRenderer({canvas,context,...options});
 renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=exposure;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 return renderer;
}
/* All shaders side by side and before the first frame. One after the other, as they turn up in the frame, they
   hold up everything for two seconds and more on a Windows laptop. */
const prepare=(renderer,scene,camera)=>{
 scene.updateMatrixWorld(true);
 // Without this extension nobody can ask whether they are ready, and three.js would warn about it.
 if(!renderer.getContext().getExtension('KHR_parallel_shader_compile'))return renderer.compile(scene,camera);
 return Promise.race([renderer.compileAsync(scene,camera),new Promise(done=>setTimeout(done,8000))]);
};
function studio(renderer){
 // Large soft boxes for reflections, seen only by the materials.
 const room=new T.Scene();room.background=new T.Color(0x0d2230);
 const panel=(x,y,z,w,h,color,power)=>{
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(power),side:T.DoubleSide}));
  m.position.set(x,y,z);m.lookAt(0,0,0);room.add(m);
 };
 panel(-4,5,4,5,4,0xfff1d8,7);panel(5,3,3,3,5,0xbfe3ff,2.6);panel(5,2,-3,3,6,0x7fd0ff,4);
 panel(0,-5,0,9,9,0x2c5236,.9);panel(0,6,-2,8,4,0x9fc8ff,1.8);
 const maker=new T.PMREMGenerator(renderer),map=maker.fromScene(room,.04).texture;
 maker.dispose();
 return map;
}
