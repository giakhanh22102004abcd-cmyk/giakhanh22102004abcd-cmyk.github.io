/* The page around the attendance rules. worker.js runs the project's Python, this file shows the
   messages, the rows that came out of them and the words each row rests on. */
(()=>{
'use strict';
const english=/[?&]lang=en/.test(location.search),tr=(vi,en)=>english?en:vi,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),calm=matchMedia('(prefers-reduced-motion: reduce)');
const number=(v,d=0)=>english?v.toFixed(d):v.toFixed(d).replace('.',',');
if(english){
 document.documentElement.lang='en';document.title='Try attendance from chat messages · Đặng Gia Khánh';
 for(const e of $$('main [data-en]'))if(e.dataset.en){if(e.children.length)e.firstChild.data=e.dataset.en;else e.textContent=e.dataset.en}
 for(const e of $$('[data-en-label]'))e.setAttribute('aria-label',e.dataset.enLabel);
}
const GLOSS={m1:'Team Demo, 15 October. Minh Quân and Đức Quân: 2 hours of overtime. Quân: 1 hour. Lan: 30 minutes.',m2:'I would like leave on 20 October and the morning of 21 October, from my annual days.',m3:'I would like to leave 30 minutes early today and will not make up the time.',m4:'Minh Quân is expected to do 3 hours of overtime tonight.',m5:'Team Demo, 24 October. Quân: 1 hour 30 minutes, fixing the delivery.',m6:'Thu Bình did two and a half hours of overtime last night.'};
const IDEAS=[['Phạm Hoài An','30T08:15','Team Demo: ngày 29/10\nThu Bình OT 2h30','Thu Bình did 2 h 30 on 29 October'],['Nguyễn Minh Quân','27T08:20','Em xin đi trễ 45 phút ngày 27/10, không làm bù','I will be 45 minutes late on 27 October']];
let start=null,messages=[],people=[],confirmed=[],rows=[],unread={},active=null,editing=null,serial=0,worker=null,first=true,asked=0;
const waiting=new Map(),list=$('.messages'),groups=$('.groups'),engine=$('.engine');

// ---- Python
function call(job){
 if(!worker){
  worker=new Worker('worker.js',{type:'module'});
  worker.onmessage=({data})=>{if(data.part!==undefined){progress(data.part);return}const w=waiting.get(data.id);waiting.delete(data.id);data.error?w?.[1](Error(data.error)):w?.[0](data)};
  worker.onerror=e=>{e.preventDefault?.();for(const [,w] of waiting)w[1](Error('worker'));waiting.clear();worker=null};
  progress(0);
 }
 return new Promise((done,fail)=>{const id=++serial;waiting.set(id,[done,fail]);worker.postMessage({id,...job})});
}
const progress=part=>{engine.innerHTML=part<1?`${tr('Đang tải Python, khoảng 7 MB, chỉ một lần','Loading Python, about 7 MB, only once')}<progress max="1" value="${part}"></progress>`:tr('Đang khởi động Python','Starting Python')};
const broken=()=>{engine.textContent=tr('Trình duyệt này chưa chạy được Python nên bảng công chưa đổi theo. Hãy thử bằng Chrome, Edge, Firefox hoặc Safari bản mới.','This browser could not run Python, so the timesheet did not change. Try a recent Chrome, Edge, Firefox or Safari.')};
async function read(){
 const mine=++asked;$('.book').hidden=true;$('.again').hidden=false;
 try{
  const {answer,ms}=await call({ask:{messages,people,month:start.month,year:start.year,confirmed}});if(mine!==asked)return;
  rows=answer.rows;unread=answer.unread;
  engine.textContent=tr(`Python đang chạy trên máy bạn, đọc ${messages.length} tin trong ${number(ms)} ms`,`Python runs on your device and read ${messages.length} messages in ${number(ms)} ms`);
  draw();
 }catch{if(mine===asked)broken()}
}

// ---- which words a row rests on
const plain=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),AMOUNT='(?:1\\s*hh|\\d+(?:[.,]\\d+)?\\s*(?:giờ|tiếng|phút|ph|h|p)(?:\\d{1,2}(?:phút|ph|p)?|\\s+rưỡi)?|\\d+(?:[.,]\\d+)?\\s*[\'’′])';
function spots(m){
 const found=[],mine=rows.map((r,i)=>({r,i})).filter(({r})=>r.state!=='excluded'&&r.messages.includes(m.message_id)).sort((a,b)=>b.r.said.length-a.r.said.length);
 const add=(from,to,i,amount)=>{const same=found.find(f=>f.from===from&&f.to===to);if(same)same.rows.push(i);else if(!found.some(f=>from<f.to&&to>f.from))found.push({from,to,rows:[i],amount})};
 let at=0;const lines=m.body.split('\n').map(text=>{const line={text,at};at+=text.length+1;return line});
 for(const {r,i} of mine){
  if(r.type==='Tăng ca'){
   const name=new RegExp(`(?<![\\p{L}\\d])${plain(r.said)}(?![\\p{L}\\d])`,'giu');
   for(const line of lines){
    if(!/(?:OT|tăng\s+ca|làm\s+thêm)/iu.test(line.text))continue;
    const hit=[...line.text.matchAll(name)].find(h=>!found.some(f=>line.at+h.index<f.to&&line.at+h.index+h[0].length>f.from));if(!hit)continue;
    add(line.at+hit.index,line.at+hit.index+hit[0].length,i);
    const time=line.text.match(new RegExp(`(?:OT|tăng\\s+ca|làm\\s+thêm)\\s*:?\\s*${AMOUNT}`,'iu'));if(time)add(line.at+time.index,line.at+time.index+time[0].length,i,true);
    break;
   }
  }else{
   const [,month,day]=r.date.split('-').map(Number),date=m.body.match(new RegExp(`(?<!\\d)(?:(?:sáng|chiều)\\s+)?0?${day}/0?${month}(?!\\d)`,'iu')),action=m.body.match(/(?:về\s+sớm|đi\s+trễ|nghỉ)(?:\s+\d+(?:[.,]\d+)?\s*(?:phút|giờ|tiếng|h|p))?/iu);
   if(date)add(date.index,date.index+date[0].length,i);if(action&&(r.type!=='Nghỉ'||!date))add(action.index,action.index+action[0].length,i);
  }
 }
 return found.sort((a,b)=>a.from-b.from);
}
const tone=i=>rows[i].state==='pending'?'pending':rows[i].group==='contractor'?'contractor':'official';
function marked(m){
 let out='',at=0;for(const s of spots(m)){out+=esc(m.body.slice(at,s.from))+`<mark class="${s.amount&&new Set(s.rows.map(tone)).size>1?'official':tone(s.rows[0])}" data-rows="${s.rows.join(' ')}">${esc(m.body.slice(s.from,s.to))}</mark>`;at=s.to}
 return out+esc(m.body.slice(at));
}

