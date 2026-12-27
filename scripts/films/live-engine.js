/* The scene of a project film, drawn while the visitor looks at it and turned as he likes. It is the stage of the
   film itself: the same models, the same light and the same second. live.js on the page sends the moment and
   the view, and gets a picture back. */
importScripts('engine.js'+self.location.search);
let at=t=>t,things=null;
/* On the first screen the scene stands beside the words and runs at its own pace, see opening-plan.js. The page
   always learns where the things are that it puts a name on. */
function begin({name,shape,things:named}){
 if(!shape){things=named||null;return open({name,W:1280,H:800})}
 importScripts('/scripts/films/opening-plan.js');const {views,pace,sizes,warp,names}=self.openingPlan,[W,H]=sizes[shape];
 orbit.part=[W,H,0,0];things=names[name].map(([thing])=>thing);
 return open({name,W,H,view:views[name][shape]}).then(info=>{at=warp(info.steps,pace[name]);return info});
}
const placeOf=thing=>{const find=self.anchors?.[thing];if(!find)return null;const p=v3();find(p);p.project(camera);return p.z<1?[(p.x+1)/2,(1-p.y)/2]:null};
onmessage=async({data:d})=>{
 try{
  if(d.type==='open'){orbit={turn:0,tilt:0,near:1,room:null};await begin(d);postMessage({type:'ready'});return}
  if(canvas.width!==d.W||canvas.height!==d.H){renderer.setSize(d.W,d.H,false);sheetOf.width=d.W;sheetOf.height=d.H}
  // part: how large the whole film would be in this frame, and where its cut-out begins.
  Object.assign(orbit,{turn:d.turn,tilt:d.tilt,near:d.near});if(d.part)orbit.part=[d.part[0]*d.W,d.part[1]*d.H,d.part[2]*d.W,d.part[3]*d.H];
  frame(clamp(at(d.t),0,total-.001));
  // Seen from the side or from behind, a thing may stand behind others. Then it goes without its name.
  const round=abs(((d.turn+PI)%(2*PI)+2*PI)%(2*PI)-PI)>1.1;
  const picture=(direct?canvas:sheetOf).transferToImageBitmap();postMessage({type:'picture',picture,t:d.t,room:orbit.room,places:things?.map(thing=>round?null:placeOf(thing))},[picture]);
 }catch(error){postMessage({type:'failed',reason:String(error?.stack||error)})}
};
