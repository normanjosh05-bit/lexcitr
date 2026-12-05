'use strict';
const rq=sel=>(R.root&&R.root.querySelector(sel))||document.querySelector(sel);
/* LexCitr source reader: shows a citation's PDF, with highlights, boxed areas and notes that carry comments and pinpoints.
   Highlight records (kind 'highlight'): {id, citation_id, shape:'text'|'area'|'note', page, label, rects:[{x,y,w,h}] as fractions of the page,
   text, color, comment, pinpoint}. The file itself lives in Supabase Storage at <user id>/<citation id>/<file name>. */
const R={cid:null,pdf:null,pages:[],scale:1.25,tool:'text',color:'yellow',sel:null,labels:null,observer:null,root:null,pop:null,saveTimers:{},loadingFor:null};
const pdfCache={};
const MAX_PDF=50*1024*1024;
let pdfLibPromise=null;
function loadPdfLib(){if(window.pdfjsLib)return Promise.resolve(window.pdfjsLib);
 if(!pdfLibPromise)pdfLibPromise=new Promise((res,rej)=>{const s=document.createElement('script');s.src='assets/pdfjs/pdf.min.js';s.onload=()=>{pdfjsLib.GlobalWorkerOptions.workerSrc='assets/pdfjs/pdf.worker.min.js';res(pdfjsLib)};s.onerror=()=>{pdfLibPromise=null;rej(new Error('pdf.js'))};document.head.append(s)});
 return pdfLibPromise}

/* ---------- uploading and removing a citation's PDF ---------- */
const safeName=n=>String(n||'source.pdf').replace(/[^A-Za-z0-9._-]+/g,'-').slice(-80)||'source.pdf';
async function uploadSource(c,file){
 if(!file)return null;
 if(!/\.pdf$/i.test(file.name)&&file.type!=='application/pdf'){toast('Choose a PDF file.',1);return null}
 if(file.size>MAX_PDF){toast('That PDF is larger than 50 MB, the most your storage accepts per file.',1);return null}
 const path=`${currentUser.id}/${c.id}/${Date.now().toString(36)}-${safeName(file.name)}`;
 const{error}=await sb.storage.from(BUCKET).upload(path,file,{contentType:'application/pdf',upsert:false});
 if(error){console.error(error);toast(/bucket|not found|policy|row-level/i.test(error.message||'')?'The PDF could not be stored. Run the Supabase setup step for PDFs, then try again.':'The PDF could not be uploaded. Check your connection and try again.',1);return null}
 const old=c.source&&c.source.path;
 const fresh=S.citation.find(x=>x.id===c.id)||c;
 const saved=await put('citation',{...fresh,source:{path,name:file.name,size:file.size,uploaded:new Date().toISOString(),first_page:(fresh.source&&fresh.source.first_page)||''}});
 if(old&&old!==path){delete pdfCache[c.id];sb.storage.from(BUCKET).remove([old]).catch(()=>{})}
 toast('PDF attached');return saved}
function pickPdf(onFile){const inp=h('input',{type:'file',accept:'application/pdf,.pdf',style:'display:none',onchange:()=>{const f=inp.files[0];inp.remove();if(f)onFile(f)}});document.body.append(inp);inp.click()}
function attachFlow(c,after){
 const n=hlFor(c.id).length;
 const go=()=>pickPdf(async f=>{const s=await uploadSource(c,f);if(s&&after)after(s)});
 if(c.source&&n)confirmBox('Replace the PDF?',`This citation has ${n} highlight${n===1?'':'s'}. They stay, but may not line up if the new PDF is laid out differently.`,'Choose new PDF',go);else go()}
async function removeSource(c,after){const n=hlFor(c.id).length;
 confirmBox('Remove the PDF?',n?`The PDF and its ${n} highlight${n===1?'':'s'} and comment${n===1?'':'s'} will be deleted. The citation stays.`:'The PDF will be deleted. The citation stays.','Remove PDF',async()=>{
  const path=c.source&&c.source.path;for(const x of hlFor(c.id))await del('highlight',x.id);
  const fresh=S.citation.find(x=>x.id===c.id)||c;const copy={...fresh};delete copy.source;await put('citation',copy);delete pdfCache[c.id];
  if(path)sb.storage.from(BUCKET).remove([path]).catch(()=>{});toast('PDF removed');if(after)after()})}
