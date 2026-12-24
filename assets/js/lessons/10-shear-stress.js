/* 第 10 課：梁的剪應力 */
{
const P=Pic;
const {num,T,Ln,arrow}=Beam,{props,rect,ibeam,draw}=Section;
// τ（MPa）＝V Q ÷ (I b)：V 用 kN、長度用 cm，換算係數 10
const tau=(V,Q,I,b)=>10*V*Q/(I*b);
const widthAt=(rs,y)=>(rs.find(r=>y>=r.y&&y<=r.y+r.h)??rs[0]).b;
// 左斷面（塗色＝Q 用到的面積）、右剪應力分布；cut＝離中性軸的高度；max＝滿刻度
const fig=(W,rs,V,cut,o={})=>{
 const p=props(rs),s=draw(rs,{cx:W*.27+16,top:30,h:174,w:W*.36,na:true,shade:cut==null?null:[p.yb+cut,p.H]}),x0=W*.62,len=Math.min(W*.22,130);
 const pts=[];for(const r of [...rs].sort((a,b)=>a.y-b.y))for(let i=0;i<=24;i++){const y=r.y+r.h*i/24;pts.push([y,tau(V,p.Q(y),p.I,r.b)])}
 const m=o.max??Math.max(...pts.map(q=>q[1])),X=v=>x0+len*v/m;
 let g=s.g+`<path d="M${x0} ${s.Y(0)}${pts.map(([y,v])=>`L${X(v)} ${s.Y(y)}`).join('')}L${x0} ${s.Y(p.H)}Z" fill="var(--sub)" fill-opacity=".25" stroke="var(--sub)" stroke-width="2"/>`+Ln(x0,s.Y(p.H)-6,x0,s.Y(0)+6,'ink',1.5)+T(x0,s.Y(p.H)-13,'剪應力 τ',{c:'mut',z:12,a:'start'});
 if(cut!=null){const y=p.yb+cut,v=tau(V,p.Q(y),p.I,widthAt(rs,y));g+=Ln(s.left,s.Y(y),X(v),s.Y(y),'ink',1.5,'4 4')+`<circle cx="${X(v)}" cy="${s.Y(y)}" r="5" fill="var(--sub)"/>`+(o.ask?'':T(X(v)+9,s.Y(y)+4,num(v,2),{c:'sub',b:1,a:'start'}))}
 return g;
};
Lessons.add({
id:'10-shear-stress',no:10,unit:'材料力學',title:'梁的剪應力',goal:'用 τ = VQ ÷ (Ib) 求任一高度的剪應力，並知道最大值在哪裡。',mins:55,
see:`
<h3>剪應力是層與層之間的「錯動」</h3>
[[cards]]
<p>把一疊紙彎曲，紙張之間會滑動。梁是一整塊，不能滑，層與層之間就產生剪應力來拉住彼此。</p>
<div class="f">τ = V Q ÷ ( I b )</div>
[[qpic]]
<dl class="parts">
<dt>V</dt><dd>該斷面的剪力，從剪力圖讀</dd>
<dt>Q</dt><dd>切線<b>以外那塊面積</b> × 它的中心到中性軸的距離</dd>
<dt>I</dt><dd>整個斷面的慣性矩</dd>
<dt>b</dt><dd>切線那個高度的寬度</dd></dl>
<h3>最大值在中性軸，上下緣是 0</h3>
[[dist]]
<p>拖動切線高度：越靠近中性軸，藍色面積越大，Q 就越大。這跟彎曲應力<b>剛好相反</b>。</p>
<div class="f">矩形斷面：τ<sub>max</sub> = 1.5 V ÷ A</div>
<h3>單位換算</h3>
[[unit]]
<p>V 用 kN，Q 用 cm³，I 用 cm⁴，b 用 cm 時：<b>τ (MPa) = 10 × V Q ÷ (I b)</b>。</p>
<div class="exam"><b>為什麼要懂：</b>工字梁的腹板很薄（b 小），所以剪應力幾乎都集中在腹板。鋼結構檢核剪力時只算腹板面積，道理就在這裡。</div>`,
pics:{
 cards:{h:168,cap:'左：一疊沒黏的紙，彎的時候層與層會滑開。右：黏成一塊就滑不動，上下兩層互相拉住的力（橘箭頭）就是剪應力。',draw:W=>P.cols(W,2,430).map((c,i)=>{const w=c.w-56,n=5,t=11,f=k=>p=>40+k*t+20*(1-((p-c.c)/(w/2))**2);let g='';for(let k=0;k<=n;k++){if(i&&k&&k<n)continue;g+=P.curve(f(k),c.c-w/2,c.c+w/2,'ink',k&&k<n?1.2:2)}
   if(!i)for(let k=0;k<n;k++)for(const s of [-1,1]){const x=c.c+s*(w/2),d=s*(9-k*2);g+=P.box(Math.min(x,x+d),40+k*t,Math.abs(d),t,{f:'sub',o:.35,s:'sub',w:1})}else{g+=Ln(c.c-w/2,40,c.c-w/2,40+n*t,'ink',2)+Ln(c.c+w/2,40,c.c+w/2,40+n*t,'ink',2);for(const s of [-1,1]){const x=c.c+s*w*.24;g+=arrow(x+14*s,72,x-14*s,72,'sub',3)+arrow(x-14*s,86,x+14*s,86,'sub',3)}}
   return g+arrow(c.c,12,c.c,57,'mut',3)+T(c.c,136,i?'黏成一塊':'沒黏的紙',{b:1})+T(c.c,156,i?'產生剪應力 τ':'層層滑開',{c:'sub',b:1,z:12})}).join('')},
 qpic:{h:196,cap:'想知道切線處的剪應力：先看切線以外的藍色面積，Q = 藍色面積 × 它的中心到中性軸的距離。',draw:W=>{const x=W/2-24;return P.box(x-36,18,72,150)+P.box(x-36,18,72,44,{f:'add',o:.4,s:'add'})+P.dot(x,40)+Ln(x-58,93,x+62,93,'sub',2.5,'6 4')+T(x-62,97,'中性軸',{c:'sub',b:1,a:'end',z:12})+Ln(x-48,62,x+48,62,'ink',2.5)+T(x-52,58,'切線',{b:1,a:'end',z:12})+P.dim(x+58,40,x+58,93,'距離',{c:'add'})+T(x+42,24,'面積',{c:'add',b:1,a:'start',z:12})+P.dim(x-36,180,x+36,180,'')+T(x+44,185,'寬 b',{c:'mut',z:12,a:'start'})}},
 dist:{h:176,cap:'兩種應力剛好相反：彎曲應力在上下緣最大，剪應力在中性軸最大。',draw:W=>P.cols(W,3).map((c,i)=>{const y=80,h=54,x=c.c-18;return T(c.c,16,['斷面','彎曲應力 σ','剪應力 τ'][i],{b:1,z:12})+[P.box(c.c-22,y-h,44,2*h),P.poly([[c.c,y-h],[c.c-34,y-h],[c.c,y]],{f:'add',o:.3,s:'add'})+P.poly([[c.c,y+h],[c.c+34,y+h],[c.c,y]],{f:'sub',o:.3,s:'sub'})+Ln(c.c,y-h,c.c,y+h,'ink',1.5),P.path(`M${x} ${y-h}Q${x+88} ${y} ${x} ${y+h}Z`,{f:'sub',o:.3,s:'sub'})][i]+Ln(c.x+4,y,c.x+c.w-4,y,'mut',1.2,'5 4')+T(c.c,162,['','外緣最大','中間最大'][i],{b:1,c:'sub',z:12})}).join('')},
 unit:{h:66,cap:'kN 換 N 乘 1000，cm² 換 mm² 除 100，合起來就是乘 10。',draw:W=>P.flow(W,6,[['V Q ÷ I b','kN/cm²'],['× 1000','kN → N','sub'],['÷ 100','→ MPa','add']])}},
demo:{h:240,aria:'矩形斷面與剪應力分布',ctl:[{id:'V',label:'剪力 V',unit:'kN',min:50,max:300,step:10,v:180},{id:'y',label:'切線離中性軸',unit:'cm',min:0,max:29,step:1,v:10}],
 draw:(v,W)=>fig(W,rect(30,60),v.V,v.y,{max:2.5}),
 read:v=>{const p=props(rect(30,60)),Q=p.Q(30+v.y);return `<span>Q = <b class="a">${num(Q,0)}</b> cm³</span><span>τ = <b class="s">${num(tau(v.V,Q,p.I,30),2)}</b> MPa</span><span>斷面 30 × 60 cm</span>`}},
think:[
 {q:'梁斷面的上緣，剪應力是多少？',opts:['最大','0','等於平均值'],a:1,why:'上緣以外沒有面積，Q = 0，所以剪應力是 0。'},
 {q:'簡支梁受均布載重，哪個斷面的剪應力最大？',opts:['跨度中央','支承旁邊','到處一樣'],a:1,why:'支承旁的剪力 V 最大；跨中 V = 0，那裡是彎曲應力最大。所以箍筋在支承附近要排得比較密。'}],
guide:{prompt:'矩形斷面 <b>30 × 50 cm</b>，承受剪力 <b>100 kN</b>。求中性軸的剪應力，再用速算公式檢查。',
 fig:{h:240,aria:'30 × 50 矩形斷面',draw:W=>fig(W,rect(30,50),100,0,{ask:true})},
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const rs=Section.rect(30,50),s=(cap,over,dx=0)=>M.sect(176,rs,cap,o=>over(o)+Ln(o.L-4,o.Y(25),o.R+8,o.Y(25),'add',2.5,'6 4'),{dx}),up=(o,c)=>P.box(o.L,o.Y(50),o.R-o.L,25*o.k,{f:c,o:.4,s:c}),
   par=(o,k)=>{const x=o.R+30,h=50*o.k;return P.path('M'+Array.from({length:31},(_,i)=>{const z=i/30;return (x+48*4*z*(1-z)).toFixed(1)+' '+(o.Y(50)+h*z).toFixed(1)}).join('L')+'Z',{f:'mut',o:.12,s:'mut'})+(k?Ln(x+32,o.Y(50),x+32,o.Y(0),'add',2.5,'5 4')+T(x+32,o.Y(0)+18,'平均',{c:'add',b:1,z:12}):'')+arrow(x,o.Y(25),x+48,o.Y(25),'sub',4.5)+T(x+54,o.Y(25)+5,k?'1.5 倍':'τ ?',{c:'sub',b:1,a:'start',z:12.5})};
  return [s('*整個斷面*對 ~中性軸~ 的慣性矩。',o=>o.part(0)),s('~中性軸~以上的*上半塊面積*。',o=>up(o,'sub')),
   s('Q＝~上半塊面積~ × *它的中心到中性軸的距離*。',o=>up(o,'add')+P.dot(o.cx,o.Y(37.5),5,'sub')+P.dim(o.R+14,o.Y(37.5),o.R+14,o.Y(25),'12.5',{c:'sub'})),
   s('剪應力在*中性軸*最大，上下緣是 0。',o=>par(o,0),-44),s('矩形斷面的*最大值*，剛好是 ~平均值~ 的 1.5 倍。',o=>par(o,1),-44)]})())(Beam,Pic,Mark),
 steps:[
  {ask:'慣性矩 I 是多少？',unit:'cm⁴',answer:312500,d:0,hints:['bh³ ÷ 12 = 30 × 50³ ÷ 12。'],why:'30 × 125,000 ÷ 12 = 312,500 cm⁴'},
  {ask:'中性軸以上的面積是多少？',unit:'cm²',answer:750,d:0,hints:['上半部：30 × 25。'],why:'30 × 25 = 750 cm²'},
  {ask:'這塊面積的 Q 是多少？',unit:'cm³',answer:9375,d:0,hints:['乘上它的中心到中性軸的距離。','上半部的中心在 25 ÷ 2 = 12.5 cm。'],why:'750 × 12.5 = 9,375 cm³',traps:[{v:750*25,say:'距離要量到那塊面積的中心 12.5，不是到上緣 25。'}]},
  {ask:'中性軸的剪應力是多少？',unit:'MPa',answer:1,d:2,hints:['τ = 10 × V Q ÷ (I b)。','10 × 100 × 9,375 ÷ (312,500 × 30)。'],why:'9,375,000 ÷ 9,375,000 = 1.00 MPa'},
  {ask:'用 1.5 V ÷ A 檢查，得到多少？',unit:'MPa',answer:1,d:2,hints:['V = 100,000 N，A = 300 × 500 = 150,000 mm²。'],why:'1.5 × 100,000 ÷ 150,000 = 1.00 MPa，一致。',traps:[{v:2/3,say:'這是平均剪應力，還要乘 1.5。'}]}]},
