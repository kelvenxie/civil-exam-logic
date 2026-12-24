/* 第 12 課：梁的撓度 */
{
const P=Pic;
const {num,T,Ln,arrow}=Beam;
// 撓曲線：載重圖下方畫放大的變形。f(ξ)＝0~1 的相對變形，px＝最大變形像素
const shape=(W,b,f,px,label)=>{
 const X=Beam.scale(W,b.L),y=214;let d='';for(let i=0;i<=60;i++)d+=(i?'L':'M')+X(b.L*i/60)+' '+(y+px*f(i/60));
 const at=b.fix?1:.5,yy=y+px*f(at);
 return Beam.figure(W,b)+Ln(X(0),y,X(b.L),y,'mut',1.5,'5 4')+`<path d="${d}" fill="none" stroke="var(--add)" stroke-width="4"/>`+(px>8?Beam.arrow(X(b.L*at),y,X(b.L*at),yy-2,'sub',2):'')+T(Math.min(X(b.L*at),W-52),yy+19,label,{c:'sub',b:1});
};
const ss=x=>16/5*(x-2*x**3+x**4),cu=x=>(x**4-4*x**3+6*x*x)/3;   // 簡支梁與懸臂梁均布載重的變形曲線
const inert=(b,h)=>b*h**3/12;                                    // cm⁴
// EI（N·mm²）：E 用 GPa、I 用 cm⁴
const EI=(E,I)=>E*1000*I*1e4;
const DH=290;
Lessons.add({
id:'12-beam-deflection',no:12,unit:'材料力學',title:'梁的撓度',goal:'用公式和疊加法求簡支梁、懸臂梁的最大撓度，單位不出錯。',mins:60,
see:`
<h3>撓度＝把彎矩再累加兩次</h3>
[[chain]]
<div class="f">載重 →<b class="a">∫</b>→ 剪力 →<b class="a">∫</b>→ 彎矩 →<b class="a">∫</b>→ 轉角 →<b class="a">∫</b>→ 撓度</div>
<p>第 6 課走完前兩步。後兩步要先把彎矩除以 <b>EI</b>（材料剛性 × 斷面抗彎能力），得到每一小段彎了多少，再一路加起來。</p>
<h3>四個必背公式</h3>
[[four]]
<dl class="parts">
<dt>簡支・均布</dt><dd>δ = 5wL⁴ ÷ (384 EI)，在跨中</dd>
<dt>簡支・中央集中</dt><dd>δ = PL³ ÷ (48 EI)，在跨中</dd>
<dt>懸臂・均布</dt><dd>δ = wL⁴ ÷ (8 EI)，在自由端</dd>
<dt>懸臂・端點集中</dt><dd>δ = PL³ ÷ (3 EI)，在自由端</dd></dl>
<h3>疊加法：分開算，再相加</h3>
[[superp]]
<p>同時有好幾個載重時，每個載重單獨算撓度，同一位置的結果直接相加。</p>
<h3>單位全部換成 N 和 mm</h3>
[[unit]]
<dl class="parts">
<dt>w</dt><dd>1 kN/m = 1 N/mm，<b>數字不變</b></dd>
<dt>L</dt><dd>m × 1000</dd>
<dt>E</dt><dd>GPa × 1000 = MPa</dd>
<dt>I</dt><dd>cm⁴ × 10,000 = mm⁴</dd></dl>
<div class="exam"><b>考試怎麼問：</b>114 年結構設計第二題就是用 5/48 × M L² ÷ (Ec Ie) 求 RC 梁的即時撓度。把 M = wL²/8 代進去，就是上面的 5wL⁴ ÷ 384 EI。</div>`,
pics:{
 chain:{h:292,cap:'由上往下，每一張都是上一張一路累加的結果，最後就是梁真正彎下去的樣子。',draw:W=>{const w=Math.min(W-120,260),x=(W-w)/2+26,r=x+w,m=(x+r)/2,u=p=>(p-x)/w,ys=[34,92,146,206,254],lab=['載重 w','剪力 V','彎矩 M','轉角 θ','撓度 δ'];let g=P.udl(x,r,34,18);
  const fs=[null,p=>92-20*(1-2*u(p)),p=>146+26*4*u(p)*(1-u(p)),p=>206-20*(1-6*u(p)**2+4*u(p)**3),p=>254+26*3.2*(u(p)-2*u(p)**3+u(p)**4)];
  for(let i=0;i<5;i++){g+=Ln(x,ys[i],r,ys[i],'ink',1.4)+T(x-12,ys[i]+5,lab[i],{b:1,a:'end',z:12});if(i)g+=i===4?P.curve(fs[4],x,r,'add',4):P.area(fs[i],x,r,ys[i],i%2?'sub':'add')}
  return g+arrow(x-74,46,x-74,248,'mut',2.5)}},
 four:{h:232,cap:'四種情況的長相。懸臂梁只有一端撐住，所以分母小很多，撓度大很多。',draw:W=>[0,1].map(q=>P.cols(W,2,430).map((c,i)=>{const w=c.w-50,x=c.c-w/2,y=44+q*114,f=q?p=>y+20*((p-x)/w)**2:p=>y+16*(1-((p-c.c)/(w/2))**2);
   return (i?(q?arrow(x+w,y-34,x+w,y+15,'sub',4):arrow(c.c,y-34,c.c,y+12,'sub',4)):P.udl(x+q*7,x+w,y-8,18))+Ln(x,y,x+w,y,'line',2)+P.curve(f,x,x+w,'add',4.5)+(q?P.wall(x,y,36):P.pin(x,y+2)+P.roller(x+w,y+2))+T(c.c,y+42,['5wL⁴ ÷ 384EI','PL³ ÷ 48EI','wL⁴ ÷ 8EI','PL³ ÷ 3EI'][q*2+i],{b:1,z:12})}).join('')).join('')},
 superp:{h:130,cap:'兩種載重一起作用的撓度，等於各自撓度相加。',draw:W=>P.cols(W,3).map((c,i)=>{const w=c.w-34,x=c.c-w/2,y=52,s=[12,16,28][i],f=p=>y+s*(1-((p-c.c)/(w/2))**2);return (i!==1?P.udl(x,x+w,y-6,14):'')+(i?arrow(c.c,14,c.c,y+s-4,'ink',3):'')+Ln(x,y,x+w,y,'line',2)+P.curve(f,x,x+w,'add',4)+(i?T(c.x,y+6,i===1?'+':'=',{b:1,z:20}):'')+T(c.c,108,['δ₁','δ₂','δ₁ + δ₂'][i],{b:1,c:'add',z:15})}).join('')},
 unit:{h:66,cap:'w 的數字不用變，其他都要換。只要有一個漏換，答案就差好幾個零。',draw:W=>P.flow(W,6,[['L × 10³','m → mm','sub'],['I × 10⁴','cm⁴ → mm⁴','add'],['E × 10³','→ MPa']])}},
demo:{h:DH,aria:'簡支梁撓曲形狀',ctl:[{id:'w',label:'均布載重 w',unit:'kN/m',min:5,max:30,step:5,v:20},{id:'L',label:'跨度 L',unit:'m',min:4,max:10,step:1,v:8},{id:'h',label:'梁高 h（寬 30 cm，E = 25 GPa）',unit:'cm',min:40,max:80,step:5,v:50}],
 draw:(v,W)=>{const D=5*v.w*(v.L*1000)**4/(384*EI(25,inert(30,v.h)));return shape(W,{L:v.L,sup:[0,v.L],udl:[{w:v.w,a:0,b:v.L}]},ss,Math.max(1,D*.5),`δ = ${num(D,1)} mm`)},
 read:v=>{const D=5*v.w*(v.L*1000)**4/(384*EI(25,inert(30,v.h)));return `<span>撓度 δ = <b class="s">${num(D,1)}</b> mm</span><span>L ÷ δ = <b>${num(v.L*1000/D,0)}</b></span><span>變形放大顯示</span>`}},
think:[
 {q:'跨度變 2 倍，均布載重不變，撓度變幾倍？',opts:['4 倍','8 倍','16 倍'],a:2,why:'撓度跟 L⁴ 成正比，2⁴ = 16。所以大跨度通常是撓度在控制，不是強度。'},
 {q:'想讓撓度減半，哪個做法最有效？',opts:['梁寬加 26%','梁高加 26%','兩個一樣'],a:1,why:'I = bh³/12。高度加 26% 時 1.26³ ≈ 2，撓度剛好減半；寬度加 26% 只少約 2 成。'}],
guide:{prompt:'簡支梁跨度 <b>6 m</b>，均布載重 <b>10 kN/m</b>，斷面 <b>30 × 50 cm</b>，E = <b>25 GPa</b>。求跨中撓度。',
 fig:{h:Beam.FIG_H,aria:'6 m 簡支梁受均布載重',draw:W=>Beam.figure(W,{L:6,sup:[0,6],udl:[{w:10,a:0,b:6}]})},
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const sag=(X,y,a,c)=>P.curve(p=>y+14+a*Math.sin(Math.PI*(p-X(0))/(X(6)-X(0))),X(0),X(6),c,3.5);
  return [M.sect(170,Section.rect(30,50),'*整個斷面*對 ~中間那條軸~ 的慣性矩。梁受力時就是繞著這條軸彎。',o=>o.part(0)+Ln(o.L-6,o.Y(25),o.R+10,o.Y(25),'add',2.5,'6 4')),
   M.flow('換成 *mm⁴*：長度差 10 倍，四次方就差 10,000 倍。',[['cm⁴','上一步算的','add'],['× 10⁴','每邊差 10 倍'],['? mm⁴','這一步','sub']]),
   M.flow('EI 代表*整根梁有多難彎*。',[['E','材料有多硬','add'],['× I','斷面形狀','add'],['EI ?','抗彎的能力','sub']]),
   M.beam(140,{L:6,sup:[0,6],udl:[{w:10,a:0,b:6}]},'撓度是跨度正中間*往下掉多少*（圖上放大很多）。',({X,y})=>sag(X,y,30,'sub')+P.dim(X(3),y+8,X(3),y+44,'?',{c:'sub'})),
   M.fig(150,'高度變成 2 倍，I 變成 2 × 2 × 2 倍，梁就*難彎很多*。',W=>{const c=P.cols(W,2,300);return P.box(c[0].c-18,72,36,56,{f:'add',o:.25,s:'add'})+P.dim(c[0].c+26,72,c[0].c+26,128,'50',{c:'add'})+P.box(c[1].c-18,16,36,112,{f:'sub',o:.35,s:'sub'})+P.dim(c[1].c+26,16,c[1].c+26,128,'100',{c:'sub'})+T(c[0].c,146,'原來',{c:'mut',z:12})+T(c[1].c,146,'改高',{c:'mut',z:12})})]})())(Beam,Pic,Mark),
 steps:[
  {ask:'慣性矩 I 是多少？',unit:'cm⁴',answer:312500,d:0,hints:['bh³ ÷ 12。'],why:'30 × 50³ ÷ 12 = 312,500 cm⁴'},
  {ask:'換成 mm⁴ 是多少？',unit:'× 10⁹ mm⁴',answer:3.125,d:3,hints:['1 cm⁴ = 10⁴ mm⁴。','312,500 × 10,000 = 3,125,000,000。'],why:'3.125 × 10⁹ mm⁴'},
  {ask:'EI 是多少？',unit:'× 10¹³ N·mm²',answer:7.8125,d:2,hints:['E = 25,000 MPa。','25,000 × 3.125 × 10⁹。'],why:'7.81 × 10¹³ N·mm²'},
  {ask:'跨中撓度是多少？',unit:'mm',answer:2.16,d:2,hints:['δ = 5wL⁴ ÷ (384 EI)，w = 10 N/mm，L = 6000 mm。','分子 5 × 10 × 6000⁴ = 6.48 × 10¹⁶；分母 384 × 7.81 × 10¹³ = 3.00 × 10¹⁶。'],why:'6.48 ÷ 3.00 = 2.16 mm'},
  {ask:'梁高改成 100 cm，撓度變成多少？',unit:'mm',answer:.27,d:2,hints:['高度 2 倍，I 變 8 倍。'],why:'2.16 ÷ 8 = 0.27 mm'}]},
