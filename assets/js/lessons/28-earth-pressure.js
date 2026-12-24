/* 第 28 課：側向土壓力與擋土牆 */
{
const P=Pic,{num,T,Ln,arrow}=Beam,{GW:G,level}=Soil,rad=P.rad,sb=P.sb;
const ka=f=>Math.tan(rad(45-f/2))**2,kp=f=>Math.tan(rad(45+f/2))**2;
// 牆和右側的土。o＝{H:牆高文字, q:地表載重文字, dw:水位深度比例 0～1, dt:水位深度文字, t:土的說明（最多 3 行）}
const wall=(W,o)=>{const x=W/2-62,y=o.q?58:36,h=128,w=Math.min(170,W/2+20);return P.box(x+16,y,w,h,{f:'sub',o:.14,s:'none'})+(o.dw!=null?P.box(x+16,y+h*o.dw,w,h*(1-o.dw),{f:'add',o:.2,s:'none'})+Ln(x+16,y+h*o.dw,x+16+w,y+h*o.dw,'add',1.5)+level(x+w-6,y+h*o.dw):'')+Ln(x+16,y,x+16+w,y,'ink',3)+P.box(x,y-6,16,h+6,{f:'pale',w:2.5})+Ln(x-34,y+h,x+16+w,y+h,'ink',3)+P.dim(x-14,y,x-14,y+h,o.H,{off:-1})+(o.q?P.udl(x+20,x+12+w,y-3,18)+T(x+16+w/2,y-28,o.q,{c:'sub',b:1}):'')
 +(o.dt?P.dim(x+30,y,x+30,y+h*o.dw,o.dt):'')+(o.t??[]).map((s,i)=>T(x+30+w/2,y+(o.dw!=null?h*o.dw+30:44)+i*20,s,{b:1,z:12.5})).join('')};
const figH=q=>q?200:178;
/*
 * 三塊側壓力分開畫：土粒、載重、水。d＝{H, K, g, gs, dw, q}
 */
const parts=(W,d)=>{const h2=d.H-d.dw,s1=d.K*d.g*d.dw,s2=s1+d.K*((d.gs??G)-G)*h2,sq=d.K*d.q,u=G*h2,mx=Math.max(s2,sq,u,1),y=34,h=120,k=h/d.H,list=[['土粒','sub',[[0,0],[d.dw,s1],[d.H,s2]],s2],...(d.q?[['載重','ink',[[0,sq],[d.H,sq]],sq]]:[]),...(h2>1e-9?[['水','add',[[0,0],[d.dw,0],[d.H,u]],u]]:[])];
 return P.cols(W,list.length,150*list.length).map((c,i)=>{const [n,col,ps,v]=list[i],w=c.w-52,x=c.c-w/2;return T(c.c,y-14,n,{b:1,c:col})+P.poly([[x,y],...ps.map(([z,p])=>[x+w*p/mx,y+z*k]),[x,y+h]],{f:col,o:.2,s:col})+Ln(x,y,x,y+h,'ink',3.5)+T(c.c,y+h+20,`底部 ${num(v,1)} kPa`,{b:1,c:col,z:12})+(i?T(c.x,y+h/2+6,'+',{b:1,z:20}):'')}).join('')};
// 重力式擋土牆：背面垂直，前面斜。B 底寬、a 頂寬、H 高
const gravity=(W,o)=>{const k=Math.min(130/o.H,96/o.B),x=W/2-36,y=170,b=o.B*k,a=o.a*k,h=o.H*k,xr=x+b/2;return P.box(xr,y-h,Math.min(120,W-xr-8),h,{f:'sub',o:.14,s:'none'})+Ln(xr,y-h,Math.min(xr+120,W-8),y-h,'ink',3)+P.poly([[xr-b,y],[xr-a,y-h],[xr,y-h],[xr,y]],{f:'pale',w:2.5})+Ln(xr-b-44,y,Math.min(xr+120,W-8),y,'ink',3)+arrow(xr+58,y-h/3,xr+4,y-h/3,'sub',5)+T(xr+64,y-h/3+5,o.p??'Pa',{c:'sub',b:1,a:'start'})+P.dim(xr-b,y+15,xr,y+15,o.tb??`${num(o.B)} m`)+T(xr-a/2,y-h-9,o.ta??`${num(o.a)} m`,{c:'mut',z:12})+P.dim(xr-b-30,y-h,xr-b-30,y,o.th??`${num(o.H)} m`,{off:-1})+P.dot(xr-b,y,6)+(o.g??'')+(o.extra?.(xr,y,b,a,h)??'')};
Lessons.add({
id:'28-earth-pressure',no:28,unit:'土壤力學',title:'側向土壓力與擋土牆',goal:'算出土、水、載重推牆的力，並檢查擋土牆會不會倒、會不會滑。',mins:70,
see:`
<h3>牆往哪動，決定土壓力多大</h3>
[[move]]
<dl class="parts">
<dt><b class="a">主動</b></dt><dd>牆被土<b>推出去</b>，土鬆開，壓力最小。擋土牆用這個</dd>
<dt>靜止</dt><dd>牆完全不動，例如地下室外牆</dd>
<dt><b class="s">被動</b></dt><dd>牆往土裡<b>擠</b>，土反抗，壓力最大</dd></dl>
<h3>側壓力 = 係數 K × 上面的壓力</h3>
[[k]]
<div class="f"><b class="a">K<sub>a</sub></b> = tan²(45° − φ/2)<br>K<sub>0</sub> = 1 − sin φ<br><b class="s">K<sub>p</sub></b> = tan²(45° + φ/2)</div>
<p>K<sub>a</sub> 和 K<sub>p</sub> 互為倒數。這就是第 27 課那條公式，只是把 σ₃ 和 σ₁ 換成水平和垂直。</p>
<h3>越深越大，合力在底下三分之一</h3>
[[tri]]
<div class="f">P<sub>a</sub> = ½ × K<sub>a</sub> × γ × <b>H²</b></div>
<p>就是三角形面積。單位是「每公尺牆長多少 kN」。</p>
<h3>土、載重、水，分開算再相加</h3>
[[split]]
<dl class="parts">
<dt><b class="s">土粒</b></dt><dd>用<b>有效應力</b>乘 K。水位以下用浸水單位重</dd>
<dt>載重 q</dt><dd>K × q，從上到下一樣大，合力在<b>一半高</b></dd>
<dt><b class="a">水</b></dt><dd><b>不乘 K</b>，直接 9.81 × 深度</dd></dl>
<p>水的推力常常比土還大，所以擋土牆一定要做排水孔。</p>
<h3>擋土牆怎麼壞：倒、滑</h3>
[[stable]]
<div class="f">傾倒安全係數 = <b class="a">抵抗力矩</b> ÷ <b class="s">傾倒力矩</b><br>滑動安全係數 = <b class="a">底部摩擦力</b> ÷ <b class="s">水平推力</b></div>
<p>力矩都對<b>前趾</b>（牆前面的底角）取。</p>
<div class="exam"><b>規範要求（長期）：</b>傾倒要大於 <b>2.0</b>，滑動要大於 <b>1.5</b>。出處是建築物基礎構造設計規範第 7.4 節（113 年 1 月 1 日生效版）。牆前面的被動土壓力，沒有止滑榫時通常不計。</div>`,
pics:{
 move:{h:196,cap:'箭頭是土推牆的力。牆往外退，力最小；牆往土裡擠，力最大。',draw:W=>P.cols(W,3,450).map((c,i)=>{const x=c.c-14,y=40,h=92,d=[-9,0,9][i];return P.box(x+10,y,c.w/2,h,{f:'sub',o:.16,s:'none'})+(d?P.poly([[x,y],[x+10,y],[x+10,y+h],[x,y+h]],{f:'none',s:'line',w:1.5}):'')+P.poly([[x+d,y],[x+10+d,y],[x+10,y+h],[x,y+h]],{f:'pale',w:2.5})+Ln(x-26,y+h,x+10+c.w/2,y+h,'ink',3)+[.45,.8].map(s=>arrow(x+16+[14,22,38][i],y+h*s,x+13,y+h*s,['add','ink','sub'][i],[2,3.5,6][i])).join('')+(d?arrow(x+5,y-14,x+5+d*3,y-14,'mut',2.5):'')+T(c.c,y+h+24,['主動','靜止','被動'][i],{b:1,c:['add','ink','sub'][i]})+T(c.c,y+h+44,['牆往外退','牆不動','牆往土擠'][i],{c:'mut',z:12})}).join('')},
 k:{h:178,cap:'φ = 30° 的砂。同樣深度，被動是主動的 9 倍。',draw:W=>P.cols(W,3,400).map((c,i)=>{const v=[1/3,.5,3][i],h=v*36,b=134;return P.box(c.c-24,b-h,48,h,{f:['add','ink','sub'][i],o:.25,s:['add','ink','sub'][i]})+T(c.c,b-h-8,num(v,2),{b:1,z:15,c:['add','ink','sub'][i]})+T(c.c,154,[sb('K','a'),sb('K','0'),sb('K','p')][i],{b:1})+T(c.c,172,['主動','靜止','被動'][i],{c:'mut',z:12})}).join('')+Ln(W/2-190>8?W/2-190:8,134,W/2+190<W-8?W/2+190:W-8,134,'ink',2)},
 tri:{h:190,cap:'三角形的重心在底下 1/3 高，合力就作用在那裡。',draw:W=>{const x=W/2-70,y=22,h=130,w=124;return P.box(x-14,y,14,h,{f:'pale',w:2.5})+P.poly([[x,y],[x+w,y+h],[x,y+h]],{f:'sub',o:.2,s:'sub'})+[.3,.55,.8].map(s=>arrow(x+w*s,y+h*s,x+4,y+h*s,'sub',2)).join('')+arrow(x+w+34,y+h*2/3,x+w*2/3+4,y+h*2/3,'ink',5)+T(x+w+38,y+h*2/3+5,sb('P','a'),{b:1,a:'start',z:16})+P.dim(x-28,y,x-28,y+h,'H',{off:-1})+P.dim(x+w+24,y+h*2/3+12,x+w+24,y+h,'H/3')+T(x+w/2,y+h+22,`底部 = ${sb('K','a')} γ H`,{c:'sub',b:1})}},
 split:{h:186,cap:'牆高 6 m、水位在 3 m、地表載重 15 kPa、φ = 30°。三塊的形狀不一樣，合力位置也不同。',draw:W=>parts(W,{H:6,K:1/3,g:18,gs:20,dw:3,q:15})},
 stable:{h:200,cap:'左：繞著前趾翻倒。右：整面牆往外滑。牆的自重是兩種情況的主要抵抗。',draw:W=>P.cols(W,2,430).map((c,i)=>{const x=c.c-24,y=130,body=P.poly([[x-10,y],[x+14,y-88],[x+34,y-88],[x+34,y]],{f:'pale',w:2.5});return P.box(x+34,y-88,c.w/2-20,88,{f:'sub',o:.14,s:'none'})+Ln(c.x+8,y,c.x+c.w-8,y,'ink',3)+(i?body:`<g transform="rotate(-9 ${x-10} ${y})">${body}</g>`)+(i?arrow(x+76,y-30,x+38,y-30,'sub',5)+arrow(x-22,y+12,x+26,y+12,'add',4)+T(x+34,y+17,'摩擦',{c:'add',b:1,a:'start',z:12}):arrow(x+76,y-30,x+38,y-30,'sub',5)+P.dot(x-10,y,6)+T(x-12,y+20,'前趾',{b:1,z:12})+arrow(x+14,y-62,x+14,y-18,'add',4))+T(c.c,174,i?'滑動':'傾倒',{b:1})+T(c.c,194,i?'要大於 1.5':'要大於 2.0',{c:'mut',z:12})}).join('')}},
demo:{h:186,aria:'改變摩擦角和水位，看三塊側壓力',ctl:[{id:'d',label:'水位深度',unit:'m',min:0,max:6,step:.5,v:3},{id:'f',label:'摩擦角 φ',unit:'度',min:20,max:40,step:1,v:30}],
 draw:(v,W)=>parts(W,{H:6,K:ka(v.f),g:18,gs:20,dw:v.d,q:15}),
 read:v=>{const K=ka(v.f),h=6-v.d,s=K*(9*v.d**2+18*v.d*h+(20-G)*h*h/2),w=G*h*h/2;return `<span>土粒推力 = <b class="s">${num(s,1)}</b> kN/m</span><span>水推力 = <b class="a">${num(w,1)}</b> kN/m</span><span>總推力 = <b>${num(s+w+K*90,1)}</b> kN/m</span><span>K<sub>a</sub> = ${num(K,3)}、牆高 6 m、q = 15 kPa</span>`}},
think:[
 {q:'地下室外牆被樓板撐住，完全不會動。該用哪個係數？',opts:['主動','靜止','被動'],a:1,why:'要牆移動，土才會鬆開變成主動。撐住不動就要用比較大的靜止土壓力。'},
 {q:'排水孔塞住，水位從牆底升到牆頂。總推力會怎樣？',opts:['變小，因為土變輕','大幅增加','不變'],a:1,why:'土粒的部分變小一點，但多了一整塊水壓，而且水不乘 K。把滑桿拉到 0 看看。'}],
guide:{prompt:'擋土牆高 <b>5 m</b>，乾砂 φ = <b>30°</b>、γ = <b>18 kN/m³</b>，地表均布載重 <b>10 kPa</b>。求主動土壓力（每公尺牆長）。',
 fig:{h:200,aria:'擋土牆與背填砂土',draw:W=>wall(W,{H:'5 m',q:'10 kPa',t:['φ = 30°','γ = 18']})},doneFig:{h:186,aria:'側壓力分布',draw:W=>parts(W,{H:5,K:1/3,g:18,dw:5,q:10})},
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  // 牆和兩塊側壓力：三角形＝土、長方形＝載重
  const pr=(cap,on)=>M.fig(184,cap,W=>{const x=W/2-74,y=22,h=130,w=66,x2=x+w+56,s=on==='s',l=on==='q',b=on==='m',c=(k,d='mut')=>k?'sub':d;return P.box(x-14,y-4,14,h+4,{w:2})+P.poly([[x,y],[x+w,y+h],[x,y+h]],{f:c(s,b?'add':'mut'),o:s?.4:.14,s:c(s,b?'add':'mut')})+P.box(x2,y,24,h,{f:c(l,b?'add':'mut'),o:l?.4:.14,s:c(l,b?'add':'mut')})+Ln(x-34,y+h,x2+40,y+h,'ink',2.5)+P.dim(x-24,y,x-24,y+h,'5 m',{off:-1})+T(x+w*.36,y+h*.78,'土',{b:1})+T(x2+12,y+h*.3,'載重',{b:1,z:12})
    +(on==='p'?Ln(x,y+h,x+w,y+h,'sub',6)+T(x+w/2,y+h+20,'底部 ?',{c:'sub',b:1}):'')+(s?arrow(x+w+26,y+h*2/3,x+w*.72,y+h*2/3,'sub',4.5):'')+(l?arrow(x2+62,y+h/2,x2+26,y+h/2,'sub',4.5):'')
    +(b?P.dot(x-14,y+h,7,'sub')+arrow(x+w+26,y+h*2/3,x+w*.72,y+h*2/3,'add',4)+arrow(x2+62,y+h/2,x2+26,y+h/2,'add',4)+P.dim(x+w+12,y+h*2/3+3,x+w+12,y+h,'1.67',{c:'add'})+P.dim(x2+48,y+h/2+3,x2+48,y+h,'2.5',{c:'add'}):'')});
  return [M.fig(150,'K<sub>a</sub> 是*往旁邊推的力*占 ~往下的重量~ 的比例。牆往外讓一點時，推力最小。',W=>{const x=W/2-60;return P.box(x,20,14,110,{w:2})+P.box(x+14,26,150,104,{f:'mut',o:.1,s:'none'})+Ln(x+14,26,x+164,26,'ink',2.5)+Ln(x-20,130,x+164,130,'ink',2.5)+arrow(x-6,48,x-36,48,'mut',3)+T(x-22,38,'牆外移',{c:'mut',z:12})+P.box(x+76,68,30,30,{w:2})+arrow(x+91,32,x+91,65,'add',5)+T(x+100,48,'往下 1',{c:'add',b:1,a:'start'})+arrow(x+73,83,x+36,83,'sub',4)+T(x+46,104,'旁邊 ?',{c:'sub',b:1})}),
   pr('越深、土越重，推力越大。*牆底部*的側壓力是多少？','p'),pr('土的壓力是*三角形*，合力就是它的面積。','s'),pr('地面載重的壓力從上到下都一樣，是*長方形*，合力也是面積。','q'),pr('兩個 ~合力~ 都想把牆推倒。以*牆底*為轉軸，力 × 高度再相加。','m')]})())(Beam,Pic,Mark),
 steps:[
  {ask:'K<sub>a</sub> 是多少？',unit:'',answer:.333,d:3,hints:['tan²(45° − 15°) = tan² 30°。'],why:'0.577² = 0.333'},
  {ask:'牆底部，土造成的側壓力是多少？',unit:'kPa',answer:30,d:1,hints:['0.333 × 18 × 5。'],why:'30 kPa'},
  {ask:'土的合力是多少？',unit:'kN/m',answer:75,d:1,hints:['三角形面積：½ × 30 × 5。'],why:'75 kN/m，作用在離底 5/3 = 1.67 m'},
  {ask:'載重造成的合力是多少？',unit:'kN/m',answer:50/3,d:1,hints:['長方形面積：0.333 × 10 × 5。'],why:'16.7 kN/m，作用在離底 2.5 m'},
  {ask:'兩個力對牆底的力矩合計是多少？',unit:'kN·m/m',answer:500/3,d:1,hints:['75 × 1.667 + 16.7 × 2.5。'],why:'125 + 41.7 = 166.7 kN·m/m'}]},
