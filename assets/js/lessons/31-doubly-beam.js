/* 第 31 課：雙筋梁 */
{
const P=Pic,{num,T,Ln,arrow}=Beam,{beta,phi,calc,doubly,sec,sfig,trio,tfig,EU}=RC;
const tri=(q,aria)=>tfig({...q,...doubly(q)},aria);
const max=(fc,b,d)=>{const c=.375*d,a=beta(fc)*c,C=.85*fc*b*a;return {c,a,C,Mn:C*(d-a/2)/1e5}};
Lessons.add({
id:'31-doubly-beam',no:31,unit:'鋼筋混凝土',title:'雙筋梁',goal:'算出上下都有鋼筋的梁能承受多大彎矩，並會判斷上面的鋼筋有沒有降伏。',mins:70,
see:`
<h3>梁高被限制住時，上面也放鋼筋</h3>
[[why]]
<p>下面的鋼筋一直加，受壓區就越來越深，最後混凝土先碎。梁不能加高時，就在<b class="a">受壓側</b>也放鋼筋，幫混凝土分擔壓力，讓受壓區變淺。</p>
<h3>壓力變成兩份：混凝土和上面的鋼筋</h3>
[[split]]
<div class="f"><b class="a">0.85 f′<sub>c</sub> b a</b> ＋ A′<sub>s</sub>(f′<sub>s</sub> − 0.85 f′<sub>c</sub>) = <b class="s">A<sub>s</sub> f<sub>y</sub></b><br>M<sub>n</sub> = <b class="a">C<sub>c</sub></b> (d − a/2) ＋ C<sub>s</sub> (d − d′)</div>
<p>右上角有一撇的是<b>受壓鋼筋</b>：A′<sub>s</sub> 是面積，d′ 是它離上緣多遠，f′<sub>s</sub> 是它的應力。減掉 0.85 f′<sub>c</sub>，是因為鋼筋佔了混凝土的位置。</p>
<h3>上面的鋼筋不一定會降伏</h3>
[[yield]]
<div class="f">ε′<sub>s</sub> = 0.003 × (c − d′) ÷ c<br>f′<sub>s</sub> = 6120 × (c − d′) ÷ c，最多 f<sub>y</sub></div>
<p>6120 = 0.003 × 2,040,000（鋼筋的彈性模數）。它離中性軸近，應變小，<b>一定要檢查</b>。f<sub>y</sub> = 4200 時，c 要大於 <b>3.19 d′</b> 才會降伏。</p>
<h3>沒降伏，就解 c 的二次式</h3>
[[quad]]
<p>把 a = β₁ c 和 f′<sub>s</sub> 都用 c 表示，代回平衡式，兩邊乘 c，就是一元二次方程式。取正的那個根。</p>
<h3>設計：先用滿單筋，不夠的再交給上面</h3>
[[design]]
<ol><li>取 c = 0.375 d（ε<sub>t</sub> 剛好 0.005），算出單筋最多能扛的 M<sub>n1</sub></li><li>剩下的 M<sub>u</sub>/0.9 − M<sub>n1</sub> 由上下兩組鋼筋組成力偶，力臂 d − d′</li><li>下面的鋼筋 = 配混凝土的 ＋ 配上層鋼筋的</li></ol>
<div class="exam"><b>要不要扣 0.85 f′<sub>c</sub>？</b>有些課本省略，差不到 1 成。114 年結構設計第一題給的 203 tf，要扣才對得起來，所以這裡一律扣。<br><b>施工：</b>受壓鋼筋要用箍筋圍住，不然會往外挫屈。</div>`,
pics:{
 why:{h:182,cap:'左：下面太多鋼筋，受壓區太深。右：下面一樣多，上面加了鋼筋，受壓區變淺。',draw:W=>P.cols(W,2,360).map((c,i)=>sec(c.c,{b:34,d:54,a:i?17:31,n:8,n1:i?4:0,d1:6,y:22,dims:false})+T(c.c,162,i?'雙筋':'單筋',{b:1})+T(c.c,180,i?'有預警':'突然碎',{b:1,z:12,c:i?'add':'sub'})).join('')},
 split:{h:196,cap:'雙筋梁 = 混凝土配一部分下層鋼筋，加上，上層鋼筋配其餘的下層鋼筋。',draw:W=>P.cols(W,3,430).map((c,i)=>{const y=28,q={b:34,d:54,y,dims:false,ky:112/60,kx:62/34};return sec(c.c,{...q,a:i===2?0:17,n:[8,5,3][i],n1:i===1?0:3,d1:6})+(i?T(c.x,y+62,i===1?'=':'+',{b:1,z:20}):'')+T(c.c,162,['雙筋梁','混凝土','上層鋼筋'][i],{b:1,z:13,c:['ink','add','sub'][i]})+T(c.c,182,['','力臂 d − a/2','力臂 d − d′'][i],{c:'mut',z:12})}).join('')},
 yield:{h:190,cap:'上層鋼筋越靠近中性軸，應變越小。左：夠大，降伏。右：太小，沒降伏。',draw:W=>P.cols(W,2,400).map((c,i)=>{const x=c.c+18,y=26,h=118,yc=[62,30][i],w=54,d=16,v=w*(yc-d)/yc;return P.poly([[x,y],[x-w,y],[x,y+yc]],{f:'add',o:.25,s:'add'})+Ln(x,y,x,y+h,'ink',2)+Ln(x-w-10,y+yc,x+34,y+yc,'mut',1.2,'5 4')+arrow(x,y+d,x-v,y+d,'sub',4)+P.dot(x,y+d,5,'sub')+T(x+10,y+d+5,'d′',{c:'sub',b:1,a:'start',z:12.5})+T(x-w/2,y-8,'0.003',{c:'add',b:1,z:12})+T(x+10,y+yc+16,'中性軸',{c:'mut',z:12,a:'start'})+T(c.c,y+h+20,i?'沒降伏':'降伏',{b:1})+T(c.c,y+h+40,i?'c 小於 3.19 d′':'c 大於 3.19 d′',{c:'mut',z:12})}).join('')},
 quad:{h:192,cap:'c 越大，壓力越大。壓力和拉力相等的地方，就是真正的 c。',draw:W=>{const w=Math.min(W-90,260),x=(W-w)/2+6,b=146,q={b:30,d:54,fc:280,As1:15.21,d1:6},C=c=>(.85*280*30*.85*c+15.21*(Math.min(4200,EU*(c-6)/c)-238))/1000,X=c=>x+w*(c-6)/20,Y=v=>b-v*.6,k=c=>Y(C(c)),r=doubly({...q,As:30.42,fy:4200});return Ln(x,20,x,b,'ink',2)+Ln(x,b,x+w,b,'ink',2)+P.curve(p=>k(6+20*(p-x)/w),x,x+w,'add',4)+Ln(x,Y(r.T),x+w,Y(r.T),'sub',4)+Ln(X(r.c),Y(r.T),X(r.c),b,'mut',1.4,'4 4')+P.dot(X(r.c),Y(r.T),6)+T(x+w-4,Y(r.T)+20,'拉力 T',{c:'sub',b:1,a:'end'})+T(X(17),k(17)-8,'壓力 C',{c:'add',b:1,a:'end'})+T(X(r.c),b+18,'答案',{b:1})+T(x+w,b+38,'中性軸深度 c',{c:'mut',z:12,a:'end'})}},
 design:{h:178,cap:'單筋用到上限，剩下的彎矩由上下兩組鋼筋的力偶補足。',draw:W=>{const w=Math.min(W-30,340),x=(W-w)/2,m=w*.68;return P.box(x,34,m,40,{f:'add',o:.25,s:'add'})+P.box(x+m,34,w-m,40,{f:'sub',o:.25,s:'sub'})+T(x+m/2,59,'單筋上限 Mn1',{b:1,c:'add'})+T(x+m+(w-m)/2,59,'剩下的',{b:1,c:'sub'})+P.dim(x,23,x+w,23,'',{})+T(x+w/2,12,'需要的 Mu ÷ 0.9',{b:1,z:12.5})+arrow(x+m/2,78,x+m/2,104,'add',3)+arrow(x+m+(w-m)/2,78,x+m+(w-m)/2,104,'sub',3)+T(x+m/2,124,'混凝土壓力',{b:1,z:13})+T(x+m/2,144,'c = 0.375 d',{c:'mut',z:12})+T(x+m+(w-m)/2,124,'上層鋼筋',{b:1,z:13})+T(x+m+(w-m)/2,144,'力臂 d − d′',{c:'mut',z:12})}}},
demo:{h:182,aria:'增加上層鋼筋，看受壓區和強度怎麼變',ctl:[{id:'A1',label:'上層鋼筋',unit:'cm²',min:0,max:40,step:1,v:10},{id:'As',label:'下層鋼筋',unit:'cm²',min:20,max:60,step:1,v:40}],
 draw:(v,W)=>{const q={b:30,d:64,d1:6,As:v.As,As1:v.A1,fc:280,fy:4200};return trio(W,{...q,...doubly(q),n:8,n1:v.A1?Math.min(5,Math.max(2,Math.round(v.A1/7))):0})},
 read:v=>{const q=doubly({b:30,d:64,d1:6,As:v.As,As1:v.A1,fc:280,fy:4200});return `<span>φM<sub>n</sub> = <b class="s">${num(q.phi*q.Mn,1)}</b> tf·m</span><span>φ = <b class="a">${num(q.phi,3)}</b></span><span>${v.A1?q.ok?'上層鋼筋降伏':`上層鋼筋沒降伏，應力 ${num(q.fs,0)} kgf/cm²`:'單筋梁'}</span><span>${q.et<.005?'<b class="s">應變不到 0.005，不合規範</b>':'應變夠大，符合規範'}</span><span>b = 30、d = 64、d′ = 6 cm</span>`}},
think:[
 {q:'下層鋼筋不多的梁（應變早就超過 0.005），上面再加鋼筋，強度會大幅增加嗎？',opts:['會，幾乎加倍','不會，只增加一點','會變小'],a:1,why:'拉力 T 沒變，只是力臂稍微變長。把下層鋼筋滑到 25 再加上層鋼筋看看。上層鋼筋的作用是讓你可以放更多下層鋼筋。'},
 {q:'上層鋼筋放得離上緣更遠（d′ 變大），它會怎樣？',opts:['更容易降伏','更不容易降伏','沒差別'],a:1,why:'離中性軸更近，應變更小。'}],
guide:{prompt:'雙筋梁 b = <b>30 cm</b>、d = <b>64 cm</b>、d′ = <b>6 cm</b>。下層 <b>8 支 D25</b>（A<sub>s</sub> = <b>40.56 cm²</b>），上層 <b>2 支 D25</b>（A′<sub>s</sub> = <b>10.14 cm²</b>）。f′<sub>c</sub> = <b>280</b>、f<sub>y</sub> = <b>4200 kgf/cm²</b>。',
 fig:sfig({b:30,d:64,d1:6,n:8,n1:2,As:'下 8-D25、上 2-D25'},'雙筋梁斷面'),doneFig:tri({b:30,d:64,d1:6,n:8,n1:2,As:40.56,As1:10.14,fc:280,fy:4200},'斷面、應變、應力'),
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const o={b:30,d:64,h:70,a:18.23,c:21.45,et:.00595,n1:2,d1:6};
  return [M.rc(o,'Cs','Cs ?','*上層鋼筋*也幫忙受壓。它占掉的混凝土要扣掉。'),M.rc(o,'a','a ?','剩下的壓力由混凝土負責，要壓到*多深*？'),
   M.rc(o,'es','ε′s ?','回頭檢查：*上層鋼筋*真的有被壓到降伏嗎？'),M.rc(o,'et','εt ?','*下層鋼筋*被拉長的比例，用來決定 φ。'),
   M.rc(o,'Mn','力臂','兩個 ~壓力~ 各自乘上到下層鋼筋的*距離*，再相加。'),M.phi()]})())(Beam,Pic,Mark),
 steps:[
  {ask:'先假設上層鋼筋降伏。它提供的壓力 C<sub>s</sub> 是多少？',unit:'tf',answer:40.175,d:1,hints:['A′s × (fy − 0.85 f′c)。','10.14 × (4200 − 238)。'],why:'10.14 × 3962 = 40,175 kgf = 40.2 tf'},
  {ask:'受壓區深度 a 是多少？',unit:'cm',answer:18.232,d:2,hints:['混凝土壓力 = T − Cs = 170.4 − 40.2 = 130.2 tf。','130,177 ÷ (0.85 × 280 × 30)。'],why:'130,177 ÷ 7140 = 18.23 cm'},
  {ask:'上層鋼筋的應變 ε′<sub>s</sub> 是多少？',unit:'×10⁻³',answer:2.161,d:2,hints:['c = 18.23 ÷ 0.85 = 21.45 cm。','0.003 × (21.45 − 6) ÷ 21.45，答案填千分之幾。'],why:'0.00216，大於 4200 ÷ 2,040,000 = 0.00206，假設正確'},
  {ask:'下層鋼筋的應變 ε<sub>t</sub> 是多少？',unit:'×10⁻³',answer:5.951,d:2,hints:['0.003 × (64 − 21.45) ÷ 21.45。'],why:'0.00595，大於 0.005，φ = 0.9'},
  {ask:'標稱彎矩 M<sub>n</sub> 是多少？',unit:'tf·m',answer:94.75,d:1,hints:['混凝土：130.2 × (0.64 − 0.0912)。','上層鋼筋：40.2 × (0.64 − 0.06)。兩個相加。'],why:'71.4 + 23.3 = 94.7 tf·m'},
  {ask:'設計彎矩強度 φM<sub>n</sub> 是多少？',unit:'tf·m',answer:85.27,d:1,hints:['乘 0.9。'],why:'0.9 × 94.7 = 85.3 tf·m'}]},
