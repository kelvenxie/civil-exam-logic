/* 題目驗算：每種題型跑 400 個種子，用獨立的數值方法核對答案 */
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';
import {root,lessonFiles} from './helpers.mjs';
const {Lessons,Rand,Grader,Beam,Survey,Steel}=globalThis;
const N=400,close=(a,b,tol,msg)=>assert.ok(Math.abs(a-b)<=tol,`${msg}：答案 ${a}，驗算 ${b}`);

// 中點法積分（獨立於教材的公式）
const integ=(f,a,b,n=2000)=>{const h=(b-a)/n;let s=0;for(let i=0;i<n;i++)s+=f(a+(i+.5)*h)*h;return s};
// 獨立的靜力計算：均布載重切成 1200 個小集中力，再用平衡加總
function statics(b){
 const F=(b.pts??[]).map(p=>[p.x,p.ang==null?p.P:p.P*Math.cos((90-p.ang)*Math.PI/180)]);
 for(const u of b.udl??[]){const n=1200,h=(u.b-u.a)/n;for(let i=0;i<n;i++)F.push([u.a+(i+.5)*h,u.w*h])}
 const W=F.reduce((s,f)=>s+f[1],0);let sup;
 if(b.fix)sup=[[0,W]];
 else{const [a,c]=b.sup,Ra=F.reduce((s,f)=>s+f[1]*(c-f[0]),0)/(c-a),Rb=F.reduce((s,f)=>s+f[1]*(f[0]-a),0)/(c-a);sup=[[a,Ra],[c,Rb]]}
 const Mfix=b.fix?F.reduce((s,f)=>s+f[1]*f[0],0):0;
 const V=x=>sup.reduce((s,r)=>s+(r[0]<x?r[1]:0),0)-F.reduce((s,f)=>s+(f[0]<x?f[1]:0),0);
 const M=x=>-Mfix+sup.reduce((s,r)=>s+(r[0]<x?r[1]*(x-r[0]):0),0)-F.reduce((s,f)=>s+(f[0]<x?f[1]*(x-f[0]):0),0);
 return {R:sup.map(s=>s[1]),Mfix,V,M};
}
const rad=d=>d*Math.PI/180;
// 獨立的斷面計算：切成 0.05 cm 薄條逐條加總（不用平行軸定理）
function slices(rs){
 const H=Math.max(...rs.map(r=>r.y+r.h)),h=.05,n=Math.round(H/h),st=[];
 for(let i=0;i<n;i++){const y=(i+.5)*h;st.push([y,rs.reduce((s,r)=>s+(y>r.y&&y<r.y+r.h?(r.hole?-r.b:r.b):0),0)*h])}
 const A=st.reduce((s,q)=>s+q[1],0),yb=st.reduce((s,q)=>s+q[0]*q[1],0)/A,I=st.reduce((s,q)=>s+(q[0]-yb)**2*q[1],0);
 return {A,yb,H,I,Q:y=>st.reduce((s,q)=>s+(q[0]>y?(q[0]-yb)*q[1]:0),0),width:y=>rs.reduce((s,r)=>s+(y>r.y&&y<r.y+r.h?r.b:0),0)};
}
// 獨立的撓度計算：彎矩除以 EI，數值積分兩次，再套邊界條件。回傳 mm
function deflect(b,E,I){
 const s=statics({...b,udl:(b.udl??[])}),n=240,h=b.L/n;let th=0,v=0;const ys=[0];
 for(let i=0;i<n;i++){const k=s.M((i+.5)*h)/(E*1e6*I*1e-8);v+=th*h+k*h*h/2;th+=k*h;ys.push(v)}   // kN·m ÷ kN·m²
 const down=i=>b.fix?-ys[i]:-(ys[i]-ys[n]*i/n);
 return 1000*(b.fix?down(n):down(n/2));
}
// 應力轉換：用力的平衡（餘弦投影）逐角度計算，不用莫耳圓公式
const plane=(d,th)=>{const c=Math.cos(rad(th)),s=Math.sin(rad(th)),tx=d.x*c+d.t*s,ty=d.t*c+d.y*s;return{n:tx*c+ty*s,t:-tx*s+ty*c}};
const scan=d=>{
 // 先每 0.5 度粗掃，再到最佳點附近細掃
 const best=f=>{let m=[-1e9,0];const go=(lo,hi,st)=>{for(let a=lo;a<=hi;a+=st){const v=f(plane(d,a));if(v>m[0])m=[v,a]}};go(-90,90,.5);go(m[1]-.5,m[1]+.5,.002);return m};
 const hi=best(p=>p.n),lo=best(p=>-p.n);return{hi,lo:[-lo[0],lo[1]],tm:best(p=>Math.abs(p.t))[0]};
};
// 桁架：用勁度法（節點位移當未知數）求桿力與位移，獨立於教材的節點法、斷面法。AE 單位 kN
function trussFE(t,AE=1e5){
 const ns=Object.keys(t.n),N=ns.length*2,K=Array.from({length:N},()=>new Array(N+1).fill(0)),fix=new Set([...t.pin.flatMap(n=>[ns.indexOf(n)*2,ns.indexOf(n)*2+1]),...t.roller.map(n=>ns.indexOf(n)*2+1)]);
 const geo=m=>{const [a,b]=[...m].map(c=>ns.indexOf(c)),dx=t.n[m[1]][0]-t.n[m[0]][0],dy=t.n[m[1]][1]-t.n[m[0]][1],L=Math.hypot(dx,dy);return{L,dof:[2*a,2*a+1,2*b,2*b+1],v:[-dx/L,-dy/L,dx/L,dy/L]}};
 for(const m of t.m){const g=geo(m);g.dof.forEach((i,p)=>g.dof.forEach((j,q)=>{K[i][j]+=AE/g.L*g.v[p]*g.v[q]}))}
 for(const [n,P] of Object.entries(t.load))K[ns.indexOf(n)*2+1][N]-=P;
 for(const i of fix){K[i].fill(0);K[i][i]=1}
 for(let i=0;i<N;i++){let p=i;for(let r=i;r<N;r++)if(Math.abs(K[r][i])>Math.abs(K[p][i]))p=r;[K[i],K[p]]=[K[p],K[i]];for(let r=i+1;r<N;r++){const f=K[r][i]/K[i][i];for(let c=i;c<=N;c++)K[r][c]-=f*K[i][c]}}
 const u=new Array(N).fill(0);for(let i=N-1;i>=0;i--){let s=K[i][N];for(let c=i+1;c<N;c++)s-=K[i][c]*u[c];u[i]=s/K[i][i]}
 const f={};for(const m of t.m){const g=geo(m);f[m]=AE/g.L*g.dof.reduce((s,i,p)=>s+g.v[p]*u[i],0)}
 return{f,down:n=>-u[ns.indexOf(n)*2+1]};
}
// 靜不定梁：每跨切成許多小段的有限元素，均布載重換成節點上的小集中力，不使用任何固端彎矩公式。
// 回傳各支承的反力、轉角、左右兩側的內彎矩（下側受拉為正）。EI 單位 kN·m²；mom＝節點外加力矩（順時針）；ei＝x 處的 EI 倍率
function beamFE(b,EI=1e4,{mom,ei=()=>1,sink=[]}={}){
 const keys=[...new Set([0,b.L,...(b.sup??[]),...(b.pts??[]).map(p=>p.x),...(b.udl??[]).flatMap(u=>[u.a,u.b])])].sort((p,q)=>p-q),xs=[0];
 for(let i=1;i<keys.length;i++){const n=Math.ceil((keys[i]-keys[i-1])/.05);for(let j=1;j<=n;j++)xs.push(keys[i-1]+(keys[i]-keys[i-1])*j/n)}
 const at=x=>xs.reduce((m,v,i)=>Math.abs(v-x)<Math.abs(xs[m]-x)?i:m,0),N=xs.length*2,B=3,K=Array.from({length:N},()=>new Float64Array(2*B+1)),F=new Float64Array(N);
 // 自由度：2i＝向下位移、2i+1＝順時針轉角（dv/dx，v 向下）
 const el=i=>{const h=xs[i+1]-xs[i],k=EI*ei(xs[i]+h/2)/h**3;return[[12*k,6*k*h,-12*k,6*k*h],[6*k*h,4*k*h*h,-6*k*h,2*k*h*h],[-12*k,-6*k*h,12*k,-6*k*h],[6*k*h,2*k*h*h,-6*k*h,4*k*h*h]]};
 for(let i=0;i<xs.length-1;i++){const e=el(i);for(let p=0;p<4;p++)for(let q=0;q<4;q++)K[2*i+p][q-p+B]+=e[p][q];
  const h=xs[i+1]-xs[i],m=xs[i]+h/2;for(const u of b.udl??[])if(m>u.a&&m<u.b){F[2*i]+=u.w*h/2;F[2*i+2]+=u.w*h/2}}
 for(const p of b.pts??[])F[2*at(p.x)]+=p.P;if(mom)F[2*at(mom.x)+1]+=mom.M;
 const load=F.slice(),big=1e13,sup=[...(b.fix?[0]:[]),...(b.sup??[]),...(b.fixR?[b.L]:[])],down=x=>(sink.find(s=>s.x===x)?.mm??0)/1000;
 for(const x of sup){const i=2*at(x);K[i][B]+=big;F[i]+=big*down(x);if((x===0&&b.fix)||(x===b.L&&b.fixR))K[i+1][B]+=big}
 for(let i=0;i<N;i++)for(let r=i+1;r<=Math.min(N-1,i+B);r++){const f=K[r][i-r+B]/K[i][B];if(f){for(let c=i;c<=Math.min(N-1,i+B);c++)K[r][c-r+B]-=f*K[i][c-i+B];F[r]-=f*F[i]}}
 const u=new Float64Array(N);for(let i=N-1;i>=0;i--){let s=F[i];for(let c=i+1;c<=Math.min(N-1,i+B);c++)s-=K[i][c-i+B]*u[c];u[i]=s/K[i][B]}
 const end=(i,p)=>el(i)[p].reduce((s,k,q)=>s+k*u[2*i+q],0);   // 第 i 段的桿端力：p＝1 左端力矩、3 右端力矩（順時針）
 const n=xs.length-1;
 return{th:x=>u[2*at(x)+1],v:x=>u[2*at(x)],cwR:x=>end(at(x),1),cwL:x=>end(at(x)-1,3),
  R:x=>{const i=at(x);return load[2*i]-(i<n?end(i,0):0)-(i>0?end(i-1,2):0)}};
}
// 平面剛架：一般的勁度法（軸向幾乎不伸縮），載重直接加在細分後的節點上，不使用固端彎矩與傾角變位公式。
// f 的格式同第 21 課；k＝梁（水平桿）的 EI 倍率。回傳節點位移與桿端彎矩（順時針為正），EI 取 1e4
function frameFE(f,k=1){
 const EI=1e4,EA=1e8,id={},pos=[];let N=0;
 // 每個節點 3 個自由度：向右、向上、逆時針轉角；鉸接節點讓每根桿有自己的轉角
 const node=(x,y)=>(pos.push([x,y]),N+=3,N-3);for(const n in f.n)id[n]=node(...f.n[n]);
 const els=[],F=[],ends={};
 for(const m of f.m){
  const [a,b]=[f.n[m[0]],f.n[m[1]]],len=Math.hypot(b[0]-a[0],b[1]-a[1]),w=f.w?.[m]??0,P=f.P?.[m]??0,n=w?40:P?2:1,ei=EI*(a[1]===b[1]?k:1);let q=[id[m[0]],id[m[0]]+1,(f.hinge??[]).includes(m[0])?N++:id[m[0]]+2];
  for(let i=1;i<=n;i++){const z=i/n,last=i===n,d=last?id[m[1]]:node(a[0]+(b[0]-a[0])*z,a[1]+(b[1]-a[1])*z),r=[d,d+1,last&&(f.hinge??[]).includes(m[1])?N++:d+2];
   const e={dof:[...q,...r],L:len/n,c:(b[0]-a[0])/len,s:(b[1]-a[1])/len,ei};els.push(e);if(i===1)ends[m]=[e];if(last)ends[m][1]=e;
   if(w){F.push([q[1],-w*len/n/2],[r[1],-w*len/n/2])}if(P&&i===1)F.push([r[1],-P]);q=r}
 }
 const ke=e=>{const {L,c,s,ei}=e,a=EA/L,b=12*ei/L**3,g=6*ei/L**2,h=4*ei/L,j=2*ei/L,l=[[a,0,0,-a,0,0],[0,b,g,0,-b,g],[0,g,h,0,-g,j],[-a,0,0,a,0,0],[0,-b,-g,0,b,-g],[0,g,j,0,-g,h]],t=[[c,s,0,0,0,0],[-s,c,0,0,0,0],[0,0,1,0,0,0],[0,0,0,c,s,0],[0,0,0,-s,c,0],[0,0,0,0,0,1]];
  const lt=l.map(r=>t[0].map((_,q)=>r.reduce((x,v,i)=>x+v*t[i][q],0)));return t[0].map((_,p)=>t[0].map((_,q)=>lt.reduce((x,r,i)=>x+t[i][p]*r[q],0)))};
 const K=Array.from({length:N},()=>new Float64Array(N+1));for(const e of els){e.k=ke(e);e.dof.forEach((i,p)=>e.dof.forEach((j,q)=>{K[i][j]+=e.k[p][q]}))}
 for(const [i,v] of F)K[i][N]+=v;for(const [n,v] of Object.entries(f.H??{}))K[id[n]][N]+=v;
 const hold=[];for(const n of Object.keys(f.fix??{}))hold.push(id[n],id[n]+1,id[n]+2);for(const n of f.pin??[])hold.push(id[n],id[n]+1);for(const n of f.hinge??[])hold.push(id[n]+2);
 for(const i of hold)K[i][i]+=1e14;
 // 對稱正定矩陣，直接消去；只處理非零的列，速度快很多
 for(let i=0;i<N;i++)for(let r=i+1;r<N;r++){const q=K[r][i]/K[i][i];if(q)for(let c=i;c<=N;c++)K[r][c]-=q*K[i][c]}
 const u=new Float64Array(N);for(let i=N-1;i>=0;i--){let s=K[i][N];for(let c=i+1;c<N;c++)s-=K[i][c]*u[c];u[i]=s/K[i][i]}
 const M=(e,p)=>-e.k[p].reduce((s,v,q)=>s+v*u[e.dof[q]],0);
 return{x:n=>u[id[n]],down:n=>-u[id[n]+1],th:n=>-u[id[n]+2],M:(m)=>{const e=ends[m]??ends[m[1]+m[0]];return ends[m]?M(e[0],2):M(e[1],5)},EI};
}
// 挫屈：每種端部條件直接積分 y''''＋k²y''＝0，找出邊界條件行列式第一次變號的 kL，再換算有效長度係數
function buckleK(type){
 const at1=k=>{ // 底部兩種獨立起始狀態 → 頂部狀態 [y,y',y'',y''']
  const st=type===0?[[0,1,0,0],[0,0,0,1]]:[[0,0,1,0],[0,0,0,1]];
  return st.map(s=>{let y=[...s];const n=400,h=1/n,d=v=>[v[1],v[2],v[3],-k*k*v[2]],ad=(p,q,c)=>p.map((v,i)=>v+c*q[i]);for(let i=0;i<n;i++){const a=d(y),b=d(ad(y,a,h/2)),c=d(ad(y,b,h/2)),e=d(ad(y,c,h));y=y.map((v,j)=>v+h/6*(a[j]+2*b[j]+2*c[j]+e[j]))}return y})};
 const g=k=>{const [a,b]=at1(k),bc={0:v=>[v[0],v[2]],1:v=>[v[2],v[3]+k*k*v[1]],2:v=>[v[0],v[1]],3:v=>[v[0],v[2]]}[type],[p,q]=[bc(a),bc(b)];return p[0]*q[1]-p[1]*q[0]};
 let a=.5,ga=g(a);for(let k=.6;k<8;k+=.1){const gb=g(k);if(ga*gb<0){let lo=k-.1,hi=k;for(let i=0;i<40;i++){const m=(lo+hi)/2;g(lo)*g(m)<=0?hi=m:lo=m}return Math.PI/lo}
  ga=gb}
 // 兩端固定時行列式只相切不變號，改找最小值
 let m=[1e9];for(let k=5;k<7.5;k+=.001){const v=Math.abs(g(k));if(v<m[0])m=[v,k]}return Math.PI/m[1];
}
// 單位力在 x 時的反力、C 斷面剪力與彎矩：用另一側的自由體計算
const probe=(L,c,e,x)=>{const s=statics({L:L+e,sup:[0,L],pts:[{P:1,x}]});return[s.R[0],s.V(c+1e-9*(x<=c?1:-1)),s.M(c)]};
// 單位力逐節點放在下弦，用勁度法求桿力
const trussLine=(t,m)=>Object.fromEntries(Object.keys(t.n).filter(k=>t.n[k][1]===0).map(k=>[k,trussFE({...t,load:{[k]:1}}).f[m]]));
// 每 1 mm 一層，往下累加土重和水壓
const soil=(ls,dw,z)=>{let s=0,u=0;const h=.001,n=Math.round(z/h);for(let i=0;i<n;i++){const y=(i+.5)*h;let t=0;const l=ls.find(l=>(t+=l.h)>y);s+=l.g*h;if(y>dw)u+=9.81*h}return{s,u}};
// 二分法求根（f 遞增）
const root0=(f,lo,hi)=>{for(let i=0;i<60;i++){const m=(lo+hi)/2;f(m)>0?hi=m:lo=m}return(lo+hi)/2};
// 孔隙比減少量：把應力切成小步累加，每步依目前應力決定斜率
const squash=(a,b,sc,Cc,Cr)=>{const n=1000,part=(p,q,C)=>q>p?integ(s=>C/Math.LN10/s,p,q,n):0;return part(a,Math.min(b,Math.max(a,sc)),Cr)+part(Math.max(a,sc),b,Cc)};
// 考題附的 U–Tv 公式，反過來由 Tv 求 U（%）
const uT=t=>root0(U=>(U<=60?Math.PI*U*U/4e4:1.781-.933*Math.log(100-U)/Math.LN10)-t,0,100-1e-9);
// 逐角度掃描斷面上的正應力與剪應力，找出 f 最大的方向（角度＝與水平面的夾角）
const worst=(f,s1,s3)=>{let m=[-1e9,0];const go=(a,b,h)=>{for(let q=a;q<=b;q+=h){const r=rad(q),c=Math.cos(r),s=Math.sin(r),v=f(s1*c*c+s3*s*s,(s1-s3)*s*c);if(v>m[0])m=[v,q]}};go(1,89,1);go(m[1]-1,m[1]+1,.02);return m};
// 試楔形法：滑動面角度逐一試，主動取最大推力、被動取最小抵抗。W＝½γH²
const wedge=(W,f,s)=>{let m=s>0?0:1e9,at=0;const P=q=>W/Math.tan(rad(q))*Math.tan(rad(q-s*f)),go=(a,b,h)=>{for(let q=a;q<=b;q+=h){const v=P(q);if(q-s*f<89.9&&q-s*f>0&&(s>0?v>m:v<m)){m=v;at=q}}};go(s>0?f+1:2,s>0?89:88-f,1);go(at-1,at+1,.02);return m};
// 建築物基礎構造設計規範表 4.3-1，在這裡重新抄一次 [Nc, Nq, Nγ]
const NT={20:[7.9,3.9,2],25:[9.9,5.6,3.3],28:[11.4,7.1,4.4],30:[15.3,9.8,6.6],32:[20.9,14.1,10.6],34:[29.3,20.8,17.8]};
// RC 梁：先猜中性軸，混凝土切薄片加總壓力，直到跟鋼筋拉力相等；力矩對受壓邊緣取
const fiber=(d,As)=>{const b1=Math.min(.85,Math.max(.65,.85-(d.fc-280)/1400)),n=400,sum=c=>{const h=c*b1/n;let F=0,M=0;for(let i=0;i<n;i++){const q=.85*d.fc*d.b*h;F+=q;M+=q*(i+.5)*h}return[F,M]},st=c=>As*Math.min(d.fy,2.04e6*.003*(d.d-c)/c);
 const c=root0(c=>sum(c)[0]-st(c),.01,d.d),et=.003*(d.d/c-1);return{a:b1*c,et,M:(st(c)*d.d-sum(c)[1])/1e5,phi:Math.min(.9,Math.max(.65,.65+(et-.002)/.012))}};
