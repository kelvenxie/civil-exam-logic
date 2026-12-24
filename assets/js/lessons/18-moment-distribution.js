/* 第 18 課：彎矩分配法 */
{
const P=Pic,{num,T,Ln,arrow,scale,figure,diagrams,indet,FIG_H,DIA_H}=Beam;
const load=(b,aria)=>({h:FIG_H,aria,draw:W=>figure(W,b)});
const full=(b,xs,ms,aria)=>({h:FIG_H+DIA_H,aria,draw:W=>figure(W,b)+`<g transform="translate(0 ${FIG_H})">${diagrams(W,indet(b,xs,ms))}</g>`});
// 分配表：rows＝[[列名, AB, BA, BC, CB]…]，n＝顯示前幾列
const table=(W,y,rows,n)=>{
 const w=Math.min(W-12,460),x=(W-w)/2,lw=52,cw=(w-lw)/4,h=25;let g='';
 [['桿端','AB','BA','BC','CB'],...rows].forEach((r,i)=>{const on=i<=n,last=i===rows.length,yy=y+i*h;
  if(i===n&&i)g+=P.box(x,yy,w,h,{f:'add',o:.14,s:'none'});
  g+=Ln(x,yy+h,x+w,yy+h,last?'ink':'line',last||i===rows.length-1?2:1)+r.map((c,j)=>T(j?x+lw+cw*(j-.5):x+4,yy+17,on||!j?(typeof c==='number'?num(c,1):c):'',{a:j?'middle':'start',b:!i||last,z:j?13:12,c:!i||!j?'mut':last?'add':'ink'})).join('')});
 return g};
const run=(w,L2)=>{const F=w*3,k1=4/6,k2=4/L2,d1=k1/(k1+k2),d2=1-d1,a=-F*d1,b=-F*d2;return{d1,rows:[['分配係數','',num(d1,2),num(d2,2),''],['固端彎矩',-F,F,0,0],['分配','',a,b,''],['傳遞 ½',a/2,'','',b/2],['合計',-F+a/2,F+a,b,b/2]]}};
Lessons.add({
id:'18-moment-distribution',no:18,unit:'結構學',title:'彎矩分配法',goal:'不用解聯立方程式，列一張表就求出連續梁的桿端彎矩。',mins:70,
see:`
<h3>跟上一課同一件事，換成「鎖住再放開」</h3>
[[lock]]
<p>先假裝每個節點都鎖死，算固端彎矩。放開節點時，兩側不平衡的彎矩會讓它轉，直到抵銷為止。這個過程可以用一張表完成。</p>
<h3>分配：越硬的桿分得越多</h3>
[[share]]
<div class="f">分配係數 = K ÷ <b class="a">Σ</b>K</div>
<p>K 是桿的勁度。同一個節點的分配係數加起來一定是 1。不平衡彎矩要先<b class="s">變號</b>，再乘分配係數。</p>
<h3>勁度 K：看遠端是固定還是鉸接</h3>
[[kfar]]
<dl class="parts">
<dt>遠端固定</dt><dd>K = 4EI ÷ L</dd>
<dt>遠端鉸接</dt><dd>K = 3EI ÷ L，而且不用傳遞過去</dd></dl>
<p>遠端鉸接時，固端彎矩也要換成「一端固定、一端鉸接」的版本：均布 wL² ÷ 8，中央集中力 3PL ÷ 16。</p>
<h3>傳遞：轉近端，遠端固定的牆收到一半</h3>
[[carry]]
<p>分配完，把每個分配值的 <b>½</b> 寫到同一根桿的另一端。如果另一端也是會轉的節點，就再分配一次，反覆做到數字很小為止。</p>
<div class="exam"><b>怎麼檢查：</b>每個中間節點，左右兩個桿端彎矩合計要是 0；鉸接端的彎矩也要是 0。不符合就是漏了傳遞或變號。</div>`,
pics:{
 lock:{h:196,cap:'鎖住時，左邊的 +36 沒人抵銷。一放開，節點就轉，左右各分擔一部分，直到合計為 0。',draw:W=>P.cols(W,2,440).map((c,i)=>{const x=c.c,y=74;return T(x,18,i?'放開':'鎖住',{b:1})+Ln(x-c.w/2+10,y,x-15,y,'line',9)+Ln(x+15,y,x+c.w/2-10,y,'line',9)+P.ring(x,y,14,{f:i?'pale':'mut',s:'ink'})+(i?P.turn(x,y,26,40,140,'sub',4):P.box(x-7,y-5,14,11,{f:'bg',s:'bg',w:0})+P.path(`M${x-4} ${y-5}v-4a4 4 0 0 1 8 0v4`,{s:'bg',w:2}))+T(x-38,y+36,i?'+24':'+36',{c:'add',b:1,z:15})+T(x+38,y+36,i?'−24':'0',{c:'add',b:1,z:15})+T(x,146,i?'合計 0，抵銷了':'合計 +36',{b:1,c:i?'add':'sub'})+T(x,166,i?'節點停住':'不平衡',{c:'mut',z:12})}).join('')},
 share:{h:170,cap:'右桿比較短，勁度是左桿的 2 倍，所以不平衡彎矩它拿走 2/3，左桿拿 1/3。',draw:W=>{const w=Math.min(W-60,300),x=(W-w)/2,b=x+w*2/3,y=46;return Ln(x,y,b,y,'add',5)+Ln(b,y,x+w,y,'sub',11)+P.wall(x,y,36)+P.wall(x+w,y,36,1)+P.dot(b,y,9)+T((x+b)/2,y-14,'長 6 m，K = 1',{c:'add',b:1,z:12})+T(b-2,y+28,'B',{b:1})+T((b+x+w)/2+2,y-18,'3 m，K = 2',{c:'sub',b:1,z:12})
   +P.box(x,102,w/3,30,{f:'add',o:.3,s:'add'})+P.box(x+w/3,102,w*2/3,30,{f:'sub',o:.3,s:'sub'})+T(x+w/6,122,'1/3',{c:'add',b:1})+T(x+w*2/3,122,'2/3',{c:'sub',b:1})+T(W/2,156,'不平衡彎矩這樣分',{b:1,z:12})}},
 kfar:{h:176,cap:'要把近端轉同樣的角度：遠端咬死的比較費力（4），遠端能跟著轉的比較省力（3）。',draw:W=>P.cols(W,2,430).map((c,i)=>{const w=c.w-52,x=c.c-w/2,y=62,f=p=>{const u=(p-x)/w;return y+.5*w*(i?(u-1.5*u*u+.5*u**3):(u-2*u*u+u**3))};return Ln(x,y,x+w,y,'line',2,'5 4')+P.curve(f,x,x+w,'add',5)+P.turn(x,y,24,150,40,'sub',3.5)+P.roller(x,y+4)+(i?P.roller(x+w,y+4):P.wall(x+w,y,40,1))+T(c.c,118,i?'遠端鉸接':'遠端固定',{b:1})+T(c.c,142,i?'K = 3EI ÷ L':'K = 4EI ÷ L',{c:'sub',b:1,z:15})+T(c.c,164,i?'不用傳遞':'傳遞 ½',{c:'mut',z:12})}).join('')},
 carry:{h:142,cap:'近端分配到 −12，遠端的牆就收到一半 −6，方向相同。',draw:W=>{const w=Math.min(W-110,240),x=(W-w)/2,y=70,f=p=>{const u=1-(p-x)/w;return y+.38*w*(u-2*u*u+u**3)};return Ln(x,y,x+w,y,'line',2,'5 4')+P.curve(f,x,x+w,'add',5)+P.wall(x,y,42)+P.roller(x+w,y+4)+T(x+w,y+44,'近端 −12',{c:'sub',b:1})+T(x,y+44,'遠端 −6',{c:'add',b:1})+P.path(`M${x+w-8} 40Q${(2*x+w)/2} 2 ${x+16} 34`,{s:'mut',w:2,dash:'5 4'})+arrow(x+24,30,x+10,40,'mut',2)+T(x+w/2,16,'× ½',{b:1})+P.turn(x+w,y,26,30,140,'sub',3.5)}}},
demo:{h:FIG_H+160,aria:'彎矩分配表，一步一步填入',ctl:[{id:'n',label:'做到第幾步（1 係數、2 鎖住、3 分配、4 傳遞、5 合計）',unit:'',min:1,max:5,step:1,v:2},{id:'w',label:'左跨均布載重 w',unit:'kN/m',min:4,max:24,step:4,v:12},{id:'L',label:'右跨長度',unit:'m',min:3,max:9,step:1,v:3}],
 draw:(v,W)=>figure(W,{L:6+v.L,fix:true,fixR:true,sup:[6],udl:[{w:v.w,a:0,b:6}]})+table(W,FIG_H+4,run(v.w,v.L).rows,v.n),
 read:v=>{const q=run(v.w,v.L);return `<span>${['先算誰比較硬：左桿分到 '+num(q.d1,2),'節點鎖住：B 點不平衡 '+num(v.w*3,1)+' kN·m','放開：變號，照係數分給左右','把分配值的一半寫到另一端','<b class="a">直欄加總，B 點左右剛好抵銷</b>'][v.n-1]}</span>`}},
think:[
 {q:'節點 B 的不平衡彎矩是 +30，左桿分配係數 0.4，左桿分到多少？',opts:['+12','−12','−18'],a:1,why:'要先變號再分配：−30 × 0.4 = −12。目的是抵銷，所以方向一定相反。'},
 {q:'右桿的遠端從固定改成鉸接，節點 B 的彎矩會有更多分給哪一邊？',opts:['左桿','右桿','不變'],a:0,why:'右桿的 K 從 4EI/L 降到 3EI/L，變軟了，左桿就分到比較多。'}],
guide:{prompt:'A 固定、B 滾支、C 滾支，EI 為常數。AB = <b>4 m</b> 受 <b>18 kN/m</b>，BC = <b>6 m</b>，跨中受 <b>8 kN</b>。求桿端彎矩，<b>順時針為正</b>。',
 fig:load({L:10,fix:true,sup:[4,10],udl:[{w:18,a:0,b:4}],pts:[{P:8,x:7}]},'兩跨連續梁，A 固定、C 滾支'),doneFig:full({L:10,fix:true,sup:[4,10],udl:[{w:18,a:0,b:4}],pts:[{P:8,x:7}]},[0,4,10],[-29,-14,0],'完成的剪力圖與彎矩圖'),
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const b={L:10,fix:true,sup:[4,10],low:true,udl:[{w:18,a:0,b:4}],pts:[{P:8,x:7}]},no={...b,udl:[],pts:[]},mo=({X,y},v,s=1)=>P.turn(X(v),y,28,s>0?-55:235,s>0?55:125,'sub',4),seg=({X,y},p,q,c)=>P.box(X(p),y-6,X(q)-X(p),12,{f:c,o:.5,s:c});
  return [M.beam(112,no,'B 點的不平衡彎矩要分給左右兩根桿。*左邊 BA 桿*分到幾成？越短越硬，分越多。',q=>seg(q,0,4,'sub')+seg(q,4,10,'add')+T(q.X(2),q.y-14,'BA 4 m',{c:'sub',b:1})+T(q.X(7),q.y-14,'BC 6 m',{c:'add',b:1})),
   M.beam(116,b,'先把 B 鎖住，*左右兩邊的固端彎矩加起來*不是 0，差多少？',q=>mo(q,3.9,-1)+mo(q,4.1)),
   M.beam(116,no,'把 B 放開，不平衡的量*反號*後，照剛才的比例分給 *BA 桿*。',q=>seg(q,0,4,'sub')+mo(q,3.9,-1)),
   M.beam(116,b,'*BA 桿靠近 B 的那一端*：固端彎矩 ＋ 分配到的量。',q=>mo(q,3.9,-1)+T(q.X(1.8),q.y+38,P.sb('M','BA')+' ?',{c:'sub',b:1})),
   M.beam(116,b,'*最左端 A*：固端彎矩 ＋ 從 ~B 端~ 傳過來的一半。',q=>P.turn(q.X(3.9),q.y,28,235,125,'add',3)+mo(q,.1)+T(q.X(1.6),q.y+38,P.sb('M','AB')+' ?',{c:'sub',b:1}))]})())(Beam,Pic,Mark),
 steps:[
  {ask:'BA 桿的分配係數是多少？',unit:'',answer:2/3,d:3,hints:['K_BA = 4EI/4 = 1 EI。C 是滾支，K_BC = 3EI/6 = 0.5 EI。','1 ÷ (1 + 0.5)。'],why:'1 ÷ 1.5 = 0.667，BC 桿就是 0.333',traps:[{v:.6,say:'C 端是滾支，BC 桿的 K 要用 3EI/L。'}]},
  {ask:'節點 B 的不平衡彎矩是多少？',unit:'kN·m',answer:15,d:1,hints:['AB 右端：+18 × 4² ÷ 12 = +24。','BC 左端（遠端鉸接）：−3 × 8 × 6 ÷ 16 = −9。'],why:'24 − 9 = +15',traps:[{v:18,say:'BC 桿遠端是鉸接，固端彎矩要用 3PL/16，不是 PL/8。'}]},
  {ask:'BA 桿分配到多少？（注意正負）',unit:'kN·m',answer:-10,d:1,hints:['先變號，再乘分配係數。'],why:'−15 × 0.667 = −10（BC 桿分到 −5）'},
  {ask:'M<sub>BA</sub> 合計是多少？',unit:'kN·m',answer:14,d:1,hints:['固端彎矩 + 分配值。'],why:'24 − 10 = +14。檢查：BC 桿 −9 − 5 = −14，抵銷。'},
  {ask:'M<sub>AB</sub> 合計是多少？',unit:'kN·m',answer:-29,d:1,hints:['A 端固端彎矩是 −24。','再加上傳遞過來的一半：−10 × ½。'],why:'−24 − 5 = −29'}]},