practice:[
 {name:'上層鋼筋降伏',make(r){const fc=r.pick([280,350]),fy=4200,b=r.step(30,45,5),d=r.step(60,76,2),d1=6,n1=r.pick([2,3]),As1=n1*5.07,c0=r.step(20.5,Math.floor(.365*d*2)/2,.5),As=Math.round((.85*fc*b*beta(fc)*c0+As1*(fy-.85*fc))/fy*10)/10,q=doubly({b,d,d1,As,As1,fc,fy}),s=calc({b,d,As,fc,fy});return{
  data:{b,d,d1,As,As1,fc,fy},prompt:`雙筋梁 b = <b>${b} cm</b>、d = <b>${d} cm</b>、d′ = <b>6 cm</b>。A<sub>s</sub> = <b>${num(As,1)} cm²</b>，A′<sub>s</sub> = <b>${num(As1)} cm²</b>。f′<sub>c</sub> = <b>${fc}</b>、f<sub>y</sub> = <b>4200 kgf/cm²</b>。求 a、上層鋼筋應變、設計彎矩強度。`,fig:sfig({b,d,d1,n:8,n1,As:`下 ${num(As,1)}、上 ${num(As1)} cm²`},'雙筋梁斷面'),
  fields:[{label:'a',unit:'cm',answer:q.a,d:2,traps:[{v:s.a,say:'這是單筋的算法。上層鋼筋也分擔了壓力。'},{v:q.c,say:'這是中性軸深度 c。a = β₁ c。'}]},{label:'ε′<sub>s</sub>',unit:'×10⁻³',answer:q.e1*1000,d:2,traps:[{v:q.et*1000,say:'這是下層鋼筋的應變。上層用 (c − d′) ÷ c。'},{v:3*(q.a-d1)/q.a,say:'應變要用中性軸深度 c，不是 a。'}]},{label:'φM<sub>n</sub>',unit:'tf·m',answer:q.phi*q.Mn,d:1,traps:[{v:q.Mn,say:'這是標稱強度，還要乘 φ。'},{v:.9*q.Cc*(d-q.a/2)/100,say:'漏掉上層鋼筋的力偶了。'}]}],
  solution:[`假設降伏：C<sub>s</sub> = ${num(As1)} × (4200 − ${num(.85*fc)}) = ${num(q.Cs,1)} tf`,`T = ${num(As,1)} × 4200 = ${num(q.T,1)} tf`,`a = (${num(q.T,1)} − ${num(q.Cs,1)}) × 1000 ÷ (0.85 × ${fc} × ${b}) = <b>${num(q.a)} cm</b>`,`c = ${num(q.a)} ÷ ${num(beta(fc))} = ${num(q.c)} cm`,`ε′<sub>s</sub> = 0.003 × (${num(q.c)} − 6) ÷ ${num(q.c)} = <b>${num(q.e1,5)}</b> ≥ 0.00206，降伏`,`ε<sub>t</sub> = ${num(q.et,5)} ≥ 0.005，φ = 0.9`,`M<sub>n</sub> = ${num(q.Cc,1)} × ${num((d-q.a/2)/100,3)} + ${num(q.Cs,1)} × ${num((d-6)/100)} = ${num(q.Mn,1)} tf·m`,`φM<sub>n</sub> = <b>${num(q.phi*q.Mn,1)} tf·m</b>`],solFig:tri({b,d,d1,n:8,n1,As,As1,fc,fy},'斷面、應變、應力')}}},
 {name:'上層鋼筋沒降伏',make(r){const fc=r.pick([210,280,350]),fy=4200,b=r.step(30,45,5),d=r.step(50,70,2),d1=6,n1=r.pick([2,3,4]),As1=n1*5.07,c0=r.step(10.5,16.5,.5),As=Math.round((.85*fc*b*beta(fc)*c0+As1*(EU*(c0-6)/c0-.85*fc))/fy*10)/10,q=doubly({b,d,d1,As,As1,fc,fy}),A=.85*fc*b*beta(fc),m=As1*(EU-.85*fc)-As*fy;return{
  data:{b,d,d1,As,As1,fc,fy},prompt:`雙筋梁 b = <b>${b} cm</b>、d = <b>${d} cm</b>、d′ = <b>6 cm</b>。A<sub>s</sub> = <b>${num(As,1)} cm²</b>，A′<sub>s</sub> = <b>${num(As1)} cm²</b>。f′<sub>c</sub> = <b>${fc}</b>、f<sub>y</sub> = <b>4200 kgf/cm²</b>。假設上層鋼筋降伏會發現不成立。求 c、上層鋼筋應力、設計彎矩強度。`,fig:sfig({b,d,d1,n:5,n1,As:`下 ${num(As,1)}、上 ${num(As1)} cm²`},'雙筋梁斷面'),
  fields:[{label:'c',unit:'cm',answer:q.c,d:2,traps:[{v:(As*fy-As1*(fy-.85*fc))/A,say:'這是假設上層鋼筋降伏的結果。檢查應變就會發現不成立。'},{v:q.a,say:'這是 a。c = a ÷ β₁。'}]},{label:'f′<sub>s</sub>',unit:'kgf/cm²',answer:q.fs,d:0,traps:[{v:4200,say:'它沒有降伏，要用 6120 (c − d′) ÷ c。'}]},{label:'φM<sub>n</sub>',unit:'tf·m',answer:q.phi*q.Mn,d:1,traps:[{v:q.Mn,say:'這是標稱強度，還要乘 φ。'}]}],
  solution:[`平衡：0.85 × ${fc} × ${b} × ${num(beta(fc))} c + ${num(As1)} × [6120 (c − 6) ÷ c − ${num(.85*fc)}] = ${num(As*fy,0)}`,`兩邊乘 c：${num(A,0)} c² ${m<0?'−':'+'} ${num(Math.abs(m),0)} c − ${num(EU*As1*6,0)} = 0`,`c = <b>${num(q.c)} cm</b>，小於 3.19 × 6 = 19.1，確定沒降伏`,`f′<sub>s</sub> = 6120 × (${num(q.c)} − 6) ÷ ${num(q.c)} = <b>${num(q.fs,0)} kgf/cm²</b>`,`a = ${num(q.a)} cm，C<sub>c</sub> = ${num(q.Cc,1)} tf，C<sub>s</sub> = ${num(q.Cs,1)} tf`,`ε<sub>t</sub> = ${num(q.et,5)}，φ = 0.9`,`φM<sub>n</sub> = 0.9 × [${num(q.Cc,1)} × ${num((d-q.a/2)/100,3)} + ${num(q.Cs,1)} × ${num((d-6)/100)}] = <b>${num(q.phi*q.Mn,1)} tf·m</b>`],solFig:tri({b,d,d1,n:5,n1,As,As1,fc,fy},'斷面、應變、應力')}}},
 {name:'設計雙筋梁',make(r){const fc=r.pick([210,280]),fy=4200,b=r.step(30,45,5),d=r.step(54,74,2),d1=6,x=max(fc,b,d),Mu=Math.round(.9*x.Mn*r.step(1.12,1.45,.01)),M2=Mu/.9-x.Mn,F=M2*1e5/(d-d1),As1=F/(fy-.85*fc),As=(x.C+F)/fy;return{
  data:{b,d,d1,Mu,fc,fy},prompt:`梁 b = <b>${b} cm</b>、d = <b>${d} cm</b>，不能再加高。f′<sub>c</sub> = <b>${fc}</b>、f<sub>y</sub> = <b>4200 kgf/cm²</b>，要承受 M<sub>u</sub> = <b>${Mu} tf·m</b>。取 ε<sub>t</sub> = 0.005（c = 0.375 d），d′ = <b>6 cm</b>。求單筋的 φM<sub>n</sub> 上限、上層和下層鋼筋量。`,fig:sfig({b,d,d1,n:8,n1:3,As:'As、A′s = ?'},'雙筋梁斷面'),
  fields:[{label:'單筋 φM<sub>n</sub> 上限',unit:'tf·m',answer:.9*x.Mn,d:1,traps:[{v:x.Mn,say:'還要乘 φ = 0.9。'}]},{label:'上層 A′<sub>s</sub>',unit:'cm²',answer:As1,d:1,traps:[{v:(Mu-.9*x.Mn)*1e5/(d-d1)/(fy-.85*fc),say:'剩下的彎矩也要除以 0.9。'}]},{label:'下層 A<sub>s</sub>',unit:'cm²',answer:As,d:1,traps:[{v:x.C/fy,say:'這只是配混凝土的那一份，還要加上配上層鋼筋的。'}]}],
  solution:[`c = 0.375 × ${d} = ${num(x.c)} cm，a = 0.85 × ${num(x.c)} = ${num(x.a)} cm`,`C<sub>c</sub> = 0.85 × ${fc} × ${b} × ${num(x.a)} = ${num(x.C/1000,1)} tf`,`M<sub>n1</sub> = ${num(x.C/1000,1)} × ${num((d-x.a/2)/100,3)} = ${num(x.Mn,1)}，φM<sub>n1</sub> = <b>${num(.9*x.Mn,1)} tf·m</b>，不到 ${Mu}`,`剩下 ${Mu} ÷ 0.9 − ${num(x.Mn,1)} = ${num(M2,1)} tf·m，力 = ${num(M2,1)} ÷ ${num((d-6)/100)} = ${num(F/1000,1)} tf`,`c 大於 3.19 × 6 = 19.1，上層鋼筋降伏`,`A′<sub>s</sub> = ${num(F,0)} ÷ (4200 − ${num(.85*fc)}) = <b>${num(As1,1)} cm²</b>`,`A<sub>s</sub> = (${num(x.C,0)} + ${num(F,0)}) ÷ 4200 = <b>${num(As,1)} cm²</b>`],solFig:tri({b,d,d1,n:8,n1:3,As,As1,fc,fy},'斷面、應變、應力')}}}
]});
}
