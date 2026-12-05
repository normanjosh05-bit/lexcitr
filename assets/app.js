'use strict';
function requestRender(){const a=document.activeElement;if(a&&a.matches&&a.matches('#main input,#main textarea,#main select')){pendingRender=true;return}render()}
let pendingRender=false;document.addEventListener('focusout',()=>{setTimeout(()=>{if(pendingRender){const a=document.activeElement;if(!(a&&a.matches&&a.matches('#main input,#main textarea,#main select'))){pendingRender=false;render()}}},200)});
async function addOscola(){const st=await put('style',{name:'OSCOLA',description:'For legal citations'});for(const t of TEMPLATES.filter(t=>t.style==='OSCOLA'))await put('type',{name:t.name,citation_style_id:st.id,fields:stamp(t.fields)});G.style=st;render();toast('OSCOLA added with its source types')}
/* ---------- routing and generator state ---------- */
const blankForm=()=>({values:{},fmt:{},info:{},infoFmt:{},notes:'',multi:{},split:{},names:{},gear:{},bib:{values:{},fmt:{},info:{},infoFmt:{}},tab:'footnote',savedId:null,dirty:false});
const G={style:null,type:null,library:null,view:'create',editing:null,mode:null,form:blankForm(),sideOpen:false};
const cur=(k,o)=>o&&S[k].find(x=>x.id===o.id)||null;
function loadForm(c){const F=blankForm();if(c){F.values=clone(c.field_values||{});F.notes=c.notes||'';F.fmt=clone(c.custom_formatting||{});F.info=clone(c.additional_info||{});F.infoFmt=clone(c.additional_info_formatting||{});F.bib={values:clone(c.bibliography_field_values||{}),fmt:clone(c.bibliography_custom_formatting||{}),info:clone(c.bibliography_additional_info||{}),infoFmt:clone(c.bibliography_additional_info_formatting||{}),custom:bibCustom(c)};
  const t=typeOf(c);(t&&t.fields||[]).forEach(f=>{const v=F.values[f.name]||'';if(v.includes('|||'))F.multi[f.id]=true;else if(v.includes('|'))F.split[f.id]=true})}
 G.form=F}
const clone=o=>JSON.parse(JSON.stringify(o));
function selectType(t){G.type=t;G.editing=null;loadForm(null);rememberType(t);render()}
function editCitation(c){G.style=S.style.find(s=>s.id===c.citation_style_id)||null;G.type=typeOf(c)||null;G.library=S.library.find(l=>l.id===c.library_id)||{id:'uncategorized',name:'Uncategorised'};G.editing=c;G.view='create';loadForm(c);go('edit/'+c.id)}
/* ---------- render ---------- */
const statusBar=()=>[storeNote&&h('div',{class:'banner'},storeNote)];
/* dashboard */
function backupDialog(){modal('Back Up',(b,f,close)=>{b.append(h('p',{class:'muted'},'Save a copy of your styles, source types, citations, projects, highlights and comments, or restore from a saved copy. PDFs are not included in the copy.'));f.append(btn('Restore',()=>{close();importData()},'','import'),btn('Back up',()=>{close();exportData()},'pri','export'))},{width:440})}
/* backup */
function backupObj(){return{app:'LexCitr',exported:new Date().toISOString(),styles:S.style,source_types:S.type,citations:S.citation,libraries:S.library,pinpoints:S.pinpoint,documents:S.document,highlights:S.highlight}}
function exportData(){const a=h('a',{href:URL.createObjectURL(new Blob([JSON.stringify(backupObj(),null,2)],{type:'application/json'})),download:'lexcitr-backup.json'});document.body.append(a);a.click();a.remove();toast('Backup saved')}
function importData(){const inp=h('input',{type:'file',accept:'.json,application/json',onchange:async()=>{const file=inp.files[0];if(!file)return;try{const d=JSON.parse(await file.text());const m={style:d.styles||d.CitationStyle,type:d.source_types||d.SourceType,citation:d.citations||d.Citation,library:d.libraries||d.Library,pinpoint:d.pinpoints||d.Pinpoint,document:d.documents,highlight:d.highlights};let n=0;
   if(!Object.values(m).some(Array.isArray))throw 0;
   for(const k of KINDS)for(const x of (m[k]||[])){await put(k,clone(x));n++}
   toast(`Restored ${n} records`);render()}catch(e){toast('That file is not a LexCitr backup. Choose a .json file made by Back up.',1)}}});inp.click()}
/* generator shell */
const COLORS=['gray','red','orange','yellow','green','blue','indigo','purple','pink'];
const libStyle=c=>`background:var(--lib-${c});color:var(--lib-${c}-f);border-color:transparent`;
function libraryDialog(l){const v={name:l?l.name:'',description:l?l.description||'':'',color:l?l.color||'indigo':'indigo'};
 modal(l?'Edit Project':'Create Project',(b,f,close)=>{const ok=btn(l?'Update':'Create',()=>{put('library',{...(l||{}),...v,name:v.name.trim()}).then(x=>{toast(l?'Project updated':'Project created');if(!l)G.library=x;render();close()})},'pri','',{disabled:!v.name.trim()});
  b.append(field('Project Name',h('input',{class:'in',id:'lib-name',value:v.name,placeholder:'e.g., Dissertation, Research Paper',oninput:e=>{v.name=e.target.value;ok.disabled=!v.name.trim()}})),field('Description (optional)',h('textarea',{class:'in',id:'lib-desc',value:v.description,placeholder:'What is this project for?',oninput:e=>v.description=e.target.value})),
   field('Color',h('select',{class:'in',id:'lib-color',onchange:e=>v.color=e.target.value},COLORS.map(c=>h('option',{value:c,selected:c===v.color},c[0].toUpperCase()+c.slice(1))))));f.append(btn('Cancel',close),ok)})}
/* step 1 and 2 */
function styleDialog(old){const v={name:old?old.name:'',description:old?old.description||'':''};modal(old?'Edit Citation Style':'Create Citation Style',(b,f,close)=>{const ok=btn(old?'Update':'Create',()=>{put('style',{...(old||{}),name:v.name.trim(),description:v.description}).then(s=>{if(!old)G.style=s;toast(old?'Citation style updated':'Citation style created');close();render()})},'pri','',{disabled:!v.name.trim()});
 b.append(field('Style Name',h('input',{class:'in',id:'style-name',value:v.name,placeholder:'e.g., OSCOLA, APA, MLA',oninput:e=>{v.name=e.target.value;ok.disabled=!v.name.trim()}})),field('Description (optional)',h('input',{class:'in',id:'style-desc',value:v.description,placeholder:'e.g., For legal citations',oninput:e=>v.description=e.target.value})));f.append(btn('Cancel',close),ok)})}
