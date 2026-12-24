/* 第 27 課：剪力強度 */
{
const P=Pic,{num,T,Ln,arrow}=Beam,rad=P.rad,sb=P.sb,deg=a=>a*180/Math.PI;
/*
 * 破壞線加莫耳圓（以壓為正，只畫上半圓）。o＝{c:黏聚力, phi:摩擦角（度）, cs:[[σ3,σ1,顏色]…], H:圖高, tag:線上的文字, names:橫軸文字}
 */
const mc=(W,o)=>{const mx=Math.max(...o.cs.map(q=>q[1])),t=Math.tan(rad(o.phi)),R=Math.max(...o.cs.map(q=>(q[1]-q[0])/2)),w=Math.min(W-66,340),x=(W-w)/2-2,k=Math.min(w/mx/1.08,(o.H??120)/Math.max(R*1.12,(o.c+mx*.9*t)*.9)),y=(o.H??120)+28,X=s=>x+s*k,Y=v=>y-v*k,e=Math.min(mx*1.06,((o.H??120)/k-o.c)/(t||1e-9));
 return Ln(x,18,x,y,'ink',2)+Ln(x,y,x+w+8,y,'ink',2)+T(x-6,24,'τ',{b:1,a:'end'})+T(x+w+13,y+5,'σ',{b:1,a:'start'})+Ln(X(0),Y(o.c),X(e),Y(o.c+e*t),'sub',3.5)
 +o.cs.map(([a,b,c='add'],i)=>P.path(`M${X(a)} ${y}A${(b-a)/2*k} ${(b-a)/2*k} 0 0 1 ${X(b)} ${y}`,{f:c,o:.14,s:c,w:3})+(o.names===false?'':T(X(a),y+17,o.names?.[i]?.[0]??num(a,1),{b:1,z:12})+T(X(b),y+17,o.names?.[i]?.[1]??num(b,1),{b:1,z:12}))).join('')
 +(o.c>0?T(X(0)-6,Y(o.c)+5,o.ct??num(o.c,1),{c:'sub',b:1,a:'end',z:12}):'')};
// 三軸試體：四周 σ3，軸向再加 Δσ。plane＝破壞面角度
const triax=(x,o={})=>{const w=62,y=66,h=100;let g=P.box(x-w/2,y,w,h,{f:'sub',o:.18})+arrow(x,16,x,y-3,'sub',5)+arrow(x,y+h+34,x,y+h+3,'sub',5)+[.3,.7].map(s=>arrow(x-w/2-32,y+h*s,x-w/2-3,y+h*s,'add',3.5)+arrow(x+w/2+32,y+h*s,x+w/2+3,y+h*s,'add',3.5)).join('')+T(x+10,28,o.t1??'σ₁',{c:'sub',b:1,a:'start'})+T(x+w/2+38,y+h/2+5,o.t3??'σ₃',{c:'add',b:1,a:'start'});
 if(o.plane){const k=Math.tan(rad(o.plane)),dy=Math.min(h/2-4,w/2*k),dx=dy/k;g+=Ln(x-dx,y+h/2+dy,x+dx,y+h/2-dy,'ink',3.5)+(o.arc===false?'':Ln(x-dx,y+h/2+dy,x-dx+30,y+h/2+dy,'mut',1.5)+P.arc(x-dx,y+h/2+dy,20,0,o.plane,'mut',2))}return g};
const tfig=(t1,t3,aria)=>({h:206,aria,draw:W=>triax(W/2-12,{t1,t3})});
Lessons.add({
id:'27-shear-strength',no:27,unit:'土壤力學',title:'剪力強度',goal:'用摩爾－庫倫準則判斷土會不會滑動破壞，從試驗資料求出 c 和 φ。',mins:70,
see:`
<h3>土壞掉，都是滑動</h3>
[[block]]
<p>土粒之間靠兩種力抵抗滑動：<b class="s">黏在一起</b>的黏聚力 c，和<b class="a">壓得越緊越難滑</b>的摩擦。這就是<b>摩爾－庫倫準則</b>：</p>
<div class="f">τ<sub>f</sub> = <b class="s">c</b> ＋ <b class="a">σ × tan φ</b></div>
<p>φ 叫<b>摩擦角</b>。乾淨的砂 c = 0，只靠摩擦。</p>
<h3>莫耳圓碰到破壞線，土就壞</h3>
[[touch]]
<p>這裡跟第 11 課同一個圓，只是土壤力學<b>以壓為正</b>。圓還沒碰到線就安全，剛好相切就破壞。圓不可能超出線。</p>
<h3>三軸試驗：四周壓著，再從上面壓壞</h3>
[[triax]]
<dl class="parts">
<dt><b class="a">σ₃</b></dt><dd>圍壓，水從四周壓</dd>
<dt><b class="s">σ₁</b></dt><dd>軸向總共的壓力 = σ₃ + 軸差應力 Δσ</dd></dl>
<h3>相切的三角形，推出三條公式</h3>
[[tangent]]
<p>切點和圓心的連線垂直破壞線，形成直角三角形，角度就是 φ。砂土（c = 0）：</p>
<div class="f">sin φ = <b class="s">半徑</b> ÷ <b class="a">圓心</b> = (σ₁ − σ₃) ÷ (σ₁ + σ₃)</div>
<p>有黏聚力時：</p>
<div class="f">σ₁ = σ₃ tan²(45° + φ/2) ＋ 2c tan(45° + φ/2)</div>
<h3>破壞面的角度</h3>
[[angle]]
<p>破壞面跟水平面夾 <b>45° + φ/2</b>。不是 45°，因為還要考慮那個面上的摩擦。</p>
<h3>排水和不排水，結果完全不同</h3>
[[drained]]
<dl class="parts">
<dt>排水（長期）</dt><dd>水壓散掉了，圍壓越大強度越大，用 c′、φ′</dd>
<dt>不排水（短期）</dt><dd>飽和黏土來不及排水，多壓的全被水扛走。圓都一樣大，<b>強度 c<sub>u</sub> = 半徑</b>，看起來像 φ = 0</dd></dl>
<div class="exam"><b>有水壓的題目：</b>強度由<b>有效應力</b>決定。試驗有量孔隙水壓 u 時，σ₁ 和 σ₃ 都要先減 u，再畫圓。圓的大小不變，只是往左移。</div>`,
pics:{
 block:{h:176,cap:'左：塗了膠水，不壓也推不動，這是 c。右：壓得越重越難推，這是摩擦。',draw:W=>P.cols(W,2,430).map((c,i)=>{const x=c.c-6,y=112;return P.box(x-32,y-40,64,40,{f:'pale'})+(i?arrow(x,y-88,x,y-44,'add',6)+T(x+10,y-66,'σ',{c:'add',b:1,a:'start',z:16}):P.box(x-32,y-5,64,8,{f:'sub',o:.7,s:'sub'})+T(x,y-52,'黏住',{c:'sub',b:1,z:13}))+P.ground(x,y+(i?0:3),112)+arrow(x-70,y-20,x-36,y-20,'ink',4)+T(x,y+42,i?'摩擦 σ tan φ':'黏聚力 c',{b:1,c:i?'add':'sub'})}).join('')},
 touch:{h:180,cap:'橘線是破壞線。藍色的圓還安全，黑色的圓剛好碰到，土就壞了。',draw:W=>mc(W,{c:20,phi:28,H:122,cs:[[50,130,'add'],[50,207,'ink']],names:[['σ₃',''],['','σ₁']],ct:'c'})},
 triax:{h:206,cap:'藍色圍壓四面八方都一樣。橘色從上面加壓，一直加到試體破壞。',draw:W=>triax(W/2-12,{t1:'σ₁ = σ₃ + Δσ'})},
 tangent:{h:196,cap:'直角在切點。對邊是半徑 R，斜邊是原點到圓心，所以 sin φ = R ÷ 圓心。',draw:W=>{const w=Math.min(W-50,300),x=(W-w)/2,y=162,c=w*.62,p=rad(30),R=c*Math.sin(p),tx=x+c*Math.cos(p)**2,ty=y-c*Math.cos(p)*Math.sin(p);return Ln(x,y,x+w+8,y,'ink',2)+P.path(`M${x+c-R} ${y}A${R} ${R} 0 0 1 ${x+c+R} ${y}`,{f:'add',o:.1,s:'line',w:2.5})+P.poly([[x,y],[tx,ty],[x+c,y]],{f:'add',o:.12,s:'none'})+Ln(x,y,x+w*.72,y-w*.72*Math.tan(p),'sub',3)+Ln(x,y,x+c,y,'add',4)+Ln(x+c,y,tx,ty,'sub',4)+P.path(`M${tx-9*Math.cos(p)} ${ty+9*Math.sin(p)}l${9*Math.sin(p)} ${9*Math.cos(p)}l${9*Math.cos(p)} ${-9*Math.sin(p)}`,{s:'mut',w:1.5})+P.arc(x,y,40,0,30,'mut',2)+T(x+50,y-9,'φ',{b:1,z:16,a:'start'})+P.dot(x+c,y,5)+T(x+c*.48,y+20,'圓心 (σ₁ + σ₃) ÷ 2',{c:'add',b:1,z:12})+T((x+c+tx)/2+9,(y+ty)/2+2,'半徑 R',{c:'sub',b:1,a:'start',z:12})}},
 angle:{h:206,cap:'φ = 30° 時，破壞面是 60°。摩擦角越大，破壞面越陡。',draw:W=>triax(W/2-12,{plane:60})+T(W/2+58,152,'45° + φ/2',{b:1,a:'start',z:13})+Ln(W/2+54,148,W/2-10,150,'mut',1.2,'3 3')},
 drained:{h:178,cap:'左：圍壓越大，圓越大。右：圍壓再大，圓都一樣大，破壞線變成水平。',draw:W=>P.cols(W,2,450).map((c,i)=>{const x=c.x+12,y=122,w=c.w-26;return Ln(x,24,x,y,'ink',2)+Ln(x,y,x+w,y,'ink',2)+(i?[[.08],[.32],[.56]].map(([a])=>P.path(`M${x+w*a} ${y}a${w*.19} ${w*.19} 0 0 1 ${w*.38} 0`,{f:'add',o:.1,s:'add',w:2.5})).join('')+Ln(x,y-w*.19,x+w,y-w*.19,'sub',3.5)+T(x+w*.5,y-w*.19-9,'cu',{c:'sub',b:1}):[[.1,.3],[.2,.6],[.31,.93]].map(([a,b])=>P.path(`M${x+w*a} ${y}a${w*(b-a)/2} ${w*(b-a)/2} 0 0 1 ${w*(b-a)} 0`,{f:'add',o:.1,s:'add',w:2.5})).join('')+Ln(x,y,x+w*.97,y-w*.97*Math.tan(rad(30)),'sub',3.5))+T(c.c,148,i?'不排水（短期）':'排水（長期）',{b:1})+T(c.c,168,i?'φ = 0':'φ′ 大於 0',{c:'sub',b:1,z:12})}).join('')}},
demo:{h:186,aria:'調整軸向應力，看莫耳圓什麼時候碰到破壞線',ctl:[{id:'a',label:'軸向 σ₁',unit:'kPa',min:60,max:400,step:5,v:180},{id:'b',label:'圍壓 σ₃',unit:'kPa',min:20,max:100,step:10,v:60}],
 draw:(v,W)=>{const s1=Math.max(v.b,Math.min(v.a,3*v.b+20*Math.sqrt(3)));return mc(W,{c:10,phi:30,H:124,cs:[[v.b,s1,s1>=3*v.b+20*Math.sqrt(3)-.01?'sub':'add']],ct:'c',...(s1-v.b<45&&{names:[['',num(s1)]]})})},
 read:v=>{const f=3*v.b+20*Math.sqrt(3);return `<span>破壞時的 σ₁ = <b class="s">${num(f,0)}</b> kPa</span><span>${v.a>=f?'<b class="s">碰到線，土壞了</b>（加不上去了）':v.a<v.b?'σ₁ 至少等於圍壓':'<b class="a">還沒碰到，安全</b>'}</span><span>c = 10 kPa、φ = 30°</span>`}},
think:[
 {q:'同一種砂，圍壓從 100 加到 200 kPa（排水）。能承受的軸差應力會怎樣？',opts:['差不多','變兩倍','變四倍'],a:1,why:'c = 0 時，圓和破壞線等比例放大。圍壓兩倍，半徑也兩倍。'},
 {q:'剛填好的軟黏土路堤，什麼時候最危險？',opts:['剛填完','十年後','一樣'],a:0,why:'剛填完時水壓還沒散，土粒沒有壓緊。之後慢慢壓密，強度會增加。所以要用不排水強度檢查短期。'}],
guide:{prompt:'乾淨砂土（<b>c = 0</b>）做三軸排水試驗。圍壓 <b>100 kPa</b>，軸差應力加到 <b>200 kPa</b> 時破壞。',
 fig:tfig('Δσ = 200（另加圍壓）','100','三軸試體，圍壓 100'),doneFig:{h:186,aria:'破壞時的莫耳圓',draw:W=>mc(W,{c:0,phi:30,H:124,cs:[[100,300]]})},
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const m=(cap,over)=>M.fig(150,cap,W=>{const k=Math.min(.8,(W-70)/320),x=(W-320*k)/2,y=112,X=s=>x+s*k;return Ln(x,y,x+320*k,y,'ink',1.5)+Ln(x,y,x,20,'ink',1.5)+T(x-6,26,'τ',{c:'mut',a:'end'})+T(x+320*k+6,y+4,'σ',{c:'mut',a:'start'})+P.path('M'+X(100)+' '+y+'A'+100*k+' '+100*k+' 0 0 1 '+X(300)+' '+y,{f:'add',o:.12,s:'add',w:2.5})+T(X(100),y+18,'100',{b:1,z:12.5,c:'add'})+T(X(300),y+18,'300',{b:1,z:12.5,c:'add'})+over({X,y,k})}),line=(q,c)=>Ln(q.X(0),q.y,q.X(215),q.y-215*.577*q.k,c,3.5);
  return [M.fig(206,'σ₁ 是上下方向*全部的壓力*，包含 ~四周的圍壓 100~，再加上多壓的 200。',W=>triax(W/2-12,{t1:'σ₁ ?',t3:'100'})),
   m('把 ~100 和 300~ 畫在橫軸上，*正中間*就是圓心。',q=>P.dot(q.X(200),q.y,7,'sub')+T(q.X(200),q.y+18,'?',{c:'sub',b:1,z:15})),
   m('從原點畫一條*剛好碰到圓*的線，它的傾斜角就是 φ。',q=>line(q,'sub')+P.arc(q.X(0),q.y,40,0,30,'sub',3)+T(q.X(0)+48,q.y-8,'φ ?',{c:'sub',b:1,a:'start'})),
   M.fig(206,'試體裡真正*滑動的那個斜面*，跟水平夾幾度？',W=>triax(W/2-12,{t1:'300',t3:'100',plane:60})+T(W/2-14,160,'?',{c:'sub',b:1,z:16})),
   m('破壞面就是圓和斜線*碰到的那一點*，往下對到橫軸就是正應力。',q=>line(q,'mut')+Ln(q.X(150),q.y-86.6*q.k,q.X(150),q.y,'sub',2.5,'5 4')+P.dot(q.X(150),q.y-86.6*q.k,6,'sub')+T(q.X(150),q.y+18,'?',{c:'sub',b:1,z:15}))]})())(Beam,Pic,Mark),
 steps:[
  {ask:'破壞時的 σ₁ 是多少？',unit:'kPa',answer:300,d:0,hints:['軸差應力是「多加的」，要再加上圍壓。'],why:'100 + 200 = 300 kPa',traps:[{v:200,say:'200 是差值，還要加圍壓。'}]},
  {ask:'莫耳圓的圓心是多少？',unit:'kPa',answer:200,d:0,hints:['σ₁ 和 σ₃ 的平均。'],why:'(300 + 100) ÷ 2 = 200 kPa'},
  {ask:'摩擦角 φ 是多少？',unit:'度',answer:30,d:1,hints:['半徑 = 100。sin φ = 半徑 ÷ 圓心。','sin φ = 0.5。'],why:'sin φ = 100 ÷ 200，φ = 30°'},
  {ask:'破壞面跟水平夾幾度？',unit:'度',answer:60,d:1,hints:['45° + φ/2。'],why:'45 + 15 = 60°'},
  {ask:'破壞面上的正應力是多少？',unit:'kPa',answer:150,d:1,hints:['切點在圓心左邊，水平距離是 R sin φ。','200 − 100 × sin 30°。'],why:'200 − 50 = 150 kPa。剪應力 = 100 × cos 30° = 86.6，剛好等於 150 × tan 30°'}]},
