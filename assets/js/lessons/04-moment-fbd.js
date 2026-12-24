/* 第 4 課：力矩與自由體圖 */
{
const P=Pic;
const {num,T,Ln,arrow,scale}=Beam,rad=d=>d*Math.PI/180;
// 蹺蹺板：左邊固定 30 kN 在 2 m，右邊可調
const seesaw=(W,P,d)=>{
 const cx=W/2,cy=138,u=Math.min((W-60)/2,250)/4.4,m=30*2-P*d,a=Math.max(-11,Math.min(11,-m/7)),r=rad(a);
 const pt=x=>[cx+x*u*Math.cos(r),cy+x*u*Math.sin(r)];
 const [x1,y1]=pt(-4.2),[x2,y2]=pt(4.2),[lx,ly]=pt(-2),[px,py]=pt(d);
 let g=`<path d="M${cx} ${cy+4}l-20 40h40z" fill="var(--pale)" stroke="var(--ink)" stroke-width="2"/>`+Ln(x1,y1,x2,y2,'ink',7);
 g+=arrow(lx,ly-58,lx,ly-6,'sub',3)+T(lx,ly-65,'30 kN',{c:'sub',b:1})+arrow(px,py-30-P*.5,px,py-6,'add',3)+T(px,py-37-P*.5,`${P} kN`,{c:'add',b:1});
 return g+Ln(cx-2*u,206,cx,206,'sub',2)+T(cx-u,224,'2 m',{c:'sub'})+Ln(cx,206,cx+d*u,206,'add',2)+T(cx+d*u/2,224,`${num(d,1)} m`,{c:'add'})+Ln(cx,199,cx,213,'mut',1);
};
// O 點在左端，一個向上力和一個向下力
const two=(W,F1,x1,F2,x2,L)=>{
 const X=scale(W,L),y=92;let g=`<rect x="${X(0)}" y="${y-5}" width="${X(L)-X(0)}" height="10" fill="var(--pale)" stroke="var(--ink)" stroke-width="2"/><circle cx="${X(0)}" cy="${y}" r="7" fill="var(--ink)"/>`+T(X(0)-14,y+5,'O',{b:1,a:'end'});
 g+=arrow(X(x1),y+56,X(x1),y+7,'add',3)+T(X(x1),y+72,`${F1} kN`,{c:'add',b:1})+arrow(X(x2),y-54,X(x2),y-7,'sub',3)+T(X(x2),y-61,`${F2} kN`,{c:'sub',b:1});
 const dim=(x,yy)=>Ln(X(0),yy,X(x),yy,'mut',1)+Ln(X(0),yy-4,X(0),yy+4,'mut',1)+Ln(X(x),yy-4,X(x),yy+4,'mut',1)+T((X(0)+X(x))/2,yy+17,`${num(x)} m`,{c:'mut',z:12});
 return g+dim(x1,186)+dim(x2,212);
};
Lessons.add({
id:'04-moment-fbd',no:4,unit:'力學的地基',title:'力矩與自由體圖',goal:'算得出一個力「轉動」的效果，並能把構件單獨畫出來、標齊所有力。',mins:50,
see:`
<h3>力矩＝力 × 垂直距離</h3>
<div class="f">M = F × d</div>
[[door]] [[perp]]
<p>開門時推門把很輕鬆，推門軸旁邊就很吃力，因為距離 d 變短了。這裡的 d 是轉動點到<b>力的作用線的垂直距離</b>，單位是 kN·m。</p>
<p>方向自己規定，但整題要一致。這裡用<b>逆時針為正</b>。平衡的意思就是：順時針和逆時針的力矩剛好抵銷。</p>
<h3>分布載重先換成一個集中力</h3>
<p>算力矩時，把整段 w 用一個合力代替：大小 = <b class="a">w × 長度</b>，作用在那段的<b>正中間</b>。這正是上一課的矩形面積。</p>
[[udl]]
<h3>自由體圖：把構件「剪下來」</h3>
[[fbd]]
<ol>
<li>把要分析的構件單獨畫出來，不畫周圍的東西。</li>
<li>標上所有載重。</li>
<li>每剪斷一個支承，就補上它原本提供的力。</li>
<li>標尺寸和正方向。</li>
</ol>
<div class="exam"><b>最重要的習慣：</b>先畫自由體圖再列式。漏掉一個力，後面全錯；而考卷上的圖本身也是閱卷的依據。</div>`,
pics:{
 door:{h:172,cap:'從上往下看一扇門：同樣的力，推門把（d 大）轉得動，推門軸旁（d 小）轉不動。',draw:W=>P.cols(W,2,430).map((c,i)=>{const w=c.w-50,x=c.c-w/2,y=92,d=i?w*.25:w*.92;return P.box(x,y-5,w,10,{f:'pale'})+P.dot(x,y,8)+T(x,y+24,'門軸',{z:12,c:'mut'})+arrow(x+d,y-52,x+d,y-8,'sub',4)+T(x+d,y-58,'F',{c:'sub',b:1})+P.dim(x,y+42,x+d,y+42,i?'d 小':'d 大',{c:'add'})+T(c.c,164,i?'很吃力':'很輕鬆',{b:1})}).join('')},
 perp:{h:176,cap:'力是斜的時候，d 不是沿著桿子量，是從轉動點「垂直」量到力的延長線。',draw:W=>{const x=W/2-110,y=118,L=190,a=P.rad(40),px=x+L,d=L*Math.sin(a),fx=x+d*Math.sin(a),fy=y+d*Math.cos(a)*-1;
  // 力沿 40° 斜向下作用在 px；作用線通過 (px,y)，方向 (cos,sin)
  const ux=Math.cos(a),uy=Math.sin(a),t=(x-px)*ux,qx=px+t*ux,qy=y+t*uy;
  return Ln(qx-20*ux,qy-20*uy,px+24*ux,y+24*uy,'mut',1.5,'6 4')+Ln(x,y,px,y,'ink',6)+P.dot(x,y,8)+T(x,y+26,'轉動點 O',{b:1,z:12})+arrow(px-64*ux,y-64*uy,px-5*ux,y-5*uy,'sub',4)+T(px-30*ux+16,y-30*uy-8,'F',{c:'sub',b:1,a:'start'})+Ln(x,y,qx,qy,'add',3.5)+T((x+qx)/2-8,(y+qy)/2-4,'d',{c:'add',b:1,z:17,a:'end'})+`<g transform="translate(${qx} ${qy}) rotate(40)">${P.right(0,0,1,1,11)}</g>`+T(px-4,y+24,'桿長（不是 d）',{c:'mut',z:12,a:'end'})}},
 udl:{h:168,cap:'均布載重換成一個合力：大小是 w × 長度，位置在正中間。',draw:W=>P.cols(W,2,430).map((c,i)=>{const w=c.w-50,x=c.c-w/2,y=92;return (i?arrow(c.c,34,c.c,y-8,'add',4.5)+T(c.c,26,'5 × 4 = 20 kN',{c:'add',b:1,z:12}):P.udl(x,x+w,y-6,30)+T(c.c,48,'5 kN/m',{c:'sub',b:1,z:12}))+P.box(x,y-6,w,11)+P.pin(x,y+6)+P.roller(x+w,y+6)+(i?P.dim(x,134,c.c,134,'2 m')+P.dim(c.c,134,x+w,134,'2 m'):P.dim(x,134,x+w,134,'4 m'))}).join('')},
 fbd:{h:252,cap:'上：真實的梁。下：自由體圖，把支承拿掉，換成它原本提供的力（藍色）。',draw:W=>{const w=Math.min(W-90,280),x=(W-w)/2,p=x+w*.35;let g='';for(const [y,f] of [[74,0],[194,1]]){g+=arrow(p,y-46,p,y-7,'sub',4)+T(p+10,y-34,'10 kN',{c:'sub',b:1,a:'start'})+P.box(x,y-6,w,12);g+=f?arrow(x,y+44,x,y+9,'add',4)+T(x+10,y+38,P.sb('R','A'),{c:'add',b:1,a:'start'})+arrow(x+w,y+44,x+w,y+9,'add',4)+T(x+w-10,y+38,P.sb('R','B'),{c:'add',b:1,a:'end'}):P.pin(x,y+6)+P.roller(x+w,y+6)+T(x,y+38,'A',{b:1})+T(x+w,y+38,'B',{b:1})}return g+arrow(W/2+20,108,W/2+20,136,'mut',2.5)+T(W/2+32,127,'剪掉支承',{c:'mut',z:12,a:'start'})}}},
demo:{h:234,aria:'蹺蹺板左右兩側力矩平衡',ctl:[{id:'P',label:'右側重量',unit:'kN',min:10,max:60,step:5,v:30},{id:'d',label:'右側距離',unit:'m',min:.5,max:4,step:.5,v:3}],
 draw:(v,W)=>seesaw(W,v.P,v.d),
 read:v=>{const m=60-v.P*v.d;return `<span>左側 30 × 2 = <b class="s">60</b></span><span>右側 ${v.P} × ${num(v.d,1)} = <b class="a">${num(v.P*v.d,1)}</b> kN·m</span><span>${m===0?'<b>平衡</b>':m>0?'往左倒，差 '+num(m,1):'往右倒，差 '+num(-m,1)}</span>`}},
think:[
 {q:'右側只有 15 kN，要放在多遠才能平衡左側的 30 kN × 2 m？',opts:['1 m','2 m','4 m'],a:2,why:'15 × d = 60，d = 4 m。力只有一半，距離就要兩倍。'},
 {q:'一個力的作用線剛好通過轉動點，它的力矩是多少？',opts:['0','等於力的大小','無限大'],a:0,why:'垂直距離是 0，所以力矩是 0。下一課會利用這點，讓未知數自動消失。'}],
guide:{prompt:'懸臂梁長 <b>3 m</b>，左端固定。自由端有 <b>10 kN</b> 向下的集中力，全長有 <b>4 kN/m</b> 的均布載重。求固定端的反力和彎矩大小。',
 fig:{h:Beam.FIG_H,aria:'懸臂梁載重圖',draw:W=>Beam.figure(W,{L:3,fix:true,pts:[{P:10,x:3}],udl:[{w:4,a:0,b:3}]})},
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const b={L:3,fix:true,udl:[{w:4,a:0,b:3,dx:-16}],pts:[{P:10,x:3}]},n={...b,udl:[],pts:[]};
  return [M.beam(110,{...b,pts:[]},'把整排均布載重*加總*成一個力。',({X,y})=>P.box(X(0)+6,y-28,X(3)-X(0)-6,20,{f:'sub',o:.35,s:'sub'})+T(X(1.5),y+30,'總重 ?',{c:'sub',b:1})),
   M.beam(128,{...b,pts:[],udl:[{w:4,a:0,b:3,dx:-52}]},'均布載重的 ~合力~ 作用在正中間，要找它到*固定端的距離*。',({X,y})=>M.down(X(1.5),y,'')+P.dim(X(0),y+32,X(1.5),y+32,'距離 ?',{c:'sub'})),
   M.beam(142,n,'~往下的力~有兩個，固定端要用*往上的反力*頂住。',({X,y})=>M.down(X(1.5),y,'12 kN')+M.down(X(3),y,'10 kN')+M.up(X(0),y,'反力 ?')),
   M.beam(128,n,'力矩＝力 × 距離。10 kN 會讓梁繞著固定端*往下轉*。',({X,y})=>M.down(X(3),y,'10 kN')+P.dim(X(0),y+36,X(3),y+36,'力臂 3 m',{c:'add'})+P.turn(X(0),y,36,58,-50,'sub',4)),
   M.beam(146,n,'兩個力都讓梁往同一邊轉，所以*兩個力矩相加*。',({X,y})=>M.down(X(1.5),y,'12 kN')+M.down(X(3),y,'10 kN')+P.dim(X(0),y+28,X(1.5),y+28,'1.5 m',{c:'add'})+P.dim(X(0),y+54,X(3),y+54,'3 m',{c:'add'})+P.turn(X(0),y,36,58,-50,'sub',4))]})())(Beam,Pic,Mark),
 steps:[
  {ask:'均布載重的總重是多少？',unit:'kN',answer:12,d:1,hints:['w × 長度。'],why:'4 × 3 = 12 kN'},
  {ask:'這個合力距離固定端多遠？',unit:'m',answer:1.5,d:2,hints:['均布載重是矩形，合力在正中間。'],why:'3 ÷ 2 = 1.5 m',traps:[{v:3,say:'那是自由端的位置。合力在載重範圍的正中間。'}]},
  {ask:'固定端要往上頂多少力？',unit:'kN',answer:22,d:1,hints:['往上的力 = 所有往下的力加起來。','12 + 10。'],why:'12 + 10 = 22 kN'},
  {ask:'10 kN 對固定端的力矩是多少？',unit:'kN·m',answer:30,d:1,hints:['力 × 距離，距離是全長 3 m。'],why:'10 × 3 = 30 kN·m'},
  {ask:'固定端的總彎矩大小是多少？',unit:'kN·m',answer:48,d:1,hints:['均布載重的力矩 = 12 × 1.5。','30 + 18。'],why:'30 + 12 × 1.5 = 30 + 18 = 48 kN·m',traps:[{v:66,say:'均布載重的力臂是 1.5 m，不是 3 m。'}]}]},