// ---- drawing
const initials=name=>name.split(/\s+/).slice(-2).map(w=>w[0]).join('').toUpperCase();
const when=m=>`${m.send_time.slice(8,10)}/${m.send_time.slice(5,7)}, ${m.send_time.slice(11,16)}`,dayOf=d=>d?`${d.slice(8)}/${d.slice(5,7)}`:'';
const time=min=>{const h=Math.floor(min/60),m=min%60;return english?[h&&`${h} h`,m&&`${m} min`].filter(Boolean).join(' '):[h&&`${h} giờ`,m&&`${m} phút`].filter(Boolean).join(' ')};
function what(r){
 if(r.type==='Tăng ca')return tr('Tăng ca ','Overtime ')+time(r.ot);
 if(r.type==='Nghỉ'){const kind=r.subtype==='Phép năm'?tr('Nghỉ phép năm','Annual leave'):r.subtype==='Không lương'?tr('Nghỉ không lương','Unpaid leave'):r.subtype==='Nghỉ bù'?tr('Nghỉ bù','Time off in lieu'):tr('Nghỉ','Leave');return kind+(r.leave===.5?tr(', nửa ngày',', half a day'):tr(', cả ngày',', full day'))}
 const act=r.type==='Về sớm'?tr('Về sớm','Left early'):r.type==='Đi trễ'?tr('Đi trễ','Came late'):r.type;
 return r.paid?`${act} ${time(r.paid)}${tr(', có lương',', paid')}`:r.off?`${act} ${time(r.off)}${tr(', không làm bù',', not made up')}`:r.made_up?`${act} ${time(r.made_up)}${tr(', có làm bù',', to be made up')}`:act;
}
const SAY=[
 [/trùng người\/ngày\/loại/,r=>tr(`${r.name} đã có một dòng cùng loại ngày ${dayOf(r.date)}. Cần gộp hai dòng hoặc bỏ dòng này.`,`${r.name} already has a row of this kind on ${dayOf(r.date)}. Merge the two or drop this one.`)],
 [/không ghi rõ ngày làm việc/,()=>tr('Tin không ghi ngày làm việc. Ngày gửi chỉ là tạm tính.','The message gives no working day. The day it was sent is only a stand-in.')],
 [/hai thời lượng OT khác nhau/,()=>tr('Cùng một người, cùng một ngày mà tin ghi hai thời lượng khác nhau.','The message gives two different amounts for one person on one day.')],
 [/Tên trùng giữa các mã nhận diện/,()=>tr('Cùng tên nhưng ở hai nhóm khác nhau, cần xác nhận có phải một người.','The same name in two groups: someone has to confirm whether it is one person.')],
 [/chưa rõ cách bù hoặc loại nghỉ/,()=>tr('Tin xin nghỉ chưa rõ loại nghỉ hoặc cách bù.','The kind of leave or how it is made up is not clear.')],
 [/chưa nêu có làm bù/,()=>tr('Tin chưa nêu có làm bù hay không.','The message does not say whether the time is made up.')],
 [/dự định, lời xin, câu hỏi/,()=>tr('Câu này là dự định, lời xin, câu hỏi hoặc đã hủy, chưa phải giờ đã làm.','This is a plan, a request, a question or something called off, not hours already worked.')],
 [/chưa có dòng nào cho người này/,r=>tr(`Tin nhắc ${r.name} nhưng câu chưa rõ. Người kiểm tra cần đọc lại.`,`The message mentions ${r.name}, but the sentence is not clear. A person has to read it.`)],
 [/thời lượng ước chừng/,()=>tr('Tin chỉ ghi thời lượng ước chừng.','The message only gives a rough amount of time.')],
 [/nằm sau ngày gửi tin/,()=>tr('Ngày làm nằm sau ngày gửi tin, có thể mới là kế hoạch.','The working day comes after the message, so it may only be a plan.')],
 [/lời sửa hoặc đính chính/,()=>tr('Tin có lời đính chính, cần xem số cuối cùng.','The message corrects itself, so someone has to settle the final number.')],
 [/Hơn 12 giờ tăng ca/,()=>tr('Hơn 12 giờ tăng ca trong một ngày, có thể tin ghi giờ đồng hồ.','More than 12 hours in one day: the message may give a time of day.')],
 [/gửi sau nửa đêm/,()=>tr('Tin gửi sau nửa đêm nên chưa rõ “hôm nay” là ngày nào.','Sent after midnight, so it is not clear which day “today” is.')],
 [/Tin nguồn ghi CTV/,()=>tr('Tin ghi là CTV nhưng tên có trong danh sách nhân viên.','The message says contractor, yet the name is on the staff list.')],
];
const reason=r=>{const all=[...r.issues,r.why||''].join(' ');if(r.choices.length&&r.group==='unresolved')return tr(`Có ${r.choices.length} người tên ${r.said}. Tin này nói về ai?`,`${r.choices.length} people are called ${r.said}. Who is meant?`);for(const [test,say] of SAY)if(test.test(all))return say(r);return tr('Chưa đủ căn cứ, cần người kiểm tra: ','Not enough proof, a person has to check: ')+(r.issues[0]||r.why||'').replace(/^[a-z_]+:\s*/,'')};
const NOTE={plan:tr('Mới là dự kiến nên không tính công.','Only a plan, so nothing is counted.'),info:tr('Không nói về chấm công nên không ra dòng nào.','Not about attendance, so it leaves no row.'),free:tr('Câu viết tự do. Bản đầy đủ nhờ AI đọc câu này, rồi vẫn cho qua các luật ở đây.','Written in free words. The full application lets an AI read it, then applies the same rules.')};
function draw(){
 list.innerHTML=messages.map(m=>editing===m.message_id
  ?`<li class="msg" data-id="${m.message_id}"><span class="face" aria-hidden="true">${esc(initials(m.name))}</span><div class="meta"><b>${esc(m.name)}</b><time>${when(m)}</time><button type="button" data-done>${tr('Xong','Done')}</button></div><textarea rows="${Math.max(2,m.body.split('\n').length)}" aria-label="${tr('Nội dung tin nhắn của','Message by')} ${esc(m.name)}">${esc(m.body)}</textarea></li>`
  :`<li class="msg" data-id="${m.message_id}"><span class="face" aria-hidden="true">${esc(initials(m.name))}</span><div class="meta"><b>${esc(m.name)}</b><time>${when(m)}</time><button type="button" data-edit aria-label="${tr('Sửa tin của','Edit the message by')} ${esc(m.name)}, ${when(m)}">${tr('Sửa','Edit')}</button></div><div><p class="said" lang="vi">${marked(m)}</p>${english&&GLOSS[m.message_id]&&start.messages.find(s=>s.message_id===m.message_id)?.body===m.body?`<small>${GLOSS[m.message_id]}</small>`:''}${unread[m.message_id]?`<small class="note">${NOTE[unread[m.message_id]]}</small>`:''}</div></li>`).join('');
 const left=IDEAS.filter(i=>!messages.some(m=>m.body===i[2]));
 $('.more').innerHTML=left.map((i,n)=>`<button type="button" data-idea="${IDEAS.indexOf(i)}">${tr('Thêm tin','Add')}: ${esc(i[2].split('\n').at(-1))}${english?`<small>${i[3]}</small>`:''}</button>`).join('')+`<button type="button" data-blank>${tr('Thêm tin của bạn','Add your own')}</button>`;
 $('.people').innerHTML=people.map(p=>`<li>${esc(p.full_name)}<button type="button" data-leave="${esc(p.id)}" aria-label="${tr('Bỏ','Remove')} ${esc(p.full_name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></li>`).join('');
 const shown=rows.map((r,i)=>({r,i})).filter(({r})=>r.state!=='excluded'),part=[['official',tr('Tính vào bảng công','Counted'),({r})=>r.state!=='pending'&&r.group==='official'],['contractors',tr('Cộng tác viên','Contractors'),({r})=>r.state!=='pending'&&r.group==='contractor'],['waiting',tr('Chờ người xác nhận, chưa tính','Waiting for a person, not counted'),({r})=>r.state==='pending']];
 groups.innerHTML=part.map(([kind,name,test])=>{const mine=shown.filter(test);if(!mine.length&&kind!=='official')return '';
  return `<section class="group ${kind}"><h3>${name}<span>${mine.length} ${tr('dòng',mine.length===1?'row':'rows')}</span></h3><ul class="rows">${mine.map(({r,i})=>`<li class="row"><button type="button" data-row="${i}" aria-pressed="${active===i}"><span><b>${esc(r.name)}</b>${r.state==='confirmed'?`<span class="tag">${tr('đã xác nhận','confirmed')}</span>`:''}</span><em>${dayOf(r.date)}</em><span class="what">${esc(what(r))}</span></button>${r.state==='pending'?`<div class="choose"><p>${esc(reason(r))}</p><div>${r.group==='unresolved'?r.choices.map(c=>`<button type="button" data-choose="${i}" data-person="${esc(c.id)}">${esc(c.name)}</button>`).join(''):''}<button type="button" class="drop" data-drop="${i}">${tr('Bỏ dòng này','Drop this row')}</button></div></div>`:''}</li>`).join('')||`<li class="nothing">${tr('Chưa có dòng nào.','No rows yet.')}</li>`}</ul></section>`}).join('');
 light();
 if(editing){const t=list.querySelector('textarea');t.focus({preventScroll:true});t.setSelectionRange(t.value.length,t.value.length)}
}
function light(i=active){for(const m of $$('.msg mark'))m.classList.toggle('hot',i!==null&&m.dataset.rows.split(' ').includes(String(i)))}

