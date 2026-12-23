// Each illustration has its own timeline. The figures are schematic, not measured data.
window.projectTour=(()=>{
 'use strict';
 const span=6;
 const stories={
  leaf:{
   subject:tr('Quan sát lá sầu riêng','Inspecting a durian leaf'),
   steps:tr([
    ['Tìm lá','Lá có đốm','Tìm dấu hiệu bất thường trên cây','Khung ngắm hướng vào một lá có đốm nâu giữa tán sầu riêng. Đây là lá cần quan sát kỹ hơn.'],
    ['Phóng to','Đốm nâu','Quan sát mặt lá ở cự ly gần','Khi camera tiến gần, có thể thấy những mảng nâu với viền vàng. Ảnh cận cảnh giúp người trồng đối chiếu màu sắc và hình dạng từng đốm.'],
    ['Phân vùng','Vùng cần kiểm tra','Đối chiếu vùng đánh dấu với lá thật','Viền sáng khoanh các đốm trong hình minh họa. Ứng dụng phân loại ảnh lá và làm nổi bật vùng ảnh ảnh hưởng đến dự đoán để người trồng kiểm tra.']
   ],[
    ['Find a leaf','Spotted leaf','Find an unusual leaf in the canopy','The viewfinder picks out a leaf with brown spots among the durian branches. This is the leaf to examine more closely.'],
    ['Zoom in','Brown spot','Inspect the leaf up close','The closer view reveals brown patches with yellow edges. A close-up helps the grower compare the shapes and colors of individual spots.'],
    ['Highlight','Area to inspect','Compare the highlights with the leaf','The outline traces the spots in this illustration. The app classifies a leaf photo and highlights areas that influenced its prediction for the grower to check.']
   ]),
   note:tr('Chuyển động camera và đường viền vết bệnh là minh họa. Mô hình hiện phân loại ảnh lá.','The camera motion and spot outlines are illustrative. The current model classifies leaf photos.')
  },
  hive:{
   subject:tr('Từ tiếng ong đến cảnh báo cho người nuôi','From hive audio to a beekeeper alert'),
   steps:tr([
    ['Tại tổ','Cửa tổ ong','Ong ra vào tổ','Khi ong thợ bay ra vào cửa tổ, âm thanh của cả đàn thay đổi. Dự án tìm hiểu liệu tiếng ong có giúp nhận ra đàn mất chúa hay không.'],
    ['Thu âm','Tín hiệu âm thanh','Từ tiếng ong đến dữ liệu','Micro thu tiếng ong gần cửa tổ. Máy phân tích các đặc trưng âm thanh để tìm dấu hiệu đàn mất chúa hoặc chưa chấp nhận chúa mới.'],
    ['Cảnh báo','Báo cáo mẫu','Người nuôi nhận cảnh báo','“Đàn có dấu hiệu mất chúa. Hãy kiểm tra tổ.” Đây là ví dụ về thông báo trên điện thoại để người nuôi biết nên kiểm tra tổ nào trước.']
   ],[
    ['At the hive','Hive entrance','Bees enter and leave the hive','The sound of the colony changes as workers fly in and out. Can these sounds help reveal signs that the colony has lost its queen?'],
    ['Record','Audio signal','Turning hive sounds into data','A microphone picks up the colony near the entrance. The model analyzes audio features for signs of queen loss or a new queen that the colony has yet to accept.'],
    ['Alert','Sample report','An alert for the beekeeper','“Possible queen loss. Please check the hive.” This sample phone alert helps the beekeeper decide which colony to inspect first.']
   ]),
   note:tr('Cảnh báo trên điện thoại minh họa mục tiêu ứng dụng. Nghiên cứu dùng bản ghi từ bốn tổ. Người nuôi cần kiểm tra trực tiếp để xác nhận.','The phone alert illustrates a proposed use. The study used recordings from four hives. A beekeeper must inspect the colony to confirm its condition.')
  },
  health:{
   subject:tr('Đột quỵ do tắc mạch','Ischemic stroke'),
   steps:tr([
    ['Dòng máu','Máu lên não','Máu mang oxy đến não','Các chấm sáng di chuyển theo dòng máu. Khi động mạch thông suốt, máu đưa oxy và dưỡng chất đến các tế bào não.'],
    ['Tắc mạch','Cục máu đông','Dòng máu bị chặn','Cục máu đông ở điểm sáng màu vàng làm tắc một nhánh động mạch. Phần mạch phía sau nhạt màu vì lượng máu đến đó giảm.'],
    ['Thiếu oxy','Vùng não thiếu oxy','Tế bào não có thể bị tổn thương','Vùng não được đánh dấu nhận quá ít máu và oxy. Nếu dòng máu không được khôi phục kịp thời, tế bào não có thể chết. Đây là đột quỵ do thiếu máu não cục bộ.'],
    ['Biểu hiện','Mất thăng bằng','Người bệnh có thể đột ngột ngã','Trong tình huống này, người bệnh yếu một bên và mất thăng bằng. Đột quỵ cũng có thể xảy ra khi người bệnh vẫn đứng được. Nếu nghi đột quỵ ở Việt Nam, hãy gọi 115 ngay.']
   ],[
    ['Blood flow','Blood supply','Blood brings oxygen to the brain','The moving dots follow the bloodstream. An open artery delivers oxygen and nutrients to brain cells.'],
    ['Blockage','Blood clot','A clot blocks the flow','The yellow marker shows a blood clot blocking an artery. The vessel beyond the clot fades to indicate reduced blood flow.'],
    ['Low oxygen','Low oxygen','Brain cells can be damaged','The highlighted area receives too little blood and oxygen. If blood flow is not restored quickly, brain cells can die. This is an ischemic stroke.'],
    ['Symptoms','Loss of balance','A sudden fall is possible','This person develops weakness on one side and loses balance. A stroke can also occur without a fall. If you suspect a stroke in Vietnam, call 115 immediately.']
   ]),
   note:tr('Đây là tình huống minh họa. Dự án AI nghiên cứu tiền sử đột quỵ qua dữ liệu khảo sát và không dùng để chẩn đoán.','This animation illustrates one type of stroke. The AI study analyzes self-reported stroke history in survey responses. The illustration is not used for diagnosis.')
  },
  m1:{
   subject:tr('Mô phỏng trên nộm','Manikin simulation'),
   steps:tr([
    ['Dị vật','Vị trí dị vật','Dị vật cản đường thở','Vòng sáng đánh dấu dị vật màu cam trong đường thở của nộm. Dị vật ở vị trí này có thể cản không khí đi vào phổi.'],
    ['Hỗ trợ','Máy minh họa','Người hỗ trợ thao tác trên nộm','Người hỗ trợ cầm máy bằng hai tay. Vòng sáng đánh dấu thời điểm máy hoạt động trong cảnh mô phỏng.'],
    ['Thoát ra','Đường đi của dị vật','Mục tiêu đưa dị vật ra ngoài','Dị vật màu cam di chuyển lên, thoát khỏi miệng nộm rồi rơi xuống. Vệt sáng cho thấy đường đi của dị vật.']
   ],[
    ['Obstruction','Foreign object','An object blocks the airway','The orange marker represents an object lodged in the manikin’s airway. In a person, this can obstruct airflow to the lungs.'],
    ['Assistance','Concept device','A helper operates the device','The helper holds a fictional device with both hands. A glowing ring marks the moment it is activated in the animation.'],
    ['Exit','Object path','The intended outcome','The orange object travels up and out through the manikin’s mouth. The dotted line illustrates its intended path.']
   ]),
   note:tr('Mô phỏng ý tưởng trên nộm. Thiết bị chỉ mang tính minh họa. Đây không phải kết quả thử nghiệm hay hướng dẫn sơ cứu.','Concept illustration on a manikin. The device is fictional. This is not a test result or first aid guidance.')
  }
 };
 const symbol=path=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
 const playIcon=symbol('M7 4l12 8-12 8z'),pauseIcon=symbol('M8 5v14M16 5v14');
 function markup(id,image,description){
  const {subject,steps,note}=stories[id];
  return `<figure class="agri-demo project-tour" data-step="0" aria-label="${subject}">
   <div class="agri-stage" data-agri="${id}">
    <img src="assets/${image}.webp${id==='m1'?'?v=closeup5':''}" alt="${description}">
    <canvas hidden tabindex="0" aria-label="${description}. ${tr('Kéo hoặc dùng phím mũi tên để xoay. Phím cách để phát hoặc dừng.','Drag or use arrow keys to rotate. Press space to play or pause.')}"></canvas>
    <svg class="tour-pin" aria-hidden="true" hidden><path/><circle r="3"/></svg>
    <span class="tour-tag" hidden aria-hidden="true"></span>
    <span class="agri-status">${tr('Đang tải 3D…','Loading 3D…')}</span>
    <button type="button" hidden data-preview>${tr('Xem ảnh','View image')}</button>
    <div class="agri-controls" hidden>
     <button data-turn="left" aria-label="${tr('Xoay trái','Rotate left')}">${symbol('M8 5L3 10l5 5M3 10h11a6 6 0 0 1 0 12')}</button>
     <button data-turn="auto"></button>
     <button data-turn="right" aria-label="${tr('Xoay phải','Rotate right')}">${symbol('M16 5l5 5-5 5M21 10H10a6 6 0 0 0 0 12')}</button>
     <button data-turn="reset" aria-label="${tr('Xem lại từ đầu','Restart')}">${symbol('M4 5v6h6M4 11a8 8 0 1 1 2 7')}</button>
    </div>
   </div>
   <figcaption>
    <div class="tour-steps" role="group" aria-label="${tr('Chọn giai đoạn','Choose a stage')}">
     ${steps.map((s,i)=>`<button type="button" data-phase="${i}" aria-pressed="${i===0}"><b>0${i+1}</b>${s[0]}</button>`).join('')}
    </div>
    <div class="tour-copy" aria-live="off" aria-atomic="true">${steps.map((s,i)=>`<div aria-hidden="${i!==0}"><strong>${s[2]}</strong><p>${s[3]}</p></div>`).join('')}</div>
    <div class="tour-note">${note}</div>
   </figcaption>
  </figure>`;
 }
 function mount(root,preload,makeScene,file,revision){
  const id=root.dataset.agri,guide=root.closest('figure'),{steps,subject}=stories[id];
  const duration=span*steps.length;
  const $=sel=>guide.querySelector(sel);
  const status=$('.agri-status'),canvas=$('canvas'),photo=$('[data-preview]'),controls=$('.agri-controls');
  const tag=$('.tour-tag'),pin=$('.tour-pin'),line=pin.querySelector('path'),dot=pin.querySelector('circle');
  const spin=$('[data-turn=auto]'),copy=$('.tour-copy'),buttons=Array.from(guide.querySelectorAll('[data-phase]'));
  const reduced=document.documentElement.dataset.fx==='1';
  let playing=!reduced,still=false,live=true,ended=false,time=reduced?3:0,yaw=0,tilt=0,drag,step=-1;
  let renderer,stage,point,video,clipURL,frame=0,last=0,mode='loading';
  const active=()=>!ended&&root.isConnected&&root.closest('dialog')?.open;
  function captions(){
   const index=Math.min(steps.length-1,Math.floor(time/span));
   if(index!==step){
    step=index;
    guide.dataset.step=index;
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)));
    tag.textContent=steps[index][1];
    Array.from(copy.children).forEach((el,i)=>el.setAttribute('aria-hidden',String(i!==index)));
   }
   buttons[index].style.setProperty('--fill',(time/span-index)*100+'%');
  }
  function label(x,y){
   pin.removeAttribute('hidden');tag.hidden=false;
   const w=root.clientWidth,h=root.clientHeight;
   const endX=tag.offsetLeft+tag.offsetWidth/2,endY=tag.offsetTop+tag.offsetHeight/2;
   const startX=Math.max(5,Math.min(w-5,x)),startY=Math.max(5,Math.min(h-48,y));
   const narrow=tag.offsetTop<25,left=tag.offsetLeft<w/2;
   const elbowX=narrow?endX:endX+(left?1:-1)*tag.offsetWidth*.58;
   const elbowY=narrow?endY+tag.offsetHeight*.8:endY;
   const route=narrow&&id==='m1'&&step===1
    ?`H${Math.min(w*.105,startX)} V${elbowY} H${endX}`
    :`L${elbowX} ${elbowY}`;
   line.setAttribute('d',`M${startX} ${startY} ${route} L${endX} ${endY}`);
   dot.setAttribute('cx',startX);dot.setAttribute('cy',startY);
  }
  function paint(){
   if(ended||still)return;
   captions();
   if(mode==='3d'){
    const {scene,model,camera,pivot}=stage;
    pivot.rotation.set(tilt,yaw+(playing ? .11*Math.sin(time*Math.PI/9):0),0,'YXZ');
    model.tick(time,time/span);renderer.render(scene,camera);
    model.group.localToWorld(point.copy(model.focus)).project(camera);
    label(canvas.offsetLeft+(point.x+1)*canvas.clientWidth*.5,canvas.offsetTop+(1-point.y)*canvas.clientHeight*.5);
   }else if(mode==='video'&&video.readyState>=2){
    // Interpolate only inside this step. Crossing a step may change the subject.
    const sample=time*5,i=Math.floor(sample),a=anchors[id][i];
    const b=anchors[id][Math.min((step+1)*span*5-1,i+1)];
    const size=Math.min(video.clientWidth,video.clientHeight);
    const offset=axis=>size*((a[axis]+(b[axis]-a[axis])*(sample-i))/1000-.5);
    label(video.offsetLeft+video.clientWidth/2+offset(0),video.offsetTop+video.clientHeight/2+offset(1));
   }
  }
  const running=()=>playing&&!still&&live&&active()&&!document.hidden&&mode!=='loading';
  function tick(now){
   frame=0;
   if(!running())return;
   if(!last||now-last>=40){
    if(mode==='video')time=Math.min(duration-.001,video.currentTime);
    else if(last)time=(time+Math.min(.7,(now-last)/1000))%duration;
    last=now;paint();
   }
   frame=requestAnimationFrame(tick);
  }
  function update(){
   cancelAnimationFrame(frame);frame=last=0;
   spin.innerHTML=playing?pauseIcon+tr('Tạm dừng','Pause'):playIcon+tr('Phát','Play');
   spin.setAttribute('aria-pressed',String(playing));
   copy.setAttribute('aria-live',playing?'off':'polite');
   if(running()){
    if(video)video.play().catch(e=>{if(e.name!=='AbortError'&&running()){playing=false;update()}});
    frame=requestAnimationFrame(tick);
   }else video?.pause();
  }
  function pause(){
   if(playing&&mode==='3d')yaw+=.11*Math.sin(time*Math.PI/9);
   playing=false;update();
  }
  function seek(seconds){
   time=seconds;yaw=tilt=0;
   if(video&&video.readyState)video.currentTime=time;
   last=0;paint();
  }
  for(const b of buttons)b.onclick=()=>{
   if(still)showPhoto(false);
   const index=Number(b.dataset.phase);
   const pausedPose=index===3 ? .67 : (id==='m1'&&index===2 ? .57 : .5);
   seek(span*(index+(playing?0:pausedPose)));update();
  };
  function turn(action){
   if(action==='auto'){
    if(playing)pause();
    else{yaw=tilt=0;playing=true;update()}
   }else if(action==='reset'){
    seek(0);update();
   }else if(mode==='3d'){
    pause();yaw+=(action==='right'?1:-1)*Math.PI/7;paint();
   }
  }
  controls.onclick=e=>{const b=e.target.closest('[data-turn]');if(b)turn(b.dataset.turn)};
  function showPhoto(flag){
   still=flag;
   guide.classList.toggle('tour-photo',flag);
   canvas.hidden=flag||mode!=='3d';
   if(video)video.hidden=flag;
   pin.toggleAttribute('hidden',flag);tag.hidden=controls.hidden=flag;
   photo.textContent=flag?(mode==='3d'?tr('Xem 3D','View 3D'):tr('Mô phỏng','Animation')):tr('Xem ảnh','View image');
   status.textContent=flag?tr('Ảnh minh họa','Illustration'):mode==='3d'?tr('Kéo để xoay','Drag to rotate'):tr('Mô phỏng','Animation');
   if(!flag)fit();
   update();
  }
  photo.onclick=()=>showPhoto(!still);
  function fit(){
   if(ended||still)return;
   if(mode==='3d'){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const cam=stage.camera;
    cam.aspect=w/h;cam.position.z=5.55*Math.max(1,1.03/cam.aspect);
    cam.updateProjectionMatrix();renderer.setSize(w,h,false);
   }
   paint();
  }
  function release(){
   if(!renderer)return;
   const parts=new Set();
   stage?.model.group.traverse(o=>{
    if(o.geometry)parts.add(o.geometry);
    if(o.material)for(const m of [].concat(o.material)){if(m.map)parts.add(m.map);parts.add(m)}
   });
   for(const p of parts)p.dispose();
   stage?.scene.traverse(o=>o.shadow?.dispose());
   canvas.removeEventListener('webglcontextlost',fallback);
   renderer.dispose();renderer.forceContextLoss();renderer=null;
  }
  function fallback(){
   if(!active()||video)return;
   release();
   pin.setAttribute('hidden','');canvas.hidden=tag.hidden=true;
   mode='loading';
   video=document.createElement('video');
   video.muted=true;video.playsInline=true;video.loop=true;video.disablePictureInPicture=true;
   video.preload='auto';video.hidden=true;video.setAttribute('aria-label',subject);
   canvas.after(video);
   video.onloadeddata=()=>{
    if(!active())return;
    mode='video';
    for(const b of ['left','right'])$('[data-turn='+b+']').hidden=true;
    video.currentTime=time;photo.hidden=false;showPhoto(still);
   };
   video.onseeked=()=>{if(!ended)paint()};
   video.onerror=()=>{
    if(!active())return;
    mode='image';playing=false;update();
    status.textContent=tr('Ảnh minh họa','Illustration');
    pin.setAttribute('hidden','');video.hidden=controls.hidden=tag.hidden=photo.hidden=true;
   };
   // A local object URL permits frame-accurate seeking on hosts without byte ranges.
   const src='assets/'+file+'-guide.mp4'+revision;
   fetch(src).then(r=>{
    if(!r.ok)throw Error('Guide unavailable');
    return r.blob();
   }).then(blob=>{
    if(!active())return;
    clipURL=URL.createObjectURL(blob);video.src=clipURL;
   }).catch(()=>{if(active())video.src=src});
  }
  async function load(){
   const gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
   if(!gl)return fallback();
   await preload(id);
   if(!active())return;
   stage=makeScene(id);
   renderer=new THREE.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true});
   renderer.shadowMap.enabled=id==='m1';renderer.shadowMap.type=THREE.PCFSoftShadowMap;
   renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65));
   point=new THREE.Vector3();
   mode='3d';photo.hidden=false;showPhoto(false);
   canvas.addEventListener('webglcontextlost',fallback,{once:true});
   canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    pause();canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,yaw,tilt};
   };
   canvas.onpointermove=e=>{
    if(!drag||!canvas.hasPointerCapture(e.pointerId))return;
    yaw=drag.yaw+(e.clientX-drag.x)*.014;
    tilt=Math.min(.8,Math.max(-.8,drag.tilt+(e.clientY-drag.y)*.012));paint();
   };
   canvas.onlostpointercapture=()=>{drag=null};
   canvas.onkeydown=e=>{
    const action={ArrowLeft:'left',ArrowRight:'right',Home:'reset',' ':'auto'}[e.key];
    if(action){e.preventDefault();turn(action)}
   };
  }
  const resize=new ResizeObserver(fit);
  const watch=new IntersectionObserver(([e])=>{live=e.isIntersecting;update()});
  resize.observe(root);watch.observe(root);
  document.addEventListener('visibilitychange',update);
  captions();load().catch(fallback);
  return ()=>{
   ended=true;cancelAnimationFrame(frame);resize.disconnect();watch.disconnect();
   document.removeEventListener('visibilitychange',update);
   if(video){video.pause();video.removeAttribute('src');video.load()}
   if(clipURL)URL.revokeObjectURL(clipURL);
   release();
  };
 }
 // Projected locations for browsers using the prerecorded fallback, sampled at 5 Hz.
 const anchors={"health":[[424,451],[424,451],[424,451],[424,451],[424,451],[424,451],[424,451],[424,451],[424,451],[424,451],[424,451],[424,451],[424,451],[424,451],[424,451],[424,451],[424,451],[424,451],[424,451],[424,451],[424,451],[424,451],[424,451],[424,451],[424,451],[424,451],[424,451],[424,451],[424,451],[424,451],[438,343],[448,342],[465,340],[487,342],[511,348],[534,351],[555,345],[568,339],[574,337],[574,337],[574,337],[574,337],[574,337],[574,337],[574,337],[574,337],[574,337],[574,337],[574,337],[574,337],[574,337],[574,337],[574,337],[574,337],[574,337],[574,337],[574,337],[574,337],[574,337],[574,337],[709,289],[709,289],[709,289],[709,289],[709,289],[709,289],[709,289],[709,289],[709,289],[709,289],[709,289],[709,289],[709,289],[709,289],[709,289],[709,289],[709,289],[709,289],[709,289],[709,289],[709,289],[709,289],[709,289],[709,289],[709,289],[709,289],[709,289],[709,289],[709,289],[709,289],[704,279],[691,251],[670,216],[621,192],[628,155],[640,135],[643,135],[644,134],[641,133],[626,133],[594,133],[575,136],[608,139],[642,145],[611,152],[557,165],[520,188],[490,229],[456,295],[386,421],[298,535],[204,621],[173,793],[174,800],[175,808],[175,809],[174,808],[174,807],[174,806],[275,663]],"m1":[[406,481],[406,480],[406,480],[406,480],[406,480],[406,480],[406,480],[406,481],[406,481],[406,481],[406,482],[406,482],[406,482],[406,482],[406,482],[406,481],[406,481],[406,480],[406,480],[406,480],[406,480],[406,480],[406,480],[406,481],[406,481],[406,481],[406,482],[406,482],[406,482],[406,482],[322,777],[323,775],[324,774],[325,773],[326,773],[327,772],[328,771],[329,770],[329,770],[329,769],[330,769],[330,769],[330,769],[330,768],[330,767],[331,765],[332,763],[333,761],[334,759],[335,757],[336,755],[337,753],[338,751],[339,749],[339,748],[340,747],[340,747],[340,746],[340,746],[340,746],[406,482],[405,472],[401,445],[395,414],[381,398],[366,396],[350,390],[343,389],[340,389],[334,387],[321,381],[301,373],[276,363],[248,355],[220,353],[192,361],[167,382],[144,412],[123,452],[106,494],[93,540],[83,579],[105,595],[204,563],[317,517],[392,486],[403,481],[403,481],[403,481],[403,481]],"leaf":[[686,526],[684,526],[682,526],[680,526],[678,526],[676,527],[674,527],[672,527],[669,527],[667,527],[665,527],[663,527],[661,527],[660,527],[658,527],[656,527],[655,527],[654,527],[653,527],[652,527],[652,527],[652,527],[652,527],[652,527],[652,527],[653,527],[653,527],[654,527],[657,527],[663,529],[670,531],[678,534],[685,537],[692,541],[696,545],[697,550],[694,554],[687,558],[675,562],[660,566],[641,570],[619,573],[597,576],[573,578],[551,581],[530,582],[513,584],[500,585],[493,586],[491,586],[491,586],[491,586],[491,585],[490,585],[490,584],[489,583],[489,582],[489,580],[489,579],[488,578],[488,577],[488,576],[488,575],[489,574],[489,573],[489,573],[490,573],[490,573],[491,573],[491,573],[491,573],[492,573],[492,573],[492,573],[493,573],[493,573],[493,573],[493,573],[493,573],[492,573],[492,573],[492,573],[492,573],[500,573],[554,573],[634,570],[704,562],[738,551],[730,539],[702,530]],"hive":[[326,681],[328,681],[329,681],[331,681],[332,681],[333,682],[334,682],[335,682],[335,682],[334,682],[333,682],[332,681],[331,681],[329,681],[328,681],[326,681],[324,680],[323,680],[321,680],[320,680],[319,680],[318,680],[318,680],[318,680],[318,680],[319,680],[314,665],[303,631],[286,584],[267,531],[714,652],[706,611],[698,574],[692,546],[690,533],[691,533],[691,533],[691,533],[691,533],[691,533],[691,533],[690,533],[689,533],[689,533],[688,533],[687,533],[685,533],[685,533],[684,533],[683,532],[682,532],[682,532],[682,532],[682,532],[682,532],[670,536],[639,546],[592,561],[536,579],[476,599],[312,529],[337,530],[376,536],[424,553],[475,589],[525,641],[567,697],[597,739],[609,756],[564,737],[567,740],[570,743],[563,740],[564,743],[567,747],[565,747],[564,749],[565,751],[564,753],[563,754],[564,755],[564,756],[563,756],[564,756],[566,754],[602,729],[670,683],[752,627],[831,572],[891,530]]};
 return {markup,mount};
})();
