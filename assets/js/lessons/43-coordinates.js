/* 第 43 課：坐標、方位角與全測站。坐標系統依基本測量實施規則（TWD97） */
{
const P=Pic,{num,T,Ln,arrow}=Beam,S=Survey,{sin,cos,dms,both,inv,fwd,norm,fit,pt,north,sweep}=S;
const f3=v=>v.toFixed(3),QN=['東北','東南','西南','西北'];
// 從 A 指向方位角 az 的一條線，加上東西、南北分量
const comp=(W,az,o={})=>{const cx=W/2-(o.off??0),cy=o.cy??104,L=o.L??78,x=cx+L*sin(az),y=cy-L*cos(az);return Ln(cx-92,cy,cx+92,cy,'line',1.5)+Ln(cx,cy+84,cx,cy-82,'line',1.5)+T(cx,cy-88,'N 北',{c:'mut',b:1,z:12.5})+T(cx+98,cy+5,'E 東',{c:'mut',b:1,z:12.5,a:'start'})+(o.comp===false?'':Ln(cx,y,x,y,'sub',4)+Ln(cx,cy,cx,y,'add',4))+arrow(cx,cy,x,y,'ink',3)+sweep(cx,cy,30,az,'mut')+P.dot(cx,cy,4)};
const polar=(W,A,B,C,o={})=>{const q=fit(W,186,[A,B,C],{mx:52,my:34,max:210}),[a,b,c]=[A,B,C].map(q),m=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3],lab=(p,t,k)=>{const d=Math.hypot(p[0]-m[0],p[1]-m[1])||1;return pt(...p,t,(p[0]-m[0])/d,(p[1]-m[1])/d,k)},z1=inv(A,B).az,z2=norm(inv(A,C).az);return Ln(...a,...b,'add',3)+Ln(...a,...c,'sub',3)+P.turn(...a,26,90-z1,90-z1-norm(z2-z1),'ink',2.5)+lab(a,'A')+lab(b,'B','add')+lab(c,'C','sub')+north(20,48,26)};
const zen=(W,z,o={})=>{const x=W/2-92,y=o.y??128,L=170,h=(90-z)*2.6,X=x+L,Y=y-Math.max(-34,Math.min(80,h));return Ln(x,y,X+14,y,'line',1.5)+arrow(x,y,x,y-92,'mut',2.5)+T(x,y-99,'天頂',{c:'mut',b:1,z:12.5})+Ln(x,y,X,Y,'ink',3)+Ln(x,y,X,y,'add',4)+Ln(X,y,X,Y,'sub',4)+P.arc(x,y,34,90,S.deg(Math.atan2(y-Y,L)),'mut',2)+T(x+38,y-44,o.z??'天頂距 Z',{b:1,z:12.5,a:'start'})+T((x+X)/2,y+(Y>y?-10:20),o.hd??'平距 = S sin Z',{b:1,c:'add',z:12.5})+T(X-4,Math.min(y,Y)-9,o.vd??'S cos Z',{b:1,c:'sub',z:12.5})};
const GA=[200,50],GB=[783,156],GC=fwd(GA,235.195154,298.741478);
Lessons.add({
id:'43-coordinates',no:43,unit:'工程測量',title:'坐標、方位角與全測站',goal:'用距離和方位角算坐標，也會反過來由坐標算距離和方位角。',mins:60,
see:`
<h3>一個點的位置：往東多少、往北多少</h3>
[[en]]
<p>測量用 <b class="s">E（橫坐標，往東）</b>和 <b class="a">N（縱坐標，往北）</b>。臺灣的平面坐標系統叫 <b>TWD97</b>，本島的中央子午線是東經 121 度，E 都加了 250,000 m，所以不會出現負的。</p>
<h3>方位角：從北方開始，順時針轉</h3>
[[az]]
<p>北是 0°、東 90°、南 180°、西 270°。這跟數學課從右邊開始、逆時針轉的角度<b>完全不一樣</b>。</p>
<h3>1 度 = 60 分，1 分 = 60 秒</h3>
[[dms]]
<div class="f">十進位度數 = 度 + 分 ÷ 60 + 秒 ÷ 3600</div>
<p>計算機的 <b>°′″</b> 鍵可以直接輸入。這個單元的答案填<b>十進位度數</b>，用電腦也可以直接打 79°41′43″。</p>
<h3>正算：有距離和方位角，算坐標</h3>
[[fwd]]
<div class="f"><b class="s">ΔE = S sin(方位角)</b><br><b class="a">ΔN = S cos(方位角)</b></div>
<p>因為角度從<b>北</b>量起，北方是鄰邊，所以 N 配 cos、E 配 sin。超過 90° 時，計算機會自己算出負號，直接代就好。</p>
<h3>反算：有兩點坐標，算距離和方位角</h3>
[[inv]]
<div class="f">S = √(ΔE² + ΔN²)<br>θ = tan⁻¹(|ΔE| ÷ |ΔN|)</div>
<p>計算機只給 0～90° 的 θ，要自己看<b>在哪個方向</b>：東北 θ、東南 180° − θ、西南 180° + θ、西北 360° − θ。<b>先畫圖</b>最不容易錯。</p>
<h3>轉一個角，方位角就加上去</h3>
[[turn]]
<div class="f">AC 方位角 = AB 方位角 + 順時針水平角</div>
<p>全測站在 A，先瞄準已知點 B（叫<b>後視</b>）歸零，再順時針轉到 C。超過 360° 就減 360°。從 B 看 A 的方位角，跟從 A 看 B 差 180°。</p>
<h3>斜的距離要先變成水平距離</h3>
[[zen]]
<div class="f"><b class="a">平距 = S sin Z</b>，<b class="s">高差 = S cos Z</b><br>B 高程 = A 高程 + 儀器高 + S cos Z − 稜鏡高</div>
<p><b>天頂距 Z</b> 從正上方往下量。Z = 90° 是水平，大於 90° 是往下看，這時 cos Z 是負的。</p>
<h3>有三個「北」</h3>
[[norths]]
<dl class="parts">
<dt>真北</dt><dd>沿著經線指向北極</dd>
<dt><b class="s">磁北</b></dt><dd>指北針指的方向。跟真北的夾角叫<b>磁偏角</b>，因為地磁極不在北極，而且每年會變</dd>
<dt><b class="a">坐標北</b></dt><dd>地圖方格的直線方向。跟真北的夾角叫<b>製圖角</b>（子午線收斂角），因為經線會往北極收攏，方格線卻是平行的</dd></dl>
<p>知道這兩個角，才能在指北針、地圖和真正的北方之間換算。離中央子午線越遠，製圖角越大；在中央子午線上是 0。</p>
<div class="exam"><b>考試怎麼問：</b>110 年第一題就是「後視、轉角、量斜距，求坐標」。114 年第一題考磁偏角和製圖角的定義、成因、用途。<br><b>順序：</b>題目有時寫 (N, E)，有時寫 (E, N)，先看清楚再代。</div>`,
pics:{
 en:{h:176,cap:'先往東走 E，再往北走 N。',draw:W=>{const x=W/2-92,y=146;return arrow(x,y,x+196,y,'mut',2)+arrow(x,y,x,20,'mut',2)+T(x+196,y+19,'E 東',{c:'mut',b:1,a:'end'})+T(x+8,24,'N 北',{c:'mut',b:1,a:'start'})+Ln(x,y,x+130,y,'sub',5)+Ln(x+130,y,x+130,58,'add',5)+pt(x+130,58,'P（E, N）',0,-1.3)+T(x+65,y-10,'E',{b:1,c:'sub'})+T(x+140,106,'N',{b:1,c:'add',a:'start'})}},
 az:{h:196,cap:'橘色弧線就是方位角，這條線大約是 130°。',draw:W=>{const x=W/2,y=100;return Ln(x-74,y,x+74,y,'line',1.5)+Ln(x,y-70,x,y+70,'line',1.5)+['北 0°','東 90°','南 180°','西 270°'].map((t,i)=>T(x+[0,82,0,-82][i],y+[-78,5,86,5][i],t,{b:1,z:12.5,c:'mut',a:['middle','start','middle','end'][i]})).join('')+arrow(x,y,x+66*sin(130),y-66*cos(130),'ink',3.5)+sweep(x,y,34,130)}},
 dms:{h:112,cap:'角度跟時間一樣，用 60 進位。',draw:W=>{const w=Math.min(W-20,320),x=(W-w)/2;return ['79°','41′','43″'].map((t,i)=>P.box(x+i*w/3+4,14,w/3-8,38,{s:['ink','add','sub'][i],w:2.5})+T(x+(i+.5)*w/3,39,t,{b:1,z:17,c:['ink','add','sub'][i]})+T(x+(i+.5)*w/3,76,['79','41 ÷ 60','43 ÷ 3600'][i],{b:1,z:13,c:['ink','add','sub'][i]})).join('')+[1,2].map(i=>T(x+i*w/3,76,'+',{b:1})).join('')+T(W/2,103,'= 79.6953°',{b:1,z:15})}},
 fwd:{h:198,cap:'角度從北邊量，所以往北的那段是鄰邊，用 cos。',draw:W=>comp(W,52,{cy:118,L:92,off:30})+T(W/2-30+36,118-66,'ΔE',{b:1,c:'sub'})+T(W/2-30-10,118-24,'ΔN',{b:1,c:'add',a:'end'})+T(W/2-30+54,118-22,'S',{b:1})},
 inv:{h:264,cap:'同樣的 θ，在四個方向，換算出來的方位角都不一樣。',draw:W=>[45,135,225,315].map((a,i)=>{const x=W/2+[1,1,-1,-1][i]*Math.min(74,W/4),y=[56,182,182,56][i],s=[30,150,210,330][i],X=x+44*sin(s),Y=y-44*cos(s);return Ln(x,y-(i%3?14:46),x,y+(i%3?46:14),'line',1.5)+Ln(x-36,y,x+36,y,'line',1.5)+arrow(x,y,X,Y,'ink',3)+P.arc(x,y,22,...[[60,90],[-90,-60],[-120,-90],[90,120]][i],'sub',2.5)+T(x,y+(i%3?64:34),['θ','180° − θ','180° + θ','360° − θ'][i],{b:1,c:'add',z:13})+T(x,y+(i%3?80:50),QN[i],{c:'mut',z:12})}).join('')},
 turn:{h:186,cap:'藍線是後視已知點 B，順時針轉到橘線的 C。',draw:W=>polar(W,[0,0],[50,64],[96,-26])},
 zen:{h:160,cap:'天頂距從正上方量下來。藍色是平距，橘色是高差。',draw:W=>zen(W,72)},
 norths:{h:178,cap:'三個北的方向（角度誇大畫）。臺灣的磁北目前大約偏西 4～5 度，使用前要查最新數值。',draw:W=>{const x=W/2,y=158;return arrow(x,y,x,28,'ink',3)+T(x,20,'真北',{b:1})+arrow(x,y,x-54,42,'sub',3)+T(x-60,34,'磁北',{b:1,c:'sub',a:'end'})+arrow(x,y,x+42,38,'add',3)+T(x+48,32,'坐標北',{b:1,c:'add',a:'start'})+P.arc(x,y,70,90,115,'sub',2.5)+P.arc(x,y,84,71,90,'add',2.5)+T(x-40,y-66,'磁偏角',{b:1,c:'sub',z:12.5,a:'end'})+T(x+36,y-76,'製圖角',{b:1,c:'add',z:12.5,a:'start'})}}},
demo:{h:202,aria:'改變方位角與距離，看東西和南北分量',ctl:[{id:'a',label:'方位角',unit:'°',min:0,max:355,step:5,v:130},{id:'s',label:'距離 S',unit:'m',min:50,max:200,step:10,v:100}],
 draw:(v,W)=>comp(W,v.a,{L:82*v.s/200,cy:106}),
 read:v=>`<span>ΔE = <b class="s">${num(v.s*sin(v.a),1)}</b> m</span><span>ΔN = <b class="a">${num(v.s*cos(v.a),1)}</b> m</span><span>${v.a%90===0?'剛好在軸上':QN[Math.floor(v.a/90)]+'方向'}</span>`},
think:[
 {q:'A 到 B 的方位角是 70°，B 到 A 的方位角是多少？',opts:['70°','110°','250°'],a:2,why:'方向相反，差 180°：70 + 180 = 250°。'},
 {q:'某條線往東南方向走，ΔE 和 ΔN 的正負號是？',opts:['E 正、N 正','E 正、N 負','E 負、N 負'],a:1,why:'往東所以 E 正，往南所以 N 負。算完用這個檢查一次。'}],
guide:{prompt:'<b>110 年工程測量第一題（坐標部分）。</b>A (E, N) = <b>(200.000, 50.000)</b>、B = <b>(783.000, 156.000) m</b>。全測站設在 A，後視 B 歸零，順時針轉到 C，水平角 <b>155°30′00″</b>、天頂距 <b>95°15′00″</b>、斜距 <b>300.000 m</b>。求 C 點坐標。（角度填十進位度數）',
 fig:{h:186,aria:'A、B、C 三點的位置',draw:W=>polar(W,GA,GB,GC)},
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>[
   M.compass('方位角：從 ~正北~ 開始，*順時針*轉到 AB 的方向。',[[79.7,'B','add']],[[0,79.7,'?']]),
   M.compass('AB 的方位角再加上 ~水平角 155°30′~，就是 *AC 的方位角*。',[[79.7,'B','add'],[235.2,'C','sub']],[[79.7,235.2,'155.5°','add',24],[0,235.2,'','sub',55]]),
   M.fig(142,'斜著量的 ~300 m~，換成*水平的距離*。天頂距是從正上方往下量的角度。',W=>{const x=W/2-88,y=78,X=x+176;return arrow(x,y,x,y-62,'mut',2.5)+T(x+4,12,'天頂',{c:'mut',b:1,z:12.5})+P.arc(x,y,34,90,-12,'mut',2)+T(x+38,y-26,'95°15′',{b:1,z:12.5,a:'start'})+Ln(x,y,X,y+38,'add',3.5)+Ln(x,y,X,y,'sub',5)+Ln(X,y,X,y+38,'mut',1.5,'4 4')+P.dot(x,y,4)+T(x-9,y+5,'A',{b:1,a:'end'})+T(X+9,y+43,'C',{b:1,a:'start'})+T(X-34,y-9,'平距 ?',{c:'sub',b:1})+T((x+X)/2-8,y+42,'斜距 300 m',{c:'add',b:1,z:12.5})}),
   M.compass('從 A 到 C，*東西方向*走了多少？往西走是負的。',[[235.2,'C','add']],[],({x,y,pt})=>Ln(x,y,pt(235.2)[0],y,'sub',5.5)+Ln(pt(235.2)[0],y,...pt(235.2),'mut',1.5,'4 4')+T((x+pt(235.2)[0])/2,y-9,'ΔE ?',{c:'sub',b:1})),
   M.compass('從 A 到 C，*南北方向*走了多少？往南走是負的。',[[235.2,'C','add']],[],({x,y,pt})=>Ln(x,y,x,pt(235.2)[1],'sub',5.5)+Ln(x,pt(235.2)[1],...pt(235.2),'mut',1.5,'4 4')+T(x+10,y+26,'ΔN ?',{c:'sub',b:1,a:'start'}))])())(Beam,Pic,Mark),
 steps:[
  {ask:'AB 的方位角是多少？',unit:'°',answer:79.695154,d:4,tol:.002,hints:['ΔE = 583，ΔN = 106，都是正的，在東北方向。','tan⁻¹(583 ÷ 106)。'],why:'79.6952°（79°41′43″）',traps:[{v:10.304846,say:'這是從東邊量的角。方位角從北邊量：tan⁻¹(ΔE ÷ ΔN)。'}]},
  {ask:'AC 的方位角是多少？',unit:'°',answer:235.195154,d:4,tol:.002,hints:['AB 方位角 + 155.5°。'],why:'235.1952°，在西南方向'},
  {ask:'AC 的平距是多少？',unit:'m',answer:298.741478,d:3,tol:.01,hints:['300 × sin 95.25°。'],why:'298.741 m',traps:[{v:300*cos(95.25),say:'這是高差。平距用 sin。'}]},
  {ask:'C 點的 E 坐標是多少？',unit:'m',answer:-45.296906,d:3,tol:.02,hints:['200 + 298.741 × sin 235.1952°。'],why:'200 − 245.297 = −45.297 m'},
  {ask:'C 點的 N 坐標是多少？',unit:'m',answer:-120.516564,d:3,tol:.02,hints:['50 + 298.741 × cos 235.1952°。'],why:'50 − 170.517 = −120.517 m。中誤差在下一課學'}]},
