/* 題目驗算：每種題型跑 400 個種子，用獨立的數值方法核對答案 */
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';
import {root,lessonFiles} from './helpers.mjs';
const {Lessons,Rand,Grader,Beam}=globalThis;
const N=400,close=(a,b,tol,msg)=>assert.ok(Math.abs(a-b)<=tol,`${msg}：答案 ${a}，驗算 ${b}`);

// 中點法積分（獨立於教材的公式）
const integ=(f,a,b,n=2000)=>{const h=(b-a)/n;let s=0;for(let i=0;i<n;i++)s+=f(a+(i+.5)*h)*h;return s};
// 獨立的靜力計算：均布載重切成 1200 個小集中力，再用平衡加總
function statics(b){
 const F=(b.pts??[]).map(p=>[p.x,p.ang==null?p.P:p.P*Math.cos((90-p.ang)*Math.PI/180)]);
 for(const u of b.udl??[]){const n=1200,h=(u.b-u.a)/n;for(let i=0;i<n;i++)F.push([u.a+(i+.5)*h,u.w*h])}
 const W=F.reduce((s,f)=>s+f[1],0);let sup;
 if(b.fix)sup=[[0,W]];
 else{const [a,c]=b.sup,Ra=F.reduce((s,f)=>s+f[1]*(c-f[0]),0)/(c-a),Rb=F.reduce((s,f)=>s+f[1]*(f[0]-a),0)/(c-a);sup=[[a,Ra],[c,Rb]]}
 const Mfix=b.fix?F.reduce((s,f)=>s+f[1]*f[0],0):0;
 const V=x=>sup.reduce((s,r)=>s+(r[0]<x?r[1]:0),0)-F.reduce((s,f)=>s+(f[0]<x?f[1]:0),0);
 const M=x=>-Mfix+sup.reduce((s,r)=>s+(r[0]<x?r[1]*(x-r[0]):0),0)-F.reduce((s,f)=>s+(f[0]<x?f[1]*(x-f[0]):0),0);
 return {R:sup.map(s=>s[1]),Mfix,V,M};
}
const rad=d=>d*Math.PI/180;
// 每課每題型的獨立驗算，回傳各格的期望值
const CHECK={
'01-units-trig':[
 d=>[d.fc*9.80665/100,d.P*1000*9.80665/1000],               // kgf/cm² → N/mm²；tf → kN
 d=>{const t=rad(d.fromVertical?90-d.a:d.a),y=d.F*Math.tan(t)/Math.sqrt(1+Math.tan(t)**2);return[Math.sqrt(d.F**2-y*y),y]},
 d=>{const c=Math.sqrt(d.a**2+d.b**2);return[c,Math.acos(d.a/c)/Math.PI*180]}],
'02-slope-derivative':[
 d=>[d.a-d.b*(d.x1+d.x2)],
 d=>{const f=x=>d.a*x**3-d.b*x*x+d.c*x+d.n,h=1e-4;return[(f(d.x+h)-f(d.x-h))/2/h]},
 d=>{let m=-1,at=0;for(let i=0;i<=40000;i++){const x=20*i/40000,y=d.a*x-d.b*x*x;if(y>m+1e-12){m=y;at=x}}return[at,m]}],
'03-area-integral':[
 d=>[integ(x=>d.a*x*x+d.b*x+d.c,d.p,d.q)],
 ...[0,1].map(()=>d=>{const w=x=>d.w1+(d.w2-d.w1)*x/d.L,W=integ(w,0,d.L);return[W,integ(x=>w(x)*x,0,d.L)/W]})],
'04-moment-fbd':[
 d=>[d.x1*d.F1+d.x2*-d.F2],                                  // 外積 x·Fy
 ...[0,1].map(()=>d=>{const s=statics(d.beam);return[s.R[0],s.Mfix]})],
'05-reactions':[0,1,2].map(()=>d=>statics(d.beam).R),
'06-shear-moment':[
 d=>{const s=statics(d.beam);return[s.V(d.at-1e-6),s.V(d.at+1e-6),s.M(d.at)]},
 ...[0,1].map(i=>d=>{const s=statics(d.beam),L=d.beam.L;
  // 二分法找 V 由正變負的位置
  let a=1e-9,b=L-1e-9;for(let k=0;k<50;k++){const m=(a+b)/2;s.V(m)>0?a=m:b=m}
  return[s.R[0],a,s.M(a)]})]
};
const clean=(s,msg)=>assert.ok(!/NaN|undefined|Infinity|null/.test(s),`${msg} 出現異常文字：${s.match(/.{0,40}(NaN|undefined|Infinity|null).{0,20}/)?.[0]}`);

