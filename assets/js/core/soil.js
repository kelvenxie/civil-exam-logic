/*
 * 土壤力學共用：水的單位重、土層剖面圖、應力隨深度變化圖。
 * 土層格式：ls＝[{h:厚度 m, name:名稱, g:單位重 kN/m³}]，由上往下；水位以下的那段要自己先切成另一層
 */
globalThis.Soil=(()=>{
const {num,T,Ln}=Beam,P=Pic;
const GW=9.81;
// 水面記號：倒三角形加兩條短線
const level=(x,y)=>P.path(`M${x} ${y}l-7 -11h14z`,{f:'bg',s:'add',w:2})+Ln(x-6,y+4,x+6,y+4,'add',1.5)+Ln(x-3,y+8,x+3,y+8,'add',1.5);
/*
 * 土層剖面。o＝{dw:水位深度（負值＝水面高出地面）, q:地表均布載重 kPa, z:要標的深度, name:該點名稱, top:地表的 y, H:剖面高度}
 */
function column(W,ls,o={}){
 const D=ls.reduce((s,l)=>s+l.h,0),top=o.top??58,H=o.H??150,k=H/D,w=Math.min(W-150,230),x=(W-w)/2+6,Y=z=>top+z*k;let g='',t='',z=0;
 ls.forEach((l,i)=>{const wet=o.dw!=null&&z>=o.dw-1e-9;g+=P.box(x,Y(z),w,l.h*k,{f:wet?'add':'sub',o:wet?.14+.05*(i%2):.1+.06*(i%2),s:'ink',w:1.5});t+=T(x+w/2,Y(z+l.h/2)+5,`${l.name}　γ = ${num(l.g,2)}`,{b:1,z:13})+P.dim(x-12,Y(z),x-12,Y(z+l.h),`${num(l.h,2)} m`,{off:-1});z+=l.h});
 g+=Ln(x-6,Y(0),x+w+6,Y(0),'ink',3.5);
 if(o.dw!=null){if(o.dw<0)g+=P.box(x,Y(o.dw),w,-o.dw*k,{f:'add',o:.25,s:'add',w:1.5})+P.dim(x-12,Y(o.dw),x-12,Y(0),`${num(-o.dw,2)} m`,{off:-1});g+=level(x+w+16,Y(o.dw));t+=T(x+w+28,Y(o.dw)-1,'水位',{c:'add',b:1,a:'start',z:12})}
 if(o.q){g+=P.udl(x+4,x+w-4,top-4,20);t+=T(x+w/2,top-30,`${num(o.q)} kPa`,{c:'sub',b:1})}
 if(o.z!=null){g+=P.dot(x+w-14,Y(o.z),6,'sub');t+=T(x+w+12,Y(o.z)+9,o.name??'A',{c:'sub',b:1,a:'start',z:15})}
 return g+t;
}
/*
 * σ、u、σ′ 三張圖並排。ps＝[[深度, 總應力, 水壓]…]；y0＝地表的 y，H＝圖高
 */
function stress(W,ps,{y0=30,H=130,dw}={}){
 const D=ps.at(-1)[0],k=H/D,mx=Math.max(1,...ps.map(p=>p[1]));
 return P.cols(W,3,460).map((c,i)=>{const w=c.w-34,x=c.x+10,val=p=>[p[1],p[2],p[1]-p[2]][i],col=['ink','add','sub'][i],e=ps.at(-1);
  return T(c.c,y0-14,['總應力 σ','水壓 u','有效應力 σ′'][i],{b:1,c:col,z:12.5})+P.poly([[x,y0],...ps.map(p=>[x+w*Math.max(0,val(p))/mx,y0+p[0]*k]),[x,y0+H]],{f:col,o:.18,s:col})+Ln(x,y0,x,y0+H,'ink',2)+(dw>0&&dw<D?Ln(x,y0+dw*k,x+w,y0+dw*k,'add',1.2,'4 4'):'')+T(x+w/2,y0+H+18,num(val(e),1),{b:1,c:col})}).join('');
}
return {GW,level,column,stress};
})();
