/* 第 7 課：軸力與扭轉 */
{
const P=Pic;
const {num,T,Ln,arrow}=Beam,PI=Math.PI;
// 左端固定的拉桿；ext＝伸長畫出的像素
const bar=(W,{P,L,ext=0,A,label=''})=>{
 const x0=34,len=W-150,y=84,t=A?10+A/160:22;let g=Ln(x0,y-38,x0,y+38,'ink',4);
 for(let i=0;i<6;i++)g+=Ln(x0-9,y-26+i*12,x0,y-34+i*12,'ink',1.4);
 g+=`<rect x="${x0}" y="${y-t/2}" width="${len+ext}" height="${t}" fill="var(--pale)" stroke="var(--ink)" stroke-width="2"/>`;
 if(ext>1)g+=Ln(x0+len,y-34,x0+len,y+34,'sub',1.5,'5 4')+`<rect x="${x0+len}" y="${y-t/2}" width="${ext}" height="${t}" fill="var(--sub)" fill-opacity=".4"/>`;
 g+=arrow(x0+len+ext+3,y,x0+len+ext+36,y,'add',3.5)+T(Math.min(x0+len+ext+18,W-36),y-t/2-12,`${num(P)} kN`,{c:'add',b:1});
 return g+Ln(x0,138,x0+len,138,'mut',1)+Ln(x0,133,x0,143,'mut',1)+Ln(x0+len,133,x0+len,143,'mut',1)+T(x0+len/2,156,`原長 ${num(L)} m`,{c:'mut'})+T(x0+len/2,y+5,label,{z:12});
};
// 圓形斷面：D 外徑、d 內徑；inner＝內圈也有材料
const ring=(W,D,d,o={})=>{
 const cx=W/2,cy=100,R=72,r=R*d/D;let g=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="var(--pale)" stroke="var(--ink)" stroke-width="2.5"/>`;
 if(d)g+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--${o.inner?'line':'bg'})" stroke="var(--ink)" stroke-width="2"/>`;
 g+=Ln(cx-R,190,cx+R,190,'mut',1)+Ln(cx-R,185,cx-R,195,'mut',1)+Ln(cx+R,185,cx+R,195,'mut',1)+T(cx,208,o.outer??`外徑 ${num(D)} mm`,{c:'mut'});
 return g+(d?T(cx,cy+5,o.innerText??`內徑 ${num(d)}`,{z:12}):'');
};
Lessons.add({
id:'07-axial-torsion',no:7,unit:'材料力學',title:'軸力與扭轉',goal:'算得出桿件受拉、受扭時的應力和變形，也懂兩種材料怎麼分擔力量。',mins:60,
see:`
<h3>應力是「多擠」，應變是「變形多少比例」</h3>
[[stress]] [[strain]]
<div class="f">σ = P ÷ A　　ε = δ ÷ L</div>
<dl class="parts">
<dt>σ</dt><dd>應力，每單位面積分到的力（MPa = N/mm²）</dd>
<dt>ε</dt><dd>應變，伸長量占原長的比例，沒有單位</dd>
<dt>E</dt><dd>彈性模數，也就是材料的剛性，越大越難拉長。鋼約 200 GPa，混凝土約 25 GPa</dd></dl>
<h3>虎克定律把兩者連起來</h3>
[[hooke]]
<div class="f">σ = E ε　→　<b class="s">δ = PL ÷ (AE)</b></div>
<p>力越大、桿越長，伸長越多；面積越大、材料剛性越高，伸長越少。單位固定用 N、mm、MPa，算出來就是 mm。</p>
<h3>扭轉：同一套邏輯，換成轉的</h3>
[[twist]]
<div class="f">τ = T r ÷ J　　φ = TL ÷ (GJ)</div>
<dl class="parts">
<dt>T</dt><dd>扭矩。1 kN·m = 1,000,000 N·mm</dd>
<dt>J</dt><dd>極慣性矩。實心圓 J = πd⁴ ÷ 32；空心圓用外圓減內圓</dd>
<dt>r</dt><dd>離圓心的距離，最外緣剪應力最大</dd>
<dt>G</dt><dd>剪力模數，鋼約 80 GPa。φ 算出來是<b>弧度</b>，乘 180/π 才是度</dd></dl>
<h3>兩種材料綁在一起：變形相同，剛性大的分得多</h3>
<p>並排受力時，兩者伸長一樣，所以力量照 <b class="a">AE 的比例</b>分配；扭轉則照 GJ 的比例。</p>
[[share]]
<div class="exam"><b>考試怎麼問：</b>114 年結構分析第一題就是銅管套鋼軸，求最大扭矩。解法是「兩者轉角相同 → 照 GJ 分配扭矩 → 分別檢查容許剪應力」。</div>`,
pics:{
 stress:{h:150,cap:'總力一樣大：散在大面積上，每處分到的少；擠在小面積上，每處分到的多。應力就是「擠的程度」。',draw:W=>P.cols(W,2,420).map((c,i)=>{const w=i?30:84,n=i?3:7;let g=P.box(c.c-w/2,52,w,52,{s:'ink'});for(let k=0;k<n;k++){const x=c.c-w/2+w*(k+.5)/n;g+=arrow(x,i?14:32,x,50,i?'sub':'add',i?4:2)}return g+T(c.c,124,i?'面積小':'面積大',{b:1})+T(c.c,142,i?'應力 σ 大':'應力 σ 小',{c:i?'sub':'add',b:1})}).join('')},
 strain:{h:120,cap:'原長 L，被拉長了 δ。應變 ε 就是 δ 占 L 的比例。',draw:W=>{const w=Math.min(W-90,260),x=(W-w)/2-12;return P.wall(x,40,52)+P.box(x,28,w,24)+P.box(x+w,28,26,24,{f:'sub',o:.4,s:'sub'})+arrow(x+w+28,40,x+w+56,40,'add',4)+P.dim(x,72,x+w,72,'原長 L')+P.dim(x+w,72,x+w+26,72,'δ',{c:'sub'})+T(W/2,112,'ε = δ ÷ L',{b:1})}},
 hooke:{h:176,cap:'應力和應變成正比，直線的坡度就是 E。鋼比較陡，代表同樣應力下伸長得少。',draw:W=>{const w=Math.min(W-90,250),x=(W-w)/2-6,y=142;return arrow(x,y,x,14,'ink',2)+arrow(x,y,x+w+14,y,'ink',2)+T(x-8,24,'σ',{b:1,a:'end',z:16})+T(x+w+18,y+16,'ε',{b:1,z:16})+Ln(x,y,x+w*.34,30,'add',4)+Ln(x,y,x+w*.94,34,'sub',4)+T(x+w*.34+8,28,'鋼 E = 200',{c:'add',b:1,a:'start'})+T(x+w*.71,112,'鋁 E = 70',{c:'sub',b:1,a:'start'})+Ln(x,64,x+w*.76,64,'mut',1.2,'4 4')+Ln(x+w*.236,64,x+w*.236,y,'mut',1.2,'4 4')+Ln(x+w*.68,64,x+w*.68,y,'mut',1.2,'4 4')+T(x+w*.236,y+18,'伸長少',{z:12,c:'add'})+T(x+w*.68,y+18,'伸長多',{z:12,c:'sub'})}},
 twist:{h:184,cap:'左：原本筆直的線被扭成斜的，右端轉過的角度是 φ。右：剪應力在圓心是 0，越外圈越大。',draw:W=>{const [a,b]=P.cols(W,2,430),x=a.c-52,y=72;let g=P.box(x,y-28,104,56)+P.wall(x,y,72)+Ln(x,y,x+104,y,'mut',1.5,'5 4')+Ln(x,y,x+104,y-20,'sub',3.5)+P.turn(x+106,y,26,-60,70,'add',3)+T(x+56,y+48,'扭矩 T',{c:'add',b:1})+arrow(x+92,y+1,x+92,y-16,'sub',2)+T(x+92,y-34,'φ',{c:'sub',b:1,z:16});
  g+=P.ring(b.c,y,50,{f:'pale'})+P.dot(b.c,y,3);for(const [r,l] of [[16,12],[32,24],[48,36]])g+=arrow(b.c+r,y+l/2,b.c+r,y-l/2,'sub',2.5)+arrow(b.c-r,y-l/2,b.c-r,y+l/2,'sub',2.5);
  return g+Ln(b.c,y,b.c,y+50,'mut',1.5)+T(b.c+8,y+38,'r',{b:1,a:'start'})+T(b.c,150,'越外圈 τ 越大',{c:'sub',b:1})+T(a.c,150,'扭轉角 φ',{c:'sub',b:1})}},
 share:{h:176,cap:'蓋板往下壓，鋼和混凝土縮短一樣多。剛性大的（AE 大）要用比較多力才壓得下去，所以分得多。',draw:W=>{const x=W/2,y=132;const s=(cx,c,w)=>{let d=`M${cx} 58`;for(let i=0;i<7;i++)d+=`L${cx+(i%2?-14:14)} ${64+i*10}`;return P.path(d+`L${cx} ${y}`,{s:c,w})};return arrow(x,8,x,40,'ink',4)+T(x+10,22,'P',{b:1,a:'start'})+P.box(x-90,44,180,13,{s:'ink'})+s(x-48,'sub',6)+s(x+48,'add',2.5)+P.ground(x,y,190)+T(x-48,162,'鋼：分得多',{c:'sub',b:1})+T(x+48,162,'混凝土：分得少',{c:'add',b:1})+T(x-70,100,'硬',{c:'sub',b:1,a:'end'})+T(x+70,100,'軟',{c:'add',b:1,a:'start'})}}},
demo:{h:166,aria:'拉桿受力伸長，伸長量放大顯示',ctl:[{id:'P',label:'拉力 P',unit:'kN',min:0,max:200,step:10,v:100},{id:'A',label:'斷面積 A',unit:'mm²',min:800,max:3000,step:100,v:1000},{id:'E',label:'彈性模數 E（鋁 70／鋼 200）',unit:'GPa',min:70,max:200,step:130,v:200}],
 draw:(v,W)=>bar(W,{P:v.P,L:2,A:v.A,ext:v.P*2000/(v.A*v.E)*8}),
 read:v=>`<span>應力 σ = <b class="a">${num(v.P*1000/v.A,1)}</b> MPa</span><span>伸長 δ = <b class="s">${num(v.P*2000/(v.A*v.E),2)}</b> mm</span><span>伸長量放大顯示</span>`},
think:[
 {q:'把鋼桿換成一樣粗的鋁桿，拉力不變，應力會怎樣？',opts:['變大','變小','不變'],a:2,why:'應力只看力和面積，跟材料無關。會變的是伸長量：鋁的 E 只有鋼的約三分之一，伸長約 3 倍。'},
 {q:'鋼筋和混凝土一起受壓，鋼筋的應力大約是混凝土的幾倍？（E 分別是 200 和 25 GPa）',opts:['1 倍','8 倍','25 倍'],a:1,why:'應變相同，應力 = E × ε，所以比例就是 200 ÷ 25 = 8。這個比值叫 n，之後 RC 會一直用到。'}],
guide:{prompt:'（甲）鋼拉桿斷面積 <b>300 mm²</b>、長 <b>2 m</b>，受拉力 <b>60 kN</b>，E = 200 GPa。（乙）直徑 <b>60 mm</b> 的實心圓軸受扭矩 <b>2 kN·m</b>。',
 fig:{h:166,aria:'60 kN 拉桿',draw:W=>bar(W,{P:60,L:2,label:'A = 300 mm²'})},
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const el=(cap,t)=>M.fig(116,cap,W=>{const x=W/2-104,y=44,l=160;return P.wall(x,y,48)+P.box(x,y-10,l,20,{w:2})+P.box(x+l,y-10,26,20,{f:'sub',o:.5,s:'sub'})+arrow(x+l+28,y,x+l+58,y,'mut',4)+P.dim(x,y+32,x+l,y+32,'原長 2 m',{c:'add'})+T(x+l+13,y-20,t,{c:'sub',b:1})});
  const cir=(cap,over)=>M.fig(162,cap,W=>over(W/2,72,54));
  return [M.spread('60 kN','應力 ?','把 ~60 kN~ 分到切口的 300 mm² 上，*每 1 mm² 分到多少力*。',{A:'切口 300 mm²'}),
   el('應變是*伸長的部分*占 ~原來長度~ 的比例。','伸長 ÷ 原長'),el('*橘色*是多出來的長度（圖上放大很多）。','伸長 ?'),
   cir('J 看的是*整個圓面*離圓心有多遠。只跟 ~直徑~ 有關。',(x,y,r)=>P.ring(x,y,r,{f:'sub',o:.35,s:'sub',w:3})+P.dot(x,y,4)+P.dim(x-r,y+r+14,x+r,y+r+14,'直徑 60 mm',{c:'add'})),
   cir('扭轉時，*最外圈*的剪應力最大，圓心是 0。',(x,y,r)=>P.ring(x,y,r,{f:'pale',w:2})+[20,110,200,290].map(a=>P.turn(x,y,r+7,a,a+58,'sub',4)).join('')+arrow(x,y,x+r,y,'add',2.5)+P.dot(x,y,4)+T(x+r/2,y-8,'30 mm',{c:'add',b:1,z:12}))]})())(Beam,Pic,Mark),
 steps:[
  {ask:'（甲）應力是多少？',unit:'MPa',answer:200,d:1,hints:['先把 60 kN 換成 60,000 N。','60,000 ÷ 300。'],why:'60,000 ÷ 300 = 200 N/mm² = 200 MPa'},
  {ask:'（甲）應變是多少？請填「千分之幾」。',unit:'× 10⁻³',answer:1,d:2,hints:['ε = σ ÷ E，E = 200 GPa = 200,000 MPa。'],why:'200 ÷ 200,000 = 0.001 = 1 × 10⁻³'},
  {ask:'（甲）伸長多少？',unit:'mm',answer:2,d:2,hints:['δ = ε × L，長度換成 2000 mm。'],why:'0.001 × 2000 = 2 mm。2 m 長的鋼桿拉到 200 MPa，只伸長 2 mm。'},
  {ask:'（乙）極慣性矩 J 是多少？',unit:'× 10⁶ mm⁴',answer:PI*60**4/32/1e6,d:3,hints:['J = πd⁴ ÷ 32。','60⁴ = 12,960,000。'],why:'π × 60⁴ ÷ 32 = 1.272 × 10⁶ mm⁴',traps:[{v:PI*60**4/64/1e6,say:'πd⁴/64 是彎曲用的 I。扭轉用 J = πd⁴/32。'}]},
  {ask:'（乙）最大剪應力是多少？',unit:'MPa',answer:2e6*30/(PI*60**4/32),d:1,hints:['τ = T r ÷ J，r 是半徑 30 mm。','T = 2 × 10⁶ N·mm。'],why:'2 × 10⁶ × 30 ÷ (1.272 × 10⁶) = 47.2 MPa',traps:[{v:2e6*60/(PI*60**4/32),say:'r 要用半徑 30，不是直徑 60。'}]}]},
