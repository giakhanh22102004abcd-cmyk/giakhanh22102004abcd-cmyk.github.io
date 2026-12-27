// node geo.mjs cast.json [id ...] : reads the avatars of a cast and writes their shapes as raw arrays to OUT/<id>.json
import fs from 'node:fs';import {lab} from './lab.mjs';const OUT=process.env.OUT||'/tmp/people';fs.mkdirSync(OUT,{recursive:true});const cast=JSON.parse(fs.readFileSync(process.argv[2])),only=process.argv.slice(3);
const {page,close}=await lab();
await page.evaluate(()=>{window.cache={};window.read=async path=>{if(cache[path])return cache[path];
 const name=path.split('/').pop(),b=await(await fetch('/repo/Assets/Avatars/'+path+'/Export/'+name+'_facial.fbx')).arrayBuffer(),g=new FBXLoader().parse(b,'');g.updateMatrixWorld(true);const meshes=[];g.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o)});
 const s=meshes.sort((a,b)=>b.geometry.attributes.position.count-a.geometry.attributes.position.count)[0],G=s.geometry,n=G.attributes.position.count,P=new Float32Array(n*3),N=new Float32Array(n*3),nm=new T.Matrix3().getNormalMatrix(s.bindMatrix),v=new T.Vector3();
 for(let i=0;i<n;i++){v.fromBufferAttribute(G.attributes.position,i).applyMatrix4(s.bindMatrix).toArray(P,3*i);v.fromBufferAttribute(G.attributes.normal,i).applyMatrix3(nm).normalize().toArray(N,3*i)}
 const bones=s.skeleton.bones.map((q,i)=>({name:q.name.replace('Bip01_','').replace('Bip01','Root'),up:s.skeleton.bones.indexOf(q.parent),m:s.skeleton.boneInverses[i].clone().invert().toArray()}));
 const mats=[].concat(s.material).map(m=>m.name),part=new Uint8Array(n);for(const q of G.groups)for(let i=q.start;i<q.start+q.count;i++)part[i]=/head/.test(mats[q.materialIndex])?1:/opac/.test(mats[q.materialIndex])?2:/body/.test(mats[q.materialIndex])?0:3;
 const morph={},dict=s.morphTargetDictionary||{},want={blinkL:/AK_09_EyeBlinkLeft/,blinkR:/AK_10_EyeBlinkRight/,smileL:/AK_\d+_MouthSmileLeft/,smileR:/AK_\d+_MouthSmileRight/,brow:/AK_03_BrowInnerUp/,frownL:/AK_30_MouthFrownLeft/,frownR:/AK_31_MouthFrownRight/,jaw:/AK_25_JawOpen/,squintL:/AK_19_EyeSquintLeft/,squintR:/AK_20_EyeSquintRight/,round:/AK_32_MouthFunnel/,browDownL:/AK_01_BrowDownLeft/,browDownR:/AK_02_BrowDownRight/};
 const lin=new T.Matrix3().setFromMatrix4(s.bindMatrix);
 for(const [k,re] of Object.entries(want)){const key=Object.keys(dict).find(x=>re.test(x));if(!key){morph[k]=null;continue}const A=G.morphAttributes.position[dict[key]],d=new Float32Array(n*3);for(let i=0;i<n;i++){v.fromBufferAttribute(A,i);if(!G.morphTargetsRelative){v.x-=G.attributes.position.getX(i);v.y-=G.attributes.position.getY(i);v.z-=G.attributes.position.getZ(i)}v.applyMatrix3(lin).toArray(d,3*i)}morph[k]=d}
 return cache[path]={n,P,N,uv:G.attributes.uv.array,J:G.attributes.skinIndex.array,W:G.attributes.skinWeight.array,part,bones,mats,morph,others:meshes.slice(1).map(m=>[m.name,m.geometry.attributes.position.count/3])}}});
