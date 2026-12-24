/* 第 23 課：有效應力與浮力 */
{
const P=Pic,{num,T,Ln,arrow}=Beam,{GW:G,level,column,stress}=Soil;
const fig=(ls,o,aria)=>({h:226,aria,draw:W=>column(W,ls,o)});
const three=(ps,dw,aria)=>({h:190,aria,draw:W=>stress(W,ps,{dw})});
// 示範：10 m 砂土，水上 γ = 18、水下 20；dw＝水位深度，負值代表水面高出地面
const prof=dw=>{const d=Math.max(0,dw),top=Math.max(0,-dw)*G,ps=[[0,top,top]];if(d>0)ps.push([d,18*d,0]);if(d<10)ps.push([10,top+18*d+20*(10-d),G*(10-dw)]);return ps};
// 地下室：B 寬、D 深、dw 水位深、q 建物平均重
const base=(W,{D,dw,q,up})=>{const w=Math.min(W-150,190),x=(W-w)/2-12,top=74,k=Math.min(11,112/D),b=top+D*k,yw=top+dw*k;return P.box(8,top,x-8,b-top+30,{f:'sub',o:.12,s:'none'})+P.box(x+w,top,W-x-w-8,b-top+30,{f:'sub',o:.12,s:'none'})+P.box(x,b,w,30,{f:'sub',o:.12,s:'none'})+P.box(8,yw,x-8,b+30-yw,{f:'add',o:.16,s:'none'})+P.box(x+w,yw,W-x-w-8,b+30-yw,{f:'add',o:.16,s:'none'})+P.box(x,b,w,30,{f:'add',o:.16,s:'none'})
 +P.box(x,38,w,b-38,{f:'pale',w:3})+Ln(8,top,x,top,'ink',3)+Ln(x+w,top,W-8,top,'ink',3)+level(x+w+24,yw)+T(x+w/2,62,`建物 ${num(q)} kPa`,{b:1})+arrow(x+w/2,72,x+w/2,Math.max(96,top+(b-top)*.6),'ink',4)
 +[.12,.31,.5,.69,.88].map(s=>arrow(x+w*s,b+44,x+w*s,b+4,'add',3.5)).join('')+T(x+w/2,b+62,up,{c:'add',b:1})+P.dim(x-14,top,x-14,b,`${num(D,1)} m`,{off:-1})+P.dim(x+w+42,top,x+w+42,yw,`${num(dw,1)} m`)};
Lessons.add({
id:'23-effective-stress',no:23,unit:'土壤力學',title:'有效應力與浮力',goal:'算出地下任一深度的總應力、水壓、有效應力，並檢查地下室會不會浮起來。',mins:65,
see:`
<h3>土粒之間真正頂住的力，才是有效應力</h3>
[[grain]]
<p>上面的重量，由<b class="a">水</b>和<b class="s">土粒</b>一起扛。水扛的叫水壓 u，土粒之間互相頂住的叫<b>有效應力 σ′</b>。土會不會沉陷、會不會滑動，都看有效應力。</p>
<div class="f">σ = <b class="s">σ′</b> + <b class="a">u</b>　→　σ′ = σ − u</div>
<h3>三步驟，由上往下加</h3>
[[steps]]
<ol><li><b>總應力 σ</b>：每一層「單位重 × 厚度」加起來。水位以上用濕單位重，水位以下用飽和單位重。</li><li><b class="a">水壓 u</b>：從水面往下算的深度 × 9.81。</li><li><b class="s">有效應力 σ′</b>：相減。</li></ol>
<h3>水位下降，有效應力變大，地面就沉</h3>
[[drop]]
<p>抽地下水會讓水位下降。水不再幫忙扛，重量轉給土粒，土就被壓密，這是地層下陷的原因。</p>
<p>反過來，<b>水面已經高過地面</b>時，水再深也不影響有效應力：σ 和 u 增加一樣多，相減抵銷。</p>
<h3>地表加載重</h3>
[[load]]
<p>很大一片的均布載重 q，會讓下面每個深度的總應力都多 q。時間夠久、水壓散掉之後，有效應力也多 q。</p>
<h3>地下室為什麼會浮起來</h3>
[[uplift]]
<p>地下室底版泡在水裡，水壓往上推。建物太輕就會浮起來。</p>
<div class="f">抗浮安全係數 = 往下的力 ÷ <b class="a">上浮力</b></div>
<p>往下的力是建物重量，需要時再加上牆面和土的摩擦力。</p>
<div class="exam"><b>考試怎麼問：</b>114 年大地工程第二題，就是給地下室深度和地下水位，畫底版的水壓分布，再算不計和計入壁面摩擦的抗浮安全係數。該題用公噸，水的單位重取 1 tf/m³。</div>`,
pics:{
 grain:{h:196,cap:'左：土粒像一堆球，中間的縫都是水。右：上面壓下來的 100，水扛 40，土粒接觸的地方扛 60。',draw:W=>P.cols(W,2,440).map((c,i)=>{const x=c.c-54,y=52,w=108,h=92;if(!i){let g=P.box(x,y,w,h,{f:'add',o:.28,s:'add',w:1.5});for(let r=0;r<3;r++)for(let q=0;q<(r%2?3:4);q++)g+=P.ring(x+13.5+q*27+(r%2?13.5:0),y+h-14-r*24,13.2,{f:'sub',o:.45,s:'ink',w:1.8});return g+T(c.c,40,'水填滿縫隙',{c:'add',b:1,z:12})+T(c.c,168,'放大看土',{b:1})}
   return arrow(c.c,20,c.c,56,'ink',5)+T(c.c+12,36,'σ = 100',{b:1,a:'start'})+P.box(x,60,w,12,{f:'ink',o:.85})+P.box(x+4,72,40,72,{f:'add',o:.35,s:'add'})+P.box(x+56,72,48,72,{f:'sub',o:.35,s:'sub'})+T(x+24,104,'水',{b:1,c:'add'})+T(x+24,124,'40',{b:1,c:'add',z:16})+T(x+80,104,'土粒',{b:1,c:'sub'})+T(x+80,124,'60',{b:1,c:'sub',z:16})+P.ground(c.c,144,w+8)+T(c.c,176,'一起扛',{b:1})}).join('')},
 steps:{h:200,cap:'10 m 砂土、水位在 4 m。總應力減掉水壓，剩下的就是有效應力。虛線是水位。',draw:W=>stress(W,prof(4),{dw:4})+T(W/2,194,'數字是最底部的值（kPa）',{c:'mut',z:12})},
 drop:{h:204,cap:'總重量幾乎沒變，但水扛的變少，土粒扛的變多，土就被壓扁了。',draw:W=>P.cols(W,2,430).map((c,i)=>{const w=96,x=c.c-w/2,top=i?48:40,b=130,yw=i?108:58;return P.box(x,top,w,b-top,{f:'sub',o:.16})+P.box(x,yw,w,b-yw,{f:'add',o:.3,s:'none'})+level(x+w-14,yw)+Ln(x,yw,x+w,yw,'add',2)+(i?Ln(x-8,40,x+w+8,40,'mut',1.5,'5 4')+arrow(x+18,24,x+18,46,'sub',3)+T(x+28,32,'地面下沉',{c:'sub',b:1,a:'start',z:12}):'')+T(c.c,154,i?'水位低':'水位高',{b:1})+T(c.c,174,i?'水扛得少':'水扛得多',{c:'add',b:1,z:12})+T(c.c,193,i?'σ′ 變大':'σ′ 較小',{c:'sub',b:1,z:12})}).join('')},
 load:{h:164,cap:'大面積加載 20，下面每個深度都多 20，跟深度無關。',draw:W=>{const w=Math.min(W-60,260),x=(W-w)/2,y=52;return P.udl(x+4,x+w-4,y-4,20)+T(W/2,20,'q = 20',{c:'sub',b:1})+P.box(x,y,w,96,{f:'sub',o:.12})+[22,50,78].map(d=>Ln(x,y+d,x+w,y+d,'line',1.5,'5 4')+T(W/2,y+d-3,'多 20',{c:'sub',b:1,z:12})+arrow(x+30,y+d-16,x+30,y+d,'sub',2.5)+arrow(x+w-30,y+d-16,x+w-30,y+d,'sub',2.5)).join('')}},
 uplift:{h:262,cap:'水壓從水位開始算，底版越深、水位越高，往上推的力越大。',draw:W=>base(W,{D:9,dw:2,q:90,up:'上浮力 = 水壓 × 底面積'})}},
demo:{h:196,aria:'移動地下水位，看總應力、水壓和有效應力怎麼變',ctl:[{id:'d',label:'水位深度（負值＝水面高出地面）',unit:'m',min:-4,max:10,step:1,v:3}],
 draw:(v,W)=>stress(W,prof(v.d),{dw:v.d}),
 read:v=>{const p=prof(v.d).at(-1);return `<span>10 m 深的有效應力 = <b class="s">${num(p[1]-p[2],1)}</b> kPa</span><span>${v.d<=0?'水面在地面或更高：有效應力不變':'水位越低，有效應力越大'}</span><span>水上 γ = 18、水下 γ = 20 kN/m³</span>`}},
think:[
 {q:'湖底的土，湖水從 5 m 變成 50 m 深，土的有效應力會怎樣？',opts:['變大很多','變小','不變'],a:2,why:'總應力和水壓增加得一樣多，相減就抵銷。把滑桿往負值拖看看。'},
 {q:'地下室施工到一半，還沒蓋上部結構就停止抽水，最怕什麼？',opts:['地下室浮起來','地下室下沉','沒有影響'],a:0,why:'水位回升，上浮力變大，但建物還很輕，壓不住。所以要等重量夠了才能停止抽水。'}],
guide:{prompt:'上層砂土 <b>3 m</b>，γ = <b>17 kN/m³</b>；下層黏土 <b>4 m</b>，γ<sub>sat</sub> = <b>19 kN/m³</b>。地下水位在地面下 <b>3 m</b>。求黏土層底部 A 點的應力。',
 fig:fig([{h:3,name:'砂土',g:17},{h:4,name:'黏土',g:19}],{dw:3,z:7},'兩層土與地下水位'),doneFig:three([[0,0,0],[3,51,0],[7,127,4*G]],3,'完成的應力分布圖'),
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const ls=[{h:3,name:'砂土',g:17},{h:4,name:'黏土',g:19}],c=(cap,o,over=()=>'',top=20)=>M.fig(top+148,cap,W=>{const w=Math.min(W-150,230),x=(W-w)/2+6,k=136/7;return column(W,ls,{dw:3,top,H:136,...o})+over({x,w,Y:z=>top+z*k})}),st=(q,a,b,cl)=>P.box(q.x+q.w-22,q.Y(a),16,q.Y(b)-q.Y(a),{f:cl,o:.4,s:cl});
  return [c('總應力＝*頭上所有東西的重量*。站在砂土底部，頭上只有砂土。',{z:3,name:' '},q=>st(q,0,3,'sub')),c('往下走到 A 點，頭上變成*砂土＋黏土*。',{z:7},q=>st(q,0,7,'sub')),
   c('水壓只看 A 點*在水位下多深*，跟土無關。',{z:7},q=>st(q,3,7,'sub')),
   M.fig(150,'A 點的 ~總應力~ 由兩邊一起撐：水撐一部分，剩下的才是*土粒互相壓住的力*。',W=>{const x=W/2-64,r=[[0,0],[40,2],[82,0],[20,34],[62,35],[104,34],[2,68],[42,69],[84,68]];return P.box(x-18,26,150,98,{f:'add',o:.18,s:'add'})+r.map(([a,b])=>P.ring(x+a+6,44+b,19.6,{f:'pale',s:'ink',w:1.8})).join('')+[[16,61],[36,62],[57,62.5],[78,61.5],[99,61],[17,95],[37,95.5],[58,96],[79,95.5],[100,95]].map(([a,b])=>P.dot(x+a,b,4,'sub')).join('')+T(x+57,18,'總應力 127',{c:'add',b:1})+T(x+57,143,'127 − 39.2 = ?',{c:'sub',b:1})}),
   c('地面多壓 *20 kPa*。很久以後水都排走了，增加的全部由土粒承擔。',{z:7,q:20},()=>'',58)]})())(Beam,Pic,Mark),
 steps:[
  {ask:'砂土底部的總應力是多少？',unit:'kPa',answer:51,d:1,hints:['單位重 × 厚度。'],why:'17 × 3 = 51 kPa'},
  {ask:'A 點的總應力是多少？',unit:'kPa',answer:127,d:1,hints:['再加上黏土那一層。'],why:'51 + 19 × 4 = 127 kPa'},
  {ask:'A 點的水壓是多少？',unit:'kPa',answer:39.2,d:1,hints:['從水面往下算，只有 4 m。'],why:'9.81 × 4 = 39.2 kPa',traps:[{v:68.7,say:'要從水面開始算，不是從地面。'}]},
  {ask:'A 點的有效應力是多少？',unit:'kPa',answer:87.8,d:1,hints:['σ − u。'],why:'127 − 39.2 = 87.8 kPa'},
  {ask:'地表大面積填土，增加 20 kPa，很久以後 A 點的有效應力是多少？',unit:'kPa',answer:107.8,d:1,hints:['水壓散掉後回到原來的值，增加的全部由土粒扛。'],why:'87.8 + 20 = 107.8 kPa'}]},
