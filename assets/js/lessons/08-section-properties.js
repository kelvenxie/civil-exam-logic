/* 第 8 課：斷面性質 */
{
const P=Pic;
const {num,T,Ln,arrow}=Beam,{props,rect,tee,ibeam,box,draw,figure}=Section;
Lessons.add({
id:'08-section-properties',no:8,unit:'材料力學',title:'斷面性質',goal:'找得到任何組合斷面的形心，並算出慣性矩 I 和斷面模數 S。',mins:60,
see:`
<h3>形心＝面積的平均高度</h3>
[[cent]]
<div class="f">ȳ = <b class="a">Σ</b>(A·y) ÷ <b class="a">Σ</b>A</div>
<p>把斷面拆成幾個矩形，每塊的面積乘上它中心的高度，加起來再除以總面積。跟第 3 課找合力位置是同一招。</p>
<h3>慣性矩 I＝抵抗彎曲的能力</h3>
[[flat]]
<div class="f">矩形：I = b h³ ÷ 12</div>
<p>高度是<b>三次方</b>。同樣一塊木板，立著放比平放硬得多，就是因為 h 變大了。</p>
<h3>平行軸定理：離形心越遠，貢獻越大</h3>
[[axis]]
<div class="f">I = <b class="a">Σ</b>( I₀ + A d² )</div>
<dl class="parts">
<dt>I₀</dt><dd>每一塊對自己中心的 bh³/12</dd>
<dt>d</dt><dd>這一塊的中心<b class="s">減</b>整個斷面形心的距離</dd></dl>
<p>工字梁把材料放在上下兩端，就是為了讓 d 變大。</p>
<h3>斷面模數 S</h3>
[[smod]]
<div class="f">S = I ÷ c</div>
<p>c 是形心到最外緣的距離。矩形的 S = bh² ÷ 6。</p>
<div class="exam"><b>最常見的失分：</b>d 要從<b>整個斷面的形心</b>量，不是從底部量。上下對稱的斷面，形心直接在一半高，不用算。</div>`,
pics:{
 cent:{h:196,cap:'把 T 形拆成兩塊，各有自己的中心（小黑點）。整體形心在兩者之間，偏向面積大的那塊。',draw:W=>{const x=W/2-24,b=172,k=3.4;return P.box(x-50,b-40*k,100,10*k,{f:'sub',o:.25,s:'sub'})+P.box(x-28,b-30*k,56,30*k,{f:'add',o:.2,s:'add'})+P.dot(x,b-35*k)+P.dot(x,b-15*k)+T(x-56,b-34*k,'翼板',{c:'sub',b:1,a:'end',z:12})+T(x-34,b-14*k,'腹板',{c:'add',b:1,a:'end',z:12})+Ln(x-62,b-23*k,x+66,b-23*k,'ink',2.5,'7 5')+P.dim(x+72,b,x+72,b-23*k,'')+T(x+80,b-10*k,'形心',{b:1,a:'start'})+T(x+80,b-10*k+16,'高度 ȳ',{b:1,a:'start'})+Ln(x-62,b,x+78,b,'mut',1.2)}},
 flat:{h:158,cap:'同一塊木板踩上去：平放會彎很多，立起來幾乎不彎，因為 h 是三次方。',draw:W=>P.cols(W,2,430).map((c,i)=>{const w=c.w-46,x=c.c-w/2,s=i?4:24,t=i?26:7,f=k=>p=>50+k+s*(1-((p-c.c)/(w/2))**2);return P.curve(f(0),x,x+w,'ink',2)+P.curve(f(t),x,x+w,'ink',2)+Ln(x,50,x,50+t,'ink',2)+Ln(x+w,50,x+w,50+t,'ink',2)+arrow(c.c,14,c.c,48+s,'sub',4)+P.pin(x+4,51+t)+P.roller(x+w-4,51+t)+T(c.c,116,i?'立放：h 大':'平放：h 小',{b:1})+T(c.c,138,i?'I 大，很硬':'I 小，很軟',{c:i?'add':'sub',b:1})}).join('')},
 axis:{h:196,cap:'d 是「這一塊的中心」到「整個斷面形心」的距離。翼板離得遠，A d² 就很大。',draw:W=>{const x=W/2-20,y=94;return P.box(x-46,18,92,20,{f:'sub',o:.3,s:'sub'})+P.box(x-7,38,14,112)+P.box(x-46,150,92,20,{f:'sub',o:.3,s:'sub'})+Ln(x-66,y,x+72,y,'ink',2.5,'7 5')+T(x-70,y-8,'整體形心',{b:1,z:12,a:'start'})+P.dot(x,28)+P.dot(x,160)+P.dim(x+60,28,x+60,y,'d',{c:'sub'})+P.dim(x+60,y,x+60,160,'d',{c:'sub'})+T(x-52,32,'A',{c:'sub',b:1,a:'end'})+T(x-52,164,'A',{c:'sub',b:1,a:'end'})}},
 smod:{h:170,cap:'c 是形心到最外緣的距離。上下不對稱時有兩個 c，各算一個 S。',draw:W=>P.cols(W,2,430).map((c,i)=>{const x=c.c-22,b=138,h=108,y=i?b-h*.62:b-h/2;return (i?P.box(x-38,b-h,76,24)+P.box(x-15,b-h+24,30,h-24):P.box(x-26,b-h,52,h))+Ln(x-46,y,x+48,y,'sub',2.5,'6 4')+P.dim(x+54,b-h,x+54,y,i?'c 上':'c',{c:'add'})+P.dim(x+54,y,x+54,b,i?'c 下':'c',{c:'add'})+T(c.c-10,160,i?'兩個 c 不同':'兩個 c 相同',{b:1})}).join('')}},
demo:{h:250,aria:'T 形斷面與形心位置',ctl:[{id:'bf',label:'翼板寬',unit:'cm',min:20,max:60,step:5,v:40},{id:'hw',label:'腹板高',unit:'cm',min:20,max:60,step:5,v:30}],
 draw:(v,W)=>draw(tee(v.bf,10,20,v.hw),{cx:W/2+10,top:28,h:188,w:Math.min(W-130,260),na:true}).g,
 read:v=>{const p=props(tee(v.bf,10,20,v.hw));return `<span>形心離底部 ȳ = <b class="s">${num(p.yb,1)}</b> cm</span><span>I = <b class="a">${num(p.I,0)}</b> cm⁴</span>`}},
think:[
 {q:'矩形梁的高度變 2 倍，I 變成幾倍？',opts:['2 倍','4 倍','8 倍'],a:2,why:'I 跟 h 的三次方成正比，2³ = 8。'},
 {q:'T 形斷面的翼板加寬，形心會往哪裡移？',opts:['往上','往下','不動'],a:0,why:'上面的面積變多，平均高度就被往上拉。拖動滑桿看橘色虛線。'}],
guide:{prompt:'T 形斷面：翼板 <b>40 × 10 cm</b>，腹板 <b>20 × 30 cm</b>。求形心和慣性矩，高度從底部往上量。',
 fig:figure(tee(40,10,20,30),'T 形斷面'),
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const rs=Section.tee(40,10,20,30),ax=(o,c='add')=>Ln(o.L-4,o.Y(23),o.R+8,o.Y(23),c,2.5,'6 4'),I=i=>o=>o.part(i)+ax(o)+P.dot(o.cx,o.Y(i?35:15),4)+P.dim(o.R+16,o.Y(23),o.R+16,o.Y(i?35:15),i?'d = 12':'d = 8',{c:'add'})+Ln(o.cx,o.Y(i?35:15),o.R+16,o.Y(i?35:15),'add',1,'3 3');
  return [M.sect(180,rs,'兩塊矩形*全部的面積*加起來。',o=>o.part(0)+o.part(1)+T(o.cx,o.Y(35)+5,'40 × 10',{b:1})+T(o.cx,o.Y(15)+5,'20 × 30',{b:1})),
   M.sect(180,rs,'每塊 *A* 乘上 ~自己的中心離底部多高（y）~，再相加。',o=>o.part(0)+o.part(1)+P.dot(o.cx,o.Y(15),5)+P.dot(o.cx,o.Y(35),5)+P.dim(o.R+12,o.Y(0),o.R+12,o.Y(35),'35',{c:'add'})+P.dim(o.cx+10*o.k+10,o.Y(0),o.cx+10*o.k+10,o.Y(15),'15',{c:'add'})),
   M.sect(180,rs,'*形心*是整個斷面的平衡點，從底部往上量。',o=>ax(o,'sub')+P.dim(o.R+14,o.Y(0),o.R+14,o.Y(23),'ȳ ?',{c:'sub'})),
   M.sect(180,rs,'只看*腹板*。它的中心離 ~形心軸~ 有一段距離 d，要加上 A d²。',I(0)),
   M.sect(180,rs,'換成只看*翼板*。它離 ~形心軸~ 比較遠。',I(1)),
   M.sect(180,rs,'*兩塊加起來*，就是整個斷面對 ~形心軸~ 的慣性矩。',o=>o.part(0)+o.part(1)+ax(o))]})())(Beam,Pic,Mark),
 steps:[
  {ask:'總面積是多少？',unit:'cm²',answer:1000,d:0,hints:['翼板 40 × 10，腹板 20 × 30，相加。'],why:'400 + 600 = 1000 cm²'},
  {ask:'Σ(A·y) 是多少？',unit:'cm³',answer:23000,d:0,hints:['腹板中心在 15 cm 高。翼板中心在 30 + 5 = 35 cm 高。','600 × 15 + 400 × 35。'],why:'9,000 + 14,000 = 23,000 cm³'},
  {ask:'形心離底部多高？',unit:'cm',answer:23,d:1,hints:['Σ(A·y) ÷ ΣA。'],why:'23,000 ÷ 1000 = 23 cm'},
  {ask:'腹板對形心軸的慣性矩（I₀ + A d²）是多少？',unit:'cm⁴',answer:83400,d:0,hints:['I₀ = 20 × 30³ ÷ 12 = 45,000。','d = 23 − 15 = 8 cm，A d² = 600 × 64。'],why:'45,000 + 38,400 = 83,400 cm⁴',traps:[{v:45000,say:'這只有 I₀，還要加上 A d²。'}]},
  {ask:'翼板對形心軸的慣性矩是多少？',unit:'cm⁴',answer:40*1000/12+400*144,d:0,hints:['I₀ = 40 × 10³ ÷ 12 = 3,333。','d = 35 − 23 = 12 cm，A d² = 400 × 144。'],why:'3,333 + 57,600 = 60,933 cm⁴。翼板自己的 I₀ 很小，幾乎全靠 A d²。'},
  {ask:'整個斷面的 I 是多少？',unit:'cm⁴',answer:83400+40*1000/12+57600,d:0,hints:['兩塊相加。'],why:'83,400 + 60,933 = 144,333 cm⁴'}]},