practice:[
 {name:'拉桿的應力與伸長',make(r){const d=r.pick([16,19,22,25,29,32]),P=r.step(20,120,5),L=r.step(1.5,6,.5),A=PI*d*d/4,s=P*1000/A,e=s*L*1000/200000;return{
  data:{d,P,L},prompt:`直徑 <b>${d} mm</b> 的圓鋼棒，長 <b>${num(L)} m</b>，受拉力 <b>${P} kN</b>，E = 200 GPa。求應力和伸長量。`,fig:{h:166,aria:'圓鋼棒受拉',draw:W=>bar(W,{P,L,label:`直徑 ${d} mm`})},
  fields:[{label:'應力',unit:'MPa',answer:s,d:1,traps:[{v:s/4,say:'圓面積是 πd²/4，或 πr²。你把直徑當半徑用了。'}]},{label:'伸長量',unit:'mm',answer:e,d:2}],
  solution:[`A = π × ${d}² ÷ 4 = ${num(A,1)} mm²`,`σ = ${num(P*1000)} ÷ ${num(A,1)} = <b>${num(s,1)} MPa</b>`,`δ = σL ÷ E = ${num(s,1)} × ${num(L*1000)} ÷ 200,000 = <b>${num(e,2)} mm</b>`]}}},
 {name:'圓軸扭轉',make(r){const D=r.step(50,120,10),d=r.pick([0,0,.5,.6])*D,Tq=r.step(1,12,.5),L=r.step(1,4,.5),J=PI*(D**4-d**4)/32,t=Tq*1e6*D/2/J,f=Tq*1e6*L*1000/(80000*J);return{
  data:{D,d,T:Tq,L},prompt:`${d?`空心圓軸外徑 <b>${D} mm</b>、內徑 <b>${num(d)} mm</b>`:`實心圓軸直徑 <b>${D} mm</b>`}，長 <b>${num(L)} m</b>，受扭矩 <b>${num(Tq)} kN·m</b>，G = 80 GPa。求最大剪應力，以及兩端的相對扭轉角（度）。`,fig:{h:216,aria:'圓軸斷面',draw:W=>ring(W,D,d)},
  fields:[{label:'最大剪應力',unit:'MPa',answer:t,d:1,traps:d?[{v:Tq*1e6*D/2/(PI*D**4/32),say:'空心軸的 J 要減掉內圓。'},{v:Tq*1e6*D/2/(PI*(D-d)**4/32),say:'J 是「外徑⁴ − 內徑⁴」，不是「(外徑 − 內徑)⁴」。'}]:[]},{label:'扭轉角',unit:'°',answer:f*180/PI,d:2,traps:[{v:f,say:'這是弧度，還要乘 180/π 換成度。'}]}],
  solution:[`J = π × ${d?`(${D}⁴ − ${num(d)}⁴)`:`${D}⁴`} ÷ 32 = ${num(J/1e6,3)} × 10⁶ mm⁴`,`τ = ${num(Tq)} × 10⁶ × ${D/2} ÷ J = <b>${num(t,1)} MPa</b>`,`φ = TL ÷ GJ = ${num(f,4)} 弧度`,`× 180/π = <b>${num(f*180/PI,2)}°</b>`]}}},
 {name:'兩種材料分擔軸力',make(r){const As=r.step(2000,8000,500),Ac=r.step(40000,120000,10000),P=r.step(600,2400,100),k=As*200+Ac*25,Ps=P*As*200/k,sc=(P-Ps)*1000/Ac;return{
  data:{As,Ac,P},prompt:`鋼管混凝土短柱，鋼管面積 <b>${num(As)} mm²</b>（E = 200 GPa），混凝土面積 <b>${num(Ac)} mm²</b>（E = 25 GPa），兩者一起受 <b>${num(P)} kN</b> 軸壓，保持彈性。求鋼管分擔的力，以及混凝土的壓應力大小。`,fig:{h:216,aria:'鋼管內填混凝土的斷面',draw:W=>ring(W,100,86,{inner:true,outer:'鋼管',innerText:'混凝土'})},
  fields:[{label:'鋼管分擔',unit:'kN',answer:Ps,d:1,traps:[{v:P*As/(As+Ac),say:'不能只照面積分。鋼的剛性大，要照 A × E 的比例分。'},{v:P-Ps,say:'這是混凝土分擔的力。'}]},{label:'混凝土應力',unit:'MPa',answer:sc,d:2,traps:[{v:P*1000/(As+Ac),say:'這是平均應力。先扣掉鋼管分擔的力，再除以混凝土面積。'}]}],
  solution:['兩者縮短量相同，所以力照 AE 分配',`鋼管 AE = ${num(As)} × 200 = ${num(As*200)}；混凝土 AE = ${num(Ac)} × 25 = ${num(Ac*25)}`,`鋼管 = ${num(P)} × ${num(As*200)} ÷ ${num(k)} = <b>${num(Ps,1)} kN</b>`,`混凝土 = ${num(P-Ps,1)} kN，應力 = ${num(P-Ps,1)} × 1000 ÷ ${num(Ac)} = <b>${num(sc,2)} MPa</b>`,`檢查：鋼管應力 = ${num(Ps*1000/As,1)} MPa，剛好是混凝土的 200 ÷ 25 = 8 倍`]}}}
]});
}
