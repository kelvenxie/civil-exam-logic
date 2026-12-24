/* 第 46 課：導線與交會 */
{
const P=Pic,{num,T,Ln,arrow}=Beam,S=Survey,{sin,cos,dms,both,inv,fwd,norm,fit,pt,north}=S,f3=v=>v.toFixed(3),s3=v=>`${v<0?'−':'+'}${Math.abs(v).toFixed(3)}`;
// 閉合導線圖：ps 依順時針排列。o＝{ang 內角文字, dir 箭頭, names, hi 醒目的邊}
const loop=(W,ps,o={})=>{const H=o.H??196,q0=fit(W,H,ps,{mx:46,my:36,max:230}),q=ps.map(q0),n=q.length,m=[0,1].map(k=>q.reduce((s,p)=>s+p[k],0)/n);return q.map((p,i)=>{const b=q[(i+1)%n];return Ln(...p,...b,(o.hi??[]).includes(i)?'sub':'add',3.5)+(o.dir?arrow(p[0]+(b[0]-p[0])*.45,p[1]+(b[1]-p[1])*.45,p[0]+(b[0]-p[0])*.62,p[1]+(b[1]-p[1])*.62,(o.hi??[]).includes(i)?'sub':'add',3):'')}).join('')+q.map((p,i)=>{const d=Math.hypot(p[0]-m[0],p[1]-m[1]),u=[(m[0]-p[0])/d,(m[1]-p[1])/d];return pt(...p,(o.names??'ABCDEF')[i],-u[0],-u[1])+(o.ang?T(p[0]+u[0]*o.r[i],p[1]+u[1]*o.r[i]+4,o.ang[i],{b:1,z:12.5,c:'sub'}):'')}).join('')+(o.north===false?'':north(18,44,24))};
const HEX=[[0,0],[42.9,13.7],[82.3,-8.1],[82,-53],[11,-55.5],[-8.1,-26.1]],PEN=[[0,34],[34,66],[84,54],[92,12],[36,0]],QUA=[[0,52],[62,66],[88,14],[14,0]];
const BA=[125.35,133.26,118.63,92.38,120.98,129.5];
const gapf=W=>{const x=W/2-74,y=112,q=[[x,y],[x+34,y-74],[x+118,y-82],[x+142,y-6],[x+14,y+14]];return q.slice(0,4).map((p,i)=>Ln(...p,...q[i+1],'add',3.5)).join('')+Ln(...q[4],...q[0],'sub',3.5)+pt(...q[0],'A',-1,-.6)+pt(...q[4],'A′',.6,1,'sub')+q.slice(1,4).map((p,i)=>pt(...p,'BCD'[i],[-1,1,1][i],[-.6,-.4,.4][i])).join('')};
// 前方交會：side＝1 表示 P 在 AB 的右側
const cut=(W,A,B,p,o={})=>{const q=fit(W,190,[A,B,p],{mx:54,my:36,max:220}),[a,b,c]=[A,B,p].map(q),m=[0,1].map(k=>(a[k]+b[k]+c[k])/3),L=(z,t,k)=>{const d=Math.hypot(z[0]-m[0],z[1]-m[1]);return pt(...z,t,(z[0]-m[0])/d,(z[1]-m[1])/d,k)},ang=(z,u,v,t)=>{const f=w=>S.deg(Math.atan2(z[1]-w[1],w[0]-z[0]));let i=f(u),j=f(v);while(j-i>180)j-=360;while(i-j>180)j+=360;const h=P.rad((i+j)/2);return P.arc(...z,24,i,j,'mut',2)+T(z[0]+38*Math.cos(h),z[1]-38*Math.sin(h)+4,t,{b:1,z:13})};return Ln(...a,...b,'ink',3.5)+Ln(...a,...c,'add',3,'7 4')+Ln(...b,...c,'sub',3,'7 4')+ang(a,b,c,'α')+ang(b,a,c,'β')+L(a,'A')+L(b,'B')+L(c,'P','sub')+(o.north===false?'':north(18,44,24))};
Lessons.add({
id:'46-traverse',no:46,unit:'工程測量',title:'導線與交會',goal:'把一圈測回來的角度和距離檢查、改正，算出每個點的坐標。',mins:75,
see:`
<h3>導線：一個點接一個點，連成一圈</h3>
[[loop]]
<p>每個點量<b>角度</b>，每條邊量<b>距離</b>。繞回起點叫<b>閉合導線</b>，接到另一個已知點叫<b>附合導線</b>。能回到已知的地方，才檢查得出錯誤。</p>
<h3>第一關：內角加起來要對</h3>
[[sum]]
<div class="f">內角和 = (n − 2) × 180°</div>
<p>n 是邊數。切成三角形就懂了：六邊形可以切成 4 個，4 × 180 = 720°。測出來的跟這個差多少，就是<b>角度閉合差</b>。</p>
<h3>角度閉合差平均分給每個角</h3>
[[share]]
<div class="f">每個角的改正 = −閉合差 ÷ n</div>
<p>每個角都用同樣的方法測，準確度一樣，所以平均分。角度跟邊長沒有關係。</p>
<h3>方位角一條接一條推下去</h3>
[[carry]]
<div class="f"><b>順時針走、量內角</b>（內角在右手邊）：<br>下一條邊的方位角 = 這條邊 + 180° − 內角</div>
<p>逆時針走時內角在左手邊，改成「+ 內角 − 180°」。最後推回第一條邊，要跟一開始一樣。</p>
<h3>第二關：東西、南北都要回到 0</h3>
[[gap]]
<div class="f">f<sub>E</sub> = ΣΔE，f<sub>N</sub> = ΣΔN<br>閉合差 f = √(f<sub>E</sub>² + f<sub>N</sub>²)<br>閉合比數 = f ÷ 總長，寫成 1/××××</div>
<p>走一圈沒回到原點，缺口就是閉合差。比數的分母越大越準，例如 1/10,000 表示走 10 km 只差 1 m。</p>
<h3>坐標閉合差怎麼分：兩種法則</h3>
[[rules]]
<div class="f"><b class="a">羅盤儀法則</b>：−f × (這條邊長 ÷ 總長)<br><b class="s">經緯儀法則</b>：−f<sub>E</sub> × (|ΔE| ÷ Σ|ΔE|)，N 也一樣</div>
<dl class="parts">
<dt>羅盤儀法則</dt><dd>假設測角和測距<b>一樣準</b>。邊越長，分到越多</dd>
<dt>經緯儀法則</dt><dd>假設<b>測角比測距準</b>。分量越大，分到越多，方位角比較不會被改動</dd></dl>
<h3>交會：不用過去，也能知道坐標</h3>
[[meet]]
<div class="f">前方交會：AP = AB × sin β ÷ sin(α + β)</div>
<p>兩個已知點 A、B 各量一個角，視線的交點就是 P。先用正弦定理算 AP，再用第 43 課的正算。交會角接近 <b>90°</b> 最準，太尖或太鈍，誤差都會變大。</p>
<h3>站在未知點上，看已知點</h3>
[[resect]]
<p>儀器放在<b>未知點 P</b>，叫<b>後方交會</b>。只量角度時，要看<b>三個</b>已知點、得到兩個夾角。如果 P 剛好在三個點的<b class="s">外接圓</b>上，會算不出來，叫<b>危險圓</b>，選點要避開。</p>
<div class="exam"><b>考試怎麼問：</b>107 年第三題是六邊形導線的角度改正和方位角。112 年第三題要你說明兩種法則的方法和原理。113 年第二題問由兩個已知點測未知點有哪些方法、各自的精度。<br><b>後方交會的計算</b>（111 年第三題）步驟很長，這一課只教觀念，沒有安排練習題。</div>`,
pics:{
 loop:{h:196,cap:'從 A 出發，順時針繞一圈回到 A。',draw:W=>loop(W,PEN,{dir:true})},
 sum:{h:196,cap:'六邊形從一個角切開，剛好 4 個三角形。',draw:W=>{const q=HEX.map(fit(W,196,HEX,{mx:46,my:30,max:230}));return P.poly(q,{f:'pale',s:'add',w:3.5})+[2,3,4].map(i=>Ln(...q[0],...q[i],'sub',2.5,'6 4')).join('')+[[1,2],[2,3],[3,4],[4,5]].map(([a,b],i)=>T((q[0][0]+q[a][0]+q[b][0])/3,(q[0][1]+q[a][1]+q[b][1])/3+5,i+1,{b:1,z:15})).join('')}},
 share:{h:132,cap:'多出來的總和，每個角扣一樣多。',draw:W=>{const n=6,w=Math.min(W-30,300)/n,x=(W-w*n)/2;return Array.from({length:n},(_,i)=>P.box(x+i*w+4,40,w-8,52,{s:'add'})+P.box(x+i*w+4,28,w-8,12,{f:'sub',o:.45,s:'sub'})+T(x+(i+.5)*w,72,`角 ${i+1}`,{b:1,z:12.5})).join('')+T(W/2,18,'橘色：每個角扣掉一樣多',{b:1,c:'sub',z:12.5})}},
 carry:{h:178,cap:'到了 C，先看成轉 180° 往回看 B，再扣掉右手邊的內角。',draw:W=>{const x=W/2+18,y=58,b=[x-118,y-14],d=[x+10,y+96];return arrow(...b,x-8,y-1,'add',3.5)+arrow(x,y+4,d[0]-1,d[1]-6,'sub',3.5)+Ln(x,y,x+76,y+9,'line',2,'5 4')+P.arc(x,y,28,-85,-187,'ink',2.5)+T(x-34,y+38,'內角',{b:1,z:13})+pt(...b,'B',-.6,-1)+pt(x,y,'C',.4,-1)+pt(...d,'D',1,.2)}},
 gap:{h:158,cap:'算回來變成 A′，跟 A 的距離（橘線）就是閉合差。',draw:gapf},
 rules:{h:170,cap:'同一條邊：羅盤儀看整條邊長（藍），經緯儀看東西、南北的分量（橘）。',draw:W=>P.cols(W,2,360).map((c,i)=>{const x=c.c-52,y=112;return (i?Ln(x,y,x+100,y,'sub',5)+Ln(x+100,y,x+100,y-62,'sub',5)+Ln(x,y,x+100,y-62,'line',3)+T(x+50,y+19,'|ΔE|',{b:1,c:'sub',z:13})+T(x+94,y-24,'|ΔN|',{b:1,c:'sub',z:13,a:'end'}):Ln(x,y,x+100,y-62,'add',5)+T(x+38,y-42,'邊長',{b:1,c:'add',a:'end',z:13}))+T(c.c,152,i?'經緯儀法則':'羅盤儀法則',{b:1})}).join('')},
 meet:{h:190,cap:'知道 AB 的長度和 α、β 兩個角，就能畫出 P。',draw:W=>cut(W,[0,0],[92,10],[38,-58],{north:false})},
 resect:{h:196,cap:'P 看 A、B、C 三個已知點，量兩個夾角。橘色虛線是危險圓。',draw:W=>{const x=W/2,c=[x,72],r=56,an=t=>[c[0]+r*Math.cos(P.rad(t)),c[1]-r*Math.sin(P.rad(t))],q=[an(160),an(88),an(22)],p=[x+8,176];return P.ring(...c,r,{s:'sub',w:2,dash:'6 5'})+q.map(z=>Ln(...p,...z,'add',2.5)).join('')+q.map((z,i)=>pt(...z,'ABC'[i],[-1,.9,1][i],[-.4,-.3,-.4][i])).join('')+pt(...p,'P',1,.2,'sub')}}},
demo:{h:158,aria:'改變角度和距離的誤差，看閉合比數',ctl:[{id:'e',label:'東西閉合差',unit:'cm',min:0,max:20,step:1,v:6},{id:'n',label:'南北閉合差',unit:'cm',min:0,max:20,step:1,v:8}],
 draw:(v,W)=>{const x=W/2-50,y=100,k=4;return P.ring(x,y,4,{f:'ink'})+T(x-10,y+5,'A',{b:1,a:'end'})+Ln(x,y,x+v.e*k,y,'sub',4)+Ln(x+v.e*k,y,x+v.e*k,y-v.n*k,'add',4)+(v.e||v.n?Ln(x,y,x+v.e*k,y-v.n*k,'ink',3.5):'')+P.dot(x+v.e*k,y-v.n*k,5)+T(x+v.e*k+10,y-v.n*k+(v.n?4:-8),'A′',{b:1,a:'start'})+T(x+40,y+34,'缺口（放大畫）',{c:'mut',z:12})},
 read:v=>{const f=Math.hypot(v.e,v.n);return `<span>閉合差 = <b class="s">${num(f,1)}</b> cm</span><span>閉合比數 = <b class="a">${f?`1/${num(60000/f,0)}`:'剛好閉合'}</b></span><span>導線總長 600 m</span>`}},
think:[
 {q:'五邊形閉合導線的內角和應該是多少？',opts:['360°','540°','720°'],a:1,why:'(5 − 2) × 180 = 540°。'},
 {q:'用全測站測角很準、測距比較差時，哪個法則的假設比較合理？',opts:['羅盤儀法則','經緯儀法則','都一樣'],a:1,why:'經緯儀法則假設測角比測距準。但現在電子測距也很準，實務上較常用羅盤儀法則，或直接用最小二乘法。'}],
guide:{prompt:'<b>107 年工程測量第三題。</b>六邊形 ABCDEF（順時針），觀測內角 A = <b>125.35°</b>、B = <b>133.26°</b>、C = <b>118.63°</b>、D = <b>92.38°</b>、E = <b>120.98°</b>、F = <b>129.50°</b>。BC 方位角 <b>118.93°</b>。改正誤差後，求 DE 的方位角。',
 fig:{h:196,aria:'六邊形導線',draw:W=>loop(W,HEX,{ang:BA.map(v=>v.toFixed(2)),r:[33,24,36,36,36,33]})},
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const l=(cap,o,over=()=>'')=>M.fig(196,cap,W=>loop(W,HEX,o)+over(HEX.map(Survey.fit(W,196,HEX,{mx:46,my:36,max:230})))),only=(i,t)=>({ang:BA.map((_,k)=>k===i?t:''),r:[33,24,40,36,36,33]}),az=(p,a)=>Ln(p[0],p[1],p[0],p[1]-44,'mut',2,'5 4')+T(p[0]+6,p[1]-34,'北',{c:'mut',b:1,z:12.5,a:'start'})+Survey.sweep(p[0],p[1],24,a);
  return [l('把*六個內角*全部加起來。',{ang:BA.map(v=>v.toFixed(2)),r:[33,24,36,36,36,33]}),
   l('六邊形可以切成*四個三角形*，每個 180°，所以總和應該是固定的。',{},p=>[2,3,4].map(i=>Ln(...p[0],...p[i],'sub',2.5,'6 4')).join('')),
   l('多出來的誤差平均分給六個角。先算*角 C*。',only(2,'角 C ?'),p=>P.ring(p[2][0],p[2][1],9,{f:'none',s:'sub',w:3})),
   l('站在 C 點，從 ~正北~ 順時針轉到*往 D 的方向*。',{hi:[2]},p=>az(p[2],180.3)),
   l('站在 D 點，從 ~正北~ 順時針轉到*往 E 的方向*。',{hi:[3]},p=>az(p[3],268))]})())(Beam,Pic,Mark),
 steps:[
  {ask:'觀測內角的總和是多少？',unit:'°',answer:720.1,d:2,tol:.006,hints:['六個角全部加起來。'],why:'720.10°'},
  {ask:'理論內角和是多少？',unit:'°',answer:720,d:0,tol:.05,hints:['(6 − 2) × 180。'],why:'720°，所以閉合差是 +0.10°'},
  {ask:'改正後的角 C 是多少？',unit:'°',answer:118.613333,d:4,tol:.002,hints:['每個角扣 0.10 ÷ 6 = 0.01667°。'],why:'118.6133°'},
  {ask:'CD 的方位角是多少？',unit:'°',answer:180.316667,d:4,tol:.002,hints:['118.93 + 180 − 118.6133。'],why:'180.3167°，幾乎正南',traps:[{v:norm(118.93-180+118.613333),say:'順時針走，內角在右手邊，要用「+ 180 − 內角」。'}]},
  {ask:'DE 的方位角是多少？',unit:'°',answer:267.953333,d:4,tol:.002,hints:['改正後的角 D = 92.3633°。','180.3167 + 180 − 92.3633。'],why:'267.9533°，幾乎正西'}]},
