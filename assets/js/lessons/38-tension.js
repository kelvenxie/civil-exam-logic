/* 第 38 課：受拉構材。規範：鋼結構極限設計法 4.2、4.3、4.4、5.2、10.4 */
{
const P=Pic,{num,T,Ln,arrow}=Beam,{MAT,BOLT,angle,plate,lp,block}=Steel;
const steel=r=>{const [k,[Fy,Fu]]=r.pick(Object.entries(MAT));return {k,Fy,Fu}},bolt=r=>{const [k,[d]]=r.pick(Object.entries(BOLT));return {k,d}};
/*
 * 錯列螺栓孔的板：線 1 有上下兩孔、線 2 有中間一孔。o＝{lines:'both'|'a'|'b', s,g:文字}
 */
const zig=(W,o)=>{const w=Math.min(W-110,230),x=(W-w)/2-14,y=22,h=112,a=w*.42,b=w*.66;return plate(x,y,w,h,[[a,24],[a,h-24],[b,h/2]],null)+(o.a!==false?P.path(`M${x+a} ${y}V${y+h}`,{s:'add',w:3,dash:'6 4'}):'')+(o.b!==false?P.path(`M${x+a} ${y}V${y+24}L${x+b} ${y+h/2}L${x+a} ${y+h-24}V${y+h}`,{s:'sub',w:3,dash:'6 4'}):'')+P.dim(x+a,y+h+12,x+b,y+h+12,o.s??'s')+P.dim(x-12,y+24,x-12,y+h/2,o.g??'g',{off:-1})};
// 角鋼單肢接合：一排螺栓，塗色＝塊狀撕裂
const tear=(W,o={})=>{const w=Math.min(W-100,240),x=(W-w)/2+10,y=26,h=92,g=o.g??54,n=o.n??4,e=22,p=Math.min(46,(w-60)/(n-1)),X=i=>w-e-i*p,last=X(n-1);return plate(x,y,w,h,[],null,{pull:false})+arrow(x-4,y+24,x-34,y+24,'sub',5)+(o.shade===false?'':P.box(x+last,y+g,w-last,h-g,{f:'sub',o:.25,s:'none'})+Ln(x+last,y+g,x+w,y+g,'sub',3.5,'6 4')+Ln(x+last,y+g,x+last,y+h,'add',3.5,'6 4'))+Array.from({length:n},(_,i)=>P.ring(x+X(i),y+g,6.5,{f:'bg',w:2})).join('')+Ln(x,y+9,x+w,y+9,'mut',1.2,'5 4')+(o.dims?P.dim(x+X(1),y-8,x+X(0),y-8,'',{})+T(x+(X(1)+X(0))/2,y-13,o.dims[0],{c:'mut',z:12})+P.dim(x+X(0),y+h+12,x+w,y+h+12,o.dims[1])+P.dim(x-10,y+g,x-10,y+h,o.dims[2],{off:-1}):'')};
Lessons.add({
id:'38-tension',no:38,unit:'鋼結構',title:'受拉構材',goal:'算出有螺栓孔的鋼板或角鋼能拉多大力，找出最先壞的地方。',mins:65,
see:`
<h3>拉壞的方式有兩種，要取小的</h3>
[[two]]
<div class="f"><b class="a">全斷面降伏</b>：0.90 F<sub>y</sub> A<sub>g</sub><br><b class="s">淨斷面斷裂</b>：0.75 F<sub>u</sub> A<sub>e</sub></div>
<p>整根都降伏，會伸得太長，不能用了。有孔的地方面積小，應力比較高，但只有一小段，伸長不多，所以讓它用到更高的 F<sub>u</sub>。斷裂沒有預警，φ 比較小。</p>
<h3>扣孔的時候，要比螺栓大 3 mm</h3>
[[hole]]
<p>標準孔比螺栓大 1.5 mm。打孔時邊緣會受傷，計算時<b>再多扣 1.5 mm</b>。所以 M22 每個孔扣 22 + 3 = <b>25 mm</b>。</p>
<div class="f">A<sub>n</sub> = A<sub>g</sub> − 孔數 × (d + 0.3) × t　（cm）</div>
<h3>孔錯開排，斷裂線會走斜的</h3>
[[zigzag]]
<div class="f">淨寬 = 全寬 − 孔寬的總和 ＋ 每一段斜線的 <b class="s">s² ÷ (4g)</b></div>
<p>s 是沿著拉力方向的距離，g 是垂直方向的距離。<b class="a">直線</b>和<b class="s">折線</b>都要算，取最小的淨寬。</p>
<h3>只接到一邊，力來不及散開</h3>
[[lag]]
<div class="f">A<sub>e</sub> = U A<sub>n</sub></div>
<p>角鋼只有一肢鎖住時，另一肢靠近接頭的地方幾乎沒出力。這個現象叫<b>剪力遲滯</b>，用 U 打折。</p>
<dl class="parts">
<dt>U = 0.90</dt><dd>H 型鋼、寬深比至少 2/3、鎖在翼板、每排至少 3 支</dd>
<dt>U = 0.85</dt><dd>其他斷面，每排至少 3 支</dd>
<dt>U = 0.75</dt><dd>每排只有 2 支</dd>
<dt>U = 1.0</dt><dd>斷面每一塊都有接到，例如平板</dd></dl>
<h3>也可能整塊被撕下來</h3>
[[block]]
<p>一邊被<b class="s">剪開</b>，一邊被<b class="a">拉斷</b>，叫<b>塊狀撕裂</b>。先比 F<sub>u</sub>A<sub>nt</sub>（拉斷）和 0.6F<sub>u</sub>A<sub>nv</sub>（剪斷），大的那邊用「斷裂」，小的那邊用「降伏」：</p>
<div class="f">拉斷較大：0.75 (0.6 F<sub>y</sub> A<sub>gv</sub> + F<sub>u</sub> A<sub>nt</sub>)<br>剪斷較大：0.75 (0.6 F<sub>u</sub> A<sub>nv</sub> + F<sub>y</sub> A<sub>gt</sub>)<br>都不超過 0.75 (0.6 F<sub>u</sub> A<sub>nv</sub> + F<sub>u</sub> A<sub>nt</sub>)</div>
<div class="exam"><b>考試怎麼問：</b>給角鋼或鋼板和螺栓排列，求設計拉力強度。標準流程是算三個值：<b>降伏、斷裂、塊狀撕裂，取最小</b>。<br><b>長細比：</b>受拉構材 L/r 不宜超過 300，避免太軟晃動。</div>`,
pics:{
 two:{h:170,cap:'上：整根慢慢伸長。下：在螺栓孔的地方突然斷掉。',draw:W=>{const w=Math.min(W-110,240),x=(W-w)/2-6;return plate(x,18,w,42,[[w*.3,21],[w*.45,21]],null)+P.box(x+w*.55,18,w*.45,42,{f:'add',o:.35,s:'add'})+T(x+w*.77,44,'降伏',{b:1,c:'add'})+plate(x,98,w,42,[[w*.3,21],[w*.45,21]],[[w*.45,0],[w*.45,42]])+T(x+w*.62,124,'斷裂',{b:1,c:'sub'})+T(x+w/2,162,'拉力往右，左端固定',{c:'mut',z:12})}},
 hole:{h:156,cap:'藍圈是螺栓，黑圈是孔，橘圈是計算時扣掉的寬度（放大畫）。',draw:W=>{const cx=W/2-46,y=78;return P.ring(cx,y,62,{f:'sub',o:.15,s:'sub',w:2,dash:'5 4'})+P.ring(cx,y,53,{f:'bg',s:'ink',w:2.5})+P.ring(cx,y,44,{f:'add',o:.25,s:'add',w:2.5})+T(cx,y+5,'螺栓 d',{b:1,c:'add'})+T(cx+72,y-22,'扣 d + 3 mm',{b:1,c:'sub',a:'start'})+T(cx+72,y+5,'孔 d + 1.5 mm',{b:1,a:'start'})}},
 zigzag:{h:164,cap:'藍色直線穿過 2 個孔，橘色折線穿過 3 個孔。斜著走比較長，所以加回一點。',draw:W=>zig(W,{})},
 lag:{h:158,cap:'角鋼只鎖住下面那一肢。塗得越深，出力越多；上肢靠近螺栓的地方幾乎沒出力。',draw:W=>{const w=Math.min(W-90,250),x=(W-w)/2-10,y=28;return P.box(x,y,w,30,{f:'none',w:2.5})+P.box(x,y+30,w,52,{f:'add',o:.35,w:2.5})+P.path(`M${x} ${y}H${x+w*.45}L${x+w*.8} ${y+30}H${x}Z`,{f:'add',o:.35,s:'none',w:0})+[.5,.68,.86].map(a=>P.ring(x+w*a,y+58,7,{f:'bg'})).join('')+arrow(x-4,y+41,x-34,y+41,'sub',5)+T(x+w-6,y+16,'沒出力',{b:1,z:12.5,a:'end',c:'mut'})+T(x+w*.2,y+61,'均勻出力',{b:1,z:12.5,c:'add'})+T(x+w*.68,y+104,'鎖住的這一肢',{b:1,z:12.5})}},
 block:{h:150,cap:'橘線：沿著螺栓排被剪開。藍線：被拉斷。塗色那一塊會掉下來。',draw:W=>tear(W)}},
demo:{h:164,aria:'改變孔的錯開距離 s，看哪一條斷裂線控制',ctl:[{id:'s',label:'錯開距離 s',unit:'cm',min:0,max:12,step:.5,v:4},{id:'g',label:'橫向距離 g',unit:'cm',min:5,max:10,step:.5,v:7}],
 draw:(v,W)=>zig(W,{s:num(v.s),g:num(v.g)}),
 read:v=>{const w=2*v.g+8,a=w-5,b=w-7.5+2*v.s**2/4/v.g;return `<span>直線淨寬 = <b class="a">${num(a)}</b> cm</span><span>折線淨寬 = <b class="s">${num(b)}</b> cm</span><span>${a<=b?'直線比較小，<b>直線控制</b>':'折線比較小，<b>折線控制</b>'}</span><span>板寬 ${num(w)} cm、M22 螺栓</span>`}},
think:[
 {q:'板上沒有孔、整個斷面都銲接。哪種破壞會控制？',opts:['全斷面降伏','淨斷面斷裂','不一定'],a:0,why:'A<sub>e</sub> = A<sub>g</sub> 時，0.75 F<sub>u</sub> 大於 0.90 F<sub>y</sub>，所以降伏先發生。這是比較好的壞法。'},
 {q:'角鋼接頭想減少剪力遲滯，哪個做法有效？',opts:['螺栓換粗一點','每排螺栓增加到 3 支以上','孔打大一點'],a:1,why:'接頭越長，力越有時間散到另一肢。2 支改 3 支，U 從 0.75 變 0.85。'}],
guide:{prompt:'等邊角鋼 <b>L 100 × 100 × 10</b>（mm），A<sub>g</sub> = <b>19.0 cm²</b>，SN400B（F<sub>y</sub> = <b>2.4</b>、F<sub>u</sub> = <b>4.1 tf/cm²</b>）。一肢用 <b>4 支 M20</b> 排成一列，間距 <b>7 cm</b>、端距 <b>4 cm</b>，螺栓到肢邊緣 <b>4.5 cm</b>。求設計拉力強度。',
 fig:{h:150,aria:'角鋼一肢的螺栓排列',draw:W=>tear(W,{shade:false,dims:['7','4','4.5']})},doneFig:{h:150,aria:'塊狀撕裂的範圍',draw:W=>tear(W,{dims:['7','4','4.5']})},
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const p=(cap,over,o={shade:false})=>M.fig(150,cap,W=>{const w=Math.min(W-100,240),x=(W-w)/2+10,s=Math.min(46,(w-60)/3);return tear(W,o)+over({x,w,X:i=>x+w-22-i*s})}),Y=80;
  return [p('在沒有孔的地方切開，*整個斷面*都拉到降伏。',q=>Ln(q.x+14,18,q.x+14,126,'sub',4,'7 4')),
   p('在有孔的地方切開，*要扣掉孔*。剩下的叫淨斷面積。',q=>Ln(q.X(3),26,q.X(3),Y-7,'sub',5)+Ln(q.X(3),Y+7,q.X(3),118,'sub',5)+T(q.X(3)+4,140,'扣掉孔',{c:'sub',b:1,z:12.5})),
   p('鋼材從*孔的位置*被拉斷，用抗拉強度 F<sub>u</sub> 算。',q=>P.path('M'+q.X(3)+' 26l4 9l-7 9l6 9l-5 9l2 11M'+q.X(3)+' 87l5 9l-8 9l6 9l-3 4',{s:'sub',w:4})),
   p('沿著*螺栓排成的這條線*被剪開。線長要扣掉經過的孔。',q=>[0,1,2,3].map(i=>Ln(i?q.X(i)+7:q.X(0)+7,Y,i?q.X(i-1)-7:q.x+q.w,Y,'sub',6)).join('')),
   p('*整塊撕下來*：橘線被剪開，~藍線~ 被拉斷，兩邊的強度相加。',()=>'',{}),
   M.cards('三種壞法裡，*最小的那個*就是設計強度。',[['① 整片拉長','全斷面降伏'],['② 從孔拉斷','淨斷面斷裂'],['③ 撕下一塊','塊狀撕裂']])]})())(Beam,Pic,Mark),
 steps:[
  {ask:'全斷面降伏的強度是多少？',unit:'tf',answer:41.04,d:1,hints:['0.9 × 2.4 × 19.0。'],why:'41.0 tf'},
  {ask:'淨斷面積 A<sub>n</sub> 是多少？',unit:'cm²',answer:16.7,d:1,hints:['孔寬 = 2.0 + 0.3 = 2.3 cm，厚 1.0 cm。','斷裂線只穿過 1 個孔。'],why:'19.0 − 2.3 × 1.0 = 16.7 cm²'},
  {ask:'淨斷面斷裂的強度是多少？',unit:'tf',answer:43.65,d:1,hints:['每排 4 支，單肢接合，U = 0.85。','0.75 × 4.1 × 0.85 × 16.7。'],why:'43.7 tf'},
  {ask:'塊狀撕裂：剪力淨面積 A<sub>nv</sub> 是多少？',unit:'cm²',answer:16.95,d:2,hints:['剪力面長 4 + 3 × 7 = 25 cm。','穿過 3 個整孔和 1 個半孔，扣 3.5 × 2.3。'],why:'(25 − 8.05) × 1.0 = 16.95 cm²'},
  {ask:'塊狀撕裂的強度是多少？',unit:'tf',answer:39.3728,d:1,hints:['拉力面：Agt = 4.5、Ant = 4.5 − 2.3 ÷ 2 = 3.35 cm²。','FuAnt = 13.7，0.6FuAnv = 41.7，剪斷比較大。','0.75 × (41.697 + 2.4 × 4.5)。'],why:'算式得 0.75 × 52.5 = 39.4 tf，小於上限 0.75 × (41.7 + 13.7) = 41.6'},
  {ask:'設計拉力強度是多少？',unit:'tf',answer:39.3728,d:1,hints:['三個取最小。'],why:'塊狀撕裂控制，39.4 tf'}]},
