/* 第 1 課：單位換算與三角函數 */
{
const P=Pic;
const {num,T,Ln,arrow}=Beam,rad=d=>d*Math.PI/180;
// 畫力的分解三角形
const tri=(W,F,a,full,labels=['','',''])=>{
 const x0=70,y0=196,len=Math.min(W-170,170)*F/full,x1=x0+len*Math.cos(rad(a)),y1=y0-len*Math.sin(rad(a));
 return arrow(x0,y0,x1,y1,'ink',3)+arrow(x0,y0,x1,y0,'add',3)+arrow(x1,y0,x1,y1,'sub',3)
  +T(x0-10,y0+5,`${num(a,1)}°`,{c:'mut',a:'end'})+T((x0+x1)/2,y0+20,labels[0],{c:'add',b:1})
  +T(x1+10,(y0+y1)/2+5,labels[1],{c:'sub',b:1,a:'start'})+T((x0+x1)/2-10,(y0+y1)/2-10,labels[2],{b:1,a:'end'});
};
// 題目用的圖：只標已知數，要求的畫「?」。v＝角度是跟垂直線夾的
const ask=(W,F,h,v,a)=>{const l=132,x=W/2-l*Math.cos(rad(h))/2,y=148,X=x+l*Math.cos(rad(h)),Y=y-l*Math.sin(rad(h)),m=rad(v?(h+90)/2:h/2);return (v?Ln(x,y,x,y-l,'mut',1.5,'5 4'):'')+Ln(x,y,X,y,'add',4)+Ln(X,y,X,Y,'sub',4)+arrow(x,y,X,Y,'ink',3)+Pic.arc(x,y,32,v?h:0,v?90:h,'mut',2)+T(x+48*Math.cos(m),y-48*Math.sin(m)+5,`${a}°`,{c:'mut',b:1,z:12.5})+T((x+X)/2,y+20,'水平 ?',{c:'add',b:1})+T(X+9,(y+Y)/2+5,'垂直 ?',{c:'sub',b:1,a:'start'})+T(X,Y-10,`${F} kN`,{b:1})};
const roof=(W,a,b)=>{const k=Math.min(150/a,100/b),x=W/2-a*k/2-8,y=130,X=x+a*k,Y=y-b*k;return Ln(x,y,X,y,'add',4)+Ln(X,y,X,Y,'add',4)+Ln(x,y,X,Y,'sub',4)+Pic.arc(x,y,24,0,Math.atan2(b,a)*180/Math.PI,'sub',2.5)+T(x-8,y+5,'夾角 ?',{c:'sub',b:1,a:'end',z:12.5})+T((x+X)/2-10,(y+Y)/2-8,'斜長 ?',{c:'sub',b:1,a:'end'})+T((x+X)/2,y+20,`${num(a)} m`,{c:'add',b:1})+T(X+9,(y+Y)/2+5,`${num(b)} m`,{c:'add',b:1,a:'start'})};
Lessons.add({
id:'01-units-trig',no:1,unit:'力學的地基',title:'單位與三角函數',goal:'把斜的力拆成水平和垂直，並在 kgf、kN、MPa 之間換算不出錯。',mins:40,
see:`
<h3>單位換算＝乘上一個等於 1 的分數</h3>
<p>1 m = 1000 mm，所以「1000 mm ÷ 1 m」等於 1。乘上去數量不變，只換了寫法。把單位一起寫進算式，能上下消掉的就是對的。</p>
[[force]]
<dl class="parts">
<dt>力</dt><dd>1 tf = 1000 kgf = 9.81 kN；1 kN = 1000 N</dd>
<dt>應力</dt><dd>力 ÷ 面積。1 MPa = 1 N/mm²；1 kgf/cm² = 0.0981 MPa</dd>
<dt>面積</dt><dd>長度的倍數要平方：1 m² = 1000 × 1000 = 1,000,000 mm²</dd>
</dl>
[[area]]
<h3>三角函數＝斜的東西在兩個方向各占多少</h3>
[[sides]]
<p>直角三角形裡，角度固定，三邊的比例就固定。計算機已經存好這些比例：</p>
<div class="f">sin θ = <b class="s">對邊</b> ÷ 斜邊<br>cos θ = <b class="a">鄰邊</b> ÷ 斜邊<br>tan θ = <b class="s">對邊</b> ÷ <b class="a">鄰邊</b></div>
[[sct]]
<p>斜的力 F 與水平夾 θ 時，<b class="a">水平分力 = F cos θ</b>（貼著角的那邊），<b class="s">垂直分力 = F sin θ</b>（角對面的那邊）。</p>
[[flip]]
<div class="exam"><b>最常見的失分：</b>角度如果是跟<b>垂直線</b>夾的，sin 和 cos 就要對調。先畫三角形，再決定用哪個。計算機也要確認在 DEG（度）模式。</div>`,
pics:{
 // 同樣大小的力，三種寫法
 force:{h:128,cap:'同一個力，三種寫法。長度一樣長，只是單位不同。',draw:W=>{const w=Math.min(W-20,380),x=(W-w)/2;return [['1 tf（公噸力）','ink'],['1000 kgf（公斤力）','add'],['9.81 kN（千牛頓）','sub']].map(([t,c],i)=>P.box(x,6+i*40,w,32,{s:c})+T(W/2,27+i*40,t,{c,b:1,z:15})).join('')}},
 area:{h:196,cap:'邊長變 1000 倍，面積要變 1000 × 1000 倍，所以是一百萬個小格（圖上的格子是放大示意）。',draw:W=>{const s=140,x=W/2-s/2+6,y=8;let g=P.box(x,y,s,s,{s:'add'});for(let i=1;i<14;i++)g+=Ln(x+i*10,y,x+i*10,y+s,'line',1)+Ln(x,y+i*10,x+s,y+i*10,'line',1);
  return g+P.box(x,y,s,s,{f:'none',s:'add',w:2.5})+P.dim(x,y+s+12,x+s,y+s+12,'1 m = 1000 mm')+T(x-10,y+62,'1 m',{c:'mut',z:12,a:'end'})+T(x-10,y+80,'= 1000 mm',{c:'mut',z:12,a:'end'})+P.box(x,y,10,10,{f:'sub',s:'sub',w:1})+T(x+16,y+30,'一小格 = 1 mm²',{c:'sub',z:12,b:1,a:'start'})}},
 // 三邊的名稱
 sides:{h:226,cap:'先找到角 θ，再認邊：正對面是對邊，貼著 θ 的是鄰邊，最長那條是斜邊。',draw:W=>{const x0=W/2-120,y0=180,x1=x0+190,y1=y0-128;
  return P.poly([[x0,y0],[x1,y0],[x1,y1]],{f:'pale',s:'none'})+P.right(x1,y0,-1,-1,13)+Ln(x0,y0,x1,y1,'ink',5)+Ln(x0,y0,x1,y0,'add',5)+Ln(x1,y0,x1,y1,'sub',5)+P.arc(x0,y0,44,0,34,'mut',2.5)+T(x0+58,y0-13,'θ',{b:1,z:18})
   +T((x0+x1)/2-14,(y0+y1)/2-28,'斜邊',{b:1,z:18,a:'end'})+T((x0+x1)/2-14,(y0+y1)/2-10,'最長、斜的',{c:'mut',z:12,a:'end'})
   +T(x1+12,(y0+y1)/2,'對邊',{c:'sub',b:1,z:18,a:'start'})+T(x1+12,(y0+y1)/2+18,'θ 正對面',{c:'mut',z:12,a:'start'})
   +T((x0+x1)/2,y0+25,'鄰邊',{c:'add',b:1,z:18})+T((x0+x1)/2,y0+42,'貼著 θ 的那條',{c:'mut',z:12})}},
 // 三個函數各用到哪兩條邊
 sct:{h:166,cap:'粗線就是要用的兩條邊。sin 用對邊和斜邊，cos 用鄰邊和斜邊，tan 不用斜邊。',draw:W=>P.cols(W,3).map((c,i)=>{const x0=c.c-38,x1=c.c+38,y0=72,y1=18,on=[[0,1,1],[1,0,1],[1,1,0]][i],L=(a,b,d,e,k,o)=>Ln(a,b,d,e,o?k:'line',o?5:2);
   const top=i===1?['鄰邊','add']:['對邊','sub'],bot=i===2?['鄰邊','add']:['斜邊','ink'];
   return L(x0,y0,x1,y0,'add',on[0])+L(x1,y0,x1,y1,'sub',on[1])+L(x0,y0,x1,y1,'ink',on[2])+P.arc(x0,y0,20,0,35)+T(x0+27,y0-6,'θ',{z:12,b:1})
    +T(c.c,104,['sin','cos','tan'][i]+' θ =',{b:1,z:15})+T(c.c,128,top[0],{c:top[1],b:1,z:15})+Ln(c.c-24,135,c.c+24,135,'ink',2)+T(c.c,154,bot[0],{c:bot[1],b:1,z:15})}).join('')},
 // 角度換到另一個角，名稱就對調
 flip:{h:190,cap:'三角形一樣，θ 換了位置，對邊和鄰邊就對調。所以一定要先找 θ 在哪個角。',draw:W=>P.cols(W,2,420).map((c,i)=>{const x0=c.c-60,x1=c.c+34,y0=140,y1=62;
   return T(c.c,20,i?'θ 跟垂直線夾':'θ 跟水平線夾',{b:1})+T(c.c,38,i?'垂直 = F cos θ':'水平 = F cos θ',{c:'add',z:12,b:1})+Ln(x0,y0,x1,y1,'ink',4)+Ln(x0,y0,x1,y0,i?'sub':'add',4)+Ln(x1,y0,x1,y1,i?'add':'sub',4)
    +(i?P.arc(x1,y1,24,219,270)+T(x1-14,y1+42,'θ',{b:1}):P.arc(x0,y0,26,0,39)+T(x0+37,y0-9,'θ',{b:1}))+T(c.c-4,y0+21,i?'對邊':'鄰邊',{c:i?'sub':'add',b:1})+T(x1+7,(y0+y1)/2+8,i?'鄰邊':'對邊',{c:i?'add':'sub',b:1,a:'start'})+T((x0+x1)/2-12,(y0+y1)/2-8,'F',{b:1,a:'end'})}).join('')}},
demo:{h:232,aria:'斜力分解成水平與垂直分力的直角三角形',
 ctl:[{id:'F',label:'力 F',unit:'kN',min:20,max:100,step:5,v:80},{id:'a',label:'與水平的夾角 θ',unit:'°',min:10,max:80,step:5,v:30}],
 draw:(v,W)=>tri(W,v.F,v.a,100,['水平','垂直','F']),
 read:v=>`<span>水平 F cos θ = <b class="a">${num(v.F*Math.cos(rad(v.a)),1)}</b> kN</span><span>垂直 F sin θ = <b class="s">${num(v.F*Math.sin(rad(v.a)),1)}</b> kN</span>`},
think:[
 {q:'角度越接近 90°（力越直立），水平分力會怎樣？',opts:['變大','變小','不變'],a:1,why:'cos θ 從 1 降到 0。力越直立，水平方向分到的就越少。拖動上面的滑桿可以看到。'},
 {q:'1 m² 等於多少 mm²？',opts:['1,000','10,000','1,000,000'],a:2,why:'長和寬都要乘 1000，所以是 1000 × 1000。'}],
guide:{prompt:'一根斜撐受軸力 <b>F = 50 kN</b>，與水平夾 <b>30°</b>，斷面是 <b>100 mm × 100 mm</b> 的正方形。求水平分力、垂直分力和斜撐的應力。',
 fig:{h:232,aria:'50 kN 斜力與水平夾 30 度',draw:W=>tri(W,50,30,50,['水平 = ?','垂直 = ?','50 kN'])},
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  // 直角三角形：on＝0 水平、1 垂直
  const t3=on=>W=>{const x=W/2-88,y=104,X=x+146,Y=y-84;return Ln(x,y,X,Y,'ink',3)+Ln(x,y,X,y,on?'line':'sub',on?3:6)+Ln(X,y,X,Y,on?'sub':'line',on?6:3)+P.arc(x,y,34,0,30,'mut',2)+T(x+48,y-8,'30°',{c:'mut',z:12})+T(x+62,y-52,'50 kN',{b:1,a:'end'})+(on?T(X+10,y-38,'垂直 ?',{c:'sub',b:1,a:'start'}):T((x+X)/2,y+20,'水平 ?',{c:'sub',b:1}))};
  // 斜撐切成兩段，露出切口
  const cut=W=>{const s=Math.min(1,W/310),u=[.866,-.5],b=[-15*s,-26*s],z=[-16*s,-4*s],o=[W/2-108*s,112],at=(l,...v)=>v.reduce((p,q)=>[p[0]+q[0],p[1]+q[1]],[o[0]+u[0]*l*s,o[1]+u[1]*l*s]),bar=(p,q,c)=>P.poly([at(p,b),at(q,b),at(q,b,z),at(p,b,z)],{w:2})+P.poly([at(p),at(q),at(q,b),at(p,b)],{w:2})+P.poly([at(p),at(p,b),at(p,b,z),at(p,z)],c?{f:'sub',o:.55,s:'sub',w:2.5}:{w:2}),x=W/2+52*s,q=66*s;
   return bar(0,46)+bar(70,122,1)+T(o[0]+44*s,20,'斜撐切一刀',{c:'mut',z:12})+arrow(W/2+12*s,82,x-8,82,'sub',2.5)+P.box(x,52,q,q,{f:'sub',o:.4,s:'sub',w:2.5})+T(x+q/2,52+q/2+5,'面積 ?',{c:'sub',b:1})+T(x+q/2,43,'100 mm',{c:'add',b:1,z:12})+T(x+q/2,52+q+17,'切口正面',{c:'mut',z:12})};
  return [M.fig(130,'斜力在*水平方向*占了多少。這條邊貼著 30° 角。',t3(0)),M.fig(130,'斜力在*垂直方向*占了多少。這條邊在 30° 角的正對面。',t3(1)),
   M.fig(150,'*斷面積*就是把斜撐垂直切斷，露出來的切口面積。切口是邊長 ~100 mm~ 的正方形。',cut),
   M.flow('同一個力換成 *N* 來寫，大小沒有變。',[['50 kN','題目給的','add'],['× 1000','差 1000 倍'],['? N','這一步','sub']]),
   M.spread('50 kN','應力 ?','應力是把 ~50 kN~ 平均分到整個切口，*每 1 mm² 分到多少力*。',{A:'切口 10,000 mm²',push:true})]})())(Beam,Pic,Mark),
 steps:[
  {ask:'水平分力是多少？',unit:'kN',answer:50*Math.cos(rad(30)),d:1,hints:['水平邊貼著 30° 角，是「鄰邊」，用 cos。','計算機按 50 × cos 30°，確認是 DEG 模式。'],why:'50 × cos 30° = 50 × 0.866 = 43.3 kN',traps:[{v:25,say:'你用了 sin。水平邊貼著角，要用 cos。'}]},
  {ask:'垂直分力是多少？',unit:'kN',answer:25,d:1,hints:['垂直邊在 30° 角的對面，是「對邊」，用 sin。','50 × sin 30°，而 sin 30° = 0.5。'],why:'50 × sin 30° = 25 kN。檢查：√(43.3² + 25²) = 50，剛好是原來的力。',traps:[{v:50*Math.cos(rad(30)),say:'你用了 cos。垂直邊在角的對面，要用 sin。'}]},
  {ask:'斷面積是多少 mm²？',unit:'mm²',answer:10000,d:0,hints:['正方形面積 = 邊長 × 邊長。'],why:'100 × 100 = 10,000 mm²'},
  {ask:'軸力 50 kN 換成 N 是多少？',unit:'N',answer:50000,d:0,hints:['1 kN = 1000 N。'],why:'50 × 1000 = 50,000 N。先換成 N 和 mm²，除出來直接就是 MPa。'},
  {ask:'應力是多少 MPa？',unit:'MPa',answer:5,d:2,hints:['應力 = 力 ÷ 面積，而且 1 N/mm² = 1 MPa。'],why:'50,000 N ÷ 10,000 mm² = 5 N/mm² = 5 MPa'}]},