practice:[
 {name:'兩層土的應力',make(r){const h1=r.int(2,6),h2=r.int(2,6),g1=r.step(16,18.5,.5),g2=r.step(18.5,21,.5),q=r.pick([0,0,10,20,30]),S=q+g1*h1+g2*h2,u=G*h2;return{
  data:{ls:[{h:h1,g:g1},{h:h2,g:g2}],dw:h1,q},prompt:`地下水位在兩層土的交界。${q?`地表有大面積均布載重 <b>${q} kPa</b>（時間很久，水壓已散掉）。`:''}求 A 點的總應力、水壓、有效應力。單位重是 kN/m³，水取 9.81。`,fig:fig([{h:h1,name:'砂土',g:g1},{h:h2,name:'黏土',g:g2}],{dw:h1,q,z:h1+h2},'兩層土與地下水位'),
  fields:[{label:'總應力 σ',unit:'kPa',answer:S,d:1,traps:q?[{v:S-q,say:'還要加上地表的載重。'}]:[]},{label:'水壓 u',unit:'kPa',answer:u,d:1,traps:[{v:G*(h1+h2),say:'水壓要從水面往下算，不是從地面。'}]},{label:'有效應力 σ′',unit:'kPa',answer:S-u,d:1}],
  solution:[`σ = ${q?`${q} + `:''}${num(g1)} × ${h1} + ${num(g2)} × ${h2} = <b>${num(S,1)} kPa</b>`,`u = 9.81 × ${h2} = <b>${num(u,1)} kPa</b>`,`σ′ = ${num(S,1)} − ${num(u,1)} = <b>${num(S-u,1)} kPa</b>`],solFig:three([[0,q,0],[h1,q+g1*h1,0],[h1+h2,S,u]],h1,'總應力、水壓、有效應力分布圖')}}},
 {name:'水位下降',make(r){const H=r.int(8,14),d1=r.int(1,3),d2=d1+r.int(2,4),g=r.step(16.5,18.5,.5),gs=r.step(19,21,.5),z=r.int(d2+1,H),e=d=>g*d+(gs-G)*(z-d),A=e(d1),B=e(d2);return{
  data:{g,gs,d1,d2,z},prompt:`砂土層，水位以上 γ = <b>${num(g)}</b>、水位以下 γ<sub>sat</sub> = <b>${num(gs)} kN/m³</b>。抽水使水位從地面下 <b>${d1} m</b> 降到 <b>${d2} m</b>。求深度 <b>${z} m</b> 的 A 點，抽水前、後的有效應力。`,fig:fig([{h:d1,name:'水上',g},{h:z-d1,name:'水下',g:gs}],{dw:d1,z},'抽水前的土層'),
  fields:[{label:'抽水前 σ′',unit:'kPa',answer:A,d:1,traps:[{v:g*d1+gs*(z-d1),say:'這是總應力，還要扣掉水壓。'}]},{label:'抽水後 σ′',unit:'kPa',answer:B,d:1,traps:[{v:g*d2+gs*(z-d2),say:'這是總應力，還要扣掉水壓。'},{v:A+G*(d2-d1),say:'水位降過的那一段，單位重也要改用水上的 γ。'}].filter(t=>Math.abs(t.v-B)>.02*B)}],
  solution:[`前：σ = ${num(g)} × ${d1} + ${num(gs)} × ${z-d1} = ${num(g*d1+gs*(z-d1),1)}，u = 9.81 × ${z-d1} = ${num(G*(z-d1),1)}`,`σ′ = <b>${num(A,1)} kPa</b>`,`後：σ = ${num(g)} × ${d2} + ${num(gs)} × ${z-d2} = ${num(g*d2+gs*(z-d2),1)}，u = 9.81 × ${z-d2} = ${num(G*(z-d2),1)}`,`σ′ = <b>${num(B,1)} kPa</b>，增加 ${num(B-A,1)} kPa，土會被壓密`],solFig:fig([{h:d2,name:'水上',g},{h:z-d2,name:'水下',g:gs}],{dw:d2,z},'抽水後的土層')}}},
 {name:'地下室抗浮',make(r){const D=r.step(6,14,1),dw=r.step(1,3,.5),a=r.step(20,50,5),b=r.step(15,30,5),q=r.step(60,180,10),u=G*(D-dw),U=u*a*b,Fs=q/u;return{
  data:{D,dw,a,b,q},prompt:`地下室底面 <b>${a} × ${b} m</b>，深 <b>${D} m</b>，水位在地面下 <b>${num(dw,1)} m</b>。建物重量平均 <b>${q} kPa</b>，不計牆面摩擦。求底版的水壓、總上浮力、抗浮安全係數。`,fig:{h:262,aria:'地下室與地下水位',draw:W=>base(W,{D,dw,q,up:'水壓往上推'})},
  fields:[{label:'底版水壓',unit:'kPa',answer:u,d:1,traps:[{v:G*D,say:'水壓要從水面往下算，不是從地面。'}]},{label:'總上浮力',unit:'kN',answer:U,d:0},{label:'抗浮安全係數',unit:'',answer:Fs,d:2,traps:[{v:u/q,say:'分子分母反了。往下的力 ÷ 往上的力。'}].filter(t=>Math.abs(t.v-Fs)>.05*Fs)}],
  solution:[`底版在水面下 ${D} − ${num(dw,1)} = ${num(D-dw,1)} m`,`水壓 = 9.81 × ${num(D-dw,1)} = <b>${num(u,1)} kPa</b>`,`總上浮力 = ${num(u,1)} × ${a} × ${b} = <b>${num(U,0)} kN</b>`,`安全係數 = ${q} ÷ ${num(u,1)} = <b>${num(Fs)}</b>（${Fs<1?'小於 1，會浮起來':'大於 1，壓得住；實際要求值依規範'}）`]}}}
]});
}
