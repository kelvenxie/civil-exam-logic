/* 第 2 課：斜率與微分 */
{
const {num,T,Ln,scale,P0}=Beam;
// 畫 y=ax−bx² 曲線，可加割線與切線
const curve=(W,a,b,L,{x,dx,slope}={})=>{
 const X=scale(W,L),top=a*a/4/b,Y=y=>206-160*y/top,f=t=>a*t-b*t*t;let d='';
 for(let i=0;i<=80;i++){const t=L*i/80;d+=(i?'L':'M')+X(t)+' '+Y(f(t))}
 let g=Ln(P0,206,W-P0,206,'ink',1.5)+T(W-P0,226,'x',{c:'mut'})+T(P0,20,'y',{c:'mut'})+`<path d="${d}" fill="none" stroke="var(--ink)" stroke-width="2.5"/>`;
 if(x!=null){const x2=x+dx,s=(f(x2)-f(x))/dx,tan=a-2*b*x,e=L*.17;
  if(slope)g+=Ln(X(x-e),Y(f(x)-tan*e),X(x+e),Y(f(x)+tan*e),'add',3);
  g+=Ln(X(x),Y(f(x)),X(x2),Y(f(x)),'sub',2)+Ln(X(x2),Y(f(x)),X(x2),Y(f(x2)),'sub',2)+Ln(X(x),Y(f(x)),X(x2),Y(f(x2)),'sub',2.5,'6 4');
  g+=`<circle cx="${X(x)}" cy="${Y(f(x))}" r="5" fill="var(--ink)"/><circle cx="${X(x2)}" cy="${Y(f(x2))}" r="5" fill="var(--sub)"/>`;}
 return g;
};
const sup=n=>n===1?'':`<sup>${n}</sup>`;
Lessons.add({
id:'02-slope-derivative',no:2,unit:'力學的地基',title:'斜率與微分',goal:'看到 dy/dx 就知道是「y 變化得多快」，並能找出曲線的最高點。',mins:45,
see:`
<h3>斜率＝y 變了多少 ÷ x 走了多少</h3>
<div class="f"><b class="s">斜率 = Δy ÷ Δx</b></div>
<p>爬坡時，水平走 10 m、升高 2 m，斜率就是 0.2。直線的斜率到處一樣；曲線每個位置都不同，所以要問「在這一點」的斜率。</p>
<h3>微分＝把 Δx 縮到極小的斜率</h3>
<p>拖動 Δx 讓它變小：橘色虛線（兩點的平均斜率）會慢慢貼上藍線（那一點的切線）。切線斜率就寫成 <b class="s">dy/dx</b>。</p>
<h3>你只需要這一條規則</h3>
<div class="f">y = x<sup>n</sup>　→　dy/dx = n·x<sup>n−1</sup></div>
<p>口訣：<b>次方搬到前面，次方減 1</b>。前面的係數照乘，各項分開算，常數項微分後是 0。</p>
<dl class="parts"><dt>5x²</dt><dd>→ 5 × 2x = 10x</dd><dt>3x</dt><dd>→ 3</dd><dt>7</dt><dd>→ 0（常數不會變）</dd></dl>
<div class="exam"><b>考試用在哪：</b>曲線爬到最高點時是平的，斜率為 0。所以「令 dy/dx = 0 解 x」就能找到最大彎矩的位置。</div>`,
demo:{h:234,aria:'拋物線上的割線與切線',
 ctl:[{id:'x',label:'看哪個位置 x',unit:'',min:1.5,max:4.5,step:.5,v:2},{id:'dx',label:'Δx',unit:'',min:.05,max:2,step:.05,v:2,d:2}],
 draw:(v,W)=>curve(W,16,2,8,{x:v.x,dx:v.dx,slope:true}),
 read:v=>`<span>平均斜率 Δy/Δx = <b class="s">${num(16-4*v.x-2*v.dx,2)}</b></span><span>切線斜率 dy/dx = <b class="a">${num(16-4*v.x,2)}</b></span><span>曲線 y = 16x − 2x²</span>`},
think:[
 {q:'曲線在最高點的斜率是多少？',opts:['最大','0','負的'],a:1,why:'最高點左邊往上爬（斜率為正），右邊往下走（斜率為負），剛好在頂點是平的，斜率為 0。'},
 {q:'y = 4x³，dy/dx 是？',opts:['12x²','4x²','12x³'],a:0,why:'3 搬到前面乘 4 得 12，次方 3 減 1 得 2。'}],
guide:{prompt:'曲線 <b>y = 16x − 2x²</b>。先求平均斜率，再用微分求某一點的斜率，最後找出最高點。',
 fig:{h:234,aria:'y 等於 16x 減 2x 平方的曲線',draw:W=>curve(W,16,2,8)},
 steps:[
  {ask:'x = 2 時，y 是多少？',unit:'',answer:24,d:1,hints:['把 2 代入：16 × 2 − 2 × 2²。','先算平方：2² = 4，再乘 2 得 8。'],why:'32 − 8 = 24',traps:[{v:16,say:'先平方再乘 2：2 × 2² = 8，不是 (2 × 2)² = 16。'}]},
  {ask:'x 從 2 走到 3，平均斜率是多少？',unit:'',answer:6,d:1,hints:['先算 x = 3 時的 y：48 − 18 = 30。','Δy ÷ Δx = (30 − 24) ÷ (3 − 2)。'],why:'(30 − 24) ÷ 1 = 6'},
  {ask:'用微分求 x = 2 那一點的斜率。',unit:'',answer:8,d:1,hints:['16x 微分是 16；2x² 微分是 4x。','dy/dx = 16 − 4x，代入 x = 2。'],why:'dy/dx = 16 − 4x = 16 − 8 = 8。平均斜率 6 是走到 3 才算的，Δx 越小就越接近 8。'},
  {ask:'最高點在哪個 x？',unit:'',answer:4,d:1,hints:['最高點的斜率是 0。','令 16 − 4x = 0，解 x。'],why:'16 = 4x，x = 4'},
  {ask:'最高點的 y 是多少？',unit:'',answer:32,d:1,hints:['把 x = 4 代回原式，不是代回微分式。'],why:'16 × 4 − 2 × 4² = 64 − 32 = 32。這條曲線其實就是 8 m 簡支梁受 4 kN/m 均布載重的彎矩圖。',traps:[{v:0,say:'你代進微分式了。求 y 要代回原式。'}]}]},
practice:[
 {name:'平均斜率',make(r){const a=r.int(10,30),b=r.int(1,4),x1=r.int(1,3),x2=x1+r.int(1,3),f=x=>a*x-b*x*x,s=(f(x2)-f(x1))/(x2-x1);return{
  data:{a,b,x1,x2},prompt:`曲線 y = ${a}x − ${b===1?'':b}x²。求 x 從 <b>${x1}</b> 到 <b>${x2}</b> 的平均斜率。`,
  fields:[{label:'平均斜率',unit:'',answer:s,d:2,traps:[{v:f(x2)-f(x1),say:'這是 Δy，還要除以 Δx。'}]}],
  solution:[`x = ${x1}：y = ${num(f(x1))}`,`x = ${x2}：y = ${num(f(x2))}`,`平均斜率 = (${num(f(x2))} − ${num(f(x1))}) ÷ (${x2} − ${x1}) = <b>${num(s)}</b>`]}}},
 {name:'多項式微分',make(r){const a=r.int(2,6),b=r.int(2,9),c=r.int(3,15),n=r.int(1,12),x=r.int(1,4),s=3*a*x*x-2*b*x+c,y=a*x**3-b*x*x+c*x+n;return{
  data:{a,b,c,n,x},prompt:`y = ${a}x³ − ${b}x² + ${c}x + ${n}。求 x = <b>${x}</b> 那一點的斜率 dy/dx。`,
  fields:[{label:'dy/dx',unit:'',answer:s,d:1,traps:[{v:y,say:'這是 y 的值。要先微分，再代入 x。'},{v:s+n,say:'常數項微分後是 0，不要留著。'}]}],
  solution:[`${a}x³ → ${3*a}x²；${b}x² → ${2*b}x；${c}x → ${c}；${n} → 0`,`dy/dx = ${3*a}x² − ${2*b}x + ${c}`,`代入 x = ${x}：${3*a*x*x} − ${2*b*x} + ${c} = <b>${num(s)}</b>`]}}},
 {name:'找最大值',make(r){const b=r.pick([1,1.5,2,2.5,3,4]),xm=r.step(2,6,.5),a=2*b*xm,m=a*xm-b*xm*xm;return{
  data:{a,b},prompt:`某梁的彎矩 M = ${num(a)}x − ${b===1?'':num(b)}x²（kN·m，x 的單位是 m）。求最大彎矩的位置和大小。`,
  fields:[{label:'位置 x',unit:'m',answer:xm,d:2,traps:[{v:a/b,say:'x² 微分是 2x，漏了乘 2。這個位置是 M 回到 0 的地方。'}]},{label:'最大彎矩',unit:'kN·m',answer:m,d:2}],
  solution:[`dM/dx = ${num(a)} − ${num(2*b)}x`,`令 dM/dx = 0：x = ${num(a)} ÷ ${num(2*b)} = <b>${num(xm)} m</b>`,`代回原式：M = ${num(a)} × ${num(xm)} − ${num(b)} × ${num(xm)}² = <b>${num(m)} kN·m</b>`],
  solFig:{h:234,aria:'彎矩曲線與最高點的水平切線',draw:W=>{const X=scale(W,2*xm);return curve(W,a,b,2*xm)+Ln(X(xm*.65),46,X(xm*1.35),46,'add',3)+T(X(xm),36,`x = ${num(xm)}，M = ${num(m)}`,{c:'add',b:1})}}}}}
]});
}
