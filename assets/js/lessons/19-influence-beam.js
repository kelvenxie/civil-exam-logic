/* 第 19 課：梁的影響線 */
{
const P=Pic,{num,T,Ln,arrow,scale,figure,FIG_H}=Beam;
// 單位力在 x 時，A 反力、C 斷面剪力、C 斷面彎矩（c＝C 到 A 的距離；x 超過 L 就是外伸段）
const RA=(x,L)=>1-x/L,VC=(x,L,c)=>x<c?-x/L:1-x/L,MC=(x,L,c)=>x<=c?x*(L-c)/L:c*(L-x)/L;
// 梁圖加上斷面 C 的位置
const sec=(W,b,c)=>{const x=scale(W,b.L)(c);return figure(W,b,{marks:[c]})+Ln(x,74,x,108,'add',2.5,'5 3')+T(x,123,'C',{c:'add',b:1})};
const cut=(b,c,aria)=>({h:FIG_H,aria,draw:W=>sec(W,b,c)});
const name=(a,b)=>P.sb(a,b);
Lessons.add({
id:'19-influence-beam',no:19,unit:'結構學',title:'影響線：梁',goal:'載重會移動時，找出哪個位置最危險、數值是多少。',mins:60,
see:`
<h3>影響線在問什麼</h3>
[[vs]]
<p>橋上的車會走。我們盯著<b>同一個斷面</b>，讓一個大小 1 的力從頭走到尾，把每一刻的數值畫在<b>力所在的位置</b>，連起來就是影響線。</p>
<h3>簡支梁的三張影響線</h3>
[[three]]
<dl class="parts">
<dt>A 反力</dt><dd>力在 A 時是 1，走到 B 變 0</dd>
<dt>C 剪力</dt><dd>力在 C 左邊是負、右邊是正，經過 C 時剛好跳 1</dd>
<dt>C 彎矩</dt><dd>三角形，力在 C 時最大 = ab ÷ L</dd></dl>
<p>a、b 是 C 到左右兩個支承的距離。</p>
<h3>不用算也畫得出形狀</h3>
[[mb]]
<p>想求哪個力，就把<b>擋住它的東西拿掉</b>，往正方向推 1，梁變成的形狀就是影響線。這叫 Müller-Breslau 原理。靜定梁拿掉一個束制後會變成機構，所以圖形都是<b>直線</b>。</p>
<h3>怎麼用：集中力乘高度，均布載重乘面積</h3>
[[use]]
<div class="f">數值 = <b class="a">Σ</b> P × 高度 ＋ w × 面積</div>
<h3>外伸梁：直線一直延長</h3>
[[over]]
<p>過了支承，直線照原來的斜度繼續畫，就會跑到另一側。活載重可以只放一部分，所以：</p>
<dl class="parts">
<dt>求最大值</dt><dd>活載重只放在<b class="a">正</b>的那幾段</dd>
<dt>求最小值</dt><dd>活載重只放在<b class="s">負</b>的那幾段</dd>
<dt>靜載重</dt><dd>永遠都在，全長都要算，正負面積相加</dd></dl>
<div class="exam"><b>常見的錯：</b>把影響線當成彎矩圖。彎矩圖的橫軸是「斷面在哪」，影響線的橫軸是「力在哪」。</div>`,
pics:{
 vs:{h:194,cap:'兩張都是三角形，但意思不同。左圖是一個固定的力，造成每個斷面的彎矩；右圖是力走到各處時，C 這一個斷面的彎矩。',draw:W=>P.cols(W,2,440).map((c,i)=>{const w=c.w-44,x=c.c-w/2,y=62,p=x+w*.4,X=s=>x+w*s;return T(c.c,16,i?'影響線':'彎矩圖',{b:1})+P.box(x,y-5,w,10)+P.pin(x,y+5)+P.roller(x+w,y+5)
   +(i?[.12,.4,.68,.95].map(s=>arrow(X(s),30,X(s),y-6,s===.4?'sub':'line',s===.4?3.5:2.5)).join('')+Ln(p,y-12,p,y+16,'add',2.5,'5 3')+T(p,y+30,'C',{c:'add',b:1})+P.graph(X,142,[[0,0],[.4,1],[1,0]],32)
   :arrow(p,28,p,y-6,'sub',3.5)+P.graph(X,110,[[0,0],[.4,-1],[1,0]],32,'sub'))+T(c.c,180,i?'斷面不動，力在走':'力不動，看各斷面',{b:1,z:12})}).join('')},
 three:{h:286,cap:'由上到下：A 的反力、C 的剪力、C 的彎矩。橫軸都是「力走到哪裡」。',draw:W=>{const w=Math.min(W-96,300),x=(W-w)/2+20,X=s=>x+w*s,c=.4,L=(y,s)=>T(x-12,y+4,s,{b:1,a:'end',z:14});return P.box(x,24,w,10)+P.pin(x,34)+P.roller(x+w,34)+Ln(X(c),14,X(c),270,'mut',1.2,'4 4')+T(X(c),12,'C',{c:'add',b:1})+T(x+w*.2,18,'a',{c:'mut'})+T(x+w*.7,18,'b',{c:'mut'})
   +L(104,name('R','A'))+P.graph(X,104,[[0,1,'1'],[1,0]],30)+L(174,name('V','C'))+P.graph(X,174,[[0,0],[c,-c,'−a/L',-20],[c,1-c,'b/L',18],[1,0]],40,'sub')+L(270,name('M','C'))+P.graph(X,270,[[0,0],[c,1,'ab/L',26],[1,0]],34)}},
 mb:{h:168,cap:'反力：把支承往上抬 1。剪力：切開後左右錯開 1。彎矩：放一個鉸，讓兩邊折起來，折角是 1。',draw:W=>P.cols(W,3).map((c,i)=>{const w=c.w-26,x=c.c-w/2,y=84,X=s=>x+w*s,m=.42;return Ln(x,y,x+w,y,'line',2,'5 4')
   +(i===0?Ln(x,y-38,x+w,y,'add',5)+arrow(x,y+30,x,y-34,'sub',3)+P.roller(x+w,y+2):i===1?Ln(x,y,X(m),y+16,'add',5)+Ln(X(m),y-22,x+w,y,'add',5)+Ln(X(m),y+16,X(m),y-22,'sub',2,'4 3')+P.pin(x,y+2)+P.roller(x+w,y+2):Ln(x,y,X(m),y-32,'add',5)+Ln(X(m),y-32,x+w,y,'add',5)+P.ring(X(m),y-32,5,{f:'bg',s:'sub'})+P.pin(x,y+2)+P.roller(x+w,y+2))
   +T(c.c,136,['反力','剪力','彎矩'][i],{b:1})+T(c.c,156,['抬高 1','錯開 1','折一下'][i],{c:'sub',b:1,z:12})}).join('')},
 use:{h:160,cap:'集中力只看它腳下那個高度。均布載重看它蓋住的面積。',draw:W=>P.cols(W,2,440).map((c,i)=>{const w=c.w-34,x=c.c-w/2,X=s=>x+w*s,y=110,f=s=>s<.4?s/.4:(1-s)/.6;return (i?P.box(X(.4),38,w*.6,14,{f:'sub',o:.3,s:'sub'})+T(X(.7),30,'w',{c:'sub',b:1})+P.poly([[X(.4),y],[X(.4),y-44],[X(1),y]],{f:'sub',o:.35,s:'none'}):arrow(X(.62),30,X(.62),y-44*f(.62)-3,'sub',4)+T(X(.62)+9,40,'P',{c:'sub',b:1,a:'start'}))+P.graph(X,y,[[0,0],[.4,1],[1,0]],44)+(i?'':Ln(X(.62),y,X(.62),y-44*f(.62),'sub',4))+T(c.c,144,i?'w × 橘色面積':'P × 橘色高度',{c:'sub',b:1})}).join('')},
 over:{h:206,cap:'C 彎矩的影響線。力放在兩個支承中間，C 下側受拉（正）；力放在外伸段，C 反而上側受拉（負）。',draw:W=>{const w=Math.min(W-50,340),x=(W-w)/2,X=s=>x+w*s,b=.7,c=.3;return P.box(x,30,w,10)+P.pin(x,40)+P.roller(X(b),40)+Ln(X(c),18,X(c),150,'mut',1.2,'4 4')+T(X(c),14,'C',{c:'add',b:1})+T(x,72,'A',{b:1})+T(X(b),72,'B',{b:1})+P.graph(X,142,[[0,0],[c,1],[b,0]],44)+P.graph(X,142,[[b,0],[1,-.75]],44,'sub')+T(X(.36),132,'正',{c:'add',b:1,z:15})+T(X(.93),162,'負',{c:'sub',b:1,z:15})+T(X(.35),194,'放這裡：最大',{c:'add',b:1,z:12})+T(X(.87),194,'放這裡：最小',{c:'sub',b:1,z:12})}}},
demo:{h:400,aria:'單位力在梁上移動，下方是 C 斷面的彎矩與剪力影響線',ctl:[{id:'x',label:'力走到哪裡（離 A 的距離）',unit:'m',min:0,max:10,step:.5,v:6},{id:'c',label:'斷面 C 的位置（離 A 的距離）',unit:'m',min:1,max:9,step:1,v:4}],
 draw:(v,W)=>{const L=10,X=scale(W,L),m=MC(v.x,L,v.c),q=VC(v.x,L,v.c);return sec(W,{L,sup:[0,L],pts:[{P:1,x:v.x}]},v.c)+Ln(X(v.x),188,X(v.x),392,'sub',1.5,'5 4')
  +T(46,204,`${name('M','C')} 影響線`,{b:1,a:'start'})+P.graph(X,266,[[0,0],[v.c,MC(v.c,L,v.c)],[L,0]],16)+P.dot(X(v.x),266-16*m,6,'sub')
  +T(46,294,`${name('V','C')} 影響線`,{b:1,a:'start'})+P.graph(X,348,[[0,0],[v.c,-v.c/L],[v.c,1-v.c/L],[L,0]],34)+P.dot(X(v.x),348-34*q,6,'sub')},
 read:v=>`<span>力在 ${num(v.x,1)} m 時</span><span>C 的彎矩 = <b class="a">${num(MC(v.x,10,v.c))}</b> kN·m</span><span>C 的剪力 = <b class="s">${num(VC(v.x,10,v.c))}</b> kN</span>`},
think:[
 {q:'簡支梁上，單位力走到哪裡時，C 斷面的彎矩最大？',opts:['梁的正中央','C 點','靠近支承的地方'],a:1,why:'影響線的尖點就在 C。拖動滑桿看看，不管 C 移到哪裡，力走到 C 時都是最大。'},
 {q:'均布活載重可以只放一段。要讓 C 斷面的<b>正剪力</b>最大，應該放在哪？',opts:['整根梁放滿','只放 C 的右邊','只放 C 的左邊'],a:1,why:'剪力影響線在 C 右邊是正的、左邊是負的。左邊放了反而會抵銷。'}],
guide:{prompt:'簡支梁長 <b>10 m</b>，斷面 C 離左支承 A <b>4 m</b>。用影響線回答下面的問題。',
 fig:cut({L:10,sup:[0,10]},4,'簡支梁與斷面 C'),
 doneFig:{h:200,aria:'完成的彎矩與剪力影響線',draw:W=>{const X=scale(W,10);return T(46,16,`${name('M','C')} 影響線（m）`,{b:1,a:'start'})+P.graph(X,82,[[0,0],[4,2.4,'2.4'],[7,1.2,'1.2',12],[10,0]],18)+T(46,106,`${name('V','C')} 影響線`,{b:1,a:'start'})+P.graph(X,160,[[0,0],[4,-.4,'−0.4',-16],[4,.6,'0.6',14],[10,0]],44,'sub')}},
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const b={L:10,sup:[0,10]},s=(cap,over,h=178)=>M.beam(h,b,cap,q=>Ln(q.X(4),q.y-14,q.X(4),q.y+16,'add',2.5,'4 3')+T(q.X(4)-8,q.y-14,'C',{c:'add',b:1,a:'end'})+over(q)),M0=({X},c='mut')=>P.graph(X,150,[[0,0],[4,2.4],[10,0]],16,c),V0=({X})=>P.graph(X,136,[[0,0],[4,-.4],[4,.6],[10,0]],44,'mut'),bar=(x,y1,y2)=>Ln(x,y1,x,y2,'sub',5);
  return [s('下面是 C 的彎矩影響線。力走到 *C 正上方*時，彎矩最大。',q=>M0(q)+bar(q.X(4),150,112)+T(q.X(4)+9,140,'?',{c:'sub',b:1,a:'start',z:15})),
   s('力放在 ~離 A 7 m~，往下對到影響線，*那裡的高度*是多少？',q=>M.down(q.X(7),q.y,'')+M0(q)+Ln(q.X(7),q.y+8,q.X(7),131,'add',1.3,'4 4')+bar(q.X(7),150,131)+T(q.X(7)+9,146,'?',{c:'sub',b:1,a:'start',z:15})),
   s('彎矩＝~力的大小~ × ~影響線的高度~。求的是 *C 斷面*的彎矩。',q=>M.down(q.X(7),q.y,'20 kN')+M0(q)+Ln(q.X(7),150,q.X(7),131,'add',4)+T(q.X(7)+8,132,'1.2',{c:'add',b:1,z:12,a:'start'})+P.turn(q.X(4),q.y,22,-60,60,'sub',4)),
   s('下面是 C 的剪力影響線，在 C 會跳一下。要的是*右邊那一側*的高度。',q=>V0(q)+bar(q.X(4)+1.5,136,110)+T(q.X(4)+10,108,'?',{c:'sub',b:1,a:'start',z:15})),
   s('要讓正剪力最大，活載重只放在影響線*正的那一段*，再乘上*橘色面積*。',q=>P.udl(q.X(4),q.X(10),q.y-7,18,'sub')+V0(q)+P.graph(q.X,136,[[4,0],[4,.6],[10,0]],44,'sub'))]})())(Beam,Pic,Mark),
 steps:[
  {ask:'C 彎矩影響線的最高點是多少？',unit:'m',answer:2.4,d:2,hints:['ab ÷ L，a = 4，b = 6。'],why:'4 × 6 ÷ 10 = 2.4 m'},
  {ask:'一個 20 kN 的力放在離 A 7 m 處，影響線在那裡的高度是多少？',unit:'m',answer:1.2,d:2,hints:['從最高點 2.4 直線降到 B 的 0。','離 B 還有 3 m，C 到 B 是 6 m：2.4 × 3 ÷ 6。'],why:'2.4 × 3 ÷ 6 = 1.2 m'},
  {ask:'這時候 C 的彎矩是多少？',unit:'kN·m',answer:24,d:1,hints:['P × 高度。'],why:'20 × 1.2 = 24 kN·m'},
  {ask:'C 剪力影響線，在 C 右側緊鄰處的高度是多少？',unit:'',answer:.6,d:2,hints:['b ÷ L。'],why:'6 ÷ 10 = 0.6；左側是 −0.4，兩個相差剛好 1',traps:[{v:.4,say:'0.4 是左側的大小，而且是負的。右側是 b ÷ L。'}]},
  {ask:'均布活載重 15 kN/m 可以放任意一段，C 的最大正剪力是多少？',unit:'kN',answer:27,d:1,hints:['只放在 C 右邊那 6 m。','三角形面積 = ½ × 6 × 0.6。'],why:'面積 1.8，15 × 1.8 = 27 kN',traps:[{v:15,say:'放滿整根會被左邊的負面積抵銷。只放正的那一段。'}]}]},
