/* Real places for the films. The far view is one of the site's own photographs, thrown out of focus
   the way a lens does it, wrapped round the scene. The ground in front of it is modelled. */
async function plateOf(n){ // the four photographs in film-scenes.webp: 0 living room, 1 clinic, 2 durian orchard, 3 apiary
 const image=await createImageBitmap(await(await fetch('/assets/film-scenes.webp')).blob()),s=image.width/2,c=new OffscreenCanvas(s,s);
 c.getContext('2d').drawImage(image,(n%2)*s+5,floor(n/2)*s+5,s-10,s-10,0,0,s,s);return c;
}
/* radius: how far away the photograph stands. horizon: where eye level lies in it, from the top. */
async function outdoors(scene,{plate=2,radius=17,horizon=.66,eyeLevel=1.6,copies=4,power=1,soil=['#3c4a22','#5b5a2c','#2c3a1a','#6d6236'],near=6.4,blades=9000,height=.15,bare=()=>false,tint=[0x7f9f3a,0x5f8a38,0x97ad4b,0x4a7434,0xb5b05a]}={}){
 const picture=await plateOf(plate),map=new T.CanvasTexture(picture);map.colorSpace=T.SRGBColorSpace;map.wrapS=T.MirroredRepeatWrapping;map.repeat.set(copies,1);
 const wide=2*PI*radius/copies,wall=new T.Mesh(new T.CylinderGeometry(radius,radius,wide,96,1,true),new T.MeshBasicMaterial({map,side:T.BackSide,toneMapped:false,color:new T.Color(power,power,power),fog:false}));
 wall.position.y=eyeLevel+wide*(horizon-.5);scene.add(self.around=wall);
 // The ground: soil, moss and dry leaves, painted once and repeated.
 const c=new OffscreenCanvas(1024,1024),x=c.getContext('2d');x.fillStyle=soil[0];x.fillRect(0,0,1024,1024);
 const dab=(n,r0,r1,colours,a)=>{for(let i=0;i<n;i++){x.globalAlpha=a*(.4+.6*random());x.fillStyle=colours[floor(random()*colours.length)];const px=1024*random(),py=1024*random(),r=mix(r0,r1,random()**2),e=.5+.8*random(),t=PI*random();for(const dx of [-1024,0,1024])for(const dy of [-1024,0,1024]){if(px+dx<-r*2||px+dx>1024+r*2||py+dy<-r*2||py+dy>1024+r*2)continue;x.beginPath();x.ellipse(px+dx,py+dy,r,r*e,t,0,2*PI);x.fill()}}x.globalAlpha=1};
 dab(500,20,90,soil,.20);dab(2600,3,14,soil,.45);dab(2600,1,4,['#8a7a45','#a08a52','#6b5a34','#2a2614'],.55);dab(420,5,11,['#8d6a35','#a67c3c','#6e4e28','#7d8a3a'],.8);
 const earth=new T.CanvasTexture(c);earth.colorSpace=T.SRGBColorSpace;earth.wrapS=earth.wrapT=T.RepeatWrapping;earth.repeat.set(9,9);earth.anisotropy=8;
 const ground=new T.Mesh(new T.CircleGeometry(radius*.985,96),new T.MeshStandardMaterial({map:earth,bumpMap:earth,bumpScale:1.2,roughness:1,transparent:true}));ground.rotation.x=-PI/2;ground.receiveShadow=true;ground.material.userData.env=true;ground.material.envMapIntensity=.25;
 ground.material.onBeforeCompile=s=>{s.vertexShader='varying vec2 vFar;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFar=position.xy;');s.fragmentShader='varying vec2 vFar;\n'+s.fragmentShader.replace('#include <dithering_fragment>',`#include <dithering_fragment>\ngl_FragColor.a*=1.-smoothstep(${(radius*.42).toFixed(2)},${(radius*.93).toFixed(2)},length(vFar));`)};
 ground.renderOrder=-1;scene.add(ground);
 // Grass near the camera, blade by blade.
 const blade=new T.PlaneGeometry(.014,1,1,4),p=blade.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)+.5;p.setXYZ(i,p.getX(i)*(1-t*t*.92),t,.34*t*t)}blade.computeVertexNormals();
 const grass=new T.InstancedMesh(blade,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.9}),blades),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),tone=new T.Color();let n=0;
 for(let i=0;i<blades*3&&n<blades;i++){const a=2*PI*random(),r=near*sqrt(random()),gx=r*cos(a),gz=r*sin(a);if(bare(gx,gz)||random()<(r/near)**4*.8)continue;
  const h=height*(.35+1.1*random()**1.5);e.set((random()-.5)*.5,2*PI*random(),(random()-.5)*.5);q.setFromEuler(e);m.compose(v3(gx,-.005,gz),q,v3(.7+.9*random(),h,h));grass.setMatrixAt(n,m);tone.setHex(tint[floor(random()*tint.length)]).multiplyScalar(.55+.5*random());grass.setColorAt(n,tone);n++}
 grass.count=n;grass.receiveShadow=true;grass.castShadow=false;grass.frustumCulled=false;scene.add(grass);
 return {wall,ground,grass,picture};
}
/* A room: the photograph stands behind, a modelled floor runs up to it. */
async function indoors(scene,{plate=0,picture=null,far=5.2,size=9.4,floorAt=.60,power=1,wood=['#6e5a46','#8a735a','#58483a'],tiles=null}={}){
 picture??=await plateOf(plate);const map=new T.CanvasTexture(picture);map.colorSpace=T.SRGBColorSpace;map.wrapS=T.MirroredRepeatWrapping;
 // The wall goes all the way round, so that the view can turn. The picture stands in the middle of the back.
 const R=far*1.9,n=2*Math.round(PI*R/size);map.repeat.set(n,1);map.offset.x=.5-(n/2)%1;const wall=new T.Mesh(new T.CylinderGeometry(R,R,size,128,1,true),new T.MeshBasicMaterial({map,side:T.BackSide,toneMapped:false,color:new T.Color(power,power,power)}));
 wall.position.set(0,size*(floorAt-.5),R-far);scene.add(self.around=wall);
 const c=new OffscreenCanvas(1024,1024),x=c.getContext('2d');for(let i=0;i<8;i++){x.fillStyle=wood[i%wood.length];x.fillRect(0,i*128,1024,128);for(let k=0;k<90;k++){x.strokeStyle=`rgba(${random()<.5?'30,22,14':'190,160,120'},${.05+.10*random()})`;x.lineWidth=.6+1.6*random();const y=i*128+128*random();x.beginPath();x.moveTo(0,y);x.bezierCurveTo(300,y+6*(random()-.5),700,y+6*(random()-.5),1024,y);x.stroke()}x.fillStyle='#1d150e';x.fillRect(0,i*128,1024,2.5);const s=1024*random();x.fillRect(s,i*128,2.5,128)}
 // A clinic has tiles that can be wiped: sixty-five centimetres wide, hardly different from each other, with narrow joints.
 if(tiles){let r=77;const dice=()=>(r=(Math.imul(r,1664525)+1013904223)>>>0)/2**32;for(let i=0;i<16;i++){const u=i%4*256,v=(i>>2)*256;x.fillStyle=tiles[floor(dice()*tiles.length)];x.fillRect(u,v,256,256);
  for(let k=0;k<420;k++){x.fillStyle=dice()<.5?'rgba(255,255,255,.07)':'rgba(40,48,50,.06)';const q=1+2.6*dice()**2;x.fillRect(u+256*dice(),v+256*dice(),q,q)}}
  x.fillStyle='rgba(66,76,78,.62)';for(let i=0;i<4;i++){x.fillRect(i*256-1.5,0,3,1024);x.fillRect(0,i*256-1.5,1024,3)}x.fillRect(1022.5,0,1.5,1024);x.fillRect(0,1022.5,1024,1.5)}
 const boards=new T.CanvasTexture(c);boards.colorSpace=T.SRGBColorSpace;boards.wrapS=boards.wrapT=T.RepeatWrapping;boards.anisotropy=8;
 // The floor reaches the wall on every side. The wall is near at the back and far away to the sides and to the front, where only
 // somebody who turns the scene looks. Close to it the floor passes into the painted one.
 const wide=2*R-far+.3,many=5*wide/(far*1.25);boards.repeat.set(many,many);boards.offset.set(2.5-many/2,2.5-many/2);
 const ground=new T.Mesh(new T.CircleGeometry(wide,96),new T.MeshStandardMaterial({map:boards,roughness:.42,metalness:0,transparent:true}));ground.rotation.x=-PI/2;ground.receiveShadow=true;
 ground.material.onBeforeCompile=s=>{s.vertexShader='varying vec2 vFar;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFar=position.xy;');s.fragmentShader='varying vec2 vFar;\n'+s.fragmentShader.replace('#include <dithering_fragment>',`#include <dithering_fragment>
{float r=length(vFar),q=${(R-far).toFixed(3)}*vFar.y/max(r,.001),wall=sqrt(q*q+${(R*R-(R-far)**2).toFixed(3)})-q,k=smoothstep(${(far*1.05).toFixed(2)},${(far*1.6).toFixed(2)},wall);gl_FragColor.a*=1.-smoothstep(wall*mix(.62,.86,k),wall*mix(1.18,1.05,k),r);}`)};
 ground.renderOrder=-1;scene.add(ground);
 return {wall,ground,picture};
}
