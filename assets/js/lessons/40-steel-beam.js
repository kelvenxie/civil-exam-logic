/* 第 40 課：鋼梁。規範：鋼結構極限設計法 7.2、7.3、附錄 3 */
{
const P=Pic,{num,T,Ln,arrow}=Beam,{MAT,hsec,ltb,lr,mid,hp,px,hs,hfig}=Steel;
const steel=r=>{const [k,[Fy,Fu]]=r.pick(Object.entries(MAT));return {k,Fy,Fu}},R=(v,d=0)=>Math.round(v*10**d)/10**d;
const mm=q=>`${num(q.d*10)} × ${num(q.b*10)} × ${num(q.tw*10)} × ${num(q.tf*10)}`;
// 熱軋型鋼的示範斷面：性質不計圓角，先四捨五入再出題
const rolled=(o,Fy)=>{const g=hsec(o),FL=Fy-.7,q={...o,h:g.h,Zx:R(g.Zx),Sx:R(g.Sx),Zy:R(g.Zy),Sy:R(g.Sy),ry:R(g.ry,2),X1:R(g.X1),X2:R(g.X2,3)};return {...q,Fy,FL,Mp:Fy*q.Zx,Mr:FL*q.Sx,Lp:80*q.ry/Math.sqrt(Fy),Lr:lr(q,FL)}};
const SEC=[[40,20,.8,1.3],[45,20,.9,1.4],[50,20,1,1.6],[60,20,1.1,1.7],[35,17.5,.7,1.1],[30,15,.65,.9],[58.8,30,1.2,2]].map(([d,b,tw,tf])=>({d,b,tw,tf}));
const EX={Fy:3.5,Zx:2320,Sx:2100,Zy:682,Sy:447,ry:7.119,X1:141,X2:1.788,Mp:8120,Mr:5880,Lp:304,Lr:792},FX={d:43.4,b:29.9,tw:1,tf:1.5};
// 強度－無支撐長度曲線。o＝{Lb, Cb, note}
const curve=(W,q,o={})=>{const w=Math.min(W-72,300),x=(W-w)/2+22,b=150,m=q.Lr*1.9,X=v=>x+w*v/m,Y=M=>b-112*M/q.Mp,Cb=o.Cb??1;return Ln(x,18,x,b,'ink',2)+Ln(x,b,x+w,b,'ink',2)+P.curve(p=>Y(ltb(q,(p-x)*m/w,1)),x+1,x+w,Cb>1?'line':'add',Cb>1?2.5:4)+(Cb>1?P.curve(p=>Y(ltb(q,(p-x)*m/w,Cb)),x+1,x+w,'add',4):'')+[[q.Lp,q.Mp,'Lp'],[q.Lr,q.Mr,'Lr']].map(([l,M,t])=>Ln(X(l),Y(M),X(l),b,'mut',1.3,'4 4')+T(X(l),b+17,t,{b:1,z:12.5})).join('')+T(x-5,Y(q.Mp)+4,'Mp',{b:1,a:'end',z:12.5})+T(x-5,Y(q.Mr)+4,'Mr',{b:1,a:'end',z:12.5})+Ln(x-3,Y(q.Mr),X(q.Lr),Y(q.Mr),'mut',1.2,'4 4')+T(x+w,b+34,'側向無支撐長度 Lb',{c:'mut',z:12,a:'end'})+(o.zone?T(X(q.Lp/2),b-14,'①',{b:1,c:'sub',z:15})+T(X((q.Lp+q.Lr)/2),b-14,'②',{b:1,c:'sub',z:15})+T(X(q.Lr*1.4),b-14,'③',{b:1,c:'sub',z:15}):'')+(o.Lb?Ln(X(o.Lb),18,X(o.Lb),b,'sub',1.6,'5 4')+P.dot(X(o.Lb),Y(ltb(q,o.Lb,Cb)),6.5,'sub'):'')};
// 一段梁的彎矩圖：兩端彎矩比 k＝M1/M2（雙曲率為正）
const mseg=(cx,w,k,t,s)=>{const y=62,h=34;return Ln(cx-w/2,y,cx+w/2,y,'ink',2)+P.poly([[cx-w/2,y],[cx-w/2,y-h],[cx+w/2,y+h*k],[cx+w/2,y]],{f:'sub',o:.2,s:'sub'})+[-1,1].map(i=>P.path(`M${cx+i*w/2} ${y}l-6 -9h12z`,{f:'ink',w:1})+P.path(`M${cx+i*w/2} ${y}l-6 9h12z`,{f:'ink',w:1})).join('')+T(cx,118,t,{b:1,z:12.5})+T(cx,138,s,{b:1,c:'add',z:12.5})};
const CB=k=>Math.min(2.3,1.75+1.05*k+.3*k*k);
Lessons.add({
id:'40-steel-beam',no:40,unit:'鋼結構',title:'鋼梁與側向扭轉挫屈',goal:'算出鋼梁強軸和弱軸的彎矩強度，解開 114 年結構設計第四題。',mins:85,
see:`
<h3>整個斷面都降伏，就是最大彎矩 M<sub>p</sub></h3>
[[plastic]]
<div class="f">M<sub>y</sub> = F<sub>y</sub> S（邊緣剛降伏）<br><b class="a">M<sub>p</sub> = F<sub>y</sub> Z</b>（全部降伏）</div>
<p>第 9 課的彈性應力是三角形，用斷面模數 S。繼續加力，降伏會往中間擴散，最後變成兩個長方形，用<b>塑性斷面模數 Z</b>。設計強度要乘 φ = <b>0.90</b>。</p>
<h3>梁也會挫屈：受壓的翼板往旁邊跑</h3>
[[ltb]]
<p>上翼板受壓，像一根柱子，會往側面彎；下翼板受拉，不想動。結果整根梁<b class="s">邊側移邊扭轉</b>，叫<b>側向扭轉挫屈</b>（LTB）。</p>
<h3>支撐間距決定強度</h3>
[[curve]]
<div class="f">① L<sub>b</sub> ≤ L<sub>p</sub>：M<sub>n</sub> = M<sub>p</sub><br>② L<sub>p</sub> ＜ L<sub>b</sub> ≤ L<sub>r</sub>：M<sub>n</sub> = C<sub>b</sub> [M<sub>p</sub> − (M<sub>p</sub> − M<sub>r</sub>)(L<sub>b</sub> − L<sub>p</sub>)/(L<sub>r</sub> − L<sub>p</sub>)] ≤ M<sub>p</sub><br>③ L<sub>b</sub> ＞ L<sub>r</sub>：M<sub>n</sub> = M<sub>cr</sub> ≤ M<sub>p</sub></div>
<dl class="parts">
<dt>L<sub>b</sub></dt><dd>兩個側向支撐點之間的距離</dd>
<dt>L<sub>p</sub></dt><dd>80 r<sub>y</sub> ÷ √F<sub>y</sub></dd>
<dt>M<sub>r</sub></dt><dd>(F<sub>y</sub> − F<sub>r</sub>) S<sub>x</sub>。F<sub>r</sub> 是殘留應力，熱軋 0.7、銲接 1.16 tf/cm²</dd>
<dt>M<sub>cr</sub></dt><dd>C<sub>b</sub> S<sub>x</sub> X<sub>1</sub> √2 ÷ s × √(1 + X<sub>1</sub>² X<sub>2</sub> ÷ 2s²)，s = L<sub>b</sub>/r<sub>y</sub></dd></dl>
<h3>彎矩不均勻時，乘 C<sub>b</sub> 加分</h3>
[[cb]]
<div class="f">C<sub>b</sub> = 1.75 + 1.05 (M<sub>1</sub>/M<sub>2</sub>) + 0.3 (M<sub>1</sub>/M<sub>2</sub>)² ≤ 2.3</div>
<p>M<sub>1</sub>、M<sub>2</sub> 是這一段兩端的彎矩，M<sub>2</sub> 比較大。<b>雙曲率</b>（一端上彎、一端下彎）時比值取<b class="a">正</b>，<b>單曲率</b>取<b class="s">負</b>。中間的彎矩比兩端大時，C<sub>b</sub> = 1.0。加了分也<b>不能超過 M<sub>p</sub></b>。</p>
<h3>翼板太薄，也會先皺掉</h3>
[[flb]]
<div class="f">M<sub>n</sub> = M<sub>p</sub> − (M<sub>p</sub> − M<sub>r</sub>)(λ − λ<sub>p</sub>)/(λ<sub>r</sub> − λ<sub>p</sub>)</div>
<p>λ<sub>p</sub> ＜ λ ≤ λ<sub>r</sub> 時用這條，形狀跟 ② 一樣，但是<b>沒有 C<sub>b</sub></b>。側向扭轉和翼板局部挫屈都要算，<b>取小的</b>。</p>
<h3>繞弱軸彎，不會側向扭轉</h3>
[[weak]]
<p>已經往最容易彎的方向彎了，所以不用管 L<sub>b</sub>，只查翼板局部挫屈。注意<b>弱軸的 M<sub>r</sub> = F<sub>y</sub> S<sub>y</sub></b>，不扣殘留應力。結實斷面的 M<sub>n</sub> 還要不超過 1.5 F<sub>y</sub>S<sub>y</sub>。</p>
<h3>剪力由腹板擋</h3>
[[shear]]
<div class="f">φV<sub>n</sub> = 0.90 × 0.6 F<sub>y</sub> × (d t<sub>w</sub>)　（h/t<sub>w</sub> ≤ 50√(5/F<sub>y</sub>) 時）</div>
<div class="exam"><b>考試怎麼問：</b>114 年結構設計第四題給 L<sub>p</sub>、L<sub>r</sub>、C<sub>b</sub> 和斷面性質，求強軸和弱軸的 M<sub>n</sub>。陷阱是<b>側向扭轉乘了 C<sub>b</sub> 以後幾乎等於 M<sub>p</sub>，真正控制的是翼板局部挫屈</b>。<br><b>單位：</b>tf·cm 除以 100 才是 tf·m。</div>`,
pics:{
 plastic:{h:178,cap:'從左到右：邊緣剛降伏、降伏往內擴散、全部降伏。',draw:W=>P.cols(W,3,420).map((c,i)=>{const x=c.c,y=22,h=104,m=y+h/2,a=30,k=[0,.55,1][i],z=h/2*(1-k);return Ln(x,y,x,y+h,'ink',2)+P.poly([[x,y],[x-a,y],[x-a,m-z],[x,m]],{f:'add',o:.35,s:'add'})+P.poly([[x,y+h],[x+a,y+h],[x+a,m+z],[x,m]],{f:'sub',o:.35,s:'sub'})+T(x,y+h+22,['My = Fy S','中間','Mp = Fy Z'][i],{b:1,z:12.5,c:i===2?'add':'ink'})+T(x,y+h+41,['邊緣降伏','','全部降伏'][i],{c:'mut',z:12})}).join('')},
 ltb:{h:170,cap:'虛線是原來的位置。上翼板往旁邊跑，整個斷面跟著扭。',draw:W=>{const cx=W/2-24,y=18,q={d:40,b:20,tw:.8,tf:1.3},z=px(q,112);const r=P.rad(17),pt=hp(0,0,z.B,z.H,z.t,z.w).map(([a,b])=>{const v=b-z.H;return [cx+20+a*Math.cos(r)-v*Math.sin(r),y+z.H+8+a*Math.sin(r)+v*Math.cos(r)]});return P.poly(hp(cx,y+8,z.B,z.H,z.t,z.w),{f:'none',s:'mut',w:1.5,dash:'5 4'})+P.poly(pt,{f:'pale',s:'ink',w:2.5})+arrow(cx+4,y-2,cx+48,y-2,'sub',4)+T(cx+92,y+26,'上翼板受壓',{b:1,c:'sub',z:12.5,a:'start'})+T(cx+66,y+112,'下翼板受拉',{b:1,c:'add',z:12.5,a:'start'})}},
 curve:{h:190,cap:'支撐越疏，強度越低。中間 ② 是直線，考試最常落在這段。',draw:W=>curve(W,EX,{zone:true})},
 cb:{h:150,cap:'這一段兩端都有側向支撐。彎矩越快變小或變號，受壓翼板越不容易跑，加分越多。',draw:W=>P.cols(W,3,430).map((c,i)=>mseg(c.c,Math.min(92,c.w-22),[-1,0,1][i],['兩端一樣','一端是 0','雙曲率'][i],`Cb = ${num(CB([-1,0,1][i]),2)}`)).join('')},
 flb:{h:158,cap:'受壓的翼板懸空的邊緣皺起來，腹板附近不動。',draw:W=>{const cx=W/2,y=36,z=px({d:40,b:26,tw:.9,tf:1.2},108,150);return P.poly(hp(cx,y,z.B,z.H,z.t,z.w),{f:'pale',w:2.5})+P.path(`M${cx} ${y-3}Q${cx+z.B/4} ${y-3} ${cx+z.B/2} ${y-20}`,{s:'sub',w:4})+P.path(`M${cx} ${y-3}Q${cx-z.B/4} ${y-3} ${cx-z.B/2} ${y+16}`,{s:'sub',w:4})+T(cx+z.B/2+8,y+24,'一邊翹、一邊垂',{b:1,c:'sub',z:12.5,a:'start'}).replace(/一邊翹、一邊垂/,'皺掉')}},
 weak:{h:158,cap:'左：強軸，腹板直立。右：弱軸，整根躺下來，比較弱但不會側扭。',draw:W=>P.cols(W,2,340).map((c,i)=>{const q={d:40,b:26,tw:.9,tf:1.3},z=px(q,92),s=hp(0,0,z.B,z.H,z.t,z.w).map(([a,b])=>i?[c.c+b-z.H/2,70+a]:[c.c+a,70+b-z.H/2]);return P.poly(s,{f:'pale',w:2.5})+Ln(c.c-58,70,c.c+58,70,i?'sub':'add',1.8,'6 4')+T(c.c,142,i?'弱軸':'強軸',{b:1,c:i?'sub':'add'})}).join('')},
 shear:{h:150,cap:'塗色的是擋剪力的面積：全深 d 乘上腹板厚。',draw:W=>{const cx=W/2,y=20,q={d:40,b:20,tw:.8,tf:1.3},z=px(q,110);return hs(cx,y,q,{H:110})+P.box(cx-z.w/2-1,y,z.w+2,z.H,{f:'sub',o:.45,s:'sub'})+P.dim(cx-z.B/2-12,y,cx-z.B/2-12,y+z.H,'d',{off:-1})+T(cx+z.w/2+8,y+z.H/2+4,'tw',{b:1,c:'sub',a:'start'})}}},
demo:{h:190,aria:'移動側向支撐間距，看梁的彎矩強度',ctl:[{id:'L',label:'側向無支撐長度 Lb',unit:'m',min:1,max:14,step:.5,v:6},{id:'c',label:'彎矩修正係數 Cb',unit:'',min:1,max:2.3,step:.1,v:1}],
 draw:(v,W)=>curve(W,EX,{Lb:v.L*100,Cb:v.c}),
 read:v=>{const M=ltb(EX,v.L*100,v.c),L=v.L*100;return `<span>M<sub>n</sub> = <b class="s">${num(M/100,1)}</b> tf·m</span><span>M<sub>p</sub> 的 <b class="a">${num(M/EX.Mp*100,0)}</b>%</span><span>${L<=EX.Lp?'① 不會側扭':L<=EX.Lr?'② 非彈性側扭':'③ 彈性側扭'}</span><span>RH 434 × 299 × 10 × 15、F<sub>y</sub> = 3.5。只看側向扭轉挫屈</span>`}},
think:[
 {q:'梁的彎矩強度不夠，不想換大斷面，先試什麼？',opts:['加側向支撐','換更高強度的鋼','加厚樓板'],a:0,why:'L<sub>b</sub> 縮短，就沿著曲線往左上走。如果 L<sub>b</sub> 本來就小於 L<sub>p</sub>，加支撐就沒用了。'},
 {q:'鋼筋混凝土梁為什麼不用查側向扭轉挫屈？',opts:['斷面粗短，不容易側扭','混凝土不受壓','規範忘了'],a:0,why:'實心矩形的扭轉剛度很大。H 型鋼的翼板和腹板都薄，扭轉剛度小很多。'}],
guide:{prompt:'<b>114 年結構設計第四題。</b>簡支鋼梁跨度 <b>600 cm</b>，用熱軋 <b>RH 434 × 299 × 10 × 15</b>，只有兩端有側向支撐。F<sub>y</sub> = <b>3.5</b>、F<sub>r</sub> = <b>0.7 tf/cm²</b>，L<sub>p</sub> = <b>304</b>、L<sub>r</sub> = <b>792 cm</b>，C<sub>b</sub> = <b>1.2</b>。S<sub>x</sub> = <b>2100</b>、Z<sub>x</sub> = <b>2320</b>、S<sub>y</sub> = <b>447</b>、Z<sub>y</sub> = <b>682 cm³</b>，b<sub>f</sub>/(2t<sub>f</sub>) = <b>9.97</b>，腹板結實。求強軸和弱軸的標稱彎矩強度。',
 fig:hfig(FX,{d:'434',b:'299',tw:'10',tf:'15'},'H 型斷面','單位 mm'),doneFig:{h:190,aria:'側向扭轉挫屈的強度曲線',draw:W=>curve(W,EX,{Lb:600,Cb:1.2})},
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const q={d:43.4,b:29.9,tw:1,tf:1.5},s=(cap,over,dx=0)=>M.fig(164,cap,W=>{const z=Steel.px(q,120,120),x=W/2-dx;return Steel.hs(x,24,q,{H:120,mb:120})+over(x,z)}),
   st=(cap,f)=>s(cap,(x,z)=>{const X=x+z.B/2+58;return Ln(X,24,X,144,'ink',1.5)+f(X)+Ln(x-z.B/2-6,84,X+34,84,'mut',1.3,'5 4')},36);
  return [st('斷面*每個地方都降伏*，應力是上下兩塊長方形。',X=>P.box(X-26,24,26,60,{f:'add',o:.3,s:'add'})+P.box(X,84,26,60,{f:'sub',o:.35,s:'sub'})),
   st('只有*最外緣*剛要降伏，應力是三角形。還要扣掉製造時留下的殘餘應力。',X=>P.poly([[X,84],[X,24],[X-26,24]],{f:'add',o:.3,s:'add'})+P.poly([[X,84],[X,144],[X+26,144]],{f:'sub',o:.35,s:'sub'})),
   M.fig(190,'~曲線~ 是梁側向沒撐住時的強度。L<sub>b</sub> = 600 cm 對上去，*高度*是多少？',W=>curve(W,EX,{Lb:600,Cb:1.2})),
   s('*翼板*太寬太薄會皺起來。λ<sub>p</sub> 是還算厚實的上限，拿 ~λ = 9.97~ 跟它比。',(x,z)=>P.box(x,24,z.B/2,z.t,{f:'sub',o:.6,s:'sub'})+P.path('M'+x+' 20q12 -10 24 0t'+(z.B/2-24)+' 0',{s:'sub',w:2.5})),
   M.cards('三個數字取*最小*的。',[[P.sb('M','p'),'全部降伏'],['側向扭轉','整根梁歪掉'],['局部挫屈','翼板皺起來']]),
   s('弱軸彎曲是繞著*直的這條軸*彎，主要由 ~兩片翼板~ 出力。',(x,z)=>P.box(x-z.B/2,24,z.B,z.t,{f:'add',o:.45,s:'add'})+P.box(x-z.B/2,144-z.t,z.B,z.t,{f:'add',o:.45,s:'add'})+Ln(x,8,x,160,'sub',3,'7 4'))]})())(Beam,Pic,Mark),
 steps:[
  {ask:'強軸的塑性彎矩 M<sub>p</sub> 是多少？',unit:'tf·m',answer:81.2,d:1,hints:['3.5 × 2320 = 8120 tf·cm，再除以 100。'],why:'81.2 tf·m'},
  {ask:'強軸的 M<sub>r</sub> 是多少？',unit:'tf·m',answer:58.8,d:1,hints:['(3.5 − 0.7) × 2100 ÷ 100。'],why:'58.8 tf·m'},
  {ask:'側向扭轉挫屈的 M<sub>n</sub> 是多少？',unit:'tf·m',answer:81.1357,d:1,hints:['Lb = 600，在 304 和 792 之間，用 ②。','(600 − 304) ÷ (792 − 304) = 0.6066。','1.2 × (81.2 − 22.4 × 0.6066)。'],why:'81.1 tf·m，剛好沒超過 M<sub>p</sub>'},
  {ask:'翼板的 λ<sub>p</sub> 是多少？',unit:'',answer:9.0869,d:2,hints:['17 ÷ √3.5。'],why:'9.09。λ = 9.97 比較大，不是結實斷面，要查局部挫屈。λ<sub>r</sub> = 37 ÷ √2.8 = 22.11'},
  {ask:'強軸的標稱彎矩強度是多少？',unit:'tf·m',answer:79.6812,d:1,hints:['翼板局部挫屈：81.2 − 22.4 × (9.97 − 9.09) ÷ (22.11 − 9.09)。','再跟側向扭轉的 81.1 比，取小的。'],why:'翼板局部挫屈控制，79.7 tf·m'},
  {ask:'弱軸的標稱彎矩強度是多少？',unit:'tf·m',answer:23.3123,d:1,hints:['Mp = 3.5 × 682 ÷ 100 = 23.87，Mr = 3.5 × 447 ÷ 100 = 15.65。','23.87 − 8.23 × (9.97 − 9.09) ÷ (22.11 − 9.09)。'],why:'23.3 tf·m，不用查側向扭轉'}]},