practice:[
 {name:'角度閉合差與方位角',make(r){const n=r.pick([4,5]),lo=n===4?80:95,hi=n===4?105:120,t=Array.from({length:n-1},()=>r.int(lo*360,hi*360)*10);t.push((n-2)*648000-t.reduce((a,b)=>a+b));const w=n*r.pick([-15,-10,-5,5,10,15]),e=Array.from({length:n-1},()=>r.int(-3,3)*5+w/n);e.push(w-e.reduce((a,b)=>a+b));const o=t.map((v,i)=>(v+e[i])/3600),z=r.int(20,150)+r.int(0,59)/60,c=o.map(v=>v-w/n/3600),bc=norm(z+180-c[1]),cd=norm(bc+180-c[2]),N='ABCDE'.slice(0,n),ps=n===4?QUA:PEN;return{
  data:{o,z},prompt:`閉合導線 ${N}（順時針），觀測內角：${o.map((v,i)=>`${N[i]} = <b>${dms(v)}</b>`).join('、')}。AB 方位角 <b>${dms(z)}</b>。求角度閉合差（觀測 − 理論，單位是秒）、改正後的角 B、BC 方位角、CD 方位角。（圖只表示順序）`,fig:{h:196,aria:'閉合導線（示意圖，方向不照實際）',draw:W=>loop(W,ps,{dir:true,north:false})},
  fields:[{label:'閉合差',unit:'″',answer:w,d:0,tol:1.05},{label:'改正後角 B',unit:'°',answer:c[1],d:4,tol:.0009,traps:[{v:o[1]+w/n/3600,say:'改正數的正負號要跟閉合差相反。'}]},{label:'BC 方位角',unit:'°',answer:bc,d:4,tol:.0009,traps:[{v:norm(z-180+c[1]),say:'順時針走，要用「+ 180 − 內角」。'},{v:norm(z+180-o[1]),say:'要用改正後的角度。'}].filter(q=>Math.abs(q.v-bc)>.002)},{label:'CD 方位角',unit:'°',answer:cd,d:4,tol:.0009}],
  solution:[`總和 = ${dms(o.reduce((a,b)=>a+b))}，理論 ${(n-2)*180}°，閉合差 = <b>${w<0?'−':'+'}${Math.abs(w)}″</b>`,`每個角改正 ${w<0?'+':'−'}${Math.abs(w)/n}″，角 B = <b>${both(c[1])}</b>，角 C = ${both(c[2])}`,`BC = ${z.toFixed(4)} + 180 − ${c[1].toFixed(4)}${z+180-c[1]>=360?' − 360':''} = <b>${both(bc)}</b>`,`CD = ${bc.toFixed(4)} + 180 − ${c[2].toFixed(4)}${bc+180-c[2]>=360?' − 360':''} = <b>${both(cd)}</b>`]}}},
 {name:'羅盤儀法則平差',make(r){const base=r.pick([[[0,0],[45,120],[190,150],[230,20]],[[0,0],[-30,140],[110,210],[180,40]],[[0,0],[80,130],[220,90],[170,-40]],[[0,0],[20,160],[170,190],[210,30]]]).map((p,i)=>i?[p[0]+r.int(-15,15),p[1]+r.int(-15,15)]:p),A=[r.int(3,20)*100,r.int(3,20)*100],d=base.map((p,i)=>{const q=base[(i+1)%4];return [+(q[0]-p[0]+r.pick([-1,1])*r.int(3,25)/1000).toFixed(3),+(q[1]-p[1]+r.pick([-1,1])*r.int(3,25)/1000).toFixed(3)]}),L=d.map(v=>+Math.hypot(...v).toFixed(2));
   let f=[0,1].map(k=>+d.reduce((s,v)=>s+v[k],0).toFixed(3));for(const k of [0,1])if(Math.abs(f[k])<.008){d[2][k]=+(d[2][k]+.02).toFixed(3);f[k]=+(f[k]+.02).toFixed(3)}
   const sum=L.reduce((a,b)=>a+b),g=Math.hypot(...f),B=[0,1].map(k=>A[k]+d[0][k]-f[k]*L[0]/sum);return{
  data:{A,d,L},prompt:`閉合導線 ABCD，角度已經改正。A (E, N) = <b>(${f3(A[0])}, ${f3(A[1])}) m</b>：<br>${d.map((v,i)=>`${'ABCD'[i]}${'BCDA'[i]}：長 <b>${L[i].toFixed(2)}</b>，ΔE <b>${s3(v[0])}</b>，ΔN <b>${s3(v[1])}</b>`).join('<br>')}<br>用羅盤儀法則。求 f<sub>E</sub>、f<sub>N</sub>、閉合比數的分母、B 點的 E 和 N 坐標。`,fig:{h:196,aria:'閉合導線',draw:W=>loop(W,base,{dir:true})},
  fields:[{label:'f<sub>E</sub>',unit:'m',answer:f[0],d:3,tol:.0006},{label:'f<sub>N</sub>',unit:'m',answer:f[1],d:3,tol:.0006},{label:'閉合比數 1/',unit:'',answer:sum/g,d:0},{label:'E<sub>B</sub>',unit:'m',answer:B[0],d:4,tol:.0008,traps:[{v:A[0]+d[0][0]+f[0]*L[0]/sum,say:'改正數的正負號要跟閉合差相反。'},{v:A[0]+d[0][0],say:'還沒分攤閉合差。'},{v:A[0]+d[0][0]-f[0]/4,say:'羅盤儀法則照邊長分，不是平均分。'}].filter(z=>Math.abs(z.v-B[0])>.0017)},{label:'N<sub>B</sub>',unit:'m',answer:B[1],d:4,tol:.0008}],
  solution:[`f<sub>E</sub> = ΣΔE = <b>${s3(f[0])} m</b>，f<sub>N</sub> = ΣΔN = <b>${s3(f[1])} m</b>`,`f = √(${Math.abs(f[0]).toFixed(3)}² + ${Math.abs(f[1]).toFixed(3)}²) = ${g.toFixed(4)} m，總長 ${sum.toFixed(2)} m`,`閉合比數 = 1/<b>${num(sum/g,0)}</b>`,`E<sub>B</sub> = ${f3(A[0])} ${d[0][0]<0?'−':'+'} ${Math.abs(d[0][0]).toFixed(3)} ${f[0]<0?'+':'−'} ${Math.abs(f[0]).toFixed(3)} × ${L[0].toFixed(2)} ÷ ${sum.toFixed(2)} = <b>${B[0].toFixed(4)} m</b>`,`N<sub>B</sub> = ${f3(A[1])} ${d[0][1]<0?'−':'+'} ${Math.abs(d[0][1]).toFixed(3)} ${f[1]<0?'+':'−'} ${Math.abs(f[1]).toFixed(3)} × ${L[0].toFixed(2)} ÷ ${sum.toFixed(2)} = <b>${B[1].toFixed(4)} m</b>`]}}},
 {name:'前方交會',make(r){const A=[r.int(200,900),r.int(200,900)],z=r.int(0,35)*10+r.int(1,9),len=r.int(80,300),B=fwd(A,z,len).map(v=>+v.toFixed(3)),q=inv(A,B),al=r.int(38*60,75*60)/60,be=r.int(38*60,75*60)/60,sd=r.pick([1,-1]),ap=q.s*sin(be)/sin(al+be),az=norm(q.az+sd*al),C=fwd(A,az,ap);return{
  data:{A,B,al,be,sd},prompt:`已知 A (E, N) = <b>(${f3(A[0])}, ${f3(A[1])})</b>、B = <b>(${f3(B[0])}, ${f3(B[1])}) m</b>。在 A 量得 ∠PAB = α = <b>${dms(al)}</b>，在 B 量得 ∠PBA = β = <b>${dms(be)}</b>。從 A 往 B 看，P 在<b>${sd>0?'右':'左'}手邊</b>。求 AP 的長度和 P 點坐標。`,fig:{h:190,aria:'前方交會',draw:W=>cut(W,A,B,C)},
  fields:[{label:'AP',unit:'m',answer:ap,d:3,tol:.01,traps:[{v:q.s*sin(al)/sin(al+be),say:'這是 BP。AP 對面的角是 β。'}].filter(t=>Math.abs(t.v-ap)>.03)},{label:'E<sub>P</sub>',unit:'m',answer:C[0],d:3,tol:.02,traps:[{v:fwd(A,q.az-sd*al,ap)[0],say:`P 在${sd>0?'右':'左'}手邊，AP 方位角要用 AB ${sd>0?'加':'減'} α。`}].filter(t=>Math.abs(t.v-C[0])>.05)},{label:'N<sub>P</sub>',unit:'m',answer:C[1],d:3,tol:.02}],
  solution:[`AB 長 ${f3(q.s)} m，方位角 ${both(q.az)}`,`AP = ${f3(q.s)} × sin ${be.toFixed(4)}° ÷ sin ${(al+be).toFixed(4)}° = <b>${f3(ap)} m</b>`,`AP 方位角 = ${q.az.toFixed(4)} ${sd>0?'+':'−'} ${al.toFixed(4)} → ${az.toFixed(4)}°`,`E = ${f3(A[0])} + ${f3(ap)} × sin ${az.toFixed(4)}° = <b>${f3(C[0])} m</b>`,`N = ${f3(A[1])} + ${f3(ap)} × cos ${az.toFixed(4)}° = <b>${f3(C[1])} m</b>`]}}}
]});
}
