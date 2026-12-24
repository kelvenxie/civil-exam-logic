/* 首頁：顯示今天要做什麼 */
{
const st=Progress.load(),ids=Lessons.ids(),due=Scheduler.due(st,Scheduler.dayStr()).length,id=Scheduler.nextLesson(st,ids),l=id&&Lessons.get(id);
const s=l&&Scheduler.lesson(st,id);
UI.$('today').innerHTML=(due?`<a class="btn" href="learn/review.html">複習 ${due} 題錯題</a>`:'')
 +(l?`<a class="btn ${due?'ghost':''}" href="learn/lesson.html?id=${id}${s.steps?'#practice':''}">${s.tries||s.steps?'繼續':'開始'}第 ${l.no} 課：${l.title}</a>`:'')
 +'<a class="btn ghost" href="learn/index.html">學習地圖</a>';
}
