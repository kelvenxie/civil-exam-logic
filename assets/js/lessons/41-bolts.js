/* 第 41 課：螺栓接合。規範：鋼結構極限設計法 10.3 */
{
const P=Pic,{num,T,Ln,arrow}=Beam,{MAT,BOLT}=Steel;
const steel=r=>{const [k,[Fy,Fu]]=r.pick(Object.entries(MAT));return {k,Fy,Fu}},bolt=r=>{const [k,[d,A,Tb]]=r.pick(Object.entries(BOLT));return {k,d,A,Tb}};
const bear=(Lc,t,Fu,d)=>.75*Math.min(1.2*Lc*t*Fu,2.4*d*t*Fu);
// 側視圖：n＝1 單剪、2 雙剪。gap＝板之間的距離
const lapv=(cx,w,n,o={})=>{const y=40,h=15,x=cx-w/2,b=(a,c,yy,s)=>P.box(a,yy,c-a,h,{f:s,o:.3,s,w:2}),B=n===2?[y,y+h,y+2*h]:[y,y+h];return (n===2?b(x,x+w*.68,B[0],'add')+b(x+w*.32,x+w,B[1],'sub')+b(x,x+w*.68,B[2],'add'):b(x,x+w*.68,B[0],'add')+b(x+w*.32,x+w,B[1],'sub'))+P.box(cx-5,y-8,10,n*h+h+16,{f:'ink',o:.55,w:1.5})+P.box(cx-11,y-14,22,7,{f:'ink',o:.8,w:1})+P.box(cx-11,y+n*h+h+7,22,7,{f:'ink',o:.8,w:1})+Array.from({length:n},(_,i)=>Ln(cx-15,y+h*(i+1),cx+15,y+h*(i+1),'sub',3)).join('')+(o.pull===false?'':arrow(x-2,y+(n===2?h*1.5:h/2),x-24,y+(n===2?h*1.5:h/2),'add',4)+arrow(x+w+2,y+h*1.5,x+w+24,y+h*1.5,'sub',4))};
// 搭接板平面圖：cols 行（沿拉力方向）× rows 列
const lay=(W,o)=>{const w=Math.min(W-110,230),x=(W-w)/2+8,h=96,y=24,e=26,p=Math.min(54,(w-60)/Math.max(1,o.c-1)),X=i=>w-e-i*p,Y=j=>h*(j+.5)/o.r;return P.box(x,y,w,h,{f:'pale',w:2.5})+Array.from({length:o.c},(_,i)=>Array.from({length:o.r},(_,j)=>P.ring(x+X(i),y+Y(j),7,{f:'bg'})+(o.hi?P.box(x+X(i)+7,y+Y(j)-6,(i?p-14:e-7),12,{f:i?'add':'sub',o:.35,s:i?'add':'sub',w:1.5}):'')).join('')).join('')+arrow(x-4,y+h/2,x-34,y+h/2,'sub',5)+(o.c>1&&o.p?P.dim(x+X(1),y+h+12,x+X(0),y+h+12,o.p??''):'')+T(x+w-e/2,y-8,o.e??'',{c:'mut',z:12})+Ln(x+w-e,y-4,x+w,y-4,'mut',1.2)};
/*
 * 偏心螺栓群：2 行 × n 列。o＝{n,g,p,e, vec:true 畫出最大受力螺栓的兩個分量, lab}
 */
const grp=(W,o)=>{const cx=W/2-46,cy=116,k=Math.min(118/((o.n-1)*o.p||1),70/o.g,9),gx=o.g*k/2,Y=j=>cy+((o.n-1)/2-j)*o.p*k,px=Math.min(W/2+118,cx+Math.max(gx+60,Math.min(150,o.e*k*.8)));return P.path(`M${cx-gx-18} ${Y(o.n-1)-18}H${px+16}V${Y(o.n-1)+22}L${cx+gx+18} ${Y(0)+18}H${cx-gx-18}Z`,{f:'pale',w:2.5})+Array.from({length:o.n},(_,j)=>[-1,1].map(s=>P.ring(cx+s*gx,Y(j),6,{f:'bg'})).join('')).join('')+P.path(`M${cx-5} ${cy}h10M${cx} ${cy-5}v10`,{s:'add',w:2})+arrow(px,Y(o.n-1)-50,px,Y(o.n-1)-20,'sub',5)+T(px+8,Y(o.n-1)-36,o.lab?.[0]??'P',{b:1,c:'sub',a:'start'})+P.dim(cx,Y(0)+32,px,Y(0)+32,o.lab?.[1]??'e')+(o.vec?(j=>arrow(cx+gx,Y(j),cx+gx,Y(j)+34,'add',3.5)+arrow(cx+gx,Y(j),cx+gx+36,Y(j),'sub',3.5))(o.n-1):'')+(o.lab?.[2]?P.dim(cx-gx-26,Y(1),cx-gx-26,Y(0),o.lab[2],{off:-1}):'')};
const grpf=(o,aria)=>({h:226,aria,draw:W=>grp(W,o)});
const ecc=(P0,e,g,p,n)=>{const ys=Array.from({length:n},(_,j)=>(j-(n-1)/2)*p),S=2*ys.reduce((s,y)=>s+y*y+g*g/4,0),y=ys.at(-1),M=P0*e,v=P0/2/n,tx=M*y/S,ty=M*g/2/S;return {S,y,M,v,tx,ty,R:Math.hypot(tx,v+ty)}};
const G=ecc(12,20,10,8,3);
Lessons.add({
id:'41-bolts',no:41,unit:'鋼結構',title:'螺栓接合',goal:'算出一群螺栓能傳多少力，包括螺栓剪斷、孔壁壓壞、滑動和偏心受力。',mins:75,
see:`
<h3>螺栓有兩種用法：頂住，或夾住</h3>
[[type]]
<dl class="parts">
<dt><b class="s">承壓型</b></dt><dd>板子滑一點點，孔壁頂到螺栓，靠螺栓<b>剪力</b>和孔壁<b>承壓</b>傳力</dd>
<dt><b class="a">摩阻型</b></dt><dd>螺栓鎖得很緊，把板子夾住，靠<b>摩擦</b>傳力，不讓它滑</dd></dl>
<h3>數一數有幾個剪力面</h3>
[[plane]]
<div class="f">一支螺栓：φR<sub>n</sub> = 0.75 F<sub>v</sub> A<sub>b</sub> × 剪力面數</div>
<p>最常用的是 <b>F10T</b>。螺紋落在剪力面上，F<sub>v</sub> = <b>4.0</b>；螺紋不在剪力面上，F<sub>v</sub> = <b>5.0 tf/cm²</b>。</p>
<dl class="parts">
<dt>M20</dt><dd>面積 3.14 cm²，預拉力 16.5 tf</dd>
<dt>M22</dt><dd>面積 3.80 cm²，預拉力 19.9 tf</dd>
<dt>M24</dt><dd>面積 4.52 cm²，預拉力 23.7 tf</dd></dl>
<h3>孔前面的鋼板也可能被壓壞、撕開</h3>
[[bearing]]
<div class="f">φR<sub>n</sub> = 0.75 × 1.2 L<sub>c</sub> t F<sub>u</sub>，最多 0.75 × 2.4 d t F<sub>u</sub></div>
<p>L<sub>c</sub> 是孔邊到板邊、或孔邊到下一個孔邊的<b>淨距離</b>。這裡的孔徑用實際大小 d + 0.15 cm。<b class="s">最外側的螺栓</b>離板邊近，通常比較弱。</p>
<h3>不能滑動時，算摩擦力</h3>
[[slip]]
<div class="f">φR = 1.0 × 1.13 μ T<sub>b</sub> × 螺栓數 × 摩擦面數</div>
<p>μ 是滑動係數：去除黑皮沒塗裝 <b>0.33</b>，噴砂沒塗裝 <b>0.50</b>。T<sub>b</sub> 是螺栓的預拉力。摩阻型也要檢查孔壁承壓，防止真的滑了以後壞掉。</p>
<h3>同時受拉又受剪，兩邊都會打折</h3>
[[combo]]
<div class="f">螺紋在剪力面：F<sub>t</sub> = 9.8 − 2.5 f<sub>v</sub> ≤ 7.5 tf/cm²<br>設計拉應力 = 0.75 F<sub>t</sub></div>
<p>f<sub>v</sub> 是係數化載重下，螺栓的剪應力。斜撐接到柱子的地方，常常同時受拉又受剪。</p>
<h3>力沒通過螺栓群中心，還會轉</h3>
[[ecc]]
<div class="f">直接分攤：P ÷ N（往下）<br>轉動造成：水平 M y ÷ Σr²，垂直 M x ÷ Σr²<br>M = P e，Σr² = Σ(x² + y²)</div>
<p>離中心越遠的螺栓，被轉得越用力。把<b class="a">垂直</b>的全部加起來，再跟<b class="s">水平</b>的用畢氏定理合成。最大的通常在<b>靠近力那一側的角落</b>。</p>
<div class="exam"><b>排列規定：</b>螺栓中心間距至少 3 倍直徑。M22 到剪斷邊至少 38 mm、熱切割邊至少 28.5 mm。<br><b>偏心螺栓群</b>有彈性法和極限法兩種。這一課教<b>彈性法</b>，手算得出來，結果偏保守。</div>`,
pics:{
 type:{h:150,cap:'左：板子滑動，螺栓被頂住。右：螺栓把板子夾緊，靠接觸面的摩擦。',draw:W=>P.cols(W,2,420).map((c,i)=>lapv(c.c,Math.min(126,c.w-56),1)+(i?arrow(c.c+22,12,c.c+22,37,'ink',3)+arrow(c.c+22,96,c.c+22,73,'ink',3):P.dot(c.c-6,47,4,'sub')+P.dot(c.c+6,63,4,'sub'))+T(c.c,122,i?'摩阻型':'承壓型',{b:1,c:i?'add':'sub'})+T(c.c,142,i?'夾住':'頂住',{c:'mut',z:12})).join('')},
 plane:{h:158,cap:'橘色粗線是剪力面。雙剪要剪斷兩次，強度加倍。',draw:W=>P.cols(W,2,420).map((c,i)=>lapv(c.c,Math.min(126,c.w-56),i+1)+T(c.c,130,i?'雙剪':'單剪',{b:1})+T(c.c,150,`${i+1} 個剪力面`,{c:'sub',b:1,z:12.5})).join('')},
 bearing:{h:150,cap:'板子往左拉，螺栓頂著孔的右邊。塗色的是會被撕開的部分。',draw:W=>lay(W,{c:3,r:2,hi:true,e:'到板邊'})},
 slip:{h:140,cap:'預拉力把板子壓在一起，摩擦力 = 滑動係數 × 壓力。',draw:W=>{const c=W/2;return lapv(c,Math.min(190,W-90),1)+arrow(c+24,10,c+24,37,'ink',4)+arrow(c+24,100,c+24,73,'ink',4)+T(c+34,20,'預拉力 Tb',{b:1,a:'start',z:12.5})+T(c-30,96,'摩擦面',{b:1,c:'sub',z:12.5,a:'end'})+Ln(c-30,86,c-20,57,'sub',1.4)}},
 combo:{h:186,cap:'剪應力越大，剩下能用的拉應力越小。點要落在線的下面。',draw:W=>{const w=Math.min(W-80,270),x=(W-w)/2+20,b=142,X=v=>x+w*v/3.4,Y=f=>b-15*f,F=v=>.75*Math.min(7.5,9.8-2.5*v);return Ln(x,18,x,b,'ink',2)+Ln(x,b,x+w,b,'ink',2)+P.path(`M${X(0)} ${Y(F(0))}L${X(.92)} ${Y(F(.92))}L${X(3)} ${Y(F(3))}V${b}`,{s:'add',w:4})+T(x-6,Y(5.625)+4,'5.6',{b:1,a:'end',z:12.5})+T(X(3),b+17,'3.0',{b:1,z:12.5})+T(X(.92),b+17,'0.92',{c:'mut',z:12})+Ln(X(.92),Y(F(.92)),X(.92),b,'mut',1.2,'4 4')+T(x+6,14,'設計拉應力',{c:'mut',z:12,a:'start'})+T(x+w,b+36,'剪應力 fv（tf/cm²）',{c:'mut',z:12,a:'end'})}},
 ecc:{h:226,cap:'右上角的螺栓：藍色往下、橘色往右，合起來最大。',draw:W=>grp(W,{n:3,g:10,p:8,e:20,vec:true})}},
demo:{h:226,aria:'改變偏心距離，看最大受力的螺栓',ctl:[{id:'e',label:'偏心距離 e',unit:'cm',min:0,max:30,step:1,v:20},{id:'n',label:'每行螺栓數',unit:'支',min:2,max:5,step:1,v:3}],
 draw:(v,W)=>grp(W,{n:v.n,g:10,p:8,e:v.e,vec:true,lab:['12 tf',`${v.e} cm`]}),
 read:v=>{const q=ecc(12,v.e,10,8,v.n);return `<span>最大受力 = <b class="s">${num(q.R)}</b> tf</span><span>沒有偏心時 = <b class="a">${num(q.v)}</b> tf</span><span>放大 ${num(q.R/q.v,1)} 倍</span><span>2 行、行距 10 cm、間距 8 cm、P = 12 tf</span>`}},
think:[
 {q:'同樣 6 支螺栓受偏心載重，怎麼排比較好？',opts:['排得靠近一點','排得離中心遠一點','沒差'],a:1,why:'Σr² 變大，每支分到的力就變小。跟斷面慣性矩是同一個道理。'},
 {q:'單剪接頭改成雙剪，什麼強度會加倍？',opts:['螺栓剪力','孔壁承壓','淨斷面斷裂'],a:0,why:'剪力面變兩個。孔壁承壓看的是板厚，不會因為剪力面增加就變大。'}],
guide:{prompt:'兩片鋼板搭接，用 <b>6 支 M22 F10T</b>，排成 <b>3 行 2 列</b>，沿拉力方向間距 <b>7 cm</b>、端距 <b>4 cm</b>。板厚都是 <b>12 mm</b>，SN400B（F<sub>u</sub> = <b>4.1 tf/cm²</b>）。單剪，螺紋在剪力面上。接觸面去除黑皮、沒有塗裝（μ = <b>0.33</b>）。',
 fig:{h:150,aria:'螺栓排列',draw:W=>lay(W,{c:3,r:2,p:'7',e:'4'})},doneFig:{h:150,aria:'孔壁承壓的範圍',draw:W=>lay(W,{c:3,r:2,hi:true,p:'7',e:'4'})},
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  // 放大看最外側的孔：板的右邊緣在 x+150
  const h=(cap,over)=>M.fig(142,cap,W=>{const x=W/2-96,y=18,X=x+150;return P.path('M'+x+' '+y+'H'+X+'V'+(y+84)+'H'+x,{f:'pale',w:2.5})+P.ring(x+72,y+42,24,{f:'bg',w:2.5})+over({x,y,X,c:x+72,m:y+42})}),mid=W=>Math.min(W-110,230);
  return [M.fig(128,'兩片板往相反方向拉，螺栓在*兩片板交界的那一面*被剪斷。',W=>lapv(W/2,180,1)),
   h('從*孔的邊緣到鋼板邊緣*，不是從孔中心量。',q=>P.dim(q.c,q.y+100,q.X,q.y+100,'端距 4 cm',{c:'add'})+Ln(q.c,q.m,q.c,q.y+100,'add',1.2,'4 4')+Ln(q.c+24,q.m,q.X,q.m,'sub',5)+T((q.c+24+q.X)/2,q.m-9,'Lc ?',{c:'sub',b:1})),
   h('螺栓往外推，會把孔前面*這塊鋼板*壓壞或推出去。',q=>P.box(q.c+18,q.m-24,q.X-q.c-18,48,{f:'sub',o:.4,s:'sub'})+P.ring(q.c+3,q.m,20,{f:'add',o:.5,s:'add'})+arrow(q.c-14,q.m,q.c+20,q.m,'ink',4)),
   M.fig(150,'一支的強度乘上*全部 6 支*。',W=>{const w=mid(W),x=(W-w)/2+8,p=Math.min(54,(w-60)/2);return lay(W,{c:3,r:2,p:'7',e:'4'})+[0,1,2].map(i=>[48,96].map(y=>P.dot(x+w-26-i*p,y,8,'sub')).join('')).join('')}),
   M.fig(150,'螺栓 ~鎖得很緊~，把兩片板夾住，靠*接觸面的摩擦*擋住滑動。',W=>{const x=W/2-90,y=52;return P.box(x,y,124,20,{f:'add',o:.2,s:'add'})+P.box(x+56,y+20,124,20,{f:'mut',o:.15,s:'mut'})+Ln(x+56,y+20,x+124,y+20,'sub',7)+arrow(x+90,10,x+90,y-3,'add',5)+arrow(x+90,y+82,x+90,y+43,'add',5)+T(x+102,24,'夾緊',{c:'add',b:1,a:'start'})+arrow(x-2,y+10,x-32,y+10,'mut',4)+arrow(x+182,y+30,x+212,y+30,'mut',4)+T(x+52,y+38,'摩擦',{c:'sub',b:1,a:'end'})})]})())(Beam,Pic,Mark),
 steps:[
  {ask:'一支螺栓的設計剪力強度是多少？',unit:'tf',answer:11.4,d:1,hints:['0.75 × 4.0 × 3.80。'],why:'11.4 tf'},
  {ask:'最外側螺栓的淨距離 L<sub>c</sub> 是多少？',unit:'cm',answer:2.825,d:2,hints:['孔徑 = 2.2 + 0.15 = 2.35 cm。','4 − 2.35 ÷ 2。'],why:'2.83 cm'},
  {ask:'最外側螺栓的孔壁承壓強度是多少？',unit:'tf',answer:12.5091,d:1,hints:['0.75 × 1.2 × 2.825 × 1.2 × 4.1。','上限 0.75 × 2.4 × 2.2 × 1.2 × 4.1 = 19.5。'],why:'12.5 tf，比一支螺栓的 11.4 大。內側更大，所以螺栓剪力控制'},
  {ask:'承壓型接合的設計強度是多少？',unit:'tf',answer:68.4,d:1,hints:['6 支都由剪力控制。'],why:'6 × 11.4 = 68.4 tf。還要另外檢查鋼板本身（第 38 課）'},
  {ask:'改成摩阻型，抗滑強度是多少？',unit:'tf',answer:44.5243,d:1,hints:['1.13 × 0.33 × 19.9 × 6 × 1。'],why:'44.5 tf，比承壓型低，換來的是不會滑動'}]},
