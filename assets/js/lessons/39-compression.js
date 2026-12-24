/* 第 39 課：受壓構材。規範：鋼結構極限設計法 4.4、4.8、6.2、附錄 1；容許應力設計法 6.3 */
{
const P=Pic,{num,T,Ln,arrow}=Beam,{E,MAT,hsec,angle,fcr,asd,qs,hs,lp}=Steel;
const steel=r=>{const [k,[Fy,Fu]]=r.pick(Object.entries(MAT));return {k,Fy,Fu}};
// 角鋼斷面和斜的主軸：對稱軸（穿過肢背）是強軸，垂直於它的才是弱軸。lab＝[肢寬, 厚]
const ang=(cx,y,s,t,lab)=>{const x=cx-s/2,c=s*.29;return P.poly(lp(x,y,s,t),{f:'pale',w:2.5})+P.path(`M${x+c-34} ${y+s-c-34}L${x+c+48} ${y+s-c+48}`,{s:'add',w:2.5,dash:'7 4'})+P.path(`M${x+c-30} ${y+s-c+30}L${x+c+58} ${y+s-c-58}`,{s:'sub',w:2.5,dash:'7 4'})+P.dot(x+c,y+s-c,4.5)+T(x+c+56,y+s-c+52,'弱軸',{c:'add',b:1,z:12.5,a:'start'})+T(x+c+64,y+s-c-60,'強軸',{c:'sub',b:1,z:12.5,a:'start'})+(lab?P.dim(x-12,y,x-12,y+s,lab[0],{off:-1})+T(x+t/2,y-7,lab[1],{c:'mut',z:12}):'')};
const angfig=(lab,aria)=>({h:186,aria,draw:W=>ang(W/2-14,28,100,11,lab)});
// 強度曲線：橫軸 KL/r，縱軸應力/Fy。o＝{s:目前長細比, Fy, Q}
const curve=(W,o)=>{const w=Math.min(W-70,300),x=(W-w)/2+18,b=150,X=s=>x+w*s/200,Y=f=>b-118*f,Fy=o.Fy??2.4,u=s=>.85*fcr(Math.max(1,s),Fy).F/Fy,a=s=>asd(Math.max(1,s),Fy,o.Q).Fa/Fy;return Ln(x,18,x,b,'ink',2)+Ln(x,b,x+w,b,'ink',2)+P.curve(p=>Y(u((p-x)*200/w)),x,x+w,'add',4)+P.curve(p=>Y(a((p-x)*200/w)),x,x+w,'sub',3.5)+[50,100,150,200].map(s=>T(X(s),b+17,s,{c:'mut',z:12})).join('')+T(x+w,b+34,'長細比 KL/r',{c:'mut',z:12,a:'end'})+(o.s?Ln(X(o.s),18,X(o.s),b,'mut',1.4,'4 4')+P.dot(X(o.s),Y(u(o.s)),6,'add')+P.dot(X(o.s),Y(a(o.s)),6,'sub'):T(X(74),Y(.78),'LRFD 設計應力',{c:'add',b:1,z:12.5,a:'start'})+T(X(8),Y(.27),'ASD 容許應力',{c:'sub',b:1,z:12.5,a:'start'}))+T(x-5,Y(1)+4,'Fy',{b:1,a:'end',z:12.5})+Ln(x-4,Y(1),x+4,Y(1),'ink',2)};
// 柱與中間支撐：左＝強軸方向、右＝弱軸方向
const brace=(W,o)=>P.cols(W,2,360).map((c,i)=>{c={...c,c:c.c-9};const y=26,h=112,n=i?o.m:1;return P.path(`M${c.c} ${y}`+Array.from({length:n},(_,j)=>`q${j%2?-26:26} ${h/n/2} 0 ${h/n}`).join(''),{s:i?'sub':'add',w:4.5})+Ln(c.c,y,c.c,y+h,'mut',1.2,'5 4')+arrow(c.c,4,c.c,y-3,'ink',4)+P.pin(c.c,y+h)+Array.from({length:n-1},(_,j)=>Ln(c.c-34,y+h*(j+1)/n,c.c-3,y+h*(j+1)/n,'ink',2.5)+P.dot(c.c,y+h*(j+1)/n,4)).join('')+P.dim(c.c+34,y,c.c+34,y+h/n,i?o.ty:o.tx)+T(c.c,y+h+36,i?'繞弱軸彎':'繞強軸彎',{b:1,c:i?'sub':'add'})}).join('');
const cap3=(A,s,Fy,bt)=>{const Q=qs(bt,Fy),q=asd(s,Fy,Q);return {Q,...q,Pa:q.Fa*A}};
Lessons.add({
id:'39-compression',no:39,unit:'鋼結構',title:'受壓構材與挫屈',goal:'算出鋼柱和角鋼能壓多大力，解開 114 年結構設計第三題。',mins:80,
see:`
<h3>越細長，越容易突然彎掉</h3>
[[buckle]]
<div class="f">長細比 = K L ÷ r，　r = √(I ÷ A)</div>
<p>第 13 課學過：細長的柱子不是被壓碎，是突然往旁邊彎，叫<b>挫屈</b>。長細比越大越容易彎，不宜超過 <b>200</b>。</p>
<h3>K 看兩端怎麼固定</h3>
[[k]]
<p>括號外是理論值，括號內是<b>設計建議值</b>。實際的固定端沒辦法完全不轉，所以建議值大一點。</p>
<h3>兩個方向都要算，取長細比大的</h3>
[[two]]
<p>H 型鋼繞<b class="s">弱軸</b>比較容易彎。常見做法是在弱軸方向加中間支撐，把弱軸的長度切短。</p>
<h3>角鋼的弱軸是斜的</h3>
[[weak]]
<div class="f">I<sub>min</sub> = I<sub>x</sub> − |I<sub>xy</sub>|　（等邊角鋼）</div>
<p>角鋼不會往水平或垂直方向彎，而是往斜 45° 的方向。<b class="s">對稱軸</b>（穿過肢背那條）是強軸，跟它垂直的才是<b class="a">弱軸</b>。這就是第 11 課莫耳圓的主軸。題目給 I<sub>xy</sub>，就是要你算這個。</p>
<h3>LRFD 和 ASD 各有一套曲線</h3>
[[curve]]
<div class="f"><b class="a">LRFD</b>：λ<sub>c</sub> = (KL/r) ÷ π × √(F<sub>y</sub>/E)，φ = 0.85<br>λ<sub>c</sub> ≤ 1.5：F<sub>cr</sub> = e<sup>−0.419 λ<sub>c</sub>²</sup> F<sub>y</sub><br>λ<sub>c</sub> ＞ 1.5：F<sub>cr</sub> = 0.877 F<sub>y</sub> ÷ λ<sub>c</sub>²</div>
<div class="f"><b class="s">ASD</b>：C<sub>c</sub> = √(2π²E ÷ F<sub>y</sub>)，x = (KL/r) ÷ C<sub>c</sub><br>x ＜ 1：F<sub>a</sub> = (1 − x²/2) F<sub>y</sub> ÷ (5/3 + 3x/8 − x³/8)<br>x ≥ 1：F<sub>a</sub> = (12/23) π²E ÷ (KL/r)²</div>
<h3>板太薄，要先打折 Q<sub>s</sub></h3>
[[local]]
<div class="f">單角鋼，k = (b/t) √F<sub>y</sub><br>k ≤ 20：Q<sub>s</sub> = 1<br>20 ＜ k ＜ 40：Q<sub>s</sub> = 1.340 − 0.017 k<br>k ≥ 40：Q<sub>s</sub> = 1100 ÷ k²</div>
<p>有 Q<sub>s</sub> 的時候，ASD 公式裡的 F<sub>y</sub> 全部換成 <b>Q<sub>s</sub>F<sub>y</sub></b>，C<sub>c</sub> 也要用 Q<sub>s</sub>F<sub>y</sub> 重算，寫成 C′<sub>c</sub>。</p>
<div class="exam"><b>考試怎麼問：</b>114 年結構設計第三題就是單角鋼：先由 I<sub>xy</sub> 找最小 r，再算 Q<sub>s</sub>，最後代 ASD 公式。題目有給公式，重點是<b>用對 r</b>。<br><b>沒有考慮的事：</b>規範另外要求檢查「撓曲扭轉挫屈」，也就是邊彎邊扭。考題沒有要求，這一課也不算。</div>`,
pics:{
 buckle:{h:158,cap:'同樣的斷面，左邊短，壓到降伏。右邊長，還沒降伏就彎掉。',draw:W=>P.cols(W,2,340).map((c,i)=>i?P.path(`M${c.c} 24Q${c.c+44} 78 ${c.c} 132`,{s:'sub',w:9})+Ln(c.c,24,c.c,132,'mut',1.3,'5 4')+arrow(c.c,2,c.c,20,'ink',4)+T(c.c+34,82,'彎掉',{b:1,c:'sub',a:'start'})+T(c.c,152,'細長',{b:1}):P.path(`M${c.c} 84V132`,{s:'add',w:9})+arrow(c.c,56,c.c,80,'ink',4)+T(c.c+14,112,'降伏',{b:1,c:'add',a:'start'})+T(c.c,152,'粗短',{b:1})).join('')},
 k:{h:196,cap:'虛線是沒受力時的位置。彎的那一段越長，K 越大。',draw:W=>P.cols(W,4,430).map((c,i)=>{const x=c.c,y=24,h=104,d=[`M${x} ${y}C${x} ${y+30} ${x+20} ${y+26} ${x+20} ${y+52}S${x} ${y+76} ${x} ${y+h}`,`M${x} ${y}C${x+18} ${y+24} ${x+24} ${y+48} ${x+12} ${y+74}Q${x} ${y+94} ${x} ${y+h}`,`M${x} ${y}Q${x+40} ${y+h/2} ${x} ${y+h}`,`M${x+24} ${y}Q${x+4} ${y+34} ${x} ${y+h}`][i];return Ln(x,y,x,y+h,'mut',1.2,'5 4')+P.path(d,{s:'add',w:4.5})+arrow(x+(i===3?24:0),2,x+(i===3?24:0),y-3,'ink',3)+(i===2?P.pin(x,y+h):P.ground(x,y+h,40))+(i===0?P.ground(x,y,34,-1):i<3?P.ring(x,y,4,{f:'bg'}):'')+T(x,y+h+34,['固定 固定','固定 鉸接','鉸接 鉸接','懸臂'][i],{b:1,z:11.5})+T(x,y+h+54,['0.5 (0.65)','0.7 (0.80)','1.0 (1.0)','2.0 (2.1)'][i],{b:1,c:'sub',z:12.5})}).join('')},
 two:{h:182,cap:'右邊加了一個中間支撐，弱軸的彎曲長度變一半。',draw:W=>brace(W,{m:2,tx:'KLx',ty:'KLy'})},
 weak:{h:186,cap:'兩肢都離弱軸（藍）很近，所以繞它彎最容易。',draw:W=>ang(W/2-14,28,100,11)},
 curve:{h:190,cap:'長細比越大，能用的應力越小。Fy = 2.4 tf/cm²。',draw:W=>curve(W,{})},
 local:{h:158,cap:'角鋼的肢只有一邊被抓住。左：夠厚。右：太薄，邊緣會皺。',draw:W=>P.cols(W,2,340).map((c,i)=>P.poly(lp(c.c-42,18,84,i?5:14),{f:i?'sub':'add',o:.3,s:i?'sub':'add',w:2.5})+(i?P.path(`M${c.c-42} 18q-12 16 0 32t0 32`,{s:'sub',w:4})+T(c.c+4,60,'皺',{b:1,c:'sub'}):'')+T(c.c,126,i?'b/t 大':'b/t 小',{b:1})+T(c.c,146,i?'乘 Qs 打折':'Qs = 1',{b:1,z:12.5,c:i?'sub':'add'})).join('')}},
demo:{h:190,aria:'改變長細比，比較 LRFD 和 ASD 的應力',ctl:[{id:'s',label:'長細比 KL/r',unit:'',min:10,max:200,step:2,v:100},{id:'f',label:'降伏應力 Fy',unit:'tf/cm²',min:2.4,max:3.6,step:.1,v:2.4}],
 draw:(v,W)=>curve(W,{s:v.s,Fy:v.f}),
 read:v=>{const a=fcr(v.s,v.f),b=asd(v.s,v.f);return `<span>LRFD 0.85F<sub>cr</sub> = <b class="a">${num(.85*a.F)}</b> tf/cm²</span><span>ASD F<sub>a</sub> = <b class="s">${num(b.Fa)}</b> tf/cm²</span><span>λ<sub>c</sub> = ${num(a.l)}，${a.l<=1.5?'非彈性挫屈':'彈性挫屈'}</span><span>${b.x<1?`小於 C<sub>c</sub> = ${num(b.Cc,1)}`:`大於 C<sub>c</sub> = ${num(b.Cc,1)}，提高 F<sub>y</sub> 沒有用`}</span>`}},
think:[
 {q:'很細長的柱子（KL/r = 180），換成高強度鋼有用嗎？',opts:['很有用','幾乎沒用','強度加倍'],a:1,why:'細長柱是彈性挫屈，只跟 E 和長細比有關。把滑桿拉到 180，再調 F<sub>y</sub> 看看。'},
 {q:'同樣的鋼材用量，哪種斷面當柱子最好？',opts:['扁鋼板','角鋼','方管或圓管'],a:2,why:'材料離中心遠，而且每個方向的 r 都一樣大，沒有特別弱的方向。'}],
guide:{prompt:'<b>114 年結構設計第三題。</b>兩端鉸接的受壓構材，用等邊角鋼 <b>L 130 × 130 × 9</b>（mm），長 <b>325 cm</b>，F<sub>y</sub> = <b>2.55</b>、E = <b>2040 tf/cm²</b>。A<sub>g</sub> = <b>22.74 cm²</b>、I<sub>x</sub> = I<sub>y</sub> = <b>366 cm⁴</b>、I<sub>xy</sub> = <b>−216 cm⁴</b>、b/t = <b>14.4</b>。求容許軸壓強度。',
 fig:angfig(['130','9'],'等邊角鋼斷面'),doneFig:{h:190,aria:'長細比 126.5 的容許應力',draw:W=>curve(W,{s:126.5,Fy:2.55,Q:.949})},
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const g=(cap,on)=>M.fig(172,cap,W=>{const w=Math.min(W-90,270),x=(W-w)/2+12,X=s=>x+w*s/210,Y=f=>130-f*70,F=s=>Steel.asd(s,2.55,.949).Fa;return Ln(x,18,x,130,'ink',2)+Ln(x,130,x+w,130,'ink',2)+P.curve(p=>Y(F((p-x)*210/w)),x+1,x+w,'add',3.5)+T(x+4,14,'容許應力 Fa',{c:'mut',z:12,a:'start'})+T(x+w,166,'長細比 KL/r',{c:'mut',z:12,a:'end'})+(on?Ln(X(126.5),Y(F(126.5)),X(126.5),130,'mut',1.5,'4 4')+Ln(x,Y(F(126.5)),X(126.5),Y(F(126.5)),'sub',2,'5 4')+P.dot(X(126.5),Y(F(126.5)),6,'sub')+T(x-6,Y(F(126.5))+5,'?',{c:'sub',b:1,a:'end',z:15})+T(X(126.5),147,'126.5',{b:1,z:12.5}):Ln(X(129),24,X(129),130,'sub',3,'6 4')+T(X(129),147,P.sb('C′','c')+' ?',{c:'sub',b:1})+T(X(62),118,'第一條公式',{z:12,c:'mut'})+T(X(172),84,'第二條',{z:12,c:'mut'}))});
  return [M.fig(168,'角鋼最容易繞著這條*斜的軸*彎，所以要找它的慣性矩。',W=>{const s=104,x=W/2-62,y=30,c=s*.29;return P.poly(Steel.lp(x,y,s,11),{f:'pale',w:2.5})+P.path('M'+(x+c-36)+' '+(y+s-c-36)+'L'+(x+c+50)+' '+(y+s-c+50),{s:'sub',w:4,dash:'8 4'})+P.dot(x+c,y+s-c,4.5)+T(x+s+8,y+s+22,'弱軸',{c:'sub',b:1,a:'start'})}),
   M.fig(176,'柱子*又長又細*就容易彎。比的是 ~長度~ 和 ~斷面的胖瘦 r~。',W=>{const x=W/2-10;return arrow(x,4,x,24,'mut',4)+P.ring(x,32,5,{f:'bg',w:2})+P.path('M'+x+' 37Q'+(x+52)+' 92 '+x+' 148',{s:'sub',w:5})+Ln(x,37,x,148,'mut',1.4,'5 4')+P.pin(x,148)+P.dim(x-28,32,x-28,148,'325 cm',{c:'add',off:-1})+T(x+36,96,'r = 2.57',{c:'add',b:1,z:12.5,a:'start'})}),
   M.fig(152,'*肢*又寬又薄，會自己先皺起來，強度要打折。看的是 ~寬 b~ ÷ ~厚 t~。',W=>{const s=104,x=W/2-52,y=24;return P.poly(Steel.lp(x,y,s,11),{f:'pale',w:2.5})+P.box(x,y,11,s,{f:'sub',o:.55,s:'sub'})+P.path('M'+(x+5)+' '+y+'q-22 26 0 52t0 52',{s:'sub',w:2,dash:'4 4'})+P.dim(x-22,y,x-22,y+s,'b = 130',{c:'add',off:-1})+T(x+6,y-7,'t = 9',{c:'add',b:1,z:12})}),
   g('*C′<sub>c</sub>* 是兩條公式的分界。先看柱子落在哪一邊。',0),g('長細比 126.5 往上對到曲線，*高度*就是容許應力。',1),
   M.spread('容許軸壓 ?','每 1 cm²','~每 1 cm² 可以承受的應力~ 乘上整個斷面積 22.74 cm²，就是*整根角鋼*能承受的軸壓。',{push:true,find:'F',A:'22.74 cm²'})]})())(Beam,Pic,Mark),
 steps:[
  {ask:'最小慣性矩 I<sub>min</sub> 是多少？',unit:'cm⁴',answer:150,d:0,hints:['等邊角鋼：Ix − |Ixy|。'],why:'366 − 216 = 150 cm⁴'},
  {ask:'長細比 KL/r 是多少？',unit:'',answer:126.54,d:1,hints:['r = √(150 ÷ 22.74) = 2.568 cm。','兩端鉸接，K = 1。'],why:'325 ÷ 2.568 = 126.5'},
  {ask:'局部挫屈折減 Q<sub>s</sub> 是多少？',unit:'',answer:.949086,d:3,hints:['14.4 × √2.55 = 23.0，在 20 和 40 之間。','1.340 − 0.017 × 23.0。'],why:'0.949'},
  {ask:'C′<sub>c</sub> 是多少？',unit:'',answer:128.99,d:1,hints:['√(2π² × 2040 ÷ (0.949 × 2.55))。'],why:'129.0，比 126.5 大，用第一條公式'},
  {ask:'容許應力 F<sub>a</sub> 是多少？',unit:'tf/cm²',answer:.655138,d:3,hints:['x = 126.5 ÷ 129.0 = 0.981。','分母 = 5/3 + 3 × 0.981 ÷ 8 − 0.981³ ÷ 8 = 1.917。','分子 = 0.949 × (1 − 0.981² ÷ 2) × 2.55 = 1.256。'],why:'0.655 tf/cm²'},
  {ask:'容許軸壓強度是多少？',unit:'tf',answer:14.898,d:1,hints:['乘上全斷面積 22.74。'],why:'0.655 × 22.74 = 14.9 tf'}]},
