/* 第 32 課：T 形梁 */
{
const P=Pic,{num,T,Ln,arrow}=Beam,{beta,amin,tee,sec,sfig,trio,tfig}=RC;
const tri=(q,aria)=>tfig({...q,...tee(q)},aria);
// 樓板和梁的剖面。o＝{side:true 邊梁, sw,hf,bw:文字}
const slab=(W,o)=>{const w=Math.min(W-24,360),x=(W-w)/2,y=46,t=22,bw=26,h=74,g=(w-3*bw)/2,xs=[0,1,2].map(i=>x+i*(bw+g)),me=o.side?0:1,out=g*.36;
 return P.poly([[x,y],[x+w,y],[x+w,y+t],...[2,1,0].flatMap(i=>[[xs[i]+bw,y+t],[xs[i]+bw,y+h],[xs[i],y+h],[xs[i],y+t]])],{f:'pale',w:2.5})+P.box(o.side?xs[0]:xs[1]-out,y,o.side?bw+out:bw+2*out,t,{f:'add',o:.35,s:'add'})+P.dim(o.side?xs[0]:xs[1]-out,y-12,o.side?xs[0]+bw+out:xs[1]+bw+out,y-12,'',{})+T(o.side?xs[0]:xs[1]+bw/2,y-20,o.bf??'有效寬度 bf',{c:'add',b:1,z:12.5,a:o.side?'start':'middle'})
 +P.dim(xs[1]+bw,y+h-14,xs[2],y+h-14,o.sw??'sw',{})+T(xs[1]+bw/2,y+h+18,o.bw??'bw',{b:1,z:12})+T(xs[0]+bw+g*.72,y+t+17,o.hf??'板厚 h',{c:'mut',z:12})+(o.side?T(xs[0]+bw/2,y+h+18,'邊梁',{b:1,z:12,c:'sub'}):'')};
const eff=q=>q.bw+(q.side?Math.min(6*q.hf,q.sw/2,q.ln/12):2*Math.min(8*q.hf,q.sw/2,q.ln/8));
Lessons.add({
id:'32-t-beam',no:32,unit:'鋼筋混凝土',title:'T 形梁',goal:'把樓板算進梁的受壓區，算出 T 形梁的彎矩強度。',mins:65,
see:`
<h3>樓板和梁一起澆，就一起受壓</h3>
[[slab]]
<p>樓板和梁是同一塊混凝土。梁往下彎時，旁邊的樓板也跟著受壓，斷面就像一個 <b>T</b>。上面叫<b class="a">翼板</b>，下面叫<b>腹板</b>（寬 b<sub>w</sub>）。</p>
<h3>離梁太遠的樓板幫不上忙</h3>
[[be]]
<p>所以只能算一段<b class="a">有效寬度 b<sub>f</sub></b>。每一側伸出去的長度，取三個值中<b>最小</b>的：</p>
<dl class="parts">
<dt>中間的梁</dt><dd>8 倍板厚、s<sub>w</sub>/2、淨跨度/8。兩側都加</dd>
<dt>邊梁</dt><dd>6 倍板厚、s<sub>w</sub>/2、淨跨度/12。只加一側</dd></dl>
<p>s<sub>w</sub> 是兩根梁之間的<b>淨距離</b>。</p>
<h3>先看受壓區有沒有超過翼板</h3>
[[where]]
<p>先當作寬 b<sub>f</sub> 的矩形梁算 a。<b class="a">a 不超過翼板厚 h<sub>f</sub></b>，算完就結束，跟第 30 課一樣。超過了才要拆開。</p>
<h3>超過了，就拆成兩塊</h3>
[[parts]]
<div class="f"><b class="s">C<sub>f</sub></b> = 0.85 f′<sub>c</sub> (b<sub>f</sub> − b<sub>w</sub>) h<sub>f</sub><br>a = (A<sub>s</sub> f<sub>y</sub> − <b class="s">C<sub>f</sub></b>) ÷ (0.85 f′<sub>c</sub> b<sub>w</sub>)<br>M<sub>n</sub> = <b class="s">C<sub>f</sub></b> (d − h<sub>f</sub>/2) ＋ <b class="a">C<sub>w</sub></b> (d − a/2)</div>
<h3>靠近柱子的地方，又變回矩形梁</h3>
[[neg]]
<p>連續梁在支承處往上彎，樓板那一面<b class="s">受拉</b>，幫不上忙。受壓的是下面的腹板，所以用寬 b<sub>w</sub> 的矩形梁算。</p>
<div class="exam"><b>規範出處：</b>有效寬度是混凝土結構設計規範（112 年版）表 6.3.2.1。舊版的書寫「總寬不超過跨度的 1/4」，新版改成每側 1/8，結果差不多。<br><b>最少鋼筋量：</b>正彎矩區用腹板寬 b<sub>w</sub> 算，不是 b<sub>f</sub>。</div>`,
pics:{
 slab:{h:150,cap:'藍色是跟著中間那根梁一起受壓的樓板。',draw:W=>slab(W,{})},
 be:{h:188,cap:'藍色的高度是樓板受的壓力，越靠近梁越大。用一段均勻的有效寬度代替。',draw:W=>{const w=Math.min(W-40,300),x=(W-w)/2,c=W/2,y=104,f=p=>y-14-50*Math.exp(-(((p-c)/(w*.24))**2));return P.area(f,x,x+w,y,'add',.2)+P.box(c-w*.27,y-60,w*.54,60,{f:'none',s:'sub',w:2.5,dash:'6 4'})+Ln(x,y,x+w,y,'ink',3)+P.box(c-13,y,26,40,{f:'pale',w:2.5})+T(c,y-70,'換成一樣大的長方形',{c:'sub',b:1,z:12.5})+P.dim(c-w*.27,y+52,c+w*.27,y+52,'有效寬度 bf',{c:'sub'})+T(x+2,y+18,'樓板',{c:'mut',z:12,a:'start'})}},
 where:{h:178,cap:'左：受壓區都在翼板裡，當矩形算。右：伸進腹板，要拆開。',draw:W=>P.cols(W,2,400).map((c,i)=>sec(c.c,{b:26,bf:72,hf:12,d:54,h:60,a:i?21:8,n:3,y:20,mw:116,dims:false})+T(c.c,158,i?'a 大於 hf':'a 不超過 hf',{b:1,c:i?'sub':'add'})+T(c.c,176,i?'拆成兩塊':'當矩形算',{c:'mut',z:12})).join('')},
 parts:{h:178,cap:'T 形的受壓區 = 兩側伸出去的翼板，加上中間一條腹板。',draw:W=>P.cols(W,3,440).map((c,i)=>{const y=34,k=1.12,bf=72*k,bw=26*k,t=14*k,a=26*k,x=c.c-bf/2,xw=c.c-bw/2;return (i===0?P.poly([[x,y],[x+bf,y],[x+bf,y+t],[xw+bw,y+t],[xw+bw,y+a],[xw,y+a],[xw,y+t],[x,y+t]],{f:'ink',o:.15}):i===1?P.box(x,y,(bf-bw)/2,t,{f:'sub',o:.3,s:'sub'})+P.box(xw+bw,y,(bf-bw)/2,t,{f:'sub',o:.3,s:'sub'})+P.box(xw,y,bw,a,{f:'none',s:'line',w:1.2}):P.box(xw,y,bw,a,{f:'add',o:.3,s:'add'}))+Ln(xw,y+a,xw,y+76,'line',1.5)+Ln(xw+bw,y+a,xw+bw,y+76,'line',1.5)+Ln(xw,y+76,xw+bw,y+76,'line',1.5)+P.dot(c.c-7,y+68,4,'sub')+P.dot(c.c+7,y+68,4,'sub')+(i?T(c.x,y+44,i===1?'=':'+',{b:1,z:20}):'')+T(c.c,y+100,['整個受壓區','翼板 Cf','腹板 Cw'][i],{b:1,z:13,c:['ink','sub','add'][i]})+T(c.c,y+120,['','力臂 d − hf/2','力臂 d − a/2'][i],{c:'mut',z:12})}).join('')},
 neg:{h:190,cap:'連續梁：跨度中間上面受壓，用 T 形。柱子旁邊下面受壓，用矩形。',draw:W=>{const w=Math.min(W-20,360),x=(W-w)/2,y=40,X=t=>x+w*t;return P.box(x,y,w,30,{f:'pale',w:2.5})+Ln(x,y+8,x+w,y+8,'ink',1.2)+[.08,.92].map(t=>P.box(X(t)-9,y+30,18,24,{f:'pale',w:2.5})).join('')+P.box(X(.32),y,w*.36,8,{f:'add',o:.6,s:'add'})+[.03,.79].map(t=>P.box(X(t),y+20,w*.18,10,{f:'add',o:.6,s:'add'})).join('')+T(X(.5),y-10,'上面受壓',{c:'add',b:1,z:12.5})+T(X(.5),y+48,'T 形',{b:1})+T(X(.12)+34,y+48,'矩形',{b:1})+T(X(.88)-34,y+48,'矩形',{b:1})
  +sec(X(.5),{b:26,bf:72,hf:12,d:54,h:60,a:8,n:1,y:y+62,ky:.95,kx:.95,dims:false})+[.16,.84].map(t=>sec(X(t),{b:26,bf:72,hf:12,d:54,h:60,n:0,y:y+62,ky:.95,kx:.95,dims:false})+P.box(X(t)-26*.95/2,y+62+42*.95,26*.95,18*.95,{f:'add',o:.5,s:'add'})).join('')}}},
demo:{h:182,aria:'改變鋼筋量和翼板厚，看受壓區在哪裡',ctl:[{id:'As',label:'鋼筋量 As',unit:'cm²',min:20,max:90,step:1,v:65},{id:'hf',label:'翼板厚 hf',unit:'cm',min:8,max:16,step:1,v:10}],
 draw:(v,W)=>{const q={b:40,bf:100,hf:v.hf,d:60,As:v.As,fc:280,fy:4200};return trio(W,{...q,...tee(q),n:Math.max(3,Math.round(v.As/6.5))})},
 read:v=>{const q=tee({b:40,bf:100,hf:v.hf,d:60,As:v.As,fc:280,fy:4200});return `<span>φM<sub>n</sub> = <b class="s">${num(q.phi*q.Mn,1)}</b> tf·m</span><span>a = <b class="a">${num(q.a,1)}</b> cm</span><span>${q.inF?'受壓區都在翼板裡，當矩形算':'受壓區伸進腹板，拆成兩塊算'}</span><span>${q.et<.005?'<b class="s">應變不到 0.005，不合規範</b>':'應變夠大，符合規範'}</span><span>b<sub>w</sub> = 40、b<sub>f</sub> = 100、d = 60 cm</span>`}},
think:[
 {q:'一般樓房的梁，樓板很寬。跨度中間的 a 通常落在哪裡？',opts:['翼板裡','腹板裡','剛好在交界'],a:0,why:'翼板很寬，只要壓淺淺一層就夠平衡拉力。所以多半當矩形算就好。'},
 {q:'同樣的鋼筋量，T 形梁比同寬腹板的矩形梁，彎矩強度如何？',opts:['大一點','大一倍以上','一樣'],a:0,why:'拉力一樣，只是 a 變小、力臂變長。差距沒有想像中大，但可以放更多鋼筋。'}],
guide:{prompt:'T 形梁 b<sub>f</sub> = <b>100 cm</b>、h<sub>f</sub> = <b>10 cm</b>、b<sub>w</sub> = <b>40 cm</b>、d = <b>60 cm</b>，配 <b>10 支 D29</b>（A<sub>s</sub> = <b>64.7 cm²</b>）。f′<sub>c</sub> = <b>280</b>、f<sub>y</sub> = <b>4200 kgf/cm²</b>。',
 fig:sfig({b:40,bf:100,hf:10,d:60,n:10,mw:150,As:'10-D29'},'T 形梁斷面'),doneFig:tri({b:40,bf:100,hf:10,d:60,n:10,As:64.7,fc:280,fy:4200},'斷面、應變、應力'),
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const o={b:40,bf:100,hf:10,d:60,h:66,a:13.54,c:15.93,et:.0083};
  return [M.rc({...o,a:11.42},'a','a ?','先假設寬度就是翼板的 100 cm，算出*受壓深度*，看有沒有超過翼板厚 10 cm。'),
   M.rc(o,'Cf','Cf ?','翼板*突出去的兩側*，整塊都受壓。面積是 (100 − 40) × 10。'),M.rc(o,'a','a ?','扣掉兩側以後，剩下的壓力由中間 40 cm 寬負責，要壓到*多深*？'),
   M.rc(o,'et','εt ?','*下層鋼筋*被拉長的比例，用來決定 φ。'),M.rc(o,'Mn','力臂','兩塊 ~壓力~ 各自乘上到鋼筋的*距離*，再相加。'),M.phi()]})())(Beam,Pic,Mark),
 steps:[
  {ask:'先當作寬 100 cm 的矩形梁，a 是多少？',unit:'cm',answer:11.418,d:2,hints:['T = 64.7 × 4200 = 271,740 kgf。','除以 0.85 × 280 × 100。'],why:'11.42 cm，超過翼板厚 10 cm，要拆成兩塊'},
  {ask:'翼板兩側的壓力 C<sub>f</sub> 是多少？',unit:'tf',answer:142.8,d:1,hints:['0.85 × 280 × (100 − 40) × 10。'],why:'142,800 kgf = 142.8 tf'},
  {ask:'真正的 a 是多少？',unit:'cm',answer:13.544,d:2,hints:['腹板要負擔 271.74 − 142.8 = 128.94 tf。','除以 0.85 × 280 × 40。'],why:'128,940 ÷ 9520 = 13.54 cm'},
  {ask:'鋼筋應變 ε<sub>t</sub> 是多少？',unit:'×10⁻³',answer:8.296,d:2,hints:['c = 13.54 ÷ 0.85 = 15.93 cm。','0.003 × (60 − 15.93) ÷ 15.93。'],why:'0.0083，大於 0.005，φ = 0.9'},
  {ask:'標稱彎矩 M<sub>n</sub> 是多少？',unit:'tf·m',answer:147.17,d:1,hints:['翼板：142.8 × (0.6 − 0.05)。','腹板：128.94 × (0.6 − 0.0677)。'],why:'78.5 + 68.6 = 147.2 tf·m'},
  {ask:'設計彎矩強度 φM<sub>n</sub> 是多少？',unit:'tf·m',answer:132.46,d:1,hints:['乘 0.9。'],why:'132.5 tf·m'}]},
