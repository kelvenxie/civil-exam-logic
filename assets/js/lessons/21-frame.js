/* 第 21 課：傾角變位法解剛架 */
{
const P=Pic,{num,T,Ln,arrow}=Beam,s=v=>v<0?`− ${num(-v)}`:`+ ${num(v)}`;
const FH=232;
/*
 * 畫剛架，高 232。f＝{n:{A:[x,y]}, m:['AB'], fix:{A:'b' 底 | 'l' 左牆 | 'r' 右牆}, pin:['C'], hinge:['B'],
 *                    w:{BC:12} 均布向下, P:{CD:20} 桿中央集中力向下, H:{B:30} 節點水平力向右}
 * o.M＝{AB:[A 端,B 端]} 桿端彎矩（順時針為正），畫在受拉側
 */
function frame(W,f,o={}){
 const ps=Object.values(f.n),xm=Math.max(...ps.map(p=>p[0])),ym=Math.max(...ps.map(p=>p[1])),k=Math.min((W-140)/xm,112/ym),ox=(W-xm*k)/2-4,by=166,X=x=>ox+x*k,Y=y=>by-y*k,at=n=>[X(f.n[n][0]),Y(f.n[n][1])];
 let g='',t='';
 for(const [n,d] of Object.entries(f.fix??{})){const [x,y]=at(n);g+=d==='b'?P.ground(x,y,34):P.wall(x,y,36,d==='l'?-1:1)}
 for(const n of f.pin??[]){const [x,y]=at(n);g+=P.pin(x,y+3)}
 if(o.M){
  const mx=Math.max(...Object.values(o.M).flat().map(Math.abs)),done=new Set();
  for(const [m,[a,b]] of Object.entries(o.M)){
   const p=at(m[0]),q=at(m[1]),L=Math.hypot(...f.n[m[1]].map((v,i)=>v-f.n[m[0]][i])),l=Math.hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/l,(q[1]-p[1])/l],nrm=[-u[1],u[0]];
   // 沿桿前進方向的右手側受拉為正
   const mm=z=>a*(1-z)-b*z+(f.w?.[m]??0)*L*L*z*(1-z)/2+(f.P?.[m]??0)*L*Math.min(z,1-z)/2,K=26/mx,pt=(z,e=0)=>{const v=mm(z)*K+e;return[p[0]+u[0]*l*z+nrm[0]*v,p[1]+u[1]*l*z+nrm[1]*v]};
   g+=P.poly([p,...Array.from({length:41},(_,i)=>pt(i/40)),q],{f:'add',o:.2,s:'add',w:1.8});
   const tag=(z,v,key)=>{if(Math.abs(v)<.08*mx||done.has(key))return;done.add(key);const [x,y]=pt(z,Math.sign(v)*10),side=Math.abs(nrm[0])>.5,dir=Math.sign(v)*nrm[0];t+=T(x+(side?0:z<.2?8:z>.8?-8:0),y+(side?(z<.5?-6:12):4+(Math.sign(v)*nrm[1]>0?6:-2)),num(Math.abs(v),1),{c:'add',b:1,z:12,a:side?(dir>0?'start':'end'):z<.2?'start':z>.8?'end':'middle'})};
   const two=n=>f.m.filter(e=>e.includes(n)).length===2;
   tag(0,mm(0),two(m[0])?m[0]:m+0);tag(1,mm(1),two(m[1])?m[1]:m+1);if(f.w?.[m]||f.P?.[m])tag(.5,mm(.5),m+'c');
  }
 }
 for(const m of f.m)g+=Ln(...at(m[0]),...at(m[1]),'ink',o.M?3:5);
 if(!o.M){
  for(const [m,w] of Object.entries(f.w??{})){const [x1,y]=at(m[0]),[x2]=at(m[1]);g+=P.udl(x1+3,x2-3,y-4,20);t+=T((x1+x2)/2,y-32,`${num(w)} kN/m`,{c:'sub',b:1})}
  for(const [m,q] of Object.entries(f.P??{})){const [x1,y]=at(m[0]),[x2]=at(m[1]),x=(x1+x2)/2;g+=arrow(x,y-34,x,y-4,'sub',3.5);t+=T(x+9,y-20,`${num(q)} kN`,{c:'sub',b:1,a:'start'})}
  for(const [n,q] of Object.entries(f.H??{})){const [x,y]=at(n);g+=arrow(x-42,y,x-5,y,'sub',3.5);t+=T(x-26,y-10,`${num(q)} kN`,{c:'sub',b:1})}
 }
 for(const n of f.hinge??[]){const [x,y]=at(n);g+=P.ring(x,y,6,{f:'bg'})}
 if(!o.M)for(const n in f.n){const [x,y]=at(n),low=f.n[n][1]===0,d=f.fix?.[n];t+=d==='b'?T(x-24,y-4,n,{b:1}):d?T(x+(d==='l'?-18:18),y+5,n,{b:1}):(f.pin??[]).includes(n)?T(x+16,y+14,n,{b:1}):low?T(x,y+24,n,{b:1}):T(x+(f.H?.[n]?12:-12),y-9,n,{b:1})}
 // 尺寸：下方標水平距離、右側標高度
 if(!o.M){const xs=[...new Set(ps.map(p=>p[0]))].sort((a,b)=>a-b),dy=by+38;for(let i=1;i<xs.length;i++)t+=P.dim(X(xs[i-1]),dy,X(xs[i]),dy,`${num(xs[i]-xs[i-1])} m`);if(ym)t+=P.dim(X(xm)+30,Y(ym),X(xm)+30,Y(0),`${num(ym)}`)}
 return g+t;
}
const fig=(f,aria,o)=>({h:FH,aria,draw:W=>frame(W,f,o)});
const both=(f,M,aria)=>({h:FH*2,aria,draw:W=>frame(W,f)+`<g transform="translate(0 ${FH+10})">${T(W/2,-6,'彎矩圖（kN·m，畫在受拉側）',{c:'mut',z:12})}${frame(W,f,{M})}</g>`});
const portal=(h,L,p)=>({n:{A:[0,0],B:[0,h],C:[L,h],D:[L,0]},m:['AB','BC','CD'],fix:{A:'b',D:'b'},H:{B:p}});
const exam=(a,L,h,p,q)=>({n:{A:[0,0],B:[a,0],E:[a+L,0],C:[a,h],D:[a+L,h]},m:['AB','BE','BC','CD'],fix:{A:'l',E:'r',D:'r'},hinge:['B'],P:{CD:p,BE:q}});
const GF=portal(4,6,30);
// 門形剛架側移後的形狀（t＝節點順時針轉角、d＝側移，單位都是像素比例）
const sway=(W,h,L,t,d,x0,by,k)=>{const col=x=>{let q='';for(let i=0;i<=30;i++){const z=i/30;q+=(i?'L':'M')+(x+d*(3*z*z-2*z**3)+t*h*(z**3-z*z))+' '+(by-h*k*z)}return P.path(q,{s:'add',w:4.5})};let b='';for(let i=0;i<=40;i++){const z=i/40;b+=(i?'L':'M')+(x0+d+L*k*z)+' '+(by-h*k+t*L*(z-3*z*z+2*z**3))}return col(x0)+col(x0+L*k)+P.path(b,{s:'add',w:4.5})};
Lessons.add({
id:'21-frame',no:21,unit:'結構學',title:'傾角變位法解剛架',goal:'判斷剛架會不會側移，再用節點平衡與剪力平衡求出桿端彎矩。',mins:80,
see:`
<h3>先看會不會側移</h3>
[[which]]
<p>節點能不能整個移動，決定要幾個未知數。<b>不會移動</b>：只有節點轉角 θ。<b>會移動</b>：多一個側移 Δ，也就要多一條方程式。</p>
<h3>不側移：跟連續梁一模一樣</h3>
[[noside]]
<p>柱子只是「直立的梁」，公式完全相同。順時針為正，節點 B 的彎矩加起來是 0。</p>
<div class="f">M<sub>近</sub> = (2EI ÷ L)(2θ<sub>近</sub> + θ<sub>遠</sub> − 3ψ) + 固端彎矩</div>
<h3>遠端是鉸接，用簡化版</h3>
[[pinend]]
<div class="f">M<sub>近</sub> = (3EI ÷ L)(θ<sub>近</sub> − ψ) + 固端彎矩</div>
<p>鉸接那端的彎矩一定是 0，不必算它的轉角，少一個未知數。固端彎矩也要換成一端鉸接的：中央集中力 3PL ÷ 16，均布 wL² ÷ 8。</p>
<h3>會側移：柱子跟著歪，ψ = Δ ÷ h</h3>
[[sway]]
<p>ψ 是整根桿的傾斜角，順時針為正。柱頂往右移，柱子就順時針歪，ψ 是正的。</p>
<h3>多出來的那條方程式：剪力平衡</h3>
[[shear]]
<div class="f">P + <b class="a">Σ</b>（柱頂彎矩 + 柱底彎矩）÷ h = 0</div>
<p>把柱頂全部切開，外力 P 要由柱子的剪力一起擋住。每根柱的剪力，就是上下兩端彎矩相加再除以柱高。</p>
<h3>114 年第三題怎麼下手</h3>
[[exam]]
<p>節點 B 是鉸接，下面<b>沒有支承</b>，所以 B 和 C 會一起往下掉 Δ。這就是「側移」，只是方向是上下。</p>
<dl class="parts">
<dt>未知數</dt><dd>θ<sub>C</sub> 和 Δ，共 2 個</dd>
<dt>第一條</dt><dd>節點 C 的彎矩相加 = 0</dd>
<dt>第二條</dt><dd>把 B、C 整塊切下來，上下的力相加 = 0</dd></dl>
<p>練習的第 3 種題型就是這一題。</p>
<div class="exam"><b>注意：</b>題目寫明「未依指定方法作答，整題以零分計」。一定要先列出傾角變位方程式，再代數字。</div>`,
pics:{
 which:{h:196,cap:'左：C 端頂著牆，B 沒辦法左右移，只會轉。右：上面沒東西頂著，水平力一推，整個歪過去。',draw:W=>P.cols(W,2,440).map((c,i)=>{const x=c.c-42,b=132,t=62,w=84;return P.ground(x,b,32)+(i?P.ground(x+w,b,32)+P.path(`M${x} ${b}V${t}H${x+w}V${b}`,{s:'line',w:4})+P.path(`M${x} ${b}Q${x+2} ${b-30} ${x+18} ${t}H${x+w+18}Q${x+w+2} ${b-30} ${x+w} ${b}`,{s:'add',w:4.5})+arrow(x-30,t,x-4,t,'sub',4)+P.dim(x,t-14,x+18,t-14,'Δ',{c:'sub',off:-8}):P.path(`M${x} ${b}V${t}H${x+w}`,{s:'ink',w:4.5})+P.wall(x+w,t,34,1)+P.udl(x+4,x+w-6,t-5,18)+T(x-12,t-4,'B',{b:1}))+T(c.c,166,i?'會側移':'不會側移',{b:1})+T(c.c,186,i?'未知數：θ 和 Δ':'未知數：θ',{c:i?'sub':'add',b:1,z:12})}).join('')},
 noside:{h:196,cap:'把柱子「扳平」，就是上一課的連續梁：A 固定、B 會轉、C 固定。算法和答案都一樣。',draw:W=>P.cols(W,2,440).map((c,i)=>{const y=70;if(!i){const x=c.c-38;return P.ground(x,142,32)+Ln(x,142,x,y,'add',5)+Ln(x,y,x+80,y,'sub',5)+P.wall(x+80,y,34,1)+P.udl(x+4,x+74,y-5,18)+T(x-15,136,'A',{b:1,a:'end'})+T(x-12,y-2,'B',{b:1})+T(x+78,y+34,'C',{b:1})+T(x+8,112,'柱',{c:'add',b:1,a:'start'})+T(x+36,y+20,'梁',{c:'sub',b:1})+T(c.c,180,'剛架',{b:1})}
   const x=c.c-58;return Ln(x,y,x+50,y,'add',5)+Ln(x+50,y,x+116,y,'sub',5)+P.wall(x,y,34)+P.wall(x+116,y,34,1)+P.roller(x+50,y+3)+P.udl(x+54,x+110,y-5,18)+T(x,y+38,'A',{b:1})+T(x+50,y+38,'B',{b:1})+T(x+116,y+38,'C',{b:1})+T(x+25,y-10,'柱',{c:'add',b:1})+T(c.c,142,'算法一樣',{c:'mut',z:12})+T(c.c,180,'扳平的連續梁',{b:1})}).join('')},
 pinend:{h:158,cap:'遠端鉸接會跟著轉，擋不住，所以近端比較省力：從 4 變 3。遠端彎矩固定是 0。',draw:W=>{const w=Math.min(W-120,240),x=(W-w)/2,y=70,f=p=>{const u=(p-x)/w;return y+.42*w*(u-1.5*u*u+.5*u**3)};return Ln(x,y,x+w,y,'line',2,'5 4')+P.curve(f,x,x+w,'add',5)+P.turn(x,y,30,150,40,'sub',4)+T(x+38,y-22,'θ',{c:'sub',b:1,z:16,a:'start'})+P.pin(x+w,y+5)+P.ring(x+w,y,6,{f:'bg'})+T(x+22,126,'近端 3EI/L × θ',{c:'sub',b:1,z:12})+T(x+w-6,126,'遠端 0',{b:1,z:12})}},
 sway:{h:190,cap:'柱頂往右移了 Δ，柱子整根歪了 ψ = Δ ÷ h。梁沒有歪，所以梁的 ψ 是 0。',draw:W=>{const w=150,x=(W-w)/2-14,b=156,t=56,d=34;return P.ground(x,b,34)+P.ground(x+w,b,34)+P.path(`M${x} ${b}V${t}H${x+w}V${b}`,{s:'line',w:3,dash:'6 5'})+sway(W,1,w/(b-t),4,d,x,b,b-t)+Ln(x,b,x+d,t,'sub',2)+P.arc(x,b,52,90,71,'sub',2.5)+T(x-10,b-48,'ψ',{c:'sub',b:1,z:16,a:'end'})+P.dim(x,t-14,x+d,t-14,'Δ',{c:'sub',off:-8})+arrow(x-40,t,x-6,t,'sub',4)+T(x-26,t-10,'P',{c:'sub',b:1})+P.dim(x+w+48,t,x+w+48,b,'h')}},
 shear:{h:186,cap:'從柱頂切開，看上面這塊：往右的 P，要靠兩根柱子往左的剪力抵銷。',draw:W=>{const w=150,x=(W-w)/2,y=54;return P.box(x-8,y-10,w+16,20)+arrow(x-56,y,x-12,y,'sub',4)+T(x-38,y-11,'P',{c:'sub',b:1,z:15})+[0,w].map((d,i)=>arrow(x+d+20,y+24,x+d-20,y+24,'add',4)+T(x+d,y+44,`柱剪力 ${i+1}`,{c:'add',b:1,z:12})+Ln(x+d-9,y+58,x+d-9,y+108,'line',2)+Ln(x+d+9,y+58,x+d+9,y+108,'line',2)+P.ground(x+d,y+108,34)).join('')+T(W/2,y+86,'P = 兩個相加',{b:1,z:12})}},
 exam:{h:208,cap:'B 和 C 一起往下掉（藍線）。左邊的 AB 桿順時針歪，右邊的 BE、CD 桿逆時針歪，所以 ψ 的正負不同。',draw:W=>{const k=Math.min((W-90)/12,24),x=(W-12*k)/2,b=132,t=b-4*k,B=x+4*k,E=x+12*k,d=20,f=(a,c,y0,y1)=>`M${a} ${y0}C${(a+c)/2} ${y0} ${(a+c)/2} ${y1} ${c} ${y1}`;
  return P.wall(x,b,34)+P.wall(E,b,34,1)+P.wall(E,t,34,1)+P.path(`M${x} ${b}H${E}M${B} ${b}V${t}H${E}`,{s:'line',w:3,dash:'6 5'})+P.path(`M${x} ${b}Q${x+2.6*k} ${b+3} ${B} ${b+d}`,{s:'add',w:4.5})+P.path(`M${B} ${b+d}Q${B+5*k} ${b+3} ${E} ${b}`,{s:'add',w:4.5})+P.path(f(B,E,t+d,t),{s:'add',w:4.5})+Ln(B,t+d,B,b+d,'add',4.5)+P.ring(B,b+d,6,{f:'bg'})
   +arrow(B+4*k,t-34,B+4*k,t+4,'sub',3.5)+T(B+4*k+9,t-20,'P',{c:'sub',b:1,a:'start'})+arrow(B+4*k,b-30,B+4*k,b+2,'sub',3.5)+T(B+4*k+9,b-16,'P',{c:'sub',b:1,a:'start'})+P.dim(B-16,t,B-16,t+d,'Δ',{c:'sub',off:-1})
   +T(x-16,b+5,'A',{b:1})+T(B,b+d+24,'B',{b:1})+T(B-4,t-8,'C',{b:1})+T(E+18,t+5,'D',{b:1})+T(E+18,b+5,'E',{b:1})+T(W/2,200,'B 下方沒有支承，會往下掉',{c:'add',b:1,z:12})}}},
demo:{h:270,aria:'門形剛架受水平力，調整節點轉角與側移直到兩個平衡都成立',ctl:[{id:'d',label:'柱子傾斜多少（EI × ψ）',unit:'kN·m²',min:0,max:48,step:4,v:16},{id:'t',label:'節點轉多少（EI × θ）',unit:'kN·m²',min:0,max:48,step:4,v:0}],
 draw:(v,W)=>{const k=22,L=6,h=4,x=(W-L*k)/2-20,by=190,t=by-h*k,joint=2*v.t-1.5*v.d,shear=(6*v.d-3*v.t)/4;return P.ground(x,by,36)+P.ground(x+L*k,by,36)+P.path(`M${x} ${by}V${t}H${x+L*k}V${by}`,{s:'line',w:3,dash:'6 5'})+sway(W,h,L,v.t*.45,v.d*.9,x,by,k)+arrow(x-48,t,x-8,t,'sub',4)+T(x-32,t-11,'30 kN',{c:'sub',b:1})+T(x-14,t+20,'B',{b:1})
  +T(W/2,234,`節點 B 合計 ${num(joint,1)}`,{b:1,c:Math.abs(joint)<.01?'add':'sub'})+T(W/2,256,`柱剪力合計 ${num(shear,1)}`,{b:1,c:Math.abs(shear-30)<.01?'add':'sub'})},
 read:v=>{const a=Math.abs(2*v.t-1.5*v.d)<.01,b=Math.abs((6*v.d-3*v.t)/4-30)<.01;return `<span>節點 B 要等於 0：${a?'<b class="a">成立</b>':'還沒'}</span><span>柱剪力要等於 30 kN：${b?'<b class="a">成立</b>':'還沒'}</span><span>${a&&b?'<b class="a">兩個都成立，這就是答案</b>':'兩個要同時成立'}</span><span>柱高 4 m、梁長 6 m</span>`}},
think:[
 {q:'左右對稱的門形剛架，只受對稱的垂直載重，會側移嗎？',opts:['會','不會','要看 EI 大小'],a:1,why:'左右一模一樣，沒有理由往哪一邊倒。這時可以直接令 Δ = 0。'},
 {q:'門形剛架會側移時，方程式要列幾種？',opts:['只有節點彎矩平衡','節點彎矩平衡和剪力平衡','只有剪力平衡'],a:1,why:'多了 Δ 這個未知數，就要多一條剪力平衡。'}],
guide:{prompt:'門形剛架，A、D 固定，柱高 <b>4 m</b>、梁長 <b>6 m</b>，EI 都相同。B 點受水平力 <b>30 kN</b>。因為左右兩根柱子相同，θ<sub>B</sub> = θ<sub>C</sub> = θ。<b>順時針為正</b>。',
 fig:fig(GF,'門形剛架受水平力'),doneFig:both(GF,{AB:[-36,-24],BC:[24,24],CD:[-24,-36]},'剛架與完成的彎矩圖'),
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  // 變形後的剛架：柱子歪了 ψ，節點轉了 θ
  const s=(cap,over)=>M.fig(196,cap,W=>{const k=Math.min(28,(W-130)/6),x=W/2-3*k,b=164,L=6*k,t=b-4*k;return P.path('M'+x+' '+b+'V'+t+'H'+(x+L)+'V'+b,{s:'line',w:4,dash:'6 5'})+sway(W,4,6,4.5,24,x,b,k)+P.ground(x,b,34)+P.ground(x+L,b,34)+arrow(x-44,t,x-5,t,'mut',3.5)+T(x-26,t-10,'30 kN',{c:'mut',z:12})+T(x-18,b-2,'A',{b:1,a:'end'})+T(x+L+18,b-2,'D',{b:1,a:'start'})+T(x+6,t-14,'B',{b:1})+T(x+L+6,t-14,'C',{b:1})+over({x,b,L,t})}),
   psi=(o,c)=>Ln(o.x,o.b,o.x+24,o.t,c,2.5,'5 4')+P.arc(o.x,o.b,58,90,78,c,3)+T(o.x+24,o.b-52,'ψ',{c,b:1,z:15,a:'start'}),th=(o,c)=>P.turn(o.x+24,o.t,22,30,-70,c,4)+T(o.x+54,o.t+22,'θ',{c,b:1,z:15,a:'start'});
  return [s('~ψ~ 是整根柱子歪掉的角度，*θ* 是節點 B 自己轉的角度。先找兩者的比例。',o=>psi(o,'add')+th(o,'sub')),s('用水平力平衡，求*柱子歪掉的角度 ψ*。',o=>psi(o,'sub')),s('再換算回*節點 B 轉的角度 θ*。',o=>th(o,'sub')),
   s('左柱*最下面*、被地面鎖住的那一端。',o=>P.turn(o.x,o.b,28,125,35,'sub',4)+T(o.x+34,o.b-18,P.sb('M','AB')+' ?',{c:'sub',b:1,a:'start'})),s('橫梁*最左邊*、接在 B 的那一端。',o=>P.turn(o.x+24,o.t,26,55,-55,'sub',4)+T(o.x+58,o.t+24,P.sb('M','BC')+' ?',{c:'sub',b:1,a:'start'}))]})())(Beam,Pic,Mark),
 steps:[
  {ask:'節點 B 平衡：θ 是 ψ 的幾倍？',unit:'倍',answer:.75,d:2,hints:['柱頂 M_BA = (2/4)(2θ − 3ψ)，梁 M_BC = (2/6)(2θ + θ)。'.replace(/M_(\w+)/g,'$1 端'),'兩個相加：θ − 1.5ψ + θ = 0。'],why:'2θ = 1.5ψ，所以 θ = 0.75ψ'},
  {ask:'剪力平衡：EI × ψ 是多少？',unit:'kN·m²',answer:32,d:1,hints:['柱底彎矩 = (2/4)(θ − 3ψ)。每根柱上下相加 = 0.5 × (3θ − 6ψ)。','30 + 2 × 0.5 × (3θ − 6ψ) ÷ 4 = 0，再代入 θ = 0.75ψ。'],why:'30 = (6ψ − 2.25ψ) ÷ 4，ψ = 120 ÷ 3.75 = 32'},
  {ask:'EI × θ 是多少？',unit:'kN·m²',answer:24,d:1,hints:['0.75 × 32。'],why:'0.75 × 32 = 24'},
  {ask:'柱底 M<sub>AB</sub> 是多少？',unit:'kN·m',answer:-36,d:1,hints:['(2/4)(θ − 3ψ)。'],why:'0.5 × (24 − 96) = −36'},
  {ask:'梁端 M<sub>BC</sub> 是多少？',unit:'kN·m',answer:24,d:1,hints:['(2/6)(3θ)。'],why:'(1/3) × 72 = +24。檢查：柱頂 0.5 × (48 − 96) = −24，剛好抵銷'}]},
