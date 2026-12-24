/* 第 17 課：傾角變位法 */
{
const P=Pic,{num,T,Ln,arrow,scale,figure,diagrams,indet,FIG_H,DIA_H}=Beam;
const load=(b,aria)=>({h:FIG_H,aria,draw:W=>figure(W,b)});
// ms＝各支承斷面的內彎矩（下側受拉為正）
const full=(b,xs,ms,aria)=>({h:FIG_H+DIA_H,aria,draw:W=>figure(W,b)+`<g transform="translate(0 ${FIG_H})">${diagrams(W,indet(b,xs,ms))}</g>`});
const DH=300,s=v=>v<0?`− ${num(-v)}`:`+ ${num(v)}`;
Lessons.add({
id:'17-slope-deflection',no:17,unit:'結構學',title:'傾角變位法',goal:'把節點轉角當未知數，列出節點平衡，求出每根桿兩端的彎矩。',mins:70,
see:`
<h3>換個角度：未知數改成「節點轉了多少」</h3>
[[joint]]
<p>節點是剛的，接在同一個節點上的桿，<b>轉的角度一樣</b>。所以只要知道節點轉角 θ，每根桿的彎矩就都知道了。</p>
<h3>正負號：順時針為正</h3>
[[sign]]
<p>這裡的彎矩是<b>作用在桿端</b>的力矩，順時針為正。跟彎矩圖「下側受拉為正」是兩套規定，畫圖時再換回來。</p>
<h3>第一部分：先把節點鎖死，載重造成的固端彎矩</h3>
[[fem]]
<dl class="parts">
<dt>均布 w</dt><dd>大小 wL² ÷ 12</dd>
<dt>中央 P</dt><dd>大小 PL ÷ 8</dd>
<dt>任意位置 P</dt><dd>左端 Pab² ÷ L²，右端 Pa²b ÷ L²（a 是到左端的距離）</dd></dl>
<h3>第二部分：放開節點，轉動造成的彎矩</h3>
[[stiff]]
<div class="f">M<sub>近</sub> = (2EI ÷ L)(2θ<sub>近</sub> + θ<sub>遠</sub> − 3ψ) + 固端彎矩</div>
<dl class="parts">
<dt>θ</dt><dd>兩端的轉角。固定端 θ = 0</dd>
<dt>ψ</dt><dd>兩端高低差造成的整根傾斜 = Δ ÷ L。沒有沉陷就是 0</dd></dl>
<h3>最後：節點的彎矩要抵銷</h3>
[[bal]]
<p>每個會轉的節點列一條「Σ M = 0」，解出 θ，再代回去求每個桿端彎矩。</p>
<div class="exam"><b>注意指定方法：</b>114 年結構分析第三題的剛架，指定要用傾角變位法，題目寫明「未依指定方法作答，整題以零分計」。剛架的做法跟這裡的梁一樣，只是多幾個節點。</div>`,
pics:{
 joint:{h:134,cap:'左跨有載重，把節點 B 帶著轉。左右兩根桿在 B 的切線（橘線）轉了同一個角度 θ。',draw:W=>{const w=Math.min((W-50)/2,170),b=W/2,y=66,m=.34,f=p=>{const u=(p-b+w)/w,v=(p-b)/w;return p<b?y+58*2.4*u*u*(1-u)*(1-u)+m*w*(u*u-u*u*u):y-m*w*(v-2*v*v+v**3)};return P.udl(b-w+7,b,y-10,18)+P.wall(b-w,y,40)+P.wall(b+w,y,40,1)+Ln(b-w,y,b+w,y,'line',2,'5 4')+P.curve(f,b-w,b,'add',5)+P.curve(f,b,b+w,'add',5)+Ln(b-44,y+44*m,b+44,y-44*m,'sub',2.5)+P.arc(b,y,34,0,19,'sub',2.5)+T(b+52,y-22,'θ',{c:'sub',b:1,z:17})+P.roller(b,y+4)+T(b,y+42,'B 節點',{b:1,z:12})+T(b-w/2,122,'左桿',{b:1,z:12})+T(b+w/2,122,'右桿',{b:1,z:12})}},
 sign:{h:166,cap:'左圖是桿端彎矩，順時針為正。均布載重鎖死兩端時：左端是逆時針（負）、右端是順時針（正）。',draw:W=>P.cols(W,2,430).map((c,i)=>{const y=70,x=c.c;if(!i)return P.box(x-34,y-6,68,12)+P.turn(x-34,y,26,-140+360,130,'add',3.5)+P.turn(x+34,y,26,50,-50,'add',3.5)+T(x,128,'順時針 = 正',{c:'add',b:1})+T(x,30,'兩端都是 +',{c:'mut',z:12});
   return P.udl(x-34,x+34,y-8,18)+P.box(x-34,y-6,68,12)+P.turn(x-34,y,26,130,220,'sub',3.5)+P.turn(x+34,y,26,50,-50,'add',3.5)+T(x-40,128,'負',{c:'sub',b:1})+T(x+40,128,'正',{c:'add',b:1})+T(x,30,'載重往下時',{c:'mut',z:12})}).join('')},
 fem:{h:176,cap:'兩端被牆咬住不能轉，梁還是往下彎，牆就要出力矩壓住它。這個力矩就是固端彎矩。',draw:W=>P.cols(W,2,440).map((c,i)=>{const w=c.w-56,x=c.c-w/2,y=62,f=p=>{const u=(p-x)/w;return y+16*20*u*u*(1-u)*(1-u)};return P.wall(x,y,44)+P.wall(x+w,y,44,1)+(i?arrow(c.c,16,c.c,y+15,'sub',4)+T(c.c+9,28,'P',{c:'sub',b:1,a:'start'}):P.udl(x+7,x+w-7,y-4,18)+T(c.c,30,'w',{c:'sub',b:1}))+P.curve(f,x,x+w,'add',5)+T(c.c,112,i?'中央集中力':'均布載重',{b:1,z:12})+T(c.c,136,i?'∓ PL ÷ 8':'∓ wL² ÷ 12',{b:1,z:15})+T(c.c,158,'左負、右正',{c:'mut',z:12})}).join('')},
 stiff:{h:166,cap:'把左端轉 θ，近端要出 4EI/L 的力矩，遠端的牆會感受到一半：2EI/L。',draw:W=>{const w=Math.min(W-120,240),x=(W-w)/2,y=76,f=p=>{const u=(p-x)/w;return y+.42*w*(u-2*u*u+u**3)};return Ln(x,y,x+w,y,'line',2,'5 4')+P.curve(f,x,x+w,'add',5)+P.wall(x+w,y,46,1)+P.roller(x,y+4)+P.turn(x,y,32,150,40,'sub',4)+P.turn(x+w,y,28,150,55,'sub',3)+T(x+42,y-22,'θ',{c:'sub',b:1,z:16,a:'start'})+T(x+16,136,'近端 4EI/L × θ',{c:'sub',b:1,z:12})+T(x+w-10,136,'遠端 2EI/L × θ',{c:'sub',b:1,z:12})+T(x+w/2,156,'剛好一半',{c:'mut',z:12})}},
 bal:{h:140,cap:'把節點 B 單獨切出來：左桿和右桿給它的力矩要剛好抵銷，節點才不會一直轉。',draw:W=>{const x=W/2,y=62;return Ln(x-110,y,x-34,y,'line',9)+Ln(x+34,y,x+110,y,'line',9)+P.ring(x,y,15,{f:'pale'})+T(x,y+5,'B',{b:1})+P.turn(x,y,28,115,240,'add',4)+P.turn(x,y,28,65,-60,'sub',4)+T(x-72,y-16,P.sb('M','BA'),{c:'add',b:1})+T(x+72,y-16,P.sb('M','BC'),{c:'sub',b:1})+T(x,124,`${P.sb('M','BA')} + ${P.sb('M','BC')} = 0`,{b:1,z:15})}}},
demo:{h:DH,aria:'轉動節點 B，直到兩側彎矩抵銷',ctl:[{id:'w',label:'左跨均布載重 w',unit:'kN/m',min:4,max:24,step:4,v:12},{id:'t',label:'把節點 B 轉多少（EI × θ）',unit:'kN·m²',min:-60,max:0,step:1,v:0}],
 draw:(v,W)=>{const L=6,b={L:12,fix:true,fixR:true,sup:[6],udl:[{w:v.w,a:0,b:6}]},X=scale(W,12),y=236,k=.36,f=x=>x<L?v.w*x*x*(L-x)**2/24+v.t*(x**3/L/L-x*x/L):v.t*((x-L)-2*(x-L)**2/L+(x-L)**3/L/L);let d='';for(let i=0;i<=80;i++)d+=(i?'L':'M')+X(12*i/80)+' '+(y+k*f(12*i/80));
  const A=v.w*3+v.t*4/6,B=v.t*4/6;return figure(W,b)+Ln(X(0),y,X(12),y,'mut',1.5,'5 4')+P.path(d,{s:'add',w:4})+P.dot(X(6),y,6,Math.abs(A+B)<.01?'add':'sub')+T(X(3),y+52,`${P.sb('M','BA')} = ${num(A,1)}`,{c:'add',b:1})+T(X(9),y+52,`${P.sb('M','BC')} = ${num(B,1)}`,{c:'sub',b:1})},
 read:v=>{const A=v.w*3+v.t*4/6,B=v.t*4/6,z=Math.abs(A+B)<.01;return `<span>節點 B 的彎矩合計 = <b class="s">${num(A+B,1)}</b> kN·m</span><span>${z?'<b class="a">抵銷了，節點就停在這裡</b>':'還沒抵銷，繼續轉'}</span><span>兩跨都是 6 m</span>`}},
think:[
 {q:'節點兩側的固端彎矩剛好大小相同、方向相反，節點會轉多少？',opts:['0','很多','要看 EI'],a:0,why:'一開始就抵銷了，節點不用轉。所以左右對稱的連續梁，中間節點的 θ = 0。'},
 {q:'節點 B 連著一根短桿和一根長桿（EI 相同），轉動時哪根桿出的力矩比較大？',opts:['短桿','長桿','一樣大'],a:0,why:'力矩是 4EI/L × θ，L 在分母，越短越硬，出力越大。'}],
guide:{prompt:'A、C 都是固定端，B 是滾支，EI 為常數。AB = <b>6 m</b> 受 <b>12 kN/m</b>，BC = <b>3 m</b> 沒有載重。求桿端彎矩，<b>順時針為正</b>。',
 fig:load({L:9,fix:true,fixR:true,sup:[6],udl:[{w:12,a:0,b:6}]},'兩跨連續梁，兩端固定'),doneFig:full({L:9,fix:true,fixR:true,sup:[6],udl:[{w:12,a:0,b:6}]},[0,6,9],[-42,-24,12],'完成的剪力圖與彎矩圖'),
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const b={L:9,fix:true,fixR:true,sup:[6],low:true,udl:[{w:12,a:0,b:6}]},mo=({X,y},v,s=1)=>P.turn(X(v),y,28,s>0?-55:235,s>0?55:125,'sub',4),bend=({X,y})=>P.path('M'+X(0)+' '+(y+8)+'C'+X(2)+' '+(y+8)+' '+X(3.4)+' '+(y+44)+' '+X(6)+' '+(y+8)+'C'+X(6.9)+' '+(y-8)+' '+X(8)+' '+(y+8)+' '+X(9)+' '+(y+8),{s:'add',w:3});
  return [M.beam(110,{L:6,fix:true,fixR:true,udl:[{w:12,a:0,b:6}]},'先假裝 B 也鎖死，只看 AB 這一段。載重讓*右端 B* 產生多少彎矩？',q=>mo(q,6,-1)),
   M.beam(130,b,'把 B 放開，梁會變成 ~藍色的形狀~。*B 點轉了多少角度*？',q=>bend(q)+P.turn(q.X(6),q.y,30,-60,60,'sub',4)+T(q.X(6)+36,q.y-24,'θ',{c:'sub',b:1,a:'start',z:15})),
   M.beam(116,b,'AB 桿在*靠近 B 的那一端*的彎矩。',q=>mo(q,5.9,-1)+T(q.X(4),q.y+38,P.sb('M','BA')+' ?',{c:'sub',b:1})),
   M.beam(116,b,'同一根桿，換成*靠近 A 的那一端*。',q=>mo(q,.1)+T(q.X(1.7),q.y+38,P.sb('M','AB')+' ?',{c:'sub',b:1})),
   M.beam(116,b,'BC 桿的*最右端 C*。那裡鎖死，只會接到 B 傳過來的一半。',q=>mo(q,8.9,-1)+T(q.X(7.9),q.y+38,P.sb('M','CB')+' ?',{c:'sub',b:1}))]})())(Beam,Pic,Mark),
 steps:[
  {ask:'AB 桿在 B 端的固端彎矩是多少？',unit:'kN·m',answer:36,d:1,hints:['wL² ÷ 12。','右端是順時針，取正。'],why:'12 × 36 ÷ 12 = +36（A 端是 −36）'},
  {ask:'EI × θ<sub>B</sub> 是多少？',unit:'kN·m²',answer:-18,d:1,hints:['M_BA = (4/6)EIθ + 36，M_BC = (4/3)EIθ。','兩個相加等於 0：2 EIθ + 36 = 0。'],why:'EIθ = −36 ÷ 2 = −18，負的代表逆時針轉'},
  {ask:'B 端的 M<sub>BA</sub> 是多少？',unit:'kN·m',answer:24,d:1,hints:['36 + (4/6) × (−18)。'],why:'36 − 12 = 24。檢查：M_BC = (4/3) × (−18) = −24，剛好抵銷。'.replace('M_BC','BC 桿')},
  {ask:'A 端的 M<sub>AB</sub> 是多少？',unit:'kN·m',answer:-42,d:1,hints:['A 是遠端，用 2EI/L：−36 + (2/6) × (−18)。'],why:'−36 − 6 = −42'},
  {ask:'C 端的 M<sub>CB</sub> 是多少？',unit:'kN·m',answer:-12,d:1,hints:['C 沒有固端彎矩，只有轉動傳過去的：(2/3) × (−18)。'],why:'−12，剛好是 B 端的一半'}]},
