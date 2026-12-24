/* 第 9 課：彎曲應力 */
{
const P=Pic;
const {num,T,Ln,arrow}=Beam,{props,rect,tee,draw}=Section;
// 左邊斷面、右邊應力分布；M 為正時上壓下拉。max＝圖上的滿刻度應力
const stress=(W,rs,M,max,o={})=>{
 const p=props(rs),s=draw(rs,{cx:W*.27+16,top:30,h:170,w:W*.36,na:true,...o}),x0=W*.72,half=Math.min(W*.2,110),sb=1000*M*p.yb/p.I,st=1000*M*p.top/p.I,m=max??Math.max(sb,st),X=v=>x0+half*v/m;
 const yt=s.Y(p.H),y0=s.Y(p.yb),yb=s.Y(0);
 let g=s.g+`<path d="M${x0} ${yt}L${X(-st)} ${yt}L${x0} ${y0}Z" fill="var(--add)" fill-opacity=".35" stroke="var(--add)" stroke-width="2"/><path d="M${x0} ${yb}L${X(sb)} ${yb}L${x0} ${y0}Z" fill="var(--sub)" fill-opacity=".35" stroke="var(--sub)" stroke-width="2"/>`;
 g+=Ln(x0,yt-6,x0,yb+6,'ink',1.5)+T(x0,yt-13,o.ask?'上緣受壓':`壓 ${num(st,2)} MPa`,{c:'add',b:1,z:12})+T(x0,yb+21,o.ask?'下緣受拉':`拉 ${num(sb,2)} MPa`,{c:'sub',b:1,z:12});
 return g;
};
// 偏心受壓柱：載重偏右 e，下方畫底面應力（壓力向下畫）
const ecc=(W,h,e,s1,s2)=>{
 const cx=W/2,k=Math.min(W-150,190)/h,l=cx-h*k/2,r=cx+h*k/2,px=cx+e*k;let g=`<rect x="${l}" y="66" width="${h*k}" height="62" fill="var(--pale)" stroke="var(--ink)" stroke-width="2"/>`+Ln(cx,40,cx,134,'mut',1,'5 4')+arrow(px,20,px,64,'sub',3.5)+T(px+10,26,'P',{c:'sub',b:1,a:'start'});
 g+=Ln(cx,52,px,52,'mut',1)+T((cx+px)/2,46,`${num(e)} cm`,{c:'mut',z:12})+T(cx,118,`h = ${num(h)} cm`,{c:'mut',z:12});
 if(s1!=null){const m=Math.max(Math.abs(s1),Math.abs(s2)),Y=v=>172-44*v/m;g+=`<path d="M${l} 172L${l} ${Y(s2)}L${r} ${Y(s1)}L${r} 172Z" fill="var(--add)" fill-opacity=".3" stroke="var(--ink)" stroke-width="2"/>`+Ln(l,172,r,172,'ink',1.5)+T(r+4,Math.min(Y(s1)+4,222),num(s1,2),{c:'add',b:1,a:'start'})+T(l-4,Y(s2)+4,num(s2,2),{c:s2>0?'sub':'add',b:1,a:'end'})}
 return g;
};
Lessons.add({
id:'09-bending-stress',no:9,unit:'材料力學',title:'彎曲應力',goal:'由彎矩算出梁上下緣的應力，並判斷哪邊受拉、哪邊受壓。',mins:55,
see:`
<h3>梁彎曲時，一邊被擠、一邊被拉</h3>
[[bend]]
<p>正彎矩（往下撓）時，上緣變短受<b class="a">壓</b>，下緣變長受<b class="s">拉</b>。中間有一條線不長不短，應力是 0，叫<b>中性軸</b>，位置就在上一課算的形心。</p>
<div class="f">σ = M y ÷ I</div>
<dl class="parts">
<dt>M</dt><dd>該斷面的彎矩，從第 6 課的彎矩圖讀</dd>
<dt>y</dt><dd>離中性軸多遠。越遠應力越大，成直線變化</dd>
<dt>I</dt><dd>慣性矩，從第 8 課算</dd></dl>
<p>只要最大值時，用 <b>σ = M ÷ S</b> 更快。</p>
<h3>單位換算背這一條</h3>
[[unit]]
<div class="f">σ (MPa) = 1000 × M (kN·m) ÷ S (cm³)</div>
<p>由來：1 kN·m = 10⁶ N·mm，1 cm³ = 10³ mm³，相除剩 1000。用 I 和 y 時，把 I (cm⁴) ÷ y (cm) 當成 S 就行。</p>
<h3>軸力和彎矩同時存在就相加</h3>
<div class="f">σ = −P ÷ A ± M ÷ S</div>
<p>這裡規定<b>拉為正、壓為負</b>。柱子的力偏一邊，就等於軸力加上彎矩 M = P × e。</p>
[[addup]]
<div class="exam"><b>考試怎麼問：</b>114 年結構分析第二題求木梁的最大壓應力，就是先求反力和彎矩，再把軸力和彎曲應力相加。</div>`,
pics:{
 bend:{h:206,cap:'原本等長的格子，彎了以後上面變窄（受壓）、下面變寬（受拉），中間那條長度不變。',draw:W=>{const cx=W/2,w=Math.min(W-60,300),n=6;let g='';for(let i=0;i<n;i++)g+=P.box(cx-w/2+i*w/n,8,w/n,36);const R=w*.62,a=52,y0=62-0,cy=y0-R*Math.cos(P.rad(a))+4,p=(r,t)=>[cx+r*Math.sin(P.rad(t)),cy+r*Math.cos(P.rad(t))];
  for(let i=0;i<n;i++){const s=-a+2*a*i/n,e=s+2*a/n;g+=P.poly([p(R-22,s),p(R-22,e),p(R+22,e),p(R+22,s)],{f:'pale',w:1.5})}
  const c=(r,k,d='')=>{let q='';for(let i=0;i<=30;i++){const [x,y]=p(r,-a+2*a*i/30);q+=(i?'L':'M')+x+' '+y}return P.path(q,{s:k,w:4,dash:d})};
  const by=cy+R;return g+c(R-22,'add')+c(R+22,'sub')+c(R,'ink','6 5')+T(cx,by-32,'上緣受壓',{c:'add',b:1})+T(cx,by+42,'下緣受拉',{c:'sub',b:1})+T(cx,by+5,'中性軸',{b:1,z:12})}},
 unit:{h:66,cap:'10⁶ ÷ 10³ = 1000，所以 M ÷ S 前面要乘 1000。',draw:W=>P.flow(W,6,[['M × 10⁶','N·mm','sub'],['÷ S × 10³','mm³','add'],['= 1000 M/S','MPa']])},
 addup:{h:176,cap:'整個斷面先均勻受壓，再加上一邊壓、一邊拉的彎曲，兩張圖直接相加。',draw:W=>P.cols(W,3).map((c,i)=>{const w=c.w-36,x=c.c-w/2,y=70,l=[26,-20,6][i],r=[26,20,46][i];return P.box(x,y-22,w,22)+(l<0?P.poly([[x,y],[c.c,y],[x,y+l]],{f:'sub',o:.35,s:'sub'})+P.poly([[c.c,y],[x+w,y],[x+w,y+r]],{f:'add',o:.3,s:'add'}):P.poly([[x,y],[x+w,y],[x+w,y+r],[x,y+l]],{f:'add',o:.3,s:'add'}))+(i?T(c.x,y+8,i===1?'+':'=',{b:1,z:20}):'')+T(c.c,140,['軸力','彎矩','合起來'][i],{b:1})+T(c.c,160,['−P ÷ A','± M ÷ S','一邊特別壓'][i],{c:'mut',z:12})}).join('')}},
demo:{h:236,aria:'矩形斷面的彎曲應力分布',ctl:[{id:'M',label:'彎矩 M',unit:'kN·m',min:40,max:120,step:10,v:80},{id:'h',label:'梁高 h（梁寬固定 30 cm）',unit:'cm',min:40,max:80,step:5,v:50}],
 draw:(v,W)=>stress(W,rect(30,v.h),v.M,15),
 read:v=>`<span>S = bh²/6 = <b>${num(30*v.h*v.h/6,0)}</b> cm³</span><span>最大應力 = <b class="s">${num(1000*v.M/(5*v.h*v.h),2)}</b> MPa</span>`},
think:[
 {q:'彎矩不變，梁高變 2 倍，最大應力變成多少？',opts:['一半','四分之一','八分之一'],a:1,why:'S = bh²/6，高度 2 倍時 S 變 4 倍，應力就剩 1/4。（I 才是 8 倍，那是影響撓度。）'},
 {q:'中性軸上的彎曲應力是多少？',opts:['0','最大','平均值'],a:0,why:'y = 0，所以 σ = 0。但剪應力剛好相反，在這裡最大，下一課會講。'}],
guide:{prompt:'沿用上一課的 T 形斷面（ȳ = <b>23 cm</b>，I = <b>144,333 cm⁴</b>，總高 40 cm），承受正彎矩 <b>50 kN·m</b>。求上下緣應力，<b>拉為正、壓為負</b>。',
 fig:{h:236,aria:'T 形斷面與應力分布',draw:W=>stress(W,tee(40,10,20,30),50,null,{ask:true})},
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const rs=Section.tee(40,10,20,30),s=(cap,over)=>M.sect(180,rs,cap,o=>Ln(o.L-4,o.Y(23),o.R+66,o.Y(23),'add',2.5,'6 4')+over(o),{dx:-22}),
   tri=(o,on)=>{const x=o.R+46;return P.poly([[x,o.Y(23)],[x,o.Y(40)],[x-22,o.Y(40)]],{f:on?'sub':'line',o:.45,s:on?'sub':'line'})+P.poly([[x,o.Y(23)],[x,o.Y(0)],[x+30,o.Y(0)]],{f:on?'line':'sub',o:.45,s:on?'line':'sub'})+(on?Ln(o.L,o.Y(40),o.R,o.Y(40),'sub',5)+T(x+6,o.Y(40)+8,'壓 ?',{c:'sub',b:1,a:'start'}):Ln(o.cx-10*o.k,o.Y(0),o.cx+10*o.k,o.Y(0),'sub',5)+T(x+4,o.Y(0)+18,'拉 ?',{c:'sub',b:1}))};
  return [s('~中性軸~到*最底邊*的距離。',o=>P.dim(o.R+14,o.Y(0),o.R+14,o.Y(23),'?',{c:'sub'})),s('~中性軸~到*最頂邊*的距離。',o=>P.dim(o.R+14,o.Y(23),o.R+14,o.Y(40),'?',{c:'sub'})),
   s('斷面模數是把 I 和 ~距離~ 合成一個數字，這裡算的是*下緣*。',o=>Ln(o.cx-10*o.k,o.Y(0),o.cx+10*o.k,o.Y(0),'sub',5)+P.dim(o.R+14,o.Y(0),o.R+14,o.Y(23),'23 cm',{c:'add'})),
   s('*最底邊*受拉，離 ~中性軸~ 越遠應力越大。',o=>tri(o,0)),s('*最頂邊*受壓，所以要填負值。',o=>tri(o,1))]})())(Beam,Pic,Mark),
 steps:[
  {ask:'下緣到中性軸的距離是多少？',unit:'cm',answer:23,d:1,hints:['ȳ 就是從底部量到形心。'],why:'下緣到形心就是 ȳ = 23 cm'},
  {ask:'上緣到中性軸的距離是多少？',unit:'cm',answer:17,d:1,hints:['總高減掉 ȳ。'],why:'40 − 23 = 17 cm'},
  {ask:'下緣的斷面模數（I ÷ 23）是多少？',unit:'cm³',answer:144333.33/23,d:0,hints:['144,333 ÷ 23。'],why:'6,275 cm³'},
  {ask:'下緣應力是多少？',unit:'MPa',answer:1000*50*23/144333.33,d:2,hints:['1000 × M ÷ S。','1000 × 50 ÷ 6,275。正彎矩時下緣受拉，取正。'],why:'50,000 ÷ 6,275 = +7.97 MPa（拉）'},
  {ask:'上緣應力是多少？（注意正負）',unit:'MPa',answer:-1000*50*17/144333.33,d:2,hints:['1000 × 50 × 17 ÷ 144,333。','上緣受壓，要填負號。'],why:'−5.89 MPa（壓）。下緣離中性軸比較遠，所以應力比較大。'}]},
