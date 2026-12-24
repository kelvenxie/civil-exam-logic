/*
 * 鋼結構的共用工具。單位：tf、cm；彎矩用 tf-cm，課程顯示時再除以 100 換成 tf·m。
 * 係數依鋼構造建築物鋼結構設計技術規範（96 年版、99 年修正）。規範改版時先改這裡。
 */
globalThis.Steel=(()=>{
const P=Pic,{T,Ln,arrow,num}=Beam,E=2040,G=810;
// 鋼材：[降伏應力 Fy, 抗拉強度 Fu]，板厚 40 mm 以下
const MAT={SN400B:[2.4,4.1],SN490B:[3.3,5]};
// F10T 螺栓：[直徑 cm, 斷面積 cm², 最小預拉力 tf]（表 10.3-1）
const BOLT={M20:[2,3.14,16.5],M22:[2.2,3.8,19.9],M24:[2.4,4.52,23.7]};
// H 型斷面性質（不計圓角）：d 全深、b 翼板寬、tw 腹板厚、tf 翼板厚
const hsec=q=>{const {d,b,tw,tf}=q,h=d-2*tf,A=2*b*tf+h*tw,Ix=(b*d**3-(b-tw)*h**3)/12,Iy=(2*tf*b**3+h*tw**3)/12,Sx=2*Ix/d,J=(2*b*tf**3+h*tw**3)/3,Cw=Iy*(d-tf)**2/4;
 return {...q,h,A,Ix,Iy,Sx,Sy:2*Iy/b,Zx:b*tf*(d-tf)+tw*h*h/4,Zy:tf*b*b/2+h*tw*tw/4,rx:Math.sqrt(Ix/A),ry:Math.sqrt(Iy/A),J,Cw,X1:Math.PI/Sx*Math.sqrt(E*G*J*A/2),X2:4*Cw/Iy*(Sx/(G*J))**2}};
// 等邊角鋼（不計圓角）：B 肢寬、t 厚。Ixy 為負值時，最小慣性矩＝I＋Ixy
const angle=(B,t)=>{const A=t*(2*B-t),c=(B*t*t/2+(B-t)*t*(B+t)/2)/A,I=B*t**3/12+B*t*(c-t/2)**2+t*(B-t)**3/12+t*(B-t)*((B+t)/2-c)**2,Ixy=B*t*(B/2-c)*(t/2-c)+(B-t)*t*(t/2-c)*((B+t)/2-c);return {A,c,I,Ixy}};
// 受壓：極限設計法 6.2；容許應力設計法 6.3（Q 為局部挫屈折減，附錄 1）
const fcr=(s,Fy)=>{const l=s/Math.PI*Math.sqrt(Fy/E);return {l,F:l<=1.5?Math.exp(-.419*l*l)*Fy:.877/l/l*Fy}};
const asd=(s,Fy,Q=1)=>{const Cc=Math.sqrt(2*Math.PI**2*E/(Q*Fy)),x=s/Cc,FS=x<1?5/3+3*x/8-x**3/8:23/12;return {Cc,x,FS,Fa:x<1?Q*(1-x*x/2)*Fy/FS:Math.PI**2*E/s/s/FS}};
const qs=(bt,Fy)=>{const k=bt*Math.sqrt(Fy);return k<=20?1:k<40?1.34-.017*k:1100/k/k};
// 側向扭轉挫屈：q 要有 Lp,Lr,Mp,Mr；Lb > Lr 時還要 Sx,X1,X2,ry
const ltb=(q,Lb,Cb=1)=>{const s=Lb/q.ry;return Lb<=q.Lp?q.Mp:Math.min(q.Mp,Lb<=q.Lr?Cb*(q.Mp-(q.Mp-q.Mr)*(Lb-q.Lp)/(q.Lr-q.Lp)):Cb*q.Sx*q.X1*Math.SQRT2/s*Math.sqrt(1+q.X1**2*q.X2/(2*s*s)))};
const lr=(q,FL)=>q.ry*q.X1/FL*Math.sqrt(1+Math.sqrt(1+q.X2*FL*FL));
// 寬厚比內插：λ 介於 λp 與 λr
const mid=(Mp,Mr,l,lp,lr)=>l<=lp?Mp:Mp-(Mp-Mr)*(l-lp)/(lr-lp);
// 塊狀撕裂 10.4(3)：面積 cm²，回傳已乘 φ = 0.75 的強度
const block=(q,Fy,Fu)=>{const a=Fu*q.Ant,b=.6*Fu*q.Anv;return .75*Math.min(a+b,a>=b?.6*Fy*q.Agv+a:b+Fy*q.Agt)};

/* ---- 畫圖 ---- */
// H 型斷面外形：中心 cx、上緣 y、高 H、寬 B、翼板厚 t、腹板厚 w（像素）
const hp=(cx,y,B,H,t,w)=>[[-B/2,0],[B/2,0],[B/2,t],[w/2,t],[w/2,H-t],[B/2,H-t],[B/2,H],[-B/2,H],[-B/2,H-t],[-w/2,H-t],[-w/2,t],[-B/2,t]].map(([a,b])=>[cx+a,y+b]);
const px=(q,H=104,mb=110)=>{const k=Math.min(H/q.d,mb/q.b);return {B:q.b*k,H:q.d*k,t:Math.max(7,q.tf*k),w:Math.max(6,q.tw*k)}};
const hs=(cx,y,q,o={})=>{const z=px(q,o.H,o.mb);return P.poly(hp(cx,y,z.B,z.H,z.t,z.w),{f:'pale',w:2.5,...o})};
// 帶尺寸的 H 型斷面。lab＝{d,b,tf,tw} 的文字
const hfig=(q,lab,aria,note)=>({h:178,aria,draw:W=>{const cx=W/2,y=30,z=px(q);return hs(cx,y,q)+P.dim(cx-z.B/2-12,y,cx-z.B/2-12,y+z.H,lab.d,{off:-1})+T(cx,y-9,lab.b,{c:'mut',z:12})+P.dim(cx+z.B/2+10,y,cx+z.B/2+10,y+z.t,lab.tf)+T(cx+z.w/2+7,y+z.H/2+4,lab.tw,{c:'mut',z:12,a:'start'})+(note?T(cx,y+z.H+24,note,{b:1,z:12.5,c:'sub'}):'')}});
// L 型角鋼：左上角 (x,y)、邊長 s、厚 t（像素）；肢背在左下
const lp=(x,y,s,t)=>[[x,y],[x+t,y],[x+t,y+s-t],[x+s,y+s-t],[x+s,y+s],[x,y+s]];
// 帶孔的受拉板。holes＝[[x,y]…] 以板左上角為原點（像素）；line＝斷裂線
const plate=(x,y,w,h,holes,line,o={})=>P.box(x,y,w,h,{f:'pale',w:2.5})+holes.map(([a,b])=>P.ring(x+a,y+b,o.r??7,{f:'bg',w:2})).join('')+(line?P.path('M'+line.map(([a,b])=>`${x+a} ${y+b}`).join('L'),{s:'sub',w:3,dash:'6 4'}):'')+(o.pull===false?'':arrow(x+w+4,y+h/2,x+w+34,y+h/2,'sub',5));
return {E,G,MAT,BOLT,hsec,angle,fcr,asd,qs,ltb,lr,mid,block,hp,px,hs,hfig,lp,plate};
})();
