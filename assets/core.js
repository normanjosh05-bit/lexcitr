'use strict';
/* ---------- helpers ---------- */
const ICONS={plus:'M12 5v14M5 12h14',back:'M19 12H5M12 19l-7-7 7-7',copy:'M9 9h11v11H9zM5 15H4V4h11v1',check:'M20 6L9 17l-5-5',trash:'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6',edit:'M12 20h9M16.5 3.5l4 4L8 20H4v-4z',lib:'M4 4v16M9 4v16M14 5l5 15',search:'M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3',file:'M14 2H6v20h12V8zM14 2v6h6M8 13h8M8 17h8',menu:'M4 6h16M4 12h16M4 18h16',x:'M18 6L6 18M6 6l12 12',gear:'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-2.9 1.2V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-2.9-1.2l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00-1.2-2.9H3a2 2 0 110-4h.1a1.7 1.7 0 001.2-2.9l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 002.9-1.2V3a2 2 0 114 0v.1a1.7 1.7 0 002.9 1.2l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 001.2 2.9h.1a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z',grip:'M9 5h.01M9 12h.01M9 19h.01M15 5h.01M15 12h.01M15 19h.01',split:'M6 3v18M18 3v18M6 12h12',import:'M12 3v12M7 10l5 5 5-5M4 21h16',export:'M12 15V3M7 8l5-5 5 5M4 21h16',down:'M6 9l6 6 6-6',up:'M18 15l-6-6-6 6',eye:'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 15a3 3 0 100-6 3 3 0 000 6z',save:'M5 3h11l5 5v13H3V3zM7 3v6h8M7 21v-8h10v8',folder:'M3 6h6l2 3h10v11H3z',move:'M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20',book:'M4 19V5a2 2 0 012-2h14v16H6a2 2 0 00-2 2 2 2 0 002 2h14v-4',layers:'M12 2L2 7l10 5 10-5zM2 17l10 5 10-5M2 12l10 5 10-5',more:'M5 12h.01M12 12h.01M19 12h.01',clip:'M21.4 11.1l-9.2 9.2a6 6 0 01-8.5-8.5l9.2-9.2a4 4 0 015.7 5.7l-9.2 9.2a2 2 0 01-2.8-2.8l8.5-8.5'};
const icon=n=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('class','i');s.setAttribute('aria-hidden','true');const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',ICONS[n]);s.append(p);return s};
function h(t,p,...c){const e=document.createElement(t);for(const k in p||{}){const v=p[k];if(v==null||v===false)continue;if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k==='class')e.className=v;else if(k==='html')e.innerHTML=v;else if(k in e&&k!=='list'&&k!=='style')e[k]=v;else e.setAttribute(k,v===true?'':v)}
 for(const x of c.flat(9)){if(x==null||x===false)continue;e.append(x)}return e}
const btn=(label,on,cls='',ic,extra={})=>h('button',{type:'button',class:'btn '+cls,onclick:on,...extra},ic&&icon(ic),label);
const ibtn=(ic,on,title,cls='')=>h('button',{type:'button',class:'btn ghost icon '+cls,onclick:on,title,'aria-label':title},icon(ic));
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const unhtml=s=>{const d=document.createElement('div');d.innerHTML=s;return d.textContent};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const toast=(m,e)=>{const t=h('div',{class:'toast'+(e?' e':'')},m);document.getElementById('toasts').append(t);setTimeout(()=>t.remove(),e?5000:2600)};
const dateStr=d=>d?new Date(d).toLocaleDateString():'';
const FOOT="font-family: 'Times New Roman', Times, serif; font-size: 10pt; margin: 0; line-height: 1.5; text-align: justify;";
async function copyRich(html,text){
 try{await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([text],{type:'text/plain'})})]);return true}catch(e){}
 try{const d=h('div',{html,contentEditable:'true',style:'position:fixed;left:-9999px;top:0'});document.body.append(d);const r=document.createRange();r.selectNodeContents(d);const s=getSelection();s.removeAllRanges();s.addRange(r);const ok=document.execCommand('copy');s.removeAllRanges();d.remove();if(ok)return true}catch(e){}
 try{await navigator.clipboard.writeText(text);return true}catch(e){toast('Copying was refused here. Select the text and copy it by hand.',1);return false}
}
/* ---------- data store: one row per record in Supabase, private to each account ---------- */
/* login is kept in localStorage when "Stay logged in" is ticked, otherwise only for this tab or panel session */
const memStore={};
const stored=(area,fn,dflt)=>{try{return fn(window[area])}catch(e){return dflt}};
const staySignedIn=()=>stored('localStorage',s=>s.getItem('lexcitrStay'),null)!=='no';
const setStaySignedIn=v=>stored('localStorage',s=>s.setItem('lexcitrStay',v?'yes':'no'));
const authStorage={
 getItem:k=>{const l=stored('localStorage',s=>s.getItem(k),null);if(l!=null)return l;const v=stored('sessionStorage',s=>s.getItem(k),null);return v!=null?v:(k in memStore?memStore[k]:null)},
 setItem:(k,v)=>{const area=staySignedIn()?'localStorage':'sessionStorage',other=area==='localStorage'?'sessionStorage':'localStorage';stored(other,s=>s.removeItem(k));const ok=stored(area,s=>{s.setItem(k,v);return true},false);if(ok)delete memStore[k];else memStore[k]=v},
 removeItem:k=>{stored('localStorage',s=>s.removeItem(k));stored('sessionStorage',s=>s.removeItem(k));delete memStore[k]}};