for(const [id,c] of Object.entries(cast)){if(only.length&&!only.includes(id))continue;
 const r=await page.evaluate(async c=>{
  const body=await read(c.body),head=await read(c.head||c.body),B=body.bones,byName=new Map(B.map((b,i)=>[b.name,i])),out={bones:B,P:[],N:[],uv:[],J:[],W:[],part:[],morph:Object.fromEntries(Object.keys(body.morph).map(k=>[k,[]]))};
  // A head from another figure is brought from its own bones to the bones of this body.
  const MB=B.map(b=>new T.Matrix4().fromArray(b.m)),H=head.bones.map(b=>{const i=byName.get(b.name);return {i,m:i===undefined?null:MB[i].clone().multiply(new T.Matrix4().fromArray(b.m).invert())}}),v=new T.Vector3(),w=new T.Vector3(),q=new T.Vector3();
  const take=(src,parts,map)=>{for(let t=0;t<src.n;t+=3){if(!parts.includes(src.part[t]))continue;for(let k=0;k<3;k++){const i=t+k;
   if(map){v.set(0,0,0);w.set(0,0,0);let s=0;for(let a=0;a<4;a++){const x=src.W[4*i+a];if(!x)continue;const h=map[src.J[4*i+a]];q.fromArray(src.P,3*i).applyMatrix4(h.m);v.addScaledVector(q,x);q.fromArray(src.N,3*i).transformDirection(h.m);w.addScaledVector(q,x);s+=x}v.multiplyScalar(1/s);w.normalize();out.P.push(v.x,v.y,v.z);out.N.push(w.x,w.y,w.z)}
   else{out.P.push(src.P[3*i],src.P[3*i+1],src.P[3*i+2]);out.N.push(src.N[3*i],src.N[3*i+1],src.N[3*i+2])}
   out.uv.push(src.uv[2*i],src.uv[2*i+1]);out.part.push(src.part[i]);for(let a=0;a<4;a++){const j=src.J[4*i+a];out.J.push(map?map[j].i:j);out.W.push(src.W[4*i+a])}
   for(const m in out.morph){const d=src.morph[m];if(d)out.morph[m].push(d[3*i],d[3*i+1],d[3*i+2]);else out.morph[m].push(0,0,0)}}}};
  // Where the hands of the head's own figure lie in its picture: from there comes the tone of its skin.
  const fist=new Set(head.bones.map((b,i)=>/Hand$/.test(b.name)?i:-1).filter(i=>i>=0)),hands=[];for(let i=0;i<head.n;i++){if(head.part[i])continue;let x=0;for(let a=0;a<4;a++)if(fist.has(head.J[4*i+a]))x+=head.W[4*i+a];if(x>.6)hands.push(head.uv[2*i],head.uv[2*i+1])}
  // The own chest of this body, where its old head ended: it fills the open collar under the new head.
  const chest={P:[],N:[],J:[],W:[]};if(head!==body)for(let t=0;t<body.n;t+=3){if(body.part[t]!==1)continue;for(let k=0;k<3;k++){const i=t+k;for(let c=0;c<3;c++){chest.P.push(body.P[3*i+c]);chest.N.push(body.N[3*i+c])}for(let a=0;a<4;a++){chest.J.push(body.J[4*i+a]);chest.W.push(body.W[4*i+a])}}}
  take(body,[0,3]);take(head,[1,2],head===body?null:H);const r=x=>Math.round(x*1e4)/1e4;
  return {hands,chest,bones:out.bones,P:out.P.map(r),N:out.N.map(r),uv:out.uv.map(r),J:out.J,W:out.W.map(r),part:out.part,morph:Object.fromEntries(Object.entries(out.morph).map(([k,a])=>[k,a.map(r)])),info:{body:body.mats,head:head.mats,others:body.others}}},c);
 fs.writeFileSync(`${OUT}/${id}.json`,JSON.stringify(r));console.log(id,r.P.length/9,'triangles',JSON.stringify(r.info));
}
await close();process.exit(0);