const sourceSize=b=>b>1048576?(b/1048576).toFixed(1)+' MB':Math.max(1,Math.round(b/1024))+' KB';

/* ---------- page numbering: only suggest a pinpoint when we can know the printed page ---------- */
function printedPage(i){const c=S.citation.find(x=>x.id===R.cid),fp=c&&c.source&&parseInt(c.source.first_page,10);
 if(fp&&!isNaN(fp))return String(fp+i-1);
 const l=R.labels&&R.labels[i-1];if(l&&l.trim()&&l.trim()!==String(i))return l.trim();return''}

/* ---------- the reader page ---------- */
function readerTarget(){const m=route.match(/^reader\/([^/]+)(?:\/([^/]+))?/);return m?{cid:decodeURIComponent(m[1]),hid:m[2]?decodeURIComponent(m[2]):null}:{}}
function readerPage(){const{cid,hid}=readerTarget();const c=S.citation.find(x=>x.id===cid);
 if(R.root&&R.cid===cid&&document.body.contains(R.root)){refreshSidebar();if(hid)jumpTo(hid);return R.root}
 teardown();R.cid=cid;
 if(!c)return h('div',{class:'page',id:'main'},h('div',{class:'dash'},btn('Back',()=>history.length>1?history.back():go('all-citations'),'','back'),h('div',{class:'empty'},h('p',null,storeMode==='loading'?'Loading…':'This citation no longer exists.'))));
 const pagesEl=h('div',{class:'rd-pages tool-'+R.tool,id:'rd-pages'});
 const side=h('aside',{class:'rd-side',id:'rd-side'});
 const head=h('header',{class:'rd-head'});
 R.root=h('div',{class:'reader'},head,h('div',{class:'rd-body'},pagesEl,side));
 drawHead(head,c);refreshSidebar();
 if(!c.source){pagesEl.append(h('div',{class:'empty',style:'margin:40px auto;max-width:420px'},h('p',null,'No PDF is attached to this citation yet.'),btn('Attach PDF',()=>attachFlow(c,()=>{teardown();render()}),'pri','clip')));return R.root}
 pagesEl.append(h('p',{class:'muted',style:'padding:40px;text-align:center'},'Opening the PDF…'));
 openPdf(c,hid);
 return R.root}
function teardown(){if(R.observer)R.observer.disconnect();R.observer=null;closePop();if(R.pdf){try{R.pdf.destroy()}catch(e){}}R.pdf=null;R.pages=[];R.root=null;R.labels=null;document.removeEventListener('keydown',readerKeys)}
function drawHead(head,c){const z=Math.round(R.scale*100);
 const tool=(k,label,ic,title)=>h('button',{type:'button',class:'rd-tool'+(R.tool===k?' on':''),title,'aria-pressed':R.tool===k?'true':'false',onclick:()=>setTool(k)},icon(ic),h('span',null,label));
 const fp=h('input',{class:'in rd-fp',id:'rd-first-page',inputMode:'numeric',placeholder:'—',value:(c.source&&c.source.first_page)||'','aria-label':'Printed page number of PDF page 1',onchange:async e=>{const v=e.target.value.trim();if(v&&!/^\d+$/.test(v)){toast('Enter a number, such as 357.',1);return}const fresh=S.citation.find(x=>x.id===c.id);await put('citation',{...fresh,source:{...fresh.source,first_page:v}});toast(v?`PDF page 1 is now page ${v}`:'Page numbering cleared');refreshSidebar()}});
 head.replaceChildren(
  h('div',{class:'row',style:'gap:10px;min-width:0'},btn('Back',()=>{teardown();history.length>1?history.back():go('all-citations')},'sm','back'),h('div',{class:'rd-title cite',html:citeHtml(c)})),
  c.source&&h('div',{class:'row wrap rd-tools'},
   h('div',{class:'rd-seg',role:'group','aria-label':'Tool'},tool('text','Highlight','edit','Select text to highlight or comment on it'),tool('area','Area','layers','Drag a box, for scanned pages or tables'),tool('note','Note','file','Click on the page to leave a note')),
   h('div',{class:'rd-colors',role:'group','aria-label':'Highlight colour'},Object.entries(HL_COLORS).map(([k,v])=>h('button',{type:'button',class:'rd-color'+(R.color===k?' on':''),style:`background:${v}`,title:k[0].toUpperCase()+k.slice(1),'aria-label':k+' highlight','aria-pressed':R.color===k?'true':'false',onclick:()=>{R.color=k;drawHead(head,c)}}))),
   h('div',{class:'row',style:'gap:2px'},h('button',{type:'button',class:'btn ghost icon rd-zoom',title:'Zoom out','aria-label':'Zoom out',onclick:()=>zoom(-0.15)},'−'),h('span',{class:'small muted',style:'min-width:40px;text-align:center'},z+'%'),h('button',{type:'button',class:'btn ghost icon rd-zoom',title:'Zoom in','aria-label':'Zoom in',onclick:()=>zoom(0.15)},'+')),
   h('label',{class:'rd-fplabel small muted',title:'Lets LexCitr suggest pinpoints from the printed page numbers'},'Starts at page',fp),
   h('span',{class:'rd-pgno small muted',id:'rd-pgno'},R.pdf?`${currentPage()} / ${R.pdf.numPages}`:''),
   btn('Replace PDF',()=>attachFlow(c,()=>{teardown();render()}),'sm ghost','clip')))}
