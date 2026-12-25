// 小型组件测试替身。仅验证事件处理、状态和 HTML 输出，不模拟真实浏览器布局。
const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../dist/index.html'),'utf8');
const script=html.split('<script>')[1].split('</script>')[0];
function harness(cache=new Map()){
 const nodes=new Map(),handlers={};
 function node(id){
   const events={};let text='';
   const elem={id,events,value:'',open:false,style:{setProperty(){}},classList:{add(){},toggle(){},remove(){},contains(){return false}},
     addEventListener(k,f){events[k]=f},get innerHTML(){return text},set innerHTML(v){
       text=v;for(const match of v.matchAll(/\bid="([^"]+)"/g))if(!['modal','main','top'].includes(match[1]))nodes.set(match[1],node(match[1]));
     },querySelector(){return node('tmp')},showModal(){this.open=true},close(){this.open=false},focus(){},scrollIntoView(){},
     setSelectionRange(a,b){this.selectionStart=a;this.selectionEnd=b},replaceChildren(){},getClientRects(){return []},prepend(){},
     getBoundingClientRect(){return {top:0,left:0,width:400,height:260}}
   };return elem
 }
 for(const k of ['modal','main','top','toast','restore','txt'])nodes.set(k,node(k));
 const get=k=>nodes.get(k);
 const document={getElementById:get,body:node('root'),addEventListener(k,f){handlers[k]=f},
   querySelectorAll:()=>[],querySelector:()=>node('query'),createElement:()=>node('temp'),createTextNode:()=>node('tmp')};
 const localStorage={getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v)};
 vm.runInNewContext(script,{document,localStorage,window:node('window'),console:{error(e){throw e}},setTimeout(){},clearTimeout(){},structuredClone,FormData:class{constructor(obj){this.obj=obj}get(k){return this.obj[k]??''}}});
 const click=(a,k='')=>handlers.click({target:{closest:()=>({dataset:{a,k}})}});
 const input=(k,v)=>{const el=get(k);el.value=v;handlers.input({target:el})};
 const submit=obj=>get('modal').events.submit({preventDefault(){},target:obj});
 const state=()=>JSON.parse(cache.get('shanhe.v1'));
 const current=()=>state().books.find(b=>b.id===state().active);
 return {get,click,input,submit,current,state,cache,handlers}
}
test('离线单文件启动与五个工作区',()=>{
 assert.equal(html.split('</script>').length,2);
 assert.doesNotMatch(html,/<script[^>]+src=|<link[^>]+stylesheet/);
 const {get,click}=harness();assert.match(get('body').value,/杜衡/);assert.match(get('context').innerHTML,/姚令言/);
 for(const [k,t] of [['archive','泾原兵变'],['users','李晟'],['time','德宗还京'],['map','长安'],['write','本地']]){
  click('nav',k);if(k==='write')assert.match(get('saved').innerHTML,/本地/);else assert.ok(get('results').innerHTML.includes(t),k)
 }
 click('nav','map');assert.match(get('main').innerHTML,/关中舆图/);
 click('spot','ft');assert.match(get('results').innerHTML,/奉天围城/);
});
test('建书、建章、写正文、查错、引用与重载恢复',()=>{
 const {click,get,submit,input,current,cache}=harness();
 click('books');submit({title:'测试书稿'});assert.equal(current().title,'测试书稿');
 click('new');submit({title:'河中',year:'785',month:'8',note:'校对'});
 input('body','朱泚至河中。');click('side','check');assert.match(get('context').innerHTML,/已故/);
 click('side','notes');input('note','疑为传闻');click('source','s27');click('pin','s27');click('close');
 assert.equal(current().chapters[1].pins[0],'s27');
 const restored=harness(cache);assert.equal(restored.get('body').value,'朱泚至河中。');assert.equal(restored.current().chapters[1].note,'疑为传闻')
});
test('自录史料分句、地图与原句跳转',()=>{
 const {click,get,submit,current}=harness();
 click('nav','archive');click('addsource');submit({title:'试录',body:'至洛川。还洛川。',source:'手记'});
 click('close');click('term','place');get('pick').onclick({clientX:185,clientY:111});submit({kind:'地',name:'洛川',origin:'虚构',desc:'测试'});
 const x=current().terms.at(-1),s=current().sources[0];assert.equal(x.name,'洛川');
 click('expand',x.id);assert.match(get('results').innerHTML,/至洛川。/);assert.match(get('results').innerHTML,/还洛川。/);
 click('passage',s.id+':5:7');assert.match(get('modal').innerHTML,/试录/)
});
test('示例书与个人书稿隔离，正文可回查',()=>{
 const {get,click,submit,input,current,state}=harness();
 click('books');submit({title:'新书'});input('body','奉天，长安。');click('entity','ca');
 assert.match(get('modal').innerHTML,/奉天，长安。/);
 click('locate',current().active+':3:5');assert.equal(get('body').selectionStart,3);
 assert.equal(state().books.length,2);assert.equal(current().terms.length,0);
 click('search');input('query','長安');assert.match(get('found').innerHTML,/奉天，长安/)
});
test('两个窗口编辑时，检测旧版本并保留已保存稿件',()=>{
 const a=harness();a.input('body','旧稿');const b=harness(a.cache);
 a.input('body','新稿');b.input('body','冲突稿');assert.match(b.get('saved').innerHTML,/未保存/);
 assert.equal(a.current().chapters[0].body,'新稿')
});
test('在资料页和书稿间切换，恢复本章选段和滚动位置',()=>{
 const {get,click}=harness();
 get('body').setSelectionRange(12,18);get('body').scrollTop=74;
 click('nav','archive');click('nav','write');
 assert.equal(get('body').selectionStart,12);assert.equal(get('body').selectionEnd,18);
 assert.equal(get('body').scrollTop,74)
});
