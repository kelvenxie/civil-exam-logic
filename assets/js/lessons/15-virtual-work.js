/* 第 15 課：虛功法求變位 */
{
const P=Pic;
const {num,T,Ln,arrow,scale}=Beam,{solve,figure,king,len}=Truss;
const DH=300;
// 上：實際載重的 M；下：單位力的 m。兩張都畫在受拉側（向下）
const two=(W,L,M,m,at,labM,labm)=>{
 const X=scale(W,L),area=(f,y,h,mx,c)=>{let d=`M${X(0)} ${y}`;for(let i=0;i<=60;i++)d+=`L${X(L*i/60)} ${y+h*f(L*i/60)/mx}`;return `<path d="${d}L${X(L)} ${y}Z" fill="var(--${c})" fill-opacity=".18" stroke="var(--${c})" stroke-width="2"/>`+Ln(X(0),y,X(L),y,'ink',1.2)};
 const mM=M(L/2),mm=m(at);
 return T(46,18,'實際載重的彎矩 M',{c:'mut',a:'start'})+area(M,36,70,144,'add')+T(X(L/2),52+70*mM/144,labM,{c:'add',b:1})
  +T(46,166,'在要求的位置加 1，得到 m',{c:'mut',a:'start'})+arrow(X(at),176,X(at),206,'sub',3)+area(m,210,46,L/4,'sub')+T(X(at),226+46*mm/(L/4),labm,{c:'sub',b:1});
};
// L 形剛架：A 固定在下、柱高 h、梁長 a，端點 C 受 P
const FH=250;
const ell=(W,a,h,P,o={})=>{
 const k=Math.min((W-150)/a,140/h),x=W/2-a*k/2-8,b=212,t=b-h*k,e=x+a*k;let g=Ln(x-20,b,x+20,b,'ink',4)+[0,1,2].map(i=>Ln(x-16+i*12,b+9,x-8+i*12,b,'ink',1.4)).join('');
 g+=`<path d="M${x} ${b}V${t}H${e}" fill="none" stroke="var(--ink)" stroke-width="6" stroke-linejoin="round"/>`+arrow(e,t-44,e,t-5,'sub',3)+T(e,t-50,`${num(P)} kN`,{c:'sub',b:1});
 g+=T(x+16,b-8,'A',{b:1})+T(x-14,t-6,'B',{b:1})+T(e+15,t+5,'C',{b:1})+T((x+e)/2,t-12,`${num(a)} m`,{c:'mut',z:12})+T(x-10,(b+t)/2+4,`${num(h)} m`,{c:'mut',z:12,a:'end'});
 // 變形後的樣子（放大）
 if(o.done){const d=26*Math.min(1,h/a),q=d*2*a/h;g+=`<path d="M${x} ${b}Q${x} ${(b+t)/2} ${x+d} ${t}Q${x+d+(e-x)/2} ${t+q*.3} ${e+d} ${Math.min(t+q,b-14)}" fill="none" stroke="var(--add)" stroke-width="3" stroke-dasharray="7 5"/>`}
 return g;
};
Lessons.add({
id:'15-virtual-work',no:15,unit:'結構學',title:'虛功法求變位',goal:'用單位載重法求桁架、梁、剛架任一點的位移或轉角。',mins:65,
see:`
<h3>想知道哪裡動多少，就在那裡加「1」</h3>
[[three]]
<p>上一次背的撓度公式只適用固定的幾種情況。單位載重法<b>任何結構、任何位置</b>都能用，步驟永遠一樣：</p>
<ol><li>算實際載重造成的內力（N 或 M）。</li><li>拿掉載重，在要求的位置、要求的方向加一個 <b>1</b>，再算一次內力（n 或 m）。</li><li>兩組相乘，累加起來。</li></ol>
<div class="f">桁架：δ = <b class="a">Σ</b> N n L ÷ (A E)<br>梁：δ = <b class="a">∫</b> M m dx ÷ (E I)</div>
<dl class="parts">
<dt>求位移</dt><dd>加單位<b>力</b> 1</dd>
<dt>求轉角</dt><dd>加單位<b>力矩</b> 1，得到弧度</dd>
<dt>正負</dt><dd>答案為正，代表跟你加的「1」同方向</dd></dl>
[[which]]
<h3>梁的積分不用真的積</h3>
[[areas]]
<p>把 M 圖和 m 圖相乘：<b>M 圖的面積 × M 圖形心位置對應的 m 值</b>。前提是 m 在這段是直線。</p>
<dl class="parts">
<dt>三角形</dt><dd>面積 ½bh，形心離高的那端 b/3</dd>
<dt>拋物線尾</dt><dd>（懸臂均布）面積 bh/3，形心離固定端 b/4</dd></dl>
<h3>單位</h3>
[[unit]]
<p>M 用 kN·m、長度用 m、EI 用 kN·m²，算出來是 <b>m</b>，乘 1000 變 mm。</p>
<div class="exam"><b>為什麼一定要會：</b>下一課解靜不定結構，每一步都在求「某點的位移」，用的就是這招。</div>`,
pics:{
 three:{h:176,cap:'以懸臂梁為例：先畫實際的 M，再畫單位力的 m，兩張相乘累加就是位移。',draw:W=>P.cols(W,3).map((c,i)=>{const w=c.w-30,x=c.c-w/2,y=58;return (i<2?P.wall(x,y,32)+P.box(x,y-4,w,8)+arrow(x+w,18,x+w,y-5,i?'sub':'add',4)+T(x+w-8,30,i?'1':'P',{c:i?'sub':'add',b:1,a:'end',z:16})+P.poly([[x,92],[x+w,92],[x,132]],{f:i?'sub':'add',o:.25,s:i?'sub':'add'})+T(x+w*.32,110,i?'m':'M',{b:1,c:i?'sub':'add'}):T(c.c,72,'∫ M m dx',{b:1,z:15})+Ln(c.c-34,82,c.c+34,82,'ink',2)+T(c.c,102,'E I',{b:1,z:15}))+T(c.c,164,['1 實際','2 加「1」','3 相乘累加'][i],{b:1,z:12})}).join('')},
 which:{h:148,cap:'想求什麼，就在那個位置加對應的「1」：位移加力，轉角加力矩。',draw:W=>P.cols(W,2,430).map((c,i)=>{const w=c.w-48,x=c.c-w/2,y=62;return P.box(x,y-5,w,10)+P.pin(x,y+5)+P.roller(x+w,y+5)+(i?P.turn(x,y,28,150,30,'sub',3.5)+T(x+36,y-22,'力矩 1',{c:'sub',b:1,a:'start',z:12}):arrow(c.c,20,c.c,y-7,'sub',4)+T(c.c+9,34,'力 1',{c:'sub',b:1,a:'start',z:12}))+T(c.c,112,i?'求左端轉角':'求中點位移',{b:1})}).join('')},
 areas:{h:216,cap:'上面算出面積、找到形心，再往下對到 m 的高度。面積 × 那個高度，就是這段的積分。',draw:W=>P.cols(W,2,430).map((c,i)=>{const w=c.w-44,x=c.c-w/2,y=28,h=58,g=x+w*(i?.25:1/3),k=1-(g-x)/w;return T(c.c,16,i?'拋物線尾':'三角形',{b:1,z:12})+(i?P.path(`M${x} ${y}V${y+h}Q${x+w/2} ${y} ${x+w} ${y}Z`,{f:'add',o:.25,s:'add'}):P.poly([[x,y],[x+w,y],[x,y+h]],{f:'add',o:.25,s:'add'}))+P.dot(g,y+h*(i?.28:.33),5,'add')+T(x+w*.55,y+h*.72+6,i?'面積 bh/3':'面積 ½bh',{c:'add',b:1,a:'start',z:12}).replace(/x="[\d.]+"/,`x="${x+w*.42}"`)
   +Ln(g,y+h*.35,g,126+38*k,'ink',1.6,'4 4')+P.poly([[x,126],[x+w,126],[x,164]],{f:'sub',o:.2,s:'sub'})+Ln(g,126,g,126+38*k,'sub',4)+T(g+8,126+38*k+14,'讀這裡的 m',{c:'sub',b:1,a:'start',z:12})+P.dim(x,196,g,196,i?'b/4':'b/3')}).join('')},
 unit:{h:66,cap:'只要 M、長度、EI 都用 kN 和 m，最後得到的就是 m。',draw:W=>P.flow(W,6,[['M × m × 長','kN·m³','add'],['÷ EI','kN·m²','sub'],['× 1000','m → mm']])}},
demo:{h:DH,aria:'實際彎矩圖與單位力彎矩圖',ctl:[{id:'w',label:'均布載重 w',unit:'kN/m',min:4,max:18,step:2,v:12},{id:'x',label:'想求哪一點的撓度',unit:'m',min:1,max:7,step:.5,v:4}],
 draw:(v,W)=>two(W,8,x=>v.w*x*(8-x)/2,x=>x<v.x?x*(8-v.x)/8:v.x*(8-x)/8,v.x,`${num(v.w*8)} kN·m`,num(v.x*(8-v.x)/8)),
 read:v=>`<span>梁長 8 m，EI = 40,000 kN·m²</span><span>這點的撓度 = <b class="a">${num(v.w*v.x*(512-16*v.x**2+v.x**3)/24/40000*1000,1)}</b> mm</span>`},
think:[
 {q:'想求簡支梁左端的轉角，單位載重要怎麼加？',opts:['左端加垂直力 1','左端加力矩 1','中點加垂直力 1'],a:1,why:'求什麼就加對應的東西：位移配力，轉角配力矩。'},
 {q:'桁架有一根桿，實際桿力 N = 50 kN，但單位力的 n = 0。它對這點位移的貢獻是？',opts:['很大','0','要看長度'],a:1,why:'相乘是 0。這根桿雖然有變形，但不會讓你要求的那個點往那個方向動。'}],
guide:{prompt:'沿用上一課的桁架，C 點受 <b>24 kN</b>。每根桿 A = <b>500 mm²</b>、E = <b>200 GPa</b>，所以 AE = <b>100,000 kN</b>。求 C 點往下移動多少。',
 fig:figure(king(4,4,3,{C:24}),'標出實際桿力 N 的桁架',{f:solve(king(4,4,3,{C:24}))}),
 doneFig:figure(king(4,4,3,{C:1}),'C 點加單位力的桿力 n',{f:solve(king(4,4,3,{C:1})),d:3,unit:false}),
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const t=king(4,4,3,{C:1}),d=(...a)=>M.truss(t,...a);
  return [d('拿掉原來的載重，只在 C 放 1。這時*斜桿 AD* 受多少力？',['AD']),d('同樣是 C 放 1，換看*水平桿 AC*。',['AC']),d('只算*兩根斜桿*，每根都是 N × n × L。',['AD','DB']),d('*五根桿全部*加起來。',['AC','CB','AD','DB','CD']),
   M.truss(king(4,4,3,{C:24}),'把 24 kN 放回去，C 點*往下移動*的距離（圖上放大很多）。',[],q=>P.path('M'+q.X(0)+' '+q.Y(0)+'Q'+q.X(3)+' '+(q.Y(0)+20)+' '+q.X(4)+' '+(q.Y(0)+26)+'Q'+q.X(5)+' '+(q.Y(0)+20)+' '+q.X(8)+' '+q.Y(0),{s:'sub',w:2.5,dash:'6 4'})+P.dim(q.X(4)+18,q.Y(0),q.X(4)+18,q.Y(0)+26,'?',{c:'sub'}))]})())(Beam,Pic,Mark),
 steps:[
  {ask:'拿掉 24 kN，在 C 加向下的 1。AD 的桿力 n 是多少？',unit:'',answer:-1/1.2,d:3,hints:['反力變成 0.5，做法跟求 N 一樣。','−0.5 ÷ 0.6。'],why:'−0.833，剛好是實際桿力的 1/24'},
  {ask:'AC 的 n 是多少？',unit:'',answer:2/3,d:3,hints:['0.833 × 0.8。'],why:'+0.667'},
  {ask:'兩根斜桿的 N n L 加起來是多少？',unit:'kN·m',answer:500/3,d:1,hints:['一根：(−20) × (−0.833) × 5。','兩根相同，再乘 2。'],why:'83.33 × 2 = 166.7。負負得正，壓桿也有貢獻。'},
  {ask:'五根桿的 Σ N n L 是多少？',unit:'kN·m',answer:324,d:0,hints:['兩根下弦：16 × 0.667 × 4 × 2 = 85.3。','直桿 CD：24 × 1 × 3 = 72。'],why:'166.7 + 85.3 + 72 = 324 kN·m'},
  {ask:'C 點往下移動多少？',unit:'mm',answer:3.24,d:2,hints:['324 ÷ 100,000，得到 m。'],why:'0.00324 m = 3.24 mm，正號代表跟單位力同方向（往下）'}]},
