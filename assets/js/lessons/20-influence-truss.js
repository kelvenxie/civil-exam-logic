/* 第 20 課：桁架的影響線 */
{
const P=Pic,{num,T,Ln,arrow}=Beam,{solve,draw,through,place,H}=Truss,hyp=Math.hypot;
// 單位力依序放在下弦每個節點，得到某根桿的影響線（節點之間是直線）
const line=(t,m)=>Object.keys(t.n).filter(k=>t.n[k][1]===0).map(k=>[t.n[k][0],solve({...t,load:{[k]:1}})[m]]);
// 只標出轉折點的數值
const label=ps=>ps.map(([x,v],i)=>{const a=ps[i-1],b=ps[i+1],kink=!b||a&&Math.abs((b[1]-v)-(v-a[1]))>1e-6;return Math.abs(v)>1e-6&&kink?[x,v,num(v,3)]:[x,v]});
// 桁架下方畫影響線：一根桿一列，y0＝第一列基準線
const rows=(W,t,ms,y0,gap=86)=>{const {X}=place(W,t);return ms.map((m,i)=>{const ps=line(t,m),k=22/Math.max(...ps.map(p=>Math.abs(p[1])));return T(X(0)-8,y0+i*gap+4,m,{b:1,a:'end'})+P.graph(X,y0+i*gap,label(ps),k,i%2?'sub':'add')}).join('')};
const fig=(t,aria,o)=>({h:H,aria,draw:W=>draw(W,t,o)});
const sol=(t,ms,aria)=>({h:10+ms.length*86,aria,draw:W=>rows(W,t,ms,46)});
// 講解插圖用的小桁架：寬度固定在 360 以內並往上移，去掉上方空白
const mini=(W,f)=>{const w=Math.min(W,360);return `<g transform="translate(${(W-w)/2} -76)">${f(w)}</g>`};
const EX=through(6,6,8,{right:4}),NAMES=['CD','IJ','DI','CI','FL'],simple=through(6,6,8);
const N='ABCDEFGHIJKL',at=(t,x)=>{const a=t.n.B[0],i=Math.floor(x/a),f=x/a-i;return f?{[N[i]]:1-f,[N[i+1]]:f}:{[N[i]]:1}};
const key=m=>EX.m.includes(m)?m:m[1]+m[0];
Lessons.add({
id:'20-influence-truss',no:20,unit:'結構學',title:'影響線：桁架',goal:'畫出桁架任一根桿的影響線，看懂 114 年結構分析第四題。',mins:70,
see:`
<h3>力走在下弦，節點之間是直線</h3>
[[share]]
<p>橋面把力傳給左右兩個節點，離誰近誰就分得多。所以只要算出<b>力在每個節點</b>時的桿力，中間用直線連起來就好。拉為正、壓為負。</p>
<h3>弦桿：彎矩影響線 ÷ 桁架高</h3>
[[chord]]
<p>用斷面法切開，對<b>另外兩根桿的交點</b>取力矩。桿力就是那一點的彎矩除以高度 h，影響線是同一個三角形縮小 h 倍。</p>
<div class="f">下弦 = <b class="s">+</b> M ÷ h　　上弦 = <b class="a">−</b> M ÷ h</div>
<h3>斜桿：節間剪力 ÷ sin θ</h3>
[[diag]]
<p>力在切開的節間<b>左邊</b>和<b>右邊</b>，剪力正負相反，所以影響線在這個節間會穿過 0。</p>
<div class="f">斜桿 = <b class="s">±</b> V ÷ sin θ</div>
<p>正負看斜桿的方向：由<b>左上往右下</b>斜，正剪力時受拉；由左下往右上斜，正剪力時受壓。</p>
<h3>直桿：看它的端點</h3>
[[vert]]
<h3>有外伸段，直線照樣延長</h3>
[[over]]
<div class="exam"><b>考試怎麼問：</b>114 年結構分析第四題，就是上面這座桁架：A 是鉸支、E 是滾支，E 右邊外伸兩格，要畫 CI、CD、DI、IJ、FL 五根桿的影響線。下一頁「跟著做」就是這一題。</div>`,
pics:{
 share:{h:172,cap:'力在 C、D 中間偏 C 的地方：C 分到 0.7、D 分到 0.3。所以節點之間的影響線一定是直線。',draw:W=>{const w=Math.min(W-90,240),x=(W-w)/2,y=70,s=x+w*.3;return P.box(x-14,y-20,w+28,8)+arrow(s,14,s,y-22,'sub',4)+T(s+9,28,'1',{c:'sub',b:1,a:'start',z:16})+Ln(x-30,y+6,x+w+30,y+6,'ink',4)+[0,1].map(i=>P.dot(x+i*w,y+6,7)+arrow(x+i*w,y+14,x+i*w,y+(i?34:48),'add',i?2.5:4)+T(x+i*w+(i?12:-12),y+26,'CD'[i],{b:1,a:i?'start':'end'})+T(x+i*w,y+(i?54:68),i?'0.3':'0.7',{c:'add',b:1,z:16})).join('')+P.dim(x,y+80,s,y+80,'0.3 格')+P.dim(s,y+80,x+w,y+80,'0.7 格')}},
 chord:{h:208,cap:'要求下弦 CD，另外兩根交在 I，就看 I 正下方 C 的彎矩。力走到 C 時最大。',draw:V=>mini(V,W=>{const {X,Y}=place(W,simple);return draw(W,simple,{cut:15,hi:['CD'],dims:false})+P.ring(X(12),Y(8)-7,17,{s:'add',w:3})+Ln(X(12),Y(0)+22,X(12),232,'add',1.5,'4 4')+T(X(0)-8,268,'CD',{b:1,a:'end'})+P.graph(X,264,label(line(simple,'CD')),26,'sub')})},
 diag:{h:224,cap:'要求斜桿 ID。力在 C 或更左邊時，它受壓；力在 D 或更右邊時，它受拉。',draw:V=>mini(V,W=>{const {X}=place(W,simple);return draw(W,simple,{cut:15,hi:['ID'],dims:false})+T(X(0)-8,250,'ID',{b:1,a:'end'})+P.graph(X,246,label(line(simple,'ID')),44,'sub')+T(X(5),278,'壓',{c:'add',b:1})+T(X(26),266,'拉',{c:'sub',b:1})})},
 vert:{h:200,cap:'左：F 是下弦節點，上下方向只有直桿 FL，所以力走到 F 時它全部吊住，其他時候是 0。右：I 是上弦節點，上下方向只有直桿和斜桿，兩個要互相抵銷。',draw:W=>P.cols(W,2,440).map((c,i)=>{const x=c.c,y=i?62:104;return i?Ln(x-52,y,x+52,y,'ink',4)+Ln(x,y,x,y+70,'add',5)+Ln(x,y,x+48,y+64,'sub',5)+P.dot(x,y,8)+T(x,y-14,'I',{b:1})+T(x-9,y+50,'直桿',{c:'add',b:1,a:'end',z:12})+T(x+44,y+38,'斜桿',{c:'sub',b:1,a:'start',z:12})+T(x,168,'直桿 =',{b:1,z:12})+T(x,186,'−（斜桿 × sin θ）',{b:1,z:12})
   :Ln(x-52,y,x+52,y,'ink',4)+Ln(x,y,x,y-66,'add',5)+arrow(x,y+6,x,y+42,'sub',4)+P.dot(x,y,8)+T(x-12,y+22,'F',{b:1,a:'end'})+T(x+9,y+38,'1',{c:'sub',b:1,a:'start',z:15})+T(x+9,y-36,'直桿 FL',{c:'add',b:1,a:'start',z:12})+T(x,168,'力在 F：1（拉）',{b:1,z:12})+T(x,186,'力在別處：0',{b:1,z:12})}).join('')},
 over:{h:214,cap:'114 年第四題的桁架，下面是 CD 桿的影響線。過了支承 E，直線往下延長，力在外伸端 G 時 CD 變成受壓。',draw:V=>mini(V,W=>draw(W,EX,{hi:['CD'],dims:false})+(({X})=>T(X(0)-8,240,'CD',{b:1,a:'end'})+P.graph(X,236,label(line(EX,'CD')),30))(place(W,EX)))}},
demo:{h:H+76,aria:'單位力在外伸桁架下弦移動，下方是所選桿件的影響線',ctl:[{id:'x',label:'力走到哪裡（離 A 的距離）',unit:'m',min:0,max:36,step:3,v:12},{id:'m',label:'看哪根桿（1 CD、2 IJ、3 DI、4 CI、5 FL）',unit:'',min:1,max:5,step:1,v:1}],
 draw:(v,W)=>{const m=NAMES[v.m-1],k=key(m),{X,by}=place(W,EX),ps=line(EX,k),mx=Math.max(...ps.map(p=>Math.abs(p[1]))),val=solve({...EX,load:at(EX,v.x)})[k],y=by+92;
  return draw(W,EX,{hi:[k],dims:false})+arrow(X(v.x),by-34,X(v.x),by-4,'sub',4)+Ln(X(v.x),by+40,X(v.x),y+58,'sub',1.5,'5 4')+T(X(0)-8,y+16,m,{b:1,a:'end'})+P.graph(X,y+12,label(ps),26/mx)+P.dot(X(v.x),y+12-26*val/mx,6,'sub')},
 read:v=>{const m=NAMES[v.m-1],f=solve({...EX,load:at(EX,v.x)})[key(m)];return `<span>${m} 桿 = <b class="${f>=0?'s':'a'}">${num(f,3)}</b>${Math.abs(f)<1e-6?'（不受力）':f>0?'（拉）':'（壓）'}</span><span>每格 6 m、高 8 m，A 和 E 是支承</span>`}},
think:[
 {q:'桁架高度加倍，下弦桿影響線的最高點會怎樣？',opts:['變一半','變 2 倍','不變'],a:0,why:'弦桿 = 彎矩 ÷ 高度。高度加倍，桿力就減半。'},
 {q:'斜桿的影響線在哪裡穿過 0？',opts:['桁架正中央','被切開的那個節間裡','支承'],a:1,why:'力在節間左邊的節點時是一種正負，走到右邊的節點就反過來，中間用直線連接，所以在這個節間穿過 0。'}],
guide:{prompt:'<b>114 年結構分析第四題。</b>每格 <b>6 m</b>、高 <b>8 m</b>，A 鉸支、E 滾支，力 1 沿下弦移動。求各桿影響線在關鍵節點的高度，<b>拉為正、壓為負</b>。',
 fig:fig(EX,'114 年結構分析第四題的桁架'),doneFig:{h:440,aria:'五根桿的影響線',draw:W=>rows(W,EX,['CD','IJ','ID','CI','FL'],46)},
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const d=(cap,at,m,over)=>M.truss({...EX,load:{[at]:1}},cap,m?[key(m)]:[],over),up=(q,c,t)=>arrow(q.X(0)-18,q.Y(0)+44,q.X(0)-18,q.Y(0)+6,c,4)+T(q.X(0)-28,q.Y(0)+32,t,{c,b:1,a:'end',z:15});
  return [d('力 1 放在 D，左支承 *A 往上頂*多少？','D',null,q=>up(q,'sub','?')),d('力 1 移到 C。看下弦的 *CD 桿*。','C','CD'),d('力 1 移到 D。看上弦的 *IJ 桿*。','D','IJ'),d('力 1 在 C。看*斜桿 DI*，用垂直方向的力平衡。','C','DI'),
   d('力 1 還是在 C。看*直桿 CI*，用上弦節點 I 的平衡。','C','CI'),d('力 1 走到最右邊的外伸端 G。再看 *IJ 桿*，正負會反過來。','G','IJ'),d('力 1 在 F。*FL 桿*就在它的正上方。','F','FL')]})())(Beam,Pic,Mark),
 steps:[
  {ask:'力在 D 時，A 的反力是多少？',unit:'',answer:.25,d:3,hints:['兩支承 A、E 相距 24 m，D 離 E 6 m。'],why:'6 ÷ 24 = 0.25'},
  {ask:'力在 C 時，CD 桿是多少？（對 I 取力矩）',unit:'',answer:.75,d:3,hints:['C 的彎矩 = ab ÷ L = 12 × 12 ÷ 24。','再除以高度 8 m。'],why:'6 ÷ 8 = 0.75，受拉。最高點就在這裡'},
  {ask:'力在 D 時，IJ 桿是多少？（對 D 取力矩，注意正負）',unit:'',answer:-.5625,d:3,hints:['D 的彎矩 = 18 × 6 ÷ 24 = 4.5。','上弦受壓，填負。'],why:'−4.5 ÷ 8 = −0.5625',traps:[{v:.5625,say:'大小對了。上弦在正彎矩時受壓，要填負。'}]},
  {ask:'力在 C 時，DI 桿是多少？',unit:'',answer:-.625,d:3,hints:['切開 CD 節間。A 反力 0.5，左邊還有力 1：剪力 = 0.5 − 1。','sin θ = 8 ÷ 10 = 0.8。'],why:'−0.5 ÷ 0.8 = −0.625；力在 D 時是 0.25 ÷ 0.8 = +0.3125'},
  {ask:'力在 C 時，CI 桿是多少？',unit:'',answer:.5,d:3,hints:['看節點 I：直桿 = −（斜桿 × sin θ）。'],why:'−(−0.625 × 0.8) = +0.5'},
  {ask:'力在外伸端 G 時，IJ 桿是多少？',unit:'',answer:1.125,d:3,hints:['G 在 E 右邊 12 m，A 反力 = −12 ÷ 24 = −0.5（往下）。','D 的彎矩 = −0.5 × 18 = −9。'],why:'−(−9) ÷ 8 = +1.125，變成受拉'},
  {ask:'力在 F 時，FL 桿是多少？',unit:'',answer:1,d:2,hints:['看節點 F，上下方向只有 FL。'],why:'FL 把 1 全部吊住，是 +1；力在其他節點時都是 0'}]},