/* source type editor */
function typeEditor(type,styleId){let name=type?type.name:'',fields=type?clone(type.fields||[]).sort(byOrder).map((f,i)=>({...f,order:i})):[];let dragId=null,popOpen=false;
 const existing=()=>{const out=[],seen=new Set();S.type.forEach(t=>{if(type&&t.id===type.id)return;(t.fields||[]).forEach(f=>{const k=[f.name,f.prefix,f.suffix,f.infix].join('|');if(!seen.has(k)){seen.add(k);out.push({...f,from:t.name})}})});return out};
 modal(type?'Edit Source Type':'Create Source Type',(b,foot,close,refresh)=>{
  const newF=(o={})=>fields.push({id:uid(),name:'New Field',prefix:'',infix:'',suffix:'',italic:false,bold:false,order:fields.length,...o});
  const chips=(f,key,vals)=>h('div',{class:'chips'},vals.map(v=>btn(v===' '?'␣':v===', '?',␣':v==='. '?'.␣':v,()=>{f[key]=(f[key]||'')+v;refresh()},'xs')),btn('Clear',()=>{f[key]='';refresh()},'xs red','',{disabled:!f[key]}));
  const fieldBox=(f,i)=>{const box=h('div',{class:'ftype',draggable:false,ondragover:e=>{if(dragId){e.preventDefault();box.classList.add('over')}},ondragleave:()=>box.classList.remove('over'),ondrop:e=>{e.preventDefault();const from=fields.findIndex(x=>x.id===dragId);if(from>=0&&from!==i){const[m]=fields.splice(from,1);fields.splice(i,0,m);fields.forEach((x,n)=>x.order=n)}dragId=null;refresh()}},
    h('div',{style:'padding:12px;display:flex;flex-direction:column;gap:8px'},
     h('div',{class:'row'},
      h('span',{class:'grip',title:'Drag to reorder',onmousedown:()=>box.draggable=true,ontouchstart:()=>{}},icon('grip')),
      h('input',{class:'in grow',style:'min-height:34px',value:f.name,'aria-label':'Field name',placeholder:'Field name',oninput:e=>f.name=e.target.value}),
      h('button',{type:'button',class:'tog s'+(f.italic?' on':''),title:'Italic',onclick:()=>{f.italic=!f.italic;refresh()}},h('i',null,'I')),
      h('button',{type:'button',class:'tog s'+(f.bold?' on':''),title:'Bold',onclick:()=>{f.bold=!f.bold;refresh()}},h('b',null,'B')),
      ibtn('up',()=>{if(i>0){[fields[i-1],fields[i]]=[fields[i],fields[i-1]];fields.forEach((x,n)=>x.order=n);refresh()}},'Move up'),
      ibtn('down',()=>{if(i<fields.length-1){[fields[i+1],fields[i]]=[fields[i],fields[i+1]];fields.forEach((x,n)=>x.order=n);refresh()}},'Move down'),
      ibtn('trash',()=>{fields=fields.filter(x=>x!==f);refresh()},'Remove field','red')),
     h('div',{class:'chips',style:'margin:0 0 0 32px'},['/','-','(',')','[',']'].map(c=>btn(c,()=>{f.name+=c;refresh()},'xs'))),
     h('div',{class:'fmtgrid',style:'border:0;padding:0'},
      h('div',null,h('label',{class:'l s'},'Before (prefix)'),h('input',{class:'in mono',value:f.prefix||'',placeholder:'Add text/space before',oninput:e=>f.prefix=e.target.value}),chips(f,'prefix',['(','[','"',' '])),
      h('div',null,h('label',{class:'l s'},'Middle (infix)'),h('input',{class:'in mono',value:f.infix||'',placeholder:'Text in middle',oninput:e=>f.infix=e.target.value}),chips(f,'infix',['/',' / ',' v ',' - '])),
      h('div',null,h('label',{class:'l s'},'After (suffix)'),h('input',{class:'in mono',value:f.suffix||'',placeholder:'Add text/space after',oninput:e=>f.suffix=e.target.value}),chips(f,'suffix',[' ',', ','. ',')',']'])))));
   box.addEventListener('dragstart',e=>{dragId=f.id;e.dataTransfer.effectAllowed='move';try{e.dataTransfer.setData('text/plain',f.id)}catch(x){}box.classList.add('drag')});box.addEventListener('dragend',()=>{dragId=null;box.draggable=false;box.classList.remove('drag')});return box};
  const ex=existing();
  if(!type)b.append(h('div',{class:'tmpl'},h('div',{class:'grow'},h('b',{style:'color:var(--accent-fg)'},'Start from a template'),h('div',{class:'small',style:'color:var(--accent-fg)'},'Use a pre-built source type as your starting point')),btn('Browse Templates',()=>templatePicker(t=>{name=t.name;fields=stamp(t.fields);refresh()}),'sm soft')));
  b.append(field('Source Type Name',h('input',{class:'in',id:'type-name',value:name,placeholder:'e.g., EU Regulation, Treaty, Book',oninput:e=>{name=e.target.value;save.disabled=!name.trim()}})),
   h('div',{class:'stack t'},h('div',{class:'row between wrap'},h('label',{class:'l',style:'margin:0'},'Citation Fields'),h('div',{class:'row wrap'},btn('Add Field',()=>{newF();refresh()},'sm','plus'),
     ex.length>0&&h('span',{class:'popwrap'},btn('Add Existing Field',()=>{popOpen=!popOpen;refresh()},'sm','plus'),popOpen&&h('div',{class:'pop'},ex.map(x=>h('button',{type:'button',onclick:()=>{newF({name:x.name,italic:!!x.italic,bold:!!x.bold});popOpen=false;refresh()}},h('div',{style:'font-weight:500'},x.name),h('div',{class:'small muted'},'from '+x.from))))))),
    fields.map(fieldBox),!fields.length&&h('div',{class:'empty'},h('p',null,'No fields yet'),btn('Add First Field',()=>{newF();refresh()},'sm','plus'))));
  const save=btn('Save Source Type',async()=>{const data={...(type||{}),name,citation_style_id:styleId,fields:fields.map((f,i)=>({...f,order:i}))};try{save.disabled=true;const t=await put('type',data);
    if(type)for(const c of S.citation.filter(c=>c.source_type_id===t.id))await put('citation',{...c,formatted_citation:format(t,c.field_values,c.custom_formatting,c.additional_info,c.additional_info_formatting,false),formatted_citation_html:format(t,c.field_values,c.custom_formatting,c.additional_info,c.additional_info_formatting,true)});
    toast('Source type saved and citations updated');close();render()}catch(e){save.disabled=false}},'pri','save',{disabled:!name.trim()});
  foot.append(btn('Cancel',close),save)},{width:760})}
function templatePicker(onPick){let q='';modal('Choose a Template',(b,f,close)=>{const list=h('div',{class:'stack t'});const draw=()=>{const m=TEMPLATES.filter(t=>t.name.toLowerCase().includes(q)||t.style.toLowerCase().includes(q));list.replaceChildren(...m.map(t=>h('button',{type:'button',class:'pick',onclick:()=>{onPick(t);close()}},h('div',{class:'row between'},h('b',null,t.name),h('span',{class:'tag'},t.style)),h('div',{class:'small muted'},t.fields.map(x=>x.name).join(' · ')))));if(!m.length)list.append(h('p',{class:'muted',style:'text-align:center;padding:24px'},'No templates match your search.'))};
 b.append(searchBox('Search templates...',v=>{q=v.toLowerCase();draw()}),list);draw()})}