practice:[
 {name:'承壓型接合',make(r){const {k,Fu}=steel(r),{k:bn,d,A}=bolt(r),N=r.int(1,2),thr=r.pick([true,true,false]),c=r.int(2,4),rw=r.int(2,3),p=r.step(Math.ceil(3*d*2)/2,9,.5),e=r.step(d>2.3?4.5:4,5.5,.5),v=.75*(thr?4:5)*A*N,h=d+.15,L1=e-h/2,L2=p-h,ts=[.9,1,1.2,1.4,1.6,1.9,2.2,2.5].filter(t=>bear(Math.min(L1,L2),t,Fu,d)>=v*1.02||Math.max(bear(L1,t,Fu,d),bear(L2,t,Fu,d))<=v*.98),t=r.pick(ts),b1=bear(L1,t,Fu,d),b2=bear(L2,t,Fu,d),n=c*rw,tot=rw*(Math.min(b1,v)+(c-1)*Math.min(b2,v)),sh=b1>v;return{
  data:{Fu,d,A,N,thr,c,rw,p,e,t},prompt:`${N===2?'中間板由兩片蓋板夾住（<b>雙剪</b>），蓋板夠厚，只檢查中間板':'兩片同厚的鋼板搭接（<b>單剪</b>）'}。用 <b>${n} 支 ${bn} F10T</b>（A<sub>b</sub> = <b>${num(A)} cm²</b>），沿拉力方向 <b>${c}</b> 行、每行 <b>${rw}</b> 支，間距 <b>${num(p)}</b>、端距 <b>${num(e)} cm</b>。板厚 <b>${num(t*10)} mm</b>，F<sub>u</sub> = <b>${num(Fu)} tf/cm²</b>，螺紋<b>${thr?'在':'不在'}</b>剪力面上。求一支螺栓的剪力強度、最外側螺栓的孔壁承壓強度、整個接合的設計強度（只看螺栓和孔壁）。`,fig:{h:150,aria:'螺栓排列',draw:W=>lay(W,{c,r:rw,p:num(p),e:num(e)})},
  fields:[{label:'一支螺栓剪力',unit:'tf',answer:v,d:1,traps:[{v:N===2?v/2:v*2,say:N===2?'雙剪有兩個剪力面。':'單剪只有一個剪力面。'},{v:thr?v*1.25:v*.8,say:thr?'螺紋在剪力面上，Fv = 4.0。':'螺紋不在剪力面上，Fv = 5.0。'}]},{label:'外側孔壁承壓',unit:'tf',answer:b1,d:1,traps:[{v:bear(e,t,Fu,d),say:'Lc 是淨距離，要扣掉半個孔。'}].filter(z=>Math.abs(z.v-b1)>.02*b1)},{label:'接合設計強度',unit:'tf',answer:tot,d:1,traps:[{v:n*Math.max(v,b1),say:'每支螺栓要取剪力和承壓比較小的。'}].filter(z=>Math.abs(z.v-tot)>.02*tot)}],
  solution:[`剪力：0.75 × ${thr?'4.0':'5.0'} × ${num(A)} × ${N} = <b>${num(v,1)} tf</b>`,`外側 L<sub>c</sub> = ${num(e)} − ${num(h)} ÷ 2 = ${num(L1,3)} cm`,`外側承壓：0.75 × 1.2 × ${num(L1,3)} × ${num(t)} × ${num(Fu)} = ${num(.9*L1*t*Fu,1)}，上限 0.75 × 2.4 × ${num(d)} × ${num(t)} × ${num(Fu)} = ${num(1.8*d*t*Fu,1)}，取 <b>${num(b1,1)} tf</b>`,`內側 L<sub>c</sub> = ${num(p)} − ${num(h)} = ${num(L2)} cm，承壓 ${num(b2,1)} tf`,sh?`承壓都比剪力大，由螺栓剪力控制：${n} × ${num(v,1)} = <b>${num(tot,1)} tf</b>`:`承壓都比剪力小，由孔壁控制：${rw} × ${num(b1,1)} + ${rw*(c-1)} × ${num(b2,1)} = <b>${num(tot,1)} tf</b>`]}}},
 {name:'摩阻型與拉剪共同作用',make(r){const {k:bn,d,A,Tb}=bolt(r),mu=r.pick([.33,.5]),N=r.int(1,2),one=1.13*mu*Tb*N,V=Math.round(one*r.step(2.2,11,.1)),n=Math.ceil(V/one-1e-9),v2=r.step(3,2.6*A,.2),fv=v2/A,Ft=.75*Math.min(7.5,9.8-2.5*fv);return{
  data:{A,Tb,mu,N,V,v2},prompt:`<b>（一）</b>${bn} F10T 摩阻型接合，標準孔，μ = <b>${num(mu)}</b>，預拉力 T<sub>b</sub> = <b>${num(Tb,1)} tf</b>，<b>${N} 個</b>摩擦面，要傳遞係數化載重 <b>${V} tf</b>。求一支的抗滑強度、至少要幾支。<br><b>（二）</b>另一個承壓型接合，每支 ${bn}（A<sub>b</sub> = <b>${num(A)} cm²</b>，螺紋在剪力面）受係數化剪力 <b>${num(v2,1)} tf</b>。求每支還能承受多少拉力。`,fig:{h:158,aria:'接合的側面',draw:W=>lapv(W/2,Math.min(190,W-90),N)+T(W/2,130,`${N} 個摩擦面`,{b:1})},
  fields:[{label:'一支的抗滑強度',unit:'tf',answer:one,d:2,traps:[{v:N===2?one/2:one*2,say:'看清楚有幾個摩擦面。'}]},{label:'至少幾支',unit:'支',answer:n,d:0,traps:[{v:n-1,say:'要無條件進位。'}]},{label:'每支能受的拉力',unit:'tf',answer:Ft*A,d:1,traps:[{v:.75*7.5*A,say:'有剪力時，拉應力要用 9.8 − 2.5 fv 檢查。'},{v:Ft/.75*A,say:'還要乘 φ = 0.75。'}].filter(z=>Math.abs(z.v-Ft*A)>.02*Ft*A)}],
  solution:[`一支 = 1.13 × ${num(mu)} × ${num(Tb,1)} × ${N} = <b>${num(one)} tf</b>`,`${V} ÷ ${num(one)} = ${num(V/one)}，用 <b>${n} 支</b>`,`f<sub>v</sub> = ${num(v2,1)} ÷ ${num(A)} = ${num(fv,3)} tf/cm²，不超過 0.75 × 4.0 = 3.0`,`F<sub>t</sub> = 9.8 − 2.5 × ${num(fv,3)} = ${num(9.8-2.5*fv,2)}${9.8-2.5*fv>7.5?'，超過 7.5，用 7.5':''}`,`拉力 = 0.75 × ${num(Ft/.75,2)} × ${num(A)} = <b>${num(Ft*A,1)} tf</b>`]}}},
 {name:'偏心螺栓群',make(r){const n=r.int(2,5),g=r.step(8,16,1),p=r.step(7,10,.5),e=r.step(12,35,1),V=r.step(6,30,1),q=ecc(V,e,g,p,n);return{
  data:{n,g,p,e,V},prompt:`托架用 <b>${2*n} 支</b>螺栓接在柱上，排成 2 行，行距 <b>${g} cm</b>，每行 <b>${n} 支</b>、間距 <b>${num(p)} cm</b>。垂直載重 P<sub>u</sub> = <b>${V} tf</b>，離螺栓群中心 e = <b>${e} cm</b>。用彈性法求 Σr²、每支直接分攤的剪力、受力最大的螺栓的合力。`,fig:grpf({n,g,p,e,lab:[`${V} tf`,`${e} cm`,num(p)]},'偏心受力的螺栓群'),
  fields:[{label:'Σr²',unit:'cm²',answer:q.S,d:0,traps:[{v:q.S-2*n*g*g/4,say:'x² 也要加進去。'}]},{label:'直接分攤',unit:'tf',answer:q.v,d:2},{label:'最大合力',unit:'tf',answer:q.R,d:2,traps:[{v:Math.hypot(q.tx,q.ty)+q.v,say:'方向不同，要先分成水平和垂直，再合成。'},{v:Math.hypot(q.tx,q.ty),say:'還要加上直接分攤的剪力。'}].filter(z=>Math.abs(z.v-q.R)>.02*q.R)}],
  solution:[`x = ${num(g/2)} cm；最遠的 y = ${num(q.y)} cm`,`Σr² = ${2*n} × ${num(g/2)}² + Σy² = <b>${num(q.S,0)} cm²</b>`,`直接分攤 = ${V} ÷ ${2*n} = <b>${num(q.v)} tf</b>（往下）`,`M = ${V} × ${e} = ${num(q.M)} tf·cm`,`水平 = ${num(q.M)} × ${num(q.y)} ÷ ${num(q.S,0)} = ${num(q.tx)} tf；垂直 = ${num(q.M)} × ${num(g/2)} ÷ ${num(q.S,0)} = ${num(q.ty)} tf`,`合力 = √(${num(q.tx)}² + (${num(q.v)} + ${num(q.ty)})²) = <b>${num(q.R)} tf</b>`],solFig:grpf({n,g,p,e,vec:true,lab:[`${V} tf`,`${e} cm`]},'受力最大的螺栓')}}}
]});
}
