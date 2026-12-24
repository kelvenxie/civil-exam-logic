/* 第 34 課：柱的軸力加彎矩。規範：混凝土結構設計規範（112 年版）10.6.1、21.2.2、22.4.2、25.7.2 */
{
const P=Pic,{num,T,Ln,arrow}=Beam,{beta,phi,column,sec,trio,tfig,EU}=RC,sb=P.sb;
const po=q=>(.85*q.fc*(q.b*q.h-q.Ast)+q.fy*q.Ast)/1000;
const tri=(q,c,aria)=>{const r=column(q,c);return tfig({...q,...r,t2:`Pn = ${num(r.Pn,0)} tf`},aria)};
// 柱斷面圖：上下各一層鋼筋
const csec=(W,q,as)=>sec(W/2+8,{b:q.b,h:q.h,d:q.d,d1:q.d1,n:q.n??5,n1:q.n??5,As:as});
const cfig=(q,as,aria)=>({h:188,aria,draw:W=>csec(W,q,as)+P.dim(W/2+8+q.b*Math.min(118/q.h,84/q.b)/2+12,34,W/2+8+q.b*Math.min(118/q.h,84/q.b)/2+12,34+q.h*Math.min(118/q.h,84/q.b),`h = ${q.h}`)});
const EX={b:50,h:60,d:53,d1:7,As:38.8,As1:38.8,fc:280,fy:4200};
/*
 * 交互影響曲線。o＝{c:目前的中性軸, labels:true}
 */
const curve=(W,q,o)=>{const w=Math.min(W-70,280),x=(W-w)/2+20,y0=196,H=170,p0=po({...q,Ast:q.As+q.As1}),pts=[];for(let i=0;i<=90;i++){const c=q.h*(.09+1.45*(i/90)**1.4),r=column(q,c);if(r.Pn>=0)pts.push(r)}pts.push({Pn:p0,Mn:0});const mm=Math.max(...pts.map(r=>r.Mn))*1.18,X=m=>x+w*m/mm,Y=p=>y0-H*p/(p0*1.08),b=column(q,.6*q.d);
 return Ln(x,14,x,y0,'ink',2)+Ln(x,y0,x+w,y0,'ink',2)+P.path('M'+pts.map(r=>`${X(r.Mn).toFixed(1)} ${Y(r.Pn).toFixed(1)}`).join('L'),{s:'add',w:3.5})+Ln(x,Y(.8*p0),x+w*.62,Y(.8*p0),'sub',2,'6 4')+T(x+6,12,sb('P','n'),{b:1,a:'start'})+T(x+w,y0+18,sb('M','n'),{b:1,a:'end'})+T(x+w*.63,Y(.8*p0)+4,sb('0.8 P','o'),{c:'sub',b:1,z:12.5,a:'start'})
 +(o.labels?P.dot(X(b.Mn),Y(b.Pn),6,'sub')+T(X(b.Mn)-9,Y(b.Pn)+5,'平衡點',{c:'sub',b:1,a:'end',z:12.5})+T(X(mm*.3),Y(p0*.58),'混凝土先碎',{c:'mut',z:12.5})+T(X(mm*.34),Y(p0*.1),'鋼筋先拉開',{c:'mut',z:12.5}):'')
 +(o.c?(r=>r.Pn<0?'':Ln(x,y0,X(r.Mn),Y(r.Pn),'mut',1.4,'4 4')+P.dot(X(r.Mn),Y(r.Pn),7,'sub'))(column(q,o.c)):'')};
Lessons.add({
id:'34-column',no:34,unit:'鋼筋混凝土',title:'柱：軸力加彎矩',goal:'算出柱斷面在某個軸力下能承受多大彎矩，解開 114 年結構設計第一題。',mins:85,
see:`
<h3>柱很少只受壓，通常還會被彎</h3>
[[pm]]
<p>軸力 P 和彎矩 M 同時作用，等於一個<b>偏心</b>的力，偏心距離 e = M ÷ P。彎矩越大，力的位置離中心越遠。</p>
<h3>完全不彎時，混凝土和鋼筋一起壓</h3>
[[axial]]
<div class="f">P<sub>o</sub> = <b class="a">0.85 f′<sub>c</sub> (A<sub>g</sub> − A<sub>st</sub>)</b> ＋ <b class="s">f<sub>y</sub> A<sub>st</sub></b></div>
<p>A<sub>g</sub> 是整個斷面積，A<sub>st</sub> 是全部主筋。實際施工一定有一點偏心，所以<b>箍筋柱最多只能用 0.80 P<sub>o</sub></b>，螺箍筋柱 0.85 P<sub>o</sub>。</p>
<h3>有彎矩時：猜一個 c，就算得出一組力</h3>
[[one]]
<ol><li>最外緣混凝土應變固定 <b>0.003</b>，選一個 c</li><li>由直線算上下兩層鋼筋的應變，再換成應力（最多 f<sub>y</sub>）</li><li><b>P<sub>n</sub> = C<sub>c</sub> ＋ C<sub>s</sub> − T</b></li><li><b>M<sub>n</sub></b> = 三個力對<b>斷面中心</b>取力矩，相加</li></ol>
<h3>把所有的 c 連起來，就是交互影響曲線</h3>
[[curve]]
<p>點落在曲線裡面就安全。中間凸出去的是<b class="s">平衡點</b>：混凝土壓碎的同時，鋼筋剛好降伏。在平衡點以下，<b>加一點軸壓力，反而能承受更多彎矩</b>。</p>
<h3>φ 看外側鋼筋拉得多開</h3>
[[three]]
<p>跟第 30 課同一張圖：ε<sub>t</sub> ≤ 0.002 用 0.65，≥ 0.005 用 0.90，中間內插。梁規定要到 0.005，柱沒有這個限制，所以<b>常常要內插</b>。</p>
<h3>主筋和箍筋的基本規定</h3>
[[tie]]
<dl class="parts">
<dt>主筋量</dt><dd>總斷面積的 <b>1%～8%</b></dd>
<dt>箍筋間距</dt><dd>不超過 16 倍主筋直徑、48 倍箍筋直徑、柱的最小邊長，三個取最小</dd></dl>
<div class="exam"><b>考試怎麼問：</b>114 年結構設計第一題：給斷面和 P<sub>n</sub>，求 M<sub>n</sub> 和 φ。題目提示中性軸在哪一段，就是告訴你<b>兩層鋼筋都降伏</b>，不用解二次式。下一頁「跟著做」就是這一題。</div>`,
pics:{
 pm:{h:176,cap:'軸力加彎矩，等於同一個力往旁邊移 e。',draw:W=>P.cols(W,2,380).map((c,i)=>{const y=52,x=c.c+(i?26:0);return P.box(c.c-26,y,52,84,{f:'pale',w:2.5})+Ln(c.c,y-6,c.c,y+90,'mut',1.2,'5 4')+arrow(x,10,x,y-4,'add',5)+T(x+10,24,'P',{c:'add',b:1,a:'start'})+(i?P.dim(c.c,y+20,x,y+20,'e',{c:'sub'}):P.turn(c.c,y+14,38,150,30,'sub',4)+T(c.c+46,y+6,'M',{c:'sub',b:1,a:'start'}))+(i?T(c.x-2,y+46,'=',{b:1,z:22}):'')+T(c.c,164,i?'偏心的力':'軸力 + 彎矩',{b:1})}).join('')},
 axial:{h:176,cap:'整個斷面都受壓。混凝土用 0.85 f′c，鋼筋用 fy。',draw:W=>P.cols(W,3,430).map((c,i)=>{const s=74,x=c.c-s/2,y=22,g=[];for(let a=0;a<3;a++)for(let b=0;b<3;b++)if(a!==1||b!==1)g.push([x+13+a*24,y+13+b*24]);return P.box(x,y,s,s,i===2?{f:'none',s:'line',w:1.5}:{f:'add',o:i?.3:.15,s:i?'add':'ink',w:2.5})+(i===1?g.map(q=>P.dot(...q,4.5,'bg')).join(''):g.map(q=>P.dot(...q,5,'sub')).join(''))+(i?T(c.x,y+44,i===1?'=':'+',{b:1,z:20}):'')+T(c.c,122,['柱','混凝土','鋼筋'][i],{b:1,c:['ink','add','sub'][i]})+T(c.c,142,[sb('P','o'),"0.85 f′c",'fy'][i],{b:1,z:12.5})+T(c.c,162,['','扣掉鋼筋面積','全部主筋'][i],{c:'mut',z:12})}).join('')},
 one:{h:182,cap:'114 年考題的斷面。上層鋼筋受壓（黑箭頭），下層鋼筋受拉（橘箭頭）。',draw:W=>trio(W,{...EX,n:5,n1:5,...column(EX,27.1),t0:'c = 27.1 cm',t1:'εt = 0.0029',t2:'Pn = 265 tf'})},
 curve:{h:222,cap:'每一個 c 對應曲線上一個點。橘色虛線是軸力的上限。',draw:W=>curve(W,EX,{labels:true})},
 three:{h:190,cap:'c 越小，外側鋼筋拉得越開，φ 越大。',draw:W=>P.cols(W,3,430).map((c,i)=>{const y=24,h=104,d=92,yc=[74,46,26][i],x=c.c-6,a=24,e=Math.min(46,a*(d-yc)/yc);return P.poly([[x,y],[x-a,y],[x,y+yc]],{f:'add',o:.3,s:'add'})+P.poly([[x,y+yc],[x+e,y+d],[x,y+d]],{f:'sub',o:.3,s:'sub'})+Ln(x,y,x,y+h,'ink',2)+Ln(x-a-6,y+yc,x+40,y+yc,'mut',1.2,'4 4')+T(c.c,y+h+20,['c 很大','中間','c 很小'][i],{b:1,z:13})+T(c.c,y+h+40,['φ = 0.65','內插','φ = 0.90'][i],{b:1,z:13,c:['ink','sub','add'][i]})+T(c.c,y+h+58,['軸力大','','彎矩為主'][i],{c:'mut',z:12})}).join('')},
 tie:{h:176,cap:'箍筋一圈一圈抱住主筋，防止主筋往外挫屈。',draw:W=>{const x=W/2-96,y=16,k=W/2+42;return P.box(x,y,64,140,{f:'pale',w:2.5})+[12,32,52].map(d=>Ln(x+d,y,x+d,y+140,'sub',4)).join('')+[16,46,76,106,134].map(d=>Ln(x+6,y+d,x+58,y+d,'add',3)).join('')+P.dim(x+74,y+46,x+74,y+76,'間距')+P.box(k,y+24,84,84,{f:'pale',w:2.5})+P.box(k+9,y+33,66,66,{f:'none',s:'add',w:3})+[0,1,2].flatMap(i=>[0,1,2].map(j=>i===1&&j===1?'':P.dot(k+17+i*25,y+41+j*25,5,'sub'))).join('')+T(k+42,y+130,'從上往下看',{c:'mut',z:12})}}},
demo:{h:222,aria:'移動中性軸，看軸力和彎矩在曲線上的位置',ctl:[{id:'c',label:'中性軸深度 c',unit:'cm',min:12,max:70,step:1,v:27}],
 draw:(v,W)=>curve(W,EX,{c:v.c}),
 read:v=>{const r=column(EX,v.c),m=.8*po({...EX,Ast:77.6});return `<span>P<sub>n</sub> = <b class="s">${num(r.Pn,0)}</b> tf</span><span>M<sub>n</sub> = <b class="a">${num(r.Mn,1)}</b> tf·m</span><span>φ = <b>${num(r.phi,3)}</b></span><span>${r.Pn>m?'<b class="s">超過軸力上限 0.8 Po</b>':r.et>=.00206?'外側鋼筋已降伏':r.et>0?'外側鋼筋還沒降伏':'整個斷面受壓'}</span><span>50 × 60 cm、上下各 38.8 cm²、f′<sub>c</sub> = 280</span>`}},
think:[
 {q:'c 從 20 慢慢加到 32，P<sub>n</sub> 和 M<sub>n</sub> 怎麼變？',opts:['一個變大、一個變小','兩個都變大','兩個都變小'],a:1,why:'還在平衡點以下。軸壓力壓住裂縫，讓斷面能承受更多彎矩。'},
 {q:'地震時，外側柱的軸壓力可能突然變小。彎矩強度會怎樣？',opts:['在平衡點以下，會變小','一定變大','不變'],a:0,why:'所以柱要檢查好幾種載重組合，不能只看軸力最大的那一組。'}],
guide:{prompt:'<b>114 年結構設計第一題。</b>柱斷面 b = <b>50 cm</b>、h = <b>60 cm</b>，上下層鋼筋各 <b>38.8 cm²</b>，中心離邊緣 <b>7 cm</b>。f′<sub>c</sub> = <b>280</b>、f<sub>y</sub> = <b>4200 kgf/cm²</b>。已知軸壓 203 tf 時上層鋼筋應變 0.002。求 P<sub>n</sub> = <b>265 tf</b> 時的 M<sub>n</sub> 和 φ（此時 c 小於 31.8 cm）。',
 fig:cfig(EX,'上下各 38.8 cm²','柱斷面'),doneFig:tri({...EX,n:5,n1:5},27.1117,'斷面、應變、應力'),
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const o={b:50,d:53,h:60,a:23.04,c:27.1,et:.00286,n1:3,d1:7};
  return [M.rc(o,'Cs','Cs ?','*上層鋼筋*受壓，要扣掉它占掉的混凝土。'),M.rc(o,'T','T ?','*下層鋼筋*受拉。'),M.rc(o,'a','a ?','全部的力加起來等於軸壓 265 tf，倒推混凝土要壓到*多深*。'),
   M.rc(o,'et','εt ?','*下層鋼筋*被拉長的比例。這次落在 0.002 和 0.005 之間。'),
   M.fig(164,'ε<sub>t</sub> 在中間時，φ 沿著*斜線*取值，用比例算。',W=>{const w=Math.min(W-90,270),x=(W-w)/2+16,X=e=>x+w*e/.007,Y=f=>126-(f-.55)*240;return Ln(x,16,x,126,'ink',2)+Ln(x,126,x+w,126,'ink',2)+Ln(X(0),Y(.65),X(.002),Y(.65),'add',4)+Ln(X(.002),Y(.65),X(.005),Y(.9),'add',4)+Ln(X(.005),Y(.9),X(.007),Y(.9),'add',4)+T(x-6,Y(.65)+4,'0.65',{a:'end',z:12,c:'mut'})+T(x-6,Y(.9)+4,'0.90',{a:'end',z:12,c:'mut'})+Ln(X(.002),Y(.65),X(.002),126,'mut',1.2,'4 4')+Ln(X(.005),Y(.9),X(.005),126,'mut',1.2,'4 4')+T(X(.002)-4,144,'0.002',{z:12,c:'mut'})+T(X(.005),144,'0.005',{z:12,c:'mut'})+Ln(X(.00286),Y(.722),X(.00286),126,'sub',1.6,'4 4')+P.dot(X(.00286),Y(.722),6,'sub')+T(X(.00286)-8,Y(.722)-8,'φ ?',{c:'sub',b:1,a:'end'})+T(x+w,162,'鋼筋應變 εt',{c:'mut',z:12,a:'end'})}),
   M.fig(170,'三個 ~力~ 都對*斷面的中心*取力矩，再相加。',W=>{const x=W/2-76,y=20,h=130,Y=v=>y+h*v/60,m=Y(30),f=(v,d,t)=>arrow(d>0?x+124:x+74,Y(v),d>0?x+78:x+120,Y(v),'add',4)+T(x+130,Y(v)+5,t,{c:'add',b:1,a:'start',z:12.5});return P.box(x-40,y,104,h,{f:'pale',w:2.2})+P.box(x-40,y,104,h*23.04/60,{f:'add',o:.3,s:'add'})+[0,1,2].map(i=>P.dot(x-26+38*i,Y(7),4.5)+P.dot(x-26+38*i,Y(53),4.5)).join('')+Ln(x-54,m,x+172,m,'sub',2.5,'7 4')+T(x+130,m+16,'中心',{c:'sub',b:1,a:'start',z:12.5})+f(5.5,1,'鋼筋壓力')+f(15,1,'混凝土壓力')+f(53,-1,'鋼筋拉力')})]})())(Beam,Pic,Mark),
 steps:[
  {ask:'上層鋼筋的淨壓力 C<sub>s</sub> 是多少？',unit:'tf',answer:153.726,d:1,hints:['c 比「上層剛降伏」時更大，所以上層鋼筋降伏。','38.8 × (4200 − 0.85 × 280)。'],why:'38.8 × 3962 = 153,726 kgf = 153.7 tf'},
  {ask:'下層鋼筋的拉力 T 是多少？',unit:'tf',answer:162.96,d:1,hints:['c = 31.8 cm 時下層剛好降伏。c 更小，應變更大，也降伏。'],why:'38.8 × 4200 = 162,960 kgf = 163.0 tf'},
  {ask:'受壓區深度 a 是多少？',unit:'cm',answer:23.045,d:2,hints:['Cc = 265 − 153.7 + 163.0 = 274.2 tf。','274,234 ÷ (0.85 × 280 × 50)。'],why:'274,234 ÷ 11,900 = 23.04 cm'},
  {ask:'下層鋼筋的應變 ε<sub>t</sub> 是多少？',unit:'×10⁻³',answer:2.8646,d:2,hints:['c = 23.04 ÷ 0.85 = 27.11 cm。','0.003 × (53 − 27.11) ÷ 27.11。'],why:'0.00286，在 0.002 和 0.005 之間'},
  {ask:'強度折減係數 φ 是多少？',unit:'',answer:.722,d:3,hints:['0.65 + 0.25 × (0.00286 − 0.002) ÷ 0.003。'],why:'0.722'},
  {ask:'彎矩計算強度 M<sub>n</sub> 是多少？',unit:'tf·m',answer:123.51,d:1,hints:['對斷面中心取力矩。混凝土力臂 = 30 − 23.04/2 = 18.48 cm。','兩層鋼筋的力臂都是 30 − 7 = 23 cm。'],why:'274.2 × 0.1848 + 153.7 × 0.23 + 163.0 × 0.23 = 123.5 tf·m'}]},