practice:[
 {name:'H 型鋼柱（LRFD）',make(r){const {k,Fy}=steel(r),[d,b,tw,tf]=r.pick([[30,30,1,1.5],[35,35,1.2,1.9],[40,40,1.3,2.1],[25,25,.9,1.4],[40,30,1,1.6],[35,25,.9,1.4]]),g=hsec({d,b,tw,tf}),A=Math.round(g.A*10)/10,rx=Math.round(g.rx*100)/100,ry=Math.round(g.ry*100)/100,m=r.int(1,3),K=m>1?1:r.pick([1,.8,.65,2.1]),L=r.step(3,Math.min(12,Math.floor(195/K/100*Math.min(rx,ry*m)*2)/2),.5),sx=K*L*100/rx,sy=K*L*100/m/ry,s=Math.max(sx,sy),f=fcr(s,Fy);return{
  data:{Fy,A,rx,ry,L,m,K},prompt:`銲接 H 型鋼柱長 <b>${num(L)} m</b>，兩個方向都取 K = <b>${K===1?'1.0':num(K)}</b>（弱軸每段也一樣）。${m===1?'沒有中間支撐':`弱軸方向用支撐平分成 <b>${m} 段</b>`}。A = <b>${num(A,1)} cm²</b>、r<sub>x</sub> = <b>${num(rx)}</b>、r<sub>y</sub> = <b>${num(ry)} cm</b>，F<sub>y</sub> = <b>${num(Fy)} tf/cm²</b>，寬厚比合格。求控制的長細比、λ<sub>c</sub>、設計軸壓強度 φP<sub>n</sub>。`,fig:{h:182,aria:'柱在兩個方向的彎曲',draw:W=>brace(W,{m,tx:`${num(L)} m`,ty:`${num(L/m)} m`})},
  fields:[{label:'控制的 KL/r',unit:'',answer:s,d:1,traps:[{v:Math.min(sx,sy),say:'要取長細比大的那個方向。'}].filter(z=>Math.abs(z.v-s)>.02*s)},{label:'λ<sub>c</sub>',unit:'',answer:f.l,d:3},{label:'φP<sub>n</sub>',unit:'tf',answer:.85*f.F*A,d:0,traps:[{v:f.F*A,say:'還要乘 φ = 0.85。'},{v:.9*f.F*A,say:'受壓的 φ 是 0.85。'}]}],
  solution:[`強軸：${K} × ${num(L*100,0)} ÷ ${num(rx)} = ${num(sx,1)}`,`弱軸：${K} × ${num(L*100/m,1)} ÷ ${num(ry)} = ${num(sy,1)}，取大的 = <b>${num(s,1)}</b>`,`λ<sub>c</sub> = ${num(s,1)} ÷ π × √(${num(Fy)} ÷ 2040) = <b>${num(f.l,3)}</b>`,f.l<=1.5?`F<sub>cr</sub> = e^(−0.419 × ${num(f.l,3)}²) × ${num(Fy)} = ${num(f.F,3)} tf/cm²`:`F<sub>cr</sub> = 0.877 ÷ ${num(f.l,3)}² × ${num(Fy)} = ${num(f.F,3)} tf/cm²`,`φP<sub>n</sub> = 0.85 × ${num(f.F,3)} × ${num(A,1)} = <b>${num(.85*f.F*A,0)} tf</b>`]}}},
 {name:'容許應力設計法（ASD）',make(r){const {k,Fy}=steel(r),A=r.step(60,250,5),rr=r.step(4,10,.2),s0=r.step(40,185,5),L=Math.round(s0*rr/10)/10,s=L*100/rr,q=asd(s,Fy);return{
  data:{Fy,A,r:rr,L},prompt:`受壓構材的有效長度 KL = <b>${num(L,1)} m</b>，最小 r = <b>${num(rr,1)} cm</b>，A = <b>${A} cm²</b>，F<sub>y</sub> = <b>${num(Fy)}</b>、E = <b>2040 tf/cm²</b>，寬厚比合格。用容許應力設計法求 C<sub>c</sub>、F<sub>a</sub>、容許軸壓力。`,fig:{h:190,aria:'兩種方法的應力曲線',draw:W=>curve(W,{Fy})},
  fields:[{label:'C<sub>c</sub>',unit:'',answer:q.Cc,d:1},{label:'F<sub>a</sub>',unit:'tf/cm²',answer:q.Fa,d:3,traps:[{v:(1-q.x**2/2)*Fy,say:'還沒除以安全係數。'},{v:q.x<1?12/23*Math.PI**2*E/s/s:(1-q.x**2/2)*Fy/(5/3+3*q.x/8-q.x**3/8),say:`KL/r ${q.x<1?'小於':'大於'} Cc，要用${q.x<1?'第一':'第二'}條公式。`}].filter(z=>z.v>0&&Math.abs(z.v-q.Fa)>.02*q.Fa)},{label:'容許軸壓力',unit:'tf',answer:q.Fa*A,d:1}],
  solution:[`KL/r = ${num(L*100,0)} ÷ ${num(rr,1)} = ${num(s,1)}`,`C<sub>c</sub> = √(2π² × 2040 ÷ ${num(Fy)}) = <b>${num(q.Cc,1)}</b>，${q.x<1?'KL/r 比較小，用第一條':'KL/r 比較大，用第二條'}`,...(q.x<1?[`x = ${num(q.x,3)}，安全係數 = 5/3 + 3x/8 − x³/8 = ${num(q.FS,3)}`,`F<sub>a</sub> = (1 − ${num(q.x,3)}² ÷ 2) × ${num(Fy)} ÷ ${num(q.FS,3)} = <b>${num(q.Fa,3)} tf/cm²</b>`]:[`F<sub>a</sub> = 12 ÷ 23 × π² × 2040 ÷ ${num(s,1)}² = <b>${num(q.Fa,3)} tf/cm²</b>`]),`P = ${num(q.Fa,3)} × ${A} = <b>${num(q.Fa*A,1)} tf</b>`]}}},
 {name:'單角鋼（考題型）',make(r){const Fy=r.pick([2.4,2.55,3.3]),[B,t]=r.pick([[9,.6],[10,.7],[12,.8],[13,.9],[15,1],[17.5,1.2],[20,1.5],[7.5,.5]].filter(([a,b])=>a/b*Math.sqrt(Fy)>20.5)),g=angle(B,t),A=Math.round(g.A*100)/100,I=Math.round(g.I),Ixy=Math.round(g.Ixy),bt=Math.round(B/t*10)/10,rm=Math.sqrt((I+Ixy)/A),L=Math.round(r.step(70,170,5)*rm/5)*5,s=L/rm,q=cap3(A,s,Fy,bt),rx=Math.sqrt(I/A);return{
  data:{Fy,A,I,Ixy,bt,L},prompt:`兩端鉸接的受壓構材，用等邊角鋼 <b>L ${num(B*10)} × ${num(B*10)} × ${num(t*10)}</b>（mm），長 <b>${L} cm</b>，F<sub>y</sub> = <b>${num(Fy)}</b>、E = <b>2040 tf/cm²</b>。A<sub>g</sub> = <b>${num(A)} cm²</b>、I<sub>x</sub> = I<sub>y</sub> = <b>${num(I)}</b>、I<sub>xy</sub> = <b>${num(Ixy)} cm⁴</b>、b/t = <b>${num(bt,1)}</b>。用容許應力設計法求最小 r、Q<sub>s</sub>、F<sub>a</sub>、容許軸壓強度。`,fig:angfig([num(B*10),num(t*10)],'等邊角鋼斷面'),
  fields:[{label:'最小 r',unit:'cm',answer:rm,d:2,traps:[{v:rx,say:'要用斜的弱軸：Imin = Ix − |Ixy|。'}]},{label:'Q<sub>s</sub>',unit:'',answer:q.Q,d:3},{label:'F<sub>a</sub>',unit:'tf/cm²',answer:q.Fa,d:3,traps:[{v:asd(s,Fy).Fa,say:'還要考慮 Qs。'},{v:asd(L/rx,Fy,q.Q).Fa,say:'長細比要用最小的 r。'}].filter(z=>Math.abs(z.v-q.Fa)>.02*q.Fa)},{label:'容許軸壓強度',unit:'tf',answer:q.Pa,d:1}],
  solution:[`I<sub>min</sub> = ${num(I)} − ${num(-Ixy)} = ${num(I+Ixy)} cm⁴，r = √(${num(I+Ixy)} ÷ ${num(A)}) = <b>${num(rm)} cm</b>`,`KL/r = ${L} ÷ ${num(rm,3)} = ${num(s,1)}`,`${num(bt,1)} × √${num(Fy)} = ${num(bt*Math.sqrt(Fy),1)}，Q<sub>s</sub> = 1.340 − 0.017 × ${num(bt*Math.sqrt(Fy),2)} = <b>${num(q.Q,3)}</b>`,`C′<sub>c</sub> = √(2π² × 2040 ÷ (${num(q.Q,3)} × ${num(Fy)})) = ${num(q.Cc,1)}`,q.x<1?`x = ${num(q.x,3)}，F<sub>a</sub> = ${num(q.Q,3)} × (1 − x² ÷ 2) × ${num(Fy)} ÷ ${num(q.FS,3)} = <b>${num(q.Fa,3)} tf/cm²</b>`:`KL/r 比較大，F<sub>a</sub> = 12 ÷ 23 × π² × 2040 ÷ ${num(s,1)}² = <b>${num(q.Fa,3)} tf/cm²</b>`,`P = ${num(q.Fa,3)} × ${num(A)} = <b>${num(q.Pa,1)} tf</b>`]}}}
]});
}