practice:[
 {name:'有效寬度',make(r){const side=r.pick([false,false,true]),hf=r.step(12,18,1),bw=r.step(30,45,5),sw=r.step(150,360,10),ln=r.step(480,960,40),bf=eff({side,hf,bw,sw,ln}),d=r.step(50,70,2),n=r.int(4,7),As=n*5.07,fc=280,q=tee({b:bw,bf,hf,d,As,fc,fy:4200}),L=side?[6*hf,sw/2,ln/12]:[8*hf,sw/2,ln/8];return{
  data:{side,hf,bw,sw,ln,d,As,fc,fy:4200},prompt:`${side?'<b>邊梁</b>（只有一側有樓板）':'<b>中間的梁</b>（兩側都有樓板）'}，板厚 <b>${hf} cm</b>、b<sub>w</sub> = <b>${bw} cm</b>、梁的淨間距 s<sub>w</sub> = <b>${sw} cm</b>、淨跨度 <b>${num(ln/100)} m</b>。d = <b>${d} cm</b>，A<sub>s</sub> = <b>${num(As)} cm²</b>，f′<sub>c</sub> = <b>280</b>、f<sub>y</sub> = <b>4200 kgf/cm²</b>。求跨度中間的有效寬度、a、設計彎矩強度。`,fig:{h:150,aria:'樓板與梁的剖面',draw:W=>slab(W,{side,bf:'bf = ?',sw:`${sw}`,hf:`厚 ${hf}`,bw:`${bw}`})},
  fields:[{label:'b<sub>f</sub>',unit:'cm',answer:bf,d:1,traps:[{v:(bf-bw),say:'還要加上腹板本身的寬度。'},...(side?[{v:bw+2*(bf-bw),say:'邊梁只有一側有樓板。'}]:[{v:bw+(bf-bw)/2,say:'中間的梁兩側都有樓板，要加兩次。'}])]},{label:'a',unit:'cm',answer:q.a,d:2,traps:[{v:As*4200/(.85*fc*bw),say:'受壓的是整個翼板，寬度用 bf。'}]},{label:'φM<sub>n</sub>',unit:'tf·m',answer:q.phi*q.Mn,d:1,traps:[{v:q.Mn,say:'這是標稱強度，還要乘 φ。'}]}],
  solution:[`三個值：${side?6:8} × ${hf} = ${L[0]}、${sw} ÷ 2 = ${num(L[1])}、${num(ln)} ÷ ${side?12:8} = ${num(L[2])}，取最小 ${num(Math.min(...L))} cm`,`b<sub>f</sub> = ${bw} + ${side?'':'2 × '}${num(Math.min(...L))} = <b>${num(bf)} cm</b>`,`a = ${num(As*4200,0)} ÷ (0.85 × 280 × ${num(bf)}) = <b>${num(q.a)} cm</b>，不超過板厚 ${hf} cm`,`c = ${num(q.c)} cm，ε<sub>t</sub> = ${num(q.et,4)}，φ = 0.9`,`φM<sub>n</sub> = 0.9 × ${num(q.T,1)} × ${num((d-q.a/2)/100,3)} = <b>${num(q.phi*q.Mn,1)} tf·m</b>`],solFig:tri({b:bw,bf,hf,d,n,As,fc,fy:4200},'斷面、應變、應力')}}},
 {name:'受壓區伸進腹板',make(r){const fc=r.pick([210,280]),b=r.step(30,45,5),bf=b+r.step(30,50,5),hf=r.step(8,10,1),d=r.step(60,76,2),a0=r.step(hf+3,Math.floor(.3*d),.5),As=Math.round(.85*fc*((bf-b)*hf+b*a0)/4200*10)/10,q=tee({b,bf,hf,d,As,fc,fy:4200});return{
  data:{b,bf,hf,d,As,fc,fy:4200},prompt:`T 形梁 b<sub>f</sub> = <b>${bf} cm</b>、h<sub>f</sub> = <b>${hf} cm</b>、b<sub>w</sub> = <b>${b} cm</b>、d = <b>${d} cm</b>，A<sub>s</sub> = <b>${num(As,1)} cm²</b>。f′<sub>c</sub> = <b>${fc}</b>、f<sub>y</sub> = <b>4200 kgf/cm²</b>。求翼板壓力 C<sub>f</sub>、a、設計彎矩強度。`,fig:sfig({b,bf,hf,d,n:8,mw:140,As:`${num(As,1)} cm²`},'T 形梁斷面'),
  fields:[{label:'C<sub>f</sub>',unit:'tf',answer:q.Cf,d:1,traps:[{v:.85*fc*bf*hf/1000,say:'翼板只算兩側伸出去的部分，bf 要減 bw。'}]},{label:'a',unit:'cm',answer:q.a,d:2,traps:[{v:q.a0,say:'這是當矩形算的 a，已經超過翼板，要拆開重算。'}]},{label:'φM<sub>n</sub>',unit:'tf·m',answer:q.phi*q.Mn,d:1,traps:[{v:q.Mn,say:'這是標稱強度，還要乘 φ。'}]}],
  solution:[`先當矩形：a = ${num(q.a0)} cm，大於 ${hf} cm，要拆開`,`C<sub>f</sub> = 0.85 × ${fc} × (${bf} − ${b}) × ${hf} = <b>${num(q.Cf,1)} tf</b>`,`C<sub>w</sub> = ${num(q.T,1)} − ${num(q.Cf,1)} = ${num(q.Cw,1)} tf`,`a = ${num(q.Cw*1000,0)} ÷ (0.85 × ${fc} × ${b}) = <b>${num(q.a)} cm</b>`,`c = ${num(q.c)} cm，ε<sub>t</sub> = ${num(q.et,4)}，φ = 0.9`,`M<sub>n</sub> = ${num(q.Cf,1)} × ${num((d-hf/2)/100,3)} + ${num(q.Cw,1)} × ${num((d-q.a/2)/100,3)} = ${num(q.Mn,1)} tf·m`,`φM<sub>n</sub> = <b>${num(q.phi*q.Mn,1)} tf·m</b>`],solFig:tri({b,bf,hf,d,n:8,As,fc,fy:4200},'斷面、應變、應力')}}},
 {name:'設計鋼筋量',make(r){const fc=r.pick([210,280]),fy=4200,b=r.step(30,45,5),bf=r.step(120,200,10),hf=r.step(12,16,1),d=r.step(50,70,2),a0=r.step(2,Math.floor(Math.min(hf*.8,.025*b*d*fy/(.85*fc*bf))*10)/10,.1),Mu=Math.round(.9*.85*fc*bf*a0*(d-a0/2)/1e5),R=Mu*1e5/.9,k=.85*fc*bf,a=d-Math.sqrt(d*d-2*R/k),As=k*a/fy,mn=amin(fc,fy,b,d);return{
  data:{b,bf,hf,d,Mu,fc,fy},prompt:`T 形梁 b<sub>f</sub> = <b>${bf} cm</b>、h<sub>f</sub> = <b>${hf} cm</b>、b<sub>w</sub> = <b>${b} cm</b>、d = <b>${d} cm</b>。f′<sub>c</sub> = <b>${fc}</b>、f<sub>y</sub> = <b>4200 kgf/cm²</b>。跨度中間 M<sub>u</sub> = <b>${Mu} tf·m</b>，φ = 0.9。先假設 a 在翼板裡，求 a、需要的鋼筋量、最少鋼筋量。`,fig:sfig({b,bf,hf,d,n:5,mw:170,As:'As = ?'},'T 形梁斷面'),
  fields:[{label:'a',unit:'cm',answer:a,d:2,traps:[{v:d-Math.sqrt(d*d-2*R*.9/k),say:'Mu 要先除以 0.9。'}]},{label:'需要的 A<sub>s</sub>',unit:'cm²',answer:As,d:1},{label:'最少 A<sub>s</sub>',unit:'cm²',answer:mn,d:1,traps:[{v:amin(fc,fy,bf,d),say:'最少鋼筋量用腹板寬 bw 算。'}]}],
  solution:[`M<sub>n</sub> = ${Mu} ÷ 0.9 = ${num(Mu/.9,1)} tf·m`,`0.85 × ${fc} × ${bf} × a × (${d} − a/2) = ${num(R,0)} kgf·cm`,`a = ${d} − √(${d}² − 2 × ${num(R,0)} ÷ ${num(k,0)}) = <b>${num(a)} cm</b>，小於 ${hf} cm，假設正確`,`A<sub>s</sub> = ${num(k,0)} × ${num(a)} ÷ 4200 = <b>${num(As,1)} cm²</b>`,`最少：14 ÷ 4200 × ${b} × ${d} = <b>${num(mn,1)} cm²</b>`]}}}
]});
}
