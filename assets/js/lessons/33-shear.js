/* 第 33 課：剪力與箍筋。規範：混凝土結構設計規範（112 年版）9.4.3.2、9.6.3、9.7.6.2.2、22.5 */
{
const P=Pic,{num,T,Ln,arrow}=Beam;
// 回傳 Vc（有最少箍筋時的簡化式）、門檻值、箍筋最大間距等；力的單位 tf
const cap=q=>{const u=Math.sqrt(q.fc)*q.b*q.d/1000;return {Vc:.53*u,lo:.265*u,mid:1.06*u,hi:2.12*u}};
const vs=q=>q.Av*q.fy*q.d/q.s/1000;
const smin=q=>q.Av*q.fy/(Math.max(.2*Math.sqrt(q.fc),3.5)*q.b);
const slim=(q,Vs)=>{const m=cap(q).mid;return Math.min(...(Vs<=m?[q.d/2,60]:[q.d/4,30]),smin(q))};
/*
 * 梁的側面：箍筋和斜裂縫。o＝{s:相鄰箍筋的像素距離, crack:true, tb:間距文字, td:有效深度文字}
 */
const side=(W,o)=>{const w=Math.min(W-60,300),x=(W-w)/2+14,y=30,h=84,n=Math.floor((w-16)/o.s);return P.box(x,y,w,h,{f:'pale',w:2.5})+Ln(x,y+h-12,x+w,y+h-12,'sub',4)+Ln(x,y+11,x+w,y+11,'sub',2.5)+Array.from({length:n+1},(_,i)=>Ln(x+8+i*o.s,y+7,x+8+i*o.s,y+h-7,'add',3)).join('')+(o.crack?P.path(`M${x+w/2-36} ${y+h}l14 -16l8 -4l14 -18l10 -8l16 -20l12 -8`,{s:'ink',w:3}):'')+(o.tb?P.dim(x+8+o.s,y+h+12,x+8+2*o.s,y+h+12,o.tb):'')+P.dim(x-12,y,x-12,y+h-12,o.td??'d',{off:-1})};
// 一半梁的剪力圖。o＝{V:支承面剪力, L:半跨 m, d:公尺, w}
const vd=(W,o)=>{const w=Math.min(W-70,280),x=(W-w)/2+20,b=132,k=92/o.V,X=m=>x+w*m/o.L,Y=v=>b-v*k,Vd=o.V-o.w*o.d;return P.poly([[x,b],[x,Y(o.V)],[x+w,b]],{f:'sub',o:.16,s:'sub'})+Ln(x,b,x+w,b,'ink',2)+Ln(X(o.d),Y(Vd),X(o.d),b,'ink',2,'4 3')+P.dot(X(o.d),Y(Vd),5)+T(x-6,Y(o.V)+5,o.tV??num(o.V,1),{c:'sub',b:1,a:'end',z:12})+T(X(o.d)+8,Y(Vd)-6,o.tVd??`${num(Vd,1)} tf`,{b:1,a:'start',z:12.5})+T(X(o.d),b+17,o.td??`d = ${num(o.d)} m`,{b:1,z:12})+T(x+w,b+17,'跨度中央',{c:'mut',z:12,a:'end'})+(o.x?Ln(x,Y(o.v),X(o.x),Y(o.v),'add',2,'5 4')+P.dot(X(o.x),Y(o.v),4.5,'add')+T(X(o.x)+4,Y(o.v)-10,o.tx,{c:'add',b:1,z:12}):'')};
// 斷面與箍筋：n 肢
const legs=(cx,n,y=26)=>{const w=n>2?70:46,h=80,x=cx-w/2,r=(a,b,c='add')=>P.path(`M${a} ${y+7}H${b}V${y+h-7}H${a}Z`,{s:c,w:3});return P.box(x,y,w,h,{f:'pale',w:2.5})+r(x+7,x+w-7)+(n===4?r(x+24,x+w-24):n===3?Ln(cx,y+7,cx,y+h-7,'add',3):'')+(n>2?[0,1,2,3]:[0,1.5,3]).map(i=>P.dot(x+12+(w-24)*i/3,y+h-13,4,'sub')).join('')+P.dot(x+12,y+13,3.5,'sub')+P.dot(x+w-12,y+13,3.5,'sub')};
Lessons.add({
id:'33-shear',no:33,unit:'鋼筋混凝土',title:'剪力與箍筋',goal:'算出梁的剪力強度，並決定箍筋要多密。',mins:75,
see:`
<h3>靠近支承的地方，會斜著裂開</h3>
[[crack]]
<p>支承附近剪力大，混凝土沿著斜方向被拉開，這種破壞<b class="s">沒有預警</b>。<b class="a">箍筋</b>是一圈一圈立著的鋼筋，跨過斜裂縫，把兩邊拉住。</p>
<h3>混凝土和箍筋一起擋</h3>
[[two]]
<div class="f">φ (V<sub>c</sub> + <b class="a">V<sub>s</sub></b>) ≥ V<sub>u</sub>，φ = <b>0.75</b><br>V<sub>c</sub> = 0.53 √f′<sub>c</sub> b<sub>w</sub> d<br><b class="a">V<sub>s</sub></b> = A<sub>v</sub> f<sub>yt</sub> d ÷ s</div>
<p>斜裂縫大約 45°，水平跨過的長度就是 d，所以會切到 <b>d ÷ s</b> 組箍筋。s 是間距，f<sub>yt</sub> 是箍筋的降伏強度。算出來是 kgf，除以 1000 變成 tf。</p>
<h3>A<sub>v</sub> 要看有幾肢</h3>
[[legs]]
<p>裂縫切過一組箍筋時，每一根直的都在出力。直的有幾根，就乘幾。</p>
<h3>設計剪力從離支承面 d 的地方取</h3>
[[critical]]
<p>最靠近支承的斜裂縫，上端大約就在離支承面 d 的位置。更靠近支承的載重，直接壓進支承，不必靠箍筋。條件：支承從下面撐著梁，載重從上面壓，而且這段裡沒有集中載重。</p>
<h3>箍筋間距有上限</h3>
[[space]]
<dl class="parts">
<dt>V<sub>s</sub> ≤ 1.06 √f′<sub>c</sub> b<sub>w</sub> d</dt><dd>不超過 <b>d/2</b>，也不超過 60 cm</dd>
<dt>V<sub>s</sub> 更大時</dt><dd>不超過 <b>d/4</b>，也不超過 30 cm</dd>
<dt>V<sub>s</sub> 上限</dt><dd>2.12 √f′<sub>c</sub> b<sub>w</sub> d。再大就要放大斷面</dd>
<dt>最少箍筋</dt><dd>A<sub>v</sub>/s ≥ 0.2√f′<sub>c</sub> 和 3.5 取大的，乘 b<sub>w</sub>/f<sub>yt</sub></dd></dl>
<p>V<sub>u</sub> 不超過 φ × 0.265 √f′<sub>c</sub> b<sub>w</sub> d 的區段，計算上可以不放箍筋。</p>
<div class="exam"><b>新舊版差很多：</b>V<sub>c</sub> = 0.53 √f′<sub>c</sub> b<sub>w</sub> d 只能用在<b>有配最少箍筋</b>的時候。沒有箍筋時，112 年版要另外乘鋼筋比和尺寸效應的係數（表 22.5.5.1），通常比較小。舊書不分這兩種。<br><b>耐震：</b>耐震構架的梁，靠近柱子的箍筋規定更嚴，另外算。</div>`,
pics:{
 crack:{h:158,cap:'斜裂縫（黑）出現在兩端，藍色箍筋把它縫住。中間是一般的彎曲裂縫。',draw:W=>{const w=Math.min(W-30,360),x=(W-w)/2,y=44,h=62,n=Math.floor((w-12)/19);return P.udl(x,x+w,y-3,16)+P.box(x,y,w,h,{f:'pale',w:2.5})+Array.from({length:n+1},(_,i)=>Ln(x+6+i*(w-12)/n,y+5,x+6+i*(w-12)/n,y+h-5,'add',2.2)).join('')+[1,-1].map(s=>{const a=s>0?x+22:x+w-22;return P.path(`M${a} ${y+h}l${s*16} -18l${s*10} -6l${s*18} -22`,{s:'ink',w:3.5})}).join('')+[-14,8].map(d=>Ln(W/2+d,y+h,W/2+d+2,y+h-24,'ink',2)).join('')+P.pin(x+10,y+h)+P.roller(x+w-10,y+h)+T(x+52,y+h+32,'斜裂縫',{b:1,z:12.5})+T(W/2,y+h+32,'直裂縫',{b:1,z:12.5,c:'mut'})+T(x+w-52,y+h+32,'斜裂縫',{b:1,z:12.5})}},
 two:{h:158,cap:'斜裂縫水平跨過的長度大約是 d，切到幾組箍筋，就有幾組在出力。',draw:W=>side(W,{s:24,crack:true,tb:'s'})},
 legs:{h:160,cap:'藍色直線的數量就是肢數。D10 一根 0.71 cm²，雙肢就是 1.42 cm²。',draw:W=>P.cols(W,3,400).map((c,i)=>legs(c.c,i+2)+T(c.c,130,`${i+2} 肢`,{b:1,c:'add'})+T(c.c,150,`Av = ${i+2} × 一根`,{c:'mut',z:12})).join('')},
 critical:{h:164,cap:'均布載重的剪力圖（左半邊）。黑點是要拿來設計的剪力。',draw:W=>vd(W,{V:32,L:4,d:.54,w:8,tV:'支承',tVd:'用這個 Vu',td:'d'})},
 space:{h:158,cap:'剪力大的兩端排密，中間排疏。',draw:W=>{const w=Math.min(W-24,380),x=(W-w)/2,y=36,h=58,g=[];let p=6;while(p<w/2-3){g.push(p,w-p);p+=p<w*.24?9:21}return P.box(x,y,w,h,{f:'pale',w:2.5})+g.map(q=>Ln(x+q,y+5,x+q,y+h-5,'add',2.6)).join('')+P.dim(x,y+h+14,x+w*.25,y+h+14,'密')+P.dim(x+w*.26,y+h+14,x+w*.74,y+h+14,'疏')+P.dim(x+w*.75,y+h+14,x+w,y+h+14,'密')+T(W/2,y-12,'間距不超過 d/2 或 d/4',{b:1,z:12.5})}}},
demo:{h:158,aria:'改變箍筋間距和肢數，看剪力強度',ctl:[{id:'s',label:'箍筋間距 s',unit:'cm',min:8,max:40,step:1,v:15},{id:'n',label:'肢數（D10）',unit:'肢',min:2,max:4,step:1,v:2}],
 draw:(v,W)=>side(W,{s:v.s*1.6,crack:true,tb:`${v.s}`,td:'54'}),
 read:v=>{const q={b:30,d:54,fc:280,fy:4200,Av:v.n*.71,s:v.s},k=cap(q),V=vs(q),m=slim(q,V);return `<span>φV<sub>n</sub> = <b class="s">${num(.75*(k.Vc+Math.min(V,k.hi)),1)}</b> tf</span><span>箍筋 V<sub>s</sub> = <b class="a">${num(V,1)}</b> tf</span><span>混凝土 V<sub>c</sub> = ${num(k.Vc,1)} tf</span><span>${V>k.hi?'<b class="s">箍筋超過上限，要放大斷面</b>':v.s>m?`<b class="s">間距超過上限 ${num(m,1)} cm</b>`:'間距合規定'}</span><span>b = 30、d = 54 cm、f′<sub>c</sub> = 280</span>`}},
think:[
 {q:'箍筋間距減半，梁的剪力強度會加倍嗎？',opts:['會','不會，只有箍筋那份加倍','不變'],a:1,why:'V<sub>s</sub> 加倍，但 V<sub>c</sub> 不變。拖滑桿看看。'},
 {q:'為什麼間距不能超過 d/2？',opts:['省鋼筋','保證每條斜裂縫至少被箍筋切到','方便施工'],a:1,why:'間距太大，45° 的裂縫可能從兩組箍筋中間穿過，等於沒有箍筋。'}],
guide:{prompt:'梁的淨跨度 <b>8 m</b>，受均布設計載重 w<sub>u</sub> = <b>8 tf/m</b>。b<sub>w</sub> = <b>30 cm</b>、d = <b>54 cm</b>、f′<sub>c</sub> = <b>280</b>、f<sub>yt</sub> = <b>4200 kgf/cm²</b>。用 <b>D10 雙肢</b>箍筋（A<sub>v</sub> = <b>1.42 cm²</b>）。',
 fig:{h:164,aria:'左半邊的剪力圖',draw:W=>vd(W,{V:32,L:4,d:.54,w:8,tV:'?',tVd:'?'})},doneFig:{h:158,aria:'箍筋配置',draw:W=>side(W,{s:22,tb:'14 cm',td:'54'})},
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const v=(cap,o,over)=>M.fig(164,cap,W=>{const w=Math.min(W-70,280),x=(W-w)/2+20;return vd(W,{V:32,L:4,d:.54,w:8,tVd:' ',...o})+over({X:m=>x+w*m/4,Y:q=>132-q*92/32})}),
   b=(cap,o,over)=>M.fig(158,cap,W=>{const w=Math.min(W-60,300),x=(W-w)/2+14;return side(W,{s:26,td:'54',...o})+over(x,w)});
  return [v('剪力圖最左邊，也就是*支承面*的高度。均布載重的一半由這邊扛。',{tV:'?'},q=>Ln(q.X(0),132,q.X(0),q.Y(32),'sub',6)),
   v('臨界斷面離支承 ~d = 0.54 m~，剪力已經*降了一點*。',{tV:'32'},q=>Ln(q.X(.54),132,q.X(.54),q.Y(27.68),'sub',5)+T(q.X(.54)+10,q.Y(27.68)-2,'?',{c:'sub',b:1,a:'start',z:16})),
   b('剪力會讓梁斜著裂開。*混凝土本身*能擋住多少？',{crack:true},(x,w)=>P.box(x,30,w,84,{f:'sub',o:.22,s:'none'})+T(x+w/2,134,P.sb('V','c')+' ?',{c:'sub',b:1})),
   b('不夠的部分，由*穿過斜裂縫的箍筋*拉住。',{crack:true},(x,w)=>Array.from({length:13},(_,i)=>x+8+i*26).filter(p=>p>x+w/2-34&&p<x+w/2+46).map(p=>Ln(p,37,p,107,'sub',5)).join('')),
   b('箍筋*隔多遠放一支*？越密，穿過裂縫的支數越多。',{tb:' '},(x)=>P.dim(x+34,126,x+60,126,'s ?',{c:'sub'}))]})())(Beam,Pic,Mark),
 steps:[
  {ask:'支承面的剪力是多少？',unit:'tf',answer:32,d:1,hints:['8 × 8 ÷ 2。'],why:'32 tf'},
  {ask:'離支承面 d 處的 V<sub>u</sub> 是多少？',unit:'tf',answer:27.68,d:1,hints:['每公尺少 8 tf，走了 0.54 m。'],why:'32 − 8 × 0.54 = 27.7 tf'},
  {ask:'混凝土的 V<sub>c</sub> 是多少？',unit:'tf',answer:14.367,d:1,hints:['0.53 × √280 × 30 × 54，再除以 1000。','√280 = 16.73。'],why:'14,367 kgf = 14.4 tf'},
  {ask:'箍筋要負擔的 V<sub>s</sub> 是多少？',unit:'tf',answer:22.54,d:1,hints:['27.68 ÷ 0.75 − 14.37。'],why:'36.9 − 14.4 = 22.5 tf，小於 1.06√f′<sub>c</sub> b<sub>w</sub> d = 28.7，間距上限是 d/2'},
  {ask:'強度需要的間距 s 是多少？',unit:'cm',answer:14.288,d:1,hints:['s = Av fyt d ÷ Vs。','1.42 × 4200 × 54 ÷ 22,540。'],why:'14.3 cm，小於 d/2 = 27 cm，實際可以用 14 cm'}]},