practice:[
 {name:'由載重求最大剪應力',make(r){const L=r.int(4,10),w=r.step(10,50,2),[b,h]=r.pick([[20,40],[25,50],[30,50],[30,60],[35,70]]),V=w*L/2,t=1.5*V*10/(b*h),bm={L,sup:[0,L],udl:[{w,a:0,b:L}]};return{
  data:{beam:bm,rs:rect(b,h)},prompt:`簡支梁載重如圖，矩形斷面寬 <b>${b} cm</b>、高 <b>${h} cm</b>。求最大剪力和最大剪應力。`,fig:{h:Beam.FIG_H,aria:'簡支梁受均布載重',draw:W=>Beam.figure(W,bm)},
  fields:[{label:'最大剪力',unit:'kN',answer:V,d:1,traps:[{v:w*L,say:'這是總載重，兩端支承各分一半。'}]},{label:'最大剪應力',unit:'MPa',answer:t,d:2,traps:[{v:t/1.5,say:'這是平均剪應力。矩形斷面的最大值要乘 1.5。'}]}],
  solution:[`最大剪力在支承旁：V = ${w} × ${L} ÷ 2 = <b>${num(V,1)} kN</b>`,`A = ${b*10} × ${h*10} = ${num(b*h*100)} mm²`,`τ = 1.5 × ${num(V*1000)} ÷ ${num(b*h*100)} = <b>${num(t,2)} MPa</b>`]}}},
 {name:'矩形斷面任一高度',make(r){const b=r.step(20,40,5),h=r.pick([40,50,60,70,80]),y=r.step(5,h/2-5,5),V=r.step(80,400,20),rs=rect(b,h),p=props(rs),a=h/2-y,Q=b*a*(y+a/2),t=tau(V,Q,p.I,b);return{
  data:{rs,V,y},prompt:`矩形斷面 <b>${b} × ${h} cm</b> 承受剪力 <b>${V} kN</b>。求中性軸上方 <b>${y} cm</b> 處的 Q 和剪應力。`,fig:{h:240,aria:'矩形斷面與切線位置',draw:W=>fig(W,rs,V,y,{ask:true})},
  fields:[{label:'Q',unit:'cm³',answer:Q,d:0,traps:[{v:b*a*a/2,say:'距離要從中性軸量到那塊面積的中心，不是從切線量。'},{v:b*h*h/8,say:'這是中性軸處的 Q。題目問的是上方的位置。'}]},{label:'剪應力',unit:'MPa',answer:t,d:2,traps:[{v:15*V/(b*h),say:'這是中性軸的最大值。題目問的是上方的位置。'}]}],
  solution:[`I = ${b} × ${h}³ ÷ 12 = ${num(p.I,0)} cm⁴`,`切線以上高 ${h/2} − ${y} = ${a} cm，面積 ${num(b*a)} cm²，中心離中性軸 ${num(y+a/2)} cm`,`Q = ${num(b*a)} × ${num(y+a/2)} = <b>${num(Q,0)} cm³</b>`,`τ = 10 × ${V} × ${num(Q,0)} ÷ (${num(p.I,0)} × ${b}) = <b>${num(t,2)} MPa</b>`],solFig:{h:240,aria:'剪應力分布',draw:W=>fig(W,rs,V,y)}}}},
 {name:'工字形中性軸',make(r){const B=r.step(30,50,5),t=r.pick([4,5,6]),w=r.pick([4,5,6,8]),hw=r.step(40,70,10),V=r.step(100,500,20),rs=ibeam(B,t,w,hw),p=props(rs),q1=B*t*(hw/2+t/2),q2=w*hw/2*hw/4,Q=q1+q2,v=tau(V,Q,p.I,w);return{
  data:{rs,V,y:0},prompt:`工字形斷面：翼板 <b>${B} × ${t} cm</b>，腹板 <b>${w} × ${hw} cm</b>，I = <b>${num(p.I,0)} cm⁴</b>，剪力 <b>${V} kN</b>。求中性軸的 Q 和剪應力。`,fig:{h:240,aria:'工字形斷面',draw:W=>fig(W,rs,V,0,{ask:true})},
  fields:[{label:'Q',unit:'cm³',answer:Q,d:0,traps:[{v:q1,say:'漏了上半段腹板的面積。'},{v:q2,say:'漏了翼板的面積。'}]},{label:'剪應力',unit:'MPa',answer:v,d:2,traps:[{v:tau(V,Q,p.I,B),say:'b 要用切線處的寬度，中性軸在腹板上，不是翼板寬。'}]}],
  solution:[`翼板：${B} × ${t} × ${num(hw/2+t/2)} = ${num(q1,0)} cm³`,`上半腹板：${w} × ${hw/2} × ${num(hw/4)} = ${num(q2,0)} cm³`,`Q = <b>${num(Q,0)} cm³</b>`,`τ = 10 × ${V} × ${num(Q,0)} ÷ (${num(p.I,0)} × ${w}) = <b>${num(v,2)} MPa</b>`,`檢查：V ÷ 腹板面積 = ${num(V*10/(w*hw),2)} MPa，跟答案很接近，因為剪力幾乎都由腹板承擔`],solFig:{h:240,aria:'工字形剪應力分布',draw:W=>fig(W,rs,V,0)}}}}
]});
}
