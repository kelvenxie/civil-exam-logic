/* 第 47 課：路線曲線（單曲線、克羅梭、豎曲線） */
{
const P=Pic,{num,T,Ln,arrow}=Beam,S=Survey,{sin,cos,dms,both,norm,cloth,pt}=S,{rad}=P,f3=v=>v.toFixed(3);
const sta=(v,d=2)=>{const k=Math.floor(v/1000+1e-9);return `${k}K+${(v-k*1000).toFixed(d).padStart(d?4+d:3,'0')}`};
/*
 * 單曲線圖：交點在上、圓心在下。o＝{I 中心角, R 半徑（像素）, y 交點的 y, show:{…}}
 */
const crv=(W,o={})=>{const I=o.I??70,R=o.R??118,cx=W/2,ip=[cx,o.y??34],O=[cx,ip[1]+R/cos(I/2)],a=[cx-R*sin(I/2),O[1]-R*cos(I/2)],b=[cx+R*sin(I/2),a[1]],ex=(p,k)=>[p[0]+(p[0]-ip[0])*k,p[1]+(p[1]-ip[1])*k];return {ip,O,a,b,R,I,svg:Ln(...ip,...ex(a,.35),'line',2,'6 4')+Ln(...ip,...ex(b,.35),'line',2,'6 4')+Ln(...a,...ex(a,.35),'ink',3)+Ln(...b,...ex(b,.35),'ink',3)+P.arc(...O,R,90+I/2,90-I/2,'add',4.5)}};
const nm=q=>pt(...q.ip,'IP',0,-1)+pt(...q.a,'BC',-1,-.5)+pt(...q.b,'EC',1,-.5);
const full=(W,o={})=>{const q=crv(W,o),m=(a,b,k=.5)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k],t=m(q.a,q.ip);return q.svg+Ln(...q.O,...q.a,'mut',2)+Ln(...q.O,...q.b,'mut',2)+P.arc(...q.O,24,90+q.I/2,90-q.I/2,'sub',2.5)+Ln(...q.a,...q.ip,'sub',3.5)+nm(q)+P.dot(...q.O,4)+T(q.O[0],q.O[1]-32,o.I0??'I',{b:1,c:'sub'})+T(t[0]-10,t[1]-6,o.T0??'T',{b:1,c:'sub',a:'end'})+T(q.ip[0],q.O[1]-q.R+22,o.L0??'L',{b:1,c:'add'})+T(m(q.O,q.b)[0]+10,m(q.O,q.b)[1]+12,o.R0??'R',{b:1,c:'mut',a:'start'})};
// 偏角圖：起點 A 在左下，切線水平往右，曲線往上彎。d＝偏角（度）
const defl=(W,d,o={})=>{const w=Math.min(W-90,250),x=(W-w)/2-10,y=138,L=w*.86,R=L*cos(d)/sin(2*d),q=[x+R*sin(2*d),y-R*(1-cos(2*d))];let g='M';for(let i=0;i<=40;i++){const t=2*d*i/40;g+=(i?'L':'')+(x+R*sin(t)).toFixed(1)+' '+(y-R*(1-cos(t))).toFixed(1)}return Ln(x-24,y,x+w+14,y,'line',2,'6 4')+Ln(x-24,y,x,y,'ink',3)+P.path(g,{s:'add',w:4.5})+Ln(x,y,...q,'sub',3)+(o.xy?Ln(q[0],y,...q,'ink',3)+T(q[0]+9,(y+q[1])/2+6,'y',{b:1,a:'start'})+Ln(x,y+1,q[0],y+1,'ink',3)+T((x+q[0])/2+20,y+20,'x',{b:1}):'')+P.arc(x,y,62,0,d,'mut',2.5)+T(x+70,y-7,'δ',{b:1,z:15,a:'start'})+pt(x,y,o.a??'BC',-.2,1.3)+pt(...q,o.p??'P',.9,-.6)+T((x+q[0])/2-6,(y+q[1])/2-(o.up??12),o.c??'弦 c',{b:1,c:'sub',a:'end',z:13})};
const EXG=124,ex108=(W,big)=>{const cx=W/2,R=66,ip=[cx,26],k=ip[1]+R/cos(62),a=[cx-R*sin(62),k-R*cos(62)],b=[cx+R*sin(62),a[1]],m=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],s=m(a,ip,18.16/51.929),t=m(b,ip,27.61/51.929),e=p=>m(ip,p,1.7);return Ln(...ip,...e(a),'line',2,'5 4')+Ln(...ip,...e(b),'line',2,'5 4')+Ln(...a,...e(a),'ink',2.5)+Ln(...b,...e(b),'ink',2.5)+P.arc(cx,k,R,152,28,'add',4)+Ln(...a,...s,'ink',3.5)+Ln(...s,...t,'sub',3.5)+pt(...ip,'B',0,-1)+pt(...a,'A',-1,.3)+pt(...b,'C',1,.3)+pt(...s,'S',-1,-.2)+pt(...t,'T',1,-.2)+T((s[0]+t[0])/2,(s[1]+t[1])/2-9,'28.52',{b:1,c:'sub',z:12})+T((a[0]+s[0])/2-12,(a[1]+s[1])/2+2,'18.16',{b:1,z:12,a:'end'})};
Lessons.add({
id:'47-curves',no:47,unit:'工程測量',title:'路線曲線',goal:'算出彎道的起點、終點樁號，並會用偏角法放樣。',mins:75,
see:`
<h3>先認識彎道上的名字</h3>
[[names]]
<dl class="parts">
<dt>IP</dt><dd>兩條直線延長後的交點，通常不在路上</dd>
<dt>BC、EC</dt><dd>曲線的起點和終點</dd>
<dt><b class="s">I</b></dt><dd>中心角，等於路轉了幾度（外偏角）</dd>
<dt><b class="s">T</b></dt><dd>切線長：IP 到 BC，也等於 IP 到 EC</dd>
<dt><b class="a">L</b></dt><dd>曲線長：沿著路走的長度</dd></dl>
<h3>切線長和曲線長</h3>
[[tl]]
<div class="f"><b class="s">T = R tan(I ÷ 2)</b><br><b class="a">L = R × I × π ÷ 180</b></div>
<p>半徑跟切線一定垂直，所以圓心、BC、IP 是直角三角形。R 是鄰邊、T 是對邊，用 tan。</p>
<h3>樁號：從起點沿著路走多遠</h3>
[[chain]]
<div class="f">BC = IP − T<br><b>EC = BC + L</b>（不是 IP + T）</div>
<p>120K+500 表示離路線起點 120,500 m。車子走的是曲線，所以 EC 要從 BC <b>沿著曲線</b>加過去。</p>
<h3>偏角法：站在 BC，轉一個角、量一段弦</h3>
[[defl]]
<div class="f"><b>δ = 弧長 ÷ (2R)</b>（弧度）= 弧長 × 90 ÷ (πR)（度）<br><b class="s">弦長 c = 2R sin δ</b></div>
<p>偏角 δ 是圓心角的<b>一半</b>。走到 EC 時，δ 剛好是 I ÷ 2，可以拿來檢查。</p>
<h3>切線支距法：沿切線走 x，再垂直走 y</h3>
[[offset]]
<div class="f">x = R sin 2δ，y = R (1 − cos 2δ)</div>
<p>不用轉角度，適合視線被擋住、曲線又短的地方。離 BC 越遠，y 越大，誤差也越大。</p>
<h3>克羅梭：從直線慢慢轉到圓弧</h3>
[[cloth]]
<div class="f">A² = R × ℓ</div>
<p>直線的半徑是無限大，直接接圓弧會突然甩一下。<b>克羅梭曲線</b>（緩和曲線）的半徑隨著走的長度慢慢變小，方向盤可以慢慢打。A 叫<b>克羅梭參數</b>，單位是 m。</p>
<h3>上坡接下坡，用拋物線</h3>
[[vert]]
<div class="f">y = 起點高程 + g<sub>1</sub> x + (g<sub>2</sub> − g<sub>1</sub>) x² ÷ (2L)<br>最高點 x = g<sub>1</sub> L ÷ (g<sub>1</sub> − g<sub>2</sub>)</div>
<p>g 是坡度，上坡正、下坡負。坡度一路均勻地變，所以是二次曲線。最高點就是坡度變成 0 的地方（第 2 課）。</p>
<div class="exam"><b>考試怎麼問：</b>113 年第四題給 R、I 和 IP 樁號，求 T、L、BC、EC。108 年第四題要先用三角形反推半徑。108 年第二題問偏角法和切線支距法的原理。111 年第一題考克羅梭。<br><b>計算機：</b>tan(I ÷ 2) 用度數模式；算弧長要換成弧度，兩個不要混用。</div>`,
pics:{
 names:{h:200,cap:'灰虛線是直線的延長，藍線是真正的路。',draw:W=>full(W,{y:36,R:112})},
 tl:{h:200,cap:'塗色的直角三角形：R 是鄰邊，T 是對邊，角度是 I 的一半。',draw:W=>{const q=crv(W,{y:36,R:112});return P.poly([q.O,q.a,q.ip],{f:'sub',o:.16,s:'none',w:0})+q.svg+Ln(...q.O,...q.a,'ink',3.5)+Ln(...q.a,...q.ip,'sub',4)+Ln(...q.O,...q.ip,'mut',2,'5 4')+P.arc(...q.O,34,90,125,'sub',2.5)+nm(q)+T(q.O[0]-18,q.O[1]-46,'I/2',{b:1,c:'sub',z:13})+T((q.O[0]+q.a[0])/2-10,(q.O[1]+q.a[1])/2+8,'R',{b:1,a:'end'})+T((q.ip[0]+q.a[0])/2-10,(q.ip[1]+q.a[1])/2-6,'T',{b:1,c:'sub',a:'end'})}},
 chain:{h:158,cap:'走曲線（藍）比走折線（橘）短，所以 EC 不能用 IP + T。',draw:W=>{const w=Math.min(W-50,300),x=(W-w)/2,a=[x+50,112],b=[x+w-50,112],ip=[W/2,34];return Ln(x,126,...a,'ink',3)+Ln(...b,x+w,126,'ink',3)+Ln(...a,...ip,'sub',2.5,'6 4')+Ln(...ip,...b,'sub',2.5,'6 4')+P.path(`M${a[0]} ${a[1]}Q${W/2} 52 ${b[0]} ${b[1]}`,{s:'add',w:4.5})+pt(...ip,'IP',0,-1)+pt(...a,'BC',0,1.5)+pt(...b,'EC',0,1.5)+T(W/2,104,'沿著路走 L',{b:1,c:'add',z:12.5})}},
 defl:{h:168,cap:'從切線（虛線）轉 δ，往前量弦長 c，就是曲線上的點 P。',draw:W=>defl(W,22)},
 offset:{h:168,cap:'沿著切線走 x，再垂直走 y。',draw:W=>defl(W,22,{xy:true,c:''})},
 cloth:{h:170,cap:'路越往前，彎得越急。彎到半徑剛好是 R 時，接上圓弧（橘）。',draw:W=>{const w=Math.min(W-60,280),x=(W-w)/2,y=136,A=w*.52,l=w*.62,p=[];for(let i=0;i<=30;i++)p.push(cloth(A,l*i/30));const e=p.at(-1),t=l*l/2/A/A,R=A*A/l;let g='';for(let i=0;i<=16;i++){const u=t+.5*i/16;g+=(i?'L':'M')+(x+44+e[0]+R*(Math.sin(u)-Math.sin(t))).toFixed(1)+' '+(y-e[1]-R*(Math.cos(t)-Math.cos(u))).toFixed(1)}return Ln(x,y,x+44,y,'ink',4)+P.path('M'+p.map(q=>`${(x+44+q[0]).toFixed(1)} ${(y-q[1]).toFixed(1)}`).join('L'),{s:'add',w:4.5})+P.path(g,{s:'sub',w:4.5})+P.dot(x+44,y,4.5)+P.dot(x+44+e[0],y-e[1],4.5)+T(x+18,y+20,'直線',{b:1,z:13})+T(x+44+e[0]*.5,y+20,'克羅梭 ℓ',{b:1,c:'add',z:13})+T(x+44+e[0]+18,y-e[1]+4,'圓弧 R',{b:1,c:'sub',a:'start',z:13})}},
 vert:{h:158,cap:'縱斷面：上坡 g₁ 接下坡 g₂。最高點通常不在正中間。',draw:W=>{const w=Math.min(W-60,290),x=(W-w)/2,y0=112,a=.42,b=-.22,f=s=>y0-(a*s+(b-a)*s*s/2/w),m=a*w/(a-b);return Ln(x,y0,x+w/2,y0-a*w/2,'line',2,'6 4')+Ln(x+w/2,y0-a*w/2,x+w,f(w),'line',2,'6 4')+P.curve(s=>f(s-x),x,x+w,'add',4.5)+P.dot(x+m,f(m),5.5,'sub')+T(x+m,f(m)+22,'最高點',{b:1,c:'sub',z:13})+T(x+w*.16,y0-a*w*.16-16,'g₁',{b:1})+T(x+w*.88,f(w)-24,'g₂',{b:1})+P.dim(x,y0+18,x+w,y0+18,'L')}}},
demo:{h:216,aria:'改變半徑和中心角，看切線長和曲線長',ctl:[{id:'r',label:'半徑 R',unit:'m',min:100,max:600,step:25,v:450},{id:'i',label:'中心角 I',unit:'°',min:20,max:100,step:5,v:30}],
 draw:(v,W)=>full(W,{I:v.i,R:Math.min(128,118*Math.pow(v.r/450,.3),160*cos(v.i/2)),y:36}),
 read:v=>{const t=v.r*Math.tan(rad(v.i/2)),l=v.r*rad(v.i);return `<span>T = <b class="s">${num(t,1)}</b> m</span><span>L = <b class="a">${num(l,1)}</b> m</span><span>走曲線比折線少 ${num(2*t-l,1)} m</span>`}},
think:[
 {q:'半徑不變，中心角變大，切線長會怎樣？',opts:['變長','變短','不變'],a:0,why:'T = R tan(I ÷ 2)。轉得越多，IP 離曲線越遠。'},
 {q:'偏角法從 BC 測到 EC，偏角應該是多少？',opts:['I','I ÷ 2','2I'],a:1,why:'偏角是圓心角的一半。用這個檢查放樣有沒有錯。'}],
guide:{prompt:'<b>108 年工程測量第四題。</b>舊彎道圓弧 AC，起點 A 樁號 <b>80K+321.34</b>，切線交點 B 無法到達。在兩條切線上設 S、T，量得 AS = <b>18.16 m</b>、ST = <b>28.52 m</b>，∠AST = <b>135°</b>、∠STC = <b>101°</b>。新曲線中心角相同，半徑改為 <b>70 m</b>。求舊半徑、新起點樁號和新弧長。',
 fig:{h:216,aria:'舊彎道與輔助點 S、T',draw:W=>ex108(W)},
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  // 舊彎道：c＝{SB,AB,R,g} 指定顏色；沒指定的畫成灰色
  const o=(cap,on)=>M.fig(196,cap,W=>{const {sin,cos}=Survey,cx=W/2,R=66,B=[cx,28],k=B[1]+R/cos(62),A=[cx-R*sin(62),k-R*cos(62)],C=[cx+R*sin(62),A[1]],m=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],s=m(A,B,18.16/51.929),t=m(C,B,27.61/51.929),pt=Survey.pt;
   return Ln(...A,...B,'line',2.5)+Ln(...C,...B,'line',2.5)+Ln(...A,...m(B,A,1.4),'mut',2.5)+Ln(...C,...m(B,C,1.4),'mut',2.5)+P.arc(cx,k,R,152,28,'add',4)
    +(on===0?Ln(cx,k,...A,'mut',2)+Ln(cx,k,...C,'mut',2)+P.arc(cx,k,22,152,28,'sub',4)+T(cx,k-28,'γ ?',{c:'sub',b:1})+Ln(...s,...t,'line',2.5)+T(s[0]+15,s[1]-9,'45°',{z:11,c:'add',b:1,a:'start'})+T(t[0]-9,t[1]-4,'79°',{z:11,c:'add',b:1,a:'end'}):'')
    +(on===1?Ln(...s,...t,'add',4)+T(cx,s[1]+19,'28.52',{c:'add',b:1,z:12.5})+Ln(...s,...B,'sub',6)+T((s[0]+B[0])/2-12,(s[1]+B[1])/2-4,'?',{c:'sub',b:1,a:'end',z:16}):'')
    +(on===2?Ln(...A,...B,'add',4)+T((A[0]+B[0])/2-14,(A[1]+B[1])/2-4,'51.93',{c:'add',b:1,z:12.5,a:'end'})+Ln(cx,k,...A,'sub',5)+T((cx+A[0])/2+4,(k+A[1])/2+18,'R ?',{c:'sub',b:1})+Ln(cx,k,...C,'mut',2):'')
    +pt(...B,'B',0,-1)+pt(...A,'A',-1,.3)+pt(...C,'C',1,.3)+(on<2?pt(...s,'S',-1,-.2)+pt(...t,'T',1,-.2):'')});
  // 新舊曲線：B 不動，半徑變大
  const n=(cap,on)=>M.fig(212,cap,W=>{const {sin,cos}=Survey,cx=W/2,B=[cx,26],arc=(R,c,w)=>P.arc(cx,26+R/cos(62),R,152,28,c,w),e=(R,s)=>[cx+s*R*sin(62),26+R/cos(62)-R*cos(62)],b=e(92,-1),c=e(92,1),a=e(37,-1),pt=Survey.pt;return Ln(...b,...B,'line',2.5)+Ln(...c,...B,'line',2.5)+arc(37,'mut',2.5)+arc(92,on===2?'sub':'add',on===2?6:4)+(on===0?Ln(...b,...B,'sub',5):'')+(on===1?Ln(...b,...a,'sub',6):'')+pt(...B,'B',0,-1)+pt(...a,'A',-1,-.2)+pt(...b,'A′',-1,.3,on===1?'sub':'ink')+pt(...c,'C′',1,.3)+T(cx,on===2?116:128,on===2?'弧長 ?':'新曲線 R = 70',{c:on===2?'sub':'add',b:1,z:12.5})+T(cx,72,'舊',{c:'mut',z:12})+(on<2?T((on?(a[0]+b[0])/2:b[0]+36)-12,on?(a[1]+b[1])/2-2:b[1]-64,'?',{c:'sub',b:1,a:'end',z:16}):'')});
  return [o('在 S 和 T 各轉了 ~45°~ 和 ~79°~，加起來就是*整個彎道轉的角度*。',0),o('B 點到不了，用三角形 SBT 算出 *S 到 B* 的長度。',1),o('知道 ~切線 AB 的長度~，就能反推*半徑*。',2),
   n('半徑變大，*切線*也跟著變長。',0),n('B 不動，起點從 A 往回退到 *A′*。退了多少？',1),n('沿著*新曲線*走一趟的長度。',2)]})())(Beam,Pic,Mark),
 steps:[
  {ask:'中心角 γ 是多少？',unit:'°',answer:124,d:0,tol:.05,hints:['在 S 轉了 180 − 135 = 45°。','在 T 轉了 180 − 101 = 79°。'],why:'45 + 79 = 124°'},
  {ask:'SB 的長度是多少？',unit:'m',answer:33.769286,d:2,tol:.02,hints:['三角形 SBT 的內角：S = 45°、T = 79°、B = 56°。','正弦定理：SB = ST × sin 79° ÷ sin 56°。'],why:'33.77 m'},
  {ask:'舊半徑 R 是多少？',unit:'m',answer:27.611291,d:2,tol:.02,hints:['切線長 AB = 18.16 + 33.77 = 51.93 m。','R = AB ÷ tan 62°。'],why:'27.61 m'},
  {ask:'新曲線的切線長是多少？',unit:'m',answer:131.650853,d:2,tol:.03,hints:['70 × tan 62°。'],why:'131.65 m'},
  {ask:'新起點 A′ 的樁號是 80K 加多少？',unit:'m',answer:241.618434,d:2,tol:.05,hints:['B 不動，新起點比舊起點早 131.65 − 51.93 = 79.72 m。'],why:'321.34 − 79.72 = 241.62，樁號 80K+241.62'},
  {ask:'新弧長是多少？',unit:'m',answer:151.494579,d:2,tol:.03,hints:['70 × 124 × π ÷ 180。'],why:'151.49 m'}]},