practice:[
 {name:'弦桿的影響線',make(r){const a=r.int(3,6),h=r.int(4,8),j=r.int(1,4),top=r.pick([0,1]),w=r.step(10,40,5),t=through(6,a,h),q=top?(j<3?j+1:j):(j<3?j:j+1),m=top?N[6+j]+N[7+j]:N[j]+N[j+1],s=top?-1:1,c=q*a,L=6*a,M=c*(L-c)/L,y=s*M/h,F=w*y*L/2,ctr=top?N[q]:N[6+q];return{
  data:{t,m,node:N[q],w},prompt:`力沿下弦移動。求${top?'上':'下'}弦桿 <b>${m}</b> 影響線最高（或最低）點的數值，以及下弦全長受均布載重 <b>${w} kN/m</b> 時的桿力。<b>拉為正、壓為負</b>。`,fig:fig(t,'六格桁架',{hi:[m]}),
  fields:[{label:'影響線的極值',unit:'',answer:y,d:3,traps:[{v:-y,say:'正負反了。正彎矩時，下弦受拉、上弦受壓。'},{v:s*M,say:'這是彎矩，還要除以桁架高度。'},...[q-1,q+1].filter(k=>k>0&&k<6&&k*(6-k)!==q*(6-q)).map(k=>({v:s*k*(6-k)*a/6/h,say:`力矩中心取錯了。另外兩根桿交在 ${ctr}。`}))]},{label:'均布載重時的桿力',unit:'kN',answer:F,d:1,traps:[{v:w*y*L,say:'三角形面積要乘 ½。'}]}],
  solution:[`切開 ${N[j]}${N[j+1]} 節間，另外兩根桿交在 <b>${ctr}</b>，離 A ${c} m`,`該點彎矩影響線的最高點 = ${c} × ${L-c} ÷ ${L} = ${num(M,3)} m`,`除以高度 ${h} m：<b>${num(y,3)}</b>（${top?'上弦受壓':'下弦受拉'}），力在 ${N[q]} 時發生`,`均布載重：${w} × ½ × ${L} × (${num(y,3)}) = <b>${num(F,1)} kN</b>`],solFig:sol(t,[m],`${m} 桿的影響線`)}}},
 {name:'斜桿的影響線',make(r){const a=r.int(3,6),h=r.int(4,8),j=r.int(1,4),p=r.step(20,80,10),t=through(6,a,h),l=hyp(a,h),d=j<3,m=d?N[6+j]+N[j+1]:N[j]+N[7+j],s=(d?1:-1)*l/h,Lv=-j/6,Rv=1-(j+1)/6,yl=s*Lv,yr=s*Rv,mx=Math.max(yl,yr);return{
  data:{t,m,l:N[j],r:N[j+1],p},prompt:`力沿下弦移動。求斜桿 <b>${m}</b> 的影響線在節點 <b>${N[j]}</b> 和 <b>${N[j+1]}</b> 的高度，以及一個 <b>${p} kN</b> 的力移動時的最大拉力。<b>拉為正、壓為負</b>。`,fig:fig(t,'六格桁架',{hi:[m]}),
  fields:[{label:`力在 ${N[j]}`,unit:'',answer:yl,d:3,traps:[{v:-yl,say:'正負反了。先算節間剪力的正負，再看斜桿往哪邊斜。'},{v:(d?1:-1)*Lv,say:'這是剪力，還要除以 sin θ。'}]},{label:`力在 ${N[j+1]}`,unit:'',answer:yr,d:3,traps:[{v:-yr,say:'正負反了。先算節間剪力的正負，再看斜桿往哪邊斜。'},{v:(d?1:-1)*Rv,say:'這是剪力，還要除以 sin θ。'}]},{label:'最大拉力',unit:'kN',answer:p*mx,d:1}],
  solution:[`斜桿長 = √(${a}² + ${h}²) = ${num(l,3)} m，sin θ = ${num(h/l,3)}`,`力在 ${N[j]}：A 反力 ${num(1-j/6,3)}，節間剪力 = ${num(1-j/6,3)} − 1 = ${num(Lv,3)}`,`力在 ${N[j+1]}：節間剪力 = A 反力 = ${num(Rv,3)}`,`${m} 由${d?'左上往右下斜，正剪力時受拉':'左下往右上斜，正剪力時受壓，要變號'}`,`${N[j]}：<b>${num(yl,3)}</b>；${N[j+1]}：<b>${num(yr,3)}</b>`,`最大拉力 = ${p} × ${num(mx,3)} = <b>${num(p*mx,1)} kN</b>`],solFig:sol(t,[m],`${m} 桿的影響線`)}}},
 {name:'外伸桁架（114 年題型）',make(r){const a=r.int(3,6),h=r.int(4,8),j=r.int(1,2),R=r.pick([4,5]),t=through(6,a,h,{right:R}),l=hyp(a,h),ra=-(6-R)/R,up=-ra*(j+1)*a/h,di=ra*l/h,lo=ra*j*a/h,ms=[N[6+j]+N[7+j],N[6+j]+N[j+1],N[j]+N[j+1]];return{
  data:{t,ms},prompt:`桁架支承在 A 和 ${N[R]}，右邊外伸。力 1 走到外伸端 <b>G</b> 時，求 <b>${ms.join('、')}</b> 的桿力。<b>拉為正、壓為負</b>。`,fig:fig(t,'外伸桁架',{hi:ms}),
  fields:[{label:`上弦 ${ms[0]}`,unit:'',answer:up,d:3,traps:[{v:-up,say:'力在外伸端時彎矩是負的，上弦反而受拉。'}]},{label:`斜桿 ${ms[1]}`,unit:'',answer:di,d:3,traps:[{v:-di,say:'A 的反力往下，節間剪力是負的。'},{v:ra,say:'這是剪力，還要除以 sin θ。'}]},{label:`下弦 ${ms[2]}`,unit:'',answer:lo,d:3,traps:[{v:-lo,say:'力在外伸端時彎矩是負的，下弦反而受壓。'}]}],
  solution:[`G 在 ${N[R]} 右邊 ${(6-R)*a} m，A 反力 = −${(6-R)*a} ÷ ${R*a} = ${num(ra,3)}（往下拉）`,`上弦對 ${N[j+1]} 取力矩：−(${num(ra,3)} × ${(j+1)*a}) ÷ ${h} = <b>${num(up,3)}</b>（拉）`,`斜桿：剪力 ${num(ra,3)} ÷ sin θ（${num(h/l,3)}）= <b>${num(di,3)}</b>（壓）`,`下弦對 ${N[6+j]} 取力矩：${num(ra,3)} × ${j*a} ÷ ${h} = <b>${num(lo,3)}</b>（壓）`],solFig:sol(t,ms,'三根桿的影響線')}}}
]});
}
