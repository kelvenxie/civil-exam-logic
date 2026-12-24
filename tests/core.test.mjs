/* 批改與排程規則 */
import test from 'node:test';import fs from 'node:fs';import assert from 'node:assert/strict';
import './helpers.mjs';
const {Grader,Scheduler:S,Lessons}=globalThis;
test('數字解析',()=>{
 for(const [t,v] of [['12.5',12.5],['−3',-3],['-3',-3],['１２．５',12.5],['1,200',1200],['3/4',.75],[' 7 ',7],['.5',.5],['5.',5],['1e3',1000]])assert.equal(Grader.parse(t),v,t);
 for(const t of ['','abc','1/0','5 kN','--3','1.2.3'])assert.equal(Grader.parse(t),null,t);
});
test('錯因診斷',()=>{
 const f={answer:30,d:1,traps:[{v:25,say:'陷阱'}]};
 assert.equal(Grader.grade('30.1',f).state,'ok');assert.equal(Grader.grade('30.5',f).state,'no');
 assert.equal(Grader.grade('25',f).say,'陷阱');assert.match(Grader.grade('-30',f).say,/正負號/);assert.match(Grader.grade('30000',f).say,/1,000 倍/);
 assert.match(Grader.grade('15',f).say,/2 倍/);assert.equal(Grader.grade('',f).state,'blank');assert.equal(Grader.grade('x',f).state,'bad');
 assert.equal(Grader.grade('0',{answer:0,d:1}).state,'ok');assert.equal(Grader.grade('0',f).state,'no');
});
const id=Lessons.ids()[0],next=Lessons.ids()[1],go=(st,ok,day='2027-01-04')=>S.answer(st,id,S.current(st,id,3),ok,day);
test('連續 3 題才過關，三題剛好涵蓋三種題型，過關後解鎖下一課',()=>{
 let st=S.empty(9);assert.ok(S.unlocked(st,Lessons.ids(),id));assert.ok(!S.unlocked(st,Lessons.ids(),next));
 st=go(go(go(st,true),true),false);assert.equal(S.lesson(st,id).streak,0);assert.equal(S.lesson(st,id).passed,null);
 const g=new Set();for(let i=0;i<3;i++){g.add(S.current(st,id,3).gen);st=go(st,true)}
 assert.equal(g.size,3);assert.equal(S.lesson(st,id).passed,'2027-01-04');assert.ok(S.unlocked(st,Lessons.ids(),next));assert.equal(S.nextLesson(st,Lessons.ids()),next);
 st=go(st,false);assert.equal(S.lesson(st,id).passed,'2027-01-04','過關後答錯不會收回');
});
test('錯題：第 3 天原題、第 14 天換數字、兩次都對才移除，答錯重來',()=>{
 let st=go(S.empty(9),false),w=st.wrong[0];const seed=w.seed;
 assert.equal(w.due,'2027-01-07');assert.equal(S.due(st,'2027-01-06').length,0);assert.equal(S.due(st,'2027-01-07').length,1);
 st=S.review(st,w,true,'2027-01-07');w=st.wrong[0];assert.equal(w.due,'2027-01-18');assert.notEqual(w.seed,seed);
 const bad=S.review(st,w,false,'2027-01-18');assert.equal(bad.wrong[0].stage,0);assert.equal(bad.wrong[0].due,'2027-01-21');
 assert.equal(S.review(st,w,true,'2027-01-18').wrong.length,0);
});
test('同題型錯題不重複累積；跨月日期正確',()=>{
 let st=S.empty(3);for(let i=0;i<9;i++)st=go(st,false);assert.equal(st.wrong.length,3);
 assert.equal(S.addDays('2027-02-27',3),'2027-03-02');assert.equal(S.addDays('2027-12-30',3),'2028-01-02');
});
test('匯入清理：壞資料不進來，好資料原樣保留',()=>{
 const n=Object.fromEntries(Lessons.all.map(l=>[l.id,3])),st=go(go(S.empty(5),true),false);
 assert.deepEqual(S.clean(JSON.parse(JSON.stringify(st)),n),st);
 for(const x of [null,[],{},{v:2,lessons:{},wrong:[]},{v:1,lessons:null,wrong:[]},{v:1,lessons:{},wrong:{}}])assert.equal(S.clean(x,n),null);
 const d=S.clean({v:1,salt:'x',lessons:{__proto__x:{},[id]:{turn:-3,passed:'<img>'}},wrong:[{lesson:'nope',gen:0,due:'2027-01-01'},{lesson:id,gen:9,due:'2027-01-01'},null]},n);
 assert.equal(d.lessons[id].turn,0);assert.equal(d.lessons[id].passed,null);assert.equal(d.wrong.length,0);
});
test('每一頁都掛上網站圖示，而且檔案存在',()=>{
 const root=new URL('../',import.meta.url),pages=['','learn/','subjects/'].flatMap(d=>fs.readdirSync(new URL(d||'.',root)).filter(n=>n.endsWith('.html')).map(n=>d+n));assert.equal(pages.length,10);
 for(const p of pages){const at=new URL(p,root),links=[...fs.readFileSync(at,'utf8').matchAll(/<link rel="(icon|apple-touch-icon)" href="([^"]+)"/g)];
  assert.deepEqual(links.map(m=>m[1]),['icon','icon','apple-touch-icon'],p);for(const m of links)assert.ok(fs.existsSync(new URL(m[2],at)),`${p} 找不到 ${m[2]}`)}
});