function setTool(k){R.tool=k;closePop();const p=rq('#rd-pages');if(p)p.className='rd-pages tool-'+k;const c=S.citation.find(x=>x.id===R.cid);const hd=R.root&&R.root.querySelector('.rd-head');if(hd&&c)drawHead(hd,c);if(window.getSelection)getSelection().removeAllRanges()}
function readerKeys(e){if(e.key==='Escape')closePop();if((e.metaKey||e.ctrlKey)&&(e.key==='='||e.key==='+')){e.preventDefault();zoom(0.15)}if((e.metaKey||e.ctrlKey)&&e.key==='-'){e.preventDefault();zoom(-0.15)}}

async function openPdf(c,hid){const pagesEl=rq('#rd-pages');const want=c.id;R.loadingFor=want;
 try{const lib=await loadPdfLib();
  let data=pdfCache[c.id];
  if(!data){const{data:blob,error}=await sb.storage.from(BUCKET).download(c.source.path);if(error)throw error;data=pdfCache[c.id]=new Uint8Array(await blob.arrayBuffer())}
  if(R.loadingFor!==want||R.cid!==want)return;
  const pdf=await lib.getDocument({data:data.slice()}).promise;if(R.cid!==want){pdf.destroy();return}
  R.pdf=pdf;try{R.labels=await pdf.getPageLabels()}catch(e){R.labels=null}
  const first=await pdf.getPage(1),base=first.getViewport({scale:1});
  R.pages=Array.from({length:pdf.numPages},(_,i)=>({n:i+1,w:base.width,h:base.height,el:null,state:'empty'}));
  layoutPages();document.addEventListener('keydown',readerKeys);
  const hd=R.root&&R.root.querySelector('.rd-head');if(hd)drawHead(hd,c);
  if(hid)jumpTo(hid)}
 catch(e){console.error(e);if(pagesEl)pagesEl.replaceChildren(h('div',{class:'empty',style:'margin:40px auto;max-width:440px'},h('p',null,'The PDF could not be opened. Check your connection and reload the page. If it keeps failing, replace the PDF.'),btn('Replace PDF',()=>attachFlow(c,()=>{teardown();render()}),'','clip')))}}