practice:[
 {name:'只受軸力',make(r){const fc=r.pick([210,280,350,420]),fy=4200,b=r.step(40,70,5),h=b+r.step(0,20,5),[nm,A,db]=r.pick([['D25',5.07,2.54],['D29',6.47,2.87],['D32',8.14,3.22]]),n=Math.max(8,2*Math.ceil(b*h*r.step(.012,.03,.002)/A/2)),Ast=n*A,p=po({b,h,fc,fy,Ast}),s=Math.min(16*db,48*.953,b);return{
  data:{b,h,fc,fy,Ast,db,dt:.953},prompt:`箍筋柱 <b>${b} × ${h} cm</b>，配 <b>${n} 支 ${nm}</b>（A<sub>st</sub> = <b>${num(Ast)} cm²</b>，直徑 ${num(db)} cm），箍筋 D10（直徑 0.953 cm）。f′<sub>c</sub> = <b>${fc}</b>、f<sub>y</sub> = <b>4200 kgf/cm²</b>。求鋼筋比、設計軸壓強度上限 φP<sub>n,max</sub>、箍筋最大間距。`,fig:{h:176,aria:'柱斷面',draw:W=>{const k=110/h,w=b*k,H=110,x=W/2-w/2,y=26,m=n/2,ns=Math.max(2,Math.ceil((n-4)/4)+2);const t=Math.round((n-2*ns)/2);return P.box(x,y,w,H,{f:'pale',w:2.5})+P.box(x+8,y+8,w-16,H-16,{f:'none',s:'add',w:2.5})+Array.from({length:ns},(_,i)=>P.dot(x+15+(w-30)*i/(ns-1),y+15,4.2,'sub')+P.dot(x+15+(w-30)*i/(ns-1),y+H-15,4.2,'sub')).join('')+Array.from({length:t},(_,i)=>P.dot(x+15,y+15+(H-30)*(i+1)/(t+1),4.2,'sub')+P.dot(x+w-15,y+15+(H-30)*(i+1)/(t+1),4.2,'sub')).join('')+P.dim(x-12,y,x-12,y+H,`${h}`,{off:-1})+T(W/2,y-9,`${b} cm`,{c:'mut',z:12})+T(W/2,y+H+22,`${n}-${nm}`,{c:'sub',b:1,z:12.5})}},
  fields:[{label:'鋼筋比',unit:'%',answer:Ast/b/h*100,d:2},{label:'φP<sub>n,max</sub>',unit:'tf',answer:.52*p,d:0,traps:[{v:.65*p,say:'箍筋柱還要乘 0.80。'},{v:.8*p,say:'還要乘 φ = 0.65。'}]},{label:'箍筋最大間距',unit:'cm',answer:s,d:1,traps:[16*db,48*.953,b].filter(v=>Math.abs(v-s)>.02*s).map(v=>({v,say:'三個條件要取最小的。'}))}],
  solution:[`鋼筋比 = ${num(Ast)} ÷ (${b} × ${h}) = <b>${num(Ast/b/h*100)}%</b>，在 1%～8% 之間`,`P<sub>o</sub> = 0.85 × ${fc} × (${b*h} − ${num(Ast)}) + 4200 × ${num(Ast)} = ${num(p,0)} tf`,`φP<sub>n,max</sub> = 0.65 × 0.80 × ${num(p,0)} = <b>${num(.52*p,0)} tf</b>`,`16 × ${num(db)} = ${num(16*db,1)}、48 × 0.953 = ${num(48*.953,1)}、最小邊 ${b}，取 <b>${num(s,1)} cm</b>`]}}},
 {name:'給中性軸，求軸力和彎矩',make(r){const fc=r.pick([210,280,350]),b=r.step(40,60,5),h=r.step(50,80,5),d1=r.pick([6,7]),d=h-d1,As=r.pick([19.35,25.35,30.42,32.35,38.82]),c=r.step(Math.ceil(.62*d),Math.floor(.88*d),1),q={b,h,d,d1,As,As1:As,fc,fy:4200},o=column(q,c);return{
  data:{...q,c},prompt:`柱 b = <b>${b} cm</b>、h = <b>${h} cm</b>，上下層鋼筋各 <b>${num(As)} cm²</b>，中心離邊緣 <b>${d1} cm</b>。f′<sub>c</sub> = <b>${fc}</b>、f<sub>y</sub> = <b>4200 kgf/cm²</b>。中性軸深度 c = <b>${c} cm</b> 時，求下層鋼筋的拉應力、P<sub>n</sub>、M<sub>n</sub>。`,fig:cfig(q,`上下各 ${num(As)} cm²`,'柱斷面'),
  fields:[{label:'下層鋼筋應力',unit:'kgf/cm²',answer:o.f2,d:0,traps:[{v:4200,say:'c 很大，下層鋼筋沒有降伏。用 6120 (d − c) ÷ c。'}]},{label:'P<sub>n</sub>',unit:'tf',answer:o.Pn,d:0,traps:[{v:o.Cc+o.Cs+o.Ts,say:'下層鋼筋是拉力，要用減的。'},{v:o.Cc+o.Cs-As*4.2,say:'下層鋼筋沒有降伏，應力不是 4200。'}]},{label:'M<sub>n</sub>',unit:'tf·m',answer:o.Mn,d:1,traps:[{v:(o.Cc*(h-o.a)/2+(o.Cs-o.Ts)*(h/2-d1))/100,say:'下層拉力對中心的力矩，跟上層壓力同方向，要相加。'}]}],
  solution:[`上層：6120 × (${c} − ${d1}) ÷ ${c} = ${num(EU*(c-d1)/c,0)}，超過 4200，降伏`,`下層：6120 × (${d} − ${c}) ÷ ${c} = <b>${num(o.f2,0)} kgf/cm²</b>，沒降伏`,`a = ${num(beta(fc))} × ${c} = ${num(o.a)} cm，C<sub>c</sub> = ${num(o.Cc,1)} tf`,`C<sub>s</sub> = ${num(As)} × (4200 − ${num(.85*fc)}) = ${num(o.Cs,1)} tf，T = ${num(o.Ts,1)} tf`,`P<sub>n</sub> = ${num(o.Cc,1)} + ${num(o.Cs,1)} − ${num(o.Ts,1)} = <b>${num(o.Pn,0)} tf</b>`,`M<sub>n</sub> = ${num(o.Cc,1)} × ${num((h-o.a)/200,3)} + (${num(o.Cs,1)} + ${num(o.Ts,1)}) × ${num((h/2-d1)/100)} = <b>${num(o.Mn,1)} tf·m</b>`],solFig:tri({...q,n:5,n1:5},c,'斷面、應變、應力')}}},
 {name:'給軸力，求彎矩（考題型）',make(r){const fc=r.pick([210,280,350]),b=r.step(40,60,5),h=r.step(55,80,5),d1=7,d=h-d1,As=r.pick([19.35,25.35,30.42,32.35,38.82]),B=beta(fc),c0=r.step(23,Math.floor(.57*d),.5),w=.85*fc,Pn=Math.round((w*b*B*c0-As*w)/1000),a=(Pn*1000+As*w)/(w*b),c=a/B,q={b,h,d,d1,As,As1:As,fc,fy:4200},o=column(q,c);return{
  data:{...q,Pn},prompt:`柱 b = <b>${b} cm</b>、h = <b>${h} cm</b>，上下層鋼筋各 <b>${num(As)} cm²</b>，中心離邊緣 <b>7 cm</b>。f′<sub>c</sub> = <b>${fc}</b>、f<sub>y</sub> = <b>4200 kgf/cm²</b>。P<sub>n</sub> = <b>${Pn} tf</b> 時兩層鋼筋都降伏。求 a、φ、M<sub>n</sub>。`,fig:cfig(q,`上下各 ${num(As)} cm²`,'柱斷面'),
  fields:[{label:'a',unit:'cm',answer:a,d:2,traps:[{v:c,say:'這是中性軸深度 c。a = β₁ c。'},{v:(Pn*1000-2*As*4200)/(w*b),say:'上層受壓、下層受拉，兩個力幾乎抵消，不是都受壓。'}].filter(z=>z.v>0)},{label:'φ',unit:'',answer:o.phi,d:3,traps:[{v:.65,say:'下層鋼筋應變超過 0.002 了，要內插。'},{v:.9,say:'應變不到 0.005，不能用 0.9。'}].filter(z=>Math.abs(z.v-o.phi)>.01)},{label:'M<sub>n</sub>',unit:'tf·m',answer:o.Mn,d:1,traps:[{v:o.phi*o.Mn,say:'題目問的是 Mn，還沒乘 φ。'}]}],
  solution:[`C<sub>s</sub> = ${num(As)} × (4200 − ${num(w)}) = ${num(o.Cs,1)} tf，T = ${num(As)} × 4200 = ${num(o.Ts,1)} tf`,`C<sub>c</sub> = ${Pn} − ${num(o.Cs,1)} + ${num(o.Ts,1)} = ${num(o.Cc,1)} tf，a = <b>${num(a)} cm</b>`,`c = ${num(a)} ÷ ${num(B)} = ${num(c)} cm`,`ε<sub>t</sub> = 0.003 × (${d} − ${num(c)}) ÷ ${num(c)} = ${num(o.et,5)}`,o.et>=.005?`大於 0.005，φ = <b>0.9</b>`:`φ = 0.65 + 0.25 × (${num(o.et,5)} − 0.002) ÷ 0.003 = <b>${num(o.phi,3)}</b>`,`M<sub>n</sub> = ${num(o.Cc,1)} × ${num((h-a)/200,3)} + (${num(o.Cs,1)} + ${num(o.Ts,1)}) × ${num((h/2-7)/100)} = <b>${num(o.Mn,1)} tf·m</b>`],solFig:tri({...q,n:5,n1:5},c,'斷面、應變、應力')}}}
]});
}
