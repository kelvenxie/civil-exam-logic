/* 第 11 課：莫耳圓 */
{
const P=Pic;
const {num,T,Ln,arrow}=Beam,rad=d=>d*Math.PI/180;
const calc=(x,y,t)=>{const c=(x+y)/2,k=(x-y)/2,R=Math.hypot(k,t);return {c,k,R,s1:c+R,s2:c-R,th:Math.atan2(2*t,x-y)/2*180/Math.PI}};
// 應力單元；數值為負時箭頭反向
const element=(W,x,y,t,th)=>{
 const cx=W/2,cy=116,a=36,L=34,g0=9;let g=`<rect x="${cx-a}" y="${cy-a}" width="${2*a}" height="${2*a}" fill="var(--pale)" stroke="var(--ink)" stroke-width="2"/>`;
 const nor=(dx,dy,v,c)=>{if(!v)return '';const p=a+g0+7,q=p+L,A=[cx+dx*p,cy+dy*p],B=[cx+dx*q,cy+dy*q];return v>0?arrow(...A,...B,c,3):arrow(...B,...A,c,3)};
 for(const s of [1,-1])g+=nor(s,0,x,'add')+nor(0,s,y,'sub');
 if(t){const u=t>0?1:-1,d=a-6;
  g+=arrow(cx+a+7,cy+d*u,cx+a+7,cy-d*u,'ink',2)+arrow(cx-a-7,cy-d*u,cx-a-7,cy+d*u,'ink',2)+arrow(cx-d*u,cy-a-7,cx+d*u,cy-a-7,'ink',2)+arrow(cx+d*u,cy+a+7,cx-d*u,cy+a+7,'ink',2)}
 g+=T(Math.min(cx+a+g0+L+12,W-66),cy-9,`σx = ${num(x)}`,{c:'add',b:1,z:12,a:'start'})+T(cx+10,20,`σy = ${num(y)}`,{c:'sub',b:1,z:12,a:'start'})+T(cx+a+16,cy-a-14,`τ = ${num(t)}`,{b:1,z:12,a:'start'});
 if(th!=null)g+=Ln(cx,cy,cx+30*Math.cos(rad(th)),cy-30*Math.sin(rad(th)),'sub',2)+Ln(cx,cy,cx+30,cy,'mut',1,'3 3');
 return g;
};
// 莫耳圓：橫軸 σ，縱軸 τ 向下為正，這樣圓上的轉向和單元相同
const circle=(W,x,y,t)=>{
 const m=calc(x,y,t),cx=W/2,cy=122,r=m.R>1e-9?70:0,k=m.R>1e-9?70/m.R:1,P=(s,v)=>[cx+(s-m.c)*k,cy+v*k],[ax,ay]=P(x,t),[bx,by]=P(y,-t);
 let g=Ln(24,cy,W-24,cy,'ink',1.2)+`<circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--add)" fill-opacity=".1" stroke="var(--add)" stroke-width="2.5"/>`+Ln(ax,ay,bx,by,'mut',1.5,'5 4');
 for(const [px,py,c] of [[ax,ay,'add'],[bx,by,'sub']])g+=`<circle cx="${px}" cy="${py}" r="5.5" fill="var(--${c})"/>`;
 // 點在軸的下方時，標示往下放，σ 的數值就改放軸的上方，避免重疊
 const right=ax>=bx?ay:by,left=ax>=bx?by:ay,sy=v=>v>cy?cy-9:cy+19;
 const tag=(px,py,s,c)=>{return T(px+(px>=cx?12:-12),py>cy?Math.max(py+16,cy+22):py-10,s,{c,b:1,z:12,a:px>=cx?'start':'end'})};
 g+=tag(ax,ay,'X 面','add')+tag(bx,by,'Y 面','sub')+T(cx+r+6,sy(right),`σ₁ ${num(m.s1,1)}`,{b:1,z:12,a:'start'})+T(cx-r-6,sy(left),`σ₂ ${num(m.s2,1)}`,{b:1,z:12,a:'end'});
 return g+`<circle cx="${cx}" cy="${cy}" r="3" fill="var(--ink)"/>`+T(cx,cy-r-22,`半徑 R = ${num(m.R,1)}`,{c:'mut',z:12})+T(cx,230,`圓心 ${num(m.c,1)}（τ 軸向下為正）`,{c:'mut',z:12});
};
const elFig=(x,y,t)=>({h:232,aria:`應力單元，σx ${x}、σy ${y}、τ ${t}`,draw:W=>element(W,x,y,t)});
const cirFig=(x,y,t)=>({h:240,aria:'莫耳圓',draw:W=>circle(W,x,y,t)});
const gen=r=>{let x=r.step(-60,120,10),y=r.step(-60,120,10);if(x===y)x+=20;return [x,y,r.step(10,70,5)*r.pick([1,-1])]};
Lessons.add({
id:'11-mohr-circle',no:11,unit:'材料力學',title:'莫耳圓',goal:'由一點的 σx、σy、τ 求出主應力、最大剪應力和它們的方向。',mins:60,
see:`
<h3>同一點，換個方向切，應力就不同</h3>
[[planes]]
<p>材料壞在最不利的那個方向，不一定是水平或垂直。莫耳圓把<b>所有方向</b>的應力畫成一個圓，最大值一眼就看得到。</p>
<h3>畫圓只要兩個數字</h3>
<div class="f">圓心 = (σx + σy) ÷ 2<br>半徑 R = √[ ((σx <b class="s">−</b> σy) ÷ 2)² + τ² ]</div>
<p>圓心是<b class="a">平均</b>，半徑就是畢氏定理：一邊是「差的一半」，一邊是 τ。</p>
[[tri]]
<h3>答案直接從圓上讀</h3>
[[readc]]
<dl class="parts">
<dt>σ₁</dt><dd>最大主應力 = 圓心 + R</dd>
<dt>σ₂</dt><dd>最小主應力 = 圓心 − R</dd>
<dt>τ<sub>max</sub></dt><dd>平面內最大剪應力 = R</dd>
<dt>方向</dt><dd>tan 2θ = 2τ ÷ (σx − σy)。圓上轉 2θ，實際只轉 θ</dd></dl>
<h3>正負號約定</h3>
[[sign]]
<p>σ 拉為正。τ 為正代表右側面的剪力<b>往上</b>。角度逆時針為正。</p>
<div class="exam"><b>會用在哪：</b>主應力面上的剪應力一定是 0。大地工程的土壤破壞準則也用莫耳圓，但那邊習慣<b>以壓為正</b>，看題目時先確認。</div>`,
pics:{
 planes:{h:176,cap:'同樣一根被拉的桿：垂直切只看到拉力，斜著切就同時出現拉力和剪力。',draw:W=>P.cols(W,2,430).map((c,i)=>{const w=c.w-56,x=c.c-w/2,y=62,k=i?20:0;let g=P.poly([[x,y-22],[c.c+k,y-22],[c.c-k,y+22],[x,y+22]],{f:'pale'})+arrow(x-2,y,x-26,y,'mut',3)+Ln(c.c+k,y-32,c.c-k,y+32,'sub',2,'5 4');
   g+=i?arrow(c.c+3,y-6,c.c+40,y+11,'add',4)+arrow(c.c+3,y-6,c.c+18,y-39,'sub',4)+T(c.c+46,y+26,'拉',{c:'add',b:1})+T(c.c+30,y-36,'剪',{c:'sub',b:1,a:'start'}):arrow(c.c+3,y,c.c+42,y,'add',4)+T(c.c+30,y-10,'拉',{c:'add',b:1});
   return g+T(c.c,128,i?'斜著切':'垂直切',{b:1})+T(c.c,150,i?'σ 和 τ 都有':'只有 σ',{c:'mut'})}).join('')},
 tri:{h:206,cap:'圓心在 σx 和 σy 的正中間。橫邊是「差的一半」，直邊是 τ，斜邊就是半徑 R。',draw:W=>{const cx=W/2,y=92,r=74,a=P.rad(48),px=cx+r*Math.cos(a),py=y+r*Math.sin(a);return Ln(cx-126,y,cx+126,y,'ink',1.2)+P.ring(cx,y,r,{f:'add',s:'line',o:.08})+P.poly([[cx,y],[px,y],[px,py]],{f:'add',o:.15,s:'none'})+Ln(cx,y,px,y,'add',4)+Ln(px,y,px,py,'sub',4)+Ln(cx,y,px,py,'ink',4)+P.right(px,y,-1,1,9)+P.dot(cx,y)+P.dot(px,py,6)+T(cx-8,y-10,'圓心 = 平均',{b:1,a:'end',z:12})+T((cx+px)/2+2,y-9,'差的一半',{c:'add',b:1,z:12})+T(px+8,(y+py)/2+5,'τ',{c:'sub',b:1,z:16,a:'start'})+T((cx+px)/2-12,(y+py)/2+14,'R',{b:1,z:16,a:'end'})+T(cx,196,'R² = 差的一半² + τ²',{b:1})}},
 readc:{h:196,cap:'最右邊是 σ₁，最左邊是 σ₂，最高和最低點的高度就是最大剪應力。',draw:W=>{const cx=W/2,y=98,r=62;return Ln(cx-130,y,cx+130,y,'ink',1.2)+P.ring(cx,y,r,{f:'add',o:.1,s:'add',w:2.5})+P.dot(cx,y,4)+P.dot(cx+r,y,7,'sub')+P.dot(cx-r,y,7,'sub')+P.dot(cx,y-r,7)+T(cx+r+12,y-9,'σ₁ 最大',{c:'sub',b:1,a:'start',z:12})+T(cx-r-12,y-9,'σ₂ 最小',{c:'sub',b:1,a:'end',z:12})+T(cx,y-r-13,'最大剪應力',{b:1,z:12})+Ln(cx,y,cx,y-r,'ink',2.5)+T(cx+8,y-r/2+4,'R',{b:1,a:'start'})+T(cx-r/2,y+18,'R',{b:1})+T(cx+r/2,y+18,'R',{b:1})+T(cx,184,'σ₁ = 圓心 + R　σ₂ = 圓心 − R',{b:1,z:12})}},
 sign:{h:176,cap:'這張圖裡的 σx、σy、τ 全部是正的。題目箭頭跟它相反，就填負的。',draw:W=>{const x=W/2,y=88,a=30;return P.box(x-a,y-a,2*a,2*a)+arrow(x+a+14,y,x+a+46,y,'add',4)+arrow(x-a-14,y,x-a-46,y,'add',4)+arrow(x,y-a-14,x,y-a-42,'sub',4)+arrow(x,y+a+14,x,y+a+42,'sub',4)+arrow(x+a+7,y+24,x+a+7,y-24,'ink',2.5)+arrow(x-a-7,y-24,x-a-7,y+24,'ink',2.5)+arrow(x-24,y-a-7,x+24,y-a-7,'ink',2.5)+arrow(x+24,y+a+7,x-24,y+a+7,'ink',2.5)+T(x+a+50,y+4,'σx 拉',{c:'add',b:1,a:'start'})+T(x+10,y-a-30,'σy 拉',{c:'sub',b:1,a:'start'})+T(x+a+16,y-a+2,'τ 右側往上',{b:1,a:'start',z:12})}}},
demo:{h:240,aria:'莫耳圓，隨應力改變',ctl:[{id:'x',label:'σx',unit:'MPa',min:-50,max:100,step:10,v:80},{id:'y',label:'σy',unit:'MPa',min:-50,max:100,step:10,v:20},{id:'t',label:'τ',unit:'MPa',min:-60,max:60,step:10,v:40}],
 draw:(v,W)=>circle(W,v.x,v.y,v.t),
 read:v=>{const m=calc(v.x,v.y,v.t);return `<span>σ₁ = <b class="a">${num(m.s1,1)}</b></span><span>σ₂ = <b class="s">${num(m.s2,1)}</b></span><span>τ<sub>max</sub> = <b>${num(m.R,1)}</b> MPa</span>`}},
think:[
 {q:'只有純剪（σx = σy = 0，τ = 40），最大主應力是多少？',opts:['0','40 MPa','80 MPa'],a:1,why:'圓心在 0，半徑 40，所以 σ₁ = +40、σ₂ = −40。這就是混凝土梁受剪時會出現 45° 斜裂縫的原因：斜向有拉應力。'},
 {q:'圓上從 X 面轉 90° 到最大主應力，實際的面要轉幾度？',opts:['45°','90°','180°'],a:0,why:'圓上的角度是實際的 2 倍。'}],
guide:{prompt:'某點應力 σx = <b>80</b>、σy = <b>20</b>、τ = <b>40</b> MPa。求主應力、最大剪應力和方向。',
 fig:elFig(80,20,40),doneFig:cirFig(80,20,40),
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const c=(cap,over)=>M.fig(172,cap,W=>{const x=W/2,y=86,r=56,k=r/50,X=s=>x+(s-50)*k;return Ln(x-r-44,y,x+r+44,y,'ink',1.3)+T(x+r+48,y+4,'σ',{c:'mut',a:'start'})+P.ring(x,y,r,{f:'add',o:.08,s:'mut'})+Ln(X(80),y+40*k,X(20),y-40*k,'mut',1.5,'5 4')+P.dot(X(80),y+40*k,5,'add')+P.dot(X(20),y-40*k,5,'add')+T(X(80)+10,y+40*k+12,'X 面 (80, 40)',{c:'add',b:1,z:12,a:'start'})+T(X(20)-10,y-40*k-6,'Y 面 (20, −40)',{c:'add',b:1,z:12,a:'end'})+over(X,y,r,x)});
  return [c('*圓心*在 σx 和 σy 的正中間。',(X,y,r,x)=>P.dot(x,y,7,'sub')+T(x,y+22,'圓心 ?',{c:'sub',b:1})),
   c('*半徑*是圓心到 ~X 面~ 那一點的距離，用直角三角形算。',(X,y,r,x)=>Ln(x,y,X(80),y,'add',3)+Ln(X(80),y,X(80),y+40*r/50,'add',3)+Ln(x,y,X(80),y+40*r/50,'sub',5)+T(x-4,y+30,'R ?',{c:'sub',b:1})),
   c('圓的*最右邊*就是最大主應力。',(X,y,r,x)=>P.dot(x,y,3.5)+P.dot(x+r,y,7,'sub')+T(x+r+6,y-12,'σ₁ ?',{c:'sub',b:1,a:'start'})),c('圓的*最左邊*就是最小主應力。',(X,y,r,x)=>P.dot(x,y,3.5)+P.dot(x-r,y,7,'sub')+T(x-r-8,y+20,'σ₂ ?',{c:'sub',b:1,a:'end'})),
   M.fig(150,'把方塊轉到只剩拉壓、沒有剪力的方向。圓上轉的角度除以 2，才是*實際的角度*。',W=>{const x=W/2-20,y=82,a=30,R=26.6,q=(u,v)=>[x+u*Math.cos(P.rad(R))-v*Math.sin(P.rad(R)),y-u*Math.sin(P.rad(R))-v*Math.cos(P.rad(R))];return P.box(x-a,y-a,2*a,2*a,{f:'none',s:'line',dash:'4 4'})+P.poly([q(-a,-a),q(a,-a),q(a,a),q(-a,a)],{w:2})+Ln(x,y,x+100,y,'mut',1.5,'4 4')+T(x+106,y+4,'x 軸',{c:'mut',z:12,a:'start'})+arrow(...q(a+4,0),...q(a+48,0),'add',4)+T(q(a+54,0)[0],q(a+54,0)[1]-4,'σ₁',{c:'add',b:1,a:'start'})+P.arc(x,y,58,0,R,'sub',3.5)+T(x+66,y-12,'?',{c:'sub',b:1,a:'start',z:15})})]})())(Beam,Pic,Mark),
 steps:[
  {ask:'圓心在哪裡？',unit:'MPa',answer:50,d:1,hints:['兩個正應力的平均。'],why:'(80 + 20) ÷ 2 = 50'},
  {ask:'半徑是多少？',unit:'MPa',answer:50,d:1,hints:['差的一半 = (80 − 20) ÷ 2 = 30。','√(30² + 40²)。'],why:'√(900 + 1600) = 50',traps:[{v:Math.hypot(60,40),say:'σx − σy 要先除以 2。'}]},
  {ask:'最大主應力 σ₁ 是多少？',unit:'MPa',answer:100,d:1,hints:['圓心 + 半徑。'],why:'50 + 50 = 100 MPa'},
  {ask:'最小主應力 σ₂ 是多少？',unit:'MPa',answer:0,d:1,hints:['圓心 − 半徑。'],why:'50 − 50 = 0。檢查：σ₁ + σ₂ = 100 = σx + σy，永遠成立。'},
  {ask:'σ₁ 的方向和 x 軸夾幾度？（逆時針為正）',unit:'°',answer:calc(80,20,40).th,d:1,hints:['tan 2θ = 2 × 40 ÷ (80 − 20) = 1.333。','2θ = 53.1°，再除以 2。'],why:'53.1° ÷ 2 = 26.6°',traps:[{v:2*calc(80,20,40).th,say:'這是 2θ，實際角度要除以 2。'}]}]},
