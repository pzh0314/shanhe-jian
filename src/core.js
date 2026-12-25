const Desk = (() => {
  const id=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
  const cn=n=>n<10?'零一二三四五六七八九'[n]:n<20?'十'+(n%10?cn(n%10):''):n<100?cn(Math.floor(n/10))+'十'+(n%10?cn(n%10):''):String(n);
  const era=y=>y>=780&&y<=783?'建中'+(y===780?'元':cn(y-779))+'年':y===784?'兴元元年':y>=785&&y<=805?'贞元'+(y===785?'元':cn(y-784))+'年':'';
  const when=d=>d?(era(Math.floor(d/100))||Math.floor(d/100)+'年')+(d%100===1?'正':cn(d%100))+'月':'未定年月';
  const count=t=>Array.from(t.replace(/\s/g,'')).length;
  function chapter(date=78310,title='',body=''){
    return {id:id(),title,body,date,note:'',pins:[],status:'草稿'};
  }
  function book(title){
    const ch=chapter();return {id:id(),title,active:ch.id,chapters:[ch],terms:[],sources:[]};
  }
  function example(){
    const b=book('长安夜雨');b.demo=true;
    b.terms=[{id:'du',kind:'人',name:'杜衡',aliases:'',origin:'虚构',desc:'示例主人公，长安一名替人写家书的书手。阿兄在泾原军中。'}];
    const c=chapter(78310,'雨打通化门',[
      '　　雨落到第三日，长安城东的纸，贵了一倍。',
      '　　杜衡把最后一张白麻纸裁成两半，一半压在砚下，另一半铺在膝上。对面那军汉伸出两根指头，往纸上一按，便留下两点洇开的水痕。',
      '　　“替我写，钱收到了。”',
      '　　“多少？”',
      '　　军汉愣了一下，低头去摸腰间的布袋。袋里瘪瘪的，只在底下凸起一个小角，像是枚没舍得花的旧钱。',
      '　　“你写收到了就是。我娘不识数。”',
      '　　杜衡蘸了墨。昨夜他就听说，姚令言领着五千人进了京。军里有人带了儿子来，有人把弟弟也带上，都等着领赏，好捎回家里去。',
      '　　“郎君，”军汉忽然问，“你写一封信，要几个钱？”',
      '　　话音未落，通化门那头先响了一声鼓。',
      '　　杜衡的笔尖停在纸上。隔着雨幕，他看见方才还在往东走的旗，一面接一面地转了回来。'
    ].join('\n\n'));
    c.note='虚构线索：军汉寄给母亲的信。核对返城次序，杜衡此时还不该知道车驾去了奉天。';
    c.pins=['s3','s4'];b.chapters=[c];b.active=c.id;
    const c2=chapter(78310,'夜出咸阳','　　到了咸阳，杜衡才知道，先他一步过桥的，竟是天子。');
    c2.note='构思：谁在夜里认出了车驾？不要直接替人物补全朝廷的消息。';c2.pins=['s5'];
    const c3=chapter(78311,'蜡丸书');c3.status='构思';c3.pins=['s12'];c3.note='写张韶入奉天时，从守堞士卒的视角展开。';
    const c4=chapter(78405,'五日无书');c4.status='构思';c4.pins=['s20'];c4.note='收复长安后，借军中暂禁家信呼应第一章。';
    b.chapters.push(c2,c3,c4);return b;
  }
  const variants={'長':'长','陽':'阳','東':'东','關':'关','鳳':'凤','涇':'泾','華':'华','橋':'桥','晉':'晋','韓':'韩','趙':'赵','鄭':'郑','張':'张','陸':'陆','懷':'怀','軍':'军','顏':'颜','漢':'汉','寧':'宁','國':'国','賈':'贾','臺':'台','貞':'贞','襲':'袭','啟':'启','紹':'绍','師':'师','興':'兴','贄':'贽','渾':'浑','龍':'龙','復':'复','鳴':'鸣','馬':'马','駱':'骆','盧':'卢','傳':'传','縣':'县','藍':'蓝','實':'实','靈':'灵','兩':'两','葉':'叶','飛':'飞','門':'门','時':'时','劉':'刘','吳':'吴','諸':'诸','寶':'宝','謝':'谢','雲':'云','楊':'杨','馮':'冯','蘇':'苏','書':'书','戰':'战','語':'语','錢':'钱','還':'还','劍':'剑','謀':'谋','汴':'汴','萬':'万','來':'来','蕭':'萧','齊':'齐','衛':'卫','羅':'罗','滄':'沧','圍':'围','舊':'旧','賊':'贼','進':'进','還':'还','貴':'贵','湯':'汤','戶':'户','從':'从','會':'会','營':'营','禮':'礼','儀':'仪','罷':'罢','開':'开','發':'发','鎮':'镇','魏':'魏'};
  const norm=s=>s.toLowerCase().replace(/[\u3400-\u9fff]/g,c=>variants[c]||c);
  const names=t=>[t.name,...t.aliases.split(/[\s,，、;；]+/)].filter(Boolean);
  function matcher(terms){
    const root=new Map();
    for(const t of terms)for(const a of names(t)){
      let node=root;const word=norm(a);
      for(let j=0;j<word.length;j++){const c=word[j]; if(!node.has(c))node.set(c,new Map());node=node.get(c)}
      if(!node.term)node.term=t;
    }
    return text=>{
      let s=norm(text), hits=[];
      for(let i=0;i<s.length;){
        let node=root,hit=null,j=i;
        while(j<s.length&&(node=node.get(s[j]))){
          j++;if(node.term)hit={id:node.term.id,term:node.term,start:i,end:j};
        }
        if(hit){hits.push(hit);i=hit.end}else i++;
      }
      return hits;
    };
  }
  const sentences=(text,hits,key)=>hits.filter(h=>h.id===key).map(h=>{
    let a=h.start,b=h.end;
    while(a>0&&!/[。！？!?；\n]/.test(text[a-1])&&h.start-a<62)a--;
    while(b<text.length&&!/[。！？!?；\n]/.test(text[b])&&b-h.end<65)b++;
    return {...h,text:text.slice(a,b+(/[。！？!?；]/.test(text[b]||'')?1:0)).trim()};
  });
  function warnings(c,hits){
    const out=[],seen=new Set();
    for(const h of hits){
      const t=h.term;
      if(seen.has(t.id))continue;
      let msg='';
      if(t.end&&c.date>t.end)msg=t.name+'在'+when(t.end)+'已故。若为在场对白，请核对；回忆或转述可忽略。';
      if(t.start&&c.date<t.start)msg=t.name+'的设定起于'+when(t.start)+'，晚于本章。';
      if(msg){out.push({h,msg});seen.add(h.id)}
    }
    const m=/[兴興]元府/.exec(c.body);
    if(m&&c.date<78406)out.push({h:{start:m.index,end:m.index+3},msg:'梁州在兴元元年六月改称兴元府。请核对本章地名。'});
    const reg=/建中[元一二三四]年|興元元年|兴元元年|[貞贞]元(?:元|[一二三四五六七八九十]{1,3})年/g;
    let year=Math.floor(c.date/100);
    if(era(year))for(const x of c.body.matchAll(reg)){
      let n=norm(x[0]).replace('建中一年','建中元年').replace('贞元一年','贞元元年');
      if(n!==era(year)&&!seen.has(n)){seen.add(n);out.push({h:{start:x.index,end:x.index+x[0].length},msg:'文中有“'+x[0]+'”，本章设为'+era(year)+'。请区分当下与追述。'})}
    }
    return out;
  }
  function rank(s,date,keys,pins){
    const months=d=>Math.floor(d/100)*12+d%100;
    return (pins.includes(s.id)?1000:0)+(s.date===date?32:0)+s.ids.filter(k=>keys.includes(k)).length*12-Math.min(12,Math.abs(months(s.date)-months(date)));
  }
  const validDate=d=>Number.isInteger(d)&&d>=101&&d<=999912&&d%100>0&&d%100<=12;
  function validate(b){
    const ok=v=>{if(!v)throw new Error('备份的结构或内容有误，未导入。')};
    const is=(v,max=5000000)=>typeof v==='string'&&v.length<=max;
    const ids=new Set([...Sources.events,...Sources.people,...Sources.places].map(x=>x.id));
    function register(x){ok(x&&is(x.id,64)&&/^[a-z0-9-]+$/i.test(x.id)&&!ids.has(x.id));ids.add(x.id)}
    ok(b&&is(b.title,120)&&Array.isArray(b.chapters)&&b.chapters.length&&Array.isArray(b.sources)&&Array.isArray(b.terms));
    const available=new Set([...Sources.people,...Sources.places].map(t=>t.id));
    for(const t of b.terms){
      register(t);available.add(t.id);
      ok(is(t.name,50)&&t.name.trim()&&is(t.desc)&&is(t.aliases,300)&&['人','地'].includes(t.kind)&&['史料','虚构','待考'].includes(t.origin));
      ok((!t.start||validDate(t.start))&&(!t.end||validDate(t.end)));
      if(t.kind==='地'&&t.x!=null)ok([t.x,t.y].every(v=>Number.isFinite(v)&&v>=0&&v<=100));
    }
    const evidence=new Set(Sources.events.map(t=>t.id));
    for(const s of b.sources){
      register(s);evidence.add(s.id);
      ok(is(s.title,180)&&is(s.source,300)&&is(s.body)&&Array.isArray(s.ids)&&s.ids.every(k=>available.has(k))&&(!s.date||validDate(s.date))&&!s.vol&&!s.hint&&!s.quote);
    }
    for(const c of b.chapters){
      register(c);
      ok(is(c.title,150)&&is(c.body)&&is(c.note)&&validDate(c.date)&&['构思','草稿','定稿'].includes(c.status)&&Array.isArray(c.pins)&&c.pins.every(k=>evidence.has(k)));
    }
    ok(b.chapters.some(x=>x.id===b.active));return b;
  }
  return {cn,id,era,when,count,book,chapter,example,matcher,norm,names,sentences,warnings,rank,validate,validDate};
})();
if(typeof module!=='undefined')module.exports={Desk,Sources};