practice:[
 {name:'分配係數與傳遞',make(r){const L1=r.int(3,8),L2=r.int(3,8),k=r.pick([1,1.5,2]),pin=r.pick([0,1]),M0=r.step(20,120,10),K1=4/L1,K2=(pin?3:4)*k/L2,d=K1/(K1+K2),M=M0*d/2,b={L:L1+L2,fix:true,...(pin?{sup:[L1,L1+L2]}:{fixR:true,sup:[L1]})};return{
  data:{beam:b,k,M0},prompt:`A 端固定、C 端${pin?'滾支':'固定'}。${k===1?'兩桿的 E、I 都相同。':`BC 桿的 I 是 AB 桿的 <b>${k} 倍</b>，E 相同。`}節點 B 受外加力矩 <b>${M0} kN·m</b>（順時針）。求 BA 桿的分配係數，以及 A 端的彎矩 M<sub>AB</sub>（順時針為正）。`,
  fig:{h:FIG_H,aria:'節點 B 受外加力矩的兩跨梁',draw:W=>{const x=scale(W,b.L)(L1);return figure(W,b)+P.turn(x,94,38,150,40,'sub',4)+T(x,42,`${M0} kN·m`,{c:'sub',b:1})}},
  fields:[{label:'BA 桿分配係數',unit:'',answer:d,d:3,traps:[...(pin?[{v:K1/(K1+4*k/L2),say:'C 端是滾支，BC 桿的 K 要用 3EI/L。'}]:[]),...(k>1?[{v:K1/(K1+K2/k),say:`BC 桿的 I 是 ${k} 倍，K 也要乘 ${k}。`}]:[]),{v:1-d,say:'這是 BC 桿的分配係數。'}]},{label:'M<sub>AB</sub>',unit:'kN·m',answer:M,d:2,traps:[{v:M0*d,say:'這是 B 端分到的，傳到 A 端只剩一半。'},{v:-M,say:'外加力矩直接照原方向分配，不用變號。要變號的是固端彎矩的不平衡量。'}]}],
  solution:[`K<sub>BA</sub> = 4/${L1} = ${num(K1,3)}；K<sub>BC</sub> = ${pin?3:4}${k===1?'':` × ${k}`}/${L2} = ${num(K2,3)}（單位 EI）`,`分配係數 = ${num(K1,3)} ÷ ${num(K1+K2,3)} = <b>${num(d,3)}</b>`,`BA 桿分到 ${M0} × ${num(d,3)} = ${num(M0*d)} kN·m`,`傳到 A 端 × ½ = <b>${num(M)} kN·m</b>`]}}},
 {name:'兩跨連續梁',make(r){let L1,L2,w,p,F1,F2,K1,K2,d,u,a,MBA,MAB;do{L1=r.int(4,8);L2=r.int(4,8);w=r.step(6,30,2);p=r.step(10,80,10);F1=w*L1*L1/12;F2=-3*p*L2/16;K1=4/L1;K2=3/L2;d=K1/(K1+K2);u=F1+F2;a=-u*d;MBA=F1+a;MAB=-F1+a/2}while(Math.abs(MAB)<.2*F1||Math.abs(u)<2);   // 避開兩個大數相減只剩一點點的題目
  const b={L:L1+L2,fix:true,sup:[L1,L1+L2],udl:[{w,a:0,b:L1}],pts:[{P:p,x:L1+L2/2}]};return{
  data:{beam:b},prompt:'A 固定，B、C 滾支，EI 為常數，集中力在 BC 跨中央。用彎矩分配法求解，<b>順時針為正</b>。',fig:load(b,'兩跨連續梁，A 固定、C 滾支'),
  fields:[{label:'M<sub>BA</sub>',unit:'kN·m',answer:MBA,d:2,traps:[{v:F1-(F1-p*L2/8)*d,say:'C 是滾支，BC 桿的固端彎矩要用 3PL/16。'},{v:F1-u*K1/(K1+4/L2),say:'C 是滾支，BC 桿的 K 要用 3EI/L。'},{v:F1+u*d,say:'分配前要先變號。'}]},{label:'M<sub>AB</sub>',unit:'kN·m',answer:MAB,d:2,traps:[{v:-F1,say:'還要加上從 B 端傳過來的一半。'},{v:-F1+a,say:'傳遞時只傳一半。'}]}],
  solution:[`K：BA = 4/${L1} = ${num(K1,3)}，BC = 3/${L2} = ${num(K2,3)}；係數 BA = ${num(d,3)}，BC = ${num(1-d,3)}`,`固端彎矩：AB = −${num(F1)}，BA = +${num(F1)}，BC = −3 × ${p} × ${L2} ÷ 16 = ${num(F2)}`,`B 不平衡 = ${num(u)}，變號分配：BA 得 ${num(a)}，BC 得 ${num(-u*(1-d))}`,`M<sub>BA</sub> = <b>${num(MBA)} kN·m</b>（M<sub>BC</sub> = ${num(-MBA)}，抵銷）`,`M<sub>AB</sub> = −${num(F1)} 加上傳遞 ${num(a/2)} = <b>${num(MAB)} kN·m</b>`],solFig:full(b,[0,L1,L1+L2],[MAB,-MBA,0],'剪力圖與彎矩圖')}}},
 {name:'對稱三跨連續梁',make(r){const L1=r.int(4,7),L2=r.int(L1,9),w=r.step(6,30,2),F1=w*L1*L1/8,F2=w*L2*L2/12,K1=3/L1,K2=2/L2,d=K1/(K1+K2),M=F1-(F1-F2)*d,mid=w*L2*L2/8-M,L=2*L1+L2,b={L,sup:[0,L1,L1+L2,L],udl:[{w,a:0,b:L}]};return{
  data:{beam:b},prompt:'三跨連續梁左右對稱，EI 為常數。求桿端彎矩 M<sub>BA</sub>（順時針為正），以及中間跨正中央的彎矩（下側受拉為正）。',fig:load(b,'對稱三跨連續梁受均布載重'),
  fields:[{label:'M<sub>BA</sub>',unit:'kN·m',answer:M,d:2,traps:[{v:F1-(F1-F2)*K1/(K1+4/L2),say:'只分配一次就停了。C 點也會傳回來，要反覆做到收斂；或利用對稱，BC 桿的 K 改用 2EI/L。'},{v:F1,say:'這只是固端彎矩，還要分配。'}]},{label:'中間跨中央彎矩',unit:'kN·m',answer:mid,d:2,traps:[{v:w*L2*L2/8,say:'這是簡支梁的值，要扣掉兩端的負彎矩。'}]}],
  solution:['左右對稱，B 和 C 轉的角度相同、方向相反，所以 BC 桿的 K 可以直接用 2EI/L，不用來回傳遞',`K：BA = 3/${L1} = ${num(K1,3)}，BC = 2/${L2} = ${num(K2,3)}；BA 係數 = ${num(d,3)}`,`固端彎矩：BA = +${w} × ${L1}² ÷ 8 = ${num(F1)}；BC = −${w} × ${L2}² ÷ 12 = −${num(F2)}`,`M<sub>BA</sub> = ${num(F1)} − (${num(F1)} − ${num(F2)}) × ${num(d,3)} = <b>${num(M)} kN·m</b>`,`中央 = ${w} × ${L2}² ÷ 8 − ${num(M)} = <b>${num(mid)} kN·m</b>`],solFig:full(b,[0,L1,L1+L2,L],[0,-M,-M,0],'剪力圖與彎矩圖')}}}
]});
}
