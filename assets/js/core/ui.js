/*
 * 介面元件：圖、互動示範、題目卡。課程頁和複習頁共用。
 */
globalThis.UI=(()=>{
const $=id=>document.getElementById(id);
// 建立元素：el('div','class 名','HTML 內容')，內容只放自己寫的教材
const el=(tag,cls='',html='')=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html)e.innerHTML=html;return e};
let uid=0;

// 放一張圖，寬度改變時自動重畫；回傳重畫函式
function figure(parent,fig){
 const box=el('div','fig');
 box.innerHTML=`<svg height="${fig.h}" role="img"></svg>`;parent.append(box);
 const svg=box.firstChild;svg.setAttribute('aria-label',fig.aria);
 const draw=()=>{if(svg.clientWidth)svg.innerHTML=fig.draw(svg.clientWidth)};
 new ResizeObserver(draw).observe(svg);
 return draw;
}
// 互動示範：滑桿＋圖＋讀數
function demo(parent,d){
 const box=el('div','panel'),v=Object.fromEntries(d.ctl.map(c=>[c.id,c.v]));parent.append(box);
 const redraw=figure(box,{...d,draw:W=>d.draw(v,W)}),ctl=el('div','ctl'),read=el('div','read');
 const show=c=>`${v[c.id].toFixed(c.d??(c.step<1?1:0))}${c.unit?' '+c.unit:''}`;
 for(const c of d.ctl){
  const id=`demo-${c.id}`,item=el('div','',`<label for="${id}">${c.label}：<span>${show(c)}</span></label><input id="${id}" type="range" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.v}">`);
  item.querySelector('input').addEventListener('input',e=>{v[c.id]=+e.target.value;item.querySelector('span').textContent=show(c);redraw();read.innerHTML=d.read(v)});
  ctl.append(item);
 }
 read.innerHTML=d.read(v);box.append(ctl,read);
}
// 一格數字輸入：標籤、輸入框、±、單位、提示訊息
function field(f){
 const id=`ans-${++uid}`,box=el('div','field',`<label for="${id}">${f.label}</label><div class="entry"><input id="${id}" type="text" inputmode="decimal" autocomplete="off" aria-describedby="${id}-m"><button type="button" class="sign" aria-label="切換正負號">±</button><span class="unit">${f.unit}</span></div><p class="msg" id="${id}-m" aria-live="polite"></p>`);
 const input=box.querySelector('input'),msg=box.querySelector('.msg');
 // 手機數字鍵盤沒有負號，用 ± 鍵切換
 box.querySelector('.sign').addEventListener('click',()=>{const s=input.value.trim();input.value=/^[-−]/.test(s)?s.slice(1):'-'+s;input.focus()});
 return {box,input,
  grade(){const r=Grader.grade(input.value,f);box.dataset.state=r.state;msg.textContent=r.state==='ok'?'正確':r.say;return r.state},
  lock(){input.readOnly=true;box.querySelector('.sign').disabled=true}};
}
// 題目卡。onFirst(對或錯) 只在第一次有效作答時呼叫一次；next＝{label,go}
function question(parent,q,{title,onFirst,next}){
 const card=el('div','panel qcard',`<p class="qtitle">${title}</p><p class="prompt">${q.prompt}</p>`);parent.append(card);
 if(q.fig)figure(card,q.fig);
 const form=el('form','answers'),fields=q.fields.map(field),row=el('div','actions'),note=el('p','verdict');
 form.noValidate=true;note.setAttribute('role','status');
 const ok=el('button','btn','對答案'),give=el('button','btn ghost','看詳解（算答錯）');give.type='button';
 row.append(ok,give);form.append(...fields.map(f=>f.box),row,note);card.append(form);
 let first=null;
 const finish=()=>{
  fields.forEach(f=>f.lock());row.remove();
  const s=el('div','solution',`<h3>詳解</h3><ol>${q.solution.map(x=>`<li>${x}</li>`).join('')}</ol>`);card.append(s);
  if(q.solFig)figure(s,q.solFig);
  const n=el('button','btn',next.label);n.type='button';n.addEventListener('click',next.go);s.append(n);
 };
 const count=good=>{if(first===null){first=good;onFirst(good)}};
 form.addEventListener('submit',e=>{
  e.preventDefault();
  const st=fields.map(f=>f.grade());
  // 沒填完或看不懂的輸入不算作答
  if(st.some(s=>s==='blank'||s==='bad')){note.textContent='先把每一格都填好數字，這次不計分。';return}
  const good=st.every(s=>s==='ok');count(good);
  if(good){note.textContent=first?'全部答對。':'這次對了。第一次答錯，所以連續答對要重新累計。';finish()}
  else{note.textContent='還有地方不對。照提示修正後再試一次，或直接看詳解。';give.textContent='看詳解';fields[st.indexOf('no')].input.focus()}
 });
 give.addEventListener('click',()=>{count(false);note.textContent='照著詳解在紙上重做一次，這題第 3 天會再出現。';finish()});
 return card;
}
const storageNote=()=>Progress.canSave()?'':'<p class="warn">這個瀏覽器不允許儲存資料，關掉頁面後進度會消失。</p>';
return {$,el,figure,demo,field,question,storageNote};
})();
