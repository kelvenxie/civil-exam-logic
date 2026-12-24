/*
 * 介面元件：圖、互動示範、題目卡（計算題與申論題）、考古題計時。課程頁和複習頁共用。
 */
globalThis.UI=(()=>{
const $=id=>document.getElementById(id);
// 建立元素：el('div','class 名','HTML 內容')，內容只放自己寫的教材
const el=(tag,cls='',html='')=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html)e.innerHTML=html;return e};
let uid=0;

// 放一張圖，寬度改變時自動重畫；回傳重畫函式
function figure(parent,fig){
 const box=el('div','fig');
 box.innerHTML=`<svg height="${typeof fig.h==='function'?0:fig.h}" role="img"></svg>`;parent.append(box);
 const svg=box.firstChild;svg.setAttribute('aria-label',fig.aria);
 // 高度可以是固定數字，也可以是「依寬度算高度」的函式
 const draw=()=>{const W=svg.clientWidth;if(!W)return;if(typeof fig.h==='function')svg.setAttribute('height',Math.round(fig.h(W)));svg.innerHTML=fig.draw(W)};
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
 return {box,input,focus:o=>input.focus(o),
  reveal(){input.value=Beam.num(f.answer,f.d);this.grade()},
  grade(){const r=Grader.grade(input.value,f);box.dataset.state=r.state;msg.textContent=r.state==='ok'?'正確':r.say;return r.state},
  lock(){input.readOnly=true;box.querySelector('.sign').disabled=true}};
}
/* ---- 申論題的三種作答元件，用法和 field 相同 ----
 * grade() 回傳 ok 對、no 不對可再試、blank 還沒作答、wait 等作答者對照要點、end 不對而且不能再試 */
const shell=(cls,label)=>{const box=el('div','field',`<p class="ask">${label}</p>`),body=el('div',cls),msg=el('p','msg');msg.setAttribute('aria-live','polite');box.append(body,msg);
 return {box,body,say:(state,t)=>{box.dataset.state=state;msg.textContent=t;return state}}};
// ① 排順序：依序點選，再點一次取消
function orderField(q,label){
 const {box,body,say}=shell('choices',label);let seq=[];
 const btn=q.items.map((x,i)=>{const b=el('button','choice',`<i></i><span>${x.t}</span>`);b.type='button';
  b.addEventListener('click',()=>{seq=seq.includes(i)?seq.filter(v=>v!==i):[...seq,i];say('','');paint()});return b});
 const paint=()=>btn.forEach((b,i)=>{const n=seq.indexOf(i);b.firstChild.textContent=n<0?'':n+1;b.setAttribute('aria-pressed',n>=0)});
 body.append(...q.shown.map(i=>btn[i]));paint();
 return {box,focus:o=>body.firstChild.focus(o),
  reveal(){seq=q.items.map((_,i)=>i);paint();say('ok','')},
  grade(){
   const g=Essay.gradeOrder(q,seq);
   if(g.state==='blank')return say('blank',`還有 ${q.items.length-seq.length} 個步驟沒排。`);
   if(g.state==='ok')return say('ok','順序正確');
   const t=q.items[seq[g.at]].t;seq=seq.slice(0,g.at);paint();   // 保留前面排對的，後面重排
   return say('no',`${g.at?`前 ${g.at} 步對了，`:''}第 ${g.at+1} 步不是「${t}」，在它之前還有別的步驟。`)},
  lock(){btn.forEach(b=>{b.disabled=true});if(box.dataset.state==='ok')body.append(...btn)}};
}
// ② 挑要點：複選
function pickField(q,label){
 const {box,body,say}=shell('choices',label),id=++uid;
 const row=q.opts.map((o,i)=>{const l=el('label','choice',`<input type="checkbox" id="pick-${id}-${i}"><span>${o.t}</span>`);l.addEventListener('change',()=>say('',''));body.append(l);return l}),cb=row.map(l=>l.firstChild);
 return {box,focus:o=>cb[0].focus(o),
  reveal(){cb.forEach((c,i)=>{c.checked=q.opts[i].ok});say('ok','')},
  grade(){
   const g=Essay.gradePick(q,cb.flatMap((c,i)=>c.checked?[i]:[]));
   if(g.state==='blank')return say('blank','至少選一個。');
   if(g.state==='ok')return say('ok','全部選對');
   const x=g.extra[0];
   return say('no',(x==null?'':`「${q.opts[x].t}」不對：${q.opts[x].why}`)+(g.miss?`${x==null?'選到的都對，但':'另外'}還有 ${g.miss} 個對的沒選。`:''))},
  lock(){row.forEach((l,i)=>{cb[i].disabled=true;l.dataset.state=q.opts[i].ok?'ok':'no'})}};
}
// 要點清單：每點一個勾選框
function checklist(points,got,change=()=>{}){
 const box=el('div','choices'),id=++uid;
 const cb=points.map((p,i)=>{const l=el('label','choice',`<input type="checkbox" id="pt-${id}-${i}"${got[i]?' checked':''}><span>${Essay.line(p)}</span>`);box.append(l);l.firstChild.addEventListener('change',change);return l.firstChild});
 return {box,cb,got:()=>cb.map(c=>c.checked)};
}
// ③ 默寫：先寫關鍵詞，再對照要點確認
function recallField(q,label){
 const {box,body,say}=shell('recall',label),id=`txt-${++uid}`,t=el('textarea');let list=null;
 t.id=id;t.rows=6;t.setAttribute('aria-label','寫下關鍵詞');t.placeholder='不看課文，一行寫一點，寫關鍵詞就好';body.append(t);
 const compare=()=>{if(list)return;t.readOnly=true;list=checklist(q.points,Essay.hits(q.points,t.value));body.append(el('p','note','已經依關鍵詞先幫你勾好。系統只認得字，請自己對一遍：意思有寫到就勾，沒寫到就取消。'),list.box)};
 return {box,focus:o=>t.focus(o),
  reveal(){compare();say('','')},
  grade(){
   if(!list){if(Essay.norm(t.value).length<4)return say('blank','先寫下你想得到的關鍵詞，再對照要點。');compare();return say('wait','')}
   const g=Essay.gradeRecall(q.points,list.got()),s=`寫到 ${g.n} / ${g.total} 點`;
   return g.ok?say('ok',`${s}，必寫的都有。`):say('end',`${s}${g.must?`，必寫的少了 ${g.must} 點`:'，還不到七成'}。`)},
  lock(){t.readOnly=true;list?.cb.forEach(c=>{c.disabled=true})},
  // 對照過要點之後，詳解只列漏掉的
  missed:()=>{if(!list)return null;const g=list.got();return q.points.filter((_,i)=>!g[i]).map(Essay.line)}};
}
const essayField=(q,label='')=>({order:orderField,pick:pickField,recall:recallField})[q.kind](q,label);
const HOW={order:'依先後順序點選',pick:'對的全部選起來',recall:'不看課文，寫出關鍵詞'};

