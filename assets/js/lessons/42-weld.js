/* 第 42 課：銲接接合。規範：鋼結構極限設計法 4.3、10.2.2、10.2.4、10.5.2 */
{
const P=Pic,{num,T,Ln,arrow}=Beam,{MAT}=Steel,FE=4.9;
const steel=r=>{const [k,[Fy,Fu]]=r.pick(Object.entries(MAT));return {k,Fy,Fu}};
const qw=a=>.75*.6*FE*Math.SQRT1_2*a;                     // 填角銲每公分長的設計強度，a＝腳長 cm
const bead=(x1,y1,x2,y2,c='sub')=>{const n=Math.max(1,Math.round(Math.hypot(x2-x1,y2-y1)/7)),ux=(x2-x1)/n,uy=(y2-y1)/n;return Ln(x1,y1,x2,y2,c,5)+Array.from({length:n},(_,i)=>{const L=Math.hypot(ux,uy)||1;return Ln(x1+ux*(i+.5)-uy/L*5,y1+uy*(i+.5)+ux/L*5,x1+ux*(i+.5)+uy/L*5,y1+uy*(i+.5)-ux/L*5,c,1.4)}).join('')};
// 小板兩側縱向銲在大板上
const two=(W,o={})=>{const w=Math.min(W-80,250),x=(W-w)/2-6,y=26,h=58,l=w*.42;return P.box(x,y-14,w*.55,h+28,{f:'pale',w:2.5})+P.box(x+w*.55-l,y,w*.45+l,h,{f:'add',o:.2,s:'add',w:2.5})+bead(x+w*.55-l,y,x+w*.55,y)+bead(x+w*.55-l,y+h,x+w*.55,y+h)+arrow(x+w+4,y+h/2,x+w+34,y+h/2,'sub',5)+P.dim(x+w*.55-l,y+h+26,x+w*.55,y+h+26,o.l??'ℓ')+P.dim(x+w*.88,y,x+w*.88,y+h,o.w??'W')};
// 角鋼平衡銲：肢背在下（銲長 L1）、肢尖在上（L2）
const bal=(W,o={})=>{const w=Math.min(W-90,250),x=(W-w)/2+2,y=44,h=76,cy=y+h*.73,a=x+18,L1=w*.43,L2=w*.18;return P.box(x-14,y-18,w*.62,h+36,{f:'pale',w:2.5})+P.box(a,y,w-10,h,{f:'add',o:.18,s:'add',w:2.5})+Ln(a,y+h-9,a+w-10,y+h-9,'add',1.5)+Ln(a,cy,a+w-10,cy,'ink',1.4,'9 4 2 4')+bead(a,y+h,a+L1,y+h)+bead(a,y,a+L2,y)+(o.end?bead(a,y,a,y+h):'')+arrow(a+w-8,cy,a+w+22,cy,'sub',5)+T(a+L1/2,y+h+36,o.t1??'L₁',{b:1,c:'sub'})+T(a+L2/2+4,y-26,o.t2??'L₂',{b:1,c:'sub'})+P.dim(a+w*.78,cy,a+w*.78,y+h,o.c??'c')};
/*
 * ㄈ字形銲道：開口朝載重。o＝{b,h,s, lab:[P,s,b,h], pt:true 標出最大應力點}
 */
const cee=(W,o)=>{const k=Math.min(110/o.h,64/o.b),b=o.b*k,h=o.h*k,x=W/2-98,y=40,sx=Math.max(40,Math.min(96,o.s*k)),X=x+b+sx;return P.path(`M${x} ${y}H${X+16}V${y+34}L${x+b+8} ${y+h}H${x}Z`,{f:'pale',w:2})+bead(x,y,x+b,y)+bead(x,y,x,y+h)+bead(x,y+h,x+b,y+h)+arrow(X,4,X,y-3,'sub',5)+T(X+8,18,o.lab?.[0]??'P',{b:1,c:'sub',a:'start'})+P.dim(x+b,y+h+16,X,y+h+16,o.lab?.[1]??'s')+P.dim(x,y+h+16,x+b,y+h+16,o.lab?.[2]??'b')+P.dim(x-11,y,x-11,y+h,o.lab?.[3]??'h',{off:-1})+(o.xb!=null?P.path(`M${x+o.xb*k-5} ${y+h/2}h10M${x+o.xb*k} ${y+h/2-5}v10`,{s:'add',w:2.5}):'')+(o.pt?P.dot(x+b,y,5.5,'ink'):'')};
const ceef=(o,aria)=>({h:206,aria,draw:W=>cee(W,o)});
const line=(V,b,h,s)=>{const L=2*b+h,xb=b*b/L,I=h**3/12+b*h*h/2+h*xb*xb+2*(b**3/12+b*(b/2-xb)**2),e=s+b-xb,M=V*e,v=V/L,tx=M*h/2/I,ty=M*(b-xb)/I;return {L,xb,I,e,M,v,tx,ty,q:Math.hypot(tx,v+ty)}};
const ulag=(l,W)=>l>=2*W?1:l>=1.5*W?.87:.75;
Lessons.add({
id:'42-weld',no:42,unit:'鋼結構',title:'銲接接合',goal:'算出填角銲要多長，並會排平衡銲、檢查偏心銲道。',mins:70,
see:`
<h3>填角銲：填在兩片板的直角裡</h3>
[[throat]]
<div class="f">有效喉厚 = <b class="s">0.707</b> × 腳長 a</div>
<p>銲道的斷面是三角形，最薄的地方是從直角到斜面的距離，叫<b>喉厚</b>，會從這裡剪斷。腳長 a 是圖上標的尺寸。</p>
<h3>每公分能傳多少力</h3>
[[unit]]
<div class="f">q = 0.75 × 0.6 F<sub>EXX</sub> × 0.707 a</div>
<p>F<sub>EXX</sub> 是銲材強度。最常用的 <b>E70</b> 銲條是 4.9 tf/cm²。所以 a = 6 mm 時，q = <b>0.94 tf/cm</b>。先算每公分的強度，再除就知道要銲多長。</p>
<h3>銲道旁邊的鋼板也要檢查</h3>
[[base]]
<div class="f">鋼板每公分：0.90 × 0.6 F<sub>y</sub> t 和 0.75 × 0.6 F<sub>u</sub> t，取小的</div>
<p>銲得太厚、板太薄時，會是板子先壞。銲道跟板子取<b>小的</b>那個。</p>
<h3>腳長有上下限</h3>
[[size]]
<dl class="parts">
<dt>最小（看較厚的板）</dt><dd>6 mm 以下 3、12 以下 5、19 以下 6、38 以下 8 mm</dd>
<dt>最大（沿板邊）</dt><dd>板厚不到 6 mm：等於板厚。更厚：板厚減 1.5 mm</dd>
<dt>長度</dt><dd>至少 4a。平行受力方向時，有效長度最多 70a</dd></dl>
<h3>平板只銲兩側，也有剪力遲滯</h3>
[[side]]
<p>銲長 ℓ 不能小於板寬 W。ℓ ≥ 2W 時 U = 1.0，1.5W 以上 0.87，W 以上 0.75。鋼板的斷裂強度要乘 U。</p>
<h3>角鋼要用平衡銲，力才不會歪</h3>
[[balance]]
<div class="f">兩側銲道對彼此取力矩：<br><b>靠近形心那側（肢背）比較長</b><br>L<sub>1</sub> = 總長 × (b − c) ÷ b，L<sub>2</sub> = 總長 × c ÷ b</div>
<p>角鋼的形心靠近肢背，拉力沿著形心走。兩側銲一樣長的話，合力跟拉力不在同一條線上，就會轉。b 是肢寬，c 是形心到肢背的距離。</p>
<h3>偏心的銲道，當成線來算</h3>
[[line]]
<div class="f">直接分攤：P ÷ L<br>轉動造成：水平 M y ÷ I<sub>p</sub>，垂直 M x ÷ I<sub>p</sub><br>I<sub>p</sub> = I<sub>x</sub> ＋ I<sub>y</sub>（把銲道當成沒有厚度的線）</div>
<p>跟第 41 課的偏心螺栓群一樣，只是把 Σr² 換成 I<sub>p</sub>。合成的力是<b>每公分幾 tf</b>，再跟 q 比，就能反推腳長。</p>
<div class="exam"><b>另一種銲：開槽銲。</b>把板邊切斜角再填滿，全滲透時當成跟母材一樣強，不用另外算，拉力強度就是 0.90 F<sub>y</sub> A。填角銲便宜，但是要算長度。<br><b>E70 的 70</b> 是 70 ksi，大約 4.9 tf/cm²。</div>`,
pics:{
 throat:{h:172,cap:'橘色三角形是銲道。虛線是喉厚，最薄，會從這裡剪斷。',draw:W=>{const x=W/2-34,y=126,a=78;return P.box(x-34,20,34,y-20,{f:'pale',w:2.5})+P.box(x-70,y,210,24,{f:'pale',w:2.5})+P.poly([[x,y],[x+a,y],[x,y-a]],{f:'sub',o:.4,s:'sub',w:2.5})+Ln(x,y,x+a/2,y-a/2,'ink',3,'5 3')+P.dim(x,y+34,x+a,y+34,'')+T(x+a+8,y+42,'腳長 a',{b:1,c:'sub',a:'start',z:12.5})+T(x+a/2+8,y-a/2-8,'喉厚 0.707a',{b:1,a:'start',z:12.5})}},
 unit:{h:150,cap:'E70 銲條，每公分長的設計強度（tf/cm）。腳長加倍，強度就加倍。',draw:W=>{const w=Math.min(W-150,220),x=(W-w-40)/2+30;return [[.5,'5 mm'],[.6,'6 mm'],[.8,'8 mm'],[1,'10 mm']].map(([a,t],i)=>P.box(x,14+i*33,w*a,22,{f:'sub',o:.28,s:'sub'})+T(x-8,30+i*33,t,{b:1,a:'end',z:12.5})+T(x+w*a+7,30+i*33,num(qw(a)),{b:1,a:'start',z:13})).join('')}},
 base:{h:158,cap:'左：從銲道剪斷。右：從板子剪斷。',draw:W=>P.cols(W,2,360).map((c,i)=>{const x=c.c-8,y=108,a=44;return P.box(x-22,18,22,y-18,{f:'pale',w:2.5})+P.box(c.c-62,y,124,16,{f:'pale',w:2.5})+P.poly([[x,y],[x+a,y],[x,y-a]],{f:'sub',o:.3,s:'sub',w:2})+(i?Ln(x-4,y,x-4,y-a-6,'ink',4,'5 3'):Ln(x,y,x+a/2+4,y-a/2-4,'ink',4,'5 3'))+T(c.c,146,i?'板子剪斷':'銲道剪斷',{b:1,z:12.5})}).join('')},
 size:{h:138,cap:'沿著板邊銲時，留 1.5 mm，才看得出板邊在哪裡。',draw:W=>{const x=W/2-90,y=96;return P.box(x-30,y,230,20,{f:'pale',w:2.5})+P.box(x-30,y-56,120,56,{f:'add',o:.18,s:'add',w:2.5})+P.poly([[x+90,y],[x+136,y],[x+90,y-44]],{f:'sub',o:.4,s:'sub',w:2.5})+Ln(x+90,y-56,x+106,y-56,'mut',1.2)+Ln(x+90,y-44,x+106,y-44,'mut',1.2)+T(x+112,y-46,'差 1.5 mm',{b:1,a:'start',z:12.5})+T(x+30,y-24,'板厚 t',{b:1,c:'add'})+T(x+144,y-8,'a',{b:1,c:'sub',a:'start'})}},
 side:{h:140,cap:'小板兩側各銲一條。銲得太短，板中間的力來不及傳到邊上。',draw:W=>two(W)},
 balance:{h:168,cap:'黑色虛線是角鋼的形心，靠近下面的肢背，所以下面銲長一點。',draw:W=>bal(W)},
 line:{h:206,cap:'ㄈ 字形銲道。黑點離形心（藍十字）最遠，受力最大。',draw:W=>cee(W,{b:10,h:20,s:15,xb:2.5,pt:true})}},
demo:{h:206,aria:'改變銲道尺寸，看最大受力',ctl:[{id:'b',label:'水平銲長 b',unit:'cm',min:4,max:16,step:1,v:10},{id:'h',label:'垂直銲長 h',unit:'cm',min:12,max:30,step:1,v:20}],
 draw:(v,W)=>cee(W,{b:v.b,h:v.h,s:15,xb:line(15,v.b,v.h,15).xb,pt:true,lab:['15 tf','15 cm',`${v.b}`,`${v.h}`]}),
 read:v=>{const q=line(15,v.b,v.h,15),a=q.q/qw(1)*10;return `<span>最大受力 = <b class="s">${num(q.q)}</b> tf/cm</span><span>需要腳長 = <b class="a">${num(a,1)}</b> mm</span><span>總銲長 ${num(q.L)} cm</span><span>形心離垂直銲道 ${num(q.xb)} cm</span><span>P = 15 tf、E70 銲條</span>`}},
think:[
 {q:'要增加填角銲的強度，加長跟加厚，哪個比較省銲條？',opts:['加長','加厚','一樣'],a:0,why:'強度跟腳長成正比，銲條用量卻跟腳長的平方成正比。加厚一倍，要用 4 倍的銲條。'},
 {q:'角鋼用平衡銲，哪一側要銲比較長？',opts:['肢尖','肢背','兩側一樣'],a:1,why:'形心靠近肢背，力也靠近肢背，所以那一側分到比較多。'}],
guide:{prompt:'等邊角鋼 <b>L 130 × 130 × 9</b>（mm）一肢銲在接合板上，只銲兩側，要傳遞係數化拉力 <b>40 tf</b>。形心到肢背 c = <b>3.53 cm</b>。用 E70 銲條（F<sub>EXX</sub> = <b>4.9 tf/cm²</b>），腳長 <b>6 mm</b>，角鋼為 SN400B（F<sub>y</sub> = <b>2.4</b>、F<sub>u</sub> = <b>4.1 tf/cm²</b>）。求兩側的銲長。',
 fig:{h:168,aria:'角鋼銲在接合板上',draw:W=>bal(W,{c:'3.53',t1:'L₁ = ?',t2:'L₂ = ?'})},doneFig:{h:168,aria:'平衡銲的長度',draw:W=>bal(W,{c:'3.53',t1:'31.1 cm',t2:'11.6 cm'})},
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const b=(cap,over,o={})=>M.fig(168,cap,W=>{const w=Math.min(W-90,250),a=(W-w)/2+20;return bal(W,{c:'3.53',t1:' ',t2:' ',...o})+over({a,w,L1:w*.43,L2:w*.18})});
  return [M.fig(160,'銲道的切面是三角形。會從*最薄的地方*剪斷，那裡就是喉厚。',W=>{const x=W/2-44,y=116,a=80;return P.box(x-34,14,34,y-14,{f:'pale',w:2.5})+P.box(x-70,y,210,22,{f:'pale',w:2.5})+P.poly([[x,y],[x+a,y],[x,y-a]],{f:'mut',o:.2,s:'mut',w:2})+Ln(x,y,x+a/2,y-a/2,'sub',5)+T(x+a/2+8,y-a/2-8,'喉厚 ?',{b:1,a:'start',c:'sub'})+T(x+a+6,y-6,'腳長 6 mm',{b:1,c:'add',a:'start',z:12.5})}),
   M.flow('*q* 是每 1 cm 長的銲道能傳多少力。',[['喉厚','上一步算的','add'],['× 強度','E70 銲條','add'],['q ?','每 1 cm','sub']]),
   M.fig(148,'銲道夠強，也要檢查旁邊的 ~角鋼~ 會不會先*沿著銲道被剪開*。角鋼只有 9 mm 厚。',W=>{const x=W/2-90,y=60;return P.box(x,y+34,180,22,{f:'pale',w:2.5})+P.box(x+20,y,96,34,{f:'add',o:.2,s:'add',w:2.5})+P.poly([[x+116,y+34],[x+116,y+6],[x+144,y+34]],{f:'mut',o:.35,s:'mut'})+Ln(x+106,y-8,x+106,y+34,'sub',4.5,'6 4')+T(x+106,y-16,'從這裡剪開',{c:'sub',b:1,z:12.5})+P.dim(x+8,y,x+8,y+34,'9',{c:'add',off:-1})+T(x+58,y+22,'角鋼',{b:1})+T(x+150,y+20,'銲道',{c:'mut',z:12,a:'start'})}),
   b('全部的拉力要靠*上下兩條銲道*一起傳。先算總長。',()=>'',{t1:'L₁ ＋ L₂ = ?'}),
   b('拉力 ~比較靠近下面~，所以*下面這條*要銲比較長，兩條才會平衡。',q=>bead(q.a,44,q.a+q.L2,44,'mut'),{t1:'L₁ ?'}),
   b('剩下的長度就是*上面這條*。',q=>bead(q.a,120,q.a+q.L1,120,'mut'),{t2:'L₂ ?'})]})())(Beam,Pic,Mark),
 steps:[
  {ask:'有效喉厚是多少？',unit:'cm',answer:.42426,d:3,hints:['0.707 × 0.6。'],why:'0.424 cm'},
  {ask:'銲道每公分的設計強度 q 是多少？',unit:'tf/cm',answer:.93550,d:3,hints:['0.75 × 0.6 × 4.9 × 0.424。'],why:'0.936 tf/cm'},
  {ask:'角鋼每公分的剪力強度（降伏）是多少？',unit:'tf/cm',answer:1.1664,d:3,hints:['0.90 × 0.6 × 2.4 × 0.9。'],why:'1.166 tf/cm。斷裂是 0.75 × 0.6 × 4.1 × 0.9 = 1.661，都比 0.936 大，銲道控制'},
  {ask:'兩側總共要銲多長？',unit:'cm',answer:42.758,d:1,hints:['40 ÷ 0.936。'],why:'42.8 cm'},
  {ask:'肢背那側 L<sub>1</sub> 要多長？',unit:'cm',answer:31.147,d:1,hints:['對肢尖取力矩：L₁ × 13 = 42.8 × (13 − 3.53)。'],why:'31.1 cm，沒超過 70a = 42 cm'},
  {ask:'肢尖那側 L<sub>2</sub> 要多長？',unit:'cm',answer:11.610,d:1,hints:['42.8 − 31.1。'],why:'11.6 cm。實際施工再往上取整數'}]},
