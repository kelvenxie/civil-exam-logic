/* 申論題：批改規則、題庫正確性、各題型抽題 */
import test from 'node:test';import assert from 'node:assert/strict';
import './helpers.mjs';
const {Essay:E,Lessons,Rand,Scheduler:S}=globalThis,N=400;
/*
 * 另外手寫的答案，跟課程題庫互相核對，不從題庫複製：
 * order＝每一步的關鍵字，依正確順序；pick＝每個選項的對（o）錯（x）；
 * recall＝一份該過關的答案、一份不該過關的答案
 */
const KEY={'49-diaphragm-wall':{
 order:{wall:'試挖 導溝 抓掘 超音波 鋼筋籠 特密管 澆置 打除',tremie:'沉泥 20 栓塞 第一批 1.5 90 打除',rcd:'樁位 灌水 鑽掘 檢測 鋼筋籠 特密管 再循環 澆置 填砂',casing:'樁位 第一節 抓土 檢測 鋼筋籠 特密管 淤泥 澆置 鐵板',seal:'粉光 乾燥 底塗 加強膜 搭接 檢查 保護層 回填'},
 pick:{use:'oooooxxxx',size:'oooooxxxxx',mud:'ooooooxxxxx',crack:'oooooooxxxx',negwhy:'ooooxxxx',negfix:'oooooxxxx',pile:'ooooooxxxxx',beam:'ooooooxxxxx',seal:'ooooooxxxxx'},
 recall:{
  what:['挖溝放鋼筋籠灌混凝土，皂土液護壁，擋土、止水、地下室外牆','擋土'],
  flow:['1.導溝 2.挖掘、穩定液 3.清沉泥 4.鋼筋籠 5.特密管澆置','挖土、綁鋼筋、灌漿'],
  use:['擋土防止坍塌；定位基準；導引抓斗；吊掛鋼筋籠；存穩定液','美觀、方便施工'],
  size:['壁厚加 ５ ｃｍ；過回填土；垂直度 1/300；中心線 2 cm；級配壓實','寬度要夠、深度要深、要垂直'],
  crack:['包泥、特密管拔太快、冷縫、接頭沒刷、垂直度差','混凝土品質不好、施工不良'],
  guide:['定位偏差要複測；深度不足；回填壓實；內擠要加支撐；淨寬 5cm','施工不小心，要加強管理'],
  negwhy:['土往下拉樁；填土載重；抽地下水；液化','樁太重'],
  negfix:['先預壓；塗瀝青；套管隔離；禁抽地下水；加大樁徑','增加安全'],
  pile:['全套管用抓斗；反循環靠水頭，從鑽桿吸泥水；土鑽鑽桶加皂土；清孔、鋼筋籠、特密管','都是用機器鑽洞再灌漿'],
  seal:['先止漏；混凝土密實；施工縫止水帶；表面乾燥；弧角；搭接 10 cm','塗防水漆'],
  beam:['鋼筋號數間距；保護層墊塊；模板支撐；清積水；預埋套管','看有沒有問題']}
}};
const essays=Lessons.all.filter(l=>l.essay);
test('批改規則：順序、複選、默寫門檻',()=>{
 const q={items:[{},{},{}],opts:[{ok:true},{ok:false},{ok:true}]};
 assert.equal(E.gradeOrder(q,[0,1]).state,'blank');assert.equal(E.gradeOrder(q,[0,1,2]).state,'ok');assert.deepEqual(E.gradeOrder(q,[0,2,1]),{state:'no',at:1});
 assert.equal(E.gradePick(q,[]).state,'blank');assert.equal(E.gradePick(q,[2,0]).state,'ok');assert.deepEqual(E.gradePick(q,[0,1]),{state:'no',extra:[1],miss:1});
 const p=[1,1,0,0,0,0,0,0,0,0].map(must=>({must:!!must})),got=n=>p.map((_,i)=>i<n);
 assert.ok(E.gradeRecall(p,got(7)).ok,'剛好七成要過');assert.ok(!E.gradeRecall(p,got(6)).ok);
 assert.deepEqual(E.gradeRecall(p,p.map((_,i)=>i>0)),{ok:false,n:9,total:10,must:1},'少一個必寫就不過');
 assert.deepEqual(E.hits([{k:['甲|乙','丙']},{k:['1/300']},{k:['5cm']}],'乙、 丙；１／３００，５ ＣＭ'),[true,true,true]);assert.deepEqual(E.hits([{k:['甲|乙','丙']}],'甲'),[false]);
});
test('學習線：申論單元從自己的第一課開始，不影響主線',()=>{
 const st=S.empty(3),main=Lessons.tracks()[0];
 assert.equal(main[0],Lessons.ids()[0]);assert.deepEqual(Lessons.tracks().flat().sort(),Lessons.ids().sort());
 assert.ok(main.every(id=>!Lessons.get(id).essay));
 for(const t of Lessons.tracks()){assert.ok(S.unlocked(st,t,t[0]));for(const id of t.slice(1))assert.ok(!S.unlocked(st,t,id));assert.equal(S.nextLesson(st,t),t[0]);for(const id of t)assert.equal(Lessons.track(id).join(),t.join())}
});
for(const l of essays){
 const K=KEY[l.id];
 l.practice.forEach((g,gi)=>test(`${l.title}／${g.name}：${N} 題驗算`,()=>{
  const seen=new Set(),used=new Set();
  for(let i=0;i<N;i++){
   const seed=Rand.hash(`t|${l.id}|${gi}|${i}`),q=g.make(Rand.make(seed)),set=q.data.set;
   assert.deepEqual(g.make(Rand.make(seed)),q,'同一個種子要是同一題');seen.add(JSON.stringify([q.data,q.shown]));used.add(set);
   assert.ok(q.prompt&&q.solution.length);
   if(q.kind==='order'){
    // 用測試自己的關鍵字找出每一步的先後，再拿去批改
    const w=K.order[set].split(' '),seq=q.items.map((_,k)=>k).sort((a,b)=>w.findIndex((x,j)=>j===q.data.keep[a])-w.findIndex((x,j)=>j===q.data.keep[b]));
    q.items.forEach((x,k)=>assert.ok(x.t.includes(w[q.data.keep[k]]),`${set}：${x.t} 應含「${w[q.data.keep[k]]}」`));
    assert.equal(E.gradeOrder(q,seq).state,'ok');assert.notEqual(E.gradeOrder(q,q.shown).state,'ok','一開始不能就是正解');
    assert.deepEqual([...q.shown].sort((a,b)=>a-b),q.items.map((_,k)=>k));
    assert.equal(E.gradeOrder(q,[...seq].reverse()).at,0);
   }else if(q.kind==='pick'){
    const good=q.data.ids.flatMap((id,k)=>K.pick[set][id]==='o'?[k]:[]);
    assert.equal(q.opts.length,6);assert.equal(new Set(q.data.ids).size,6);assert.ok(good.length>=2&&good.length<=4,`${set} 有 ${good.length} 個對的`);
    assert.equal(E.gradePick(q,good).state,'ok');assert.equal(E.gradePick(q,good.slice(1)).miss,1);
    for(let k=0;k<6;k++)if(!good.includes(k))assert.deepEqual(E.gradePick(q,[...good,k]).extra,[k]);
   }else{
    const [yes,no]=K.recall[set],r=t=>E.gradeRecall(q.points,E.hits(q.points,t));
    assert.ok(r(yes).ok,`${set}：好答案被判不過，漏掉 ${q.points.filter((_,k)=>!E.hits(q.points,yes)[k]).map(p=>p.t)}`);assert.ok(!r(no).ok,`${set}：空泛的答案被判過關`);
   }
  }
  assert.ok(seen.size>=(gi===2?8:25),`變化只有 ${seen.size} 種`);assert.equal(used.size,Object.keys(l.bank[['order','pick','recall'][gi]]).length,'每一組題庫都要抽得到');
 }));
 test(`${l.title}：題庫格式與測試答案一致`,()=>{
  for(const [k,b] of Object.entries(l.bank.order)){assert.equal(b.steps.length,K.order[k].split(' ').length,k);assert.ok(b.steps.length>=6);for(const s of b.steps)assert.ok(s.t&&s.why)}
  for(const [k,b] of Object.entries(l.bank.pick)){assert.equal(b.opts.map(o=>o.ok?'o':'x').join(''),K.pick[k],k);for(const o of b.opts)assert.ok(o.t&&o.why&&!/。$/.test(o.t),o.t);assert.equal(new Set(b.opts.map(o=>o.t)).size,b.opts.length)}
  for(const [k,b] of Object.entries(l.bank.recall)){
   assert.ok(K.recall[k],k);assert.ok(b.points.length>=5&&b.points.length<=8,k);assert.ok(b.points.filter(p=>p.must).length>=2,k);
   // 每個要點自己的文字要能被自己的關鍵詞認出來，而且都有出處
   for(const p of b.points){assert.ok(E.hits([p],p.t)[0],`${k}：${p.t}`);assert.ok(p.src,p.t)}
  }
  // 跟著做：排順序要有正解、複選至少一個對，每步都有提示和理由
  for(const s of l.guide.steps){assert.ok(s.ask&&s.why&&s.hints.length);if(s.kind==='order')assert.deepEqual([...s.shown].sort(),s.items.map((_,i)=>i));if(s.kind==='pick')assert.ok(s.opts.some(o=>o.ok)&&s.opts.some(o=>!o.ok));if(s.kind==='recall')assert.ok(s.points.length)}
  for(const x of l.exam){assert.ok(x.y&&x.q.length>20&&x.mins>=20);assert.ok(!/@@/.test(x.q));for(const p of x.parts)assert.ok(p.h&&p.points.length)}
 });
}
