/* 第 37 課：鋼材與設計方法。規範：鋼結構極限設計法 2.2、4.5、7.2；容許應力設計法 5.2 */
{
const P=Pic,{num,T,Ln,arrow}=Beam,{MAT,hsec,hs,hp,px,hfig,mid}=Steel,sb=P.sb;
const mm=q=>`${num(q.d*10)} × ${num(q.b*10)} × ${num(q.tw*10)} × ${num(q.tf*10)}`;
const nm=p=>r=>{const [k,[Fy,Fu]]=r.pick(p);return {k,Fy,Fu}},steel=nm(Object.entries(MAT));
const EX=hsec({d:40,b:20,tw:.8,tf:1.3});
// 長條比較：items＝[[文字, 數值, 顏色, 數值文字]…]
const bars=(W,items,y=22,gap=44)=>{const w=Math.min(W-165,230),x=(W-w-60)/2+48,m=Math.max(...items.map(i=>i[1]));return items.map(([t,v,c,s],i)=>P.box(x,y+i*gap,w*v/m,26,{f:c,o:.25,s:c})+T(x-8,y+18+i*gap,t,{b:1,a:'end',c})+T(x+w*v/m+7,y+18+i*gap,s,{b:1,a:'start',z:13})).join('')};
Lessons.add({
id:'37-steel-basics',no:37,unit:'鋼結構',title:'鋼材與兩種設計方法',goal:'看懂鋼材的兩個強度、H 型鋼的尺寸，並會用 LRFD 和 ASD 檢查。',mins:55,
see:`
<h3>鋼材有兩個強度：F<sub>y</sub> 和 F<sub>u</sub></h3>
[[stress]]
<p>拉到 <b class="a">F<sub>y</sub></b>（降伏）以後，力不用再增加，也會一直伸長。繼續拉到 <b class="s">F<sub>u</sub></b>（抗拉強度）才會斷。中間這一大段伸長，就是鋼材的預警。</p>
<dl class="parts">
<dt>SN400B</dt><dd>F<sub>y</sub> = 2.4、F<sub>u</sub> = 4.1 tf/cm²</dd>
<dt>SN490B</dt><dd>F<sub>y</sub> = 3.3、F<sub>u</sub> = 5.0 tf/cm²</dd>
<dt>E</dt><dd>2,040 tf/cm²，每種鋼都一樣</dd></dl>
<h3>型鋼的四個數字：深、寬、腹板厚、翼板厚</h3>
[[name]]
<p>H 400 × 200 × 8 × 13，單位是 mm。上下兩片叫<b class="a">翼板</b>，中間直的叫<b class="s">腹板</b>。RH 是熱軋的，BH 是鋼板銲起來的。</p>
<h3>LRFD：載重放大，強度打折</h3>
[[lrfd]]
<div class="f">φ R<sub>n</sub> ≥ R<sub>u</sub><br>R<sub>u</sub> = 1.4 D 和 1.2 D + 1.6 L 取大的</div>
<p>LRFD 又叫<b>極限設計法</b>。R<sub>n</sub> 是算出來的標稱強度。活載重比較難預測，所以放大比較多。φ 看破壞方式：降伏 0.90、斷裂 0.75、受壓 0.85。</p>
<h3>ASD：載重不放大，應力不能超過容許值</h3>
[[asd]]
<div class="f">P ÷ A ≤ 容許應力<br>受拉：0.6 F<sub>y</sub>（全斷面）、0.5 F<sub>u</sub>（有效淨斷面）</div>
<p>ASD 又叫<b>容許應力設計法</b>，把安全係數放在應力上。兩種方法規範都有，<b>一題裡不能混用</b>。題目沒寫清楚時，看它給的公式。</p>
<h3>板太薄，還沒降伏就先皺掉</h3>
[[local]]
<div class="f">翼板寬厚比 λ = b<sub>f</sub> ÷ (2 t<sub>f</sub>)<br>熱軋梁翼板：λ<sub>p</sub> = 17/√F<sub>y</sub>、λ<sub>r</sub> = 37/√(F<sub>y</sub> − 0.7)</div>
<p>翼板從腹板往外伸，只有一邊被抓住，所以寬度取一半。皺起來的現象叫<b>局部挫屈</b>。</p>
<h3>用寬厚比把斷面分三種</h3>
[[class]]
<dl class="parts">
<dt>結實</dt><dd>λ ≤ λ<sub>p</sub>：整個斷面都能降伏，才會皺</dd>
<dt>半結實</dt><dd>λ<sub>p</sub> ＜ λ ≤ λ<sub>r</sub>：最外緣能降伏，之後就皺</dd>
<dt>細長肢材</dt><dd>λ ＞ λ<sub>r</sub>：還沒降伏就皺，強度要打折</dd></dl>
<div class="exam"><b>規範版本：</b>這個單元用「鋼構造建築物鋼結構設計技術規範」（96 年版、99 年修正），分極限設計法和容許應力設計法兩冊。114 年考題給的公式就是這一版。新版草案研究過，但我沒有查到已經公布施行；考前請再確認一次。<br><b>單位：</b>這個單元的應力用 <b>tf/cm²</b>。公式裡的 17、37 只能配這個單位。</div>`,
pics:{
 stress:{h:190,cap:'鋼材的拉伸曲線。中間平平的那段，力不變、一直伸長。',draw:W=>{const w=Math.min(W-90,300),x=(W-w)/2+18,b=152;return Ln(x,16,x,b,'ink',2)+Ln(x,b,x+w,b,'ink',2)+P.path(`M${x} ${b}L${x+w*.08} ${b-70}H${x+w*.3}C${x+w*.42} ${b-116} ${x+w*.62} ${b-124} ${x+w*.72} ${b-122}S${x+w*.92} ${b-104} ${x+w*.95} ${b-96}`,{s:'add',w:4})+Ln(x,b-70,x+w*.08,b-70,'add',1.5,'4 4')+Ln(x,b-122,x+w*.7,b-122,'sub',1.5,'4 4')+T(x-6,b-66,'Fy',{b:1,c:'add',a:'end'})+T(x-6,b-118,'Fu',{b:1,c:'sub',a:'end'})+P.dot(x+w*.95,b-96,5,'sub')+T(x+w*.95,b-78,'斷',{b:1,c:'sub'})+T(x+w*.12,b-46,'一直伸長',{b:1,z:12.5,a:'start'})+T(x+w,b+18,'應變',{c:'mut',z:12,a:'end'})+T(x+6,14,'應力',{c:'mut',z:12,a:'start'})}},
 name:{h:178,cap:'四個數字依序是深度、寬度、腹板厚、翼板厚。',draw:W=>{const cx=W/2,y=30,z=px(EX);return hs(cx,y,EX)+P.box(cx-z.B/2,y,z.B,z.t,{f:'add',o:.4,s:'add'})+P.box(cx-z.B/2,y+z.H-z.t,z.B,z.t,{f:'add',o:.4,s:'add'})+P.box(cx-z.w/2,y+z.t,z.w,z.H-2*z.t,{f:'sub',o:.4,s:'sub'})+P.dim(cx-z.B/2-12,y,cx-z.B/2-12,y+z.H,'400',{off:-1})+T(cx,y-9,'200',{c:'mut',z:12})+T(cx+z.B/2+9,y+9,'翼板 13',{c:'add',b:1,z:12.5,a:'start'})+T(cx+z.w/2+9,y+z.H/2+4,'腹板 8',{c:'sub',b:1,z:12.5,a:'start'})}},
 lrfd:{h:156,cap:'強度打折之後（藍），還要比放大過的載重（橘）長。',draw:W=>bars(W,[['標稱',100,'ink','Rn'],['打折',90,'add','φ Rn'],['放大',78,'sub','1.2D + 1.6L']])},
 asd:{h:156,cap:'載重用原來的大小，把容許應力訂得比 Fy 低。',draw:W=>bars(W,[['降伏',100,'ink','Fy'],['容許',60,'add','0.6 Fy'],['實際',50,'sub','P ÷ A']])},
 local:{h:172,cap:'左：翼板從中間往外伸，懸空的寬度是一半。右：太薄時，邊緣像波浪一樣皺起來。',draw:W=>P.cols(W,2,400).map((c,i)=>({...c,c:c.c-(i?0:8)})).map((c,i)=>i?P.path(`M${c.c-46} 62H${c.c+46}`,{s:'mut',w:1.5,dash:'5 4'})+P.path(`M${c.c-46} 62`+[0,1,2,3].map(j=>`q11.5 ${j%2?26:-26} 23 0`).join(''),{s:'sub',w:5})+arrow(c.c-70,62,c.c-50,62,'ink',4)+arrow(c.c+70,62,c.c+50,62,'ink',4)+T(c.c,112,'翼板邊緣',{b:1})+T(c.c,132,'從側面看',{c:'mut',z:12}):P.poly(hp(c.c,46,96,112,11,9),{f:'pale',w:2.5})+P.box(c.c,46,48,11,{f:'add',o:.5,s:'add'})+P.dim(c.c,36,c.c+48,36,'',{})+T(c.c+24,28,'b/2',{c:'add',b:1})+T(c.c+54,56,'t',{c:'add',b:1,a:'start'})).join('')},
 class:{h:186,cap:'寬厚比越大（板越薄），能承受的彎矩越小。',draw:W=>{const w=Math.min(W-70,300),x=(W-w)/2+18,b=140,a=x+w*.32,c=x+w*.68;return Ln(x,16,x,b,'ink',2)+Ln(x,b,x+w,b,'ink',2)+P.path(`M${x} 36H${a}L${c} 74Q${x+w*.82} 104 ${x+w} 116`,{s:'add',w:4})+Ln(a,36,a,b,'mut',1.3,'4 4')+Ln(c,74,c,b,'mut',1.3,'4 4')+T((x+a)/2,b-14,'結實',{b:1,z:12.5})+T((a+c)/2,b-14,'半結實',{b:1,z:12.5})+T((c+x+w)/2,b-6,'細長',{b:1,z:12.5,c:'sub'})+T(a,b+18,'λp',{b:1,c:'add'})+T(c,b+18,'λr',{b:1,c:'add'})+T(x+w,b+38,'寬厚比 λ',{c:'mut',z:12,a:'end'})+T(x-5,40,'Mn',{b:1,a:'end'})}}},
demo:{h:156,aria:'改變活載重，比較 LRFD 和 ASD 需要的斷面積',ctl:[{id:'L',label:'活載重 L',unit:'tf',min:0,max:80,step:2,v:30},{id:'D',label:'靜載重 D',unit:'tf',min:10,max:60,step:2,v:30}],
 draw:(v,W)=>{const u=Math.max(1.4*v.D,1.2*v.D+1.6*v.L)/2.16,a=(v.D+v.L)/1.44;return bars(W,[['LRFD',u,'add',`${num(u,1)} cm²`],['ASD',a,'sub',`${num(a,1)} cm²`]],34,52)},
 read:v=>{const u=Math.max(1.4*v.D,1.2*v.D+1.6*v.L);return `<span>放大後 P<sub>u</sub> = <b class="a">${num(u,1)}</b> tf</span><span>沒放大 P = <b class="s">${num(v.D+v.L,1)}</b> tf</span><span>${v.L>=3*v.D?'活載重比例高，兩種方法差不多或 LRFD 較多':'靜載重比例高，LRFD 比較省'}</span><span>受拉構材、只看全斷面降伏、F<sub>y</sub> = 2.4</span>`}},
think:[
 {q:'同樣的 D + L，活載重占的比例越高，LRFD 需要的鋼材會怎樣？',opts:['變多','變少','不變'],a:0,why:'活載重乘 1.6，靜載重只乘 1.2。L = 3D 時，兩種方法剛好一樣多。'},
 {q:'把 SN400B 換成 SN490B，梁的下垂會變小嗎？',opts:['會','不會','不一定'],a:1,why:'E 都是 2,040，剛度沒有變。換高強度鋼，只有強度變大。'}],
guide:{prompt:'簡支鋼梁跨度 <b>6 m</b>，用銲接 <b>BH 400 × 200 × 8 × 13</b>，F<sub>y</sub> = <b>2.4 tf/cm²</b>。靜載重 <b>1.5</b>、活載重 <b>2.0 tf/m</b>，翼板有樓板連續支撐，不會側向挫屈。用 LRFD 檢查彎矩（φ = 0.90）。',
 fig:hfig(EX,{d:'400',b:'200',tw:'8',tf:'13'},'H 型斷面','單位 mm'),
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const q={d:40,b:20,tw:.8,tf:1.3},s=(cap,over)=>M.fig(176,cap,W=>{const z=Steel.px(q,130,120),x=W/2-10;return Steel.hs(x,26,q,{H:130,mb:120})+over(x,z)});
  return [M.flow('兩種載重各自乘上放大係數，*相加後*拿來設計。',[['D 1.5','靜載重','add'],['＋ L 2.0','活載重','add'],[P.sb('w','u')+' ?','放大後','sub']]),
   M.beam(164,{L:6,sup:[0,6],udl:[{w:5,a:0,b:6}],u:'tf'},'下面是彎矩圖。均布載重的彎矩在*跨度正中間*最大。',({X})=>P.curve(p=>106+44*Math.sin(Math.PI*(p-X(0))/(X(6)-X(0))),X(0),X(6),'mut',2.5)+Ln(X(0),106,X(6),106,'ink',1.5)+Ln(X(3),106,X(3),150,'sub',5)+T(X(3)+10,134,'?',{c:'sub',b:1,a:'start',z:16})),
   s('*翼板*又寬又薄就容易皺起來。比的是 ~單邊寬度~ 和 ~厚度~。',(x,z)=>P.box(x,26,z.B/2,z.t,{f:'sub',o:.6,s:'sub'})+Ln(x,20,x+z.B/2,20,'add',2.5)+T(x+z.B/4,14,'100',{c:'add',b:1,z:12})+T(x+z.B/2+8,34,'厚 13 mm',{c:'add',b:1,z:12,a:'start'})),
   s('整個斷面都降伏時，*上半部全受壓、下半部全受拉*。Z<sub>x</sub> 是兩半面積 × 力臂。',(x,z)=>[-1,1].map(k=>P.box(x-z.B/2,k<0?26:91,z.B,65,{f:k<0?'add':'sub',o:.22,s:'none'})).join('')+Ln(x-z.B/2-12,91,x+z.B/2+12,91,'ink',1.6,'6 4')+arrow(x+z.B/2+52,54,x+z.B/2+16,54,'add',4)+arrow(x+z.B/2+16,130,x+z.B/2+52,130,'sub',4)+T(x+z.B/2+58,59,'壓',{c:'add',b:1,a:'start'})+T(x+z.B/2+58,135,'拉',{c:'sub',b:1,a:'start'})),M.phi()]})())(Beam,Pic,Mark),
 steps:[
  {ask:'係數化載重 w<sub>u</sub> 是多少？',unit:'tf/m',answer:5,d:2,hints:['1.2 × 1.5 + 1.6 × 2.0。'],why:'1.8 + 3.2 = 5.0 tf/m，比 1.4 × 1.5 = 2.1 大'},
  {ask:'最大彎矩 M<sub>u</sub> 是多少？',unit:'tf·m',answer:22.5,d:1,hints:['簡支梁均布載重：wL² ÷ 8。'],why:'5 × 6² ÷ 8 = 22.5 tf·m'},
  {ask:'翼板寬厚比 λ 是多少？',unit:'',answer:7.6923,d:2,hints:['200 ÷ (2 × 13)。'],why:'7.69，小於 λ<sub>p</sub> = 17/√2.4 = 10.97，翼板是結實的'},
  {ask:'塑性斷面模數 Z<sub>x</sub> 是多少？（全部降伏時用的斷面模數）',unit:'cm³',answer:1285.95,d:0,hints:['上下翼板：面積 20 × 1.3 = 26，兩片中心相距 38.7，貢獻 26 × 38.7。','腹板：0.8 × 37.4² ÷ 4。'],why:'1006.2 + 279.8 = 1,286 cm³'},
  {ask:'設計彎矩強度 φM<sub>n</sub> 是多少？',unit:'tf·m',answer:27.7765,d:1,hints:['結實斷面 Mn = Fy Zx。','0.9 × 2.4 × 1,286 = 2,778 tf·cm，再除以 100。'],why:'27.8 tf·m，大於 22.5，可以用'}]},
