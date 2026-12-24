/* 第 25 課：壓密沉陷量 */
{
const P=Pic,{num,T,Ln,arrow}=Beam,{GW:G,column}=Soil,lg=Math.log10;
// 孔隙比減少量：σc 以內走平緩的 Cr，超過之後走陡的 Cc
const de=(s0,sc,s1,Cc,Cr)=>s1<=sc?Cr*lg(s1/s0):Cr*lg(sc/s0)+Cc*lg(s1/sc);
/*
 * e–log σ′ 曲線。o＝{s0:目前, sc:預壓密應力, s1:加載後, Cc, Cr, e0}；σ₀′ 和 σ₁′ 的文字分兩排，靠近也不會疊在一起
 */
const elog=(W,o)=>{const {s0,sc,s1,Cc,Cr,e0}=o,a=20,b=600,w=Math.min(W-96,300),x=(W-w)/2+14,y=30,H=122,X=s=>x+w*lg(s/a)/lg(b/a),e=s=>e0-(s<=sc?Cr*lg(s/s0):de(s0,sc,s,Cc,Cr)),hi=e(a),lo=e(b),Y=v=>y+12+(H-24)*(hi-v)/(hi-lo),L=y+H;
 return Ln(x,y-8,x,L,'ink',2)+Ln(x,L,x+w,L,'ink',2)+T(x-4,y-14,'孔隙比 e',{b:1,z:12})+T(x+w+4,y-14,'橫軸 σ′ 取 log',{z:12,a:'end',c:'mut'})
 +P.path(`M${X(a)} ${Y(e(a))}L${X(sc)} ${Y(e(sc))}`,{s:'add',w:4})+P.path(`M${X(sc)} ${Y(e(sc))}L${X(b)} ${Y(e(b))}`,{s:'sub',w:4})
 +Ln(X(s0),Y(e(s0)),X(s0),L,'add',1.3,'4 4')+Ln(X(s1),Y(e(s1)),X(s1),L,'ink',1.3,'4 4')+P.dot(X(sc),Y(e(sc)),4)+P.dot(X(s0),Y(e(s0)),6,'add')+P.dot(X(s1),Y(e(s1)),6)
 +T(X(s0),L+17,o.t0??`現在 ${num(s0,1)}`,{c:'add',b:1,z:12})+T(X(s1),L+35,o.t1??`加載後 ${num(s1,1)}`,{b:1,z:12})+T(X(sc)+8,Y(e(sc))-9,o.tc??`轉折 ${num(sc,1)}`,{b:1,z:12,a:'start'})};
// 一層黏土夾在中間，上面有大面積加載
const layer=(W,H,q,t)=>{const w=Math.min(W-110,240),x=(W-w)/2+14;return P.udl(x+4,x+w-4,50,22)+T(x+w/2,20,q,{c:'sub',b:1})+P.box(x,54,w,30,{f:'sub',o:.1})+T(x+w/2,74,'上面的土',{c:'mut',z:12})+P.box(x,84,w,66,{f:'add',o:.2})+T(x+w/2,t?113:122,'黏土層',{b:1})+(t?T(x+w/2,134,t,{z:12}):'')+P.box(x,150,w,20,{f:'ink',o:.12})+T(x+w/2,164,'不會壓縮的地層',{c:'mut',z:12})+P.dim(x-12,84,x-12,150,H,{off:-1})};
Lessons.add({
id:'25-consolidation-settlement',no:25,unit:'土壤力學',title:'壓密沉陷量',goal:'算出黏土層受到新載重以後，最後總共會沉多少。',mins:65,
see:`
<h3>黏土受壓，水要慢慢擠出來才會沉</h3>
[[spring]]
<p>把黏土想成泡在水裡的<b class="s">彈簧</b>。剛加上重量時，<b class="a">水</b>跑不掉，重量全由水扛。水一點一點擠出去，彈簧才開始受力、縮短。這個過程叫<b>壓密</b>。</p>
<h3>沉下去的高度，就是孔隙少掉的部分</h3>
[[squeeze]]
<p>土粒壓不扁，少掉的只有孔隙。原本總高度是 1 + e₀，少了 Δe，所以：</p>
<div class="f">沉陷量 S = 土層厚 H × <b class="s">Δe</b> ÷ (1 + e₀)</div>
<h3>Δe 從壓密曲線讀出來</h3>
[[curve]]
<p>橫軸取 log 之後，曲線變成兩段直線：</p>
<dl class="parts">
<dt>平緩段</dt><dd>斜率 <b class="a">C<sub>r</sub></b>（再壓縮指數）。土以前受過這麼大的力，再壓一次變形很小</dd>
<dt>陡的段</dt><dd>斜率 <b class="s">C<sub>c</sub></b>（壓縮指數）。土第一次受這麼大的力，變形很大</dd>
<dt>轉折點</dt><dd><b>預壓密應力 σ′<sub>c</sub></b>，土以前受過的最大有效應力</dd></dl>
<div class="f">Δe = 斜率 × log(後 ÷ 前)</div>
<h3>先判斷走哪一段</h3>
[[cases]]
<dl class="parts">
<dt>正常壓密</dt><dd>現在的應力就是歷史最大，全部走 <b class="s">C<sub>c</sub></b></dd>
<dt>過壓密，沒超過</dt><dd>加載後還在轉折點以內，全部走 <b class="a">C<sub>r</sub></b></dd>
<dt>過壓密，超過</dt><dd>在轉折點切成兩段，各算各的再相加</dd></dl>
<h3>另一種算法：m<sub>v</sub></h3>
[[mv]]
<p>有些題目直接給<b>體積壓縮係數 m<sub>v</sub></b>，意思是「每增加 1 單位應力，土層縮短幾分之幾」。</p>
<div class="f">S = m<sub>v</sub> × Δσ′ × H</div>
<div class="exam"><b>三個常見的錯：</b>①用 ln，其實是 <b>log₁₀</b>。②σ′₀ 用了總應力，要用<b>黏土層中間</b>的有效應力。③log 裡面放 Δσ，其實是「後 ÷ 前」。</div>`,
pics:{
 spring:{h:208,cap:'重量 100 固定不變。水越少，彈簧扛得越多，土就越扁。彈簧扛的力就是有效應力。',draw:W=>P.cols(W,3,440).map((c,i)=>{const w=60,x=c.c-w/2,b=140,top=[52,64,78][i],n=6,h=b-top-10;let z='';for(let k=0;k<=n;k++)z+=`${k?'L':'M'}${c.c+(k===0||k===n?0:k%2?13:-13)} ${top+10+h*k/n}`;return Ln(x,40,x,b,'ink',3)+Ln(x+w,40,x+w,b,'ink',3)+Ln(x,b,x+w,b,'ink',3)+P.box(x+1.5,top+10,w-3,b-top-11,{f:'add',o:[.4,.24,.12][i],s:'none'})+P.path(z,{s:'sub',w:3})+P.box(x+2,top,w-4,10,{f:'ink',o:.85})+arrow(c.c,20,c.c,top-2,'ink',4)+(i===1?arrow(x+8,top-2,x+8,top-22,'add',2.5)+arrow(x+w-8,top-2,x+w-8,top-22,'add',2.5):'')
   +T(c.c,162,['剛加上','水擠出中','很久以後'][i],{b:1,z:13})+T(c.c,181,`水 ${[100,40,0][i]}`,{c:'add',b:1,z:12})+T(c.c,199,`彈簧 ${[0,60,100][i]}`,{c:'sub',b:1,z:12})}).join('')},
 squeeze:{h:216,cap:'左：壓之前。右：壓之後。土粒一樣高，只有孔隙變矮。縮短的比例就是 Δe ÷ (1 + e₀)。',draw:W=>{const k=78,b=196,w=72,a=W/2-70,c=W/2+18,e0=1.1,e1=.7;return P.box(a,b-k,w,k,{f:'sub',o:.3})+P.box(a,b-k*(1+e0),w,k*e0,{f:'add',o:.3})+P.box(c,b-k,w,k,{f:'sub',o:.3})+P.box(c,b-k*(1+e1),w,k*e1,{f:'add',o:.3})+P.box(c,b-k*(1+e0),w,k*(e0-e1),{f:'none',s:'sub',w:1.5})+[a,c].map(x=>T(x+w/2,b-k/2+5,'土粒 1',{b:1,z:13})).join('')+T(a+w/2,b-k*(1+e0/2)+5,'孔隙 e₀',{b:1,z:13})+T(c+w/2,b-k*(1+e1/2)+5,'孔隙 e₁',{b:1,z:13})+arrow(c+w+14,b-k*(1+e0),c+w+14,b-k*(1+e1),'sub',3)+T(c+w+24,b-k*(1+(e0+e1)/2)+5,'Δe',{c:'sub',b:1,a:'start',z:15})+Ln(a+w,b-k*(1+e0),c,b-k*(1+e0),'mut',1.3,'4 4')+P.dim(a-12,b-k*(1+e0),a-12,b,'1 + e₀',{off:-1})}},
 curve:{h:196,cap:'藍色平緩、橘色陡。過了轉折點，同樣加一倍的力，沉陷會多好幾倍。',draw:W=>elog(W,{s0:60,sc:130,s1:330,Cc:.4,Cr:.07,e0:1,t0:'現在 σ′₀',t1:'加載後 σ′₁',tc:'轉折 σ′c'})},
 cases:{h:178,cap:'黑點是轉折點，箭頭是這次加載走的路。先畫出箭頭，就知道該用哪個斜率。',draw:W=>P.cols(W,3,450).map((c,i)=>{const x=c.c-38,p=[[x,34],[x+38,48],[x+76,112]],on=(a,b)=>[a[0]+(b[0]-a[0]),a[1]+(b[1]-a[1])];const mid=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];const A=[p[1],mid(p[0],p[1],.1),mid(p[0],p[1],.3)][i],B=[mid(p[1],p[2],.85),mid(p[0],p[1],.86),mid(p[1],p[2],.8)][i];
   return P.path(`M${p.map(q=>q.join(' ')).join('L')}`,{s:'line',w:5})+(i===2?Ln(...A,...p[1],'add',4)+arrow(...p[1],...B,'sub',4):arrow(...A,...B,i?'add':'sub',4))+P.dot(...p[1],4.5)+T(c.c,138,['正常壓密','沒超過','超過'][i],{b:1,z:13})+T(c.c,160,['全用','全用','先'][i]+' '+['Cc','Cr','Cr 再 Cc'][i],{b:1,z:12,c:i===1?'add':'sub'})}).join('')},
 mv:{h:172,cap:'跟拉桿的伸長量同一個想法：力越大、層越厚、土越軟，縮短越多。',draw:W=>P.flow(W,20,[['mv','土多軟','sub'],['Δσ′','多壓多少','ink'],['H','層多厚','ink']])+T(W/2,100,'三個相乘 = 沉陷量 S',{b:1})+P.box(W/2-80,118,160,34,{f:'add',o:.2})+Ln(W/2-80,130,W/2+80,130,'sub',2.5,'5 4')+T(W/2+88,129,'S',{c:'sub',b:1,a:'start'})+T(W/2,146,'黏土',{b:1,z:12})}},
demo:{h:196,aria:'改變加載量和預壓密應力，看走哪一段曲線',ctl:[{id:'q',label:'加載 Δσ',unit:'kPa',min:10,max:300,step:10,v:100},{id:'sc',label:'預壓密應力 σ′c',unit:'kPa',min:80,max:240,step:10,v:120}],
 draw:(v,W)=>elog(W,{s0:80,sc:v.sc,s1:80+v.q,Cc:.4,Cr:.06,e0:1}),
 read:v=>{const d=de(80,v.sc,80+v.q,.4,.06);return `<span>沉陷量 = <b class="s">${num(d/2*4000,0)}</b> mm</span><span>Δe = <b class="a">${num(d,3)}</b></span><span>${80+v.q<=v.sc?'沒超過轉折點，沉得很少':v.sc===80?'正常壓密，全部走陡的段':'超過轉折點，切成兩段'}</span><span>黏土厚 4 m、e₀ = 1</span>`}},
think:[
 {q:'工地先堆土壓一陣子，再把土移走、蓋房子。為什麼沉陷會變少？',opts:['土粒被壓碎了','預壓密應力變大，蓋房子時走平緩段','地下水不見了'],a:1,why:'土「記得」受過的最大應力。之後在這個範圍內加載，只走 Cr。這叫預壓工法。'},
 {q:'兩個工地加同樣的 50 kPa。A 地原本 σ′₀ = 50，B 地原本 200，都是正常壓密、其他條件相同。哪個沉得多？',opts:['A','B','一樣'],a:0,why:'看的是「後 ÷ 前」的倍數。A 是 2 倍，B 只有 1.25 倍。'}],
guide:{prompt:'黏土層厚 <b>4 m</b>，e₀ = <b>0.9</b>，C<sub>c</sub> = <b>0.36</b>，C<sub>r</sub> = <b>0.06</b>。層中間 σ′₀ = <b>80 kPa</b>，預壓密應力 σ′<sub>c</sub> = <b>120 kPa</b>。大面積加載 <b>100 kPa</b>。',
 fig:{h:182,aria:'黏土層與加載',draw:W=>layer(W,'4 m','100 kPa','e₀ = 0.9')},doneFig:{h:196,aria:'完成的壓密曲線',draw:W=>elog(W,{s0:80,sc:120,s1:180,Cc:.36,Cr:.06,e0:.9})},
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const e=(cap,on)=>M.fig(188,cap,W=>{const w=Math.min(W-100,260),x=(W-w)/2+10,X=[.14,.42,.8].map(k=>x+w*k),Y=[44,58,126],b=152,C=i=>on===i?'sub':'mut';const d=(i,j,k,t)=>Ln(X[i],Y[i],x+w+4,Y[i],'sub',1.2,'4 4')+Ln(X[j],Y[j],x+w+4,Y[j],'sub',1.2,'4 4')+P.dim(x+w+4,Y[i],x+w+4,Y[j],t,{c:'sub'});return Ln(x,24,x,b,'ink',2)+Ln(x,b,x+w,b,'ink',2)+T(x,16,'孔隙比 e',{c:'mut',z:12})+T(x+w+4,b+34,'有效應力（log）',{c:'mut',z:12,a:'end'})+Ln(X[0],Y[0],X[1],Y[1],on===1||on===3?'sub':'mut',on===1||on===3?5:3)+Ln(X[1],Y[1],X[2],Y[2],on===2||on===3?'sub':'mut',on===2||on===3?5:3)+X.map((p,i)=>Ln(p,Y[i],p,b,i===2&&!on?'sub':'mut',1.2,'4 4')+P.dot(p,Y[i],5,i===2&&!on?'sub':'ink')+T(p,b+17,i===2&&!on?'?':[80,120,180][i],{b:1,z:12.5,c:i===2&&!on?'sub':'ink'})).join('')+(on===1?d(0,1,0,'①'):on===2?d(1,2,0,'②'):on===3?d(0,2,0,'合計'):'')});
  return [e('原來 80，再加上 100，會走到橫軸的*哪裡*？有沒有超過 120？',0),e('*第一段*：80 到 120，以前受過這種壓力，沉得少，用 C<sub>r</sub>。',1),e('*第二段*：120 到 180，第一次受這麼大的壓力，沉得多，用 C<sub>c</sub>。',2),e('*兩段加起來*，就是總沉陷量。',3)]})())(Beam,Pic,Mark),
 steps:[
  {ask:'加載後的有效應力是多少？',unit:'kPa',answer:180,d:0,hints:['80 再加 100。'],why:'180 kPa，超過 120，所以要切成兩段'},
  {ask:'第一段（80 → 120）沉多少？',unit:'mm',answer:22.2,d:1,hints:['這段用 Cr：0.06 × 4 ÷ 1.9 × log(120 ÷ 80)。','log 1.5 = 0.1761，算出來是公尺，再乘 1000。'],why:'0.0222 m = 22.2 mm'},
  {ask:'第二段（120 → 180）沉多少？',unit:'mm',answer:133.5,d:1,hints:['換成 Cc：0.36 × 4 ÷ 1.9 × log(180 ÷ 120)。'],why:'133.5 mm。同樣是 1.5 倍，沉陷卻是前一段的 6 倍'},
  {ask:'總沉陷量是多少？',unit:'mm',answer:155.7,d:1,hints:['兩段相加。'],why:'22.2 + 133.5 = 155.7 mm'}]},
