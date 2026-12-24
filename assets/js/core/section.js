/*
 * 斷面：由矩形組成，計算面積、形心、慣性矩、面積一次矩，並畫出斷面圖。單位一律 cm。
 * 格式：[{b:寬, h:高, y:底邊高度, hole:true（挖空）}]，左右對稱，y 從斷面最底部往上量
 */
globalThis.Section=(()=>{
const {num,T,Ln}=Beam;
const sg=r=>r.hole?-1:1;
function props(rs){
 const A=rs.reduce((s,r)=>s+sg(r)*r.b*r.h,0),Ay=rs.reduce((s,r)=>s+sg(r)*r.b*r.h*(r.y+r.h/2),0),yb=Ay/A;
 const I=rs.reduce((s,r)=>s+sg(r)*(r.b*r.h**3/12+r.b*r.h*(r.y+r.h/2-yb)**2),0),H=Math.max(...rs.map(r=>r.y+r.h));
 // y 以上的面積對形心軸的一次矩
 const Q=y=>rs.reduce((s,r)=>{const lo=Math.max(y,r.y),hi=r.y+r.h;return hi>lo?s+sg(r)*r.b*(hi-lo)*((hi+lo)/2-yb):s},0);
 return {A,Ay,yb,I,H,Q,top:H-yb};
}
const rect=(b,h)=>[{b,h,y:0}];
const tee=(bf,tf,bw,hw)=>[{b:bw,h:hw,y:0},{b:bf,h:tf,y:hw}];
const ibeam=(bf,tf,tw,hw)=>[{b:bf,h:tf,y:0},{b:tw,h:hw,y:tf},{b:bf,h:tf,y:tf+hw}];
const box=(B,H,b,h)=>[{b:B,h:H,y:0},{b,h,y:(H-h)/2,hole:true}];

/*
 * 畫斷面。c＝{cx:中心 x, top:上緣 y, h:可用高度, w:可用寬度, na:畫形心軸, shade:塗色範圍 [y1,y2], dims:false 不標尺寸}
 * 回傳 {g:圖, Y:高度轉座標, right:右緣 x, left:左緣 x}
 */
function draw(rs,c){
 const H=Math.max(...rs.map(r=>r.y+r.h)),B=Math.max(...rs.map(r=>r.b)),k=Math.min(c.h/H,c.w/B),bot=c.top+H*k,Y=y=>bot-y*k,X=b=>c.cx-b*k/2;
 let g='';
 for(const r of rs)g+=`<rect x="${X(r.b)}" y="${Y(r.y+r.h)}" width="${r.b*k}" height="${r.h*k}" fill="var(--${r.hole?'bg':'pale'})" stroke="var(--ink)" stroke-width="2"/>`;
 if(c.shade)for(const r of rs){const lo=Math.max(c.shade[0],r.y),hi=Math.min(c.shade[1],r.y+r.h);if(hi>lo&&!r.hole)g+=`<rect x="${X(r.b)}" y="${Y(hi)}" width="${r.b*k}" height="${(hi-lo)*k}" fill="var(--add)" fill-opacity=".35"/>`}
 if(c.dims!==false){
  const solid=rs.filter(r=>!r.hole).sort((a,b)=>a.y-b.y),hole=rs.find(r=>r.hole),tp=solid.at(-1),bt=solid[0],md=solid.length>2?solid[1]:null,dx=X(B)-14;
  g+=T(c.cx,Y(H)-8,`${num(tp.b)} cm`,{c:'mut',z:12});
  if(bt.b!==tp.b)g+=T(c.cx,Y(0)+17,`${num(bt.b)} cm`,{c:'mut',z:12});
  if(md)g+=T(X(-md.b)+6,Y(md.y+md.h*.22)+4,`${num(md.b)} cm`,{c:'mut',z:12,a:'start'});
  if(hole)g+=T(c.cx,Y(H/2)-4,`內 ${num(hole.b)}`,{c:'mut',z:12})+T(c.cx,Y(H/2)+12,`× ${num(hole.h)}`,{c:'mut',z:12});
  const ys=[...new Set([0,H,...solid.flatMap(r=>[r.y,r.y+r.h])])].sort((a,b)=>a-b);
  g+=Ln(dx,Y(0),dx,Y(H),'mut',1);
  ys.forEach((y,i)=>{g+=Ln(dx-4,Y(y),dx+4,Y(y),'mut',1);if(i)g+=T(dx-7,(Y(ys[i-1])+Y(y))/2+4,num(y-ys[i-1]),{c:'mut',z:12,a:'end'})});
 }
 if(c.na){const p=props(rs);g+=Ln(X(B)-6,Y(p.yb),X(-B)+12,Y(p.yb),'sub',2,'6 4')}
 return {g,Y,left:X(B),right:X(-B)};
}
// 單獨一張斷面圖
const figure=(rs,aria,opt={})=>({h:250,aria,draw:W=>draw(rs,{cx:W/2+10,top:28,h:188,w:Math.min(W-130,260),...opt}).g});
return {props,rect,tee,ibeam,box,draw,figure};
})();
