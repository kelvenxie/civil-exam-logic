/* 第 36 課：裂縫與撓度。規範：混凝土結構設計規範（112 年版）19.2.2、24.2、24.3 */
{
const P=Pic,{num,T,Ln,arrow}=Beam,ES=2.04e6;
// 開裂斷面：回傳 x（cm）、Icr（cm⁴）
const crk=q=>{const A=q.n*q.As,x=(-A+Math.sqrt(A*A+2*q.b*A*q.d))/q.b;return {x,I:q.b*x**3/3+A*(q.d-x)**2}};
// 有效慣性矩：表 24.2.3.5。M、Mcr 同單位
const ie=(M,q)=>{const m=2/3*q.Mcr;return M<=m?q.Ig:q.Icr/(1-(m/M)**2*(1-q.Icr/q.Ig))};
// 簡支梁均布載重的中點撓度（cm）。w：tf/m；L：m
const defl=(w,L,Ec,I)=>5*(w*L*L/8*1e5)*(L*100)**2/(48*Ec*I);
const smax=(fs,cc)=>Math.min(38*2800/fs-2.5*cc,30*2800/fs);
const XI={3:1,6:1.2,12:1.4,60:2};
// 開裂斷面圖：左＝原斷面，右＝把鋼筋換成混凝土
const trans=(W,o)=>P.cols(W,2,380).map((c,i)=>{c={...c,c:c.c-8};const y=30,w=62,h=112,x=c.c-w/2,k=.36*h,yd=y+h*.87;return (i?'':P.box(x,y,w,h,{f:'pale',w:2.5}))+P.box(x,y,w,k,{f:'add',o:.35,s:'add'})+(i?P.box(c.c-46,yd-5,92,10,{f:'sub',o:.4,s:'sub'})+Ln(c.c,y+k,c.c,yd-5,'mut',1.2,'4 4'):[0,1,2,3].map(j=>P.dot(x+10+14*j,yd,4.5,'sub')).join('')+[14,30,46].map(p=>Ln(x+p,y+h,x+p+2,y+h-50,'ink',1.4)).join(''))+Ln(c.c-w/2-12,y+k,c.c+w/2+12,y+k,'mut',1.2,'5 4')+P.dim(x-10,y,x-10,y+k,o.x??'x',{off:-1})+(i?P.dim(c.c+w/2+10,y+k,c.c+w/2+10,yd-8,'d − x'):'')+T(c.c,y-12,i?'換算後':'開裂的斷面',{b:1,z:13})+T(c.c,y+h+20,i?o.nA??'n As':o.As??'As',{c:'sub',b:1,z:13})}).join('');
const beam=(W,o)=>{const w=Math.min(W-50,300),x=(W-w)/2,y=54;return P.udl(x,x+w,y-3,18)+T(W/2,y-28,o.w,{c:'sub',b:1,z:12.5})+P.box(x,y,w,16,{f:'pale',w:2.5})+P.pin(x+6,y+16)+P.roller(x+w-6,y+16)+P.curve(p=>y+24+22*Math.sin(Math.PI*(p-x)/w),x+10,x+w-10,'add',2.5,'6 4')+P.dim(x,y+66,x+w,y+66,o.L)};
Lessons.add({
id:'36-serviceability',no:36,unit:'鋼筋混凝土',title:'裂縫與撓度',goal:'算出開裂後的梁會下垂多少，解開 114 年結構設計第二題。',mins:80,
see:`
<h3>不會垮還不夠，平常也要好用</h3>
[[serv]]
<p>前面幾課都在算「會不會壞」。這一課算<b>平常使用</b>的樣子：下垂太多，門窗會卡住、磁磚會裂；裂縫太寬，會漏水。這裡的載重<b>不乘放大係數</b>，直接用 D + L。</p>
<h3>裂開以後，把鋼筋換成混凝土來算</h3>
[[trans]]
<div class="f">n = E<sub>s</sub> ÷ E<sub>c</sub><br>b x² ÷ 2 = <b class="s">n A<sub>s</sub></b> (d − x)<br>I<sub>cr</sub> = b x³ ÷ 3 ＋ <b class="s">n A<sub>s</sub></b> (d − x)²</div>
<p>鋼筋比混凝土硬 n 倍，就當作 n 倍面積的混凝土。受拉區的混凝土已經裂了，不算。第一條求中性軸 x（上下兩塊的面積矩相等），第二條求<b>開裂慣性矩</b>。常重混凝土 E<sub>c</sub> = 12,000 √f′<sub>c</sub>。</p>
<h3>實際的梁，介於沒裂和全裂之間</h3>
[[ie]]
<div class="f">M<sub>a</sub> ≤ ⅔ M<sub>cr</sub>：I<sub>e</sub> = I<sub>g</sub><br>M<sub>a</sub> ＞ ⅔ M<sub>cr</sub>：I<sub>e</sub> = I<sub>cr</sub> ÷ [1 − (⅔M<sub>cr</sub>/M<sub>a</sub>)² (1 − I<sub>cr</sub>/I<sub>g</sub>)]</div>
<p>M<sub>cr</sub> 是<b>開裂彎矩</b>，M<sub>a</sub> 是實際的使用彎矩，I<sub>g</sub> 是沒裂的整個斷面。算出 <b>I<sub>e</sub></b> 就代進第 12 課的撓度公式。</p>
<p><b>活載重的撓度要用減的：</b>Δ<sub>L</sub> = Δ<sub>D+L</sub> − Δ<sub>D</sub>。因為兩種載重下 I<sub>e</sub> 不一樣，不能直接用活載重去算。</p>
<h3>時間久了，會越垂越多</h3>
[[long]]
<div class="f">長期多出來的撓度 = <b class="s">λ<sub>Δ</sub></b> × 持續載重的即時撓度<br><b class="s">λ<sub>Δ</sub></b> = ξ ÷ (1 + 50 ρ′)</div>
<p>混凝土一直受壓會慢慢縮短（潛變），乾了也會縮。ξ 看時間：3 個月 1.0、6 個月 1.2、1 年 1.4、5 年以上 2.0。ρ′ 是<b>受壓鋼筋比</b> A′<sub>s</sub>/(b d)，上層鋼筋可以減少下垂。</p>
<h3>垂多少算太多</h3>
[[limit]]
<dl class="parts">
<dt>ℓ/360</dt><dd>樓板，只看<b>活載重</b>的即時撓度</dd>
<dt>ℓ/480</dt><dd>上面有怕裂的隔間或裝修：裝修後的長期撓度 ＋ 活載重即時撓度</dd>
<dt>ℓ/240</dt><dd>同上，但裝修不怕變形</dd></dl>
<h3>鋼筋排密一點，裂縫就細</h3>
[[space]]
<div class="f">s ≤ 38 × (2800/f<sub>s</sub>) − 2.5 c<sub>c</sub><br>s ≤ 30 × (2800/f<sub>s</sub>)</div>
<p>f<sub>s</sub> 是使用載重下的鋼筋應力（可以直接取 ⅔ f<sub>y</sub>），c<sub>c</sub> 是鋼筋表面到受拉面的淨保護層。兩個取小的。</p>
<div class="exam"><b>考試怎麼問：</b>114 年結構設計第二題就是這一課，題目<b>沒有給 I<sub>e</sub> 的公式</b>，要自己記。考卷印的 I<sub>cr</sub> 公式寫成 A<sub>s</sub>(d − x)²，<b>少了 n</b>；鋼筋要先換算成混凝土，正確是 nA<sub>s</sub>(d − x)²。<br><b>注意版本：</b>112 年版的 I<sub>e</sub> 公式換過。舊書用 (M<sub>cr</sub>/M<sub>a</sub>)³ 的那一條，現在不用了。</div>`,
pics:{
 serv:{h:164,cap:'左：下垂。右：裂縫。都不會馬上垮，但會影響使用。',draw:W=>P.cols(W,2,400).map((c,i)=>{const w=c.w-34,x=c.c-w/2,y=50;return (i?P.box(x,y,w,30,{f:'pale',w:2.5})+[-.3,-.18,-.06,.06,.18,.3].map(t=>Ln(c.c+w*t,y+30,c.c+w*t,y+12,'sub',2)).join(''):P.path(`M${x} ${y}Q${c.c} ${y+36} ${x+w} ${y}V${y+18}Q${c.c} ${y+54} ${x} ${y+18}Z`,{f:'pale',w:2.5})+Ln(x,y+18,x+w,y+18,'mut',1.2,'5 4')+arrow(c.c,y+20,c.c,y+37,'sub',3))+P.pin(x+8,y+(i?30:18))+P.roller(x+w-8,y+(i?30:18))+T(c.c,130,i?'裂縫':'撓度',{b:1})+T(c.c,150,i?'控制鋼筋間距':'控制剛度',{c:'mut',z:12})}).join('')},
 trans:{h:172,cap:'左：下面裂開。右：鋼筋換成 n 倍面積的混凝土，變成單一材料，就能照第 8 課算慣性矩。',draw:W=>trans(W,{})},
 ie:{h:196,cap:'彎矩越大，裂得越多，有效慣性矩越接近全裂的 Icr。',draw:W=>{const w=Math.min(W-80,290),x=(W-w)/2+22,b=150,q={Ig:1,Icr:.45,Mcr:1},X=m=>x+w*m/3.2,Y=i=>b-i*112;return Ln(x,20,x,b,'ink',2)+Ln(x,b,x+w,b,'ink',2)+Ln(x,Y(.45),x+w,Y(.45),'sub',2,'6 4')+P.path('M'+Array.from({length:80},(_,i)=>{const m=.05+3.1*i/79;return `${X(m).toFixed(1)} ${Y(ie(m,q)).toFixed(1)}`}).join('L'),{s:'add',w:4})+T(x-6,Y(1)+5,'Ig',{a:'end',b:1})+T(x-6,Y(.45)+5,'Icr',{a:'end',b:1,c:'sub'})+T(X(1.45),Y(.78),'有效 Ie',{c:'add',b:1,a:'start'})+Ln(X(2/3),Y(1),X(2/3),b,'mut',1.3,'4 4')+T(X(2/3),b+18,'⅔ Mcr',{b:1,z:12.5})+T(x+w,b+36,'使用彎矩 Ma',{c:'mut',z:12,a:'end'})}},
 long:{h:186,cap:'前一年變化最快，五年後大致停住，多出來的可以是即時撓度的 2 倍。',draw:W=>{const w=Math.min(W-70,290),x=(W-w)/2+16,b=140,X=m=>x+w*m/64,Y=k=>b-k*52,ps=[[0,0],[3,1],[6,1.2],[12,1.4],[60,2]],f=m=>m<=3?1*Math.sqrt(m/3):m<=6?1+.2*(m-3)/3:m<=12?1.2+.2*(m-6)/6:1.4+.6*(1-Math.exp(-(m-12)/18))/(1-Math.exp(-48/18));return Ln(x,20,x,b,'ink',2)+Ln(x,b,x+w,b,'ink',2)+P.curve(p=>Y(f((p-x)*64/w)),x,X(62),'add',4)+ps.slice(1).map(([m,k],i)=>P.dot(X(m),Y(k),5,'sub')+(i===1?'':T(X(m)+(i?0:6),Y(k)+(i?-10:20),num(k,1),{c:'sub',b:1,z:12.5,a:i===0?'start':'middle'}))).join('')+T(X(12),b+18,'1 年',{b:1,z:12})+T(X(60),b+18,'5 年',{b:1,z:12})+T(x+6,18,'ξ',{b:1,a:'start',z:15})+T(x+w,b+36,'載重持續時間',{c:'mut',z:12,a:'end'})}},
 limit:{h:158,cap:'跨度 8 m 時的容許值。限制越嚴，數字越小。',draw:W=>{const w=Math.min(W-160,220),x=(W-w-70)/2+54,k=w/34;return [['ℓ/240',33.3,'add'],['ℓ/360',22.2,'ink'],['ℓ/480',16.7,'sub']].map(([t,v,s],i)=>P.box(x,20+i*44,v*k,26,{f:s,o:.25,s})+T(x-8,38+i*44,t,{b:1,a:'end',c:s})+T(x+v*k+8,38+i*44,`${num(v,1)} mm`,{b:1,a:'start',z:13})).join('')}},
 space:{h:160,cap:'左：粗而少，裂縫寬。右：細而多，裂縫細又分散。鋼筋總量一樣。',draw:W=>P.cols(W,2,380).map((c,i)=>{const w=112,x=c.c-w/2,y=20,h=88,n=i?6:2;return P.box(x,y,w,h,{f:'pale',w:2.5})+Array.from({length:n},(_,j)=>P.dot(x+16+(w-32)*j/(n-1),y+h-18,i?4.6:8,'sub')).join('')+(i?[24,40,56,72,88].map(p=>Ln(x+p,y+h,x+p,y+h-26,'ink',1.2)).join(''):P.poly([[x+53,y+h],[x+56,y+h-44],[x+59,y+h]],{f:'ink',o:1,w:1.5}))+T(c.c,y+h+22,i?'間距小':'間距大',{b:1})+T(c.c,y+h+42,i?'裂縫細':'裂縫寬',{b:1,z:12.5,c:i?'add':'sub'})}).join('')}},
demo:{h:140,aria:'改變活載重和持續時間，看撓度',ctl:[{id:'w',label:'活載重',unit:'tf/m',min:0,max:3,step:.1,v:.9},{id:'As',label:'鋼筋量 As',unit:'cm²',min:15,max:50,step:1,v:30}],
 draw:(v,W)=>beam(W,{w:`1.0 + ${num(v.w,1)} tf/m`,L:'8 m'}),
 read:v=>{const s={b:35,d:52,As:v.As,n:8.16},q={Ig:630000,Mcr:7,Icr:crk(s).I},M=(1+v.w)*8,t=defl(1+v.w,8,250000,ie(M,q)),D=defl(1,8,250000,ie(8,q));return `<span>總即時撓度 = <b class="s">${num(t*10,1)}</b> mm</span><span>活載重的部分 = <b class="a">${num((t-D)*10,1)}</b> mm</span><span>I<sub>e</sub> = ${num(ie(M,q)/630000*100,0)}% 的 I<sub>g</sub></span><span>${(t-D)>800/360?'<b class="s">超過 ℓ/360</b>':'在 ℓ/360 = 22.2 mm 以內'}</span><span>跨度 8 m、35 × 60 cm、M<sub>cr</sub> = 7 tf·m</span>`}},
think:[
 {q:'載重加倍，開裂後的梁，撓度也剛好加倍嗎？',opts:['剛好加倍','超過加倍','不到加倍'],a:1,why:'載重變大，裂得更多，有效慣性矩變小，所以垂得比 2 倍還多。'},
 {q:'想減少長期撓度，哪個做法最直接？',opts:['在受壓側加鋼筋','把混凝土用量減少','改用細箍筋'],a:0,why:'受壓鋼筋幫混凝土分擔壓力，潛變變少，也就是公式裡的 1 + 50ρ′。'}],
guide:{prompt:'<b>114 年結構設計第二題。</b>簡支梁 b = <b>35 cm</b>、h = <b>60 cm</b>、d = <b>52 cm</b>，A<sub>s</sub> = <b>30.4 cm²</b>。E<sub>s</sub> = <b>2,040,000</b>、E<sub>c</sub> = <b>250,000 kgf/cm²</b>，I<sub>g</sub> = <b>630,000 cm⁴</b>、M<sub>cr</sub> = <b>7 tf·m</b>。跨度 <b>8 m</b>，靜載重 <b>1.0</b>、活載重 <b>0.9 tf/m</b>。求中點在 D + L 和活載重下的即時撓度。',
 fig:{h:140,aria:'簡支梁受均布載重',draw:W=>beam(W,{w:'D = 1.0、L = 0.9 tf/m',L:'8 m'})},doneFig:{h:172,aria:'開裂斷面換算',draw:W=>trans(W,{x:'21.0',As:'30.4 cm²',nA:'248 cm²'})},
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const c0=W=>P.cols(W,2,380).map(c=>c.c-8),de=(cap,t,o={})=>M.fig(140,cap,W=>beam(W,{w:t,L:'8 m'})+(o.two?P.curve(p=>78+40*Math.sin(Math.PI*(p-W/2+Math.min(W-50,300)/2)/Math.min(W-50,300)),W/2-Math.min(W-50,300)/2+10,W/2+Math.min(W-50,300)/2-10,'mut',2.5)+Ln(W/2,100,W/2,118,'sub',5)+T(W/2+10,113,'?',{c:'sub',b:1,a:'start',z:15}):Ln(W/2,72,W/2,100,'sub',4)+T(W/2+10,92,'?',{c:'sub',b:1,a:'start',z:15})));
  return [M.fig(172,'鋼筋比混凝土硬 n 倍，所以把它換成*比較大的一條混凝土*來算。',W=>trans(W,{x:'x',As:'30.4 cm²',nA:'n As ?'})),
   M.fig(172,'拉力側的混凝土裂開了，不算。~壓力~ 和 *鋼筋* 對中性軸要平衡，中性軸在*多深*？',W=>{const c=c0(W)[0];return trans(W,{x:' ',As:'30.4 cm²',nA:'248 cm²'})+P.dim(c-41,30,c-41,70.3,'?',{c:'sub',off:-1})}),
   M.fig(172,'*橘色*和 ~藍色~ 兩塊，對中間那條虛線的慣性矩加起來。',W=>{const c=c0(W)[1];return trans(W,{x:'21',As:'30.4 cm²',nA:'248 cm²'})+Ln(c-43,70.3,c+43,70.3,'ink',2.5,'6 4')}),
   M.fig(150,'梁只有中間一段裂得多，所以*有效值*介於 ~沒裂~ 和 ~全裂~ 之間。',W=>{const w=Math.min(W-172,220),x=(W-w-116)/2+62,r=[['沒裂 Ig',1,'add','630,000'],['有效 Ie',.66,'sub','?'],['全裂 Icr',.55,'add','346,400']];return r.map(([a,k,c,t],i)=>T(x-8,34+i*44,a,{b:1,c,a:'end',z:12.5})+P.box(x,16+i*44,w*k,26,{f:c,o:.3,s:c})+T(x+w*k+7,34+i*44,t,{b:1,c,a:'start',z:12.5})).join('')}),
   de('靜載重＋活載重*一起壓*，中點往下掉多少？','D + L = 1.9 tf/m'),de('*只有靜載重*時，中點往下掉多少？裂得少，I<sub>e</sub> 比較大。','只有 D = 1.0 tf/m'),de('活載重造成的，是 ~只有靜載重~ 和全部載重之間的*差距*。','加上活載重以後',{two:1})]})())(Beam,Pic,Mark),
 steps:[
  {ask:'n A<sub>s</sub> 是多少？',unit:'cm²',answer:248.06,d:1,hints:['n = 2,040,000 ÷ 250,000 = 8.16。'],why:'8.16 × 30.4 = 248.1 cm²'},
  {ask:'中性軸 x 是多少？',unit:'cm',answer:20.972,d:2,hints:['35 x² ÷ 2 = 248.1 × (52 − x)。','17.5 x² + 248.1 x − 12,899 = 0，取正根。'],why:'20.97 cm'},
  {ask:'開裂慣性矩 I<sub>cr</sub> 是多少？',unit:'cm⁴',answer:346434,d:0,hints:['35 × 20.97³ ÷ 3 + 248.1 × (52 − 20.97)²。'],why:'107,600 + 238,800 ≈ 346,400 cm⁴'},
  {ask:'D + L 時的有效慣性矩 I<sub>e</sub> 是多少？',unit:'cm⁴',answer:361783,d:0,hints:['Ma = 1.9 × 8² ÷ 8 = 15.2 tf·m，大於 ⅔ × 7 = 4.667。','(4.667 ÷ 15.2)² = 0.0943，1 − 346,434 ÷ 630,000 = 0.450。'],why:'346,434 ÷ (1 − 0.0943 × 0.450) = 361,800 cm⁴'},
  {ask:'D + L 的即時撓度是多少？',unit:'cm',answer:1.1204,d:2,hints:['5 Ma L² ÷ (48 Ec Ie)，單位全部換成 kgf 和 cm。','5 × 1,520,000 × 800² ÷ (48 × 250,000 × 361,800)。'],why:'1.12 cm'},
  {ask:'只有靜載重時的即時撓度是多少？',unit:'cm',answer:.5215,d:3,hints:['Ma = 1.0 × 8² ÷ 8 = 8 tf·m，Ie 要重算。','Ie = 346,434 ÷ (1 − 0.3403 × 0.450) = 409,100 cm⁴。'],why:'5 × 800,000 × 800² ÷ (48 × 250,000 × 409,100) = 0.521 cm'},
  {ask:'活載重引起的即時撓度是多少？',unit:'cm',answer:.5989,d:2,hints:['兩個相減。'],why:'1.120 − 0.521 = 0.60 cm'}]},