function searchBox(ph,on){return h('div',{style:'position:relative'},h('span',{style:'position:absolute;left:10px;top:10px;color:var(--faint)'},icon('search')),h('input',{class:'in',style:'padding-left:34px',placeholder:ph,'aria-label':ph,oninput:e=>on(e.target.value)}))}
/* step 3 */
function citationForm(){const t=G.type,F=G.form,lib=G.library;
 const footText=()=>format(t,F.values,F.fmt,F.info,F.infoFmt,false),footHtml=()=>format(t,F.values,F.fmt,F.info,F.infoFmt,true);
 const bv=()=>Object.keys(F.bib.values).length?F.bib.values:F.values,bf=()=>Object.keys(F.bib.fmt).length?F.bib.fmt:F.fmt,bi=()=>Object.keys(F.bib.info).length?F.bib.info:F.info;
 const bibText=()=>format(t,bv(),bf(),bi(),F.bib.infoFmt,false,false),bibHtml=()=>format(t,bv(),bf(),bi(),F.bib.infoFmt,true,false);
 const FM=f=>({...f,...(F.fmt[f.id]||{})});
 const prevBox=h('div',{class:'preview cite'});const copyB=btn('Copy footnote',async()=>{const x=footText();if(await copyRich(`<p style="${FOOT}">${footHtml()}</p>`,x))toast('Citation copied to clipboard')},'sm','copy');
 const genB=btn('With pinpoint',()=>footnoteDialog(footText(),footHtml(),F.savedId||(G.editing&&G.editing.id)),'sm','file');
 const canSave=()=>!(G.editing||F.savedId)||F.dirty;
 const saveB=btn(G.editing||F.savedId?'Update citation':'Save citation',saveCitation,'pri w','save');
 const touch=()=>{F.dirty=true;updatePreview()};
 function updatePreview(){const x=footHtml();prevBox.replaceChildren(h('div',x?{html:x}:{class:'muted',style:'font-style:italic;font-family:var(--ui);font-size:14px',textContent:'Fill in the fields below to see your citation...'}));copyB.disabled=genB.disabled=!x;saveB.disabled=!canSave()}
 async function saveCitation(){const x=footText();if(!x){toast('Please fill in at least one field',1);return}if(!G.library)G.library={id:'uncategorized',name:'Uncategorised'};
  const id=(G.editing&&G.editing.id)||F.savedId,prev=id&&S.citation.find(c=>c.id===id)||{};
  const c=await put('citation',{...prev,id,source_type_id:t.id,citation_style_id:G.style.id,library_id:G.library.id==='uncategorized'?null:G.library.id,field_values:F.values,custom_formatting:F.fmt,additional_info:F.info,additional_info_formatting:F.infoFmt,formatted_citation:x,formatted_citation_html:footHtml(),bibliography_field_values:F.bib.values,bibliography_custom_formatting:F.bib.fmt,bibliography_additional_info:F.bib.info,bibliography_additional_info_formatting:F.bib.infoFmt,bibliography_customised:!!F.bib.custom,formatted_bibliography:bibText(),formatted_bibliography_html:bibHtml(),notes:F.notes});
  F.dirty=false;
  if(F.pendingFile){const f=F.pendingFile;F.pendingFile=null;await uploadSource(c,f)}
  if(id){toast('Citation updated');render();return}
  F.savedId=c.id;render();savedDialog(c)}
 function sourceBlock(){const sid=(G.editing&&G.editing.id)||F.savedId,c=sid&&S.citation.find(x=>x.id===sid),n=c?hlFor(c.id).length:0;
  const body=c&&c.source?h('div',{class:'row wrap',style:'gap:8px'},h('span',{class:'row grow',style:'gap:6px;min-width:0'},icon('clip'),h('span',{style:'overflow-wrap:anywhere'},c.source.name),h('span',{class:'small muted'},sourceSize(c.source.size||0)+(n?` · ${n} highlight${n===1?'':'s'}`:''))),btn('Open',()=>go('reader/'+c.id),'sm pri','eye'),btn('Replace',()=>attachFlow(c,()=>render()),'sm'),btn('Remove',()=>removeSource(c,()=>render()),'sm red'))
   :F.pendingFile?h('div',{class:'row wrap',style:'gap:8px'},h('span',{class:'row grow',style:'gap:6px'},icon('clip'),F.pendingFile.name,h('span',{class:'small muted'},'Uploads when you save')),btn('Remove',()=>{F.pendingFile=null;render()},'sm'))
   :h('div',{class:'row wrap',style:'gap:8px'},btn('Attach PDF',()=>c?attachFlow(c,()=>render()):pickPdf(f=>{F.pendingFile=f;F.dirty=true;render()}),'sm','clip'),h('span',{class:'small muted'},'Optional. Open it in LexCitr to highlight and comment.'));
  return body}
 /* field widgets */
 const fieldHost=h('div',{class:'stack t',style:'gap:16px'});
 const drawFields=()=>{fieldHost.replaceChildren(...(t.fields||[]).slice().sort(byOrder).filter(f=>!isExtra(f)).map(fieldWidget))};
 const togs=(f,withSplit)=>{const m=FM(f);return h('div',{class:'row',style:'gap:4px'},
   h('button',{type:'button',class:'tog'+(m.italic?' on':''),title:'Italic',onclick:()=>{setFmt(f,{italic:!m.italic})}},h('i',{style:'font-weight:600'},'I')),
   h('button',{type:'button',class:'tog'+(m.bold?' on':''),title:'Bold',onclick:()=>{setFmt(f,{bold:!m.bold})}},h('b',null,'B')),
   withSplit&&h('button',{type:'button',class:'tog'+(F.split[f.id]?' onp':''),title:'Split into two parts',onclick:()=>{F.split[f.id]=!F.split[f.id];drawFields()}},icon('split')),
   h('button',{type:'button',class:'tog',title:'Punctuation around this field',onclick:()=>{F.gear[f.id]=!F.gear[f.id];drawFields()}},icon('gear')))};
 const setFmt=(f,o)=>{F.fmt[f.id]={...(F.fmt[f.id]||{}),...o};touch();drawFields()};
 function fieldWidget(f){const val=F.values[f.name]||'',isName=/author|editor/i.test(f.name),multi=F.multi[f.id],split=F.split[f.id];
  const setV=v=>{F.values[f.name]=v;touch()};let ctl;
  if(multi){const parts=val.split('|||');ctl=h('div',{class:'stack t'},parts.map((p,i)=>{const w=p.split(' ');const upd=(k,v)=>{const q=(parts[i]||'').split(' ');const a=[q[0]||'',q[1]||'',q.slice(2).join(' ')||''];a[k]=v;parts[i]=a.join(' ').trim();setV(parts.join('|||'))};
     return h('div',{class:'row'},h('div',{class:'names grow'},['First name','Middle name/initial','Last name'].map((ph,k)=>h('input',{class:'in',placeholder:ph,'aria-label':ph,value:k<2?(w[k]||''):w.slice(2).join(' '),oninput:e=>upd(k,e.target.value)}))),parts.length>1&&ibtn('x',()=>{const n=parts.filter((_,x)=>x!==i);F.values[f.name]=n.join('|||');if(n.length===1)F.multi[f.id]=false;touch();drawFields()},'Remove author','red'))}),
    h('div',null,btn('Add Another Author',()=>{F.values[f.name]=val+'|||';touch();drawFields()},'sm','plus')),togs(f))}
  else if(isName){const w=val.split(' ');const np=F.names[f.id]||{first:w[0]||'',middle:w[1]||'',last:w.slice(2).join(' ')};F.names[f.id]=np;
    ctl=h('div',{class:'stack t'},h('div',{class:'names'},[['first','First name'],['middle','Middle name/initial'],['last','Last name']].map(([k,ph])=>h('input',{class:'in',placeholder:ph,'aria-label':ph,value:np[k],oninput:e=>{np[k]=e.target.value;setV(`${np.first} ${np.middle} ${np.last}`.trim())}}))),togs(f,true))}
  else if(split){const[a,b]=val.split('|');ctl=h('div',{class:'stack t'},h('div',{class:'row wrap'},h('input',{class:'in grow',style:'flex:1 1 180px',placeholder:'First part...',value:a||'',oninput:e=>{const r=(F.values[f.name]||'').split('|');setV(e.target.value+'|'+(r[1]||''))}}),h('span',{class:'muted',style:'font-family:monospace'},FM(f).infix||'|'),h('input',{class:'in grow',style:'flex:1 1 180px',placeholder:'Second part...',value:b||'',oninput:e=>{const r=(F.values[f.name]||'').split('|');setV((r[0]||'')+'|'+e.target.value)}})),togs(f,true))}
  else ctl=h('div',{class:'stack t'},h('input',{class:'in',placeholder:`Enter ${f.name.toLowerCase()}...`,value:val,'aria-label':f.name,oninput:e=>setV(e.target.value)}),togs(f,true));
  const m=FM(f);
  return h('div',{class:'field'},h('div',{class:'row between wrap'},h('label',{class:'l',style:'margin:0'},f.name),isName&&!multi&&!split&&btn('Add Multiple Authors',()=>{F.multi[f.id]=true;F.values[f.name]=val+'|||';delete F.names[f.id];touch();drawFields()},'ghost sm','plus')),ctl,
   h('div',{class:'chips',style:'margin:0'},['/','-','(',')','[',']'].map(c=>btn(c,()=>{F.values[f.name]=(F.values[f.name]||'')+c;delete F.names[f.id];touch();drawFields()},'xs'))),
   F.gear[f.id]&&h('div',{class:'fmtgrid'},[['prefix','Before (prefix)',['(','[','"',' '],'before'],['infix','Middle (infix)',['/',' / ',' v ',' - '],'in middle'],['suffix','After (suffix)',[' ',', ','. ',')',']'],'after']].map(([k,lab,q,ph])=>h('div',null,h('label',{class:'l s'},lab),h('input',{class:'in mono',placeholder:'Text '+ph,value:m[k]||'',oninput:e=>{F.fmt[f.id]={...(F.fmt[f.id]||{}),[k]:e.target.value};touch()}}),h('div',{class:'chips'},q.map(c=>btn(c===' '?'␣':c===', '?',␣':c==='. '?'.␣':c,()=>setFmt(f,{[k]:(m[k]||'')+c}),'xs')),btn('Clear',()=>setFmt(f,{[k]:''}),'xs red','',{disabled:!m[k]}))))))}
 const isBook=(t.name||'').toLowerCase().includes('book');
 function infoBlock(){const SUF={translator:['tr','trans','translator'],editor:['ed','editor','eds'],edition:['edn','ed','1st edn','2nd edn','3rd edn'],year:['2024','2023','2022']},LAB={translator:'Translator',editor:'Editor',other:'Other Descriptive Information',edition:'Edition',publisher:'Publisher',year:'Year'};
  const host=h('div',{class:'stack t'});const draw=()=>{host.replaceChildren(...INFO.filter(k=>!(k==='editor'&&t.name.toLowerCase().includes('edited'))).map(k=>{const fm=F.infoFmt[k]||{};const ctl=h('input',{class:'in',placeholder:`Enter ${LAB[k].toLowerCase()}...`,value:F.info[k]||'','aria-label':LAB[k],oninput:e=>{F.info[k]=e.target.value;touch()}});
    return h('div',null,h('label',{class:'l s'},LAB[k]),h('div',{class:'row'},h('div',{class:'grow'},ctl),h('button',{type:'button',class:'tog'+(fm.italic?' on':''),title:'Italic',onclick:()=>{F.infoFmt[k]={...fm,italic:!fm.italic};touch();draw()}},h('i',null,'I')),h('button',{type:'button',class:'tog'+(fm.bold?' on':''),title:'Bold',onclick:()=>{F.infoFmt[k]={...fm,bold:!fm.bold};touch();draw()}},h('b',null,'B'))),
     h('div',{class:'chips'},[' ','(',')','[',']',',','.'].map(c=>btn(c===' '?'␣':c,()=>{F.info[k]=(F.info[k]||'')+c;touch();draw()},'xs')),(SUF[k]||[]).map(c=>btn(c,()=>{F.info[k]=(F.info[k]?F.info[k]+' ':'')+c;touch();draw()},'xs'))))}))};draw();
  return h('div',{style:'margin-top:24px;padding-top:24px;border-top:1px solid var(--line)'},h('label',{class:'l'},'Additional Information'),host)}
 drawFields();updatePreview();
 const doi=()=>importDialog(t,r=>{Object.assign(F.values,r.values);Object.assign(F.info,r.info);Object.keys(r.values).forEach(k=>{const f=t.fields.find(x=>x.name===k);if(f&&r.values[k].includes('|||'))F.multi[f.id]=true});F.names={};F.dirty=true;render()});
 const details=h('div',{class:'card pad stack'},h('div',{class:'row between wrap'},h('h2',{class:'h2'},'Details'),btn('Fill in from a DOI',doi,'sm ghost','import')),fieldHost,isBook&&infoBlock(),h('div',{style:'padding-top:16px;border-top:1px solid var(--line)'},h('label',{class:'l',for:'cit-notes'},'Notes (optional)'),h('textarea',{class:'in',id:'cit-notes',value:F.notes,placeholder:'Anything you want to remember about this source',oninput:e=>{F.notes=e.target.value;touch()}})));
 const tabs=h('div',{class:'seg',role:'tablist','aria-label':'Preview'},[['footnote','Footnote'],['bibliography','Bibliography']].map(([k,l])=>h('button',{type:'button',role:'tab','aria-selected':F.tab===k?'true':'false',class:F.tab===k?'on':'',onclick:()=>{F.tab=k;render()}},l)));
 const libSel=h('select',{class:'in',id:'cit-lib','aria-label':'Save to project',onchange:e=>{const v=e.target.value;G.library=v==='uncategorized'?{id:v,name:'Uncategorised',color:'gray'}:S.library.find(l=>l.id===v)||null;F.dirty=true;saveB.disabled=!canSave()}},h('option',{value:'uncategorized',selected:!lib||lib.id==='uncategorized'},'Uncategorised'),S.library.map(l=>h('option',{value:l.id,selected:lib&&lib.id===l.id},l.name)));
 const sc=h('div',{class:'card pad stack t'},h('label',{class:'l',style:'margin:0'},'Source PDF'),sourceBlock());
 return h('div',{class:'nc'},
  h('div',{class:'nc-main stack'},F.tab==='footnote'?details:bibTab(t,F,bibHtml,bibText,()=>{F.dirty=true;F.bib.custom=true;saveB.disabled=!canSave()}),sc),
  h('aside',{class:'nc-side'},h('div',{class:'card pad stack t nc-prev'},h('div',{class:'row between'},h('span',{class:'eyebrow'},'Preview'),tabs),prevBox,h('div',{class:'row wrap',style:'gap:6px'},copyB,genB)),
   h('div',{class:'card pad stack t'},field('Save to project',libSel),saveB)))}
