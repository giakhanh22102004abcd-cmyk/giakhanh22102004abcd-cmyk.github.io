// Checks the job-post tool: node scripts/match.mjs [folder that holds the clones of the project repositories]
// 1. A post is read the way a person would read it. 2. With the clones at hand, every quoted file exists
// at the quoted version, and a quoted line still holds what the text says.
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import assert from 'node:assert/strict';import {execFileSync} from 'node:child_process';
const root=path.join(import.meta.dirname,'..'),source=fs.readFileSync(path.join(root,'match.js'),'utf8');
function load(isEnglish){
 const box={isEnglish,tr:(vi,en)=>isEnglish?en:vi,window:{},document:{querySelector:()=>null}};
 vm.runInContext(source,vm.createContext(box));return box.window.jobMatch;
}
const vi=load(false),en=load(true);
const states=(tool,post)=>Object.fromEntries(tool.read(post).skills.map(s=>[s.name,s.state])),facts=(tool,post)=>Array.from(tool.read(post).facts,f=>f.name);
const has=(post,want)=>{const got=states(vi,post);for(const [name,state] of Object.entries(want))assert.equal(got[name],state,`${JSON.stringify(post.slice(0,60))}: ${name} is ${got[name]}`)};
const lacks=(post,...names)=>{const got=states(vi,post);for(const n of names)assert.ok(!(n in got),`${JSON.stringify(post.slice(0,60))} should not give ${n}`)};
has('Thành thạo Python, PyTorch hoặc TensorFlow',{Python:'yes',PyTorch:'yes','TensorFlow, Keras':'no'});
has('Kinh nghiệm fine-tune LLM (LoRA, PEFT)',{'Hugging Face, tinh chỉnh LLM':'no'});lacks('Kinh nghiệm fine-tune LLM','Ứng dụng LLM','Tinh chỉnh mô hình có sẵn');
has('Languages: Python, Go, C++, Java',{Go:'part','C/C++':'no',Java:'no'});lacks('Go beyond expectations. We go fast. JavaScript','Go','Java');
lacks('Ngành Khoa học máy tính','Machine Learning');has('Experience with Go or Rust',{Go:'part',Rust:'no'});has('Dùng tốt Python và R.',{'Ngôn ngữ R':'no'});
has('Python/R, SQL',{'Ngôn ngữ R':'no',SQL:'yes'});lacks('R&D team, A.R.','Ngôn ngữ R');
has('Biết xử lý ngôn ngữ tự nhiên, RAG, LangChain, vector database',{'Xử lý ngôn ngữ tự nhiên':'part',RAG:'part','LangChain, LlamaIndex':'no','Cơ sở dữ liệu vector':'part'});
has('SQL Server, MySQL',{'MySQL, SQL Server, Oracle':'no'});lacks('SQL Server','SQL');
has('Spark/Hadoop, dữ liệu lớn',{'Spark, Hadoop':'learned'});
has('CV/NLP engineer',{'Thị giác máy tính':'yes','Xử lý ngôn ngữ tự nhiên':'part'});lacks('Gửi CV về email nhân sự','Thị giác máy tính');
lacks('Đóng bảo hiểm y tế đầy đủ, thưởng tháng 13','Ngành y sinh, y tế');has('Sản phẩm cho bệnh viện và y tế',{'Ngành y sinh, y tế':'yes'});
lacks('You will excel at your job and react quickly','Excel, Google Sheets','React, Vue, Angular');has('ReactJS, NodeJS, Excel',{'React, Vue, Angular':'no','Node.js':'no','Excel, Google Sheets':'yes'});
has('Đọc ảnh y khoa DICOM, X-quang',{'Ảnh y khoa':'no'});
// Words of job posts from the end of 2026.
has('Dùng tốt GitHub Copilot, Cursor, Claude Code',{'Công cụ viết mã có AI':'yes'});lacks('Dùng tốt GitHub Copilot, Cursor, Claude Code','Git, GitHub','Ứng dụng LLM');
has('REST API, microservices, gRPC',{Microservices:'no','gRPC, GraphQL':'no','API, FastAPI':'yes'});lacks('REST API, microservices','Spring, Express, NestJS');
has('LangGraph, Qdrant, Langfuse, MCP server',{'LangChain, LlamaIndex':'no','FAISS, Milvus, Qdrant, Pinecone':'no','Langfuse, LangSmith':'no',MCP:'no'});
has('Structured output, guardrails, prompt caching',{'Đầu ra có cấu trúc từ LLM':'yes','Rào chắn cho LLM':'yes','Chi phí, độ trễ LLM':'part'});has('Kinh nghiệm đánh giá câu trả lời của LLM, giảm ảo giác',{'Đánh giá LLM':'part','Rào chắn cho LLM':'yes'});
has('OCR, trích xuất thông tin từ hóa đơn',{'Đọc chữ trong ảnh':'part','Trích xuất thông tin':'yes'});has('Tuân thủ quy định bảo vệ dữ liệu cá nhân',{'Bảo vệ dữ liệu cá nhân':'yes'});
has('Lượng tử hóa mô hình, huấn luyện trên GPU, distributed training',{'Lượng tử hóa mô hình':'part','GPU, CUDA':'yes','Huấn luyện trên nhiều máy':'no'});
// A field of study is not a skill, an experience in it is.
lacks('Tốt nghiệp ngành CNTT, Khoa học dữ liệu, Toán học','Phân tích dữ liệu, pandas','Toán cho học máy');lacks("Bachelor's degree in Computer Science, Machine Learning, Statistics or a related field",'Machine Learning','Thống kê');
has('Final-year student with hands-on experience in machine learning',{'Machine Learning':'yes'});has('Vững thống kê và machine learning',{'Machine Learning':'yes','Thống kê':'yes'});
assert.deepEqual(facts(vi,'Từ 2-3 năm kinh nghiệm, IELTS 6.5, làm tại Hà Nội'),['2-3 năm kinh nghiệm','Tiếng Anh','Làm ở thành phố khác']);
assert.deepEqual(facts(vi,'Không yêu cầu kinh nghiệm 1 năm. Địa điểm: Đà Nẵng'),['Làm tại Đà Nẵng']);
assert.deepEqual(facts(en,'3+ years of experience. Bachelor’s degree'),['3+ years of experience','Degree']);
assert.deepEqual(facts(vi,'Công ty thành lập 10 năm'),[]);
// Marks never overlap and stay inside the text.
for(const tool of [vi,en]){const text='Kỹ năng: Python, máy học (machine learning), RAG, Go/Rust; 2 năm kinh nghiệm 🚀 thị giác máy tính',{spans,text:out}=tool.read(text);let at=0;for(const s of spans){assert.ok(s.at>=at&&s.end>s.at&&s.end<=out.length);at=s.end}assert.equal(out.slice(spans.at(-1).at,spans.at(-1).end),'thị giác máy tính')}
// Every entry has both languages, and the one project under study is never used as proof.
for(const s of vi.skills){assert.ok(s.name&&(s.state==='no'||s.proof.length),s.name);for(const p of s.proof){assert.ok(p.say&&p.at!==undefined||p.id,s.name);assert.notEqual(p.id,'m1')}}
en.skills.forEach((s,i)=>{for(const text of [s.name,s.near,...s.proof.map(p=>p.say)])if(text)assert.ok(!/[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(text.replace(/Khánh/g,'')),'Not in English: '+text)});
console.log(`OK: ${vi.skills.length} requirements, ${vi.skills.filter(s=>s.state==='yes').length} done, ${vi.skills.filter(s=>s.state==='part').length} partly, ${vi.skills.filter(s=>s.state==='learned').length} studied, ${vi.skills.filter(s=>s.state==='no').length} missing.`);
const clones=process.argv[2];
if(clones){
 let n=0;const show=[];
 for(const s of vi.skills)for(const p of s.proof){
  if(!p.id||!p.at)continue;
  const other=p.at.match(/^https:\/\/github\.com\/[^/]+\/([^/]+)\/(?:blob|tree)\/([0-9a-f]{40})\/(.+)$/),[repo,commit]=other?other.slice(1,3):vi.code[p.id],[file,line]=(other?other[3]:p.at).split('#L'),git=(...a)=>execFileSync('git',['-C',path.join(clones,repo),...a],{stdio:['ignore','pipe','pipe'],maxBuffer:1e8}).toString();
  const kind=git('cat-file','-t',commit+':'+file).trim();
  assert.equal(kind,vi.file(p.id,p.at).includes('/blob/')?'blob':'tree',p.at);n++;
  if(line)show.push(s.name+' | '+p.at+' | '+git('show',commit+':'+file).split('\n')[line-1].trim().slice(0,90));
 }
 console.log('OK: '+n+' quoted files exist.');if(process.argv[3])console.log(show.join('\n'));
}
