/* 學習地圖：今天要做的、課程清單、進度備份 */
{
const {$,storageNote}=UI,ids=Lessons.ids();
const show=()=>{
 const st=Progress.load(),due=Scheduler.due(st,Scheduler.dayStr()).length,todo=Lessons.tracks().map(t=>Scheduler.nextLesson(st,t)).filter(Boolean);   // 每條學習線各一課
 const done=ids.filter(i=>Scheduler.lesson(st,i).passed).length;
 $('today').innerHTML=storageNote()+(due?`<a class="btn" href="review.html">先複習 ${due} 題錯題</a>`:'')
  +(todo.map((id,i)=>UI.start(st,id,'',due||i)).join('')||'<p>目前的課程全部過關。</p>');
 $('done').textContent=`已過關 ${done} / ${ids.length} 課`;
 $('bar').style.width=`${done/ids.length*100}%`;
 const row=l=>{
  const s=Scheduler.lesson(st,l.id),open=Scheduler.unlocked(st,Lessons.track(l.id),l.id),state=s.passed?'已過關':!open?'未解鎖':todo.includes(l.id)&&(s.tries||s.steps)?'進行中':'可學習';
  const inner=`<span class="no">${l.no}</span><span class="what"><b>${l.title}</b><small>${l.goal}</small><small>約 ${l.mins} 分鐘${s.tries?`　答對 ${s.right} / ${s.tries} 題`:''}</small></span><span class="state">${state}</span>`;
  return `<li data-state="${s.passed?'done':!open?'locked':'open'}">${open?`<a href="lesson.html?id=${l.id}">${inner}</a>`:`<div>${inner}</div>`}</li>`;
 };
 // 依單元分段列出
 $('units').innerHTML=Lessons.units().map(u=>`<h2>${u}</h2><ol class="map">${Lessons.all.filter(l=>l.unit===u).map(row).join('')}</ol>`).join('');
};
$('export').addEventListener('click',Progress.exportFile);
$('import').addEventListener('change',async e=>{
 const f=e.target.files[0],out=$('import-msg');e.target.value='';if(!f)return;
 const st=Progress.parse(await f.text());
 if(!st){out.textContent='這不是本站的進度檔，現有進度沒有變動。';return}
 if(!confirm('匯入會取代這台裝置目前的進度，要繼續嗎？')){out.textContent='已取消，進度沒有變動。';return}
 Progress.save(st);show();out.textContent='匯入完成。';
});
show();
}