practice:[
 {name:'直剪試驗',make(r){const c=r.step(0,30,2),ph=r.step(20,38,1),a=r.pick([50,60,80,100]),b=a*r.pick([2,3]),R1=x=>Math.round(x*10)/10,ta=R1(c+a*Math.tan(rad(ph))),tb=R1(c+b*Math.tan(rad(ph))),s0=r.step(120,260,20),s=s0===a||s0===b?s0+10:s0,k=(tb-ta)/(b-a),C=ta-a*k,f=C+s*k;return{
  data:{a,b,ta,tb,s},prompt:`直接剪力試驗兩組結果：正應力 <b>${a} kPa</b> 時剪力強度 <b>${num(ta,1)} kPa</b>；<b>${b} kPa</b> 時 <b>${num(tb,1)} kPa</b>。求摩擦角、黏聚力，以及正應力 <b>${s} kPa</b> 時的剪力強度。`,
  fig:{h:196,aria:'兩組直剪試驗結果與破壞線',draw:W=>{const w=Math.min(W-110,260),x=(W-w)/2+16,y=152,mx=b*1.15,k2=Math.min(w/mx,118/tb),X=v=>x+v*w/mx,Y=v=>y-v*k2;return Ln(x,20,x,y,'ink',2)+Ln(x,y,x+w,y,'ink',2)+T(x-6,24,'τ',{b:1,a:'end'})+T(x+w+6,y+5,'σ',{b:1,a:'start'})+Ln(X(0),Y(C),X(b*1.1),Y(C+b*1.1*k),'sub',3)+[[a,ta],[b,tb]].map(([p,q])=>Ln(X(p),Y(q),X(p),y,'mut',1.2,'4 4')+P.dot(X(p),Y(q),6,'add')+T(X(p)-9,Y(q)-8,num(q,1),{c:'add',b:1,a:'end',z:12})+T(X(p),y+17,num(p),{b:1,z:12})).join('')}},
  fields:[{label:'摩擦角 φ',unit:'度',answer:deg(Math.atan(k)),d:1,traps:[{v:deg(Math.atan(tb/b)),say:'要用兩點的斜率，不是單獨一點連到原點。'}].filter(q=>Math.abs(q.v-deg(Math.atan(k)))>.6)},{label:'黏聚力 c',unit:'kPa',answer:C,d:1},{label:'剪力強度',unit:'kPa',answer:f,d:1}],
  solution:[`tan φ = (${num(tb,1)} − ${num(ta,1)}) ÷ (${b} − ${a}) = ${num(k,4)}，φ = <b>${num(deg(Math.atan(k)),1)}°</b>`,`c = ${num(ta,1)} − ${a} × ${num(k,4)} = <b>${num(C,1)} kPa</b>`,`τ<sub>f</sub> = ${num(C,1)} + ${s} × ${num(k,4)} = <b>${num(f,1)} kPa</b>`]}}},
 {name:'三軸試驗有水壓',make(r){const s3=r.step(100,300,20),u=r.step(.2,.6,.05)*s3,U=Math.round(u),ph=r.step(24,36,1),kp=Math.tan(rad(45+ph/2))**2,d=Math.round((s3-U)*(kp-1)),a=s3+d-U,b=s3-U,p=deg(Math.asin((a-b)/(a+b)));return{
  data:{s3,U,d},prompt:`正常壓密黏土（<b>c′ = 0</b>）做壓密不排水三軸試驗。圍壓 <b>${s3} kPa</b>，破壞時軸差應力 <b>${d} kPa</b>、孔隙水壓 <b>${U} kPa</b>。求有效應力 σ′₃、σ′₁ 和有效摩擦角 φ′。`,fig:tfig(`${s3} + ${d}`,`${s3}`,'三軸試體'),
  fields:[{label:'σ′₃',unit:'kPa',answer:b,d:0},{label:'σ′₁',unit:'kPa',answer:a,d:0,traps:[{v:d-U,say:'σ₁ 是圍壓加軸差應力，再減水壓。'},{v:s3+d,say:'這是總應力，還要減水壓。'}]},{label:'φ′',unit:'度',answer:p,d:1,traps:[{v:deg(Math.asin(d/(2*s3+d))),say:'這是用總應力算的。先減水壓再畫圓。'}]}],
  solution:[`σ′₃ = ${s3} − ${U} = <b>${b} kPa</b>`,`σ′₁ = ${s3} + ${d} − ${U} = <b>${a} kPa</b>`,`sin φ′ = (${a} − ${b}) ÷ (${a} + ${b}) = ${num((a-b)/(a+b),4)}`,`φ′ = <b>${num(p,1)}°</b>`],solFig:{h:186,aria:'有效應力莫耳圓',draw:W=>mc(W,{c:0,phi:p,H:124,cs:[[b,a]]})}}}},
 {name:'預測破壞應力',make(r){const c=r.step(5,40,5),ph=r.step(18,34,2),s3=r.step(50,200,10),t=Math.tan(rad(45+ph/2)),s1=s3*t*t+2*c*t,R=(s1-s3)/2;return{
  data:{c,ph,s3},prompt:`土樣 c = <b>${c} kPa</b>、φ = <b>${ph}°</b>，圍壓 <b>${s3} kPa</b>。求破壞時的 σ₁、破壞面和水平的夾角、破壞面上的剪應力。`,fig:tfig('σ₁ = ?',`${s3}`,'三軸試體'),
  fields:[{label:'σ₁',unit:'kPa',answer:s1,d:1,traps:[{v:s3*t*t,say:'還要加上黏聚力的部分 2c tan(45° + φ/2)。'},{v:s1-s3,say:'這是軸差應力。題目問的是 σ₁。'}]},{label:'破壞面角度',unit:'度',answer:45+ph/2,d:1,traps:[{v:45-ph/2,say:'這是跟鉛直面的夾角。跟水平面是 45° + φ/2。'}]},{label:'剪應力',unit:'kPa',answer:R*Math.cos(rad(ph)),d:1,traps:[{v:R,say:'這是最大剪應力（圓的最高點）。切點要乘 cos φ。'}]}],
  solution:[`tan(45° + ${ph/2}°) = ${num(t,4)}`,`σ₁ = ${s3} × ${num(t*t,3)} + 2 × ${c} × ${num(t,3)} = <b>${num(s1,1)} kPa</b>`,`破壞面 = 45 + ${ph/2} = <b>${num(45+ph/2,1)}°</b>`,`半徑 = (${num(s1,1)} − ${s3}) ÷ 2 = ${num(R,1)}，剪應力 = ${num(R,1)} × cos ${ph}° = <b>${num(R*Math.cos(rad(ph)),1)} kPa</b>`],solFig:{h:186,aria:'破壞時的莫耳圓',draw:W=>mc(W,{c,phi:ph,H:124,cs:[[s3,s1]]})}}}}
]});
}