practice:[
 {name:'LRFD 和 ASD 各要多少鋼',make(r){const {k,Fy}=steel(r),D=r.step(10,60,2),L=r.pick([0,.05,.5,1,1.5,2,3,4])*D,l=Math.round(L),u=Math.max(1.4*D,1.2*D+1.6*l),a=u/(.9*Fy),b=(D+l)/(.6*Fy);return{
  data:{Fy,D,L:l},prompt:`受拉桿件用 ${k}（F<sub>y</sub> = <b>${num(Fy)} tf/cm²</b>），靜載重 <b>${D} tf</b>、活載重 <b>${l} tf</b>。只看全斷面降伏。求 LRFD 的 P<sub>u</sub>、LRFD 需要的斷面積（φ = 0.90）、ASD 需要的斷面積（0.6 F<sub>y</sub>）。`,fig:{h:156,aria:'兩種方法的比較',draw:W=>bars(W,[['靜載重',D,'add',`D = ${D} tf`],['活載重',Math.max(l,.5),'sub',`L = ${l} tf`]],34,52)},
  fields:[{label:'P<sub>u</sub>',unit:'tf',answer:u,d:1,traps:[{v:Math.min(1.4*D,1.2*D+1.6*l),say:'兩個組合要取大的。'},{v:D+l,say:'LRFD 要先乘載重係數。'}].filter(z=>Math.abs(z.v-u)>.02*u)},{label:'LRFD 需要的面積',unit:'cm²',answer:a,d:1,traps:[{v:u/(.6*Fy),say:'放大過的載重要配 0.9 Fy。0.6 Fy 是 ASD 的。'}]},{label:'ASD 需要的面積',unit:'cm²',answer:b,d:1,traps:[{v:u/(.6*Fy),say:'ASD 的載重不放大。'}].filter(z=>Math.abs(z.v-b)>.02*b)}],
  solution:[`1.4 × ${D} = ${num(1.4*D,1)}；1.2 × ${D} + 1.6 × ${l} = ${num(1.2*D+1.6*l,1)}，取大的 = <b>${num(u,1)} tf</b>`,`LRFD：${num(u,1)} ÷ (0.9 × ${num(Fy)}) = <b>${num(a,1)} cm²</b>`,`ASD：(${D} + ${l}) ÷ (0.6 × ${num(Fy)}) = <b>${num(b,1)} cm²</b>`]}}},
 {name:'算 H 型斷面的性質',make(r){const {k,Fy}=steel(r),d=r.step(30,70,5),b=r.step(15,30,5),tw=r.pick([.8,.9,1,1.2]),tf=r.pick([1.2,1.4,1.6,1.9,2.2]),q=hsec({d,b,tw,tf}),Mp=Fy*q.Zx/100;return{
  data:{d,b,tw,tf,Fy},prompt:`銲接 H 型鋼 <b>BH ${mm(q)}</b>（mm），${k}，F<sub>y</sub> = <b>${num(Fy)} tf/cm²</b>。求斷面積 A、塑性斷面模數 Z<sub>x</sub>、塑性彎矩 M<sub>p</sub> = F<sub>y</sub> Z<sub>x</sub>。`,fig:hfig(q,{d:num(d*10),b:num(b*10),tw:num(tw*10),tf:num(tf*10)},'H 型斷面','單位 mm'),
  fields:[{label:'A',unit:'cm²',answer:q.A,d:1,traps:[{v:2*b*tf+d*tw,say:'腹板高度要扣掉上下翼板的厚度。'}].filter(z=>Math.abs(z.v-q.A)>.01*q.A)},{label:'Z<sub>x</sub>',unit:'cm³',answer:q.Zx,d:0,traps:[{v:q.Sx,say:'這是彈性斷面模數 Sx。'},{v:q.Zx-tw*q.h**2/4,say:'還有腹板的貢獻。'}]},{label:'M<sub>p</sub>',unit:'tf·m',answer:Mp,d:1,traps:[{v:Mp*100,say:'tf·cm 要除以 100 變成 tf·m。'}]}],
  solution:[`腹板淨高 = ${num(d)} − 2 × ${num(tf)} = ${num(q.h)} cm`,`A = 2 × ${b} × ${num(tf)} + ${num(q.h)} × ${num(tw)} = <b>${num(q.A,1)} cm²</b>`,`翼板：${b} × ${num(tf)} × (${d} − ${num(tf)}) = ${num(b*tf*(d-tf),1)}`,`腹板：${num(tw)} × ${num(q.h)}² ÷ 4 = ${num(tw*q.h**2/4,1)}`,`Z<sub>x</sub> = <b>${num(q.Zx,0)} cm³</b>`,`M<sub>p</sub> = ${num(Fy)} × ${num(q.Zx,0)} ÷ 100 = <b>${num(Mp,1)} tf·m</b>`]}}},
 {name:'判斷斷面夠不夠結實',make(r){const {k,Fy}=steel(r),b=r.step(20,45,1),tf=r.pick([.9,1,1.2,1.4,1.6]),d=r.step(30,60,5),tw=r.pick([.8,.9,1]),q=hsec({d,b,tw,tf}),l=b/2/tf,lp=17/Math.sqrt(Fy),lr=37/Math.sqrt(Fy-.7),w=q.h/tw;return{
  data:{b,tf,d,tw,Fy},prompt:`熱軋 H 型鋼 <b>${mm(q)}</b>（mm）當梁用，${k}，F<sub>y</sub> = <b>${num(Fy)} tf/cm²</b>。求翼板寬厚比 λ、λ<sub>p</sub>、λ<sub>r</sub>，以及腹板的寬厚比 h/t<sub>w</sub>（h 取兩翼板之間的淨高）。`,fig:hfig(q,{d:num(d*10),b:num(b*10),tw:num(tw*10),tf:num(tf*10)},'H 型斷面','單位 mm'),
  fields:[{label:'翼板 λ',unit:'',answer:l,d:2,traps:[{v:b/tf,say:'翼板寬要取一半。'}]},{label:'λ<sub>p</sub>',unit:'',answer:lp,d:2},{label:'λ<sub>r</sub>',unit:'',answer:lr,d:2,traps:[{v:37/Math.sqrt(Fy),say:'熱軋型鋼要先扣殘留應力 0.7。'}]},{label:'h/t<sub>w</sub>',unit:'',answer:w,d:1,traps:[{v:d/tw,say:'h 是兩翼板之間的淨高，要扣掉翼板厚。'}]}],
  solution:[`λ = ${b} ÷ (2 × ${num(tf)}) = <b>${num(l)}</b>`,`λ<sub>p</sub> = 17 ÷ √${num(Fy)} = <b>${num(lp)}</b>`,`λ<sub>r</sub> = 37 ÷ √(${num(Fy)} − 0.7) = <b>${num(lr)}</b>`,`翼板：${l<=lp?'λ ≤ λ<sub>p</sub>，結實':l<=lr?'λ<sub>p</sub> ＜ λ ≤ λ<sub>r</sub>，半結實':'λ ＞ λ<sub>r</sub>，細長'}`,`h/t<sub>w</sub> = ${num(q.h)} ÷ ${num(tw)} = <b>${num(w,1)}</b>，腹板的 λ<sub>p</sub> = 170 ÷ √${num(Fy)} = ${num(170/Math.sqrt(Fy),1)}，${w<=170/Math.sqrt(Fy)?'結實':'半結實'}`]}}}
]});
}
