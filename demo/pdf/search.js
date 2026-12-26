'use strict';
/* The search of Khánh AI Notebook 2.1, carried over line by line from the Python of the project:
   ai_notebook/pdf/{text,words,spelling,headings,sections,search,toc}.py and ai_notebook/services/query.py.
   The application can also compare meanings with a model of 135 MB. This version compares words only,
   which the project measures separately. Nothing here touches the page, so scripts/pdf.mjs runs the
   same file in Node and compares it with the answers of the Python version. */
const PdfSearch=(()=>{
const K1=1.5,B=.4,CONTEXT=.5,MAX_HITS=5,ENOUGH=.4,LEAST_IDF=.5,FLOOR=.35,ACCENT=.5,EXCERPT=260,TOP_EXCERPT=480,LEAD=60,LEAD_IN=3,SENTENCE=6,TITLE_MATCH=.72,SUGGEST=.3;
const QUESTION_WORDS=new Set('gì nào đâu mấy ai sao thì là có không được chưa nhỉ nhé ạ à ư hả vậy chứ'.split(' '));
// Words that only join others, so two of them in a row are no compound.
const LINKING=new Set('đã đang sẽ phải cần cũng còn rồi các những mỗi một của và với cho trong ngoài trên dưới trước sau khi để về theo từ đến tại vào ra lên xuống qua bằng do vì nên hay hoặc nếu mà'.split(' '));
const QUESTION_PHRASES=['bao nhiêu','bao lâu','bao giờ','như thế nào','thế nào','ra sao','làm sao','tại sao','vì sao','ở đâu','khi nào','lúc nào','là gì','làm gì','cái gì'];

// ---- text.py
const nfc=text=>String(text??'').normalize('NFC');
const ascii=text=>/^[\x00-\x7f]*$/.test(text);
const plain=text=>String(text??'').normalize('NFD').replace(/\p{Mn}/gu,'').replace(/đ/g,'d').replace(/Đ/g,'D');
const normalize=text=>plain(text).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const oneLine=text=>String(text??'').split(/\s+/).filter(Boolean).join(' ');

// ---- headings.py
const ROMAN='(?=[MDCLXVI])M{0,3}(?:CM|CD|D?C{0,3})(?:XC|XL|L?X{0,3})(?:IX|IV|V?I{0,3})';
const SECTION_ID=`(?:${ROMAN}(?:\\.\\d+)*|\\d+(?:\\.\\d+)*)`;
const HEADING_ID=new RegExp(`^\\s*(${SECTION_ID})\\.(?!\\d)\\s*`,'u');
const PREFIX='(?:(?:mục|muc|phần|phan|chương|chuong|section|chapter)\\s+)';
const ID_TITLE=new RegExp(`^\\s*${PREFIX}?(${SECTION_ID})\\.\\s+(.+?)\\s*$`,'iu');
const ID_BARE=new RegExp(`^\\s*${PREFIX}?(${SECTION_ID})\\s+(.+?)\\s*$`,'iu');
const ID_ONLY=new RegExp(`^\\s*(${PREFIX}?)(${SECTION_ID})\\.?\\s*$`,'iu');
// "mục 4 nói gì" asks about the whole section, it does not name one.
const ID_ASKED=new RegExp(`^\\s*${PREFIX}(${SECTION_ID})\\s+(?:nói|noi|viết|viet|có|co|gồm|gom|là|la|trình bày|trinh bay)(?![\\p{L}\\p{N}_]).*$`,'iu');
const ROMAN_FULL=new RegExp(`^(?:${ROMAN})$`,'i');
const CODE_WORD=/(?<![\p{L}\p{N}_])(?:def|return|for|if|else|print|import|client|collection)(?![\p{L}\p{N}_])/u;
const ROMAN_VALUE={I:1,V:5,X:10,L:50,C:100,D:500,M:1000};
const canonical=id=>id.trim().replace(/^\.+|\.+$/g,'').toUpperCase();
const parseSectionId=text=>oneLine(text).match(HEADING_ID)?.[1]||'';
const stripSectionId=text=>normalize(oneLine(text).replace(HEADING_ID,''));
function looksLikeHeading(text,strict=true){
 const line=oneLine(text);if(!line||[...line].length>180)return false;
 const m=line.match(HEADING_ID);if(!m)return false;
 const rest=line.slice(m[0].length).trim();if(!rest)return false;
 return !(strict&&/^\d+$/.test(m[1])&&CODE_WORD.test(rest));
}
function splitQuery(query){
 const text=String(query||'').trim();let m=text.match(ID_TITLE);
 if(m)return [canonical(m[1]),m[2].trim()];
 m=text.match(ID_BARE);if(m&&m[1].includes('.'))return [canonical(m[1]),m[2].trim()];
 m=text.match(ID_ASKED);if(m)return [canonical(m[1]),''];
 m=text.match(ID_ONLY);
 if(m&&(m[1]||/\d/.test(m[2])||(m[2]===m[2].toUpperCase()&&m[2]!==m[2].toLowerCase())))return [canonical(m[2]),''];
 return ['',text];
}
function romanToInt(numeral){let total=0,previous=0;for(const c of [...numeral.toUpperCase()].reverse()){const v=ROMAN_VALUE[c]||0;if(v<previous)total-=v;else{total+=v;previous=v}}return total}
function idNumbers(id){
 const out=[];for(const [i,part] of String(id||'').trim().replace(/^\.+|\.+$/g,'').split('.').entries()){
  if(/^\d+$/.test(part))out.push(+part);else if(!i&&part&&ROMAN_FULL.test(part))out.push(romanToInt(part));else return []}
 return out;
}
const sameId=(a,b)=>!!a&&canonical(a)===canonical(b);
function endsSection(current,found){
 const c=idNumbers(current),f=idNumbers(found);
 if(!c.length||!f.length||(c.length===f.length&&c.every((v,i)=>v===f[i])))return false;
 if(f.length>c.length&&c.every((v,i)=>v===f[i]))return true;
 for(let i=0;i<Math.min(c.length,f.length);i++)if(f[i]!==c[i])return f[i]>c[i];
 return false;
}
/* difflib.SequenceMatcher(None, a, b).ratio() for short strings (under 200 characters, where Python skips nothing) */
function ratio(a,b){
 const where=new Map();[...b].forEach((c,j)=>{(where.get(c)||where.set(c,[]).get(c)).push(j)});
 const longest=(alo,ahi,blo,bhi)=>{
  let bi=alo,bj=blo,size=0,row=new Map();
  for(let i=alo;i<ahi;i++){const next=new Map();
   for(const j of where.get(a[i])||[]){if(j<blo)continue;if(j>=bhi)break;const k=(row.get(j-1)||0)+1;next.set(j,k);if(k>size){bi=i-k+1;bj=j-k+1;size=k}}
   row=next}
  return [bi,bj,size];
 };
 let matched=0;const queue=[[0,a.length,0,b.length]];
 while(queue.length){const [alo,ahi,blo,bhi]=queue.pop(),[i,j,k]=longest(alo,ahi,blo,bhi);
  if(k){matched+=k;if(alo<i&&blo<j)queue.push([alo,i,blo,j]);if(i+k<ahi&&j+k<bhi)queue.push([i+k,ahi,j+k,bhi])}}
 return a.length+b.length?2*matched/(a.length+b.length):1;
}
function titleSimilarity(query,title){
 const a=normalize(query),b=normalize(title);if(!a||!b)return 0;if(a===b)return 1;
 if(b.includes(a)||a.includes(b)){const [s,l]=a.length<b.length?[a.length,b.length]:[b.length,a.length];return .75+.25*s/l}
 return ratio(a,b);
}

// ---- words.py
function words(text){
 const out=[];for(const m of text.matchAll(/[\p{L}\p{N}]+/gu)){
  const surface=m[0].toLowerCase(),key=ascii(surface)?surface:normalize(surface);
  if(key&&!key.includes(' '))out.push({key,surface,start:m.index,end:m.index+m[0].length})}
 return out;
}
const tokenize=text=>words(nfc(text)).map(w=>w.key);
const scrap=text=>words(text).length<4;
/* The sentences of a passage. A scrap like "v.v." joins its neighbour, code stays in one piece. */
function splitSentences(text){
 if(text.includes('\n'))return [text];
 const out=[];
 for(const piece of nfc(text).replace(/\s+/g,' ').trim().split(/(?<=[.!?…;])["”’)\]]*\s+/u)){
  if(out.length&&(scrap(piece)||scrap(out.at(-1))||/(?:^|\s)[A-ZĐ][A-Za-zĐđ]{0,2}\.$/u.test(out.at(-1))))out[out.length-1]+=' '+piece;
  else if(piece)out.push(piece)}
 return out;
}

// ---- spelling.py: what the visitor meant to type
/* A noisy channel: the words that make "typed this" times "stands after that word" largest. The words
   come from the open document and from a list of everyday phrases (data/tu-thuong-gap.txt). */
const COMMON=.1,UNKNOWN=.02,MISSING_ACCENT=.05,WRONG_ACCENT=.01,WRONG_LETTER=.001,WRONG_LETTER_LONG=.3,LONG_WORD=8,SHORTEST=3,PAIR=.75,UNSEEN=.5,FREQUENT=6;
const ENGLISH=new Set('how what which who whose when where why is are was were does did of and or for with without from by this these those its you your we they should would must been has have had if between about into'.split(' '));
let everyday=[];
function useCommonWords(text){
 let times=1;everyday=[];
 for(const line of text.split(/\r?\n/)){if(line.startsWith('['))times=line==='[rất hay gặp]'?FREQUENT:1;else if(!line.startsWith('#'))for(const phrase of line.split(','))if(phrase.trim())everyday.push([phrase.trim(),times])}
}
const LETTERS=[...'abcdefghijklmnopqrstuvwxyz'];
function oneLetterOff(key){
 const out=new Set();
 for(let i=0;i<=key.length;i++){const a=key.slice(0,i),b=key.slice(i);
  if(b)out.add(a+b.slice(1));if(b.length>1)out.add(a+b[1]+b[0]+b.slice(2));
  for(const c of LETTERS){if(b)out.add(a+c+b.slice(1));out.add(a+c+b)}}
 return out;
}
const typedLike=(typed,form)=>typed.length>1&&typed===typed.toUpperCase()&&typed!==typed.toLowerCase()?form.toUpperCase():typed[0]!==typed[0].toLowerCase()?form[0].toUpperCase()+form.slice(1).toLowerCase():form;
const above=(a,b)=>{if(a[0]!==b[0])return a[0]>b[0];for(let i=0;i<a[1].length;i++)if(a[1][i]!==b[1][i])return a[1][i]>b[1][i];return false};
class Speller{
 constructor(texts){
  this.counts=new Map();this.pairs=new Map();this.forms=new Map();
  for(const text of texts)this.learn(text,1);
  this.own=new Set(this.counts.keys());this.known=new Set([...this.own].flatMap(s=>words(s).map(w=>w.key)));
  for(const [phrase,times] of everyday)this.learn(phrase,times);
  this.frequent=new Set(everyday.filter(([,times])=>times===FREQUENT).map(([phrase])=>phrase));
  this.total=[...this.counts.values()].reduce((a,b)=>a+b,0);
  for(const surface of this.counts.keys())for(const w of words(surface))(this.forms.get(w.key)||this.forms.set(w.key,[]).get(w.key)).push(surface);
 }
 learn(text,times){let previous=null;for(const {surface} of words(nfc(text))){this.counts.set(surface,(this.counts.get(surface)||0)+times);if(previous!==null){const pair=previous+' '+surface;this.pairs.set(pair,(this.pairs.get(pair)||0)+times)}previous=surface}}
 correct(raw){
  const query=nfc(raw),found=words(query);if(!found.length)return query;
  const plain=found.every(w=>ascii(w.surface));
  // A lone "ma" stays as it is: "mã" and "má" are both found.
  if(plain&&found.length===1&&new Set((this.forms.get(found[0].key)||[]).filter(f=>this.own.has(f))).size>1)return query;
  const ways=!plain?w=>this.ifAccented(w):this.looksEnglish(found)?w=>this.ifEnglish(w):w=>this.ifUnaccented(w);
  let best=new Map([['',[0,[]]]]);
  for(const word of found){
   const step=new Map();let forms=ways(word);if(!forms.size)forms=this.slips(word);if(!forms.size)forms=new Map([[word.surface,1]]);
   for(const [form,typed] of forms){const guessed=!plain&&form!==word.surface;let top=null;
    for(const [previous,[score,path]] of best){const next=[score+Math.log(typed*this.likelihood(form,previous,guessed)),[...path,form]];if(!top||above(next,top))top=next}
    step.set(form,top)}
   best=step;
  }
  const chosen=[...best.values()].reduce((a,b)=>above(b,a)?b:a)[1];let out='',at=0;
  found.forEach((w,i)=>{const typed=query.slice(w.start,w.end);out+=query.slice(at,w.start)+(chosen[i]===w.surface?typed:typedLike(typed,chosen[i]));at=w.end});
  return out+query.slice(at);
 }
 ifUnaccented(w){const forms=new Map((this.forms.get(w.key)||[]).map(f=>[f,this.own.has(f)||this.frequent.has(f)?1:COMMON]));if(forms.size&&!forms.has(w.surface))forms.set(w.surface,UNKNOWN);return forms}
 ifEnglish(w){const forms=new Map([...this.slips(w)].filter(([f])=>ascii(f)));return forms.size?forms:new Map([[w.surface,1]])}
 ifAccented(w){
  if(this.counts.has(w.surface))return new Map([[w.surface,1]]);
  const wrong=ascii(w.surface)?MISSING_ACCENT:WRONG_ACCENT,forms=new Map((this.forms.get(w.key)||[]).map(f=>[f,wrong]));if(forms.size)forms.set(w.surface,1);return forms;
 }
 slips(w){
  if(this.counts.has(w.surface)||!/^[a-z]+$/.test(w.key)||w.key.length<SHORTEST)return new Map();
  const slip=w.key.length>=LONG_WORD?WRONG_LETTER_LONG:WRONG_LETTER,forms=new Map();
  for(const key of oneLetterOff(w.key))if(this.known.has(key))for(const f of this.forms.get(key))forms.set(f,slip);
  return forms.set(w.surface,1);
 }
 looksEnglish(found){return found.some(w=>ENGLISH.has(w.surface))&&2*found.filter(w=>(this.forms.get(w.key)||[]).some(f=>f!==w.key)).length<=found.length}
 // A word that the program guesses gets no credit for being frequent, only for standing next to its neighbour.
 likelihood(form,previous,guessed){
  const single=(guessed?UNSEEN:this.counts.get(form)??UNSEEN)/this.total,before=this.counts.get(previous)||0;
  return PAIR*(before?(this.pairs.get(previous+' '+form)||0)/before:0)+(1-PAIR)*single;
 }
}

// ---- search.py: the words of a question
const PHRASES=QUESTION_PHRASES.map(words);
const typedAs=(word,form)=>word.surface===form.surface||word.surface===form.key;
function contentWords(found){
 const accents=found.some(w=>!ascii(w.surface)),dropped=found.map(w=>accents&&QUESTION_WORDS.has(w.surface));
 for(const phrase of PHRASES)for(let s=0;s<=found.length-phrase.length;s++)if(phrase.every((form,o)=>typedAs(found[s+o],form)))phrase.forEach((_,o)=>dropped[s+o]=true);
 const kept=found.filter((_,i)=>!dropped[i]);return kept.length?kept:[...found];
}
function parseQuery(query){
 const terms=new Map();for(const w of contentWords(words(nfc(query))))if(!terms.has(w.key))terms.set(w.key,{key:w.key,accented:w.surface!==w.key?w.surface:null});
 return [...terms.values()];
}
const asksQuestion=query=>{const found=words(nfc(query));return contentWords(found).length<found.length||found.length>=SENTENCE};

// ---- search.py: Okapi BM25
const LEADING_NUMBER=/^\s*(?:(?:\d+|[IVXLCDM]+)(?:\.(?:\d+|[IVXLCDM]+))+[.):]?|[IVXLCDM]+[.):]|\d+[.):]?)\s+/;
/* The title of the section without its number, and the sub-heading: "Chạy trên Windows. Phím tắt". */
const around=p=>[(p.section||'').replace(LEADING_NUMBER,'').trim(),(p.label||'').trim()].filter(Boolean).join('. ');
const leadIn=text=>text.trimEnd().endsWith(':')&&tokenize(text).length<=LEAD_IN;
const bits=new DataView(new ArrayBuffer(8)),justBelow=x=>{if(!x)return -Number.MIN_VALUE;bits.setFloat64(0,x);bits.setBigInt64(0,bits.getBigInt64(0)-1n);return bits.getFloat64(0)};
class SearchIndex{
 constructor(passages){
  this.passages=passages;this.frequencies=[];this.surfaces=[];this.lengths=[];this.postings=new Map();this.neighbours=new Set();this.speller=null;
  this.leadIns=passages.map(p=>leadIn(p.text));
  passages.forEach((p,i)=>{const found=words(nfc(p.text)),near=words(nfc(around(p))),frequency=new Map(near.map(w=>[w.key,0]));
   for(const w of found)frequency.set(w.key,(frequency.get(w.key)||0)+1);
   for(let k=1;k<found.length;k++)this.neighbours.add(found[k-1].key+' '+found[k].key);
   this.frequencies.push(frequency);this.surfaces.push(new Set([...found,...near].map(w=>w.surface)));this.lengths.push(found.length);
   for(const key of frequency.keys())(this.postings.get(key)||this.postings.set(key,[]).get(key)).push(i)});
  this.averageLength=this.lengths.length?this.lengths.reduce((a,b)=>a+b,0)/this.lengths.length:0;
 }
 correct(query){this.speller??=new Speller(this.passages.map(p=>`${around(p)}. ${p.text}`));return this.speller.correct(query)}
 idf(key){const n=this.postings.get(key)?.length||0;return Math.log(1+(this.passages.length-n+.5)/(n+.5))}
 /* One part per word of the question: what the page draws under "how it was scored". A word that only
    the title above the passage holds counts as half a mention, whatever the length of the passage. */
 parts(terms,index){
  const frequency=this.frequencies[index],norm=this.averageLength?K1*(1-B+B*this.lengths[index]/this.averageLength):K1,out=[];
  for(const term of terms){const count=frequency.get(term.key);if(count===undefined){out.push({term,count:0,score:0});continue}
   const weight=term.accented!==null&&!this.surfaces[index].has(term.accented)?ACCENT:1,idf=this.idf(term.key),[times,by]=count?[count,norm]:[CONTEXT,K1];
   out.push({term,count,title:!count,weight,idf,score:weight*idf*times*(K1+1)/(times+by)})}
  return out;
 }
 score(terms,index){let total=0;for(const part of this.parts(terms,index))total+=part.score;return total}
 scores(terms){const totals=this.passages.map(()=>0);for(const i of new Set(terms.flatMap(t=>this.postings.get(t.key)||[])))totals[i]=this.score(terms,i);return totals}
 /* How much of the question a passage, or one of its sentences, mentions. Rare words weigh more. */
 share(terms,has){let total=0,present=0;for(const t of terms){const w=Math.max(this.idf(t.key),LEAST_IDF);total+=w;if(has(t.key))present+=w}return total?present/total:0}
 coverage(terms,index){return this.share(terms,key=>this.frequencies[index].has(key))}
 closeness(terms,index){
  const p=this.passages[index],sentences=splitSentences(p.text);if(sentences.length<2)return this.coverage(terms,index);
  const near=tokenize(around(p));return Math.max(...sentences.map(text=>{const have=new Set([...near,...tokenize(text)]);return this.share(terms,key=>have.has(key))}));
 }
 /* strict is for keywords: a passage must mention enough of them. A spoken question ranks every passage,
    and "sure" says whether the first one is close enough. */
 find(raw,strict,limit=MAX_HITS){
  const query=this.correct(raw),terms=parseQuery(query);if(!terms.length||!this.passages.length)return {hits:[],sure:true,query};
  let scores=this.scores(terms);if(strict)scores=scores.map((v,i)=>v&&this.coverage(terms,i)>=ENOUGH?v:0);
  let best=0;scores.forEach((v,i)=>{if(v>scores[best])best=i});
  if(!scores[best])return {hits:[],sure:false,query};
  return {hits:this.hits(scores,terms,limit),sure:strict||this.closeness(terms,best)>=ENOUGH,query};
 }
 hits(plainScores,terms,limit){
  const scores=this.ranking(plainScores),ranked=scores.map((_,i)=>i).sort((a,b)=>scores[b]-scores[a]||a-b),floor=ranked.length?scores[ranked[0]]*FLOOR:0,marker=this.marker(terms),out=[];
  for(const index of ranked.slice(0,limit)){
   if(scores[index]<floor||scores[index]<=0)break;
   const p=this.passages[index],matched=terms.filter(t=>this.frequencies[index].has(t.key)).map(t=>t.key),[text,spans]=makeExcerpt(p.text,matched,out.length?EXCERPT:TOP_EXCERPT,marker);
   out.push({index,text,page:p.page,section:p.section,label:p.label||'',score:scores[index],spans,terms:matched,parts:this.parts(terms,index)});
  }
  return out;
 }
 /* A sub-heading gives way to the passage below it, which is what one wants to read. "Ví dụ:" alone never answers. */
 ranking(scores){
  const out=scores.map((v,i)=>this.leadIns[i]?0:v);
  this.passages.forEach((p,i)=>{if(!p.head)return;let below=i+1;while(below<out.length&&this.leadIns[below])below++;
   if(below>=out.length||(this.passages[below].label||'')!==p.text)return;
   out[below]=Math.max(out[below],out[i]);if(out[i]===out[below])out[i]=justBelow(out[i])});
  return out;
 }
 /* Which words to colour: only the accent that was typed, if the document has it, and both halves of a compound. */
 marker(terms){
  const forms=new Map(terms.filter(t=>t.accented!==null&&(this.postings.get(t.key)||[]).some(i=>this.surfaces[i].has(t.accented))).map(t=>[t.key,t.accented])),pairs=new Set();
  for(let i=1;i<terms.length;i++){const a=terms[i-1],b=terms[i],pair=a.key+' '+b.key;if(this.neighbours.has(pair)&&!LINKING.has(a.accented||a.key)&&!LINKING.has(b.accented||b.key))pairs.add(pair)}
  return {forms,pairs};
 }
}

// ---- search.py: excerpt
const BULLET=/^(?:[•▪◦‣●○■□]|[-*–](?=\s))\s*/u;
function spansOf(flat,wanted,{forms,pairs}){
 const found=words(flat),keys=['',...found.map(w=>w.key),''],halves=new Set([...pairs].flatMap(p=>p.split(' '))),marked=[],whole=[];
 found.forEach((w,i)=>{
  if(!wanted.has(w.key)||(forms.get(w.key)??w.surface)!==w.surface)return;
  marked.push([w.start,w.end]);if(!halves.has(w.key)||pairs.has(keys[i]+' '+w.key)||pairs.has(w.key+' '+keys[i+2]))whole.push([w.start,w.end])});
 return whole.length?whole:marked;
}
function makeExcerpt(text,keys,max=EXCERPT,marker={forms:new Map(),pairs:new Set()}){
 const wanted=new Set(keys);let flat=nfc(text).replace(/\s+/g,' ').trim().replace(BULLET,'');
 if(flat.length>max)flat=bestWindow(flat,wanted,max);
 return [flat,spansOf(flat,wanted,marker)];
}
function bestWindow(flat,wanted,max){
 const matches=words(flat).filter(w=>wanted.has(w.key));let start=0,best=0;
 for(const anchor of matches){const from=Math.max(anchor.start-LEAD,0),covered=new Set(matches.filter(m=>from<=m.start&&m.end<=from+max).map(m=>m.key));if(covered.size>best){best=covered.size;start=from}}
 let end=Math.min(start+max,flat.length);
 if(start>0&&flat[start-1]!==' '){const space=flat.indexOf(' ',start);start=space>=0&&space<end?space+1:start}
 if(end<flat.length){const space=flat.slice(0,end).lastIndexOf(' ');end=space>start?space:end}
 return (start>0?'… ':'')+flat.slice(start,end).trim()+(end<flat.length?' …':'');
}

// ---- sections.py
const primary=headings=>{const styled=headings.filter(h=>h.styled);return styled.length?styled:headings};
function bestTitle(headings,title){let best=null,score=TITLE_MATCH;for(const h of headings){const s=titleSimilarity(title,stripSectionId(h.title));if(s>score||(!best&&s>=TITLE_MATCH)){best=h;score=s}}return best}
function findSection(doc,query){
 const all=doc.headings,main=primary(all),[id,title]=splitQuery(query);let target=null;
 // "mục 4" also opens a section numbered "IV".
 const number=idNumbers(id).join('.');
 if(id)target=main.find(h=>sameId(h.id,id))||number&&main.find(h=>idNumbers(h.id).join('.')===number)||all.find(h=>sameId(h.id,id))||null;
 if(!target&&(title||!id)){const wanted=title||query;target=bestTitle(main,wanted)||bestTitle(all,wanted)}
 if(!target)return null;
 const after=h=>h.page!==target.page?h.page>target.page:h.y0>target.y0+3,end=main.find(h=>after(h)&&endsSection(target.id,h.id));
 return {title:target.title,id:target.id,start:{page:target.page,y:target.y0},end:end?{page:end.page,y:end.y0}:{page:doc.pages.length,y:null}};
}
function suggestHeadings(headings,query,limit=3){
 const wanted=splitQuery(query)[1]||query;
 return primary(headings).map((h,i)=>[titleSimilarity(wanted,stripSectionId(h.title)),i,h]).filter(s=>s[0]>=SUGGEST).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).slice(0,limit).map(s=>s[2]);
}
function titlesContaining(headings,query,limit=3){
 const wanted=parseQuery(query).map(t=>t.key);if(!wanted.length)return [];
 return primary(headings).filter(h=>{const have=new Set(tokenize(h.title));return wanted.every(k=>have.has(k))}).slice(0,limit);
}

