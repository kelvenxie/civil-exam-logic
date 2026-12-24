/* 第 3 課：面積與積分 */
{
const P=Pic;
const {num,T,Ln,arrow,scale,P0}=Beam;
// 上圖：載重 w=2+x；下圖：累積到 x 的面積
const acc=(W,x)=>{
 const L=6,X=scale(W,L),f=t=>2+t,F=t=>2*t+t*t/2,y0=112,Y=v=>y0-80*v/8,z0=246,Z=v=>z0-90*v/30;
 let g=T(P0,20,'高度 f(x) = 2 + x',{c:'mut',a:'start'});
 g+=`<path d="M${X(0)} ${y0}L${X(0)} ${Y(2)}L${X(x)} ${Y(f(x))}L${X(x)} ${y0}Z" fill="var(--add)" fill-opacity=".28"/>`+Ln(X(0),Y(2),X(L),Y(8),'ink',2.5)+Ln(X(0),y0,X(L),y0,'ink',1.5);
 let d='';for(let i=0;i<=50;i++){const t=L*i/50;d+=(i?'L':'M')+X(t)+' '+Z(F(t))}
 g+=T(P0,142,'到目前為止的總面積 F(x)',{c:'mut',a:'start'})+`<path d="${d}" fill="none" stroke="var(--add)" stroke-width="2.5"/>`+Ln(X(0),z0,X(L),z0,'ink',1.5);
 return g+Ln(X(x),30,X(x),z0,'sub',1.5,'5 4')+`<circle cx="${X(x)}" cy="${Z(F(x))}" r="6" fill="var(--add)"/>`+T(X(x),z0+20,`x = ${num(x,1)}`,{c:'sub',b:1});
};
// 由左 w1 線性變到右 w2 的載重圖；cg＝標出合力位置
const trap=(W,w1,w2,L,cg)=>{
 const X=scale(W,L),m=Math.max(w1,w2),y0=128,H=v=>y0-74*v/m,n=10;let g=Ln(X(0),H(w1),X(L),H(w2),'sub',2);
 for(let i=0;i<=n;i++){const w=w1+(w2-w1)*i/n;if(74*w/m>9)g+=arrow(X(L*i/n),H(w),X(L*i/n),y0-2,'sub',1.4)}
 g+=`<rect x="${X(0)}" y="${y0}" width="${X(L)-X(0)}" height="11" fill="var(--pale)" stroke="var(--ink)" stroke-width="2"/>`;
 if(w1)g+=T(X(0),H(w1)-9,`${num(w1)} kN/m`,{c:'sub',b:1});if(w2)g+=T(X(L),H(w2)-9,`${num(w2)} kN/m`,{c:'sub',b:1});
 g+=Ln(X(0),162,X(L),162,'mut',1)+Ln(X(0),157,X(0),167,'mut',1)+Ln(X(L),157,X(L),167,'mut',1)+T((X(0)+X(L))/2,180,`${num(L)} m`,{c:'mut'});
 if(cg!=null)g+=arrow(X(cg),20,X(cg),y0-2,'add',4)+T(X(cg),16,'合力',{c:'add',b:1});
 return g;
};
// 題目用的圖：曲線底下從 p 到 q 的面積
const under=(W,f,p,q)=>{const e=q+.6,w=Math.min(W-80,280),x0=(W-w)/2,X=x=>x0+w*x/e,Y=y=>140-112*y/f(e),pt=(a,b)=>Array.from({length:41},(_,i)=>{const x=a+(b-a)*i/40;return X(x)+' '+Y(f(x))}).join('L');return Pic.path(`M${X(p)} 140L${pt(p,q)}L${X(q)} 140Z`,{f:'sub',o:.32,s:'sub'})+Pic.path('M'+pt(0,e),{s:'ink',w:2.5})+Ln(x0,140,x0+w,140,'ink',1.5)+T(x0+w+8,144,'x',{c:'mut',z:12,a:'start'})+[p,q].map(v=>T(X(v),160,`${v}`,{b:1,z:12.5})).join('')+T(X((p+q)/2),180,'塗色面積 ?',{c:'sub',b:1})};
Lessons.add({
id:'03-area-integral',no:3,unit:'力學的地基',title:'面積與積分',goal:'能算出一段分布載重的總重，也知道它作用在哪個位置。',mins:50,
see:`
<h3>積分＝把無限多個細長條加起來</h3>
<p>每一條的面積是「高 f(x) × 寬 dx」，從 a 加到 b 就寫成 <b class="a">∫<sub>a</sub><sup>b</sup> f(x) dx</b>，意思就是曲線下方的面積。拖動 x，看藍色面積怎麼一路累積成下面那條線。</p>
[[strips]]
<h3>計算規則：微分倒著做</h3>
<div class="f">∫ x<sup>n</sup> dx = x<sup>n+1</sup> ÷ (n+1)</div>
<p>口訣：<b>次方加 1，再除以新的次方</b>。求一段範圍時，把上限代入的值<b class="s">減掉</b>下限代入的值。</p>
[[half]] [[limits]]
<dl class="parts"><dt>∫ 5 dx</dt><dd>= 5x</dd><dt>∫ 4x dx</dt><dd>= 4 × x²/2 = 2x²</dd><dt>∫ 3x² dx</dt><dd>= 3 × x³/3 = x³</dd></dl>
<h3>直線圖形用幾何公式更快</h3>
[[shapes]]
<dl class="parts">
<dt>矩形</dt><dd>面積 = 底 × 高；合力在<b>正中間</b></dd>
<dt>三角形</dt><dd>面積 = ½ × 底 × 高；合力在<b>距離較重那一端 ⅓</b> 的位置</dd>
<dt>梯形</dt><dd>拆成一個矩形加一個三角形，分開算再合起來</dd></dl>
<div class="exam"><b>考試用在哪：</b>分布載重的總重、剪力圖面積求彎矩、側向土壓力（三角形分布）的合力和作用點，全部是這一課。</div>`,
pics:{
 strips:{h:176,cap:'每一條都是「高 × 寬」的小長方形。切得越細，加起來越接近真正的面積。',draw:W=>P.cols(W,2,430).map((c,i)=>{const w=c.w-34,x=c.c-w/2,f=p=>120-34-46*Math.sin((p-x)/w*2.6),n=[5,18][i],k=w/n;let g='';for(let j=0;j<n;j++){const p=x+j*k,q=f(p+k/2);g+=P.box(p,q,k,120-q,{f:'add',o:.3,s:'add',w:1})}
   return g+P.curve(f,x,x+w,'ink',2.5)+Ln(x,120,x+w,120,'ink',1.5)+(i?'':P.dim(x+2*k,126,x+3*k,126,'寬 dx')+T(x+2.5*k,96,'高',{z:12,b:1})+T(x+2.5*k,110,'f(x)',{z:12,b:1}))+T(c.c,164,i?'切很細 → 就是積分':'切 5 條，還有誤差',{b:1,z:12})}).join('')},
 half:{h:172,cap:'y = x 底下是三角形，剛好是正方形 x × x 的一半，所以 ∫ x dx = x² ÷ 2。',draw:W=>{const s=112,x=W/2-s/2,y=130;return P.box(x,y-s,s,s,{f:'none',s:'line',dash:'5 4'})+P.poly([[x,y],[x+s,y],[x+s,y-s]],{f:'add',o:.3,s:'add'})+Ln(x,y,x+s+14,y-s-14,'ink',2.5)+T(x+s*.66,y-26,'x²/2',{c:'add',b:1,z:16})+P.dim(x,y+12,x+s,y+12,'底 = x')+P.dim(x+s+18,y-s,x+s+18,y,'高 = x')+T(x+s+20,y-s-6,'y = x',{a:'start',b:1})}},
 limits:{h:142,cap:'要 a 到 b 的面積，就用「0 到 b」減掉「0 到 a」。',draw:W=>P.cols(W,3).map((c,i)=>{const w=c.w-36,x=c.c-w/2,f=p=>84-24-34*(p-x)/w,a=x+w*.35,b=x+w*.85,[p,q,k]=[[x,b,'add'],[x,a,'sub'],[a,b,'add']][i];return P.area(f,p,q,84,k,.35)+P.curve(f,x,x+w,'ink',2)+Ln(x,84,x+w,84,'ink',1.5)+T(a,100,'a',{z:12,b:1})+T(b,100,'b',{z:12,b:1})+T(c.c,130,['0 到 b','0 到 a','a 到 b'][i],{c:k,b:1})+(i?T(c.x,60,i===1?'−':'=',{b:1,z:20}):'')}).join('')},
 shapes:{h:172,cap:'藍色箭頭是合力的位置：矩形在正中間，三角形靠近重的那一端 ⅓ 處。',draw:W=>P.cols(W,3).map((c,i)=>{const w=c.w-34,x=c.c-w/2,y=112,h=44,t=[h,0,18][i],z=[.5,2/3,0][i];
   const s=P.poly([[x,y],[x,y-t],[x+w,y-h],[x+w,y]],{f:'sub',o:.25,s:'sub'});
   return T(c.c,16,['矩形','三角形','梯形'][i],{b:1})+s+(i<2?arrow(x+w*z,30,x+w*z,y-2,'add',4)+(i?P.dim(x,y+12,x+w*z,y+12,'⅔')+P.dim(x+w*z,y+12,x+w,y+12,'⅓'):P.dim(x,y+12,c.c,y+12,'½')+P.dim(c.c,y+12,x+w,y+12,'½')):Ln(x,y-t,x+w,y-t,'ink',2,'5 4')+T(c.c,y-5,'矩形',{z:12,b:1})+T(x+w-4,y-25,'三角形',{z:12,b:1,a:'end'}))
    +T(c.c,160,['底 × 高','½ × 底 × 高','兩塊相加'][i],{z:12,b:1})}).join('')}},
demo:{h:276,aria:'上方是面積，下方是面積累積曲線',ctl:[{id:'x',label:'加到哪個位置 x',unit:'m',min:0,max:6,step:.5,v:3}],
 draw:(v,W)=>acc(W,v.x),read:v=>`<span>這裡的高度 f = <b class="s">${num(2+v.x,1)}</b></span><span>累積面積 F = 2x + x²/2 = <b class="a">${num(2*v.x+v.x**2/2,2)}</b></span>`},
think:[
 {q:'高度 f(x) 越大的地方，累積面積的曲線會怎樣？',opts:['越陡','越平','不受影響'],a:0,why:'每往前一步加進來的面積就越多，所以曲線爬得越快。累積曲線的斜率就是高度，這就是「積分和微分互為反運算」。'},
 {q:'三角形載重左端 0、右端最大，合力靠近哪一端？',opts:['左端','正中間','右端'],a:2,why:'右邊比較重，合力就偏向右邊，距離右端 ⅓ 全長。'}],
guide:{prompt:'某梁的剪力 <b>V = 16 − 4x</b>（kN）。求 x 從 0 到 3 m 這段剪力圖的面積，分別用幾何和積分算一次。',
 fig:{h:176,aria:'剪力從 16 線性降到 4 的梯形面積',draw:W=>{const X=scale(W,4),Y=v=>140-110*v/16;return `<path d="M${X(0)} 140L${X(0)} ${Y(16)}L${X(3)} ${Y(4)}L${X(3)} 140Z" fill="var(--add)" fill-opacity=".28"/>`+Ln(X(0),Y(16),X(4),140,'ink',2.5)+Ln(X(0),140,X(4),140,'ink',1.5)+T(X(0),160,'0',{c:'mut'})+T(X(3),160,'3 m',{c:'mut'})+T(X(0)+8,20,'V = 16 − 4x',{c:'mut',a:'start'})}},
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const v=(cap,over)=>M.fig(156,cap,W=>{const w=Math.min(W-90,270),x0=(W-w)/2+6,X=x=>x0+w*x/4,Y=q=>124-96*q/16;return over(X,Y)+Ln(X(0),Y(16),X(4),124,'ink',2.5)+Ln(X(0),124,X(4),124,'ink',1.5)+T(X(4)+4,142,'x',{c:'mut',z:12})+T(X(0),142,'0',{c:'mut',z:12})+T(X(3),142,'3 m',{c:'mut',z:12})});
  const trap=(X,Y,c)=>P.poly([[X(0),124],[X(0),Y(16)],[X(3),Y(4)],[X(3),124]],{f:c,o:.3,s:c}),h=(X,Y,x,q,t,s)=>Ln(X(x),124,X(x),Y(q),'sub',6)+T(X(x)+s*10,(124+Y(q))/2+5,t,{c:'sub',b:1,a:s>0?'start':'end'});
  return [v('剪力圖最左邊的*高度*。',(X,Y)=>h(X,Y,0,16,'V ?',1)),v('剪力圖在 x = 3 m 的*高度*。',(X,Y)=>h(X,Y,3,4,'V ?',-1)),
   v('*橘色梯形*躺著看：~上底、下底~是兩邊的高度，~高~是 3 m。',(X,Y)=>trap(X,Y,'sub')+T(X(0)-8,(124+Y(16))/2,'16',{c:'add',b:1,a:'end'})+T(X(3)-7,Y(2)+4,'4',{c:'add',b:1,a:'end'})+T(X(1.3),104,'面積 ?',{c:'sub',b:1})),
   v('代入 x = 3，算的是*從 0 累積到 3* 的面積，跟梯形是同一塊。',(X,Y)=>trap(X,Y,'sub')+arrow(X(0)+4,108,X(3)-4,108,'sub',3)),
   v('從 0 累積到 0，只剩*一條線*，沒有寬度。',(X,Y)=>trap(X,Y,'line')+Ln(X(0),124,X(0),Y(16),'sub',4))]})())(Beam,Pic,Mark),
 steps:[
  {ask:'x = 0 時，V 是多少？',unit:'kN',answer:16,d:1,hints:['把 0 代入 16 − 4x。'],why:'16 − 0 = 16 kN'},
  {ask:'x = 3 時，V 是多少？',unit:'kN',answer:4,d:1,hints:['16 − 4 × 3。'],why:'16 − 12 = 4 kN'},
  {ask:'用梯形公式算面積。',unit:'kN·m',answer:30,d:1,hints:['梯形面積 = (上底 + 下底) × 高 ÷ 2。','(16 + 4) × 3 ÷ 2。'],why:'20 × 3 ÷ 2 = 30 kN·m',traps:[{v:48,say:'這是矩形的面積，但剪力一路在下降。'}]},
  {ask:'改用積分：把 x = 3 代入 16x − 2x²。',unit:'kN·m',answer:30,d:1,hints:['16x − 2x² 是把 16 − 4x 積分得到的。','16 × 3 − 2 × 3² = 48 − 18。'],why:'48 − 18 = 30 kN·m'},
  {ask:'下限 x = 0 代入得多少？',unit:'kN·m',answer:0,d:1,hints:['每一項都有 x，代 0 進去。'],why:'30 − 0 = 30，跟梯形公式一樣。這個面積就是 x = 3 m 處的彎矩，第 6 課會用到。'}]},
