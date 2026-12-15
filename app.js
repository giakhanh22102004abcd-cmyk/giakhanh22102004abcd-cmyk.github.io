'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const icon = i => '<svg aria-hidden="true"><use href="#'+i+'"/></svg>';
const email='giakhanh22102004abcd@gmail.com';
const gh='https://github.com/giakhanh22102004abcd-cmyk';
const notion='https://app.notion.com/p/';
const categories=['Tất cả','Vận hành','Nông nghiệp','Dự báo','Nghiên cứu'];
const projects=[
 {id:'attend',name:'AttendSift AI',cat:1,question:'Tin nhắn xin nghỉ và tăng ca có hay bị sót?',domain:'Chấm công',approach:'Tôi gom các tin nhắn báo công, nghỉ và tăng ca thành bảng công theo tháng. Bộ phận nhân sự có thể xem lý do của từng khoản cộng, trừ.',stack:'Python · Flask · PostgreSQL',result:'Hệ thống tổng hợp tin nhắn Chatwork thành tệp Excel gồm 5 trang tính, tách riêng nhân viên và cộng tác viên. Dự án có 542 bài kiểm thử.',notion:'AttendSift-AI-c0a9a2d450698389949d014128fe06c3',repo:'AttendSift-AI'},
 {id:'leaf',name:'Phân loại bệnh lá sầu riêng',cat:2,question:'Cây nào trong vườn cần được kiểm tra trước?',domain:'Thị giác máy tính',approach:'Từ ảnh lá, trái, cành hoặc thân cây, mô hình gợi ý tình trạng cần kiểm tra. Nhóm thử trên ảnh ở vườn khác để đo khả năng nhận biết khi điều kiện chụp thay đổi.',stack:'Python · PyTorch · scikit-learn · FastAPI',result:'Phiên bản 3 phân loại đúng 97,4% trên 2.637 ảnh kiểm thử từ 4 bộ dữ liệu. Với ảnh từ một vườn khác, độ chính xác tăng từ 42,5% lên 98,5% so với phiên bản 2.',notion:'Ph-n-lo-i-b-nh-l-s-u-ri-ng-1a99a2d450698315b3a981f905a10451',repo:'durian-leaf-disease-classification'},
 {id:'retail',name:'Dự báo doanh thu bán lẻ',cat:3,question:'Nên dự trù hàng hóa thế nào cho mùa tới?',domain:'Dự báo doanh thu',approach:'Tôi dự báo doanh thu và giá vốn theo ngày, sau đó đối chiếu sai số với cách dùng số liệu cùng ngày năm trước.',stack:'Python · LightGBM · pandas · SQL · SHAP',result:'Sai số dự báo thấp hơn 23% so với cách lấy doanh thu cùng ngày năm trước. Hệ số R² nằm trong khoảng 0,73 đến 0,80.',notion:'D-b-o-doanh-thu-b-n-l-3639a2d4506982d99a64018418438f0f',repo:'Retail-Analytics-Forecasting-main'},
 {id:'hive',name:'Phân loại âm thanh tổ ong',cat:2,question:'Có thể phát hiện dấu hiệu bất thường mà không mở tổ ong?',domain:'Phân tích âm thanh',approach:'Mô hình nghe âm thanh theo giờ để tìm dấu hiệu liên quan đến ong chúa. Nhóm đánh giá riêng trên những tổ chưa xuất hiện trong dữ liệu huấn luyện.',stack:'Python · scikit-learn · LightGBM · EfficientNet',result:'Trên các tổ nằm ngoài tập huấn luyện, mô hình đạt AUROC 0,81. Phương pháp cũ đạt từ 0,49 đến 0,52.',notion:'Ph-n-lo-i-m-thanh-t-ong-71f9a2d45069831b8726812e0b46d84c',repo:'beehive-audio-classification'},
 {id:'video',name:'AI-bproduction',cat:1,question:'Làm sao giảm số lần hỏi lại khi nhận yêu cầu làm video?',domain:'Sản xuất video',approach:'Khách chọn thể loại và điền câu hỏi trên web. Hệ thống chuyển yêu cầu sang quy trình sản xuất để đội ngũ có thể chỉnh từng đoạn.',stack:'Python · Vertex AI · Gemini · Veo · FFmpeg · PostgreSQL',result:'Quy trình xử lý 9 thể loại video bằng 3 ngôn ngữ. Đội sản xuất có thể duyệt và chỉnh sửa từng đoạn.',notion:'AI-bproduction-6369a2d4506982c6b500813897f9d177',repo:'AI-bproduction'},
 {id:'health',name:'Stroke Risk Explainer',cat:4,question:'Vì sao mô hình ưu tiên một hồ sơ sức khỏe?',domain:'AI có thể giải thích',approach:'Nhóm so sánh các mô hình xếp thứ tự mời khám và dùng SHAP để giải thích những yếu tố ảnh hưởng đến từng dự đoán.',stack:'Python · LightGBM · Optuna · SHAP · PyTorch · FastAPI · Claude API',result:'Trong 162.637 hồ sơ của năm kiểm thử, 35% hồ sơ được ưu tiên có chứa 80% số ca ghi nhận trong dữ liệu.',notion:'Stroke-Risk-Explainer-f539a2d45069836bbbc0014ea7b398a5',repo:'stroke-risk-explainer'},
 {id:'intern',name:'TTS Manager',cat:1,question:'Tuần nào đội ngũ sẽ thiếu thực tập sinh?',domain:'Quản lý nhân sự',approach:'Tôi tập hợp lịch thực tập, số buổi và tình trạng hồ sơ để nhân sự biết ai sắp kết thúc và lên kế hoạch bổ sung người.',stack:'Apps Script · JavaScript · Go',result:'Bảng điều phối cho biết hồ sơ còn thiếu, thời điểm kết thúc thực tập và nhu cầu nhân sự trong 12 tuần tới.',notion:'TTS-Manager-Qu-n-l-th-c-t-p-sinh-3d09a2d450698201a56681a1526034eb',repo:'D-n-HR-Hoanh-'},
 {id:'pdf',name:'Khánh AI Notebook',cat:1,question:'Tìm đúng đoạn trong hàng loạt tài liệu PDF bằng cách nào?',domain:'Tra cứu tài liệu',approach:'Tôi trích xuất nội dung bài giảng, lập chỉ mục và dùng BM25 để xếp hạng các đoạn phù hợp với từ khóa.',stack:'Python · Streamlit · PyMuPDF · BM25',result:'Thời gian tra cứu trong thử nghiệm khoảng 4 ms. Bộ 507 bài kiểm thử đạt độ phủ 96,6%.',notion:'Kh-nh-AI-Notebook-2759a2d4506982cca336811d545effdb',repo:'aio-main-'},
 {id:'yolo',name:'YOLO11 phát hiện người và đầu',cat:4,question:'Làm sao nhận biết người ở gần hoặc xa trong ảnh?',domain:'Thị giác máy tính',approach:'Dự án phát hiện người và vùng đầu trong ảnh, sau đó ước lượng khoảng cách tương đối để minh họa quy trình thị giác máy tính.',stack:'Python · YOLO11',result:'Quy trình được dùng làm bài thực hành môn Computer Vision',notion:'YOLO11-ph-t-hi-n-ng-i-v-u-9229a2d45069824bb3a48124e712a372'}
];
const highlights={
 attend:'Tạo bảng công Excel từ tin nhắn Chatwork, với 542 bài kiểm thử.',
 leaf:'Phân loại đúng 97,4% trên 2.637 ảnh kiểm thử.',
 retail:'Giảm 23% sai số so với dự báo theo cùng ngày năm trước.',
 hive:'Đạt AUROC 0,81 trên các tổ ngoài tập huấn luyện.',
 video:'Tạo video quảng cáo thuộc 9 thể loại bằng 3 ngôn ngữ.',
 health:'Dùng SHAP để giải thích dự đoán, đánh giá trên 162.637 hồ sơ.',
 intern:'Dự báo nhu cầu thực tập sinh trong 12 tuần.',
 pdf:'Tra cứu tài liệu trong khoảng 4 ms khi thử nghiệm.',
 yolo:'Minh họa cách ước lượng khoảng cách bằng ảnh.'
};
const disclaimer='Đây là kết quả nghiên cứu trên tập dữ liệu kiểm thử. Mô hình không dùng để chẩn đoán hoặc thay thế đánh giá của bác sĩ.';
const ext=(url,title,ico)=>'<a href="'+url+'" rel="noopener noreferrer" target="_blank">'+(ico?icon(ico):'')+title+'</a>';
const header=$('#header'),nav=$('#nav'),menu=$('.mobile-nav'),fx=$('.fx');
const prefer=matchMedia('(prefers-reduced-motion: reduce)');
const cpus=navigator.hardwareConcurrency||6,mem=navigator.deviceMemory||6;
const autoTier=navigator.connection?.saveData||cpus<3||mem<3?1:cpus<5||mem<4?2:3;
let tier=1,scene=null,kind='orchard',lastFrame=0,frame=0,particles=[],W,H,D;
let selectedFx=null;
try{selectedFx=localStorage.getItem('gk-effects')}catch{}
const dust=$('#dust'),ctx=dust.getContext('2d');
function reflow(){
 const r=dust.getBoundingClientRect();W=r.width;H=r.height;
 if(!W||!H||!ctx||tier===1)return;
 D=Math.min(devicePixelRatio||1,1.6);dust.width=Math.round(W*D);dust.height=Math.round(H*D);ctx.setTransform(D,0,0,D,0,0);
 particles=Array.from({length:Math.floor(Math.min(106,W/13)*(tier===3?1:.44))},(_,n)=>{
 const x=Math.random()*W,y=Math.random()*H;
 return {x,y,s:.35+Math.random()*1.48,p:Math.random()*6.28,v:Math.random()*.45+.15,light:n%5===0?'#f9cd75':'#7cf9df',a:x>.24*W&&x<.76*W&&y<.68*H?.14:.75}
 })
}
function animate(t){
 if(!ctx||tier===1||document.hidden||scrollY>H+25){frame=0;return}
 frame=requestAnimationFrame(animate);if(t-lastFrame<(tier===2?58:32))return;lastFrame=t;
 ctx.clearRect(0,0,W,H);
 for(const p of particles){const theta=p.p+t*.001*p.v;ctx.globalAlpha=p.a*(.5+.48*Math.cos(theta*2.4));ctx.fillStyle=p.light;ctx.beginPath();ctx.arc(p.x+Math.sin(theta)*11,p.y+Math.cos(theta)*14,p.s,0,6.3);ctx.fill()}
}
function runDust(){if(tier>1&&!frame&&scrollY<H+25&&!document.hidden)frame=requestAnimationFrame(animate)}
function setFX(){
 tier=selectedFx==='off'?1:selectedFx==='on'?Math.max(2,autoTier):prefer.matches?1:autoTier;
 document.documentElement.dataset.fx=tier;
 const label=tier===1?'Bật hiệu ứng':'Tắt hiệu ứng';
 fx.querySelector('span').textContent=label;fx.setAttribute('aria-label',label);fx.title=label;fx.setAttribute('aria-pressed',tier>1);
 if(frame)cancelAnimationFrame(frame);frame=0;reflow();runDust();
 scene?.setMotion(tier===3);
}
fx.onclick=()=>{selectedFx=tier===1?'on':'off';try{localStorage.setItem('gk-effects',selectedFx)}catch{}setFX()};
prefer.addEventListener?.('change',()=>{selectedFx=null;setFX()});
addEventListener('resize',()=>{reflow();runDust();if(innerWidth>740)menuOpen(false)},{passive:true});
document.addEventListener('visibilitychange',runDust);setFX();
function menuOpen(open){header.classList.toggle('expanded',open);menu.setAttribute('aria-expanded',open);menu.setAttribute('aria-label',open?'Đóng trình đơn':'Mở trình đơn');menu.innerHTML=icon(open?'close':'menu')}
menu.onclick=event=>{event.stopPropagation();menuOpen(!header.classList.contains('expanded'))};
document.addEventListener('click',e=>{if(header.classList.contains('expanded')&&!menu.contains(e.target))menuOpen(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('expanded')){menuOpen(false);menu.focus()}});
const navigation=$$('nav a').map(a=>[a,$(a.hash)]);
let navId='';
function scrollState(){
 header.classList.toggle('scrolled',scrollY>20);document.body.classList.toggle('below',scrollY>$('.hero').offsetHeight-105);runDust();
 const active=navigation.filter(([a,section])=>section.getBoundingClientRect().top<innerHeight*.33).at(-1)||navigation[0];
 if(active[0].hash!==navId){navId=active[0].hash;for(const [a] of navigation)if(a===active[0])a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}
}
addEventListener('scroll',scrollState,{passive:true});scrollState();
const detailButton=(id,title)=>'<button class="secondary" data-detail="'+id+'">'+title+'</button>';
const sceneEl=$('#world');
function setScene(mode){
 kind=mode;
 const orchard=mode==='orchard';
 $$('[data-model]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.model===mode));
 $('#description').innerHTML=orchard?
 '<p class="tag">Thị giác máy tính · Âm thanh</p><h3>Vườn sầu riêng và đàn ong</h3><p>Ong lấy mật hoa và giúp cây thụ phấn. Để theo dõi cả cây lẫn đàn ong, nhóm tôi dùng ảnh để nhận diện bệnh trên cây và âm thanh để tìm dấu hiệu bất thường trong tổ.</p><p>Micro dưới cửa tổ và dạng sóng là minh họa cho cách thu âm.</p><div class="actions">'+detailButton('leaf','Phân tích ảnh cây')+detailButton('hive','Phân tích tiếng ong')+'</div><p class="credit">Kiểu thùng ong dú dựa theo '+ext('https://nongnghiepmoitruong.vn/nuoi-gan-3000-to-ong-du-thu-nhap-moi-nam-3-ty-dong-d779931.html','ảnh của Kim Sơ, Báo Nông nghiệp và Môi trường')+'.</p>':
 '<p class="tag">Stroke Risk Explainer · SHAP</p><h3>Giải thích nguy cơ đột quỵ</h3><p>Vì sao một hồ sơ được ưu tiên mời khám? Nhóm tôi dùng SHAP để chỉ ra từng yếu tố ảnh hưởng thế nào đến điểm dự báo.</p><p class="note">Mô hình phục vụ nghiên cứu, không dùng để chẩn đoán. Hình não bộ chỉ minh họa chủ đề, không thể hiện kết quả của bệnh nhân.</p><div class="actions">'+detailButton('health','Kết quả nghiên cứu')+'<button class="secondary" data-vessels>Hai thể đột quỵ</button></div><p class="credit">Tham khảo y khoa từ '+ext('https://bvdklangson.com.vn/y-hoc-thuong-thuc/dot-quy-nao-nguyen-nhan-dau-hieu-nhan-biet-va-cach-phong-benh.html','Bệnh viện Đa khoa tỉnh Lạng Sơn')+'.</p>';
 sceneEl.setAttribute('aria-label',(orchard?'Mô hình vườn sầu riêng, tổ ong và camera.':'Mô hình bộ não minh họa nghiên cứu sức khỏe.')+' Kéo để xoay hoặc dùng phím trái, phải.');
 setDisplay('photo');
}
function setDisplay(mode){
 const orbit=mode==='orbit';
 scene?.destroy();scene=null;
 $('#orchardPhoto').hidden=orbit||kind!=='orchard';
 $('#healthPhoto').hidden=orbit||kind!=='health';
 sceneEl.hidden=!orbit;
 $('.orbit-tools').hidden=!orbit;
 $$('[data-display]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.display===mode));
 if(orbit)scene=kind==='health'?window.mountBrain(sceneEl,tier===3):window.mountScene(sceneEl,kind,tier===3);
}
$$('[data-display]').forEach(b=>b.onclick=()=>{if(b.getAttribute('aria-pressed')!=='true')setDisplay(b.dataset.display)});
$$('[data-model]').forEach(b=>b.onclick=()=>{if(b.dataset.model!==kind)setScene(b.dataset.model)});
$$('[data-rotate]').forEach(b=>b.onclick=()=>{const d=Number(b.dataset.rotate);if(d)scene?.rotate(d*Math.PI/5);else scene?.reset()});
sceneEl.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home'].includes(e.key)){e.preventDefault();if(e.key==='Home')scene?.reset();else scene?.rotate(e.key==='ArrowLeft'?-.22:.22)}};
setScene('orchard');
let view='business',cat=0,expanded=false;
const filterBar=$('.filters'),expand=$('#expand');
filterBar.innerHTML=categories.map((v,i)=>'<button data-cat="'+i+'">'+v+'</button>').join('');
function catalog(){
 const tech=view==='tech',subset=projects.filter(p=>!cat||cat===p.cat);
 $('#catalog-title').textContent=tech?'Mã nguồn và công nghệ':'9 dự án AI tôi đã dẫn dắt';
 $$('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===view));
 $$('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.cat)===cat));
 $('#cases').innerHTML=subset.slice(0,expanded?9:4).map(p=>'<button class="case-row" data-detail="'+p.id+'"><small>'+categories[p.cat]+'</small><strong>'+p.name+'</strong><span class="meta">'+(tech?p.stack:highlights[p.id])+'</span><span class="case-action">'+icon('plus')+'</span></button>').join('');
 expand.hidden=subset.length<=4;expand.textContent=expanded?'Thu gọn':'Xem cả '+subset.length+' dự án';
}
function switchView(value,openAll=false){view=value;cat=0;expanded=openAll;catalog()}
$$('[data-view]').forEach(b=>b.onclick=()=>switchView(b.dataset.view,expanded));
$$('[data-cat]').forEach(b=>b.onclick=()=>{cat=Number(b.dataset.cat);expanded=false;catalog()});
expand.onclick=()=>{expanded=!expanded;catalog();if(!expanded)$('#du-an').scrollIntoView()};
catalog();
function goToSection(id){
 const el=document.getElementById(id);
 if(location.hash!=='#'+id)history.pushState(null,'','#'+id);
 el.setAttribute('tabindex','-1');el.focus({preventScroll:true});el.scrollIntoView();
}
$$('[data-door]').forEach(b=>b.onclick=()=>{
 const d=b.dataset.door;
 if(d==='profile'){goToSection('ve-toi')}
 else if(d==='visual'){setScene('orchard');goToSection('mo-hinh');}
 else{switchView(d,d==='tech');goToSection('du-an')}
});
$$('[data-skills]').forEach(b=>b.onclick=()=>{
 for(const option of $$('[data-skills]')){
  option.setAttribute('aria-pressed',option===b);
  document.getElementById(option.dataset.skills).hidden=option!==b;
 }
});
const panel=$('#panel'),inner=$('#inner');
function openDialog(html){
 inner.innerHTML=html;if(!panel.open)panel.showModal();
 panel.scrollTop=0;$('.dismiss').focus({preventScroll:true});
}
function showDetail(id){
 const p=projects.find(x=>x.id===id);if(!p)return;
 const links=ext(notion+p.notion+'?pvs=23','Đọc trên Notion','book')+(p.repo?ext(gh+'/'+p.repo,'Mã nguồn GitHub','github'):'');
 const direction=p.repo?'Tài liệu và mã nguồn':'Tài liệu thực hành';
 openDialog('<div class="info"><p class="overline">'+p.name+'</p><h2 id="panel-title">'+p.question+'</h2><p>'+p.approach+'</p><div class="detail"><strong>Kết quả</strong><p class="result">'+p.result+'</p><p class="stack">'+p.stack+'</p></div>'+(id==='health'?'<p class="note">'+disclaimer+'</p>':'')+'<p class="materials">'+direction+'</p><div class="links">'+links+'</div><button class="btn small-btn" data-contact="'+p.id+'">'+icon('chat')+'Trao đổi về dự án này</button></div>');
}
document.addEventListener('click',e=>{
 const detail=e.target.closest('[data-detail]'),talk=e.target.closest('[data-contact]');
 if(e.target.closest('[data-vessels]'))window.showVessels();else if(detail)showDetail(detail.dataset.detail);else if(talk)window.contact(talk.dataset.contact);
});
$('.dismiss').onclick=()=>panel.close();
panel.onclick=e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}};
