/* 課程頁：看懂 → 跟著做 → 自己算（申論課是自己答） */
{
const {$,el,figure,demo,field,essayField,HOW,question,exam,storageNote}=UI,main=$('main');
const L=Lessons.get(new URLSearchParams(location.search).get('id'))??null;
const ids=L?Lessons.track(L.id):[],near=d=>Lessons.get(ids[ids.indexOf(L.id)+d]),after=L&&near(1);
if(!L)main.innerHTML='<h1>找不到這一課</h1><p><a href="index.html">回學習地圖選一課</a></p>';
else if(!Scheduler.unlocked(Progress.load(),ids,L.id)){
 const prev=near(-1);
 main.innerHTML=`<h1>${L.title}</h1><p>這一課還沒開放。先在「${prev.title}」連續答對 3 題就會解鎖。</p><p><a class="btn" href="lesson.html?id=${prev.id}#practice">去練「${prev.title}」</a></p>`;
}else{
 document.title=`${L.title}｜土木技師學習`;
 const TABS=[['see','看懂'],['guide','跟著做'],['practice',L.essay?'自己答':'自己算']];
 main.innerHTML=`<span class="tag">第 ${L.no} 課</span><h1>${L.title}</h1><p class="goal">${L.goal}</p>${storageNote()}
  <div class="tabs" role="tablist" aria-label="學習步驟">${TABS.map(([k,t])=>`<button role="tab" id="tab-${k}" aria-controls="p-${k}">${t}</button>`).join('')}</div>
  ${TABS.map(([k])=>`<section id="p-${k}" role="tabpanel" aria-labelledby="tab-${k}"></section>`).join('')}`;
 const show=(k,focus)=>{for(const [t] of TABS){const on=t===k,b=$(`tab-${t}`);b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;$(`p-${t}`).hidden=!on;if(on&&focus)b.focus()}};
 const fromHash=()=>show(TABS.some(([k])=>'#'+k===location.hash)?location.hash.slice(1):'see');
 const go=k=>{history.replaceState(null,'','#'+k);show(k);scrollTo(0,0)};
 TABS.forEach(([k],i)=>{
  $(`tab-${k}`).addEventListener('click',()=>{history.replaceState(null,'','#'+k);show(k)});
  $(`tab-${k}`).addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){const n=TABS[(i+d+3)%3][0];history.replaceState(null,'','#'+n);show(n,true)}});
 });
 addEventListener('hashchange',fromHash);

 // 插圖加一句說明
 const picture=(box,c)=>{figure(box,{...c,aria:c.cap.replace(/<[^>]+>/g,'')});box.append(el('figcaption','',c.cap));return box};

 // ① 看懂
 {
  const p=$('p-see'),g=el('div','two'),left=el('div','prose',L.see.replace(/\[\[(\w+)\]\]/g,'<figure class="pic" data-pic="$1"></figure>')),right=el('div','sticky');
  g.append(left,right);p.append(g);demo(right,L.demo);
  // 講解裡的 [[名稱]] 換成插圖
  left.querySelectorAll('[data-pic]').forEach(f=>picture(f,L.pics[f.dataset.pic]));
  L.think.forEach((t,i)=>{
   const f=el('fieldset','think',`<legend>想一想：${t.q}</legend>`),out=el('p','msg');out.setAttribute('aria-live','polite');
   t.opts.forEach((o,j)=>{const b=el('button','opt',o);b.type='button';
    b.addEventListener('click',()=>{f.querySelectorAll('.opt').forEach(x=>delete x.dataset.state);b.dataset.state=j===t.a?'ok':'no';out.textContent=(j===t.a?'對。':'不是這個。')+(j===t.a?t.why:'再想一下，或拖動滑桿觀察。')});f.append(b)});
   f.append(out);p.append(f);
  });
  const b=el('button','btn','下一步：跟著做一題');b.type='button';b.addEventListener('click',()=>go('guide'));p.append(b);
 }
 // ② 跟著做：一次只出現一步，可以回上一步或整題重來
 {
  const p=$('p-guide'),g=el('div','two'),left=el('div','sticky'),right=el('div');
  left.append(el('p','prompt',L.guide.prompt));figure(left,L.guide.fig);g.append(left,right);p.append(g);
  const button=(cls,label,fn)=>{const b=el('button',cls,label);b.type='button';b.addEventListener('click',fn);return b};
  // 捲到最後一塊；有輸入框就順便把游標放進去
  const reveal=()=>{const x=right.lastElementChild;x.querySelector('input,textarea,.choice')?.focus({preventScroll:true});x.scrollIntoView({block:'nearest'})};
  // 回到第 i 步：清掉那一步和後面的內容，重新作答
  const back=i=>{while(right.children.length>i)right.lastElementChild.remove();step(i);reveal()};
  // 往回走的按鈕，第 1 步不用顯示
  const nav=i=>i?[button('btn ghost','上一步',()=>back(i-1)),button('btn ghost','全部重來',()=>back(0))]:[];
  const step=i=>{
   if(i>=L.guide.steps.length){
    Progress.update(s=>Scheduler.stepsDone(s,L.id));
    const end=el('div','solution',`<h3>這題完成了</h3><p>${L.essay?'接下來換你自己答。不看課文，先想再點。':'接下來換你自己算。數字每次都不同，準備好紙筆和計算機。'}</p>`),row=el('div','actions');
    if(L.guide.doneFig)figure(end,L.guide.doneFig);
    row.append(button('btn',L.essay?'開始自己答':'開始自己算',()=>go('practice')),...nav(i));end.append(row);right.append(end);return;
   }
   const s=L.guide.steps[i],label=`<b>第 ${i+1} 步</b>　${s.ask}`,f=s.kind?essayField(s,label):field({...s,label}),form=el('form','panel step'),row=el('div','actions'),hint=el('ol','hints');
   // 這一步在問圖上的哪裡：放在題目和輸入框中間
   const pic=L.guide.figs?.[i];
   if(pic)f.box.firstElementChild.after(picture(el('figure','pic'),pic));
   form.noValidate=true;hint.setAttribute('aria-live','polite');hint.setAttribute('aria-label','提示');
   const ok=el('button','btn',s.kind==='recall'?'寫好了，對照要點':'確認');
   let n=0;
   const done=()=>{
    f.lock();row.remove();
    // 看過的提示收起來，隨時可以再展開
    if(n){const d=el('details','hintbox','<summary>再看一次提示</summary>');d.append(hint);form.append(d)}else hint.remove();
    form.append(el('p','why',s.why));step(i+1);reveal();
   };
   // 提示一個一個加上去，前面的會留著
   const more=()=>{if(n<s.hints.length){hint.append(el('li','',s.hints[n++]));if(n===s.hints.length)h.textContent='直接看這一步'}else{f.reveal();done()}};
   const h=button('btn ghost','給我提示',more);
   row.append(ok,h,...nav(i));form.append(f.box,row,hint);right.append(form);
   form.addEventListener('submit',e=>{e.preventDefault();const r=f.grade();if(r==='wait'){ok.textContent='對完了';h.hidden=true}else if(r==='ok'||r==='end')done();else if(r==='no'&&n===0)more()});
  };
  step(0);
 }
 // ③ 自己算
 {
  const p=$('p-practice'),head=el('div','streak'),area=el('div');p.append(head,area);
  const status=()=>{
   const s=Scheduler.lesson(Progress.load(),L.id),n=Math.min(s.streak,Scheduler.PASS);
   head.innerHTML=`<p><span class="dots" aria-hidden="true">${[0,1,2].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')}</span>連續答對 <b>${n}</b> / 3</p><p class="note">${s.passed?`已過關（${s.passed}）。${after?'可以繼續練習，或前往下一課。':'這條學習線目前的課都完成了。'}`:'三種題型各對一次就過關。答錯會重新累計，但題目會換新。'}</p>${s.passed&&after?`<p class="onward"><a class="btn" href="lesson.html?id=${after.id}">第 ${after.no} 課：${after.title}</a></p>`:''}`;
  };
  const ask=()=>{
   area.replaceChildren();
   const cur=Scheduler.current(Progress.load(),L.id,L.practice.length),t=L.practice[cur.gen],q=t.make(Rand.make(cur.seed));
   question(area,q,{title:`${t.name}　${HOW[q.kind]??'先在紙上算完，再填答案'}`,
    onFirst:ok=>{Progress.update(s=>Scheduler.answer(s,L.id,cur,ok,Scheduler.dayStr()));status()},
    next:{label:'下一題',go:()=>{ask();p.scrollIntoView({block:'start'});area.querySelector('input,textarea,.choice').focus({preventScroll:true})}}});
  };
  status();ask();
  if(L.exam)exam(p,L.exam,L.id);
 }
 fromHash();
}
}