practice:[
 {name:'由載重求最大彎曲應力',make(r){const L=r.int(4,10),w=r.step(5,30,1),[b,h]=r.pick([[25,50],[30,50],[30,60],[35,70],[40,80]]),M=w*L*L/8,S=b*h*h/6,s=1000*M/S,bm={L,sup:[0,L],udl:[{w,a:0,b:L}]};return{
  data:{beam:bm,rs:rect(b,h)},prompt:`簡支梁載重如圖，均質彈性材料，斷面寬 <b>${b} cm</b>、高 <b>${h} cm</b>。求最大彎矩和最大彎曲應力的大小。`,fig:{h:Beam.FIG_H,aria:'簡支梁受均布載重',draw:W=>Beam.figure(W,bm)},
  fields:[{label:'最大彎矩',unit:'kN·m',answer:M,d:1},{label:'最大彎曲應力',unit:'MPa',answer:s,d:2,traps:[{v:1000*M*h/(b*h**3/12),say:'y 要用半個梁高，不是整個梁高。'},{v:1000*M/(h*b*b/6),say:'b 和 h 對調了。S = b × h² ÷ 6。'}]}],
  solution:[`M = wL²/8 = ${w} × ${L}² ÷ 8 = <b>${num(M,1)} kN·m</b>`,`S = ${b} × ${h}² ÷ 6 = ${num(S,0)} cm³`,`σ = 1000 × ${num(M,1)} ÷ ${num(S,0)} = <b>${num(s,2)} MPa</b>`],solFig:{h:236,aria:'斷面應力分布',draw:W=>stress(W,rect(b,h),M)}}}},
 {name:'T 形斷面上下緣應力',make(r){const rs=tee(r.step(40,80,10),r.pick([10,12,15]),r.pick([20,25,30]),r.step(30,55,5)),p=props(rs),M=r.step(30,200,10),sb=1000*M*p.yb/p.I,st=-1000*M*p.top/p.I;return{
  data:{rs,M},prompt:`T 形斷面承受正彎矩 <b>${M} kN·m</b>。已知形心離底部 <b>${num(p.yb,2)} cm</b>，I = <b>${num(p.I,0)} cm⁴</b>，總高 ${num(p.H)} cm。求下緣和上緣應力，<b>拉為正、壓為負</b>。`,fig:{h:236,aria:'T 形斷面與應力分布',draw:W=>stress(W,rs,M,null,{ask:true})},
  fields:[{label:'下緣應力',unit:'MPa',answer:sb,d:2,traps:[{v:-st,say:'上下的距離對調了。下緣用 ȳ，上緣用總高減 ȳ。'}]},{label:'上緣應力',unit:'MPa',answer:st,d:2,traps:[{v:-sb,say:'上下的距離對調了。下緣用 ȳ，上緣用總高減 ȳ。'}]}],
  solution:[`下緣 y = ${num(p.yb,2)} cm；上緣 y = ${num(p.H)} − ${num(p.yb,2)} = ${num(p.top,2)} cm`,`下緣 = 1000 × ${M} × ${num(p.yb,2)} ÷ ${num(p.I,0)} = <b>+${num(sb,2)} MPa</b>（拉）`,`上緣 = −1000 × ${M} × ${num(p.top,2)} ÷ ${num(p.I,0)} = <b>${num(st,2)} MPa</b>（壓）`],solFig:{h:236,aria:'標出數值的應力分布',draw:W=>stress(W,rs,M)}}}},
 {name:'偏心受壓',make(r){const b=r.step(30,50,5),h=r.pick([48,60,72,90]),P=r.step(200,1200,50),e=r.step(4,20,2),A=b*h,S=b*h*h/6,a=P*10/A,m=1000*P*e/100/S,s1=-a-m,s2=-a+m;return{
  data:{b,h,P,e},prompt:`矩形柱斷面寬 <b>${b} cm</b>、高 h = <b>${h} cm</b>，壓力 P = <b>${num(P)} kN</b> 往右偏心 <b>${e} cm</b>。求右緣和左緣應力，<b>拉為正、壓為負</b>。`,fig:{h:184,aria:'偏心受壓柱',draw:W=>ecc(W,h,e)},
  fields:[{label:'右緣應力（靠近 P）',unit:'MPa',answer:s1,d:2,traps:[{v:-a,say:'只算了軸力，還要加上 M = P × e 造成的彎曲應力。'},{v:s2,say:'左右對調了。靠近 P 的那側壓得更緊。'}]},{label:'左緣應力',unit:'MPa',answer:s2,d:2,traps:[{v:s1,say:'左右對調了。遠離 P 的那側，彎曲造成拉應力，會抵銷一部分壓力。'}]}],
  solution:[`軸力：−P/A = −${num(P*1000)} ÷ ${num(A*100)} mm² = ${num(-a,2)} MPa`,`彎矩：M = ${num(P)} × ${num(e/100)} = ${num(P*e/100,1)} kN·m；S = ${num(S,0)} cm³；M/S = ${num(m,2)} MPa`,`右緣 = ${num(-a,2)} − ${num(m,2)} = <b>${num(s1,2)} MPa</b>`,`左緣 = ${num(-a,2)} + ${num(m,2)} = <b>${num(s2,2)} MPa</b>`,`偏心 ${e} cm ${e>h/6?'大於':e===h/6?'等於':'小於'} h/6 = ${num(h/6,1)} cm，所以左緣${e>h/6?'出現拉應力':e===h/6?'剛好是 0':'仍然受壓'}`],solFig:{h:232,aria:'偏心受壓柱與底面應力分布',draw:W=>ecc(W,h,e,s1,s2)}}}}
]});
}
