(()=>{
const $=id=>document.getElementById(id),D=Desk,I=Art.i,storeKey='shanhe.v1',modal=$('modal');
const esc=t=>String(t??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const btn=(action,label,cl='',key='',title='')=>`<button type="button" class="${cl}" data-a="${action}" data-k="${esc(key)}" ${title?'title="'+esc(title)+'" aria-label="'+esc(title)+'"':''}>${label}</button>`;
const icon=(a,k,label,key='',cl='')=>btn(a,I(k),'icon '+cl,key,label);
const field=(label,el)=>`<label class="field"><span>${label}</span>${el}</label>`;
const inp=(name,val='',opts='')=>`<input name="${name}" value="${esc(val)}" ${opts}>`;
const ta=(n,v='',opts='')=>`<textarea name="${n}" ${opts}>${esc(v)}</textarea>`;
const opts=(list,val)=>list.map(x=>`<option ${x===val?'selected':''}>${esc(x)}</option>`).join('');
const empty=t=>`<p class="empty">${esc(t)}</p>`;
const one=(items,id)=>items.find(x=>x.id===id);
const unique=a=>[...new Set(a)];
let state={books:[],active:''},failed=false,locked=false,saved='',version,tab='write',side='evidence',scale=18,mark=true,focused=false;
let b,c,terms,scan,sources,hits,keys,filter='',type='全部',year=0,spot='ca',big=1,actionSave,notifyTimer,overlayHistory=[],screen='';
const positions=new WeakMap();
let renderedChapter=null;
const nav=[['write','书稿'],['archive','史料库'],['users','人地志'],['time','编年'],['map','舆图']];
function notify(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(notifyTimer);notifyTimer=setTimeout(()=>$('toast').classList.remove('show'),3000)}
function load(){
 try{
   const raw=localStorage.getItem(storeKey);
   if(raw){let parsed=JSON.parse(raw);parsed.books.forEach(D.validate);if(!one(parsed.books,parsed.active))throw Error();state=parsed;version=state.version}
 }catch{failed=true;locked=true}
 if(!state.books.length){let ex=D.example();state={books:[ex],active:ex.id}}
 sync();
}
function sync(){
 b=one(state.books,state.active);c=one(b.chapters,b.active);terms=[...Sources.people,...Sources.places,...b.terms];scan=D.matcher(terms);
 sources=[...Sources.events,...b.sources.map(s=>({...s,ids:unique(scan(s.body).map(x=>x.id))}))];
}
function status(){
 if($('saved'))$('saved').innerHTML=failed?I('warn')+'未保存 · 请备份':I('check',15)+(saved?'已保存 '+saved:'本地自动保存');
 $('saved')?.classList.toggle('risk',failed);
}
function save(){
 try{
  if(locked)throw Error();
  const previous=localStorage.getItem(storeKey);
  if((previous?JSON.parse(previous).version:undefined)!==version){locked=true;throw Error()}
  const v=D.id();localStorage.setItem(storeKey,JSON.stringify({...state,version:v}));version=v;
  failed=false;saved=new Date().toTimeString().slice(0,5);
 }catch{if(!failed)notify('本地写入失败或另一页已更新，请先导出本书备份。');failed=true}
 status();
}
window.addEventListener('storage',e=>{if((e.key===storeKey||!e.key)&&e.storageArea===localStorage){locked=failed=true;status();notify('另一页改动了书库。请导出当前书稿再刷新。')}});
window.addEventListener('beforeunload',e=>{if(failed){e.preventDefault();e.returnValue=true}});
function header(){
 $('top').innerHTML=`<div class="brand">${Art.seal}<b>山河笺</b></div><nav>${nav.map(([k,t])=>btn('nav',I(k,18)+t,k===tab?'selected':'',k)).join('')}</nav>
 <div class="tools">${btn('search',I('search')+'<span>搜索</span><kbd>Ctrl K</kbd>','searchbar')}${icon('guide','archive','使用指南与史料说明')}${btn('backup',I('save')+'<span>导入导出</span>','stroke','','导入导出')}</div>`;
}
function bookBanner(){return btn('books',Art.landscape+`<span class="bookinfo"><small>${b.demo?'示例书稿':'我的书稿'}　${I('down',14)}</small><b>${esc(b.title)}</b></span>`,'bookbanner','','切换或新建书稿')}
function chapterList(){
 return b.chapters.map((x,j)=>btn('chapter',`<span class="num">${String(j+1).padStart(2,'0')}</span><span class="cut">${esc(x.title||'未命名章节')}</span><span class="dot d${x.status}" title="${x.status}"></span>`,'chapter '+(x===c?'active':''),x.id,x.title||'未命名章节')).join('')
}
function compose(){
 const j=b.chapters.indexOf(c);
 return `<div class="workdesk">
 <aside id="left">${bookBanner()}<div class="railtitle"><b>章节目录</b><small>${b.chapters.length}</small><span class="grow"></span>${icon('new','plus','新增章节')}</div>
 <div class="chapters" id="chapters">${chapterList()}</div>
 ${btn('new',I('plus',16)+'新建章节','addchapter')}
 <div class="shelf">${btn('books',I('layers',16)+'切换或新建书稿','textbtn')}</div><div class="bookstats"><div><span>全书字数</span><b id="whole"></b></div><div><span>定稿章节</span><b>${b.chapters.filter(c=>c.status==='定稿').length} / ${b.chapters.length}</b></div></div></aside>
 <section id="paper">
 <div class="bar"><div class="trail">${btn('books',esc(b.title),'cut')}<span> / </span>${btn('chapters','第'+D.cn(j+1)+'章'+I('down',13))}</div><div class="grow"></div>
 ${icon('toggle','tag','开关实体着色','','marked '+(mark?'enabled':''))}${icon('size','text','字体和字号')}${icon('focus','focus',focused?'退出专注':'专注写作')}${icon('manage','more','章节操作')}</div>
 <div class="draft"><input id="title" aria-label="章节标题" placeholder="输入章节标题" maxlength="150" value="${esc(c.title)}">
 <div class="meta">${btn('date',I('calendar',15)+esc(D.when(c.date))+' · '+Math.floor(c.date/100)+I('down',13),'date')}<select aria-label="章节状态" id="status">${opts(['构思','草稿','定稿'],c.status)}</select><span id="cnt"></span><span id="saved"></span></div>
 <div id="editor" style="--size:${scale}px"><div class="layer" id="highlight" aria-hidden="true"></div><textarea id="body" aria-label="小说正文" spellcheck="false" placeholder="写下这一章的第一句话……"></textarea></div>
 <div class="bottom"><span class="subtle" id="selectHint">选中词句可查证或建条目</span><span class="grow"></span>${btn('lookup',I('search',15)+'查证')}${btn('capture',I('plus',15)+'记入人地志')}${btn('aside',I('layers',16)+'考据','mobile')}</div></div>
 </section>
 <aside id="right"><div class="bar tabs">${[['evidence','随文考据'],['notes','章笺'],['check','校勘']].map(([k,t])=>btn('side',t+(k==='check'?'<span id="warnCount"></span>':''),side===k?'selected':'',k)).join('')}${icon('aside','close','关闭考据','','mobile')}</div><div id="context"></div></aside>
 </div>`;
}
function show(){
 const previous=$('body');
 if(previous&&renderedChapter)positions.set(renderedChapter,[previous.selectionStart,previous.selectionEnd,previous.scrollTop]);
 renderedChapter=null;
 document.body.classList.toggle('focus',focused&&tab==='write');header();
 if(tab==='write'){
   $('main').innerHTML=compose();$('body').value=c.body;
   $('chapters').querySelector('.active')?.scrollIntoView({block:'nearest'});
   $('body').addEventListener('scroll',mirror);
   $('body').addEventListener('dblclick',()=>{const h=inside();if(h)detail(h.id)});
   update();status();renderedChapter=c;
   if(positions.has(c)){
    const [start,end,top]=positions.get(c);
    $('body').setSelectionRange(start,end);$('body').scrollTop=top;mirror()
   }
 }else library();
}
function mirror(){$('highlight').scrollTop=$('body').scrollTop}
function marked(text,arr,interactive=false){
 let html='',p=0;
 for(const x of arr){
   let v=esc(text.slice(x.start,x.end)),cl=x.term.kind==='地'?'place':'person';
   html+=esc(text.slice(p,x.start))+(interactive?btn('entity',v,'inline '+cl,x.id):`<mark class="${cl}">${v}</mark>`);
   p=x.end;
 }
 return html+esc(text.slice(p));
}
function update(){
 hits=scan(c.body);keys=unique(hits.map(h=>h.id));
 $('cnt').textContent=D.count(c.body).toLocaleString()+' 字';
 $('whole').textContent=b.chapters.reduce((a,t)=>a+chapterCount(t),0).toLocaleString();
 $('highlight').innerHTML=mark?marked(c.body,hits)+'\n':'';
 mirror();if(side!=='notes')context();else if(!$('note'))context();else $('warnCount').textContent=D.warnings(c,hits).length||'';
}
function chapterCount(x){
 if(!lengths.has(x)||lengths.get(x).body!==x.body)lengths.set(x,{body:x.body,n:D.count(x.body)});
 return lengths.get(x).n;
}
function inside(){
 const area=$('body');
 return hits.find(x=>x.start<=area.selectionStart&&area.selectionStart<x.end&&area.selectionEnd<=x.end);
}
const getSelected=()=>{const el=$('body');return el.value.slice(el.selectionStart,el.selectionEnd).trim()};
function selectRange(from,to){
 if(tab!=='write')go('write');
 $('right').classList.remove('open');
 const el=$('body');el.focus();el.setSelectionRange(from,to);
 const measure=document.createElement('span');measure.textContent=c.body.slice(0,from);const hl=$('highlight');
 hl.replaceChildren(measure,document.createTextNode('▏'));let y=measure.getClientRects();let offset=y.length?y[y.length-1].bottom-hl.getBoundingClientRect().top+hl.scrollTop:0;
 hl.innerHTML=mark?marked(c.body,hits)+'\n':'';el.scrollTop=Math.max(0,offset-el.clientHeight*.38);mirror();
}
const tag=t=>btn('entity',esc(t.name)+(t.origin==='虚构'?'<sup>虚</sup>':''),'tag '+(t.kind==='地'?'place':'person'),t.id);
const tagList=ids=>unique(ids).map(k=>one(terms,k)).filter(Boolean).map(tag).join('');
function sourceName(s){return s.vol?'《资治通鉴》卷'+s.vol:s.source||'自录资料'}
function row(s){
 return btn('source',`<span class="rowTop"><span>${esc(D.when(s.date))}</span><small>${esc(s.vol?'卷'+s.vol:'自录')}</small>${c.pins.includes(s.id)?I('pin',14):''}</span><b>${esc(s.title)}</b><span class="preview">${esc(s.body)}</span>`,'srow',s.id);
}
function context(){
 const panel=$('context'),checks=D.warnings(c,hits);
 if($('warnCount'))$('warnCount').textContent=checks.length?' '+checks.length:'';
 document.querySelectorAll('[data-a=side]').forEach(el=>el.classList.toggle('selected',el.dataset.k===side));
 if(side==='notes'){
   const list=c.pins.map(k=>one(sources,k)).filter(Boolean);
   panel.innerHTML=`<div class="sub"><b>本章构思</b><small>独立于正文</small></div><textarea id="note" placeholder="记下伏笔、人物动机、待考问题……"></textarea><div class="sub"><b>所引史料</b><small>${list.length} 条</small></div>${list.map(row).join('')||empty('打开一条史料，点“钉入本章”。')}${btn('nav','浏览史料库'+I('right',14),'textbtn','archive')}`;
   $('note').value=c.note;return;
 }
 if(side==='check'){
   panel.innerHTML=`<div class="sub"><b>时间核对</b><small>${esc(D.when(c.date))}</small></div>${checks.map(({h,msg})=>btn('range',I('warn',17)+esc(msg),'alert',h.start+':'+h.end)).join('')||empty('暂未触发已知的日期规则。')}
    <p class="fine">按人物生卒、年号与兴元府改名时间提示。仅检查已录入的规则，回忆与架空情节请自行辨别。</p><div class="sub"><b>本月史事</b></div>${sources.filter(s=>s.date===c.date).map(row).join('')||empty('本月暂无史料，可自行录入。')}`;return;
 }
 const people=keys.filter(k=>one(terms,k).kind==='人'),places=keys.filter(k=>one(terms,k).kind==='地');
 let related=sources.filter(s=>c.pins.includes(s.id)||s.date===c.date||s.ids.some(k=>keys.includes(k))).sort((a,b)=>D.rank(b,c.date,keys,c.pins)-D.rank(a,c.date,keys,c.pins));
 const mapped=places.filter(k=>one(terms,k).x!=null);
 panel.innerHTML=`<div class="sub"><b>本章提及</b><small>${keys.length} 个词条</small>${icon('term','plus','新建人物或地点')}</div>
 ${[["人物",people],["地名",places]].map(([t,a])=>`<div class="tagrow"><span>${t}</span><div class="tags">${a.length?tagList(a):'<small>暂无匹配</small>'}</div></div>`).join('')}
 <div class="sub maphead"><b>关中舆图</b><small>示意</small>${btn('expand',I('focus',15),'icon',mapped[0]||'ca','展开舆图')}</div>
 ${chart(mapped[0]||'',mapped,true)}
 <div class="sub"><b>相关史料</b>${btn('nav','全部'+I('right',14),'link','archive')}</div>${related.slice(0,6).map(row).join('')||empty('暂无相关史料，可自行录入。')}`;
}
function chart(selected,linked,mini=false,picking=false,pt=null){
 const dots=terms.filter(t=>t.kind==='地'&&t.x!=null&&(!mini||linked.includes(t.id)||['ca','ft','hz','tg','fx','lzhou','lt'].includes(t.id)));
 return `<div class="chart ${mini?'mini':''} ${picking?'picker':''}" ${picking?'id="pick"':''}>${Art.base}${dots.map(t=>{
  const cls='point '+(selected===t.id?'current':linked.includes(t.id)?'mentioned':'')+(t.x>82?' reverse':'')+(t.id==='xy'||t.id==='dwei'||t.id==='lt'?' below':'');
  return `<button type="button" class="${cls}" style="left:${t.x}%;top:${t.y}%" data-a="${picking?'pick':mini?'entity':'spot'}" data-k="${t.id}" title="${esc(t.name)}"><span>${esc(t.name)}</span></button>`;
 }).join('')}${picking?'<i id="cross" style="'+(pt?'left:'+pt[0]+'%;top:'+pt[1]+'%':'display:none')+'"></i>':''}</div>`;
}
function go(where){
 tab=where;focused=false;filter='';type='全部';year=0;big=1;show();
}
function jump(id){b.active=id;side='evidence';sync();save();go('write')}
function pageTitle(){return {archive:'史料库',time:'史事编年',users:'人地志',map:'关中舆图'}[tab]}
function library(){
 $('main').innerHTML=`<section class="library"><div class="pagehead"><div><small>${esc(b.title)}　/　${esc(c.title||'未命名章节')}</small><h1>${pageTitle()}</h1></div><div class="tools">${tab==='users'?btn('term',I('plus')+'新建词条','primary'):tab==='map'?btn('term',I('plus')+'标记地点','primary','place'):btn('addsource',I('plus')+'录入史料','primary')}${btn('nav','返回书稿','stroke','write')}</div></div>
 <div class="filters">${tab==='map'?'':I('search')+'<input id="filter" placeholder="检索名称、正文或别名…" aria-label="页内搜索">'}<div id="filters"></div></div><div id="results"></div></section>`;
 results();
}
function matchQuery(s,q){return D.norm(s).includes(D.norm(q.trim()))}
function includesSource(s,q){
 return matchQuery([s.title,s.body,s.quote,sourceName(s),D.when(s.date),s.date,...s.ids.map(k=>{let t=one(terms,k);return t?t.name+t.aliases:''})].join(' '),q);
}
function results(){
 const out=$('results'),ff=$('filters');
 let years=unique([783,784,785,...sources.filter(x=>x.date).map(x=>Math.floor(x.date/100))]).sort((a,b)=>a-b);
 ff.innerHTML=tab==='users'?['全部','人物','地名','自建'].map(t=>btn('type',t,t===type?'chosen':'',t)).join(''):tab==='map'?'<small>地点位置与河道均为示意，不能据此估算里程。</small>':`<select id="year" aria-label="年份"><option value="0">全部年份</option>${years.map(y=>`<option value="${y}" ${year===y?'selected':''}>${y}　${D.era(y)}</option>`).join('')}</select>`+['全部','本章所引','自录'].map(t=>btn('type',t,t===type?'chosen':'',t)).join('');
 if(tab==='users'){
   const list=terms.filter(t=>matchQuery(t.name+' '+t.aliases+' '+t.desc,filter)&&(type==='全部'||type.startsWith(t.kind)||type==='自建'&&b.terms.includes(t)));
   out.innerHTML=`<p class="fine">${list.length} 个条目　·　点开可查书稿中的原句及关联史事</p><div class="cards">${list.map(t=>btn('entity',`<span class="rowTop">${I(t.kind==='人'?'users':'pos')}${t.kind==='人'?'人物':'地点'} · ${t.origin}</span><b>${esc(t.name)}</b><span class="preview">${esc(t.desc||t.aliases||'暂无说明')}</span>`,'card',t.id)).join('')||empty('没有匹配的条目。')}</div>`;
 }else if(tab==='map'){
   let t=one(terms,spot)||one(terms,'ca');
   const list=sources.filter(s=>s.ids.includes(t.id));
   out.innerHTML=`<div class="atlas"><section><div class="geoframe"><div id="surface" style="width:${big*100}%">${chart(t.id,unique(scan(c.body).map(h=>h.id)))}</div></div>
   <div class="bottom">${btn('zoom','−','stroke','-1')}${btn('zoom',Math.round(big*100)+'%','link','0')}${btn('zoom','＋','stroke','1')}<span class="grow"></span><small>朱色为选中地点　绿色为本章提及</small></div><div class="tags">${terms.filter(x=>x.kind==='地'&&x.x!=null).map(x=>btn('spot',esc(x.name),'tag place',x.id)).join('')}</div></section>
   <div class="atlasSide"><h2>${esc(t.name)}${icon('entity','right','查阅地名及书稿原句',t.id)}</h2><p>${esc(t.desc)}</p>${chapterRefs(t.id)}<div class="sub"><b>相关史事</b><small>${list.length} 条</small></div>${list.map(row).join('')||empty('尚无相关史料。')}</div></div>`;
 }else{
   const list=sources.filter(s=>(!year||year===Math.floor(s.date/100))&&(type==='全部'||type==='本章所引'&&c.pins.includes(s.id)||type==='自录'&&!s.vol)&&includesSource(s,filter)).sort((a,b)=>(a.date||Infinity)-(b.date||Infinity));
   let data='';
   if(tab==='archive')data=`<div class="cards">${list.map(row).join('')}</div>`;
   else for(let d of unique(list.map(s=>s.date))){
      data+=`<div class="timeline ${d===c.date?'now':''}"><div><b>${D.when(d)}</b><small>${d?Math.floor(d/100)+' 年':''} ${d===c.date?'· 本章':''}</small></div><div>${list.filter(s=>s.date===d).map(row).join('')}</div></div>`;
   }
   out.innerHTML=`<p class="fine">${list.length} 条　·　史料按传统月序排列，摘要为编写者转述。点击查看出处与原文短引。</p>${list.length?data:empty('此条件下暂无资料。')}`;
 }
}


function dialog(title,html,fn=null,label='保存'){
 actionSave=fn;
 modal.innerHTML=`<div class="modalHead">${overlayHistory.length?icon('back','back','返回'):''}<h2 id="modalTitle">${esc(title)}</h2>${icon('close','close','关闭')}</div><form id="form"><div class="modalBody">${html}</div>${fn?`<div class="actions">${btn('close','取消','stroke')}<button class="primary" type="submit">${label}</button></div>`:''}</form>`;
 if(!modal.open)modal.showModal();
 modal.querySelector('.modalBody').scrollTop=0;modal.querySelector('input,textarea')?.focus()
}
function route(key,task){
 if(modal.open&&screen&&screen!==key)overlayHistory.push(screen);
 screen=key;task()
}
function close(){modal.close();overlayHistory=[];screen='';actionSave=null}
function previous(){let k=overlayHistory.pop();screen='';let a=k.slice(2);if(k[0]==='s')source(a);else if(k[0]==='t')detail(a);else search(a)}
function chapterRefs(id){
 let html='',num=0;
 for(const x of b.chapters){
  if(num>=60)break;
  for(const m of D.sentences(x.body,scan(x.body),id)){
   if(num++>=60)break;
   html+=btn('locate',`<small>${esc(x.title||'未命名章节')} · 第 ${Array.from(x.body.slice(0,m.start)).length+1} 字</small><span>${esc(m.text)}</span>`,'ref',x.id+':'+m.start+':'+m.end);
  }
 }
 let out=html?'<div class="sub"><b>书稿原句</b><small>最多显示 60 处</small></div>'+html:'';
 let refs='';
 num=0;
 for(const s of sources.filter(x=>!x.vol&&x.ids.includes(id))){
  if(num>=40)break;
  for(const m of D.sentences(s.body,scan(s.body),id)){
   if(num++>=40)break;
   refs+=btn('passage','<small>'+esc(s.title)+' · '+esc(s.source)+'</small><span>'+esc(m.text)+'</span>','ref',[s.id,m.start,m.end].join(':'));
  }
 }
 return out+(refs?'<div class="sub"><b>自录史料原句</b><small>最多显示 40 处</small></div>'+refs:'');
}
function detail(id){
 const t=one(terms,id);if(!t)return;
 let relates=sources.filter(s=>s.ids.includes(id));
 const freq=new Map();
 for(const s of relates)for(const k of s.ids)if(k!==id)freq.set(k,(freq.get(k)||0)+1);
 const neighbors=[...freq.keys()].sort((p,q)=>freq.get(q)-freq.get(p)).slice(0,10);
 route('t:'+id,()=>dialog(t.name,`<div class="modalTools"><small>${t.kind==='人'?'人物':'地点'}　·　${t.origin}${t.end?'　·　卒于'+D.when(t.end):''}</small><span class="grow"></span>
 ${b.terms.includes(t)?btn('term',I('write',15)+'编辑','stroke',t.id):''}
 ${t.kind==='地'&&t.x!=null?btn('expand','舆图定位','primary',id):''}</div>
 ${t.aliases?'<p class="fine">别名或异写　'+esc(t.aliases)+'</p>':''}<p class="prose">${esc(t.desc||'尚未填写说明。')}</p>
 ${neighbors.length?'<div class="sub"><b>同条史料关联</b><small>仅表示共现</small></div><div class="tags">'+tagList(neighbors)+'</div>':''}
 ${chapterRefs(id)}<div class="sub"><b>相关史料</b><small>${relates.length} 条</small></div>${relates.map(row).join('')||empty('暂无史料，试试录入自己的摘抄。')}`));
}
const url=vol=>'https://zh.wikisource.org/zh/'+encodeURIComponent('資治通鑑_(維基文庫點校本)')+'/'+encodeURIComponent('卷'+vol);
function source(id){
 const s=one(sources,id),pinned=c.pins.includes(id);
 route('s:'+id,()=>dialog(s.title,`<div class="modalTools"><span class="rust">${D.when(s.date)} ${s.date?' · '+Math.floor(s.date/100):''}</span> <span class="grow"></span>${s.vol?'':icon('editSource','write','编辑摘抄',s.id)}
 ${btn('pin',I(pinned?'check':'pin',15)+(pinned?'移出本章':'钉入本章'),pinned?'stroke':'primary',s.id)}</div>
 <p class="fine">${esc(sourceName(s))}　${s.vol?'<a href="'+url(s.vol)+'" target="_blank" rel="noopener noreferrer">查阅卷文 '+I('ext',13)+'</a>':''}</p>
 <div class="label">${s.vol?'史事摘要':'自录资料 · 按原样显示'}</div><p class="prose">${marked(s.body,scan(s.body),true)}</p>
 ${s.quote?'<blockquote>'+esc(s.quote)+'<small>原文短引 · '+esc(sourceName(s))+'</small></blockquote>':''}
 ${s.hint?'<div class="tip"><b>写作提示</b>'+esc(s.hint)+'</div>':''}
 <div class="sub"><b>关联人地</b></div><div class="tags">${tagList(s.ids)||'尚无匹配'}</div>
 <div class="sub"><b>当前章节</b><small>${esc(c.title||'未命名章节')}</small></div><div class="modalTools">${btn('append','摘入章笺','stroke',id)}${s.date?btn('setDate','将本章设为该月','stroke',s.id):''}</div>`));
}
function books(){
 dialog('我的书稿',`<p class="fine">每本书单独保存章节、自建词条和史料。示例中的杜衡及其故事均为虚构。</p>${state.books.map(x=>btn('book',`<b>${esc(x.title)}</b><small>${x.demo?'示例 · ':''}${x.chapters.length} 章</small>${b===x?I('check'):I('right')}`,'pickbook',x.id)).join('')}
 <div class="modalTools">${btn('rename','修改本书书名','stroke')}${btn('backup','导入导出','stroke')}</div>
 <hr>${field('新建书稿',inp('title','','required maxlength="120" placeholder="新书名"'))}`,f=>{
 let title=f.get('title').trim();if(!title)throw Error('请填写书名');addBook(D.book(title))
 },'新建空白书稿')
}
function addBook(x){state.books.push(x);state.active=x.id;sync();save();close();side='evidence';spot='ca';go('write')}
function dateSelect(d,maybe=false){
 return `<div class="pair">${field('公元年份',inp('year',d?Math.floor(d/100):'',`type="number" min="1" max="9999" ${maybe?'placeholder="可留空"':'required'}`))}
 ${field('传统月序','<select name="month">'+Array.from({length:12},(_,i)=>`<option value="${i+1}" ${i+1===d%100?'selected':''}>${i?D.cn(i+1):'正'}月</option>`).join('')+'</select>')}</div>`
}
const dateRead=f=>f.get('year')?Number(f.get('year'))*100+Number(f.get('month')):0;
function newChapter(){
 dialog('新建章节',field('章节标题',inp('title','','maxlength="150" placeholder="可稍后填写"'))+dateSelect(c.date)+field('本章构思',ta('note','','placeholder="可选，不计入正文字数"')),f=>{
   const x=D.chapter(dateRead(f),f.get('title').trim());x.note=f.get('note');b.chapters.push(x);close();jump(x.id);$('body').focus()
 },'开始写作')
}
function manage(){
 const n=b.chapters.indexOf(c);
 dialog('章节操作',`<p>第${D.cn(n+1)}章　${esc(c.title)}</p><div class="modalTools">${n?btn('move','上移一章','stroke','-1'):''}${n<b.chapters.length-1?btn('move','下移一章','stroke','1'):''}${btn('duplicate','复制本章','stroke')}${btn('chapterMD','导出正文','stroke')}${b.chapters.length>1?btn('remove','删除本章','danger'):''}</div>`)
}
function refresh(){sync();save();close();show()}

function termForm(key='',preset=''){
 const old=one(b.terms,key),t=old||{kind:key==='place'?'地':'人',name:preset,origin:'待考',aliases:'',desc:''};
 let pt=t.x!=null?[t.x,t.y]:null;
 dialog(old?'编辑词条':'新建词条',`<div class="pair">${field('名称',inp('name',t.name,'required maxlength="50"'))}${field('类型','<select name="kind" id="kind">'+opts(['人','地'],t.kind)+'</select>')}</div>
 <div class="pair">${field('异写或别名',inp('aliases',t.aliases,'maxlength="300" placeholder="用空格或顿号分开"'))}${field('性质','<select name="origin">'+opts(['待考','史料','虚构'],t.origin)+'</select>')}</div>
 ${field('说明与依据',ta('desc',t.desc,'placeholder="人物动机、地点沿革，或所据书名与卷次"'))}
 <section id="who" ${t.kind==='地'?'hidden':''}><div class="pair">${field('出生年月（可选）',inp('start',t.start,'type="number" placeholder="如 75204"'))}${field('去世年月（可选）',inp('end',t.end,'type="number" placeholder="如 78508"'))}</div><small>用年份接两位月份，如 78508 表示贞元元年八月。</small></section>
 <section id="where" ${t.kind==='人'?'hidden':''}><p class="fine">可点击示意图放置标记。${btn('clearpoint','清除标记','link')}</p>${chart('',[],false,true,pt)}</section>
 ${old?btn('dropTerm','删除自建词条','danger',old.id):''}`,f=>{
   let name=f.get('name').trim(),kind=f.get('kind'),aliases=f.get('aliases').trim();
   if(!name)throw Error('请填写名称');
   const rec={id:old?old.id:D.id(),name,kind,aliases,desc:f.get('desc'),origin:f.get('origin')};
   let words=D.names(rec).map(D.norm);
   const clash=terms.find(z=>z!==old&&D.names(z).some(n=>words.includes(D.norm(n))));
   if(clash)throw Error('名称或别名已归入「'+clash.name+'」');
   if(kind==='人'){
    for(let k of ['start','end'])if(f.get(k)){let v=Number(f.get(k));if(!D.validDate(v))throw Error('年月请写成 78508 这样的数字');rec[k]=v}
    if(rec.start>rec.end)throw Error('出生年月晚于去世年月')
   }else if(pt){[rec.x,rec.y]=pt}
   if(old)b.terms[b.terms.indexOf(old)]=rec;else b.terms.push(rec);
   if(spot===rec.id&&rec.x==null)spot='ca';
   refresh();notify('已更新本书词表')
 },'保存词条');
 $('kind').onchange=()=>{$('where').hidden=$('kind').value==='人';$('who').hidden=!$('where').hidden};
 $('pick').onclick=e=>{
   let r=$('pick').getBoundingClientRect();
   pt=[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height].map(x=>Math.max(2,Math.min(98,Math.round(x*1000)/10)));
   $('cross').style.cssText='left:'+pt[0]+'%;top:'+pt[1]+'%';
 };
 modal.querySelector('[data-a=clearpoint]').onclick=()=>{pt=null;$('cross').style.display='none'};
}
function sourceForm(id=''){
 const s=one(b.sources,id);
 dialog(s?'编辑资料':'录入史料',`${field('标题',inp('title',s?.title,'maxlength="180" required placeholder="如 朔方军的行程"'))}${field('出处',inp('source',s?.source,'maxlength="300" required placeholder="书名、卷次或校勘说明"'))}
 ${dateSelect(s?.date||0,true)}${field('文本',ta('body',s?.body,'required id="excerpt" class="long" placeholder="粘贴原文，保存后会按本书词表标注人地。"'))}
 <div class="modalTools">${btn('readtxt',I('upload')+'读入 TXT / MD','stroke')}<small>UTF-8，单次最多 1 MB</small>${s?btn('dropSource','删除资料','danger',s.id):''}</div>`,f=>{
   const item={id:s?s.id:D.id(),title:f.get('title').trim(),source:f.get('source').trim(),date:dateRead(f),ids:[],body:f.get('body').trim()};
   if(!item.body||!item.title||!item.source)throw Error('请填写标题、出处和文本');
   if(s)Object.assign(s,item);else b.sources.push(item);
   type='全部';year=0;filter='';refresh();source(item.id)
 },'保存并标注');
}
function search(q=''){
 route('q:'+q,()=>dialog('全书搜索',`<input class="global" id="query" placeholder="搜索书稿、章笺、人地、史料…" value="${esc(q)}"><div id="found"></div>`));
 searchResults(q)
}
function searchResults(q){
 screen='q:'+q;let word=q.trim();
 if(!word){$('found').innerHTML='<p class="fine">试试搜索一位人物或一个地点</p><div class="tags">'+tagList(['ca','ft','lh','ls','dx'])+'</div>';return}
 let chapters='';
 for(const x of b.chapters){
  const j=D.norm(x.body).indexOf(D.norm(word));
  if(j>=0||matchQuery(x.title+' '+x.note,word))chapters+=btn('locate','<small>书稿 · '+esc(x.title||'无题')+'</small><span>'+esc(j>=0?x.body.slice(Math.max(j-14,0),j+34):x.note.slice(0,70))+'</span>','ref',[x.id,Math.max(j,0),j>=0?j+word.length:0].join(':'));
 }
 const all=terms.filter(t=>matchQuery(t.name+' '+t.aliases+' '+t.desc,word)).map(tag).join('');
 const ss=sources.filter(s=>includesSource(s,word)).map(row).join('');
 $('found').innerHTML='<div class="tags">'+all+'</div>'+chapters+ss+(all||chapters||ss?'':empty('没有匹配内容'));
}
function backup(){
 dialog('导入导出',`<p class="prose">当前书稿　<b>${esc(b.title)}</b> · ${b.chapters.length} 章</p>
 <div class="modalTools">${btn('json',I('save')+'本书备份 JSON','primary')}${btn('md','全书 Markdown','stroke')}${btn('chapterMD','本章正文','stroke')}</div>
 <p class="fine">备份包含章节、章笺、引用、自建词条与自录史料。Markdown 只含书名、章名和正文。</p>
 <hr>${btn('import',I('upload')+'从 JSON 导入副本','stroke')}<p class="fine">导入会新建书稿，不会覆盖原书。请定期导出备份，尤其是更换浏览器、移动文件、清理缓存之前。</p>`)
}
function download(action){
 const json=action==='json',single=action==='chapterMD';
 const text=json?JSON.stringify({format:'shanhe/1',book:b},null,2):single?c.body:'# '+b.title+'\n\n'+b.chapters.map((x,j)=>'## 第'+D.cn(j+1)+'章　'+x.title+'\n\n'+x.body).join('\n\n');
 const link=document.createElement('a');link.download=((single?c.title:b.title)||'书稿').replace(/[\\/:*?"<>|]/g,'_')+(json?'-'+new Date().toISOString().slice(0,10)+'.json':single?'.txt':'.md');
 link.href=URL.createObjectURL(new Blob([text],{type:json?'application/json':'text/plain;charset=utf-8'}));
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2500)
}
function guide(){
 dialog('山河笺 · 使用指南',`<div class="prose"><h3>从一章开始</h3>点左上书封，给自己的新书取名。单击章节下方的年月，按史事的传统月序设置时间。正文自动按本书词表匹配，双击标记可查人地。选中陌生词，点“记入人地志”。<h3>留下证据</h3>点史料的“钉入本章”，即可在章笺回看。编年与舆图支持反查，地图仅示相对方位。校勘只作提示，不会改动正文。<h3>史料范围</h3>内置司马光《资治通鉴》卷 228–232 选事，原文短引参照维基文库点校本，卷文链接需联网。摘要、人物简介和写作提示为整理文字。月份为条目归档，跨月事件请看原卷。内置年号只对照 780–805 年德宗时期，未细分闰月和 805 年内改元。
 <h3>保管书稿</h3>所有内容保存在此浏览器的本地存储。Ctrl + S 保存，Ctrl + K 搜索，Esc 退出专注。请另存 JSON 备份，尤其在更换打开方式之前。</div>`)
}


function error(msg){
 if(!modal.open)return notify(msg);
 let el=$('problem');if(!el){el=document.createElement('div');el.id='problem';$('form').prepend(el)}
 el.textContent=msg;
}
function deleteAsk(label,fn){
 dialog('确认删除',`删除「${esc(label)}」后无法撤销。建议先导出备份。`,()=>{fn();refresh()},'确认删除')
}
function focusMode(){
 focused=!focused;document.body.classList.toggle('focus',focused);
 const f=document.querySelector('[data-a=focus]');f.title=focused?'退出专注':'专注写作';f.setAttribute('aria-label',f.title);
 $('body').focus();mirror()
}
function handle(a,k){
 switch(a){
 case 'nav':close();go(k);break;
 case 'new':close();newChapter();break;
 case 'books':books();break;
 case 'book':state.active=k;spot='ca';side='evidence';close();sync();save();go('write');break;
 case 'rename':dialog('修改书名',field('书名',inp('name',b.title,'maxlength="120" required')),f=>{let name=f.get('name').trim();if(!name)throw Error('请输入书名');b.title=name;refresh()});break;
 case 'chapters':dialog('章节目录',chapterList()+btn('new',I('plus')+'新建章节','textbtn'));break;
 case 'chapter':close();jump(k);break;
 case 'date':dialog('本章时间',dateSelect(c.date)+'<p class="fine">按传统月序标记，不作公历月份换算。调整后，相关史料和校勘提示会随之更新。</p>',f=>{c.date=dateRead(f);refresh()});break;
 case 'manage':manage();break;
 case 'move':{let j=b.chapters.indexOf(c);b.chapters.splice(j,1);b.chapters.splice(j+Number(k),0,c);refresh();break}
 case 'duplicate':{let x=structuredClone(c);x.id=D.id();x.title=(c.title.slice(0,145)+' 副本');x.status='草稿';b.chapters.splice(b.chapters.indexOf(c)+1,0,x);close();jump(x.id);break}
 case 'remove':if(b.chapters.length>1)deleteAsk(c.title||'未命名章节',()=>{b.chapters.splice(b.chapters.indexOf(c),1);b.active=b.chapters[0].id});break;
 case 'close':close();break;
 case 'back':previous();break;
 case 'entity':detail(k);break;
 case 'term':termForm(k);break;
 case 'dropTerm':deleteAsk(one(b.terms,k).name,()=>{b.terms=b.terms.filter(x=>x.id!==k);if(spot===k)spot='ca'});break;
 case 'capture':termForm('',getSelected().slice(0,50));break;
 case 'lookup':{const t=inside();if(t)detail(t.id);else search(getSelected().slice(0,100));break}
 case 'locate':{let [id,start,end]=k.split(':');close();jump(id);selectRange(+start,+end);break}
 case 'range':selectRange(...k.split(':').map(Number));break;
 case 'expand':spot=k;close();go('map');break;
 case 'spot':{let g=document.querySelector('.geoframe'),x=g.scrollLeft,y=g.scrollTop;spot=k;results();g=document.querySelector('.geoframe');g.scrollLeft=x;g.scrollTop=y;break}
 case 'zoom':{big=k==='0'?1:Math.max(1,Math.min(3,big+.5*Number(k)));results();document.querySelector('.point.current')?.scrollIntoView({block:'nearest',inline:'center'});break}
 case 'type':type=k;results();break;
 case 'side':side=k;context();$('context').scrollTop=0;break;
 case 'aside':$('right').classList.toggle('open');break;
 case 'source':source(k);break;
 case 'passage':{
   let [id,start,end]=k.split(':');source(id);
   const text=one(sources,id).body;
   const prose=modal.querySelector('.prose');
   prose.innerHTML=esc(text.slice(0,+start))+'<strong id="targetWord">'+esc(text.slice(+start,+end))+'</strong>'+esc(text.slice(+end));
   $('targetWord').scrollIntoView({block:'center'});break;
 }
 case 'addsource':case 'editSource':sourceForm(k);break;
 case 'dropSource':deleteAsk(one(b.sources,k).title,()=>{b.sources=b.sources.filter(x=>x.id!==k);for(const x of b.chapters)x.pins=x.pins.filter(z=>z!==k)});break;
 case 'pin':c.pins=c.pins.includes(k)?c.pins.filter(x=>x!==k):[...c.pins,k];save();if(tab==='write')context();else results();source(k);break;
 case 'append':{const s=one(sources,k);c.note+=(c.note?'\n\n':'')+'【'+sourceName(s)+' · '+s.title+'】\n'+(s.quote?'「'+s.quote+'」\n':'')+(s.vol?'摘要：':'')+s.body;side='notes';save();close();go('write');$('right').classList.add('open');$('note').scrollTop=$('note').scrollHeight;break}
 case 'setDate':c.date=one(sources,k).date;save();close();go('write');break;
 case 'search':search();break;
 case 'size':dialog('正文字号','<div class="modalTools">'+[16,18,20,22,24].map(v=>btn('font',v+' px',scale===v?'primary':'stroke',v)).join('')+'</div>');break;
 case 'font':scale=Number(k);$('editor').style.setProperty('--size',scale+'px');close();mirror();break;
 case 'focus':focusMode();break;
 case 'toggle':mark=!mark;document.querySelector('[data-a=toggle]').classList.toggle('enabled',mark);$('highlight').innerHTML=mark?marked(c.body,hits)+'\n':'';mirror();break;
 case 'guide':guide();break;
 case 'backup':backup();break;
 case 'json':case 'md':case 'chapterMD':download(a);break;
 case 'import':$('restore').click();break;
 case 'readtxt':$('txt').click();break;
 }
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button[data-a]');if(!button)return;
 try{handle(button.dataset.a,button.dataset.k)}catch(err){error(err.message);console.error(err)}
});
modal.addEventListener('cancel',e=>{e.preventDefault();close()});
modal.addEventListener('submit',e=>{e.preventDefault();try{actionSave?.(new FormData(e.target))}catch(err){error(err.message)}});
document.addEventListener('input',e=>{
 const v=e.target.value;
 switch(e.target.id){
 case 'title':c.title=v;$('chapters').innerHTML=chapterList();save();break;
 case 'note':c.note=v;save();break;
 case 'body':c.body=v;save();update();break;
 case 'filter':filter=v;results();break;
 case 'query':searchResults(v);break;
 }
});
document.addEventListener('change',async e=>{
 const el=e.target;
 if(el.id==='status'){c.status=el.value;save();show()}
 if(el.id==='year'){year=Number(el.value);results()}
 if(!['restore','txt'].includes(el.id)||!el.files[0])return;
 const file=el.files[0];el.value='';
 try{
  if(el.id==='txt'){
   if(file.size>1000000)throw Error('文本超过 1 MB，请按卷拆分。');
   const data=await file.text();$('excerpt').value=data;
   const title=$('form').elements.namedItem('title');if(!title.value)title.value=file.name.slice(0,180);return;
  }
  if(file.size>20000000)throw Error('备份超过本版本 20 MB 的单文件限制。');
  let p=JSON.parse(await file.text());
  if(p.format!=='shanhe/1')throw Error('请选择山河笺 JSON 备份。');
  const x=D.validate(p.book);x.id=D.id();x.title=x.title.slice(0,114)+' · 导入';addBook(x);
  if(!failed)notify('已导入为独立副本');
 }catch(err){error(err instanceof SyntaxError?'无法解析 JSON 备份。':err.message)}
});
document.addEventListener('keydown',e=>{
 if(e.isComposing)return;
 if(e.key==='Escape'&&!modal.open&&tab==='write'){if($('right').classList.contains('open'))$('right').classList.remove('open');else if(focused)focusMode()}
 if(!modal.open&&(e.ctrlKey||e.metaKey)){
   if(e.key.toLowerCase()==='k'){e.preventDefault();search()}
   if(e.key.toLowerCase()==='s'){e.preventDefault();save();notify(failed?'保存失败，请导出 JSON 备份。':'已保存到本机浏览器')}
 }
});
const lengths=new WeakMap();
load();show();
if(failed)notify('未能读取本地存储，请勿覆盖原数据，先检查浏览器权限。');
})();