practice:[
 {name:'固端彎矩',make(r){const L=r.int(4,10),a=r.int(1,L-1),p=r.step(10,90,5),b=L-a,A=-p*a*b*b/L/L,B=p*a*a*b/L/L,bm={L,fix:true,fixR:true,pts:[{P:p,x:a}]};return{
  data:{beam:bm},prompt:'兩端固定。求兩端的固端彎矩，<b>順時針為正</b>。',fig:load(bm,'兩端固定梁受集中力'),
  fields:[{label:'M<sub>AB</sub>（左端）',unit:'kN·m',answer:A,d:2,traps:a!==b?[{v:-B,say:'a 和 b 對調了。離載重近的那端彎矩比較大。'},{v:-p*L/8,say:'PL/8 只適用載重在正中間。'}]:[]},{label:'M<sub>BA</sub>（右端）',unit:'kN·m',answer:B,d:2,traps:a!==b?[{v:-A,say:'a 和 b 對調了。離載重近的那端彎矩比較大。'}]:[]}],
  solution:[`a = ${a} m（到左端），b = ${b} m（到右端）`,`左端 = −${p} × ${a} × ${b}² ÷ ${L}² = <b>${num(A)} kN·m</b>（逆時針）`,`右端 = +${p} × ${a}² × ${b} ÷ ${L}² = <b>${num(B)} kN·m</b>（順時針）`],solFig:full(bm,[0,L],[A,-B],'剪力圖與彎矩圖')}}},
 {name:'兩跨連續梁',make(r){let L1,L2,w,p,th,F1,F2;do{L1=r.int(4,8);L2=r.int(3,8);w=r.step(6,24,2);p=r.step(0,80,10);F1=w*L1*L1/12;F2=-p*L2/8;th=-(F1+F2)/(4/L1+4/L2)}while(Math.abs(th)<3||Math.abs(2/L1*th-F1)<.2*F1||Math.abs(4/L1*th+F1)<.2*F1);   // 避開兩個大數相減只剩一點點的題目
  const MBA=4/L1*th+F1,MAB=2/L1*th-F1,MCB=2/L2*th-F2,b={L:L1+L2,fix:true,fixR:true,sup:[L1],udl:[{w,a:0,b:L1}],pts:p?[{P:p,x:L1+L2/2}]:[]};return{
  data:{beam:b},prompt:'A、C 固定，B 滾支，EI 為常數。用傾角變位法求解，<b>順時針為正</b>。',fig:load(b,'兩端固定的兩跨連續梁'),
  fields:[{label:'EI × θ<sub>B</sub>',unit:'kN·m²',answer:th,d:2,traps:p?[{v:-(F1-F2)/(4/L1+4/L2),say:'BC 跨左端的固端彎矩是負的（逆時針），要相減。'}]:[]},{label:'M<sub>BA</sub>',unit:'kN·m',answer:MBA,d:2,traps:[{v:F1,say:'這只是固端彎矩，還要加上轉動造成的 (4EI/L)θ。'}]},{label:'M<sub>AB</sub>',unit:'kN·m',answer:MAB,d:2,traps:[{v:4/L1*th-F1,say:'A 是遠端，係數用 2EI/L。'}]}],
  solution:[`固端彎矩：AB 跨 ∓${num(F1)}；BC 跨 ${p?`∓${num(-F2)}`:'沒有載重，是 0'}`,`B 節點：(4/${L1} + 4/${L2}) EIθ ${s(F1)}${p?` ${s(F2)}`:''} = 0`,`EIθ<sub>B</sub> = <b>${num(th)}</b>`,`M<sub>BA</sub> = (4/${L1}) × ${num(th)} ${s(F1)} = <b>${num(MBA)} kN·m</b>`,`M<sub>AB</sub> = (2/${L1}) × ${num(th)} ${s(-F1)} = <b>${num(MAB)} kN·m</b>`,`檢查：M<sub>BC</sub> = ${num(-MBA)}，跟 M<sub>BA</sub> 抵銷；M<sub>CB</sub> = ${num(MCB)}`],solFig:full(b,[0,L1,L1+L2],[MAB,-MBA,-MCB],'剪力圖與彎矩圖')}}},
 {name:'支承沉陷',make(r){let L,w,ei,mm,k,F;do{L=r.int(4,10);w=r.step(4,24,2);ei=r.step(10000,40000,5000);mm=r.step(2,20,2);F=w*L*L/12;k=6*ei*mm/1000/L/L}while(Math.abs(F-k)<Math.max(2,.2*F)||k>3*F);
  const A=-F-k,B=F-k,b={L,fix:true,fixR:true,udl:[{w,a:0,b:L}],settle:{x:L,mm}};return{
  data:{beam:b,EI:ei,mm},prompt:`兩端固定，EI = <b>${num(ei)} kN·m²</b>，右端 B <b>下沉 ${mm} mm</b>（兩端都不轉）。求兩端彎矩，<b>順時針為正</b>。`,fig:load({...b,settle:null},'兩端固定梁，右端下沉'),
  fields:[{label:'M<sub>AB</sub>（左端）',unit:'kN·m',answer:A,d:2,traps:[{v:-F,say:'只算了載重，沉陷還會多出 6EIΔ/L²。'},{v:-F+k,say:'右端下沉時，整根桿順時針傾斜，ψ 是正的，公式裡是 −3ψ。'}]},{label:'M<sub>BA</sub>（右端）',unit:'kN·m',answer:B,d:2,traps:[{v:F+k,say:'沉陷造成的彎矩兩端方向相同，都是負的。'}]}],
  solution:[`ψ = Δ ÷ L = ${mm/1000} ÷ ${L} = ${num(mm/1000/L,5)}（順時針為正）`,`沉陷：(2EI/L)(−3ψ) = −6EIΔ/L² = −${num(k)} kN·m，兩端相同`,`載重：∓wL²/12 = ∓${num(F)} kN·m`,`M<sub>AB</sub> = −${num(F)} − ${num(k)} = <b>${num(A)} kN·m</b>`,`M<sub>BA</sub> = +${num(F)} − ${num(k)} = <b>${num(B)} kN·m</b>`],solFig:{h:DIA_H,aria:'剪力圖與彎矩圖',draw:W=>diagrams(W,indet(b,[0,L],[A,-B]))}}}}
]});
}
