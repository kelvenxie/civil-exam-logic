/* 第 48 課：面積、土方、GNSS 與空拍 */
{
const P=Pic,{num,T,Ln,arrow}=Beam,S=Survey,{area,fit,pt,north}=S,f3=v=>v.toFixed(3);
const PS=[[0,20],[30,86],[110,70],[126,8],[56,-10]];
const land=(W,ps,o={})=>{const q=ps.map(fit(W,190,ps,{mx:46,my:36,max:220})),n=q.length,m=[0,1].map(k=>q.reduce((s,p)=>s+p[k],0)/n);return P.poly(q,{f:'add',o:.16,s:'add',w:3})+q.map((p,i)=>{const d=Math.hypot(p[0]-m[0],p[1]-m[1]);return pt(...p,`${i+1}`,(p[0]-m[0])/d,(p[1]-m[1])/d)}).join('')+(o.north===false?'':north(18,44,24))};
// 梯形挖方斷面：b 底寬、d 深、m 邊坡（垂直 1：水平 m），以公尺計
const cutp=(cx,y,b,d,m,k,c='add')=>P.poly([[cx-(b/2+m*d)*k,y],[cx+(b/2+m*d)*k,y],[cx+b/2*k,y+d*k],[cx-b/2*k,y+d*k]],{f:c,o:.22,s:c,w:2.5});
const sec=(W,b,d,m,lab)=>{const k=Math.min((W-110)/(b+2*m*d),76/d,22),cx=W/2-8,y=36,w=b/2+m*d;return Ln(cx-w*k-24,y,cx+w*k+24,y,'ink',2.5)+cutp(cx,y,b,d,m,k)+P.dim(cx-b/2*k,y+d*k+14,cx+b/2*k,y+d*k+14,lab[0])+Ln(cx,y,cx,y+d*k,'sub',2.5,'5 4')+T(cx+7,y+d*k/2+5,lab[1],{b:1,c:'sub',a:'start'})+T(cx+(b/2+m*d/2)*k+10,y+d*k/2+14,lab[2],{b:1,z:12.5,a:'start'})};
// 三個斷面排成一列的土體。hs＝三個斷面的相對高度
const three=(W,t,L)=>{const w=Math.min(W-70,280),x=(W-w)/2,y=120,hs=[52,74,64];return P.poly([[x,y],[x,y-hs[0]],[x+w/2,y-hs[1]],[x+w,y-hs[2]],[x+w,y]],{f:'pale',s:'none',w:0})+P.path(`M${x} ${y-hs[0]}L${x+w/2} ${y-hs[1]}L${x+w} ${y-hs[2]}M${x} ${y}H${x+w}`,{s:'mut',w:2})+hs.map((h,i)=>P.box(x+w*i/2-7,y-h,14,h,{f:i===1?'sub':'add',o:.4,s:i===1?'sub':'add'})+T(x+w*i/2,y-h-9,t[i],{b:1,c:i===1?'sub':'add',z:12.5})).join('')+P.dim(x,y+16,x+w/2,y+16,L)+P.dim(x+w/2,y+16,x+w,y+16,L)};
const sat=(x,y,c='add')=>P.box(x-6,y-6,12,12,{f:c,o:.5,s:c})+P.box(x-22,y-4,13,8,{f:c,o:.25,s:c,w:1.5})+P.box(x+9,y-4,13,8,{f:c,o:.25,s:c,w:1.5});
const rec=(x,y,t,c='ink')=>Ln(x,y,x-9,y+18,'ink',2.5)+Ln(x,y,x+9,y+18,'ink',2.5)+P.path(`M${x-9} ${y}a9 7 0 0 1 18 0z`,{f:c,o:.5,s:c})+(t?T(x,y+36,t,{b:1,z:12.5,c}):'');
Lessons.add({
id:'48-area-gnss',no:48,unit:'工程測量',title:'面積、土方、GNSS 與空拍',goal:'由坐標算面積、由斷面算土方，並把衛星高程換成真正的高程。',mins:70,
see:`
<h3>有坐標就能算面積</h3>
[[land]]
<div class="f">2A = |Σ (E<sub>i</sub> × N<sub>i+1</sub> − E<sub>i+1</sub> × N<sub>i</sub>)|</div>
<p>點要<b>繞著邊界依序</b>排，最後接回第一點。每一對交叉相乘再相減，全部加起來，最後除以 2。1 m² = 0.3025 坪。</p>
<h3>挖溝的斷面是梯形</h3>
[[sec]]
<div class="f">A = d × (b + m d)</div>
<p>b 是底寬，d 是深度。邊坡 <b>1：m</b> 表示往下 1、往外 m，所以上面每一邊多出 m × d。</p>
<h3>平均斷面法：兩端平均，乘上距離</h3>
[[avg]]
<div class="f">V = (A<sub>1</sub> + A<sub>2</sub>) ÷ 2 × L</div>
<p>最常用、最快。兩個斷面差很多時，通常會算得<b>偏多</b>。</p>
<h3>稜柱體法：中間斷面多算 4 倍</h3>
[[prism]]
<div class="f">V = L ÷ 6 × (A<sub>1</sub> + <b class="s">4 A<sub>m</sub></b> + A<sub>2</sub>)</div>
<p>L 是<b>頭到尾的總長</b>。A<sub>m</sub> 是正中間<b>實際量到</b>的面積，不是兩端的平均。比較準，條件是兩個間距相等，斷面平順變化。</p>
<h3>GNSS：用到衛星的距離找出位置</h3>
[[gnss]]
<p>GNSS 是全球導航衛星系統，GPS 是其中一種。要算 E、N、高，加上接收儀的<b>時鐘誤差</b>，一共 4 個未知數，所以至少要 <b>4 顆衛星</b>。</p>
<h3>衛星的高不是海拔高</h3>
[[geoid]]
<div class="f"><b>正高 H = 橢球高 h − 大地起伏 N</b></div>
<dl class="parts">
<dt><b class="a">橢球高 h</b></dt><dd>到橢球面的高度，GNSS 直接給的</dd>
<dt><b class="s">大地起伏 N</b></dt><dd>橢球面到大地水準面的高差，臺灣約 20 公尺上下，由大地起伏模型查</dd>
<dt>正高 H</dt><dd>到平均海水面的高度，水流的方向看這個</dd></dl>
<h3>兩台一起收，共同的誤差相減就不見</h3>
[[diff]]
<p>衛星訊號穿過大氣會變慢。一台放在<b>已知點</b>，一台放在<b>待測點</b>，兩台離得近，穿過的大氣差不多，相減就消掉，叫<b>差分</b>。距離越遠，效果越差。</p>
<h3>空拍：飛越高，一個像素蓋住的地越大</h3>
[[uav]]
<div class="f">地面解析度 GSD = 像元尺寸 × 飛行高度 ÷ 焦距</div>
<p>相鄰照片要<b>重疊</b>才能算出高低，一般前後約 80%、左右約 60% 以上。還要布設地面控制點和檢核點，並先查空域和天氣。</p>
<div class="exam"><b>考試怎麼問：</b>109 年第一題用稜柱體法，還要算體積的誤差。111 年第二題算兩個橫斷面和土方。114 年第二題算正高和協方差。107、109、113 年的申論題考 GNSS 測高程、差分、UAV 規劃。<br><b>協方差：</b>H 是用 N 算出來的，所以 σ<sub>HN</sub> = −σ<sub>N</sub>²（第 44 課）。</div>`,
pics:{
 land:{h:190,cap:'沿著邊界 1、2、3、4、5 依序排，再接回 1。',draw:W=>land(W,PS)},
 sec:{h:150,cap:'深度 d 越深，上面開得越寬。',draw:W=>sec(W,5,3,1,['底寬 b','d','1：m'])},
 avg:{h:158,cap:'把兩端的面積平均，當成整段都一樣大。',draw:W=>{const w=Math.min(W-90,250),x=(W-w)/2,y=116;return P.poly([[x,y],[x,y-46],[x+w,y-86],[x+w,y]],{f:'pale',s:'mut',w:2})+Ln(x,y-66,x+w,y-66,'sub',2.5,'6 4')+P.box(x-7,y-46,14,46,{f:'add',o:.4,s:'add'})+P.box(x+w-7,y-86,14,86,{f:'add',o:.4,s:'add'})+T(x,y-55,'A₁',{b:1,c:'add'})+T(x+w,y-95,'A₂',{b:1,c:'add'})+T(x+w/2,y-76,'平均',{b:1,c:'sub'})+P.dim(x,y+14,x+w,y+14,'L')}},
 prism:{h:160,cap:'中間的斷面（橘）影響最大，所以乘 4。',draw:W=>three(W,['A₁','4 × Am','A₂'],'L/2')},
 gnss:{h:172,cap:'每顆衛星給一個距離。4 個距離解 4 個未知數。',draw:W=>{const x=W/2,y=134,q=[[-112,52],[-44,22],[36,24],[110,58]];return q.map(([a,b],i)=>Ln(x+a,b+8,x,y-6,i===3?'sub':'add',2,'5 4')+sat(x+a,b,i===3?'sub':'add')).join('')+rec(x,y)+T(x+24,y+10,'接收儀',{b:1,z:12.5,a:'start'})}},
 geoid:{h:186,cap:'GNSS 量到的是藍色的 h。扣掉橘色的 N，才是平常說的海拔高。',draw:W=>{const w=Math.min(W-40,300),x=(W-w)/2,p=x+w*.5;return P.path(`M${x} 74Q${x+w*.3} 18 ${p} 40T${x+w} 62`,{s:'ink',w:3})+P.path(`M${x} 112Q${x+w*.3} 98 ${p} 108T${x+w} 106`,{s:'sub',w:2.5,dash:'7 4'})+Ln(x,154,x+w,154,'add',2.5)+pt(p,40,'P',0,-1)+Ln(p-9,40,p-9,154,'add',4)+Ln(p+9,42,p+9,108,'ink',4)+Ln(p+9,108,p+9,154,'sub',4)+T(p-17,100,'h',{b:1,c:'add',a:'end',z:16})+T(p+18,80,'H',{b:1,a:'start',z:16})+T(p+18,136,'N',{b:1,c:'sub',a:'start',z:16})+T(x+w,54,'地面',{b:1,z:12.5,a:'end'})+T(x+w,98,'大地水準面',{b:1,c:'sub',z:12.5,a:'end'})+T(x+w,172,'橢球面',{b:1,c:'add',z:12.5,a:'end'})}},
 diff:{h:178,cap:'兩條訊號穿過差不多的大氣，延遲也差不多。',draw:W=>{const x=W/2;return P.box(x-130,56,260,26,{f:'sub',o:.16,s:'none',w:0})+T(x-124,74,'大氣層',{b:1,c:'sub',z:12.5,a:'start'})+sat(x,20)+Ln(x-4,30,x-52,124,'add',2.5,'5 4')+Ln(x+4,30,x+52,124,'add',2.5,'5 4')+rec(x-52,130,'已知點','ink')+rec(x+52,130,'待測點','add')}},
 uav:{h:180,cap:'飛得高，照得廣，但是看得比較粗。',draw:W=>P.cols(W,2,340).map((c,i)=>{const y=i?24:70,g=148,s=(g-y)*.42;return P.poly([[c.c,y+6],[c.c-s,g],[c.c+s,g]],{f:i?'sub':'add',o:.18,s:i?'sub':'add',w:2})+Ln(c.c-18,y,c.c+18,y,'ink',4)+P.dot(c.c-18,y-4,4)+P.dot(c.c+18,y-4,4)+P.box(c.c-6,y-3,12,9,{f:'ink',o:.7})+Ln(c.c-72,g,c.c+72,g,'ink',2.5)+T(c.c,g+22,i?'飛得高：看得粗':'飛得低：看得細',{b:1,z:12.5})}).join('')}},
demo:{h:150,aria:'改變深度和邊坡，看斷面積',ctl:[{id:'d',label:'深度 d',unit:'m',min:1,max:6,step:.5,v:3},{id:'m',label:'邊坡 1：m',unit:'',min:0,max:2,step:.25,v:1}],
 draw:(v,W)=>sec(W,5,v.d,v.m,['b = 5 m',`${num(v.d)}`,`1：${num(v.m)}`]),
 read:v=>`<span>斷面積 = <b class="a">${num(v.d*(5+v.m*v.d),1)}</b> m²</span><span>上面開口 = <b class="s">${num(5+2*v.m*v.d,1)}</b> m</span><span>每 20 m 長要挖 ${num(20*v.d*(5+v.m*v.d),0)} m³</span>`},
think:[
 {q:'GNSS 測到 P 點橢球高 100 m，當地大地起伏 20 m。海拔高大約是多少？',opts:['80 m','100 m','120 m'],a:0,why:'H = h − N = 100 − 20 = 80 m。'},
 {q:'為什麼 GNSS 至少要 4 顆衛星，不是 3 顆？',opts:['第 4 顆是備用','還要解出接收儀的時鐘誤差','高度要用兩顆算'],a:1,why:'位置有 3 個未知數，加上時鐘誤差，共 4 個。'}],
guide:{prompt:'<b>109 年工程測量第一題。</b>土體每隔 <b>5 m</b> 量一個斷面：A₁ = <b>10 ± 0.1</b>、A₂ = <b>15 ± 0.1</b>、A₃ = <b>13 ± 0.1 m²</b>，互不相關。用稜柱體法求體積和標準誤差。',
 fig:{h:160,aria:'三個斷面的土體',draw:W=>three(W,['10 m²','15 m²','13 m²'],'5 m')},
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const g=W=>{const w=Math.min(W-70,280);return {w,x:(W-w)/2}},half=(q,i,c)=>P.poly([[q.x+q.w*i/2,120],[q.x+q.w*i/2,[68,46][i]],[q.x+q.w*(i+1)/2,[46,56][i]],[q.x+q.w*(i+1)/2,120]],{f:c,o:.35,s:c});
  return [M.fig(160,'三個斷面之間*整塊土*的體積。中間斷面的影響最大，乘 4 倍。',W=>three(W,['A₁ × 1','A₂ × 4','A₃ × 1'],'5 m')+half(g(W),0,'sub')+half(g(W),1,'sub')),
   M.fig(160,'只有*中間斷面*差 0.1 m² 的時候，體積會跟著差多少？',W=>three(W,['A₁','A₂ ± 0.1','A₃'],'5 m')),
   M.flow('三個斷面的誤差各自獨立，*平方相加再開根號*，不能直接相加。',[['A₁、A₃','各 0.167','add'],['A₂','0.667','add'],['合計 ?','平方和開根號','sub']]),
   M.fig(160,'一次只看兩個斷面：*左半段*、~右半段~ 各取平均面積 × 5 m，再相加。',W=>{const q=g(W);return three(W,['10','15','13'],'5 m')+half(q,0,'sub')+half(q,1,'add')})]})())(Beam,Pic,Mark),
 steps:[
  {ask:'稜柱體法的體積是多少？',unit:'m³',answer:138.333333,d:2,hints:['總長 L = 10 m，中間斷面是 A₂。','10 ÷ 6 × (10 + 4 × 15 + 13)。'],why:'10 ÷ 6 × 83 = 138.33 m³',traps:[{v:69.166667,say:'L 是頭到尾的總長 10 m，不是 5 m。'}]},
  {ask:'A<sub>2</sub> 的誤差，讓體積差多少？',unit:'m³',answer:.666667,d:3,hints:['∂V/∂A₂ = 4L ÷ 6 = 6.667 m。','乘上 0.1 m²。'],why:'0.667 m³。A₁、A₃ 各是 L ÷ 6 × 0.1 = 0.167 m³'},
  {ask:'體積的標準誤差是多少？',unit:'m³',answer:.707107,d:2,hints:['√(0.167² + 0.667² + 0.167²)。'],why:'0.71 m³，寫成 138.33 ± 0.71 m³'},
  {ask:'改用平均斷面法，體積是多少？',unit:'m³',answer:132.5,d:1,hints:['5 × (10 + 15) ÷ 2 + 5 × (15 + 13) ÷ 2。'],why:'62.5 + 70 = 132.5 m³，兩種方法差了約 4%'}]},