function layoutPages(){const host=rq('#rd-pages');if(!host)return;if(R.observer)R.observer.disconnect();
 host.replaceChildren(...R.pages.map(p=>{p.el=h('div',{class:'rd-page','data-page':p.n,style:`width:${Math.floor(p.w*R.scale)}px;height:${Math.floor(p.h*R.scale)}px;--scale-factor:${R.scale}`},h('div',{class:'rd-hl'}),h('span',{class:'rd-pagelabel'},String(p.n)));p.state='empty';return p.el}));
 R.observer=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){const p=R.pages[+en.target.dataset.page-1];if(p&&p.state==='empty')renderPage(p)}}),{root:host,rootMargin:'800px 0px'});
 R.pages.forEach(p=>R.observer.observe(p.el));
 host.onmouseup=onPagesUp;host.onmousedown=onPagesDown;host.onscroll=()=>{const n=rq('#rd-pgno');if(n&&R.pdf)n.textContent=`${currentPage()} / ${R.pdf.numPages}`;closePopIfAway()};
 R.pages.forEach(drawMarks)}
function currentPage(){const host=rq('#rd-pages');if(!host||!R.pages.length)return 1;const mid=host.scrollTop+host.clientHeight/3;let n=1;for(const p of R.pages){if(p.el&&p.el.offsetTop<=mid)n=p.n;else break}return n}
async function renderPage(p){p.state='busy';const scale=R.scale;
 try{const page=await R.pdf.getPage(p.n);if(scale!==R.scale||!p.el.isConnected){p.state='empty';return}
  const vp=page.getViewport({scale});if(Math.abs(vp.width/scale-p.w)>1||Math.abs(vp.height/scale-p.h)>1){p.w=vp.width/scale;p.h=vp.height/scale;p.el.style.width=Math.floor(vp.width)+'px';p.el.style.height=Math.floor(vp.height)+'px'}
  const ratio=Math.min(window.devicePixelRatio||1,2),cv=h('canvas',{class:'rd-canvas'});cv.width=Math.floor(vp.width*ratio);cv.height=Math.floor(vp.height*ratio);cv.style.width=Math.floor(vp.width)+'px';cv.style.height=Math.floor(vp.height)+'px';
  await page.render({canvasContext:cv.getContext('2d'),viewport:vp,transform:ratio!==1?[ratio,0,0,ratio,0,0]:null}).promise;
  if(scale!==R.scale||!p.el.isConnected){p.state='empty';return}
  const tl=h('div',{class:'textLayer'});const tc=await page.getTextContent();
  await pdfjsLib.renderTextLayer({textContentSource:tc,container:tl,viewport:vp,textDivs:[]}).promise;
  p.el.querySelectorAll('canvas,.textLayer').forEach(x=>x.remove());p.el.prepend(cv);p.el.append(tl);p.state='done';
  if(!tc.items.some(i=>(i.str||'').trim()))p.el.classList.add('no-text');drawMarks(p)}
 catch(e){console.error(e);p.state='empty'}}
function zoom(d){const host=rq('#rd-pages');if(!host||!R.pdf)return;const ratio=host.scrollTop/Math.max(1,host.scrollHeight);R.scale=Math.min(3,Math.max(0.6,Math.round((R.scale+d)*100)/100));layoutPages();host.scrollTop=ratio*host.scrollHeight;const c=S.citation.find(x=>x.id===R.cid),hd=R.root&&R.root.querySelector('.rd-head');if(hd&&c)drawHead(hd,c)}

/* ---------- drawing highlights on the pages ---------- */
function drawMarks(p){if(!p.el)return;const layer=p.el.querySelector('.rd-hl');if(!layer)return;
 layer.replaceChildren(...hlFor(R.cid).filter(x=>x.page===p.n).flatMap(x=>{const col=HL_COLORS[x.color]||HL_COLORS.yellow,on=R.sel===x.id?' sel':'';
  if(x.shape==='note'){const r=x.rects[0];return[h('div',{class:'rd-note'+on,'data-id':x.id,style:`left:${r.x*100}%;top:${r.y*100}%;background:${col}`,title:x.comment||'Note'},icon('file'))]}
  if(x.shape==='area'){const r=x.rects[0];return[h('div',{class:'rd-mark rd-area'+on,'data-id':x.id,style:`left:${r.x*100}%;top:${r.y*100}%;width:${r.w*100}%;height:${r.h*100}%;border-color:${col};background:${col}55`})]}
  return x.rects.map(r=>h('div',{class:'rd-mark'+on,'data-id':x.id,style:`left:${r.x*100}%;top:${r.y*100}%;width:${r.w*100}%;height:${r.h*100}%;background:${col}`}))}))}
