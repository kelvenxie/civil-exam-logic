/* 第 8 課：斷面性質 */
{
const {num,T,Ln}=Beam,{props,rect,tee,ibeam,box,draw,figure}=Section;
Lessons.add({
id:'08-section-properties',no:8,unit:'材料力學',title:'斷面性質',goal:'找得到任何組合斷面的形心，並算出慣性矩 I 和斷面模數 S。',mins:60,
see:`
<h3>形心＝面積的平均高度</h3>
<div class="f">ȳ = <b class="a">Σ</b>(A·y) ÷ <b class="a">Σ</b>A</div>
<p>把斷面拆成幾個矩形，每塊的面積乘上它中心的高度，加起來再除以總面積。跟第 3 課找合力位置是同一招。</p>
<h3>慣性矩 I＝抵抗彎曲的能力</h3>
<div class="f">矩形：I = b h³ ÷ 12</div>
<p>高度是<b>三次方</b>。同樣一塊木板，立著放比平放硬得多，就是因為 h 變大了。</p>
<h3>平行軸定理：離形心越遠，貢獻越大</h3>
<div class="f">I = <b class="a">Σ</b>( I₀ + A d² )</div>
<dl class="parts">
<dt>I₀</dt><dd>每一塊對自己中心的 bh³/12</dd>
<dt>d</dt><dd>這一塊的中心<b class="s">減</b>整個斷面形心的距離</dd></dl>
<p>工字梁把材料放在上下兩端，就是為了讓 d 變大。</p>
<h3>斷面模數 S</h3>
<div class="f">S = I ÷ c</div>
<p>c 是形心到最外緣的距離。矩形的 S = bh² ÷ 6。</p>
<div class="exam"><b>最常見的失分：</b>d 要從<b>整個斷面的形心</b>量，不是從底部量。上下對稱的斷面，形心直接在一半高，不用算。</div>`,
demo:{h:250,aria:'T 形斷面與形心位置',ctl:[{id:'bf',label:'翼板寬',unit:'cm',min:20,max:60,step:5,v:40},{id:'hw',label:'腹板高',unit:'cm',min:20,max:60,step:5,v:30}],
 draw:(v,W)=>draw(tee(v.bf,10,20,v.hw),{cx:W/2+10,top:28,h:188,w:Math.min(W-130,260),na:true}).g,
 read:v=>{const p=props(tee(v.bf,10,20,v.hw));return `<span>形心離底部 ȳ = <b class="s">${num(p.yb,1)}</b> cm</span><span>I = <b class="a">${num(p.I,0)}</b> cm⁴</span>`}},
think:[
 {q:'矩形梁的高度變 2 倍，I 變成幾倍？',opts:['2 倍','4 倍','8 倍'],a:2,why:'I 跟 h 的三次方成正比，2³ = 8。'},
 {q:'T 形斷面的翼板加寬，形心會往哪裡移？',opts:['往上','往下','不動'],a:0,why:'上面的面積變多，平均高度就被往上拉。拖動滑桿看橘色虛線。'}],
guide:{prompt:'T 形斷面：翼板 <b>40 × 10 cm</b>，腹板 <b>20 × 30 cm</b>。求形心和慣性矩，高度從底部往上量。',
 fig:figure(tee(40,10,20,30),'T 形斷面'),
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
