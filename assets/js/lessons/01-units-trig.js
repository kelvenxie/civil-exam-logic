/* 第 1 課：單位換算與三角函數 */
{
const {num,T,Ln,arrow}=Beam,rad=d=>d*Math.PI/180;
// 畫力的分解三角形
const tri=(W,F,a,full,labels=['','',''])=>{
 const x0=70,y0=196,len=Math.min(W-170,170)*F/full,x1=x0+len*Math.cos(rad(a)),y1=y0-len*Math.sin(rad(a));
 return arrow(x0,y0,x1,y1,'ink',3)+arrow(x0,y0,x1,y0,'add',3)+arrow(x1,y0,x1,y1,'sub',3)
  +T(x0-10,y0+5,`${num(a,1)}°`,{c:'mut',a:'end'})+T((x0+x1)/2,y0+20,labels[0],{c:'add',b:1})
  +T(x1+10,(y0+y1)/2+5,labels[1],{c:'sub',b:1,a:'start'})+T((x0+x1)/2-10,(y0+y1)/2-10,labels[2],{b:1,a:'end'});
};
Lessons.add({
id:'01-units-trig',no:1,unit:'力學的地基',title:'單位與三角函數',goal:'把斜的力拆成水平和垂直，並在 kgf、kN、MPa 之間換算不出錯。',mins:40,
see:`
<h3>單位換算＝乘上一個等於 1 的分數</h3>
<p>1 m = 1000 mm，所以「1000 mm ÷ 1 m」等於 1。乘上去數量不變，只換了寫法。把單位一起寫進算式，能上下消掉的就是對的。</p>
<dl class="parts">
<dt>力</dt><dd>1 tf = 1000 kgf = 9.81 kN；1 kN = 1000 N</dd>
<dt>應力</dt><dd>力 ÷ 面積。1 MPa = 1 N/mm²；1 kgf/cm² = 0.0981 MPa</dd>
<dt>面積</dt><dd>長度的倍數要平方：1 m² = 1000 × 1000 = 1,000,000 mm²</dd>
</dl>
<h3>三角函數＝斜的東西在兩個方向各占多少</h3>
<p>直角三角形裡，角度固定，三邊的比例就固定。計算機已經存好這些比例：</p>
<div class="f">sin θ = 對邊 ÷ 斜邊<br>cos θ = 鄰邊 ÷ 斜邊<br>tan θ = 對邊 ÷ 鄰邊</div>
<p>斜的力 F 與水平夾 θ 時，<b class="a">水平分力 = F cos θ</b>（貼著角的那邊），<b class="s">垂直分力 = F sin θ</b>（角對面的那邊）。</p>
<div class="exam"><b>最常見的失分：</b>角度如果是跟<b>垂直線</b>夾的，sin 和 cos 就要對調。先畫三角形，再決定用哪個。計算機也要確認在 DEG（度）模式。</div>`,
demo:{h:232,aria:'斜力分解成水平與垂直分力的直角三角形',
 ctl:[{id:'F',label:'力 F',unit:'kN',min:20,max:100,step:5,v:80},{id:'a',label:'與水平的夾角 θ',unit:'°',min:10,max:80,step:5,v:30}],
 draw:(v,W)=>tri(W,v.F,v.a,100,['水平','垂直','F']),
 read:v=>`<span>水平 F cos θ = <b class="a">${num(v.F*Math.cos(rad(v.a)),1)}</b> kN</span><span>垂直 F sin θ = <b class="s">${num(v.F*Math.sin(rad(v.a)),1)}</b> kN</span>`},
think:[
 {q:'角度越接近 90°（力越直立），水平分力會怎樣？',opts:['變大','變小','不變'],a:1,why:'cos θ 從 1 降到 0。力越直立，水平方向分到的就越少。拖動上面的滑桿可以看到。'},
 {q:'1 m² 等於多少 mm²？',opts:['1,000','10,000','1,000,000'],a:2,why:'長和寬都要乘 1000，所以是 1000 × 1000。'}],
guide:{prompt:'一根斜撐受軸力 <b>F = 50 kN</b>，與水平夾 <b>30°</b>，斷面是 <b>100 mm × 100 mm</b> 的正方形。求水平分力、垂直分力和斜撐的應力。',
 fig:{h:232,aria:'50 kN 斜力與水平夾 30 度',draw:W=>tri(W,50,30,50,['水平 = ?','垂直 = ?','50 kN'])},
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
  fields:[{label:'水平分力',unit:'kN',answer:x,d:1,traps:[{v:y,say:`sin 和 cos 用反了。注意角度是跟${v?'垂直線':'水平線'}夾的。`}]},{label:'垂直分力',unit:'kN',answer:y,d:1,traps:[{v:x,say:`sin 和 cos 用反了。注意角度是跟${v?'垂直線':'水平線'}夾的。`}]}],
  solution:[v?`角度跟垂直線夾，所以垂直邊是「鄰邊」，用 cos；水平邊是「對邊」，用 sin。`:`角度跟水平線夾，所以水平邊是「鄰邊」，用 cos；垂直邊是「對邊」，用 sin。`,`水平 = ${F} × ${v?'sin':'cos'} ${a}° = <b>${num(x,1)} kN</b>`,`垂直 = ${F} × ${v?'cos':'sin'} ${a}° = <b>${num(y,1)} kN</b>`,`檢查：√(${num(x,1)}² + ${num(y,1)}²) ≈ ${F}`],
  solFig:{h:232,aria:'力的分解圖',draw:W=>tri(W,F,h,F,[num(x,1),num(y,1),`${F} kN`])}}}},
 {name:'由兩邊求斜長與角度',make(r){const a=r.step(2,9,.5),b=r.step(1.5,8,.5),c=Math.hypot(a,b),t=Math.atan2(b,a)*180/Math.PI;return{
  data:{a,b},prompt:`一段斜屋架水平投影 <b>${num(a)} m</b>，升高 <b>${num(b)} m</b>。求斜桿長度，以及它與水平的夾角。`,
  fields:[{label:'斜長',unit:'m',answer:c,d:2,traps:[{v:a+b,say:'斜長不是兩邊相加，要用畢氏定理。'}]},{label:'夾角',unit:'°',answer:t,d:1,traps:[{v:90-t,say:'這是與垂直線的夾角。與水平的夾角：tan θ = 升高 ÷ 水平。'},{v:t*Math.PI/180,say:'計算機在弧度模式，請切到 DEG。'}]}],
  solution:[`畢氏定理：斜長 = √(${num(a)}² + ${num(b)}²) = <b>${num(c,2)} m</b>`,`tan θ = 對邊 ÷ 鄰邊 = ${num(b)} ÷ ${num(a)} = ${num(b/a,3)}`,`θ = tan⁻¹(${num(b/a,3)}) = <b>${num(t,1)}°</b>`]}}}
]});
}
