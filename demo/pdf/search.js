'use strict';
/* The search of Khánh AI Notebook, carried over line by line from the Python of the project:
   ai_notebook/pdf/{text,headings,sections,search,toc}.py and ai_notebook/services/query.py.
   Nothing here touches the page, so scripts/pdf.mjs runs the same file in Node and compares it
   with the answers of the Python version. */
const PdfSearch=(()=>{
const K1=1.5,B=.75,MAX_HITS=5,FLOOR=.35,ACCENT=.5,EXCERPT=260,LEAD=60,TITLE_MATCH=.72,SUGGEST=.3;
const QUESTION_WORDS=new Set('gì nào đâu mấy ai sao thì là có không được chưa nhỉ nhé ạ à ư hả vậy chứ'.split(' '));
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

// ---- search.py: words
function words(text){
 const out=[];for(const m of text.matchAll(/[\p{L}\p{N}]+/gu)){
  const surface=m[0].toLowerCase(),key=ascii(surface)?surface:normalize(surface);
  if(key&&!key.includes(' '))out.push({key,surface,start:m.index,end:m.index+m[0].length})}
 return out;
}
const tokenize=text=>words(nfc(text)).map(w=>w.key);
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
const asksQuestion=query=>{const found=words(nfc(query));return contentWords(found).length<found.length};

// ---- search.py: Okapi BM25
class SearchIndex{
 constructor(passages){
  this.passages=passages;this.frequencies=[];this.surfaces=[];this.lengths=[];this.postings=new Map();
  passages.forEach((p,i)=>{const found=words(nfc(p.text)),frequency=new Map();
   for(const w of found)frequency.set(w.key,(frequency.get(w.key)||0)+1);
   this.frequencies.push(frequency);this.surfaces.push(new Set(found.map(w=>w.surface)));this.lengths.push(found.length);
   for(const key of frequency.keys())(this.postings.get(key)||this.postings.set(key,[]).get(key)).push(i)});
  this.averageLength=this.lengths.length?this.lengths.reduce((a,b)=>a+b,0)/this.lengths.length:0;
 }
 idf(key){const n=this.postings.get(key)?.length||0;return Math.log(1+(this.passages.length-n+.5)/(n+.5))}
 /* One part per word of the question: what the page draws under "how it was scored". */
 parts(terms,index){
  const frequency=this.frequencies[index],norm=this.averageLength?K1*(1-B+B*this.lengths[index]/this.averageLength):K1,out=[];
  for(const term of terms){const count=frequency.get(term.key)||0;if(!count){out.push({term,count:0,score:0});continue}
   const weight=term.accented!==null&&!this.surfaces[index].has(term.accented)?ACCENT:1,idf=this.idf(term.key);
   out.push({term,count,weight,idf,score:weight*idf*count*(K1+1)/(count+norm)})}
  return out;
 }
 score(terms,index){let total=0;for(const part of this.parts(terms,index))total+=part.score;return total}
 search(query,limit=MAX_HITS){
  const terms=parseQuery(query);if(!terms.length||!this.passages.length)return [];
  const needed=Math.floor(terms.length/2)+1,present=new Map();
  for(const t of terms)for(const i of this.postings.get(t.key)||[])present.set(i,(present.get(i)||0)+1);
  const ranked=[...present].filter(([,n])=>n>=needed).map(([i])=>[this.score(terms,i),i]);
  if(!ranked.length)return [];
  ranked.sort((a,b)=>b[0]-a[0]||a[1]-b[1]);
  const floor=ranked[0][0]*FLOOR,hits=[];
  for(const [score,index] of ranked.slice(0,limit)){if(score<floor)break;
   const p=this.passages[index],matched=terms.filter(t=>this.frequencies[index].has(t.key)).map(t=>t.key),[text,spans]=makeExcerpt(p.text,matched);
   hits.push({index,text,page:p.page,section:p.section,score,spans,terms:matched,parts:this.parts(terms,index)})}
  return hits;
 }
}

// ---- search.py: excerpt
const BULLET=/^(?:[•▪◦‣●○■□]|[-*–](?=\s))\s*/u;
function makeExcerpt(text,keys,max=EXCERPT){
 const wanted=new Set(keys);let flat=nfc(text).replace(/\s+/g,' ').trim().replace(BULLET,'');
 if(flat.length>max)flat=bestWindow(flat,wanted,max);
 return [flat,words(flat).filter(w=>wanted.has(w.key)).map(w=>[w.start,w.end])];
}
function bestWindow(flat,wanted,max){
 const matches=words(flat).filter(w=>wanted.has(w.key));let start=0,best=0;
 for(const anchor of matches){const from=Math.max(anchor.start-LEAD,0),covered=new Set(matches.filter(m=>from<=m.start&&m.end<=from+max).map(m=>m.key));if(covered.size>best){best=covered.size;start=from}}
 let end=Math.min(start+max,flat.length);
 if(start>0){const space=flat.indexOf(' ',start);start=space>=0&&space<end?space+1:start}
 if(end<flat.length){const space=flat.slice(0,end).lastIndexOf(' ');end=space>start?space:end}
 return (start>0?'… ':'')+flat.slice(start,end).trim()+(end<flat.length?' …':'');
}

// ---- sections.py
const primary=headings=>{const styled=headings.filter(h=>h.styled);return styled.length?styled:headings};
function bestTitle(headings,title){let best=null,score=TITLE_MATCH;for(const h of headings){const s=titleSimilarity(title,stripSectionId(h.title));if(s>score||(!best&&s>=TITLE_MATCH)){best=h;score=s}}return best}
function findSection(doc,query){
 const all=doc.headings,main=primary(all),[id,title]=splitQuery(query);let target=null;
 if(id)target=main.find(h=>sameId(h.id,id))||all.find(h=>sameId(h.id,id))||null;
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
const indexOf=doc=>doc.index||(doc.index=new SearchIndex(doc.passages));
/* "why" says what happened, and the page puts it into words in the visitor's language. */
function answer(doc,raw){
 const query=oneLine(raw);if(!query)return {kind:'message',why:'empty',query};
 if(!doc.passages.length&&!doc.headings.length)return {kind:'message',why:'no-text',query};
 const [kind,number]=parseIntent(query);
 if(kind==='search'){
  const wanted=searchTerms(query);if(!wanted)return {kind:'message',why:'empty',query};
  const hits=indexOf(doc).search(wanted);if(hits.length)return {kind:'search',query,wanted,hits};
  const titled=titlesContaining(doc.headings,wanted);
  return {kind:'message',why:titled.length?'title-only':'nothing',query,wanted,suggestions:titled.map(h=>h.title)};
 }
 if(kind==='toc'){
  if(doc.toc?.length)return {kind:'toc',query,toc:doc.toc};
  const main=primary(doc.headings);
  return main.length?{kind:'outline',query,toc:main.map(h=>({title:h.title,page:String(h.page),level:h.id?h.id.split('.').length:1}))}:{kind:'message',why:'no-headings',query};
 }
 if(kind==='figure')return {kind:'message',why:'figure',query,number};
 const section=findSection(doc,query);if(section)return {kind:'section',query,section};
 const hits=indexOf(doc).search(query);
 if(hits.length)return {kind:'search',query,wanted:query,hits,asked:asksQuestion(query),fallback:true};
 let closest=suggestHeadings(doc.headings,query);if(!closest.length)closest=primary(doc.headings).slice(0,3);
 return {kind:'message',why:'not-found',query,suggestions:closest.map(h=>h.title)};
}

// ---- scripts/evaluate.py: marks the 83 labelled questions the way the project does
function grade(questions,docs){
 const mean=list=>list.length?list.reduce((a,b)=>a+b,0)/list.length:0;
 const results=questions.map(q=>{
  const said=answer(docs[q.doc],q.kind==='section'||q.plain?q.query:'tìm: '+q.query),opened=said.kind==='section'?said.section.title:null;
  if(q.kind==='section')return {q,said,opened,right:opened===q.section};
  const ranked=(said.hits||[]).map(h=>h.index),rank=ranked.findIndex(i=>q.relevant.includes(i))+1,recall=q.relevant.length?q.relevant.filter(i=>ranked.includes(i)).length/q.relevant.length:0;
  return {q,said,opened,rank,recall,mrr:rank?1/rank:0,right:q.relevant.length?recall===1&&rank===1:!ranked.length&&!opened};
 });
 const by=test=>results.filter(r=>test(r.q)),has=q=>q.kind==='section'?q.section!==null:q.relevant.length>0,right=list=>list.filter(r=>r.right).length;
 const titles=by(q=>q.kind==='section'&&has(q)),typed=by(q=>q.kind==='search'&&!q.plain&&has(q)),asked=by(q=>q.plain&&has(q)),none=by(q=>!has(q));
 return {results,titles:[right(titles),titles.length],typed:{n:typed.length,recall:mean(typed.map(r=>r.recall)),mrr:mean(typed.map(r=>r.mrr))},
  asked:{n:asked.length,found:asked.filter(r=>r.rank).length,recall:mean(asked.map(r=>r.recall)),mrr:mean(asked.map(r=>r.mrr))},none:[right(none),none.length]};
}
return {grade,normalize,words,tokenize,parseQuery,contentWords,asksQuestion,SearchIndex,makeExcerpt,titleSimilarity,splitQuery,findSection,suggestHeadings,titlesContaining,primary,parseSectionId,looksLikeHeading,parseTocLine,parseIntent,answer,nfc,oneLine,MAX_HITS};
})();
if(typeof globalThis!=='undefined')globalThis.PdfSearch=PdfSearch;