function bibTab(t,F,bibHtml,bibText,onDirty){const B=F.bib;
 if(!Object.keys(B.values).length)B.values=clone(F.values);if(!Object.keys(B.fmt).length)B.fmt=clone(F.fmt);if(!Object.keys(B.info).length)B.info=clone(F.info);
 const prev=h('div',{class:'preview cite',style:'font-size:14px'}),copy=btn('Copy',async()=>{if(await copyRich(`<p style="font-family: 'Times New Roman', Times, serif; font-size: 10pt; line-height: 1.5;">${bibHtml()}</p>`,bibText()))toast('Bibliography entry copied with formatting')},'ghost sm','copy');
 const up=()=>{const x=bibHtml();prev.replaceChildren(h('div',x?{html:x}:{class:'muted',style:'font-style:italic;font-family:var(--ui)',textContent:'Fill in fields to see the bibliography entry…'}));copy.disabled=!x};
 const FM=f=>({...f,...(B.fmt[f.id]||{})});const set=(f,o)=>{B.fmt[f.id]={...(B.fmt[f.id]||{}),...o};onDirty();up()};
 const surname=v=>{if(!v||!v.trim())return v;const a=v.trim().split(/\s+/);if(a.length===1)return a[0];const l=a[a.length-1];return`${l}, ${a.slice(0,-1).map(s=>s[0].toUpperCase()).join(' ')}`};
 const host=h('div',{class:'stack',style:'gap:14px'});const draw=()=>{host.replaceChildren(...(t.fields||[]).filter(f=>!isExtra(f)).sort(byOrder).map(f=>{const m=FM(f),isN=/author|editor/i.test(f.name),raw=B.values[f.name]||'',multi=raw.includes('|||'),shown=multi?raw.split('|||').filter(x=>x.trim()).join(' | '):raw;
   return h('div',null,h('div',{class:'row between wrap'},h('label',{class:'l s',style:'margin:0'},f.name),h('div',{class:'row',style:'gap:4px'},isN&&btn('Surname, I',()=>{B.values[f.name]=raw.includes('|||')?raw.split('|||').map(x=>surname(x.trim())).join('|||'):surname(raw);onDirty();up();draw()},'xs softp','',{title:'Convert to Surname, Initials format'}),h('button',{type:'button',class:'tog s'+(m.italic?' onp':''),title:'Italic',onclick:()=>{set(f,{italic:!m.italic});draw()}},h('i',null,'I')),h('button',{type:'button',class:'tog s'+(m.bold?' onp':''),title:'Bold',onclick:()=>{set(f,{bold:!m.bold});draw()}},h('b',null,'B')))),
    h('div',{class:'row',style:'margin-top:4px'},h('input',{class:'in grow',style:`min-height:34px;${m.italic?'font-style:italic;':''}${m.bold?'font-weight:700;':''}`,value:shown,placeholder:`Enter ${f.name.toLowerCase()}…`,'aria-label':f.name,oninput:e=>{B.values[f.name]=(B.values[f.name]||'').includes('|||')?e.target.value.split(' | ').join('|||'):e.target.value;onDirty();up()}}),h('input',{class:'in',style:'width:56px;min-height:34px;font-size:12px;text-align:center',title:'Prefix',placeholder:'pre',value:m.prefix||'',oninput:e=>set(f,{prefix:e.target.value})}),h('input',{class:'in',style:'width:56px;min-height:34px;font-size:12px;text-align:center',title:'Suffix',placeholder:'suf',value:m.suffix||'',oninput:e=>set(f,{suffix:e.target.value})})))}))};
 const infoHost=h('div',{class:'stack t'});const drawI=()=>{infoHost.replaceChildren(...INFO.map(k=>{const fm=B.infoFmt[k]||{};return h('div',null,h('label',{class:'l s',style:'text-transform:capitalize'},k),h('div',{class:'row'},h('input',{class:'in grow',style:'min-height:34px',value:B.info[k]||'',placeholder:`Enter ${k}…`,'aria-label':k,oninput:e=>{B.info[k]=e.target.value;onDirty();up()}}),h('button',{type:'button',class:'tog s'+(fm.italic?' onp':''),title:'Italic',onclick:()=>{B.infoFmt[k]={...fm,italic:!fm.italic};onDirty();up();drawI()}},h('i',null,'I')),h('button',{type:'button',class:'tog s'+(fm.bold?' onp':''),title:'Bold',onclick:()=>{B.infoFmt[k]={...fm,bold:!fm.bold};onDirty();up();drawI()}},h('b',null,'B'))))}))};
 draw();drawI();up();
 return h('div',{class:'stack'},h('div',{class:'note'},'Customize field values and formatting specifically for the bibliography entry. Changes here do not affect the footnote citation.'),
  h('div',{class:'card prevcard p'},h('div',{class:'row between'},h('span',{class:'row muted',style:'font-weight:500;font-size:13px'},icon('eye'),'Bibliography Preview'),copy),prev),
  h('div',{class:'card pad stack'},h('div',{class:'row between wrap'},h('h3',{style:'font-size:14px;font-weight:600'},'Bibliography Fields'),btn('Reset to Footnote Values',()=>{B.values=clone(F.values);B.fmt=clone(F.fmt);B.info=clone(F.info);B.infoFmt={};onDirty();B.custom=false;render();toast('Reset to footnote values')},'xs softp')),host),
  t.name.toLowerCase().includes('book')&&h('div',{class:'card pad stack t'},h('h3',{style:'font-size:14px;font-weight:600'},'Additional Information'),infoHost))}
function savedDialog(c){const dest=G.library&&G.library.id!=='uncategorized'?{r:'project/'+G.library.id,n:G.library.name}:{r:'uncategorized',n:'Uncategorised'};modal('Citation saved',(b,f,close)=>{b.append(h('div',{class:'stack t'},btn('Copy footnote',async()=>{if(await copyRich(`<p style="${FOOT}">${citeHtml(c)}</p>`,c.formatted_citation))toast('Footnote copied');close()},'pri w','copy'),btn(`Go to ${dest.n}`,()=>{close();go(dest.r)},'w','lib'),btn('Another citation',()=>{close();newCitation(G.type)},'w','plus')))},{width:420})}
function footnoteDialog(text,html,citationId){let pin='';modal('Footnote with pinpoint',(b,f,close)=>{const go2=async()=>{const w=withPin(html,text,pin),t=w.text,x=w.html;
   if(await copyRich(`<p style="${FOOT}">${x}</p>`,t)){if(citationId)await put('pinpoint',{citation_id:citationId,pinpoint:pin.trim(),formatted_footnote:t,formatted_footnote_html:x});toast('Footnote copied with formatting');close()}};
  b.append(h('div',null,h('label',{class:'l'},'Pinpoint (optional)'),h('input',{class:'in',id:'fn-pin',placeholder:'e.g. para 12, art 3, p 45',oninput:e=>pin=e.target.value,onkeydown:e=>{if(e.key==='Enter')go2()}}),h('p',{class:'small muted',style:'margin-top:6px'},'If provided, the full stop will be replaced with ", pinpoint."')),btn('Generate Footnote',go2,'pri w','file'))},{width:440,titleIcon:'file'})}
function importDialog(type,onDone){let doi='',busy=false,err='';modal('Import from DOI',(b,f,close,refresh)=>{
 const run=async()=>{if(!doi.trim())return;busy=true;err='';refresh();try{const r=await crossrefLookup(doi,type);if(!Object.keys(r.values).length&&!Object.keys(r.info).length)throw 0;onDone(r);close();toast('Fields filled. Check them against your source.')}catch(e){err='No record was found for that DOI. Check it, or fill in the fields by hand.';busy=false;refresh()}};
 b.append(h('p',{class:'muted'},'Fetches the details from Crossref. This covers journal articles and many books, but not cases or legislation.'),h('div',null,h('label',{class:'l',for:'imp-doi'},'DOI'),h('input',{class:'in',id:'imp-doi',value:doi,placeholder:'10.1093/... or https://doi.org/10.1093/...',oninput:e=>{doi=e.target.value;go2.disabled=busy||!doi.trim()},onkeydown:e=>{if(e.key==='Enter')run()}})),err&&h('div',{class:'err'},err));
 const go2=btn(busy?'Fetching…':'Import',run,'pri','import',{disabled:busy||!doi.trim()});f.append(btn('Cancel',close,'','',{disabled:busy}),go2)},{titleIcon:'import'})}
/* library */
function pickFootnote(all){let sel=null,pin='',q='';modal('Copy as Footnote',(b,f,close,refresh)=>{
 const out=()=>sel?withPin(citeHtml(sel),sel.formatted_citation||'',pin):{html:'',text:''};
 const list=h('div',{class:'scroll'});const prev=h('div',{class:'cite',style:'background:var(--surface2);border:1px solid var(--line);border-radius:8px;padding:14px'});
 const draw=()=>{const m=all.filter(c=>!q||(c.formatted_citation||'').toLowerCase().includes(q)||typeName(c.source_type_id).toLowerCase().includes(q));list.replaceChildren(...(m.length?m.map(c=>h('button',{type:'button',class:'pick'+(sel&&sel.id===c.id?' on':''),onclick:()=>{sel=c;pin='';refresh()}},h('span',{class:'small',style:'display:block;color:var(--accent-fg);font-weight:500'},typeName(c.source_type_id)),h('span',{html:citeHtml(c)}))):[h('p',{class:'muted',style:'text-align:center;padding:16px'},'No citations match your search.')]))};
 b.append(field('Select Citation',h('div',{class:'stack t'},searchBox('Search citations...',v=>{q=v.toLowerCase();draw()}),list)));draw();
 if(sel){prev.innerHTML=out().html;b.append(h('div',null,h('label',{class:'l'},'Pinpoint ',h('span',{class:'muted',style:'font-weight:400'},'(optional)')),h('input',{class:'in',id:'pick-pin',value:pin,placeholder:'e.g. para 12, art 5, s 3(1)',oninput:e=>{pin=e.target.value;prev.innerHTML=out().html}})),field('Preview',prev))}
 const cp=btn('Copy Footnote',async()=>{const x=out();if(await copyRich(`<p style="${FOOT}">${x.html}</p>`,x.text)){await put('pinpoint',{citation_id:sel.id,pinpoint:pin.trim(),formatted_footnote:x.text,formatted_footnote_html:x.html});toast('Footnote copied')}},'pri','copy',{disabled:!sel});
 f.append(btn('Cancel',close),cp)},{width:680})}
