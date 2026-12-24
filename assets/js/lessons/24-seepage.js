/* 第 24 課：滲流 */
{
const P=Pic,{num,T,Ln,arrow}=Beam,{GW:G,level}=Soil;
// 114 年大地工程第一題：四層土上下串聯。h 層厚 m、A 面積 m²、k 透水係數 cm/s
const EX=[{n:'A',h:1,A:.2,k:1},{n:'B',h:.5,A:.1,k:.5},{n:'C',h:1.5,A:.8,k:1.5},{n:'D',h:2,A:.4,k:2}],PT='bcdef';
// 四層土的示意圖（寬度只是示意）；有給 loss 就標出各層水頭損失
const tower=(W,loss)=>{const x=W/2-34,k=34,w=s=>[62,44,96,76]['ABCD'.indexOf(s.n)];let y=34,z=0,h=4,g=P.box(x-34,y,68,k,{f:'add',o:.28,s:'add'})+level(x+20,y)+T(x-44,y+5,'a',{b:1,a:'end'})+T(x+56,y+20,'水 1 m',{c:'add',b:1,a:'start',z:12});y+=k;
 if(loss)g+=T(W-40,18,'總水頭 m',{c:'mut',z:12})+T(W-40,39,'4',{c:'add',b:1})+T(W-40,y+5,'4',{c:'add',b:1});
 EX.forEach((s,i)=>{const H=Math.max(24,s.h*k);g+=P.box(x-w(s)/2,y,w(s),H,{f:'sub',o:[.3,.45,.15,.25][i]})+T(x,y+H/2+5,s.n,{b:1})+T(x-54,y+4,PT[i],{b:1,a:'end'})+(loss?arrow(x+56,y+H/2-9,x+56,y+H/2+9,'sub',2.5)+T(x+66,y+H/2+5,`−${num(loss[i],2)}`,{c:'sub',b:1,a:'start',z:12}):T(x+54,y+H/2+(s.h>.5?-1:5),s.h>.5?`A ${num(s.A)} m²`:`${num(s.A)} m²、${num(s.k)} cm/s`,{a:'start',z:11.5})+(s.h>.5?T(x+54,y+H/2+14,`k ${num(s.k)} cm/s`,{a:'start',z:11.5}):''))+(loss?'':P.dim(x-84,y,x-84,y+H,`${num(s.h)} m`,{off:-1}));y+=H;if(loss){h-=loss[i];g+=T(W-40,y+5,num(h,2),{c:'add',b:1})}});
 g+=T(x-54,y+4,'f',{b:1,a:'end'})+arrow(x,y+4,x,y+30,'add',4)+T(x+10,y+24,'水流出，f 的總水頭 = 0',{c:'add',b:1,a:'start',z:12});return g};
// 定水頭試驗：左右水位差 h，中間土樣長 L
const darcy=(W,o)=>{const w=Math.min(W-130,220),x=(W-w)/2,b=150,yl=40,yr=92;return P.box(x-38,yl,38,b-yl,{f:'add',o:.28,s:'add'})+P.box(x+w,yr,38,b-yr,{f:'add',o:.28,s:'add'})+P.box(x,b-44,w,44,{f:'sub',o:.3})+Ln(x-38,b,x+w+38,b,'ink',3)+Ln(x,b-44,x,26,'ink',2.5)+Ln(x+w,b-44,x+w,26,'ink',2.5)+Ln(x-38,b,x-38,26,'ink',2.5)+Ln(x+w+38,b,x+w+38,26,'ink',2.5)+level(x-19,yl)+level(x+w+19,yr)+arrow(x+w*.3,b-22,x+w*.72,b-22,'add',4.5)+T(x+w*.5,b-50,o.soil??'土',{b:1})+Ln(x-38,yl,x+w-16,yl,'add',1.2,'4 4')+P.dim(x+w-16,yl,x+w-16,yr,o.h,{off:-1,c:'sub'})+Ln(x+w-20,yr,x+w,yr,'add',1.2,'4 4')+P.dim(x,b+14,x+w,b+14,o.L)};
// 三層水平土層；dir＝0 水平流、1 垂直流
const strata=(W,ls,dirs)=>{const D=ls.reduce((s,l)=>s+l.h,0),k=126/D,w=Math.min(W-130,220),x=(W-w)/2+14;let y=dirs.includes(1)?40:20,g='';const y0=y;ls.forEach((l,i)=>{g+=P.box(x,y,w,l.h*k,{f:'sub',o:[.15,.35,.22][i%3]})+T(x+w/2,y+l.h*k/2+5,`k = ${num(l.k,2)}`,{b:1})+P.dim(x-12,y,x-12,y+l.h*k,`${num(l.h,1)} m`,{off:-1});y+=l.h*k});
 if(dirs.includes(0))g+=arrow(x+8,y0+63,x+46,y0+63,'add',4)+T(x+27,y0+53,'水平',{c:'add',b:1,z:12});if(dirs.includes(1))g+=arrow(x+w-26,y0-30,x+w-26,y0+8,'sub',4)+T(x+w-36,y0-14,'垂直',{c:'sub',b:1,z:12,a:'end'});return g};
// 向上滲流的水槽：土厚 L，右側水位比土面水位高 h
const boil=(W,{L,h,hl,Ll,z,k=22})=>{const w=110,x=W/2-86,b=196,t=b-L*k,yw=t-20,yr=yw-Math.min(h*k,72);return P.box(x,yw,w,t-yw,{f:'add',o:.28,s:'none'})+P.box(x,t,w,b-t,{f:'sub',o:.32})+Ln(x,b,x,yw-14,'ink',3)+Ln(x+w,b,x+w,yw-14,'ink',3)+level(x+18,yw)+P.path(`M${x+w/2-9} ${b}V${b+30}H${x+w+52}V${yr-10}M${x+w/2+9} ${b}V${b+14}H${x+w+34}V${yr-10}`,{w:2.5})+P.box(x+w+34,yr,18,b+14-yr,{f:'add',o:.28,s:'none'})+level(x+w+43,yr)+Ln(x+w,yw,x+w+76,yw,'add',1.2,'4 4')+P.dim(x+w+68,yr,x+w+68,yw,hl,{c:'sub'})+P.dim(x-12,t,x-12,b,Ll,{off:-1})+[.25,.5,.75].map(s=>arrow(x+w*s,b-8,x+w*s,b-Math.min(46,(b-t)*.6),'add',3.5)).join('')+(z!=null?P.dot(x+w-10,t+z*k,6,'sub')+T(x+w+9,t+z*k+5,'A',{c:'sub',b:1,a:'start'}):'')};
const loss=EX.map(s=>4*(s.h/(s.k*s.A))/18.75);
Lessons.add({
id:'24-seepage',no:24,unit:'土壤力學',title:'滲流',goal:'用總水頭判斷水往哪流，算出流量、層狀土的透水係數，並檢查砂湧。',mins:65,
see:`
<h3>水從總水頭高的地方，流到低的地方</h3>
[[head]]
<p>插一根管子到地下，水會升到某個高度。那個高度就是<b>總水頭</b>，等於兩段相加：</p>
<div class="f">總水頭 = 位置水頭 z ＋ <b class="a">壓力水頭 u ÷ γ<sub>w</sub></b></div>
<p>水往哪流，看的是總水頭，<b>不是看水壓大小</b>。</p>
<h3>達西定律：流量 = k × i × A</h3>
[[darcy]]
<dl class="parts">
<dt>k</dt><dd>透水係數，砂大、黏土小</dd>
<dt>i</dt><dd>水力坡降 = 水頭差 h ÷ 流過的長度 L，像坡度，沒有單位</dd>
<dt>A</dt><dd>水流過的斷面積</dd></dl>
<h3>好幾層土：跟電阻、彈簧一樣分串聯和並聯</h3>
[[layers]]
<dl class="parts">
<dt>並聯</dt><dd>水平流，每層各走各的，流量相加：k<sub>H</sub> = <b class="a">Σ</b>(k × 厚) ÷ 總厚</dd>
<dt>串聯</dt><dd>垂直流，每層都要過，水頭損失相加：k<sub>V</sub> = 總厚 ÷ <b class="a">Σ</b>(厚 ÷ k)</dd></dl>
<h3>串聯時，每層各吃掉多少水頭</h3>
[[share]]
<p>串聯時每層的流量 q 一樣。把 T = L ÷ (k A) 當成「阻力」，每層損失 = q × T，所以<b>按 T 的比例分</b>：</p>
<div class="f">各層損失 = 總水頭差 × T<sub>i</sub> ÷ <b class="a">Σ</b>T</div>
<p>對照拉桿：伸長量 = 力 × L ÷ (A E)。水頭差對應伸長量、流量對應力、T 對應柔度。</p>
<h3>水往上衝太快，砂就浮起來</h3>
[[boil]]
<p>往上流的水會托住土粒，把有效應力抵掉。抵到 0 的時候土粒漂浮，就是<b class="s">砂湧</b>。</p>
<div class="f">臨界坡降 i<sub>cr</sub> = γ′ ÷ γ<sub>w</sub><br>安全係數 = i<sub>cr</sub> ÷ i</div>
<div class="exam"><b>考試怎麼問：</b>114 年大地工程第一題，就是上面的「串聯分水頭」：四層土疊在一起，求每層的水頭損失，並畫總水頭和高度的關係。下一頁「跟著做」就是這一題。</div>`,
pics:{
 head:{h:206,cap:'兩根管子的水升到不同高度。左邊的水面比較高，所以水從左往右流，跟兩點的深淺無關。',draw:W=>{const w=Math.min(W-60,300),x=(W-w)/2+6,b=166,a=x+w*.22,c=x+w*.78;return P.box(x,84,w,82,{f:'sub',o:.14,s:'none'})+Ln(x,84,x+w,84,'ink',3)+[[a,128,42,'1'],[c,146,72,'2']].map(([p,y,t,n],i)=>P.box(p-6,t,12,y-t,{f:'add',o:.35,s:'ink',w:1.5})+P.dot(p,y,6,'sub')+T(p+(i?14:-14),y+5,n,{b:1,c:'sub',a:i?'start':'end'})+Ln(p-16,t,p+16,t,'add',2)).join('')+Ln(x-14,b,x+w+14,b,'mut',1.5,'5 4')+P.dim(a+22,42,a+22,128,'壓力水頭',{c:'add'})+P.dim(a+22,128,a+22,b,'位置水頭')+arrow(a+34,30,c-20,60,'add',3)+T((a+c)/2+34,24,'水往這邊流',{c:'add',b:1,z:12})+T(W/2,188,'基準面',{c:'mut',z:12})}},
 darcy:{h:196,cap:'左邊水位高、右邊低。差 h 越大、路 L 越短，流得越快。',draw:W=>darcy(W,{h:'h',L:'流過的長度 L',soil:'面積 A'})},
 layers:{h:206,cap:'左：三條路同時走，最好走的那層主導。右：一層一層過，最難走的那層主導。',draw:W=>P.cols(W,2,440).map((c,i)=>{const w=92,x=c.c-w/2,y=48;return [0,1,2].map(j=>P.box(x,y+j*30,w,30,{f:'sub',o:[.14,.4,.22][j]})+(i?'':arrow(x+8,y+15+j*30,x+[82,34,58][j],y+15+j*30,'add',[5,2,3.5][j]))).join('')+(i?arrow(c.c,20,c.c,y+104,'add',4)+T(x+8,y+49,'最難走',{b:1,z:11.5,a:'start'}):'')+T(c.c,166,i?'垂直流 = 串聯':'水平流 = 並聯',{b:1})+T(c.c,188,i?'水頭損失相加':'流量相加',{c:'add',b:1,z:12})}).join('')},
 share:{h:190,cap:'兩層串聯。下層比較難走（T 是上層的 3 倍），水頭就在那裡掉得多：4 m 分成 1 和 3。',draw:W=>{const x=W/2-104,y=26,X=h=>W/2+14+h*20;return P.box(x,y,76,62,{f:'sub',o:.15})+P.box(x,y+62,76,62,{f:'sub',o:.45})+T(x+38,y+36,'T = 1',{b:1})+T(x+38,y+98,'T = 3',{b:1})+arrow(x+38,4,x+38,y-1,'add',4)+arrow(x+38,y+126,x+38,y+152,'add',4)+Ln(X(0),y,X(0),y+124,'ink',2)+P.path(`M${X(4)} ${y}L${X(3)} ${y+62}L${X(0)} ${y+124}`,{s:'add',w:4})+[[4,0,'4 m'],[3,62,'3 m'],[0,124,'0']].map(([h,d,t])=>P.dot(X(h),y+d,5,'add')+T(X(h)+10,y+d+5,t,{b:1,c:'add',a:'start'})).join('')+T(X(1.9),182,'總水頭',{c:'add',b:1,z:12})}},
 boil:{h:240,cap:'右邊水位比較高，水從土的底下往上衝。衝太快，砂就像煮開一樣翻起來。',draw:W=>boil(W,{L:4,h:2.6,hl:'水頭差 h',Ll:'L',k:20})}},
demo:{h:240,aria:'提高右側水位，看向上滲流如何減少有效應力',ctl:[{id:'h',label:'水頭差 h',unit:'m',min:0,max:4,step:.25,v:1}],
 draw:(v,W)=>boil(W,{L:4,h:v.h,hl:`${num(v.h)} m`,Ll:'4 m',z:4,k:20}),
 read:v=>{const i=v.h/4,s=4*(19.62-G)-i*G*4;return `<span>坡降 i = <b class="a">${num(i)}</b></span><span>A 點有效應力 = <b class="s">${num(s,1)}</b> kPa</span><span>${s<=.01?'<b class="s">變成 0，砂湧發生</b>':`安全係數 ${v.h?num(1/i):'很大'}`}</span><span>γ<sub>sat</sub> = 19.62 kN/m³</span>`}},
think:[
 {q:'一層厚砂中間夾了一層很薄的黏土。水要<b>垂直</b>流過去，誰決定快慢？',opts:['砂','黏土','兩個一樣重要'],a:1,why:'串聯時最難走的那層主導。黏土雖然薄，但 k 可能小幾萬倍。'},
 {q:'A 點水壓 50 kPa，B 點水壓 30 kPa，水一定從 A 流到 B 嗎？',opts:['一定','不一定，要看總水頭','一定從 B 流到 A'],a:1,why:'還要加上位置水頭。例如靜止的游泳池，池底水壓比較大，但水不會流。'}],
guide:{prompt:'<b>114 年大地工程第一題。</b>水由上往下流過四層土，a、b 的總水頭是 <b>4 m</b>，出口 f 的總水頭是 0。用 T = 層厚 ÷ (k × A) 求各層水頭損失（層厚用 m、k 用 cm/s、A 用 m²，因為只看比例）。',
 fig:{h:284,aria:'114 年大地工程第一題的四層土',draw:W=>tower(W)},doneFig:{h:284,aria:'各層水頭損失與總水頭',draw:W=>tower(W,loss)},
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  // on＝要強調的土層；o.dot＝標 d 點、o.q＝流量、o.loss＝標水頭損失
  const tw=(cap,on,o={})=>M.fig(212,cap,W=>{const x=W/2-10,w=[62,44,96,76],hs=[28,20,40,48],nm='bcdef';let y=36,g=P.box(x-34,10,68,26,{f:'add',o:.28,s:'add'})+T(x+44,27,'總水頭 4 m',{c:'add',b:1,z:12,a:'start'});hs.forEach((h,i)=>{const hit=on.includes(i);g+=P.box(x-w[i]/2,y,w[i],h,{f:hit?'sub':'mut',o:hit?.45:.1,s:hit?'sub':'mut'})+T(x,y+h/2+5,'ABCD'[i],{b:1,c:hit?'ink':'mut'})+(o.dot&&i===2?'':T(x-60,y+4,nm[i],{c:'mut',b:1,a:'end'}))+(hit&&o.t?T(x+56,y+h/2+5,o.t,{c:'sub',b:1,a:'start'}):'')+(hit&&o.loss?arrow(x+58,y-2,x+58,y+h+2,'sub',3)+T(x+68,y+h/2+5,'損失 ?',{c:'sub',b:1,a:'start'}):'');y+=h;if(i===1&&o.dot)g+=P.dot(x-22,y,6,'sub')+T(x-60,y+4,'d',{c:'sub',b:1,a:'end',z:16})});return g+T(x-60,y+4,'f',{c:'mut',b:1,a:'end'})+arrow(x,y+4,x,y+30,o.q?'sub':'add',4)+(o.q?T(x+12,y+24,'每秒流出多少 ?',{c:'sub',b:1,a:'start'}):'')});
  return [tw('T 代表*這一層有多難流過*：越厚、越窄、k 越小，T 越大。',[0],{t:'T ?'}),tw('*四層*是串聯的，難流的程度直接相加。',[0,1,2,3]),tw('水流過 *A 層*會用掉一部分水頭，比例跟 T 一樣。',[0],{loss:1}),tw('換成 *B 層*用掉多少水頭。',[1],{loss:1}),tw('從最上面的 ~4 m~ 開始，扣掉 A、B 兩層的損失，就是 *d 點*剩下的水頭。',[],{dot:1}),tw('每一層流過的水量都一樣，所以隨便挑一層，就能算出*流量*。',[],{q:1})]})())(Beam,Pic,Mark),
 steps:[
  {ask:'土層 A 的 T 是多少？',unit:'',answer:5,d:2,hints:['1 ÷ (1.0 × 0.2)。'],why:'1 ÷ 0.2 = 5'},
  {ask:'四層的 T 加起來是多少？',unit:'',answer:18.75,d:2,hints:['B = 0.5 ÷ (0.5 × 0.1) = 10。','C = 1.5 ÷ (1.5 × 0.8) = 1.25，D = 2 ÷ (2 × 0.4) = 2.5。'],why:'5 + 10 + 1.25 + 2.5 = 18.75'},
  {ask:'土層 A 損失多少水頭？',unit:'m',answer:1.07,d:2,hints:['4 × 5 ÷ 18.75。'],why:'1.07 m，取一位小數是 1.1 m'},
  {ask:'土層 B 損失多少水頭？',unit:'m',answer:2.13,d:2,hints:['B 的 T 是 A 的 2 倍。'],why:'4 × 10 ÷ 18.75 = 2.13 m。B 最薄，損失卻最多，因為面積和 k 都最小'},
  {ask:'d 點（B 的底部）的總水頭是多少？',unit:'m',answer:.8,d:2,hints:['4 − A 的損失 − B 的損失。'],why:'4 − 1.07 − 2.13 = 0.80 m'},
  {ask:'流量 q 是多少？（1 cm/s = 0.01 m/s，1 m³ = 1000 L）',unit:'L/s',answer:2.13,d:2,hints:['q = 總水頭差 ÷ ΣT，T 換成公尺制要除以 0.01。','4 ÷ 1875 = 0.00213 m³/s。'],why:'0.00213 m³/s = 2.13 L/s'}]},