practice:[
 {name:'兩側縱向銲的鋼板',make(r){const {k,Fy,Fu}=steel(r),b=r.step(8,16,1),t=r.pick([.9,1,1.2,1.6]),a=r.pick([.5,.6,.7,.8,1,1.2].filter(a=>a<=t-.15+1e-9&&a>=(t<=1.2?.5:.6)-1e-9)),l=Math.min(Math.floor(70*a),Math.ceil(b*r.step(1,2.4,.1))),U=ulag(l,b),w=2*l*Math.min(qw(a),.9*.6*Fy*t,.45*Fu*t),y=.9*Fy*b*t,f=.75*Fu*U*b*t,p=Math.min(y,f),m=Math.min(w,p);return{
  data:{Fy,Fu,b,t,a,l},prompt:`受拉鋼板寬 <b>${b} cm</b>、厚 <b>${num(t*10)} mm</b>，${k}（F<sub>y</sub> = <b>${num(Fy)}</b>、F<sub>u</sub> = <b>${num(Fu)} tf/cm²</b>），兩側各用 <b>${num(a*10)} mm</b> 填角銲接在厚板上，每側長 <b>${l} cm</b>。E70 銲條（<b>4.9 tf/cm²</b>）。求銲道的設計強度（含銲道旁的鋼板）、剪力遲滯係數 U、整個接合的設計拉力強度。`,fig:{h:140,aria:'鋼板兩側銲接',draw:W=>two(W,{l:`${l} cm`,w:`${b}`})},
  fields:[{label:'銲道強度',unit:'tf',answer:w,d:1,traps:[{v:w/2,say:'兩側都有銲。'},{v:w/Math.SQRT1_2,say:'要用喉厚 0.707a，不是腳長。'}]},{label:'U',unit:'',answer:U,d:2},{label:'設計拉力強度',unit:'tf',answer:m,d:1,traps:[{v:Math.max(w,p),say:'銲道、降伏、斷裂三個取最小。'}].filter(z=>Math.abs(z.v-m)>.02*m)}],
  solution:[`銲道每公分：0.75 × 0.6 × 4.9 × 0.707 × ${num(a)} = ${num(qw(a),3)} tf/cm`,`鋼板每公分：0.54 × ${num(Fy)} × ${num(t)} = ${num(.54*Fy*t,3)}、0.45 × ${num(Fu)} × ${num(t)} = ${num(.45*Fu*t,3)} tf/cm`,`取小的 × 2 × ${l} = <b>${num(w,1)} tf</b>`,`ℓ ÷ W = ${l} ÷ ${b} = ${num(l/b)}，U = <b>${num(U)}</b>`,`鋼板：降伏 0.9 × ${num(Fy)} × ${num(b*t)} = ${num(y,1)}；斷裂 0.75 × ${num(Fu)} × ${num(U)} × ${num(b*t)} = ${num(f,1)} tf`,`最小 = <b>${num(m,1)} tf</b>，${m===w?'銲道':m===y?'鋼板降伏':'鋼板斷裂'}控制`]}}},
 {name:'角鋼的平衡銲',make(r){const [B,t,c]=r.pick([[9,1,2.57],[10,1,2.82],[12,.8,3.24],[13,.9,3.53],[13,1.2,3.64],[15,1.2,4.14],[15,1.5,4.24]]),a=r.pick([.5,.6,.7,.8].filter(v=>v<=t-.15+1e-9)),q=Math.min(qw(a),.54*2.4*t),end=r.pick([false,false,true]),lo=Math.ceil(B*q*(end?2.1:1.6)),Tu=r.int(lo,Math.max(lo+4,Math.floor(Math.min(2.16*(B*2-t)*t,q*B*(end?3.6:3.1))))),L=Tu/q,L1=L*(B-c)/B-(end?B/2:0),L2=L-L1-(end?B:0);return{
  data:{B,c,t,a,end,Tu},prompt:`等邊角鋼 <b>L ${num(B*10)} × ${num(B*10)} × ${num(t*10)}</b>（mm）一肢銲在接合板上，拉力 T<sub>u</sub> = <b>${Tu} tf</b>，形心到肢背 c = <b>${num(c)} cm</b>。${end?`兩側之外，<b>端部也銲滿 ${num(B)} cm</b>。`:'只銲兩側。'}腳長 <b>${num(a*10)} mm</b>、E70（<b>4.9 tf/cm²</b>），角鋼 SN400B（F<sub>y</sub> = <b>2.4</b>、F<sub>u</sub> = <b>4.1</b>）。求每公分的設計強度（銲道和角鋼取小）、肢背銲長 L<sub>1</sub>、肢尖銲長 L<sub>2</sub>。`,fig:{h:168,aria:'角鋼平衡銲',draw:W=>bal(W,{end,c:num(c)})},
  fields:[{label:'每公分強度',unit:'tf/cm',answer:q,d:3,traps:[{v:qw(a)/Math.SQRT1_2,say:'要用喉厚 0.707a。'}].filter(z=>Math.abs(z.v-q)>.02*q)},{label:'L<sub>1</sub>（肢背）',unit:'cm',answer:L1,d:1,traps:[{v:L2,say:'肢背離形心近，要比較長。'},{v:(L-(end?B:0))/2,say:'兩側不能一樣長，要對準形心。'}].filter(z=>Math.abs(z.v-L1)>.03*L1)},{label:'L<sub>2</sub>（肢尖）',unit:'cm',answer:L2,d:1}],
  solution:[`銲道：0.75 × 0.6 × 4.9 × 0.707 × ${num(a)} = ${num(qw(a),3)}；角鋼：0.54 × 2.4 × ${num(t)} = ${num(.54*2.4*t,3)}，取 <b>${num(q,3)} tf/cm</b>`,`總長 = ${Tu} ÷ ${num(q,3)} = ${num(L,1)} cm`,end?`對肢尖取力矩：L<sub>1</sub> × ${num(B)} + ${num(B)} × ${num(B/2)} = ${num(L,1)} × (${num(B)} − ${num(c)})`:`對肢尖取力矩：L<sub>1</sub> × ${num(B)} = ${num(L,1)} × (${num(B)} − ${num(c)})`,`L<sub>1</sub> = <b>${num(L1,1)} cm</b>`,`L<sub>2</sub> = ${num(L,1)} − ${num(L1,1)}${end?` − ${num(B)}`:''} = <b>${num(L2,1)} cm</b>`]}}},
 {name:'偏心的ㄈ字形銲道',make(r){const h=r.step(16,30,2),b=r.step(6,14,1),s=r.step(8,24,1),V=r.step(6,24,1),q=line(V,b,h,s);return{
  data:{h,b,s,V},prompt:`托架用 ㄈ 字形填角銲接在柱上，垂直銲道 h = <b>${h} cm</b>、上下水平銲道各 b = <b>${b} cm</b>，開口朝載重。P<sub>u</sub> = <b>${V} tf</b>，離水平銲道的端點 s = <b>${s} cm</b>。把銲道當成線，求形心到垂直銲道的距離、I<sub>p</sub>（每單位喉厚）、受力最大點每公分的力。`,fig:ceef({b,h,s,lab:[`${V} tf`,`${s}`,`${b}`,`${h}`]},'ㄈ字形銲道'),
  fields:[{label:'形心位置',unit:'cm',answer:q.xb,d:2,traps:[{v:b/2,say:'垂直銲道也要算進去，形心會更靠近它。'}]},{label:'I<sub>p</sub>',unit:'cm³',answer:q.I,d:0},{label:'最大受力',unit:'tf/cm',answer:q.q,d:3,traps:[{v:Math.hypot(q.tx,q.ty),say:'還要加上直接分攤的 P ÷ L。'},{v:Math.hypot(q.tx,q.ty)+q.v,say:'方向不同，要分成水平和垂直再合成。'}].filter(z=>Math.abs(z.v-q.q)>.02*q.q)}],
  solution:[`L = 2 × ${b} + ${h} = ${q.L} cm，形心 = ${b}² ÷ ${q.L} = <b>${num(q.xb)} cm</b>`,`I<sub>x</sub> = ${h}³ ÷ 12 + 2 × ${b} × ${h/2}² = ${num(h**3/12+b*h*h/2,0)}`,`I<sub>y</sub> = ${h} × ${num(q.xb)}² + 2 × [${b}³ ÷ 12 + ${b} × (${num(b/2)} − ${num(q.xb)})²] = ${num(q.I-h**3/12-b*h*h/2,0)}`,`I<sub>p</sub> = <b>${num(q.I,0)} cm³</b>`,`e = ${s} + ${b} − ${num(q.xb)} = ${num(q.e)} cm，M = ${num(q.M,1)} tf·cm`,`水平 = ${num(q.M,1)} × ${h/2} ÷ ${num(q.I,0)} = ${num(q.tx,3)}；垂直 = ${V} ÷ ${q.L} + ${num(q.M,1)} × ${num(b-q.xb)} ÷ ${num(q.I,0)} = ${num(q.v+q.ty,3)}`,`合力 = <b>${num(q.q,3)} tf/cm</b>，E70 需要腳長 ${num(q.q/qw(1)*10,1)} mm`],solFig:ceef({b,h,s,xb:q.xb,pt:true,lab:[`${V} tf`,`${s}`,`${b}`,`${h}`]},'ㄈ字形銲道與形心')}}}
]});
}