function savedFootnotes(c){modal('Saved Footnotes',(b,f,close,refresh)=>{const list=S.pinpoint.filter(p=>p.citation_id===c.id);b.append(h('div',{class:'cite',style:'background:var(--surface2);border:1px solid var(--line);border-radius:8px;padding:12px',html:citeHtml(c)}));
 if(!list.length)b.append(h('p',{class:'muted',style:'text-align:center;padding:20px'},'No footnotes saved for this citation yet.'));
 list.forEach(p=>b.append(h('div',{class:'row',style:'align-items:flex-start;border:1px solid var(--line);border-radius:8px;padding:12px'},h('div',{class:'grow'},p.pinpoint&&h('span',{class:'small',style:'display:block;color:var(--accent-fg);font-weight:500'},'Pinpoint: '+p.pinpoint),h('p',{class:'cite',html:p.formatted_footnote_html||esc(p.formatted_footnote)}),h('p',{class:'small',style:'color:var(--faint)'},dateStr(p.created_date))),ibtn('copy',async()=>{if(await copyRich(`<p style="${FOOT}">${p.formatted_footnote_html||esc(p.formatted_footnote)}</p>`,p.formatted_footnote))toast('Footnote copied')},'Copy footnote'),ibtn('trash',()=>{del('pinpoint',p.id).then(()=>{toast('Footnote deleted');refresh()})},'Delete footnote','red'))));
 f.append(btn('Close',close))},{width:680,titleIcon:'file'})}
function bibliographyDialog(all){let sel=[],q='';modal('Generate Bibliography',(b,f,close)=>{const count=h('div',{class:'muted'}),tog=btn('',()=>{sel=sel.length===all.length?[]:all.map(c=>c.id);draw()},'sm'),list=h('div',{class:'stack t',style:'max-height:350px;overflow-y:auto'});
 const gen=btn('Generate Bibliography',async()=>{if(!sel.length){toast('Please select at least one citation',1);return}const r=buildBibliography(all.filter(c=>sel.includes(c.id)));if(await copyRich(r.html,r.text)){toast('Bibliography copied with formatting');close()}},'pri','check');
 const draw=()=>{count.textContent=`${sel.length} of ${all.length} citations selected`;tog.textContent=sel.length===all.length?'Deselect All':'Select All';gen.disabled=!sel.length;
  const m=all.filter(c=>!q||(c.formatted_citation||'').toLowerCase().includes(q)||typeName(c.source_type_id).toLowerCase().includes(q)),groups={};m.forEach(c=>{const n=typeName(c.source_type_id);(groups[n]=groups[n]||[]).push(c)});
  list.replaceChildren(...(m.length?Object.entries(groups).map(([n,a])=>h('div',{class:'stack t'},h('h3',{class:'grouph'},n),a.map(c=>h('label',{class:'row',style:'align-items:flex-start;border:1px solid var(--line);border-radius:8px;padding:12px;cursor:pointer'},h('input',{type:'checkbox',checked:sel.includes(c.id),style:'margin-top:3px',onchange:()=>{sel=sel.includes(c.id)?sel.filter(x=>x!==c.id):[...sel,c.id];draw()}}),h('span',{class:'grow'},c.formatted_citation))))):[h('p',{class:'muted',style:'text-align:center;padding:24px'},'No citations match your search.')]))};
 b.append(searchBox('Search citations...',v=>{q=v.toLowerCase();draw()}),h('div',{class:'row between wrap',style:'border-bottom:1px solid var(--line);padding-bottom:12px'},count,tog),list);draw();f.append(btn('Cancel',close,'','x'),gen)},{width:860,titleIcon:'file'})}
/* ---------- routing: the library is home; everything else is one click away in the sidebar ---------- */
const LEGACY={'':'all',dashboard:'all','all-citations':'all',generator:'new','new-project':'all'};
const normRoute=r=>LEGACY[r]!=null?LEGACY[r]:r;
let route=normRoute((location.hash||'').slice(1)),lastRendered=null;
window.addEventListener('hashchange',()=>{const r=normRoute(location.hash.slice(1));if(r!==route){route=r;G.sideOpen=false;render()}});
function go(r,opts){if(opts)Object.assign(G,opts);route=r;G.sideOpen=false;try{if(location.hash.slice(1)!==r)location.hash=r}catch(e){}render()}
Object.assign(G,{q:'',filter:{type:'',pdf:false,uncited:false},pinFor:null,pinText:'',lastLib:null});
const isLibRoute=r=>r==='all'||r==='uncategorized'||r.startsWith('project/');
function rememberStyle(s){try{localStorage.setItem('lexcitrStyle',s.id)}catch(e){}}
function rememberedStyle(){let id=null;try{id=localStorage.getItem('lexcitrStyle')}catch(e){}return S.style.find(s=>s.id===id)||S.style.find(s=>/oscola/i.test(s.name))||S.style[0]||null}
function recentTypeIds(){try{return JSON.parse(localStorage.getItem('lexcitrRecentTypes')||'[]')}catch(e){return[]}}
function rememberType(t){const a=[t.id,...recentTypeIds().filter(x=>x!==t.id)].slice(0,8);try{localStorage.setItem('lexcitrRecentTypes',JSON.stringify(a))}catch(e){}}
function defaultLib(){const id=G.lastLib;const l=id&&id!=='uncategorized'&&S.library.find(x=>x.id===id);return l||{id:'uncategorized',name:'Uncategorised'}}
function newCitation(type){Object.assign(G,{editing:null,view:'create',type:type||null,style:rememberedStyle(),library:defaultLib()});if(type){const s=S.style.find(s=>s.id===type.citation_style_id);if(s)G.style=s}loadForm(null);go('new')}

function render(){
 if(route.startsWith('reader/')){const t=readerTarget(),a=document.getElementById('app');if(R.root&&R.cid===t.cid&&a.contains(R.root)){redrawAll();refreshSidebar();if(t.hid&&t.hid!==R.lastHid)jumpTo(t.hid);R.lastHid=t.hid;return}R.lastHid=t.hid;a.replaceChildren(readerPage());lastRendered=route;return}
 if(R.root)teardown();
 G.style=cur('style',G.style)||(storeMode==='loading'?G.style:null);G.type=cur('type',G.type)||(storeMode==='loading'?G.type:null);if(G.library&&G.library.id!=='uncategorized')G.library=cur('library',G.library);
 const old=document.getElementById('main'),top=old&&lastRendered===route?old.scrollTop:0,a=document.getElementById('app');
 const ae=document.activeElement,searching=ae&&ae.id==='app-search',caret=searching?ae.selectionStart:0;
 const[view,active]=pageFor(route);a.replaceChildren(shell(view,active));
 const nw=document.getElementById('main');if(nw){if(top)nw.scrollTop=top;if(lastRendered!==route)nw.classList.add('enter')}
 if(searching){const s=document.getElementById('app-search');if(s){s.focus();try{s.setSelectionRange(caret,caret)}catch(e){}}}
 lastRendered=route}
function pageFor(r){
 if(storeMode==='loading'&&!S.citation.length)return[h('p',{class:'muted',style:'padding:40px 0'},'Loading your citations…'),''];
 if(r==='all')return[libraryPage(null),'all'];
 if(r==='uncategorized')return[libraryPage('uncategorized'),'uncategorized'];
 if(r.startsWith('project/')){const id=r.slice(8);return[libraryPage(id),'p:'+id]}
 if(r==='sources'||r.startsWith('sources/'))return[sourcesPage(decodeURIComponent(r.split('/')[1]||'')),'sources'];
 if(r.startsWith('edit/')){const id=r.slice(5);if(!G.editing||G.editing.id!==id){const c=S.citation.find(x=>x.id===id);if(c){G.style=S.style.find(s=>s.id===c.citation_style_id)||null;G.type=typeOf(c)||null;G.library=S.library.find(l=>l.id===c.library_id)||{id:'uncategorized',name:'Uncategorised'};G.editing=c;loadForm(c)}else return[h('div',{class:'empty'},h('p',null,'This citation no longer exists.'),btn('All citations',()=>go('all'))),'']}return[newCitationPage(),'']}
 if(r==='new'){if(!G.style)G.style=rememberedStyle();if(!G.library)G.library=defaultLib();if(G.editing){G.editing=null;loadForm(null)}return[newCitationPage(),'']}
 if(r==='citation-styles')return[stylesPage(),'styles'];
 if(r==='source-types')return[typesPage(),'types'];
 return[libraryPage(null),'all']}

/* ---------- shell: header, sidebar, main ---------- */
function accountMenu(){const w=h('span',{class:'popwrap'});const who=(currentUser&&currentUser.email)||'';
 const b=h('button',{type:'button',class:'avatar','aria-label':'Account','aria-haspopup':'menu',onclick:()=>{const open=w.querySelector('.pop');if(open){open.remove();return}w.append(h('div',{class:'pop',role:'menu'},h('div',{class:'small muted',style:'padding:8px 10px;overflow-wrap:anywhere'},who),h('button',{type:'button',role:'menuitem',onclick:changePassword},'Change password'),h('button',{type:'button',role:'menuitem',onclick:backupDialog},'Back up or restore'),h('button',{type:'button',role:'menuitem',onclick:signOut},'Log out')))}},(who[0]||'?').toUpperCase());
 w.append(b);return w}