practice:[
 {name:'單曲線要素與樁號（考題型）',make(r){const R=r.step(120,800,10),I=r.int(15*60,95*60)/60,ip=r.int(5,180)*1000+r.step(0,990,.01),t=R*Math.tan(rad(I/2)),L=R*rad(I),b=ip-t,e=b+L,k=Math.floor(b/1000);return{
  data:{R,I,ip,k},prompt:`單曲線半徑 R = <b>${R} m</b>，中心角 I = <b>${dms(I)}</b>，IP 樁號 <b>${sta(ip)}</b>。求切線長、曲線長、BC 樁號、EC 樁號。（樁號填「<b>${k}K</b> 之後加多少公尺」）`,fig:{h:216,aria:'單曲線',draw:W=>full(W,{I,R:Math.min(118,155*cos(I/2)),y:36})},
  fields:[{label:'切線長 T',unit:'m',answer:t,d:2,tol:.02,traps:[{v:R*Math.tan(rad(I)),say:'要用 I 的一半。'}]},{label:'曲線長 L',unit:'m',answer:L,d:2,tol:.02},{label:`BC：${k}K +`,unit:'m',answer:b-k*1000,d:2,tol:.03},{label:`EC：${k}K +`,unit:'m',answer:e-k*1000,d:2,tol:.04,traps:[{v:ip+t-k*1000,say:'EC 要從 BC 沿著曲線加 L，不是 IP + T。'}].filter(z=>Math.abs(z.v-e+k*1000)>.1)}],
  solution:[`T = ${R} × tan ${(I/2).toFixed(4)}° = <b>${t.toFixed(2)} m</b>`,`L = ${R} × ${I.toFixed(4)} × π ÷ 180 = <b>${L.toFixed(2)} m</b>`,`BC = IP − T = ${ip.toFixed(2)} − ${t.toFixed(2)} = ${b.toFixed(2)}，也就是 <b>${sta(b)}</b>`,`EC = BC + L = ${e.toFixed(2)}，也就是 <b>${k}K+${(e-k*1000).toFixed(2)}</b>`]}}},
 {name:'偏角法與切線支距法放樣',make(r){const R=r.step(100,600,20),b=r.int(5,90)*1000+r.step(5,940,.01),q=Math.ceil((b+R*.12)/20)*20,p=q+r.int(0,Math.floor(R*.5/20))*20,l=p-b,d=l/2/R*180/Math.PI,c=2*R*sin(d);return{
  data:{R,b,p},prompt:`單曲線半徑 R = <b>${R} m</b>，BC 樁號 <b>${sta(b)}</b>。要放樣曲線上樁號 <b>${sta(p,0)}</b> 的點 P。儀器設在 BC，求偏角 δ、弦長 c，以及切線支距法的 x 和 y。`,fig:{h:168,aria:'從 BC 放樣 P 點',draw:W=>defl(W,Math.max(9,Math.min(26,d)),{xy:true})},
  fields:[{label:'偏角 δ',unit:'°',answer:d,d:4,tol:.002,traps:[{v:2*d,say:'這是圓心角，偏角是它的一半。'}]},{label:'弦長 c',unit:'m',answer:c,d:3,tol:.01,traps:[{v:l,say:'這是弧長。弦長 = 2R sin δ。'}].filter(z=>Math.abs(z.v-c)>.025)},{label:'支距 x',unit:'m',answer:R*sin(2*d),d:3,tol:.01},{label:'支距 y',unit:'m',answer:R*(1-cos(2*d)),d:3,tol:.01}],
  solution:[`弧長 = ${p.toFixed(2)} − ${b.toFixed(2)} = ${l.toFixed(2)} m`,`δ = ${l.toFixed(2)} × 90 ÷ (π × ${R}) = <b>${both(d)}</b>`,`c = 2 × ${R} × sin ${d.toFixed(4)}° = <b>${f3(c)} m</b>`,`x = ${R} × sin ${(2*d).toFixed(4)}° = <b>${f3(R*sin(2*d))} m</b>`,`y = ${R} × (1 − cos ${(2*d).toFixed(4)}°) = <b>${f3(R*(1-cos(2*d)))} m</b>`]}}},
 {name:'克羅梭曲線（考題型）',make(r){const R=r.step(150,500,10),l=r.step(60,Math.min(180,Math.floor(R*.7/10)*10),10),A=Math.sqrt(R*l),[x,y]=cloth(A,l).map(v=>+v.toFixed(3)),E=[r.step(200,900,.001),r.step(200,900,.001)],z=r.int(0,35)*10+r.int(1,9),sd=r.pick([1,-1]),d=Math.atan(y/x)*180/Math.PI,ro=Math.hypot(x,y),az=norm(z+sd*d),Q=S.fwd(E,az,ro);return{
  data:{R,l,x,y,E,z,sd},prompt:`直線在 A 點接上克羅梭曲線，曲線長 ℓ = <b>${l} m</b>，終點 Q 接半徑 R = <b>${R} m</b> 的圓弧。以 A 為原點、x 軸沿直線往前，Q 的坐標是 (x, y) = <b>(${f3(x)}, ${f3(y)}) m</b>，路往<b>${sd>0?'右':'左'}</b>轉。A 點 (E, N) = <b>(${f3(E[0])}, ${f3(E[1])}) m</b>，直線的方位角 <b>${z}°00′00″</b>。求克羅梭參數、從 A 放樣 Q 的偏角、Q 點坐標。`,fig:{h:168,aria:'克羅梭曲線的起點和終點',draw:W=>defl(W,Math.max(8,Math.min(20,d*1.6)),{xy:true,a:'A',p:'Q',c:'弦長 ρ'})},
  fields:[{label:'參數 A',unit:'m',answer:A,d:2},{label:'偏角',unit:'°',answer:d,d:4,tol:.002},{label:'E<sub>Q</sub>',unit:'m',answer:Q[0],d:3,tol:.02,traps:[{v:S.fwd(E,z-sd*d,ro)[0],say:`路往${sd>0?'右':'左'}轉，方位角要${sd>0?'加':'減'}偏角。`}].filter(q=>Math.abs(q.v-Q[0])>.05)},{label:'N<sub>Q</sub>',unit:'m',answer:Q[1],d:3,tol:.02}],
  solution:[`A = √(R ℓ) = √(${R} × ${l}) = <b>${num(A)} m</b>`,`偏角 = tan⁻¹(${f3(y)} ÷ ${f3(x)}) = <b>${both(d)}</b>`,`弦長 ρ = √(${f3(x)}² + ${f3(y)}²) = ${f3(ro)} m`,`AQ 方位角 = ${z} ${sd>0?'+':'−'} ${d.toFixed(4)} → ${az.toFixed(4)}°`,`E = ${f3(E[0])} + ${f3(ro)} × sin ${az.toFixed(4)}° = <b>${f3(Q[0])} m</b>`,`N = ${f3(E[1])} + ${f3(ro)} × cos ${az.toFixed(4)}° = <b>${f3(Q[1])} m</b>`]}}}
]});
}
