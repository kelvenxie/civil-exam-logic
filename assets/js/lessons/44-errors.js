/* 第 44 課：誤差、傳播與權 */
{
const P=Pic,{num,T,Ln,arrow}=Beam,S=Survey,{sin,cos,dms,wmean,RHO,sweep,pt}=S,f3=v=>v.toFixed(3),sg=v=>`${v<0?'−':'+'}${Math.abs(v).toFixed(3)}`;
const bell=(cx,y,w,h,s)=>x=>y-h*Math.exp(-(((x-cx)/(w*s))**2)/2);
// 點位誤差：沿著測線的誤差 sd、橫向誤差 st（像素）
const cross=(W,az,sd,st,o={})=>{const L=o.L??118,ax=W/2-L*sin(az)/2,ay=(o.y??104)+L*cos(az)/2,x=ax+L*sin(az),y=ay-L*cos(az),u=[sin(az),-cos(az)],n=[cos(az),sin(az)];return Ln(ax,ay,x,y,'ink',2.5)+`<ellipse cx="${x}" cy="${y}" rx="${sd}" ry="${st}" transform="rotate(${az-90} ${x} ${y})" fill="var(--pale)" stroke="var(--mut)" stroke-width="1.5"/>`+Ln(x-u[0]*sd,y-u[1]*sd,x+u[0]*sd,y+u[1]*sd,'add',4.5)+Ln(x-n[0]*st,y-n[1]*st,x+n[0]*st,y+n[1]*st,'sub',4.5)+P.dot(x,y,4)+pt(ax,ay,'A',-1,.3)+T(x+(o.bx??0),y-Math.max(sd,st)-10,'B',{b:1})};
const wbar=(W,items)=>{const w=Math.min(W-150,220),x=(W-w-30)/2+22,m=Math.max(...items.map(i=>i[1]));return items.map(([t,v,s],i)=>P.box(x,16+i*36,w*v/m,24,{f:'add',o:.25,s:'add'})+T(x-8,33+i*36,t,{b:1,a:'end',z:13})+T(x+w*v/m+7,33+i*36,s,{b:1,a:'start',z:13})).join('')};
const pol=(d,az,a,b,sa)=>{const sd=Math.hypot(a,b*d/1000),st=d*1000*sa/RHO;return {sd,st,sE:Math.hypot(sin(az)*sd,cos(az)*st),sN:Math.hypot(cos(az)*sd,sin(az)*st)}};
const SH=[
 {k:'cyl',t:'圓柱形橋墩',f:(a,b)=>Math.PI*a*a*b,n:['半徑 R','高度 H'],lab:['體積','m³'],eq:'π R² H',da:(a,b)=>2*Math.PI*a*b,db:a=>Math.PI*a*a,ea:'2πRH',eb:'πR²',lo:[1.5,6],hi:[4,15]},
 {k:'rec',t:'長方形土地',f:(a,b)=>a*b,n:['長 a','寬 b'],lab:['面積','m²'],eq:'a × b',da:(a,b)=>b,db:a=>a,ea:'b',eb:'a',lo:[30,20],hi:[120,60]},
 {k:'tri',t:'三角形土地（底與高互相垂直量）',f:(a,b)=>a*b/2,n:['底 a','高 b'],lab:['面積','m²'],eq:'a × b ÷ 2',da:(a,b)=>b/2,db:a=>a/2,ea:'b ÷ 2',eb:'a ÷ 2',lo:[30,20],hi:[120,60]}];
const shp=(W,k,n)=>{const x=W/2,y=20;return k==='cyl'?`<ellipse cx="${x}" cy="${y+14}" rx="48" ry="13" fill="var(--bg)" stroke="var(--ink)" stroke-width="2.5"/>`+P.path(`M${x-48} ${y+14}V${y+108}A48 13 0 0 0 ${x+48} ${y+108}V${y+14}A48 13 0 0 1 ${x-48} ${y+14}`,{f:'pale',w:2.5})+Ln(x,y+14,x+48,y+14,'add',3)+T(x+24,y+9,'R',{b:1,c:'add',z:13})+P.dim(x+62,y+14,x+62,y+108,'H'):k==='rec'?P.box(x-80,y,160,96,{w:2.5})+P.dim(x-80,y+110,x+80,y+110,'a')+P.dim(x+92,y,x+92,y+96,'b'):P.poly([[x-80,y+100],[x+80,y+100],[x+20,y]],{f:'pale',w:2.5})+Ln(x+20,y,x+20,y+100,'sub',2.5,'5 4')+P.right(x+20,y+100,1,-1)+T(x+13,y+62,'b',{b:1,c:'sub',a:'end'})+P.dim(x-80,y+114,x+80,y+114,'a')};
Lessons.add({
id:'44-errors',no:44,unit:'工程測量',title:'誤差、傳播與權',goal:'估計測量結果有多準，並把準確度不同的資料合在一起。這是近年最常考的主題。',mins:80,
see:`
<h3>三種誤差，處理方法不一樣</h3>
[[types]]
<dl class="parts">
<dt>錯誤</dt><dd>讀錯、記錯。要重測，不能平均掉</dd>
<dt><b class="s">系統誤差</b></dt><dd>有固定的規律，每次都偏同一邊。找出原因後可以改正</dd>
<dt><b class="a">偶然誤差</b></dt><dd>有大有小、有正有負。只能多測幾次來減少</dd></dl>
<h3>中誤差 σ：說明數字散得多開</h3>
[[bell]]
<p>寫成 100.50 ± 0.03 m，表示重複測量時，大約 <b>68%</b> 會落在 ±0.03 m 裡面。σ 又叫<b>標準差</b>或<b>中誤差</b>。</p>
<h3>多測幾次取平均，誤差除以 √n</h3>
[[mean]]
<div class="f">σ<sub>平均</sub> = σ ÷ √n</div>
<p>想讓誤差減半，要測 <b>4 次</b>。這就是 108 年第一題「同一部儀器怎麼做得更準」的答案。但是<b>系統誤差不會因此變小</b>。</p>
<h3>誤差會傳下去</h3>
[[prop]]
<div class="f">σ<sub>F</sub>² = (<b class="a">∂F/∂x</b> · σ<sub>x</sub>)² + (<b class="s">∂F/∂y</b> · σ<sub>y</sub>)² + …</div>
<p>先問：x 差一點點，結果會差多少？那個倍率就是偏微分（第 2 課的斜率）。長方形的長多 1 cm，面積就多「寬 × 1 cm」。</p>
<h3>互不相關的誤差，用畢氏定理合起來</h3>
[[pyth]]
<div class="f">F = x ± y：σ<sub>F</sub> = √(σ<sub>x</sub>² + σ<sub>y</sub>²)<br>同一個量用兩次要乘 2：正方形 A = a²，σ<sub>A</sub> = 2a σ<sub>a</sub></div>
<p><b>相減時也是相加</b>，誤差不會互相抵銷。同一個邊長量一次用兩次，是「同一個誤差出現兩次」，要直接乘 2。</p>
<h3>全測站：測距誤差在前後，測角誤差在左右</h3>
[[polar]]
<div class="f"><b class="a">前後 σ<sub>S</sub> = √(a² + (b × S)²)</b><br><b class="s">左右 σ<sub>T</sub> = S × σ<sub>α</sub>″ ÷ 206265</b></div>
<p>測距規格寫 ±(3 mm + 10 ppm)：a 是固定的 3 mm；ppm 是百萬分之一，每公里 10 mm。206265 是把「秒」換成弧度。再拆到 E、N 兩個方向：</p>
<div class="f">σ<sub>E</sub>² = (sin α · σ<sub>S</sub>)² + (cos α · σ<sub>T</sub>)²<br>σ<sub>N</sub>² = (cos α · σ<sub>S</sub>)² + (sin α · σ<sub>T</sub>)²</div>
<h3>權：比較準的，說話比較大聲</h3>
[[weight]]
<div class="f">權 p = 1 ÷ σ²，水準測量用 p = 1 ÷ 距離<br>最或是值 = Σ(p x) ÷ Σp</div>
<p>最或是值就是最可能的值。水準路線越長，誤差累積越多，權就越小。</p>
<h3>先驗和後驗：測之前估計，測之後驗證</h3>
[[post]]
<div class="f"><b class="a">先驗</b>：σ<sub>0</sub> ÷ √Σp（σ<sub>0</sub> 用儀器規格）<br><b class="s">後驗</b>：√[Σ(p v²) ÷ (n − 1)] ÷ √Σp</div>
<p>v 是最或是值跟每個觀測值的差，n 是觀測數。後驗比先驗大很多，表示這次測得不如預期，可能有沒發現的錯誤。</p>
<h3>協方差：兩個量會不會一起變</h3>
[[corr]]
<div class="f">H = h − N 時：σ<sub>HN</sub> = −σ<sub>N</sub>²<br>相關係數 ρ = σ<sub>HN</sub> ÷ (σ<sub>H</sub> σ<sub>N</sub>)，在 −1 到 1 之間</div>
<p>H 是用 N 算出來的，N 偏大，H 就偏小，所以是<b>負相關</b>。</p>
<div class="exam"><b>考試怎麼問：</b>107～114 年的 8 份考題，有 6 份考到誤差傳播或加權。114 年考了兩題共 50 分。<br><b>先列式再代數字：</b>寫出函數、偏微分、單位，就算最後算錯也有分數。mm 和 m 不要混用。</div>`,
pics:{
 types:{h:166,cap:'打靶來想像。左：偏同一邊，系統誤差。中：散開，偶然誤差。右：一發飛掉，錯誤。',draw:W=>P.cols(W,3,420).map((c,i)=>{const y=62,p=[[[16,-18],[21,-13],[14,-11],[20,-21],[24,-17]],[[-22,10],[14,-20],[20,16],[-9,-14],[3,24]],[[-3,2],[4,-4],[2,5],[-5,-5],[36,34]]][i];return [40,26,12].map(r=>P.ring(c.c,y,r,{s:'line',w:2})).join('')+p.map((q,j)=>P.dot(c.c+q[0],y+q[1],4.5,i===2&&j===4?'ink':i?'add':'sub')).join('')+T(c.c,130,['系統誤差','偶然誤差','錯誤'][i],{b:1,c:['sub','add','ink'][i]})+T(c.c,150,['可以改正','多測幾次','重測'][i],{c:'mut',z:12})}).join('')},
 bell:{h:170,cap:'大部分的觀測值靠近中間，離中間越遠越少。塗色的部分占 68%。',draw:W=>{const w=Math.min(W-40,300),cx=W/2,y=128,f=bell(cx,y,w,100,.17),s=w*.17;return P.area(f,cx-s,cx+s,y)+P.curve(f,cx-w/2,cx+w/2,'add',3.5)+Ln(cx-w/2,y,cx+w/2,y,'ink',2)+Ln(cx,y,cx,24,'mut',1.3,'4 4')+T(cx,y-38,'68%',{b:1,c:'add',z:16})+T(cx-s,y+18,'−σ',{b:1})+T(cx+s,y+18,'+σ',{b:1})+T(cx,y+18,'平均',{b:1})}},
 mean:{h:150,cap:'測的次數越多，平均值越穩。但是越後面，多測一次的好處越小。',draw:W=>wbar(W,[['1 次',1,'σ'],['4 次',.5,'0.50 σ'],['9 次',.333,'0.33 σ']])},
 prop:{h:182,cap:'長多了 σa，面積多出藍色那一條；寬多了 σb，多出橘色那一條。',draw:W=>{const x=W/2-92,y=20,a=150,b=100;return P.box(x,y,a,b,{w:2.5})+P.box(x+a,y,16,b,{f:'add',o:.4,s:'add'})+P.box(x,y+b,a,16,{f:'sub',o:.4,s:'sub'})+T(x+a/2,y+b/2+5,'面積 = a × b',{b:1})+T(x+a+24,y+b/2+5,'b · σa',{b:1,c:'add',a:'start'})+T(x+a/2,y+b+38,'a · σb',{b:1,c:'sub'})}},
 pyth:{h:158,cap:'兩個誤差不會剛好同時最大，所以合起來比直接相加小。',draw:W=>{const x=W/2-84,y=122;return P.poly([[x,y],[x+140,y],[x+140,y-88]],{f:'pale',s:'none',w:0})+P.right(x+140,y,-1,-1)+Ln(x,y,x+140,y,'add',5)+Ln(x+140,y,x+140,y-88,'sub',5)+Ln(x,y,x+140,y-88,'ink',5)+T(x+70,y+22,'σx',{b:1,c:'add',z:16})+T(x+152,y-38,'σy',{b:1,c:'sub',z:16,a:'start'})+T(x+56,y-54,'σF',{b:1,z:16,a:'end'})}},
 polar:{h:190,cap:'藍線沿著測線（前後），來自測距。橘線垂直測線（左右），來自測角。',draw:W=>cross(W,60,17,30,{L:150})},
 weight:{h:128,cap:'距離越短，權越大。',draw:W=>wbar(W,[['0.4 km',2.5,'p = 2.5'],['0.9 km',1.11,'p = 1.11'],['1.6 km',.625,'p = 0.63']])},
 post:{h:166,cap:'藍色是測之前預期的散布，橘色是實際測到的。橘色比較寬，表示沒有預期的準。',draw:W=>{const w=Math.min(W-30,300),cx=W/2,y=140;return P.curve(bell(cx,y,w,106,.11),cx-w/2,cx+w/2,'add',3.5)+P.curve(bell(cx,y,w,70,.17),cx-w/2,cx+w/2,'sub',3.5)+Ln(cx-w/2,y,cx+w/2,y,'ink',2)+T(cx+28,44,'先驗（預期）',{b:1,c:'add',a:'start',z:12.5})+T(cx+72,96,'後驗（實際）',{b:1,c:'sub',a:'start',z:12.5})}},
 corr:{h:166,cap:'左：一個變大，另一個就變小（負相關）。右：看不出關係（不相關）。',draw:W=>P.cols(W,2,340).map((c,i)=>{const x=c.c-52,y=118,p=i?[[14,60],[26,20],[38,82],[50,44],[62,14],[74,70],[88,36],[96,84],[20,88],[58,58]]:[[8,90],[18,78],[26,80],[36,64],[46,60],[56,44],[66,46],[76,28],[86,26],[96,12]];return Ln(x,y,x+106,y,'ink',2)+Ln(x,y,x,y-104,'ink',2)+p.map(q=>P.dot(x+q[0],y-q[1],4,i?'mut':'sub')).join('')+T(c.c,142,i?'不相關':'負相關',{b:1})+T(c.c,160,i?'ρ ≈ 0':'ρ 接近 −1',{c:'mut',z:12})}).join('')}},
demo:{h:196,aria:'改變距離和測角精度，看點位誤差',ctl:[{id:'d',label:'距離 S',unit:'m',min:50,max:500,step:25,v:100},{id:'s',label:'測角中誤差',unit:'″',min:1,max:20,step:1,v:10}],
 draw:(v,W)=>{const q=pol(v.d,60,3,10,v.s),k=Math.min(8,40/Math.max(q.sd,q.st));return cross(W,60,Math.max(3,q.sd*k),Math.max(3,q.st*k),{L:130})},
 read:v=>{const q=pol(v.d,60,3,10,v.s);return `<span>前後（測距）= <b class="a">${num(q.sd,1)}</b> mm</span><span>左右（測角）= <b class="s">${num(q.st,1)}</b> mm</span><span>${q.sd<q.st?'測距比較準':'測角比較準'}</span><span>測距規格 ±(3 mm + 10 ppm)</span>`}},
think:[
 {q:'水準尺沒有扶直，讀數永遠偏大。這是哪一種誤差？',opts:['偶然誤差','系統誤差','錯誤'],a:1,why:'不管往前還是往後倒，讀數都只會變大，不會變小。有固定方向，所以是系統誤差（114 年第三題）。'},
 {q:'水準路線甲長 1 km，乙長 4 km。取平均時，兩條的權應該是？',opts:['1 比 1','4 比 1','1 比 4'],a:1,why:'權 = 1 ÷ 距離，1 比 ¼，也就是 4 比 1。短的比較可靠。'}],
guide:{prompt:'<b>114 年工程測量第四題。</b>A 點坐標 E = N = <b>100.000 m</b>（沒有誤差）。A 到 B 的方位角 <b>120°00′00″ ± 10″</b>，距離 <b>100.000 m</b>。測距加常數誤差 <b>±3 mm</b>、乘常數誤差 <b>±10 ppm</b>，各觀測量互不相關。比較測距和測角的精度，並求 B 點坐標和標準差。',
 fig:{h:190,aria:'B 點的點位誤差',draw:W=>cross(W,120,19,29,{L:130,y:88})},
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  // B 點附近的誤差：along＝沿著 AB，cross＝垂直 AB
  const e=(cap,over)=>M.fig(186,cap,W=>{const x=W/2+56.3,y=120.5,u=[.866,.5],v=[-.5,.866],ln=(d,s,c,w)=>Ln(x-d[0]*s,y-d[1]*s,x+d[0]*s,y+d[1]*s,c,w);return cross(W,120,19,29,{L:130,y:88,bx:26})+over({x,y,W,a:c=>ln(u,19,c,5.5),c:c=>ln(v,29,c,5.5)})+P.dot(x,y,4)});
  return [e('量*距離*的誤差，讓 B 沿著 AB 方向*前後跑*。',q=>q.c('line')+q.a('sub')+T(q.x+26,q.y+24,P.sb('σ','S')+' ?',{c:'sub',b:1,a:'start'})),
   e('量*角度*的誤差，讓 B 垂直於 AB *左右跑*。離得越遠，跑得越多。',q=>q.a('line')+q.c('sub')+T(q.x-22,q.y+40,P.sb('σ','T')+' ?',{c:'sub',b:1,a:'end'})),
   M.compass('從 A 走到 B，*往東*走了多少？再加上 A 的 E 坐標。',[[120,'B','add']],[],({x,y,pt})=>Ln(x,y,pt(120)[0],y,'sub',5.5)+Ln(pt(120)[0],y,...pt(120),'mut',1.5,'4 4')+T((x+pt(120)[0])/2,y-9,'ΔE ?',{c:'sub',b:1})),
   M.compass('從 A 走到 B，*往南*走了多少？所以 N 坐標會變小。',[[120,'B','add']],[],({x,y,pt})=>Ln(x,y,x,pt(120)[1],'sub',5.5)+Ln(x,pt(120)[1],...pt(120),'mut',1.5,'4 4')+T(x-10,y+22,'ΔN ?',{c:'sub',b:1,a:'end'})),
   e('兩種誤差合起來，看 B *東西方向*會跑多遠。',q=>q.a('add')+q.c('add')+Ln(q.x-22,162,q.x+22,162,'sub',5)+[-22,22].map(d=>Ln(q.x+d,q.y,q.x+d,162,'mut',1.2,'4 4')).join('')+T(q.x+30,167,P.sb('σ','E')+' ?',{c:'sub',b:1,a:'start'})),
   e('同樣兩種誤差，換看*南北方向*會跑多遠。',q=>q.a('add')+q.c('add')+Ln(q.x+44,q.y-27,q.x+44,q.y+27,'sub',5)+[-27,27].map(d=>Ln(q.x,q.y+d,q.x+44,q.y+d,'mut',1.2,'4 4')).join('')+T(q.x+44,q.y+46,P.sb('σ','N')+' ?',{c:'sub',b:1}))]})())(Beam,Pic,Mark),
 steps:[
  {ask:'測距中誤差 σ<sub>S</sub> 是多少？',unit:'mm',answer:3.162278,d:2,hints:['100 m × 10 ppm = 0.001 m = 1 mm。','√(3² + 1²)。'],why:'3.16 mm',traps:[{v:4,say:'互不相關，要平方相加再開根號。'}]},
  {ask:'測角造成的橫向誤差 σ<sub>T</sub> 是多少？',unit:'mm',answer:4.848137,d:2,hints:['100,000 mm × 10 ÷ 206265。'],why:'4.85 mm。3.16 比較小，所以測距精度比較高'},
  {ask:'E<sub>B</sub> 是多少？',unit:'m',answer:186.60254,d:4,tol:.0006,hints:['100 + 100 × sin 120°。'],why:'186.6025 m'},
  {ask:'N<sub>B</sub> 是多少？',unit:'m',answer:50,d:4,tol:.0006,hints:['100 + 100 × cos 120°。'],why:'cos 120° = −0.5，所以是 50.0000 m'},
  {ask:'E<sub>B</sub> 的標準差是多少？',unit:'mm',answer:3.657336,d:1,hints:['√[(sin 120° × 3.162)² + (cos 120° × 4.848)²]。'],why:'√(7.50 + 5.88) = 3.7 mm'},
  {ask:'N<sub>B</sub> 的標準差是多少？',unit:'mm',answer:4.48646,d:1,hints:['√[(cos 120° × 3.162)² + (sin 120° × 4.848)²]。'],why:'√(2.50 + 17.63) = 4.5 mm'}]},