const sb=supabase.createClient(LEXCITR_CONFIG.SUPABASE_URL,LEXCITR_CONFIG.SUPABASE_KEY,{auth:{storage:authStorage,persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
const KINDS=['style','type','citation','library','pinpoint','document','highlight'];
const S={style:[],type:[],citation:[],library:[],pinpoint:[],document:[],highlight:[]};
let storeMode='loading',storeNote='',currentUser=null;
const sortAll=()=>{KINDS.forEach(k=>S[k].sort((a,b)=>String(a.created_date).localeCompare(String(b.created_date))));S.citation.reverse()};
const safeId=s=>String(s).replace(/[^A-Za-z0-9_\-]/g,'-').slice(0,120);
async function getUser(){const{data}=await sb.auth.getSession();currentUser=data.session?data.session.user:null;return currentUser}
async function loadAll(){const next={style:[],type:[],citation:[],library:[],pinpoint:[],document:[],highlight:[]};const size=1000;
 for(let from=0;;from+=size){const{data,error}=await sb.from('records').select('kind,data').order('id').range(from,from+size-1);if(error)throw error;data.forEach(r=>{if(next[r.kind])next[r.kind].push(r.data)});if(data.length<size)break}
 KINDS.forEach(k=>S[k]=next[k]);sortAll();storeMode='db';storeNote=''}
async function put(kind,item,opt={}){
 if(!item.id)item.id=uid();item.id=safeId(item.id);if(!item.created_date)item.created_date=new Date().toISOString();
 const i=S[kind].findIndex(x=>x.id===item.id);if(i>=0)S[kind][i]=item;else S[kind].push(item);sortAll();
 const{error}=await sb.from('records').upsert({user_id:currentUser.id,id:kind+'_'+item.id,kind,data:JSON.parse(JSON.stringify(item)),updated_at:new Date().toISOString()},{onConflict:'user_id,id'});
 if(error){if(!opt.quiet)toast('Could not save. Check your connection and try again.',1);throw error}
 return item}
async function del(kind,id){S[kind]=S[kind].filter(x=>x.id!==id);const{error}=await sb.from('records').delete().eq('user_id',currentUser.id).eq('id',kind+'_'+id);if(error)toast('Could not delete. Check your connection and try again.',1)}
async function signOut(){await sb.auth.signOut();location.reload()}
/* ---------- accounts ---------- */
const AUTH_ERR={'Invalid login credentials':'That email and password do not match. Check them and try again.','User already registered':'An account with this email already exists. Sign in instead.','Signups not allowed for this instance':'New accounts are switched off at the moment.','Email rate limit exceeded':'Too many emails were sent in the last hour. Try again later.'};
const authMsg=e=>AUTH_ERR[e&&e.message]||(e&&e.message)||'Something went wrong. Try again.';
const pwField=(id,label,val,set,ac)=>h('div',null,h('label',{class:'l',for:id},label),h('input',{class:'in',id,type:'password',required:true,minLength:8,autocomplete:ac,value:val,oninput:e=>set(e.target.value)}),ac==='new-password'&&h('p',{class:'small muted',style:'margin-top:4px'},'At least 8 characters.'));
function authView(onDone,compact,startMsg){let mode='in',email='',pw='',pw2='',msg=startMsg||'',bad=!!startMsg,stay=staySignedIn(),busy=false;const root=h('div',{class:compact?'authwrap small-auth':'authwrap'});
 const resetOn=!!LEXCITR_CONFIG.PASSWORD_RESET_EMAILS,googleOn=!!LEXCITR_CONFIG.GOOGLE_SIGN_IN;
 const google=async()=>{setStaySignedIn(stay);busy=true;draw();const r=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:siteUrl()+'/'}});if(r&&r.error){busy=false;bad=true;msg=authMsg(r.error);draw()}};
 const draw=()=>{const sub=async e=>{e.preventDefault();if(busy)return;msg='';bad=false;
   if(mode==='up'&&pw!==pw2){bad=true;msg='The two passwords do not match.';draw();return}
   busy=true;draw();setStaySignedIn(stay);let r;
   try{if(mode==='in')r=await sb.auth.signInWithPassword({email:email.trim(),password:pw});
    else if(mode==='up')r=await sb.auth.signUp({email:email.trim(),password:pw,options:{emailRedirectTo:siteUrl()+'/'}});
    else{r=await sb.auth.resetPasswordForEmail(email.trim(),{redirectTo:siteUrl()+'/'});busy=false;if(r.error){bad=true;msg=authMsg(r.error)}else{msg='If an account uses this email, a link to set a new password is on its way. Check your inbox and spam folder.';mode='in'}draw();return}}
   catch(x){r={error:x}}busy=false;
   if(r.error){bad=true;msg=authMsg(r.error);draw();return}
   if(!r.data.session){msg='Check your email for a confirmation link, then sign in here.';mode='in';draw();return}
   currentUser=r.data.session.user;onDone()};
  const title=mode==='in'?'Sign in to your citations':mode==='up'?'Create your account':'Reset your password';
  root.replaceChildren(h('form',{class:'card pad stack authcard',onsubmit:sub},h('div',{class:'stack t',style:'align-items:flex-start'},h('span',{style:'line-height:0',html:logoSvg(150,false)}),h('p',{class:'muted'},title)),
   msg&&h('div',{class:bad?'err':'banner'},msg),
   googleOn&&mode!=='reset'&&(compact?h('p',{class:'small muted'},'Signed up with Google? On the website, open the account menu, choose Change password to set one, then sign in here with your email.'):[h('button',{type:'button',class:'btn w',disabled:busy,onclick:google},'Continue with Google'),h('div',{class:'ordiv'},h('span',null,'or with your email'))]),
   h('div',null,h('label',{class:'l',for:'auth-email'},'Email'),h('input',{class:'in',id:'auth-email',type:'email',required:true,autocomplete:'username',value:email,oninput:e=>email=e.target.value})),
   mode!=='reset'&&pwField('auth-pw','Password',pw,v=>pw=v,mode==='in'?'current-password':'new-password'),
   mode==='up'&&pwField('auth-pw2','Repeat password',pw2,v=>pw2=v,'new-password2'),
   mode!=='reset'&&h('label',{class:'row',style:'cursor:pointer;gap:8px'},h('input',{type:'checkbox',id:'auth-stay',checked:stay,onchange:e=>stay=e.target.checked}),'Stay logged in'),
   h('button',{type:'submit',class:'btn pri w',disabled:busy},busy?'One moment…':mode==='in'?'Sign In':mode==='up'?'Create Account':'Send reset link'),
   mode==='up'&&h('p',{class:'small muted'},'Your account starts with the standard source types, ready to use. Your citations are private to you.'),
   h('div',{class:'row wrap between'},h('button',{type:'button',class:'btn ghost sm',onclick:()=>{mode=mode==='in'?'up':'in';msg='';draw()}},mode==='in'?'Create an account':'I already have an account'),
    mode==='in'&&resetOn&&h('button',{type:'button',class:'btn ghost sm',onclick:()=>{mode='reset';msg='';draw()}},'Forgot password?'))))};
 draw();return root}
