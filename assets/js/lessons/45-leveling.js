/* 第 45 課：水準測量。高程系統依基本測量實施規則（TWVD2001） */
{
const P=Pic,{num,T,Ln,arrow}=Beam,S=Survey,{RHO,level,staff}=S,f3=v=>v.toFixed(3),sg=v=>`${v<0?'−':'+'}${Math.abs(v).toFixed(3)}`;
// 一站：後視尺在左、前視尺在右。o＝{gl,gr 地面高（像素，往上為正）,tl 視線偏角（像素/全長）,lab}
const shot=(W,o={})=>{const w=Math.min(W-70,280),x=(W-w)/2,g=138,a=g-(o.gl??0),b=g-(o.gr??22),f=o.pos??.5,c=x+w*f,gc=a+(b-a)*f,y=o.y??58,t=o.t??0;return P.path(`M${x-22} ${a}L${x+w+22} ${b}`,{s:'mut',w:2})+staff(x,a,100)+staff(x+w,b,84)+(t?Ln(x,y,x+w,y,'line',2,'5 4')+Ln(c,y,x,y+t*f,'sub',2.5)+Ln(c,y,x+w,y+t*(1-f),'sub',2.5)+P.dot(x,y+t*f,4,'sub')+P.dot(x+w,y+t*(1-f),4,'sub'):Ln(x,y,x+w,y,'sub',2.5,'7 4')+P.dot(x,y,4,'sub')+P.dot(x+w,y,4,'sub'))+level(c,y,gc)+T(x,a+18,o.ln??'後視',{b:1,c:'add'})+T(x+w,b+(o.gr<0?18:18),o.rn??'前視',{b:1,c:'sub'})+(o.bs?T(x+10,y-8,o.bs,{b:1,c:'add',z:12.5,a:'start'})+T(x+w-10,y-8,o.fs,{b:1,c:'sub',z:12.5,a:'end'}):'')+(o.dl?P.dim(x,g+30,c,g+30,o.dl)+P.dim(c,g+30,x+w,g+30,o.dr):'')};
// 水準路線剖面：hs＝各點高程（公尺）、names
const run=(W,hs,names,o={})=>{const w=Math.min(W-60,320),x=(W-w)/2,n=hs.length-1,lo=Math.min(...hs),hi=Math.max(...hs),X=i=>x+w*i/n,Y=h=>104-56*(h-lo)/Math.max(.001,hi-lo);return P.poly([[x-14,128],[x-14,Y(hs[0])],...hs.map((h,i)=>[X(i),Y(h)]),[x+w+14,Y(hs[n])],[x+w+14,128]],{f:'pale',s:'none',w:0})+P.path('M'+hs.map((h,i)=>`${X(i)} ${Y(h)}`).join('L'),{s:'ink',w:2.5})+hs.map((h,i)=>P.dot(X(i),Y(h),5,i===0||(i===n&&o.end)?'add':'ink')+T(X(i),Y(h)-14,names[i],{b:1,z:13})).join('')+(o.seg?o.seg.map((t,i)=>T(X(i+.5),146,t,{b:1,z:12.5,c:'mut'})).join(''):'')};
Lessons.add({
id:'45-leveling',no:45,unit:'工程測量',title:'水準測量',goal:'用後視減前視算高程，並修正儀器誤差和閉合差。',mins:60,
see:`
<h3>高差 = 後視 − 前視</h3>
[[one]]
<div class="f">高差 = <b class="a">後視</b> − <b class="s">前視</b><br>新的高程 = 舊的高程 + 高差</div>
<p>水準儀給的是一條<b>水平線</b>。尺立在低的地方，讀數比較大。所以前視讀數比較小，就表示前面比較高。</p>
<h3>一站一站接下去</h3>
[[run]]
<p>中間暫時的點叫<b>轉點</b>。檢核：<b>Σ後視 − Σ前視 = 終點高程 − 起點高程</b>。</p>
<h3>儀器放中間，前後的誤差會抵銷</h3>
[[mid]]
<div class="f">讀數誤差 = 距離 × 視準軸偏角（弧度）<br>視距 = 100 × (上絲 − 下絲)</div>
<p>視線沒有完全水平時，距離越遠、偏越多。前後<b>距離一樣</b>，兩邊偏一樣多，相減就沒了。距離不一樣，就要各自修正。</p>
<h3>偏下就加回去，偏上就扣掉</h3>
[[tilt]]
<div class="f">視線向下偏 δ″：正確讀數 = 讀數 + D × δ″ ÷ 206265</div>
<p>儀器歪多少，用<b>兩點校正法</b>（定樁法）查：先放正中間量出正確高差，再搬到靠近一端量一次，差多少就是偏了多少。</p>
<h3>水準尺歪了，讀數一定變大</h3>
[[lean]]
<div class="f">正確讀數 = 傾斜讀數 × cos θ</div>
<p>往前倒、往後倒都一樣變大，所以是<b>系統誤差</b>。做法是讓持尺的人把尺<b>前後慢慢搖</b>，讀到的<b>最小值</b>就是正確讀數。</p>
<h3>地球是彎的，光也會彎</h3>
[[earth]]
<div class="f">兩者合計 = (1 − k) D² ÷ (2R)　R ≈ 6,370 km，k ≈ 0.13</div>
<p><b class="s">地球曲率</b>讓讀數偏大，<b class="a">大氣折光</b>抵銷其中一小部分。100 m 只差 0.7 mm，1 km 會差到 7 cm。前後距離相等時也會抵銷。</p>
<h3>繞一圈回來，沒回到原點的就是閉合差</h3>
[[loop]]
<div class="f">閉合差 = 測出來的 − 應該要有的<br>容許值 = C √K　（K 是路線公里數，C 看等級）</div>
<p>誤差隨著距離的<b>平方根</b>累積，所以用 √K。C 的單位是 mm，依契約或作業規範規定，精度要求越高、數字越小。</p>
<h3>沒超過，就照距離分攤回去</h3>
[[adj]]
<div class="f">某點的改正數 = −閉合差 × (起點到該點的距離 ÷ 總長)</div>
<p>距離越長，累積的誤差越多，分到的改正也越多。超過容許值就<b>要重測</b>，不能硬分攤。</p>
<div class="exam"><b>考試怎麼問：</b>109 年第三題給上、中、下絲讀數，要修正視準軸誤差。112 年第二題是加權平均（第 44 課）。113 年第三題考閉合差公式和檢定標準。114 年第三題考水準尺傾斜。<br><b>高程基準：</b>臺灣本島用 TWVD2001，由基隆潮位站的平均海水面起算。</div>`,
pics:{
 one:{h:166,cap:'視線是水平的。前面的地比較高，所以前視讀數比較小。',draw:W=>shot(W,{bs:'讀數大',fs:'讀數小'})},
 run:{h:140,cap:'從已知點 BM 出發，每站都是後視減前視。',draw:W=>run(W,[2,3.2,2.6,4],['BM','轉點 1','轉點 2','B'])},
 mid:{h:190,cap:'視線往下偏，但前後距離一樣，兩邊低的量也一樣。',draw:W=>shot(W,{t:28,dl:'D',dr:'D',gr:10})},
 tilt:{h:190,cap:'前後距離不同，遠的那邊偏比較多，不會抵銷。',draw:W=>shot(W,{t:40,pos:.27,dl:'近',dr:'遠',gr:10})},
 lean:{h:182,cap:'同一條視線，歪的尺讀到的長度（橘）比較長。',draw:W=>{const x=W/2-10,y=160;return Ln(x-110,54,x+100,54,'mut',2,'7 4')+T(x-104,46,'水平視線',{c:'mut',z:12,a:'start'})+Ln(x,y,x,54,'add',6)+Ln(x,54,x,24,'line',6)+Ln(x,y,x+45,54,'sub',6)+Ln(x+45,54,x+57,26,'line',6)+P.ground(x,y,150)+P.arc(x,y,44,67,90,'mut',2)+T(x+13,y-50,'θ',{b:1})+T(x-10,112,'正確讀數',{b:1,c:'add',a:'end',z:13})+T(x+40,112,'傾斜讀數',{b:1,c:'sub',a:'start',z:13})}},
 earth:{h:160,cap:'水平線會離開地面。折光讓視線往下彎一點，所以實際影響比較小（誇大畫）。',draw:W=>{const w=Math.min(W-60,290),x=(W-w)/2,y=44;return P.path(`M${x} ${y+24}Q${x+w*.5} ${y+30} ${x+w} ${y+94}`,{s:'ink',w:3})+Ln(x,y,x+w,y,'sub',2.5,'6 4')+P.path(`M${x} ${y}Q${x+w*.5} ${y} ${x+w} ${y+16}`,{s:'add',w:3})+staff(x+w,y+94,106)+T(x+w*.55,y-8,'水平線',{b:1,c:'sub',z:12.5})+T(x+w*.45,y+24,'實際視線',{b:1,c:'add',z:12.5})+T(x+w*.32,y+62,'地面',{b:1,z:12.5})}},
 loop:{h:172,cap:'從 A 出發，繞一圈回到 A。高差加起來應該是 0。',draw:W=>{const x=W/2,q=[[x-88,122],[x-44,38],[x+62,34],[x+92,112]];return q.map((p,i)=>{const n=q[(i+1)%4],k=.82;return arrow(p[0]+(n[0]-p[0])*(1-k),p[1]+(n[1]-p[1])*(1-k),p[0]+(n[0]-p[0])*k,p[1]+(n[1]-p[1])*k,i===3?'sub':'add',3)}).join('')+q.map((p,i)=>S.pt(...p,'ABCD'[i],[-1,-1,1,1][i],[.6,-.6,-.6,.6][i])).join('')+T(x,82,'Σ 高差 = 0 ？',{b:1})+T(x,150,'差多少 = 閉合差',{b:1,c:'sub',z:13})}},
 adj:{h:158,cap:'閉合差像樓梯一樣，走越遠累積越多。改正也照距離分。',draw:W=>{const w=Math.min(W-90,270),x=(W-w)/2-8,y=122;return P.poly([[x,y],[x+w,y],[x+w,y-78]],{f:'sub',o:.2,s:'sub',w:2.5})+Ln(x+w*.4,y,x+w*.4,y-31,'add',4)+T(x+w*.4-32,y-44,'該點分到的',{b:1,c:'add',z:12.5})+T(x+w+8,y-34,'閉合差',{b:1,c:'sub',z:12.5,a:'start'})+T(x,y+18,'起點',{b:1,z:12.5})+T(x+w,y+18,'終點',{b:1,z:12.5})}}},
demo:{h:190,aria:'改變前後視距離，看視準軸誤差的影響',ctl:[{id:'b',label:'後視距離',unit:'m',min:10,max:90,step:5,v:20},{id:'f',label:'前視距離',unit:'m',min:10,max:90,step:5,v:70}],
 draw:(v,W)=>shot(W,{t:44*(v.b+v.f)/180,pos:v.b/(v.b+v.f),dl:`${v.b} m`,dr:`${v.f} m`,gr:10}),
 read:v=>{const a=v.b*3e4/RHO,b=v.f*3e4/RHO;return `<span>後視少讀 <b class="a">${num(a,1)}</b> mm</span><span>前視少讀 <b class="s">${num(b,1)}</b> mm</span><span>高差錯了 <b>${num(Math.abs(a-b),1)}</b> mm</span><span>視線向下偏 30″</span>`}},
think:[
 {q:'後視 1.250 m、前視 1.780 m，前面的點比較高還是比較低？',opts:['比較高','比較低','一樣高'],a:1,why:'1.250 − 1.780 = −0.530 m。前視讀數大，表示地面低。'},
 {q:'路線從 1 km 變成 4 km，容許閉合差會變幾倍？',opts:['2 倍','4 倍','不變'],a:0,why:'用 √K 算，√4 = 2。'}],
guide:{prompt:'<b>109 年工程測量第三題。</b>水準儀視準軸<b>向下偏 30″</b>，視距常數 100。後視上、中、下絲讀數 <b>1.038、0.950、0.862 m</b>；前視 <b>1.260、1.010、0.760 m</b>。求兩點的高程差。',
 fig:{h:190,aria:'前後視距離不同',draw:W=>shot(W,{t:40,pos:.27,dl:'後視',dr:'前視',gl:8,gr:0,ln:'0.950',rn:'1.010'})},
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const s=(cap,o,over)=>M.fig(186,cap,W=>{const w=Math.min(W-70,280),x=(W-w)/2;return shot(W,{t:40,pos:.27,gl:8,gr:0,...o})+over({x,c:x+w*.27,r:x+w})}),d=(a,b)=>P.dim(a,170,b,170,'?',{c:'sub'});
  return [s('*水準儀到後視尺*的距離。視距＝（上絲 − 下絲）× 100。',{},q=>d(q.x,q.c)),s('*水準儀到前視尺*的距離，一樣用上、下絲的差。',{},q=>d(q.c,q.r)),
   s('視線偏低，讀數比*水平線*少了一小段。後視比較近，少得不多。',{},q=>Ln(q.x,58,q.x,68.8,'sub',7)+T(q.x+12,86,'少了 ?',{c:'sub',b:1,a:'start'})),
   s('前視比較遠，*偏掉的量*也比較大。',{},q=>Ln(q.r,58,q.r,87.2,'sub',7)+T(q.r-12,104,'少了 ?',{c:'sub',b:1,a:'end'})),
   s('後視讀數 − 前視讀數，就是*兩點地面的高低差*。',{t:0,bs:'後視',fs:'前視',ln:'後',rn:'前'},q=>Ln(q.x+10,130,q.r,130,'mut',1.2,'4 4')+Ln(q.r-14,130,q.r-14,138,'sub',6)+T(q.r-24,127,'?',{c:'sub',b:1,a:'end',z:15}))]})())(Beam,Pic,Mark),
 steps:[
  {ask:'後視距離是多少？',unit:'m',answer:17.6,d:1,hints:['100 × (1.038 − 0.862)。'],why:'17.6 m'},
  {ask:'前視距離是多少？',unit:'m',answer:50,d:1,hints:['100 × (1.260 − 0.760)。'],why:'50 m，前後差很多，誤差不會抵銷'},
  {ask:'後視讀數要加多少？',unit:'mm',answer:2.559816,d:2,hints:['17,600 mm × 30 ÷ 206265。'],why:'2.56 mm。視線向下偏，讀數太小，要加回去'},
  {ask:'前視讀數要加多少？',unit:'mm',answer:7.272205,d:2,hints:['50,000 mm × 30 ÷ 206265。'],why:'7.27 mm'},
  {ask:'修正後的高程差是多少？（後視 − 前視）',unit:'m',answer:-.064712,d:4,tol:.0002,hints:['(0.950 + 0.00256) − (1.010 + 0.00727)。'],why:'−0.0647 m，前視點比較低',traps:[{v:-.06,say:'還沒修正視準軸誤差。'},{v:-.055288,say:'修正的方向反了。視線偏下，讀數要加。'}]}]},
