const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const read=n=>fs.readFileSync(path.join(__dirname,'..','src',n),'utf8');
const {Desk:D,Sources:S}=new Function('module',read('seed.js')+'\n'+read('core.js')+'\nreturn {Desk,Sources}')({});
const terms=[...S.people,...S.places],scan=D.matcher(terms);
test('史料外键、图面坐标、卷次与月序',()=>{
 assert.deepEqual([S.events.length,S.people.length,S.places.length],[27,25,16]);
 assert.equal(new Set([...S.events,...terms].map(x=>x.id)).size,68);
 for(const s of S.events){
  assert.ok(D.validDate(s.date));assert.ok(s.vol>=228&&s.vol<=232);
  for(const k of s.ids)assert.ok(terms.find(t=>t.id===k),k);
 }
 for(const t of S.places)assert.ok([t.x,t.y].every(v=>v>0&&v<100));
});
test('古文中的繁简、别名与次序',()=>{
 assert.deepEqual(scan('李懷光自蒲城引兵趣涇陽，後退河中府。李晟收復京師。').map(h=>h.id),['lh','pc','jyx','hz','ls','ca']);
 assert.deepEqual(scan('蒲城与蒲坂，漢中与河中。').map(h=>h.id),['pc','hz','lzhou','hz']);
});
test('自定义匹配优先最长词，原字位不受缩进与扩展字符影响',()=>{
 const f=D.matcher([...terms,{id:'p',name:'李世民',aliases:'秦王'},{id:'j',name:'晋阳',aliases:'晉陽'},{id:'o',name:'长安令',aliases:''}]);
 const text='　𠮷 李世民在晉陽，秦王见长安令。';
 assert.deepEqual(f(text).map(h=>text.slice(h.start,h.end)),['李世民','晉陽','秦王','长安令']);
 assert.equal(scan('李世民至晋阳。').length,0)
});
test('同一地点逐次反查原句',()=>{
 const text='  李晟至长安。杜衡在咸阳！后返長安。';
 assert.deepEqual(D.sentences(text,scan(text),'ca').map(m=>m.text),['李晟至长安。','后返長安。'])
});
test('月序对照及同月不过早报警',()=>{
 assert.equal(D.when(78310),'建中四年十月');assert.equal(D.when(78401),'兴元元年正月');
 assert.equal(D.when(78508),'贞元元年八月');
 assert.equal(D.validDate(78513),false);
 const text='朱泚在興元府。';
 assert.equal(D.warnings({date:78406,body:text},scan(text)).length,0);
 assert.equal(D.warnings({date:78405,body:text},scan(text)).length,1)
});
test('校勘提示分别定位人物与年号，原文不被改写',()=>{
 let c=D.chapter(78501,'','建中四年，朱泚与段秀实相见。朱泚亦笑。');
 assert.deepEqual(D.warnings(c,scan(c.body)).map(x=>c.body.slice(x.h.start,x.h.end)),['朱泚','段秀实','建中四年']);
});
test('本章引用优先于泛相关，历史时间有别',()=>{
 const a=S.events.find(s=>s.title==='李晟收复长安'),b=S.events.find(s=>s.title==='德宗还京');
 assert.equal(a.date,78405);assert.equal(b.date,78407);
 assert.ok(D.rank(a,78405,['ca'],[])>D.rank(b,78405,['ca'],[]));
 assert.ok(D.rank(a,78405,['ca'],[])<D.rank(b,78405,['ca'],[b.id]))
});
test('书稿、章笺、词条、资料与引用可一并还原',()=>{
 const b=D.example();b.terms.push({id:'custom',name:'西村',aliases:'',kind:'地',origin:'虚构',desc:'小说村落',x:10,y:30});
 b.sources.push({id:'note1',title:'札记',source:'自录',date:0,body:'西村',ids:[]});b.chapters[0].pins.push('note1');
 assert.deepEqual(D.validate(JSON.parse(JSON.stringify(b))),b);
 assert.deepEqual(D.validate(D.book('新书')).terms,[]);
});
test('损坏的备份拒绝载入',()=>{
 const b=D.example();b.active='missing';assert.throws(()=>D.validate(b));
 b.active=b.chapters[0].id;b.chapters[0].pins.push('bogus');assert.throws(()=>D.validate(b));
 b.chapters[0].pins=[];b.terms[0].id='ca';assert.throws(()=>D.validate(b))
});