practice:[
 {name:'單位換算',make(r){const fc=r.pick([210,245,280,315,350,420]),P=r.step(12,95,1);return{
  data:{fc,P},prompt:`混凝土抗壓強度 f′c = <b>${fc} kgf/cm²</b>，柱子承受 <b>${P} tf</b> 的軸力。分別換算成 MPa 和 kN。`,
  fields:[{label:'f′c',unit:'MPa',answer:fc*.0980665,d:1,traps:[{v:fc/.0980665,say:'方向反了。1 kgf/cm² 只有 0.0981 MPa，換成 MPa 數字要變小。'}]},{label:'軸力',unit:'kN',answer:P*9.80665,d:1,traps:[{v:P/9.80665,say:'方向反了。1 tf 是 9.81 kN，換成 kN 數字要變大。'}]}],
  solution:[`f′c = ${fc} × 0.0981 = <b>${num(fc*.0980665,1)} MPa</b>`,`軸力 = ${P} × 9.81 = <b>${num(P*9.80665,1)} kN</b>`,'快速檢查：kgf/cm² 換 MPa 大約除以 10；tf 換 kN 大約乘以 10。']}}},
 {name:'斜力分解',make(r){const F=r.step(20,120,5),a=r.pick([20,25,35,40,50,55,60,65]),v=r.pick([0,1]),h=v?90-a:a,x=F*Math.cos(rad(h)),y=F*Math.sin(rad(h));return{
  data:{F,a,fromVertical:v},prompt:`一個 <b>${F} kN</b> 的斜力，與<b>${v?'垂直線':'水平線'}</b>夾 <b>${a}°</b>。求水平分力和垂直分力的大小。`,
  fig:{h:176,aria:'斜力與夾角',draw:W=>ask(W,F,h,v,a)},
  fields:[{label:'水平分力',unit:'kN',answer:x,d:1,traps:[{v:y,say:`sin 和 cos 用反了。注意角度是跟${v?'垂直線':'水平線'}夾的。`}]},{label:'垂直分力',unit:'kN',answer:y,d:1,traps:[{v:x,say:`sin 和 cos 用反了。注意角度是跟${v?'垂直線':'水平線'}夾的。`}]}],
  solution:[v?`角度跟垂直線夾，所以垂直邊是「鄰邊」，用 cos；水平邊是「對邊」，用 sin。`:`角度跟水平線夾，所以水平邊是「鄰邊」，用 cos；垂直邊是「對邊」，用 sin。`,`水平 = ${F} × ${v?'sin':'cos'} ${a}° = <b>${num(x,1)} kN</b>`,`垂直 = ${F} × ${v?'cos':'sin'} ${a}° = <b>${num(y,1)} kN</b>`,`檢查：√(${num(x,1)}² + ${num(y,1)}²) ≈ ${F}`],
  solFig:{h:232,aria:'力的分解圖',draw:W=>tri(W,F,h,F,[num(x,1),num(y,1),`${F} kN`])}}}},
 {name:'由兩邊求斜長與角度',make(r){const a=r.step(2,9,.5),b=r.step(1.5,8,.5),c=Math.hypot(a,b),t=Math.atan2(b,a)*180/Math.PI;return{
  data:{a,b},prompt:`一段斜屋架水平投影 <b>${num(a)} m</b>，升高 <b>${num(b)} m</b>。求斜桿長度，以及它與水平的夾角。`,
  fig:{h:158,aria:'屋架的直角三角形',draw:W=>roof(W,a,b)},
  fields:[{label:'斜長',unit:'m',answer:c,d:2,traps:[{v:a+b,say:'斜長不是兩邊相加，要用畢氏定理。'}]},{label:'夾角',unit:'°',answer:t,d:1,traps:[{v:90-t,say:'這是與垂直線的夾角。與水平的夾角：tan θ = 升高 ÷ 水平。'},{v:t*Math.PI/180,say:'計算機在弧度模式，請切到 DEG。'}]}],
  solution:[`畢氏定理：斜長 = √(${num(a)}² + ${num(b)}²) = <b>${num(c,2)} m</b>`,`tan θ = 對邊 ÷ 鄰邊 = ${num(b)} ÷ ${num(a)} = ${num(b/a,3)}`,`θ = tan⁻¹(${num(b/a,3)}) = <b>${num(t,1)}°</b>`]}}}
]});
}