practice:[
 {name:'主動與被動',make(r){const H=r.step(3,8,.5),f=r.step(24,38,1),g=r.step(16,19,.5),K=ka(f),Pa=K*g*H*H/2,Pp=kp(f)*g*H*H/2;return{
  data:{H,f,g},prompt:`牆高 <b>${num(H)} m</b>，乾砂 φ = <b>${f}°</b>、γ = <b>${num(g)} kN/m³</b>，地表水平。求主動合力、被動合力，以及主動合力對牆底的力矩。`,fig:{h:178,aria:'擋土牆與背填砂土',draw:W=>wall(W,{H:`${num(H)} m`,t:[`φ = ${f}°`,`γ = ${num(g)}`]})},
  fields:[{label:'主動合力 P<sub>a</sub>',unit:'kN/m',answer:Pa,d:1,traps:[{v:Pa*2,say:'三角形面積要乘 ½。'},{v:Pp,say:'這是被動。主動是 45° 減 φ/2。'}]},{label:'被動合力 P<sub>p</sub>',unit:'kN/m',answer:Pp,d:0,traps:[{v:Pa,say:'這是主動。被動是 45° 加 φ/2。'}]},{label:'主動力矩',unit:'kN·m/m',answer:Pa*H/3,d:1,traps:[{v:Pa*H/2,say:'三角形的合力在底下 1/3，不是一半。'}]}],
  solution:[`K<sub>a</sub> = tan²(45° − ${f/2}°) = ${num(K,3)}，K<sub>p</sub> = 1 ÷ K<sub>a</sub> = ${num(kp(f),3)}`,`P<sub>a</sub> = ½ × ${num(K,3)} × ${num(g)} × ${num(H)}² = <b>${num(Pa,1)} kN/m</b>`,`P<sub>p</sub> = ½ × ${num(kp(f),3)} × ${num(g)} × ${num(H)}² = <b>${num(Pp,0)} kN/m</b>`,`力矩 = ${num(Pa,1)} × ${num(H)} ÷ 3 = <b>${num(Pa*H/3,1)} kN·m/m</b>`]}}},
 {name:'有地下水',make(r){const H=r.int(4,8),dw=r.int(1,H-2),f=r.step(26,36,1),g=r.step(16.5,18.5,.5),gs=r.step(19,21,.5),q=r.pick([0,10,20]),K=ka(f),h=H-dw,s=K*(g*dw*dw/2+g*dw*h+(gs-G)*h*h/2+q*H),w=G*h*h/2;return{
  data:{H,dw,f,g,gs,q},prompt:`牆高 <b>${H} m</b>，水位在地表下 <b>${dw} m</b>（牆前沒有水）。φ = <b>${f}°</b>，水上 γ = <b>${num(g)}</b>、水下 γ<sub>sat</sub> = <b>${num(gs)} kN/m³</b>${q?`，地表載重 <b>${q} kPa</b>`:''}。求主動狀態下土粒${q?'加載重':''}的推力、水的推力、總推力。`,fig:{h:figH(q),aria:'擋土牆、背填土與地下水位',draw:W=>wall(W,{H:`${H} m`,q:q?`${q} kPa`:'',dw:dw/H,dt:`${dw} m`,t:[`φ = ${f}°`]})},
  fields:[{label:`土粒${q?'加載重':''}的推力`,unit:'kN/m',answer:s,d:1,traps:[{v:K*(g*dw*dw/2+g*dw*h+gs*h*h/2+q*H),say:'水位以下要用浸水單位重（飽和 − 9.81）。'}]},{label:'水的推力',unit:'kN/m',answer:w,d:1,traps:[{v:w*K,say:'水壓不乘 K，各方向一樣大。'}]},{label:'總推力',unit:'kN/m',answer:s+w,d:1}],
  solution:[`K<sub>a</sub> = ${num(K,3)}`,`水位處側壓力 = ${num(K,3)} × ${num(g)} × ${dw} = ${num(K*g*dw,1)} kPa`,`底部 = ${num(K*g*dw,1)} + ${num(K,3)} × ${num(gs-G)} × ${h} = ${num(K*(g*dw+(gs-G)*h),1)} kPa`,`土粒 = ½ × ${num(K*g*dw,1)} × ${dw} + ½ × (${num(K*g*dw,1)} + ${num(K*(g*dw+(gs-G)*h),1)}) × ${h} = ${num(s-K*q*H,1)}`,...(q?[`載重 = ${num(K,3)} × ${q} × ${H} = ${num(K*q*H,1)}，合計 <b>${num(s,1)} kN/m</b>`]:[]),`水 = ½ × 9.81 × ${h}² = <b>${num(w,1)} kN/m</b>`,`總推力 = <b>${num(s+w,1)} kN/m</b>`],solFig:{h:186,aria:'側壓力分布',draw:W=>parts(W,{H,K,g,gs,dw,q})}}}},
 {name:'重力式擋土牆',make(r){const H=r.step(3,6,.5),a=r.step(.4,1,.2),B=Math.round((H*r.step(.4,.65,.05))*10)/10,f=r.step(28,36,1),g=r.step(16.5,18.5,.5),mu=r.step(.45,.65,.05),gc=23.5,K=ka(f),Pa=K*g*H*H/2,W1=a*H*gc,W2=(B-a)*H/2*gc,Mr=W1*(B-a/2)+W2*(B-a)*2/3,Mo=Pa*H/3,Fo=Mr/Mo,Fs=mu*(W1+W2)/Pa;return{
  data:{H,a,B,f,g,mu,gc},prompt:`混凝土重力式擋土牆，單位重 <b>23.5 kN/m³</b>，牆背垂直。背填乾砂 φ = <b>${f}°</b>、γ = <b>${num(g)} kN/m³</b>，底部摩擦係數 <b>${num(mu)}</b>。求牆重、傾倒和滑動安全係數（不計牆背摩擦與牆前被動土壓力）。`,fig:{h:206,aria:'重力式擋土牆',draw:W=>gravity(W,{H,B,a})},
  fields:[{label:'牆重',unit:'kN/m',answer:W1+W2,d:1,traps:[{v:B*H*gc,say:'牆不是長方形，斜的那塊是三角形。'}]},{label:'傾倒安全係數',unit:'',answer:Fo,d:2,traps:[{v:(W1*a/2+W2*(a+(B-a)/3))/Mo,say:'力臂要從前趾量，不是從牆背量。'},{v:1/Fo,say:'分子分母反了。抵抗的 ÷ 推倒的。'}].filter(q=>Math.abs(q.v-Fo)>.03*Fo)},{label:'滑動安全係數',unit:'',answer:Fs,d:2,traps:[{v:(W1+W2)/Pa,say:'還要乘摩擦係數。'}]}],
  solution:[`P<sub>a</sub> = ½ × ${num(K,3)} × ${num(g)} × ${num(H)}² = ${num(Pa,1)} kN/m`,`長方形 ${num(a)} × ${num(H)} × 23.5 = ${num(W1,1)}，力臂 ${num(B)} − ${num(a/2)} = ${num(B-a/2)} m`,`三角形 ½ × ${num(B-a)} × ${num(H)} × 23.5 = ${num(W2,1)}，力臂 ⅔ × ${num(B-a)} = ${num((B-a)*2/3)} m`,`牆重 = <b>${num(W1+W2,1)} kN/m</b>`,`傾倒 = ${num(Mr,1)} ÷ (${num(Pa,1)} × ${num(H/3)}) = <b>${num(Fo)}</b>${Fo<2?'，不到 2.0':'，大於 2.0'}`,`滑動 = ${num(mu)} × ${num(W1+W2,1)} ÷ ${num(Pa,1)} = <b>${num(Fs)}</b>${Fs<1.5?'，不到 1.5':'，大於 1.5'}`]}}}
]});
}
