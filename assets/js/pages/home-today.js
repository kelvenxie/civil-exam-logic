/* 首頁：顯示今天要做什麼 */
{
const st=Progress.load(),due=Scheduler.due(st,Scheduler.dayStr()).length,todo=Lessons.tracks().map(t=>Scheduler.nextLesson(st,t)).filter(Boolean);
UI.$('today').innerHTML=(due?`<a class="btn" href="learn/review.html">複習 ${due} 題錯題</a>`:'')
 +todo.map((id,i)=>UI.start(st,id,'learn/',due||i)).join('')
 +'<a class="btn ghost" href="learn/index.html">學習地圖</a>';
}