practice:[
 {name:'桁架節點位移',make(r){const [a,h]=r.pick([[4,3],[3,4],[3,3],[4,2],[5,3],[2,2]]),P=r.step(20,90,5),A=r.step(400,1200,100),t=king(a,a,h,{C:P}),N=solve(t),n=solve(king(a,a,h,{C:1})),S=t.m.reduce((s,m)=>s+N[m]*n[m]*len(t,m),0),d=S/(A*200)*1000,g=m=>N[m]*n[m]*len(t,m);return{
  data:{t,A,node:'C'},prompt:`每根桿 A = <b>${num(A)} mm²</b>，E = <b>200 GPa</b>。用單位載重法求 C 點的垂直位移（向下為正）。`,fig:figure(t,'三角形桁架，C 點受力'),
  fields:[{label:'Σ N n L',unit:'kN·m',answer:S,d:1,traps:[{v:S-g('CD'),say:'漏了直桿 CD。'},{v:S-g('AD')-g('AC'),say:'左右各有一組，兩邊都要算。'}]},{label:'C 點位移',unit:'mm',answer:d,d:2}],
  solution:[`實際桿力 N：AD = DB = ${num(N.AD)}，AC = CB = ${num(N.AC)}，CD = ${num(N.CD)} kN`,`單位力 n：AD = DB = ${num(n.AD,3)}，AC = CB = ${num(n.AC,3)}，CD = 1`,`斜桿 ${num(2*g('AD'),1)} + 下弦 ${num(2*g('AC'),1)} + 直桿 ${num(g('CD'),1)} = <b>${num(S,1)} kN·m</b>`,`AE = ${num(A)} × 200 = ${num(A*200)} kN`,`δ = ${num(S,1)} ÷ ${num(A*200)} × 1000 = <b>${num(d)} mm</b>`],solFig:figure(t,'標出實際桿力 N',{f:N})}}},
 {name:'懸臂梁端點的位移與轉角',make(r){const L=r.int(3,8),a=r.int(1,L-1),P=r.step(10,60,5),EI=r.step(20000,60000,5000),d=P*a*a*(3*L-a)/6/EI*1000,th=P*a*a/2/EI*1000,b={L,fix:true,pts:[{P,x:a}]};return{
  data:{beam:b,EI},prompt:`懸臂梁 EI = <b>${num(EI)} kN·m²</b>，載重<b>不在端點</b>。求自由端的撓度，以及自由端轉角的大小（單位 10⁻³ 弧度）。`,fig:{h:Beam.FIG_H,aria:'懸臂梁中間受集中力',draw:W=>Beam.figure(W,b)},
  fields:[{label:'自由端撓度',unit:'mm',answer:d,d:2,traps:[{v:P*a**3/3/EI*1000,say:'這是載重位置的撓度。載重右邊那段雖然沒彎，但會跟著斜出去。'},{v:P*L**3/3/EI*1000,say:'PL³/3EI 只適用載重在端點。'}]},{label:'自由端轉角',unit:'× 10⁻³',answer:th,d:2}],
  solution:[`M 圖是三角形：固定端 ${num(P*a)} kN·m，到載重處降為 0，面積 = ½ × ${a} × ${num(P*a)} = ${num(P*a*a/2)}`,`撓度：自由端加力 1，m = 到自由端的距離。M 圖形心離固定端 ${num(a/3)} m，對應 m = ${L} − ${num(a/3)} = ${num(L-a/3)}`,`δ = ${num(P*a*a/2)} × ${num(L-a/3)} ÷ ${num(EI)} = <b>${num(d)} mm</b>`,`轉角：自由端加力矩 1，m 全長都是 1`,`θ = ${num(P*a*a/2)} ÷ ${num(EI)} = <b>${num(th)} × 10⁻³</b> 弧度`]}}},
 {name:'L 形剛架',make(r){const a=r.int(2,5),h=r.int(3,6),P=r.step(10,40,5),EI=r.step(20000,60000,5000),v1=P*a**3/3,v2=P*a*a*h,dv=(v1+v2)/EI*1000,dh=P*a*h*h/2/EI*1000;return{
  data:{a,h,P,EI},prompt:`L 形剛架 A 端固定，柱和梁的 EI 都是 <b>${num(EI)} kN·m²</b>，只考慮彎曲變形。求 C 點向下的位移，以及向右的位移。`,fig:{h:FH,aria:'L 形剛架端點受垂直力',draw:W=>ell(W,a,h,P)},
  fields:[{label:'向下位移',unit:'mm',answer:dv,d:2,traps:[{v:v1/EI*1000,say:'只算了梁自己的彎曲。柱子也會彎，把梁整支帶著轉。'},{v:v2/EI*1000,say:'只算了柱的部分，還要加上梁自己的 PL³/3EI。'}]},{label:'向右位移',unit:'mm',answer:dh,d:2}],
  solution:[`實際彎矩：梁由 0 增加到 ${num(P*a)}；柱全長都是 ${P} × ${a} = ${num(P*a)} kN·m`,`向下：C 加向下的 1，梁的 m 由 0 到 ${a}，柱的 m 全長都是 ${a}`,`δ = (${num(P)} × ${a}³ ÷ 3 + ${num(P*a)} × ${a} × ${h}) ÷ ${num(EI)} = (${num(v1,1)} + ${num(v2,1)}) ÷ ${num(EI)} = <b>${num(dv)} mm</b>`,`向右：C 加向右的 1，梁的 m = 0，柱的 m 由頂部 0 到底部 ${h}`,`δ = ${num(P*a)} × ½ × ${h}² ÷ ${num(EI)} = <b>${num(dh)} mm</b>`],solFig:{h:FH,aria:'L 形剛架變形示意',draw:W=>ell(W,a,h,P,{done:1})}}}}
]});
}
