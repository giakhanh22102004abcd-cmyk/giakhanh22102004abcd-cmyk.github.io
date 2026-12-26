// Writes ui/pdf.json: what the film pdf.js shows of the project's sample handbook. Run: node pdf-data.mjs
// The question, the passages in which each of its words stands, the ranking with its BM25 scores, and the
// place of every word on the page all come from the search in demo/pdf. Passages are counted from 1.
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),demo=path.join(here,'../../demo/pdf');
vm.runInThisContext(fs.readFileSync(path.join(demo,'search.js'),'utf8'));
const S=globalThis.PdfSearch;S.useCommonWords(fs.readFileSync(path.join(demo,'data/tu-thuong-gap.txt'),'utf8'));
const doc=JSON.parse(fs.readFileSync(path.join(demo,'data/so-tay-nhan-vien.json'),'utf8')),query='nộp hoàn ứng',keys=S.tokenize(query);
const standsIn=key=>doc.passages.flatMap((p,i)=>S.tokenize(p.text).includes(key)?[[i+1,p.page]]:[]);
// Sixteen words that are seen flying into their drawers.
const shown=[['muộn',1],['lương',1],['chấm',1],['phép',1],['duyệt',1],['ốm',2],['khách',2],['VPN',2],['taxi',2],['nộp',2],['hoàn',2],['ứng',2],['máy',3],['thiết',3],['hỏng',3],['mất',3]];
const words=shown.map(([text,page])=>{const [key]=S.tokenize(text),found=doc.passages.filter(p=>p.page===page).flatMap(p=>p.words).find(w=>w[4]===key);if(!found)throw Error(text+' is not on page '+page);return {text,page,box:found.slice(0,4)}});
// The question is typed without accents. The search puts them back and finds the same passages.
const typed=S.normalize(query),said=S.answer(doc,typed);if(said.corrected!==query)throw Error('read as '+said.corrected);
const hits=said.hits.map(h=>{const p=doc.passages[h.index];return {passage:h.index+1,score:+h.score.toFixed(2),page:p.page,rows:p.rows,marks:p.words.filter(w=>keys.includes(w[4])).map(w=>w.slice(0,4))}});
const out=JSON.stringify({query,typed,page:[doc.pages[0].w,doc.pages[0].h],passages:doc.passages.length,words,index:Object.fromEntries(query.split(' ').map((w,i)=>[w,standsIn(keys[i])])),hits});
const file=path.join(here,'ui/pdf.json'),old=fs.existsSync(file)?fs.readFileSync(file,'utf8'):'';
if(process.argv[2]==='check'){if(old!==out){console.error('ui/pdf.json no longer matches demo/pdf: run node scripts/films/pdf-data.mjs and draw the film again');process.exit(1)}console.log('the figures of the film pdf.js match demo/pdf')}
else{fs.writeFileSync(file,out);console.log(hits.map(h=>`passage ${h.passage}, page ${h.page}, ${h.score}`).join('; '),old===out?'(unchanged)':'(changed)')}