practice:[
 {name:'坐標法算面積',make(r){const base=r.pick([PS,[[0,0],[-12,80],[70,104],[96,16]],[[0,30],[40,96],[120,74],[104,-6]],[[0,10],[20,74],[78,98],[132,52],[90,-12]]]),O=[r.int(2,9)*100,r.int(2,9)*100],p=base.map(([e,n])=>[+(O[0]+e+r.step(-6,6,.1)).toFixed(1),+(O[1]+n+r.step(-6,6,.1)).toFixed(1)]),A=area(p);return{
  data:{p},prompt:`一塊土地的界址點依序為 (E, N)，單位 m：<br>${p.map((q,i)=>`${i+1}：<b>(${q[0].toFixed(1)}, ${q[1].toFixed(1)})</b>`).join('<br>')}<br>求面積是多少 m²，以及多少坪（1 m² = 0.3025 坪）。`,fig:{h:190,aria:'土地的界址點',draw:W=>land(W,p)},
  fields:[{label:'面積',unit:'m²',answer:A,d:2,tol:Math.max(.1,A*1e-4),traps:[{v:2*A,say:'最後要除以 2。'}]},{label:'坪數',unit:'坪',answer:A*.3025,d:1,tol:Math.max(.1,A*1e-4),traps:[{v:A/.3025,say:'平方公尺換坪是乘 0.3025。'}]}],
  solution:[`可以先把所有點都減去第 1 點，數字會小很多`,...p.map((q,i)=>{const n=p[(i+1)%p.length],u=[q[0]-p[0][0],q[1]-p[0][1]],v=[n[0]-p[0][0],n[1]-p[0][1]];return `${i+1}→${(i+1)%p.length+1}：${num(u[0],1)} × ${num(v[1],1)} − ${num(v[0],1)} × ${num(u[1],1)} = ${num(u[0]*v[1]-v[0]*u[1])}`}),`加總取絕對值 = ${num(2*A)}，除以 2 = <b>${num(A)} m²</b> = <b>${num(A*.3025,1)} 坪</b>`]}}},
 {name:'挖方的土方量',make(r){const b=r.step(3,12,.5),m=r.pick([.5,.75,1,1.25,1.5]),d=[r.step(1.5,5,.1),r.step(1.5,5,.1),r.step(1.5,5,.1)],L=r.pick([10,15,20,25]),A=d.map(v=>v*(b+m*v)),V=L*(A[0]/2+A[1]+A[2]/2),Vp=2*L/6*(A[0]+4*A[1]+A[2]);return{
  data:{b,m,d,L},prompt:`挖路塹，底寬 <b>${num(b)} m</b>，兩側邊坡 <b>1：${num(m)}</b>（垂直：水平），地面水平。每隔 <b>${L} m</b> 一個斷面，深度依序是 <b>${d.map(v=>num(v,1)).join('、')} m</b>。求第 1 個斷面的面積、平均斷面法的總土方、稜柱體法的總土方。`,fig:{h:150,aria:'挖方斷面',draw:W=>sec(W,b,d[0],m,[`${num(b)} m`,`${num(d[0])}`,`1：${num(m)}`])},
  fields:[{label:'斷面 1 的面積',unit:'m²',answer:A[0],d:2,traps:[{v:d[0]*b,say:'還有兩側斜坡的三角形。'},{v:d[0]*(b+2*m*d[0]),say:'兩邊的三角形合起來是 m d²，不是 2 m d²。'}]},{label:'平均斷面法',unit:'m³',answer:V,d:1,traps:[{v:L*(A[0]+A[1]+A[2]),say:'中間斷面算兩次、頭尾各算一次，再除以 2。'}]},{label:'稜柱體法',unit:'m³',answer:Vp,d:1,traps:[{v:Vp/2,say:'L 要用頭到尾的總長。'}]}],
  solution:[`A = d (b + m d)：${d.map((v,i)=>`${num(v,1)} × (${num(b)} + ${num(m)} × ${num(v,1)}) = ${i?'':'<b>'}${num(A[i])}${i?'':'</b>'}`).join('；')} m²`,`平均斷面法 = ${L} × (${num(A[0])} + ${num(A[1])}) ÷ 2 + ${L} × (${num(A[1])} + ${num(A[2])}) ÷ 2 = <b>${num(V,1)} m³</b>`,`稜柱體法 = ${2*L} ÷ 6 × (${num(A[0])} + 4 × ${num(A[1])} + ${num(A[2])}) = <b>${num(Vp,1)} m³</b>`]}}},
 {name:'橢球高換正高（考題型）',make(r){const h=r.step(40,900,.01),N=r.step(17,27,.01),a=r.pick([.02,.03,.04,.05,.06]),b=r.pick([.03,.04,.05,.06,.07,.08]),s=Math.hypot(a,b);return{
  data:{h,N,a,b},prompt:`GNSS 測得 P 點橢球高 <b>${h.toFixed(2)} ± ${a.toFixed(2)} m</b>，當地大地起伏 <b>${N.toFixed(2)} ± ${b.toFixed(2)} m</b>，兩者不相關，忽略垂線偏差。求正高、正高的標準差、正高與大地起伏的協方差、相關係數。`,fig:{h:186,aria:'橢球高、大地起伏與正高',draw:W=>Lessons.get('48-area-gnss').pics.geoid.draw(W)},
  fields:[{label:'正高 H',unit:'m',answer:h-N,d:2,tol:.006,traps:[{v:h+N,say:'正高 = 橢球高 − 大地起伏。'}]},{label:'標準差',unit:'m',answer:s,d:3,tol:.0011,traps:[{v:a+b,say:'不相關，要平方相加再開根號。'},{v:Math.sqrt(Math.abs(a*a-b*b)),say:'相減時，誤差的平方也是相加。'}].filter(z=>Math.abs(z.v-s)>.0025)},{label:'協方差',unit:'m²',answer:-b*b,d:4,tol:.00006,traps:[{v:b*b,say:'N 變大，H 就變小，所以是負的。'}]},{label:'相關係數',unit:'',answer:-b/s,d:3,tol:.006,traps:[{v:b/s,say:'兩者一個變大、一個變小，是負相關。'}]}],
  solution:[`H = ${h.toFixed(2)} − ${N.toFixed(2)} = <b>${(h-N).toFixed(2)} m</b>`,`σ<sub>H</sub> = √(${a}² + ${b}²) = <b>${f3(s)} m</b>`,`H = h − N，只有 N 跟 N 自己相關：σ<sub>HN</sub> = −σ<sub>N</sub>² = −${b}² = <b>${(-b*b).toFixed(4).replace('-','−')} m²</b>`,`ρ = ${(-b*b).toFixed(4).replace('-','−')} ÷ (${f3(s)} × ${b}) = <b>${(-b/s).toFixed(3).replace('-','−')}</b>`]}}}
]});
}