const redrawAll=()=>R.pages.forEach(drawMarks);

/* ---------- creating highlights ---------- */
const pageOf=node=>{const el=node&&(node.nodeType===1?node:node.parentElement);return el&&el.closest?el.closest('.rd-page'):null};
function relRect(r,box){return{x:(r.left-box.left)/box.width,y:(r.top-box.top)/box.height,w:r.width/box.width,h:r.height/box.height}}
function mergeRects(rs){/* join the many small boxes a text selection produces into one box per line */
 const out=[];rs.filter(r=>r.w>0.002&&r.h>0.002).sort((a,b)=>(a.y-b.y)||(a.x-b.x)).forEach(r=>{const l=out.find(o=>Math.abs((o.y+o.h/2)-(r.y+r.h/2))<Math.min(o.h,r.h)*0.6&&r.x<=o.x+o.w+0.02);
  if(l){const x1=Math.min(l.x,r.x),y1=Math.min(l.y,r.y),x2=Math.max(l.x+l.w,r.x+r.w),y2=Math.max(l.y+l.h,r.y+r.h);Object.assign(l,{x:x1,y:y1,w:x2-x1,h:y2-y1})}else out.push({...r})});return out}
function selectionMark(){const s=getSelection();if(!s||s.isCollapsed||!s.rangeCount)return null;const range=s.getRangeAt(0);const pg=pageOf(range.startContainer);if(!pg)return null;
 const box=pg.getBoundingClientRect(),n=+pg.dataset.page;
 const rects=mergeRects([...range.getClientRects()].filter(r=>r.top>=box.top-2&&r.bottom<=box.bottom+2).map(r=>relRect(r,box)));
 const text=norm2(s.toString());if(!rects.length||!text)return null;
 return{page:n,rects,text,anchor:range.getBoundingClientRect()}}
let dragStart=null;
function onPagesDown(e){if(e.button!==0)return;const pg=pageOf(e.target);if(!pg)return;
 if(e.target.closest('.rd-pop'))return;
 if(R.tool==='area'){e.preventDefault();const box=pg.getBoundingClientRect();dragStart={pg,box,x:e.clientX,y:e.clientY,el:h('div',{class:'rd-mark rd-area rd-drag',style:`border-color:${HL_COLORS[R.color]};background:${HL_COLORS[R.color]}55`})};pg.querySelector('.rd-hl').append(dragStart.el);
  const move=ev=>{const d=dragStart;if(!d)return;const x1=Math.max(d.box.left,Math.min(d.x,ev.clientX)),y1=Math.max(d.box.top,Math.min(d.y,ev.clientY)),x2=Math.min(d.box.right,Math.max(d.x,ev.clientX)),y2=Math.min(d.box.bottom,Math.max(d.y,ev.clientY));const r=relRect({left:x1,top:y1,width:x2-x1,height:y2-y1},d.box);Object.assign(d.el.style,{left:r.x*100+'%',top:r.y*100+'%',width:r.w*100+'%',height:r.h*100+'%'});d.r=r};
  const up=async()=>{document.removeEventListener('mousemove',move);document.removeEventListener('mouseup',up);const d=dragStart;dragStart=null;if(!d)return;d.el.remove();
   if(d.r&&d.r.w>0.01&&d.r.h>0.01){const x=await addMark({shape:'area',page:+d.pg.dataset.page,rects:[d.r],text:''});if(x)focusCard(x.id,'comment')}};
  document.addEventListener('mousemove',move);document.addEventListener('mouseup',up)}}
async function onPagesUp(e){if(e.button!==0||R.tool==='area'||e.target.closest('.rd-pop'))return;const pg=pageOf(e.target);
 if(R.tool==='note'){if(!pg)return;const box=pg.getBoundingClientRect();const x=await addMark({shape:'note',page:+pg.dataset.page,rects:[{x:(e.clientX-box.left)/box.width,y:(e.clientY-box.top)/box.height,w:0,h:0}],text:''});if(x)focusCard(x.id,'comment');return}
 setTimeout(()=>{const m=selectionMark();if(m){showPop(m);return}
  if(pg){const hit=hitTest(pg,e.clientX,e.clientY);if(hit)selectMark(hit,true)}},0)}