practice:[
 {name:'簡支梁均布載重',make(r){const L=r.int(4,12),w=r.step(5,30,1),[b,h]=r.pick([[25,50],[30,50],[30,60],[35,70],[40,80]]),E=r.pick([22,25,28]),I=inert(b,h),D=5*w*(L*1000)**4/(384*EI(E,I)),bm={L,sup:[0,L],udl:[{w,a:0,b:L}]};return{
  data:{beam:bm,E,b,h},prompt:`簡支梁載重如圖，斷面 <b>${b} × ${h} cm</b>，E = <b>${E} GPa</b>。求最大撓度，以及 L ÷ δ 的比值。`,fig:{h:Beam.FIG_H,aria:'簡支梁受均布載重',draw:W=>Beam.figure(W,bm)},
  fields:[{label:'最大撓度',unit:'mm',answer:D,d:2,traps:[{v:D/5,say:'公式的分子有 5：5wL⁴ ÷ (384 EI)。'}]},{label:'L ÷ δ',unit:'',answer:L*1000/D,d:0}],
  solution:[`I = ${b} × ${h}³ ÷ 12 = ${num(I,0)} cm⁴`,`EI = ${num(E*1000)} × ${num(I,0)} × 10⁴ = ${num(EI(E,I)/1e13,2)} × 10¹³ N·mm²`,`δ = 5 × ${w} × ${num(L*1000)}⁴ ÷ (384 × EI) = <b>${num(D,2)} mm</b>`,`L ÷ δ = ${num(L*1000)} ÷ ${num(D,2)} = <b>${num(L*1000/D,0)}</b>。規範常用 L/360 這類比值當上限，數字越大代表撓度越小`]}}},
 {name:'疊加法：均布加中央集中',make(r){const L=r.pick([4,6,8,10]),w=r.step(4,20,2),P=r.step(20,120,10),[b,h]=r.pick([[30,50],[30,60],[35,70],[40,80]]),E=25,I=inert(b,h),k=EI(E,I),l=L*1000,D1=5*w*l**4/(384*k),D2=P*1000*l**3/(48*k),bm={L,sup:[0,L],pts:[{P,x:L/2}],udl:[{w,a:0,b:L}]};return{
  data:{beam:bm,E,b,h},prompt:`簡支梁同時受均布載重和跨中集中力，斷面 <b>${b} × ${h} cm</b>，E = <b>25 GPa</b>。求集中力單獨造成的跨中撓度，以及總撓度。`,fig:{h:Beam.FIG_H,aria:'簡支梁受均布載重與中央集中力',draw:W=>Beam.figure(W,bm)},
  fields:[{label:'集中力造成的撓度',unit:'mm',answer:D2,d:2,traps:[{v:P*1000*l**3/(3*k),say:'PL³/3EI 是懸臂梁。簡支梁中央集中力是 PL³/48EI。'}]},{label:'總撓度',unit:'mm',answer:D1+D2,d:2,traps:[{v:D1,say:'這只有均布載重造成的，還要加上集中力的部分。'}]}],
  solution:[`I = ${num(I,0)} cm⁴，EI = ${num(k/1e13,2)} × 10¹³ N·mm²`,`集中力：PL³/48EI = ${num(P*1000)} × ${num(l)}³ ÷ (48 EI) = <b>${num(D2,2)} mm</b>`,`均布：5wL⁴/384EI = ${num(D1,2)} mm`,`總撓度 = ${num(D2,2)} + ${num(D1,2)} = <b>${num(D1+D2,2)} mm</b>`]}}},
 {name:'懸臂梁',make(r){const L=r.step(2,5,1),w=r.step(4,20,2),P=r.step(5,40,5),[b,h]=r.pick([[30,50],[30,60],[35,60],[40,70]]),E=25,I=inert(b,h),k=EI(E,I),l=L*1000,D1=w*l**4/(8*k),D2=P*1000*l**3/(3*k),bm={L,fix:true,pts:[{P,x:L}],udl:[{w,a:0,b:L}]};return{
  data:{beam:bm,E,b,h},prompt:`懸臂梁載重如圖，斷面 <b>${b} × ${h} cm</b>，E = <b>25 GPa</b>。求集中力單獨造成的自由端撓度，以及總撓度。`,fig:{h:Beam.FIG_H,aria:'懸臂梁受均布載重與端點集中力',draw:W=>Beam.figure(W,bm)},
  fields:[{label:'集中力造成的撓度',unit:'mm',answer:D2,d:2,traps:[{v:P*1000*l**3/(48*k),say:'PL³/48EI 是簡支梁。懸臂梁端點集中力是 PL³/3EI。'}]},{label:'總撓度',unit:'mm',answer:D1+D2,d:2,traps:[{v:D2+5*w*l**4/(384*k),say:'均布載重的部分用了簡支梁公式。懸臂梁是 wL⁴/8EI。'},{v:D1,say:'這只有均布載重造成的，還要加上集中力的部分。'}]}],
  solution:[`I = ${num(I,0)} cm⁴，EI = ${num(k/1e13,2)} × 10¹³ N·mm²`,`集中力：PL³/3EI = <b>${num(D2,2)} mm</b>`,`均布：wL⁴/8EI = ${num(D1,2)} mm`,`總撓度 = ${num(D2,2)} + ${num(D1,2)} = <b>${num(D1+D2,2)} mm</b>`],solFig:{h:DH,aria:'懸臂梁變形圖',draw:W=>shape(W,bm,cu,46,`δ = ${num(D1+D2,2)} mm`)}}}}
]});
}