practice:[
 {name:'定水頭試驗',make(r){const L=r.step(10,30,5),A=r.step(30,90,10),h=r.step(20,80,5),t=r.step(2,10,1),Q=r.step(100,900,50),i=h/L,k=Q/(i*A*t*60);return{
  data:{L,A,h,t,Q},prompt:`土樣長 <b>${L} cm</b>、斷面積 <b>${A} cm²</b>，水頭差 <b>${h} cm</b>。<b>${t} 分鐘</b>收集到 <b>${Q} cm³</b> 的水。求水力坡降和透水係數（單位 10⁻³ cm/s）。`,fig:{h:196,aria:'定水頭透水試驗',draw:W=>darcy(W,{h:`${h} cm`,L:`${L} cm`,soil:`A = ${A} cm²`})},
  fields:[{label:'水力坡降 i',unit:'',answer:i,d:2,traps:h!==L?[{v:L/h,say:'分子分母反了。i = 水頭差 ÷ 長度。'}]:[]},{label:'透水係數 k',unit:'× 10⁻³ cm/s',answer:k*1000,d:2,traps:[{v:k*6e4,say:'時間要換成秒，1 分鐘是 60 秒。'},{v:k*1000*i,say:'還要除以坡降 i。'}].filter(q=>Math.abs(q.v-k*1000)>.02*k*1000)}],
  solution:[`i = ${h} ÷ ${L} = <b>${num(i)}</b>`,`每秒流量 q = ${Q} ÷ (${t} × 60) = ${num(Q/t/60,4)} cm³/s`,`k = q ÷ (i A) = ${num(Q/t/60,4)} ÷ (${num(i,3)} × ${A}) = ${num(k,5)} cm/s`,`= <b>${num(k*1000)} × 10⁻³ cm/s</b>`]}}},
 {name:'層狀土的等值透水係數',make(r){const ls=[0,1,2].map(()=>({h:r.int(1,4),k:0}));const a=r.step(5,20,1),b=r.step(.2,1,.1),c=r.step(1.5,4,.5);ls[0].k=a;ls[1].k=b;ls[2].k=c;const D=ls.reduce((s,l)=>s+l.h,0),kh=ls.reduce((s,l)=>s+l.h*l.k,0)/D,sm=ls.reduce((s,l)=>s+l.h/l.k,0),kv=D/sm;return{
  data:{ls},prompt:'三層水平土層，透水係數 k 的單位是 10⁻³ cm/s。求水平和垂直方向的等值透水係數。',fig:{h:184,aria:'三層水平土層',draw:W=>strata(W,ls,[0,1])},
  fields:[{label:'水平 k<sub>H</sub>',unit:'× 10⁻³ cm/s',answer:kh,d:2,traps:[{v:kv,say:'這是垂直方向。水平流是並聯，用厚度加權平均。'},{v:(a+b+c)/3,say:'每層厚度不同，要用厚度加權。'}].filter(q=>Math.abs(q.v-kh)>.02*kh)},{label:'垂直 k<sub>V</sub>',unit:'× 10⁻³ cm/s',answer:kv,d:2,traps:[{v:kh,say:'這是水平方向。垂直流是串聯，要用總厚 ÷ Σ(厚 ÷ k)。'}]}],
  solution:[`總厚 = ${ls.map(l=>l.h).join(' + ')} = ${D} m`,`並聯：(${ls.map(l=>`${num(l.k)} × ${l.h}`).join(' + ')}) ÷ ${D} = <b>${num(kh)}</b>`,`串聯：Σ(厚 ÷ k) = ${ls.map(l=>`${l.h}/${num(l.k)}`).join(' + ')} = ${num(sm,3)}`,`k<sub>V</sub> = ${D} ÷ ${num(sm,3)} = <b>${num(kv)}</b>，接近最難走的那層`]}}},
 {name:'向上滲流與砂湧',make(r){const L=r.int(3,6),h=r.step(.5,L*.8,.25),gs=r.step(18.5,21,.25),z=r.int(1,L-1),i=h/L,ic=(gs-G)/G,s=z*(gs-G)-i*z*G;return{
  data:{L,h,gs,z},prompt:`砂層厚 <b>${L} m</b>，γ<sub>sat</sub> = <b>${num(gs)} kN/m³</b>，水由下往上流，水頭差 <b>${num(h)} m</b>。求水力坡降、抗砂湧的安全係數，以及砂面下 <b>${z} m</b> 的 A 點有效應力。`,fig:{h:240,aria:'水由下往上流過砂層',draw:W=>boil(W,{L,h,hl:`${num(h)} m`,Ll:`${L} m`,z,k:84/L})},
  fields:[{label:'水力坡降 i',unit:'',answer:i,d:3},{label:'安全係數',unit:'',answer:ic/i,d:2,traps:[{v:gs/G/i,say:'臨界坡降用浸水單位重 γ′ = γsat − 9.81。'},{v:ic,say:'這是臨界坡降，還要除以實際坡降。'}].filter(q=>Math.abs(q.v-ic/i)>.02*ic/i)},{label:'A 點有效應力',unit:'kPa',answer:s,d:2,traps:[{v:z*(gs-G),say:'這是水不流動時的值。往上流還要扣掉 i × z × 9.81。'}]}],
  solution:[`i = ${num(h)} ÷ ${L} = <b>${num(i,3)}</b>`,`γ′ = ${num(gs)} − 9.81 = ${num(gs-G)} kN/m³，臨界坡降 = ${num(gs-G)} ÷ 9.81 = ${num(ic,3)}`,`安全係數 = ${num(ic,3)} ÷ ${num(i,3)} = <b>${num(ic/i)}</b>${ic/i<1?'，小於 1，會砂湧':''}`,`σ′ = ${z} × ${num(gs-G)} − ${num(i,3)} × ${z} × 9.81 = <b>${num(s)} kPa</b>`]}}}
]});
}