practice:[
 {name:'不側移的剛架',make(r){const h=r.int(3,6),L=r.int(4,9),w=r.step(6,30,2),pin=r.pick([0,1]),F=-w*L*L/(pin?8:12),K=4/h+(pin?3:4)/L,th=-F/K,BA=4/h*th,AB=2/h*th,CB=pin?0:2/L*th-F,f={n:{A:[0,0],B:[0,h],C:[L,h]},m:['AB','BC'],fix:pin?{A:'b'}:{A:'b',C:'r'},pin:pin?['C']:[],w:{BC:w}};return{
  data:{f,ask:['B','BA','AB']},prompt:`A 固定，C 端是${pin?'<b>鉸支承</b>':'<b>固定端</b>'}，兩桿 EI 相同，節點 B 不會移動。用傾角變位法求解，<b>順時針為正</b>。`,fig:fig(f,'不側移的 L 形剛架'),
  fields:[{label:'EI × θ<sub>B</sub>',unit:'kN·m²',answer:th,d:2,traps:pin?[{v:w*L*L/12/(4/h+4/L),say:'C 是鉸支承，梁要用 3EI/L 和 wL²/8。'}]:[{v:w*L*L/8/(4/h+3/L),say:'C 是固定端，梁要用 4EI/L 和 wL²/12。'}]},{label:'M<sub>BA</sub>（柱頂）',unit:'kN·m',answer:BA,d:2,traps:[{v:-BA,say:'柱沒有載重，彎矩只來自轉動，θ 是正的就是正的。'}]},{label:'M<sub>AB</sub>（柱底）',unit:'kN·m',answer:AB,d:2,traps:[{v:BA,say:'A 是遠端，係數用 2EI/L，只有柱頂的一半。'}]}],
  solution:[`梁在 B 端的固端彎矩 = −wL² ÷ ${pin?8:12} = ${num(F)}`,`節點 B：(4/${h} + ${pin?3:4}/${L}) EIθ ${s(F)} = 0`,`EIθ<sub>B</sub> = <b>${num(th)}</b>`,`M<sub>BA</sub> = (4/${h}) × ${num(th)} = <b>${num(BA)} kN·m</b>（M<sub>BC</sub> = ${num(-BA)}，抵銷）`,`M<sub>AB</sub> = (2/${h}) × ${num(th)} = <b>${num(AB)} kN·m</b>`],solFig:both(f,{AB:[AB,BA],BC:[-BA,CB]},'剛架與彎矩圖')}}},
 {name:'會側移的門形剛架',make(r){const h=r.int(3,6),L=r.int(4,9),p=r.step(10,60,5),k=r.pick([1,2,3]),q=(6/h)/(4/h+6*k/L),ps=p*h*h/(24-12*q),th=q*ps,AB=2/h*(th-3*ps),BC=6*k/L*th,f=portal(h,L,p);return{
  data:{f,k,ask:['psi','AB','BC']},prompt:`門形剛架，A、D 固定。柱的剛性是 EI，梁是 <b>${k===1?'EI（相同）':`${k} EI`}</b>。用傾角變位法求解，<b>順時針為正</b>。`,fig:fig(f,'門形剛架受水平力'),
  fields:[{label:'EI × ψ（柱的傾斜）',unit:'kN·m²',answer:ps,d:2,traps:[{v:ps*2,say:'水平力由兩根柱子一起擋，別忘了乘 2。'}]},{label:'M<sub>AB</sub>（柱底）',unit:'kN·m',answer:AB,d:2,traps:[{v:-p*h/2,say:'柱頂不是自由端，梁會幫忙擋，柱底彎矩沒那麼大。'},{v:-AB,say:'柱子往右歪，桿端彎矩是逆時針，要填負。'}]},{label:'M<sub>BC</sub>（梁端）',unit:'kN·m',answer:BC,d:2,traps:[{v:-BC,say:'這是柱頂的值。梁端跟它大小相同、方向相反。'}]}],
  solution:[`兩柱相同：θ<sub>B</sub> = θ<sub>C</sub> = θ`,`節點 B：(4/${h})θ − (6/${h})ψ + (${6*k}/${L})θ = 0，θ = ${num(q,4)}ψ`,`剪力：${p} + 2 × (2/${h})(3θ − 6ψ) ÷ ${h} = 0，EIψ = <b>${num(ps)}</b>，EIθ = ${num(th)}`,`M<sub>AB</sub> = (2/${h})(θ − 3ψ) = <b>${num(AB)} kN·m</b>`,`M<sub>BC</sub> = (${2*k}/${L})(3θ) = <b>${num(BC)} kN·m</b>`,`檢查：兩柱上下彎矩相加 ÷ ${h} = ${num(2*(AB-BC)/h)}，跟 ${p} 抵銷`],solFig:both(f,{AB:[AB,-BC],BC:[BC,BC],CD:[-BC,AB]},'剛架與彎矩圖')}}},
 {name:'114 年題型：鉸接節點會下沉',make(r){let a,L,h,p,q,c11,c12,c21,c22,D,th,AB,CD,DC,EB,CB;do{a=r.int(3,5);L=r.pick([6,8,10]);h=r.int(3,5);p=r.step(10,60,10);q=r.step(10,60,10);
   // 未知數 θC、Δ（向下）：節點 C 彎矩平衡、B 與 C 整塊的垂直平衡
   c11=3/h+4/L;c12=6/L/L;c21=6/L/L;c22=3/a**3+3/L**3+12/L**3;const f1=p*L/8,f2=p/2+5*q/16,det=c11*c22-c12*c21;th=(f1*c22-c12*f2)/det;D=(c11*f2-c21*f1)/det;
   AB=-3*D/a/a;EB=3*D/L/L+3*q*L/16;CB=3/h*th;CD=4/L*th+6*D/L/L-p*L/8;DC=2/L*th+6*D/L/L+p*L/8}while(Math.abs(D)<1);
  const f=exam(a,L,h,p,q);return{
  data:{f,ask:['down','AB','DC']},prompt:'節點 B 是鉸接（B 下方沒有支承），A、D、E 固定，EI 都相同。用傾角變位法求解，<b>順時針為正</b>，Δ 向下為正。',fig:fig(f,'114 年結構分析第三題的剛架'),
  fields:[{label:'EI × Δ（B、C 下沉）',unit:'kN·m³',answer:D,d:1},{label:'M<sub>AB</sub>',unit:'kN·m',answer:AB,d:1,traps:[{v:-AB,say:'B 往下掉，AB 桿順時針歪，ψ 是正的，公式裡是 −ψ。'},{v:2*AB,say:'B 端是鉸接，要用 3EI/L 的簡化版。'}]},{label:'M<sub>DC</sub>',unit:'kN·m',answer:DC,d:1,traps:[{v:p*L/8,say:'這只是固端彎矩，還要加上 θ 和 Δ 造成的。'}]}],
  solution:[`ψ：AB = Δ/${a}；BE、CD = −Δ/${L}；BC = 0`,`AB：M<sub>AB</sub> = −(3/${a}²)Δ；BE：M<sub>EB</sub> = (3/${L}²)Δ + 3 × ${q} × ${L} ÷ 16`,`CD：M<sub>CD</sub> = (4/${L})θ + (6/${L}²)Δ − ${num(p*L/8)}；CB：M<sub>CB</sub> = (3/${h})θ`,`節點 C：${num(c11,4)} θ + ${num(c12,4)} Δ = ${num(p*L/8)}`,`B、C 整塊上下平衡：${num(c21,4)} θ + ${num(c22,5)} Δ = ${num(p/2+5*q/16,3)}`,`解出 EIθ<sub>C</sub> = ${num(th)}，EIΔ = <b>${num(D,1)}</b>`,`M<sub>AB</sub> = <b>${num(AB,1)} kN·m</b>；M<sub>DC</sub> = <b>${num(DC,1)} kN·m</b>`,`其他：M<sub>EB</sub> = ${num(EB,1)}，M<sub>CD</sub> = ${num(CD,1)}`],solFig:both(f,{AB:[AB,0],BE:[0,EB],BC:[0,CB],CD:[CD,DC]},'剛架與彎矩圖')}}}
]});
}