practice:[
 {name:'坐標反算',make(r){const A=[r.step(200,900,.01),r.step(200,900,.01)],dE=r.pick([-1,1])*r.step(40,420,.01),dN=r.pick([-1,1])*r.step(40,420,.01),B=[+(A[0]+dE).toFixed(2),+(A[1]+dN).toFixed(2)],q=inv(A,B),th=S.deg(Math.atan(Math.abs(dE/dN))),k=dE>0?(dN>0?0:1):(dN>0?3:2);return{
  data:{A,B},prompt:`已知 A (E, N) = <b>(${A[0].toFixed(2)}, ${A[1].toFixed(2)})</b>、B = <b>(${B[0].toFixed(2)}, ${B[1].toFixed(2)}) m</b>。求 AB 的水平距離，以及從 A 到 B 的方位角。（角度填十進位度數）`,fig:{h:178,aria:'A 點和方向示意',draw:W=>{const x=W/2,y=92;return Ln(x-74,y,x+74,y,'line',1.5)+Ln(x,y-62,x,y+62,'line',1.5)+T(x,y-70,'N 北',{c:'mut',b:1,z:12.5})+T(x+80,y+5,'E 東',{c:'mut',b:1,z:12.5,a:'start'})+pt(x,y,'A',-1,1)+T(x,y+80,'B 在哪個方向？先判斷',{b:1,z:12.5})}},
  fields:[{label:'距離',unit:'m',answer:q.s,d:3,tol:.01},{label:'方位角',unit:'°',answer:q.az,d:4,tol:.002,traps:[{v:th,say:'計算機只給銳角，還要看在哪個方向。'},{v:norm(q.az+180),say:'方向相反了。ΔE、ΔN 要用 B 減 A。'},{v:norm(90-q.az),say:'方位角從北邊量，用 ΔE ÷ ΔN。'}].filter(z=>Math.abs(z.v-q.az)>.01)}],
  solution:[`ΔE = ${dE.toFixed(2).replace('-','−')}，ΔN = ${dN.toFixed(2).replace('-','−')} m`,`S = √(${Math.abs(dE).toFixed(2)}² + ${Math.abs(dN).toFixed(2)}²) = <b>${f3(q.s)} m</b>`,`θ = tan⁻¹(${Math.abs(dE).toFixed(2)} ÷ ${Math.abs(dN).toFixed(2)}) = ${th.toFixed(4)}°`,`在${QN[k]}方向，方位角 = ${['θ','180° − θ','180° + θ','360° − θ'][k]} = <b>${both(q.az)}</b>`],solFig:{h:202,aria:'AB 的方向',draw:W=>comp(W,q.az,{cy:106})}}}},
 {name:'後視、轉角、量斜距（考題型）',make(r){const A=[r.step(100,900,1),r.step(100,900,1)],z0=r.int(0,35)*10+r.int(1,9),h=r.int(60*180,290*180)*20/3600,z=r.pick([r.int(81*60,88*60),r.int(92*60,97*60)])/60,s=r.step(80,320,.01),az=norm(z0+h),hd=s*sin(z),C=fwd(A,az,hd);return{
  data:{A,z0,h,z,s},prompt:`全測站設在 A (E, N) = <b>(${f3(A[0])}, ${f3(A[1])}) m</b>，後視 B 歸零（AB 方位角 <b>${dms(z0)}</b>），順時針轉到 C。水平角 <b>${dms(h)}</b>、天頂距 <b>${dms(z)}</b>、斜距 <b>${s.toFixed(2)} m</b>。求平距和 C 點坐標。`,fig:{h:186,aria:'A、B、C 三點的位置',draw:W=>polar(W,[0,0],fwd([0,0],z0,90),fwd([0,0],az,90))},
  fields:[{label:'平距',unit:'m',answer:hd,d:3,tol:.01,traps:[{v:s*Math.abs(cos(z)),say:'這是高差。平距用 S sin Z。'}]},{label:'E<sub>C</sub>',unit:'m',answer:C[0],d:3,tol:.02,traps:[{v:A[0]+hd*cos(az),say:'E 用 sin，N 用 cos。'},{v:A[0]+s*sin(az),say:'要用平距，不是斜距。'},{v:A[0]+hd*sin(z0-h),say:'順時針轉，角度要用加的。'}].filter(t=>Math.abs(t.v-C[0])>.05)},{label:'N<sub>C</sub>',unit:'m',answer:C[1],d:3,tol:.02,traps:[{v:A[1]+hd*sin(az),say:'E 用 sin，N 用 cos。'},{v:A[1]+s*cos(az),say:'要用平距，不是斜距。'}].filter(t=>Math.abs(t.v-C[1])>.05)}],
  solution:[`平距 = ${s.toFixed(2)} × sin ${z.toFixed(4)}° = <b>${f3(hd)} m</b>`,`AC 方位角 = ${z0} + ${h.toFixed(4)}${z0+h>=360?' − 360':''} = ${both(az)}`,`E = ${f3(A[0])} + ${f3(hd)} × sin ${az.toFixed(4)}° = <b>${f3(C[0])} m</b>`,`N = ${f3(A[1])} + ${f3(hd)} × cos ${az.toFixed(4)}° = <b>${f3(C[1])} m</b>`]}}},
 {name:'三角高程',make(r){const H=r.step(20,300,.001),i=r.step(1.4,1.65,.001),t=r.step(1.5,2.4,.05),z=r.pick([r.int(78*180,88*180),r.int(92*180,99*180)])*20/3600,s=r.step(60,280,.01),v=s*cos(z),B=H+i+v-t;return{
  data:{H,i,t,z,s},prompt:`全測站設在 A，A 高程 <b>${f3(H)} m</b>，儀器高 <b>${f3(i)} m</b>。瞄準 B 點的稜鏡，稜鏡高 <b>${t.toFixed(2)} m</b>，天頂距 <b>${dms(z)}</b>、斜距 <b>${s.toFixed(2)} m</b>。求平距、S cos Z、B 點高程。（距離短，不考慮地球曲率）`,fig:{h:176,aria:'三角高程示意',draw:W=>zen(W,z<90?74:96,{y:z<90?128:110,z:dms(z),hd:'平距',vd:'S cos Z'})},
  fields:[{label:'平距',unit:'m',answer:s*sin(z),d:3,tol:.01},{label:'S cos Z',unit:'m',answer:v,d:3,tol:.01},{label:'B 點高程',unit:'m',answer:B,d:3,tol:.01,traps:[{v:H+v,say:'還要加儀器高、減稜鏡高。'},{v:H+i-v-t,say:'天頂距大於 90° 是往下看，cos Z 是負的。'},{v:H-i+v+t,say:'儀器高要加，稜鏡高要減。'}].filter(q=>Math.abs(q.v-B)>.03)}],
  solution:[`平距 = ${s.toFixed(2)} × sin ${z.toFixed(4)}° = <b>${f3(s*sin(z))} m</b>`,`S cos Z = ${s.toFixed(2)} × cos ${z.toFixed(4)}° = <b>${f3(v)} m</b>${v<0?'（往下）':''}`,`B = ${f3(H)} + ${f3(i)} ${v<0?'−':'+'} ${f3(Math.abs(v))} − ${t.toFixed(2)} = <b>${f3(B)} m</b>`]}}}
]});
}
