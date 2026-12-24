/*
 * 平面桁架：用節點平衡求桿力，並畫出桁架圖。長度 m、力 kN，拉為正、壓為負。
 * 格式：{n:{A:[x,y],…}, m:['AC',…], pin:['A'], roller:['B'], load:{C:24}}，載重向下為正
 */
globalThis.Truss=(()=>{
const {num,T,Ln,arrow}=Beam;
// 每個節點列兩條平衡式，用高斯消去法解聯立方程式，回傳 {桿名:力}
function solve(t){
 const ns=Object.keys(t.n),un=[...t.m.map(m=>['m',m]),...t.pin.flatMap(n=>[['x',n],['y',n]]),...t.roller.map(n=>['y',n])],N=ns.length*2;
 const A=Array.from({length:N},()=>new Array(un.length+1).fill(0));
 un.forEach(([k,s],j)=>{
  if(k==='m'){const [a,b]=s,[xa,ya]=t.n[a],[xb,yb]=t.n[b],L=Math.hypot(xb-xa,yb-ya),c=(xb-xa)/L,d=(yb-ya)/L,i=ns.indexOf(a)*2,q=ns.indexOf(b)*2;A[i][j]=c;A[i+1][j]=d;A[q][j]=-c;A[q+1][j]=-d}
  else A[ns.indexOf(s)*2+(k==='y'?1:0)][j]=1;
 });
 for(const [n,P] of Object.entries(t.load))A[ns.indexOf(n)*2+1][un.length]=P;
 for(let i=0;i<N;i++){
  let p=i;for(let r=i;r<N;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;[A[i],A[p]]=[A[p],A[i]];
  for(let r=0;r<N;r++)if(r!==i){const f=A[r][i]/A[i][i];if(f)for(let c=i;c<=N;c++)A[r][c]-=f*A[i][c]}
 }
 return Object.fromEntries(t.m.map((m,j)=>{const v=A[j][N]/A[j][j];return [m,Math.abs(v)<1e-9?0:v]}));
}
const len=(t,m)=>Math.hypot(t.n[m[0]][0]-t.n[m[1]][0],t.n[m[0]][1]-t.n[m[1]][1]);

const H=250;
// 桁架在畫面上的位置換算（影響線要跟桁架上下對齊時也用這個）
function place(W,t){
 const ps=Object.values(t.n),xs=ps.map(p=>p[0]),x0=Math.min(...xs),x1=Math.max(...xs),y1=Math.max(...ps.map(p=>p[1]));
 const k=Math.min((W-104)/(x1-x0),102/y1),ox=(W-(x1-x0)*k)/2-6,by=164;
 return {X:x=>ox+(x-x0)*k,Y:y=>by-y*k,x1,y1,by};
}
/*
 * 畫桁架，高 250。o＝{f:{桿名:力} 上色並標數值, tag:{桿名:文字}, d:數值小數位, cut:切線的 x 位置, hi:要加粗的桿名, dims:false 不畫尺寸, unit:false 載重不寫 kN}
 */
function draw(W,t,o={}){
 const ps=Object.values(t.n),{X,Y,x1,y1,by}=place(W,t),at=n=>[X(t.n[n][0]),Y(t.n[n][1])];
 let g='',txt='';
 for(const m of t.m){
  const [a,b]=[at(m[0]),at(m[1])],f=o.f?.[m],s=o.tag?.[m]??(f==null?'':num(f,o.d??1)),c=f==null||Math.abs(f)<1e-9?(f==null?'ink':'mut'):f>0?'sub':'add';
  if(o.hi?.includes(m))g+=Ln(...a,...b,'sub',8);
  g+=Ln(...a,...b,c,f==null?2.5:Math.abs(f)<1e-9?1.5:4,f!=null&&Math.abs(f)<1e-9?'4 4':'');
  const flat=Math.abs(a[1]-b[1])<1,low=flat&&a[1]>by-1;
  const up=Math.abs(a[0]-b[0])<1?.3:.5;   // 直桿的數值放低一點，才不會跟兩旁斜桿的數值擠在一起
  if(s)txt+=T((a[0]+b[0])/2,Math.max(a[1],b[1])-Math.abs(a[1]-b[1])*up+(flat?(low?16:-8):4),s,{c:c==='ink'?'ink':c,b:1,z:11.5});
 }
 for(const n of t.pin){const [x,y]=at(n);g+=t.pin.length>1?Ln(x,y-15,x,y+15,'ink',4)+[0,1,2].map(i=>Ln(x-8,y-4+i*9,x,y-12+i*9,'ink',1.4)).join(''):`<path d="M${x} ${y+4}l-9 14h18z" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>`}
 for(const n of t.roller){const [x,y]=at(n);g+=`<circle cx="${x}" cy="${y+12}" r="7.5" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>`}
 for(const [n,P] of Object.entries(t.load))if(P){const [x,y]=at(n),s=num(P)+(o.unit===false?'':' kN');txt+=t.n[n][1]>0?arrow(x,y-38,x,y-5,'sub',3)+T(x,y-43,s,{c:'sub',b:1,z:12}):arrow(x,y+5,x,y+36,'sub',3)+T(x,y+50,s,{c:'sub',b:1,z:12})}
 const wall=t.pin.length>1;
 for(const n in t.n){
  const [x,y]=at(n),top=t.n[n][1]>0,L=t.load[n],s=t.pin.includes(n)||t.roller.includes(n);
  g+=`<circle cx="${x}" cy="${y}" r="4.5" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>`;
  txt+=s&&wall?T(x-14,y+4,n,{b:1,a:'end'}):top?T(L?x-9:x,y-9,n,{b:1,a:L?'end':'middle'}):T(L?x-8:x,y+(s?35:L?33:18),n,{b:1,a:L?'end':'middle'});
 }
 if(o.cut!=null)g+=Ln(X(o.cut),Y(y1)-16,X(o.cut),by+20,'sub',2,'7 5');
 if(o.dims===false)return g+txt;
 // 下方標節間長度，右側標高度
 const bx=[...new Set(ps.filter(p=>p[1]===0).map(p=>p[0]))].sort((a,b)=>a-b),dy=226,hx=X(x1)+24;
 g+=Ln(X(bx[0]),dy,X(bx.at(-1)),dy,'mut',1);bx.forEach((x,i)=>{g+=Ln(X(x),dy-4,X(x),dy+4,'mut',1);if(i)g+=T((X(x)+X(bx[i-1]))/2,dy+16,`${num(x-bx[i-1])} m`,{c:'mut',z:12})});
 g+=Ln(hx,Y(0),hx,Y(y1),'mut',1)+Ln(hx-4,Y(0),hx+4,Y(0),'mut',1)+Ln(hx-4,Y(y1),hx+4,Y(y1),'mut',1)+T(hx+5,(Y(0)+Y(y1))/2+4,num(y1),{c:'mut',z:12,a:'start'});
 return g+txt;
}
const figure=(t,aria,o)=>({h:H,aria,draw:W=>draw(W,t,o)});

/* ---- 常用形狀 ---- */
// 單一尖頂：A、B 為支承，C 在下弦、D 在 C 正上方
const king=(a,b,h,load)=>({n:{A:[0,0],C:[a,0],B:[a+b,0],D:[a,h]},m:['AC','CB','AD','DB','CD'],pin:['A'],roller:['B'],load});
// 四節間 Pratt 桁架：下弦 A～E、上弦 F～H
const pratt=(a,h,load)=>({n:{A:[0,0],B:[a,0],C:[2*a,0],D:[3*a,0],E:[4*a,0],F:[a,h],G:[2*a,h],H:[3*a,h]},m:['AB','BC','CD','DE','FG','GH','AF','BF','CF','CG','CH','DH','EH'],pin:['A'],roller:['E'],load});
// n 節間桁架（n 為偶數）：下弦從 A 開始編號，接著編上弦；斜桿都往中央斜。right＝滾支放在第幾個下弦節點（小於 n 就有外伸段）
const through=(n,a,h,{right=n,load={}}={})=>{
 const N='ABCDEFGHIJKLMNOP',lo=i=>N[i],up=i=>N[n+i],nd={},m=[];
 for(let i=0;i<=n;i++)nd[lo(i)]=[i*a,0];for(let i=1;i<n;i++)nd[up(i)]=[i*a,h];
 for(let i=0;i<n;i++)m.push(lo(i)+lo(i+1));for(let i=1;i<n-1;i++)m.push(up(i)+up(i+1));for(let i=1;i<n;i++)m.push(lo(i)+up(i));
 m.push(lo(0)+up(1),up(n-1)+lo(n));for(let i=1;i<n-1;i++)m.push(i<n/2?up(i)+lo(i+1):lo(i)+up(i+1));
 return {n:nd,m,pin:['A'],roller:[lo(right)],load};
};
// 懸臂桁架：A 上、B 下固定在牆上
const cant=(a,h,load)=>({n:{A:[0,h],B:[0,0],C:[a,h],D:[a,0],E:[2*a,0]},m:['AC','BD','DE','AD','CD','CE'],pin:['A','B'],roller:[],load});
return {solve,len,draw,figure,king,pratt,cant,through,place,H};
})();