practice:[
 {name:'矩形斷面',make(r){const b=r.step(20,50,5),h=r.step(30,90,5),I=b*h**3/12,S=b*h*h/6;return{
  data:{rs:rect(b,h)},prompt:`矩形斷面寬 <b>${b} cm</b>、高 <b>${h} cm</b>，繞水平形心軸彎曲。求 I 和 S。`,fig:figure(rect(b,h),'矩形斷面'),
  fields:[{label:'慣性矩 I',unit:'cm⁴',answer:I,d:0,traps:[{v:h*b**3/12,say:'b 和 h 對調了。三次方的是跟彎曲方向平行的高度。'},{v:b*h**3/3,say:'bh³/3 是對底邊的慣性矩。對形心軸要除以 12。'}]},{label:'斷面模數 S',unit:'cm³',answer:S,d:0,traps:[{v:I/h,say:'c 是形心到外緣的距離，等於 h ÷ 2，不是 h。'}]}],
  solution:[`I = ${b} × ${h}³ ÷ 12 = <b>${num(I,0)} cm⁴</b>`,`c = ${h} ÷ 2 = ${num(h/2)} cm`,`S = I ÷ c = <b>${num(S,0)} cm³</b>（也等於 bh²/6）`]}}},
 {name:'工字形與箱形',make(r){const isI=r.pick([0,1]),B=r.step(30,60,5),H=r.step(50,90,10),t=r.pick([5,6,8]),w=r.pick([5,6,8,10]),b=B-(isI?w:2*w),h=H-2*t,I=(B*H**3-b*h**3)/12,S=I/(H/2),rs=isI?ibeam(B,t,w,h):box(B,H,b,h);return{
  data:{rs},prompt:isI?`工字形斷面：總高 <b>${H} cm</b>，上下翼板 <b>${B} × ${t} cm</b>，腹板厚 <b>${w} cm</b>。求 I 和 S。`:`箱形斷面：外框 <b>${B} × ${H} cm</b>，內部挖空 <b>${b} × ${h} cm</b>。求 I 和 S。`,fig:figure(rs,isI?'工字形斷面':'箱形斷面'),
  fields:[{label:'慣性矩 I',unit:'cm⁴',answer:I,d:0,traps:[{v:B*H**3/12,say:'這是整塊實心矩形的 I，還要減掉空的部分。'},{v:(B-b)*(H-h)**3/12,say:'不能先減尺寸再算。要用外框的 bh³/12 減內部的 bh³/12。'}]},{label:'斷面模數 S',unit:'cm³',answer:S,d:0,traps:[{v:B*H*H/6-b*h*h/6,say:'S 不能直接相減，因為內外的 c 不同。先算 I，再除以 c。'}]}],
  solution:['上下對稱，形心在一半高。用「外框矩形 − 空的部分」最快',`空的部分總寬 ${b} cm、高 ${h} cm`,`I = (${B} × ${H}³ − ${b} × ${h}³) ÷ 12 = <b>${num(I,0)} cm⁴</b>`,`S = I ÷ ${H/2} = <b>${num(S,0)} cm³</b>`]}}},
 {name:'T 形斷面',make(r){const bf=r.step(40,90,10),tf=r.pick([8,10,12,15]),bw=r.pick([15,20,25,30]),hw=r.step(30,60,5),rs=tee(bf,tf,bw,hw),p=props(rs),A1=bw*hw,A2=bf*tf,y2=hw+tf/2,I1=bw*hw**3/12,I2=bf*tf**3/12;return{
  data:{rs},prompt:`T 形斷面：翼板 <b>${bf} × ${tf} cm</b>，腹板 <b>${bw} × ${hw} cm</b>。求形心離<b>底部</b>的高度，以及對水平形心軸的 I。`,fig:figure(rs,'T 形斷面'),
  fields:[{label:'形心高度 ȳ',unit:'cm',answer:p.yb,d:2,traps:[{v:p.H/2,say:'斷面上下不對稱，形心不在一半高。'},{v:p.top,say:'這是從頂部量的。題目要從底部量。'}]},{label:'慣性矩 I',unit:'cm⁴',answer:p.I,d:0,traps:[{v:I1+I2,say:'漏了 A d²，也就是平行軸定理。'},{v:I1+I2+A1*(hw/2)**2+A2*y2**2,say:'d 要從斷面形心量，不是從底部量。'}]}],
  solution:[`腹板：A = ${num(A1)}，y = ${num(hw/2)}；翼板：A = ${num(A2)}，y = ${num(y2)}`,`ȳ = (${num(A1)} × ${num(hw/2)} + ${num(A2)} × ${num(y2)}) ÷ ${num(p.A)} = <b>${num(p.yb,2)} cm</b>`,`腹板：${num(I1,0)} + ${num(A1)} × ${num(p.yb-hw/2,2)}² = ${num(I1+A1*(p.yb-hw/2)**2,0)}`,`翼板：${num(I2,0)} + ${num(A2)} × ${num(y2-p.yb,2)}² = ${num(I2+A2*(y2-p.yb)**2,0)}`,`I = <b>${num(p.I,0)} cm⁴</b>`],solFig:figure(rs,'標出形心軸的 T 形斷面',{na:true})}}}
]});
}
