/* 第 14 課：桁架桿力 */
{
const P=Pic;
const {num,T,Ln,arrow}=Beam,{solve,figure,king,pratt,cant,draw,H}=Truss;
const hyp=Math.hypot;
Lessons.add({
id:'14-truss',no:14,unit:'結構學',title:'桁架桿力',goal:'用節點法和斷面法求出任一根桿的拉力或壓力。',mins:65,
see:`
<h3>桁架的桿只有拉或壓</h3>
<p>接點當成鉸接、力只加在節點上時，每根桿就只受<b class="s">拉力</b>或<b class="a">壓力</b>，沒有彎矩。這裡規定<b>拉為正、壓為負</b>。</p>
[[tc]]
<h3>節點法：一次看一個節點</h3>
[[node]]
<p>把節點單獨切出來，所有力要平衡。先假設桿都受拉（箭頭<b>離開</b>節點），算出負的就是受壓。</p>
<div class="f">Σ 水平力 = 0　　Σ 垂直力 = 0</div>
<p>只有兩條式子，所以要從<b>未知桿力不超過 2 根</b>的節點開始，通常是支承。</p>
<h3>斷面法：切一刀，直接求指定的桿</h3>
<p>切斷最多 3 根未知桿，取其中一邊當自由體。想求哪一根，就對<b>另外兩根的交點取力矩</b>，那兩根就消失了。</p>
<dl class="parts">
<dt>上下弦</dt><dd>對另外兩根的交點取力矩 → 力矩 ÷ 桁架高</dd>
<dt>斜桿</dt><dd>用垂直力平衡 → 剪力 ÷ sin θ</dd></dl>
[[cutp]]
<h3>先挑掉零力桿</h3>
<p>一個節點沒有外力、接了 3 根桿，其中 2 根在同一直線上，<b>第 3 根就是 0</b>。因為沒有別的力能跟它抵銷。</p>
[[zero]]
<div class="exam"><b>考試怎麼問：</b>114 年結構分析第四題，要畫一座 6 格桁架 5 根桿的影響線。做法就是把力 1 放在不同節點，每次用斷面法求桿力，所以這一課是基礎。</div>`,
pics:{
 tc:{h:122,cap:'拉力：兩端往外拉，桿被拉長，記正號。壓力：兩端往內推，桿被壓短，記負號。',draw:W=>P.cols(W,2,430).map((c,i)=>{const y=44,k=i?'add':'sub',s=i?-1:1;return P.box(c.c-32,y-8,64,16,{f:k,o:.25,s:k})+arrow(c.c+(i?64:35),y,c.c+(i?35:64),y,k,4)+arrow(c.c-(i?64:35),y,c.c-(i?35:64),y,k,4)+T(c.c,86,i?'壓力（−）':'拉力（+）',{c:k,b:1})+T(c.c,106,i?'桿變短':'桿變長',{c:'mut',z:12})}).join('')},
 node:{h:196,cap:'把支承節點 A 單獨切出來：反力往上推，斜桿往下壓回來抵銷；斜桿的水平分量，再由下弦拉住。',draw:W=>P.cols(W,2,450).map((c,i)=>{if(!i){const x=c.c-46,y=112;return Ln(x,y,x+46,y-52,'ink',3)+Ln(x+46,y-52,x+92,y,'ink',3)+Ln(x,y,x+92,y,'ink',3)+Ln(x+46,y,x+46,y-52,'ink',3)+P.pin(x,y+3)+P.roller(x+92,y+3)+P.ring(x,y,17,{s:'sub',w:2.5,dash:'5 4'})+T(x-4,y-24,'A',{c:'sub',b:1})+T(c.c,168,'圈起來切下',{b:1,z:12})}
   const x=c.c-18,y=104;return arrow(x,y+56,x,y+9,'ink',4)+T(x+9,y+50,'反力',{b:1,a:'start',z:12})+arrow(x+44,y-50,x+7,y-8,'add',4)+T(x+44,y-58,'斜桿（壓）',{c:'add',b:1,z:12})+arrow(x+9,y,x+58,y,'sub',4)+T(x+40,y+20,'下弦（拉）',{c:'sub',b:1,z:12})+P.dot(x,y,7)+T(x-12,y+4,'A',{b:1,a:'end'})+T(c.c,184,'三個力剛好抵銷',{b:1,z:12})}).join('')},
 cutp:{h:226,cap:'切斷三根桿，只留左半邊。斜桿和下弦交在 C，所以對 C 取力矩，就只剩上弦一個未知數。',draw:W=>{const a=Math.min(82,(W-90)/2.6),x=W/2-a*1.35,b=150,t=70,m=x+a*1.5;return Ln(x,b,x+a,t,'ink',3)+Ln(x+a,t,x+a,b,'ink',3)+Ln(x,b,x+a,b,'ink',3)+Ln(m,34,m,b+34,'sub',2.5,'7 5')+T(m,24,'切一刀',{c:'sub',b:1,z:12})
   +Ln(x+a,t,x+a*1.26,t,'ink',3)+arrow(m+4,t,x+a*1.24,t,'add',4)+T(m+9,t+4,'上弦',{c:'add',b:1,a:'start',z:12})+Ln(x+a,t,x+a*2,b,'line',2,'5 4')+arrow(x+a,t,x+a*1.46,t+(b-t)*.46,'sub',4)+T(x+a*1.62,t+(b-t)*.5,'斜桿',{c:'sub',b:1,a:'start',z:12})+Ln(x+a,b,x+a*2,b,'line',2,'5 4')+arrow(x+a,b,x+a*1.44,b,'sub',4)+T(x+a*1.12,b+18,'下弦',{c:'sub',b:1,a:'start',z:12})
   +P.dot(x+a*2,b,6,'ink')+T(x+a*2+10,b+5,'C',{b:1,a:'start',z:16})+T(x+a*2,b+24,'在這取力矩',{b:1,z:12})+P.pin(x,b+3)+arrow(x,b+58,x,b+22,'ink',3.5)+T(x+10,b+52,'反力',{z:12,a:'start'})}},
 zero:{h:148,cap:'左右兩根在同一直線，互相抵銷。上下方向只剩直桿自己，沒人跟它抵銷，所以一定是 0。',draw:W=>{const x=W/2,y=44;return Ln(x-90,y,x+90,y,'ink',4)+arrow(x-40,y,x-84,y,'sub',4)+arrow(x+40,y,x+84,y,'sub',4)+Ln(x,y,x,y+72,'mut',2.5,'6 5')+P.dot(x,y,7)+T(x-62,y-14,'互相',{c:'sub',b:1,z:12})+T(x+62,y-14,'抵銷',{c:'sub',b:1,z:12})+T(x+12,y+50,'零力桿 = 0',{b:1,a:'start'})}}},
demo:{h:H,aria:'四格桁架的桿力圖，橘色受拉、藍色受壓',ctl:[{id:'k',label:'載重放在第幾個節點（1 = B、2 = C、3 = D）',unit:'',min:1,max:3,step:1,v:2},{id:'h',label:'桁架高',unit:'m',min:2,max:5,step:.5,v:3}],
 draw:(v,W)=>{const t=pratt(3,v.h,{['BCD'[v.k-1]]:40});return draw(W,t,{f:solve(t),d:0})},
 read:v=>{const f=Object.values(solve(pratt(3,v.h,{['BCD'[v.k-1]]:40})));return `<span>最大拉力 <b class="s">${num(Math.max(...f),1)}</b> kN（橘）</span><span>最大壓力 <b class="a">${num(-Math.min(...f),1)}</b> kN（藍）</span><span>虛線是零力桿</span>`}},
think:[
 {q:'桁架高度變大，上下弦的桿力會怎樣？',opts:['變大','變小','不變'],a:1,why:'弦桿的力 = 力矩 ÷ 桁架高，力臂變長，力就變小。拖動「桁架高」看看。'},
 {q:'載重放在 C 時，中間的直桿 CG 受多少力？',opts:['40 kN','20 kN','0'],a:2,why:'看節點 G：沒有外力，接了 3 根桿，FG 和 GH 在同一直線上，所以 CG 是零力桿。'}],
guide:{prompt:'桁架如圖，C 點受 <b>24 kN</b> 向下的力。從支承 A 開始，用節點法求桿力，<b>拉為正、壓為負</b>。',
 fig:figure(king(4,4,3,{C:24}),'三角形桁架，C 點受 24 kN'),doneFig:figure(king(4,4,3,{C:24}),'標出桿力的桁架',{f:solve(king(4,4,3,{C:24}))}),
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const t=king(4,4,3,{C:24}),d=(...a)=>M.truss(t,...a);
  return [d('支承 A *往上頂*的力。桁架左右對稱。',[],q=>arrow(q.X(0)-22,q.Y(0)+46,q.X(0)-22,q.Y(0)+6,'sub',4.5)+T(q.X(0)-22,q.Y(0)+62,'?',{c:'sub',b:1})),
   d('sin θ＝*對邊* ÷ 斜邊。看 A 點旁邊這個直角三角形。',['AD'],q=>P.arc(q.X(0),q.Y(0),26,0,37,'sub',3)+T(q.X(0)+36,q.Y(0)-9,'θ',{c:'sub',b:1})+T(q.X(2),q.Y(0)+17,'4 m',{c:'add',b:1,z:12})+T(q.X(4)+8,q.Y(1.4),'3 m',{c:'add',b:1,z:12,a:'start'})),
   d('只看 *A 點*：*橘色斜桿*的垂直分力，要抵銷 ~往上的反力~。',['AD'],q=>arrow(q.X(0)-22,q.Y(0)+46,q.X(0)-22,q.Y(0)+6,'add',4.5)+T(q.X(0)-22,q.Y(0)+62,'12',{c:'add',b:1})),
   d('還是看 A 點，換成*水平的橘色桿*。它要抵銷斜桿的水平分力。',['AC']),d('改看 *C 點*。往下的 24 kN 只有*中間這根桿*能往上吊。',['CD'])]})())(Beam,Pic,Mark),
 steps:[
  {ask:'A 的反力是多少？',unit:'kN',answer:12,d:1,hints:['左右對稱，兩個支承各分一半。'],why:'24 ÷ 2 = 12 kN，向上'},
  {ask:'斜桿 AD 的 sin θ 是多少？（θ 是和水平的夾角）',unit:'',answer:.6,d:2,hints:['AD 長 = √(4² + 3²) = 5。','sin θ = 高 ÷ 斜長。'],why:'3 ÷ 5 = 0.6'},
  {ask:'AD 的桿力是多少？（注意正負）',unit:'kN',answer:-20,d:1,hints:['看節點 A 的垂直力：12 + AD × 0.6 = 0。'],why:'AD = −12 ÷ 0.6 = −20 kN，受壓',traps:[{v:20,say:'大小對了，但反力往上推，AD 是被壓的，要填負號。'}]},
  {ask:'AC 的桿力是多少？',unit:'kN',answer:16,d:1,hints:['看節點 A 的水平力：AC + AD × 0.8 = 0。','cos θ = 4 ÷ 5 = 0.8。'],why:'AC = 20 × 0.8 = +16 kN，受拉'},
  {ask:'CD 的桿力是多少？',unit:'kN',answer:24,d:1,hints:['改看節點 C 的垂直力，只有 CD 和載重。'],why:'CD 要把 24 kN 往上吊住，所以是 +24 kN，受拉'}]},
