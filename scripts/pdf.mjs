// Checks demo/pdf against the Python version of the project. Run: node scripts/pdf.mjs
// 1. The search in the browser gives the same answers as the Python version to 1,140 recorded questions.
// 2. The 57 + 83 labelled questions score what docs/BENCHMARK.md of the project reports for "words only".
// 3. The reader for a visitor's own PDF finds the same paragraphs and headings in the three sample files.
// scripts/pdf-data.py records the Python side.
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import {fileURLToPath} from 'node:url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),at=p=>path.join(root,p),json=p=>JSON.parse(fs.readFileSync(at(p),'utf8')),errors=[];
for(const file of ['search.js','read.js'])vm.runInThisContext(fs.readFileSync(at('demo/pdf/'+file),'utf8'),{filename:file});
const S=globalThis.PdfSearch;S.useCommonWords(fs.readFileSync(at('demo/pdf/data/tu-thuong-gap.txt'),'utf8'));
const set=json('demo/pdf/data/cau-hoi.json');
const docs={handbook:json('demo/pdf/data/so-tay-nhan-vien.json'),sample:json('demo/pdf/data/tim-kiem-nhi-phan.json'),guide:json('demo/pdf/data/huong-dan-tts-manager.json'),...set.docs};

const recorded=json('scripts/pdf-answers.json');let same=0;
for(const [doc,query,python] of recorded){
 const a=S.answer(docs[doc],query);let ok;
 if(python[0]==='H'){const [list,sure,meant]=python.slice(2).split('\t'),want=list.split(' ').map(p=>p.split(':').map(Number)),got=a.hits||[];ok=got.length===want.length&&got.every((h,i)=>h.index===want[i][0]&&Math.abs(h.score-want[i][1])<1e-4)&&a.sure===(sure==='1')&&a.corrected===meant}
 else ok=python===(a.kind==='section'?'S '+a.section.title:a.toc?'T '+a.toc.length:'M '+(a.suggestions||[]).join('|'));
 if(ok)same++;else if(errors.length<10)errors.push(`${doc} "${query}": Python ${python.slice(0,90)} / browser ${a.kind} ${a.section?.title||a.hits?.map(h=>h.index+':'+h.score.toFixed(4)).join(' ')||''} ${a.sure} ${a.corrected||''}`);
}

const g=S.grade(set.questions,docs),round=v=>v.toFixed(3),{fresh,old}=g;
const expected=[
 [`${fresh.asked.first}/${fresh.asked.n}`,'30/45'],[`${fresh.asked.found}/${fresh.asked.n}`,'42/45'],[round(fresh.asked.recall),'0.870'],[round(fresh.asked.mrr),'0.750'],[fresh.none.join('/'),'8/12'],[fresh.asked.unsure,9],
 [old.titles.join('/'),'26/26'],[old.absent.join('/'),'3/3'],[`${old.typed.first}/${old.typed.found}/${old.typed.n}`,'25/27/27'],[round(old.typed.recall),'0.938'],[round(old.typed.mrr),'0.963'],
 [`${old.asked.first}/${old.asked.found}/${old.asked.n}`,'13/20/20'],[round(old.asked.recall),'0.975'],[round(old.asked.mrr),'0.785'],[old.none.join('/'),'4/7'],[old.typed.unsure+old.asked.unsure,5]
];
for(const [got,want] of expected)if(got!==want)errors.push(`the labelled questions score ${got}, the project reports ${want}`);

const quiet=console.warn;console.warn=()=>{}; // pdf.js misses the drawing parts of a browser here, and reading text needs none of them
const pdfjs=await import('../demo/pdf/lib/pdf.min.mjs');pdfjs.GlobalWorkerOptions.workerSrc='./pdf.worker.min.mjs';let paragraphs=0;
for(const [key,name] of [['handbook','so-tay-nhan-vien'],['sample','tim-kiem-nhi-phan'],['guide','huong-dan-tts-manager']]){
 const got=await PdfRead.read(pdfjs,await PdfRead.open(pdfjs,new Uint8Array(fs.readFileSync(at(`demo/pdf/tai-lieu/${name}.pdf`))))),want=docs[key];
 const text=d=>JSON.stringify(d.passages.map(p=>[p.text,p.page,p.section,p.label||'',!!p.head])),titles=d=>JSON.stringify(d.headings.map(h=>[h.id,h.title,h.page,h.styled]));
 if(text(got)!==text(want)||titles(got)!==titles(want))errors.push(name+'.pdf: the browser reader finds other paragraphs or headings than the Python version');
 paragraphs+=got.passages.length;
}
console.warn=quiet;
if(errors.length){console.error(errors.join('\n'));process.exitCode=1}
console.log(`${same}/${recorded.length} answers as in Python; new questions: right passage among five ${fresh.asked.found}/${fresh.asked.n}, first ${fresh.asked.first}/${fresh.asked.n}, no answer seen ${fresh.none.join('/')}; titles ${old.titles.join('/')}; ${paragraphs} paragraphs read alike`);
process.exit();