// 題目卡。onFirst(對或錯) 只在第一次有效作答時呼叫一次；next＝{label,go}
function question(parent,q,{title,onFirst,next}){
 const card=el('div','panel qcard',`<p class="qtitle">${title}</p><p class="prompt">${q.prompt}</p>`);parent.append(card);
 if(q.fig)figure(card,q.fig);
 const form=el('form','answers'),fields=q.kind?[essayField(q,HOW[q.kind])]:q.fields.map(field),row=el('div','actions'),note=el('p','verdict');
 form.noValidate=true;note.setAttribute('role','status');
 const ok=el('button','btn',q.kind==='recall'?'寫好了，對照要點':'對答案'),give=el('button','btn ghost','看詳解（算答錯）');give.type='button';
 row.append(ok,give);form.append(...fields.map(f=>f.box),row,note);card.append(form);
 let first=null;
 const finish=()=>{
  fields.forEach(f=>f.lock());row.remove();
  const miss=fields[0].missed?.(),lines=miss??q.solution;
  const s=el('div','solution',`<h3>${miss?(miss.length?'這次漏掉的':'要點都寫到了'):'詳解'}</h3><ol>${lines.map(x=>`<li>${x}</li>`).join('')}</ol>`);card.append(s);
  if(q.solFig)figure(s,q.solFig);
  const n=el('button','btn',next.label);n.type='button';n.addEventListener('click',next.go);s.append(n);
 };
 const count=good=>{if(first===null){first=good;onFirst(good)}};
 form.addEventListener('submit',e=>{
  e.preventDefault();
  const st=fields.map(f=>f.grade());
  // 默寫的第一次送出只是打開要點對照，還不計分
  if(st[0]==='wait'){ok.textContent='對完了，算成績';give.hidden=true;note.textContent='';return}
  // 沒填完或看不懂的輸入不算作答
  if(st.some(s=>s==='blank'||s==='bad')){note.textContent=q.kind?'還沒作答完，這次不計分。':'先把每一格都填好數字，這次不計分。';return}
  if(st[0]==='end'){count(false);note.textContent='這題沒過，第 3 天會再出現。把漏掉的抄一次最有用。';finish();return}
  const good=st.every(s=>s==='ok');count(good);
  if(good){note.textContent=q.kind==='recall'?'這題過了。':first?'全部答對。':'這次對了。第一次答錯，所以連續答對要重新累計。';finish()}
  else{note.textContent='還有地方不對。照提示修正後再試一次，或直接看詳解。';give.textContent='看詳解';fields[st.indexOf('no')].focus()}
 });
 give.addEventListener('click',()=>{count(false);if(q.kind&&q.kind!=='recall')fields[0].reveal();note.textContent=q.kind?'看完把詳解蓋起來，自己說一遍。這題第 3 天會再出現。':'照著詳解在紙上重做一次，這題第 3 天會再出現。';finish()});
 return card;
}
// 考古題計時手寫：寫在紙上，寫完自己對照要點，不影響過關。list＝[{y,q,mins,parts:[{h,points}]}…]
function exam(parent,list,key){
 const box=el('div','panel qcard exams'),id=`exam-${++uid}`,store='civil-exam-timer';let tick=0;
 // 計時起點存在分頁裡，手機螢幕關掉再打開也不會歸零
 const saved=()=>{try{const s=JSON.parse(sessionStorage.getItem(store));return s?.key===key&&list[s.i]&&Number.isFinite(s.t)?s:null}catch{return null}};
 const keep=s=>{try{s?sessionStorage.setItem(store,JSON.stringify({key,...s})):sessionStorage.removeItem(store)}catch{/* 不能儲存就只在畫面上計時 */}};
 box.append(el('h3','','考古題：計時手寫'),el('p','note','拿紙筆照考試的方式寫一題，寫完再對照要點。這裡不影響過關。'));
 const sel=el('select','',list.map((x,i)=>`<option value="${i}">${x.y}（${x.mins} 分鐘）</option>`).join('')),lab=el('label','','選一題');sel.id=id;lab.htmlFor=id;
 const body=el('div');box.append(lab,sel,body);parent.append(box);
 const compare=x=>{
  clearInterval(tick);keep(null);sel.disabled=false;
  const all=x.parts.flatMap(p=>p.points),sum=el('p','verdict'),ls=x.parts.map(p=>({h:p.h,c:checklist(p.points,[],()=>total())}));
  const total=()=>{const g=Essay.gradeRecall(all,ls.flatMap(l=>l.c.got()));sum.textContent=`寫到 ${g.n} / ${g.total} 點${g.must?`，必寫的還少 ${g.must} 點`:'，必寫的都有'}${g.ok?'。達到練習標準。':'。'}`};
  sum.setAttribute('role','status');
  body.replaceChildren(el('p','prompt',x.q),el('p','note','有寫到的打勾。這是照規範和工程實務整理的參考要點，不是考選部公布的評分標準。'),...ls.flatMap(l=>[el('h4','',l.h),l.c.box]),sum);total();
  const again=el('button','btn ghost','重寫一次');again.type='button';again.addEventListener('click',()=>ready(x));const row=el('div','actions');row.append(again);body.append(row);
 };
 const ready=x=>{
  clearInterval(tick);const go=el('button','btn',`開始計時 ${x.mins} 分鐘`),peek=el('button','btn ghost','不計時，直接看要點'),row=el('div','actions');go.type=peek.type='button';row.append(go,peek);
  go.addEventListener('click',()=>{const s={i:+sel.value,t:Date.now()};keep(s);run(x,s.t)});peek.addEventListener('click',()=>compare(x));
  body.replaceChildren(el('p','prompt',x.q),row);
 };
 const run=(x,t)=>{
  clearInterval(tick);sel.disabled=true;
  const clock=el('p','clock'),end=el('button','btn','寫完了，對照要點'),stop=el('button','btn ghost','取消計時'),row=el('div','actions');end.type=stop.type='button';row.append(end,stop);clock.setAttribute('role','timer');
  const show=()=>{const s=Math.round(x.mins*60-(Date.now()-t)/1000),a=Math.abs(s);clock.textContent=`${s<0?'超過 ':'剩 '}${Math.floor(a/60)}:${String(a%60).padStart(2,'0')}`;clock.classList.toggle('over',s<0)};
  end.addEventListener('click',()=>compare(x));stop.addEventListener('click',()=>{keep(null);sel.disabled=false;ready(x)});
  body.replaceChildren(el('p','prompt',x.q),clock,row);show();tick=setInterval(show,500);
 };
 sel.addEventListener('change',()=>ready(list[+sel.value]));
 const s=saved();if(s){sel.value=s.i;run(list[s.i],s.t)}else ready(list[0]);
}
const storageNote=()=>Progress.canSave()?'':'<p class="warn">這個瀏覽器不允許儲存資料，關掉頁面後進度會消失。</p>';
// 「開始／繼續第 n 課」按鈕；ghost 為真時用次要樣式
const start=(st,id,base,ghost)=>{const l=Lessons.get(id),s=Scheduler.lesson(st,id);return `<a class="btn ${ghost?'ghost':''}" href="${base}lesson.html?id=${id}${s.steps?'#practice':''}">${s.tries||s.steps?'繼續':'開始'}第 ${l.no} 課：${l.title}</a>`};
return {start,$,el,figure,demo,field,essayField,HOW,question,exam,storageNote};
})();