function newPasswordView(onDone,inModal){let pw='',pw2='',msg='',busy=false;const root=h('div',{class:inModal?'':'authwrap'});
 const draw=()=>{const sub=async e=>{e.preventDefault();if(pw!==pw2){msg='The two passwords do not match.';draw();return}busy=true;draw();const r=await sb.auth.updateUser({password:pw});busy=false;if(r.error){msg=authMsg(r.error);draw();return}toast('Password changed');onDone()};
  root.replaceChildren(h('form',{class:inModal?'stack':'card pad stack authcard',onsubmit:sub},!inModal&&h('div',{class:'stack t',style:'align-items:flex-start'},h('span',{style:'line-height:0',html:logoSvg(150,false)}),h('p',{class:'muted'},'Choose a new password')),
   msg&&h('div',{class:'err'},msg),pwField('np-1','New password',pw,v=>pw=v,'new-password'),pwField('np-2','Repeat new password',pw2,v=>pw2=v,'new-password2'),
   h('button',{type:'submit',class:'btn pri w',disabled:busy},busy?'One moment…':'Save new password')))};draw();return root}
function changePassword(){modal('Change password',(b,f,close)=>{b.append(newPasswordView(close,true))},{width:420})}
/* links from emails (confirm account, reset password) come back with the session in the address */
async function consumeAuthHash(){const hs=location.hash||'';if(!/access_token=|error_description=/.test(hs))return null;const q=new URLSearchParams(hs.replace(/^#/,''));
 try{history.replaceState(null,'',location.pathname+location.search)}catch(e){location.hash=''}
 if(q.get('error_description'))return{error:q.get('error_code')==='otp_expired'?'That link has expired. Request a new one.':q.get('error_description').replace(/\+/g,' ')};
 const r=await sb.auth.setSession({access_token:q.get('access_token'),refresh_token:q.get('refresh_token')});if(r.error)return{error:authMsg(r.error)};currentUser=r.data.session&&r.data.session.user;return{type:q.get('type')}}
/* a new, empty account receives the owner's citation styles and source types once */
async function seedNewAccount(){if(!currentUser||S.style.length||S.type.length||S.citation.length)return false;const md=currentUser.user_metadata||{};if(md.lexcitr_seeded)return false;
 const{data,error}=await sb.rpc('lexcitr_starter');if(error){console.warn('starter types not available',error);return false}
 const rows=(data||[]).filter(r=>r.kind==='style'||r.kind==='type').map(r=>({user_id:currentUser.id,id:r.kind+'_'+r.data.id,kind:r.kind,data:r.data,updated_at:new Date().toISOString()}));
 if(rows.length){const{error:e2}=await sb.from('records').upsert(rows,{onConflict:'user_id,id'});if(e2){console.warn(e2);return false}rows.forEach(r=>S[r.kind].push(r.data));sortAll()}
 try{const u=await sb.auth.updateUser({data:{lexcitr_seeded:true}});if(u.data&&u.data.user)currentUser=u.data.user}catch(e){}
 const n=rows.filter(r=>r.kind==='type').length;if(n)toast(`Your account is ready with ${n} source types.`);return n>0}
/* ---------- DOI lookup through Crossref ---------- */
async function crossrefLookup(doi,type){const clean=doi.trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i,'').replace(/^doi:\s*/i,'');
 const res=await fetch('https://api.crossref.org/works/'+encodeURIComponent(clean));if(!res.ok)throw new Error('notfound');const m=(await res.json()).message;
 const people=a=>(a||[]).map(p=>[p.given,p.family].filter(Boolean).join(' ')||p.name||'').filter(Boolean).join('|||');
 const dp=m.issued&&m.issued['date-parts']&&m.issued['date-parts'][0];const year=dp&&dp[0]?String(dp[0]):'';const values={};
 (type.fields||[]).forEach(f=>{const n=f.name.toLowerCase();let v='';
  if(n.includes('short title')||n.includes('additional information'))return;
  if(n.includes('author'))v=people(m.author);else if(n.includes('editor'))v=people(m.editor);
  else if(n.includes('journal')||n.includes('publication'))v=(m['container-title']||[])[0]||'';
  else if(n.includes('title'))v=(m.title||[])[0]||'';else if(n.includes('year'))v=year;else if(n.includes('volume'))v=m.volume||'';else if(n.includes('issue'))v=m.issue||'';
  else if(n.includes('page'))v=(m.page||'').split('-')[0];else if(n==='doi')v=m.DOI||'';else if(n==='url')v=m.URL||'';else if(n.includes('publisher'))v=m.publisher||'';
  if(v)values[f.name]=String(v)});
 const info={};if((type.name||'').toLowerCase().includes('book')){if(m.publisher)info.publisher=m.publisher;if(year)info.year=year}
 return{values,info}}
/* ---------- citation formatting ---------- */
function withPin(html,text,pin){const p=(pin||'').trim();if(!p)return{html,text};return{html:html.replace(/[.\s]*$/,'')+', '+esc(p)+'.',text:String(text||'').replace(/[.\s]*$/,'')+', '+p+'.'}}
const someKeys=o=>o&&Object.keys(o).length>0;
const sameJson=(a,b)=>{const n=o=>JSON.stringify(Object.keys(o||{}).filter(k=>o[k]).sort().map(k=>[k,o[k]]));return n(a)===n(b)};
function bibCustom(c){if(c.bibliography_customised!==undefined)return!!c.bibliography_customised;
 if(someKeys(c.bibliography_field_values)&&!sameJson(c.bibliography_field_values,c.field_values))return true;
 if(someKeys(c.bibliography_custom_formatting)&&!sameJson(c.bibliography_custom_formatting,c.custom_formatting))return true;
 if(someKeys(c.bibliography_additional_info)&&!sameJson(c.bibliography_additional_info,c.additional_info))return true;
 return Object.values(c.bibliography_additional_info_formatting||{}).some(f=>f&&(f.italic||f.bold))}
const isExtra=f=>f.name.toLowerCase().includes('additional information');
const byOrder=(a,b)=>(a.order||0)-(b.order||0);
const INFO=['translator','editor','other','edition','publisher','year'];
const wrap=(t,f)=>f.italic&&f.bold?`<b><i>${t}</i></b>`:f.italic?`<i>${t}</i>`:f.bold?`<b>${t}</b>`:t;
function joinMulti(v){if(!v.includes('|||'))return v;const a=v.split('|||').filter(x=>x.trim());return a.length===1?a[0]:a.length===2?`${a[0]} and ${a[1]}`:a.length===3?`${a[0]}, ${a[1]} and ${a[2]}`:`${a[0]} and others`}
function format(type,values,fmt,info,infoFmt,asHtml,volumeLast=true){
 if(!type||!type.fields)return'';
 const E=asHtml?esc:(x=>x),W=asHtml?wrap:(x=>x);
 let fs=type.fields.filter(f=>!isExtra(f)).slice().sort(byOrder);
 if(volumeLast){const v=fs.find(f=>f.name.toLowerCase()==='volume');if(v)fs=fs.filter(f=>f!==v).concat(v)}
 let out='';
 for(const f of fs){let v=(values||{})[f.name]||'';if(!v)continue;const F={...f,...((fmt||{})[f.id]||{})};if(/author|editor/i.test(f.name))v=v.replace(/ +/g,' ');v=joinMulti(v);
  if(v.includes('|')&&F.infix){const[a,b]=v.split('|');out+=`${E(F.prefix||'')}${W(E(a),F)}${E(F.infix)}${W(E(b),F)}${E(F.suffix||'')}`}
  else out+=`${E(F.prefix||'')}${W(E(v),F)}${E(F.suffix||'')}`}
 const add=[];INFO.forEach(k=>{if(info&&info[k])add.push(W(E(info[k]),(infoFmt||{})[k]||{}))});
 if(add.length)out+=` (${add.join(', ')}).`;
 return out}
const typeOf=c=>S.type.find(t=>t.id===c.source_type_id);
const typeName=id=>{const t=S.type.find(t=>t.id===id);return t?t.name:'Unknown'};
const libName=id=>{const l=S.library.find(l=>l.id===id);return l?l.name:'Uncategorised'};
const citeHtml=c=>{const t=typeOf(c);return t&&c.field_values?format(t,c.field_values,c.custom_formatting,c.additional_info,c.additional_info_formatting,true):(c.formatted_citation_html||esc(c.formatted_citation||''))};
/* ---------- bibliography (Primary / Institutional / Secondary grouping) ---------- */
function nameParts(n){const o=n.trim().split(' ').filter(Boolean);if(!o.length)return{last:'',initials:''};if(o.length===1)return{last:o[0],initials:''};const last=o.length>=3?o.slice(2).join(' '):o[o.length-1];const ini=(o.length>=3?o.slice(0,2):o.slice(0,1)).map(x=>x.charAt(0).toUpperCase()).join('');return{last,initials:ini}}
function authorList(v,comma=true){const a=(v.includes('|||')?v.split('|||'):[v]).map(x=>x.trim()).filter(Boolean).map(nameParts);a.sort((x,y)=>x.last.localeCompare(y.last));const T=({last,initials})=>`${last} ${initials}`.trim(),B=comma?',':'';return a.length===1?`${T(a[0])}${B}`:a.length===2?`${T(a[0])} and ${T(a[1])}${B}`:a.length===3?`${T(a[0])}, ${T(a[1])} and ${T(a[2])}${B}`:`${T(a[0])} and others${B}`}
function bibEntry(c){
 if(bibCustom(c)&&typeOf(c)){const pick=(a,b)=>someKeys(a)?a:b;return format(typeOf(c),pick(c.bibliography_field_values,c.field_values),pick(c.bibliography_custom_formatting,c.custom_formatting),pick(c.bibliography_additional_info,c.additional_info),c.bibliography_additional_info_formatting||{},true,false)}
 const n=typeName(c.source_type_id).toLowerCase(),t=typeOf(c),vals=c.field_values||{};
 const isShort=x=>x.toLowerCase().includes('short title');
 const fs=(t&&t.fields||[]).slice().sort(byOrder);
 const piece=(f,v)=>{const F={...f,...((c.custom_formatting||{})[f.id]||{})};return`${esc(F.prefix||'')}${wrap(esc(v),F)}${esc(F.suffix||'')}`};
 const info=keys=>{if(!c.additional_info)return'';const a=keys.filter(k=>c.additional_info[k]).map(k=>esc(c.additional_info[k]));return a.length?` (${a.join(', ')}).`:''};
 const authored=n.includes('authored book'),edited=n.includes('edited book')&&!n.includes('contribution'),contrib=n.includes('contribution'),journal=n.includes('journal article'),icsid=n.includes('icsid arbitration');
 let out='';
 if(authored||contrib||journal){let seen=false;for(const f of fs){if(isShort(f.name))continue;const v=vals[f.name];if(!v)continue;const l=f.name.toLowerCase();
   if(l.includes('author')&&!seen){seen=true;out+=esc(authorList(v,true))+' '}
   else if(l.includes('editor')&&contrib){const F={...f,...((c.custom_formatting||{})[f.id]||{})};out+=esc(F.prefix||'')+esc(authorList(v,false))+esc(F.suffix||'')}
   else out+=piece(f,v)}
  return out+info(INFO)}
 if(edited){let seen=false;for(const f of fs){if(isShort(f.name))continue;const v=vals[f.name];if(!v)continue;if(f.name.toLowerCase().includes('editor')&&!seen){seen=true;out+=esc(authorList(v,true))+' '}else out+=piece(f,v)}
  return out+info(['translator','other','edition','publisher','year'])}
 if(t&&t.fields){for(const f of fs){if(isShort(f.name))continue;if(icsid&&f.name.toLowerCase()==='reference')continue;const v=vals[f.name];if(v)out+=piece(f,v)}return out}
 return esc(c.formatted_citation||'')}
function bibSortKey(c){const n=typeName(c.source_type_id).toLowerCase(),t=typeOf(c),v=c.field_values||{};const edited=n.includes('edited book')&&!n.includes('contribution');
 const key=x=>{const a=(x.includes('|||')?x.split('|||'):[x]).map(y=>y.trim()).filter(Boolean).map(y=>nameParts(y).last.toLowerCase()).sort();return a[0]||''};
 const f=t&&t.fields&&t.fields.find(f=>f.name.toLowerCase().includes(edited?'editor':'author'));
 if(f&&v[f.name])return key(v[f.name]);return String(Object.values(v)[0]||'').toLowerCase()}
function groupName(name){const l=name.toLowerCase();return{'eu treaty':'EU Primary Law','eu case':'EU Case Law','south african case':'South African Case Law','icsid arbitration':'ICSID Arbitration','icj case':'ICJ Cases','icj cases':'ICJ Cases','icj advisory opinion':'ICJ Advisory Opinions','unga resolution':'UNGA Resolutions'}[l]||name}
function buildBibliography(list){
 const seenBib=new Set();list=list.filter(x=>{const k=String(x.formatted_citation||x.id).replace(/\s+/g,' ').trim().toLowerCase();if(seenBib.has(k))return false;seenBib.add(k);return true});
 const groups={};list.forEach(c=>{const g=groupName(typeName(c.source_type_id));(groups[g]=groups[g]||[]).push(c)});
 Object.values(groups).forEach(a=>a.sort((x,y)=>bibSortKey(x).localeCompare(bibSortKey(y))));
 const has=(s,arr)=>arr.some(x=>s.includes(x));const eu={},sa={},intl={},inst={},sec={},books={};
 Object.entries(groups).forEach(([g,a])=>{const l=g.toLowerCase();
  if(has(l,['eu primary law','eu treaty','eu secondary law','eu case law']))eu[g]=a;
  else if(has(l,['south african legislation','south african case law']))sa[g]=a;
  else if(has(l,['unga','icj advisory','icj cases','icsid arbitration','treat','convention']))intl[g]=a;
  else if(has(l,['institutional document','commission document','commission decision']))inst[g]=a;
  else if(has(l,['authored book','contribution to edited book','edited book']))books[g]=a;
  else sec[g]=a});
 const ordered=(o,r)=>Object.entries(o).sort(([a],[b])=>(r[a]||999)-(r[b]||999));
 const alpha=o=>Object.entries(o).sort(([a],[b])=>a.localeCompare(b));
 const E=ordered(eu,{'EU Primary Law':1,'EU Secondary Law':2,'EU Case Law':3}),A=ordered(sa,{'South African Legislation':1,'South African Case Law':2}),I=ordered(intl,{'UNGA Resolutions':1,'ICJ Advisory Opinions':2,'ICJ Cases':3,'ICSID Arbitration':4}),B=ordered(books,{'Authored Book':1,'Contribution to Edited Book':2,'Edited Book':3}),Sx=alpha(sec),Nx=alpha(inst);
 const htmlG=g=>g.map(([n,a])=>`<div style="margin-bottom: 20px;"><h4 style="font-weight: bold; margin-bottom: 12px; font-size: 12pt;">${esc(n)}</h4>${a.map(c=>`<p style="margin-bottom: 12px;">${bibEntry(c)}</p>`).join('')}</div>`).join('');
 const textG=g=>g.map(([n,a])=>`${n}\n\n${a.map(c=>unhtml(bibEntry(c))).join('\n\n')}\n\n`).join('');
 const H3=t=>`<h3 style="font-weight: bold; margin-bottom: 16px; font-size: 12pt;">${t}</h3>`,H4=t=>`<h4 style="font-weight: bold; margin-bottom: 12px; font-size: 12pt;">${t}</h4>`,sec3=x=>`<div style="margin-bottom: 32px;">${x}</div>`;
 let html=`<div style="font-family: 'Times New Roman', Times, serif; font-size: 12pt; line-height: 1.5; text-align: justify;"><h2 style="font-weight: bold; margin-bottom: 24px; text-align: left; font-size: 12pt;">Bibliography</h2>`,text='Bibliography\n\n';
 if(E.length+A.length+I.length){html+=sec3(H3('Primary Sources')+htmlG(E)+htmlG(A)+(I.length?`<div style="margin-bottom: 20px;">${H4('International Law')}${htmlG(I)}</div>`:''));text+='Primary Sources\n\n'+textG(E)+textG(A)+(I.length?'International Law\n\n'+textG(I):'')}
 if(Nx.length){html+=sec3(H3('Institutional Documents')+htmlG(Nx));text+='Institutional Documents\n\n'+textG(Nx)}
 if(Sx.length+B.length){html+=sec3(H3('Secondary Sources')+htmlG(Sx)+(B.length?`<div style="margin-bottom: 20px;">${H4('Books')}${htmlG(B)}</div>`:''));text+='Secondary Sources\n\n'+textG(Sx)+(B.length?'Books\n\n'+textG(B):'')}
 return{html:html+'</div>',text}}
/* ---------- templates ---------- */
const T=(name,style,fs)=>({name,style,fields:fs.map((f,i)=>({id:'t'+(i+1),name:f[0],prefix:f[1]||'',suffix:f[2]||'',italic:!!f[3],bold:false,order:i}))});
const TEMPLATES=[
T('Journal Article','OSCOLA',[['Author','',', '],['Title',"'","' "],['Year','(',') '],['Volume Number','',' '],['Journal Name or Abbreviation','',' '],['First Page of Article','','.']]),
T('Authored Book','OSCOLA',[['Author','',', '],['Title','','',1],['Volume','vol ',''],['Additional Information','(',').']]),
T('Edited Book (No Author)','OSCOLA',[['Editor','(','), '],['Title','','',1],['Volume','vol ',''],['Additional Information','(',').']]),
T('EU Secondary Law','OSCOLA',[['Legislation Type','',' '],['Legislation Number','',' '],['Legislation Title','',' '],['Year','[','] '],['OJ Series (Eg. C, L, etc.)','OJ ',' '],['OJ Issue','','/'],['OJ First Page','',' '],['Short Title','(',').']]),
T('EU Case','OSCOLA',[['Case Type (C or T)','',' '],['Case Number','',' '],['Case Name','',' ',1],['Year','[','] '],['Report Abbreviation','',' '],['Volume Number (I or II)','','-'],['First Page','',' '],['Short Title','(',').']]),
T('Commission Decision','OSCOLA',[['Case Name (Parties)','',' '],['Case Number','(',') '],['Decision Number','Commission Decision',' '],['Year','[','] '],['OJ','',' '],['OJ Letter','',''],['Issue','','/'],['First Page','','.']]),
T('South African Case','OSCOLA',[['Parties','',' ',1],['Year Reported','',' '],['Report Volume','(',') '],['Name of Law Report Abbreviated','',' '],['First Page','',' '],['Court of Instance','(',')']]),
T('South African Legislation','OSCOLA',[['Act Name','',' ',1],['Act Year',' of ','.']]),
T('ICSID Arbitration','OSCOLA',[['Case Name','',', ',1],['Case Number','ICSID Case No. ',', '],['Document Type','',', '],['Year','',', '],['Reference','ICSID Rep ','.']]),
T('ICJ Cases','OSCOLA',[['Title','',' ',1],['Parties','(','), ',1],['Type of Hearing','',', '],['Year of Reporter','I.C.J. Rep. ',' '],['Date','(',')']]),
T('ICJ Advisory Opinion','OSCOLA',[['Title','',', ',1],['Advisory Opinion','',', '],['Volume Year','I.C.J. Rep ',', '],['Page','p. ','.']]),
T('UNGA Resolution','OSCOLA',[['Resolution Number','G.A. Res. ',', '],['Session','U.N. GAOR, ','., '],['UN DOC','U.N. Doc. ',' '],['Year','(',').']]),
T('Blog','OSCOLA',[['Author','',', '],['Title',"'","' "],['Blog Name','(',', ',1],['Published Date','',') '],['URL','<','>']]),
T('Commission Documents','OSCOLA',[['Body Producing Document','',', '],['Title',"'","' "],['Description','(',')'],['COM Number','COM','']]),
T('SA Comp Commission Publication','OSCOLA',[['Author','',', '],['Title','',' ',1],['Additional Information','(',', '],['Publisher','',' '],['Year','',').']]),
T('Institutional Document (e.g. OECD)','OSCOLA',[['Author','',', '],['Title',"'","' "],['Additional Info','(',')']]),
T('Institutional Report (e.g. OECD Recommendation)','MLA',[['Full Name of Institution','',', '],['Title of Publication','',' ',1],['Document Number','',' '],['Date','(adopted ',') '],['URL','<','>']])];
const stamp=fields=>fields.map((f,i)=>({...f,id:Date.now().toString(36)+i+Math.random().toString(36).slice(2,5),infix:f.infix||'',order:i}));
/* ---------- attached sources and highlights ---------- */
const BUCKET='sources';
const HL_COLORS={yellow:'#fde047',green:'#86efac',blue:'#93c5fd',pink:'#f9a8d4',orange:'#fdba74'};
const hlOrder=(a,b)=>(a.page-b.page)||(((a.rects||[])[0]||{y:a.y||0}).y-((b.rects||[])[0]||{y:b.y||0}).y);
const hlFor=cid=>S.highlight.filter(x=>x.citation_id===cid).sort(hlOrder);
const pinsFor=cid=>hlFor(cid).filter(x=>(x.pinpoint||'').trim());
const snippet=(s,n=60)=>{s=norm2(s);return s.length>n?s.slice(0,n-1).trim()+'…':s};
const norm2=x=>String(x||'').replace(/\s+/g,' ').trim();
const hlTitle=x=>x.text?snippet(x.text):x.comment?snippet(x.comment):(x.kind==='note'?'Note':'Area')+' on page '+(x.label||x.page);
function siteUrl(){const u=(LEXCITR_CONFIG.SITE_URL||'').replace(/\/$/,'');if(u)return u;const p=location.pathname.replace(/[^/]*$/,'');return location.origin+p.replace(/\/$/,'')}
async function deleteCitationEverywhere(c){for(const x of hlFor(c.id))await del('highlight',x.id);if(c.source&&c.source.path)sb.storage.from(BUCKET).remove([c.source.path]).catch(()=>{});await del('citation',c.id)}
const readerUrl=(cid,hid)=>siteUrl()+'/#reader/'+encodeURIComponent(cid)+(hid?'/'+encodeURIComponent(hid):'');
function logoSvg(w,onDark){const tile=onDark?'#F7F4EE':'#1F3B33',ink=onDark?'#1F3B33':'#F7F4EE',one=onDark?'#8F6B2E':'#C9A86A';
 return`<svg role="img" aria-label="LexCitr" width="${w}" height="${Math.round(w/3)}" viewBox="0 0 360 120"><rect width="360" height="120" rx="26" fill="${tile}"/><text x="168" y="84" text-anchor="middle" font-family="Newsreader, Georgia, serif" font-size="68" font-weight="600" letter-spacing="-1" fill="${ink}">LexCitr</text><text x="300" y="46" text-anchor="middle" font-family="Newsreader, Georgia, serif" font-size="34" font-weight="600" fill="${one}">1</text></svg>`}
document.addEventListener('mousedown',e=>{document.querySelectorAll('.pop').forEach(p=>{if(!p.parentElement||!p.parentElement.contains(e.target))p.remove()})});
/* ---------- modal ---------- */
const stack=[];
function modal(title,build,{width=520,titleIcon}={}){const body=h('div',{class:'mb'}),foot=h('footer');
 const close=()=>{ov.remove();stack.splice(stack.indexOf(close),1);document.removeEventListener('keydown',onKey)};
 const onKey=e=>{if(e.key==='Escape'&&stack[stack.length-1]===close)close()};
 const box=h('div',{class:'modal',role:'dialog','aria-modal':'true','aria-label':title,style:`max-width:${width}px`},h('header',null,titleIcon&&icon(titleIcon),title),ibtn('x',()=>close(),'Close','x'),body,foot);
 const ov=h('div',{class:'overlay',onmousedown:e=>{if(e.target===ov)close()}},box);
 document.getElementById('modals').append(ov);stack.push(close);document.addEventListener('keydown',onKey);
 const refresh=()=>{body.replaceChildren();foot.replaceChildren();build(body,foot,close,refresh);foot.hidden=!foot.childElementCount};
 refresh();const f=body.querySelector('input,textarea');if(f)f.focus();return close}
function confirmBox(title,text,label,fn){modal(title,(b,f,close)=>{b.append(h('p',null,text));f.append(btn('Cancel',close),btn(label,()=>{close();fn()},'pri'))},{width:420})}
function field(label,el,small){return h('div',null,h('label',{class:'l'+(small?' s':'')},label),el)}
