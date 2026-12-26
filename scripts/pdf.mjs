// Checks demo/pdf against the Python version of the project. Run: node scripts/pdf.mjs
// 1. The search in the browser gives the same answers as the Python version to 1,083 recorded questions.
// 2. The 83 labelled questions score what the project reports.
// 3. The reader for a visitor's own PDF finds the same paragraphs and headings in the two sample files.
// scripts/pdf-data.py records the Python side.
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import {fileURLToPath} from 'node:url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),at=p=>path.join(root,p),json=p=>JSON.parse(fs.readFileSync(at(p),'utf8')),errors=[];
for(const file of ['search.js','read.js'])vm.runInThisContext(fs.readFileSync(at('demo/pdf/'+file),'utf8'),{filename:file});
const S=globalThis.PdfSearch,set=json('demo/pdf/data/cau-hoi.json');
const docs={handbook:json('demo/pdf/data/so-tay-nhan-vien.json'),sample:json('demo/pdf/data/tim-kiem-nhi-phan.json'),...set.docs};

const recorded=json('scripts/pdf-answers.json');let same=0;
for(const [doc,query,python] of recorded){
 const a=S.answer(docs[doc],query);let ok;
 if(python[0]==='H'){const want=python.slice(2).split(' ').map(p=>p.split(':').map(Number)),got=a.hits||[];ok=got.length===want.length&&got.every((h,i)=>h.index===want[i][0]&&Math.abs(h.score-want[i][1])<1e-4)}
 else ok=python===(a.kind==='section'?'S '+a.section.title:a.toc?'T '+a.toc.length:'M '+(a.suggestions||[]).join('|'));
 if(ok)same++;else if(errors.length<10)errors.push(`${doc} "${query}": Python ${python.slice(0,90)} / browser ${a.kind} ${a.section?.title||a.hits?.map(h=>h.index+':'+h.score.toFixed(4)).join(' ')||''}`);
}

const g=S.grade(set.questions,docs),near=(a,b)=>Math.abs(a-b)<.0005;
const expected=[[g.titles.join('/'),'25/26'],[g.typed.n,27],[near(g.typed.recall,.660),true],[near(g.typed.mrr,.796),true],[`${g.asked.found}/${g.asked.n}`,'12/20'],[near(g.asked.recall,.562),true],[near(g.asked.mrr,.504),true],[g.none.join('/'),'6/10']];
for(const [got,want] of expected)if(got!==want)errors.push(`the 83 questions score ${got}, the project reports ${want}`);

const quiet=console.warn;console.warn=()=>{}; // pdf.js misses the drawing parts of a browser here, and reading text needs none of them
const pdfjs=await import('../demo/pdf/lib/pdf.min.mjs');pdfjs.GlobalWorkerOptions.workerSrc='./pdf.worker.min.mjs';let paragraphs=0;
for(const [key,name] of [['handbook','so-tay-nhan-vien'],['sample','tim-kiem-nhi-phan']]){
 const got=await PdfRead.read(pdfjs,await PdfRead.open(pdfjs,new Uint8Array(fs.readFileSync(at(`demo/pdf/tai-lieu/${name}.pdf`))))),want=docs[key];
 const text=d=>JSON.stringify(d.passages.map(p=>[p.text,p.page,p.section])),titles=d=>JSON.stringify(d.headings.map(h=>[h.id,h.title,h.page,h.styled]));
 if(text(got)!==text(want)||titles(got)!==titles(want))errors.push(name+'.pdf: the browser reader finds other paragraphs or headings than the Python version');
 paragraphs+=got.passages.length;
}
console.warn=quiet;
if(errors.length){console.error(errors.join('\n'));process.exitCode=1}
console.log(`${same}/${recorded.length} answers as in Python; titles ${g.titles.join('/')}, recall@5 ${g.typed.recall.toFixed(3)}, MRR ${g.typed.mrr.toFixed(3)}, spoken questions ${g.asked.found}/${g.asked.n}, no answer ${g.none.join('/')}; ${paragraphs} paragraphs read alike`);
process.exit();
