/* Contact stays in this tab. A draft is handed to the user's email client only upon request. */
(()=>{
 'use strict';
 const invitation='Mời phỏng vấn';
 const topics=[invitation,'Tôi cần tư vấn','Tự động hóa công việc','Phân tích ảnh và âm thanh','Dự báo và phân tích dữ liệu','Sản xuất video bằng AI','Tìm kiếm trong tài liệu','Hợp tác nghiên cứu','Nhu cầu khác'];
 const category={attend:2,leaf:3,hive:3,retail:4,video:5,pdf:6,health:7,intern:2,yolo:3};
 const times=['Chưa xác định','Trong 2 tuần tới','Trong tháng tới','Trong 1–3 tháng','Sau 3 tháng'];
 const samples=[
  ['Mỗi tuần, nhóm tôi mất nhiều giờ để tổng hợp báo cáo từ nhiều tệp.','Có một báo cáo chung và biết dữ liệu nào còn thiếu.'],
  ['Nhân sự phải dò tin nhắn xin nghỉ và tăng ca để chốt bảng công.','Tạo bảng công theo tháng và đánh dấu các mục cần kiểm tra.'],
  ['Tôi cần kiểm tra từng tổ ong để tìm dấu hiệu bất thường.','Biết tổ nào cần được kiểm tra dựa trên bản ghi âm.'],
  ['Cửa hàng thường thiếu hàng vào cuối tuần và tồn kho vào đầu tuần.','Dự báo nhu cầu theo ngày để lên lịch nhập hàng.'],
  ['Đội sản xuất mất nhiều thời gian hỏi lại yêu cầu của khách.','Tạo kịch bản nháp từ phiếu thông tin của khách.'],
  ['Nhóm tôi phải mở nhiều tài liệu PDF để tra cứu một câu trả lời.','Tìm đúng đoạn và biết nó thuộc tài liệu nào.'],
  ['Nhóm tôi cần so sánh các mô hình dự báo và giải thích kết quả.','Có quy trình đánh giá và báo cáo dễ kiểm tra.'],
  ['Bạn đang làm công việc này như thế nào? Khó nhất ở bước nào?','Bạn muốn nhận lại sản phẩm hoặc kết quả gì?']
 ];
 const drafts=new Map();
 const profile={fullname:'',reply:'',org:'',tel:''};
 const options=list=>list.map(s=>'<option>'+s+'</option>').join('');
 const emailLine=()=>`<div class="address"><span>Gửi đến</span><a href="mailto:${email}">${email}</a><button type="button" class="copy" title="Sao chép email" aria-label="Sao chép email">${icon('copy')}</button></div>`;
 function listenCopy(button,value,source,feedback){
  button.onclick=async()=>{
   const status=$('#copy-feedback');
   try{await navigator.clipboard.writeText(value);status.textContent=feedback}
   catch{
    const range=document.createRange();range.selectNodeContents(source);
    const selection=getSelection();selection.removeAllRanges();selection.addRange(range);
    status.textContent='Đã chọn nội dung. Bạn có thể dùng lệnh Sao chép trên thiết bị.';
   }
  };
 }
 function copyEmail(){listenCopy($('.address .copy'),email,$('.address a'),'Đã sao chép email.')}
 function renderInquiry(id=''){
  const p=projects.find(entry=>entry.id===id);
  const existing=drafts.get(id)||{};
  const current={topic:!id||id==='interview'?invitation:topics[category[id]||1],when:times[0],problem:'',goal:'',role:'',method:'',interviewTime:'',message:'',...existing,...profile};
  const field=(name,label,ph,type,auto,needed,max)=>`<div class="ask"><label for="iq-${name}">${label}${needed?' <b aria-hidden="true">*</b>':''}</label><input type="${type}" autocomplete="${auto}" name="${name}" id="iq-${name}" maxlength="${max}" placeholder="${ph}" ${needed?'required':''} aria-describedby="error-${name}"><span class="bad" id="error-${name}"></span></div>`;
  openDialog(`<div class="inquiry"><p class="overline">Liên hệ · Đặng Gia Khánh</p>
  <h2 id="panel-title"></h2>
  <p id="iq-note" class="intro-note"></p>
  <form id="inquiry-form" novalidate>
   <div class="pair">
    ${field('fullname','Họ và tên','Nguyễn Minh Anh','text','name',true,90)}
    ${field('reply','Email nhận phản hồi','anh@congty.vn','email','email',true,160)}
   </div>
   <div class="pair">
    <div class="ask"><label for="iq-topic">Mục đích liên hệ</label><div class="select-cover"><select id="iq-topic" name="topic">${options(topics)}</select></div></div>
    <div class="interview-only">${field('role','Vị trí tuyển dụng','AI Engineer Intern','text','off',true,120)}</div>
    <div class="ask project-only"><label for="iq-when">Thời gian dự kiến</label><div class="select-cover"><select id="iq-when" name="when">${options(times)}</select></div></div>
   </div>
   <div class="pair interview-only">
    ${field('method','Hình thức hoặc địa điểm','Google Meet hoặc tại văn phòng','text','off',true,180)}
    ${field('interviewTime','Thời gian <small>(không bắt buộc)</small>','Thứ Ba, 14:00 giờ Việt Nam','text','off',false,130)}
   </div>
   <div class="ask interview-only"><label for="iq-message">Lời mời phỏng vấn <b aria-hidden="true">*</b></label>
   <textarea required id="iq-message" aria-describedby="error-message" rows="3" maxlength="650" name="message" placeholder="Nhóm mình muốn trao đổi với Khánh về kinh nghiệm xử lý ảnh. Bạn có thể xác nhận lịch hẹn này không?"></textarea><span class="bad" id="error-message"></span></div>
   <div class="ask project-only"><label for="iq-problem">Bạn đang gặp khó khăn gì? <b aria-hidden="true">*</b></label>
   <textarea required aria-describedby="error-problem" rows="3" maxlength="650" name="problem" id="iq-problem"></textarea><span class="bad" id="error-problem"></span></div>
   <div class="ask project-only"><label for="iq-goal">Kết quả bạn mong muốn <small>(không bắt buộc)</small></label>
   <textarea id="iq-goal" name="goal" rows="2" maxlength="350"></textarea></div>
   <details><summary>Thêm công ty và số điện thoại <small>(không bắt buộc)</small></summary>
    <div class="pair">${field('org','Công ty hoặc tổ chức','Tên đơn vị của bạn','text','organization',false,110)}${field('tel','Số điện thoại','Số điện thoại liên hệ','tel','tel',false,35)}</div>
   </details>
   <div class="form-next"><button class="btn small-btn" type="submit">${icon('mail')}Xem trước email</button><p>Thư chỉ được gửi khi bạn nhấn <strong>Gửi</strong> trong ứng dụng email.</p></div>
  </form>
  <div class="direct">${emailLine()}<div role="status" id="copy-feedback"></div>
  <div class="soc">${ext('https://www.facebook.com/khanh.danggia.524','Facebook')}${ext('https://www.tiktok.com/@giakhanhh2210','TikTok')}${ext(gh,'GitHub','github')}</div></div>
  </div>`);
  const form=$('#inquiry-form'),f=form.elements;
  for(const [name,v] of Object.entries(current)){if(f.namedItem(name)) f.namedItem(name).value=v}
  if(current.tel||current.org)$('.inquiry details').open=true;
  function examples(){
   const topic=f.namedItem('topic'),interview=topic.value===invitation;
   $('.inquiry #panel-title').textContent=interview?invitation:'Trao đổi dự án';
   $('#iq-note').textContent=interview?'Cho tôi biết vị trí tuyển dụng và cách tham gia phỏng vấn. Các mục có dấu * là bắt buộc.':p?'Dự án bạn quan tâm · '+p.name:'Điền các mục có dấu * để tôi hiểu nhu cầu và có thể phản hồi bạn.';
   for(const group of form.querySelectorAll('.interview-only,.project-only')){
    const active=group.classList.contains('interview-only')===interview;
    group.hidden=!active;
    for(const el of group.querySelectorAll('input,textarea,select')){
     el.disabled=!active;
     if(!active&&el.hasAttribute('aria-invalid')){
      el.removeAttribute('aria-invalid');
      const err=$('#error-'+el.name);if(err)err.textContent='';
     }
    }
   }
   if(interview)return;
   const ex=samples[topic.selectedIndex-1]||samples[0];
   f.namedItem('problem').placeholder='Ví dụ, '+ex[0].slice(0,1).toLocaleLowerCase('vi')+ex[0].slice(1);
   if(topic.selectedIndex===topics.length-1)f.namedItem('problem').placeholder=ex[0];
   f.namedItem('goal').placeholder=ex[1];
  }
  function collect(){
   const data=Object.fromEntries(new FormData(form));
   // Store the two drafts separately in the form so switching topics never loses input.
   drafts.set(id,Object.fromEntries([...f].filter(el=>el.name).map(el=>[el.name,el.value])));
   for(const k of Object.keys(profile))profile[k]=data[k];
   return Object.fromEntries(Object.entries(data).map(([k,v])=>[k,v.trim()]));
  }
  function validate(el){
   let error='';
   if(el.required&&!el.value.trim())error={fullname:'Nhập tên bạn muốn tôi dùng khi liên hệ.',reply:'Nhập email để tôi có thể phản hồi.',problem:'Mô tả ngắn gọn việc bạn đang cần hỗ trợ.',role:'Nhập tên vị trí bạn đang tuyển.',method:'Nhập hình thức gặp hoặc địa điểm phỏng vấn.',message:'Viết vài dòng về buổi phỏng vấn.'}[el.name];
   else if(el.name==='reply'&&(el.validity.typeMismatch||!/^.+@[^.\s@]+(?:\.[^.\s@]+)+$/.test(el.value.trim())))error='Kiểm tra lại email, ví dụ anh@congty.vn.';
   const out=$('#error-'+el.name);if(out)out.textContent=error;
   if(error)el.setAttribute('aria-invalid','true');else el.removeAttribute('aria-invalid');
   return !error;
  }
  examples();copyEmail();
  form.oninput=ev=>{collect();if(ev.target.hasAttribute('aria-invalid'))validate(ev.target)};
  form.onchange=ev=>{if(ev.target.name==='topic')examples();collect()};
  form.onsubmit=ev=>{
   ev.preventDefault();
   const fields=[...form.querySelectorAll('[required]:not(:disabled)')];
   const bad=fields.filter(el=>!validate(el));
   if(bad.length){bad[0].focus({preventScroll:true});bad[0].scrollIntoView({block:'center',behavior:'instant'});return}
   review(collect(),p,id);
  };
 }
 function review(data,p,id){
  const interview=data.topic===invitation;
  const title=interview?invitation+' · '+data.role:'Trao đổi dự án · '+(p?p.name:data.topic);
  const lines=['Chào Khánh,','','Tôi là '+data.fullname+(data.org?', đến từ '+data.org:'')+'.'];
  if(interview){
   lines.push('Tôi muốn mời Khánh phỏng vấn cho vị trí '+data.role+'.','',data.message,'','Hình thức hoặc địa điểm',data.method);
   if(data.interviewTime)lines.push('','Thời gian phỏng vấn dự kiến',data.interviewTime);
  }else{
   if(p)lines.push('Tôi đã xem dự án '+p.name+' và muốn trao đổi về một bài toán tương tự.');
   lines.push('Nhu cầu của tôi là '+(data.topic==='Tôi cần tư vấn'?'tư vấn giải pháp AI':data.topic.toLocaleLowerCase('vi'))+'.','','Khó khăn hiện tại',data.problem);
   if(data.goal)lines.push('','Kết quả mong muốn',data.goal);
   lines.push('','Thời gian dự kiến',data.when);
  }
  lines.push('','Bạn có thể liên hệ với tôi qua '+data.reply+(data.tel?' hoặc '+data.tel:'')+'.','','Cảm ơn Khánh,',data.fullname);
  const body=lines.join('\n');
  const href='mailto:'+email+'?subject='+encodeURIComponent(title)+'&body='+encodeURIComponent(body);
  openDialog(`<div class="inquiry review"><p class="overline">${interview?invitation:'Trao đổi dự án'}</p><h2 id="panel-title">Xem trước email</h2>
   ${emailLine()}
   <article class="letter"><h3></h3><div class="draft-body"></div></article>
   <p class="intro-note">${href.length>1900?'Thư dài có thể bị cắt khi mở ứng dụng. Hãy sao chép nội dung trước khi gửi.':'Kiểm tra lại thông tin. Khi sẵn sàng, hãy mở ứng dụng email và nhấn Gửi.'}</p>
   <div class="review-actions"><a id="compose" class="btn small-btn">${icon('mail')}Mở ứng dụng email</a><button class="secondary" id="copy-body">${icon('copy')}Sao chép thư</button><button id="revise" type="button">Chỉnh sửa</button></div>
   <div role="status" id="copy-feedback"></div></div>`);
  $('.letter h3').textContent=title;$('.draft-body').textContent=body;$('#compose').href=href;
  $('#revise').onclick=()=>renderInquiry(id);
  copyEmail();listenCopy($('#copy-body'),title+'\n\n'+body,$('.letter'),'Đã sao chép tiêu đề và nội dung email.');
 }
 window.contact=renderInquiry;
})();
