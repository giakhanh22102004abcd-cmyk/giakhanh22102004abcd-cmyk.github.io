// Puts the apps that run entirely in the browser into demo/, so that visitors can try them:
//   node scripts/demos.mjs <folder that holds the clones of the project repositories>
// The code of the apps is not changed. Added are a bar that leads back to this site, a line that keeps
// search engines on the main page, local fonts for the sales dashboard and the stroke page, and the built-in demo
// mode of TTS Manager. Nghe Tổ can keep a copy for use without a network; the copy here does without it.
import fs from 'node:fs';import path from 'node:path';import {execFileSync} from 'node:child_process';
const from=process.argv[2];if(!from){console.log('node scripts/demos.mjs <folder with the clones>');process.exit(1)}
const to=path.join(import.meta.dirname,'..','demo'),owner='https://github.com/giakhanh22102004abcd-cmyk/';
const commit=repo=>execFileSync('git',['-C',path.join(from,repo),'rev-parse','HEAD']).toString().trim();
const read=(...p)=>fs.readFileSync(path.join(...p),'utf8'),write=(text,...p)=>{fs.mkdirSync(path.dirname(path.join(...p)),{recursive:true});fs.writeFileSync(path.join(...p),text)};
const copy=(a,b,skip=()=>false)=>fs.cpSync(a,b,{recursive:true,filter:f=>!skip(path.relative(a,f))});
const swap=(text,a,b)=>{if(!text.includes(a))throw Error('Not found: '+a.slice(0,80));return text.replace(a,()=>b)};
const bar=(id,repo,what)=>`<div class="gk-try"><a href="../../index.html#du-an-${id}" data-gk="back">← Trang của Đặng Gia Khánh</a><span data-gk="what" data-en="${what[1]}">${what[0]}</span><a href="${owner}${repo}" target="_blank" rel="noopener" data-gk="code">Mã nguồn</a></div>`;
// The three Geist files of the stroke page come from the npm package @fontsource-variable/geist and stay from one run to the next.
const geist=['latin','latin-ext','vietnamese'].map(set=>{const f=path.join(to,'fonts','geist-'+set+'-wght-normal.woff2');return [set,fs.readFileSync(f)]}),geistLicence=read(to,'fonts','OFL-Geist.txt');
for(const part of ['hive','retail','intern','health','fonts'])fs.rmSync(path.join(to,part),{recursive:true,force:true});
for(const [set,data] of geist){fs.mkdirSync(path.join(to,'fonts'),{recursive:true});fs.writeFileSync(path.join(to,'fonts','geist-'+set+'-wght-normal.woff2'),data)}
write(geistLicence,to,'fonts','OFL-Geist.txt');
write([['latin','U+20-7E,U+A0-AC,U+AE-FF,U+131,U+152-153,U+2BC,U+2C6,U+2DA,U+2DC,U+300-301,U+303-304,U+308-309,U+323,U+2013-2014,U+2018-201A,U+201C-201E,U+2022,U+2026,U+2032-2033,U+2039-203A,U+2044,U+20AC,U+2122,U+2191,U+2193,U+2212'],['latin-ext','U+20,U+A0,U+100-113,U+116-12B,U+12E-130,U+132-137,U+139-13E,U+141-148,U+14A-14D,U+150-151,U+154-17E,U+18F,U+192,U+1A0-1A1,U+1AF-1B0'],['vietnamese','U+20,U+A0,U+102-103,U+110-111,U+128-129,U+168-169,U+1A0-1A1,U+1AF-1B0,U+300-301,U+303-304,U+308-309,U+323,U+1EA0-1EF9']].map(([set,range])=>`@font-face{font-family:Geist;font-style:normal;font-weight:100 900;font-display:swap;src:url(geist-${set}-wght-normal.woff2) format('woff2');unicode-range:${range}}`).join('\n')+'\n',to,'fonts/geist.css');
write(`.gk-try{box-sizing:border-box;position:relative;z-index:60;display:flex;align-items:center;gap:6px 18px;flex-wrap:wrap;margin:0;padding:8px max(16px,env(safe-area-inset-left));background:#06121c;color:#c9d9dd;font:500 14px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;letter-spacing:0;text-align:left}
.gk-try a{color:#7ff0c8;text-decoration:none;min-height:24px;display:inline-flex;align-items:center}.gk-try a:hover{text-decoration:underline}.gk-try a:focus-visible{outline:2px solid #7ff0c8;outline-offset:3px;border-radius:3px}
.gk-try span{flex:1 1 220px;min-width:0}@media(max-width:560px){.gk-try{justify-content:space-between}.gk-try span{order:3;flex-basis:100%}}@media print{.gk-try{display:none}}
/* An iPhone zooms into a box whose letters are smaller than this. */
@media(pointer:coarse){input:not([type=checkbox]):not([type=radio]):not([type=range]),select,textarea{font-size:16px!important}}
`,to,'bar.css');
write(`/* The bar above an app speaks the language of the page the visitor came from.
   --gk is the part of the bar that is still in the window, for a header that is fixed to its top. */
{const bar=document.querySelector('.gk-try'),set=()=>document.documentElement.style.setProperty('--gk',Math.max(0,bar.offsetHeight-Math.max(0,scrollY))+'px');addEventListener('scroll',set,{passive:true});addEventListener('resize',set);addEventListener('load',set);set()}
if(/[?&]lang=en/.test(location.search)){const q=n=>document.querySelector('[data-gk="'+n+'"]');q('back').textContent='← Đặng Gia Khánh’s site';q('back').href=q('back').getAttribute('href').replace('index.html','index.html?lang=en');q('what').textContent=q('what').dataset.en;q('code').textContent='Source code'}
`,to,'bar.js');
const head='<meta name="robots" content="noindex">\n<link rel="stylesheet" href="../bar.css">\n';