function shell(view,active){
 const search=h('input',{id:'app-search',type:'search',placeholder:`Search ${S.citation.length} citations, highlights and comments`,'aria-label':'Search citations, highlights and comments',value:G.q,
  oninput:e=>{G.q=e.target.value;if(isLibRoute(route)&&G.refreshList)G.refreshList();else go('all')},onkeydown:e=>{if(e.key==='Escape'&&G.q){G.q='';e.target.value='';if(G.refreshList)G.refreshList()}}});
 const head=h('header',{class:'apphead'},
  h('div',{class:'apphead-brand'},h('button',{type:'button',class:'btn icon ghost menu-tog','aria-label':G.sideOpen?'Close menu':'Open menu',onclick:()=>{G.sideOpen=!G.sideOpen;render()}},icon(G.sideOpen?'x':'menu')),h('a',{href:'#all',class:'brandlink',html:logoSvg(132,true)})),
  h('label',{class:'appsearch'},icon('search'),search,h('kbd',null,/Mac/.test(navigator.platform||'')?'⌘K':'Ctrl K')),
  h('div',{class:'apphead-acts'},btn('New citation',()=>newCitation(),'pri','plus'),accountMenu()));
 return h('div',{class:'app'+(G.sideOpen?' side-open':'')},head,h('div',{class:'appbody'},sidebar(active),G.sideOpen&&h('div',{class:'scrim',onclick:()=>{G.sideOpen=false;render()}}),h('main',{class:'appmain',id:'main'},h('div',{class:'appinner'},statusBar(),view))))}
function sidebar(active){
 const n=id=>S.citation.filter(c=>id==='uncategorized'?!c.library_id:c.library_id===id).length;
 const it=(key,ic,label,count,href,extra)=>h('a',{href:'#'+href,class:'navit'+(active===key?' on':''),'aria-current':active===key?'page':null},icon(ic),h('span',{class:'grow navlabel'},label),count!=null&&h('span',{class:'navc'},String(count)),extra);
 const acts=l=>h('span',{class:'navacts'},ibtn('edit',e=>{e.preventDefault();e.stopPropagation();libraryDialog(l)},'Edit '+l.name),ibtn('trash',e=>{e.preventDefault();e.stopPropagation();confirmBox('Delete project?',`"${l.name}" will be deleted. Its citations stay and move to Uncategorised.`,'Delete project',async()=>{for(const c of S.citation.filter(c=>c.library_id===l.id))await put('citation',{...c,library_id:null});await del('library',l.id);toast('Project deleted');if(route==='project/'+l.id)go('all');else render()})},'Delete '+l.name,'red'));
 return h('nav',{class:'appside','aria-label':'Library'},
  h('div',{class:'navgrp'},it('all','lib','All citations',S.citation.length,'all'),it('sources','file','Sources',S.citation.filter(c=>c.source).length,'sources')),
  h('div',{class:'navgrp'},h('div',{class:'navh'},h('span',null,'Projects'),h('button',{type:'button',class:'navadd','aria-label':'New project',title:'New project',onclick:()=>libraryDialog()},icon('plus'))),
   S.library.map(l=>it('p:'+l.id,'folder',l.name,n(l.id),'project/'+l.id,acts(l))),it('uncategorized','folder','Uncategorised',n('uncategorized'),'uncategorized')),
  h('div',{class:'navgrp navbottom'},h('div',{class:'navh'},h('span',null,'Settings')),it('styles','book','Citation styles',S.style.length,'citation-styles'),it('types','gear','Source types',S.type.length,'source-types'),
   h('button',{type:'button',class:'navit',onclick:backupDialog},icon('save'),h('span',{class:'grow navlabel'},'Back up'))))}
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){const s=document.getElementById('app-search');if(s){e.preventDefault();s.focus();s.select()}}});

/* ---------- library ---------- */
const docsFor=c=>S.document.filter(d=>(d.citations||{})[c.id]);
function hlMatch(c,q){if(!q)return null;const x=hlFor(c.id).find(m=>(m.text||'').toLowerCase().includes(q)||(m.comment||'').toLowerCase().includes(q));return x||null}
function copyCitation(c,pin,hid){const x=withPin(citeHtml(c),c.formatted_citation||'',pin||'');return copyRich(`<p style="${FOOT}">${x.html}</p>`,x.text).then(ok=>{if(!ok)return false;toast('Footnote copied');put('pinpoint',{citation_id:c.id,pinpoint:(pin||'').trim(),highlight_id:hid||null,formatted_footnote:x.text,formatted_footnote_html:x.html}).catch(()=>{});return true})}
function moreMenu(c,after){const w=h('span',{class:'popwrap'});
 const item=(label,on,cls)=>h('button',{type:'button',role:'menuitem',class:cls||'',onclick:()=>{const p=w.querySelector('.pop');if(p)p.remove();on()}},label);
 w.append(ibtn('more',()=>{const open=w.querySelector('.pop');if(open){open.remove();return}
  const others=S.library.filter(l=>l.id!==c.library_id);
  w.append(h('div',{class:'pop',role:'menu'},item('Edit citation',()=>editCitation(c)),item('Saved footnotes',()=>savedFootnotes(c)),c.source&&item('Replace PDF',()=>attachFlow(c,after)),
   (others.length||c.library_id)&&h('div',{class:'pophead'},'Move to project'),others.map(l=>item(l.name,async()=>{await put('citation',{...c,library_id:l.id});toast(`Moved to ${l.name}`);after()})),c.library_id&&item('Uncategorised',async()=>{await put('citation',{...c,library_id:null});toast('Moved to Uncategorised');after()}),
   h('div',{class:'popsep'}),item('Delete citation',()=>confirmBox('Delete citation?',docsFor(c).length?'This citation is used in Word. Those footnotes stay in your documents but no longer update.':'This citation will be deleted.','Delete',()=>deleteCitationEverywhere(c).then(()=>{toast('Citation deleted');after()})),'red')))},'More actions for this citation'));
 return w}
function citRow(c,showProject,refresh){const q=(G.q||'').toLowerCase(),nh=hlFor(c.id).length,uses=docsFor(c),open=G.pinFor===c.id,hit=hlMatch(c,q);
 const meta=[];
 if(c.source)meta.push(h('button',{type:'button',class:'metalink',onclick:()=>go('reader/'+c.id)},icon('clip'),`PDF · ${nh} highlight${nh===1?'':'s'}`));
 uses.forEach(d=>meta.push(h('span',{class:'metatag'},icon('file'),`${d.name}: fn ${d.citations[c.id].join(', ')}`,h('button',{type:'button',class:'chipx',title:`Stop showing ${d.name}`,'aria-label':`Stop showing ${d.name}`,onclick:()=>confirmBox('Stop showing this document?',`LexCitr will forget the footnote record for "${d.name}". The Word document does not change, and the record returns when you open it in Word.`,'Stop showing',()=>del('document',d.id).then(()=>{toast('Document removed');refresh()}))},'×'))));
 const pins=pinsFor(c.id);
 const pinUi=open&&h('div',{class:'pinbox stack t'},pins.length>0&&h('div',{class:'tp-pins'},h('span',{class:'small muted'},'From your highlights'),pins.map(x=>h('button',{type:'button',class:'tp-pinchip',title:x.text||x.comment||'',onclick:async()=>{if(await copyCitation(c,x.pinpoint.trim(),x.id)){G.pinFor=null;refresh()}}},h('span',{class:'dot',style:`background:${HL_COLORS[x.color]||HL_COLORS.yellow}`}),h('b',null,x.pinpoint.trim()),h('span',{class:'snip'},hlTitle(x))))),
  h('div',{class:'row wrap'},h('input',{class:'in grow',style:'flex:1 1 200px',id:'site-pin-'+c.id,placeholder:'e.g. para 12, art 5, s 3(1)','aria-label':'Pinpoint',value:G.pinText,oninput:e=>G.pinText=e.target.value,onkeydown:async e=>{if(e.key==='Enter'&&await copyCitation(c,G.pinText)){G.pinFor=null;refresh()}if(e.key==='Escape'){G.pinFor=null;refresh()}}}),btn('Copy footnote',async()=>{if(await copyCitation(c,G.pinText)){G.pinFor=null;refresh()}},'pri sm','copy'),btn('Cancel',()=>{G.pinFor=null;refresh()},'sm')));
 return h('article',{class:'crow'+(open?' open':'')},
  h('div',{class:'grow cmain'},h('span',{class:'ctype'},typeName(c.source_type_id)+(showProject&&c.library_id?' · '+libName(c.library_id):'')),h('p',{class:'cite',html:citeHtml(c)}),
   hit&&h('p',{class:'hitline'},h('span',{class:'dot',style:`background:${HL_COLORS[hit.color]||HL_COLORS.yellow}`}),h('span',null,(hit.text?'Highlight: ':'Comment: ')+snippet(hit.text&&hit.text.toLowerCase().includes(q)?hit.text:hit.comment,110))),
   meta.length>0&&h('div',{class:'cmeta'},meta),
   c.notes&&h('details',{class:'cnotes'},h('summary',null,'Notes'),h('p',null,c.notes)),pinUi),
  !open&&h('div',{class:'cacts'},btn('Copy',()=>copyCitation(c,''),'sm','copy'),btn('Pinpoint',()=>{G.pinFor=c.id;G.pinText='';refresh();const i=document.getElementById('site-pin-'+c.id);if(i)i.focus()},'sm'),c.source?ibtn('eye',()=>go('reader/'+c.id),'Open PDF'):ibtn('clip',()=>attachFlow(c,()=>render()),'Attach PDF'),moreMenu(c,()=>render())))}