practice:[
 {name:'定積分',make(r){const a=3*r.int(1,3),b=2*r.int(1,5),c=r.int(1,8),p=r.int(0,2),q=p+r.int(1,3),F=x=>a/3*x**3+b/2*x*x+c*x,s=F(q)-F(p);return{
  data:{a,b,c,p,q},prompt:`求 f(x) = ${a}x² + ${b}x + ${c} 從 x = <b>${p}</b> 到 x = <b>${q}</b> 的積分。`,
  fig:{h:188,aria:'曲線底下的面積',draw:W=>under(W,x=>a*x*x+b*x+c,p,q)},
  fields:[{label:'積分值',unit:'',answer:s,d:1,traps:[...(p?[{v:F(q),say:'還要減掉下限代入的值。'}]:[]),{v:2*a*q+b-(2*a*p+b),say:'你用了微分。積分是次方加 1，再除以新的次方。'}]}],
  solution:[`F(x) = ${a/3===1?'':a/3}x³ + ${b/2===1?'':b/2}x² + ${c}x`,`F(${q}) = ${num(F(q))}，F(${p}) = ${num(F(p))}`,`積分 = ${num(F(q))} − ${num(F(p))} = <b>${num(s)}</b>`]}}},
 {name:'三角形分布載重',make(r){const w=r.step(4,24,2),L=r.pick([3,4.5,6,7.5,9]),right=r.pick([0,1]),W=w*L/2,x=right?2*L/3:L/3,fig=cg=>({h:188,aria:'三角形分布載重',draw:v=>trap(v,right?0:w,right?w:0,L,cg)});return{
  data:{w1:right?0:w,w2:right?w:0,L},prompt:`三角形分布載重如圖。求總重（合力），以及合力距離<b>左端</b>多遠。`,fig:fig(),
  fields:[{label:'合力',unit:'kN',answer:W,d:2,traps:[{v:w*L,say:'三角形面積要乘 ½。'}]},{label:'距左端',unit:'m',answer:x,d:2,traps:[{v:L-x,say:'這是距離右端的長度。合力靠近較重的那一端。'},{v:L/2,say:'正中間是矩形的情況。三角形的合力在距較重端 ⅓。'}]}],
  solution:[`合力 = ½ × ${num(L)} × ${w} = <b>${num(W)} kN</b>`,`較重端在${right?'右':'左'}邊，合力距離它 ${num(L)} ÷ 3 = ${num(L/3)} m`,`距左端 = ${right?`${num(L)} − ${num(L/3)} = `:''}<b>${num(x)} m</b>`],solFig:fig(x)}}},
 {name:'梯形分布載重',make(r){const w1=r.int(2,8),dw=r.step(3,12,3),w2=w1+dw,L=r.pick([3,4,6,8]),A=w1*L,B=dw*L/2,W=A+B,x=(A*L/2+B*2*L/3)/W,fig=cg=>({h:188,aria:'梯形分布載重',draw:v=>trap(v,w1,w2,L,cg)});return{
  data:{w1,w2,L},prompt:`梯形分布載重如圖。求合力，以及合力距離<b>左端</b>多遠。`,fig:fig(),
  fields:[{label:'合力',unit:'kN',answer:W,d:2,traps:[{v:A+dw*L,say:'三角形那塊漏了乘 ½。'}]},{label:'距左端',unit:'m',answer:x,d:2,traps:[{v:L/2,say:'右邊比較重，合力不會在正中間。拆成矩形和三角形再求加權平均。'}]}],
  solution:[`矩形：${w1} × ${L} = ${num(A)} kN，在 ${num(L/2)} m`,`三角形：½ × ${dw} × ${L} = ${num(B)} kN，在 ⅔ × ${L} = ${num(2*L/3)} m`,`合力 = ${num(A)} + ${num(B)} = <b>${num(W)} kN</b>`,`位置 = (${num(A)} × ${num(L/2)} + ${num(B)} × ${num(2*L/3)}) ÷ ${num(W)} = <b>${num(x)} m</b>`],solFig:fig(x)}}}
]});
}
