'use strict';
/* Reads a visitor's own PDF inside the browser. pdf.js gives runs of text with their places on the
   page, the rest follows ai_notebook/pdf/{document,boilerplate,sections}.py: rows, running headers,
   soft line breaks, paragraphs, headings. scripts/pdf.mjs checks that the four test documents of
   the project come out with the same paragraphs as in the Python version. */
const PdfRead=(()=>{
const S=PdfSearch,norm=S.normalize;
const SPACE_GAP=.2,MONO_FILLER=.3,OVERLAP=.5,STYLE=.85,BAND=.08,RUNNING=.5,INDENT=.8,HANGING=3,PITCH=1.6,WORD_SPACE=.4,LONG_ROW=.55,HEADING_SIZE=1.15;
const MONO=/mono|courier|consol|menlo|typewriter|cmtt|vntt/i,BOLD=/bold|black|heavy|semibold|demi|bx\d/i;
const LIST=/^(?:[•▪◦‣●○■□–—*+-]\s|\(?\d{1,3}[.)]\s|\(?[A-Za-z][.)]\s)/u,LEADER_END=/(?:\.\s?){4,}\s*\d+\s*$/,LEADER_LINE=/(?:\.\s*){5,}\d+\s*$/;
const KNOWN=new Set(['ai viet nam aio2026','aivietnam edu vn','daily ai exercise aio']),PARTS=['sdt zalo','facebook com','ai viet nam aio2026 aivietnam edu vn'];

/* Share of an em that a letter takes, near enough to place a word inside a run of text. */
const WIDE={i:.3,j:.3,l:.3,t:.36,f:.36,r:.42,s:.47,I:.38,J:.42,m:.88,w:.76,M:.94,W:1,' ':.28,'.':.28,',':.28,':':.3,';':.3,"'":.22,'(':.36,')':.36,'-':.36,'–':.52,'—':1,'•':.5};
const share=c=>{const b=c.normalize('NFD')[0];return WIDE[b]??(/[A-Z]/.test(b)?.72:/[a-zđ0-9]/.test(b)?.55:/\s/.test(b)?.28:.6)};
const mostCommon=map=>{let best=0,n=-1;for(const [k,v] of map)if(v>n){best=k;n=v}return best};
const median=list=>{const s=[...list].sort((a,b)=>a-b),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};

// ---- one page: runs of text → segments → blocks of rows
function segments(items,styles,fonts,toPage){
 const out=[];let open=null;
 const close=()=>{if(open?.chars.some(c=>c.s.trim()))out.push(finish(open));open=null};
 for(const it of items){
  if(it.str===undefined)continue;
  const m=toPage(it.transform),size=Math.hypot(m[2],m[3])||Math.abs(m[3])||1,style=styles[it.fontName]||{},font=fonts[it.fontName]||{};
  const mono=!!font.mono||MONO.test(font.name||''),bold=!!font.bold||BOLD.test(font.name||'');
  const x=m[4],y=m[5],up=style.ascent||.9,down=style.descent||-.22,y0=y-up*size,y1=y-down*size;
  if(it.str){
   if(open&&(Math.abs(open.y-y)>.3*Math.max(size,open.size)||x<open.x1-1.5*size||x-open.x1>1.2*size))close();
   open=open||{chars:[],y,size,x0:x,y0,x1:x,y1,runs:[]};
   const letters=[...it.str],total=letters.reduce((a,c)=>a+share(c),0)||1;let at=x;
   const run={text:it.str,size,mono,bold};
   if(!(mono&&!it.str.trim()&&it.width<MONO_FILLER*size)){
    const last=open.chars.at(-1);
    if(last&&last.s.trim()&&it.str[0].trim()&&x-last.x1>SPACE_GAP*Math.max(size,last.size))open.chars.push({s:' ',x0:last.x1,x1:x,size});
    for(const c of letters){const w=mono?it.width/letters.length:it.width*share(c)/total;for(const one of c)open.chars.push({s:one,x0:at,x1:at+w,size});at+=w}
    open.runs.push(run);
   }
   open.x1=Math.max(open.x1,x+it.width);open.y0=Math.min(open.y0,y0);open.y1=Math.max(open.y1,y1);open.size=size;open.y=y;
  }
  if(it.hasEOL)close();
 }
 close();return out;
}
/* Collapses the spaces the way Python's " ".join(text.split()) does and keeps a place for every letter. */
function finish(seg){
 const chars=[];for(const c of seg.chars){if(!c.s.trim()){if(chars.length&&chars.at(-1).s!==' ')chars.push({...c,s:' '})}else chars.push(c)}
 while(chars.at(-1)?.s===' ')chars.pop();
 const tally={visible:0,bold:0,lettered:0,mono:0,sizes:new Map()};let number='',bodySeen=false;
 for(const r of seg.runs){const joined=r.text.trim(),n=joined.replace(/\s/g,'').length;if(!n)continue;
  tally.visible+=n;if(r.bold)tally.bold+=n;const s=Math.round(r.size*2)/2;tally.sizes.set(s,(tally.sizes.get(s)||0)+n);
  if(!/^\d+$/.test(joined)){tally.lettered+=n;if(r.mono)tally.mono+=n}
  if(!bodySeen){if(/^\d+$/.test(joined)&&!number)number=joined;else bodySeen=true}}
 const space=chars.findIndex(c=>c.s===' '),lead=space<0?chars:chars.slice(0,space);
 return {chars,x0:chars[0].x0,x1:chars.at(-1).x1,y0:seg.y0,y1:seg.y1,tally,number:bodySeen||number?number:'',lead:lead.length?lead.at(-1).x1-lead[0].x0:0};
}
const add=(a,b)=>{a.visible+=b.visible;a.bold+=b.bold;a.lettered+=b.lettered;a.mono+=b.mono;for(const [k,v] of b.sizes)a.sizes.set(k,(a.sizes.get(k)||0)+v);return a};
const empty=()=>({visible:0,bold:0,lettered:0,mono:0,sizes:new Map()});
const isMono=t=>t.lettered>0&&t.mono>=STYLE*t.lettered,isBold=t=>t.visible>0&&t.bold>=STYLE*t.visible;
const sameRow=(group,s)=>{const top=Math.min(...group.map(g=>g.y0)),bottom=Math.max(...group.map(g=>g.y1)),shared=Math.min(bottom,s.y1)-Math.max(top,s.y0),short=Math.min(bottom-top,s.y1-s.y0);return short>0&&shared>=OVERLAP*short};
function rowsOf(segs){
 const groups=[];for(const s of segs){const g=groups.findLast(x=>sameRow(x,s));if(g)g.push(s);else groups.push([s])}
 return groups.map(g=>{g.sort((a,b)=>a.x0-b.x0);const t=g.reduce((a,s)=>add(a,s.tally),empty()),chars=g.flatMap((s,i)=>i?[{s:' ',x0:g[i-1].x1,x1:s.x0},...s.chars]:s.chars);
  return {chars,text:chars.map(c=>c.s).join(''),x0:Math.min(...g.map(s=>s.x0)),y0:Math.min(...g.map(s=>s.y0)),x1:Math.max(...g.map(s=>s.x1)),y1:Math.max(...g.map(s=>s.y1)),size:mostCommon(t.sizes),mono:isMono(t),bold:isBold(t),number:g[0].number,lead:g[0].lead,tally:t}})
  .sort((a,b)=>(a.y0+a.y1)/2-(b.y0+b.y1)/2||a.x0-b.x0);
}
const rectOf=rows=>({x0:Math.min(...rows.map(r=>r.x0)),y0:Math.min(...rows.map(r=>r.y0)),x1:Math.max(...rows.map(r=>r.x1)),y1:Math.max(...rows.map(r=>r.y1))});
function block(page,segs){const rows=rowsOf(segs),t=rows.reduce((a,r)=>add(a,r.tally),empty());return {page,rows,...rectOf(rows),size:mostCommon(t.sizes),mono:isMono(t),bold:isBold(t)}}
/* PyMuPDF hands over blocks, pdf.js does not: a block ends where the next line is not right below this one. */
function blocksOf(page,segs){
 const out=[];let now=[];
 for(const s of segs){
  const last=now.at(-1);
  if(last&&!sameRow([last],s)){
   const one=mostCommon(last.tally.sizes),two=mostCommon(s.tally.sizes),pitch=s.y0-last.y0,x0=Math.min(...now.map(n=>n.x0)),x1=Math.max(...now.map(n=>n.x1));
   if(pitch<=0||pitch>1.75*Math.max(one,two,1)||s.y0-last.y1>.6*Math.max(1,Math.min(one,two))||s.x0>x1||s.x1<x0||isMono(last.tally)!==isMono(s.tally)&&!/^\d+$/.test(last.chars.map(c=>c.s).join(''))&&!s.number){out.push(block(page,now));now=[]}
  }
  now.push(s);
 }
 if(now.length)out.push(block(page,now));return out;
}

// ---- the whole document
const raw=b=>b.rows.map(r=>r.text).join(' ');
const runningKey=t=>norm(t).replace(/\d+/g,'').replace(/\s+/g,' ').trim();
const looksLikeToc=text=>norm(text.slice(0,500)).includes('muc luc')||text.split('\n').filter(l=>LEADER_LINE.test(l)).length>=5;
function known(text,inBand){
 const key=norm(text);if(!key)return inBand||!/[\p{L}\p{N}]/u.test(text);
 return KNOWN.has(key)||/^(?:trang|page)\s+\d+$/.test(key)||inBand&&PARTS.some(p=>key.includes(p));
}
const pageNumber=text=>/^(?:(?:trang|page)\s+)?\d{1,4}(?:\s+(?:of\s+|tren\s+)?\d{1,4})?$/.test(norm(text));
function softWrap(prev,now,margin){
 if(prev.mono||now.mono||LIST.test(now.text)||LEADER_END.test(prev.text)||Math.abs(now.size-prev.size)>.6)return false;
 const em=Math.max(now.size,1);
 if(now.x0>prev.x0+(LIST.test(prev.text)?HANGING:INDENT)*em)return false;
 if(!now.text.trim()||!prev.text)return false;
 const needed=now.lead>0?now.lead+WORD_SPACE*em:(prev.x1-prev.x0)/prev.text.length*(now.text.split(' ')[0].length+1);
 return prev.x1+needed>margin+.5;
}
const styleOf=rows=>{const total=rows.reduce((a,r)=>a+r.text.length,0)||1,sizes=new Map();for(const r of rows)sizes.set(r.size,(sizes.get(r.size)||0)+r.text.length);
 return {size:mostCommon(sizes),mono:rows.reduce((a,r)=>a+(r.mono?r.text.length:0),0)>=STYLE*total,bold:rows.reduce((a,r)=>a+(r.bold?r.text.length:0),0)>=STYLE*total}};
function joinWrapped(blocks,margin){
 if(margin===undefined)return blocks;const out=[];
 for(const b of blocks){const p=out.at(-1),last=p?.rows.at(-1),first=b.rows[0],pitch=last&&first?first.y0-last.y0:0;
  if(p&&pitch>0&&pitch<=PITCH*Math.max(last.size,first.size,1)&&softWrap(last,first,margin)){const rows=[...p.rows,...b.rows];out[out.length-1]={...p,rows,...rectOf(rows),...styleOf(rows)}}
  else out.push(b)}
 return out;
}
const clean=text=>text.replace(/\r\n?/g,'\n').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f¶]/g,'').split('\n').map(l=>l.replace(/[ \t\xa0]+/g,' ').trim()).filter(Boolean).join('\n');
function joinRows(rows,margin){
 let text=rows[0]?.text||'';
 for(let i=1;i<rows.length;i++){const p=rows[i-1],r=rows[i];text+=margin!==undefined&&softWrap(p,r,margin)?(p.text.endsWith('-')&&/\p{L}/u.test(p.text.at(-2)||'')?'':' '):'\n';text+=r.text}
 return clean(S.nfc(text));
}
function paragraphs(b,margin){
 if(margin===undefined||b.mono||b.rows.length<2)return [{...b,text:joinRows(b.rows,margin)}];
 const groups=[[b.rows[0]]];for(let i=1;i<b.rows.length;i++)if(softWrap(b.rows[i-1],b.rows[i],margin))groups.at(-1).push(b.rows[i]);else groups.push([b.rows[i]]);
 if(groups.length===1)return [{...b,text:joinRows(b.rows,margin)}];
 return groups.map(rows=>({page:b.page,rows,...rectOf(rows),...styleOf(rows),text:joinRows(rows,margin)}));
}
function build(pages){ // pages: [{w,h,blocks}]
 const toc=pages.map(p=>looksLikeToc(p.blocks.flatMap(b=>b.rows.map(r=>r.text)).join('\n')));
 const band=(p,b)=>b.y1<=p.h*BAND||b.y0>=p.h*(1-BAND);
 const seen=new Map();if(pages.length>1)for(const p of pages)for(const key of new Set(p.blocks.filter(b=>band(p,b)).map(b=>runningKey(raw(b))).filter(Boolean)))seen.set(key,(seen.get(key)||0)+1);
 const needed=Math.max(2,Math.ceil(pages.length*RUNNING)),running=new Set([...seen].filter(([,n])=>n>=needed).map(([k])=>k));
 const kept=pages.map(p=>p.blocks.filter(b=>{const inBand=band(p,b),text=raw(b);return !(known(text,inBand)||inBand&&(running.has(runningKey(text))||pageNumber(text)))}));
 const edges=new Map();kept.forEach((blocks,i)=>{const w=pages[i].w;for(const b of blocks)for(const r of b.rows)if(!r.mono&&r.x1>=w*LONG_ROW){const k=Math.round(w);(edges.get(k)||edges.set(k,[]).get(k)).push(r.x1)}});
 const margins=new Map();for(const [w,values] of edges){const votes=new Map();for(const v of values)votes.set(Math.round(v),(votes.get(Math.round(v))||0)+1);const mode=mostCommon(votes),count=votes.get(mode);
  margins.set(w,count>=3&&count>=.2*values.length?Math.max(...values.filter(v=>Math.round(v)===mode)):Math.max(...values))}
 const votes=new Map(),done=kept.map((blocks,i)=>{const margin=toc[i]?undefined:margins.get(Math.round(pages[i].w)),out=[];
  for(const b of toc[i]?blocks:joinWrapped(blocks,margin)){for(const r of b.rows)if(!r.mono)votes.set(r.size,(votes.get(r.size)||0)+r.text.length);out.push(...paragraphs(b,margin))}
  return out.sort((a,b)=>a.y0-b.y0||a.x0-b.x0)});
 const body=votes.size?mostCommon(votes):0,headings=[],passages=[],entries=[];
 done.forEach((blocks,i)=>{
  if(toc[i]){for(const b of blocks)for(const r of b.rows){const e=S.parseTocLine(S.nfc(r.text));if(e)entries.push(e)}return}
  for(const b of blocks){if(b.mono)continue;const styled=b.bold||body>0&&b.size>=body*HEADING_SIZE;if(!S.looksLikeHeading(b.text,!styled))continue;const title=S.oneLine(b.text);headings.push({id:S.parseSectionId(title),title,page:i+1,y0:b.y0,styled,block:b})}
 });
 // A whole short line in bold is a sub-heading: "Bài 3: Căn bậc hai". It is found by itself and named with what follows.
 const isLabel=b=>{const t=b.text.trim();return b.bold&&!b.mono&&!b.rows.some(r=>r.number)&&[...t].length<=90&&!t.includes('\n')&&!/^(?:[•▪◦‣●]|[-*–]\s)/u.test(t)&&!/[:.;,]$/.test(t)};
 const main=new Map(S.primary(headings).map(h=>[h.block,h]));let section='',label='';
 done.forEach((blocks,i)=>{if(toc[i])return;let inCode=false;
  for(const b of blocks){if(!b.text.trim()){inCode=false;continue}
   const h=main.get(b);if(h&&!b.mono){section=h.title;label='';inCode=false;continue}
   const code=b.mono||b.rows.some(r=>r.number),rows=b.rows.map(r=>({x0:r.x0,y0:r.y0,x1:r.x1,y1:r.y1})),words=b.rows.flatMap(wordBoxes);
   if(isLabel(b)){passages.push({text:b.text,page:i+1,section,head:true,rows,words});label=b.text;inCode=false;continue}
   if(!code){passages.push({text:b.text,page:i+1,section,label,rows,words});inCode=false;continue}
   const text=clean(S.nfc(b.rows.map(r=>r.number&&r.text.startsWith(r.number)?r.text.slice(r.number.length).trimStart():r.text).join('\n')));
   if(inCode){const p=passages.at(-1);p.text+='\n'+text;p.rows.push(...rows);p.words.push(...words)}else passages.push({text,page:i+1,section,label,rows,words});
   inCode=true}});
 return {pages:pages.map(p=>({w:p.w,h:p.h})),headings:headings.map(({block:_,...h})=>h),passages,toc:entries};
}
/* Where each word stands, so that the page can mark it. */
function wordBoxes(row){
 const text=row.chars.map(c=>c.s).join('');return S.words(text).map(w=>{const c=row.chars.slice(w.start,w.end);return [c[0].x0,row.y0,c.at(-1).x1,row.y1,w.key]});
}

