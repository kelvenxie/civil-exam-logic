/* 第 30 課：鋼筋混凝土梁的彎矩強度。係數依建築物混凝土結構設計規範（112 年版，113 年 1 月 1 日生效） */
{
const P=Pic,{num,T,Ln,arrow}=Beam,sb=P.sb;
// β₁：表 22.2.2.4.3；φ：表 21.2.2（非螺箍筋），fy = 4200 時 εty 取 0.002
const beta=f=>f<=280?.85:f>=560?.65:.85-.05*(f-280)/70,phi=e=>e<=.002?.65:e>=.005?.9:.65+.25*(e-.002)/.003;
const amin=(f,fy,b,d)=>Math.max(.8*Math.sqrt(f)/fy,14/fy)*b*d;
// 分析：b,d 公分；As 平方公分；fc, fy kgf/cm²。回傳 a,c 公分、et、Mn（tf·m）
const calc=q=>{const T0=q.As*q.fy,a=T0/(.85*q.fc*q.b),c=a/beta(q.fc),et=.003*(q.d-c)/c;return {T:T0/1000,a,c,et,Mn:T0*(q.d-a/2)/1e5,phi:phi(et)}};
// 斷面圖：受壓在上，鋼筋在下。o＝{b,d,As:文字, a:受壓區深度}
const sec=(cx,o)=>{const k=o.k??Math.min(118/(o.d+6),84/o.b),w=o.w??o.b*k,h=(o.d+6)*k,y=o.y??34,n=o.n??4;return P.box(cx-w/2,y,w,h,{f:'pale',w:2.5})+(o.a?P.box(cx-w/2,y,w,Math.min(h,o.a*k),{f:'add',o:.35,s:'add'}):'')+Array.from({length:n},(_,i)=>P.dot(cx-w/2+9+(w-18)*i/(n-1),y+o.d*k,4.5,'sub')).join('')+(o.dims===false?'':T(cx,y-9,`${num(o.b)} cm`,{c:'mut',z:12})+P.dim(cx-w/2-11,y,cx-w/2-11,y+o.d*k,`${num(o.d)}`,{off:-1})+(o.As?T(cx,y+h+18,o.As,{c:'sub',b:1,z:12.5}):''))};
const sfig=(o,aria)=>({h:188,aria,draw:W=>sec(W/2+8,o)});
/*
 * 斷面、應變、應力三張並排。o＝{b,d,a,c,et,T}；數字文字放在圖下方
 */
const trio=(W,o)=>{const cs=P.cols(W,3,450),y=36,h=112,k=h/(o.d+6),yd=y+o.d*k,yc=y+o.c*k,mx=Math.max(.003,o.et),e=(cs[1].w-34)/(.003+mx),x0=cs[1].x+12+.003*e,[,u,s]=cs,sx=s.x+10;
 return sec(cs[0].c,{b:o.b,d:o.d,a:o.a,k,w:Math.min(cs[0].w-22,o.b*k),y,dims:false})
 +T(cs[0].c,y-16,'斷面',{b:1,z:13})+T(u.c,y-16,'應變',{b:1,z:13})+T(s.c,y-16,'應力',{b:1,z:13})
 +Ln(x0,y,x0,yd,'mut',1.5)+P.poly([[x0,y],[x0-.003*e,y],[x0,yc]],{f:'add',o:.3,s:'add'})+P.poly([[x0,yc],[x0+o.et*e,yd],[x0,yd]],{f:'sub',o:.3,s:'sub'})+Ln(u.x+4,yc,u.x+u.w-4,yc,'mut',1.2,'4 4')
 +P.box(sx,y,34,Math.max(3,o.a*k),{f:'add',o:.35,s:'add'})+arrow(sx+62,y+o.a*k/2,sx+38,y+o.a*k/2,'add',4)+arrow(sx,yd,sx+42,yd,'sub',4)+Ln(sx,y,sx,yd,'mut',1.5)+T(sx+65,y+o.a*k/2+5,'C',{c:'add',b:1,a:'start'})+T(sx+48,yd+5,'T',{c:'sub',b:1,a:'start'})
 +T(cs[0].c,y+h+22,o.t0??`a = ${num(o.a,1)} cm`,{b:1,z:12,c:'add'})+T(u.c,y+h+22,o.t1??`εt = ${num(o.et,4)}`,{b:1,z:12,c:'sub'})+T(s.c,y+h+22,o.t2??`C = T = ${num(o.T,1)} tf`,{b:1,z:12})};
const tri=(q,aria)=>({h:182,aria,draw:W=>trio(W,{...q,...calc(q)})});
Lessons.add({
id:'30-rc-beam',no:30,unit:'鋼筋混凝土',title:'鋼筋混凝土梁：彎矩強度',goal:'算出一根鋼筋混凝土梁能承受多大的彎矩，並檢查鋼筋量合不合規範。',mins:75,
see:`
<h3>混凝土怕拉，拉力交給鋼筋</h3>
[[crack]]
<p>梁往下彎，<b class="a">上面受壓</b>、<b class="s">下面受拉</b>。混凝土耐壓不耐拉，下面一拉就裂，所以在受拉側放鋼筋。</p>
<h3>壓力 = 拉力，兩個力組成彎矩</h3>
[[couple]]
<p>破壞時，上面的混凝土當作一塊均勻受壓的長方形，深度 a，應力 0.85 f′<sub>c</sub>。水平力要平衡：</p>
<div class="f"><b class="a">0.85 f′<sub>c</sub> × b × a</b> = <b class="s">A<sub>s</sub> × f<sub>y</sub></b><br>M<sub>n</sub> = A<sub>s</sub> f<sub>y</sub> × (d − a/2)</div>
<p>d 是<b>有效深度</b>：從受壓的邊量到鋼筋中心，不是整個梁高。d − a/2 是兩個力的距離。</p>
<h3>檢查鋼筋有沒有拉夠</h3>
[[strain]]
<p>混凝土壓到 <b class="a">0.003</b> 就算破壞。應變是一條直線，用相似三角形算鋼筋的應變：</p>
<div class="f">c = a ÷ β₁　　<b class="s">ε<sub>t</sub></b> = 0.003 × (d − c) ÷ c</div>
<p>c 是中性軸深度。β₁ 在 f′<sub>c</sub> ≤ 280 kgf/cm² 時是 0.85；超過後每增加 70 少 0.05，最低 0.65。</p>
<h3>強度折減因數 φ：鋼筋拉越開，折減越少</h3>
[[phi]]
<p>鋼筋拉得夠開，梁會先有大裂縫和下垂，人來得及跑，所以 φ 可以用 <b>0.9</b>。鋼筋還沒拉開混凝土就碎，會突然垮，φ 只有 0.65。中間用直線內插。</p>
<div class="f">設計彎矩強度 = φ M<sub>n</sub> ≥ M<sub>u</sub></div>
<h3>鋼筋不能太少，也不能太多</h3>
[[limits]]
<dl class="parts">
<dt>最少</dt><dd>0.8√f′<sub>c</sub> ÷ f<sub>y</sub> 和 14 ÷ f<sub>y</sub> 取大的，再乘 b d</dd>
<dt>最多</dt><dd>梁（軸壓力不到 0.1 f′<sub>c</sub> A<sub>g</sub>）要 ε<sub>t</sub> ≥ ε<sub>ty</sub> + 0.003。f<sub>y</sub> = 4200 時就是 <b class="s">0.005</b></dd></dl>
<div class="exam"><b>注意版本：</b>以上係數出自「建築物混凝土結構設計規範」112 年版（113 年 1 月 1 日生效）第 9.3.3、9.6.1、21.2.2、22.2.2 節。舊版的書寫梁的應變下限 <b>0.004</b>，新版已經改掉。單位用 kgf 和 cm，1 tf·m = 100,000 kgf·cm。</div>`,
pics:{
 crack:{h:186,cap:'上：沒有鋼筋，一裂就斷。下：有鋼筋，裂縫被拉住，梁還撐得住。',draw:W=>{const w=Math.min(W-70,320),x=(W-w)/2;return [0,1].map(i=>{const y=24+i*86,m=x+w/2;return P.box(x,y,w,34,{f:'pale',w:2.5})+(i?[-.3,-.16,0,.16,.3].map(s=>Ln(m+w*s,y+34,m+w*s,y+17,'ink',1.8)).join('')+Ln(x+6,y+27,x+w-6,y+27,'sub',4):P.path(`M${m} ${y+34}l-5 -11l8 -9l-4 -10`,{s:'ink',w:3}))+P.pin(x+12,y+34)+P.roller(x+w-12,y+34)+arrow(m,y-20,m,y-2,'ink',4)+T(x+w*.26,y+15,'壓',{c:'add',b:1,z:12})+T(x+w*.26,y+(i?52:30),'拉',{c:'sub',b:1,z:12})}).join('')}},
 couple:{h:196,cap:'上面的壓力 C 和下面的拉力 T 一樣大、方向相反，相隔 d − a/2，就形成抵抗彎矩。',draw:W=>{const x=W/2-104,y=30,h=130,a=34,k=W/2+14;return sec(x+42,{b:30,d:54,a:15.7,k:h/60,y,dims:false})+P.box(k,y,44,a,{f:'add',o:.35,s:'add'})+arrow(k+88,y+a/2,k+48,y+a/2,'add',5)+T(k+22,y-9,"0.85 f′c",{c:'add',b:1,z:12})+Ln(k,y,k,y+117,'mut',1.5)+arrow(k,y+117,k+58,y+117,'sub',5)+T(k+94,y+a/2+5,'C',{c:'add',b:1,a:'start'})+T(k+64,y+122,'T',{c:'sub',b:1,a:'start'})+P.dim(k-10,y,k-10,y+a,'a',{off:-1})+P.dim(k+112,y+a/2,k+112,y+117,'d − a/2',{off:-1})+P.dim(x-4,y,x-4,y+117,'d',{off:-1})+T(x+42,y+h+22,'鋼筋 As',{c:'sub',b:1,z:12.5})}},
 strain:{h:190,cap:'兩個相似三角形。中性軸越高（c 越小），鋼筋的應變越大。',draw:W=>{const x=W/2-20,y=30,h=128,c=40,a=56,e=a*(h-c)/c*.62;return P.poly([[x,y],[x-a,y],[x,y+c]],{f:'add',o:.3,s:'add'})+P.poly([[x,y+c],[x+e,y+h],[x,y+h]],{f:'sub',o:.3,s:'sub'})+Ln(x,y,x,y+h,'ink',2)+Ln(x-a-16,y+c,x+e+16,y+c,'mut',1.3,'5 4')+T(x-a/2,y-9,'0.003',{c:'add',b:1})+T(x+e/2,y+h+20,'εt',{c:'sub',b:1,z:16})+P.dim(x+12,y,x+12,y+c,'c')+P.dim(x-18,y+c,x-18,y+h,'d − c',{off:-1})+T(x+e+18,y+c-7,'中性軸',{c:'mut',z:12,a:'end'})}},
 phi:{h:186,cap:'fy = 4200 時的 φ。鋼筋應變到 0.005 才能用 0.9。這是一般箍筋的情況。',draw:W=>{const w=Math.min(W-80,300),x=(W-w)/2+14,b=142,X=e=>x+w*e/.0075,Y=f=>b-(f-.5)*230;return Ln(x,24,x,b,'ink',2)+Ln(x,b,x+w+6,b,'ink',2)+P.path(`M${x} ${Y(.65)}H${X(.002)}L${X(.005)} ${Y(.9)}H${x+w}`,{s:'add',w:4})+[[.002,.65],[.005,.9]].map(([e,f])=>Ln(X(e),Y(f),X(e),b,'sub',1.3,'4 4')+P.dot(X(e),Y(f),5,'sub')+T(X(e),b+18,num(e,3),{c:'sub',b:1,z:12})).join('')+T(x-7,Y(.65)+4,'0.65',{a:'end',b:1,z:12})+T(x-7,Y(.9)+4,'0.90',{a:'end',b:1,z:12})+T(x+w,b+38,'鋼筋應變 εt',{z:12,b:1,a:'end'})+T(X(.001),Y(.65)-10,'突然壞',{c:'mut',z:12})+T(X(.0063),Y(.9)-10,'有預警',{c:'mut',z:12})}},
 limits:{h:176,cap:'左：太少，一裂鋼筋就斷。中：剛好。右：太多，混凝土先碎。',draw:W=>P.cols(W,3,430).map((c,i)=>{const n=[2,4,8][i],w=56,x=c.c-w/2,y=20;return P.box(x,y,w,92,{f:'pale',w:2.5})+P.box(x,y,w,[7,20,48][i],{f:'add',o:.35,s:'add'})+Array.from({length:n},(_,k)=>P.dot(x+9+(k%4)*12.6*(n===2?3:1),y+(n===8?68:80)+(k>3?12:0),4.3,'sub')).join('')+T(c.c,136,['太少','剛好','太多'][i],{b:1})+T(c.c,158,['突然斷','有預警','突然碎'][i],{c:i===1?'add':'sub',b:1,z:12})}).join('')}},
demo:{h:182,aria:'增加鋼筋量，看受壓區、鋼筋應變和強度怎麼變',ctl:[{id:'As',label:'鋼筋量 As',unit:'cm²',min:5,max:50,step:1,v:20},{id:'fc',label:"混凝土強度 f′c",unit:'kgf/cm²',min:210,max:420,step:70,v:280}],
 draw:(v,W)=>{const q={b:30,d:54,As:v.As,fc:v.fc,fy:4200};return trio(W,{...q,...calc(q)})},
 read:v=>{const q=calc({b:30,d:54,As:v.As,fc:v.fc,fy:4200}),m=amin(v.fc,4200,30,54);return `<span>φM<sub>n</sub> = <b class="s">${num(q.phi*q.Mn,1)}</b> tf·m</span><span>φ = <b class="a">${num(q.phi,3)}</b></span><span>${v.As<m?`<b class="s">少於最小鋼筋量 ${num(m,1)}</b>`:q.et<.005?'<b class="s">鋼筋太多，應變不到 0.005，梁不能這樣用</b>':'符合規範的上下限'}</span><span>b = 30、d = 54 cm、f<sub>y</sub> = 4200</span>`}},
think:[
 {q:'鋼筋量加倍，彎矩強度會加倍嗎？',opts:['剛好加倍','不到加倍','超過加倍'],a:1,why:'拉力加倍，但受壓區 a 也加深，兩個力的距離變短。拖滑桿看看。'},
 {q:'同樣的混凝土量，想增加梁的彎矩強度，哪個方法最有效？',opts:['加寬 b','加深 d','一樣'],a:1,why:'d 直接就是力臂。b 只影響 a，而 a 本來就不大。'}],
guide:{prompt:'梁寬 b = <b>30 cm</b>、有效深度 d = <b>54 cm</b>，配 <b>4 支 D25</b>（A<sub>s</sub> = <b>20.28 cm²</b>）。f′<sub>c</sub> = <b>280</b>、f<sub>y</sub> = <b>4200 kgf/cm²</b>。求設計彎矩強度。',
 fig:sfig({b:30,d:54,As:'4-D25'},'梁斷面'),doneFig:tri({b:30,d:54,As:20.28,fc:280,fy:4200},'斷面、應變、應力'),
 steps:[
  {ask:'鋼筋的拉力 T 是多少？',unit:'tf',answer:85.2,d:1,hints:['As × fy，1 tf = 1000 kgf。'],why:'20.28 × 4200 = 85,176 kgf = 85.2 tf'},
  {ask:'受壓區深度 a 是多少？',unit:'cm',answer:11.93,d:2,hints:['a = T ÷ (0.85 f′c b)。','85176 ÷ (0.85 × 280 × 30)。'],why:'85176 ÷ 7140 = 11.93 cm'},
  {ask:'中性軸深度 c 是多少？',unit:'cm',answer:14.03,d:2,hints:['f′c = 280，β₁ = 0.85。'],why:'11.93 ÷ 0.85 = 14.03 cm'},
  {ask:'鋼筋應變 ε<sub>t</sub> 是多少？',unit:'×10⁻³',answer:8.54,d:2,hints:['0.003 × (54 − 14.03) ÷ 14.03，答案填千分之幾。'],why:'0.00854，大於 0.005，φ = 0.9'},
  {ask:'標稱彎矩 M<sub>n</sub> 是多少？',unit:'tf·m',answer:40.9,d:1,hints:['T × (d − a/2)，d 和 a 換成公尺。','85.2 × (0.54 − 0.0597)。'],why:'85.2 × 0.4803 = 40.9 tf·m'},
  {ask:'設計彎矩強度 φM<sub>n</sub> 是多少？',unit:'tf·m',answer:36.8,d:1,hints:['乘 0.9。'],why:'0.9 × 40.9 = 36.8 tf·m'}]},
practice:[
 {name:'分析一根梁',make(r){const fc=r.pick([210,280,350,420]),fy=4200,b=r.step(25,50,5),d=r.step(44,74,2),n=r.int(3,8),[nm,A]=r.pick([['D22',3.87],['D25',5.07],['D29',6.47]]),cap=.85*fc*b*beta(fc)*d*.36/fy;let m=n;while(m>2&&m*A>cap)m--;while(m*A<1.1*amin(fc,fy,b,d))m++;const As=m*A,q=calc({b,d,As,fc,fy});return{
  data:{b,d,As,fc,fy},prompt:`梁寬 <b>${b} cm</b>、d = <b>${d} cm</b>，配 <b>${m} 支 ${nm}</b>（A<sub>s</sub> = <b>${num(As)} cm²</b>）。f′<sub>c</sub> = <b>${fc}</b>、f<sub>y</sub> = <b>4200 kgf/cm²</b>。求受壓區深度 a、鋼筋應變、設計彎矩強度 φM<sub>n</sub>。`,fig:sfig({b,d,As:`${m}-${nm}`,n:Math.min(m,5)},'梁斷面'),
  fields:[{label:'a',unit:'cm',answer:q.a,d:2,traps:[{v:q.a*.85,say:'混凝土的應力是 0.85 f′c，別忘了 0.85。'},{v:q.c,say:'這是中性軸深度 c。a = β₁ c。'}]},{label:'ε<sub>t</sub>',unit:'×10⁻³',answer:q.et*1000,d:2,traps:[{v:3*(d-q.a)/q.a,say:'應變要用中性軸深度 c，不是 a。'},...(fc>280?[{v:3*(d-q.a/.85)/(q.a/.85),say:`f′c = ${fc}，β₁ 不是 0.85。`}]:[])]},{label:'φM<sub>n</sub>',unit:'tf·m',answer:q.phi*q.Mn,d:1,traps:[{v:q.Mn,say:'這是標稱強度，還要乘 φ。'},{v:.9*As*fy*d/1e5,say:'力臂是 d − a/2，不是 d。'}]}],
  solution:[`T = ${num(As)} × 4200 = ${num(q.T,1)} tf`,`a = ${num(q.T*1000,0)} ÷ (0.85 × ${fc} × ${b}) = <b>${num(q.a)} cm</b>`,`β₁ = ${num(beta(fc),2)}，c = ${num(q.a)} ÷ ${num(beta(fc),2)} = ${num(q.c)} cm`,`ε<sub>t</sub> = 0.003 × (${d} − ${num(q.c)}) ÷ ${num(q.c)} = <b>${num(q.et,5)}</b> ≥ 0.005，φ = 0.9`,`M<sub>n</sub> = ${num(q.T,1)} × (${d} − ${num(q.a/2)}) ÷ 100 = ${num(q.Mn,1)} tf·m`,`φM<sub>n</sub> = <b>${num(q.phi*q.Mn,1)} tf·m</b>`],solFig:tri({b,d,As,fc,fy},'斷面、應變、應力')}}},
 {name:'設計鋼筋量',make(r){const fc=r.pick([210,280]),fy=4200,b=r.step(30,50,5),d=r.step(44,74,2),A0=r.step(.08,.3,.01)*.85*fc*b*d/fy,Mu=Math.round(.9*A0*fy*(d-A0*fy/(1.7*fc*b))/1e5),R=Mu*1e5/.9,k=.85*fc*b,a=d-Math.sqrt(d*d-2*R/k),As=k*a/fy,mn=amin(fc,fy,b,d);return{
  data:{b,d,Mu,fc,fy},prompt:`梁寬 <b>${b} cm</b>、d = <b>${d} cm</b>，f′<sub>c</sub> = <b>${fc}</b>、f<sub>y</sub> = <b>4200 kgf/cm²</b>。需要承受 M<sub>u</sub> = <b>${Mu} tf·m</b>，先假設 φ = 0.9。求受壓區深度 a、需要的鋼筋量、規範最小鋼筋量。`,fig:sfig({b,d,As:'As = ?'},'梁斷面'),
  fields:[{label:'a',unit:'cm',answer:a,d:2},{label:'需要的 A<sub>s</sub>',unit:'cm²',answer:As,d:1,traps:[{v:(d-Math.sqrt(d*d-2*R*.9/k))*k/fy,say:'Mu 要先除以 φ = 0.9，才是 Mn。'}]},{label:'最小 A<sub>s</sub>',unit:'cm²',answer:mn,d:1,traps:[{v:.8*Math.sqrt(fc)/fy*b*d,say:'兩條公式取大的，14 ÷ fy 比較大。'}].filter(z=>Math.abs(z.v-mn)>.02*mn)}],
  solution:[`M<sub>n</sub> = ${Mu} ÷ 0.9 = ${num(Mu/.9,1)} tf·m`,`0.85 × ${fc} × ${b} × a × (${d} − a/2) = ${num(R,0)} kgf·cm`,`解 a 的二次式：a = ${d} − √(${d}² − 2 × ${num(R,0)} ÷ ${num(k,0)}) = <b>${num(a)} cm</b>`,`A<sub>s</sub> = ${num(k,0)} × ${num(a)} ÷ 4200 = <b>${num(As,1)} cm²</b>`,`c = ${num(a/.85,1)} cm，ε<sub>t</sub> = ${num(.003*(d-a/.85)/(a/.85),4)} ≥ 0.005，φ = 0.9 正確`,`最小：14 ÷ 4200 × ${b} × ${d} = <b>${num(mn,1)} cm²</b>${As<mn?'，需要的比最小還少，用最小值':'，需要的比較多，用需要的'}`]}}},
 {name:'鋼筋太多時的 φ',make(r){const fc=r.pick([210,280,350]),fy=4200,b=r.step(25,45,5),d=r.step(44,70,2),et=r.step(.0024,.0046,.0001),As=Math.round(.85*fc*b*beta(fc)*d*.003/(.003+et)/fy*10)/10,q=calc({b,d,As,fc,fy});return{
  data:{b,d,As,fc,fy},prompt:`既有的梁寬 <b>${b} cm</b>、d = <b>${d} cm</b>，檢查發現配了 A<sub>s</sub> = <b>${num(As,1)} cm²</b>。f′<sub>c</sub> = <b>${fc}</b>、f<sub>y</sub> = <b>4200 kgf/cm²</b>（ε<sub>ty</sub> 取 0.002）。求鋼筋應變、φ、φM<sub>n</sub>。`,fig:sfig({b,d,As:`${num(As,1)} cm²`,n:5},'鋼筋很多的梁斷面'),
  fields:[{label:'ε<sub>t</sub>',unit:'×10⁻³',answer:q.et*1000,d:2,traps:[{v:3*(d-q.a)/q.a,say:'應變要用中性軸深度 c = a ÷ β₁，不是 a。'}]},{label:'φ',unit:'',answer:q.phi,d:3,traps:[{v:.9,say:'應變不到 0.005，不能用 0.9。'},{v:.65,say:'應變超過 0.002 了，在 0.65 和 0.9 之間內插。'}]},{label:'φM<sub>n</sub>',unit:'tf·m',answer:q.phi*q.Mn,d:1,traps:[{v:.9*q.Mn,say:'φ 不是 0.9，要內插。'}]}],
  solution:[`a = ${num(As*fy,0)} ÷ (0.85 × ${fc} × ${b}) = ${num(q.a)} cm，c = ${num(q.a)} ÷ ${num(beta(fc),2)} = ${num(q.c)} cm`,`ε<sub>t</sub> = 0.003 × (${d} − ${num(q.c)}) ÷ ${num(q.c)} = <b>${num(q.et,5)}</b>`,`在 0.002 和 0.005 之間：φ = 0.65 + 0.25 × (${num(q.et,5)} − 0.002) ÷ 0.003 = <b>${num(q.phi,3)}</b>`,`M<sub>n</sub> = ${num(q.Mn,1)} tf·m，φM<sub>n</sub> = <b>${num(q.phi*q.Mn,1)} tf·m</b>`,`新設計的梁要求 ε<sub>t</sub> ≥ 0.005，這根<b>不符合現行規範</b>。柱才會常常落在這個範圍`],solFig:tri({b,d,As,fc,fy},'斷面、應變、應力')}}}
]});
}