practice:[
 {name:'正常壓密',make(r){const hs=r.int(2,5),g=r.step(17,18.5,.5),H=r.int(2,8),gs=r.step(17,19.5,.5),q=r.step(20,100,10),Cc=r.step(.2,.5,.02),e0=r.step(.8,1.3,.05),s0=g*hs+(gs-G)*H/2,S=Cc*H/(1+e0)*lg((s0+q)/s0)*1000;return{
  data:{hs,g,H,gs,q,Cc,e0},prompt:`正常壓密黏土，C<sub>c</sub> = <b>${num(Cc)}</b>、e₀ = <b>${num(e0)}</b>，地下水位在黏土層頂面。地表大面積加載 <b>${q} kPa</b>。求加載前黏土層<b>正中間</b>的有效應力，以及壓密沉陷量。`,fig:{h:226,aria:'砂土與黏土層',draw:W=>column(W,[{h:hs,name:'砂土',g},{h:H,name:'黏土',g:gs}],{dw:hs,q})},
  fields:[{label:'中間的 σ′₀',unit:'kPa',answer:s0,d:1,traps:[{v:g*hs+gs*H/2,say:'這是總應力，還要扣掉水壓。'},{v:g*hs+(gs-G)*H,say:'這是黏土層底部。要算正中間。'}]},{label:'沉陷量',unit:'mm',answer:S,d:0,traps:[{v:S*Math.LN10,say:'用到 ln 了。這裡要用 log₁₀。'},{v:Cc*H*lg((s0+q)/s0)*1000,say:'還要除以 1 + e₀。'}]}],
  solution:[`σ′₀ = ${num(g)} × ${hs} + (${num(gs)} − 9.81) × ${num(H/2)} = <b>${num(s0,1)} kPa</b>`,`加載後 = ${num(s0,1)} + ${q} = ${num(s0+q,1)} kPa`,`S = ${num(Cc)} × ${H} ÷ (1 + ${num(e0)}) × log(${num(s0+q,1)} ÷ ${num(s0,1)})`,`= ${num(S/1000,4)} m = <b>${num(S,0)} mm</b>`]}}},
 {name:'過壓密黏土',make(r){const H=r.int(3,8),e0=r.step(.7,1.2,.05),Cc=r.step(.25,.5,.05),Cr=r.step(.03,.07,.01),s0=r.step(50,120,10),sc=s0+r.step(20,80,10),q=r.step(20,180,10),s1=s0+q,d=de(s0,sc,s1,Cc,Cr),S=d*H/(1+e0)*1000,cross=s1>sc;return{
  data:{H,e0,Cc,Cr,s0,sc,q},prompt:`黏土層厚 <b>${H} m</b>，e₀ = <b>${num(e0)}</b>，C<sub>c</sub> = <b>${num(Cc)}</b>、C<sub>r</sub> = <b>${num(Cr)}</b>。層中間 σ′₀ = <b>${s0} kPa</b>、預壓密應力 <b>${sc} kPa</b>，加載 <b>${q} kPa</b>。求孔隙比減少量和沉陷量。`,fig:{h:182,aria:'黏土層與加載',draw:W=>layer(W,`${H} m`,`${q} kPa`,`e₀ = ${num(e0)}`)},
  fields:[{label:'Δe',unit:'',answer:d,d:4,traps:[{v:Cc*lg(s1/s0),say:'還沒到轉折點之前，要用 Cr。'},...(cross?[{v:Cr*lg(s1/s0),say:'加載後超過預壓密應力了，後半段要換成 Cc。'}]:[])]},{label:'沉陷量',unit:'mm',answer:S,d:0}],
  solution:[`加載後 ${s0} + ${q} = ${s1} kPa，${cross?`超過 ${sc}，切成兩段`:`沒有超過 ${sc}，只用 C<sub>r</sub>`}`,cross?`Δe = ${num(Cr)} × log(${sc} ÷ ${s0}) + ${num(Cc)} × log(${s1} ÷ ${sc}) = <b>${num(d,4)}</b>`:`Δe = ${num(Cr)} × log(${s1} ÷ ${s0}) = <b>${num(d,4)}</b>`,`S = ${H} × ${num(d,4)} ÷ (1 + ${num(e0)}) = <b>${num(S,0)} mm</b>`],solFig:{h:196,aria:'壓密曲線',draw:W=>elog(W,{s0,sc,s1,Cc,Cr,e0})}}}},
 {name:'由試驗求壓縮性',make(r){const s1=r.pick([50,100,80]),s2=s1*r.pick([2,3,4]),e1=r.step(.8,1.3,.05),e2=Math.round((e1-r.step(.2,.5,.01)*lg(s2/s1))*1000)/1000,H=r.int(2,8),d=e1-e2,Cc=d/lg(s2/s1),S=d/(1+e1)*H*1000,mv=d/(1+e1)/(s2-s1)*1e4;return{
  data:{s1,s2,e1,e2,H},prompt:`正常壓密黏土做壓密試驗：有效應力 <b>${s1} kPa</b> 時 e = <b>${num(e1)}</b>；<b>${s2} kPa</b> 時 e = <b>${num(e2,3)}</b>。現場同樣的土厚 <b>${H} m</b>，應力也從 ${s1} 增加到 ${s2}。求壓縮指數、沉陷量、這一段的 m<sub>v</sub>（單位 10⁻⁴ m²/kN）。`,
  fig:{h:176,aria:'試驗結果：兩個應力與對應的孔隙比',draw:W=>{const w=Math.min(W-130,240),x=(W-w)/2+22;return Ln(x,18,x,136,'ink',2)+Ln(x,136,x+w,136,'ink',2)+Ln(x+w*.2,44,x+w*.8,108,'sub',4)+P.dot(x+w*.2,44,6,'add')+P.dot(x+w*.8,108,6)+Ln(x,44,x+w*.2,44,'mut',1.2,'4 4')+Ln(x,108,x+w*.8,108,'mut',1.2,'4 4')+Ln(x+w*.2,44,x+w*.2,136,'mut',1.2,'4 4')+Ln(x+w*.8,108,x+w*.8,136,'mut',1.2,'4 4')+T(x-8,49,num(e1),{a:'end',b:1,c:'add'})+T(x-8,113,num(e2,3),{a:'end',b:1})+T(x+w*.2,154,`${s1}`,{b:1,c:'add'})+T(x+w*.8,154,`${s2} kPa`,{b:1})+T(x+w*.5,170,'有效應力（log）',{c:'mut',z:12})}},
  fields:[{label:'壓縮指數 C<sub>c</sub>',unit:'',answer:Cc,d:3,traps:[{v:d/Math.log(s2/s1),say:'要用 log₁₀，不是 ln。'}]},{label:'沉陷量',unit:'mm',answer:S,d:0,traps:[{v:d*H*1000,say:'還要除以 1 + e。'}]},{label:'m<sub>v</sub>',unit:'×10⁻⁴ m²/kN',answer:mv,d:2,traps:[{v:d/(s2-s1)*1e4,say:'這是 Δe ÷ Δσ′，還要除以 1 + e。'}]}],
  solution:[`Δe = ${num(e1)} − ${num(e2,3)} = ${num(d,3)}`,`C<sub>c</sub> = ${num(d,3)} ÷ log(${s2} ÷ ${s1}) = <b>${num(Cc,3)}</b>`,`S = ${H} × ${num(d,3)} ÷ (1 + ${num(e1)}) = <b>${num(S,0)} mm</b>`,`m<sub>v</sub> = (${num(d,3)} ÷ ${num(1+e1)}) ÷ (${s2} − ${s1}) = <b>${num(mv)} × 10⁻⁴ m²/kN</b>`]}}}
]});
}