function libraryPage(pid){G.lastLib=pid;
 const lib=pid&&pid!=='uncategorized'?S.library.find(l=>l.id===pid):null;
 if(pid&&pid!=='uncategorized'&&!lib)return h('div',{class:'empty'},h('p',null,'This project no longer exists.'),btn('All citations',()=>go('all')));
 const base=pid==='uncategorized'?S.citation.filter(c=>!c.library_id):lib?S.citation.filter(c=>c.library_id===lib.id):S.citation;
 const title=pid==='uncategorized'?'Uncategorised':lib?lib.name:'All citations';
 const styles=[...new Set(base.map(c=>{const s=S.style.find(s=>s.id===c.citation_style_id);return s&&s.name}).filter(Boolean))];
 const docs=S.document.filter(d=>base.some(c=>(d.citations||{})[c.id])).sort((a,b)=>String(b.updated_at||'').localeCompare(String(a.updated_at||'')));
 const sub=[`${base.length} citation${base.length===1?'':'s'}`,styles.join(', '),docs[0]&&`last used in ${docs[0].name}`].filter(Boolean).join(' · ');
 if(!S.citation.length)return h('div',{class:'stack'},h('div',{class:'pagehead'},h('h1',{class:'ph1'},title)),h('div',{class:'empty'},h('p',null,S.style.length?'No citations yet.':'No citations yet. Start by adding a citation style, such as OSCOLA with its source types.'),h('div',{class:'row wrap',style:'justify-content:center'},S.style.length?btn('New citation',()=>newCitation(),'pri','plus'):btn('Add OSCOLA with its source types',addOscola,'pri','plus'))));
 const F=G.filter;if(F.type&&!base.some(c=>c.source_type_id===F.type))F.type='';
 const counts={};base.forEach(c=>counts[c.source_type_id]=(counts[c.source_type_id]||0)+1);
 const typeSel=h('select',{class:'chipsel'+(F.type?' on':''),'aria-label':'Source type',onchange:e=>{F.type=e.target.value;render()}},h('option',{value:''},'All types'),Object.keys(counts).sort((a,b)=>counts[b]-counts[a]).map(id=>h('option',{value:id,selected:F.type===id},`${typeName(id)} (${counts[id]})`)));
 const chip=(label,key)=>h('button',{type:'button',class:'chip'+(F[key]?' on':''),'aria-pressed':F[key]?'true':'false',onclick:()=>{F[key]=!F[key];render()}},label);
 const countEl=h('span',{class:'small muted',style:'margin-left:auto'});
 const match=c=>{const q=(G.q||'').toLowerCase();if(F.type&&c.source_type_id!==F.type)return false;if(F.pdf&&!c.source)return false;if(F.uncited&&docsFor(c).length)return false;
  return!q||(c.formatted_citation||'').toLowerCase().includes(q)||typeName(c.source_type_id).toLowerCase().includes(q)||(c.notes||'').toLowerCase().includes(q)||!!hlMatch(c,q)};
 const host=h('section',{class:'clist','aria-label':'Citations'});
 const fill=()=>{const m=base.filter(match);countEl.textContent=m.length===base.length?'':`Showing ${m.length} of ${base.length}`;host.replaceChildren(...(m.length?m.map(c=>citRow(c,!lib&&pid!=='uncategorized',fill)):[h('p',{class:'muted',style:'text-align:center;padding:28px'},G.q?`Nothing matches "${G.q}".`:'No citations match these filters.')]))};
 G.refreshList=fill;fill();
 return h('div',{class:'stack'},
  h('div',{class:'pagehead'},h('div',{class:'grow'},h('h1',{class:'ph1'},title),h('p',{class:'muted'},sub),lib&&lib.description&&h('p',{class:'small muted'},lib.description)),
   h('div',{class:'row wrap'},lib&&ibtn('edit',()=>libraryDialog(lib),'Edit project'),btn('Bibliography',()=>bibliographyDialog(base),'','book'),btn('Copy footnote',()=>pickFootnote(base),'','copy'))),
  h('div',{class:'chips2'},typeSel,chip('Has PDF','pdf'),chip('Not yet cited','uncited'),countEl),host)}

/* ---------- new or edit citation, on one screen ---------- */
function typeCombo(){const st=G.style,types=S.type.filter(t=>t.citation_style_id===(st&&st.id)),t=G.type,locked=!!G.editing;
 const wrap=h('div',{class:'combo'});let list=null,q='',active=0;
 const close=()=>{if(list){list.remove();list=null}};
 const pick=x=>{close();selectType(x)};
 const draw=()=>{const m=types.filter(x=>x.name.toLowerCase().includes(q.toLowerCase()));active=Math.min(active,Math.max(0,m.length-1));
  if(!list){list=h('div',{class:'pop combo-list',role:'listbox'});wrap.append(list)}
  list.replaceChildren(...m.map((x,i)=>h('button',{type:'button',role:'option','aria-selected':i===active?'true':'false',class:i===active?'act':'',onmousedown:e=>e.preventDefault(),onclick:()=>pick(x)},h('span',{class:'grow'},x.name),h('span',{class:'small muted'},(x.fields||[]).length+' fields'))),
   m.length?null:h('div',{class:'small muted',style:'padding:8px 10px'},'No source type matches.'),h('div',{class:'popsep'}),h('button',{type:'button',onmousedown:e=>e.preventDefault(),onclick:()=>{close();typeEditor(null,st.id)}},'+ New source type'));list._m=m};
 const inp=h('input',{class:'in combo-in',id:'type-combo',role:'combobox','aria-expanded':'false','aria-label':'Source type',placeholder:'Search source types, e.g. EU Case',value:t?t.name:'',disabled:locked,
  onfocus:e=>{q='';e.target.select();draw()},oninput:e=>{q=e.target.value;active=0;draw()},onblur:()=>setTimeout(close,120),
  onkeydown:e=>{if(!list)draw();const m=list._m||[];if(e.key==='ArrowDown'){e.preventDefault();active=Math.min(active+1,m.length-1);draw()}else if(e.key==='ArrowUp'){e.preventDefault();active=Math.max(0,active-1);draw()}else if(e.key==='Enter'){e.preventDefault();if(m[active])pick(m[active])}else if(e.key==='Escape'){close();e.target.blur()}}});
 wrap.append(h('span',{class:'combo-ic'},icon('search')),inp,t&&!locked&&ibtn('gear',()=>typeEditor(t,t.citation_style_id),'Edit this source type'));
 const rec=recentTypeIds().map(id=>types.find(x=>x.id===id)).filter(Boolean);const chips=(rec.length?rec:types).slice(0,6);
 const styleSel=S.style.length>1&&!locked&&h('select',{class:'chipsel','aria-label':'Citation style',onchange:e=>{const s=S.style.find(x=>x.id===e.target.value);G.style=s;rememberStyle(s);G.type=null;loadForm(null);render()}},S.style.map(s=>h('option',{value:s.id,selected:st&&st.id===s.id},s.name)));
 return h('section',{class:'stack t'},h('label',{class:'l',for:'type-combo',style:'margin:0'},'Source type'),h('div',{class:'row',style:'gap:10px;align-items:stretch'},wrap,styleSel),
  !locked&&chips.length>0&&h('div',{class:'chips2'},h('span',{class:'small muted'},rec.length?'Recent':'Types'),chips.map(x=>h('button',{type:'button',class:'chip'+(t&&t.id===x.id?' on':''),onclick:()=>selectType(x)},x.name))),
  !types.length&&h('div',{class:'empty'},h('p',null,'This style has no source types yet.'),btn('New source type',()=>typeEditor(null,st.id),'pri','plus')))}
function newCitationPage(){const ed=G.editing;
 if(!S.style.length)return h('div',{class:'stack'},h('h1',{class:'ph1'},'New citation'),h('div',{class:'empty'},h('p',null,'Add a citation style first. A style holds the source types you cite, such as cases, journal articles and EU legislation.'),h('div',{class:'row wrap',style:'justify-content:center'},btn('Add OSCOLA with its source types',async()=>{await addOscola();G.style=rememberedStyle();render()},'pri','plus'),btn('Create my own style',()=>styleDialog()))));
 if(!G.style)G.style=rememberedStyle();
 const back=G.lastLib==null?'all':G.lastLib==='uncategorized'?'uncategorized':'project/'+G.lastLib;
 const head=h('div',{class:'pagehead'},h('div',{class:'grow'},h('a',{href:'#'+back,class:'backlink'},icon('back'),'Back'),h('h1',{class:'ph1'},ed?'Edit citation':'New citation'),h('p',{class:'muted'},[G.style&&G.style.name,G.type&&G.type.name].filter(Boolean).join(' · '))));
 return h('div',{class:'stack'},head,typeCombo(),G.type?citationForm():h('p',{class:'muted'},'Choose a source type to fill in the details.'))}

