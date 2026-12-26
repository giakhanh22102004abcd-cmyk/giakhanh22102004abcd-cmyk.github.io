/* "Hỏi nhanh": finds the passage of the profile that answers a question and shows where it
   comes from. Ranking is BM25 over words and word pairs, the same idea as Khánh AI Notebook.
   Everything runs in the visitor's browser and no question leaves the page. When nothing
   fits, it says so instead of guessing. */
(()=>{
'use strict';
const open=id=>({kind:'project',id});
const passages=[
 {id:'who',title:tr('Khánh là ai?','Who is Khánh?'),go:{kind:'section',id:'ve-toi'},
  text:tr('Đặng Gia Khánh là sinh viên năm cuối ngành Trí tuệ nhân tạo tại Đại học FPT Đà Nẵng, dự kiến tốt nghiệp tháng 09/2027. Khánh đang phụ trách bộ phận AI tại B Productions.','Đặng Gia Khánh is a final-year Artificial Intelligence student at FPT University in Da Nang, expected to graduate in September 2027. He currently leads the AI team at B Productions.'),
  keys:tr('giới thiệu bản thân học trường nào ngành gì chuyên ngành học vấn bằng cấp đại học tốt nghiệp khi nào bao giờ ra trường năm mấy sinh viên','introduce yourself background education degree university school major study graduate graduation when student studying year')},
 {id:'goal',title:tr('Khánh đang tìm việc gì?','What role is Khánh looking for?'),go:{kind:'contact',id:'interview'},
  text:tr('Khánh đang tìm việc AI Engineer trong nông nghiệp và y sinh. Hiện Khánh sống ở Đà Nẵng.','Khánh is looking for an AI Engineer role in agriculture or biomedicine. He lives in Da Nang.'),
  keys:tr('muốn làm gì thích làm mảng nào sau khi ra trường lĩnh vực ngành vị trí mong muốn ứng tuyển tuyển dụng công việc mục tiêu nghề nghiệp ở đâu sống nơi ở địa điểm thành phố làm việc sẵn sàng','position job opening hire hiring career goal want wants looking seeking field location live based city where available kind area')},
 {id:'work',title:tr('Công việc tại B Productions','Work at B Productions'),go:{kind:'section',id:'ve-toi'},
  text:tr('Từ tháng 11/2026, Khánh phụ trách bộ phận AI tại B Productions. Khánh điều phối 2 thành viên, thiết kế quy trình sản xuất video 7 bước và dùng Apps Script để đồng bộ tiến độ giữa Google Sheets với Notion. Nhóm đã làm 4 công cụ: chấm công, quản lý thực tập sinh, tra cứu PDF và dựng video.','Since November 2026, Khánh has led the AI team at B Productions. He coordinates 2 people, designed a 7-step video production process and uses Apps Script to sync progress between Google Sheets and Notion. The team built 4 tools for time tracking, intern scheduling, PDF search and video production.'),
  keys:tr('kinh nghiệm làm việc ở b productions làm những gì công ty hiện tại đang làm ở đâu chức vụ việc làm doanh nghiệp công cụ nội bộ nhóm ai mấy người thành viên quy mô bắt đầu đi làm từ khi nào','work experience company current job employer position internal tools business ai team size big small people members start started since when')},
 {id:'lead',title:tr('Kinh nghiệm dẫn dắt nhóm','Leading teams'),go:{kind:'section',id:'ve-toi'},
  text:tr('Khánh là trưởng nhóm của các dự án phân tích tiếng ong, tiền sử đột quỵ, dự báo doanh thu, tra cứu PDF và chấm công. Ở B Productions, Khánh điều phối 2 thành viên của bộ phận AI.','Khánh led the project teams for hive audio, stroke history, sales forecasting, PDF search and time tracking. At B Productions he coordinates the 2 members of the AI team.'),
  keys:tr('lãnh đạo leader trưởng nhóm quản lý nhóm dẫn dắt nhóm nào đội vai trò làm việc nhóm teamwork','leadership leader manage management team teams people role teamwork led')},
 {id:'mentor',title:tr('Cố vấn cho học sinh','Mentoring a high school team'),go:{kind:'section',id:'ve-toi'},
  text:tr('Năm 2025, Khánh là Trưởng ban Mentor của FPT U AI & Robotics Challenge. Khánh đào tạo cố vấn và hướng dẫn đội học sinh THPT giành giải Nhất vòng AI, giữa 5 cơ sở tham gia.','In 2025 Khánh headed the mentors of the FPT U AI & Robotics Challenge. He trained mentors and coached a high school team that won the AI round across 5 campuses.'),
  keys:tr('mentor dạy học hướng dẫn đào tạo giảng dạy cuộc thi robotics học sinh hoạt động ngoại khóa','mentor mentoring teach teaching coach training robotics pupils volunteer')},
 {id:'awards',title:tr('Giải thưởng','Awards'),go:{kind:'section',id:'ve-toi'},
  text:tr('Khánh đạt giải Nhì ICJS Hackathon. Khánh cũng dẫn đội thi giành 3 giải Nhất, tại Open Day 2023, Open Day 2024 và Next Leader 2025.','Khánh won second prize at the ICJS Hackathon. He also led teams to 3 first prizes, at Open Day 2023, Open Day 2024 and Next Leader 2025.'),
  keys:tr('thành tích giải thưởng huy chương hackathon cuộc thi thi đấu thắng đoạt giải thành tựu','achievement achievements award awards prize prizes hackathon competition competitions contest win won')},
 {id:'certificates',title:tr('Chứng chỉ','Certificates'),go:{kind:'link',href:'https://app.notion.com/p/Ch-ng-ch-1f69a2d4506983ffad7b81a46f72cde3?pvs=24',label:tr('Xem trang chứng chỉ','See the certificates')},
  text:tr('Khánh đã hoàn thành 13 chương trình trên Coursera, tổng cộng 59 khóa. Trong đó có Natural Language Processing của DeepLearning.AI, Big Data của UC San Diego và Mathematics for Machine Learning của Imperial College London. Ở khóa AIO 2026 của AI VIETNAM, Khánh đạt 920/1.000 điểm Module 1 và 1.000/1.000 điểm Module 2.','Khánh has completed 13 Coursera programs, 59 courses in total. They include Natural Language Processing by DeepLearning.AI, Big Data by UC San Diego and Mathematics for Machine Learning by Imperial College London. In the AIO 2026 course by AI VIETNAM he scored 920/1,000 in Module 1 and 1,000/1,000 in Module 2.'),
  keys:tr('chứng nhận bằng khóa học coursera học online điểm số tự học','certification certified course courses coursera online score grades self-taught')},
 {id:'skills',title:tr('Ngôn ngữ lập trình và công cụ','Languages and tools'),go:{kind:'section',id:'ve-toi'},
  text:tr('Khánh lập trình bằng Python, SQL, JavaScript và Go. Phần AI dùng PyTorch, scikit-learn, LightGBM, BM25, Claude, Gemini, Veo và Vertex AI. Phần web và tự động hóa dùng FastAPI, Flask, PostgreSQL, Docker, GitHub Actions, Google Apps Script, FFmpeg, Git, pytest và Playwright.','Khánh codes in Python, SQL, JavaScript and Go. For AI he uses PyTorch, scikit-learn, LightGBM, BM25, Claude, Gemini, Veo and Vertex AI. For web and automation he uses FastAPI, Flask, PostgreSQL, Docker, GitHub Actions, Google Apps Script, FFmpeg, Git, pytest and Playwright.'),
  keys:tr('kỹ năng công nghệ biết dùng viết code thành thạo ngôn ngữ lập trình framework thư viện backend machine learning deep learning stack','skill skills technology technologies tech code write programming language languages framework library backend machine learning deep learning stack')},
 {id:'method',title:tr('Cách Khánh kiểm tra kết quả','How Khánh checks results'),go:open('intern'),
  text:tr('Khi làm TTS Manager, Khánh viết thêm một bộ tính độc lập bằng Python để đối chiếu. Nhờ vậy Khánh phát hiện 379 lịch thực tập bị đếm thừa buổi, sửa quy tắc và thử lại cho khớp cả 20.000 trường hợp giả lập.','While building TTS Manager, Khánh wrote an independent calculator in Python to compare against. It exposed 379 internships with too many sessions counted. He fixed the rule and re-ran all 20,000 simulated cases until they matched.'),
  keys:tr('kiểm chứng kiểm thử kiểm tra cách làm việc quy trình test đảm bảo chất lượng làm sao biết đúng sai tin cậy tin được không lỗi bug sửa lỗi','verify verification testing test process quality reliable trust correct right wrong bug bugs debugging fix')},
 {id:'safety',title:tr('Khi AI sai thì sao?','What if the AI is wrong?'),go:open('attend'),
  text:tr('Khánh để AI gợi ý và giữ quyền quyết định cho người. Ở AttendSift AI, dòng công thiếu căn cứ trong tin gốc thì chờ nhân sự. Thử cho AI sai một chỗ ở 4.800 tin giả lập, không cái sai nào lọt vào bảng công. Ở dự án đột quỵ, trợ lý chỉ được nêu con số do phần mềm tính ra.','Khánh lets the AI suggest and leaves the decision to people. In AttendSift AI an entry without evidence in its message waits for HR. With one AI mistake in each of 4,800 made-up messages, none got into the timesheet. In the stroke project the assistant may only state numbers that the software has computed.'),
  keys:tr('ai sai thì sao ai nhầm ai bịa bịa ra đoán bừa tránh ngăn chống rủi ro an toàn chịu trách nhiệm ai quyết định con người duyệt','ai wrong mistake mistakes misread hallucinate made up risk safe safety responsible human in the loop control')},
 {id:'contact',title:tr('Liên hệ với Khánh','Contact Khánh'),go:{kind:'contact',id:'interview'},
  text:tr('Bạn có thể gửi email tới ','You can email ')+email+tr(' hoặc gọi ',' or call ')+$('#profile-phone').textContent.trim()+tr('. Trang cũng có mẫu mời phỏng vấn, soạn sẵn thư và giờ hẹn.','. The site also has an interview form that prepares the message and the time.'),
  keys:tr('liên lạc nhắn tin gửi số điện thoại email mail hẹn phỏng vấn gọi zalo facebook tiktok gặp mặt trao đổi','phone number email mail address interview call meet reach send message schedule facebook tiktok')},
 {id:'cv',title:tr('CV của Khánh','Khánh’s CV'),go:{kind:'link',href:'assets/Dang-Gia-Khanh-CV.pdf?v=11',label:tr('Mở CV','Open the CV')},
  text:tr('CV của Khánh dài một trang, có bản kèm ảnh và bản một cột dễ đọc bằng phần mềm tuyển dụng.','Khánh’s CV is one page long. There is a version with a photo and a single-column version that hiring software reads easily.'),
  keys:tr('sơ yếu lý lịch resume hồ sơ xin việc tải về pdf cv','resume curriculum vitae cv download pdf application')},
 {id:'try',title:tr('Dùng thử dự án ngay trên trang','Try the projects right here'),go:{kind:'link',href:'demo/leaf/index.html'+(isEnglish?'?lang=en':''),label:tr('Thử với một chiếc lá','Try it on a leaf')},
  text:tr('Chín dự án chạy ngay trong trình duyệt của bạn: nhận bệnh lá sầu riêng, trại ong Nghe Tổ, xếp lịch mời khám đột quỵ, chấm công từ tin nhắn, lịch thực tập, tra cứu PDF, soát cảnh video, bảng điều khiển bán lẻ và tìm người gần xa trong ảnh. Nút “Dùng thử ngay” nằm ở từng dự án.','Nine projects run inside your browser: durian leaf diseases, the Nghe Tổ apiary, inviting people for stroke check-ups, timesheets from chat messages, the internship schedule, PDF search, checks for video shots, the retail dashboard and telling who is near and far in a photo. Each of them has a “Try it now” button.'),
  keys:tr('dùng thử chạy thử demo trải nghiệm bản chạy thử xem trực tiếp','demo try live hands-on playground run online')},
 {id:'match',title:tr('Hồ sơ có khớp với tin tuyển dụng không?','Does the profile fit your vacancy?'),go:{kind:'section',id:'tuyen-dung',label:tr('Dán tin tuyển dụng','Paste a job post')},
  text:tr('Bạn dán tin tuyển dụng, trang đối chiếu từng yêu cầu với dự án và chỉ ra cả phần còn thiếu.','Paste the vacancy and the page compares every requirement with the projects, including what is missing.'),
  keys:tr('phù hợp hợp không khớp vị trí yêu cầu công việc jd tin tuyển dụng đối chiếu','fit match suitable suit requirements jd description vacancy compare')},
 {id:'site',title:tr('Trang này được làm thế nào?','How was this site built?'),go:{kind:'link',href:'https://github.com/giakhanh22102004abcd-cmyk/giakhanh22102004abcd-cmyk.github.io',label:tr('Xem mã nguồn trang','See the site’s source')},
  text:tr('Trang web viết bằng HTML, CSS và JavaScript thuần. Mô hình 3D dựng bằng three.js trong một luồng riêng. Ô hỏi này xếp hạng đoạn văn bằng BM25 ngay trong trình duyệt, nên câu hỏi của bạn không gửi đi đâu.','The site uses plain HTML, CSS and JavaScript. The 3D models are drawn with three.js in a separate thread. This question box ranks passages with BM25 inside your browser, so your question is not sent anywhere.'),
  keys:tr('website trang web 3d three.js giao diện frontend chatbot ô hỏi hoạt động thế nào','website page 3d three.js frontend interface chatbot search box how does it work')}
];
// Project passages come from the same text as the project pages.
const extra={
 leaf:tr('lá sầu riêng bệnh cây nông nghiệp ảnh hình ảnh thị giác máy tính computer vision độ chính xác nấm vườn nhận diện','leaf durian plant disease farming crop image photo computer vision accuracy detect detection classify orchard'),
 hive:tr('ong tổ ong tiếng ong âm thanh audio nông nghiệp mất chúa micro ghi âm','bee bees hive honeybee audio sound farming queen queenless detect detection microphone recording'),
 health:tr('đột quỵ y tế sức khỏe y sinh bệnh nhân khảo sát giải thích shap nguy cơ','stroke medical health healthcare biomedical patient survey explain shap risk'),
 retail:tr('doanh thu bán lẻ dự báo dự đoán cửa hàng chuỗi thời gian sai số kinh doanh','sales retail forecast prediction store time series error business revenue'),
 pdf:tr('pdf tài liệu tìm kiếm tra cứu rag hỏi đáp quy định văn bản nlp notebook','pdf document search retrieval rag question answering rules text nlp notebook'),
 attend:tr('chấm công chatwork tăng ca nhân sự excel giờ làm bảng công','timesheet attendance chatwork overtime hr excel hours time tracking'),
 video:tr('video quảng cáo tạo hình ai gemini veo phim dựng phim tạo sinh generative','video advertising ads generate generative gemini veo film editing'),
 intern:tr('thực tập sinh lịch thực tập đếm buổi google sheets tts quản lý','intern interns internship schedule scheduling sessions tool google sheets tts'),
 yolo:tr('yolo phát hiện người vùng đầu camera khoảng cách nhận diện đối tượng','yolo detect person people head camera distance object detection')
};
for(const p of projects){
 if(p.id==='m1'){
  passages.push({id:'m1',title:p.name,go:open('m1'),text:p.name+'. '+p.card.status+'.',keys:tr('sơ cứu hóc dị vật nghẹn y sinh cấp cứu','first aid choking airway emergency biomedical')});
  continue;
 }
 passages.push({id:p.id,title:p.name,go:open(p.id),text:p.approach+' '+p.card.goal,keys:p.question+' '+p.domain+' '+p.stack+' '+extra[p.id]});
 passages.push({id:p.id+'-result',title:p.name+tr(': kết quả',': results'),go:open(p.id),text:p.result+' '+p.limit,keys:tr('kết quả hiệu quả độ chính xác bao nhiêu phần trăm số liệu đo giới hạn hạn chế ','results performance accuracy how much percent figures measured limits limitation ')+extra[p.id]});
}

/* Text to terms. A question typed with accents is compared with accents, so that "cao" does
   not match "quảng cáo". One typed without them ("dot quy") is compared without. */
const bare=text=>text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
// English words also lose their endings: "accurate" and "accuracy" become one term.
const plain=isEnglish?text=>bare(text).replace(/^(.{4,}?)(?:ations?|ating|ates?|acy|ings?|ers?|ed|es|e|s)$/,'$1'):bare;
const exact=text=>text.toLowerCase().normalize('NFC');
const WORD=/[\p{L}\p{N}]+(?:[.+#-][\p{L}\p{N}]+)*/gu;
const small='là có của và các những cho với trong một được khi này đó thì mà gì nào sao không chưa đã đang sẽ từng ở tại về anh bạn em tôi mình hãy xin làm để ra vào như thế rồi nhé ạ à hay hoặc từ đến theo trên dưới khánh cậu ấy em bao nhiêu vậy hả đi cái việc mấy dùng biết loại ai dự án project projects a the an is are was were of and or to in on for with what which who how does do did he his him khanh has have had can could will would you your me my i it its this that tell about any by at from use used know many much kind now today still there be been also please show give after'.split(' ');
// Things people ask that this profile leaves out on purpose.
const absent=/(?:^| )(?:mức lương|lương|muc luong|thu nhập|thu nhap|tuổi|bạn gái|ban gai|người yêu|vợ|chiều cao|cân nặng|salary|wage|age|old|married|girlfriend|height|weight)(?: |$)/;
const words=(text,form)=>[...text.matchAll(WORD)].map(m=>form(m[0]));
const K=1.4,B=.55;
function build(form){
 const ignored=new Set(small.map(form));
 // These words fit many passages. They count towards the score, not towards the coverage.
 const soft=new Set('work data model where dữ liệu mô hình'.split(' ').map(form));
 // Without accents, "chưa" (not yet) and "chúa" (queen bee) look alike. Keep the bee.
 if(form===plain)ignored.delete('chua');
 function terms(list){
  const out=[];
  list.forEach((word,i)=>{
   if(!ignored.has(word))out.push(word);
   // Vietnamese words are often two syllables, so neighbouring pairs count as one more term.
   const next=list[i+1];
   if(next&&!(ignored.has(word)&&ignored.has(next)))out.push(word+'_'+next);
  });
  return out;
 }
 const entries=passages.map(p=>{
  const counts=new Map();
  // The title and the search hints describe the passage, so they weigh more than its text.
  for(const [text,weight] of [[p.text,1],[p.title,2.3],[p.keys,1.15]])for(const t of terms(words(text,form)))counts.set(t,(counts.get(t)||0)+weight);
  return {p,counts,length:[...counts.values()].reduce((a,b)=>a+b,0)};
 });
 const mean=entries.reduce((sum,e)=>sum+e.length,0)/entries.length,spread=new Map();
 for(const e of entries)for(const t of e.counts.keys())spread.set(t,(spread.get(t)||0)+1);
 const rarity=t=>Math.log(1+(entries.length-(spread.get(t)||0)+.5)/((spread.get(t)||0)+.5));
 const known=[...spread.keys()].filter(t=>!t.includes('_'));
 // One wrong letter in a longer word still matches.
 function mend(word){
  if(ignored.has(word)||spread.has(word)||word.length<5)return word;
  for(const other of known){
   if(Math.abs(other.length-word.length)>1||other[0]!==word[0])continue;
   let i=0,j=0,misses=0;
   while(i<word.length&&j<other.length&&misses<2){
    if(word[i]===other[j]){i++;j++}
    else{misses++;if(word.length>other.length)i++;else if(word.length<other.length)j++;else{i++;j++}}
   }
   if(misses+(word.length-i)+(other.length-j)<2)return other;
  }
  return word;
 }
 return question=>{
  const wanted=[...new Set(terms(words(question,form).map(mend)))],single=wanted.filter(t=>!t.includes('_'));
  const telling=single.filter(t=>!soft.has(t)),needed=telling.length?telling:single;
  const whole=needed.reduce((sum,t)=>sum+rarity(t),0),typed=bare(question);
  const figures=/ket qua|chinh xac|hieu qua|phan tram|result|accura|perform|how well/.test(typed),story=/lam gi|the nao|cach lam|what does|any work|how did/.test(typed);
  const using=/^(?:(?:khanh|anh|em|ban|he|does he|can he|has he) )?(?:co )?(?:biet|dung|viet|know|use|code)/.test(typed);
  const proving=/(?:kiem (?:thu|tra|chung)|test|check|verif)/.test(typed)&&/the nao|cach|how/.test(typed)||/(?:lam sao|sao|how).{0,24}(?:biet|tin|know|trust).{0,40}(?:dung|duoc|correct|right|true)/.test(typed);
  const list=entries.map(({p,counts,length})=>{
   let score=0;
   for(const t of wanted){
    const f=counts.get(t);
    if(f)score+=rarity(t)*(t.includes('_')?1.25:1)*f*(K+1)/(f+K*(1-B+B*length/mean));
   }
   if(p.id.endsWith('-result'))score*=figures?2.2:story?.6:.92;
   if(p.id==='method'&&proving)score*=2.5;
   if(p.id==='skills'&&using)score*=1.4;
   // Share of the question, by weight, that this passage covers.
   const cover=needed.reduce((sum,t)=>sum+(counts.has(t)?rarity(t):0),0)/(whole||1);
   return {p,score:score*(.3+.7*cover),cover,paired:wanted.some(t=>t.includes('_')&&counts.has(t))};
  }).filter(r=>r.score>0).sort((a,b)=>b.score-a.score);
  return {list,single,pairs:new Set(wanted.filter(t=>t.includes('_'))),form,sure:!!list[0]&&list[0].score>2.1&&list[0].cover>=(isEnglish?.4:.45)};
 };
}
const withAccents=build(exact),withoutAccents=build(plain);
function rank(question){
 if(absent.test(exact(question).replace(/[?.,!]/g,'')))return {list:[],single:[],pairs:new Set(),form:plain,sure:false};
 if(/^(?:(?:khanh|he|anh)?\s*(?:la ai|who(?: is|'s)?(?: khanh| he)?)|(?:tell me(?: more)? about|introduce|(?:hay )?gioi thieu(?: ve)?)(?: khanh| him| anh| ban than| yourself)?)\W*$/.test(bare(question).trim()))return {list:[{p:passages[0],score:9,cover:1}],single:[],pairs:new Set(),form:plain,sure:true};
 if(/[^\x00-\x7f]/.test(question)){const found=withAccents(question);if(found.sure)return found;
  // Accents can be wrong too. Accept the looser match only when it covers most of the question.
  const loose=withoutAccents(question);
  return loose.sure&&loose.list[0].paired&&loose.list[0].cover>=.75?loose:{...found,sure:false};
 }
 return withoutAccents(question);
}
// "Khánh có biết Docker không?" is answered from the list of skills in match.js: what was done with it and
// where to see that, or plainly that the profile has none. Other questions keep the ranking above.
const ability=/(?:^|\s)(?:biet|dung duoc|co dung|da dung|tung dung|dung|su dung|co lam|da lam|tung lam|lam duoc|viet duoc|code duoc|thanh thao|kinh nghiem|know|knows|used?|using|uses|experience|familiar|skilled|work(?:ed|s)? with|proficient)(?:\s|$)/;
const telling=/(?:^|\s)(?:lam gi|the nao|ra sao|bao nhieu|ket qua|vi sao|tai sao|bao gio|khi nao|o dau|may|how|why|when|where|what does|how many|how much|results?)(?:\s|$)/;
const standing={yes:tr('đã làm trong dự án','done in a project'),part:tr('mới làm một phần','partly done'),learned:tr('đã học, chưa có dự án','studied, no project yet'),no:tr('chưa có trong hồ sơ','not in the profile')};
function aboutSkills(question,found){
 const read=window.jobMatch?.read(question);
 const skills=read?.skills.filter(s=>s.state==='no'||s.proof.some(p=>p.id||p.at?.startsWith('http')))??[];
 if(!skills.length)return found;
 const typed=bare(question).replace(/[^a-z0-9+#.]+/g,' ').trim();
 let left=question;for(const span of [...read.spans].reverse())left=left.slice(0,span.at)+' '+left.slice(span.end);
 const alone=!/[\p{L}\p{N}]/u.test(left);
 if(found.sure&&!alone&&!(ability.test(typed)&&!telling.test(typed)))return found;
 const list=skills.map(s=>{
  const proof=s.proof.filter(p=>p.id||p.at?.startsWith('http')),first=proof[0];
  return {score:9,cover:1,p:{id:'skill:'+s.names[0],title:s.name+': '+standing[s.state],
   proof:proof.length>1?proof:null,text:s.state==='no'?s.near||tr('Không có dự án nào trong hồ sơ dùng kỹ năng này.','No project in the profile uses it.'):proof.map(p=>p.say).join(' '),
   go:!first?{kind:'section',id:'tuyen-dung',label:tr('Dán cả tin tuyển dụng để đối chiếu','Compare a whole job post')}:first.id?{...open(first.id),code:first.at&&window.jobMatch.file(first.id,first.at)}:{kind:'link',href:first.at,label:/coursera/.test(first.at)?tr('Xem chứng chỉ','See the certificate'):tr('Xem trên GitHub','See it on GitHub')}}};
 });
 return {...found,list:[...list,...found.list.filter(r=>r.p.id==='skills').map(r=>({...r,score:5}))],sure:true};
}
const find=question=>aboutSkills(question,rank(question));
window.profileSearch=find;

const form=document.querySelector('.ask-box');
if(!form)return;
const input=form.querySelector('input'),box=document.querySelector('.ask-answer'),ideas=document.querySelector('.ask-ideas');
const safe=text=>text.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
// Marks the words of the question. A word that belongs to a pair ("kết quả") is marked only
// where the pair stands, so "thân và quả" stays plain.
function marked(text,{single,pairs,form}){
 const found=[...text.matchAll(WORD)],list=found.map(m=>form(m[0])),wanted=new Set(single),hit=list.map(()=>false);
 list.forEach((word,i)=>{if(pairs.has(word+'_'+list[i+1]))hit[i]=hit[i+1]=true});
 const paired=new Set(list.filter((word,i)=>hit[i]));
 let out='',last=0;
 found.forEach((m,i)=>{
  out+=safe(text.slice(last,m.index));
  out+=hit[i]||wanted.has(list[i])&&!paired.has(list[i])?'<mark>'+safe(m[0])+'</mark>':safe(m[0]);
  last=m.index+m[0].length;
 });
 return (out+safe(text.slice(last))).replace(/<\/mark>( )<mark>/g,'$1');
}
function way({go,title}){
 if(go.kind==='project')return `<button type="button" data-detail="${go.id}" aria-haspopup="dialog">${tr('Mở dự án','Open the project')}${icon('case-open')}</button>`+(go.code?ext(go.code,/\.md(?:#|$)/.test(go.code)?tr('Xem tài liệu','Read the document'):tr('Xem đoạn mã','See the code')):'');
 if(go.kind==='contact')return `<button type="button" data-contact="${go.id}" aria-haspopup="dialog">${tr('Mời phỏng vấn','Invite to interview')}${icon('case-open')}</button>`;
 if(go.kind==='section')return `<a href="#${go.id}">${go.label||tr('Xem phần kinh nghiệm','See the experience section')}${icon('case-open')}</a>`;
 return ext(go.href,go.label)+'';
}
function show(result,index=0){
 const {list,sure}=result,hit=list[index];
 if(!sure||!hit){
  box.innerHTML=`<h3>${tr('Hồ sơ chưa có thông tin này','The profile does not cover this yet')}</h3><p>${tr('Bạn hỏi Khánh trực tiếp sẽ nhanh hơn.','Asking Khánh directly will be faster.')}</p><div class="ask-links"><button type="button" data-contact="consult" aria-haspopup="dialog">${tr('Gửi câu hỏi cho Khánh','Send Khánh the question')}${icon('case-open')}</button></div>`;
  return;
 }
 const others=list.filter((r,i)=>i!==index&&i<4&&r.score>hit.score*.35).slice(0,3);
 box.innerHTML=`<h3>${safe(hit.p.title)}</h3>${hit.p.proof&&window.jobMatch.link?`<ul class="ask-proof">${hit.p.proof.map(x=>`<li>${safe(x.say)} <span class="ways">${window.jobMatch.link(x)}</span></li>`).join('')}</ul>`:`<p>${marked(hit.p.text,result)}</p><div class="ask-links">${way(hit.p)}</div>`}${others.length?`<div class="ask-more"><b>${tr('Đoạn liên quan khác','Related passages')}</b>${others.map(r=>`<button type="button" data-hit="${list.indexOf(r)}">${safe(r.p.title)}</button>`).join('')}</div>`:''}`;
 for(const button of box.querySelectorAll('[data-hit]'))button.addEventListener('click',()=>{show(result,Number(button.dataset.hit));box.scrollIntoView({block:'nearest'})});
}
async function answer(){
 const question=input.value.trim();
 if(!question){box.replaceChildren();return}
 await window.loadSkills?.();
 show(find(question));
}
input.addEventListener('focus',()=>window.loadSkills?.(),{once:true});
form.addEventListener('submit',event=>{event.preventDefault();answer()});
input.addEventListener('input',()=>{if(!input.value.trim())box.replaceChildren()});
for(const text of tr(['Khánh đã dẫn dắt nhóm nào?','Kết quả nhận diện bệnh lá ra sao?','AI sai thì sao?','Từng làm gì với dữ liệu y tế?','Khi nào tốt nghiệp?'],['Which teams has he led?','How accurate is the leaf model?','What if the AI is wrong?','Any work with health data?','When does he graduate?'])){
 const button=document.createElement('button');
 button.type='button';button.textContent=text;
 button.addEventListener('click',()=>{input.value=text;answer()});
 ideas.append(button);
}
})();