practice:[
 {name:'平行排孔的鋼板',make(r){const {k,Fy,Fu}=steel(r),{k:bn,d}=bolt(r),n=r.int(1,4),w=n*r.int(7,10)+r.int(2,6),t=r.pick([.9,1,1.2,1.6,1.9]),Ag=w*t,An=Ag-n*(d+.3)*t,a=.9*Fy*Ag,b=.75*Fu*An;return{
  data:{Fy,Fu,d,n,w,t},prompt:`受拉平板寬 <b>${w} cm</b>、厚 <b>${num(t*10)} mm</b>，${k}（F<sub>y</sub> = <b>${num(Fy)}</b>、F<sub>u</sub> = <b>${num(Fu)} tf/cm²</b>）。同一條橫線上有 <b>${n} 個 ${bn}</b> 的標準孔，U = 1。求全斷面降伏強度、淨斷面積、設計拉力強度。`,fig:{h:158,aria:'鋼板與螺栓孔',draw:W=>{const L=Math.min(W-120,220),x=(W-L)/2,h=108;return plate(x,20,L,h,Array.from({length:n},(_,i)=>[[L*.45,h*(i+.5)/n],[L*.7,h*(i+.5)/n]]).flat(),[[L*.45,0],[L*.45,h]])+P.dim(x-12,20,x-12,20+h,`${w}`,{off:-1})}},
  fields:[{label:'全斷面降伏',unit:'tf',answer:a,d:1},{label:'A<sub>n</sub>',unit:'cm²',answer:An,d:2,traps:[{v:Ag-n*d*t,say:'每個孔要扣螺栓直徑加 3 mm。'},{v:Ag-n*(d+.15)*t,say:'標準孔 +1.5 mm 之外，計算時還要再加 1.5 mm。'}]},{label:'設計拉力強度',unit:'tf',answer:Math.min(a,b),d:1,traps:[{v:Math.max(a,b),say:'兩個要取小的。'},{v:.9*Fu*An,say:'斷裂的 φ 是 0.75。'}].filter(z=>Math.abs(z.v-Math.min(a,b))>.02*a)}],
  solution:[`A<sub>g</sub> = ${w} × ${num(t)} = ${num(Ag)} cm²`,`降伏：0.9 × ${num(Fy)} × ${num(Ag)} = <b>${num(a,1)} tf</b>`,`A<sub>n</sub> = ${num(Ag)} − ${n} × ${num(d+.3)} × ${num(t)} = <b>${num(An)} cm²</b>`,`斷裂：0.75 × ${num(Fu)} × ${num(An)} = ${num(b,1)} tf`,`取小的 = <b>${num(Math.min(a,b),1)} tf</b>，${a<b?'降伏':'斷裂'}控制`]}}},
 {name:'錯列的螺栓孔',make(r){const {k:bn,d}=bolt(r),g=r.step(5,9,.5),s=r.step(2,8,.5),e=r.step(3.5,5,.5),w=2*g+2*e,t=r.pick([1,1.2,1.6,1.9]),h=d+.3,a=w-2*h,b=w-3*h+2*s*s/4/g;return{
  data:{d,g,s,e,t},prompt:`受拉平板寬 <b>${num(w)} cm</b>、厚 <b>${num(t*10)} mm</b>，用 ${bn}（標準孔）。上下兩孔在同一條橫線，中間一孔錯開 s = <b>${num(s)} cm</b>，相鄰兩孔的橫向距離 g = <b>${num(g)} cm</b>。求直線的淨寬、折線的淨寬、淨斷面積。`,fig:{h:164,aria:'錯列的螺栓孔',draw:W=>zig(W,{s:num(s),g:num(g)})},
  fields:[{label:'直線淨寬',unit:'cm',answer:a,d:2,traps:[{v:w-2*d,say:'每個孔要扣螺栓直徑加 3 mm。'}]},{label:'折線淨寬',unit:'cm',answer:b,d:2,traps:[{v:w-3*h,say:'斜線要加回 s²/4g，這裡有兩段。'},{v:w-3*h+s*s/4/g,say:'折線有兩段斜線，要加兩次。'}]},{label:'A<sub>n</sub>',unit:'cm²',answer:Math.min(a,b)*t,d:2,traps:[{v:Math.max(a,b)*t,say:'淨寬要取小的那條。'}].filter(z=>Math.abs(z.v-Math.min(a,b)*t)>.02*a*t)}],
  solution:[`每個孔扣 ${num(d)} + 0.3 = ${num(h)} cm`,`直線：${num(w)} − 2 × ${num(h)} = <b>${num(a)} cm</b>`,`s² ÷ 4g = ${num(s)}² ÷ (4 × ${num(g)}) = ${num(s*s/4/g,3)}`,`折線：${num(w)} − 3 × ${num(h)} + 2 × ${num(s*s/4/g,3)} = <b>${num(b)} cm</b>`,`A<sub>n</sub> = ${num(Math.min(a,b))} × ${num(t)} = <b>${num(Math.min(a,b)*t)} cm²</b>，${a<=b?'直線':'折線'}控制`]}}},
 {name:'角鋼：三種壞法都檢查',make(r){const {k,Fy,Fu}=steel(r),{k:bn,d}=bolt(r),[B,t]=r.pick([[9,1],[10,1],[10,1.3],[12,.8],[13,.9],[13,1.2],[15,1.2],[15,1.5]]),Ag=Math.round(angle(B,t).A*10)/10,n=r.int(2,5),p=r.step(Math.ceil(3*d*2)/2,9,.5),e=r.step(4.5,6,.5),c=Math.round(B*.45*2)/2,h=d+.3,U=n>2?.85:.75,An=Ag-h*t,Lv=e+(n-1)*p,q={Agv:Lv*t,Anv:(Lv-(n-.5)*h)*t,Agt:c*t,Ant:(c-h/2)*t},y=.9*Fy*Ag,f=.75*Fu*U*An,bs=block(q,Fy,Fu),m=Math.min(y,f,bs),ten=Fu*q.Ant>=.6*Fu*q.Anv;return{
  data:{Fy,Fu,d,t,Ag,n,p,e,c},prompt:`角鋼 <b>L ${num(B*10)} × ${num(B*10)} × ${num(t*10)}</b>（mm），A<sub>g</sub> = <b>${num(Ag,1)} cm²</b>，${k}（F<sub>y</sub> = <b>${num(Fy)}</b>、F<sub>u</sub> = <b>${num(Fu)} tf/cm²</b>）。一肢用 <b>${n} 支 ${bn}</b> 排一列，間距 <b>${num(p)} cm</b>、端距 <b>${num(e)} cm</b>、到肢邊緣 <b>${num(c)} cm</b>。求淨斷面斷裂強度、塊狀撕裂強度、設計拉力強度。`,fig:{h:150,aria:'角鋼一肢的螺栓排列',draw:W=>tear(W,{n,dims:[num(p),num(e),num(c)]})},
  fields:[{label:'淨斷面斷裂',unit:'tf',answer:f,d:1,traps:[{v:f/U,say:`只有一肢接合，要乘 U = ${U}。`}]},{label:'塊狀撕裂',unit:'tf',answer:bs,d:1,traps:[{v:.75*(ten?.6*Fu*q.Anv+Fy*q.Agt:.6*Fy*q.Agv+Fu*q.Ant),say:'先比 FuAnt 和 0.6FuAnv，大的那邊用斷裂，小的那邊用降伏。'}].filter(z=>Math.abs(z.v-bs)>.02*bs)},{label:'設計拉力強度',unit:'tf',answer:m,d:1,traps:[{v:y,say:'這是全斷面降伏。三個要取最小。'}].filter(z=>Math.abs(z.v-m)>.02*m)}],
  solution:[`降伏：0.9 × ${num(Fy)} × ${num(Ag,1)} = ${num(y,1)} tf`,`A<sub>n</sub> = ${num(Ag,1)} − ${num(h)} × ${num(t)} = ${num(An)}；斷裂 = 0.75 × ${num(Fu)} × ${U} × ${num(An)} = <b>${num(f,1)} tf</b>`,`剪力面長 ${num(e)} + ${n-1} × ${num(p)} = ${num(Lv)} cm，A<sub>gv</sub> = ${num(q.Agv)}、A<sub>nv</sub> = ${num(q.Anv)} cm²（扣 ${num(n-.5)} 個孔）`,`拉力面 A<sub>gt</sub> = ${num(q.Agt)}、A<sub>nt</sub> = ${num(q.Ant)} cm²`,`F<sub>u</sub>A<sub>nt</sub> = ${num(Fu*q.Ant,1)}，0.6F<sub>u</sub>A<sub>nv</sub> = ${num(.6*Fu*q.Anv,1)}，${ten?'拉斷':'剪斷'}較大`,`塊狀撕裂 = <b>${num(bs,1)} tf</b>`,`最小 = <b>${num(m,1)} tf</b>，${m===y?'降伏':m===f?'斷裂':'塊狀撕裂'}控制`]}}}
]});
}