function hitTest(pg,cx,cy){const box=pg.getBoundingClientRect(),x=(cx-box.left)/box.width,y=(cy-box.top)/box.height,n=+pg.dataset.page;
 const near=(r,pad)=>x>=r.x-pad&&x<=r.x+r.w+pad&&y>=r.y-pad&&y<=r.y+r.h+pad;
 const list=hlFor(R.cid).filter(m=>m.page===n);const hit=list.find(m=>m.shape==='note'?near({...m.rects[0],w:0.03,h:0.03},0.005):m.rects.some(r=>near(r,0.003)));return hit?hit.id:null}
function showPop(m){closePop();const anchor=m.anchor;
 const make=async(withComment)=>{const x=await addMark({shape:'text',page:m.page,rects:m.rects,text:m.text});getSelection().removeAllRanges();closePop();if(x)focusCard(x.id,withComment?'comment':null)};
 R.pop=h('div',{class:'rd-pop',role:'dialog','aria-label':'Highlight options',onmousedown:e=>e.preventDefault()},
  Object.entries(HL_COLORS).map(([k,v])=>h('button',{type:'button',class:'rd-color'+(R.color===k?' on':''),style:`background:${v}`,title:'Highlight '+k,'aria-label':'Highlight '+k,onclick:()=>{R.color=k;make(false)}})),
  h('span',{class:'rd-popsep'}),btn('Comment',()=>make(true),'xs','edit'),btn('Copy',async()=>{try{await navigator.clipboard.writeText(m.text);toast('Text copied')}catch(e){toast('Copying was refused here.',1)}},'xs ghost','copy'));
 document.body.append(R.pop);const pw=R.pop.offsetWidth,ph=R.pop.offsetHeight;let left=anchor.left+anchor.width/2-pw/2,top=anchor.top-ph-8;if(top<60)top=anchor.bottom+8;left=Math.max(8,Math.min(window.innerWidth-pw-8,left));R.pop.style.left=left+'px';R.pop.style.top=top+'px'}
function closePop(){if(R.pop){R.pop.remove();R.pop=null}}
function closePopIfAway(){if(R.pop&&!selectionMark())closePop()}
async function addMark(m){const label=printedPage(m.page);
 try{const x=await put('highlight',{citation_id:R.cid,color:R.color,comment:'',pinpoint:label,label:label||String(m.page),...m});R.sel=x.id;const p=R.pages[m.page-1];if(p)drawMarks(p);refreshSidebar();return x}
 catch(e){console.error(e);toast('The highlight could not be saved. If this keeps happening, run the Supabase setup step for PDFs.',1);return null}}

/* ---------- moving between the list and the page ---------- */
function selectMark(id,fromPage){R.sel=id;redrawAll();refreshSidebar();const card=document.getElementById('rd-card-'+id);if(card&&fromPage)card.scrollIntoView({block:'nearest',behavior:'smooth'});flash(id)}
function flash(id){setTimeout(()=>document.querySelectorAll(`[data-id="${CSS.escape(id)}"]`).forEach(el=>{el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}),60)}
function jumpTo(id){const x=S.highlight.find(m=>m.id===id);if(!x||!R.pages.length)return;const p=R.pages[x.page-1],host=rq('#rd-pages');if(!p||!host)return;
 const r=x.rects[0]||{y:0};host.scrollTo({top:Math.max(0,p.el.offsetTop+r.y*p.el.offsetHeight-host.clientHeight/3),behavior:'smooth'});R.sel=id;redrawAll();refreshSidebar();
 const card=document.getElementById('rd-card-'+id);if(card)card.scrollIntoView({block:'nearest'});const wait=()=>{if(p.state==='done')flash(id);else setTimeout(wait,150)};wait()}
function focusCard(id,what){const card=document.getElementById('rd-card-'+id);if(!card)return;card.scrollIntoView({block:'nearest',behavior:'smooth'});if(what==='comment'){const t=card.querySelector('textarea');if(t)t.focus()}}

