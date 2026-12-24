/* 第 6 課：剪力圖與彎矩圖 */
{
const {num,figure,diagrams,solve,FIG_H,DIA_H}=Beam;
const H=FIG_H+DIA_H;
const load=(b,aria,opt)=>({h:FIG_H,aria,draw:W=>figure(W,b,opt)});
// 載重圖在上、V 和 M 圖在下
const both=(b,at)=>W=>figure(W,b,{react:true})+`<g transform="translate(0 ${FIG_H})">${diagrams(W,b,at)}</g>`;
const full=(b,aria)=>({h:H,aria,draw:both(b)});
Lessons.add({
id:'06-shear-moment',no:6,unit:'力學的地基',title:'剪力圖與彎矩圖',goal:'拿到一根靜定梁，能畫出 V、M 圖並標出最大彎矩。',mins:70,
see:`
<h3>切一刀，只看左邊</h3>
<p>在 x 處把梁切開。左半段原本靠右半段撐住，切開後要補上兩樣東西：<b>剪力 V</b>（上下錯開的力）和<b>彎矩 M</b>（彎曲的力矩）。</p>
<dl class="parts">
<dt>V</dt><dd>左邊所有<b>往上的力減往下的力</b></dd>
<dt>M</dt><dd>左邊所有力對切口的力矩和，<b>往上的力為正</b></dd></dl>
<h3>三張圖一路加過來</h3>
<div class="f">V 的變化 = −（載重面積）<br>M 的變化 = +（剪力圖面積）</div>
<dl class="parts">
<dt>集中力</dt><dd>V 圖<b>直接跳</b>一段；M 圖在那裡<b>折一下</b></dd>
<dt>沒有載重</dt><dd>V 是水平線；M 是斜直線</dd>
<dt>均布載重</dt><dd>V 是斜直線；M 是拋物線</dd>
<dt>V = 0</dt><dd>M 在這裡出現極值，通常就是最大彎矩</dd></dl>
<h3>畫圖順序</h3>
<ol><li>求反力。</li><li>從左端開始畫 V：遇到往上的力就往上跳，遇到載重就往下降，最後要回到 0。</li><li>找 V = 0 的位置。</li><li>算 V 圖面積得到 M，簡支梁兩端 M 必須是 0。</li></ol>
<div class="exam"><b>畫哪一側？</b>這裡把彎矩畫在<b>受拉側</b>，正彎矩在下方，剛好就是要放主筋的位置。有些課本畫在上方，考試時擇一並清楚標示正負即可。</div>`,
demo:{h:H,aria:'簡支梁的載重圖、剪力圖與彎矩圖',ctl:[{id:'P',label:'集中力 P',unit:'kN',min:0,max:60,step:5,v:30},{id:'p',label:'P 的位置',unit:'m',min:1,max:7,step:1,v:3},{id:'w',label:'均布載重 w',unit:'kN/m',min:1,max:8,step:1,v:2},{id:'x',label:'切在哪裡 x',unit:'m',min:0,max:7.9,step:.1,v:2}],
 draw:(v,W)=>both({L:8,sup:[0,8],pts:v.P?[{P:v.P,x:v.p}]:[],udl:[{w:v.w,a:0,b:8}]},v.x)(W),
 read:v=>{const s=solve({L:8,sup:[0,8],pts:[{P:v.P,x:v.p}],udl:[{w:v.w,a:0,b:8}]});return `<span>切口剪力 V = <b class="a">${num(s.V(v.x),1)}</b> kN</span><span>切口彎矩 M = <b class="a">${num(s.M(v.x),1)}</b> kN·m</span>`}},
think:[
 {q:'V 圖在某段是正的，M 圖在這段會怎樣？',opts:['越來越大','越來越小','不變'],a:0,why:'M 的變化等於 V 圖的面積。V 為正就一直加，V 變負才開始減少，所以 V = 0 的位置 M 最大。'},
 {q:'簡支梁的 V 圖畫到右端沒有回到 0，代表什麼？',opts:['正常','反力或載重算錯了','梁太長'],a:1,why:'最後加上 R_B 後，上下的力必須平衡，V 一定回到 0。這是最快的驗算。'}],
guide:{prompt:'簡支梁長 <b>6 m</b>，距 A 端 <b>2 m</b> 有 <b>12 kN</b> 集中力。一步步求 V、M 圖的關鍵數值。',
 fig:load({L:6,sup:[0,6],pts:[{P:12,x:2}]},'6 m 簡支梁受 12 kN 集中力'),
 doneFig:full({L:6,sup:[0,6],pts:[{P:12,x:2}]},'完成的剪力圖與彎矩圖'),
 steps:[
  {ask:'R_B 是多少？',unit:'kN',answer:4,d:1,hints:['對 A 取力矩：R_B × 6 = 12 × 2。'],why:'24 ÷ 6 = 4 kN',traps:[{v:8,say:'這是 R_A。對 A 取力矩會先得到 R_B。'}]},
  {ask:'R_A 是多少？',unit:'kN',answer:8,d:1,hints:['總載重減掉 R_B。'],why:'12 − 4 = 8 kN'},
  {ask:'A 到集中力之間的剪力是多少？',unit:'kN',answer:8,d:1,hints:['切一刀看左邊，只有 R_A 一個力。'],why:'左邊只有往上的 8 kN，所以 V = +8'},
  {ask:'集中力右邊的剪力是多少？（注意正負）',unit:'kN',answer:-4,d:1,hints:['V 圖遇到往下的集中力，直接往下跳 12。','8 − 12。'],why:'8 − 12 = −4 kN。到右端再加 R_B = 4，剛好回到 0。'},
  {ask:'最大彎矩是多少？',unit:'kN·m',answer:16,d:1,hints:['V 由正變負的地方就是集中力的位置，M 在這裡最大。','M = 左邊 V 圖的面積 = 8 × 2。'],why:'8 × 2 = 16 kN·m。用右邊檢查：4 × 4 = 16，一樣。'}]},
practice:[
 {name:'集中力',make(r){const L=r.int(5,12),x=r.int(1,L-1),P=r.step(10,90,5),b={L,sup:[0,L],pts:[{P,x}]},RB=P*x/L,RA=P-RB,M=RA*x;return{
  data:{beam:b,at:x},prompt:'先在紙上畫 V、M 圖，再填入數值。剪力請標正負號。',fig:load(b,'簡支梁受集中力'),
  fields:[{label:'集中力左邊的 V',unit:'kN',answer:RA,d:2},{label:'集中力右邊的 V',unit:'kN',answer:-RB,d:2},{label:'最大彎矩',unit:'kN·m',answer:M,d:1,traps:[{v:P*L/4,say:'PL/4 只適用集中力在正中間。'},{v:P*x,say:'要用反力 R_A 乘距離，不是載重 P。'}]}],
  solution:[`R<sub>B</sub> = ${P} × ${x} ÷ ${L} = ${num(RB)}，R<sub>A</sub> = ${num(RA)} kN`,`左邊 V = +R<sub>A</sub> = <b>${num(RA)} kN</b>`,`右邊 V = ${num(RA)} − ${P} = <b>${num(-RB)} kN</b>`,`最大 M = R<sub>A</sub> × ${x} = <b>${num(M,1)} kN·m</b>，在集中力的位置`],solFig:full(b,'完整的剪力圖與彎矩圖')}}},
 {name:'全長均布載重',make(r){const L=r.int(4,12),w=r.step(2,20,1),b={L,sup:[0,L],udl:[{w,a:0,b:L}]},R=w*L/2,M=w*L*L/8;return{
  data:{beam:b,at:L/2},prompt:'先在紙上畫 V、M 圖，再填入數值。',fig:load(b,'簡支梁受全長均布載重'),
  fields:[{label:'左端剪力',unit:'kN',answer:R,d:1,traps:[{v:w*L,say:'這是總載重，兩端各分一半。'}]},{label:'V = 0 的位置（距 A）',unit:'m',answer:L/2,d:2},{label:'最大彎矩',unit:'kN·m',answer:M,d:1,traps:[{v:w*L*L/4,say:'V 圖這段是三角形，面積要乘 ½。'},{v:w*L*L/2,say:'這是懸臂梁的公式。簡支梁是 wL²/8。'}]}],
  solution:[`R<sub>A</sub> = ${w} × ${L} ÷ 2 = <b>${num(R)} kN</b>，左端 V 就等於它`,`V = ${num(R)} − ${w}x，令 V = 0：x = <b>${num(L/2)} m</b>`,`最大 M = V 圖三角形面積 = ½ × ${num(L/2)} × ${num(R)} = <b>${num(M,1)} kN·m</b>`,'這就是常用公式 M = wL²/8。'],solFig:full(b,'完整的剪力圖與彎矩圖')}}},
 {name:'部分均布載重',make(r){const L=r.pick([6,8,10,12]),c=r.int(2,L-2),w=r.step(4,20,2),b={L,sup:[0,L],udl:[{w,a:0,b:c}]},RB=w*c*c/2/L,RA=w*c-RB,x=RA/w,M=RA*RA/2/w;return{
  data:{beam:b,at:x},prompt:`均布載重只作用在左邊 <b>${c} m</b>。先在紙上畫 V、M 圖，再填入數值。`,fig:load(b,'簡支梁受部分均布載重'),
  fields:[{label:'R<sub>A</sub>',unit:'kN',answer:RA,d:2,traps:[{v:RB,say:'這是 R_B。載重靠近 A，A 分擔較多。'}]},{label:'V = 0 的位置（距 A）',unit:'m',answer:x,d:2,traps:[{v:L/2,say:'載重不對稱，V = 0 不會在正中間。'},{v:c/2,say:'這是載重合力的位置，不是 V = 0 的位置。'}]},{label:'最大彎矩',unit:'kN·m',answer:M,d:1,traps:[{v:RA*x,say:'要再減掉切口左邊均布載重的力矩，或直接用三角形面積（乘 ½）。'}]}],
  solution:[`合力 = ${w} × ${c} = ${w*c} kN，距 A ${num(c/2)} m`,`R<sub>B</sub> = ${w*c} × ${num(c/2)} ÷ ${L} = ${num(RB)} kN，R<sub>A</sub> = <b>${num(RA)} kN</b>`,`V = ${num(RA)} − ${w}x = 0，x = <b>${num(x)} m</b>（在載重範圍 ${c} m 內，成立）`,`最大 M = ½ × ${num(x)} × ${num(RA)} = <b>${num(M,1)} kN·m</b>`],solFig:full(b,'完整的剪力圖與彎矩圖')}}}
]});
}
