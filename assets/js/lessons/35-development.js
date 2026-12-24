/* 第 35 課：伸展與搭接長度。規範：混凝土結構設計規範（112 年版）25.4.2、25.4.3、25.5.2 */
{
const P=Pic,{num,T,Ln,arrow}=Beam,{BAR}=RC;
const big=db=>db>2;
// 表 25.4.2.3 的分母：間距與保護層良好／其他；D22 以上／D19 以下
const co=(good,db)=>good?big(db)?5.3:6.6:big(db)?3.5:4.4;
const ld=q=>Math.max(30,q.fy*(q.top?1.3:1)/(co(q.good,q.db)*Math.sqrt(q.fc))*q.db);
// 25.4.2.4 的詳細公式
const conf=q=>Math.min(2.5,(q.cb+40*q.Atr/(q.s*q.n))/q.db),ldx=q=>Math.max(30,q.fy*(q.top?1.3:1)*(big(q.db)?1:.8)/(3.5*Math.sqrt(q.fc)*conf(q))*q.db);
// 25.4.3 標準彎鉤
const pc=fc=>fc<420?fc/1050+.6:1,ldh=q=>Math.max(8*q.db,15,q.fy*q.pr*pc(q.fc)/(23*Math.sqrt(q.fc))*q.db**1.5);
// 鋼筋埋在混凝土塊裡
const embed=(W,o)=>{const x=W/2-118,y=26,w=170,h=74,l=o.l??130;return P.box(x,y,w,h,{f:'pale',w:2.5})+Ln(x+w-l,y+h/2,x+w+44,y+h/2,'sub',6)+arrow(x+w+34,y+h/2,x+w+76,y+h/2,'sub',5)+Array.from({length:Math.floor(l/18)},(_,i)=>arrow(x+w-l+20+i*18,y+h/2-(i%2?10:-10),x+w-l+6+i*18,y+h/2-(i%2?10:-10),'add',2)).join('')+P.dim(x+w-l,y+h+14,x+w,y+h+14,o.t??'伸展長度')+T(x+w+52,y+h/2-14,o.T??'拉力',{c:'sub',b:1,z:12.5})};
// 彎鉤錨定在柱裡
const hook=(W,o={})=>{const x=W/2-72,y=16,cw=92,b=x+16,m=y+44;return P.box(x,y,cw,140,{f:'pale',w:2.5})+P.box(x+cw,y+26,86,64,{f:'pale',w:2.5})+P.path(`M${x+cw+80} ${m}H${b+10}Q${b} ${m} ${b} ${m+10}V${m+58}`,{s:'sub',w:5})+P.dim(b-3,y+108,x+cw,y+108,o.t??'ldh')+Ln(x+cw,y-4,x+cw,y+144,'add',2,'6 4')+T(x+cw+8,y+118,'柱面：從這裡量',{c:'add',b:1,z:12,a:'start'})+T(x+cw+44,y+78,'梁',{b:1})+T(x+cw/2+8,y+22,'柱',{b:1})};
const lap=(W,t)=>{const w=Math.min(W-40,320),x=(W-w)/2,y=40,a=x+w*.32,b=x+w*.68;return P.box(x,y-18,w,58,{f:'pale',w:2.5})+Ln(x,y+4,b,y+4,'sub',6)+Ln(a,y+16,x+w,y+16,'add',6)+P.dim(a,y+56,b,y+56,t)};
// 斷面：鋼筋中心到邊緣、鋼筋間距
const cover=(W,o)=>{const w=176,x=W/2-w/2-14,y=24,h=74,c=30,g=(w-2*c)/2;return P.poly([[x,y],[x,y+h],[x+w,y+h],[x+w,y]],{f:'pale',s:'none'})+Ln(x,y,x,y+h,'ink',2.5)+Ln(x,y+h,x+w,y+h,'ink',2.5)+Ln(x+w,y,x+w,y+h,'ink',2.5)+P.path(`M${x+16} ${y+4}V${y+h-14}H${x+w-16}V${y+4}`,{s:'add',w:3})+[0,1,2].map(i=>P.dot(x+c+g*i,y+h-c,8,'sub')).join('')+P.dim(x+c,y+18,x+c+g,y+18,o.sp??'間距')+Ln(x+c+g*2,y+h-c,x+w+14,y+h-c,'mut',1)+Ln(x+w,y+h,x+w+14,y+h,'mut',1)+P.dim(x+w+10,y+h-c,x+w+10,y+h,o.cv??'到邊緣')};
Lessons.add({
id:'35-development',no:35,unit:'鋼筋混凝土',title:'伸展與搭接長度',goal:'算出鋼筋要埋多深、彎鉤要多長、兩根鋼筋要重疊多少。',mins:65,
see:`
<h3>埋得不夠深，鋼筋會被拔出來</h3>
[[pull]]
<p>鋼筋靠表面和混凝土<b class="a">咬住</b>來傳力。要讓它拉到 f<sub>y</sub> 都不滑動，需要的埋入長度叫<b>伸展長度 ℓ<sub>d</sub></b>。鋼筋越粗、f<sub>y</sub> 越大，要越長；混凝土越強，可以越短。</p>
<h3>直線鋼筋：查表選分母</h3>
[[table]]
<div class="f">ℓ<sub>d</sub> = f<sub>y</sub> ψ<sub>t</sub> ÷ (<b class="s">分母</b> × √f′<sub>c</sub>) × d<sub>b</sub>，至少 30 cm</div>
<p>d<sub>b</sub> 是鋼筋直徑。「<b class="a">良好</b>」是指：保護層至少 1 d<sub>b</sub>，<b>而且</b>符合其中一項——淨間距至少 2 d<sub>b</sub>，或淨間距至少 1 d<sub>b</sub> 並配了最少箍筋。</p>
<h3>上層鋼筋要多 30%</h3>
[[top]]
<p>水平鋼筋下面的新鮮混凝土如果厚過 <b>30 cm</b>，水和氣泡會浮上來積在鋼筋底下，咬合變差。這時 ψ<sub>t</sub> = <b class="s">1.3</b>，其他情況是 1.0。</p>
<h3>保護層夠厚、箍筋夠多，可以縮短</h3>
[[conf]]
<div class="f">ℓ<sub>d</sub> = f<sub>y</sub> ψ<sub>t</sub> ψ<sub>s</sub> ÷ (3.5 √f′<sub>c</sub> × <b class="a">圍束項</b>) × d<sub>b</sub><br><b class="a">圍束項</b> = (c<sub>b</sub> + K<sub>tr</sub>) ÷ d<sub>b</sub>，最多 2.5<br>K<sub>tr</sub> = 40 A<sub>tr</sub> ÷ (s n)</div>
<dl class="parts">
<dt>c<sub>b</sub></dt><dd>鋼筋中心到最近的混凝土面，或中心間距的一半，取小的</dd>
<dt>A<sub>tr</sub>、s、n</dt><dd>一組箍筋穿過劈裂面的總面積、箍筋間距、一起伸展的鋼筋根數</dd>
<dt>ψ<sub>s</sub></dt><dd>D22 以上 1.0，D19 以下 0.8</dd></dl>
<h3>放不下直的，就彎起來</h3>
[[hook]]
<div class="f">ℓ<sub>dh</sub> = f<sub>y</sub> ψ<sub>r</sub> ψ<sub>o</sub> ψ<sub>c</sub> ÷ (23 √f′<sub>c</sub>) × d<sub>b</sub><sup>1.5</sup></div>
<p>至少 8 d<sub>b</sub>，也至少 15 cm。從柱面量到彎鉤最外側。d<sub>b</sub> 用 cm。</p>
<dl class="parts">
<dt>ψ<sub>r</sub></dt><dd>D36 以下，彎鉤中心距至少 6 d<sub>b</sub> 或圍束箍筋夠多，1.0；否則 1.6</dd>
<dt>ψ<sub>o</sub></dt><dd>D36 以下，側面保護層夠厚，1.0；否則 1.25</dd>
<dt>ψ<sub>c</sub></dt><dd>f′<sub>c</sub> 不到 420：f′<sub>c</sub>/1050 + 0.6；以上 1.0</dd></dl>
<h3>兩根鋼筋接起來，要重疊</h3>
[[lap]]
<p>受拉的一般情況用<b>乙級</b>：<b>1.3 ℓ<sub>d</sub></b>。只有鋼筋用量至少是需要的 2 倍，而且同一處搭接的不超過一半，才能用甲級 1.0 ℓ<sub>d</sub>。都至少 30 cm。</p>
<div class="exam"><b>新舊版差很多：</b>彎鉤公式在 112 年版整個換過，改成跟直徑的 1.5 次方成正比，多了 ψ<sub>r</sub>、ψ<sub>o</sub>、ψ<sub>c</sub>。舊書的彎鉤公式不能用。<br><b>這一課的範圍：</b>常重混凝土、沒有塗布的鋼筋、f<sub>y</sub> = 4200 以下。更高強度的鋼筋另有加長的規定。</div>`,
pics:{
 pull:{h:136,cap:'藍色小箭頭是混凝土咬住鋼筋的力。長度夠，加起來才擋得住拉力。',draw:W=>embed(W,{})},
 table:{h:190,cap:'分母越大，長度越短。這是 kgf、cm 單位的係數。',draw:W=>{const cs=P.cols(W,3,400),rows=[['','D19 以下','D22 以上'],['良好','6.6','5.3'],['其他','4.4','3.5']];return rows.map((r,j)=>r.map((t,i)=>(j&&i?P.box(cs[i].x+5,20+j*46,cs[i].w-10,38,{f:j===1?'add':'sub',o:.18,s:j===1?'add':'sub'}):'')+T(cs[i].c,45+j*46,t,{b:1,z:j&&i?18:13,c:j&&i?(j===1?'add':'sub'):'ink'})).join('')).join('')}},
 top:{h:168,cap:'上層鋼筋下面積了水和氣泡（藍色），咬不緊。',draw:W=>P.cols(W,2,380).map((c,i)=>{const x=c.c-62,y=18,h=108,yy=i?y+h-18:y+20;return P.box(x,y,124,h,{f:'pale',w:2.5})+(i?'':P.box(x+14,yy+3,96,8,{f:'add',o:.55,s:'none'})+[[30,44],[58,60],[88,50],[46,78],[100,76]].map(([a,b])=>P.ring(x+a,y+b,3,{s:'add',w:1.5})).join('')+T(c.c,y+h-10,'厚度超過 30 cm',{c:'mut',z:12}))+Ln(x+10,yy,x+114,yy,'sub',6)+T(c.c,146,i?'下層鋼筋':'上層鋼筋',{b:1})+T(c.c,164,i?'ψt = 1.0':'ψt = 1.3',{b:1,z:12.5,c:i?'add':'sub'})}).join('')},
 conf:{h:122,cap:'鋼筋離邊緣遠、間距大、有箍筋（藍）抱住，混凝土就不容易裂開。',draw:W=>cover(W,{sp:'中心間距',cv:'到邊緣'})},
 hook:{h:168,cap:'梁的上層鋼筋伸進柱子，彎下去勾住。',draw:W=>hook(W)},
 lap:{h:120,cap:'兩根鋼筋並排一段，力從橘色傳給混凝土，再傳給藍色。',draw:W=>lap(W,'搭接長度')}},
demo:{h:150,aria:'改變鋼筋直徑和混凝土強度，比較直筋和彎鉤的長度',ctl:[{id:'n',label:'鋼筋（1=D13、2=D16、3=D19、4=D22、5=D25、6=D29、7=D32）',unit:'',min:1,max:7,step:1,v:5},{id:'fc',label:"混凝土強度 f′c",unit:'kgf/cm²',min:210,max:490,step:70,v:280}],
 draw:(v,W)=>{const db=Object.values(BAR)[v.n][0],q={db,fc:v.fc,fy:4200,good:true,pr:1},a=ld(q),b=1.3*a,c=ldh(q),w=Math.min(W-100,300),x=(W-w)/2+20,k=w/250;return [[a,'直線','sub'],[b,'搭接','ink'],[c,'彎鉤','add']].map(([l,t,s],i)=>P.box(x,18+i*42,Math.max(4,l*k),24,{f:s,o:.25,s})+T(x-8,35+i*42,t,{b:1,a:'end',c:s})+T(x+l*k+6,35+i*42,num(l,0),{b:1,a:'start',z:13})).join('')},
 read:v=>{const [nm,[db]]=Object.entries(BAR)[v.n],q={db,fc:v.fc,fy:4200,good:true,pr:1};return `<span>${nm} 直線 ℓ<sub>d</sub> = <b class="s">${num(ld(q),0)}</b> cm</span><span>彎鉤 ℓ<sub>dh</sub> = <b class="a">${num(ldh(q),0)}</b> cm</span><span>乙級搭接 = <b>${num(1.3*ld(q),0)}</b> cm</span><span>f<sub>y</sub> = 4200、良好條件、下層筋</span>`}},
think:[
 {q:'同樣的鋼筋量，用很多根細的，或幾根粗的。哪一種伸展長度比較短？',opts:['細的','粗的','一樣'],a:0,why:'ℓ<sub>d</sub> 跟直徑成正比，D19 以下的分母還更大。細鋼筋的表面積比較多，咬得比較牢。'},
 {q:'搭接的位置，應該選在哪裡？',opts:['彎矩最大的地方','彎矩小的地方','哪裡都一樣'],a:1,why:'鋼筋拉力大的地方，搭接最危險。而且盡量不要全部接在同一個斷面。'}],
guide:{prompt:'梁的<b>上層</b>主筋 <b>D25</b>（d<sub>b</sub> = <b>2.54 cm</b>），下面的混凝土厚 50 cm。間距和保護層屬於「良好」。f′<sub>c</sub> = <b>280</b>、f<sub>y</sub> = <b>4200 kgf/cm²</b>。求直線伸展長度、乙級搭接長度，以及改用標準彎鉤時的長度（ψ<sub>r</sub> = ψ<sub>o</sub> = 1.0）。',
 fig:{h:168,aria:'梁上層筋錨定在柱內',draw:W=>hook(W,{t:'?'})},doneFig:{h:168,aria:'梁上層筋錨定在柱內',draw:W=>hook(W,{t:'38.3 cm'})},
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>[
   M.fig(134,'鋼筋要埋*多長*，周圍的 ~混凝土~ 才咬得住，不會被拉出來？',W=>embed(W,{t:' '})+P.dim(W/2-78,114,W/2+52,114,'ℓd ?',{c:'sub'})),
   M.fig(170,'澆置時水和氣泡會往上跑，積在*上層鋼筋*底下，咬合變差，所以要加長。',W=>{const x=W/2-60,y=16,h=132;return P.box(x,y,110,h,{f:'pale',w:2.5})+[0,1,2,3].map(i=>P.dot(x+16+26*i,y+16,6,'sub')+P.ring(x+13+26*i,y+27,2.6,{f:'bg',s:'add',w:1.5})+P.ring(x+20+26*i,y+28,2,{f:'bg',s:'add',w:1.5})).join('')+[24,55,86].map(p=>arrow(x+p,y+112,x+p,y+66,'add',2)).join('')+P.dim(x+124,y+22,x+124,y+h,'50 cm',{c:'add'})+T(x+55,y+54,'水、氣泡',{c:'add',b:1,z:12})}),
   M.fig(118,'兩支鋼筋沒有接在一起，靠*重疊一段*，透過混凝土傳力。',W=>{const w=Math.min(W-40,320),x=(W-w)/2;return lap(W,' ')+P.dim(x+w*.32,96,x+w*.68,96,'重疊 ?',{c:'sub'})}),
   M.flow('*ψ<sub>c</sub>* 反映混凝土強度，只跟 ~f′<sub>c</sub>~ 有關。',[['f′c 280','混凝土強度','add'],['÷ 1050','再加 0.6'],[P.sb('ψ','c')+' ?','修正係數','sub']]),
   M.fig(168,'鋼筋尾端彎起來勾住，水平這段就能*短很多*。',W=>hook(W,{t:' '})+P.dim(W/2-59,124,W/2+20,124,'?',{c:'sub'}))])())(Beam,Pic,Mark),
 steps:[
  {ask:'先不管上層的影響（ψ<sub>t</sub> = 1），ℓ<sub>d</sub> 是多少？',unit:'cm',answer:120.29,d:1,hints:['D25 屬於 D22 以上，良好，分母 5.3。','4200 ÷ (5.3 × 16.73) × 2.54。'],why:'120.3 cm'},
  {ask:'加上 ψ<sub>t</sub> 以後，ℓ<sub>d</sub> 是多少？',unit:'cm',answer:156.38,d:1,hints:['下面超過 30 cm，乘 1.3。'],why:'120.3 × 1.3 = 156.4 cm'},
  {ask:'乙級搭接長度是多少？',unit:'cm',answer:203.29,d:1,hints:['再乘 1.3。'],why:'156.4 × 1.3 = 203.3 cm'},
  {ask:'彎鉤的混凝土強度修正 ψ<sub>c</sub> 是多少？',unit:'',answer:.8667,d:3,hints:['280 ÷ 1050 + 0.6。'],why:'0.867'},
  {ask:'彎鉤的 ℓ<sub>dh</sub> 是多少？',unit:'cm',answer:38.29,d:1,hints:['2.54 的 1.5 次方 = 4.048。','4200 × 0.867 ÷ (23 × 16.73) × 4.048。'],why:'38.3 cm，大於 8 d<sub>b</sub> = 20.3 和 15 cm。比直線短很多'}]},
practice:[
 {name:'直線伸展與搭接',make(r){const nm=r.pick(['D16','D19','D22','D25','D29','D32']),db=BAR[nm][0],fc=r.pick([210,280,350,420]),fy=r.pick([2800,4200]),good=r.pick([true,true,false]),top=r.pick([true,false]),q={db,fc,fy,good,top},l=ld(q),raw=fy*(top?1.3:1)/(co(good,db)*Math.sqrt(fc))*db;return{
  data:q,prompt:`<b>${nm}</b>（d<sub>b</sub> = <b>${num(db)} cm</b>）受拉直線鋼筋，f′<sub>c</sub> = <b>${fc}</b>、f<sub>y</sub> = <b>${fy} kgf/cm²</b>。間距和保護層屬於<b>「${good?'良好':'其他'}」</b>情況，${top?'是<b>上層筋</b>，下面混凝土厚 45 cm':'是<b>下層筋</b>'}。用表列公式求伸展長度和乙級搭接長度。`,fig:{h:136,aria:'鋼筋埋入混凝土',draw:W=>embed(W,{t:'ld = ?',T:nm})},
  fields:[{label:'ℓ<sub>d</sub>',unit:'cm',answer:l,d:1,traps:[{v:top?l/1.3:l*1.3,say:top?'上層筋要乘 1.3。':'下層筋的 ψt 是 1.0，不用乘 1.3。'},{v:l*co(good,db)/co(!good,db),say:`這是「${good?'其他':'良好'}」情況的分母。`},{v:l*co(good,db)/co(good,big(db)?1:3),say:`${nm} 屬於 ${big(db)?'D22 以上':'D19 以下'}，分母選錯了。`}]},{label:'乙級搭接',unit:'cm',answer:Math.max(30,1.3*raw),d:1,traps:[{v:l,say:'乙級要乘 1.3。'}]}],
  solution:[`${nm} 屬於 ${big(db)?'D22 以上':'D19 以下'}，「${good?'良好':'其他'}」，分母 = ${co(good,db)}`,`ψ<sub>t</sub> = ${top?1.3:'1.0'}`,`ℓ<sub>d</sub> = ${fy} × ${top?1.3:1} ÷ (${co(good,db)} × √${fc}) × ${num(db)} = ${num(raw,1)} cm${raw<30?'，不到 30，用 30 cm':''} → <b>${num(l,1)} cm</b>`,`乙級搭接 = 1.3 × ${num(raw,1)} = <b>${num(Math.max(30,1.3*raw),1)} cm</b>`]}}},
 {name:'考慮圍束的詳細公式',make(r){const nm=r.pick(['D19','D22','D25','D29','D32']),db=BAR[nm][0],fc=r.pick([210,280,350]),fy=4200,cv=r.step(5,8,.5),sp=r.step(6,14,.5),n=r.pick([3,4]),s=r.step(10,25,5),Atr=1.42,top=r.pick([true,false]),cb=Math.min(cv,sp/2),q={db,fc,fy,cb,Atr,s,n,top},K=40*Atr/(s*n),c=conf(q),l=ldx(q);return{
  data:{db,fc,fy,cv,sp,Atr,s,n,top},prompt:`<b>${n} 支 ${nm}</b>（d<sub>b</sub> = <b>${num(db)} cm</b>）${top?'<b>上層筋</b>（ψ<sub>t</sub> = 1.3）':'下層筋'}一起伸展。鋼筋中心到最近的混凝土面 <b>${num(cv)} cm</b>，中心間距 <b>${num(sp)} cm</b>。箍筋 D10 雙肢（A<sub>tr</sub> = <b>1.42 cm²</b>）間距 <b>${s} cm</b>。f′<sub>c</sub> = <b>${fc}</b>、f<sub>y</sub> = <b>4200 kgf/cm²</b>。求 c<sub>b</sub>、圍束項、伸展長度。`,fig:{h:122,aria:'鋼筋的保護層與間距',draw:W=>cover(W,{sp:`${num(sp)} cm`,cv:`${num(cv)}`})},
  fields:[{label:'c<sub>b</sub>',unit:'cm',answer:cb,d:2,traps:[{v:Math.max(cv,sp/2),say:'兩個要取小的。'},{v:sp,say:'間距要除以 2。'}].filter(z=>Math.abs(z.v-cb)>.05)},{label:'圍束項',unit:'',answer:c,d:2,traps:[{v:(cb+K)/db,say:'圍束項最多只能用 2.5。'},{v:cb/db,say:'還有箍筋的貢獻 Ktr。'}].filter(z=>Math.abs(z.v-c)>.02)},{label:'ℓ<sub>d</sub>',unit:'cm',answer:l,d:1,traps:[{v:top?l/1.3:l*1.3,say:top?'上層筋要乘 1.3。':'下層筋的 ψt 是 1.0。'},...(big(db)?[]:[{v:l/.8,say:'D19 以下的 ψs 是 0.8。'}])].filter(z=>Math.abs(z.v-l)>.02*l)}],
  solution:[`c<sub>b</sub> = ${num(cv)} 和 ${num(sp)} ÷ 2 = ${num(sp/2)} 取小 = <b>${num(cb)} cm</b>`,`K<sub>tr</sub> = 40 × 1.42 ÷ (${s} × ${n}) = ${num(K)} cm`,`(${num(cb)} + ${num(K)}) ÷ ${num(db)} = ${num((cb+K)/db)}${(cb+K)/db>2.5?'，超過 2.5':''} → <b>${num(c)}</b>`,`ψ<sub>t</sub> = ${top?1.3:'1.0'}，ψ<sub>s</sub> = ${big(db)?'1.0':0.8}`,`ℓ<sub>d</sub> = 4200 × ${top?1.3:1} × ${big(db)?1:.8} ÷ (3.5 × √${fc} × ${num(c)}) × ${num(db)} = <b>${num(l,1)} cm</b>`]}}},
 {name:'彎鉤放得進柱子嗎',make(r){const nm=r.pick(['D19','D22','D25','D29','D32']),db=BAR[nm][0],fc=r.pick([210,280,350,420]),fy=4200,pr=r.pick([1,1,1.6]),cv=r.pick([6,7,8]),l=ldh({db,fc,fy,pr});return{
  data:{db,fc,fy,pr,cv},prompt:`梁的主筋 <b>${nm}</b>（d<sub>b</sub> = <b>${num(db)} cm</b>）用標準彎鉤錨定在外柱的柱核心內，側面保護層足夠（ψ<sub>o</sub> = 1.0）。彎鉤中心距<b>${pr===1?`至少 6 d<sub>b</sub>`:`不到 6 d<sub>b</sub>，圍束箍筋也不夠`}</b>。f′<sub>c</sub> = <b>${fc}</b>、f<sub>y</sub> = <b>4200 kgf/cm²</b>。彎鉤外側到柱背面留 <b>${cv} cm</b>。求 ψ<sub>c</sub>、ℓ<sub>dh</sub>、柱深至少要多少。`,fig:{h:168,aria:'梁主筋以彎鉤錨定在柱內',draw:W=>hook(W,{t:'ldh = ?'})},
  fields:[{label:'ψ<sub>c</sub>',unit:'',answer:pc(fc),d:3},{label:'ℓ<sub>dh</sub>',unit:'cm',answer:l,d:1,traps:[{v:pr===1?l*1.6:l/1.6,say:pr===1?'中心距足夠，ψr 用 1.0。':'彎鉤太密又沒有足夠箍筋，ψr 要用 1.6。'},{v:l/Math.sqrt(db),say:'直徑要用 1.5 次方。'}]},{label:'柱深至少',unit:'cm',answer:l+cv,d:1,traps:[{v:l,say:'還要加上彎鉤外側到柱背面的距離。'}]}],
  solution:[`ψ<sub>c</sub> = ${fc<420?`${fc} ÷ 1050 + 0.6 = `:''}<b>${num(pc(fc),3)}</b>，ψ<sub>r</sub> = ${pr}`,`d<sub>b</sub><sup>1.5</sup> = ${num(db**1.5,3)}`,`ℓ<sub>dh</sub> = 4200 × ${pr} × ${num(pc(fc),3)} ÷ (23 × √${fc}) × ${num(db**1.5,3)} = <b>${num(l,1)} cm</b>`,`大於 8 d<sub>b</sub> = ${num(8*db,1)} 和 15 cm`,`柱深 = ${num(l,1)} + ${cv} = <b>${num(l+cv,1)} cm</b>`],solFig:{h:168,aria:'梁主筋以彎鉤錨定在柱內',draw:W=>hook(W,{t:`${num(l,1)} cm`})}}}}
]});
}
