/* 第 5 課：支承反力 */
{
const P=Pic;
const {num,T,Ln,arrow,figure,solve,FIG_H}=Beam;
const fig=(b,aria,opt)=>({h:FIG_H,aria,draw:W=>figure(W,b,opt)});
Lessons.add({
id:'05-reactions',no:5,unit:'力學的地基',title:'支承反力',goal:'任何簡支梁、外伸梁，都能用三條平衡方程式求出支承反力。',mins:55,
see:`
<h3>物體不動，代表三件事同時成立</h3>
[[three]]
<div class="f"><b class="a">Σ</b>F<sub>x</sub> = 0　<b class="a">Σ</b>F<sub>y</sub> = 0　<b class="a">Σ</b>M = 0</div>
<p>左右不跑、上下不動、也不轉。三條方程式，最多解三個未知數。</p>
<h3>支承能擋住什麼，就提供什麼反力</h3>
[[sup]]
<dl class="parts">
<dt>滾支 ○</dt><dd>只擋上下：1 個未知數</dd>
<dt>鉸支 △</dt><dd>擋上下和左右：2 個未知數</dd>
<dt>固定端 ▌</dt><dd>擋上下、左右和轉動：3 個未知數</dd></dl>
<h3>固定步驟</h3>
<ol>
<li>畫自由體圖，反力先假設往上。</li>
<li>分布載重換成合力。</li>
<li><b>對 A 點取力矩</b>：A 的反力通過 A，力臂是 0，直接消失，只剩 R<sub>B</sub>。</li>
<li>用上下平衡求 R<sub>A</sub> = 總載重 − R<sub>B</sub>。</li>
<li>對 B 點再取一次力矩檢查。</li>
</ol>
[[atA]]
<div class="exam"><b>答案是負的怎麼辦？</b>不用重算。負號代表實際方向和假設相反，也就是支承要把梁<b>往下拉住</b>。外伸梁常會出現。</div>
[[over]]`,
pics:{
 three:{h:138,cap:'三種可能的動作都要抵銷：左右的力、上下的力、轉動的力矩。',draw:W=>P.cols(W,3).map((c,i)=>{const y=60,b=P.box(c.c-22,y-14,44,28),k=c.w/2-6;return b+[arrow(c.c-k,y,c.c-25,y,'add',4)+arrow(c.c+k,y,c.c+25,y,'add',4),arrow(c.c,14,c.c,y-17,'sub',4)+arrow(c.c,106,c.c,y+17,'sub',4),P.turn(c.c,y,34,150,40,'sub')+P.turn(c.c,y,34,-150,-40,'add')][i]+T(c.c,130,['左右抵銷','上下抵銷','轉動抵銷'][i],{b:1,z:12})}).join('')},
 sup:{h:186,cap:'藍色箭頭就是反力。支承擋住幾個方向，就有幾個未知數。',draw:W=>P.cols(W,3).map((c,i)=>{const y=66,x=c.c-(i===2?10:0);return T(c.c,16,['滾支','鉸支','固定端'][i],{b:1})+P.box(x-(i===2?0:29),y-5,i===2?52:58,10)+[P.roller(x,y+5)+Ln(x-22,y+22,x+22,y+22,'ink',2),P.pin(x,y+5)+Ln(x-22,y+21,x+22,y+21,'ink',2),P.wall(x,y,48)][i]+arrow(x+(i===2?8:0),y+66,x+(i===2?8:0),y+(i===2?10:28),'add',4)+(i?arrow(x-(i===2?38:44),y+(i===2?0:13),x-(i===2?10:13),y+(i===2?0:13),'add',4):'')+(i===2?P.turn(x+4,y,30,60,-35,'add'):'')+T(c.c,152,['上下','上下＋左右','上下＋左右＋轉'][i],{z:12})+T(c.c,174,`${i+1} 個未知數`,{c:'add',b:1})}).join('')},
 atA:{h:178,cap:'站在 A 點看轉動：R<sub>A</sub> 直接通過 A，力臂是 0，所以算式裡只剩 P 和 R<sub>B</sub>。',draw:W=>{const w=Math.min(W-80,290),x=(W-w)/2,y=70,p=x+w*.4;return P.box(x,y-6,w,12)+P.dot(x,y,8,'sub')+T(x,y-16,'A（轉動點）',{c:'sub',b:1,z:12,a:'start'})+arrow(x,y+48,x,y+11,'mut',3)+T(x+9,y+42,P.sb('R','A')+' 力臂 0',{c:'mut',z:12,a:'start'})+arrow(p+16,22,p+16,y-8,'sub',4)+T(p+26,34,'P',{c:'sub',b:1,a:'start'})+arrow(x+w,y+48,x+w,y+9,'add',4)+T(x+w-9,y+42,P.sb('R','B'),{c:'add',b:1,a:'end'})+P.dim(x,132,p+16,132,'P 的力臂',{c:'sub'})+P.dim(x,158,x+w,158,P.sb('R','B')+' 的力臂',{c:'add'})}},
 over:{h:148,cap:'右邊懸出去的力會把左端翹起來，所以 A 要往下拉住，反力是負的。',draw:W=>{const w=Math.min(W-70,300),x=(W-w)/2,y=70,b=x+w*.55;return Ln(x,y-10,x+w,y+16,'line',9)+P.box(x,y-6,w,12)+P.roller(b,y+6)+T(b,y+40,'B',{b:1})+arrow(x+w,20,x+w,y-8,'sub',4)+T(x+w-10,30,'P',{c:'sub',b:1,a:'end'})+arrow(x,y+8,x,y+44,'add',4)+T(x+10,y+36,'A 往下拉',{c:'add',b:1,a:'start'})+arrow(x+22,y-14,x+22,y-38,'mut',2.5)+T(x+32,y-26,'想翹起來',{c:'mut',z:12,a:'start'})+arrow(b,y+66,b,y+48,'add',4)}}},
demo:{h:FIG_H,aria:'簡支梁載重與兩端反力',ctl:[{id:'P',label:'集中力 P',unit:'kN',min:0,max:60,step:5,v:40},{id:'x',label:'P 的位置',unit:'m',min:1,max:7,step:1,v:2},{id:'w',label:'均布載重 w',unit:'kN/m',min:0,max:6,step:1,v:0}],
 draw:(v,W)=>figure(W,{L:8,sup:[0,8],pts:v.P?[{P:v.P,x:v.x}]:[],udl:v.w?[{w:v.w,a:0,b:8}]:[]},{react:true}),
 read:v=>{const RB=(v.P*v.x+v.w*32)/8,t=v.P+v.w*8;return `<span>R<sub>A</sub> = <b class="a">${num(t-RB,1)}</b> kN</span><span>R<sub>B</sub> = <b class="a">${num(RB,1)}</b> kN</span><span>相加 = 總載重 <b>${num(t,1)}</b> kN</span>`}},
think:[
 {q:'集中力往 A 端靠近時，R_A 會怎樣？',opts:['變大','變小','不變'],a:0,why:'誰靠近載重，誰就分擔得多。拖動 P 的位置看看。'},
 {q:'為什麼先對 A 點取力矩？',opts:['A 點比較重要','可以讓 R_A 消失，一次只解一個未知數','規定要從左邊開始'],a:1,why:'R_A 通過 A 點，力臂是 0。先對 B 點取力矩也可以，會先解出 R_A。'}],
guide:{prompt:'簡支梁長 <b>8 m</b>，距 A 端 <b>2 m</b> 有 <b>24 kN</b> 集中力，全長有 <b>3 kN/m</b> 均布載重。求兩端反力。',
 fig:fig({L:8,sup:[0,8],pts:[{P:24,x:2}],udl:[{w:3,a:0,b:8}]},'簡支梁受集中力與均布載重'),
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const b={L:8,sup:[0,8]},two=(X,y)=>M.down(X(2),y,'24 kN')+M.down(X(4),y,'24 kN');
  return [M.beam(110,{...b,udl:[{w:3,a:0,b:8}]},'把整排均布載重*加總*成一個力，它會作用在正中間。',({X,y})=>P.box(X(0),y-28,X(8)-X(0),20,{f:'sub',o:.35,s:'sub'})+T(X(4),y+30,'合力 ?',{c:'sub',b:1})),
   M.beam(152,b,'以 *A 點*為轉軸，每個 ~力 × 到 A 的距離~ 加起來。',({X,y})=>two(X,y)+P.dot(X(0),y,7,'sub')+P.dim(X(0),y+36,X(2),y+36,'2 m',{c:'add'})+P.dim(X(0),y+60,X(4),y+60,'4 m',{c:'add'})),
   M.beam(152,b,'*R_B* 要把梁頂回來：R_B × 8 m 等於上一步的總力矩。'.replace(/_B/g,'<sub>B</sub>'),({X,y})=>two(X,y)+P.dot(X(0),y,7,'add')+P.dim(X(0),y+42,X(8)-24,y+42,'離 A 8 m',{c:'add'})+M.up(X(8),y,'?')),
   M.beam(142,b,'往下的力全部由兩個支承分擔，*剩下的就是 R<sub>A</sub>*。',({X,y})=>two(X,y)+M.up(X(8),y,'18','add')+M.up(X(0),y,P.sb('R','A')+' ?')),
   M.beam(152,b,'換成以 *B 點*為轉軸再算一次，距離要改從 B 量。',({X,y})=>two(X,y)+P.dot(X(8),y,7,'sub')+P.dim(X(4),y+36,X(8),y+36,'4 m',{c:'add'})+P.dim(X(2),y+60,X(8),y+60,'6 m',{c:'add'}))]})())(Beam,Pic,Mark),
 steps:[
  {ask:'均布載重的合力是多少？',unit:'kN',answer:24,d:1,hints:['w × 長度。'],why:'3 × 8 = 24 kN，作用在正中間 4 m 處'},
  {ask:'所有載重對 A 點的力矩總和（順時針）是多少？',unit:'kN·m',answer:144,d:1,hints:['每個力乘上它到 A 的距離，再相加。','24 × 2 + 24 × 4。'],why:'48 + 96 = 144 kN·m',traps:[{v:240,say:'均布載重的合力在 4 m，不是 8 m。'}]},
  {ask:'R<sub>B</sub> 是多少？',unit:'kN',answer:18,d:1,hints:['R_B 的力矩要剛好抵銷 144。','R_B × 8 = 144。'],why:'144 ÷ 8 = 18 kN'},
  {ask:'R<sub>A</sub> 是多少？',unit:'kN',answer:30,d:1,hints:['R_A + R_B = 總載重。','總載重 = 24 + 24 = 48。'],why:'48 − 18 = 30 kN'},
  {ask:'檢查：所有載重對 B 點的力矩，除以 8 是多少？',unit:'kN',answer:30,d:1,hints:['距離要從 B 量：集中力 6 m、合力 4 m。','(24 × 6 + 24 × 4) ÷ 8。'],why:'240 ÷ 8 = 30 kN，跟 R_A 一樣，答案正確。'}]},