test('boot.js 的清單、課程檔和登記的課程一致',()=>{
 const disk=fs.readdirSync(path.join(root,'assets/js/lessons')).filter(f=>f!=='registry.js').map(f=>f.replace('.js','')).sort();
 assert.deepEqual([...lessonFiles].sort(),disk);assert.deepEqual(Lessons.ids(),lessonFiles);
 Lessons.all.forEach((l,i)=>{assert.equal(l.no,i+1);assert.equal(l.practice.length,3,'要剛好 3 種題型，連續 3 題才會每種各一次')});
});
for(const l of Lessons.all){
 l.practice.forEach((g,gi)=>test(`${l.title}／${g.name}：${N} 題驗算`,()=>{
  const seen=new Set();
  for(let i=0;i<N;i++){
   const seed=Rand.hash(`t|${l.id}|${gi}|${i}`),q=g.make(Rand.make(seed)),want=CHECK[l.id][gi](q.data),tag=`種子 ${seed}`;
   assert.equal(want.length,q.fields.length);
   q.fields.forEach((f,k)=>{
    close(f.answer,want[k],Math.max(1e-3,Math.abs(want[k])*2e-3),`${tag} 第 ${k+1} 格`);
    // 照指定小數位四捨五入後填入，要判為正確
    assert.equal(Grader.grade(f.answer.toFixed(f.d),f).state,'ok',`${tag} 四捨五入後被判錯`);
    assert.equal(Grader.grade(Beam.num(f.answer,f.d),f).state,'ok');
    // 超出容許誤差 1.5 倍就不能判對
    assert.notEqual(Grader.grade(String(f.answer+Grader.tolerance(f)*1.5),f).state,'ok',`${tag} 超出容許誤差卻判對`);
   });
   clean(JSON.stringify([q.prompt,q.solution,q.fields.map(f=>f.label)]),tag);
   if(i<25)for(const fig of [q.fig,q.solFig])if(fig)for(const W of [300,720])clean(fig.draw(W),tag);
   assert.deepEqual(g.make(Rand.make(seed)).data,q.data,'同種子要出同一題');
   seen.add(JSON.stringify(q.data));
  }
  assert.ok(seen.size>=25,`變化太少：只有 ${seen.size} 種`);
 }));
}
test('逐步例題：答案獨立重算',()=>{
 const s4=statics({L:3,fix:true,pts:[{P:10,x:3}],udl:[{w:4,a:0,b:3}]}),s5=statics({L:8,sup:[0,8],pts:[{P:24,x:2}],udl:[{w:3,a:0,b:8}]}),s6=statics({L:6,sup:[0,6],pts:[{P:12,x:2}]});
 const y=x=>16*x-2*x*x,V=x=>16-4*x;
 const want={'01-units-trig':[Math.sqrt(2500-625),25,1e4,5e4,5],'02-slope-derivative':[y(2),y(3)-y(2),(y(2.0001)-y(1.9999))/.0002,4,y(4)],
  '03-area-integral':[V(0),V(3),integ(V,0,3),integ(V,0,3),0],'04-moment-fbd':[12,1.5,s4.R[0],30,s4.Mfix],'05-reactions':[24,s5.R[1]*8,s5.R[1],s5.R[0],s5.R[0]],
  '06-shear-moment':[s6.R[1],s6.R[0],s6.V(1),s6.V(4),s6.M(2)]};
 for(const l of Lessons.all)l.guide.steps.forEach((s,i)=>{close(s.answer,want[l.id][i],.01,`${l.id} 第 ${i+1} 步`);for(const t of s.traps??[])assert.equal(Grader.grade(String(t.v),s).state,'no')});
});
test('互動圖在滑桿兩端都畫得出來',()=>{
 for(const l of Lessons.all){
  for(let m=0;m<2**l.demo.ctl.length;m++){const v={};l.demo.ctl.forEach((c,i)=>v[c.id]=m>>i&1?c.max:c.min);for(const W of [300,700])clean(l.demo.draw(v,W),l.id);clean(l.demo.read(v),l.id)}
  for(const t of l.think)assert.ok(t.a<t.opts.length);
 }
});
test('Beam.solve 與獨立算法一致（含外伸梁負彎矩）',()=>{
 const b={L:8,sup:[0,6],pts:[{P:20,x:8},{P:7,x:2}],udl:[{w:3,a:1,b:5}]},s=Beam.solve(b),t=statics(b);
 for(const x of [.5,1.7,3.3,4.9,5.5,7.2]){close(s.V(x),t.V(x),.02,'V');close(s.M(x),t.M(x),.02,'M')}
});
