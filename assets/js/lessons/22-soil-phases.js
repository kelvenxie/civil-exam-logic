/* 第 22 課：土的三相 */
{
const P=Pic,{num,T,Ln,arrow}=Beam,G=Soil.GW;
/*
 * 三相圖：土粒體積當成 1，孔隙體積是 e，其中 S 裝水。
 * o＝{left:[氣,水,土] 左側文字, right:同左 右側文字, on:要強調的部分, k:每單位體積的像素}
 */
const phase=(x,base,w,e,S,o={})=>{const k=o.k??58,hs=k,hw=e*S*k,ha=e*(1-S)*k,ys=[base-hs-hw-ha,base-hs-hw,base-hs],hh=[ha,hw,hs],F=['bg','add','sub'],on=o.on??[0,1,2];
 return [0,1,2].map(i=>hh[i]<.5?'':P.box(x,ys[i],w,hh[i],{f:F[i],o:on.includes(i)?[1,.32,.3][i]:.05,s:on.includes(i)?'ink':'line',w:1.8})+(hh[i]>=19&&!o.bare?T(x+w/2,ys[i]+hh[i]/2+5,['空氣','水','土粒'][i],{b:1,z:13,c:on.includes(i)?'ink':'mut'}):'')
  +(o.left?.[i]&&hh[i]>=12?T(x-9,ys[i]+hh[i]/2+5,o.left[i],{a:'end',b:1,c:['mut','add','sub'][i]}):'')+(o.right?.[i]&&hh[i]>=12?T(x+w+9,ys[i]+hh[i]/2+5,o.right[i],{a:'start',b:1,c:['mut','add','sub'][i]}):'')).join('')};
const sb=P.sb;
// 題目用的三相圖：左邊標體積、右邊標重量
const fig=(e,S,left,right,aria,cap=['體積','重量'])=>({h:206,aria,draw:W=>{const k=Math.min(74,150/(1+e));return phase(W/2-50,186,100,e,S,{left,right,k})+T(W/2-96,16,cap[0],{c:'mut',z:12})+T(W/2+96,16,cap[1],{c:'mut',z:12})}});
Lessons.add({
id:'22-soil-phases',no:22,unit:'土壤力學',title:'土的三相',goal:'把一塊土拆成土粒、水、空氣，算出孔隙比、含水量和各種單位重。',mins:60,
see:`
<h3>一塊土＝土粒＋水＋空氣</h3>
[[phase]]
<p>想像把一塊土壓扁分類：土粒沉到最下面，水在中間，空氣在最上面。土粒以外的空間都叫<b>孔隙</b>，裡面裝水或空氣。左邊寫<b>體積 V</b>，右邊寫<b>重量 W</b>，空氣的重量是 0。</p>
<h3>三個體積的比例：e、n、S</h3>
[[ratio]]
<dl class="parts">
<dt>孔隙比 e</dt><dd>孔隙 ÷ <b class="s">土粒</b>，可以大於 1</dd>
<dt>孔隙率 n</dt><dd>孔隙 ÷ <b>全部</b>，一定小於 1。n = e ÷ (1 + e)</dd>
<dt>飽和度 S</dt><dd><b class="a">水</b> ÷ 孔隙，從 0 到 100%</dd></dl>
<h3>兩個重量的比例：w、G<sub>s</sub></h3>
[[weight]]
<dl class="parts">
<dt>含水量 w</dt><dd>水重 ÷ <b>土粒重</b>（不是除以總重）</dd>
<dt>比重 G<sub>s</sub></dt><dd>土粒比同體積的水重幾倍，通常 2.6～2.8</dd></dl>
<h3>最好用的一招：令土粒體積 = 1</h3>
[[one]]
<p>題目沒給體積時，就假設土粒體積是 1，其他全部寫得出來。兩種方法算水重要相等，所以：</p>
<div class="f">S × e = w × G<sub>s</sub></div>
<p>γ<sub>w</sub> 是水的單位重，9.81 kN/m³（用公噸算是 1 tf/m³）。</p>
<h3>四種單位重</h3>
[[gammas]]
<div class="f">γ = (G<sub>s</sub> + S e) γ<sub>w</sub> ÷ (1 + e)</div>
<p>這條用一次就夠：S = 0 是乾的，S = 1 是飽和的。<b>浸水單位重</b> γ′ = γ<sub>sat</sub> − γ<sub>w</sub>，泡在水裡被浮力抵掉一部分。</p>
<div class="exam"><b>最常錯：</b>含水量除以的是<b>土粒重</b>，不是總重。所以很軟的黏土，含水量可以超過 100%。</div>`,
pics:{
 phase:{h:214,cap:'左邊標體積，右邊標重量。水和空氣合起來就是孔隙 V<sub>v</sub>。',draw:W=>{const x=W/2-44,b=196;return phase(x,b,88,.9,.55,{k:88,right:['0',sb('W','w'),sb('W','s')]})+P.path(`M${x-10} ${b-88-79}h-8v77h8`,{s:'add',w:2})+P.path(`M${x-10} ${b-86}h-8v84h8`,{s:'sub',w:2})+T(x-24,b-123,`孔隙 ${sb('V','v')}`,{c:'add',b:1,a:'end'})+T(x-24,b-40,`土粒 ${sb('V','s')}`,{c:'sub',b:1,a:'end'})+T(x-44,18,'體積',{c:'mut',z:12})+T(x+110,18,'重量',{c:'mut',z:12})}},
 ratio:{h:216,cap:'有顏色的兩塊相除。e 除以土粒、n 除以全部、S 除以孔隙。',draw:W=>P.cols(W,3).map((c,i)=>{const w=42,x=c.c-w/2,b=140,k=62,e=.85,S=.55,p=e*k;return phase(x,b,w,e,S,{k,bare:1,on:[]})
   +(i===0?P.box(x,b-k-p,w,p,{f:'add',o:.45})+P.box(x,b-k,w,k,{f:'sub',o:.4}):i===1?P.box(x,b-k,w,k,{f:'pale'})+P.box(x,b-k-p,w,p,{f:'add',o:.45})+P.path(`M${x+w+5} ${b-k-p}h6v${k+p}h-6`,{w:2}):P.box(x,b-k-p,w,p,{f:'pale'})+P.box(x,b-k-p*S,w,p*S,{f:'add',o:.5})+P.path(`M${x+w+5} ${b-k-p}h6v${p}h-6`,{w:2}))
   +T(c.c,164,['孔隙比 e','孔隙率 n','飽和度 S'][i],{b:1})+T(c.c,184,['孔隙','孔隙','水'][i],{c:'add',b:1,z:12})+Ln(c.c-24,189,c.c+24,189,'ink',1.5)+T(c.c,204,['土粒','全部','孔隙'][i],{c:i?'ink':'sub',b:1,z:12})}).join('')},
 weight:{h:172,cap:'左：含水量是水重除以土粒重。右：同樣大小的一杯，土粒比水重約 2.7 倍。',draw:W=>P.cols(W,2,430).map((c,i)=>{const x=c.c,y=112;return i?P.box(x-52,y-40,40,40,{f:'add',o:.3})+P.box(x+12,y-40,40,40,{f:'sub',o:.35})+T(x-32,y-50,'1',{c:'add',b:1,z:16})+T(x+32,y-50,'2.7',{c:'sub',b:1,z:16})+T(x-32,y+18,'水',{c:'add',b:1,z:12})+T(x+32,y+18,'土粒',{c:'sub',b:1,z:12})+T(x,158,`比重 ${sb('G','s')}`,{b:1})
   :P.box(x-26,y-86,52,22,{f:'add',o:.35})+P.box(x-26,y-58,52,58,{f:'sub',o:.35})+T(x+34,y-70,'水重',{c:'add',b:1,z:12,a:'start'})+T(x+34,y-26,'土粒重',{c:'sub',b:1,z:12,a:'start'})+Ln(x-38,y-61,x+38,y-61,'ink',2.5)+T(x-38,y-66,'÷',{b:1,z:18})+T(x,y+18,'乾土當分母',{c:'mut',z:12})+T(x,158,'含水量 w',{b:1})}).join('')},
 one:{h:226,cap:'土粒體積設成 1，孔隙就是 e，水就是 Se。右邊的重量 = 體積 × 比重 × 水的單位重。',draw:W=>phase(W/2-46,208,92,.95,.6,{k:90,left:['','S e','1'],right:['0',`S e ${sb('γ','w')}`,`${sb('G','s')} ${sb('γ','w')}`]})+T(W/2-92,18,'體積',{c:'mut',z:12})+T(W/2+96,18,'重量',{c:'mut',z:12})+P.dim(W/2-96,208-90*1.95,W/2-96,208-90,'e',{off:-1})},
 gammas:{h:194,cap:'同一塊土，孔隙裡裝的東西不同，重量就不同。右邊泡在水裡，被浮力往上托，感覺最輕。',draw:W=>P.cols(W,4,470).map((c,i)=>{const w=Math.min(48,c.w-20),x=c.c-w/2,b=116;return (i===3?P.box(c.c-c.w/2+4,30,c.w-8,96,{f:'add',o:.14,s:'add',w:1.5}):'')+phase(x,b,w,.8,[0,.5,1,1][i],{k:40,bare:1})+(i===3?arrow(c.c,b+34,c.c,b+4,'add',3.5):'')+T(c.c,i===3?169:142,[sb('γ','d'),'γ',sb('γ','sat'),'γ′'][i],{b:1,z:15,c:i===3?'add':'ink'})+T(c.c,i===3?188:162,['乾','濕','飽和','浸水'][i],{b:1,z:12})}).join('')}},
demo:{h:226,aria:'改變孔隙比和飽和度，看三相圖和單位重',ctl:[{id:'e',label:'孔隙比 e',unit:'',min:.4,max:1.4,step:.05,v:.8},{id:'S',label:'飽和度 S',unit:'%',min:0,max:100,step:5,v:50}],
 draw:(v,W)=>phase(W/2-50,210,100,v.e,v.S/100,{k:78,left:['',num(v.e*v.S/100),'1'],right:['0',num(v.e*v.S/100*G,1),num(2.7*G,1)]})+T(W/2-92,16,'體積',{c:'mut',z:12})+T(W/2+92,16,'重量 kN',{c:'mut',z:12}),
 read:v=>{const S=v.S/100,g=x=>(2.7+x*v.e)*G/(1+v.e);return `<span>單位重 γ = <b class="s">${num(g(S),1)}</b> kN/m³</span><span>含水量 w = <b class="a">${num(S*v.e/2.7*100,1)}</b> %</span><span>乾 ${num(g(0),1)}、飽和 ${num(g(1),1)}</span><span>比重固定 2.70</span>`}},
think:[
 {q:'土被壓密實，孔隙比 e 變小，乾單位重會怎樣？',opts:['變大','變小','不變'],a:0,why:'同樣的土粒擠進比較小的體積，每立方公尺就比較重。夯實就是在做這件事。'},
 {q:'乾土加水，土粒沒有移動。哪一個數值<b>不會</b>變？',opts:['含水量','孔隙比','飽和度'],a:1,why:'水只是把孔隙裡的空氣換掉，孔隙大小沒有變。'}],
guide:{prompt:'一塊土的孔隙比 <b>e = 0.8</b>、飽和度 <b>S = 50%</b>、比重 <b>G<sub>s</sub> = 2.70</b>。令土粒體積 = 1 m³，水的單位重 9.81 kN/m³。',
 fig:fig(.8,.5,['','?','1'],['0','?','?'],'三相圖，孔隙比 0.8、飽和度 50%'),doneFig:fig(.8,.5,['0.4','0.4','1'],['0','3.92','26.49'],'填好體積與重量的三相圖',['體積 m³','重量 kN']),
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  const p=(cap,o,over=()=>'',S=.5)=>M.fig(158,cap,W=>phase(W/2-46,148,92,.8,S,{k:74,...o})+over(W/2-46,W)),frame=(x,y,h)=>P.box(x-3,y,98,h,{f:'none',s:'sub',w:4});
  // 由下往上：土粒高 74、水 29.6、空氣 29.6
  return [p('孔隙＝空氣＋水。*粗框*是水占的體積。',{left:['','','1']},x=>frame(x,44.4,29.6)+T(x+104,64,'水 ?',{c:'sub',b:1,a:'start'})),
   p('含水量比的是重量：~水重~ ÷ *土粒重*，跟空氣無關。',{right:['','水重','土粒重']}),
   p('單位重＝*全部的重量* ÷ ~全部的體積~，空氣也占體積。',{},x=>frame(x,14.8,133.2)+P.dim(x-14,14.8,x-14,148,'體積 1.8',{c:'add',off:-1})+T(x+104,84,'總重 ÷',{c:'sub',b:1,a:'start'})+T(x+104,102,'總體積',{c:'sub',b:1,a:'start'})),
   p('泡水之後，孔隙*全部裝滿水*，沒有空氣了。',{},x=>frame(x,14.8,59.2)+T(x+104,48,'全是水',{c:'sub',b:1,a:'start'}),1),
   M.fig(140,'土泡在水裡，~水的浮力~會托住一部分重量，*剩下的*才是浸水單位重。',W=>{const x=W/2;return P.box(x-100,26,200,104,{f:'add',o:.16,s:'none'})+Ln(x-100,26,x+100,26,'add',2)+P.box(x-28,50,56,46,{f:'sub',o:.35,s:'ink'})+T(x,78,'土',{b:1})+arrow(x-44,48,x-44,98,'ink',4)+T(x-52,78,'19.1',{b:1,a:'end'})+arrow(x+44,98,x+44,60,'add',4)+T(x+52,78,'9.81',{c:'add',b:1,a:'start'})+T(x,118,'剩下 ?',{c:'sub',b:1})})]})())(Beam,Pic,Mark),
 steps:[
  {ask:'水的體積是多少？',unit:'m³',answer:.4,d:2,hints:['孔隙是 e = 0.8，水占其中的一半。'],why:'0.5 × 0.8 = 0.4 m³'},
  {ask:'含水量 w 是多少？',unit:'%',answer:14.8,d:1,hints:['S e = w G_s。'.replace('G_s','Gs'),'0.4 ÷ 2.70。'],why:'0.4 ÷ 2.70 = 0.148 = 14.8%'},
  {ask:'單位重 γ 是多少？',unit:'kN/m³',answer:16.9,d:1,hints:['總重 ÷ 總體積。總體積 = 1 + 0.8。','(2.70 + 0.4) × 9.81 ÷ 1.8。'],why:'30.41 ÷ 1.8 = 16.9 kN/m³'},
  {ask:'泡水飽和後，單位重變成多少？',unit:'kN/m³',answer:19.1,d:1,hints:['孔隙全部裝水，S = 1。'],why:'(2.70 + 0.8) × 9.81 ÷ 1.8 = 19.1 kN/m³'},
  {ask:'浸水單位重 γ′ 是多少？',unit:'kN/m³',answer:9.265,d:1,hints:['飽和單位重 − 水的單位重。'],why:'19.1 − 9.81 = 9.3 kN/m³'}]},