practice:[
 {name:'影響線的高度',make(r){const L=r.int(6,12),c=r.int(2,L-2);let x;do{x=r.int(1,L-1)}while(x===c);const b={L,sup:[0,L],pts:[{P:1,x}]},v=VC(x,L,c),m=MC(x,L,c);return{
  data:{L,c,x},prompt:`斷面 C 離 A <b>${c} m</b>。單位力走到離 A <b>${x} m</b> 時，三條影響線在這裡的高度各是多少？（剪力、彎矩的正負要填）`,fig:cut(b,c,'單位力在簡支梁上'),
  fields:[{label:'A 反力',unit:'',answer:RA(x,L),d:3,traps:x*2!==L?[{v:x/L,say:'這是 B 的反力。力離 A 越近，A 分到越多。'}]:[]},{label:'C 剪力',unit:'',answer:v,d:3,traps:[{v:-v,say:'正負反了。力在 C 左邊是負，在 C 右邊是正。'}]},{label:'C 彎矩',unit:'m',answer:m,d:3,traps:[{v:c*(L-c)/L,say:'這是最高點。力不在 C，要沿著直線往下降。'}]}],
  solution:[`A 反力 = 1 − ${x} ÷ ${L} = <b>${num(RA(x,L),3)}</b>`,x<c?`力在 C 左邊：剪力 = −${x} ÷ ${L} = <b>${num(v,3)}</b>`:`力在 C 右邊：剪力 = 1 − ${x} ÷ ${L} = <b>${num(v,3)}</b>`,`彎矩最高點 = ${c} × ${L-c} ÷ ${L} = ${num(c*(L-c)/L,3)} m`,x<c?`在左段，乘上 ${x} ÷ ${c} = <b>${num(m,3)} m</b>`:`在右段，乘上 ${L-x} ÷ ${L-c} = <b>${num(m,3)} m</b>`],
  solFig:{h:200,aria:'彎矩與剪力影響線',draw:W=>{const X=scale(W,L),p=c*(L-c)/L;return T(46,16,`${name('M','C')} 影響線`,{b:1,a:'start'})+P.graph(X,82,[[0,0],[c,p],[L,0]],42/p)+P.dot(X(x),82-42*m/p,6,'sub')+T(46,106,`${name('V','C')} 影響線`,{b:1,a:'start'})+P.graph(X,158,[[0,0],[c,-c/L],[c,1-c/L],[L,0]],38)+P.dot(X(x),158-38*v,6,'sub')}}}}},
 {name:'兩個輪子的車',make(r){const L=r.int(8,14),c=r.int(3,L-3),s=r.int(2,4),p1=r.step(20,60,10),p2=r.step(40,120,10),p=c*(L-c)/L,y=x=>x<0||x>L?0:MC(x,L,c);
  // 左輪 P1、右輪 P2，相距 s，方向固定：分別讓其中一輪壓在 C
  const A=p1*p+p2*y(c+s),B=p2*p+p1*y(c-s),M=Math.max(A,B),first=A>=B,b={L,sup:[0,L],pts:first?[{P:p1,x:c},...(c+s<L?[{P:p2,x:c+s}]:[])]:[...(c-s>0?[{P:p1,x:c-s}]:[]),{P:p2,x:c}]};return{
  data:{L,c,s,p1,p2},prompt:`簡支梁長 <b>${L} m</b>，斷面 C 離 A <b>${c} m</b>。一台車有兩個輪子，左輪 <b>${p1} kN</b>、右輪 <b>${p2} kN</b>，相距 <b>${s} m</b>，不會掉頭。求 C 彎矩影響線的最高點，以及 C 的最大彎矩。`,fig:cut({L,sup:[0,L]},c,'簡支梁與斷面 C'),
  fields:[{label:'影響線最高點',unit:'m',answer:p,d:3},{label:'C 的最大彎矩',unit:'kN·m',answer:M,d:1,traps:[{v:Math.min(A,B),say:'另一個輪子壓在 C 時更大。兩種都要試。'},{v:(p1+p2)*p,say:'兩個輪子不可能同時壓在 C，另一輪要用它自己位置的高度。'},{v:p2*p,say:'還有另一個輪子也在梁上。'}].filter(t=>Math.abs(t.v-M)>.02*M)}],
  solution:[`最高點 = ${c} × ${L-c} ÷ ${L} = <b>${num(p,3)} m</b>`,`左輪在 C：右輪在 ${c+s} m 處，高度 ${num(y(c+s),3)} → ${p1} × ${num(p,3)} + ${p2} × ${num(y(c+s),3)} = ${num(A,1)}`,`右輪在 C：左輪在 ${c-s} m 處，高度 ${num(y(c-s),3)} → ${p2} × ${num(p,3)} + ${p1} × ${num(y(c-s),3)} = ${num(B,1)}`,`取大的：<b>${num(M,1)} kN·m</b>`],solFig:cut(b,c,'最不利的車輛位置')}}},
 {name:'外伸梁的最不利載重',make(r){const L=r.int(6,10),e=r.int(2,4),c=r.int(2,L-2),d=r.step(5,15,1),l=r.step(6,20,2),pos=c*(L-c)/2,neg=c*e*e/(2*L),hi=d*(pos-neg)+l*pos,lo=d*(pos-neg)-l*neg,b={L:L+e,sup:[0,L]};return{
  data:{L,e,c,d,l},prompt:`外伸梁，斷面 C 離 A <b>${c} m</b>。靜載重 <b>${d} kN/m</b> 全長都有；活載重 <b>${l} kN/m</b> 可以放任意幾段。求 C 彎矩的最大值和最小值（下側受拉為正）。`,fig:cut(b,c,'外伸梁與斷面 C'),
  fields:[{label:'最大值',unit:'kN·m',answer:hi,d:1,traps:[{v:(d+l)*(pos-neg),say:'活載重不要放外伸段，那裡會抵銷。'},{v:(d+l)*pos,say:'靜載重全長都在，外伸段的負面積也要算進去。'}]},{label:'最小值',unit:'kN·m',answer:lo,d:1,traps:[{v:-(d+l)*neg,say:'靜載重在兩支承之間也有，正面積不能漏掉。'}]}],
  solution:[`最高點 = ${c} × ${L-c} ÷ ${L} = ${num(c*(L-c)/L,3)} m；正面積 = ½ × ${L} × ${num(c*(L-c)/L,3)} = ${num(pos,3)} m²`,`外伸端高度 = −${c} × ${e} ÷ ${L} = −${num(c*e/L,3)} m；負面積 = −½ × ${e} × ${num(c*e/L,3)} = −${num(neg,3)} m²`,`靜載重：${d} × (${num(pos,3)} − ${num(neg,3)}) = ${num(d*(pos-neg),1)}`,`最大：活載重放兩支承之間，${num(d*(pos-neg),1)} + ${l} × ${num(pos,3)} = <b>${num(hi,1)} kN·m</b>`,`最小：活載重只放外伸段，${num(d*(pos-neg),1)} − ${l} × ${num(neg,3)} = <b>${num(lo,1)} kN·m</b>`],
  solFig:{h:150,aria:'C 彎矩的影響線',draw:W=>{const X=scale(W,L+e),k=44/Math.max(c*(L-c)/L,c*e/L);return T(46,16,`${name('M','C')} 影響線（m）`,{b:1,a:'start'})+P.graph(X,84,[[0,0],[c,c*(L-c)/L,num(c*(L-c)/L)],[L,0]],k)+P.graph(X,84,[[L,0],[L+e,-c*e/L,num(-c*e/L)]],k,'sub')}}}}}
]});
}
