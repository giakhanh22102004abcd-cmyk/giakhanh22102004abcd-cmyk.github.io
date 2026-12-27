/* Measured results as charts that read at a glance. Each one answers a single question:
   the answer comes first, then the picture, how to read it and where it stops being true.
   Every number is in KIEM-CHUNG.md, with a link to the commit it was read from. */
(()=>{
'use strict';
const number=(value,digits=0)=>value.toLocaleString(isEnglish?'en-US':'vi-VN',{minimumFractionDigits:digits,maximumFractionDigits:digits});
const percent=(value,digits=1)=>number(value,digits)+'%';
const signed=value=>(value>0?'+':'−')+number(Math.abs(value),2);
const book='https://github.com/giakhanh22102004abcd-cmyk/giakhanh22102004abcd-cmyk.github.io/blob/main/KIEM-CHUNG.md#';

// One small square per item. Rows are dashed lines, so 2,637 squares cost a few path commands.
function squares(total,wrong,columns){
 const right=total-wrong,rows=Math.ceil(total/columns);
 const run=(from,to)=>{
  let d='';
  for(let row=Math.floor(from/columns);row*columns<to;row++){
   const a=Math.max(from,row*columns)-row*columns,b=Math.min(to,(row+1)*columns)-row*columns;
   d+=`M${a*6} ${row*6+2.5}h${(b-a)*6-1}`;
  }
  return d;
 };
 return `<svg class="squares" viewBox="0 0 ${columns*6-1} ${rows*6-1}" aria-hidden="true"><path d="${run(0,right)}"/>${wrong?`<path class="wrong" d="${run(right,total)}"/>`:''}</svg>`;
}
const key=(kind,label)=>`<span class="key"><i class="${kind}"></i>${label}</span>`;
const dots=(right,total)=>`<span class="dots" aria-hidden="true">${'<i></i>'.repeat(right)}${'<i class="missed"></i>'.repeat(total-right)}</span>`;

// A hundred people who once had a stroke, standing in rows. Those a list would have invited are filled in.
const person='m3 .6a2.4 2.4 0 1 1 0 4.8a2.4 2.4 0 1 1 0-4.8zm-2.2 5.6h4.4a1.6 1.6 0 0 1 1.6 1.6v4.9h-1.5v5.5h-1.9v-4.9h-.8v4.9h-1.9v-5.5h-1.5v-4.9a1.6 1.6 0 0 1 1.6-1.6z';
function crowd(found){
 const columns=matchMedia('(max-width:560px)').matches?25:50,at=n=>`M${n%columns*10+2} ${Math.floor(n/columns)*22}`+person;
 const draw=(from,to)=>Array.from({length:to-from},(_,n)=>at(from+n)).join('');
 return `<svg class="crowd" viewBox="0 0 ${columns*10} ${100/columns*22-2}" aria-hidden="true"><path d="${draw(0,found)}"/><path class="left" d="${draw(found,100)}"/></svg>`;
}

const sources=[['Vĩnh Long',928,949],['DurianLDD',879,892],['Mendeley v5',503,523],['VNDurLeaf',259,273]];
const batches=[
 [tr('Tổ ong chưa từng nghe','A hive it has never heard'),.81,.70,.91],
 [tr('Máy ghi khác, cùng kiểu','Another recorder of the same kind'),.69,.56,.82],
 [tr('Đợt ghi âm hoàn toàn mới','An entirely new recording season'),.59,.45,.73],
 [tr('Trại ong khác, ở Canada','Another apiary, in Canada'),.56,.45,.73]
];
const seasons=[
 [tr('Năm 2022','2022'),837704,643700,23.2],
 [tr('Năm 2021','2021'),704202,542232,23.0],
 [tr('07/2021 đến 06/2022','Jul 2021 to Jun 2022'),799740,604593,24.4]
];
// Messages with one mistake in the AI's answer: docs/verification/ai-errors-2026-12-27.json of AttendSift-AI.
const misread=[
 [tr('Câu nói tự do, để riêng','Free sentences, kept aside'),4800,63.1],
 [tr('Câu nói tự do, dùng khi phát triển','Free sentences, used while building'),7200,46.8],
 [tr('Dự định, câu hỏi, câu nhắc hai người','Plans, questions, two people in one line'),2600,21.5],
 [tr('Câu theo mẫu của công ty','Sentences in the company’s format'),4854,.1]
];
// Sample profiles published with the study: reports/tables/local_explanation_examples.json.
const average=4.19;
const label={
 age:tr('Tuổi','Age'),pressure:tr('Tăng huyết áp','High blood pressure'),artery:tr('Bệnh mạch vành','Coronary disease'),
 attack:tr('Từng nhồi máu cơ tim','Past heart attack'),kidney:tr('Bệnh thận mạn','Chronic kidney disease'),sugar:tr('Đái tháo đường','Diabetes'),
 lung:tr('Bệnh phổi tắc nghẽn','COPD'),smoke:tr('Hút thuốc','Smoking'),drink:tr('Uống rượu bia nhiều','Heavy drinking'),
 move:tr('Vận động thể lực','Physical activity'),fat:tr('Mỡ máu cao','High cholesterol')
};
const no=tr('không','no'),yes=tr('có','yes');
const people=[
 {name:tr('Nữ, 35 tuổi','Woman, 35'),note:tr('không bệnh nền','no chronic illness'),score:.35,
  why:tr('Tuổi trẻ và không có bệnh nền kéo điểm xuống.','Being young and free of chronic illness pulls the score down.'),
  parts:[['age','35',-1.13],['pressure',no,-.59],['artery',no,-.37],['attack',no,-.35],['kidney',no,-.22],['sugar',no,-.22]]},
 {name:tr('Nam, 58 tuổi','Man, 58'),note:tr('tăng huyết áp, hút thuốc','high blood pressure, smoker'),score:5.36,
  why:tr('Tăng huyết áp và hút thuốc đẩy điểm lên nhiều nhất.','High blood pressure and smoking push the score up the most.'),
  parts:[['pressure',yes,1.39],['smoke',tr('đang hút','smoker'),1.15],['drink',yes,-.81,1],['move',no,.76],['fat',yes,.53],['attack',no,-.5]]},
 {name:tr('Nam, 76 tuổi','Man, 76'),note:tr('từng nhồi máu cơ tim','past heart attack'),score:26.81,
  why:tr('Từng nhồi máu cơ tim đẩy điểm lên nhiều nhất.','A past heart attack pushes the score up the most.'),
  parts:[['attack',yes,9.04],['artery',yes,3.67],['kidney',yes,3.13],['pressure',yes,2.26],['sugar',yes,2.02],['move',no,1.67]]}
];
function profile(index){
 const {score,why,parts}=people[index],reach=Math.max(...parts.map(p=>Math.abs(p[2])));
 const rest=score-average-parts.reduce((sum,p)=>sum+p[2],0);
 const row=(name,value,amount,flag)=>{
  const size=Math.min(100,Math.abs(amount)/reach*100);
  return `<li><span class="factor">${name}${value?` <small>${value}</small>`:''}${flag?`<em>${tr('Trái khuyến cáo y tế, hệ thống gắn cờ','Contradicts medical advice, so it is flagged')}</em>`:''}</span><span class="push ${amount>0?'up':'down'}" aria-hidden="true"><i style="--size:${size.toFixed(1)}%"></i></span><b>${signed(amount)}</b></li>`;
 };
 return `<p class="evidence-answer"><strong>${percent(score,score<1?2:1)}</strong><span>${score<average?tr('thấp hơn mức trung bình','below the average of'):tr('cao hơn mức trung bình','above the average of')} ${percent(average)}. ${why}</span></p>
 <ul class="factors" aria-label="${tr('Câu trả lời làm điểm tăng hay giảm, tính bằng điểm phần trăm','How each answer moves the score, in percentage points')}">${parts.map(([id,value,amount,flag])=>row(label[id],value,amount,flag)).join('')}${row(tr('Các câu trả lời khác','All other answers'),'',rest)}</ul>`;
}

const cases={
 leaf:{
  section:'1-nhận-diện-bệnh-trên-lá-sầu-riêng',
  answer:['97,4%','97.4%',tr('số ảnh thử nghiệm được nhận diện đúng: 2.569 trong 2.637 ảnh.','of the test photos identified correctly: 2,569 out of 2,637.')],
  read:tr('Mỗi ô là một ảnh sầu riêng.','Each square is one durian photo.')+key('right',tr('đúng','right'))+key('wrong',tr('sai','wrong')),
  chart:()=>`<div class="sources">${sources.map(([name,right,total])=>`<div><p><strong>${name}</strong><span>${tr(`sai ${total-right} trong ${total} ảnh`,`${total-right} of ${total} wrong`)}</span></p>${squares(total,total-right,56)}</div>`).join('')}</div>`,
  limit:tr('Cả bốn nguồn ảnh đều có trong dữ liệu huấn luyện. Ở hai bộ ảnh từ vườn chưa từng thấy, mô hình phân biệt lá khỏe với lá bệnh đúng 99,3% và 96,7%, nhưng tên bệnh hay sai hơn: cháy lá chỉ đúng 52,0% và 29,5%.','All four sources also appear in the training data. On two photo sets from orchards it had never seen, the model told healthy from diseased leaves in 99.3% and 96.7% of the photos, but names were wrong more often: leaf blight was right in only 52.0% and 29.5%.')
 },
 invite:{
  project:'health',section:'8-stroke-risk-explainer',
  answer:['33/100','33/100',tr('người từng đột quỵ được tìm ra khi chỉ đủ suất mời 5% danh sách. Xếp theo tuổi chỉ tìm ra 17.','people with a past stroke are found when only 5% of the list can be invited. Ranking by age finds only 17.')],
  read:tr('Mỗi hình là một người từng đột quỵ.','Each figure is one person who once had a stroke.')+key('right',tr('được mời khám','invited'))+key('left',tr('bị bỏ sót','left out')),
  chart:()=>`<div class="crowds">${[
   [tr('AI của nhóm tôi','My team’s AI'),33],
   [tr('Đếm yếu tố nguy cơ trên bảng tính','Counting risk factors in a spreadsheet'),25],
   [tr('Mời người lớn tuổi trước','Inviting older people first'),17]
  ].map(([name,found])=>`<div><p><strong>${name}</strong><span>${found}/100</span></p>${crowd(found)}</div>`).join('')}</div>`,
  limit:tr('Thử trên 83.382 người Mỹ đang đi làm, trong đó 1.224 người từng đột quỵ. Khi mời được 37% danh sách, đếm yếu tố nguy cơ cũng gần bằng AI. Chưa thử ở Việt Nam.','Tested on 83,382 employed people in the US, 1,224 of whom had had a stroke. Once 37% of the list can be invited, counting risk factors does almost as well. Not yet tested in Vietnam.')
 },
 health:{
  section:'8-stroke-risk-explainer',
  chart:()=>`<div class="people" role="group" aria-label="${tr('Chọn một hồ sơ mẫu','Choose a sample profile')}">${people.map((p,i)=>`<button type="button" data-person="${i}" aria-pressed="${i===1}"><strong>${p.name}</strong><span>${p.note}</span></button>`).join('')}</div><div class="person" aria-live="polite">${profile(1)}</div>`,
  read:tr('Thanh dài là ảnh hưởng nhiều.','A longer bar means a bigger effect.')+key('up',tr('làm điểm tăng','raises the score'))+key('down',tr('làm điểm giảm','lowers the score')),
  limit:tr('Ba hồ sơ mẫu của nghiên cứu. Điểm cho biết hồ sơ giống người từng tự khai đột quỵ đến mức nào, không dùng để chẩn đoán hay dự báo.','Three sample profiles from the study. The score shows how closely a record resembles people who reported a past stroke. It cannot diagnose or predict one.')
 },
 hive:{
  section:'3-nghe-tổ',
  answer:['0,59','0.59',tr('trên 1 khi gặp đợt ghi âm mới, gần như đoán bừa. Với tổ ong mới trong cùng đợt, kết quả tốt hơn: 0,81.','out of 1 on a new recording season, close to guessing. On a new hive in the same season it does better: 0.81.')],
  read:tr('1 là luôn xếp đúng tổ có vấn đề lên trước. Vạch ngang là khoảng ước lượng.','1 means a troubled hive always ranks first. The line shows the estimated range.'),
  chart:()=>{
   const at=v=>((v-.4)/.6*100).toFixed(2)+'%';
   return `<div class="ranges"><div class="range chance" aria-hidden="true"><span></span><span class="range-plot"><em>${tr('0,50 là đoán bừa','0.50 is guessing')}</em></span><span></span></div>${batches.map(([name,value,low,high])=>`<div class="range"><span class="range-name">${name}</span><span class="range-plot" aria-hidden="true"><i style="left:${at(low)};right:calc(100% - ${at(high)})"></i><b style="left:${at(value)}"></b></span><span class="range-value"><strong>${number(value,2)}</strong><small>${number(low,2)}–${number(high,2)}</small></span></div>`).join('')}<div class="range axis" aria-hidden="true"><span></span><span class="range-plot">${[.4,.6,.8,1].map(v=>`<em style="left:${at(v)}">${number(v,1)}</em>`).join('')}</span><span></span></div></div>`;
  },
  limit:tr('Mô hình học từ 4 tổ ong trong 2 đợt ghi âm. Công cụ gợi ý tổ nên xem trước, người nuôi vẫn cần mở tổ kiểm tra.','The model learned from 4 hives over 2 seasons. The tool suggests which hive to check first, and the beekeeper still has to open it.')
 },
 retail:{
  section:'2-dự-báo-doanh-thu-bán-lẻ',
  answer:['−23%','−23%',tr('sai số mỗi ngày so với cách lấy doanh thu cùng ngày năm trước. Kỳ tốt nhất giảm 24,4%.','daily error compared with reusing last year’s sales for the same day. The best period reached −24.4%.')],
  read:tr('Thanh càng ngắn, dự báo càng sát.','The shorter the bar, the closer the forecast.')+key('before',tr('cùng ngày năm trước','same day last year'))+key('right',tr('mô hình','model')),
  chart:()=>`<div class="pairs">${seasons.map(([name,before,after,drop])=>`<div class="pair"><p><strong>${name}</strong><span>${tr('giảm','down')} ${percent(drop)}</span></p><div class="bar-row before"><i style="width:${(before/11500).toFixed(1)}%"></i><b>${number(before)}</b></div><div class="bar-row"><i style="width:${(after/11500).toFixed(1)}%"></i><b>${number(after)}</b></div></div>`).join('')}</div>`,
  limit:tr('Sai số tính theo đơn vị tiền của dữ liệu gốc. Ba kỳ có ngày trùng nhau, và tổng doanh thu năm 2022 vẫn bị dự báo thấp hơn thực tế 12,3%.','Errors use the currency unit of the source data. The three periods share some days, and total 2022 sales were still forecast 12.3% too low.')
 },
 pdf:{
  section:'7-khánh-ai-notebook',
  answer:['45/45','45/45',tr('câu hỏi như khi nói chuyện có đoạn đúng trong năm kết quả đầu. Bản trước chỉ được 24.','everyday questions have the right passage among the first five results. The version before found 24.')],
  read:tr('Mỗi chấm là một câu hỏi.','Each dot is one question.')+key('right',tr('có đoạn đúng','found'))+key('missed',tr('chưa có','missed')),
  chart:()=>`<div class="asked">${[
   [tr('Bản trước, chỉ giữ đoạn trùng quá nửa số từ','Before: only passages sharing more than half the words'),24,45],
   [tr('Trả dấu, sửa chữ gõ sai, tính cả tên mục','Accents put back, slips mended, headings counted'),42,45],
   [tr('Thêm mô hình so theo nghĩa','With a model that compares meaning'),45,45]
  ].map(([name,right,total])=>`<div><p><strong>${name}</strong><span>${right}/${total}</span></p>${dots(right,total)}</div>`).join('')}</div>`,
  limit:tr('Câu hỏi do phía dự án soạn, khóa lại trước khi sửa phần tìm kiếm. Trên 578 câu do người khác viết, đoạn đúng đứng đầu ở 96,0% số câu. Khi tài liệu không có đáp án, ứng dụng nhận ra 8/12 câu.','The project wrote these questions and locked them before the search was changed. On 578 questions written by others, the right passage comes first in 96.0%. When the document has no answer, the app notices 8 of 12.')
 },
 intern:{
  section:'6-tts-manager',
  answer:['379 → 0','379 → 0',tr('ca đếm sai số buổi, thử trên cùng 20.000 lịch thực tập giả lập.','schedules with a wrong session count, on the same 20,000 simulated internships.')],
  read:tr('Mỗi ô là 20 lịch thực tập, mỗi chấm là một câu lịch gõ tay.','Each square stands for 20 schedules, each dot for one typed line.')+key('right',tr('đúng','right'))+key('wrong',tr('đếm sai','miscounted'))+key('missed',tr('chưa đọc đúng','not read right')),
  chart:()=>`<div class="sources"><div><p><strong>${tr('Trước khi sửa','Before the fix')}</strong><span>${tr('sai 379 ca','379 wrong')}</span></p>${squares(1000,19,56)}</div><div><p><strong>${tr('Sau khi sửa','After the fix')}</strong><span>${tr('không còn ca sai','none wrong')}</span></p>${squares(1000,0,56)}</div></div><div class="asked typed">${[[tr('Đọc lịch gõ tay, bản trước','Reading typed schedules, before'),9,24],[tr('Đọc lịch gõ tay, bản này','Reading typed schedules, now'),24,24]].map(([name,right,total])=>`<div><p><strong>${name}</strong><span>${right}/${total}</span></p>${dots(right,total)}</div>`).join('')}</div>`,
  limit:tr('Lỗi đếm xảy ra khi thực tập sinh nghỉ giữa chừng. Lịch là giả lập, câu gõ tay do nhóm viết. Bản Apps Script còn cần thử trên bảng tính thật.','The counting bug appeared when an intern left early. The schedules are simulated and the team wrote the typed lines. The Apps Script version still needs a run on a live spreadsheet.')
 },
 yolo:{
  section:'9-yolo11-phát-hiện-người-và-vùng-đầu',
  answer:['95,5%','95.5%',tr('cặp người được xếp đúng thứ tự gần xa. Nếu chỉ nhìn chiều cao khung thì được 90,4%.','of pairs are put in the right order from near to far. The height of the box alone gives 90.4%.')],
  read:tr('Mỗi chấm là một người đứng thoáng trong 120 cảnh phố dựng 3D.','Each dot is a person in clear view in 120 street scenes made in 3D.')+key('right',tr('tìm thấy','found'))+key('missed',tr('bỏ sót','missed')),
  chart:()=>`<div class="asked">${[
   [tr('Cách máy ảnh dưới 9 m','Less than 9 m from the camera'),347,349],
   [tr('Từ 9 đến 12 m','9 to 12 m'),54,89],
   [tr('Trên 12 m','More than 12 m'),12,66]
  ].map(([name,right,total])=>`<div><p><strong>${name}</strong><span>${right}/${total}</span></p>${dots(right,total)}</div>`).join('')}</div>`,
  limit:tr('Đo bằng YOLO11n-pose có sẵn trên cảnh dựng 3D, chưa phải ảnh đường phố thật.','Measured with the ready-made YOLO11n-pose on scenes made in 3D, not on photos of real streets.')
 },
 attend:{
  section:'4-attendsift-ai',
  answer:['63,1% → 0','63.1% → 0',tr('tin bị AI đọc sai lọt vào bảng công, thử trên cùng 4.800 câu giả lập để riêng.','of the messages the AI misread got into the timesheet, on the same 4,800 made-up sentences kept aside.')],
  read:tr('Thanh càng dài, càng nhiều cái sai lọt vào bảng công.','The longer the bar, the more mistakes reach the timesheet.')+key('before',tr('bản trước','version before'))+key('right',tr('bản này','this version')),
  chart:()=>`<div class="pairs">${misread.map(([name,messages,before])=>`<div class="pair"><p><strong>${name}</strong><span>${number(messages)} ${tr('tin','messages')}</span></p><div class="bar-row before"><i style="width:${(before*.82).toFixed(1)}%"></i><b>${percent(before)}</b></div><div class="bar-row"><b class="clean">${tr('không tin nào','none')}</b></div></div>`).join('')}</div>`,
  limit:tr('AI ở đây là mô phỏng, mỗi tin sai đúng một chỗ, câu do nhóm viết. Đổi lại, 87,5% số câu để riêng phải chờ người duyệt. Nhóm chưa đo máy đọc đúng bao nhiêu phần trăm tin nhắn thật.','The AI here is simulated, each message has exactly one mistake, and the team wrote the sentences. In return, 87.5% of the sentences kept aside wait for a person. How many real messages are read correctly has not been measured.')
 },
 video:{
  section:'5-ai-bproduction',
  answer:['32','32',tr('loại lỗi được soát trước khi tạo hình, khi việc sửa còn dễ.','kinds of mistakes are checked for before any image is made, while they are still easy to fix.')],
  read:tr('Mỗi ô là một loại lỗi.','Each square is one kind of issue.'),
  chart:()=>`<div class="levels">${[
   ['stop',8,tr('Luôn chặn','Always blocks'),tr('Ví dụ: khách không cho dùng hình người','For example, the client allows no people')],
   ['either',5,tr('Chặn hoặc cảnh báo','Blocks or warns'),tr('Tùy tình huống, chẳng hạn thiếu người duyệt','Depends on the case, such as a missing reviewer')],
   ['note',19,tr('Chỉ cảnh báo','Only warns'),tr('Ví dụ: chỉ dẫn quá dài hoặc máy quay đổi hướng nhiều lần','For example, a prompt that is too long or too many camera moves')]
  ].map(([kind,count,name,text])=>`<div class="${kind}"><p><strong>${count}</strong><b>${name}</b><span>${text}</span></p><span class="tiles" aria-hidden="true">${'<i></i>'.repeat(count)}</span></div>`).join('')}</div>`,
  limit:tr('Đây là phạm vi kiểm tra của phần mềm. Chất lượng phim và chi phí cần đo trên từng đơn hàng.','This is what the software checks. Film quality and cost need measuring on each order.')
 }
};

// Where a visitor can put the same question to the project itself: page, place in it, words of the link.
const trials={
 leaf:['demo/leaf/index.html','',tr('Thử với ảnh của bạn','Try a photo of yours')],
 invite:['demo/health/index.html','',tr('Kéo thử số suất khám','Change the number of slots')],
 health:['demo/health/index.html','#danh-sach',tr('Bấm một người, xem bệnh trên cơ thể 3D','Pick a person and see the illness on a 3D body')],
 hive:['demo/hive/index.html','#soi',tr('Xem điểm từng giờ của một tổ','See one hive hour by hour')],
 retail:['demo/retail/index.html','#forecast/chart-forecast-daily',tr('Xem dự báo từng ngày','See the daily forecast')],
 pdf:['demo/pdf/index.html','',tr('Tự hỏi một câu','Ask a question yourself')],
 attend:['demo/attend/index.html','#cho-ai-sai',tr('Tự cho AI đọc sai một tin','Make the AI misread a message')]
};
function render(id,brief=false){
 const c=cases[id];
 if(!c)return '';
 const [vi,en,text]=c.answer||[];
 return `<figure class="evidence" data-evidence="${id}">
  ${c.answer?`<p class="evidence-answer"><strong>${isEnglish?en:vi}</strong><span>${text}</span></p>`:''}
  <div class="evidence-chart">${c.chart()}</div>
  <figcaption><p class="evidence-read"><span>${c.read}</span></p>${brief?'':`<p class="evidence-limit"><b>${tr('Giới hạn','Limits')}</b> ${c.limit}</p>`}</figcaption>
 </figure>`;
}
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-person]');
 if(!button)return;
 const figure=button.closest('.evidence');
 for(const other of figure.querySelectorAll('[data-person]'))other.setAttribute('aria-pressed',String(other===button));
 figure.querySelector('.person').innerHTML=profile(Number(button.dataset.person));
});
window.evidence={render,source:id=>cases[id]?book+encodeURI(cases[id].section):''};

/* The results section: a question on the left, its answer on the right. This file loads
   before app.js, so that a link straight to a project finds its chart. */
document.addEventListener('DOMContentLoaded',()=>{
const board=document.querySelector('.proof-board');
if(!board)return;
const panel=board.querySelector('.proof-panel'),buttons=[...board.querySelectorAll('[data-proof]')];
function show(id){
 for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.proof===id));
 panel.innerHTML=render(id)+`<div class="proof-links"><button type="button" class="btn small-btn" data-detail="${cases[id].project||id}" aria-haspopup="dialog">${tr('Mở dự án','Open the project')}${icon('case-open')}</button>${trials[id]?`<a href="${trials[id][0]+(isEnglish?'?lang=en':'')+trials[id][1]}" target="_blank" rel="noopener">${trials[id][2]}${icon('case-open')}</a>`:''}${ext(window.evidence.source(id),tr('Xem số liệu gốc','Check the source figures'),'book')}</div>`;
}
for(const button of buttons)button.addEventListener('click',()=>{
 show(button.dataset.proof);
 // On a phone the chart sits below the questions, so bring it into view.
 if(matchMedia('(max-width:860px)').matches)panel.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'nearest'});
});
show('leaf');
});
})();