// 任意斷面切薄片（寬度改變處 hf 一定是分界）：w(y)＝深度 y 處的寬、bars＝[[面積, 深度]…]、c＝中性軸。回傳軸力 P（tf，壓為正）和對深度 ref 的彎矩 M（tf·m）
const b1of=f=>Math.min(.85,Math.max(.65,.85-(f-280)/1400)),phiOf=(d,c)=>Math.min(.9,Math.max(.65,.65+(.003*(d/c-1)-.002)/.012));
const fib=(d,w,c,ref)=>{const a=Math.min(d.H,b1of(d.fc)*c),t=Math.min(a,d.hf??a),n=20;let P=0,M=0;for(const [p,r] of [[0,t],[t,a]])for(let i=0;i<n&&r>p;i++){const h=(r-p)/n,y=p+(i+.5)*h,q=.85*d.fc*w(y)*h;P+=q;M+=q*(ref-y)}for(const [A,y] of d.bars){const f=Math.max(-d.fy,Math.min(d.fy,2.04e6*.003*(1-y/c)))-(y<a?.85*d.fc:0);P+=A*f;M+=A*f*(ref-y)}return{P:P/1e3,M:M/1e5}};
// 純彎曲：找軸力等於 0 的中性軸
const flex=(d,w)=>{const s={...d,H:d.d*1.2},c=root0(c=>fib(s,w,c,0).P,.05,d.d),M=fib(s,w,c,0).M;return{a:b1of(d.fc)*c,c,phiM:phiOf(d.d,c)*M,M}};
// 45° 裂縫從不同位置穿過，平均切到幾組箍筋
const cut=(d,s)=>{let n=0;for(let i=0;i<4000;i++){const o=(i+.5)/4000*s;n+=Math.floor((d+o)/s)}return n/4000};
// 有效慣性矩：用柔度（1/I）加權的寫法；撓度：單位力法積分
const ieff=(M,d)=>{const r=Math.min(1,2*d.Mcr/3/M)**2;return M<=2*d.Mcr/3?d.Ig:1/(r/d.Ig+(1-r)/d.Icr)};
const sag=(w,L,E,I)=>2*integ(x=>w*x*(L-x)/2*x/2,0,L/2,1000)*1e5*1e4/(E*I);
// 每課每題型的獨立驗算，回傳各格的期望值
// 鋼結構：斷面用切片積分；挫屈改用尤拉應力 Fe 的寫法；彈性分析直接對每支螺栓或每小段銲道求和
const hsl=d=>{const h=d.d-2*d.tf,w=y=>y<d.tf||y>d.d-d.tf?d.b:d.tw,seg=(f,n=400)=>integ(f,0,d.tf,n)+integ(f,d.tf,d.d/2,n);return{A:2*seg(w),Z:2*seg(y=>w(y)*(d.d/2-y)),I:2*seg(y=>w(y)*(d.d/2-y)**2,2000),h}};
const Es=2040,feul=s=>Math.PI**2*Es/s/s,lrfd=(s,Fy)=>{const e=feul(s);return Fy/e<=2.25?Fy*Math.exp(-.419*Fy/e):.877*e},asdF=(s,F)=>{const cc=Math.PI*Math.sqrt(2*Es/F),z=s/cc;return z<1?(F-F*F/4/feul(s))/(1.6666667+.375*z-.125*z*z*z):feul(s)*12/23};
const lerp=(x,a,b,p,q)=>x<=a?p:p+(q-p)*(x-a)/(b-a);
// 各點受力：pts＝[[x,y,長度或 1]…]，載重 V 往下、作用在 x = X；回傳形心、極慣性矩、最大合力
const eccf=(pts,V,X)=>{let n=0,sx=0,sy=0;for(const [x,y,l] of pts){n+=l;sx+=x*l;sy+=y*l}const cx=sx/n,cy=sy/n;let J=0;for(const [x,y,l] of pts)J+=((x-cx)**2+(y-cy)**2)*l;const M=V*(X-cx);let R=0;for(const [x,y] of pts)R=Math.max(R,Math.hypot(M*(y-cy)/J,V/n+M*(x-cx)/J));return{cx,J,R,n}};
const weldPts=(b,h,n=4000)=>[...[0,h].flatMap(y=>Array.from({length:n},(_,i)=>[(i+.5)/n*b,y,b/n])),...Array.from({length:n},(_,i)=>[0,(i+.5)/n*h,h/n])];
const tearF=(d,h)=>{const L=d.e+(d.n-1)*d.p,gv=L*d.t,nv=gv-(d.n-.5)*h*d.t,gt=d.c*d.t,nt=gt-h*d.t/2,rup=.6*d.Fu*nv+d.Fu*nt;return .75*Math.min(rup,d.Fu*nt>=.6*d.Fu*nv?.6*d.Fy*gv+d.Fu*nt:.6*d.Fu*nv+d.Fy*gt)};
// 工程測量：坐標改用複數旋轉、誤差改用數值微分、曲線改用逐段前進，和課程的公式走不同的路
const go=(p,az,s)=>{let u=0,v=1;for(let i=0;i<4;i++){const c=Math.cos(rad(az/4)),k=Math.sin(rad(az/4));[u,v]=[u*c+v*k,v*c-u*k]}return[p[0]+s*u,p[1]+s*v]};
const bear=(a,b)=>{let lo=0,at=1e9;const x=b[0]-a[0],y=b[1]-a[1];for(const st of [1,.01,1e-4,1e-6]){const c=at===1e9?180:lo;const n=at===1e9?180:110;let bs=-1e18,ba=0;for(let i=-n;i<=n;i++){const q=rad(c+i*st),v=x*Math.sin(q)+y*Math.cos(q);if(v>bs){bs=v;ba=c+i*st}}lo=ba;at=0}return(lo+360)%360};
const spread=(f,xs,ss)=>Math.sqrt(xs.reduce((s,x,i)=>{const h=Math.max(1e-6,Math.abs(x)*1e-5),g=k=>f(xs.map((v,j)=>j===i?v+k*h:v));return s+((g(1)-g(-1))/(2*h)*ss[i])**2},0));
// 圓弧：沿曲線走 l，用很多小段直線加總
const walk=(l,kap,n=4000)=>{let x=0,y=0,q=0;const h=l/n;for(let i=0;i<n;i++){q+=kap((i+.5)*h)*h/1;const m=q-kap((i+.5)*h)*h/2;x+=Math.cos(m)*h;y+=Math.sin(m)*h}return[x,y]};
const fan=p=>Math.abs(p.slice(1,-1).reduce((s,q,i)=>{const r=p[i+2],o=p[0];return s+(q[0]-o[0])*(r[1]-o[1])-(r[0]-o[0])*(q[1]-o[1])},0))/2;
const lsq=(xs,ps)=>{const g=x=>xs.reduce((s,v,i)=>s+ps[i]*(x-v),0),x=root0(g,Math.min(...xs)-1,Math.max(...xs)+1);return[x,Math.sqrt(xs.reduce((s,v,i)=>s+ps[i]*(x-v)**2,0)/(xs.length-1)/ps.reduce((a,b)=>a+b))]};
const CHECK={
'01-units-trig':[
 d=>[d.fc*9.80665/100,d.P*1000*9.80665/1000],               // kgf/cm² → N/mm²；tf → kN
 d=>{const t=rad(d.fromVertical?90-d.a:d.a),y=d.F*Math.tan(t)/Math.sqrt(1+Math.tan(t)**2);return[Math.sqrt(d.F**2-y*y),y]},
 d=>{const c=Math.sqrt(d.a**2+d.b**2);return[c,Math.acos(d.a/c)/Math.PI*180]}],
'02-slope-derivative':[
 d=>[d.a-d.b*(d.x1+d.x2)],
 d=>{const f=x=>d.a*x**3-d.b*x*x+d.c*x+d.n,h=1e-4;return[(f(d.x+h)-f(d.x-h))/2/h]},
 d=>{let m=-1,at=0;for(let i=0;i<=40000;i++){const x=20*i/40000,y=d.a*x-d.b*x*x;if(y>m+1e-12){m=y;at=x}}return[at,m]}],
'03-area-integral':[
 d=>[integ(x=>d.a*x*x+d.b*x+d.c,d.p,d.q)],
 ...[0,1].map(()=>d=>{const w=x=>d.w1+(d.w2-d.w1)*x/d.L,W=integ(w,0,d.L);return[W,integ(x=>w(x)*x,0,d.L)/W]})],
'04-moment-fbd':[
 d=>[d.x1*d.F1+d.x2*-d.F2],                                  // 外積 x·Fy
 ...[0,1].map(()=>d=>{const s=statics(d.beam);return[s.R[0],s.Mfix]})],
'05-reactions':[0,1,2].map(()=>d=>statics(d.beam).R),
'06-shear-moment':[
 d=>{const s=statics(d.beam);return[s.V(d.at-1e-6),s.V(d.at+1e-6),s.M(d.at)]},
 ...[0,1].map(i=>d=>{const s=statics(d.beam),L=d.beam.L;
  // 二分法找 V 由正變負的位置
  let a=1e-9,b=L-1e-9;for(let k=0;k<50;k++){const m=(a+b)/2;s.V(m)>0?a=m:b=m}
  return[s.R[0],a,s.M(a)]})],
'07-axial-torsion':[
 d=>{const A=4*integ(x=>Math.sqrt(d.d*d.d/4-x*x),0,d.d/2,4000),s=d.P*1000/A;return[s,s/200000*d.L*1000]},
 d=>{const J=integ(x=>2*Math.PI*x**3,d.d/2,d.D/2),g=d.T*1e6/(80000*J);return[80000*g*d.D/2,g*d.L*1000*180/Math.PI]},
 d=>{let a=0,b=.1;for(let k=0;k<60;k++){const e=(a+b)/2;(200000*d.As+25000*d.Ac)*e<d.P*1000?a=e:b=e}return[200000*a*d.As/1000,25000*a]}],
'08-section-properties':[
 ...[0,1].map(()=>d=>{const s=slices(d.rs);return[s.I,s.I/(s.H/2)]}),
 d=>{const s=slices(d.rs);return[s.yb,s.I]}],
'09-bending-stress':[
 d=>{const s=slices(d.rs),M=statics(d.beam).M(d.beam.L/2);return[M,M*1e6*(s.H-s.yb)*10/(s.I*1e4)]},
 d=>{const s=slices(d.rs),f=y=>d.M*1e6*(s.yb-y)*10/(s.I*1e4);return[f(0),f(s.H)]},
 // 把 P 換成底面線性應力 a+bx，用合力與合力矩平衡反推
 d=>{const h=d.h*10,b=d.b*10,a=-d.P*1000/(b*h),k=-d.P*1000*d.e*10/integ(x=>b*x*x,-h/2,h/2);return[a+k*h/2,a-k*h/2]}],
'10-shear-stress':[
 d=>{const s=slices(d.rs),V=statics(d.beam).R[0];return[V,V*1000*s.Q(s.yb)*1e3/(s.I*1e4*s.width(s.yb)*10)]},
 ...[0,1].map(()=>d=>{const s=slices(d.rs),y=s.yb+d.y,Q=s.Q(y);return[Q,d.V*1000*Q*1e3/(s.I*1e4*s.width(y)*10)]})],
'11-mohr-circle':[
 d=>{const s=scan(d);return[s.hi[0],s.lo[0]]},
 d=>{const s=scan(d);return[s.tm,s.hi[1]]},
 d=>{const p=plane(d,d.th);return[p.n,p.t]}],
'12-beam-deflection':[
 d=>{const v=deflect(d.beam,d.E,slices([{b:d.b,h:d.h,y:0}]).I);return[v,d.beam.L*1000/v]},
 ...[0,1].map(()=>d=>{const I=slices([{b:d.b,h:d.h,y:0}]).I;return[deflect({...d.beam,udl:[]},d.E,I),deflect(d.beam,d.E,I)]})],
'13-column-buckling':[
 d=>{const I=4*integ(x=>x*x*2*Math.sqrt(d.d*d.d/4-x*x),0,d.d/2,4000)/2,KL=d.k*d.L;return[KL,d.E*1000*I*(Math.PI/(KL*1000))**2/1000]},
 // 強軸：半波＝全長；弱軸：中間被撐住，半波＝一半
 d=>[[d.Ix,d.L],[d.Iy,d.L/2]].map(([I,l])=>2e8*I*1e-8*(Math.PI/l)**2),
 d=>{const P=2e8*d.I*1e-8*(Math.PI/(d.k*d.L))**2,s=P*1000/(d.A*100);return[Math.PI*Math.sqrt(2e5/s),s]}],
'14-truss':[0,1,2].map(()=>d=>{const f=trussFE(d.t).f;return d.ask.map(m=>f[m])}),
'15-virtual-work':[
 d=>{const v=trussFE(d.t,d.A*200).down(d.node);return[v*d.A*200,v*1000]},
 d=>{const f=beamFE({...d.beam},d.EI);return[f.v(d.beam.L)*1000,f.th(d.beam.L)*1000]},
 // 沿著柱、梁走一遍，每一小段的曲率累加成轉角，再累加成位移
 d=>{let th=0,x=0,y=0;const n=4000,M=d.P*d.a;for(let i=0;i<n;i++){const h=d.h/n;x+=(th+M/d.EI*h/2)*h;th+=M/d.EI*h}
  for(let i=0;i<n;i++){const h=d.a/n,m=d.P*(d.a-(i+.5)*h);y+=(th+m/d.EI*h/2)*h;th+=m/d.EI*h}return[y*1000,x*1000]}],
'16-force-method':[
 ...[0,1].map(()=>d=>{const f=beamFE(d.beam);return[f.R(d.beam.L),-f.cwR(0)]}),
 d=>{const L=d.beam.L/2,f=beamFE(d.beam,d.EI,{sink:[{x:L,mm:d.mm}]});return[f.R(L),f.cwR(L)]}],
'17-slope-deflection':[
 d=>{const f=beamFE(d.beam);return[f.cwR(0),f.cwL(d.beam.L)]},
 d=>{const f=beamFE(d.beam),B=d.beam.sup[0];return[f.th(B)*1e4,f.cwL(B),f.cwR(0)]},
 d=>{const f=beamFE(d.beam,d.EI,{sink:[{x:d.beam.L,mm:d.mm}]});return[f.cwR(0),f.cwL(d.beam.L)]}],
'18-moment-distribution':[
 d=>{const B=d.beam.sup[0],f=beamFE(d.beam,1e4,{mom:{x:B,M:d.M0},ei:x=>x<B?1:d.k});return[f.cwL(B)/d.M0,f.cwR(0)]},
 d=>{const f=beamFE(d.beam),B=d.beam.sup[0];return[f.cwL(B),f.cwR(0)]},
 d=>{const [,B,C]=d.beam.sup,f=beamFE(d.beam),l=(C-B)/2,w=d.beam.udl[0].w;return[f.cwL(B),f.cwR(B)+(f.R(0)+f.R(B)-w*B)*l-w*l*l/2]}],
'19-influence-beam':[
 d=>{const [a,,m]=probe(d.L,d.c,0,d.x),q=probe(d.L,d.c,0,d.x)[1];return[a,q,m]},
 // 整台車從頭走到尾，每 5 mm 算一次
 d=>{const m=x=>x<0||x>d.L?0:probe(d.L,d.c,0,x)[2];let best=0;for(let x=-d.s;x<=d.L;x+=.005)best=Math.max(best,d.p1*m(x)+d.p2*m(x+d.s));return[m(d.c),best]},
 // 把梁切成小段，逐段判斷活載重要不要放
 d=>{const n=4000,h=(d.L+d.e)/n;let hi=0,lo=0;for(let i=0;i<n;i++){const m=probe(d.L,d.c,d.e,(i+.5)*h)[2]*h;hi+=d.d*m+d.l*Math.max(0,m);lo+=d.d*m+d.l*Math.min(0,m)}return[hi,lo]}],
'20-influence-truss':[
 d=>{const f=trussLine(d.t,d.m),a=d.t.n.B[0];return[f[d.node],Object.values(f).reduce((s,v)=>s+v,0)*a*d.w]},
 d=>{const f=trussLine(d.t,d.m);return[f[d.l],f[d.r],d.p*Math.max(...Object.values(f))]},
 d=>d.ms.map(m=>trussLine(d.t,m).G)],
'21-frame':[
 d=>{const f=frameFE(d.f);return[f.th('B')*f.EI,f.M('BA'),f.M('AB')]},
 d=>{const f=frameFE(d.f,d.k);return[f.x('B')*f.EI/d.f.n.B[1],f.M('AB'),f.M('BC')]},
 d=>{const f=frameFE(d.f);return[f.down('B')*f.EI,f.M('AB'),f.M('DC')]}],
'22-soil-phases':[
 // 用 S e ＝ w Gs 與單位重反推，跟教材直接分體積的路徑不同
 d=>{const w=(d.M-d.Md)/d.Md,gd=d.Md/d.V,e=d.Gs/gd-1;return[w*100,e,w*d.Gs/e*100]},
 // 取 1 m³ 的土，逐項秤重
 d=>{const Vs=1/(1+d.e),Ws=Vs*d.Gs*9.81;return[Ws,Ws*(1+d.w/100),Ws+(1-Vs)*9.81]},
 d=>{const n=x=>x/(1+x),s=d.V*(1-n(d.e2));return[s/(1-n(d.e1)),s*d.Gs*9.81*(d.w2-d.w1)/100]}],
'23-effective-stress':[
 d=>{const p=soil(d.ls,d.dw,d.ls[0].h+d.ls[1].h);return[p.s+d.q,p.u,p.s+d.q-p.u]},
 d=>[d.d1,d.d2].map(w=>{const p=soil([{h:w,g:d.g},{h:99,g:d.gs}],w,d.z);return p.s-p.u}),
 // 上浮力＝排開的水重（阿基米德）
 d=>{const vol=d.a*d.b*(d.D-d.dw),U=vol*9.81;return[U/d.a/d.b,U,d.q*d.a*d.b/U]}],
'24-seepage':[
 d=>{const i=d.h/d.L,v=d.Q/(d.t*60)/d.A;return[i,v/i*1000]},
 // 給單位坡降算流量；再逐層累加水頭損失
 d=>{const D=d.ls.reduce((s,l)=>s+l.h,0);let q=0,loss=0;for(const l of d.ls){q+=l.k*l.h;loss+=l.h/l.k}return[q/D,1/(loss/D)]},
 // 由總水頭求 A 點水壓，再用總應力去減；安全係數＝坡降還能放大幾倍才讓底部有效應力歸零
 d=>{const w=1.5,at=(z,h)=>w*9.81+d.gs*z-9.81*(w+z+h*z/d.L);let lo=0,hi=50;for(let i=0;i<60;i++){const m=(lo+hi)/2;at(d.L,d.h*m)>0?lo=m:hi=m}return[d.h/d.L,lo,at(d.z,d.h)]}],
'25-consolidation-settlement':[
 d=>{const p=soil([{h:d.hs,g:d.g},{h:99,g:d.gs}],d.hs,d.hs+d.H/2),s=p.s-p.u;return[s,squash(s,s+d.q,0,d.Cc,0)/(1+d.e0)*d.H*1000]},
 d=>{const e=squash(d.s0,d.s0+d.q,d.sc,d.Cc,d.Cr);return[e,e/(1+d.e0)*d.H*1000]},
 // 先猜 Cc 再用積分對到試驗的孔隙比
 d=>{const Cc=root0(c=>squash(d.s1,d.s2,0,c,0)-(d.e1-d.e2),0,3),st=1-(1+d.e2)/(1+d.e1);return[Cc,st*d.H*1000,st/(d.s2-d.s1)*1e4]}],
'26-consolidation-time':[
 d=>{const h=d.two?d.H/2:d.H,T=root0(x=>uT(x)-d.U+1e-6,0,3);return[h,T,root0(y=>uT(d.cv*y/h**2)-d.U+1e-6,0,500)]},
 d=>{const T=d.cv*d.t/(d.two?d.H/2:d.H)**2,U=uT(T);return[T,U,U*d.S/100]},
 // 由試體反推 cv，再算現場
 d=>{const a=d.hl/2,h=d.two?d.H/2:d.H,cv=.2*(a/100)**2/(d.tm/1440);return[a,h,.2*h*h/cv]}],
'27-shear-strength':[
 d=>{const f=root0(q=>(d.b-d.a)*Math.tan(q)-(d.tb-d.ta),0,1.4);return[f*180/Math.PI,d.ta-d.a*Math.tan(f),d.ta+(d.s-d.a)*Math.tan(f)]},
 // 每個方向的 τ ÷ σ′ 取最大，就是 tan φ′
 d=>{const a=d.s3+d.d-d.U,b=d.s3-d.U;return[b,a,Math.atan(worst((s,t)=>t/s,a,b)[0])*180/Math.PI]},
 // σ₁ 慢慢加，直到某個方向的剪應力剛好等於 c ＋ σ tan φ
 d=>{const k=Math.tan(rad(d.ph)),g=(s,t)=>t-d.c-s*k,s1=root0(x=>worst(g,x,d.s3)[0],d.s3,5000),[,th]=worst(g,s1,d.s3);return[s1,th,(s1-d.s3)/2*Math.sin(2*rad(th))]}],
'28-earth-pressure':[
 d=>{const W=d.g*d.H*d.H/2,Pa=wedge(W,d.f,1),Pp=wedge(W,d.f,-1);return[Pa,Pp,integ(z=>Pa*2*z/d.H**2*(d.H-z),0,d.H)]},
 d=>{const K=wedge(1,d.f,1),n=6000,h=d.H/n;let s=0,w=0,v=d.q;for(let i=0;i<n;i++){const z=(i+.5)*h,y=z>d.dw?d.gs-9.81:d.g;v+=y*h/2;s+=K*v*h;v+=y*h/2;w+=9.81*Math.max(0,z-d.dw)*h}return[s,w,s+w]},
 // 牆切成水平薄片，逐片算重量與對前趾的力矩
 d=>{const n=2000,h=d.H/n;let W=0,M=0;for(let i=0;i<n;i++){const y=(i+.5)*h,w=d.B-(d.B-d.a)*y/d.H,q=w*h*d.gc;W+=q;M+=q*(d.B-w/2)}const Pa=wedge(d.g*d.H*d.H/2,d.f,1);return[W,M/(Pa*d.H/3),d.mu*W/Pa]}],
'29-bearing-capacity':[
 d=>{const [c,q,g]=NT[d.f],s=d.g*d.D,u=d.c*c+s*q+d.g1*d.B*g/2;return[u,u/3+s*2/3]},
 d=>{const [,q,g]=NT[d.f],F=1+.1*wedge(1,d.f,-1),s=d.g*d.D,u=F*(s*q+d.g*d.B*g/2);return[F,u,(u/3+s*2/3)*d.B**2]},
 d=>{const s=d.g*d.D,n=5.3*d.cu*(1+.2*d.B/d.L);return[n+s,n*d.B*d.L/(d.Q-s*d.B*d.L)]}],
'30-rc-beam':[
 d=>{const q=fiber(d,d.As);return[q.a,q.et*1000,q.phi*q.M]},
 d=>{const As=root0(x=>.9*fiber(d,x).M-d.Mu,.1,.0214*d.b*d.d);return[fiber(d,As).a,As,d.b*d.d*Math.max(14,.8*d.fc**.5)/d.fy]},
 d=>{const q=fiber(d,d.As);return[q.et*1000,q.phi,q.phi*q.M]}],
'31-doubly-beam':[
 d=>{const q=flex({...d,bars:[[d.As1,d.d1],[d.As,d.d]]},()=>d.b);return[q.a,.003*(1-d.d1/q.c)*1000,q.phiM]},
 d=>{const q=flex({...d,bars:[[d.As1,d.d1],[d.As,d.d]]},()=>d.b);return[q.c,.003*(1-d.d1/q.c)*2.04e6,q.phiM]},
 // 中性軸固定在應變 0.005 的位置，慢慢加上層鋼筋直到彎矩夠
 d=>{const c=d.d*3/8,g=A=>fib({...d,H:d.d,bars:[[A,d.d1]]},()=>d.b,c,d.d),A=root0(A=>.9*g(A).M-d.Mu,0,200);return[.9*g(0).M,A,g(A).P/d.fy*1000]}],
'32-t-beam':[
 d=>{const one=d.side?Math.min(d.hf*6,d.sw/2,d.ln/12):Math.min(d.hf*8,d.sw/2,d.ln/8),bf=d.bw+one+(d.side?0:one),q=flex({...d,bars:[[d.As,d.d]]},y=>y<d.hf?bf:d.bw);return[bf,q.a,q.phiM]},
 d=>{const q=flex({...d,bars:[[d.As,d.d]]},y=>y<d.hf?d.bf:d.b),f=y=>y<d.hf?d.bf-d.b:0;return[fib({...d,H:d.d,bars:[]},f,d.d*2,0).P,q.a,q.phiM]},
 d=>{const g=A=>flex({...d,bars:[[A,d.d]]},y=>y<d.hf?d.bf:d.b),A=root0(A=>g(A).phiM-d.Mu,1,120);return[g(A).a,A,d.b*d.d*Math.max(14,.8*d.fc**.5)/d.fy]}],
'33-shear':[
 d=>{const c=.53*Math.sqrt(d.fc*(d.b*d.d)**2)/1e3,v=cut(d.d,d.s)*d.Av*d.fy/1e3;return[c,v,(c+v)*3/4]},
 // 間距從大到小試，第一個全部條件都過的就是上限
 d=>{const u=Math.sqrt(d.fc)*d.b*d.d/1e3,V=d.Vu*4/3-.53*u;let s=60;while(s>(V>1.06*u?Math.min(30,d.d/4):d.d/2)||d.Av/s<.2*Math.sqrt(d.fc)*d.b/d.fy||d.Av/s<3.5*d.b/d.fy)s-=.004;return[V,root0(s=>d.Vu-.75*(.53*u+d.d/s*d.Av*d.fy/1e3),.5,200),s]},
 d=>{const u=Math.sqrt(d.fc)*d.b*d.d/1e3,V=x=>integ(()=>d.w,x,d.L/2),v=V(d.d/100);return[v,root0(s=>v-.75*(.53*u+d.d/s*d.Av*d.fy/1e3),.5,200),root0(x=>.75*.265*u-V(x),0,d.L/2)]}],
'34-column':[
 d=>{let s=1;while(s+.005<=16*d.db&&s+.005<=48*d.dt&&s+.005<=d.b&&s+.005<=d.h)s+=.005;return[d.Ast*100/(d.b*d.h),.65*.8*fib({...d,H:d.h,bars:[[d.Ast,d.h/2]]},()=>d.b,1e7,0).P,s]},
 d=>{const q=fib({...d,H:d.h,bars:[[d.As1,d.d1],[d.As,d.d]]},()=>d.b,d.c,d.h/2);return[.003*(d.d/d.c-1)*2.04e6,q.P,q.M]},
 d=>{const g=c=>fib({...d,H:d.h,bars:[[d.As1,d.d1],[d.As,d.d]]},()=>d.b,c,d.h/2),c=root0(c=>g(c).P-d.Pn,8,d.d);return[c*b1of(d.fc),phiOf(d.d,c),g(c).M]}],
'35-development':[
 // 從「平均握裹應力 × 表面積＝拉力」反推；係數在這裡重抄一次表 25.4.2.3
 d=>{const k=d.db>2?(d.good?5.3:3.5):(d.good?6.6:4.4),u=k*Math.sqrt(d.fc)/4/(d.top?1.3:1),l=d.fy*Math.PI*d.db**2/4/(u*Math.PI*d.db);return[Math.max(30,l),Math.max(30,l*1.3)]},
 d=>{const c=d.cv*2<d.sp?d.cv:d.sp/2,k=Math.min(2.5,c/d.db+40*d.Atr/d.s/d.n/d.db);return[c,k,Math.max(30,d.fy*d.db/3.5/Math.sqrt(d.fc)/k*(d.top?1.3:1)*(d.db<2?.8:1))]},
 d=>{const p=d.fc>=420?1:.6+d.fc/1050,l=Math.max(15,8*d.db,Math.sqrt(d.db**3/d.fc)*d.fy/23*d.pr*p);return[p,l,l+d.cv]}],
'36-serviceability':[
 // 中性軸：上下面積矩相等；慣性矩用積分；鋼筋應力由混凝土應變推
 d=>{const x=root0(x=>integ(y=>d.b*y,0,x)-d.n*d.As*(d.d-x),1,d.d),I=integ(y=>d.b*y*y,0,x,2000)+d.n*d.As*(d.d-x)**2,k=d.Ma*1e5/(I),f=d.n*k*(d.d-x);return[x,I,f,Math.min(84000/f,106400/f-2.5*d.cc)]},
 d=>{const M=w=>w*d.L**2/8,D=w=>sag(w,d.L,d.Ec,ieff(M(w),d));return[ieff(M(d.wD+d.wL),d),D(d.wD+d.wL),D(d.wD+d.wL)-D(d.wD)]},
 d=>{const xi=[[3,1],[6,1.2],[12,1.4],[60,2]].find(q=>q[0]===d.mo)[1],l=xi/(1+50*d.rho/100),a=l*(d.D+d.Lv*d.p/100);return[l,a,a+d.Lv]}],
 '37-steel-basics':[
  d=>{const u=[[1.4,0],[1.2,1.6]].map(([a,b])=>a*d.D+b*d.L).sort((a,b)=>b-a)[0];return[u,u/d.Fy/.9,(d.D+d.L)/d.Fy/.6]},
  d=>{const q=hsl(d);return[q.A,q.Z,q.Z*d.Fy/100]},
  d=>[d.b/d.tf/2,17*d.Fy**-.5,37*(d.Fy-.7)**-.5,(d.d-2*d.tf)/d.tw]],
 '38-tension':[
  d=>{const net=d.t*(d.w-d.n*(d.d+.3));return[.9*d.Fy*d.w*d.t,net,Math.min(.9*d.Fy*d.w*d.t,.75*d.Fu*net)]},
  d=>{const h=d.d+.3,w=2*(d.g+d.e),a=w-h-h,b=w-3*h+d.s**2/d.g/2;return[a,b,d.t*Math.min(a,b)]},
  d=>{const h=d.d+.3,f=.75*d.Fu*(d.n>=3?.85:.75)*(d.Ag-h*d.t),b=tearF(d,h);return[f,b,Math.min(.9*d.Fy*d.Ag,f,b)]}],
 '39-compression':[
  d=>{const s=Math.max(d.L/d.rx,d.L/d.m/d.ry)*d.K*100;return[s,Math.sqrt(d.Fy/feul(s)),.85*d.A*lrfd(s,d.Fy)]},
  d=>{const f=asdF(d.L*100/d.r,d.Fy);return[Math.sqrt(2*Math.PI**2*Es/d.Fy),f,f*d.A]},
  d=>{let I=1e9;for(let q=0;q<180;q+=.25){const c=Math.cos(rad(q)),s=Math.sin(rad(q));I=Math.min(I,d.I*c*c+d.I*s*s-2*d.Ixy*s*c)}const r=Math.sqrt(I/d.A),k=d.bt*Math.sqrt(d.Fy),Q=k<=20?1:k<40?1.34-.017*k:1100/k**2,f=asdF(d.L/r,Q*d.Fy);return[r,Q,f,f*d.A]}],
 '40-steel-beam':[
  d=>{const Mp=d.Fy*d.Zx,Lp=80*d.ry*d.Fy**-.5,Cb=Math.min(2.3,(.3*d.k+1.05)*d.k+1.75);return[Lp,Cb,.009*Math.min(Mp,Cb*lerp(d.Lb,Lp,d.Lr,Mp,(d.Fy-.7)*d.Sx))]},
  d=>{const s=d.Lb/d.ry,M=Math.min(d.Fy*d.Zx,d.Cb*d.Sx*Math.sqrt(2*(d.X1/s)**2+d.X2*(d.X1/s)**4))/100;return[s,M,.9*M]},
  d=>{const p=17*d.Fy**-.5,q=37*(d.Fy-.7)**-.5,Mp=d.Fy*d.Zx,Mr=(d.Fy-.7)*d.Sx,a=Math.min(Mp,d.Cb*lerp(d.Lb,d.Lp,d.Lr,Mp,Mr)),b=lerp(d.l,p,q,Mp,Mr);return[a/100,Math.min(a,b)/100,Math.min(1.5*d.Fy*d.Sy,lerp(d.l,p,q,d.Fy*d.Zy,d.Fy*d.Sy))/100]}],
 '41-bolts':[
  d=>{const h=d.d+.15,s=.75*(d.thr?4:5)*d.A*d.N,b=L=>Math.min(.9*L,1.8*d.d)*d.t*d.Fu;let R=0;for(let i=0;i<d.c;i++)for(let j=0;j<d.rw;j++)R+=Math.min(s,b(i?d.p-h:d.e-h/2));return[s,b(d.e-h/2),R]},
  d=>{const o=1.13*d.mu*d.Tb*d.N;let n=1;while(n*o<d.V)n++;const f=d.v2/d.A;return[o,n,.75*d.A*Math.min(7.5,9.8-2.5*f)]},
  d=>{const p=[];for(let i=0;i<d.n;i++)p.push([0,i*d.p,1],[d.g,i*d.p,1]);const q=eccf(p,d.V,d.g/2+d.e);return[q.J,d.V/p.length,q.R]}],
 '42-weld':[
  d=>{const w=2*d.l*Math.min(.45*4.9*d.a*Math.cos(Math.PI/4),.54*d.Fy*d.t,.45*d.Fu*d.t),z=d.l/d.b,U=z>=2?1:z>=1.5?.87:.75;return[w,U,Math.min(w,.9*d.Fy*d.b*d.t,.75*d.Fu*U*d.b*d.t)]},
  // 合力矩為零：把拉力與端部銲道對肢背取力矩，求出肢尖銲長
  d=>{const q=Math.min(.45*4.9*d.a*Math.cos(Math.PI/4),.54*2.4*d.t),e=d.end?d.B:0,t=(d.Tu*d.c/q-e*d.B/2)/d.B;return[q,d.Tu/q-e-t,t]},
  d=>{const q=eccf(weldPts(d.b,d.h),d.V,d.b+d.s);return[q.cx,q.J,q.R]}],
 '43-coordinates':[
  d=>[Math.sqrt((d.A[0]-d.B[0])**2+(d.A[1]-d.B[1])**2),bear(d.A,d.B)],
  d=>{const h=d.s*Math.cos(rad(90-d.z));return[h,...go(d.A,(d.z0+d.h)%360,h)]},
  d=>{const e=rad(90-d.z);return[d.s*Math.cos(e),d.s*Math.sin(e),d.H+d.i+d.s*Math.sin(e)-d.t]}],
 '44-errors':[
  d=>{const p=d.K.map(v=>1/v),[x,s]=lsq(d.k.map((v,i)=>v+d.h[i]),p);return[x,Math.sqrt(1/d.K.reduce((a,v)=>a+1/(d.c*d.c*v),0)),s*1000]},
  d=>{const f={cyl:([a,b])=>integ(()=>Math.PI*a*a,0,b,10),rec:([a,b])=>a*b,tri:([a,b])=>integ(x=>b*x/a,0,a,200)}[d.k];return[f([d.a,d.b]),spread(f,[d.a,d.b],[d.sa/1000,d.sb/1000])]},
  d=>{const sd=Math.sqrt(d.a**2+(d.b*d.d/1000)**2),sa=d.sa/3600,f=k=>v=>1000*v[0]*(k?Math.cos(rad(v[1])):Math.sin(rad(v[1])));return[sd,1000*d.d*rad(sa),...[0,1].map(k=>spread(f(k),[d.d,d.az],[sd/1000,sa]))]}],
 '45-leveling':[
  d=>[1,2,3].map(n=>d.H+d.bs.slice(0,n).reduce((a,b)=>a+b)-d.fs.slice(0,n).reduce((a,b)=>a+b)),
  d=>{const t=Math.tan(rad(d.e/3600))*d.k,a=200*d.p,b=200*d.q;return[a,b,d.mb-d.mf+(a-b)*t]},
  d=>{const s=d.d.reduce((a,b)=>a+b),w=d.A+s-d.B,K=d.L.reduce((a,b)=>a+b),v=d.d.map((x,i)=>x-w*d.L[i]/K);return[w*1000,d.C*K**.5,d.A+v[0],d.B-v[2]]}],
 '46-traverse':[
  d=>{const n=d.o.length,w=d.o.reduce((a,b)=>a+b)-(n-2)*180,c=d.o.map(v=>v-w/n),f=(z,a)=>((z-180-a)%360+720)%360;const b=f(d.z,c[1]);return[w*3600,c[1],b,f(b,c[2])]},
  d=>{const S=d.L.reduce((a,b)=>a+b),f=[0,1].map(k=>d.d.reduce((s,v)=>s+v[k],0));return[...f,S/Math.hypot(...f),...[0,1].map(k=>{let v=d.A[k];for(const i of [3,2,1])v-=d.d[i][k]-f[k]*d.L[i]/S;return v})]},
  // 兩條視線直接解聯立方程式
  d=>{const z=bear(d.A,d.B),u=go([0,0],(z+d.sd*d.al+360)%360,1),v=go([0,0],(z+180-d.sd*d.be+360)%360,1),x=d.B[0]-d.A[0],y=d.B[1]-d.A[1],s=(x*v[1]-y*v[0])/(u[0]*v[1]-u[1]*v[0]);return[s,d.A[0]+s*u[0],d.A[1]+s*u[1]]}],
 '47-curves':[
  d=>{const h=rad(d.I/2),t=d.R*Math.sin(h)/Math.cos(h),L=integ(()=>d.R,0,2*h,10);return[t,L,d.ip-t-d.k*1000,d.ip-t+L-d.k*1000]},
  d=>{const [x,y]=walk(d.p-d.b,()=>1/d.R);return[Math.atan2(y,x)*180/Math.PI,Math.hypot(x,y),x,y]},
  d=>{const [x,y]=walk(d.l,s=>s/d.l/d.R),p=go(go(d.E,d.z,x),(d.z+90*d.sd+360)%360,y);close(d.x,x,.002,'克羅梭 x');close(d.y,y,.002,'克羅梭 y');return[(d.R*d.l)**.5,Math.atan2(y,x)*180/Math.PI,...p]}],
 '48-area-gnss':[
  d=>[fan(d.p),fan(d.p)*.3025],
  d=>{const a=d.d.map(h=>integ(y=>d.b+2*d.m*y,0,h,200));return[a[0],integ(x=>x<d.L?a[0]+(a[1]-a[0])*x/d.L:a[1]+(a[2]-a[1])*(x/d.L-1),0,2*d.L,2000),integ(x=>{const u=x/d.L;return a[0]*(u-1)*(u-2)/2-a[1]*u*(u-2)+a[2]*u*(u-1)/2},0,2*d.L,2000)]},
  // 協方差用全等式：Var(H + N) = Var(h)
  d=>{const s=spread(([a,b])=>a-b,[d.h,d.N],[d.a,d.b]),c=(d.a**2-s*s-d.b**2)/2;return[d.h-d.N,s,c,c/s/d.b]}]
};
const clean=(s,msg)=>assert.ok(!/NaN|undefined|Infinity|null/.test(s),`${msg} 出現異常文字：${s.match(/.{0,40}(NaN|undefined|Infinity|null).{0,20}/)?.[0]}`);