/* ---------- the list of highlights and comments ---------- */
function saveSoon(x,patch,delay=500){Object.assign(x,patch);clearTimeout(R.saveTimers[x.id]);R.saveTimers[x.id]=setTimeout(()=>{const cur=S.highlight.find(m=>m.id===x.id);if(cur)put('highlight',{...cur,...patch}).catch(()=>{})},delay)}
function usedIn(id){return S.document.filter(d=>(d.highlights||{})[id]).map(d=>`${d.name}: fn ${d.highlights[id].join(', ')}`)}
function refreshSidebar(){const side=rq('#rd-side');if(!side)return;const c=S.citation.find(x=>x.id===R.cid);if(!c)return;const list=hlFor(R.cid);
 const a=document.activeElement;if(a&&side.contains(a)&&a.matches('input,textarea'))return; /* never redraw under the cursor */
 const card=x=>{const col=HL_COLORS[x.color]||HL_COLORS.yellow,use=usedIn(x.id);
  const copy=async()=>{const w=withPin(citeHtml(c),c.formatted_citation||'',x.pinpoint||'');if(await copyRich(`<p style="${FOOT}">${w.html}</p>`,w.text)){await put('pinpoint',{citation_id:c.id,pinpoint:(x.pinpoint||'').trim(),highlight_id:x.id,formatted_footnote:w.text,formatted_footnote_html:w.html});toast('Footnote copied')}};
  return h('div',{class:'rd-card'+(R.sel===x.id?' sel':''),id:'rd-card-'+x.id,onclick:e=>{if(e.target.closest('input,textarea,button'))return;jumpTo(x.id)}},
   h('div',{class:'row between'},h('span',{class:'row small muted',style:'gap:6px'},h('span',{class:'dot',style:`background:${col}`}),(x.shape==='note'?'Note':x.shape==='area'?'Area':'Highlight')+' · PDF page '+x.page),
    h('span',{class:'row',style:'gap:2px'},Object.entries(HL_COLORS).map(([k,v])=>h('button',{type:'button',class:'rd-color xs'+(x.color===k?' on':''),style:`background:${v}`,'aria-label':'Change colour to '+k,title:k,onclick:()=>{put('highlight',{...x,color:k}).then(()=>{redrawAll();refreshSidebar()})}})))),
   x.text&&h('blockquote',{class:'rd-quote'},x.text),
   h('textarea',{class:'in rd-comment',rows:2,placeholder:x.shape==='note'?'Write your note…':'Add a comment…','aria-label':'Comment',value:x.comment||'',oninput:e=>saveSoon(x,{comment:e.target.value}),onblur:()=>{const p=R.pages[x.page-1];if(p)drawMarks(p)}}),
   h('div',{class:'row',style:'gap:6px'},h('input',{class:'in rd-pin grow',placeholder:'Pinpoint for Word, e.g. 45 or para 12','aria-label':'Pinpoint',value:x.pinpoint||'',oninput:e=>saveSoon(x,{pinpoint:e.target.value})}),
    ibtn('copy',copy,'Copy footnote with this pinpoint'),ibtn('trash',()=>confirmBox('Delete this highlight?','Its comment and pinpoint are deleted too. Footnotes already in Word keep their text.','Delete',async()=>{await del('highlight',x.id);if(R.sel===x.id)R.sel=null;redrawAll();refreshSidebar()}),'Delete highlight','red')),
   use.length>0&&h('div',{class:'row wrap',style:'gap:4px'},use.map(u=>h('span',{class:'tag p'},u))))};
 side.replaceChildren(h('div',{class:'rd-sidehead'},h('b',null,`Highlights and comments (${list.length})`),c.source&&h('span',{class:'small muted'},`${c.source.name} · ${sourceSize(c.source.size||0)}`)),
  list.length?h('div',{class:'stack t'},list.map(card)):h('div',{class:'muted small',style:'padding:12px;line-height:1.6'},
   h('p',null,'Select text on the page, then pick a colour to highlight it or Comment to add a note to it.'),h('p',null,'Each highlight can carry a pinpoint, such as 45 or para 12. In Word, those pinpoints appear when you click Pinpoint on this citation.'),
   h('p',null,'For scanned pages, use Area and drag a box. Use Note to leave a comment anywhere on a page.')))}
