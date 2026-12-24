/*
 * 「跟著做」每一步的標示圖。規則：橘色＝這一步要找的，藍色＝會用到的，灰色＝背景。
 * 課程的 guide.figs 和 steps 一一對應；純換算、沒有圖可以指的步驟才放 null。
 * 說明文字的簡寫：*橘色字*、~藍色字~
 */
globalThis.Mark=(()=>{
const {T,Ln,arrow,num}=Beam,P=Pic;
const fig=(h,cap,draw)=>({h,draw,cap:cap.replace(/\*([^*]+)\*/g,'<b class="s">$1</b>').replace(/~([^~]+)~/g,'<b class="a">$1</b>')});

/*
 * 梁：載重畫成灰色當背景，over({X,y,W}) 再把重點疊上去。y＝梁中心的高度（72）
 * b＝{L, fix, fixR, sup:[位置…], names:'ABC', pts:[{P,x}], udl:[{w,a,b}], u:單位, low:中間支承的名稱放低一點, cut:切開位置（右邊只留虛線）}
 */
const beam=(h,b,cap,over=()=>'')=>fig(h,cap,W=>{
 const w=Math.min(W-92,300),x0=(W-w)/2,X=v=>x0+w*v/b.L,y=72,cut=b.cut??1e9,end=Math.min(b.L,cut),u=b.u??'kN';let g='';
 for(const q of b.udl??[]){const e=Math.min(q.b,cut);if(e<=q.a)continue;const a1=X(q.a)+(b.fix&&!q.a?6:0),a2=X(e)-(b.fixR&&e===b.L?6:0);g+=P.udl(a1,a2,y-7,20,'mut')+(q.w==null?'':T((a1+a2)/2+(q.dx??0),y-34,`${num(q.w)} ${u}/m`,{c:'mut',z:12}))}
 for(const p of b.pts??[])if(p.x<=cut)g+=arrow(X(p.x),y-46,X(p.x),y-7,'mut',3)+T(X(p.x),y-52,`${num(p.P)} ${u}`,{c:'mut',z:12});
 if(cut<b.L)g+=P.box(X(cut),y-6,X(b.L)-X(cut),12,{f:'none',s:'line',w:1.5,dash:'4 4'});
 g+=P.box(X(0),y-6,X(end)-X(0),12,{w:2});
 if(b.fix)g+=P.wall(X(0),y,50);if(b.fixR&&cut>=b.L)g+=P.wall(X(b.L),y,50,1);
 (b.sup??[]).forEach((x,i)=>{if(x<=cut&&!(b.off??[]).includes(x))g+=i||b.fix?P.roller(X(x),y+6):P.pin(X(x),y+7)});
 const at=[...(b.fix?[0]:[]),...(b.sup??[]),...(b.fixR?[b.L]:[])];
 if(b.names!=='')at.forEach((x,i)=>{if(x<=cut)g+=(b.low&&x&&x<b.L?T(X(x),y+38,(b.names??'ABCDEF')[i],{b:1}):T(X(x)+(x===b.L?14:-14),y+(b.fix&&!i||b.fixR&&x===b.L?5:20),(b.names??'ABCDEF')[i],{b:1,a:x===b.L?'start':'end'}))});
 return g+over({X,y,W})});
// 往上的反力箭頭，side＝文字放在哪一側
const up=(x,y,t,c='sub',side=1)=>arrow(x,y+60,x,y+26,c,4.5)+T(x+side*10,y+56,t,{c,b:1,a:side>0?'start':'end'});
// 往下的合力箭頭
const down=(x,y,t,c='add',dy=0)=>arrow(x,y-48-dy,x,y-8,c,4.5)+T(x,y-54-dy,t,{c,b:1});

/* 斷面：rs＝Section 的矩形清單，over({cx,k,Y,part}) 疊上重點；part(第幾塊,顏色) 會把那一塊塗色 */
const sect=(h,rs,cap,over=()=>'',o={})=>fig(h,cap,W=>{
 const cx=W/2+(o.dx??0),d=Section.draw(rs,{cx,top:24,h:h-50,w:150,dims:o.dims}),k=(d.right-d.left)/Math.max(...rs.map(r=>r.b));
 const part=(i,c='sub',op=.4)=>{const r=rs[i];return P.box(cx-r.b*k/2,d.Y(r.y+r.h),r.b*k,r.h*k,{f:c,o:op,s:c})};
 return d.g+over({cx,k,Y:d.Y,part,L:d.left,R:d.right,W})});

/* 切口：把桿件切斷，左邊受力，右邊切口上平均分攤。F＝力的文字，t＝切口上的文字；find:'F' 表示要找的是力 */
const spread=(F,t,cap,o={})=>fig(118,cap,W=>{const [k1,k2]=o.find==='F'?['sub','add']:['add','sub'],x=W/2-90,y=38,h=44,c=W/2+14;
 return P.box(x,y,c-x,h,{w:2})+P.box(c-5,y,10,h,{f:k2,o:.45,s:k2})+arrow(o.push?x-44:x-4,y+h/2,o.push?x-4:x-44,y+h/2,k1,4.5)+T(x+4,y-10,F,{c:k1,b:1,a:'start'})
  +[0,1,2,3].map(i=>o.push?arrow(c+42,y+5+i*11.3,c+8,y+5+i*11.3,k2,2.5):arrow(c+8,y+5+i*11.3,c+42,y+5+i*11.3,k2,2.5)).join('')+T(c,y+h+20,o.A??'切口',{c:'mut',z:12})+T(c+48,y+h/2+5,t,{c:k2,b:1,a:'start'})});

/* 桁架：hi＝要加粗的桿，over(q) 疊上重點，q.X、q.Y 把公尺換成畫面位置。桁架高矮會隨寬度變，所以高度用算的，上方不留白 */
const truss=(t,cap,hi=[],over=()=>'')=>{const top=W=>{const q=Truss.place(W,t);return q.Y(q.y1)-26};
 return fig(W=>228-top(W),cap,W=>`<g transform="translate(0 ${-top(W)})">${Truss.draw(W,t,{hi,dims:false,unit:Object.values(t.load)[0]!==1})+over(Truss.place(W,t))}</g>`)};

// 一排方塊，沒有箭頭：items＝[[上行,下行,顏色]…]
const cards=(cap,items)=>fig(70,cap,W=>P.cols(W,items.length,430).map((c,i)=>{const [a,b,k='ink']=items[i];return P.box(c.x+4,8,c.w-8,54,{s:k==='ink'?'line':k})+T(c.c,31,a,{c:k,b:1,z:13})+T(c.c,50,b,{c:'mut',z:11.5})}).join(''));
// 有先後關係的方塊，中間有箭頭
const flow=(cap,items)=>fig(70,cap,W=>P.flow(W,8,items));

/*
 * 鋼筋混凝土：斷面、應變、力三張並排，on＝這一步的主角
 * o＝{b,d,h,a,c,et, n1,d1:上層鋼筋, bf,hf:翼板}
 * on＝'T' 下層拉力、'Cs' 上層壓力、'Cf' 翼板兩側、'a' 受壓區、'c' 中性軸、'et' 下層應變、'es' 上層應變、'Mn' 力臂
 */
const rc=(o,on,t,cap)=>fig(172,cap,W=>{
 const cs=P.cols(W,3,420),h0=o.h??o.d+6,y=30,H=108,k=H/h0,yb=y+o.d*k,ya=y+o.a*k,yc=y+o.c*k,y1=y+(o.d1??0)*k,[s,u,f]=cs.map(c=>c.c),is=n=>on===n,C=(n,c)=>is(n)?'sub':c;
 const B=o.bf??o.b,kx=Math.min(k,(cs[0].w-30)/B),b=o.b*kx,w=B*kx,hf=(o.hf??0)*k,x=s-b/2,xf=s-w/2,z=[];
 const shape=o.bf?[[xf,y],[xf+w,y],[xf+w,y+hf],[x+b,y+hf],[x+b,y+H],[x,y+H],[x,y+hf],[xf,y+hf]]:[[x,y],[x+b,y],[x+b,y+H],[x,y+H]];
 z.push(P.poly(shape,{f:'pale',w:2}));
 if(o.bf){z.push(P.box(xf,y,w,Math.min(hf,ya-y),{f:C('a','add'),o:is('Cf')?.12:.35,s:'none'}));if(ya>y+hf)z.push(P.box(x,y+hf,b,ya-y-hf,{f:C('a','add'),o:.35,s:'none'}));if(is('Cf'))z.push(P.box(xf,y,x-xf,hf,{f:'sub',o:.55,s:'sub'}),P.box(x+b,y,x-xf,hf,{f:'sub',o:.55,s:'sub'}))}
 else z.push(P.box(x,y,b,ya-y,{f:C('a','add'),o:.35,s:C('a','add')}));
 const dot=(yy,c,r)=>[0,1,2].map(i=>P.dot(x+8+(b-16)*i/2,yy,r,c)).join('');
 z.push(dot(yb,C('T',is('et')?'sub':'mut'),is('T')||is('et')?5:3.8));if(o.n1)z.push(dot(y1,is('Cs')||is('es')?'sub':'mut',is('Cs')||is('es')?5:3.8));
 if(is('c'))z.push(Ln(xf-6,yc,xf+w+6,yc,'sub',2.5,'6 4'));
 // 應變：上緣固定 0.003
 const e=22/.003,xb=u+Math.min(30,Math.max(6,o.et*e)),xt=u-22;
 z.push(Ln(u,y,u,yb,'mut',1.3),P.poly([[u,y],[xt,y],[u,yc]],{f:'add',o:.2,s:'add',w:1.5}),P.poly([[u,yc],[xb,yb],[u,yb]],{f:is('et')?'sub':'mut',o:is('et')?.4:.12,s:C('et','mut'),w:1.5}),T(xt,y-7,'0.003',{c:'mut',z:11}));
 if(is('et'))z.push(Ln(u,yb,xb,yb,'sub',5),T(u+4,yb+18,t,{c:'sub',b:1,z:12.5}));
 if(is('es')){const q=u-22*(o.c-o.d1)/o.c;z.push(Ln(u,y1,q,y1,'sub',5),T(u+6,y1+5,t,{c:'sub',b:1,z:12.5,a:'start'}))}
 if(is('c'))z.push(P.dim(u+12,y,u+12,yc,t,{c:'sub'}));
 if(is('a'))z.push(P.dim(xf+w+7,y,xf+w+7,ya,t,{c:'sub'}));
 // 力：上面是壓力、下面是拉力
 const my=(y+ya)/2,near=o.n1&&Math.abs(my-y1)<9,yC=near?Math.max(my,y1)+5:my,yS=near?Math.min(my,y1)-5:y1;
 z.push(Ln(f-26,y,f-26,yb,'mut',1.3),arrow(f+12,yC,f-24,yC,is('Mn')?'add':C('a','mut'),3.5),arrow(f-24,yb,f+12,yb,C('T',is('Mn')?'add':'mut'),is('T')?5:3.5));
 if(o.n1)z.push(arrow(f+12,yS,f-24,yS,C('Cs',is('Mn')?'add':'mut'),is('Cs')?5:3));
 if(is('T'))z.push(T(f+16,yb+5,t,{c:'sub',b:1,a:'start',z:12.5}));
 if(is('Cs'))z.push(T(f+16,yS+5,t,{c:'sub',b:1,a:'start',z:12.5}));
 if(is('Cf'))z.push(T(f+16,yC+5,t,{c:'sub',b:1,a:'start',z:12.5}),arrow(f+12,yC,f-24,yC,'sub',5));
 if(is('Mn'))z.push(P.dim(f+20,yC,f+20,yb,t,{c:'sub',off:-1}));
 return z.join('')+['斷面','應變','力'].map((n,i)=>T(cs[i].c-(i>1?8:0),y+H+30,n,{c:'mut',z:12})).join('')});
// 最後一步共用：標稱強度乘上折減係數
const phi=(cap='規範要求把算出來的強度*打折*，留一點安全空間。')=>flow(cap,[[P.sb('M','n'),'算出來的強度','add'],['× φ','折減係數'],[P.sb('φM','n')+' ?','設計強度','sub']]);

/* 方位：arms＝[[方位角, 文字, 顏色]…]，arc＝[從, 到, 文字, 顏色, 半徑]（方位角，順時針） */
const compass=(cap,arms,arcs=[],over=()=>'')=>fig(188,cap,W=>{const x=W/2,y=96,L=62,pt=(a,l=L)=>[x+l*Math.sin(P.rad(a)),y-l*Math.cos(P.rad(a))];
 return Ln(x-76,y,x+76,y,'line',1.5)+Ln(x,y+76,x,y-72,'line',1.5)+T(x,y-78,'北 N',{c:'mut',z:12})+T(x+80,y+4,'東 E',{c:'mut',z:12,a:'start'})
  +arms.map(([a,t,c='ink'])=>{const q=pt(a),n=pt(a,L+16);return arrow(x,y,...q,c,3.5)+T(n[0],n[1]+4,t,{b:1,c})}).join('')
  +arcs.map(([a,b,t,c='sub',r=30])=>{const m=pt((a+b)/2,r+15);return P.turn(x,y,r,90-a,90-b,c,3)+T(m[0],m[1]+4,t,{b:1,c})}).join('')+over({x,y,pt})+P.dot(x,y,4)});
return {fig,beam,truss,up,down,sect,spread,cards,flow,rc,phi,compass};
})();