test('boot.js 的清單、課程檔和登記的課程一致',()=>{
 const disk=fs.readdirSync(path.join(root,'assets/js/lessons')).filter(f=>f!=='registry.js').map(f=>f.replace('.js','')).sort();
 assert.deepEqual([...lessonFiles].sort(),disk);assert.deepEqual(Lessons.ids(),lessonFiles);
 Lessons.all.forEach((l,i)=>{assert.equal(l.no,i+1);assert.equal(l.practice.length,3,'要剛好 3 種題型，連續 3 題才會每種各一次')});
});
for(const l of Lessons.all.filter(l=>!l.essay)){
 l.practice.forEach((g,gi)=>test(`${l.title}／${g.name}：${N} 題驗算`,()=>{
  const seen=new Set();
  for(let i=0;i<N;i++){
   const seed=Rand.hash(`t|${l.id}|${gi}|${i}`),q=g.make(Rand.make(seed)),want=CHECK[l.id][gi](q.data),tag=`種子 ${seed}`;
   assert.equal(want.length,q.fields.length);
   q.fields.forEach((f,k)=>{
    close(f.answer,want[k],f.tol?f.tol/2:Math.max(1e-3,Math.abs(want[k])*2e-3),`${tag} 第 ${k+1} 格`);
    // 照指定小數位四捨五入後填入，要判為正確
    assert.equal(Grader.grade(f.answer.toFixed(f.d),f).state,'ok',`${tag} 四捨五入後被判錯`);
    assert.equal(Grader.grade(Beam.num(f.answer,f.d),f).state,'ok');
    // 超出容許誤差 1.5 倍就不能判對
    assert.notEqual(Grader.grade(String(f.answer+Grader.tolerance(f)*1.5),f).state,'ok',`${tag} 超出容許誤差卻判對`);
   });
   clean(JSON.stringify([q.prompt,q.solution,q.fields.map(f=>f.label)]),tag);
   if(i<25)for(const fig of [q.fig,q.solFig])if(fig)for(const W of [300,720])clean(fig.draw(W),tag);
   assert.deepEqual(g.make(Rand.make(seed)).data,q.data,'同種子要出同一題');
   seen.add(JSON.stringify(q.data));
  }
  assert.ok(seen.size>=25,`變化太少：只有 ${seen.size} 種`);
 }));
}
test('講解圖文並行：每個小標題都有插圖，名稱對得上，而且畫得出來',()=>{
 for(const l of Lessons.all){
  const used=[...l.see.matchAll(/\[\[(\w+)\]\]/g)].map(m=>m[1]);
  assert.deepEqual([...used].sort(),Object.keys(l.pics).sort(),`${l.id} 的插圖名稱對不上`);
  for(const part of l.see.split('<h3>').slice(1))assert.ok(/\[\[\w+\]\]/.test(part),`${l.id}「${part.split('<')[0]}」沒有插圖`);
  for(const [k,p] of Object.entries(l.pics)){assert.ok(p.cap&&p.h);for(const W of [280,320,460,700])clean(p.draw(W),`${l.id} ${k}`)}
 }
});
test('有效長度係數與直接解微分方程的結果一致',()=>{
 [1,2,.5,.7].forEach((k,i)=>close(k,buckleK(i),k*.003,`端部條件 ${i}`));
});
test('逐步例題：答案獨立重算',()=>{
 const s4=statics({L:3,fix:true,pts:[{P:10,x:3}],udl:[{w:4,a:0,b:3}]}),s5=statics({L:8,sup:[0,8],pts:[{P:24,x:2}],udl:[{w:3,a:0,b:8}]}),s6=statics({L:6,sup:[0,6],pts:[{P:12,x:2}]});
 const y=x=>16*x-2*x*x,V=x=>16-4*x;
 const want={'01-units-trig':[Math.sqrt(2500-625),25,1e4,5e4,5],'02-slope-derivative':[y(2),y(3)-y(2),(y(2.0001)-y(1.9999))/.0002,4,y(4)],
  '03-area-integral':[V(0),V(3),integ(V,0,3),integ(V,0,3),0],'04-moment-fbd':[12,1.5,s4.R[0],30,s4.Mfix],'05-reactions':[24,s5.R[1]*8,s5.R[1],s5.R[0],s5.R[0]],
  '06-shear-moment':[s6.R[1],s6.R[0],s6.V(1),s6.V(4),s6.M(2)]};
 const J=integ(x=>2*Math.PI*x**3,0,30),t=slices([{b:20,h:30,y:0},{b:40,h:10,y:30}]),r=slices([{b:30,h:50,y:0}]),m=scan({x:80,y:20,t:40}),df=h=>deflect({L:6,sup:[0,6],udl:[{w:10,a:0,b:6}]},25,slices([{b:30,h,y:0}]).I);
 const part=(b,y0,y1)=>integ(y=>b*(y-t.yb)**2,y0,y1),sg=y=>50e6*(t.yb-y)*10/(t.I*1e4);
 Object.assign(want,{'07-axial-torsion':[60000/300,200/2e5*1000,2,J/1e6,2e6*30/J],'08-section-properties':[t.A,t.A*t.yb,t.yb,part(20,0,30),part(40,30,40),t.I],
  '09-bending-stress':[t.yb,t.H-t.yb,t.I/t.yb,sg(0),sg(t.H)],'10-shear-stress':[r.I,750,r.Q(25),1e5*r.Q(25)*1e3/(r.I*1e4*300),1],
  '11-mohr-circle':[50,m.tm,m.hi[0],m.lo[0],m.hi[1]],'12-beam-deflection':[r.I,r.I/1e5,25000*r.I*1e4/1e13,df(50),df(100)]});
 const eu=KL=>2e5*slices([{b:6,h:4,y:0}]).I*1e4*(Math.PI/KL)**2/1000,king=P=>({n:{A:[0,0],C:[4,0],B:[8,0],D:[4,3]},m:['AC','CB','AD','DB','CD'],pin:['A'],roller:['B'],load:{C:P}}),t24=trussFE(king(24)),t1=trussFE(king(1));
 const f16=beamFE({L:6,fix:true,sup:[6],udl:[{w:8,a:0,b:6}]}),c0=beamFE({L:6,fix:true,udl:[{w:8,a:0,b:6}]}),c1=beamFE({L:6,fix:true,pts:[{P:1,x:6}]}),fx=(L,w)=>beamFE({L,fix:true,fixR:true,udl:[{w,a:0,b:L}]}),b17={L:9,fix:true,fixR:true,sup:[6],udl:[{w:12,a:0,b:6}]},f17=beamFE(b17);
 const b18={L:10,fix:true,sup:[4,10],udl:[{w:18,a:0,b:4}],pts:[{P:8,x:7}]},f18=beamFE(b18),d18=beamFE({L:10,fix:true,sup:[4,10]},1e4,{mom:{x:4,M:1}}).cwL(4),un=fx(4,18).cwL(4)+beamFE({L:6,fix:true,sup:[6],pts:[{P:8,x:3}]}).cwR(0);
 Object.assign(want,{'13-column-buckling':[slices([{b:6,h:4,y:0}]).I,2000,eu(2000),eu(2000)*1000/2400,eu(4000)],'14-truss':[12,.6,t24.f.AD,t24.f.AC,t24.f.CD],
  '15-virtual-work':[t1.f.AD,t1.f.AC,2*t24.f.AD*t1.f.AD*5,t24.down('C')*1e5,t24.down('C')*1000],'16-force-method':[c0.v(6)*1e4,c1.v(6)*1e4,f16.R(6),f16.R(0),-f16.cwR(0)],
  '17-slope-deflection':[fx(6,12).cwL(6),f17.th(6)*1e4,f17.cwL(6),f17.cwR(0),f17.cwL(9)],'18-moment-distribution':[d18,un,-un*d18,f18.cwL(4),f18.cwR(0)]});
 // 114 年結構分析第四題的桁架，節點與桿件在這裡重新輸入一次
 const x4={n:{A:[0,0],B:[6,0],C:[12,0],D:[18,0],E:[24,0],F:[30,0],G:[36,0],H:[6,8],I:[12,8],J:[18,8],K:[24,8],L:[30,8]},m:['AB','BC','CD','DE','EF','FG','HI','IJ','JK','KL','AH','BH','HC','CI','ID','DJ','DK','EK','EL','FL','LG'],pin:['A'],roller:['E'],load:{}},l4=(m,k)=>trussLine(x4,m)[k];
 const fr=frameFE({n:{A:[0,0],B:[0,4],C:[6,4],D:[6,0]},m:['AB','BC','CD'],fix:{A:'b',D:'b'},H:{B:30}}),ps=fr.x('B')*fr.EI/4,th=fr.th('B')*fr.EI,s7=soil([{h:3,g:17},{h:4,g:19}],3,7),i19=x=>probe(10,4,0,x);
 // 114 年大地工程第一題：先假設流量 1，再依總水頭差 4 m 等比例放大
 const Ls=[[1,.2,1],[.5,.1,.5],[1.5,.8,1.5],[2,.4,2]].map(([h,A,k])=>h/(k/100*A)),q=4/Ls.reduce((s,v)=>s+v,0);
 Object.assign(want,{'19-influence-beam':[i19(4)[2],i19(7)[2],20*i19(7)[2],i19(4.0001)[1],15*integ(x=>Math.max(0,i19(x)[1]),0,10)],'20-influence-truss':[.25,l4('CD','C'),l4('IJ','D'),l4('ID','C'),l4('CI','C'),l4('IJ','G'),l4('FL','F')],
  '21-frame':[th/ps,ps,th,fr.M('AB'),fr.M('BC')],'22-soil-phases':[.4,.4/2.7*100,(26.487+3.924)/1.8,(26.487+7.848)/1.8,(26.487+7.848)/1.8-9.81],'23-effective-stress':[51,s7.s,s7.u,s7.s-s7.u,s7.s-s7.u+20],
  '24-seepage':[Ls[0]/100,Ls.reduce((s,v)=>s+v,0)/100,q*Ls[0],q*Ls[1],4-q*(Ls[0]+Ls[1]),q*1000]});
 // 壓密、剪力、土壓力、承載力、RC 梁
 const c9=(a,b,sc)=>squash(a,b,sc,.36,.06)/1.9*4000,T5=root0(x=>uT(x)-50,0,1),T9=root0(x=>uT(x)-90,0,2),cv=T5*36/2,t9=T9*36/cv,mv=.02/cv,p7=Math.atan(worst((s,t)=>t/s,300,100)[0])*180/Math.PI,th7=worst((s,t)=>t/s,300,100)[1],K=wedge(1,30,1),rc=fiber({b:30,d:54,fc:280,fy:4200},20.28);
 Object.assign(want,{'25-consolidation-settlement':[180,c9(80,120,120),c9(120,180,120),c9(80,180,120)],'26-consolidation-time':[6,cv,mv*1000,mv*3000,mv*1500,t9,.03/1.75*600*integ(x=>1/x/Math.LN10,t9,t9+15)],
  '27-shear-strength':[300,200,p7,th7,300*Math.cos(rad(th7))**2+100*Math.sin(rad(th7))**2],'28-earth-pressure':[K,K*90,integ(z=>K*18*z,0,5),integ(()=>K*10,0,5),integ(z=>K*(18*z+10)*(5-z),0,5)],
  '29-bearing-capacity':[10*NT[30][0],27*NT[30][1],18*NT[30][2],153+264.6+118.8,(153+264.6+118.8)/3+18],'30-rc-beam':[20.28*4.2,rc.a,rc.a/.85,rc.et*1000,rc.M,rc.phi*rc.M]});
 // 雙筋梁、T 形梁、剪力、柱、伸展、撓度
 const mt={fc:280,fy:4200},S1={...mt,H:70,bars:[[10.14,6],[40.56,64]]},dbl=flex({...mt,d:64,bars:S1.bars},()=>30),tbm=flex({...mt,d:60,hf:10,bars:[[64.7,60]]},y=>y<10?100:40),eps=(z,c)=>3*Math.abs(z/c-1),r8=Math.sqrt(280);
 const C1={...mt,H:60,bars:[[38.8,7],[38.8,53]]},cc=root0(c=>fib(C1,()=>50,c,30).P-265,10,40),B={Ig:630000,Mcr:7},nx=root0(x=>17.5*x*x-8.16*30.4*(52-x),1,50);B.Icr=integ(y=>35*y*y,0,nx,2000)+8.16*30.4*(52-nx)**2;const g8=w=>sag(w,8,250000,ieff(8*w,B));
 // 題目自己給的檢查點：上層鋼筋應變 0.002（c = 21，考題視為剛好降伏）時，軸壓強度是 203 tf
 close(integ(()=>.85*.28*50,0,.85*21)+38.8*(4.2-.238)-38.8*4.2,203,.5,'114 年第一題的 203 tf');
 Object.assign(want,{'31-doubly-beam':[10.14*(4.2-.238),dbl.a,eps(6,dbl.c),eps(64,dbl.c),dbl.M,dbl.phiM],'32-t-beam':[64.7*4200/(.85*280*100),.85*.28*60*10,tbm.a,eps(60,tbm.c),tbm.M,tbm.phiM],
  '33-shear':[integ(()=>8,0,4),integ(()=>8,.54,4),.53*r8*1.62,27.68/.75-.53*r8*1.62,1.42*4.2*54/(27.68/.75-.53*r8*1.62)],'34-column':[38.8*3.962,38.8*4.2,b1of(280)*cc,eps(53,cc),phiOf(53,cc),fib(C1,()=>50,cc,30).M],
  '35-development':[4200*2.54/5.3/r8,1.3*4200*2.54/5.3/r8,1.69*4200*2.54/5.3/r8,.6+4/15,4200*(.6+4/15)/23/r8*Math.sqrt(2.54**3)],'36-serviceability':[2.04*30.4/.25,nx,B.Icr,ieff(15.2,B),g8(1.9),g8(1),g8(1.9)-g8(1)]});
 // 鋼結構
 const hx=hsl({d:40,b:20,tw:.8,tf:1.3}),qf=.45*4.9*.6*Math.cos(Math.PI/4),Lw=40/qf,g5={Fy:3.5,Zx:2320,Sx:2100},ltbx=1.2*lerp(600,304,792,81.2,58.8),lpx=17/Math.sqrt(3.5),lrx=37/Math.sqrt(2.8),Qx=1.34-.017*14.4*Math.sqrt(2.55),sx9=325/Math.sqrt(150/22.74),fx9=asdF(sx9,Qx*2.55);
 Object.assign(want,{'37-steel-basics':[5,integ(x=>5*(3-x),0,3),20/2.6,hx.Z,.9*2.4*hx.Z/100],
  '38-tension':[.9*2.4*19,19-2.3,.75*4.1*.85*16.7,25-3.5*2.3,tearF({Fy:2.4,Fu:4.1,e:4,p:7,n:4,t:1,c:4.5},2.3),tearF({Fy:2.4,Fu:4.1,e:4,p:7,n:4,t:1,c:4.5},2.3)],
  '39-compression':[150,sx9,Qx,Math.sqrt(2*Math.PI**2*Es/Qx/2.55),fx9,fx9*22.74],
  '40-steel-beam':[g5.Fy*g5.Zx/100,2.8*g5.Sx/100,Math.min(81.2,ltbx),lpx,Math.min(ltbx,lerp(9.97,lpx,lrx,81.2,58.8)),lerp(9.97,lpx,lrx,3.5*6.82,3.5*4.47)],
  '41-bolts':[.75*4*3.8,4-2.35/2,.75*1.2*(4-2.35/2)*1.2*4.1,6*.75*4*3.8,1.13*.33*19.9*6],
  '42-weld':[.6*Math.cos(Math.PI/4),qf,.54*2.4*.9,Lw,Lw-Lw*3.53/13,Lw*3.53/13]});
 // 工程測量
 const sA=[200,50],sB=[783,156],zc=(bear(sA,sB)+155.5)%360,hc=300*Math.cos(rad(5.25)),pc=go(sA,zc,hc),sd14=Math.sqrt(10),q14=k=>spread(v=>1000*v[0]*(k?Math.cos(rad(v[1])):Math.sin(rad(v[1]))),[100,120],[sd14/1000,10/3600]),p14=go([100,100],120,100);
 const o7=[125.35,133.26,118.63,92.38,120.98,129.5],w7=o7.reduce((a,b)=>a+b)-720,cd7=118.93+180-(118.63-w7/6),t8=Math.tan(rad(62)),sb8=28.52*Math.sin(rad(79))/Math.sin(rad(56)),e9=Math.tan(rad(30/3600)),pv=([a,b,c])=>10/6*(a+4*b+c);
 Object.assign(want,{'43-coordinates':[bear(sA,sB),zc,hc,...pc],'44-errors':[sd14,1e5*rad(10/3600),...p14,q14(0),q14(1)],
  '45-leveling':[17.6,50,17600*e9,50000*e9,.95-1.01+(17.6-50)*e9],'46-traverse':[720+w7,720,118.63-w7/6,cd7,cd7+180-(92.38-w7/6)],
  '47-curves':[(180-135)+(180-101),sb8,(18.16+sb8)/t8,70*t8,321.34-70*t8+18.16+sb8,walk(1,()=>0)[0]*70*rad(124)],'48-area-gnss':[pv([10,15,13]),(pv([10,15.1,13])-pv([10,14.9,13]))/2,spread(pv,[10,15,13],[.1,.1,.1]),5*(12.5+14)]});
 // 考題附的 U–Tv 公式是近似式，跟理論級數解相差要在 1.5% 以內
 for(const U of [30,50,60,70,90]){const T=root0(x=>uT(x)-U,0,3);let s=0;for(let m=0;m<200;m++){const M=Math.PI*(2*m+1)/2;s+=2/M/M*Math.exp(-M*M*T)}close(100*(1-s),U,.015*U,`壓密度 ${U}%`)}
 // 第 21 課講解的 114 年第三題：P 相同、每段 4 m 時，C 不轉、固定端彎矩都是 2P
 const e3=frameFE({n:{A:[0,0],B:[4,0],E:[12,0],C:[4,4],D:[12,4]},m:['AB','BE','BC','CD'],fix:{A:'l',E:'r',D:'r'},hinge:['B'],P:{CD:10,BE:10}});close(e3.M('AB'),-20,.05,'第三題 AB');close(e3.M('DC'),20,.05,'第三題 DC');close(e3.M('EB'),20,.05,'第三題 EB');
 for(const l of Lessons.all.filter(l=>!l.essay))l.guide.steps.forEach((s,i)=>{close(s.answer,want[l.id][i],s.tol?s.tol/2:Math.max(.006,Math.abs(want[l.id][i])*2e-3),`${l.id} 第 ${i+1} 步`);for(const t of s.traps??[])assert.equal(Grader.grade(String(t.v),s).state,'no')});
});
test('跟著做：每一步都有標示圖，說明和圖都指出要找的地方',()=>{
 for(const l of Lessons.all.filter(l=>!l.essay)){const {figs,steps}=l.guide;assert.equal(figs?.length,steps.length,`${l.id} 圖和步驟數量不同`);
  figs.forEach((f,i)=>{const at=`${l.id} 第 ${i+1} 步`;assert.match(f.cap,/<b class="s">/,`${at} 的說明沒有橘色重點`);assert.doesNotMatch(f.cap,/[*~]/,`${at} 的說明有沒轉換的記號`);
   for(const W of [282,528]){const h=typeof f.h==='function'?f.h(W):f.h,g=f.draw(W);assert.ok(h>50&&h<260,`${at} 高度 ${h}`);assert.ok(g.length>200,`${at} 是空圖`);assert.doesNotMatch(g,/NaN|undefined|Infinity/,at);
    // 橘色方塊並列的「取最小」圖三塊一樣重要，其他圖都要有橘色標示
    if(!/取\*?最小|最小的/.test(f.cap.replace(/<[^>]+>/g,'')))assert.match(g,/var\(--sub\)/,`${at} 的圖沒有標出要找的地方`)}})}
 // 第 1 課問斷面積時，要畫出切口和邊長
 const cut=Lessons.get('01-units-trig').guide.figs[2];assert.match(cut.cap,/斷面積/);assert.match(cut.draw(282),/100 mm/);
});
test('鋼結構：斷面性質與挫屈公式對照理論和考題數值',()=>{
 const near=(a,b,p,m)=>close(a,b,Math.abs(b)*p,m),q=Steel.hsec({d:43.4,b:29.9,tw:1,tf:1.5});
 // 114 年第四題給的型鋼性質含圓角，差距 3% 以內
 for(const [k,v] of Object.entries({A:132,Ix:45500,Iy:6690,Sx:2100,Sy:447,Zx:2320,Zy:682}))near(q[k],v,.03,`第四題 ${k}`);
 near(Steel.lr({ry:7.119,X1:141,X2:1.788},2.8),792,.003,'第四題 Lr');near(80*7.119/Math.sqrt(3.5),304,.003,'第四題 Lp');
 // 彈性側向扭轉挫屈的理論式：π/L·√(E·Iy·G·J + (πE/L)²·Iy·Cw)
 const {E,G}=Steel;for(const L of [900,1200,1800])near(Steel.ltb({...q,Mp:1e9,Mr:0,Lp:1,Lr:2},L),Math.PI/L*Math.sqrt(E*q.Iy*G*q.J+(Math.PI*E/L)**2*q.Iy*q.Cw),1e-6,`側向扭轉 L=${L}`);
 // 114 年第三題的角鋼（題目含圓角）與切片積分
 const a=Steel.angle(13,.9);near(a.A,22.74,.03,'第三題 A');near(a.I,366,.03,'第三題 I');near(a.Ixy,-216,.03,'第三題 Ixy');
 for(const [B,t] of [[9,1],[13,.9],[20,1.5]]){const g=Steel.angle(B,t),w=y=>y<t?B:t,A=integ(w,0,t)+integ(w,t,B),c=(integ(y=>w(y)*y,0,t)+integ(y=>w(y)*y,t,B))/A,f=y=>w(y)*(y-c)**2;near(g.A,A,1e-3,'A');near(g.c,c,1e-3,'c');near(g.I,integ(f,0,t)+integ(f,t,B),1e-3,'I')}
 // 型鋼表的形心含圓角，約比無圓角的計算小 0.05 cm
 for(const [B,t,c] of [[9,1,2.57],[10,1,2.82],[12,.8,3.24],[13,.9,3.53],[13,1.2,3.64],[15,1.2,4.14],[15,1.5,4.24]])close(Steel.angle(B,t).c,c+.05,.025,`L${B}×${t} 形心`);
 // 兩條受壓公式在交界處要接得上
 near(Steel.fcr(1.4999*Math.PI*Math.sqrt(E/2.4),2.4).F,Steel.fcr(1.5001*Math.PI*Math.sqrt(E/2.4),2.4).F,.002,'LRFD 交界');
 const Cc=Steel.asd(50,2.4).Cc;near(Steel.asd(Cc*.99999,2.4).Fa,Steel.asd(Cc*1.00001,2.4).Fa,.001,'ASD 交界');
});
test('工程測量：共用工具與歷屆考題數值',()=>{
 assert.equal(Survey.dms(79.695154),'79°41′43″');assert.equal(Survey.dms(-0.99999),'−1°00′00″');assert.equal(Survey.dms(6.106165,1),'6°06′22.2″');
 for(const az of [0,37,90,143,180,251,270,359.5]){const p=Survey.fwd([100,200],az,250);close(Survey.inv([100,200],p).az,az,1e-6,'正反算');close(Survey.inv([100,200],p).s,250,1e-9,'正反算')}
 // 112 年第二題：先驗 9.7 mm、最或是值 19.499 m、後驗 12.0 mm
 const q=Survey.wmean([19.513,19.481,19.475],[1/.4,1/.9,1/1.6]);close(q.x,19.499,5e-4,'112 年 P');close(20/Math.sqrt(q.p),9.717,.001,'先驗');close(q.sx*1000,11.95,.01,'後驗');
 // 111 年第一題給的克羅梭坐標（R = 250、ℓ = 160）
 const [x,y]=Survey.cloth(200,160);close(x,158.369,.002,'克羅梭 x');close(y,16.942,.002,'克羅梭 y');
});
test('批改：度分秒與固定容許誤差',()=>{
 for(const s of ['79°41′43″','79°41\'43"','79° 41′ 43″','79度41分43秒'])close(Grader.parse(s),79.695278,1e-6,s);
 close(Grader.parse('-5°30′'),-5.5,1e-9,'負角度');assert.equal(Grader.parse('79°abc'),null);assert.equal(Grader.parse('12′'),null);
 const f={answer:186.6025,d:3,tol:.005};assert.equal(Grader.grade('186.603',f).state,'ok');assert.equal(Grader.grade('186.9',f).state,'no');
 assert.equal(Grader.grade('186.9',{answer:186.6025,d:3}).state,'ok','沒有指定 tol 時維持原本 0.5%');
});
test('互動圖在滑桿兩端都畫得出來',()=>{
 for(const l of Lessons.all){
  for(let m=0;m<2**l.demo.ctl.length;m++){const v={};l.demo.ctl.forEach((c,i)=>v[c.id]=m>>i&1?c.max:c.min);for(const W of [300,700])clean(l.demo.draw(v,W),l.id);clean(l.demo.read(v),l.id)}
  for(const t of l.think)assert.ok(t.a<t.opts.length);
 }
});
test('Beam.solve 與獨立算法一致（含外伸梁負彎矩）',()=>{
 const b={L:8,sup:[0,6],pts:[{P:20,x:8},{P:7,x:2}],udl:[{w:3,a:1,b:5}]},s=Beam.solve(b),t=statics(b);
 for(const x of [.5,1.7,3.3,4.9,5.5,7.2]){close(s.V(x),t.V(x),.02,'V');close(s.M(x),t.M(x),.02,'M')}
});
