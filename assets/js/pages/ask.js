/* 「問 AI」按鈕與對話框：帶著目前看的題目和課文，複製後貼到 Claude 問。學習區每一頁共用 */
{
const {$,el}=UI,L=Lessons.get(new URLSearchParams(location.search).get('id'));
const HOME='https://claude.ai/new';
const seen=n=>n&&n.offsetParent!==null;
// 畫面上有好幾張題目卡時，取最靠近螢幕中間的那張
const nearest=list=>[...list].filter(seen).map(n=>{const r=n.getBoundingClientRect(),m=innerHeight/2;return {n,d:r.top>m?r.top-m:r.bottom<m?m-r.bottom:0}}).sort((a,b)=>a.d-b.d)[0]?.n;

// 讀出目前的位置；chips 是常見問題，點一下就填進輸入框
function context(){
 const lesson=l=>`第 ${l.no} 課　${l.title}`,plain=['這一段的意思，用生活例子講給我聽','這個名詞指的是圖上哪裡？'];
 const card=nearest(document.querySelectorAll('.qcard'));
 const ask=c=>({now:Ask.read(c),open:!c.querySelector('.solution')&&!c.matches('.exams'),
  chips:c.querySelector('.solution')?['這題的詳解我看不懂，一步一步講','為什麼用這個公式？','再出一題類似的考我']:['題目在問什麼？指的是圖上哪裡？','這題要從哪裡開始想？','我這樣算，錯在哪裡？']});
 const see=$('p-see');
 if(L&&see){
  const text=Ask.read(see.querySelector('.prose')),steps=document.querySelectorAll('#p-guide .step');
  if(seen(see))return {where:`${lesson(L)}（看懂）`,text,chips:plain};
  if(seen($('p-guide'))){const done=$('p-guide').querySelector('.solution');
   return {where:`${lesson(L)}（跟著做，${done?'已經做完':`第 ${steps.length} 步`}）`,text,now:Ask.read($('p-guide')),open:!done,chips:['這一步在問什麼？指的是圖上哪裡？','這一步為什麼要這樣算？',steps.length>1?'上一步我看不懂，再講一次':'這題要從哪裡開始想？']}}
  if(card)return {where:`${lesson(L)}（${L.essay?'自己答':'自己算'}）`,text,...ask(card)};
 }
 if(card)return {where:'錯題複習',...ask(card)};
 return {where:L?lesson(L):'',chips:['我今天該從哪裡開始讀？','土木技師的力學要怎麼準備？']};
}

const dlg=el('dialog','askbox',`<form method="dialog"><button class="x" aria-label="關閉">✕</button></form>
 <h2 id="ask-h">問 AI</h2><p class="note">寫下問題，複製後貼到 Claude 就能問。目前看的題目和課文會自動帶過去；圖只帶文字說明，要問圖的細節請再附一張截圖。</p>
 <div class="chips"></div>
 <label for="ask-q">你想問什麼</label><textarea id="ask-q" rows="3" placeholder="例如：為什麼要除以面積？沒寫就用上面第一個問題"></textarea>
 <p class="picked note" hidden></p>
 <div class="actions"><a class="btn" href="${HOME}" target="_blank" rel="noopener">複製並打開 Claude</a><button class="btn ghost" type="button">只複製</button></div>
 <p class="verdict" role="status"></p>
 <details><summary>看看會帶過去什麼</summary><pre tabindex="0"></pre></details>
 <p class="note">送出前都不會離開這台裝置。AI 也可能算錯，數值以本站的批改為準。</p>`);
dlg.setAttribute('aria-labelledby','ask-h');
const at=s=>dlg.querySelector(s),q=at('#ask-q'),out=at('pre'),say=at('.verdict'),go=at('a.btn');
let ctx={};
const text=()=>Ask.build({...ctx,q:q.value||ctx.chips[0]});
const paint=()=>{out.textContent=text();say.textContent=''};
const open=el('button','askbtn','問 AI');open.type='button';
open.addEventListener('click',()=>{
 // 先記下圈選的字，打開對話框後選取會消失
 const picked=String(getSelection()).trim().slice(0,500);
 ctx={...context(),picked};q.value='';
 at('.picked').hidden=!picked;at('.picked').textContent=`你圈起來的字也會帶過去：「${picked.length>40?picked.slice(0,40)+'…':picked}」`;
 at('.chips').replaceChildren(...ctx.chips.map(t=>{const b=el('button','opt',t);b.type='button';b.addEventListener('click',()=>{q.value=t;paint();q.focus()});return b}));
 at('details').open=false;paint();dlg.showModal();q.focus({preventScroll:true});
});
q.addEventListener('input',paint);
// 同步複製：接著要開新分頁，非同步的寫法會因為頁面失去焦點而失敗
function copyNow(t){
 const a=el('textarea','offscreen');a.value=t;a.readOnly=true;dlg.append(a);a.select();a.setSelectionRange(0,t.length);
 let ok=false;try{ok=document.execCommand('copy')}catch{/* 瀏覽器不支援，改用下面的方式 */}
 a.remove();return ok;
}
async function copy(t){if(copyNow(t))return true;try{await navigator.clipboard.writeText(t);return true}catch{return false}}
const failed=()=>{at('details').open=true;getSelection().selectAllChildren(out);say.textContent='這個瀏覽器不讓網頁複製。下面的文字已經選起來，請自己按複製，再貼到 Claude。'};
go.addEventListener('click',e=>{
 if(copyNow(text())){say.textContent='已複製。在 Claude 的輸入框貼上，再送出。';return}   // 連結照常打開新分頁
 e.preventDefault();copy(text()).then(ok=>{if(ok)say.innerHTML=`已複製。<a href="${HOME}" target="_blank" rel="noopener">打開 Claude</a>貼上。`;else failed()});
});
at('.btn.ghost').addEventListener('click',async()=>{if(await copy(text()))say.textContent='已複製。貼到 Claude 或其他 AI 都可以。';else failed()});
// 點對話框外面就關閉
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
document.body.append(open,dlg);document.body.classList.add('has-ask');
}