practice:[
 {name:'支撐間距在中間段',make(r){const {k,Fy}=steel(r),o=r.pick(SEC),q=rolled(o,Fy),Lr=R(q.Lr),Lb=Math.round((q.Lp+(Lr-q.Lp)*r.step(.2,.95,.05))/10)*10,kk=r.pick([-1,-.8,-.6,-.5,-.4,-.2,0,.2,.5]),Cb=CB(kk),g={...q,Lr},M=ltb(g,Lb,Cb),raw=Cb*(q.Mp-(q.Mp-q.Mr)*(Lb-q.Lp)/(Lr-q.Lp));return{
  data:{Fy,Zx:q.Zx,Sx:q.Sx,ry:q.ry,Lr,Lb,k:kk},prompt:`熱軋 H ${mm(o)}（mm，示範斷面），翼板腹板都結實，${k}，F<sub>y</sub> = <b>${num(Fy)}</b>、F<sub>r</sub> = <b>0.7 tf/cm²</b>。Z<sub>x</sub> = <b>${num(q.Zx)}</b>、S<sub>x</sub> = <b>${num(q.Sx)} cm³</b>、r<sub>y</sub> = <b>${num(q.ry)} cm</b>、L<sub>r</sub> = <b>${num(Lr)} cm</b>。側向支撐間距 L<sub>b</sub> = <b>${num(Lb)} cm</b>，這段兩端彎矩 ${kk===0?'一端是 M、另一端是 <b>0</b>':`大小是 M 和 <b>${num(Math.abs(kk),1)} M</b>，<b>${kk>0?'雙':'單'}曲率</b>`}，中間沒有更大的彎矩。求 L<sub>p</sub>、C<sub>b</sub>、設計彎矩強度 φM<sub>n</sub>。`,fig:{h:150,aria:'這一段的彎矩圖',draw:W=>mseg(W/2,150,kk,'這一段的彎矩圖','▲▼ 是側向支撐')},
  fields:[{label:'L<sub>p</sub>',unit:'cm',answer:q.Lp,d:0},{label:'C<sub>b</sub>',unit:'',answer:Cb,d:2,traps:kk?[{v:CB(-kk),say:'正負號相反了。雙曲率取正，單曲率取負。'}]:[]},{label:'φM<sub>n</sub>',unit:'tf·m',answer:.9*M/100,d:1,traps:[{v:.9*raw/100,say:'乘了 Cb 之後，不能超過 Mp。'},{v:M/100,say:'還要乘 φ = 0.90。'},{v:.9*ltb(g,Lb,1)/100,say:'忘了乘 Cb。'}].filter(z=>Math.abs(z.v-.9*M/100)>.02*.9*M/100)}],
  solution:[`L<sub>p</sub> = 80 × ${num(q.ry)} ÷ √${num(Fy)} = <b>${num(q.Lp,0)} cm</b>，L<sub>b</sub> 在中間段`,`C<sub>b</sub> = 1.75 + 1.05 × (${num(kk,1)}) + 0.3 × (${num(kk,1)})² = <b>${num(Cb)}</b>`,`M<sub>p</sub> = ${num(Fy)} × ${num(q.Zx)} ÷ 100 = ${num(q.Mp/100,1)}，M<sub>r</sub> = ${num(Fy-.7)} × ${num(q.Sx)} ÷ 100 = ${num(q.Mr/100,1)} tf·m`,`${num(Cb)} × [${num(q.Mp/100,1)} − ${num((q.Mp-q.Mr)/100,1)} × (${Lb} − ${num(q.Lp,0)}) ÷ (${num(Lr)} − ${num(q.Lp,0)})] = ${num(raw/100,1)}${raw>q.Mp?'，超過 M<sub>p</sub>，用 M<sub>p</sub>':''}`,`φM<sub>n</sub> = 0.9 × ${num(M/100,1)} = <b>${num(.9*M/100,1)} tf·m</b>`],solFig:{h:190,aria:'強度曲線',draw:W=>curve(W,g,{Lb,Cb})}}}},
 {name:'支撐很遠（彈性側扭）',make(r){const {k,Fy}=steel(r),o=r.pick(SEC),q=rolled(o,Fy),Lr=R(q.Lr),Lb=Math.ceil(Lr*r.step(1.05,1.8,.05)/50)*50,Cb=r.pick([1,1,1.14,1.32]),g={...q,Lr},s=Lb/q.ry,M=ltb(g,Lb,Cb);return{
  data:{Fy,Zx:q.Zx,Sx:q.Sx,ry:q.ry,X1:q.X1,X2:q.X2,Lb,Cb},prompt:`熱軋 H ${mm(o)}（mm，示範斷面），翼板腹板都結實，F<sub>y</sub> = <b>${num(Fy)} tf/cm²</b>。Z<sub>x</sub> = <b>${num(q.Zx)}</b>、S<sub>x</sub> = <b>${num(q.Sx)} cm³</b>、r<sub>y</sub> = <b>${num(q.ry)} cm</b>、X<sub>1</sub> = <b>${num(q.X1)} tf/cm²</b>、X<sub>2</sub> = <b>${num(q.X2,3)} cm⁴/tf²</b>、L<sub>r</sub> = <b>${num(Lr)} cm</b>。L<sub>b</sub> = <b>${num(Lb)} cm</b>，C<sub>b</sub> = <b>${Cb===1?'1.0':num(Cb)}</b>。求 L<sub>b</sub>/r<sub>y</sub>、M<sub>n</sub>、設計彎矩強度 φM<sub>n</sub>。`,fig:hfig(o,{d:num(o.d*10),b:num(o.b*10),tw:num(o.tw*10),tf:num(o.tf*10)},'H 型斷面','單位 mm'),
  fields:[{label:'L<sub>b</sub>/r<sub>y</sub>',unit:'',answer:s,d:1},{label:'M<sub>n</sub>',unit:'tf·m',answer:M/100,d:1,traps:[{v:q.Mp/100,say:'Lb 比 Lr 大，達不到 Mp。'},{v:Cb*q.Sx*q.X1*Math.SQRT2/s/100,say:'漏了後面的根號，裡面有 X2。'}].filter(z=>Math.abs(z.v-M/100)>.02*M/100)},{label:'φM<sub>n</sub>',unit:'tf·m',answer:.9*M/100,d:1}],
  solution:[`s = ${num(Lb)} ÷ ${num(q.ry)} = <b>${num(s,1)}</b>`,`${num(Cb)} × ${num(q.Sx)} × ${num(q.X1)} × √2 ÷ ${num(s,1)} = ${num(Cb*q.Sx*q.X1*Math.SQRT2/s,0)} tf·cm`,`√(1 + ${num(q.X1)}² × ${num(q.X2,3)} ÷ (2 × ${num(s,1)}²)) = ${num(Math.sqrt(1+q.X1**2*q.X2/2/s/s),3)}`,`M<sub>n</sub> = <b>${num(M/100,1)} tf·m</b>，小於 M<sub>p</sub> = ${num(q.Mp/100,1)}`,`φM<sub>n</sub> = <b>${num(.9*M/100,1)} tf·m</b>`],solFig:{h:190,aria:'強度曲線',draw:W=>curve(W,g,{Lb,Cb})}}}},
 {name:'強軸和弱軸（考題型）',make(r){const Fy=r.pick([3.3,3.5]),o=r.pick([[30,30,1,1.5],[35,30,1,1.5],[40,30,1,1.5],[45,30,1,1.5],[40,35,1.1,1.7],[50,35,1.2,1.7],[45,28,1,1.4],[60,35,1.2,1.7],[39,30,1,1.45]].map(([d,b,tw,tf])=>({d,b,tw,tf}))),q=rolled(o,Fy),Lp=R(q.Lp),Lr=R(q.Lr),Lb=Math.round((Lp+(Lr-Lp)*r.step(.15,.95,.05))/20)*20,Cb=r.pick([1,1.1,1.2,1.3]),l=R(o.b/2/o.tf,2),lp=17/Math.sqrt(Fy),lR=37/Math.sqrt(Fy-.7),g={...q,Lp,Lr},A=ltb(g,Lb,Cb),B=mid(q.Mp,q.Mr,l,lp,lR),Mpy=Fy*q.Zy,Mry=Fy*q.Sy,C=Math.min(1.5*Mry,mid(Mpy,Mry,l,lp,lR)),m=Math.min(A,B);return{
  data:{Fy,Zx:q.Zx,Sx:q.Sx,Zy:q.Zy,Sy:q.Sy,l,Lp,Lr,Lb,Cb},prompt:`熱軋 H ${mm(o)}（mm，示範斷面）當簡支梁，側向支撐間距 <b>${num(Lb)} cm</b>。F<sub>y</sub> = <b>${num(Fy)}</b>、F<sub>r</sub> = <b>0.7 tf/cm²</b>，L<sub>p</sub> = <b>${num(Lp)}</b>、L<sub>r</sub> = <b>${num(Lr)} cm</b>，C<sub>b</sub> = <b>${Cb===1?'1.0':num(Cb)}</b>。S<sub>x</sub> = <b>${num(q.Sx)}</b>、Z<sub>x</sub> = <b>${num(q.Zx)}</b>、S<sub>y</sub> = <b>${num(q.Sy)}</b>、Z<sub>y</sub> = <b>${num(q.Zy)} cm³</b>，b<sub>f</sub>/(2t<sub>f</sub>) = <b>${num(l)}</b>，腹板結實。求側向扭轉挫屈的 M<sub>n</sub>、強軸的 M<sub>n</sub>、弱軸的 M<sub>n</sub>。`,fig:hfig(o,{d:num(o.d*10),b:num(o.b*10),tw:num(o.tw*10),tf:num(o.tf*10)},'H 型斷面','單位 mm'),
  fields:[{label:'側向扭轉的 M<sub>n</sub>',unit:'tf·m',answer:A/100,d:1,traps:[{v:Cb*(q.Mp-(q.Mp-q.Mr)*(Lb-Lp)/(Lr-Lp))/100,say:'乘了 Cb 之後，不能超過 Mp。'},{v:ltb(g,Lb,1)/100,say:'忘了乘 Cb。'}].filter(z=>Math.abs(z.v-A/100)>.01*A/100)},{label:'強軸 M<sub>n</sub>',unit:'tf·m',answer:m/100,d:1,traps:[{v:Math.max(A,B)/100,say:'側向扭轉和翼板局部挫屈，要取小的。'}].filter(z=>Math.abs(z.v-m/100)>.01*m/100)},{label:'弱軸 M<sub>n</sub>',unit:'tf·m',answer:C/100,d:1,traps:[{v:mid(Mpy,(Fy-.7)*q.Sy,l,lp,lR)/100,say:'弱軸的 Mr = Fy Sy，不扣殘留應力。'},{v:Mpy/100,say:'翼板不是結實的，也要查局部挫屈。'}].filter(z=>Math.abs(z.v-C/100)>.008*C/100)}],
  solution:[`M<sub>p</sub> = ${num(q.Mp/100,1)}、M<sub>r</sub> = ${num(Fy-.7)} × ${num(q.Sx)} ÷ 100 = ${num(q.Mr/100,1)} tf·m`,`側向扭轉：${num(Cb)} × [${num(q.Mp/100,1)} − ${num((q.Mp-q.Mr)/100,1)} × (${Lb} − ${Lp}) ÷ (${Lr} − ${Lp})]${A===q.Mp?'，超過 M<sub>p</sub>，取 M<sub>p</sub>':''} = <b>${num(A/100,1)} tf·m</b>`,`λ<sub>p</sub> = 17 ÷ √${num(Fy)} = ${num(lp)}，λ<sub>r</sub> = 37 ÷ √${num(Fy-.7)} = ${num(lR)}`,`翼板局部挫屈：${num(q.Mp/100,1)} − ${num((q.Mp-q.Mr)/100,1)} × (${num(l)} − ${num(lp)}) ÷ (${num(lR)} − ${num(lp)}) = ${num(B/100,1)} tf·m`,`強軸取小的 = <b>${num(m/100,1)} tf·m</b>，${A<B?'側向扭轉':'翼板局部挫屈'}控制`,`弱軸：M<sub>p</sub> = ${num(Mpy/100,2)}、M<sub>r</sub> = ${num(Mry/100,2)}，M<sub>n</sub> = <b>${num(C/100,1)} tf·m</b>`]}}}
]});
}
