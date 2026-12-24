/* 第 13 課：柱的挫屈 */
{
const P=Pic;
const {num,T,Ln,arrow}=Beam,PI=Math.PI;
// 端部條件：k＝理論有效長度係數，f(ξ)＝挫屈形狀（ξ 由底部 0 到頂部 1）
const q=4.4934;                                                 // 一端固定一端鉸接：tan(q)=q 的最小根
const ENDS=[
 {name:'兩端鉸接',k:1,bot:'pin',top:'pin',f:s=>Math.sin(PI*s)},
 {name:'一端固定、一端自由',k:2,bot:'fix',top:'free',f:s=>1-Math.cos(PI*s/2)},
 {name:'兩端固定',k:.5,bot:'fix',top:'fix',f:s=>(1-Math.cos(2*PI*s))/2},
 {name:'一端固定、一端鉸接',k:.7,bot:'fix',top:'pin',f:s=>(Math.sin(q*s)/q-Math.cos(q*s)+1-s)/1.4}];
// 歐拉臨界載重（kN）：E 用 GPa、I 用 mm⁴、有效長度用 m
const euler=(E,I,KL)=>PI*PI*E*1000*I/(KL*1000)**2/1000;
const H=250;
// 直柱（虛線）與挫屈形狀（藍線）
const column=(W,e,L,amp=34)=>{
 const x=W/2-20,b=218,t=52,Y=s=>b-(b-t)*s;let d='';for(let i=0;i<=40;i++)d+=(i?'L':'M')+(x+amp*e.f(i/40))+' '+Y(i/40);
 const tx=x+amp*e.f(1),hatch=(y,s)=>Ln(x-22,y,x+22,y,'ink',4)+[0,1,2,3].map(i=>Ln(x-20+i*12,y+8*s,x-12+i*12,y,'ink',1.4)).join('');
 let g=Ln(x,b,x,t,'mut',1.5,'5 4')+`<path d="${d}" fill="none" stroke="var(--add)" stroke-width="5"/>`;
 g+=e.bot==='fix'?hatch(b,1):`<path d="M${x} ${b}l-10 16h20z" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>`;
 g+=e.top==='fix'?hatch(t,-1):e.top==='pin'?`<circle cx="${x}" cy="${t}" r="6" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>`+Ln(x-20,t-9,x-20,t+9,'ink',3)+Ln(x-20,t,x-6,t,'ink',2):'';
 g+=arrow(tx,8,tx,t-(e.top==='free'?3:11),'sub',3)+T(tx+10,20,'P',{c:'sub',b:1,a:'start'});
 return g+Ln(x+66,b,x+66,t,'mut',1)+Ln(x+61,b,x+71,b,'mut',1)+Ln(x+61,t,x+71,t,'mut',1)+T(x+74,(b+t)/2+4,`${num(L)} m`,{c:'mut',a:'start'});
};
const fig=(e,L)=>({h:H,aria:`${e.name}的柱，長 ${L} m`,draw:W=>column(W,e,L,0)});
const after=(e,L)=>({h:H,aria:`${e.name}的挫屈形狀`,draw:W=>column(W,e,L)});
// 同一根柱從兩個方向看：左邊沒有側撐、右邊中間有側撐；最右側是斷面
const axes=(W,L)=>P.cols(W,3).map((c,i)=>{
 if(i===2)return P.box(c.c-24,70,48,9,{s:'ink'})+P.box(c.c-24,121,48,9,{s:'ink'})+P.box(c.c-4,79,8,42,{s:'ink'})+Ln(c.c-38,100,c.c+38,100,'add',2,'6 4')+Ln(c.c,54,c.c,146,'sub',2,'6 4')+T(c.c,46,'y 弱軸',{c:'sub',b:1,z:12})+T(c.c+36,92,'x',{c:'add',b:1,z:12})+T(c.c,170,'斷面',{b:1,z:12})+T(c.c,188,'x 是強軸',{c:'add',z:12});
 const f=s=>i?13*Math.sin(2*PI*s):20*Math.sin(PI*s),k=i?'sub':'add';let d='';for(let j=0;j<=40;j++)d+=(j?'L':'M')+(c.c+f(j/40))+' '+(142-104*j/40);
 return Ln(c.c,142,c.c,38,'mut',1.2,'4 4')+P.path(d,{s:k,w:4})+P.pin(c.c,143)+arrow(c.c,10,c.c,34,'ink',3)+(i?Ln(c.c-30,90,c.c-4,90,'ink',2.5)+P.wall(c.c-30,90,24):'')+T(c.c,178,i?'繞弱軸彎':'繞強軸彎',{c:k,b:1,z:12})+T(c.c,196,i?'中間有側撐':`全長 ${num(L)} m`,{c:'mut',z:12})}).join('');
Lessons.add({
id:'13-column-buckling',no:13,unit:'材料力學',title:'柱的挫屈',goal:'判斷柱子會往哪邊彎出去，並算出撐得住的臨界載重。',mins:55,
see:`
<h3>細長的柱子不是被壓壞，是突然彎出去</h3>
[[ruler]]
<p>拿一把塑膠尺直立往下壓，還沒壓碎就先彎掉了，這就是<b>挫屈</b>。它跟材料強度沒有直接關係，只看<b>剛性和長度</b>。</p>
<div class="f">P<sub>cr</sub> = π² E I ÷ (K L)²</div>
<dl class="parts">
<dt>P<sub>cr</sub></dt><dd>臨界載重，超過就會挫屈</dd>
<dt>I</dt><dd>慣性矩，用<b class="s">最小</b>的那個方向</dd>
<dt>KL</dt><dd>有效長度，也就是「一個完整半波」的長度</dd></dl>
<h3>K 由兩端的固定方式決定</h3>
<dl class="parts">
<dt>兩端鉸接</dt><dd>K = 1</dd>
<dt>固定・自由</dt><dd>K = 2（像旗桿，最不利）</dd>
<dt>兩端固定</dt><dd>K = 0.5（最有利）</dd>
<dt>固定・鉸接</dt><dd>K = 0.7</dd></dl>
[[ks]]
<p>這些是理論值。實際的固定端不會完全不轉，設計規範建議的 K 會取大一點，考設計題時以題目或規範給的值為準。</p>
<h3>細長比：一眼看出柱子多容易挫屈</h3>
<div class="f">r = √(I ÷ A)　　λ = KL ÷ r<br>σ<sub>cr</sub> = π² E ÷ λ²</div>
<p>λ 越大越細長，臨界應力越低。</p>
[[lam]]
<div class="exam"><b>使用前先檢查：</b>這條公式假設材料還在彈性範圍。算出的 σ<sub>cr</sub> 如果超過降伏應力，代表柱子會先降伏，不能直接用。</div>`,
pics:{
 ruler:{h:196,cap:'矮胖的會被壓碎；細長的還沒碎就先彎出去，這就是挫屈。',draw:W=>P.cols(W,2,430).map((c,i)=>{const y=140;return P.ground(c.c,y,90)+arrow(c.c,i?4:46,c.c,i?26:72,'sub',4)+T(c.c+10,i?18:58,'P',{c:'sub',b:1,a:'start'})+(i?Ln(c.c,y,c.c,30,'mut',1.2,'4 4')+P.path(`M${c.c} ${y}Q${c.c+58} 85 ${c.c} 30`,{s:'add',w:7}):P.path(`M${c.c-22} ${y}Q${c.c-34} 108 ${c.c-22} 76H${c.c+22}Q${c.c+34} 108 ${c.c+22} ${y}Z`,{f:'pale'})+P.path(`M${c.c-10} 78l8 18l-9 14l10 26M${c.c+12} 80l-5 20l8 16`,{s:'sub',w:1.8}))+T(c.c,170,i?'細長':'矮胖',{b:1})+T(c.c,188,i?'突然彎出去':'被壓碎或降伏',{c:i?'add':'mut',b:1,z:12})}).join('')},
 // 橘色＝一個完整半波，長度就是有效長度
 ks:{h:252,cap:'橘色那段就是「一個完整半波」，它的長度就是有效長度 KL。旗桿型要把倒影補上才是半波，所以是 2 倍。',draw:W=>P.cols(W,4,460).map((c,i)=>{const e=ENDS[i],b=128,t=36,x=c.c-6,A=[16,18,16,14][i],pt=(u,v)=>{let d='';for(let j=0;j<=30;j++){const s=u+(v-u)*j/30;d+=(j?'L':'M')+(x+A*(s<0?e.f(-s):e.f(s)))+' '+(b-(b-t)*s)}return d},r=[[0,1],[0,1],[.25,.75],[.3,1]][i];
   return Ln(x,b,x,t,'mut',1,'3 4')+(i===1?P.path(pt(-1,0),{s:'sub',w:4,dash:'5 5'}):'')+P.path(pt(0,1),{s:'line',w:4})+P.path(pt(...r),{s:'sub',w:5})+(e.bot==='fix'?P.ground(x,b,30):P.pin(x,b+1))+(e.top==='fix'?P.ground(x,t,30,-1):e.top==='pin'?P.ring(x,t,5,{f:'bg'}):'')
    +T(c.c,18,['鉸・鉸','固定・自由','固定・固定','固定・鉸'][i],{b:1,z:11.5})+T(c.c,244,`K = ${e.k}`,{c:'sub',b:1})}).join('')},
 lam:{h:198,cap:'越往右越細長，撐得住的應力掉得很快。左邊超過降伏應力的虛線部分不能用，那裡是先降伏。',draw:W=>{const w=Math.min(W-80,280),x=(W-w)/2+6,y=160,X=l=>x+w*l/220,Y=s=>y-124*s/330,f=p=>Y(PI*PI*200000/((p-x)*220/w)**2);return arrow(x,y,x,14,'ink',2)+arrow(x,y,x+w+12,y,'ink',2)+T(x+8,18,'臨界應力（MPa）',{b:1,z:12,a:'start'})+T(x+w,y+18,'細長比 λ →',{b:1,z:12,a:'end'})+P.box(x,Y(250),X(88.9)-x,y-Y(250),{f:'sub',o:.15,s:'none'})+P.curve(f,X(79),X(88.9),'mut',2,'5 4')+Ln(x,Y(250),X(88.9),Y(250),'sub',3)+P.curve(f,X(88.9),X(215),'add',4)+T((x+X(88.9))/2,Y(120),'先降伏',{c:'sub',b:1})+T(X(150),Y(150),'先挫屈',{c:'add',b:1})+T(x-5,Y(250)+4,'250',{c:'sub',z:12,a:'end'})}}},
demo:{h:H,aria:'柱的挫屈形狀，隨端部條件改變',ctl:[{id:'e',label:'端部條件（1～4，名稱看下方）',unit:'',min:1,max:4,step:1,v:1},{id:'L',label:'柱長 L',unit:'m',min:2,max:6,step:.5,v:3},{id:'a',label:'方形鋼棒邊長',unit:'mm',min:40,max:100,step:10,v:60}],
 draw:(v,W)=>column(W,ENDS[v.e-1],v.L),
 read:v=>{const e=ENDS[v.e-1],P=euler(200,v.a**4/12,e.k*v.L),s=P*1000/v.a**2;return `<span><b>${e.name}</b>，K = ${e.k}</span><span>P<sub>cr</sub> = <b class="a">${num(P,0)}</b> kN</span><span>σ<sub>cr</sub> = <b class="s">${num(s,0)}</b> MPa${s>250?'，超過降伏 250，公式不適用':''}</span>`}},
think:[
 {q:'柱長變 2 倍，其他不變，臨界載重變多少？',opts:['一半','四分之一','八分之一'],a:1,why:'KL 在分母而且是平方，2² = 4。所以在柱子中間加一個側向支撐，讓長度減半，效果就是 4 倍。'},
 {q:'一根扁長形斷面（30 × 60 mm）的柱子，會往哪個方向彎出去？',opts:['往薄的方向','往厚的方向','不一定'],a:0,why:'兩個方向的端部條件相同時，I 小的方向先挫屈。拿尺來壓就知道，一定往薄的那面彎。'}],
guide:{prompt:'實心矩形鋼棒斷面 <b>60 × 40 mm</b>，長 <b>2 m</b>，兩端鉸接，E = <b>200 GPa</b>。求臨界載重。',
 fig:fig(ENDS[0],2),doneFig:after(ENDS[0],2),
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const col=(cap,i,over)=>M.fig(250,cap,W=>column(W,ENDS[i],2)+over(W/2-20));
  return [M.fig(130,'柱子會往*最薄的方向*彎，所以繞著 ~這條軸~ 算，40 mm 要取三次方。',W=>{const x=W/2-54,y=20;return P.box(x,y,108,72,{f:'sub',o:.35,s:'sub'})+Ln(x-16,y+36,x+124,y+36,'add',2.5,'6 4')+P.dim(x,y+88,x+108,y+88,'60 mm')+P.dim(x+132,y,x+132,y+72,'40',{c:'sub'})}),
   col('有效長度是*彎成一個完整弧形的長度*。兩端都能轉動時，就是整根柱子。',0,x=>P.dim(x-34,52,x-34,218,'KL ?',{c:'sub',off:-1})),
   col('*P* 大到這個程度，柱子就會突然往旁邊彎掉。',0,x=>arrow(x,8,x,41,'sub',6)+T(x-12,24,'臨界 ?',{c:'sub',b:1,a:'end'})),
   M.spread('臨界載重','應力 ?','把 ~臨界載重~ 分到整個切口（60 × 40 mm），*每 1 mm² 分到多少*。',{A:'切口 60 × 40',push:true}),
   col('頂端自由時，彎的形狀只有*半個弧形*，等於柱子變成 2 倍長。',1,x=>'')]})())(Beam,Pic,Mark),
 steps:[
  {ask:'弱軸的慣性矩是多少？',unit:'× 10⁴ mm⁴',answer:32,d:1,hints:['弱軸：三次方放在短邊 40。','60 × 40³ ÷ 12 = 320,000。'],why:'60 × 64,000 ÷ 12 = 320,000 = 32 × 10⁴ mm⁴',traps:[{v:72,say:'這是強軸（40 × 60³ ÷ 12）。柱子會往弱的方向彎，要用小的那個。'}]},
  {ask:'有效長度 KL 是多少？',unit:'mm',answer:2000,d:0,hints:['兩端鉸接 K = 1。'],why:'1 × 2000 = 2000 mm'},
  {ask:'臨界載重是多少？',unit:'kN',answer:euler(200,320000,2),d:1,hints:['P = π² × 200,000 × 320,000 ÷ 2000²，得到 N。','記得除以 1000 換成 kN。'],why:'157,914 N = 157.9 kN'},
  {ask:'臨界應力是多少？',unit:'MPa',answer:euler(200,320000,2)*1000/2400,d:1,hints:['157,914 N ÷ 斷面積。','斷面積 = 60 × 40 = 2400 mm²。'],why:'157,914 ÷ 2400 = 65.8 MPa，低於鋼的降伏應力，公式適用。'},
  {ask:'改成底部固定、頂端自由，臨界載重剩多少？',unit:'kN',answer:euler(200,320000,4),d:1,hints:['K 從 1 變成 2，有效長度變 2 倍。','載重變成 1/4。'],why:'157.9 ÷ 4 = 39.5 kN'}]},