practice:[
 {name:'實驗室資料',make(r){const V=r.step(100,400,20),Gs=r.step(2.64,2.76,.02),e=r.step(.5,1.1,.05),S0=r.step(.3,.9,.05),Md=Math.round(V*Gs/(1+e)),M=Math.round(Md+V*e/(1+e)*S0),Vs=Md/Gs,Mw=M-Md,ee=(V-Vs)/Vs,S=Mw/(V-Vs)*100,w=Mw/Md*100;return{
  data:{V,M,Md,Gs},prompt:`土樣體積 <b>${V} cm³</b>，濕土 <b>${M} g</b>，烘乾後 <b>${Md} g</b>，比重 <b>${num(Gs)}</b>。水 1 cm³ 是 1 g。求含水量、孔隙比和飽和度。`,fig:fig(ee,S/100,['','',''],['0','水','乾土'],'三相圖',['體積','質量']),
  fields:[{label:'含水量 w',unit:'%',answer:w,d:1,traps:[{v:Mw/M*100,say:'分母是乾土重，不是濕土重。'}]},{label:'孔隙比 e',unit:'',answer:ee,d:3,traps:[{v:(V-Vs)/V,say:'這是孔隙率 n（除以總體積）。孔隙比要除以土粒體積。'}]},{label:'飽和度 S',unit:'%',answer:S,d:1,traps:[{v:Mw/V*100,say:'分母是孔隙體積，不是總體積。'}]}],
  solution:[`水重 = ${M} − ${Md} = ${Mw} g，體積 ${Mw} cm³`,`w = ${Mw} ÷ ${Md} = <b>${num(w,1)}%</b>`,`土粒體積 = ${Md} ÷ ${num(Gs)} = ${num(Vs,1)} cm³，孔隙 = ${V} − ${num(Vs,1)} = ${num(V-Vs,1)} cm³`,`e = ${num(V-Vs,1)} ÷ ${num(Vs,1)} = <b>${num(ee,3)}</b>`,`S = ${Mw} ÷ ${num(V-Vs,1)} = <b>${num(S,1)}%</b>`],solFig:fig(ee,S/100,[num(V-Vs-Mw,1),num(Mw,1),num(Vs,1)],['0',num(Mw),num(Md)],'填好數字的三相圖',['體積 cm³','質量 g'])}}},
 {name:'各種單位重',make(r){const e=r.step(.45,1.2,.05),Gs=r.step(2.62,2.78,.02),w=r.step(5,Math.floor(e/Gs*90),1),S=w/100*Gs/e,g=(Gs+S*e)*G/(1+e),gd=Gs*G/(1+e),gs=(Gs+e)*G/(1+e);return{
  data:{e,Gs,w},prompt:`孔隙比 <b>${num(e)}</b>、比重 <b>${num(Gs)}</b>、含水量 <b>${w}%</b>，水的單位重 9.81 kN/m³。求乾單位重、濕單位重、飽和單位重。`,fig:fig(e,S,['','','1'],['0','',''],'令土粒體積為 1 的三相圖'),
  fields:[{label:'乾單位重 γ<sub>d</sub>',unit:'kN/m³',answer:gd,d:2,traps:[{v:Gs*G,say:'這是土粒自己的單位重。還要除以總體積 1 + e。'}]},{label:'濕單位重 γ',unit:'kN/m³',answer:g,d:2,traps:[{v:(Gs+w/100)*G/(1+e),say:'水的體積是 w × G_s，不是 w。'.replace('G_s','Gs')}]},{label:'飽和單位重 γ<sub>sat</sub>',unit:'kN/m³',answer:gs,d:2,traps:[{v:(Gs+e)*G/(1+e)-G,say:'這是浸水單位重，已經扣掉浮力了。'}]}],
  solution:[`令土粒體積 1：總體積 = 1 + ${num(e)} = ${num(1+e)}`,`γ<sub>d</sub> = ${num(Gs)} × 9.81 ÷ ${num(1+e)} = <b>${num(gd)} kN/m³</b>`,`水的體積 S e = w G<sub>s</sub> = ${num(w/100)} × ${num(Gs)} = ${num(w/100*Gs,3)}`,`γ = (${num(Gs)} + ${num(w/100*Gs,3)}) × 9.81 ÷ ${num(1+e)} = <b>${num(g)} kN/m³</b>（也等於 γ<sub>d</sub> × (1 + w)）`,`γ<sub>sat</sub> = (${num(Gs)} + ${num(e)}) × 9.81 ÷ ${num(1+e)} = <b>${num(gs)} kN/m³</b>`],solFig:fig(e,S,[num(e*(1-S),3),num(S*e,3),'1'],['0',num(S*e*G,2),num(Gs*G,2)],'填好數字的三相圖',['體積 m³','重量 kN'])}}},
 {name:'借土回填',make(r){const V=r.step(1000,9000,500),e2=r.step(.5,.7,.05),e1=r.step(.85,1.2,.05),Gs=r.step(2.64,2.74,.02),w1=r.int(6,11),w2=r.int(13,18),Vb=V*(1+e1)/(1+e2),Ws=V*Gs*G/(1+e2),dW=Ws*(w2-w1)/100;return{
  data:{V,e1,e2,Gs,w1,w2},prompt:`回填夯實後要 <b>${num(V)} m³</b>，孔隙比 <b>${num(e2)}</b>、含水量 <b>${w2}%</b>。取土區的土孔隙比 <b>${num(e1)}</b>、含水量 <b>${w1}%</b>，比重 <b>${num(Gs)}</b>。求要挖多少土，以及要另外加多少重量的水。`,
  fig:{h:206,aria:'取土區與回填區的三相圖',draw:W=>P.cols(W,2,430).map((c,i)=>phase(c.c-34,166,68,i?e2:e1,.45,{k:56})+T(c.c,188,i?'回填夯實':'取土區',{b:1})+T(c.c,18,`e = ${num(i?e2:e1)}`,{b:1,c:i?'add':'sub'})).join('')+arrow(W/2-18,120,W/2+18,120,'mut',3)},
  fields:[{label:'挖土體積',unit:'m³',answer:Vb,d:0,traps:[{v:V*e1/e2,say:'土粒體積才是不變的。總體積的比例是 (1 + e)，不是 e。'},{v:V*(1+e2)/(1+e1),say:'比例反了。取土區比較鬆，要挖比較多。'}]},{label:'要加的水重',unit:'kN',answer:dW,d:0,traps:[{v:Ws*w2/100,say:'原本的土就有水，只要補不夠的部分。'}]}],
  solution:[`土粒體積不變：${num(V)} ÷ (1 + ${num(e2)}) = ${num(V/(1+e2),1)} m³`,`挖土 = ${num(V/(1+e2),1)} × (1 + ${num(e1)}) = <b>${num(Vb,0)} m³</b>`,`土粒重 = ${num(V/(1+e2),1)} × ${num(Gs)} × 9.81 = ${num(Ws,0)} kN`,`加水 = ${num(Ws,0)} × (${w2}% − ${w1}%) = <b>${num(dW,0)} kN</b>`]}}}
]});
}