practice:[
 {name:'主應力',make(r){const [x,y,t]=gen(r),m=calc(x,y,t);return{
  data:{x,y,t},prompt:'應力單元如圖（MPa，拉為正）。求最大主應力 σ₁ 和最小主應力 σ₂，壓應力請填負號。',fig:elFig(x,y,t),
  fields:[{label:'σ₁',unit:'MPa',answer:m.s1,d:1,traps:[{v:m.c+Math.hypot(x-y,t),say:'σx − σy 要先除以 2 再平方。'},{v:m.R,say:'這是半徑，還要加上圓心。'}]},{label:'σ₂',unit:'MPa',answer:m.s2,d:1,traps:[{v:m.c-Math.hypot(x-y,t),say:'σx − σy 要先除以 2 再平方。'},{v:m.R-m.c,say:'是圓心減半徑，順序反了。'}]}],
  solution:[`圓心 = (${num(x)} + ${num(y)}) ÷ 2 = ${num(m.c)}`.replace('+ −','− '),`差的一半 = ${num(m.k)}，R = √(${num(Math.abs(m.k))}² + ${num(Math.abs(t))}²) = ${num(m.R,1)}`,`σ₁ = ${num(m.c)} + ${num(m.R,1)} = <b>${num(m.s1,1)} MPa</b>`,`σ₂ = ${num(m.c)} − ${num(m.R,1)} = <b>${num(m.s2,1)} MPa</b>`,`檢查：σ₁ + σ₂ = σx + σy = ${num(x+y)}`],solFig:cirFig(x,y,t)}}},
 {name:'最大剪應力與主方向',make(r){const [x,y,t]=gen(r),m=calc(x,y,t),plain=Math.atan(2*t/(x-y))/2*180/Math.PI;return{
  data:{x,y,t},prompt:'應力單元如圖（MPa）。求平面內最大剪應力，以及<b>最大主應力 σ₁</b> 的方向與 x 軸的夾角（逆時針為正，填 −90° 到 90° 之間）。',fig:elFig(x,y,t),
  fields:[{label:'最大剪應力',unit:'MPa',answer:m.R,d:1,traps:[{v:Math.hypot(x-y,t),say:'σx − σy 要先除以 2。'}]},{label:'σ₁ 方向',unit:'°',answer:m.th,d:1,traps:[{v:2*m.th,say:'這是 2θ，要除以 2。'},{v:plain,say:'這是 σ₂ 的方向。σx 小於 σy 時，計算機給的角度要再加或減 90°。'},{v:m.th>0?m.th-90:m.th+90,say:'這是 σ₂ 的方向，和 σ₁ 差 90°。'}]}],
  solution:[`最大剪應力 = R = √(${num(Math.abs(m.k))}² + ${num(Math.abs(t))}²) = <b>${num(m.R,1)} MPa</b>`,`tan 2θ = 2 × ${num(t)} ÷ ${num(x-y)} = ${num(2*t/(x-y),3)}，計算機得 θ = ${num(plain,1)}°`,x>y?`σx 大於 σy，σ₁ 就靠近 x 軸：θ = <b>${num(m.th,1)}°</b>`:`σx 小於 σy，σ₁ 靠近 y 軸，要${m.th>plain?'加':'減'} 90°：θ = <b>${num(m.th,1)}°</b>`,`快速檢查：τ ${t>0?'為正，σ₁ 在逆時針側，角度是正的':'為負，σ₁ 在順時針側，角度是負的'}`],
  solFig:{h:232,aria:'標出主應力方向的單元',draw:W=>element(W,x,y,t,m.th)}}}},
 {name:'斜面上的應力',make(r){const [x,y,t]=gen(r),th=r.pick([15,20,25,30,35,40,50,60]),m=calc(x,y,t),c=Math.cos(rad(2*th)),s=Math.sin(rad(2*th)),sn=m.c+m.k*c+t*s,tn=-m.k*s+t*c;return{
  data:{x,y,t,th},prompt:`應力單元如圖（MPa）。把單元<b>逆時針</b>轉 <b>${th}°</b>，求新 x′ 面上的正應力和剪應力。`,fig:elFig(x,y,t),
  fields:[{label:'正應力 σx′',unit:'MPa',answer:sn,d:1,traps:[{v:m.c+m.k*Math.cos(rad(th))+t*Math.sin(rad(th)),say:'公式裡要用 2θ，不是 θ。'},{v:m.c+m.k*c-t*s,say:'轉的方向反了，τ sin 2θ 要用加的。'}]},{label:'剪應力 τx′y′',unit:'MPa',answer:tn,d:1,traps:[{v:-m.k*Math.sin(rad(th))+t*Math.cos(rad(th)),say:'公式裡要用 2θ，不是 θ。'},{v:m.k*s+t*c,say:'第一項是負的：−(σx − σy)/2 × sin 2θ。'}]}],
  solution:['σx′ = 圓心 + (σx − σy)/2 × cos 2θ + τ sin 2θ','τx′y′ = −(σx − σy)/2 × sin 2θ + τ cos 2θ',`圓心 ${num(m.c)}，差的一半 ${num(m.k)}，2θ = ${2*th}°`,`σx′ = <b>${num(sn,1)} MPa</b>`,`τx′y′ = <b>${num(tn,1)} MPa</b>`,`檢查：這一點要在圓上，離圓心 √(${num(Math.abs(sn-m.c),1)}² + ${num(Math.abs(tn),1)}²) = ${num(m.R,1)} = R`],solFig:cirFig(x,y,t)}}}
]});
}
