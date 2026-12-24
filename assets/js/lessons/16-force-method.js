/* 第 16 課：力法解靜不定梁 */
{
const P=Pic,{num,T,Ln,arrow,scale,figure,diagrams,indet,FIG_H,DIA_H}=Beam;
const load=(b,aria)=>({h:FIG_H,aria,draw:W=>figure(W,b)});
const full=(b,xs,ms,aria)=>({h:FIG_H+DIA_H,aria,draw:W=>figure(W,b)+`<g transform="translate(0 ${FIG_H})">${diagrams(W,indet(b,xs,ms))}</g>`});
const EI=60000,DH=316;
// 一端固定的梁，右端被 R 往上推：y（向下為正，單位 1/EI）
const shape=(w,R,L,x)=>w*x*x*(6*L*L-4*L*x+x*x)/24-R*x*x*(3*L-x)/6;
Lessons.add({
id:'16-force-method',no:16,unit:'結構學',title:'力法解靜不定梁',goal:'平衡方程式不夠用時，用「變形要吻合」補上缺的那一條。',mins:65,
see:`
<h3>未知數比方程式多，叫靜不定</h3>
[[count]]
<p>平衡方程式只有 3 條。固定端有 3 個反力，再加一個滾支就是 4 個，多出來的那 1 個叫<b class="s">贅力</b>，這就是「一次靜不定」。</p>
<h3>力法三步驟：拿掉、算下垂、推回去</h3>
[[steps]]
<ol><li><b>拿掉</b>多的支承，梁變成會算的靜定梁。</li><li>算載重讓那一點<b class="s">下垂多少</b>：δ₀。</li><li>算在那點往上推 <b>1 kN</b> 會抬高多少：f。</li></ol>
<div class="f">δ₀ <b class="s">−</b> R × f = 0　→　R = δ₀ ÷ f</div>
<p>意思就是：支承的反力，要剛好把下垂推回 0。</p>
<h3>要用到的公式只有這幾個</h3>
[[forms]]
<p>這些都能用上一課的虛功法推出來。其中 EI 在相除時會消掉，所以<b>沒有沉陷時，反力跟 EI 無關</b>。</p>
<h3>支承如果下沉，少推一點就好</h3>
[[settle]]
<div class="f">δ₀ − R × f = Δ</div>
<p>這時候 EI <b>不會消掉</b>，單位要一致：EI 用 kN·m²，Δ 用 m。</p>
<div class="exam"><b>最重要的習慣：</b>先寫清楚拿掉哪個贅力、那一點的變形條件是什麼，再代數字。就算後面算錯，列式也看得出你懂。</div>`,
pics:{
 count:{h:186,cap:'左：3 個反力配 3 條方程式，剛好。右：多了一個 R<sub>B</sub>，4 個未知數，還缺一條方程式。',draw:W=>P.cols(W,2,430).map((c,i)=>{const w=c.w-62,x=c.c-w/2+6,y=70;return P.udl(x+7,x+w,y-7,18)+P.wall(x,y,44)+P.box(x,y-6,w,12)+arrow(x-32,y,x-11,y,'add',3)+arrow(x+6,y+52,x+6,y+9,'add',3)+P.turn(x+4,y,30,120,235,'add',3)+(i?P.roller(x+w,y+6)+arrow(x+w,y+60,x+w,y+25,'sub',4)+T(x+w-9,y+54,P.sb('R','B'),{c:'sub',b:1,a:'end'}):'')+T(c.c,152,i?'4 個未知數':'3 個未知數',{b:1,c:i?'sub':'add'})+T(c.c,172,i?'靜不定':'靜定',{b:1})}).join('')},
 steps:{h:236,cap:'拿掉 B 支承會垂下 δ₀，反力 R 把它推回來。兩個相加，B 點要剛好回到 0。',draw:W=>{const w=Math.min(W-130,240),x=W/2-w/2-30,f=(y,k)=>p=>y+k*((p-x)/w)**2*(3-(p-x)/w)/2;let g='';
  [[42,34],[126,-34]].forEach(([y,k],i)=>{g+=P.wall(x,y,34)+Ln(x,y,x+w,y,'line',2,'5 4')+P.curve(f(y,k),x,x+w,'add',5)+P.dim(x+w+10,Math.min(y,y+k),x+w+10,Math.max(y,y+k),i?'R × f':'δ₀',{c:'sub'})+(i?arrow(x+w,y+30,x+w,y+2,'sub',4)+T(x+w-9,y+26,'R',{c:'sub',b:1,a:'end'}):P.udl(x+7,x+w,y-6,16));g+=T(x+w/2,y+(i?26:42),i?'往上推回來':'拿掉 B，往下垂',{b:1,z:12})});
  g+=P.wall(x,204,34)+P.curve(p=>204+9*Math.sin(((p-x)/w)**1.35*Math.PI),x,x+w,'ink',5)+P.roller(x+w,207)+T(x+w+18,212,'= 0',{b:1,a:'start'});return g+T(x+w/2,232,'合起來就是真正的梁',{b:1,z:12})}},
 forms:{h:212,cap:'上排是載重造成的下垂 δ₀，下排是單位力 1 造成的抬升 f。兩者相除就是反力。',draw:W=>[0,1].map(q=>P.cols(W,2,430).map((c,i)=>{const w=c.w-46,x=c.c-w/2,y=42+q*106,s=q?-1:1,f=i?p=>y+s*16*(1-((p-c.c)/(w/2))**2):p=>y+s*20*((p-x)/w)**2,k=i?c.c:x+w;return (q?arrow(k,y+22,k,y+(i?-12:-15),'sub',4)+T(k-8,y+20,'1',{c:'sub',b:1,a:'end'}):P.udl(x+(i?0:7),x+w,y-7,16))+Ln(x,y,x+w,y,'line',2)+P.curve(f,x,x+w,'add',4.5)+(i?P.pin(x,y+2)+P.roller(x+w,y+2):P.wall(x,y,32))+T(c.c+(q&&!i?-8:0),y+(q?44:46),[['wL⁴ ÷ 8EI','5wL⁴ ÷ 384EI'],['L³ ÷ 3EI','L³ ÷ 48EI']][q][i],{b:1,z:12})}).join('')).join('')},
 settle:{h:148,cap:'B 支承沉了 Δ。梁只要被推到這個位置就碰到支承了，所以反力比沒沉陷時小。',draw:W=>{const w=Math.min(W-120,240),x=W/2-w/2-26,y=50;return P.udl(x+7,x+w,y-7,18)+P.wall(x,y,40)+Ln(x,y,x+w+34,y,'line',2,'5 4')+P.curve(p=>y+24*((p-x)/w)**2*(1.6-.6*(p-x)/w),x,x+w,'add',5)+P.roller(x+w,y+27)+P.ground(x+w,y+44,46)+P.dim(x+w+24,y,x+w+24,y+26,'沉陷 Δ',{c:'sub'})+T(x,y+38,'A',{b:1})+T(x+w,y+76,'B',{b:1})}}},
demo:{h:DH,aria:'拿掉 B 支承後，用反力把梁端推回原位',ctl:[{id:'w',label:'均布載重 w',unit:'kN/m',min:4,max:12,step:4,v:8},{id:'R',label:'在 B 往上推多少力',unit:'kN',min:0,max:40,step:1,v:10}],
 draw:(v,W)=>{const L=8,b={L,fix:true,udl:[{w:v.w,a:0,b:L}]},X=scale(W,L),y=240,k=58/6144,f=x=>y+k*shape(v.w,v.R,L,x),e=f(L),z=Math.abs(v.R-3*v.w)<.01;let d='';for(let i=0;i<=50;i++)d+=(i?'L':'M')+X(L*i/50)+' '+f(L*i/50);
  return figure(W,b)+Ln(X(0),y,X(L),y,'mut',1.5,'5 4')+P.path(d,{s:'add',w:4})+(v.R?arrow(X(L)+12,e+34,X(L)+12,e+4,'sub',3.5):'')+P.dot(X(L),e,6,z?'add':'sub')+T(X(L)-14,e+(e>y+4?-8:24),z?'剛好回到 0':'B',{b:1,a:'end',c:z?'add':'ink'})},
 read:v=>{const d=shape(v.w,v.R,8,8)/EI*1000,z=Math.abs(d)<.01;return `<span>B 點撓度 = <b class="s">${num(d,1)}</b> mm</span><span>${z?`<b class="a">推到 0 了，真正的 R_B 就是 ${v.R} kN</b>`.replace('R_B','R<sub>B</sub>'):d>0?'還在下垂，再推用力一點':'推過頭了，放鬆一點'}</span>`}},
think:[
 {q:'一端固定、一端滾支的梁，均布載重不變，EI 變 2 倍，R<sub>B</sub> 會怎樣？',opts:['變 2 倍','變一半','不變'],a:2,why:'δ₀ 和 f 都跟 EI 成反比，相除時消掉了。只有支承沉陷或溫度變化時，EI 才有影響。'},
 {q:'靜不定梁的支承稍微下沉，會產生內力嗎？靜定梁呢？',opts:['兩種都會','只有靜不定會','兩種都不會'],a:1,why:'靜定梁可以跟著歪過去，不受阻擋；靜不定梁有多餘的束制，硬被拉歪就會產生彎矩。'}],
guide:{prompt:'梁長 <b>6 m</b>，A 端固定、B 端滾支，均布載重 <b>8 kN/m</b>，EI 為常數。求反力和固定端彎矩。',
 fig:load({L:6,fix:true,sup:[6],udl:[{w:8,a:0,b:6}]},'一端固定、一端滾支的梁'),doneFig:full({L:6,fix:true,sup:[6],udl:[{w:8,a:0,b:6}]},[0,6],[-36,0],'完成的剪力圖與彎矩圖'),
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const b={L:6,fix:true,sup:[6],udl:[{w:8,a:0,b:6}]},no={...b,off:[6]},one={...no,udl:[]},sag=(X,y,a,c,d='')=>P.curve(p=>{const z=(p-X(0))/(X(6)-X(0));return y+8*Math.sign(a)+a*z*z*(3-z)/2},X(0)+3,X(6),c,3.5,d);
  return [M.beam(136,{...no,names:'A '},'先把 B 支承拿掉，右端會*往下垂多少*？',({X,y})=>sag(X,y,34,'add')+P.dim(X(6)+8,y,X(6)+8,y+42,'δ₀',{c:'sub'})),
   M.beam(120,one,'只在 B 往上推 ~1 kN~，右端會*抬高多少*？',({X,y})=>sag(X,y,-22,'add')+arrow(X(6),y+42,X(6),y+10,'add',4)+T(X(6)-10,y+38,'1 kN',{c:'add',b:1,a:'end'})+P.dim(X(6)+8,y-30,X(6)+8,y,'f',{c:'sub'})),
   M.beam(142,b,'真正的梁在 B 不會動，所以 *R<sub>B</sub>* 推回來的量，要剛好等於垂下去的量。',({X,y})=>M.up(X(6),y,P.sb('R','B')+' ?','sub',-1)),
   M.beam(142,b,'全部載重扣掉 ~B 分擔的~，剩下的由 *A* 往上頂。',({X,y})=>M.up(X(6),y,'18 kN','add',-1)+M.up(X(0),y,P.sb('R','A')+' ?')),
   M.beam(142,b,'固定端會擋住轉動，這個*彎矩*＝載重的力矩 − ~R<sub>B</sub> 的力矩~。',({X,y})=>M.up(X(6),y,'18 kN','add',-1)+P.turn(X(0),y,36,-50,58,'sub',4)+T(X(0)+44,y+28,'M ?',{c:'sub',b:1,a:'start'}))]})())(Beam,Pic,Mark),
 steps:[
  {ask:'拿掉 B 支承，B 會下垂多少？填 EI × δ₀ 的值。',unit:'kN·m³',answer:1296,d:0,hints:['懸臂梁均布載重：wL⁴ ÷ 8EI。','8 × 6⁴ ÷ 8。'],why:'8 × 1296 ÷ 8 = 1296，也就是 δ₀ = 1296/EI'},
  {ask:'在 B 往上推 1 kN，抬高多少？填 EI × f 的值。',unit:'m³',answer:72,d:0,hints:['懸臂梁端點集中力：L³ ÷ 3EI。'],why:'6³ ÷ 3 = 72，f = 72/EI'},
  {ask:'R_B 是多少？'.replace('R_B','R<sub>B</sub>'),unit:'kN',answer:18,d:1,hints:['δ₀ − R × f = 0。'],why:'1296 ÷ 72 = 18 kN（就是常用公式 3wL/8）'},
  {ask:'R<sub>A</sub> 是多少？',unit:'kN',answer:30,d:1,hints:['總載重減掉 R<sub>B</sub>。'.replace(/<\/?sub>/g,'')],why:'8 × 6 − 18 = 30 kN'},
  {ask:'固定端 A 的彎矩大小是多少？',unit:'kN·m',answer:36,d:1,hints:['從右邊看：載重的力矩減掉反力的力矩。','8 × 6 × 3 − 18 × 6。'],why:'144 − 108 = 36 kN·m，上側受拉（就是 wL²/8）'}]},
