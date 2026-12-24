/*
 * 講解插圖的共用小工具。課程的 see 文字裡寫 [[名稱]]，就會放上 pics 裡同名的圖。
 * 圖的格式：pics:{名稱:{h:高度, cap:'一句說明', draw:W=>svg 字串}}
 */
globalThis.Pic=(()=>{
const {T,Ln,arrow}=Beam,rad=d=>d*Math.PI/180;
// 把寬度分成 n 欄，回傳每欄 {x:左緣, c:中心, w:欄寬}；總寬最多 max
const cols=(W,n,max=450)=>{const w=Math.min(W,max)/n,s=(W-w*n)/2;return Array.from({length:n},(_,i)=>({x:s+i*w,c:s+(i+.5)*w,w}))};
const path=(d,{f='none',s='ink',w=2,o=1,dash=''}={})=>`<path d="${d}" fill="${f==='none'?f:`var(--${f})`}" fill-opacity="${o}" stroke="${s==='none'?s:`var(--${s})`}" stroke-width="${w}" stroke-linejoin="round" ${dash?`stroke-dasharray="${dash}"`:''}/>`;
const poly=(ps,o)=>path('M'+ps.map(p=>p.join(' ')).join('L')+'Z',o);
const box=(x,y,w,h,o={})=>poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],{f:'pale',...o});
// 函數曲線：f 直接回傳畫面座標 y
const curve=(f,a,b,s='add',w=3,dash='')=>{let d='';for(let i=0;i<=50;i++){const x=a+(b-a)*i/50;d+=(i?'L':'M')+x.toFixed(2)+' '+f(x).toFixed(2)}return path(d,{s,w,dash})};
// 曲線和基準線 y0 之間塗色
const area=(f,a,b,y0,c='add',o=.22)=>{let d=`M${a} ${y0}`;for(let i=0;i<=50;i++){const x=a+(b-a)*i/50;d+=`L${x.toFixed(2)} ${f(x).toFixed(2)}`}return path(d+`L${b} ${y0}Z`,{f:c,o,s:c})};
const dot=(x,y,r=5,c='ink')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="var(--${c})"/>`;
const ring=(x,y,r,{f='none',s='ink',w=2,o=1,dash=''}={})=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f==='none'?f:`var(--${f})`}" fill-opacity="${o}" stroke="var(--${s})" stroke-width="${w}" ${dash?`stroke-dasharray="${dash}"`:''}/>`;
// 圓弧：角度用數學方向（逆時針為正，0 度朝右）
const arc=(x,y,r,a,b,c='mut',w=2)=>path(`M${x+r*Math.cos(rad(a))} ${y-r*Math.sin(rad(a))}A${r} ${r} 0 ${Math.abs(b-a)>180?1:0} ${b>a?0:1} ${x+r*Math.cos(rad(b))} ${y-r*Math.sin(rad(b))}`,{s:c,w});
// 轉動箭頭：從角度 a 轉到 b
const turn=(x,y,r,a,b,c='sub',w=3)=>{const s=b>a?1:-1,e=b-s*14*24/r,q=[x+r*Math.cos(rad(b)),y-r*Math.sin(rad(b))],p=[x+r*Math.cos(rad(e)),y-r*Math.sin(rad(e))];return arc(x,y,r,a,e,c,w)+arrow(...p,...q,c,w)};
// 尺寸線（水平或垂直）；t＝文字，off＝文字離線的距離
const dim=(x1,y1,x2,y2,t,{c='mut',off=15}={})=>{const v=Math.abs(x1-x2)<1,k=4;return Ln(x1,y1,x2,y2,c,1.2)+(v?Ln(x1-k,y1,x1+k,y1,c,1.2)+Ln(x1-k,y2,x1+k,y2,c,1.2)+T(x1+(off>0?8:-8),(y1+y2)/2+4,t,{c,z:12,a:off>0?'start':'end'}):Ln(x1,y1-k,x1,y1+k,c,1.2)+Ln(x2,y1-k,x2,y1+k,c,1.2)+T((x1+x2)/2,y1+off,t,{c,z:12}))};
// 直角記號：從角點往 (sx,sy) 方向畫
const right=(x,y,sx,sy,k=10)=>path(`M${x+sx*k} ${y}V${y+sy*k}H${x}`,{s:'mut',w:1.5});
// 地面與牆的斜線
const ground=(x,y,w,s=1)=>Ln(x-w/2,y,x+w/2,y,'ink',3.5)+Array.from({length:Math.floor(w/11)},(_,i)=>Ln(x-w/2+i*11,y+8*s,x-w/2+8+i*11,y,'ink',1.3)).join('');
const wall=(x,y,h,s=-1)=>Ln(x,y-h/2,x,y+h/2,'ink',3.5)+Array.from({length:Math.floor(h/11)},(_,i)=>Ln(x+8*s,y-h/2+8+i*11,x,y-h/2+i*11,'ink',1.3)).join('');
const pin=(x,y)=>path(`M${x} ${y}l-9 15h18z`,{f:'bg'}),roller=(x,y)=>ring(x,y+8,7.5,{f:'bg'});
// 均布載重
const udl=(x1,x2,y,h=22,c='sub')=>{const n=Math.max(2,Math.round((x2-x1)/16));let g=Ln(x1,y-h,x2,y-h,c,1.5);for(let i=0;i<=n;i++)g+=arrow(x1+(x2-x1)*i/n,y-h,x1+(x2-x1)*i/n,y-1,c,1.3);return g};
// 流程方塊：items＝[[上行, 下行, 顏色]…]，中間用箭頭連接
const flow=(W,y,items)=>{const cs=cols(W,items.length,430),h=54;return items.map(([a,b,c='ink'],i)=>box(cs[i].x+7,y,cs[i].w-14,h,{s:c==='ink'?'line':c})+T(cs[i].c,y+23,a,{c,b:1,z:13})+T(cs[i].c,y+42,b,{c:'mut',z:12})+(i?arrow(cs[i].x-7,y+h/2,cs[i].x+7,y+h/2,'mut',2):'')).join('')};
// 影響線：ps＝[[位置, 高度, 標示文字?, 文字水平位移?]…]，正值畫在基準線上方；X＝位置換算、k＝每單位高度的像素
const graph=(X,y,ps,k,c='add')=>path(`M${X(ps[0][0])} ${y}`+ps.map(p=>`L${X(p[0])} ${y-k*p[1]}`).join('')+`L${X(ps.at(-1)[0])} ${y}Z`,{f:c,o:.2,s:c,w:2.5})+Ln(X(ps[0][0]),y,X(ps.at(-1)[0]),y,'ink',1.5)
 +ps.filter(p=>p[2]).map(p=>T(X(p[0])+(p[3]??0),y-k*p[1]+(p[1]<0?16:-7),p[2],{c,b:1,z:12})).join('');
// 下標文字：sb('R','A')，後面還能接一般文字
const sb=(a,b)=>`${a}<tspan dy="4" font-size=".78em">${b}</tspan><tspan dy="-4">&#8203;</tspan>`;
return {rad,sb,cols,path,poly,box,curve,area,dot,ring,arc,turn,dim,right,ground,wall,pin,roller,udl,flow,graph};
})();