practice:[
 {name:'開裂斷面與裂縫控制',make(r){const b=r.step(30,50,5),d=r.step(44,74,2),n=r.step(7,10,.5),m=r.int(4,7),As=m*5.07,cc=r.step(4,6,.5),Ma=Math.round(As*r.step(1500,2600,50)*d*.88/1e5),q=crk({b,d,As,n}),fs=n*Ma*1e5*(d-q.x)/q.I,s=smax(fs,cc);return{
  data:{b,d,n,As,cc,Ma},prompt:`單筋梁 b = <b>${b} cm</b>、d = <b>${d} cm</b>、A<sub>s</sub> = <b>${num(As)} cm²</b>，n = <b>${num(n)}</b>。使用彎矩 M<sub>a</sub> = <b>${Ma} tf·m</b>，淨保護層 c<sub>c</sub> = <b>${num(cc)} cm</b>。求中性軸 x、I<sub>cr</sub>、鋼筋應力 f<sub>s</sub> = n M<sub>a</sub>(d − x)/I<sub>cr</sub>、鋼筋最大間距。`,fig:{h:172,aria:'開裂斷面換算',draw:W=>trans(W,{x:'?',As:`${num(As)} cm²`,nA:`${num(n*As,1)} cm²`})},
  fields:[{label:'x',unit:'cm',answer:q.x,d:2,traps:[{v:crk({b,d,As,n:1}).x,say:'鋼筋面積要先乘 n。'}]},{label:'I<sub>cr</sub>',unit:'cm⁴',answer:q.I,d:0,traps:[{v:b*q.x**3/12+n*As*(d-q.x)**2,say:'受壓區對中性軸（長方形的底邊），要用 bx³/3。'},{v:q.I-n*As*(d-q.x)**2+As*(d-q.x)**2,say:'鋼筋面積要乘 n。'}]},{label:'f<sub>s</sub>',unit:'kgf/cm²',answer:fs,d:0,traps:[{v:fs/n,say:'這是混凝土的應力。鋼筋要再乘 n。'}]},{label:'最大間距',unit:'cm',answer:s,d:1,traps:[{v:Math.max(38*2800/fs-2.5*cc,30*2800/fs),say:'兩條公式要取小的。'}].filter(z=>Math.abs(z.v-s)>.03*s)}],
  solution:[`nA<sub>s</sub> = ${num(n)} × ${num(As)} = ${num(n*As,1)} cm²`,`${b} x² ÷ 2 = ${num(n*As,1)} × (${d} − x)，x = <b>${num(q.x)} cm</b>`,`I<sub>cr</sub> = ${b} × ${num(q.x)}³ ÷ 3 + ${num(n*As,1)} × ${num(d-q.x)}² = <b>${num(q.I,0)} cm⁴</b>`,`f<sub>s</sub> = ${num(n)} × ${num(Ma*1e5,0)} × ${num(d-q.x)} ÷ ${num(q.I,0)} = <b>${num(fs,0)} kgf/cm²</b>`,`38 × 2800 ÷ ${num(fs,0)} − 2.5 × ${num(cc)} = ${num(38*2800/fs-2.5*cc,1)}；30 × 2800 ÷ ${num(fs,0)} = ${num(30*2800/fs,1)}`,`最大間距 = <b>${num(s,1)} cm</b>`]}}},
 {name:'即時撓度（考題型）',make(r){const b=r.step(30,45,5),h=r.step(50,70,5),L=r.step(6,10,.5),Ec=r.pick([200000,220000,250000]),Ig=Math.round(b*h**3/12/1000)*1000,Icr=Math.round(Ig*r.step(.4,.65,.01)/1000)*1000,Mcr=Math.round(30*b*h*h/6/1e5*10)/10,wD=Math.round(Mcr*r.step(.9,1.6,.05)*8/L/L*10)/10,wL=r.step(.5,1.6,.1),q={Ig,Icr,Mcr},M=(wD+wL)*L*L/8,MD=wD*L*L/8,I1=ie(M,q),t=defl(wD+wL,L,Ec,I1),I2=ie(MD,q),D=defl(wD,L,Ec,I2);return{
  data:{L,Ec,Ig,Icr,Mcr,wD,wL},prompt:`簡支梁跨度 <b>${num(L)} m</b>，E<sub>c</sub> = <b>${num(Ec,0)} kgf/cm²</b>，I<sub>g</sub> = <b>${num(Ig,0)}</b>、I<sub>cr</sub> = <b>${num(Icr,0)} cm⁴</b>，M<sub>cr</sub> = <b>${num(Mcr,1)} tf·m</b>。靜載重 <b>${num(wD,1)}</b>、活載重 <b>${num(wL,1)} tf/m</b>。求 D + L 時的 I<sub>e</sub>、D + L 的即時撓度、活載重引起的即時撓度。`,fig:{h:140,aria:'簡支梁受均布載重',draw:W=>beam(W,{w:`D = ${num(wD,1)}、L = ${num(wL,1)} tf/m`,L:`${num(L)} m`})},
  fields:[{label:'I<sub>e</sub>（D + L）',unit:'cm⁴',answer:I1,d:0,traps:[{v:ie(M,{...q,Mcr:1.5*Mcr}),say:'Mcr 前面要乘 ⅔。'},{v:Math.min(Ig,(Mcr/M)**3*Ig+(1-(Mcr/M)**3)*Icr),say:'這是舊規範的三次方公式。'}].filter(z=>Math.abs(z.v-I1)>.005*I1)},{label:'Δ<sub>D+L</sub>',unit:'cm',answer:t,d:3,traps:[{v:defl(wD+wL,L,Ec,Ig),say:'開裂後要用 Ie，不是 Ig。'}]},{label:'Δ<sub>L</sub>',unit:'cm',answer:t-D,d:3,traps:[{v:defl(wL,L,Ec,I1),say:'不能直接用活載重算。要用 D + L 減 D，兩次的 Ie 不同。'}].filter(z=>Math.abs(z.v-(t-D))>.01*(t-D))}],
  solution:[`M<sub>a</sub> = ${num(wD+wL,1)} × ${num(L)}² ÷ 8 = ${num(M)} tf·m，⅔M<sub>cr</sub> = ${num(Mcr*2/3)} tf·m`,`I<sub>e</sub> = ${num(Icr,0)} ÷ [1 − (${num(Mcr*2/3)} ÷ ${num(M)})² × (1 − ${num(Icr/Ig,3)})] = <b>${num(I1,0)} cm⁴</b>`,`Δ<sub>D+L</sub> = 5 × ${num(M*1e5,0)} × ${num(L*100,0)}² ÷ (48 × ${num(Ec,0)} × ${num(I1,0)}) = <b>${num(t,3)} cm</b>`,`只有 D：M<sub>a</sub> = ${num(MD)} tf·m，I<sub>e</sub> = ${num(I2,0)} cm⁴，Δ<sub>D</sub> = ${num(D,3)} cm`,`Δ<sub>L</sub> = ${num(t,3)} − ${num(D,3)} = <b>${num(t-D,3)} cm</b>`]}}},
 {name:'長期撓度',make(r){const D=r.step(6,14,.5),Lv=r.step(4,10,.5),p=r.pick([20,30,50]),mo=r.pick([3,6,12,60]),rho=r.step(0,.8,.1),L=r.step(7,12,.5),lam=XI[mo]/(1+rho/2),sus=D+Lv*p/100,add=lam*sus,all=add+Lv,lim=L*1000/480;return{
  data:{D,Lv,p,mo,rho,L},prompt:`跨度 <b>${num(L)} m</b> 的梁，即時撓度：靜載重 <b>${num(D)} mm</b>、活載重 <b>${num(Lv)} mm</b>。活載重有 <b>${p}%</b> 是長期存在的，持續 <b>${mo===60?'5 年以上':`${mo} 個月`}</b>。受壓鋼筋比 ρ′ = <b>${num(rho,1)}%</b>。裝修在拆模後馬上做。求 λ<sub>Δ</sub>、長期多出來的撓度、裝修後的總撓度（長期 ＋ 全部活載重即時），再跟 ℓ/480 比。`,fig:{h:140,aria:'簡支梁受均布載重',draw:W=>beam(W,{w:`D ${num(D)} mm、L ${num(Lv)} mm`,L:`${num(L)} m`})},
  fields:[{label:'λ<sub>Δ</sub>',unit:'',answer:lam,d:3,traps:[...(rho?[{v:XI[mo],say:'受壓鋼筋可以減少，要除以 1 + 50ρ′。'},{v:XI[mo]/(1+50*rho),say:'ρ′ 是百分比，要先除以 100。'}]:[])]},{label:'長期多出來的撓度',unit:'mm',answer:add,d:1,traps:[{v:lam*(D+Lv),say:`活載重只有 ${p}% 是長期的。`},{v:lam*D,say:'長期存在的活載重也要算。'}].filter(z=>Math.abs(z.v-add)>.03*add)},{label:'裝修後總撓度',unit:'mm',answer:all,d:1,traps:[{v:all+D,say:'靜載重的即時撓度在裝修前就發生了，不算。'},{v:add+Lv*p/100,say:'活載重的即時撓度要用全部，不是只算長期的部分。'}].filter(z=>Math.abs(z.v-all)>.03*all)}],
  solution:[`ξ = ${num(XI[mo],1)}，λ<sub>Δ</sub> = ${num(XI[mo],1)} ÷ (1 + 50 × ${num(rho/100,3)}) = <b>${num(lam,3)}</b>`,`持續載重的即時撓度 = ${num(D)} + ${p}% × ${num(Lv)} = ${num(sus)} mm`,`長期 = ${num(lam,3)} × ${num(sus)} = <b>${num(add,1)} mm</b>`,`總共 = ${num(add,1)} + ${num(Lv)} = <b>${num(all,1)} mm</b>`,`ℓ/480 = ${num(L*1000,0)} ÷ 480 = ${num(lim,1)} mm，${all>lim?'<b>超過</b>，怕裂的裝修不合規定':'沒有超過'}`]}}}
]});
}
