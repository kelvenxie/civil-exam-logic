/*
 * 工程測量的共用工具。坐標一律寫成 [E, N]（東、北），方位角從北方順時針量，單位是度。
 */
globalThis.Survey=(()=>{
const P=Pic,{T,Ln,arrow,num}=Beam,{rad}=P,RHO=206264.806;               // RHO：1 弧度等於幾秒
const deg=r=>r*180/Math.PI,norm=a=>(a%360+360)%360;
const sin=a=>Math.sin(rad(a)),cos=a=>Math.cos(rad(a));
// 十進位度數 → 度分秒文字；k＝秒的小數位
const dms=(v,k=0)=>{const u=10**k,s=Math.round(Math.abs(v)*3600*u),p=(n,w)=>String(n).padStart(w,'0'),q=s%(60*u);return `${v<0?'−':''}${Math.floor(s/3600/u)}°${p(Math.floor(s/60/u)%60,2)}′${p(k?(q/u).toFixed(k):q,k?k+3:2)}″`};
const both=v=>`${v.toFixed(4)}°（${dms(v)}）`;
// 反算：兩點 → 距離與方位角；正算：起點、方位角、距離 → 終點
const inv=(a,b)=>({s:Math.hypot(b[0]-a[0],b[1]-a[1]),az:norm(deg(Math.atan2(b[0]-a[0],b[1]-a[1])))});
const fwd=(a,az,s)=>[a[0]+s*sin(az),a[1]+s*cos(az)];
// 加權平均：xs 觀測值、ps 權 → 最或是值、單位權中誤差（後驗）、權的總和
const wmean=(xs,ps)=>{const p=ps.reduce((s,v)=>s+v,0),x=xs.reduce((s,v,i)=>s+v*ps[i],0)/p,s0=Math.sqrt(xs.reduce((s,v,i)=>s+ps[i]*(v-x)**2,0)/(xs.length-1));return {x,p,s0,sx:s0/Math.sqrt(p)}};
// 坐標法面積
const area=ps=>Math.abs(ps.reduce((s,[e,n],i)=>{const [f,m]=ps[(i+1)%ps.length];return s+e*m-f*n},0))/2;
// 克羅梭曲線：從起點走長度 l 的切線坐標（A²＝R·ℓ），用級數積分
const cloth=(A,l)=>{const n=400,h=l/n;let x=0,y=0;for(let i=0;i<n;i++){const s=(i+.5)*h,t=s*s/2/A/A;x+=Math.cos(t)*h;y+=Math.sin(t)*h}return [x,y]};

/* ---- 畫圖 ---- */
// 把平面坐標放進畫面：回傳 p=>[x,y]。mx、my＝左右、上下留白
const fit=(W,H,ps,{mx=44,my=30,max=300}={})=>{const e=ps.map(p=>p[0]),n=ps.map(p=>p[1]),a=Math.min(...e),b=Math.max(...e),c=Math.min(...n),d=Math.max(...n),k=Math.min(Math.min(W-2*mx,max)/Math.max(1e-9,b-a),(H-2*my)/Math.max(1e-9,d-c));return p=>[W/2+(p[0]-(a+b)/2)*k,H/2-(p[1]-(c+d)/2)*k]};
// 測點：小圓點加名稱；(dx,dy) 是文字離點的方向
const pt=(x,y,t,dx=0,dy=-1,c='ink')=>P.ring(x,y,4.5,{f:'bg',s:c,w:2.5})+T(x+dx*11,y+dy*13+5,t,{b:1,c,a:dx>.3?'start':dx<-.3?'end':'middle'});
// 指北箭頭
const north=(x,y,h=34,t='N',c='mut')=>arrow(x,y,x,y-h,c,2.5)+T(x,y-h-6,t,{c,b:1,z:12.5});
// 從北方順時針轉到方位角 az 的弧線箭頭
const sweep=(x,y,r,az,c='sub')=>az>28?P.turn(x,y,r,90,90-az,c,2.5):P.arc(x,y,r,90,90-az,c,2.5);
// 水準儀（望遠鏡中心在 x,y）與水準尺（底部在 x,y，高 h）
const level=(x,y,g)=>Ln(x,y+6,x-15,g,'ink',2.5)+Ln(x,y+6,x+15,g,'ink',2.5)+Ln(x,y+6,x,g-4,'ink',2)+P.box(x-13,y-6,26,12,{f:'bg',w:2.5});
const staff=(x,y,h,c='ink')=>P.box(x-5,y-h,10,h,{f:'pale',s:c,w:2})+Array.from({length:Math.floor(h/10)},(_,i)=>Ln(x-5,y-i*10-5,x+(i%2?0:3),y-i*10-5,c,1.5)).join('');
return {RHO,deg,norm,sin,cos,dms,both,inv,fwd,wmean,area,cloth,fit,pt,north,sweep,level,staff};
})();