// Nghe Tổ: the page listens to a recording with the project's own model, in the browser.
{const repo='beehive-audio-classification',a=path.join(from,repo,'web/static'),b=path.join(to,'hive');copy(a,b,f=>/^(index\.html|share\.jpg|sw\.js|manifest\.webmanifest)$/.test(f)||/^icons\/icon-(512|mask)/.test(f.replaceAll('\\','/')));
 if(!/\n\.bar \{\s*position: fixed;/.test(read(a,'css/base.css')))throw Error('Nghe Tổ: the fixed header has changed, so the bar of this site may cover it');
 let t=read(a,'index.html');t=t.replace(/^.*(?:rel="canonical"|rel="manifest"|rel="apple-touch-icon"|property="og:|name="twitter:).*\n/gm,'');t=swap(t,'<meta charset="utf-8">\n','<meta charset="utf-8">\n<script>/* No copy for offline use here */delete Navigator.prototype.serviceWorker</script>\n');t=swap(t,'</head>',head+'<style>.bar{top:var(--gk,0px)}</style>\n</head>');
 t=t.replace(/<body[^>]*>/,m=>m+'\n'+bar('hive',repo,['Bản chạy thử: trang thật của dự án. Bản ghi được phân tích ngay trong trình duyệt của bạn.','Try it: the project’s real page. Recordings are analyzed inside your own browser. In Vietnamese.'])+'<script src="../bar.js"></script>');
 write(t,b,'index.html');fs.copyFileSync(path.join(from,repo,'LICENSE'),path.join(b,'LICENSE'));fs.copyFileSync(path.join(from,repo,'NOTICE.md'),path.join(b,'NOTICE.md'))}

// The sales dashboard, with its fonts next to it instead of on Google's servers.
{const repo='Retail-Analytics-Forecasting-main',a=path.join(from,repo,'web'),b=path.join(to,'retail');copy(a,b,f=>f==='index.html');
 let t=read(a,'index.html');t=t.replace(/^.*(?:fonts\.googleapis\.com|fonts\.gstatic\.com|Phông Be Vietnam Pro).*\n/gm,'');t=swap(t,'<link rel="stylesheet" href="assets/css/styles.css">','<link rel="stylesheet" href="../fonts/fonts.css">\n  <link rel="stylesheet" href="assets/css/styles.css">');t=swap(t,'</head>',head+'</head>');
 t=t.replace(/<body[^>]*>/,m=>m+'\n'+bar('retail',repo,['Bản chạy thử: bảng điều khiển thật của dự án.','Try it: the project’s real dashboard. In Vietnamese.'])+'<script src="../bar.js"></script>');write(t,b,'index.html')}

// The stroke page: a body in 3D, a form for one record and the project's own model, all inside the browser.
{const repo='stroke-risk-explainer',a=path.join(from,repo,'docs'),b=path.join(to,'health');fs.mkdirSync(b,{recursive:true});fs.cpSync(path.join(a,'3d'),path.join(b,'3d'),{recursive:true});
 let t=read(a,'index.html');t=t.replace(/^.*(?:fonts\.googleapis\.com|fonts\.gstatic\.com|name="claude:search").*\n/gm,'');t=swap(t,'</head>','<link rel="stylesheet" href="../fonts/geist.css">\n'+head+'</head>');
 t=t.replace(/<body[^>]*>/,m=>m+'\n'+bar('health',repo,['Bản chạy thử: trang thật của dự án. Hồ sơ bạn nhập không rời khỏi máy này.','Try it: the project’s real page. What you enter stays on this device. In Vietnamese.'])+'<script src="../bar.js"></script>');write(t,b,'index.html')}

// TTS Manager has a demo mode of its own: sample interns, nothing is stored and nothing is sent.
{const repo='D-n-HR-Hoanh-',a=path.join(from,repo,'web'),b=path.join(to,'intern');copy(a,b,f=>/^(index\.html|sw\.js|Code\.gs\.txt|boot\.js|manifest\.webmanifest)$/.test(f)||f.startsWith('fonts'));
 fs.cpSync(path.join(a,'fonts'),path.join(to,'fonts'),{recursive:true});
 const face=[['latin','U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'],['vietnamese','U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB']];
 write(face.flatMap(([set,range])=>[400,500,600,700].map(w=>`@font-face{font-family:'Be Vietnam Pro';font-style:normal;font-weight:${w};font-display:swap;src:url(be-vietnam-pro-${set}-${w}-normal.woff2) format('woff2');unicode-range:${range}}`)).join('\n')+'\n',to,'fonts/fonts.css');
 write(read(a,'styles.css').replace(/url\((['"]?)fonts\//g,'url($1../fonts/'),b,'styles.css');
 let t=read(a,'index.html');t=t.replace(/^.*rel="manifest".*\n/gm,'');t=swap(t,'</head>',head+'</head>');
 t=swap(t,'<body>','<body>\n'+bar('intern',repo,['Bản chạy thử: ứng dụng thật, thực tập sinh mẫu. Không lưu, không gửi gì đi.','Try it: the real app with sample interns. Nothing is stored or sent. In Vietnamese.'])+'<script src="../bar.js"></script>');
 t=swap(t,'<script src="boot.js"></script>','<script src="demo.js"></script>\n<script src="app.js"></script>');write(t,b,'index.html');
 write(`/* Stands in for boot.js: the demo keeps what a visitor changes only until the page closes. */
(()=>{const kept={};window.TTS_DEMO=true;window.TTS_HOST='web';document.documentElement.classList.add('host-web');
window.TTSStore={getItem:k=>Object.hasOwn(kept,k)?kept[k]:null,setItem:(k,v)=>{kept[k]=String(v)},removeItem:k=>{delete kept[k]}}})();
/* The sample interns are invented, so a tap on a number or an address must not reach a stranger. */
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href^="tel:"],a[href^="mailto:"]');if(!a)return;e.preventDefault();
let note=document.querySelector('#gk-sample');if(!note){note=document.createElement('p');note.id='gk-sample';note.setAttribute('role','status');note.style.cssText='position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:9999;margin:0;width:max-content;max-width:calc(100% - 32px);padding:10px 16px;border-radius:10px;background:#06121c;color:#e8f1f2;font:500 15px/1.4 system-ui,sans-serif;box-shadow:0 8px 30px rgb(0 0 0/.35)'}
(a.closest('dialog')||document.body).append(note);note.textContent='Thực tập sinh mẫu: số và email không có thật.';clearTimeout(note.timer);note.timer=setTimeout(()=>note.remove(),3200)},true);
`,b,'demo.js')}

// The durian page is written for this site. From the project come the sample photos and, by scripts/leaf-model.py, the model.
// The cup of coffee is not a sample of the project. It shows what the page says when there is no plant.
{const from2=path.join(from,'durian-leaf-disease-classification/web/samples'),b=path.join(to,'leaf/samples');fs.mkdirSync(b,{recursive:true});for(const f of fs.readdirSync(b))if(f.endsWith('.jpg')&&f!=='coffee.jpg')fs.copyFileSync(path.join(from2,f),path.join(b,f))}
// Every copy keeps the licence of its project.
for(const [part,repo] of [['leaf','durian-leaf-disease-classification'],['hive','beehive-audio-classification'],['retail','Retail-Analytics-Forecasting-main'],['intern','D-n-HR-Hoanh-'],['health','stroke-risk-explainer']]){const f=path.join(from,repo,'LICENSE');if(fs.existsSync(f))fs.copyFileSync(f,path.join(to,part,'LICENSE'))}

write(`# Ứng dụng chạy thử

Chín ứng dụng trong thư mục này chạy trọn trong trình duyệt nên người xem trang có thể dùng thử ngay. Bốn ứng dụng \`hive\`, \`health\`, \`retail\` và \`intern\` được chép từ kho của từng dự án bằng \`node scripts/demos.mjs <thư mục chứa các kho>\`. Muốn sửa ứng dụng, hãy sửa ở kho gốc rồi chạy lại lệnh này. Năm trang còn lại được viết riêng cho website, phần tính toán lấy từ mã của dự án.

| Thư mục | Kho gốc | Bản chép |
| --- | --- | --- |
${[['hive','beehive-audio-classification','web/static'],['health','stroke-risk-explainer','docs'],['retail','Retail-Analytics-Forecasting-main','web'],['intern','D-n-HR-Hoanh-','web']].map(([d,r,s])=>`| \`${d}\` | [${r}](${owner}${r}) | [\`${commit(r).slice(0,7)}\`](${owner}${r}/tree/${commit(r)}/${s}) |`).join('\n')}

Trang \`leaf\` được viết riêng cho website này:

- Mô hình \`leaf/model/durian-v3-web.bin\` làm từ \`models/durian_v3.onnx\` của [durian-leaf-disease-classification](${owner}durian-leaf-disease-classification/tree/${commit('durian-leaf-disease-classification')}) bằng \`scripts/leaf-model.py\`. Trọng số giữ ở 8 bit thay vì 16 bit, phép tính vẫn ở 32 bit. Trên 68 ảnh (17 ảnh mẫu của kho, mỗi ảnh thêm bản cắt, xoay và làm tối), hai bản cho cùng kết luận ở cả 68 ảnh, xác suất lệch nhiều nhất 0,026, điểm “trong ảnh có cây” lệch nhiều nhất 0,07. Chạy lại phép so sánh: \`python scripts/leaf-model.py <kho> --check\`.
- \`leaf/model/durian-v3-scope.bin\` là nguyên tệp \`models/durian_v3.scope.onnx\` của bản 3.1. \`worker.js\` nối nó vào sau mô hình, nhờ vậy ảnh không có cây thì trang nói rõ và không gọi tên bệnh. Ảnh ly cà phê để thử: Rachel Michetti, [CC0](https://creativecommons.org/publicdomain/zero/1.0/), lấy từ scikit-image.
- Lời giải thích tiếng Việt trong \`leaf/conditions.js\` lấy nguyên từ \`serve/plain.py\`, bản tiếng Anh dịch theo. Ảnh thu nhỏ để chọn nằm trong \`leaf/samples/small\`.
- Mười ảnh mẫu thuộc tập kiểm thử, nguồn CC BY 4.0: [Durian Leaf Disease Dataset](https://doi.org/10.17632/pxzvksbwnj.5), [Vĩnh Long](https://doi.org/10.17632/mhjwyb5p48.1), [DurianLDD](https://www.kaggle.com/datasets/cthng123/durian-leaf-disease-dataset). Mô hình trả lời sai một ảnh trong mười (nấm hồng), trang nói rõ điều này.
- ONNX Runtime Web 1.31.1 chạy mô hình, giấy phép [MIT](leaf/ort/LICENSE).

Trang \`pdf\` là phần tìm theo chữ của [aio-main-](${owner}aio-main-/tree/${commit('aio-main-')}/ai_notebook/pdf) bản 2.1, viết lại bằng JavaScript trong \`search.js\` và \`read.js\`:

- \`python scripts/pdf-data.py <kho aio-main->\` xuất ba tài liệu mẫu, 140 câu hỏi có nhãn, danh sách từ thường gặp dùng để trả dấu và câu trả lời của bản Python. \`node scripts/pdf.mjs\` so hai bản với nhau.
- Tệp PDF của người xem được đọc ngay trong trình duyệt bằng pdf.js 6.5.438, giấy phép [Apache 2.0](pdf/lib/LICENSE).

Trang \`attend\` và \`video\` chạy nguyên mã Python của dự án trong trình duyệt:

- \`attend/app.zip\` chứa các tệp luật và xuất Excel của [AttendSift-AI](${owner}AttendSift-AI/tree/${commit('AttendSift-AI')}/src) cùng openpyxl 3.1.5, giấy phép [MIT](attend/LICENSES.txt). \`video/app.zip\` chứa \`control.py\` và các tệp nó dùng của [AI-bproduction](${owner}AI-bproduction/tree/${commit('AI-bproduction')}/OpenMontage/workshop), giấy phép [AGPL 3.0](video/LICENSE). Tệp \`run.py\` trong mỗi gói là phần nối viết cho trang này, bản gốc nằm ở \`scripts/attend\` và \`scripts/video\`. Phần “Nếu AI đọc sai một tin” của trang chấm công không gọi AI: \`run.py\` lấy kết quả đúng, làm sai một chỗ như \`tools/measure_ai_errors.py\` của dự án, rồi đưa qua cùng các luật.
- Python trong trình duyệt là Pyodide 314.0.8 ở thư mục [python](python), giấy phép [MPL 2.0](python/LICENSE), kèm [CPython](python/LICENSE-cpython). Tệp lớn nhất được nén lại, \`boot.js\` mở nén khi tải.
- \`node scripts/attend/check.mjs\` và \`node scripts/video/check.mjs\` so kết quả với bản chạy bằng Python thường.

Trang \`yolo\` minh họa bài thực hành phát hiện người và xếp gần xa:

- Mô hình \`yolo/model/yolo11n-pose-web.bin\` làm từ YOLO11n-pose của [Ultralytics](https://github.com/ultralytics/ultralytics) bằng \`scripts/yolo/pack.py\`, giấy phép [AGPL 3.0](yolo/LICENSE). Trọng số giữ ở 8 bit, phép tính vẫn ở 32 bit. Trên 40 ảnh, cả 158 người mà bản Python tìm thấy đều có ở bản này.
- Ba ảnh mẫu là cảnh 3D, dựng bằng \`scripts/yolo/make.mjs\` cùng bộ công cụ làm phim. \`scripts/yolo/measure.py\` đo lại các con số trên trang và ghi vào \`yolo/mau\`.
- Trang dùng chung ONNX Runtime Web với trang \`leaf\`.

Phần thêm vào bốn ứng dụng còn lại: thanh dẫn về trang chính, phông chữ đặt sẵn trên trang và chế độ dữ liệu mẫu của TTS Manager. Bản Nghe Tổ ở đây không giữ bản dùng khi mất mạng. Giấy phép và ghi công của Nghe Tổ nằm trong [hive/NOTICE.md](hive/NOTICE.md). Hình cơ thể 3D trong \`health\` lấy từ Z-Anatomy, giấy phép CC BY-SA 4.0, ghi trong [health/3d/GIAY-PHEP.md](health/3d/GIAY-PHEP.md). Phông Be Vietnam Pro và Geist dùng giấy phép OFL ([Be Vietnam Pro](fonts/OFL.txt), [Geist](fonts/OFL-Geist.txt)).
`,to,'README.md');
const size=d=>fs.readdirSync(d,{withFileTypes:true}).reduce((s,e)=>s+(e.isDirectory()?size(path.join(d,e.name)):fs.statSync(path.join(d,e.name)).size),0);
for(const d of ['hive','retail','intern','health','fonts'])console.log(d,Math.round(size(path.join(to,d))/1024)+' KB');