practice:[
 {name:'一端固定、一端滾支：均布載重',make(r){const L=r.int(4,12),w=r.step(4,30,1),R=3*w*L/8,M=w*L*L/8,b={L,fix:true,sup:[L],udl:[{w,a:0,b:L}]};return{
  data:{beam:b},prompt:'梁的 EI 為常數。求 B 的反力，以及 A 端彎矩的大小。',fig:load(b,'一端固定、一端滾支的梁'),
  fields:[{label:'R<sub>B</sub>',unit:'kN',answer:R,d:2,traps:[{v:w*L/2,say:'這是兩端都是簡支的結果。固定端比較硬，會分到比較多。'},{v:5*w*L/8,say:'這是 A 端的反力。'}]},{label:'A 端彎矩大小',unit:'kN·m',answer:M,d:1,traps:[{v:w*L*L/2,say:'這是沒有 B 支承的懸臂梁。還要減掉 R_B × L。'},{v:w*L*L/12,say:'wL²/12 是兩端都固定的情況。'}]}],
  solution:[`拿掉 B：δ₀ = wL⁴/8EI = ${num(w*L**4/8,1)}/EI`,`往上推 1：f = L³/3EI = ${num(L**3/3)}/EI`,`R<sub>B</sub> = ${num(w*L**4/8,1)} ÷ ${num(L**3/3)} = <b>${num(R)} kN</b>`,`M<sub>A</sub> = ${w} × ${L}² ÷ 2 − ${num(R)} × ${L} = <b>${num(M,1)} kN·m</b>（上側受拉）`],solFig:full(b,[0,L],[-M,0],'剪力圖與彎矩圖')}}},
 {name:'一端固定、一端滾支：集中力',make(r){const L=r.int(4,10),a=r.int(1,L-1),p=r.step(10,90,5),R=p*a*a*(3*L-a)/2/L**3,M=p*a-R*L,b={L,fix:true,sup:[L],pts:[{P:p,x:a}]};return{
  data:{beam:b},prompt:'梁的 EI 為常數。求 B 的反力，以及 A 端彎矩的大小。',fig:load(b,'一端固定、一端滾支，受集中力'),
  fields:[{label:'R<sub>B</sub>',unit:'kN',answer:R,d:2,traps:[{v:p*a/L,say:'這是簡支梁的結果。A 端是固定的，要用變形條件求。'},{v:p*(a/L)**3,say:'δ₀ 用了載重位置的撓度。要的是 B 點的撓度，載重右邊那段還會繼續斜出去。'}]},{label:'A 端彎矩大小',unit:'kN·m',answer:M,d:2}],
  solution:[`拿掉 B：上一課的懸臂梁端點撓度，δ₀ = Pa²(3L − a)/6EI = ${num(p*a*a*(3*L-a)/6,1)}/EI`,`f = L³/3EI = ${num(L**3/3)}/EI`,`R<sub>B</sub> = ${num(p*a*a*(3*L-a)/6,1)} ÷ ${num(L**3/3)} = <b>${num(R)} kN</b>`,`M<sub>A</sub> = ${p} × ${a} − ${num(R)} × ${L} = <b>${num(M)} kN·m</b>（上側受拉）`],solFig:full(b,[0,L],[-M,0],'剪力圖與彎矩圖')}}},
 {name:'兩跨連續梁與沉陷',make(r){const L=r.int(5,9),w=r.step(10,30,2),ei=r.step(20000,40000,5000),S=8*L**3/48,ds=[0,2,4,5,6,8,10,12,15,20].filter(d=>ei*d/1000/S*L/2<.6*w*L*L/8),mm=r.pick(ds),d0=5*w*16*L**4/384,R=(d0-ei*mm/1000)/S,RA=(2*w*L-R)/2,M=RA*L-w*L*L/2,b={L:2*L,sup:[0,L,2*L],udl:[{w,a:0,b:2*L}],...(mm?{settle:{x:L,mm}}:{})};return{
  data:{beam:b,EI:ei,mm},prompt:`兩跨連續梁，EI = <b>${num(ei)} kN·m²</b>，中間支承 B ${mm?`<b>下沉 ${mm} mm</b>`:'<b>沒有沉陷</b>'}。求 B 的反力，以及 B 斷面的彎矩（上側受拉填負）。`,fig:load(b,'兩跨連續梁受均布載重'),
  fields:[{label:'R<sub>B</sub>',unit:'kN',answer:R,d:1,traps:[{v:w*L,say:'只照跨度平分不對。連續梁的中間支承會分到比較多。'},...(mm?[{v:d0/S,say:'這是沒有沉陷的反力。B 下沉了，反力會變小。'}]:[])]},{label:'B 斷面彎矩',unit:'kN·m',answer:M,d:1}],
  solution:[`拿掉 B：跨度變 ${2*L} m，δ₀ = 5w(2L)⁴/384EI = ${num(d0,1)}/EI`,`在中點往上推 1：f = (2L)³/48EI = ${num(S,3)}/EI`,mm?`變形條件：δ₀ − R × f = ${mm/1000} m，兩邊乘 EI：${num(d0,1)} − ${num(S,3)} R = ${num(ei*mm/1000,1)}`:'變形條件：δ₀ − R × f = 0',`R<sub>B</sub> = <b>${num(R,1)} kN</b>`,`R<sub>A</sub> = (${num(2*w*L)} − ${num(R,1)}) ÷ 2 = ${num(RA,1)} kN`,`M<sub>B</sub> = ${num(RA,1)} × ${L} − ${w} × ${L}² ÷ 2 = <b>${num(M,1)} kN·m</b>`],solFig:full(b,[0,L,2*L],[0,M,0],'剪力圖與彎矩圖')}}}
]});
}
