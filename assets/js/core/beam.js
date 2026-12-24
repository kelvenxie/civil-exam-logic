/*
 * 靜定梁：求反力、任一斷面的剪力 V 和彎矩 M，並畫出載重圖與 V、M 圖。
 * 梁的格式：{L:全長, sup:[左支承位置,右支承位置] 或 fix:true（左端固定的懸臂梁）,
 *           pts:[{P,x,ang}], udl:[{w,a,b}]}，載重向下為正；ang＝與水平的夾角（度）
 * 靜不定梁：sup 可以放兩個以上的支承，fixR:true 表示右端固定；反力要先用 indet() 補上才能畫 V、M 圖
 */
globalThis.Beam=(()=>{
const vert=p=>p.ang==null?p.P:p.P*Math.sin(p.ang*Math.PI/180);
function solve(b){
 const pts=b.pts??[],udl=b.udl??[];
 const total=pts.reduce((s,p)=>s+vert(p),0)+udl.reduce((s,u)=>s+u.w*(u.b-u.a),0);
 const about=c=>pts.reduce((s,p)=>s+vert(p)*(p.x-c),0)+udl.reduce((s,u)=>s+u.w*(u.b-u.a)*((u.a+u.b)/2-c),0);
 let R,M0=0;
 if(b.known){R=b.known.R;M0=b.known.M0}
 else if(b.fix){R=[{x:0,R:total}];M0=-about(0)}
 else{const [a,c]=b.sup,RB=about(a)/(c-a);R=[{x:a,R:total-RB},{x:c,R:RB}]}
 // 斷面剛好在集中力上時，取右側的值
 const V=x=>R.reduce((s,r)=>s+(r.x<=x?r.R:0),0)-pts.reduce((s,p)=>s+(p.x<=x?vert(p):0),0)-udl.reduce((s,u)=>s+u.w*Math.max(0,Math.min(x,u.b)-u.a),0);
 const M=x=>M0+R.reduce((s,r)=>s+(r.x<=x?r.R*(x-r.x):0),0)-pts.reduce((s,p)=>s+(p.x<=x?vert(p)*(x-p.x):0),0)
  -udl.reduce((s,u)=>{const c=Math.min(x,u.b)-u.a;return c>0?s+u.w*c*(x-u.a-c/2):s},0);
 return {R,M0,V,M,total};
}

// 已知各支承斷面的內彎矩 ms（下側受拉為正），反推支承 xs 的反力，回傳可以畫 V、M 圖的梁
function indet(b,xs,ms){
 const R=xs.map(x=>({x,R:0}));
 for(let i=0;i<xs.length-1;i++){
  const a=xs[i],c=xs[i+1],L=c-a,cut=u=>({...u,a:Math.max(u.a,a),b:Math.min(u.b,c)});
  // 這一跨當成簡支梁的反力，再加上兩端彎矩差造成的反力
  const s=solve({L:b.L,sup:[a,c],pts:(b.pts??[]).filter(p=>p.x>a&&p.x<c),udl:(b.udl??[]).map(cut).filter(u=>u.b>u.a)}).R,k=(ms[i+1]-ms[i])/L;
  R[i].R+=s[0].R+k;R[i+1].R+=s[1].R-k;
 }
 return {...b,known:{R,M0:ms[0]}};
}

/* ---- 繪圖小工具（顏色直接用 CSS 變數，深色模式會自動換） ---- */
// 正負數用同樣方式四捨五入，並補償浮點誤差（19.25 一律進位成 19.3）
const num=(v,d=2)=>{const r=Math.round(Math.abs(v)*10**d+1e-5)/10**d;return (v<0&&r?'−':'')+r.toLocaleString('en-US',{maximumFractionDigits:d})};
const T=(x,y,s,{c='ink',a='middle',z=13,b=0}={})=>`<text x="${x}" y="${y}" fill="var(--${c})" font-size="${z}" text-anchor="${a}" ${b?'font-weight="700"':''} stroke="var(--bg)" stroke-width="4" paint-order="stroke">${s}</text>`;
const Ln=(x1,y1,x2,y2,c='ink',w=2,dash='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--${c})" stroke-width="${w}" ${dash?`stroke-dasharray="${dash}"`:''}/>`;
// 箭頭：從 (x1,y1) 指到 (x2,y2)
function arrow(x1,y1,x2,y2,c='ink',w=2.5){
 const len=Math.hypot(x2-x1,y2-y1);if(len<1)return '';
 const ux=(x2-x1)/len,uy=(y2-y1)/len,h=Math.min(10,len),bx=x2-ux*h,by=y2-uy*h;
 return Ln(x1,y1,bx,by,c,w)+`<path d="M${x2} ${y2}L${bx-uy*5} ${by+ux*5}L${bx+uy*5} ${by-ux*5}Z" fill="var(--${c})"/>`;
}
const P0=46;                              // 左右留白
const scale=(W,L)=>x=>P0+(W-2*P0)*x/L;

// 載重圖，高 184。opt.react＝顯示反力數值；opt.ask＝反力標成未知
function figure(W,b,opt={}){
 const X=scale(W,b.L),by=94;let g='';
 for(const u of b.udl??[]){
  // 固定端的牆會擋住第一支箭頭，往內移一點
  const ua=X(u.a)+(b.fix&&u.a===0?8:0),ub=X(u.b)-(b.fixR&&u.b===b.L?8:0),n=Math.max(2,Math.round((ub-ua)/22));
  g+=Ln(ua,by-32,ub,by-32,'sub',1.6);
  for(let i=0;i<=n;i++){const t=ua+(ub-ua)*i/n;g+=arrow(t,by-32,t,by-7,'sub',1.4)}
  // w 的標示避開集中力
  let lx=(X(u.a)+X(u.b))/2;for(const p of b.pts??[])if(Math.abs(X(p.x)-lx)<62){const l=(X(u.a)*3+X(u.b))/4,r=(X(u.a)+X(u.b)*3)/4;lx=Math.abs(l-X(p.x))>Math.abs(r-X(p.x))?l:r}
  g+=T(lx,by-40,`${num(u.w)} kN/m`,{c:'sub',b:1});
 }
 for(const p of b.pts??[]){
  // 兩個集中力靠太近時，文字往外側靠，避免疊在一起
  const near=b.pts.find(q=>q!==p&&Math.abs(X(q.x)-X(p.x))<54),side=near?Math.sign(near.x-p.x):0;
  const r=(p.ang??90)*Math.PI/180,len=p.ang==null?62:66,sx=X(p.x)-len*Math.cos(r),sy=by-7-len*Math.sin(r);
  g+=arrow(sx,sy,X(p.x),by-7,'sub',3)+T(sx+8*side,sy-6,`${num(p.P)} kN`,{c:'sub',b:1,a:side<0?'start':side>0?'end':'middle'});
  if(p.ang!=null)g+=Ln(X(p.x)-46,by-7,X(p.x),by-7,'mut',1,'3 3')+T(X(p.x)-50,by-12,`${p.ang}°`,{c:'mut',a:'end'});
 }
 g+=`<rect x="${X(0)}" y="${by-6}" width="${X(b.L)-X(0)}" height="12" fill="var(--pale)" stroke="var(--ink)" stroke-width="2"/>`;
 // 固定端：dir＝斜線畫在哪一側
 const wall=(x,dir)=>{g+=Ln(x,by-28,x,by+28,'ink',4);for(let i=0;i<5;i++)g+=dir<0?Ln(x-9,by-18+i*11,x,by-26+i*11,'ink',1.4):Ln(x,by-18+i*11,x+9,by-26+i*11,'ink',1.4)};
 if(b.fix)wall(X(0),-1);
 if(b.fixR)wall(X(b.L),1);
 // 沒有左固定端時，第一個支承是鉸支承，其餘是滾支承
 (b.sup??[]).forEach((x,i)=>{g+=i||b.fix?`<circle cx="${X(x)}" cy="${by+14}" r="7.5" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>`:`<path d="M${X(x)} ${by+6}l-9 15h18z" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>`});
 const at=[...(b.fix?[0]:[]),...(b.sup??[]),...(b.fixR?[b.L]:[])];
 if(!opt.react||b.fix)at.forEach((x,i)=>{g+=T(X(x),by+(b.fix&&!i||b.fixR&&x===b.L?46:38),'ABCDEF'[i],{b:1})});
 if(b.settle)g+=T(X(b.settle.x)+12,by+38,`沉陷 ${num(b.settle.mm)} mm`,{c:'sub',z:12,a:'start'});
 if(!b.fix){
  if(opt.react){const R=solve(b).R;
   R.forEach((r,i)=>{const x=X(r.x),up=r.R>=0;g+=up?arrow(x,by+52,x,by+24,'add',3):arrow(x,by+24,x,by+52,'add',3);g+=T(x+(i?-8:8),by+44,`R${'AB'[i]} = ${num(r.R,1)}`,{c:'add',b:1,a:i?'end':'start'})})}
 }
 // 尺寸線：把所有關鍵位置排序後逐段標長度
 const ks=[...new Set([0,b.L,...(b.sup??[]),...(b.pts??[]).map(p=>p.x),...(b.udl??[]).flatMap(u=>[u.a,u.b]),...(opt.marks??[])])].sort((p,q)=>p-q),dy=by+68;
 g+=Ln(X(0),dy,X(b.L),dy,'mut',1);
 ks.forEach((k,i)=>{g+=Ln(X(k),dy-5,X(k),dy+5,'mut',1);if(i)g+=T((X(ks[i-1])+X(k))/2,dy+18,`${num(k-ks[i-1])} m`,{c:'mut',z:12})});
 return g;
}

// 剪力圖＋彎矩圖，高 292；at＝游標位置（可省略）。彎矩畫在受拉側（正彎矩向下）
function diagrams(W,b,at){
 const X=scale(W,b.L),s=solve(b),ev=[0,b.L,...s.R.map(r=>r.x),...(b.pts??[]).map(p=>p.x),...(b.udl??[]).flatMap(u=>[u.a,u.b])];
 const e=1e-7,xs=[];for(let i=0;i<=80;i++)xs.push(b.L*i/80);
 for(const x of ev)for(const t of [x-e,x+e])if(t>=0&&t<=b.L)xs.push(t);
 xs.sort((p,q)=>p-q);
 const vs=xs.map(s.V).slice(0,-1),xv=xs.slice(0,-1),ms=xs.map(s.M);
 const vm=Math.max(...vs.map(Math.abs))||1,mm=Math.max(...ms.map(Math.abs))||1;
 const v0=90,m0=198,vy=v=>v0-44*v/vm,hasNeg=Math.min(...ms)<-1e-6*mm,hasPos=Math.max(...ms)>1e-6*mm,mz=hasNeg?(hasPos?m0+40:m0+72):m0,mh=hasNeg&&hasPos?36:66,my=m=>mz+mh*m/mm;
 const area=(px,py,z,f)=>`<path d="M${X(px[0])} ${z}${px.map((x,i)=>`L${X(x)} ${f(py[i])}`).join('')}L${X(px.at(-1))} ${z}Z" fill="var(--add)" fill-opacity=".16" stroke="var(--ink)" stroke-width="2"/>`;
 let g=T(P0,14,'剪力 V（kN）',{c:'mut',a:'start'})+area(xv,vs,v0,vy)+Ln(X(0),v0,X(b.L),v0,'ink',1);
 g+=T(P0,m0-22,'彎矩 M（kN·m），畫在受拉側',{c:'mut',a:'start'})+area(xs,ms,mz,my)+Ln(X(0),mz,X(b.L),mz,'ink',1);
 const mark=(px,py,y,d,pick)=>{const i=py.indexOf(pick(...py)),v=py[i];if(Math.abs(v)<1e-6)return '';const x=Math.min(Math.max(X(px[i]),P0+6),W-P0-6);return T(x,y(v)+(d*v>0?17:-7),num(v,1),{b:1,c:'add'})};
 g+=mark(xv,vs,vy,-1,Math.max)+(Math.min(...vs)<0?mark(xv,vs,vy,-1,Math.min):'');
 g+=(hasPos?mark(xs,ms,my,1,Math.max):'')+(hasNeg?mark(xs,ms,my,1,Math.min):'');
 if(at!=null)g+=Ln(X(at),24,X(at),294,'sub',1.5,'5 4')+`<circle cx="${X(at)}" cy="${vy(s.V(at))}" r="5" fill="var(--sub)"/><circle cx="${X(at)}" cy="${my(s.M(at))}" r="5" fill="var(--sub)"/>`;
 return g;
}
return {solve,indet,figure,diagrams,num,T,Ln,arrow,scale,P0,FIG_H:184,DIA_H:306};
})();
