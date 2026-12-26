/* Contact stays in this tab. A draft is handed to the user's email client only upon request. */
(()=>{
 'use strict';
 const invitation=tr('Mời phỏng vấn','Interview invitation');
 const researchInquiry=tr('Tìm hiểu dự án','Project information request');
 const projectInquiry=tr('Trao đổi dự án','Project inquiry');
 const topics=[invitation,...tr(
  ['Tôi cần tư vấn','Tự động hóa công việc','Phân tích ảnh và âm thanh','Dự báo và phân tích dữ liệu','Sản xuất video bằng AI','Tìm kiếm trong tài liệu','Hợp tác nghiên cứu','Nhu cầu khác'],
  ['AI consultation','Workflow automation','Image and audio analysis','Forecasting and data analysis','AI video production','Document search','Research collaboration','Other']
 )];
 const category={attend:2,leaf:3,hive:3,retail:4,video:5,pdf:6,health:7,intern:2,yolo:3,m1:7};
 const times=tr(['Chưa xác định','Trong 2 tuần tới','Trong tháng tới','Trong 1–3 tháng','Sau 3 tháng'],
  ['Not sure yet','Within two weeks','Within a month','In 1–3 months','In more than 3 months']);
 const samples=tr([
  ['Mỗi tuần, nhóm tôi mất nhiều giờ để tổng hợp báo cáo từ nhiều tệp.','Có một báo cáo chung và biết dữ liệu nào còn thiếu.'],
  ['Nhân sự phải dò tin nhắn xin nghỉ và tăng ca để chốt bảng công.','Tạo bảng công theo tháng và đánh dấu các mục cần kiểm tra.'],
  ['Tôi cần kiểm tra từng tổ ong để tìm dấu hiệu bất thường.','Biết tổ nào cần được kiểm tra dựa trên bản ghi âm.'],
  ['Cửa hàng thường thiếu hàng vào cuối tuần và tồn kho vào đầu tuần.','Dự báo nhu cầu theo ngày để lên lịch nhập hàng.'],
  ['Đội sản xuất mất nhiều thời gian hỏi lại yêu cầu của khách.','Tạo kịch bản nháp từ phiếu thông tin của khách.'],
  ['Nhóm tôi phải dò từng trang trong tài liệu PDF để tìm một quy định.','Tìm đúng đoạn và mở trang gốc để kiểm tra.'],
  ['Nhóm tôi cần so sánh các mô hình dự báo và giải thích kết quả.','Có quy trình đánh giá và báo cáo dễ kiểm tra.'],
  ['Bạn đang làm công việc này như thế nào? Khó nhất ở bước nào?','Bạn muốn nhận lại sản phẩm hoặc kết quả gì?']
 ],[
  ['My team spends hours every week combining reports from multiple files.','A single report that flags missing data.'],
  ['HR has to search messages for leave and overtime requests to prepare timesheets.','Generate monthly timesheets and flag entries that need review.'],
  ['I have to inspect every beehive to spot signs of trouble.','Use audio recordings to identify which hives need inspection.'],
  ['We run out of stock on weekends and have too much left early in the week.','Forecast daily demand to plan when to restock.'],
  ['Our production team spends a lot of time following up with clients about their requirements.','Draft a script from the client brief.'],
  ['My team has to search a PDF page by page to find a policy.','Find the relevant passage and open the original page to verify it.'],
  ['My team needs to compare forecasting models and explain the results.','An evaluation process and a report that others can verify.'],
  ['How do you handle this task now? Which part is hardest?','What would you like the end result to be?']
 ]);
 const drafts=new Map();
 const profile={fullname:'',reply:'',org:'',tel:''};
 const options=list=>list.map(s=>'<option>'+s+'</option>').join('');
 const emailLine=()=>`<div class="address"><span>${tr('Gửi đến','To')}</span><a href="mailto:${email}">${email}</a><button type="button" class="copy" title="${tr('Sao chép email','Copy email address')}" aria-label="${tr('Sao chép email','Copy email address')}">${icon('copy')}</button></div>`;
 const feedbackTimers=new WeakMap();
 function listenCopy(button,value,source,feedback,status=$('#copy-feedback')){
  button.hidden=false;
  const original=button.innerHTML;
  let ready=true;
  button.onclick=async()=>{
   if(!ready)return;
   ready=false;
   clearTimeout(feedbackTimers.get(status));
   status.textContent='';
   let copied=false;
   try{
    await navigator.clipboard.writeText(value);
    status.textContent=feedback;
    copied=true;
   }catch{
    const range=document.createRange();range.selectNodeContents(source);
    const selection=getSelection();selection.removeAllRanges();selection.addRange(range);
    status.textContent=tr('Đã chọn nội dung. Dùng lệnh Sao chép để lưu.','Text selected. Use the Copy command to save it.');
   }
   if(copied&&button.hasAttribute('data-copy-channel')){
    button.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m5 12 4.5 4.5L19 7"/></svg>';
    button.classList.add('copied');
    setTimeout(()=>{button.classList.remove('copied');button.innerHTML=original;ready=true},1600);
   }else ready=true;
   feedbackTimers.set(status,setTimeout(()=>{status.textContent=''},copied?2600:7000));
  };
 }
 function copyEmail(){listenCopy($('.address .copy'),email,$('.address a'),tr('Đã sao chép email.','Email address copied.'))}
 // Date keys are civil dates in Vietnam. UTC arithmetic keeps dates stable
 // across a visitor's time zone and daylight-saving transitions.
 const dayMs=86400000;
 const weekdays=tr(['Chủ nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'],
  ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']);
 const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
 const dateKey=ms=>new Date(ms).toISOString().slice(0,10);
 const dayNumber=key=>Date.parse(key+'T00:00:00Z');
 const vnNow=()=>new Date(Date.now()+7*3600000).toISOString().slice(0,16);
 function dateText(key){
  const [year,month,day]=key.split('-');
  return weekdays[new Date(dayNumber(key)).getUTCDay()]+', '+tr(day+'/'+month+'/'+year,Number(day)+' '+months[Number(month)-1]+' '+year);
 }
 function monthStep(key,n){
  const d=new Date(dayNumber(key));
  const y=d.getUTCFullYear(),m=d.getUTCMonth()+n;
  const last=new Date(Date.UTC(y,m+1,0)).getUTCDate();
  return dateKey(Date.UTC(y,m,Math.min(d.getUTCDate(),last)));
 }
 const meetingFields=`
  <div class="meeting interview-only">
   <div class="pair">
    <div class="ask">
     <label id="date-label" for="iq-interviewDate">${tr('Ngày phỏng vấn','Interview date')} <small>${tr('(tùy chọn)','(optional)')}</small></label>
     <input type="hidden" name="interviewDate">
     <button type="button" id="iq-interviewDate" class="date-trigger" aria-expanded="false" aria-controls="iq-calendar" aria-labelledby="date-label date-caption" aria-describedby="error-interviewDate">
      <svg aria-hidden="true" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M8 14h2m4 0h2m-8 3h2"/></svg>
      <span id="date-caption">${tr('Chọn ngày','Choose a date')}</span>
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>
     </button>
     <span class="bad" role="status" id="error-interviewDate"></span>
     <div id="iq-calendar" class="calendar" role="group" aria-label="${tr('Lịch phỏng vấn','Interview calendar')}" hidden>
      <div class="cal-head">
       <button type="button" data-shift="-1" aria-label="${tr('Tháng trước','Previous month')}"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg></button>
       <strong id="cal-month" aria-live="polite" aria-atomic="true"></strong>
       <button type="button" data-shift="1" aria-label="${tr('Tháng sau','Next month')}"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg></button>
      </div>
      <table role="grid" aria-labelledby="cal-month">
       <thead><tr>${tr(['T2','T3','T4','T5','T6','T7','CN'],['Mo','Tu','We','Th','Fr','Sa','Su']).map((day,i)=>'<th scope="col" aria-label="'+weekdays[(i+1)%7]+'">'+day+'</th>').join('')}</tr></thead>
       <tbody></tbody>
      </table>
      <div class="cal-foot">
       <button type="button" data-today>${tr('Hôm nay','Today')}</button>
       <button type="button" data-clear>${tr('Xóa lịch','Clear')}</button>
       <button type="button" data-close>${tr('Đóng','Close')}</button>
      </div>
     </div>
    </div>
    <div class="ask">
     <label for="iq-interviewTime">${tr('Giờ Việt Nam (UTC+7)','Vietnam time (UTC+7)')} <small>${tr('(tùy chọn)','(optional)')}</small></label>
     <div class="clock-field"><input type="time" id="iq-interviewTime" name="interviewTime" autocomplete="off" step="60" placeholder="HH:MM" aria-describedby="error-interviewTime">
      <button type="button" aria-label="${tr('Xóa giờ','Clear time')}" title="${tr('Xóa giờ','Clear time')}" hidden><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 6 12 12M6 18 18 6"/></svg></button>
     </div>
     <span class="bad" role="status" id="error-interviewTime"></span>
    </div>
   </div>
  </div>`;
 function meetingPicker(form,save){
  const date=form.elements.namedItem('interviewDate'),time=form.elements.namedItem('interviewTime');
  const trigger=$('#iq-interviewDate'),cal=$('#iq-calendar'),grid=cal.querySelector('tbody');
  const clearTime=$('.clock-field button'),prev=cal.querySelector('[data-shift="-1"]');
  let cursor;
  const today=()=>vnNow().slice(0,10);
  function error(field,key,message){
   $('#error-'+key).textContent=message;
   if(message)field.setAttribute('aria-invalid','true');
   else field.removeAttribute('aria-invalid');
  }
  function validate(){
   const now=vnNow();
   let dateError='',timeError='';
   if(date.value&&date.value<now.slice(0,10))dateError=tr('Ngày này đã qua. Hãy chọn lại ngày.','That date has passed. Choose another date.');
   else if(time.value&&!date.value)dateError=tr('Hãy chọn ngày cho giờ đã nhập hoặc xóa giờ.','Choose a date for this time or clear the time.');
   if(time.validity.badInput||time.value&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(time.value))timeError=tr('Nhập giờ và phút, ví dụ 14:30.','Enter hours and minutes, for example 14:30.');
   else if(!dateError&&time.value&&date.value+'T'+time.value<=now)
    timeError=tr('Giờ này đã qua. Hãy chọn giờ muộn hơn hoặc đổi ngày.','That time has passed. Choose a later time or another date.');
   error(trigger,'interviewDate',dateError);
   error(time,'interviewTime',timeError);
   return dateError?trigger:timeError?time:null;
  }
  function refresh(){
   const now=vnNow(),minute=Date.parse(now+':00Z')+60000;
   const next=new Date(minute).toISOString();
   time.min=date.value===now.slice(0,10)&&date.value===next.slice(0,10)?next.slice(11,16):'';
   clearTime.hidden=!time.value&&!time.validity.badInput;
   $('#date-caption').textContent=date.value?dateText(date.value):tr('Chọn ngày','Choose a date');
   trigger.classList.toggle('has-date',!!date.value);
  }
  function paint(key,focus=true){
   const min=today();
   cursor=key<min?min:key;
   const start=cursor.slice(0,7)+'-01',first=dayNumber(start);
   const offset=(new Date(first).getUTCDay()+6)%7;
   const count=(dayNumber(monthStep(start,1))-first)/dayMs;
   const month=Number(start.slice(5,7));
   $('#cal-month').textContent=tr('Tháng '+month+' năm ',months[month-1]+' ')+start.slice(0,4);
   prev.disabled=start<=min;
   cal.querySelector('[data-clear]').disabled=!date.value&&!time.value&&!time.validity.badInput;
   let html='';
   for(let i=0;i<Math.ceil((offset+count)/7)*7;i++){
    if(i%7===0)html+='<tr>';
    const n=i-offset;
    if(n<0||n>=count)html+='<td></td>';
    else{
     const k=dateKey(first+n*dayMs);
     html+='<td aria-selected="'+(k===date.value)+'"><button type="button" data-day="'+k+'" aria-label="'+dateText(k)+'" tabindex="'+(k===cursor?0:-1)+'"'+(k===min?' aria-current="date"':'')+(k<min?' disabled':'')+'>'+(n+1)+'</button></td>';
    }
    if(i%7===6)html+='</tr>';
   }
   grid.innerHTML=html;
   if(focus)grid.querySelector('[tabindex="0"]').focus();
  }
  function close(restore=true){
   cal.hidden=true;
   trigger.setAttribute('aria-expanded','false');
   if(restore)trigger.focus();
  }
  function choose(key){
   if(key&&key<today()){paint(today());return}
   date.value=key;
   if(!key)time.value='';
   refresh();validate();save();close();
  }
  trigger.onclick=()=>{
   if(!cal.hidden){close();return}
   cal.hidden=false;
   trigger.setAttribute('aria-expanded','true');
   paint(date.value||today());
   cal.scrollIntoView({block:'nearest',behavior:'instant'});
  };
  cal.onclick=event=>{
   const b=event.target.closest('button');
   if(!b||b.disabled)return;
   if(b.dataset.day)choose(b.dataset.day);
   else if(b.dataset.shift){
    paint(monthStep(cursor,Number(b.dataset.shift)),false);
    if(b.disabled)grid.querySelector('[tabindex="0"]').focus();
   }else if(b.hasAttribute('data-today'))choose(today());
   else if(b.hasAttribute('data-clear'))choose('');
   else close();
  };
  grid.onkeydown=event=>{
   if(event.ctrlKey||event.altKey||event.metaKey||!event.target.dataset.day)return;
   const key=event.target.dataset.day,ms=dayNumber(key);
   const col=(new Date(ms).getUTCDay()+6)%7;
   const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,Home:-col,End:6-col}[event.key];
   if(delta==null&&event.key!=='PageUp'&&event.key!=='PageDown')return;
   event.preventDefault();
   paint(delta==null?monthStep(key,event.key==='PageUp'?-1:1):dateKey(ms+delta*dayMs));
  };
  form.addEventListener('keydown',event=>{
   if(event.key==='Escape'&&!cal.hidden){
    event.preventDefault();event.stopPropagation();close();
   }
  });
  form.addEventListener('focusin',event=>{
   if(!cal.hidden&&event.target!==trigger&&!cal.contains(event.target))close(false);
  });
  time.onfocus=refresh;
  time.oninput=refresh;
  time.onchange=()=>{refresh();validate()};
  clearTime.onclick=()=>{time.value='';refresh();validate();save();time.focus()};
  refresh();
  return {validate,close};
 }
 function renderInquiry(id=''){
  const p=projects.find(entry=>entry.id===id);
  const research=id==='m1';
  const existing=drafts.get(id)||{};
  const question=research?tr('Tôi muốn tìm hiểu mục tiêu của dự án hỗ trợ sơ cứu hóc dị vật và hoạt động minh họa trên nộm.','I’d like to learn about the goals of the choking first aid project and the manikin demonstration.'):'';
  const current={topic:!id||id==='interview'?invitation:topics[category[id]||1],when:times[0],problem:question,goal:'',role:'',method:'',interviewDate:'',interviewTime:'',message:'',...existing,...profile};
  const field=(name,label,ph,type,auto,needed,max)=>`<div class="ask"><label for="iq-${name}">${label}${needed?' <b aria-hidden="true">*</b>':''}</label><input type="${type}" autocomplete="${auto}" name="${name}" id="iq-${name}" maxlength="${max}" placeholder="${ph}" ${needed?'required':''} aria-describedby="error-${name}"><span class="bad" id="error-${name}"></span></div>`;
  openDialog(`<div class="inquiry">
  <h2 id="panel-title"></h2>
  <p id="iq-note" class="intro-note"></p>
  <form id="inquiry-form" novalidate>
   <div class="pair">
    ${field('fullname',tr('Họ và tên','Full name'),tr('Nguyễn Minh Anh','Alex Nguyen'),'text','name',true,90)}
    ${field('reply',tr('Email nhận phản hồi','Your email address'),tr('anh@congty.vn','alex@example.com'),'email','email',true,160)}
   </div>
   ${research?`<div class="ask"><label for="iq-problem">${tr('Lời nhắn','Message')} <b aria-hidden="true">*</b></label>
     <textarea required aria-describedby="error-problem" rows="3" maxlength="650" name="problem" id="iq-problem"></textarea><span class="bad" id="error-problem"></span>
   </div>`:`<div class="pair">
    <div class="ask"><label for="iq-topic">${tr('Mục đích liên hệ','Reason for contacting me')}</label><div class="select-cover"><select id="iq-topic" name="topic">${options(topics)}</select></div></div>
    <div class="interview-only">${field('role',tr('Vị trí tuyển dụng','Job title'),'AI Engineer','text','off',true,120)}</div>
    <div class="ask project-only"><label for="iq-when">${tr('Thời gian dự kiến','Project timeline')}</label><div class="select-cover"><select id="iq-when" name="when">${options(times)}</select></div></div>
   </div>
   <div class="interview-only">${field('method',tr('Hình thức hoặc địa điểm <small>(tùy chọn)</small>','Format or location <small>(optional)</small>'),tr('Google Meet hoặc tại văn phòng','Google Meet or in person'),'text','off',false,180)}</div>
   ${meetingFields}
   <div class="ask interview-only"><label for="iq-message">${tr('Lời nhắn','Message')} <small>${tr('(tùy chọn)','(optional)')}</small></label>
   <textarea id="iq-message" aria-describedby="error-message" rows="3" maxlength="650" name="message" placeholder="${tr('Nhóm tôi muốn trao đổi thêm về kinh nghiệm xử lý ảnh của Khánh.','We’d like to hear more about your experience with image processing.')}"></textarea><span class="bad" id="error-message"></span></div>
   <div class="ask project-only"><label for="iq-problem">${tr('Bạn đang gặp khó khăn gì?','What challenge are you facing?')} <b aria-hidden="true">*</b></label>
   <textarea required aria-describedby="error-problem" rows="3" maxlength="650" name="problem" id="iq-problem"></textarea><span class="bad" id="error-problem"></span></div>
   <div class="ask project-only"><label for="iq-goal">${tr('Kết quả bạn mong muốn','Desired outcome')} <small>${tr('(không bắt buộc)','(optional)')}</small></label>
   <textarea id="iq-goal" name="goal" rows="2" maxlength="350"></textarea></div>`}
   <details><summary>${tr('Thêm công ty và số điện thoại','Add company and phone number')} <small>${tr('(không bắt buộc)','(optional)')}</small></summary>
    <div class="pair">${field('org',tr('Công ty hoặc tổ chức','Company or organization'),tr('Tên đơn vị của bạn','Organization name'),'text','organization',false,110)}${field('tel',tr('Số điện thoại','Phone number'),tr('Số điện thoại liên hệ','Your contact number'),'tel','tel',false,35)}</div>
   </details>
   <div class="form-next"><button class="btn small-btn" type="submit">${icon('mail')}${tr('Xem trước email','Preview email')}</button><p>${tr('Thư chỉ được gửi khi bạn nhấn <strong>Gửi</strong> trong ứng dụng email.','Your message is sent only when you select <strong>Send</strong> in your email app.')}</p></div>
  </form>
  <div class="direct">${emailLine()}<div class="address direct-phone"><span>${tr('Gọi điện','Call')}</span><a href="${$('#profile-phone').getAttribute('href')}">${$('#profile-phone').textContent}</a></div><div role="status" id="copy-feedback"></div>
  <div class="soc">${ext(socialURL('facebook'),'Facebook','facebook')}${ext(socialURL('tiktok'),'TikTok','tiktok')}${ext(gh,'GitHub','github')}</div></div>
  </div>`);
  const form=$('#inquiry-form'),f=form.elements;
  for(const [name,v] of Object.entries(current)){if(f.namedItem(name)) f.namedItem(name).value=v}
  const meeting=research?null:meetingPicker(form,collect);
  if(current.tel||current.org)$('.inquiry details').open=true;
  function examples(){
   if(research){
    $('.inquiry #panel-title').textContent=researchInquiry;
    $('#iq-note').textContent=p.name+', '+p.card.status.toLocaleLowerCase(isEnglish?'en':'vi')+'.';
    return;
   }
   const topic=f.namedItem('topic'),interview=topic.value===invitation;
   $('.inquiry #panel-title').textContent=interview?invitation:projectInquiry;
   $('#iq-note').textContent=interview?tr('Điền tên, email và vị trí tuyển dụng để tạo thư mời. Bạn có thể đề xuất thời gian gặp ngay bên dưới.','Enter your name, email and the position to draft an invitation. You can also suggest a time below.'):p?tr('Dự án bạn quan tâm · ','Project of interest · ')+p.name:tr('Điền các mục có dấu * để tạo thư. Bạn có thể xem lại trước khi gửi.','Complete the required fields (*) to draft an email. You can review it before sending.');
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
   meeting.close(false);
   const ex=samples[topic.selectedIndex-1]||samples[0];
   f.namedItem('problem').placeholder=isEnglish?'Example: '+ex[0]:'Ví dụ, '+ex[0].slice(0,1).toLocaleLowerCase('vi')+ex[0].slice(1);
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
   if(el.required&&!el.value.trim())error={fullname:tr('Nhập tên bạn muốn tôi dùng khi liên hệ.','Enter the name you’d like me to use.'),reply:tr('Nhập email để tôi có thể phản hồi.','Enter an email address so I can reply.'),problem:research?tr('Nhập lời nhắn cho Khánh.','Enter a message for Khánh.'):tr('Mô tả ngắn gọn việc bạn đang cần hỗ trợ.','Briefly describe what you need help with.'),role:tr('Nhập tên vị trí bạn đang tuyển.','Enter the job title.')}[el.name];
   else if(el.name==='reply'&&(el.validity.typeMismatch||!/^.+@[^.\s@]+(?:\.[^.\s@]+)+$/.test(el.value.trim())))error=tr('Kiểm tra lại email, ví dụ anh@congty.vn.','Check the email address, for example alex@example.com.');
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
   if(!research&&f.namedItem('topic').value===invitation){
    const invalid=meeting.validate();
    if(invalid)bad.push(invalid);
   }
   if(bad.length){bad[0].focus({preventScroll:true});bad[0].scrollIntoView({block:'center',behavior:'instant'});return}
   review(collect(),p,id);
  };
 }
 function review(data,p,id){
  const interview=data.topic===invitation;
  const reason=interview?invitation:id==='m1'?researchInquiry:projectInquiry;
  const title=reason+': '+(interview?data.role:p?p.name:data.topic);
  const lines=[tr('Chào Khánh,','Hi Khánh,'),'',tr('Tôi là ','My name is ')+data.fullname+(data.org?tr(', đến từ ',', from ')+data.org:'')+'.'];
  if(interview){
   lines.push(tr('Tôi muốn mời Khánh phỏng vấn cho vị trí ','I’d like to invite you to interview for the position of ')+data.role+'.');
   if(data.message)lines.push('',data.message);
   if(data.method)lines.push('',tr('Hình thức hoặc địa điểm','Format or location'),data.method);
   if(data.interviewDate)lines.push('',tr('Thời gian phỏng vấn dự kiến','Proposed interview date and time'),dateText(data.interviewDate)+
    (data.interviewTime?tr(' lúc ',' at ')+data.interviewTime+tr(' (giờ Việt Nam, UTC+7)',' (Vietnam time, UTC+7)'):''));
  }else if(id==='m1'){
   lines.push('',data.problem);
  }else{
   if(p)lines.push(tr('Tôi đã xem dự án '+p.name+' và muốn trao đổi về một bài toán tương tự.','I saw your project '+p.name+' and would like to discuss a similar challenge.'));
   if(data.topic!==topics.at(-1)){
    lines.push(tr('Tôi muốn trao đổi về '+(data.topic===topics[1]?'giải pháp AI':data.topic.toLocaleLowerCase('vi'))+'.','I’d like to discuss '+data.topic+'.'));
   }
   lines.push('',tr('Khó khăn hiện tại','Current challenge'),data.problem);
   if(data.goal)lines.push('',tr('Kết quả mong muốn','Desired outcome'),data.goal);
   if(data.when!==times[0])lines.push('',tr('Thời gian dự kiến','Project timeline'),data.when);
  }
  lines.push('',tr('Bạn có thể liên hệ với tôi qua ','You can reach me at ')+data.reply+(data.tel?tr(' hoặc ',' or ')+data.tel:'')+'.','',tr('Cảm ơn Khánh,','Thank you,'),data.fullname);
  const body=lines.join('\n');
  const href='mailto:'+email+'?subject='+encodeURIComponent(title)+'&body='+encodeURIComponent(body);
  openDialog(`<div class="inquiry review"><h2 id="panel-title">${tr('Xem trước email','Preview email')}</h2>
   ${emailLine()}
   <article class="letter"><h3></h3><div class="draft-body"></div></article>
   <p class="intro-note">${href.length>1900?tr('Thư dài có thể bị cắt khi mở ứng dụng. Hãy sao chép nội dung trước khi gửi.','Your email app may cut off long messages. Copy the text before sending.'):tr('Kiểm tra lại thông tin. Khi sẵn sàng, hãy mở ứng dụng email và nhấn Gửi.','Check your details. When ready, open your email app and select Send.')}</p>
   <div class="review-actions"><a id="compose" class="btn small-btn">${icon('mail')}${tr('Mở ứng dụng email','Open email app')}</a><button class="secondary" id="copy-body">${icon('copy')}${tr('Sao chép thư','Copy email')}</button><button id="revise" type="button">${tr('Chỉnh sửa','Edit')}</button></div>
   <div role="status" id="copy-feedback"></div></div>`);
  $('.letter h3').textContent=title;$('.draft-body').textContent=body;$('#compose').href=href;
  $('#revise').onclick=()=>renderInquiry(id);
  copyEmail();listenCopy($('#copy-body'),title+'\n\n'+body,$('.letter'),tr('Đã sao chép tiêu đề và nội dung email.','Email subject and message copied.'));
 }
 // Keep phone numbers in international format for pasting into a dialler.
 for(const button of document.querySelectorAll('[data-copy-channel]')){
  const link=button.previousElementSibling;
  const phone=button.dataset.copyChannel==='phone';
  listenCopy(button,phone?link.getAttribute('href').slice(4):email,link,
   phone?tr('Đã sao chép số điện thoại.','Phone number copied.'):tr('Đã sao chép email.','Email address copied.'),
   $('#channel-feedback'));
 }
 window.contact=renderInquiry;
 // The pages of single projects lead here: index.html#trao-doi-leaf or index.html#moi-phong-van.
 const asked=location.hash==='#moi-phong-van'?'interview':location.hash.match(/^#trao-doi-([a-z0-9]+)$/)?.[1];
 if(asked){history.replaceState(null,'',location.pathname+location.search);renderInquiry(asked)}
})();