// ---- toc.py
function parseTocLine(line){
 const text=oneLine(line),m=text.match(/^(.+?)\s*(?:\.\s*){3,}(\d+)\s*$/),title=(m?m[1]:text).trim();
 if(!title||['muc luc','table of contents','contents'].includes(normalize(title)))return null;
 const id=parseSectionId(title);return {title,page:m?m[2]:'',level:id?id.split('.').length:1};
}

// ---- query.py: which kind of question it is, and the answer
const TOC_QUERIES=new Set(['toc','dan y','outline','table of contents']),SEARCH_PREFIXES=new Set(['tim','tim kiem','search','find']);
function searchTerms(query){const at=query.indexOf(':');return at>=0&&SEARCH_PREFIXES.has(normalize(query.slice(0,at)))?query.slice(at+1).trim():null}
function parseIntent(query){
 if(searchTerms(query)!==null)return ['search',null];
 const text=normalize(query);if(TOC_QUERIES.has(text)||text.includes('muc luc'))return ['toc',null];
 const figure=text.match(/\b(?:hinh|figure|fig)\s*(\d+)\b/);return figure?['figure',+figure[1]]:['section',null];
}
const namesSection=(query,section)=>{if(splitQuery(query)[0])return true;const title=new Set(tokenize(section.title));return parseQuery(query).every(t=>title.has(t.key))};
const indexOf=doc=>doc.index||(doc.index=new SearchIndex(doc.passages));
/* "why" says what happened, and the page puts it into words in the visitor's language. */
function answer(doc,raw){
 const query=oneLine(raw);if(!query)return {kind:'message',why:'empty',query};
 if(!doc.passages.length&&!doc.headings.length)return {kind:'message',why:'no-text',query};
 const [kind,number]=parseIntent(query);
 if(kind==='search'){
  const wanted=searchTerms(query);if(!wanted)return {kind:'message',why:'empty',query};
  const {hits,query:meant}=indexOf(doc).find(wanted,true);if(hits.length)return {kind:'search',query,wanted,hits,sure:true,meant,corrected:meant!==nfc(wanted)?meant:''};
  const titled=titlesContaining(doc.headings,wanted);
  return {kind:'message',why:titled.length?'title-only':'nothing',query,wanted,suggestions:titled.map(h=>h.title)};
 }
 if(kind==='toc'){
  if(doc.toc?.length)return {kind:'toc',query,toc:doc.toc};
  const main=primary(doc.headings);
  return main.length?{kind:'outline',query,toc:main.map(h=>({title:h.title,page:String(h.page),level:h.id?h.id.split('.').length:1}))}:{kind:'message',why:'no-headings',query};
 }
 if(kind==='figure')return {kind:'message',why:'figure',query,number};
 const asked=asksQuestion(indexOf(doc).correct(query)),section=findSection(doc,query);
 // "nghỉ phép năm được bao nhiêu ngày" wants an answer, not the whole section.
 if(section&&(!asked||namesSection(query,section)))return {kind:'section',query,section};
 const {hits,sure,query:meant}=indexOf(doc).find(query,!asked);
 if(hits.length)return {kind:'search',query,wanted:query,hits,sure,meant,corrected:meant!==nfc(query)?meant:'',asked,fallback:true};
 let closest=suggestHeadings(doc.headings,query);if(!closest.length)closest=primary(doc.headings).slice(0,3);
 return {kind:'message',why:'not-found',query,suggestions:closest.map(h=>h.title)};
}