practice:[
 {name:'端部條件與臨界載重',make(r){const e=r.pick(ENDS),d=r.pick([40,50,60,80]),ls=[];for(let l=.5;l<=9;l+=.5){const s=e.k*l*1000/(d/4);if(s>=95&&s<=230)ls.push(l)}
  const L=r.pick(ls),E=r.pick([200,205,210]),I=PI*d**4/64,P=euler(E,I,e.k*L);return{
  data:{type:ENDS.indexOf(e),k:e.k,d,L,E},prompt:`直徑 <b>${d} mm</b> 的實心圓鋼棒，長 <b>${num(L)} m</b>，<b>${e.name}</b>，E = <b>${E} GPa</b>。求有效長度和臨界載重（K 用理論值）。`,fig:fig(e,L),
  fields:[{label:'有效長度 KL',unit:'m',answer:e.k*L,d:2,traps:e.k===1?[]:[{v:L,say:'還要乘上 K。看兩端的固定方式。'}]},{label:'臨界載重',unit:'kN',answer:P,d:1,traps:[{v:P*2,say:'πd⁴/32 是扭轉用的 J。這裡是彎曲，I = πd⁴/64。'},{v:P*e.k*e.k,say:'還沒乘 K。有效長度是 K × L。'},{v:P*e.k*L*1000/1000,say:'有效長度要平方。'}]}],
  solution:[`${e.name}：K = ${e.k}，KL = ${e.k} × ${num(L)} = <b>${num(e.k*L)} m</b>`,`I = π × ${d}⁴ ÷ 64 = ${num(I,0)} mm⁴`,`P = π² × ${num(E*1000)} × ${num(I,0)} ÷ ${num(e.k*L*1000)}² = <b>${num(P,1)} kN</b>`,`檢查：臨界應力 = ${num(P*4000/PI/d/d,0)} MPa，還在彈性範圍`],solFig:after(e,L)}}},
 {name:'強軸與弱軸',make(r){const Iy=r.step(400,1600,100),Ix=Iy*r.pick([2.5,3,5,6]),L=r.step(6,10,1),Px=euler(200,Ix*1e4,L),Py=euler(200,Iy*1e4,L/2),weak=Py<Px;return{
  data:{Ix,Iy,L},prompt:`H 型鋼柱長 <b>${L} m</b>，兩端鉸接。弱軸方向在<b>柱的正中間</b>有側向支撐，強軸方向沒有。I<sub>x</sub> = <b>${num(Ix)} cm⁴</b>（強軸），I<sub>y</sub> = <b>${num(Iy)} cm⁴</b>（弱軸），E = 200 GPa，保持彈性。求兩個方向各自的臨界載重。`,fig:{h:210,aria:'柱的兩個彎曲方向與 H 型斷面的強弱軸',draw:W=>axes(W,L)},
  fields:[{label:'繞強軸挫屈',unit:'kN',answer:Px,d:0,traps:[{v:4*Px,say:'強軸方向沒有側向支撐，長度要用全長。'}]},{label:'繞弱軸挫屈',unit:'kN',answer:Py,d:0,traps:[{v:Py/4,say:'弱軸方向中間有支撐，有效長度只有一半。'}]}],
  solution:[`強軸：KL = ${L} m，P = π² × 200,000 × ${num(Ix)} × 10⁴ ÷ ${num(L*1000)}² = <b>${num(Px,0)} kN</b>`,`弱軸：中間撐住，KL = ${num(L/2)} m，P = π² × 200,000 × ${num(Iy)} × 10⁴ ÷ ${num(L*500)}² = <b>${num(Py,0)} kN</b>`,`柱的臨界載重取小的：${num(Math.min(Px,Py),0)} kN，會${weak?'繞弱軸':'繞強軸'}挫屈`,weak?'I 差距不到 4 倍，弱軸仍然比較弱':'I 差距超過 4 倍，加了支撐後反而換成強軸控制']}}},
 {name:'細長比與臨界應力',make(r){const A=r.step(40,120,5),rr=r.step(3,7,.5),I=Math.round(A*rr*rr),e=r.pick(ENDS),R=Math.sqrt(I/A),ls=[];for(let l=1;l<=14;l+=.5){const s=e.k*l*100/R;if(s>=95&&s<=200)ls.push(l)}
  const L=r.pick(ls),lam=e.k*L*100/R,s=PI*PI*200000/lam**2;return{
  data:{A,I,L,k:e.k},prompt:`鋼柱斷面積 <b>${A} cm²</b>，弱軸慣性矩 <b>${num(I)} cm⁴</b>，長 <b>${num(L)} m</b>，<b>${e.name}</b>（K = ${e.k}），E = 200 GPa。求細長比 KL/r 和臨界應力。`,fig:fig(e,L),
  fields:[{label:'細長比 KL/r',unit:'',answer:lam,d:1,traps:e.k===1?[]:[{v:lam/e.k,say:'漏了 K。'}]},{label:'臨界應力',unit:'MPa',answer:s,d:1,traps:[{v:PI*PI*200000/lam,say:'細長比要平方。'}]}],
  solution:[`r = √(${num(I)} ÷ ${A}) = ${num(R)} cm`,`KL/r = ${e.k} × ${num(L*100)} ÷ ${num(R)} = <b>${num(lam,1)}</b>`,`σ = π² × 200,000 ÷ ${num(lam,1)}² = <b>${num(s,1)} MPa</b>`,`臨界載重 = ${num(s,1)} × ${num(A*100)} mm² = ${num(s*A/10,0)} kN`]}}}
]});
}