/* ---------- styles and source types ---------- */
function stylesPage(){
 const count=s=>S.type.filter(t=>t.citation_style_id===s.id).length,used=s=>S.citation.filter(c=>c.citation_style_id===s.id).length;
 const remove=s=>{const n=used(s);if(n){toast(`${n} citation${n===1?' uses':'s use'} this style. Delete them first, then delete the style.`,1);return}
  confirmBox('Delete this citation style?',`"${s.name}" and its ${count(s)} source types will be deleted.`,'Delete',async()=>{for(const t of S.type.filter(t=>t.citation_style_id===s.id))await del('type',t.id);await del('style',s.id);toast('Citation style deleted');render()})};
 return h('div',{class:'stack'},h('div',{class:'pagehead'},h('div',{class:'grow'},h('h1',{class:'ph1'},'Citation styles'),h('p',{class:'muted'},'A style holds the source types you cite.')),btn('New style',()=>styleDialog(),'pri','plus')),
  S.style.length?h('div',{class:'cardgrid'},S.style.map(s=>h('div',{class:'card pad row between lift',style:'align-items:flex-start'},h('div',{class:'grow'},h('b',{style:'font-size:16px;font-weight:600;overflow-wrap:anywhere'},s.name),s.description&&h('p',{class:'muted'},s.description),h('p',{class:'small muted',style:'margin-top:4px'},`${count(s)} source types · ${used(s)} citations`)),h('div',{class:'row',style:'gap:2px'},ibtn('gear',()=>go('source-types'),'Manage source types'),ibtn('edit',()=>styleDialog(s),'Edit citation style'),ibtn('trash',()=>remove(s),'Delete citation style','red')))))
  :h('div',{class:'empty'},h('p',null,'No citation styles yet.'),h('div',{class:'row wrap',style:'justify-content:center'},btn('Add OSCOLA with its source types',addOscola,'pri','plus'),btn('Create my own style',()=>styleDialog()))))}
function typesPage(){const groups=S.style.map(s=>({s,types:S.type.filter(t=>t.citation_style_id===s.id)}));
 return h('div',{class:'stack'},h('div',{class:'pagehead'},h('div',{class:'grow'},h('h1',{class:'ph1'},'Source types'),h('p',{class:'muted'},'The fields, punctuation and italics for each kind of source.'))),
  !groups.length?h('div',{class:'empty'},h('p',null,'No citation styles yet.'),btn('Add OSCOLA with its source types',addOscola,'pri','plus')):
  groups.map(({s,types})=>h('div',{class:'stack t'},h('div',{class:'row between'},h('h2',{class:'h2'},s.name),btn('New source type',()=>typeEditor(null,s.id),'sm','plus')),types.length?h('div',{class:'cardgrid'},types.map(t=>h('div',{class:'card pad row between lift',style:'align-items:flex-start'},h('div',{class:'grow'},h('b',{style:'font-size:15px;font-weight:600;overflow-wrap:anywhere'},t.name),h('p',{class:'small muted'},(t.fields||[]).length+' fields · '+S.citation.filter(c=>c.source_type_id===t.id).length+' citations')),h('div',{class:'row',style:'gap:2px'},ibtn('edit',()=>typeEditor(t,t.citation_style_id),'Edit '+t.name),ibtn('trash',()=>confirmBox('Delete this source type?',`"${t.name}" will be deleted.`,'Delete',()=>del('type',t.id).then(()=>{toast('Source type deleted');render()})),'Delete '+t.name,'red'))))):h('p',{class:'small muted'},'No source types for this style yet.'))))}

/* ---------- sources: every PDF, and where it is cited ---------- */
function sourcesPage(selId){const all=S.citation.filter(c=>c.source).sort((a,b)=>String(b.source.uploaded||'').localeCompare(String(a.source.uploaded||'')));
 const used=c=>docsFor(c).length>0,F=G.srcFilter||(G.srcFilter='all');
 const list=all.filter(c=>F==='all'||(F==='cited'&&used(c))||(F==='uncited'&&!used(c))||(F==='hl'&&hlFor(c.id).length));
 const sel=all.find(c=>c.id===selId)||list[0]||null;
 const bytes=all.reduce((n,c)=>n+(c.source.size||0),0);
 const chip=(k,l)=>h('button',{type:'button',class:'chip'+(F===k?' on':''),'aria-pressed':F===k?'true':'false',onclick:()=>{G.srcFilter=k;render()}},l);
 const row=c=>{const nh=hlFor(c.id).length,fn=docsFor(c).reduce((n,d)=>n+d.citations[c.id].length,0);
  return h('a',{href:'#sources/'+encodeURIComponent(c.id),class:'srow lift'+(sel&&sel.id===c.id?' on':''),'aria-current':sel&&sel.id===c.id?'true':null},h('span',{class:'pdfic'},'PDF'),
   h('span',{class:'grow',style:'min-width:0;display:flex;flex-direction:column;gap:3px'},h('b',{class:'sname'},c.source.name),h('span',{class:'cite',style:'font-size:14px;line-height:1.4',html:citeHtml(c)}),h('span',{class:'small muted'},[`${nh} highlight${nh===1?'':'s'}`,fn?`${fn} footnote${fn===1?'':'s'}`:'Not cited yet',sourceSize(c.source.size||0)].join(' · '))))};
 const detail=c=>{const hls=hlFor(c.id),docs=docsFor(c),citedH=new Set();
  const entries=[];docs.forEach(d=>{const hmap={};Object.entries(d.highlights||{}).forEach(([hid,fns])=>fns.forEach(n=>hmap[n]=hid));d.citations[c.id].forEach(n=>{const x=hmap[n]&&hls.find(m=>m.id===hmap[n]);if(x)citedH.add(x.id);entries.push({d,n,x})})});
  const quote=x=>x&&(x.text||x.comment)?h('blockquote',{class:'squote',style:`border-left-color:${HL_COLORS[x.color]||HL_COLORS.yellow}`},x.text||x.comment):null;
  const open=x=>btn(x?'Show in PDF':'Open PDF',()=>go('reader/'+c.id+(x?'/'+x.id:'')),'xs ghost','eye');
  const rest=hls.filter(x=>!citedH.has(x.id));
  return h('section',{class:'card pad stack sdetail','aria-label':'Selected source'},
   h('div',{class:'row',style:'gap:14px;align-items:flex-start'},h('span',{class:'pdfic big'},'PDF'),h('div',{class:'grow stack t',style:'gap:4px'},h('b',{style:'font-size:15px;overflow-wrap:anywhere'},c.source.name),h('span',{class:'cite',html:citeHtml(c)}),h('span',{class:'small muted'},[sourceSize(c.source.size||0),c.source.uploaded&&'uploaded '+dateStr(c.source.uploaded),'project '+libName(c.library_id)].filter(Boolean).join(' · ')))),
   h('div',{class:'row wrap'},btn('Open PDF',()=>go('reader/'+c.id),'pri sm','eye'),btn('Replace',()=>attachFlow(c,()=>render()),'sm'),btn('Remove',()=>removeSource(c,()=>render()),'sm red')),
   h('div',null,h('h2',{class:'h2'},"Where you've cited it"),entries.length?h('ul',{class:'slist'},entries.map(({d,n,x})=>h('li',null,h('div',{class:'row between wrap'},h('span',null,h('b',null,`${d.name}, fn ${n}`),x&&x.pinpoint?' · '+x.pinpoint:''),open(x)),quote(x)||h('p',{class:'small muted'},'No passage linked to this footnote.')))):h('p',{class:'small muted',style:'margin-top:6px'},'Not cited in a Word document yet, or the document has not been opened with LexCitr since.')),
   rest.length>0&&h('div',null,h('h2',{class:'h2'},'Highlights not cited yet'),h('ul',{class:'slist'},rest.map(x=>h('li',null,h('div',{class:'row between wrap'},h('span',null,h('b',null,x.pinpoint?x.pinpoint:'No pinpoint'),' · PDF page '+x.page),open(x)),quote(x))))))};
 const upload=()=>modal('Upload a PDF',(b,f,close)=>{let q='';const host=h('div',{class:'scroll'});const draw=()=>{const m=S.citation.filter(c=>!q||(c.formatted_citation||'').toLowerCase().includes(q));host.replaceChildren(...m.slice(0,80).map(c=>h('button',{type:'button',class:'pick',onclick:()=>{close();attachFlow(c,s=>go('sources/'+encodeURIComponent(c.id)))}},h('span',{class:'small',style:'display:block;color:var(--accent-fg);font-weight:500'},typeName(c.source_type_id)+(c.source?' · has a PDF':'')),h('span',{class:'cite',html:citeHtml(c)}))))};draw();
  b.append(h('p',{class:'muted'},'Each PDF belongs to a citation. Choose the citation, then the file.'),searchBox('Search citations...',v=>{q=v.toLowerCase();draw()}),host);f.append(btn('Cancel',close))},{width:640,titleIcon:'clip'});
 return h('div',{class:'stack'},h('div',{class:'pagehead'},h('div',{class:'grow'},h('h1',{class:'ph1'},'Sources'),h('p',{class:'muted'},`${all.length} PDF${all.length===1?'':'s'} · ${sourceSize(bytes)} stored`)),btn('Upload PDF',upload,'pri','clip')),
  !all.length?h('div',{class:'empty'},h('p',null,'No PDFs yet. Attach one to a citation to read, highlight and comment on it here.'),btn('Upload PDF',upload,'pri','clip')):
  [h('div',{class:'chips2'},chip('all','All'),chip('cited','Cited in Word'),chip('uncited','Not cited yet'),chip('hl','Has highlights')),
   h('div',{class:'ssplit'},h('div',{class:'stack t slistcol'},list.length?list.map(row):h('p',{class:'muted'},'No PDFs match this filter.')),sel&&detail(sel))])}

async function start(){storeMode='loading';render();try{await loadAll();await seedNewAccount()}catch(e){storeMode='db';storeNote='Your citations could not be loaded. Check your connection and reload the page.'}if(storeMode==='loading')storeMode='db';if(!G.style)G.style=rememberedStyle();render()}

let focusTimer=null;window.addEventListener('focus',()=>{clearTimeout(focusTimer);focusTimer=setTimeout(async()=>{if(!currentUser||storeMode==='loading'||document.querySelector('.overlay,.pop'))return;try{await loadAll();requestRender()}catch(e){}},600)});
(async()=>{const app=document.getElementById('app');const back=await consumeAuthHash();route=normRoute((location.hash||'').slice(1));
 if(back&&back.type==='recovery'){app.replaceChildren(newPasswordView(start));return}
 const u=await getUser();if(u)start();else app.replaceChildren(authView(start,false,back&&back.error))})();
