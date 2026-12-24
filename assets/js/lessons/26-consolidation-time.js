/* 第 26 課：壓密時間 */
{
const P=Pic,{num,T,Ln,arrow}=Beam,lg=Math.log10;
// 時間因數與壓密度的換算：用 114 年考題附的公式（U 用百分比）
const Tv=U=>U<=60?Math.PI/4*(U/100)**2:1.781-.933*lg(100-U),Uof=t=>t<=Tv(60)?Math.sqrt(4*t/Math.PI)*100:100-10**((1.781-t)/.933);
// 理論解（傅立葉級數），畫曲線用。Z＝離排水面的距離 ÷ 排水路徑
const left=(Z,t)=>{if(t<=0)return 1;let s=0;for(let m=0;m<40;m++){const M=Math.PI*(2*m+1)/2;s+=2/M*Math.sin(M*Z)*Math.exp(-M*M*t)}return Math.max(0,Math.min(1,s))};
const exact=t=>{if(t<=0)return 0;let s=0;for(let m=0;m<60;m++){const M=Math.PI*(2*m+1)/2;s+=2/M/M*Math.exp(-M*M*t)}return 1-s};
/*
 * 黏土層與排水方向。two＝上下都能排水；x,w＝位置；Hs＝層厚文字；dr＝排水路徑文字
 */
const clay=(x,w,two,o={})=>{const y=o.y??44,h=o.h??92,c=x+w/2;return P.box(x,y-26,w,26,{f:'sub',o:.16})+T(c,y-8,o.up??'砂土',{b:1,z:12})+P.box(x,y,w,h,{f:'add',o:.2})+P.box(x,y+h,w,26,{f:two?'sub':'ink',o:two?.16:.3})+T(c,y+h+18,two?'砂土':'岩盤',{b:1,z:12})
 +[.2,.8].map(s=>two?arrow(x+w*s,y+h/2-6,x+w*s,y+7,'add',3)+arrow(x+w*s,y+h/2+6,x+w*s,y+h-7,'add',3):arrow(x+w*s,y+h-6,x+w*s,y+7,'add',3)).join('')+T(c,y+h/2+5,o.mid??'黏土',{b:1,z:13})+(o.Hs?P.dim(x-11,y,x-11,y+h,o.Hs,{off:-1}):'')+(o.dr?P.dim(x+w+11,y,x+w+11,two?y+h/2:y+h,o.dr,{c:'sub'}):'')};
const fig=(two,Hs,mid)=>({h:176,aria:two?'黏土層，上下都是砂土':'黏土層，上面是砂土、下面是岩盤',draw:W=>clay(W/2-70,150,two,{Hs,mid})});
const Uplot=(W,pts)=>{const w=Math.min(W-90,300),x=(W-w)/2+16,y=24,H=122,X=t=>x+w*t/1.2;return Ln(x,y-6,x,y+H,'ink',2)+Ln(x,y+H,x+w,y+H,'ink',2)+P.curve(p=>y+H*exact(((p-x)/w)**2*1.2),x,x+w,'add',4).replace(/M[^"]*/,()=>{let d='';for(let i=0;i<=60;i++){const t=1.2*(i/60)**2;d+=(i?'L':'M')+X(t).toFixed(1)+' '+(y+H*exact(t)).toFixed(1)}return d})
 +pts.map(([u,s])=>{const t=Tv(u);return Ln(x,y+H*u/100,X(t),y+H*u/100,'sub',1.3,'4 4')+Ln(X(t),y+H*u/100,X(t),y+H,'sub',1.3,'4 4')+P.dot(X(t),y+H*u/100,5.5,'sub')+T(x-7,y+H*u/100+4,`${u}%`,{a:'end',c:'sub',b:1,z:12})+T(X(t),y+H+17,s,{c:'sub',b:1,z:12})}).join('')+T(x-7,y+4,'0%',{a:'end',c:'mut',z:12})+T(x+w/2+20,y+H+35,'時間因數 Tv',{b:1,z:12})+T(x+6,y-10,'壓密度 U（往下是沉得多）',{a:'start',c:'mut',z:12})};
Lessons.add({
id:'26-consolidation-time',no:26,unit:'土壤力學',title:'壓密時間',goal:'算出沉到一半、沉到 90% 各要幾年，看懂 114 年大地工程第四題。',mins:65,
see:`
<h3>先看水要走多遠：排水路徑</h3>
[[drain]]
<p>水只能往透水的地層跑。<b class="s">排水路徑 H<sub>dr</sub></b> 是最倒楣的那滴水要走的距離：</p>
<dl class="parts">
<dt>單面排水</dt><dd>只有一邊透水，H<sub>dr</sub> = 整層厚</dd>
<dt>雙面排水</dt><dd>上下都透水，H<sub>dr</sub> = <b class="s">一半</b></dd></dl>
<h3>沉了幾成，和時間因數一對一</h3>
[[ut]]
<p><b>壓密度 U</b> 是「現在沉的 ÷ 最後會沉的」。不管什麼土，U 都對應一個固定的<b>時間因數 T<sub>v</sub></b>：</p>
<div class="f">U ≤ 60%：T<sub>v</sub> = (π ÷ 4) × (U ÷ 100)²<br>U ＞ 60%：T<sub>v</sub> = 1.781 − 0.933 log(100 − U)</div>
<p>最常用的兩個先背起來：U = 50% → <b class="s">0.197</b>，U = 90% → <b class="s">0.848</b>。</p>
<h3>厚度加倍，時間變四倍</h3>
[[square]]
<div class="f">t = T<sub>v</sub> × <b class="s">H<sub>dr</sub>²</b> ÷ <b class="a">c<sub>v</sub></b></div>
<p>距離有<b>平方</b>。所以工地會打排水帶，縮短水要走的距離，好幾年的沉陷幾個月就完成。</p>
<h3>c<sub>v</sub>：壓密跑得多快</h3>
[[cv]]
<div class="f">c<sub>v</sub> = k ÷ (m<sub>v</sub> × γ<sub>w</sub>)</div>
<p>k 大，水好走，就快。m<sub>v</sub> 大，要擠出來的水多，就慢。</p>
<h3>水擠完了還會慢慢沉：二次壓縮</h3>
[[second]]
<p>主壓密完成後，土粒自己還會慢慢重新排列。每過 10 倍時間，沉的量都一樣：</p>
<div class="f">S<sub>s</sub> = C<sub>α</sub> ÷ (1 + e<sub>p</sub>) × H × log(t₂ ÷ t₁)</div>
<p>t₁ 是主壓密完成的時間，t₂ 是要算的時間，都<b>從加載那天</b>開始算。H 用<b>整層厚</b>，不是排水路徑。</p>
<div class="exam"><b>考試怎麼問：</b>114 年大地工程第四題：2 年沉到 50%，反推 c<sub>v</sub> 和 m<sub>v</sub>，再算沉陷量和二次壓縮。下一頁「跟著做」就是這一題。</div>`,
pics:{
 drain:{h:200,cap:'左：下面是不透水的岩盤，水只能往上走完整層。右：上下都是砂，各走一半就好。',draw:W=>P.cols(W,2,440).map((c,i)=>clay(c.c-60,80,i,{dr:i?'H/2':'H'})+T(c.c-20,188,i?'雙面排水':'單面排水',{b:1})).join('')},
 ut:{h:190,cap:'一開始沉得快，後來越來越慢。從 50% 走到 90%，要花 4 倍多的時間。',draw:W=>Uplot(W,[[50,'0.197'],[90,'0.848']])},
 square:{h:190,cap:'同樣的黏土，厚度 2 倍，沉到同樣的比例要 4 倍時間。',draw:W=>P.cols(W,2,400).map((c,i)=>{const h=i?100:50,y=134-h;return P.box(c.c-34,y,68,h,{f:'add',o:.2})+arrow(c.c,y+h-5,c.c,y+6,'add',3)+P.dim(c.c+46,y,c.c+46,y+h,i?'2H':'H')+Ln(c.c-44,134,c.c+44,134,'ink',4)+T(c.c,158,i?'4 年':'1 年',{b:1,c:'sub',z:18})+T(c.c,178,'沉到 50%',{c:'mut',z:12})}).join('')},
 cv:{h:176,cap:'左：通道寬，水走得快。右：每層要擠出來的水多，走得慢。',draw:W=>P.cols(W,2,430).map((c,i)=>{const x=c.c-56,y=30;return P.box(x,y,112,80,{f:i?'add':'sub',o:i?.38:.14})+(i?[0,1,2,3,4,5].map(k=>P.path(`M${x+20+(k%3)*36} ${y+16+(k>2?36:0)}q-10 14 0 20q10 -6 0 -20z`,{f:'add',s:'add',w:1.5,o:.6})).join(''):arrow(c.c-24,y+72,c.c-24,y+10,'add',7)+arrow(c.c+24,y+72,c.c+24,y+10,'add',7))+T(c.c,134,i?'mv 大':'k 大',{b:1,z:15})+T(c.c,156,i?'水多，慢':'好走，快',{c:'mut',z:12})}).join('')},
 second:{h:196,cap:'藍色是把水擠出去的主壓密，橘色是之後的二次壓縮。時間取 log，橘色就是直線。',draw:W=>{const w=Math.min(W-70,320),x=(W-w)/2+6,y=30,m=x+w*.58;return Ln(x,y-6,x,166,'ink',2)+Ln(x,y-6,x+w,y-6,'ink',2)+P.path(`M${x} ${y+4}C${x+w*.28} ${y+8} ${x+w*.34} ${y+96} ${m} ${y+100}`,{s:'add',w:4})+Ln(m,y+100,x+w,y+124,'sub',4)+Ln(m,y-6,m,y+100,'mut',1.3,'4 4')+P.dot(m,y+100,5)+T(m,y-13,'t₁ 主壓密完成',{b:1,z:12})+T(x+w*.2,y+100,'主壓密',{c:'add',b:1})+T(x+w-4,y+94,'二次壓縮',{c:'sub',b:1,a:'end'})+T(x+w,186,'時間（log）→',{c:'mut',z:12,a:'end'})+T(x+8,182,'沉陷 ↓',{c:'mut',z:12,a:'start'})}}},
demo:{h:196,aria:'時間過去，黏土層裡的水壓慢慢消散',ctl:[{id:'t',label:'經過時間',unit:'年',min:0,max:20,step:.5,v:2},{id:'n',label:'排水面數（1 單面、2 雙面）',unit:'',min:1,max:2,step:1,v:1}],
 draw:(v,W)=>{const two=v.n===2,Hd=6/v.n,t=3.534*v.t/Hd/Hd,x=W/2+34,w=Math.min(110,W/2-46),y=44,h=100;let d=`M${x} ${y}`;for(let i=0;i<=50;i++)d+=`L${(x+w*left(6*i/50/Hd,t)).toFixed(1)} ${y+h*i/50}`;return clay(W/2-92,96,two,{h,Hs:'6 m'})+P.box(x,y,w,h,{f:'pale',s:'line',w:1.5})+P.path(d+`L${x} ${y+h}Z`,{f:'add',o:.35,s:'add',w:2.5})+T(x+w/2,y-12,'還沒散掉的水壓',{c:'add',b:1,z:12})+T(x+w/2,y+h+20,'白色 = 已轉給土粒',{c:'mut',z:12})},
 read:v=>{const t=3.534*v.t/(6/v.n)**2;return `<span>壓密度 U = <b class="s">${num(exact(t)*100,0)}</b> %</span><span>時間因數 = <b class="a">${num(t,2)}</b></span><span>${v.n===2?'兩邊排水，快 4 倍':'只能往上排水'}</span><span>cv = 3.53 m²/年</span>`}},
think:[
 {q:'10 m 厚的黏土，上下都是砂。排水路徑是多少？',opts:['10 m','5 m','2.5 m'],a:1,why:'正中間那滴水往上或往下都是 5 m。'},
 {q:'黏土最後會沉 40 cm，現在 U = 50%，已經沉多少？',opts:['20 cm','40 cm','還要知道厚度'],a:0,why:'U 就是「現在 ÷ 最後」。0.5 × 40 = 20 cm。'}],
guide:{prompt:'<b>114 年大地工程第四題。</b>黏土層厚 <b>6 m</b>，上方砂土、下方岩盤，受廣大面積荷重 <b>5 tf/m²</b>。<b>2 年</b>後 U = <b>50%</b>，k = <b>0.02 m/年</b>。U = 90% 時算主壓密完成，此時 e = <b>0.75</b>，C<sub>α</sub> = <b>0.03</b>。水的單位重 1 tf/m³。',
 fig:fig(false,'6 m'),doneFig:{h:190,aria:'兩個時間點在壓密曲線上的位置',draw:W=>Uplot(W,[[50,'2 年'],[90,'8.6 年']])},
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  // 沉陷隨時間：主壓密之後還有一段很慢的二次壓縮
  const tm=(cap,on)=>M.fig(172,cap,W=>{const w=Math.min(W-100,250),x=(W-w)/2-4,y=24,X=t=>x+w*t,f=t=>t<.6?92*Math.pow(1-Math.pow(1-t/.6,2.2),.7):92+38*(t-.6),q=(a,b)=>'M'+Array.from({length:31},(_,i)=>{const t=a+(b-a)*i/30;return X(t).toFixed(1)+' '+(y+f(t)).toFixed(1)}).join('L');return Ln(x,y,x+w,y,'ink',2)+Ln(x,y,x,y+122,'ink',2)+T(x+w,y-8,'時間',{c:'mut',z:12,a:'end'})+T(x+6,y+134,'往下＝沉陷',{c:'mut',z:12,a:'start'})+P.path(q(0,.6),{s:'add',w:3.5})+P.path(q(.6,1),{s:on===2?'sub':'mut',w:on===2?5:3})
    +(on===0?Ln(X(0),y+92,X(1),y+92,'sub',1.5,'5 4')+P.dim(X(1)+4,y,X(1)+4,y+92,'100%',{c:'sub'}):on===1?Ln(X(0),y+46,X(1),y+46,'sub',1.5,'5 4')+P.dot(X(.115),y+46,6,'sub')+P.dim(X(1)+4,y,X(1)+4,y+46,'50%',{c:'sub'}):Ln(X(.6),y+92,X(1)+4,y+92,'sub',1.2,'4 4')+P.dim(X(1)+4,y+92,X(1)+4,y+f(1),'?',{c:'sub'})+T(X(.6),y+82,'主壓密完成',{c:'add',b:1,z:12}))});
  return [M.fig(172,'水要走*多遠*才出得去？下面是岩盤，只能往上走。',W=>clay(W/2-66,132,false,{dr:'?'})),
   M.fig(190,'c<sub>v</sub> 代表水排得多快。用「2 年沉了 50%」*這個點*反推回來。',W=>Uplot(W,[[50,'2 年']])),
   M.flow('m<sub>v</sub> 代表土有多好壓縮。排得慢，可能是不透水，也可能是*太好壓縮*。',[['k','水好不好流','add'],['÷ '+P.sb('c','v'),'排得多快','add'],[P.sb('m','v')+' ?','多好壓縮','sub']]),
   tm('時間夠久、水全部排完，*總共會沉多少*？',0),tm('2 年的時候，只走到總沉陷量的*一半*。',1),
   M.fig(190,'換成在曲線上找 *90% 這個點*，對下來是第幾年？',W=>Uplot(W,[[90,'? 年']])),
   tm('水排完以後，土粒還會慢慢重新排列，*繼續沉一點*。',2)]})())(Beam,Pic,Mark),
 steps:[
  {ask:'排水路徑是多少？',unit:'m',answer:6,d:0,hints:['岩盤不透水，水只能往上走。'],why:'單面排水，走完整層 6 m',traps:[{v:3,say:'下面是岩盤，不是雙面排水。'}]},
  {ask:'c<sub>v</sub> 是多少？',unit:'m²/年',answer:3.53,d:2,hints:['先算 Tv = (π ÷ 4) × 0.5² = 0.196。','cv = 0.196 × 6² ÷ 2。'],why:'0.1963 × 36 ÷ 2 = 3.53 m²/年'},
  {ask:'體積壓縮係數 m<sub>v</sub> 是多少？',unit:'×10⁻³ m²/tf',answer:5.66,d:2,hints:['cv = k ÷ (mv × γw)，移項得 mv = k ÷ (cv × γw)。','0.02 ÷ (3.53 × 1) = 0.00566。'],why:'0.00566 m²/tf = 5.66 × 10⁻³ m²/tf'},
  {ask:'最後的主壓密沉陷量（U = 100%）是多少？',unit:'cm',answer:17,d:1,hints:['S = mv × Δσ × H = 0.00566 × 5 × 6。'],why:'0.170 m = 17.0 cm'},
  {ask:'2 年後沉了多少？',unit:'cm',answer:8.5,d:1,hints:['U = 50%。'],why:'0.5 × 17.0 = 8.5 cm'},
  {ask:'U = 90% 要幾年？',unit:'年',answer:8.64,d:2,hints:['Tv = 1.781 − 0.933 × log(10) = 0.848。','t = 0.848 × 6² ÷ 3.53。'],why:'8.64 年'},
  {ask:'主壓密完成後再過 15 年，二次壓縮沉多少？',unit:'cm',answer:4.5,d:1,hints:['t₁ = 8.64，t₂ = 8.64 + 15 = 23.64。','0.03 ÷ 1.75 × 6 × log(23.64 ÷ 8.64)，算出來是公尺。'],why:'4.5 cm。總沉陷要加上主壓密：題目說 90% 就算完成，取 0.9 × 17.0 = 15.3，合計約 19.8 cm。若主壓密取 100% 的 17.0，合計約 21.5 cm。作答時寫清楚你的假設'}]},
practice:[
 {name:'要等幾年',make(r){const two=r.pick([true,false]),H=r.int(3,12),cv=r.step(1,6,.5),U=r.pick([30,40,50,60,70,80,90]),h=two?H/2:H,tv=Tv(U),t=tv*h*h/cv;return{
  data:{two,H,cv,U},prompt:`黏土層厚 <b>${H} m</b>，上方砂土、下方${two?'也是<b>砂土</b>':'<b>岩盤</b>'}，c<sub>v</sub> = <b>${num(cv)} m²/年</b>。求壓密度達到 <b>${U}%</b> 要多久。`,fig:fig(two,`${H} m`),
  fields:[{label:'排水路徑',unit:'m',answer:h,d:1,traps:[{v:two?H:H/2,say:two?'上下都能排水，只要走一半。':'岩盤不透水，要走完整層。'}]},{label:'時間因數 T<sub>v</sub>',unit:'',answer:tv,d:3},{label:'時間',unit:'年',answer:t,d:2,traps:[{v:tv*h/cv,say:'排水路徑要平方。'},{v:tv*(two?H*H:H*H/4)/cv,say:'排水路徑看錯了，先判斷單面還是雙面排水。'}]}],
  solution:[`${two?'雙面':'單面'}排水，H<sub>dr</sub> = <b>${num(h)} m</b>`,U<=60?`T<sub>v</sub> = (π ÷ 4) × ${U/100}² = <b>${num(tv,3)}</b>`:`T<sub>v</sub> = 1.781 − 0.933 × log(${100-U}) = <b>${num(tv,3)}</b>`,`t = ${num(tv,3)} × ${num(h)}² ÷ ${num(cv)} = <b>${num(t)} 年</b>`]}}},
 {name:'現在沉了多少',make(r){const two=r.pick([true,false]),H=r.step(4,12,2),h=two?H/2:H,cv=r.step(1,5,.5),t=Math.max(.5,Math.round(r.step(.06,1,.02)*h*h/cv*2)/2),S=r.step(100,600,20),tv=cv*t/h/h,U=Uof(tv);return{
  data:{two,H,cv,t,S},prompt:`黏土層厚 <b>${H} m</b>，${two?'上下都是<b>砂土</b>':'上方砂土、下方<b>岩盤</b>'}，c<sub>v</sub> = <b>${num(cv)} m²/年</b>。最終主壓密沉陷量是 <b>${S} mm</b>。求加載 <b>${num(t)} 年</b>後的壓密度和沉陷量。（T<sub>v</sub> 不超過 0.283 用第一條公式）`,fig:fig(two,`${H} m`),
  fields:[{label:'時間因數 T<sub>v</sub>',unit:'',answer:tv,d:3,traps:[{v:cv*t/(two?H*H:H*H/4),say:'排水路徑看錯了，先判斷單面還是雙面排水。'}]},{label:'壓密度 U',unit:'%',answer:U,d:1},{label:'沉陷量',unit:'mm',answer:U/100*S,d:0}],
  solution:[`H<sub>dr</sub> = ${num(h)} m，T<sub>v</sub> = ${num(cv)} × ${num(t)} ÷ ${num(h)}² = <b>${num(tv,3)}</b>`,U<=60?`U = √(4 × ${num(tv,3)} ÷ π) = <b>${num(U,1)}%</b>`:`log(100 − U) = (1.781 − ${num(tv,3)}) ÷ 0.933，100 − U = ${num(100-U,1)}，U = <b>${num(U,1)}%</b>`,`沉陷 = ${num(U/100,3)} × ${S} = <b>${num(U/100*S,0)} mm</b>`]}}},
 {name:'試體換算現場',make(r){const hl=r.pick([2,2.5]),tm=r.step(4,20,1),H=r.int(2,10),two=r.pick([true,false]),h=two?H/2:H,a=hl/2,d=tm*(h*100/a)**2/1440;return{
  data:{hl,tm,H,two},prompt:`試體厚 <b>${num(hl)} cm</b>，上下都放透水石，<b>${tm} 分鐘</b>達到 50% 壓密。現場同樣的黏土厚 <b>${H} m</b>，${two?'上下都是<b>砂土</b>':'上方砂土、下方<b>岩盤</b>'}。求現場達到 50% 要幾天。`,
  fig:{h:190,aria:'試體和現場黏土層',draw:W=>P.cols(W,2,430).map((c,i)=>i?clay(c.c-46,84,two,{h:84,Hs:`${H} m`})+T(c.c-4,180,'現場',{b:1}):P.box(c.c-38,72,76,8,{f:'sub',o:.4})+P.box(c.c-38,80,76,26,{f:'add',o:.2})+P.box(c.c-38,106,76,8,{f:'sub',o:.4})+T(c.c,98,'試體',{b:1,z:12})+T(c.c,132,`厚 ${num(hl)} cm`,{c:'mut',z:12})+T(c.c,62,'透水石',{c:'sub',z:12,b:1})+T(c.c,180,'實驗室',{b:1})).join('')},
  fields:[{label:'試體排水路徑',unit:'cm',answer:a,d:2,traps:[{v:hl,say:'上下都有透水石，是雙面排水，只走一半。'}]},{label:'現場排水路徑',unit:'m',answer:h,d:1,traps:[{v:two?H:H/2,say:two?'現場上下都透水，只走一半。':'岩盤不透水，要走完整層。'}]},{label:'現場時間',unit:'天',answer:d,d:0,traps:[{v:tm*h*100/a/1440,say:'距離的倍數要平方。'}]}],
  solution:[`試體雙面排水：${num(hl)} ÷ 2 = <b>${num(a)} cm</b>`,`現場${two?'雙面':'單面'}排水：<b>${num(h)} m</b> = ${num(h*100)} cm`,`U 相同，T<sub>v</sub> 就相同，時間和距離的平方成正比`,`t = ${tm} × (${num(h*100)} ÷ ${num(a)})² = ${num(d*1440,0)} 分 = <b>${num(d,0)} 天</b>`]}}}
]});
}