practice:[
 {name:'節點法',make(r){const a=r.int(2,6),b=r.int(2,6),h=r.int(2,5),P=r.step(10,60,5),Q=r.pick([0,0,r.step(10,40,5)]),R=(P+Q)*b/(a+b),l=hyp(a,h),AD=-R*l/h,AC=R*a/h,t=king(a,b,h,Q?{C:P,D:Q}:{C:P});return{
  data:{t,ask:['AD','AC']},prompt:'用節點法求 AD 和 AC 的桿力，<b>拉為正、壓為負</b>。',fig:figure(t,'三角形桁架'),
  fields:[{label:'AD',unit:'kN',answer:AD,d:2,traps:[{v:-R,say:'這是反力。還要除以 sin θ。'},{v:-R*l/a,say:'垂直分量要用 sin θ = 高 ÷ 斜長，不是 cos θ。'},...(a!==b?[{v:-(P+Q)/2*l/h,say:'載重不在正中間，兩個反力不相等。'}]:[])]},{label:'AC',unit:'kN',answer:AC,d:2,traps:[{v:R*h/a,say:'AC = 反力 × cos θ ÷ sin θ，也就是乘水平距離再除以高。'}]}],
  solution:[`對 B 取力矩：R<sub>A</sub> = ${P+Q} × ${b} ÷ ${a+b} = ${num(R)} kN`,`AD 長 = √(${a}² + ${h}²) = ${num(l,3)}，sin θ = ${num(h/l,3)}，cos θ = ${num(a/l,3)}`,`節點 A 垂直：AD = −${num(R)} ÷ ${num(h/l,3)} = <b>${num(AD)} kN</b>（壓）`,`節點 A 水平：AC = ${num(-AD)} × ${num(a/l,3)} = <b>${num(AC)} kN</b>（拉）`],solFig:figure(t,'標出桿力的桁架',{f:solve(t)})}}},
 {name:'斷面法',make(r){const a=r.int(2,5),h=r.int(2,6),C=r.step(20,60,10),B=r.pick([0,C]),D=r.pick([0,0,r.step(10,40,10)]),R=(3*B+2*C+D)/4,l=hyp(a,h),up=-(R*2*a-B*a)/h,lo=R*a/h,V=R-B,di=V*l/h,t=pratt(a,h,Object.fromEntries(Object.entries({B,C,D}).filter(e=>e[1]))),f=solve(t);return{
  data:{t,ask:['FG','CF','BC']},prompt:'沿虛線切開，用斷面法求 FG、CF、BC 的桿力，<b>拉為正、壓為負</b>。',fig:figure(t,'四格桁架與切線',{cut:1.5*a}),
  fields:[{label:'上弦 FG',unit:'kN',answer:up,d:1,traps:[{v:-lo,say:'FG 要對 C 取力矩，因為 CF 和 BC 交在 C。你對到 F 了。'},{v:-R*2*a/h,say:'取左半邊時，B 點的載重也要算力矩。'}].slice(0,B?2:1)},{label:'斜桿 CF',unit:'kN',answer:di,d:1,traps:[{v:V,say:'這是斷面剪力，還要除以 sin θ。'},...(B?[{v:R*l/h,say:'剪力要扣掉 B 點的載重。'}]:[])]},{label:'下弦 BC',unit:'kN',answer:lo,d:1,traps:[{v:-up,say:'BC 要對 F 取力矩，因為 FG 和 CF 交在 F。'}]}],
  solution:[`對 E 取力矩：R<sub>A</sub> = ${num(R)} kN，取左半邊當自由體`,`FG：對 C 取力矩，−(${num(R)} × ${2*a}${B?` − ${B} × ${a}`:''}) ÷ ${h} = <b>${num(up,1)} kN</b>（壓）`,`CF：剪力 = ${B?`${num(R)} − ${B} = `:''}${num(V)} kN，sin θ = ${num(h/l,3)}，CF = <b>${num(di,1)} kN</b>（拉）`,`BC：對 F 取力矩，${num(R)} × ${a} ÷ ${h} = <b>${num(lo,1)} kN</b>（拉）`,`檢查水平力：${num(up,1)} + ${num(di,1)} × ${num(a/l,3)} + ${num(lo,1)} = 0`],solFig:figure(t,'標出三根桿力的桁架',{cut:1.5*a,f:{FG:f.FG,CF:f.CF,BC:f.BC}})}}},
 {name:'懸臂桁架',make(r){const a=r.int(2,4),h=r.int(2,4),E=r.step(10,50,5),D=r.pick([0,r.step(10,50,5)]),l=hyp(a,h),AC=E*a/h,BD=-(E*2*a+D*a)/h,AD=(E+D)*l/h,t=cant(a,h,D?{D,E}:{E}),f=solve(t);return{
  data:{t,ask:['AC','BD','AD']},prompt:'桁架固定在牆上（A、B 為鉸接）。沿虛線切開，求三根桿力，<b>拉為正、壓為負</b>。',fig:figure(t,'懸臂桁架與切線',{cut:.5*a}),
  fields:[{label:'上弦 AC',unit:'kN',answer:AC,d:1,traps:[{v:-BD,say:'AC 要對 D 取力矩，因為 AD 和 BD 交在 D。'}]},{label:'下弦 BD',unit:'kN',answer:BD,d:1,traps:[{v:-AC,say:'BD 要對 A 取力矩，因為 AC 和 AD 交在 A。'}]},{label:'斜桿 AD',unit:'kN',answer:AD,d:1,traps:[{v:E+D,say:'這是斷面剪力，還要除以 sin θ。'},...(D?[{v:E*l/h,say:'剪力要包含右半邊所有的載重，別漏了 D 點。'}]:[])]}],
  solution:['取右半邊當自由體，就不用先求牆的反力',`AC：對 D 取力矩，${E} × ${a} ÷ ${h} = <b>${num(AC,1)} kN</b>（拉）`,`BD：對 A 取力矩，−(${E} × ${2*a}${D?` + ${D} × ${a}`:''}) ÷ ${h} = <b>${num(BD,1)} kN</b>（壓）`,`AD：剪力 ${E+D} kN ÷ sin θ（${num(h/l,3)}）= <b>${num(AD,1)} kN</b>（拉）`],solFig:figure(t,'標出三根桿力的懸臂桁架',{cut:.5*a,f:{AC:f.AC,BD:f.BD,AD:f.AD}})}}}
]});
}