/* The font names tell bold headings and code from body text, so pdf.js is asked to pass them on. */
const open=(pdfjs,data)=>pdfjs.getDocument({data,fontExtraProperties:true,useSystemFonts:true,verbosity:0}).promise;
async function read(pdfjs,pdf,onPage){
 const pages=[],fonts={};
 for(let n=1;n<=pdf.numPages;n++){
  const page=await pdf.getPage(n),view=page.getViewport({scale:1}),content=await page.getTextContent();
  const unknown=[...new Set(content.items.map(i=>i.fontName).filter(f=>f&&!(f in fonts)))];
  if(unknown.length){try{await page.getOperatorList()}catch{}
   for(const f of unknown){let o=null;try{o=page.commonObjs.has(f)?page.commonObjs.get(f):null}catch{}fonts[f]={name:o?.name||'',bold:!!(o?.bold||o?.black),mono:!!o?.isMonospace}}}
  const segs=segments(content.items,content.styles,fonts,t=>pdfjs.Util.transform(view.transform,t));
  pages.push({w:view.width,h:view.height,blocks:blocksOf(n,segs)});
  page.cleanup();onPage?.(n,pdf.numPages);
 }
 return build(pages);
}
return {open,read,build};
})();
if(typeof globalThis!=='undefined')globalThis.PdfRead=PdfRead;