// ---- scripts/evaluate.py: marks the labelled questions the way the project does
function grade(questions,docs){
 const mean=list=>list.length?list.reduce((a,b)=>a+b,0)/list.length:0;
 const results=questions.map(q=>{
  const said=answer(docs[q.doc],q.kind==='section'||q.plain?q.query:'tìm: '+q.query),opened=said.kind==='section'?said.section.title:null;
  if(q.kind==='section')return {q,said,opened,right:opened===q.section};
  const ranked=(said.hits||[]).map(h=>h.index),rank=ranked.findIndex(i=>q.relevant.includes(i))+1,recall=q.relevant.length?q.relevant.filter(i=>ranked.includes(i)).length/q.relevant.length:0,sure=said.sure!==false;
  return {q,said,opened,rank,recall,sure,mrr:rank?1/rank:0,right:q.relevant.length?recall===1&&rank===1:!ranked.length||!sure};
 });
 const has=q=>q.kind==='section'?q.section!==null:q.relevant.length>0,right=list=>list.filter(r=>r.right).length;
 const sum=list=>({n:list.length,first:list.filter(r=>r.rank===1).length,found:list.filter(r=>r.rank).length,recall:mean(list.map(r=>r.recall)),mrr:mean(list.map(r=>r.mrr)),unsure:list.filter(r=>!r.sure).length});
 const part=name=>{const by=test=>results.filter(r=>r.q.set===name&&test(r.q)),titles=by(q=>q.kind==='section'&&has(q)),absent=by(q=>q.kind==='section'&&!has(q)),none=by(q=>q.kind==='search'&&!has(q));
  return {titles:[right(titles),titles.length],absent:[right(absent),absent.length],typed:sum(by(q=>q.kind==='search'&&!q.plain&&has(q))),asked:sum(by(q=>q.plain&&has(q))),none:[right(none),none.length]}};
 return {results,fresh:part('moi'),old:part('cu')};
}
return {grade,useCommonWords,Speller,splitSentences,normalize,words,tokenize,parseQuery,contentWords,asksQuestion,SearchIndex,makeExcerpt,titleSimilarity,splitQuery,findSection,suggestHeadings,titlesContaining,primary,parseSectionId,looksLikeHeading,parseTocLine,parseIntent,answer,nfc,oneLine,MAX_HITS};
})();
if(typeof globalThis!=='undefined')globalThis.PdfSearch=PdfSearch;