practice:[
 {name:'水準加權平均（考題型）',make(r){const K=[r.step(.3,.8,.1),r.step(.9,1.5,.1),r.step(1.6,2.5,.1)],c=r.pick([10,12,15,20]),H=r.step(15,60,.001),e=r.pick([[-14,12,9],[8,-10,-17],[11,-6,15],[-9,16,-12],[6,-13,20],[-16,7,14]]),k=[r.step(12,30,.001),r.step(12,30,.001),r.step(12,30,.001)],h=k.map((v,i)=>+(H+e[i]/1000-v).toFixed(3)),x=k.map((v,i)=>+(v+h[i]).toFixed(3)),p=K.map(v=>1/v),q=wmean(x,p),pr=c/Math.sqrt(q.p),av=(x[0]+x[1]+x[2])/3;return{
  data:{K,c,k,h},prompt:`從三個已知點用水準測量測 P 點高程：<br>A = <b>${f3(k[0])} m</b>，P − A = <b>${sg(h[0])}</b>，路線 <b>${K[0].toFixed(1)} km</b><br>B = <b>${f3(k[1])} m</b>，P − B = <b>${sg(h[1])}</b>，路線 <b>${K[1].toFixed(1)} km</b><br>C = <b>${f3(k[2])} m</b>，P − C = <b>${sg(h[2])}</b>，路線 <b>${K[2].toFixed(1)} km</b><br>水準測量標準差 <b>±${c} mm √K</b>（K 是公里數），權與方差成反比。求 P 點高程最或是值、先驗標準差、後驗標準差。`,fig:{h:128,aria:'三條路線的權',draw:W=>wbar(W,K.map((v,i)=>['ABC'[i],1/v,`${v.toFixed(1)} km`]))},
  fields:[{label:'P 點高程',unit:'m',answer:q.x,d:4,tol:.0006,traps:[{v:av,say:'路線長短不同，不能直接平均，要加權。'},{v:x.reduce((s,v,i)=>s+v*K[i],0)/K.reduce((s,v)=>s+v,0),say:'權是 1 ÷ 距離，不是距離。'}].filter(z=>Math.abs(z.v-q.x)>.0015)},{label:'先驗標準差',unit:'mm',answer:pr,d:2},{label:'後驗標準差',unit:'mm',answer:q.sx*1000,d:2,traps:[{v:q.s0*1000,say:'這是單位權中誤差，還要除以 √Σp。'}].filter(z=>Math.abs(z.v-q.sx*1000)>.02*q.sx*1000)}],
  solution:[`三條路線的 P：${x.map(f3).join('、')} m`,`權 p = 1 ÷ K：${p.map(v=>num(v,3)).join('、')}，Σp = ${num(q.p,3)}`,`最或是值 = Σ(p x) ÷ Σp = <b>${q.x.toFixed(4)} m</b>`,`先驗 = ${c} ÷ √${num(q.p,3)} = <b>${num(pr)} mm</b>`,`v = ${x.map(v=>num((q.x-v)*1000,1)).join('、')} mm`,`σ<sub>0</sub> = √[Σ(p v²) ÷ 2] = ${num(q.s0*1000)} mm，後驗 = ${num(q.s0*1000)} ÷ √${num(q.p,3)} = <b>${num(q.sx*1000)} mm</b>`]}}},
 {name:'面積與體積的誤差傳播',make(r){const o=r.pick(SH),a=r.step(o.lo[0],o.hi[0],o.k==='cyl'?.1:1),b=r.step(o.lo[1],o.hi[1],o.k==='cyl'?.1:1),sa=o.k==='cyl'?r.pick([5,8,10]):r.pick([10,20,30,50]),sb=o.k==='cyl'?r.pick([10,15,20]):r.pick([10,20,30,40]),A=o.da(a,b)*sa/1000,B=o.db(a,b)*sb/1000,F=o.f(a,b),s=Math.hypot(A,B);return{
  data:{k:o.k,a,b,sa,sb},prompt:`${o.t}，${o.n[0]} = <b>${num(a)} m ± ${sa} mm</b>，${o.n[1]} = <b>${num(b)} m ± ${sb} mm</b>，兩者互不相關。求${o.lab[0]}和${o.lab[0]}的中誤差。`,fig:{h:158,aria:o.t,draw:W=>shp(W,o.k)},
  fields:[{label:o.lab[0],unit:o.lab[1],answer:F,d:2},{label:'中誤差',unit:o.lab[1],answer:s,d:3,traps:[{v:A+B,say:'互不相關，要平方相加再開根號。'},...(o.k==='cyl'?[{v:Math.hypot(A/2,B),say:'R² 微分後是 2R，不要漏掉 2。'}]:[])].filter(z=>Math.abs(z.v-s)>.02*s)}],
  solution:[`${o.lab[0]} = ${o.eq} = <b>${num(F)} ${o.lab[1]}</b>`,`${o.n[0]} 的影響：${o.ea} × σ = ${num(o.da(a,b))} × ${sa/1000} = ${num(A,4)}`,`${o.n[1]} 的影響：${o.eb} × σ = ${num(o.db(a,b))} × ${sb/1000} = ${num(B,4)}`,`中誤差 = √(${num(A,4)}² + ${num(B,4)}²) = <b>${num(s,3)} ${o.lab[1]}</b>`]}}},
 {name:'全測站的點位誤差（考題型）',make(r){const d=r.step(80,480,20),az=r.pick([20,25,35,40,50,55,65,70,110,115,130,140,155,205,215,235,250,290,310,325,340]),a=r.pick([2,3,5]),b=r.pick([2,3,5,10]),sa=r.pick([2,3,5,6,10]),q=pol(d,az,a,b,sa);return{
  data:{d,az,a,b,sa},prompt:`全測站從已知點 A（沒有誤差）測 B 點：方位角 <b>${az}°00′00″ ± ${sa}″</b>，平距 <b>${f3(d)} m</b>，測距精度 <b>±(${a} mm + ${b} ppm)</b>，兩項平方相加。求測距中誤差、測角造成的橫向誤差、σ<sub>E</sub>、σ<sub>N</sub>。`,fig:{h:196,aria:'點位誤差',draw:W=>{const k=30/Math.max(q.sd,q.st);return cross(W,az,Math.max(4,q.sd*k),Math.max(4,q.st*k),{L:100,y:104})}},
  fields:[{label:'測距中誤差',unit:'mm',answer:q.sd,d:2,traps:[{v:a+b*d/1000,say:'兩項要平方相加再開根號。'}].filter(z=>Math.abs(z.v-q.sd)>.02*q.sd)},{label:'橫向誤差',unit:'mm',answer:q.st,d:2},{label:'σ<sub>E</sub>',unit:'mm',answer:q.sE,d:2,traps:[{v:q.sN,say:'E 和 N 弄反了。E = S sin α。'}].filter(z=>Math.abs(z.v-q.sE)>.02*q.sE)},{label:'σ<sub>N</sub>',unit:'mm',answer:q.sN,d:2,traps:[{v:q.sE,say:'E 和 N 弄反了。N = S cos α。'}].filter(z=>Math.abs(z.v-q.sN)>.02*q.sN)}],
  solution:[`${d} m × ${b} ppm = ${num(b*d/1000)} mm，σ<sub>S</sub> = √(${a}² + ${num(b*d/1000)}²) = <b>${num(q.sd)} mm</b>`,`σ<sub>T</sub> = ${num(d*1000)} × ${sa} ÷ 206265 = <b>${num(q.st)} mm</b>`,`σ<sub>E</sub> = √[(sin ${az}° × ${num(q.sd)})² + (cos ${az}° × ${num(q.st)})²] = <b>${num(q.sE)} mm</b>`,`σ<sub>N</sub> = √[(cos ${az}° × ${num(q.sd)})² + (sin ${az}° × ${num(q.st)})²] = <b>${num(q.sN)} mm</b>`]}}}
]});
}