practice:[
 {name:'兩個力的合力矩',make(r){const F1=r.step(10,60,5),x1=r.int(1,3),F2=r.step(10,60,5),x2=x1+r.int(1,3),L=x2+1,m=F1*x1-F2*x2;return{
  data:{F1,x1,F2,x2},prompt:`桿件受一個向上的力和一個向下的力。求它們對 <b>O 點</b>的合力矩，<b>逆時針為正</b>，順時針請填負號。`,fig:{h:234,aria:'向上力與向下力作用在桿件上',draw:W=>two(W,F1,x1,F2,x2,L)},
  fields:[{label:'合力矩',unit:'kN·m',answer:m,d:1,traps:[{v:F1*x1+F2*x2,say:'兩個力的轉動方向相反，要相減。'},{v:F2*(x2-x1),say:'距離要從 O 點量，不是兩個力之間的距離。'}]}],
  solution:[`向上的 ${F1} kN 在 O 右邊，會逆時針轉：+${F1} × ${x1} = +${F1*x1}`,`向下的 ${F2} kN 在 O 右邊，會順時針轉：−${F2} × ${x2} = −${F2*x2}`,`合力矩 = ${F1*x1} − ${F2*x2} = <b>${num(m)} kN·m</b>（${m>0?'逆時針':m<0?'順時針':'平衡'}）`]}}},
 {name:'斜力對固定端的力矩',make(r){const P=r.step(10,50,5),L=r.step(2,6,.5),a=r.pick([30,40,45,50,60]),v=P*Math.sin(rad(a)),b={L,fix:true,pts:[{P,x:L,ang:a}]};return{
  data:{beam:b},prompt:`懸臂梁長 <b>${num(L)} m</b>，自由端受 <b>${P} kN</b> 的斜力，與水平夾 <b>${a}°</b>。求固定端 A 的垂直反力和彎矩大小。`,fig:{h:Beam.FIG_H,aria:'懸臂梁自由端受斜力',draw:W=>Beam.figure(W,b)},
  fields:[{label:'垂直反力',unit:'kN',answer:v,d:2,traps:[{v:P*Math.cos(rad(a)),say:'那是水平分力。角度與水平夾，垂直分力用 sin。'},{v:P,say:'斜力只有垂直分量由垂直反力承擔。'}]},{label:'彎矩大小',unit:'kN·m',answer:v*L,d:1,traps:[{v:P*L,say:'要用垂直分力乘距離，不是整個斜力。'},{v:P*Math.cos(rad(a))*L,say:'水平分力的作用線通過 A 點，沒有力矩。要用垂直分力。'}]}],
  solution:[`垂直分力 = ${P} × sin ${a}° = ${num(v)} kN，所以垂直反力 = <b>${num(v)} kN</b>`,`水平分力沿著梁軸，作用線通過 A，力矩是 0`,`彎矩 = ${num(v)} × ${num(L)} = <b>${num(v*L,1)} kN·m</b>`]}}},
 {name:'懸臂梁：集中力加均布載重',make(r){const L=r.int(3,6),x=r.int(1,L-1),P=r.step(5,40,5),w=r.int(2,10),b={L,fix:true,pts:[{P,x}],udl:[{w,a:0,b:L}]},V=P+w*L,M=P*x+w*L*L/2;return{
  data:{beam:b},prompt:`懸臂梁左端 A 固定，載重如圖。求 A 端的垂直反力和彎矩大小。`,fig:{h:Beam.FIG_H,aria:'懸臂梁受集中力與均布載重',draw:W=>Beam.figure(W,b)},
  fields:[{label:'垂直反力',unit:'kN',answer:V,d:1,traps:[{v:P+w,say:'均布載重要先乘長度才是力。'}]},{label:'彎矩大小',unit:'kN·m',answer:M,d:1,traps:[{v:P*x+w*L*L,say:'均布載重的合力在正中間，力臂是全長的一半。'},{v:P*L+w*L*L/2,say:'集中力的力臂要量到它的位置，不是全長。'}]}],
  solution:[`均布載重合力 = ${w} × ${L} = ${w*L} kN，在 ${num(L/2)} m 處`,`垂直反力 = ${P} + ${w*L} = <b>${num(V)} kN</b>`,`彎矩 = ${P} × ${x} + ${w*L} × ${num(L/2)} = <b>${num(M)} kN·m</b>`]}}}
]});
}
