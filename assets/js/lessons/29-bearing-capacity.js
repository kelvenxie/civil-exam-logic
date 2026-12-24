/* 第 29 課：淺基礎承載力 */
{
const P=Pic,{num,T,Ln,arrow}=Beam,{GW:G,level}=Soil,sb=P.sb;
// 承載力因數：建築物基礎構造設計規範表 4.3-1（113 年 1 月 1 日生效版），[φ, Nc, Nq, Nγ]
const TB=[[0,5.3,1,0],[10,5.3,1.9,0],[20,7.9,3.9,2],[25,9.9,5.6,3.3],[28,11.4,7.1,4.4],[30,15.3,9.8,6.6],[32,20.9,14.1,10.6],[34,29.3,20.8,17.8],[36,42.2,31.6,30.5]];
const N=f=>TB.find(t=>t[0]===f),kp=f=>Math.tan(P.rad(45+f/2))**2;
/*
 * 基礎剖面。o＝{B,D:數字（決定比例）, tb,td:文字, p:柱上的文字, wet:水位在基礎底面, soil:土的文字陣列}
 */
const foot=(W,o)=>{const k=Math.min(150/Math.max(o.B,2.4),70/Math.max(o.D,.9)),b=o.B*k,d=Math.max(34,o.D*k),y=62,c=W/2-6,L=Math.max(10,c-b/2-70),R=Math.min(W-10,c+b/2+70),bt=y+d+66;return P.box(L,y,R-L,bt-y,{f:'sub',o:.13,s:'none'})+(o.wet?P.box(L,y+d,R-L,bt-y-d,{f:'add',o:.2,s:'none'})+level(R-14,y+d):'')+P.box(c-b/2,y,b,d-14,{f:'bg',s:'none'})+Ln(L,y,c-b/2,y,'ink',3)+Ln(c+b/2,y,R,y,'ink',3)+Ln(c-b/2,y,c-b/2,y+d,'mut',1.3,'4 4')+Ln(c+b/2,y,c+b/2,y+d,'mut',1.3,'4 4')+P.box(c-b/2,y+d-14,b,14,{f:'pale',w:2.5})+P.box(c-8,y-14,16,d,{f:'pale',w:2.5})+arrow(c,14,c,y-17,'sub',5)+T(c+12,28,o.p??'載重',{c:'sub',b:1,a:'start'})
 +P.dim(c-b/2-14,y,c-b/2-14,y+d,o.td,{off:-1})+P.dim(c-b/2,y+d+14,c+b/2,y+d+14,o.tb)+(o.soil??[]).map((s,i)=>T(c,y+d+46+i*18,s,{b:1,z:12.5})).join('')};
const fH=o=>62+Math.max(34,o.D*Math.min(150/Math.max(o.B,2.4),70/Math.max(o.D,.9)))+72;
const mk=(o,aria)=>({h:Math.round(fH(o)),aria,draw:W=>foot(W,o)});
// 三個來源的長條比較
const bars=(W,v,y=40)=>{const s=v.reduce((a,b)=>a+b,0)||1,w=Math.min(W-40,360),x=(W-w)/2;let a=x;return v.map((q,i)=>{const l=w*q/s,g=P.box(a,y,l,34,{f:['sub','ink','add'][i],o:.25,s:['sub','ink','add'][i]})+(l>40?T(a+l/2,y+22,num(q,0),{b:1,z:13}):'');a+=l;return g}).join('')+P.cols(W,3,400).map((c,i)=>P.box(c.c-44,y+49,11,11,{f:['sub','ink','add'][i],o:.35,s:['sub','ink','add'][i],w:1.5})+T(c.c-28,y+59,['黏聚力','埋深','寬度'][i],{b:1,z:12.5,a:'start'})).join('')};
Lessons.add({
id:'29-bearing-capacity',no:29,unit:'土壤力學',title:'淺基礎承載力',goal:'算出基礎底下的土最多能承受多大的壓力，以及可以放多少載重。',mins:65,
see:`
<h3>壓太重，土會從旁邊擠出來</h3>
[[fail]]
<p>基礎往下壓，正下方的三角形土塊跟著往下，把兩側的土往外、往上推。土能撐住的最大壓力叫<b>極限承載力 q<sub>u</sub></b>。</p>
<h3>三個力量一起撐</h3>
[[terms]]
<div class="f">q<sub>u</sub> = <b class="s">c N<sub>c</sub></b> ＋ γ D<sub>f</sub> N<sub>q</sub> ＋ <b class="a">½ γ B N<sub>γ</sub></b></div>
<dl class="parts">
<dt><b class="s">第一項</b></dt><dd>土的黏聚力拉住滑動面</dd>
<dt>第二項</dt><dd>基礎旁邊的土壓著，不讓它擠上來。埋越深越好</dd>
<dt><b class="a">第三項</b></dt><dd>滑動的土塊自己的重量。基礎越寬，土塊越大</dd></dl>
<h3>N 只跟摩擦角有關，查表就有</h3>
[[ntab]]
<p>φ 每增加幾度，N 就大很多。考題通常會給表或數值，<b>不用背</b>。</p>
<h3>方形基礎多了兩邊幫忙</h3>
[[shape]]
<p>上面的公式是長條形基礎。方形或矩形（寬 B、長 L）每一項再乘<b>形狀係數</b>。規範的寫法，φ ≥ 10°：</p>
<div class="f">F<sub>cs</sub> = 1 + <b>0.2</b> (B/L) tan²(45° + φ/2)<br>F<sub>qs</sub> = F<sub>γs</sub> = 1 + <b>0.1</b> (B/L) tan²(45° + φ/2)</div>
<p>φ = 0 的黏土：F<sub>cs</sub> = 1 + 0.2 B/L，其他是 1。規範另有<b>埋置深度</b>係數（大於等於 1，不算會偏安全）和<b>載重傾斜</b>係數（載重垂直時是 1）。這一課先不用。</p>
<h3>容許承載力：扣掉、除以 3、再加回來</h3>
[[net]]
<div class="f">q<sub>a</sub> = (q<sub>u</sub> − γD<sub>f</sub>) ÷ <b class="s">3</b> ＋ γD<sub>f</sub></div>
<p>挖掉的土本來就壓在那裡，不需要打折。長期載重的安全係數是 3，短期（地震、颱風）是 2。</p>
<div class="exam"><b>注意版本：</b>這一課的 N 值、形狀係數和安全係數，出自建築物基礎構造設計規範第 4.3 節（113 年 1 月 1 日生效版）。教科書常用 Terzaghi 或 Meyerhof 的 N 值，數字不同。<b>題目給什麼就用什麼。</b><br><b>水位：</b>水在基礎底面時，第三項的 γ 要用浸水單位重。</div>`,
pics:{
 fail:{h:186,cap:'橘色楔形土塊往下，藍色的土被推向兩側，地面隆起。',draw:W=>{const c=W/2,y=64,b=44;return P.poly([[c-b,y],[c+b,y],[c,y+62]],{f:'sub',o:.3,s:'sub'})+[-1,1].map(s=>P.path(`M${c+s*b} ${y}L${c} ${y+62}Q${c+s*58} ${y+104} ${c+s*92} ${y+36}L${c+s*114} ${y-8}Q${c+s*80} ${y-16} ${c+s*b} ${y}Z`,{f:'add',o:.2,s:'add'})+arrow(c+s*46,y+52,c+s*82,y+26,'add',4)+Ln(c+s*112,y,c+s*142,y,'ink',3)).join('')+P.box(c-b,y-12,2*b,12,{f:'pale',w:2.5})+arrow(c,14,c,y-15,'ink',6)+arrow(c,y+10,c,y+40,'sub',4)+T(c+14,28,'載重',{b:1,a:'start'})+T(c+90,36,'隆起',{c:'add',b:1})+T(c-90,36,'隆起',{c:'add',b:1})}},
 terms:{h:190,cap:'左：滑動面上的黏力。中：旁邊的土壓著。右：滑動土塊本身的重量。',draw:W=>P.cols(W,3,460).map((c,i)=>{const y=64,b=17,g=P.path(`M${c.c-b} ${y}L${c.c} ${y+28}Q${c.c+24} ${y+46} ${c.c+42} ${y+16}L${c.c+46} ${y}Z`,{f:i===2?'add':'bg',o:i===2?.4:1,s:i===0?'sub':'mut',w:i===0?4:1.8});return Ln(c.c-44,y,c.c+46,y,'ink',2)+g+P.box(c.c-b,y-8,2*b,8,{f:'pale'})+arrow(c.c,y-38,c.c,y-11,'mut',3.5)+(i===1?P.udl(c.c+b+2,c.c+46,y-2,20,'ink'):'')+(i===2?arrow(c.c+18,y+4,c.c+18,y+26,'add',3.5):'')+T(c.c,y+74,['黏聚力','埋置深度','基礎寬度'][i],{b:1,z:13,c:['sub','ink','add'][i]})+T(c.c,y+96,[`c ${sb('N','c')}`,`γ ${sb('D','f')} ${sb('N','q')}`,`½ γ B ${sb('N','γ')}`][i],{b:1,z:13})}).join('')},
 ntab:{h:206,cap:'規範表 4.3-1 節錄。φ 從 30° 到 36°，N 變成大約 3 到 5 倍。',draw:W=>{const rs=TB.filter(t=>[0,10,20,25,28,30,32,34,36].includes(t[0])),cs=P.cols(W,4,360);return cs.map((c,j)=>T(c.c,20,['φ（度）',sb('N','c'),sb('N','q'),sb('N','γ')][j],{b:1,z:13,c:['ink','sub','ink','add'][j]})).join('')+Ln(cs[0].x+6,28,cs[3].x+cs[3].w-6,28,'ink',1.8)+rs.map((t,i)=>(i%2?'':P.box(cs[0].x+6,31+i*19,cs[3].x+cs[3].w-cs[0].x-12,19,{f:'pale',s:'none'}))+cs.map((c,j)=>T(c.c,45+i*19,j?num(t[j],1):t[j],{z:12.5,b:!j,c:['ink','sub','ink','add'][j]})).join('')).join('')}},
 shape:{h:170,cap:'從上往下看。長條形只能往兩側擠，方形四面都要推開土，所以比較強。',draw:W=>P.cols(W,2,420).map((c,i)=>{const y=70;return (i?P.box(c.c-24,y-24,48,48,{f:'pale',w:2.5})+[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>arrow(c.c+a*28,y+b*28,c.c+a*52,y+b*48,'add',3.5)).join('')+T(c.c,y+5,'B × B',{b:1,z:12}):P.box(c.c-18,y-56,36,112,{f:'pale',w:2.5})+[-1,1].map(s=>[-30,0,30].map(d=>arrow(c.c+s*22,y+d,c.c+s*48,y+d,'add',3.5)).join('')).join('')+T(c.c,y+5,'B',{b:1,z:13}))+T(c.c,156,i?'方形':'長條形',{b:1})}).join('')},
 net:{h:198,cap:'灰色是原本就壓在那裡的土重，不打折。橘色是多出來的能力，除以 3 才能用。',draw:W=>P.cols(W,2,300).map((c,i)=>{const b=148,k=.2,q=27,u=[509,170][i];return P.box(c.c-32,b-18,64,18,{f:'ink',o:.2})+P.box(c.c-32,b-18-u*k,64,u*k,{f:'sub',o:.28,s:'sub'})+T(c.c,b-5,sb('γD','f'),{b:1,z:12})+T(c.c,b-18-u*k/2+5,i?'÷ 3':'多的',{c:'sub',b:1})+T(c.c,b+20,i?'容許':'極限',{b:1})+T(c.c,b+38,i?sb('q','a'):sb('q','u'),{b:1})}).join('')+arrow(W/2-20,118,W/2+20,118,'mut',3)}},
demo:{h:120,aria:'改變基礎寬度和埋深，看三個來源的比例',ctl:[{id:'B',label:'基礎寬 B',unit:'m',min:1,max:5,step:.25,v:2},{id:'D',label:'埋深 Df',unit:'m',min:0,max:3,step:.25,v:1.5}],
 draw:(v,W)=>bars(W,[153,18*v.D*9.8,9*v.B*6.6]),
 read:v=>{const q=18*v.D,u=153+q*9.8+59.4*v.B;return `<span>極限 q<sub>u</sub> = <b class="s">${num(u,0)}</b> kPa</span><span>容許 q<sub>a</sub> = <b class="a">${num((u-q)/3+q,0)}</b> kPa</span><span>長條形、c = 10 kPa、φ = 30°、γ = 18</span>`}},
think:[
 {q:'純黏土（φ = 0，不排水）。把基礎加寬，q<sub>u</sub> 會變大嗎？',opts:['會','不會','變小'],a:1,why:'φ = 0 時 Nγ = 0，寬度那一項不見了。但總載重 = q × 面積，還是會因為面積變大而增加。'},
 {q:'地下水位上升到基礎底面，砂土的承載力會怎樣？',opts:['變小','變大','不變'],a:0,why:'底下的土要改用浸水單位重，大約只剩一半，第三項就少一半。'}],
guide:{prompt:'長條形基礎寬 <b>2 m</b>、埋深 <b>1.5 m</b>。土的 c = <b>10 kPa</b>、φ = <b>30°</b>、γ = <b>18 kN/m³</b>，水位很深。查表 N<sub>c</sub> = <b>15.3</b>、N<sub>q</sub> = <b>9.8</b>、N<sub>γ</sub> = <b>6.6</b>，安全係數 3。',
 fig:mk({B:2,D:1.5,tb:'2 m',td:'1.5 m',soil:['c = 10、φ = 30°']},'長條形基礎'),doneFig:{h:120,aria:'三個來源各貢獻多少',draw:W=>bars(W,[153,264.6,118.8])},
 // 每一步的標示圖（橘色＝這一步要找的），順序和 steps 相同
 figs:(({T,Ln,arrow,num},P,M)=>(()=>{
  // 基礎底下的土被擠出去：藍色＝滑動面，三個阻力來源分別標示
  const f=(cap,on)=>M.fig(180,cap,W=>{const c=W/2,g=48,b=88,w=44,r=Math.min(W/2-12,132),t=b+48,sl=s=>'M'+c+' '+t+'Q'+(c+s*w*1.5)+' '+(t+12)+' '+(c+s*r*.72)+' '+(b+22)+'L'+(c+s*r)+' '+g;return P.box(c-r-6,g,2*r+12,118,{f:'mut',o:.08,s:'none'})+Ln(c-r-6,g,c-w,g,'ink',2.5)+Ln(c+w,g,c+r+6,g,'ink',2.5)+P.box(c-w,g,2*w,b-g-10,{f:'bg',s:'none'})
    +(on===1?[-1,1].map(s=>P.box(s<0?c-r*.9:c+w,g,r*.9-w,b-g,{f:'sub',o:.4,s:'sub'})).join('')+T(c+w+(r*.9-w)/2,g+25,'土重',{b:1}):'')+(on===2?P.poly([[c-w,b],[c+w,b],[c,t]],{f:'sub',o:.45,s:'sub'})+P.dim(c-w,b+62,c+w,b+62,'寬 2 m',{c:'add'}):P.path('M'+(c-w)+' '+b+'L'+c+' '+t+'L'+(c+w)+' '+b,{s:'mut',w:1.5}))
    +[-1,1].map(s=>P.path(sl(s),{s:on===0?'sub':'mut',w:on===0?4.5:2,dash:on===0?'':'5 4'})).join('')+P.box(c-w,b-10,2*w,10,{w:2.2})+P.box(c-7,g-12,14,b-g+2,{w:2.2})+arrow(c,8,c,g-15,on>2?'sub':'mut',on>2?6:4)+(on>2?T(c+12,24,P.sb('q',on===3?'u':'a')+' ?',{c:'sub',b:1,a:'start'}):'')+(on===0?T(c+r*.55,b+48,'黏住',{c:'sub',b:1}):'')});
  return [f('基礎要往下沉，土得沿著*滑動面*被擠開。黏聚力沿著這條線拉住土。',0),f('基礎*兩旁的土*壓在上面，埋越深壓得越重，土越不容易被擠上來。',1),f('基礎*正下方的土*自己有重量，~基礎越寬~，要推動的土越多。',2),f('三種阻力加起來，就是地盤*最多能撐多少*。',3),f('不能用到極限。扣掉原本的土重，*除以 3*，再把土重加回來。',4)]})())(Beam,Pic,Mark),
 steps:[
  {ask:'黏聚力那一項是多少？',unit:'kPa',answer:153,d:1,hints:['c × Nc。'],why:'10 × 15.3 = 153'},
  {ask:'埋深那一項是多少？',unit:'kPa',answer:264.6,d:1,hints:['先算 γDf = 18 × 1.5 = 27。','27 × 9.8。'],why:'27 × 9.8 = 264.6'},
  {ask:'寬度那一項是多少？',unit:'kPa',answer:118.8,d:1,hints:['½ × 18 × 2 × 6.6。'],why:'118.8'},
  {ask:'極限承載力 q<sub>u</sub> 是多少？',unit:'kPa',answer:536.4,d:1,hints:['三項相加。'],why:'153 + 264.6 + 118.8 = 536.4 kPa'},
  {ask:'容許承載力 q<sub>a</sub> 是多少？',unit:'kPa',answer:196.8,d:1,hints:['先扣 27，除以 3，再加回 27。'],why:'(536.4 − 27) ÷ 3 + 27 = 196.8 kPa'}]},
practice:[
 {name:'長條形基礎',make(r){const f=r.pick([20,25,28,30,32,34]),[,nc,nq,ng]=N(f),c=r.step(0,20,5),B=r.step(1,3.5,.5),D=r.step(1,2.5,.25),g=r.step(17,19,.5),wet=r.pick([false,false,true]),gs=g+1.5,g1=wet?gs-G:g,q=g*D,u=c*nc+q*nq+.5*g1*B*ng,a=(u-q)/3+q;return{
  data:{f,c,B,D,g,g1},prompt:`長條形基礎，c = <b>${c} kPa</b>、φ = <b>${f}°</b>，γ = <b>${num(g)} kN/m³</b>${wet?`。<b>地下水位在基礎底面</b>，底下的土 γ<sub>sat</sub> = <b>${num(gs)} kN/m³</b>`:'，水位很深'}。N<sub>c</sub> = ${num(nc,1)}、N<sub>q</sub> = ${num(nq,1)}、N<sub>γ</sub> = ${num(ng,1)}，安全係數 3。求極限和容許承載力。`,fig:mk({B,D,tb:`${num(B)} m`,td:`${num(D)} m`,wet},'長條形基礎'),
  fields:[{label:'極限 q<sub>u</sub>',unit:'kPa',answer:u,d:1,traps:[{v:c*nc+q*nq+g1*B*ng,say:'寬度那一項前面有 ½。'},...(wet?[{v:c*nc+q*nq+.5*g*B*ng,say:'水位在底面，第三項要用浸水單位重。'}]:[])]},{label:'容許 q<sub>a</sub>',unit:'kPa',answer:a,d:1,traps:[{v:u/3,say:'要先扣掉 γDf 再除以 3，最後加回來。'},{v:(u-q)/3,say:'最後要把 γDf 加回來。'}]}],
  solution:[`γD<sub>f</sub> = ${num(g)} × ${num(D)} = ${num(q)} kPa`,...(wet?[`底下用浸水單位重 ${num(gs)} − 9.81 = ${num(g1)}`]:[]),`q<sub>u</sub> = ${c} × ${num(nc,1)} + ${num(q)} × ${num(nq,1)} + ½ × ${num(g1)} × ${num(B)} × ${num(ng,1)}`,`= ${num(c*nc,1)} + ${num(q*nq,1)} + ${num(.5*g1*B*ng,1)} = <b>${num(u,1)} kPa</b>`,`q<sub>a</sub> = (${num(u,1)} − ${num(q)}) ÷ 3 + ${num(q)} = <b>${num(a,1)} kPa</b>`],solFig:{h:120,aria:'三個來源各貢獻多少',draw:W=>bars(W,[c*nc,q*nq,.5*g1*B*ng])}}}},
 {name:'砂土上的方形基礎',make(r){const f=r.pick([28,30,32,34]),[,,nq,ng]=N(f),B=r.step(1.5,3.5,.5),D=r.step(1,2,.25),g=r.step(17,19,.5),F=1+.1*kp(f),q=g*D,u=(q*nq+.5*g*B*ng)*F,a=(u-q)/3+q;return{
  data:{f,B,D,g},prompt:`乾砂（c = 0）φ = <b>${f}°</b>、γ = <b>${num(g)} kN/m³</b>，方形基礎 <b>${num(B)} × ${num(B)} m</b>。N<sub>q</sub> = ${num(nq,1)}、N<sub>γ</sub> = ${num(ng,1)}，形狀係數 F<sub>qs</sub> = F<sub>γs</sub> = 1 + 0.1 (B/L) tan²(45° + φ/2)，安全係數 3，不計深度係數。求形狀係數、極限承載力、容許總載重（含基礎與覆土重）。`,fig:mk({B,D,tb:`${num(B)} m`,td:`${num(D)} m`},'方形基礎'),
  fields:[{label:'形狀係數',unit:'',answer:F,d:3},{label:'極限 q<sub>u</sub>',unit:'kPa',answer:u,d:0,traps:[{v:q*nq+.5*g*B*ng,say:'方形基礎要乘形狀係數。'}]},{label:'容許總載重',unit:'kN',answer:a*B*B,d:0,traps:[{v:u*B*B/3,say:'要先扣掉 γDf 再除以 3，最後加回來。'},{v:a*B,say:'方形基礎要乘面積 B × B。'}]}],
  solution:[`tan²(45° + ${f/2}°) = ${num(kp(f),3)}，形狀係數 = <b>${num(F,3)}</b>`,`γD<sub>f</sub> = ${num(q)} kPa`,`q<sub>u</sub> = (${num(q)} × ${num(nq,1)} + ½ × ${num(g)} × ${num(B)} × ${num(ng,1)}) × ${num(F,3)} = <b>${num(u,0)} kPa</b>`,`q<sub>a</sub> = (${num(u,1)} − ${num(q)}) ÷ 3 + ${num(q)} = ${num(a,1)} kPa`,`總載重 = ${num(a,1)} × ${num(B)}² = <b>${num(a*B*B,0)} kN</b>`]}}},
 {name:'黏土的短期承載力',make(r){const cu=r.step(30,90,5),B=r.step(1.5,3,.5),L=B+r.step(0,3,.5),D=r.step(1,2,.25),g=r.step(16.5,18.5,.5),q=g*D,F=1+.2*B/L,u=cu*5.3*F+q,Q=Math.round(((u-q)/r.step(1.8,4,.1)+q)*B*L/10)*10,Fs=(u-q)/(Q/B/L-q);return{
  data:{cu,B,L,D,g,Q},prompt:`飽和黏土不排水強度 c<sub>u</sub> = <b>${cu} kPa</b>（φ = 0，N<sub>c</sub> = 5.3、N<sub>q</sub> = 1、N<sub>γ</sub> = 0），γ = <b>${num(g)} kN/m³</b>。矩形基礎 <b>${num(B)} × ${num(L)} m</b>，總載重（含基礎與覆土重）<b>${num(Q)} kN</b>。F<sub>cs</sub> = 1 + 0.2 B/L，不計深度係數。求極限承載力和淨安全係數。`,fig:mk({B,D,tb:`B = ${num(B)} m`,td:`${num(D)} m`,p:`${num(Q)} kN`,soil:['飽和黏土']},'黏土上的矩形基礎'),
  fields:[{label:'極限 q<sub>u</sub>',unit:'kPa',answer:u,d:1,traps:[{v:cu*5.3+q,say:'矩形基礎的黏聚力項要乘形狀係數。'},{v:cu*5.3*F,say:'還有埋深那一項，Nq = 1。'}]},{label:'淨安全係數',unit:'',answer:Fs,d:2,traps:[{v:u/(Q/B/L),say:'分子分母都要先扣掉 γDf。'}].filter(z=>Math.abs(z.v-Fs)>.03*Fs)}],
  solution:[`F<sub>cs</sub> = 1 + 0.2 × ${num(B)} ÷ ${num(L)} = ${num(F,3)}`,`q<sub>u</sub> = ${cu} × 5.3 × ${num(F,3)} + ${num(g)} × ${num(D)} = <b>${num(u,1)} kPa</b>`,`實際壓力 = ${num(Q)} ÷ (${num(B)} × ${num(L)}) = ${num(Q/B/L,1)} kPa`,`淨安全係數 = (${num(u,1)} − ${num(q)}) ÷ (${num(Q/B/L,1)} − ${num(q)}) = <b>${num(Fs)}</b>${Fs<3?'，不到 3':'，達到 3'}`]}}}
]});
}