practice:[
 {name:'一站一站算高程',make(r){const H=r.step(10,120,.001),bs=[0,0,0].map(()=>r.step(.6,2.6,.001)),fs=[0,0,0].map(()=>r.step(.6,2.6,.001)),h=[H];bs.forEach((b,i)=>h.push(h[i]+b-fs[i]));return{
  data:{H,bs,fs},prompt:`已知 BM 高程 <b>${f3(H)} m</b>。各站讀數（m）：<br>第 1 站：後視 BM <b>${f3(bs[0])}</b>，前視轉點 1 <b>${f3(fs[0])}</b><br>第 2 站：後視轉點 1 <b>${f3(bs[1])}</b>，前視轉點 2 <b>${f3(fs[1])}</b><br>第 3 站：後視轉點 2 <b>${f3(bs[2])}</b>，前視 B <b>${f3(fs[2])}</b><br>求轉點 1、轉點 2、B 的高程。（圖只表示順序）`,fig:{h:140,aria:'水準路線（示意，不代表實際高低）',draw:W=>run(W,[2,3.2,2.6,4],['BM','轉點 1','轉點 2','B'])},
  fields:[1,2,3].map(i=>({label:['','轉點 1','轉點 2','B'][i],unit:'m',answer:h[i],d:3,tol:.0015,traps:[{v:h[i-1]-bs[i-1]+fs[i-1],say:'方向反了，是後視減前視。'}].filter(z=>Math.abs(z.v-h[i])>.005)})),
  solution:[0,1,2].map(i=>`${f3(h[i])} + ${f3(bs[i])} − ${f3(fs[i])} = <b>${f3(h[i+1])} m</b>`).concat(`檢核：Σ後視 − Σ前視 = ${f3(bs.reduce((a,b)=>a+b))} − ${f3(fs.reduce((a,b)=>a+b))} = ${sg(h[3]-H)}，等於 ${f3(h[3])} − ${f3(H)}`)}}},
 {name:'視準軸誤差修正（考題型）',make(r){const e=r.pick([10,15,20,25,30,40]),dn=r.pick([true,false]),a=r.step(.05,.2,.002),b=r.step(.25,.44,.002),[p,q]=r.pick([[a,b],[b,a]]),mb=r.step(.9,1.8,.001),mf=r.step(.9,1.8,.001),k=dn?1:-1,db=200*p,df=200*q,cb=k*db*e/RHO,cf=k*df*e/RHO,h=mb+cb-mf-cf;return{
  data:{e,k,p,q,mb,mf},prompt:`水準儀視準軸<b>向${dn?'下':'上'}偏 ${e}″</b>，視距常數 100。後視上、中、下絲讀數 <b>${f3(mb+p)}、${f3(mb)}、${f3(mb-p)} m</b>；前視 <b>${f3(mf+q)}、${f3(mf)}、${f3(mf-q)} m</b>。求後視距離、前視距離、修正後的高程差（後視 − 前視）。`,fig:{h:190,aria:'前後視距離不同',draw:W=>shot(W,{t:k*(dn?40:30),pos:db/(db+df),dl:'後視',dr:'前視',gl:mb<mf?8:0,gr:mb<mf?0:10,ln:f3(mb),rn:f3(mf)})},
  fields:[{label:'後視距離',unit:'m',answer:db,d:1},{label:'前視距離',unit:'m',answer:df,d:1},{label:'修正後高程差',unit:'m',answer:h,d:4,tol:.0002,traps:[{v:mb-mf,say:'還沒修正視準軸誤差。'},{v:mb-cb-mf+cf,say:`修正的方向反了。視線偏${dn?'下，讀數要加':'上，讀數要減'}。`}].filter(z=>Math.abs(z.v-h)>.0005)}],
  solution:[`後視距離 = 100 × ${f3(2*p)} = <b>${num(db,1)} m</b>，前視距離 = 100 × ${f3(2*q)} = <b>${num(df,1)} m</b>`,`後視修正 = ${num(db,1)} × ${e} ÷ 206265 = ${Math.abs(cb).toFixed(5)} m，前視修正 = ${Math.abs(cf).toFixed(5)} m`,`視線偏${dn?'下，讀數太小，要加回去':'上，讀數太大，要扣掉'}`,`高程差 = (${f3(mb)} ${dn?'+':'−'} ${Math.abs(cb).toFixed(5)}) − (${f3(mf)} ${dn?'+':'−'} ${Math.abs(cf).toFixed(5)}) = <b>${h.toFixed(4)} m</b>`]}}},
 {name:'閉合差與分攤',make(r){const C=r.pick([10,12,15,20]),L=[r.step(.3,1.5,.1),r.step(.3,1.5,.1),r.step(.3,1.5,.1)],K=+(L[0]+L[1]+L[2]).toFixed(1),al=C*Math.sqrt(K),A=r.step(10,80,.001),d=[0,0,0].map(()=>r.pick([-1,1])*r.step(.3,4,.001)),w=Math.max(3,Math.round(al*r.pick([.3,.45,.6,.75,.9])))*r.pick([-1,1]),B=+(A+d[0]+d[1]+d[2]-w/1000).toFixed(3),c=s=>-w/1000*s/K,h1=A+d[0]+c(L[0]),h2=A+d[0]+d[1]+c(L[0]+L[1]);return{
  data:{C,L,A,B,d},prompt:`水準路線從已知點 A（<b>${f3(A)} m</b>）經過 1、2 兩點，連到已知點 B（<b>${f3(B)} m</b>）：<br>A→1：高差 <b>${sg(d[0])} m</b>，<b>${L[0].toFixed(1)} km</b><br>1→2：高差 <b>${sg(d[1])} m</b>，<b>${L[1].toFixed(1)} km</b><br>2→B：高差 <b>${sg(d[2])} m</b>，<b>${L[2].toFixed(1)} km</b><br>容許閉合差 <b>±${C} mm √K</b>。求閉合差（測出來的 − 已知的）、容許值、照距離分攤後 1 和 2 的高程。（圖只表示順序）`,fig:{h:158,aria:'附合水準路線（示意，不代表實際高低）',draw:W=>run(W,[2,3,2.5,3.8],['A','1','2','B'],{end:true,seg:L.map(v=>`${v.toFixed(1)} km`)})},
  fields:[{label:'閉合差',unit:'mm',answer:w,d:1,tol:.6},{label:'容許值（±）',unit:'mm',answer:al,d:1,traps:[{v:C*K,say:'要乘 √K，不是乘 K。'}].filter(z=>Math.abs(z.v-al)>.02*al)},{label:'1 的高程',unit:'m',answer:h1,d:4,tol:.0006,traps:[{v:A+d[0]-c(L[0]),say:'改正數的正負號要跟閉合差相反。'}].filter(z=>Math.abs(z.v-h1)>.0013)},{label:'2 的高程',unit:'m',answer:h2,d:4,tol:.0006,traps:[{v:A+d[0]+d[1]+c(L[1]),say:'改正數會累積，要用起點到 2 的總距離。'},{v:A+d[0]+d[1],say:'還沒分攤閉合差。'}].filter(z=>Math.abs(z.v-h2)>.0013)}],
  solution:[`Σ高差 = ${sg(d[0]+d[1]+d[2])}，應該是 ${sg(B-A)}，閉合差 = <b>${w<0?'−':'+'}${Math.abs(w)} mm</b>`,`容許值 = ${C} × √${K.toFixed(1)} = <b>${num(al,1)} mm</b>，沒有超過，可以分攤`,`1 的改正 = ${w<0?'+':'−'}${Math.abs(w)} × ${L[0].toFixed(1)} ÷ ${K.toFixed(1)} = ${(c(L[0])*1000).toFixed(1).replace('-','−')} mm，高程 = <b>${h1.toFixed(4)} m</b>`,`2 的改正 = ${w<0?'+':'−'}${Math.abs(w)} × ${(L[0]+L[1]).toFixed(1)} ÷ ${K.toFixed(1)} = ${(c(L[0]+L[1])*1000).toFixed(1).replace('-','−')} mm，高程 = <b>${h2.toFixed(4)} m</b>`]}}}
]});
}