// ---- an answer of an AI with one mistake in it
const caught=$('.caught'),faults={turn:{},picked:null,run:0};
const line=(who,day,min,wrong)=>`<p class="entry"><b class="${wrong==='who'?'wrong':''}">${esc(who)}</b><span class="${wrong==='day'?'wrong':''}">${dayOf(day)}</span><span class="${wrong==='amount'?'wrong':''}">${tr('tăng ca','overtime')} ${time(min)}</span></p>`;
function verdict(kind,r){
 const w=r.wrong,s=r.instead,m=messages.find(x=>x.message_id===r.message),who=s?.name,named=x=>r.rows.find(y=>y.name===x.name&&y.date===x.date&&y.ot===x.ot&&y.state==='counted');
 const ai={amount:()=>line(w.name,w.date,w.ot,'amount'),day:()=>line(w.name,w.date,w.ot,'day'),missing:()=>`<p class="entry none">${tr(`Không có dòng nào cho ${esc(who)}.`,`No row for ${esc(who)}.`)}</p>`,ghost:()=>line(w.name,w.date,w.ot,'who'),plan:()=>line(w.name,w.date,w.ot,'amount')}[kind]();
 const trust={
  amount:()=>tr(`Dùng thẳng thì ${who} được tính thừa ${time(w.ot-s.ot)}.`,`Used as it is, ${who} would be paid for ${time(w.ot-s.ot)} too much.`),
  day:()=>tr(`Dùng thẳng thì giờ công bị ghi sang ngày ${dayOf(w.date)}.`,`Used as it is, the hours would land on ${dayOf(w.date)}.`),
  missing:()=>tr(`Dùng thẳng thì ${who} mất ${time(s.ot)} mà không ai được nhắc.`,`Used as it is, ${who} would lose ${time(s.ot)} and nobody would be told.`),
  ghost:()=>tr(`Dùng thẳng thì ${w.name} được tính ${time(w.ot)} không hề làm.`,`Used as it is, ${w.name} would be paid for ${time(w.ot)} never worked.`),
  plan:()=>tr(`Dùng thẳng thì ${time(w.ot)} chưa làm đã được tính công.`,`Used as it is, ${time(w.ot)} not yet worked would be counted.`)}[kind]();
 const kept=s&&named(s),mine=y=>s&&y.name===s.name,held=r.held.find(y=>mine(y)&&y.date===s.date&&y.ot===s.ot)||r.held.find(mine)||w&&r.held.find(y=>y.said===w.name||y.name.endsWith(w.name));
 let out,say,state='good';
 if(kept){out=line(kept.name,kept.date,kept.ot);say=tr('Luật đọc lại tin gốc và ghi đúng.','The rules read the message again and enter it right.')}
 else if(kind==='ghost'&&!r.rows.some(y=>y.said===w.name||y.name.endsWith(w.name))){out=`<p class="entry none">${tr(`Không có dòng nào cho ${esc(w.name)}.`,`No row for ${esc(w.name)}.`)}</p>`;say=tr('Dòng bịa bị loại, vì tin không nhắc tới người này.','The made-up row is dropped, because the message never mentions this person.')}
 else if(held){state='wait';out=line(held.name,held.date,held.ot);say=reason(held)+' '+tr('Dòng này chờ người xác nhận, chưa được cộng.','The row waits for a person and is not counted.')}
 else{state=r.leaked?'bad':'wait';out='';say=r.leaked?tr('Cái sai này lọt qua luật. Nhóm cần thêm một luật cho câu như vậy.','This mistake got past the rules. The project needs a rule for sentences like this.'):tr('Không dòng sai nào được cộng.','No wrong row is counted.')}
 caught.innerHTML=`<ol class="chain"><li><h3>${tr('Tin gốc','The message')}</h3><blockquote lang="vi">${esc(m.body)}</blockquote>${english&&GLOSS[m.message_id]&&start.messages.some(x=>x.message_id===m.message_id&&x.body===m.body)?`<small>${GLOSS[m.message_id]}</small>`:''}</li><li class="lie"><h3>${tr('AI trả lời, sai một chỗ','The AI answers, wrong in one place')}</h3>${ai}<p>${trust}</p></li><li class="${state}"><h3>${tr('Bảng công sau khi soát','The timesheet after the check')}</h3>${out}<p>${say}</p></li></ol>${kind==='plan'?'':`<button type="button" class="other" data-other>${tr('Thử với người khác','Try it on someone else')}</button>`}`;
}
async function fault(kind,next){
 const mine=++faults.run;if(next)caught.setAttribute('aria-live','polite');if(editing&&settle())await read();
 if(faults.picked===kind&&next)faults.turn[kind]=(faults.turn[kind]||0)+1;faults.picked=kind;const turn=faults.turn[kind]||0;
 $$('[data-mistake]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mistake===kind));
 // The answers for the sample messages were worked out beforehand, with the same Python.
 const untouched=JSON.stringify([messages,people])===JSON.stringify([start.messages,start.people]),ready=untouched&&start.trials[kind];
 let r=ready?ready[turn%ready.length]:null;
 if(!r){
  caught.innerHTML=`<p class="tip">${tr('Đang chạy luật của dự án trên máy bạn…','Running the project’s rules on your device…')}</p>`;
  try{r=(await call({ask:{messages,people,month:start.month,year:start.year,mistake:kind,turn}})).answer}catch{if(mine===faults.run)caught.innerHTML=`<p class="tip">${tr('Trình duyệt này chưa chạy được Python nên chưa thử được.','This browser could not run Python, so there is nothing to show.')}</p>`;return}
  if(mine!==faults.run)return;
 }
 if(r.none){caught.innerHTML=`<p class="tip">${kind==='plan'?tr('Các tin ở trên không có câu nào là dự định. Thêm một tin như “Dự kiến Lan OT 2h” rồi thử lại.','None of the messages above is a plan. Add one such as “Dự kiến Lan OT 2h” and try again.'):tr('Các tin ở trên chưa có dòng tăng ca nào để làm sai.','There is no overtime above to get wrong.')}</p>`;return}
 verdict(kind,r);
}

// ---- the workbook
async function book(button){
 button.disabled=true;
 try{
  if(!worker)await call({ask:{messages,people,month:start.month,year:start.year,confirmed}});
  const {file,sheets,ms}=await call({book:true}),box=$('.book'),save=$('.save');
  URL.revokeObjectURL(save.href);save.href=URL.createObjectURL(new Blob([file],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
  save.textContent=tr(`Tải tệp về, ${number(file.length/1024)} KB`,`Download the file, ${number(file.length/1024)} KB`);
  engine.textContent=tr(`Python đã tạo tệp Excel trên máy bạn trong ${number(ms)} ms`,`Python made the Excel file on your device in ${number(ms)} ms`);
  const tabs=$('.tabs');tabs.innerHTML=sheets.map((s,i)=>`<button type="button" role="tab" data-tab="${i}" aria-selected="false" tabindex="-1">${esc(s.name)}</button>`).join('');
  const show=i=>{[...tabs.children].forEach((b,n)=>{b.setAttribute('aria-selected',n===i);b.tabIndex=n===i?0:-1});const s=sheets[i],full=s.rows.filter((r,n)=>!n||r.some(c=>c!=='')),used=full[0].map((_,c)=>full.slice(1).some(r=>r[c]!==''&&r[c]!==0)),cell=c=>typeof c==='number'?String(c).replace('.',english?'.':','):c;
   $('.grid').innerHTML=full.length<2?`<p class="nothing">${tr('Trang này chưa có dòng nào.','This sheet has no rows yet.')}</p>`:`<table><thead><tr>${full[0].map((c,n)=>used[n]?`<th scope="col">${esc(c)}</th>`:'').join('')}</tr></thead><tbody>${full.slice(1).map(r=>`<tr>${r.map((c,n)=>used[n]?`<td${String(c).length>34?' class="long"':''}>${esc(cell(c))}</td>`:'').join('')}</tr>`).join('')}</tbody></table>`;$('.grid').scrollTo(0,0)};
  tabs.onclick=e=>{const b=e.target.closest('[data-tab]');if(b)show(+b.dataset.tab)};
  tabs.onkeydown=e=>{const step={ArrowRight:1,ArrowLeft:-1}[e.key];if(!step)return;const n=(+e.target.dataset.tab+step+sheets.length)%sheets.length;show(n);tabs.children[n].focus()};
  box.hidden=false;show(2);box.scrollIntoView({behavior:calm.matches?'auto':'smooth',block:'start'});
 }catch{broken()}
 button.disabled=false;
}

// ---- hands
/* Someone about to change something waits less if Python is already on its way. */
const warm=()=>{if(worker||!start||navigator.connection?.saveData)return;call({}).then(()=>{if(engine.querySelector('progress')||!asked)engine.textContent=tr('Python đã sẵn sàng trên máy bạn.','Python is ready on your device.')}).catch(()=>{})};
for(const s of ['.messages','.groups','.staff','.export .run'])for(const e of ['pointerenter','focusin'])$(s).addEventListener(e,warm,{once:true});
const settle=()=>{if(!editing)return false;const m=messages.find(x=>x.message_id===editing),text=list.querySelector('textarea')?.value.trim()??'';editing=null;if(!text){messages=messages.filter(x=>x!==m);return true}const changed=text!==m.body;m.body=text;return changed||m.fresh};
let typing=0;
list.addEventListener('input',e=>{if(!e.target.matches('textarea'))return;clearTimeout(typing);typing=setTimeout(()=>{const m=messages.find(x=>x.message_id===editing);if(!m||!e.target.value.trim())return;m.body=e.target.value.trim();quiet()},450)});
/* While someone is typing only the timesheet moves, the box keeps its place and the cursor. */
async function quiet(){const box=list.querySelector('textarea'),at=box?.selectionStart,value=box?.value;await read();const now=list.querySelector('textarea');if(now&&value!==undefined){now.value=value;now.setSelectionRange(at,at)}}
document.addEventListener('click',e=>{
 const b=e.target.closest('main button');if(!b)return;const d=b.dataset;
 if(d.edit!==undefined){const id=b.closest('.msg').dataset.id;if(settle())read();editing=id;active=null;draw();call({}).catch(broken);return}
 if(d.done!==undefined){clearTimeout(typing);const changed=settle();draw();if(changed)read();return}
 if(d.idea!==undefined||d.blank!==undefined){
  settle();const idea=IDEAS[d.idea]||['Phạm Hoài An','30T09:00',''],account={'Phạm Hoài An':'900','Nguyễn Minh Quân':'901'}[idea[0]],id='n'+(++serial);
  messages.push({message_id:id,room_id:'demo',account_id:account,name:idea[0],body:idea[2]||tr('Team Demo: ngày 30/10\n','Team Demo: ngày 30/10\n'),send_time:`2026-10-${idea[1]}:00+07:00`,fresh:true});
  if(!idea[2]){editing=id;draw();call({}).catch(broken)}else read();return;
 }
 if(d.leave){people=people.filter(p=>p.id!==d.leave);confirmed=confirmed.filter(c=>c.employee!==d.leave);draw();read();return}
 if(d.choose!==undefined){confirmed=confirmed.filter(c=>c.key!==rows[d.choose].key).concat({key:rows[d.choose].key,group:'official',employee:d.person});active=null;read();return}
 if(d.drop!==undefined){confirmed=confirmed.filter(c=>c.key!==rows[d.drop].key).concat({key:rows[d.drop].key,drop:true});active=null;read();return}
 if(d.row!==undefined){active=active===+d.row?null:+d.row;$$('[data-row]').forEach(o=>o.setAttribute('aria-pressed',+o.dataset.row===active));light();if(active!==null){const m=list.querySelector(`[data-id="${rows[active].messages[0]}"]`);m?.scrollIntoView({behavior:calm.matches?'auto':'smooth',block:'nearest'})}return}
 if(d.mistake){fault(d.mistake,true);return}
 if(d.other!==undefined){fault(faults.picked,true);return}
 if(b.matches('.again')){reset();return}
 if(b.matches('.export .run'))book(b);
});
groups.addEventListener('pointerover',e=>{const b=e.target.closest('[data-row]');if(b)light(+b.dataset.row)});groups.addEventListener('pointerleave',()=>light());
groups.addEventListener('focusin',e=>{const b=e.target.closest('[data-row]');if(b)light(+b.dataset.row)});
$('.hire').addEventListener('submit',e=>{e.preventDefault();const box=$('#hire'),name=(box.value||box.placeholder).trim().replace(/\s+/g,' ');if(!name)return;const code='NV'+String(Math.max(0,...people.map(p=>+p.id.slice(2)))+1).padStart(3,'0');people.push({id:code,employee_code:code,full_name:name,aliases:[],chatwork_account_id:'',active:true});box.value='';box.placeholder='';draw();read()});
function reset(){asked++;messages=start.messages.map(m=>({...m}));people=start.people.map(p=>({...p}));confirmed=[];rows=start.answer.rows;unread=start.answer.unread;active=editing=null;$('.book').hidden=true;$('.again').hidden=true;$('#hire').placeholder='Phạm Ngọc Lan';engine.textContent=tr('Kết quả tính sẵn. Sửa một chữ là Python chạy lại ngay trên máy bạn.','Worked out beforehand. Change a word and Python runs again on your device.');draw();faults.turn={};fault('amount')}
fetch('data/ban-dau.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{start=d;reset();/* the messages above have only now taken their place */if(location.hash==='#cho-ai-sai')$('.fault').scrollIntoView({behavior:'instant',block:'start'})}).catch(()=>{engine.textContent=tr('Chưa tải được dữ liệu mẫu. Hãy tải lại trang.','The sample did not load. Please reload the page.')});
})();
