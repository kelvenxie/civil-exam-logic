/*
 * 鋼筋混凝土的共用工具。單位：kgf、cm；彎矩輸出 tf·m、力輸出 tf。
 * 係數依建築物混凝土結構設計規範（112 年版，113 年 1 月 1 日生效）。規範改版時先改這裡。
 */
globalThis.RC=(()=>{
const P=Pic,{T,Ln,arrow,num}=Beam;
// EU：混凝土極限應變 × 鋼筋彈性模數＝0.003 × 2.04×10⁶
const EU=6120,EY=.002;
// β₁：表 22.2.2.4.3；φ：表 21.2.2（非螺箍筋），fy = 4200 時 εty 取 0.002；最少鋼筋量：9.6.1.2
const beta=f=>f<=280?.85:f>=560?.65:.85-.05*(f-280)/70,phi=e=>e<=EY?.65:e>=EY+.003?.9:.65+.25*(e-EY)/.003;
const amin=(f,fy,b,d)=>Math.max(.8*Math.sqrt(f)/fy,14/fy)*b*d;
// 竹節鋼筋：[直徑 cm, 面積 cm²]
const BAR={D10:[.953,.71],D13:[1.27,1.27],D16:[1.59,1.99],D19:[1.91,2.87],D22:[2.22,3.87],D25:[2.54,5.07],D29:[2.87,6.47],D32:[3.22,8.14]};
const strain=(z,c)=>.003*(z-c)/c;
// 單筋矩形梁：b,d 公分；As 平方公分；fc, fy kgf/cm²。回傳 a,c 公分、et、Mn（tf·m）
const calc=q=>{const T0=q.As*q.fy,a=T0/(.85*q.fc*q.b),c=a/beta(q.fc),et=strain(q.d,c);return {T:T0/1000,a,c,et,Mn:T0*(q.d-a/2)/1e5,phi:phi(et)}};
// 雙筋矩形梁：先假設受壓鋼筋降伏，不成立就解 c 的二次式
const doubly=q=>{const w=.85*q.fc,B=beta(q.fc),T0=q.As*q.fy;let a=(T0-q.As1*(q.fy-w))/(w*q.b),c=a/B,fs=q.fy,ok=EU*(c-q.d1)/c>=q.fy;
 if(!ok){const A=w*q.b*B,m=q.As1*(EU-w)-T0;c=(-m+Math.sqrt(m*m+4*A*EU*q.As1*q.d1))/(2*A);a=B*c;fs=EU*(c-q.d1)/c}
 const Cc=w*q.b*a,Cs=q.As1*(fs-w),et=strain(q.d,c);return {T:T0/1000,a,c,fs,ok,Cc:Cc/1000,Cs:Cs/1000,et,e1:-strain(q.d1,c),Mn:(Cc*(q.d-a/2)+Cs*(q.d-q.d1))/1e5,phi:phi(et)}};
// T 形梁：b 腹板寬、bf 翼板寬、hf 翼板厚
const tee=q=>{const w=.85*q.fc,T0=q.As*q.fy,a0=T0/(w*q.bf),inF=a0<=q.hf,Cf=inF?0:w*(q.bf-q.b)*q.hf,a=inF?a0:(T0-Cf)/(w*q.b),Cw=T0-Cf,c=a/beta(q.fc),et=strain(q.d,c);return {T:T0/1000,a0,inF,Cf:Cf/1000,Cw:Cw/1000,a,c,et,Mn:(Cf*(q.d-q.hf/2)+Cw*(q.d-a/2))/1e5,phi:phi(et)}};
// 柱斷面：上下各一層鋼筋。給中性軸 c，回傳 Pn（tf，壓為正）、Mn（tf·m，對斷面中心）
const column=(q,c)=>{const w=.85*q.fc,a=Math.min(q.h,beta(q.fc)*c),lim=v=>Math.max(-q.fy,Math.min(q.fy,v)),f1=lim(EU*(c-q.d1)/c),f2=lim(EU*(q.d-c)/c),Cc=w*q.b*a,Cs=q.As1*(f1-(a>q.d1?w:0)),Ts=q.As*(f2+(a>q.d?w:0)),et=strain(q.d,c);
 return {a,c,f1,f2,et,Cc:Cc/1000,Cs:Cs/1000,Ts:Ts/1000,Pn:(Cc+Cs-Ts)/1000,Mn:(Cc*(q.h-a)/2+Cs*(q.h/2-q.d1)+Ts*(q.d-q.h/2))/1e5,phi:phi(et)}};
const dots=(x,w,y,n)=>{const m=n>5?Math.ceil(n/2):n,row=(k,yy)=>Array.from({length:k},(_,i)=>P.dot(x+9+(k<2?(w-18)/2:(w-18)*i/(k-1)),yy,4.2,'sub')).join('');return n>5?row(m,y+4)+row(n-m,y-7):row(n,y)};
/*
 * 斷面圖：上面受壓。o＝{b,d,h?, a:受壓區深度, n:下層支數, n1:上層支數, d1:上層深度, bf,hf:翼板, As:下方文字, mw:最大寬, y, kx, ky, dims:false 不標尺寸}
 */
const sec=(cx,o)=>{const h0=o.h??o.d+6,B=o.bf??o.b,k=Math.min(118/h0,(o.mw??84)/B),ky=o.ky??k,kx=o.kx??k,w=o.b*kx,f=B*kx,h=h0*ky,t=(o.hf??0)*ky,y=o.y??34,x=cx-w/2,xf=cx-f/2,a=(o.a??0)*ky;
 const shape=o.bf?[[xf,y],[xf+f,y],[xf+f,y+t],[x+w,y+t],[x+w,y+h],[x,y+h],[x,y+t],[xf,y+t]]:[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
 const zone=!a?'':o.bf&&a>t?P.poly([[xf,y],[xf+f,y],[xf+f,y+t],[x+w,y+t],[x+w,y+a],[x,y+a],[x,y+t],[xf,y+t]],{f:'add',o:.35,s:'add'}):P.box(xf,y,f,Math.min(h,a),{f:'add',o:.35,s:'add'});
 return P.poly(shape,{f:'pale',w:2.5})+zone+(o.n===0?'':dots(x,w,y+o.d*ky,o.n??4))+(o.n1?dots(x,w,y+o.d1*ky,Math.min(5,o.n1)):'')
 +(o.dims===false?'':T(cx,y-9,`${num(B)} cm`,{c:'mut',z:12})+P.dim(xf-11,y,xf-11,y+o.d*ky,`${num(o.d)}`,{off:-1})+(o.bf?P.dim(xf+f+10,y,xf+f+10,y+t,`${num(o.hf)}`)+T(x+w+6,y+h-6,`寬 ${num(o.b)}`,{c:'mut',z:12,a:'start'}):'')+(o.As?T(cx,y+h+18,o.As,{c:'sub',b:1,z:12.5}):''))};
const sfig=(o,aria)=>({h:188,aria,draw:W=>sec(W/2+(o.bf?0:8),o)});
/*
 * 斷面、應變、應力三張並排。o＝斷面的尺寸加上 {a,c,et,T}；有上層鋼筋時加 n1,d1；t0,t1,t2 可改下方文字
 */
const trio=(W,o)=>{const cs=P.cols(W,3,450),h0=o.h??o.d+6,y=36,h=112,k=h/h0,yd=y+o.d*k,yc=y+Math.min(h0,o.c)*k,e2=Math.max(0,o.et),mx=Math.max(.003,e2),e=(cs[1].w-34)/(.003+mx),x0=cs[1].x+12+.003*e,[s0,u,s]=cs,sx=s.x+10,B=o.bf??o.b,out=o.c>h0?-.003*(o.c-h0)/o.c:0;
 let ya=y+Math.min(h0,o.a)*k/2,y1=o.n1?y+o.d1*k:0;if(o.n1&&Math.abs(ya-y1)<12){const m=(ya+y1)/2,s=ya>=y1?6:-6;ya=m+s;y1=m-s}
 return sec(s0.c,{...o,ky:k,kx:Math.min(k,(s0.w-22)/B),y,dims:false,n:o.n})
 +T(s0.c,y-16,'斷面',{b:1,z:13})+T(u.c,y-16,'應變',{b:1,z:13})+T(s.c,y-16,'應力',{b:1,z:13})
 +Ln(x0,y,x0,y+(out?h:o.d*k),'mut',1.5)+(out?P.poly([[x0,y],[x0-.003*e,y],[x0+out*e,y+h],[x0,y+h]],{f:'add',o:.3,s:'add'}):P.poly([[x0,y],[x0-.003*e,y],[x0,yc]],{f:'add',o:.3,s:'add'}))+(o.et>0?P.poly([[x0,yc],[x0+o.et*e,yd],[x0,yd]],{f:'sub',o:.3,s:'sub'}):'')+(out?'':Ln(u.x+4,yc,u.x+u.w-4,yc,'mut',1.2,'4 4'))
 +P.box(sx,y,34,Math.max(3,Math.min(h0,o.a)*k),{f:'add',o:.35,s:'add'})+arrow(sx+62,ya,sx+38,ya,'add',4)+(o.n1?arrow(sx+62,y1,sx+38,y1,'ink',3):'')+(o.et>=0?arrow(sx,yd,sx+42,yd,'sub',4)+T(sx+48,yd+5,'T',{c:'sub',b:1,a:'start'}):arrow(sx+42,yd,sx+3,yd,'sub',4))+Ln(sx,y,sx,yd,'mut',1.5)+T(sx+65,(o.n1?(ya+y1)/2:ya)+5,'C',{c:'add',b:1,a:'start'})
 +T(s0.c,y+h+22,o.t0??`a = ${num(o.a,1)} cm`,{b:1,z:12,c:'add'})+T(u.c,y+h+22,o.t1??`εt = ${num(o.et,4)}`,{b:1,z:12,c:'sub'})+T(s.c,y+h+22,o.t2??`C = T = ${num(o.T,1)} tf`,{b:1,z:12})};
const tfig=(o,aria)=>({h:182,aria,draw:W=>trio(W,o)});
return {EU,EY,BAR,beta,phi,amin,strain,calc,doubly,tee,column,sec,sfig,trio,tfig};
})();
