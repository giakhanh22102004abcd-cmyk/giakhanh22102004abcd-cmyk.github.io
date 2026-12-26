// Measures the question box. Run from the repository root: node scripts/ask.mjs [--list]
// Every question names the passages that count as a right first answer. An empty list means
// that the profile holds no answer, so the box must say so. '' in a list accepts either.
import {readFileSync as read} from 'node:fs';
import {createContext,runInContext} from 'node:vm';
import assert from 'node:assert/strict';

const questions={
 vi:[
  ['Khánh là ai?',['who']],['Khánh học trường nào?',['who']],['bao giờ tốt nghiệp',['who']],['Khi nào tốt nghiệp?',['who']],['chuyên ngành gì',['who']],['sinh vien nam may',['who']],
  ['Khánh muốn làm vị trí gì?',['goal']],['Bạn đang ở thành phố nào?',['goal']],['muc tieu nghe nghiep',['goal']],
  ['Hiện đang làm ở công ty nào?',['work']],['kinh nghiệm làm việc',['work']],['B Productions làm gì',['work','video']],['công việc hiện tại',['work','goal']],
  ['Khánh đã dẫn dắt nhóm nào?',['lead']],['có kinh nghiệm quản lý nhóm không',['lead','work']],['lam leader du an nao',['lead']],['vai trò trong dự án',['lead']],
  ['từng làm mentor chưa',['mentor']],['Hướng dẫn học sinh thi robotics',['mentor']],
  ['Có giải thưởng gì không?',['awards']],['thành tích hackathon',['awards']],['giai thuong',['awards']],
  ['có chứng chỉ nào',['certificates']],['học khóa coursera nào',['certificates']],['điểm AIO bao nhiêu',['certificates']],
  ['Biết ngôn ngữ lập trình nào?',['skills']],['có biết PyTorch không',['skill:PyTorch']],['ky nang',['skills']],['dùng framework nào',['skills']],['có dùng PostgreSQL chưa',['skill:Cơ sở dữ liệu, PostgreSQL']],
  ['Khánh kiểm thử kết quả thế nào',['method']],['sửa lỗi gì',['method','intern','intern-result','video']],
  ['số điện thoại của Khánh',['contact']],['liên hệ bằng email',['contact']],['hẹn phỏng vấn',['contact']],['tải CV ở đâu',['cv']],
  ['Kết quả nhận diện bệnh lá ra sao?',['leaf-result']],['mô hình lá sầu riêng làm thế nào',['leaf']],['benh la sau rieng',['leaf','leaf-result']],
  ['nghe tiếng ong để làm gì',['hive']],['kết quả phân tích tiếng ong',['hive-result']],['tổ ong mất chúa',['hive','hive-result']],
  ['Từng làm gì với dữ liệu y tế?',['health']],['dự án đột quỵ',['health','health-result']],['dot quy',['health','health-result']],['giải thích mô hình bằng SHAP',['health']],
  ['dự báo doanh thu chính xác bao nhiêu',['retail-result']],['du bao doanh thu',['retail','retail-result']],
  ['tìm kiếm trong PDF',['pdf','pdf-result']],['có làm RAG chưa',['skill:RAG']],
  ['chấm công từ Chatwork',['attend','attend-result']],['làm video quảng cáo bằng AI',['video','video-result']],['quản lý thực tập sinh',['intern','intern-result']],
  ['YOLO phát hiện người',['yolo','yolo-result']],['dự án sơ cứu hóc dị vật',['m1']],['trang web này làm bằng gì',['site']],['AI sai thì sao',['safety']],['làm sao tránh AI bịa',['safety']],['nếu AI sai thì ai chịu trách nhiệm',['safety']],
  ['mức lương mong muốn',[]],['Khánh có bạn gái chưa',[]],['cao bao nhiêu',[]],['thích ăn món gì',[]],['thủ đô nước Pháp',[]],['thời tiết hôm nay',[]],['giá bitcoin',[]],['có biết lái xe không',[]],['quốc tịch',[]],['Khánh tuổi con gì',[]],
  ['Khánh đang học đại học gì?',['who']],['sau khi ra trường muốn làm gì',['goal','who']],['Khánh có thể làm việc ở Đà Nẵng không',['goal']],['B Productions là công ty gì, Khánh giữ chức vụ gì',['work']],
  ['Khánh từng làm trưởng nhóm mấy dự án',['lead']],['đội học sinh do Khánh dạy được giải gì',['mentor','awards']],['Khánh có giải nhất nào không',['awards','mentor']],
  ['Khánh có học khóa NLP không',['certificates']],['Khánh code backend bằng gì',['skills']],['ong chúa',['hive','hive-result']],['mô hình đoán bệnh trên lá dựa vào đâu',['leaf']],
  ['nghiên cứu tiền sử đột quỵ dùng dữ liệu nào',['health','health-result']],['sai số dự báo doanh thu giảm bao nhiêu',['retail-result','retail']],['trích giờ công từ tin nhắn',['attend']],
  ['kiểm tra lỗi trước khi tạo video',['video','video-result']],['dem so buoi thuc tap',['intern','intern-result','method']],['tim quy dinh trong tai lieu',['pdf','pdf-result']],['email của Khánh là gì',['contact']],
  ['Khánh có nuôi mèo không',[]],['đội bóng yêu thích',[]],['giá vàng hôm nay',[]],['Khánh cung hoàng đạo gì',[]],
  ['Khánh theo học ngành nào',['who']],['Đang tìm việc trong lĩnh vực nào?',['goal']],['Nhóm AI của Khánh có mấy người',['work','lead']],['Khánh có kinh nghiệm làm leader chưa',['lead']],
  ['cuộc thi AI cho học sinh',['mentor']],['Khánh đoạt giải Nhì ở đâu',['awards']],['các khóa học online đã hoàn thành',['certificates']],['Khánh có dùng SQL không',['skill:SQL']],
  ['làm sao biết kết quả là đúng',['method']],['gọi điện cho Khánh',['contact']],['hồ sơ xin việc pdf',['cv']],['phân tích âm thanh tổ ong',['hive','hive-result']],
  ['độ chính xác của mô hình lá',['leaf-result']],['mô hình đột quỵ có dùng để chẩn đoán không',['health-result']],['dự báo bán hàng theo ngày',['retail','retail-result']],['công cụ tìm kiếm tài liệu',['pdf']],
  ['phim quảng cáo AI',['video','video-result']],['cham cong',['attend','attend-result']],
  ['Khánh hút thuốc không',[]],['con mèo của Khánh tên gì',[]],['tỷ giá đô la',[]],['nấu phở thế nào',[]],
  ['Khánh học ở đâu và năm mấy',['who']],['Trường đại học của Khánh',['who']],['Khánh thích làm mảng nào',['goal']],['có chịu chuyển vào Sài Gòn làm không',['','goal']],
  ['Ở B Productions Khánh làm những gì',['work']],['bắt đầu đi làm từ khi nào',['work']],['đã quản lý bao nhiêu thành viên',['work','lead']],['Khánh làm trưởng ban mentor ở đâu',['mentor']],
  ['Khánh từng thắng cuộc thi nào',['awards']],['có học DeepLearning.AI không',['certificates']],['Khánh viết được Go không',['skill:Go']],['Khánh kiểm tra số liệu bằng cách nào',['method']],
  ['nhắn tin cho Khánh ở đâu',['contact']],['xem CV',['cv']],['mô hình sầu riêng đúng bao nhiêu phần trăm',['leaf-result']],['nhận biết đàn ong không còn chúa',['hive','hive-result']],
  ['ai có nguy cơ đột quỵ',['health','health-result']],['dự đoán doanh số cửa hàng',['retail','retail-result']],['hỏi đáp trên tài liệu nội bộ',['pdf','pdf-result']],['tinh gio tang ca',['attend','attend-result']],
  ['lịch đi làm của thực tập sinh',['intern','intern-result']],['đếm người trong ảnh',['yolo','yolo-result']],
  ['Khánh nặng bao nhiêu ký',[]],['kết quả xổ số',[]],['ai là tổng thống Mỹ',[]],['Khánh có hay đi du lịch không',[]]
 ],
 en:[
  ['Who is Khánh?',['who']],['When does he graduate?',['who']],['What is his degree?',['who']],['What role is he looking for?',['goal']],['Where is he based?',['goal']],
  ['Where does he work now?',['work']],['work experience',['work']],['Which teams has he led?',['lead']],['leadership experience',['lead']],['Has he mentored students?',['mentor']],
  ['Any awards?',['awards']],['certificates',['certificates']],['Which programming languages?',['skills']],['Does he know PostgreSQL?',['skill:Cơ sở dữ liệu, PostgreSQL']],
  ['How does he test his work?',['method']],['phone number',['contact']],['How can I schedule an interview?',['contact']],['download resume',['cv']],
  ['How accurate is the leaf model?',['leaf-result']],['Any work with health data?',['health','health-result']],['What does the beehive project do?',['hive']],
  ['sales forecasting results',['retail-result']],['PDF search',['pdf','pdf-result']],['time tracking from Chatwork',['attend','attend-result']],['How was this website built?',['site']],
  ['expected salary',[]],['What is the capital of France?',[]],['favourite food',[]],['Is he married?',[]],['weather today',[]],
  ['Is he still a student?',['who']],['What job does he want?',['goal']],['Did he win any hackathon?',['awards']],['Does he know JavaScript?',['skill:JavaScript']],['How do I contact him?',['contact']],
  ['How does the durian project work?',['leaf']],['queenless hive detection results',['hive-result']],['intern scheduling tool',['intern','intern-result']],['video ads with generative AI',['video','video-result']],
  ['Does he like football?',[]],['stock price of Tesla',[]],
  ['What does he study?',['who']],['Is he open to relocate?',['','goal']],['current employer',['work']],['how big is his team',['work','lead']],['competitions he won',['awards']],
  ['online courses completed',['certificates']],['Has he used SQL?',['skill:SQL']],['email address',['contact']],['bee audio classification',['hive','hive-result']],
  ['Can the stroke model diagnose patients?',['health-result','health']],['forecast error reduction',['retail-result','retail']],['search inside documents',['pdf','pdf-result']],['overtime messages',['attend']],['what if the AI is wrong',['safety']],['human in the loop',['safety']],
  ['Does he have a dog?',[]],['tallest mountain in the world',[]],['exchange rate',[]],
  ['Which university does he attend?',['who']],['What kind of job is he after?',['goal']],['Where does he live?',['goal']],['What does he do at B Productions?',['work']],['Has he managed people?',['lead','work']],
  ['Did he teach anyone?',['mentor']],['hackathon prize',['awards']],['Coursera specializations',['certificates']],['What is his tech stack?',['skills']],['How do you know the numbers are correct?',['method']],
  ['send him a message',['contact']],['view CV',['cv']],['leaf disease accuracy',['leaf-result']],['stroke survey data',['health','health-result']],['store sales prediction',['retail','retail-result']],
  ['question answering over PDF files',['pdf','pdf-result']],['counting internship sessions',['intern','intern-result','method']],['detect people with YOLO',['yolo','yolo-result']],
  ['Is he vegetarian?',[]],['football scores',[]],['who is the president',[]]
 ]
};
// Written after the ranking was settled. First run: 35 of 40 right, 6 of 7 rightly unanswered.
// Only "Tell me about Khánh" was mended afterwards.
const fresh={
 vi:[
  ['Cho hỏi Khánh là sinh viên trường gì vậy?',['who']],['dự kiến tháng mấy ra trường',['who']],['Khánh muốn làm AI Engineer ở mảng gì',['goal']],['Khánh đang sống ở đâu',['goal']],
  ['công ty hiện tại của Khánh',['work']],['Khánh làm gì với Google Sheets và Notion',['work']],['dự án nào Khánh làm trưởng nhóm',['lead']],['Khánh từng dạy ai chưa',['mentor']],
  ['mấy giải Nhất',['awards','mentor']],['Khánh học Big Data ở đâu',['certificates']],['Khánh biết FastAPI chứ',['skill:API, FastAPI']],['phát hiện 379 lịch bị sai thế nào',['method','intern-result','intern']],
  ['cho xin số điện thoại',['contact']],['tải hồ sơ của Khánh',['cv']],['mô hình lá nhận nhầm khi nào',['leaf-result','leaf']],['ghi âm trong tổ ong để làm gì',['hive']],
  ['yếu tố nào liên quan đến đột quỵ',['health','health-result']],['dự báo doanh thu so với cách cũ',['retail','retail-result']],['tra cứu quy định công ty',['pdf','pdf-result']],['bảng công excel',['attend','attend-result']],
  ['tạo video từ kịch bản',['video','video-result']],['sắp lịch thực tập',['intern','intern-result']],
  ['Khánh thích màu gì',[]],['bao giờ thi đại học',[]],['công thức nấu lẩu',[]],['Khánh có xe máy không',[]]
 ],
 en:[
  ['Tell me about Khánh',['who']],['graduation date',['who']],['What field does he want to work in?',['goal']],['Is he employed?',['work']],['How many people does he coordinate?',['work','lead']],
  ['projects he led',['lead']],['first prizes',['awards','mentor']],['machine learning courses',['certificates']],['Does he use PyTorch?',['skill:PyTorch']],['how was the 379 bug found',['method','intern','intern-result']],
  ['book an interview',['contact']],['Where can I get his CV?',['cv']],['Which leaf diseases can it recognise?',['leaf','leaf-result']],['listening to bees',['hive']],['risk factors for stroke',['health','health-result']],
  ['forecast store revenue',['retail','retail-result']],['Chatwork attendance',['attend','attend-result']],['ad video generation',['video','video-result']],
  ['What car does he drive?',[]],['best pizza recipe',[]],['latest news',[]]
 ]
};
// One skill at a time: every one of these has to be right.
const skills={
 vi:[
  ['Khánh có biết Docker không?',['skill:Docker']],['Khánh dùng Kubernetes được không',['skill:Kubernetes']],['Khánh từng dùng LLM chưa',['skill:Ứng dụng LLM']],['Khánh đã làm NLP chưa?',['skill:Xử lý ngôn ngữ tự nhiên']],
  ['có kinh nghiệm với RAG không',['skill:RAG']],['Khánh có biết React không',['skill:React, Vue, Angular']],['biết AWS không',['skill:AWS']],['Khánh thành thạo Excel không',['skill:Excel, Google Sheets']],['Docker',['skill:Docker']],['LLM',['skill:Ứng dụng LLM']],
  ['biet lam OCR khong',['skill:Đọc chữ trong ảnh']],['Khánh có dùng Git không',['skill:Git, GitHub']],['đã từng làm việc với dữ liệu lớn chưa',['skill:Spark, Hadoop']],['Khánh biết C++ không',['skill:C/C++']],['Khánh biết Go chưa?',['skill:Go']],
  ['Kết quả dự báo doanh thu ra sao?',['retail-result']],['Khánh kiểm thử phần mềm thế nào',['method','skill:Kiểm thử phần mềm']],['Khánh biết nấu ăn không',[]],['biết bơi không',[]]
 ],
 en:[
  ['Does he know Docker?',['skill:Docker']],['Has he worked with LLMs?',['skill:Ứng dụng LLM']],['Any experience with Kubernetes?',['skill:Kubernetes']],['experience with computer vision',['skill:Thị giác máy tính']],['Can he use Git?',['skill:Git, GitHub']],
  ['Has he used Go?',['skill:Go']],['TensorFlow',['skill:TensorFlow, Keras']],['Is he familiar with prompt engineering?',['skill:Viết chỉ dẫn cho LLM']],['Did he use React?',['skill:React, Vue, Angular']],
  ['What does the beehive project do?',['hive']],['Does he know how to cook?',[]]
 ]
};
const verbose=process.argv.includes('--list');
for(const lang of ['vi','en']){
 const english=lang==='en',context={window:{},isEnglish:english,tr:(vi,en)=>english?en:vi,email:'khanh@example.com',icon:()=>'',ext:()=>'',
  $:()=>({textContent:'0900 000 000'}),document:{querySelector:()=>null}};
 createContext(context);
 runInContext(read('projects.js','utf8')+'\n'+read('projects.en.js','utf8')+`\nif(isEnglish)for(const p of projects)Object.assign(p,englishProjects[p.id]);\n`+read('match.js','utf8')+'\n'+read('ask.js','utf8'),context);
 for(const [name,set] of [['tuned on',questions[lang]],['held out',fresh[lang]],['one skill',skills[lang]]]){
 let right=0,answered=0,silent=0,empty=0;
 for(const [question,wanted] of set){
  const {list,sure}=context.window.profileSearch(question),first=sure?list[0].p.id:'';
  const good=wanted.length?wanted.includes(first):!first;
  if(wanted.length){answered++;right+=good}else{empty++;silent+=good}
  if(verbose||!good)console.log(good?'ok  ':'MISS',lang,question,'→',first||'(none)',list[0]?list[0].score.toFixed(1)+' '+list[0].cover.toFixed(2):'','| wanted',wanted.join(' ')||'(none)');
 }
 console.log(`${lang}, ${name}: right first answer ${right}/${answered}, no answer when there is none ${silent}/${empty}`);
 assert.ok(right/answered>=(name==='held out'?.75:name==='one skill'?1:.9),'Too few questions find the right passage');
 assert.ok(silent/empty>=.75,'The box answers questions that it has no answer for');
 }
}
