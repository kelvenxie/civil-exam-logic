/* 錯題複習：把今天到期的錯題一題一題重做 */
{
const {$,el,question,storageNote}=UI,main=$('main');
const show=()=>{
 const st=Progress.load(),today=Scheduler.dayStr(),list=Scheduler.due(st,today);
 main.innerHTML=`<h1>錯題複習</h1>${storageNote()}`;
 if(!list.length){
  const next=st.wrong.map(w=>w.due).sort()[0];
  main.append(el('p','goal',next?`今天沒有到期的錯題。下一次複習是 ${next}，共有 ${st.wrong.length} 題在等。`:'目前沒有錯題。練習時答錯的題目會自動排進來。'),el('p','','<a class="btn" href="index.html">回學習地圖</a>'));return;
 }
 const w=list[0],l=Lessons.get(w.lesson),t=l.practice[w.gen],what=l.essay?'題目':'數字';
 main.append(el('p','goal',`今天還有 <b>${list.length}</b> 題。${w.stage?`這題換了${what}，答對就從清單移除。`:`這是你答錯的原題，答對後第 14 天換${what}再考一次。`}`));
 question(main,t.make(Rand.make(w.seed)),{title:`第 ${l.no} 課　${t.name}`,
  onFirst:ok=>Progress.update(s=>Scheduler.review(s,w,ok,today)),
  next:{label:list.length>1?'下一題':'完成',go:()=>{show();scrollTo(0,0)}}});
};
show();
}