practice:[
 {name:'簡支梁受集中力',make(r){const L=r.int(5,12),x=r.int(1,L-1),P=r.step(10,100,5),b={L,sup:[0,L],pts:[{P,x}]},RB=P*x/L,RA=P-RB;return{
  data:{beam:b},prompt:'求圖中簡支梁的兩端反力，向上為正。',fig:fig(b,'簡支梁受一個集中力'),
  fields:[{label:'R<sub>A</sub>',unit:'kN',answer:RA,d:2,traps:[{v:RB,say:'兩端的答案對調了。靠近載重的支承分擔較多。'}]},{label:'R<sub>B</sub>',unit:'kN',answer:RB,d:2,traps:[{v:RA,say:'兩端的答案對調了。靠近載重的支承分擔較多。'}]}],
  solution:[`對 A 取力矩：R<sub>B</sub> × ${L} = ${P} × ${x}`,`R<sub>B</sub> = ${P*x} ÷ ${L} = <b>${num(RB)} kN</b>`,`R<sub>A</sub> = ${P} − ${num(RB)} = <b>${num(RA)} kN</b>`],solFig:fig(b,'標出反力的簡支梁',{react:true})}}},
 {name:'集中力加部分均布載重',make(r){const L=r.pick([6,8,10]),c=r.int(2,L/2),x=r.int(c,L-1),P=r.step(10,60,5),w=r.int(2,12),b={L,sup:[0,L],pts:[{P,x}],udl:[{w,a:0,b:c}]},W=w*c,S=W*c/2+P*x,RB=S/L,RA=W+P-RB;return{
  data:{beam:b},prompt:`均布載重只作用在左邊 <b>${c} m</b>。求兩端反力，向上為正。`,fig:fig(b,'簡支梁受部分均布載重與集中力'),
  fields:[{label:'R<sub>A</sub>',unit:'kN',answer:RA,d:2},{label:'R<sub>B</sub>',unit:'kN',answer:RB,d:2,traps:[{v:(w*L*L/2+P*x)/L,say:`均布載重只有 ${c} m 長，不是全長。`},{v:(W*c+P*x)/L,say:'均布載重的合力在那一段的正中間。'},{v:(W*L/2+P*x)/L,say:'合力在均布載重那一段的正中間，不是梁的正中間。'}]}],
  solution:[`均布載重合力 = ${w} × ${c} = ${W} kN，距 A ${num(c/2)} m`,`對 A 取力矩：R<sub>B</sub> × ${L} = ${W} × ${num(c/2)} + ${P} × ${x} = ${num(S)}`,`R<sub>B</sub> = <b>${num(RB)} kN</b>`,`R<sub>A</sub> = ${W} + ${P} − ${num(RB)} = <b>${num(RA)} kN</b>`],solFig:fig(b,'標出反力的簡支梁',{react:true})}}},
 {name:'外伸梁',make(r){const s=r.pick([4,5,6,8]),o=r.int(1,3),P=r.step(10,60,5),w=r.int(1,8),L=s+o,b={L,sup:[0,s],pts:[{P,x:L}],udl:[{w,a:0,b:s}]},S=w*s*s/2+P*L,RB=S/s,RA=w*s+P-RB;return{
  data:{beam:b},prompt:'外伸梁載重如圖。求兩個支承的反力，<b>向上為正</b>，若實際向下請填負號。',fig:fig(b,'右側外伸的梁'),
  fields:[{label:'R<sub>A</sub>',unit:'kN',answer:RA,d:2},{label:'R<sub>B</sub>',unit:'kN',answer:RB,d:2,traps:[{v:S/L,say:'R_B 的力臂是 A 到 B 的距離，不是梁的全長。'}]}],
  solution:[`對 A 取力矩：R<sub>B</sub> × ${s} = ${w*s} × ${num(s/2)} + ${P} × ${L} = ${num(S)}`,`R<sub>B</sub> = <b>${num(RB)} kN</b>`,`R<sub>A</sub> = ${w*s} + ${P} − ${num(RB)} = <b>${num(RA)} kN</b>`,RA<0?'R<sub>A</sub> 是負的：右端把梁翹起來，A 支承要往下拉住。':'R<sub>A</sub> 是正的，兩個支承都往上頂。'],solFig:fig(b,'標出反力的外伸梁',{react:true})}}}
]});
}