practice:[
 {name:'檢查剪力強度',make(r){const fc=r.pick([210,280,350]),fy=r.pick([2800,4200]),b=r.step(30,50,5),d=r.step(44,74,2),ok=[['D10',.71],['D13',1.27]].flatMap(([nm,A])=>(b>=40?[2,3,4]:[2]).map(n=>{const q={b,d,fc,fy,Av:n*A};return {nm,A,n,ss:Array.from({length:21},(_,i)=>i+10).filter(s=>{const V=vs({...q,s});return V<=cap(q).hi&&s<=slim(q,V)})}})).filter(o=>o.ss.length),{nm,A,n,ss}=r.pick(ok),Av=n*A,q={b,d,fc,fy,Av,s:r.pick(ss)},k=cap(q),V=vs(q);return{
  data:{b,d,fc,fy,Av,s:q.s},prompt:`梁 b<sub>w</sub> = <b>${b} cm</b>、d = <b>${d} cm</b>，配 <b>${nm}、${n} 肢</b>箍筋（A<sub>v</sub> = <b>${num(Av)} cm²</b>），間距 <b>${q.s} cm</b>。f′<sub>c</sub> = <b>${fc}</b>、f<sub>yt</sub> = <b>${fy} kgf/cm²</b>。求 V<sub>c</sub>、V<sub>s</sub>、設計剪力強度 φV<sub>n</sub>。`,fig:{h:158,aria:'梁的側面與箍筋',draw:W=>side(W,{s:q.s*1.6,tb:`${q.s}`,td:`${d}`})},
  fields:[{label:'V<sub>c</sub>',unit:'tf',answer:k.Vc,d:1},{label:'V<sub>s</sub>',unit:'tf',answer:V,d:1,traps:[{v:V/n,say:`一組箍筋有 ${n} 肢，Av 要全部算。`}]},{label:'φV<sub>n</sub>',unit:'tf',answer:.75*(k.Vc+V),d:1,traps:[{v:k.Vc+V,say:'還要乘 φ = 0.75。'},{v:.9*(k.Vc+V),say:'剪力的 φ 是 0.75，不是 0.9。'}]}],
  solution:[`V<sub>c</sub> = 0.53 × √${fc} × ${b} × ${d} ÷ 1000 = <b>${num(k.Vc,1)} tf</b>`,`V<sub>s</sub> = ${num(Av)} × ${fy} × ${d} ÷ ${q.s} ÷ 1000 = <b>${num(V,1)} tf</b>`,`檢查間距：上限 ${num(slim(q,V),1)} cm，合規定`,`φV<sub>n</sub> = 0.75 × (${num(k.Vc,1)} + ${num(V,1)}) = <b>${num(.75*(k.Vc+V),1)} tf</b>`]}}},
 {name:'決定箍筋間距',make(r){const fc=r.pick([210,280,350]),fy=r.pick([2800,4200]),b=r.step(30,50,5),d=r.step(48,74,2),[nm,A]=r.pick([['D10',.71],['D13',1.27]]),q={b,d,fc,fy,Av:2*A},k=cap(q),Vu=Math.round(.75*k.Vc*r.step(1.5,3.8,.1)*10)/10,V=Vu/.75-k.Vc,s=q.Av*fy*d/V/1000,m=slim(q,V),hi=V>k.mid;return{
  data:{b,d,fc,fy,Av:2*A,Vu},prompt:`梁 b<sub>w</sub> = <b>${b} cm</b>、d = <b>${d} cm</b>，設計剪力 V<sub>u</sub> = <b>${num(Vu,1)} tf</b>。f′<sub>c</sub> = <b>${fc}</b>、f<sub>yt</sub> = <b>${fy} kgf/cm²</b>，用 <b>${nm} 雙肢</b>（A<sub>v</sub> = <b>${num(2*A)} cm²</b>）。求箍筋要負擔的 V<sub>s</sub>、強度需要的間距、規範的間距上限（d/2 或 d/4、最少箍筋量都要看）。`,fig:{h:158,aria:'梁的側面與箍筋',draw:W=>side(W,{s:26,crack:true,tb:'?',td:`${d}`})},
  fields:[{label:'V<sub>s</sub>',unit:'tf',answer:V,d:1,traps:[{v:Vu-k.Vc,say:'Vu 要先除以 0.75。'}]},{label:'強度需要的間距',unit:'cm',answer:s,d:1},{label:'規範間距上限',unit:'cm',answer:m,d:1,traps:[{v:hi?d/2:d/4,say:hi?'Vs 超過 1.06√f′c bw d，要用 d/4。':'Vs 沒超過 1.06√f′c bw d，用 d/2 就好。'},{v:hi?d/4:d/2,say:'還有一條最少箍筋量的限制，更嚴。'}].filter(z=>Math.abs(z.v-m)>.02*m)}],
  solution:[`V<sub>c</sub> = 0.53 × √${fc} × ${b} × ${d} ÷ 1000 = ${num(k.Vc,1)} tf`,`V<sub>s</sub> = ${num(Vu,1)} ÷ 0.75 − ${num(k.Vc,1)} = <b>${num(V,1)} tf</b>`,`s = ${num(2*A)} × ${fy} × ${d} ÷ ${num(V*1000,0)} = <b>${num(s,1)} cm</b>`,`1.06√f′<sub>c</sub> b<sub>w</sub> d = ${num(k.mid,1)} tf，V<sub>s</sub> ${hi?'超過，用 d/4':'沒超過，用 d/2'} = ${num(hi?d/4:d/2,1)}，且不超過 ${hi?30:60} cm`,`最少箍筋：s ≤ ${num(2*A)} × ${fy} ÷ (${num(Math.max(.2*Math.sqrt(fc),3.5))} × ${b}) = ${num(smin(q),1)} cm`,`上限取最小 = <b>${num(m,1)} cm</b>。實際間距要同時不超過 ${num(s,1)} 和 ${num(m,1)} cm`]}}},
 {name:'均布載重的梁',make(r){const fc=r.pick([210,280]),fy=4200,b=r.step(30,45,5),d=r.step(50,70,2),L=r.step(6,10,.5),q={b,d,fc,fy,Av:1.42},k=cap(q),w=Math.round(.75*k.Vc*r.step(1.9,3,.1)/(L/2)*10)/10,V=w*L/2,Vd=V-w*d/100,Vs=Vd/.75-k.Vc,s=1.42*fy*d/Vs/1000,lo=.75*k.lo,x=(V-lo)/w;return{
  data:{fc,fy,b,d,L,w,Av:1.42},prompt:`簡支梁淨跨度 <b>${num(L)} m</b>，均布設計載重 <b>${num(w,1)} tf/m</b>（已含自重）。b<sub>w</sub> = <b>${b} cm</b>、d = <b>${d} cm</b>、f′<sub>c</sub> = <b>${fc}</b>、f<sub>yt</sub> = <b>4200 kgf/cm²</b>，用 D10 雙肢（A<sub>v</sub> = <b>1.42 cm²</b>）。求離支承面 d 處的 V<sub>u</sub>、該處強度需要的間距、離支承面多遠以後可以不放箍筋。`,fig:{h:164,aria:'左半邊的剪力圖',draw:W=>vd(W,{V,L:L/2,d:d/100,w,tV:'?',tVd:'?'})},
  fields:[{label:'d 處的 V<sub>u</sub>',unit:'tf',answer:Vd,d:1,traps:[{v:V,say:'這是支承面的剪力，要再扣掉 d 這段的載重。'}]},{label:'需要的間距',unit:'cm',answer:s,d:1,traps:[{v:1.42*fy*d/(Vd-k.Vc)/1000,say:'Vu 要先除以 0.75。'}].filter(z=>z.v>0)},{label:'不用箍筋的起點',unit:'m',answer:x,d:2,traps:[{v:(V-.75*k.Vc)/w,say:'門檻是 φ × 0.265√f′c bw d，只有 φVc 的一半。'}]}],
  solution:[`支承面 V = ${num(w,1)} × ${num(L)} ÷ 2 = ${num(V,1)} tf`,`d 處 V<sub>u</sub> = ${num(V,1)} − ${num(w,1)} × ${num(d/100)} = <b>${num(Vd,1)} tf</b>`,`V<sub>c</sub> = ${num(k.Vc,1)} tf，V<sub>s</sub> = ${num(Vd,1)} ÷ 0.75 − ${num(k.Vc,1)} = ${num(Vs,1)} tf`,`s = 1.42 × 4200 × ${d} ÷ ${num(Vs*1000,0)} = <b>${num(s,1)} cm</b>（還要檢查間距上限）`,`門檻 = 0.75 × 0.265 × √${fc} × ${b} × ${d} ÷ 1000 = ${num(lo,2)} tf`,`x = (${num(V,1)} − ${num(lo,2)}) ÷ ${num(w,1)} = <b>${num(x)} m</b>`],solFig:{h:164,aria:'左半邊的剪力圖',draw:W=>vd(W,{V,L:L/2,d:d/100,w,x,v:lo,tx:`${num(x)} m`})}}}}
]});
}
