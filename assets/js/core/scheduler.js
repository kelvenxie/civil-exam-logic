/*
 * 學習規則：過關條件、解鎖、錯題複習日期。全部是純函式，不碰瀏覽器。
 * 規則：每課 3 種題型輪流出，連續答對 3 題（剛好每種各一題）才過關。
 *       錯題第 3 天重做原題，第 14 天換數字再做，兩次都對才移除；中途答錯就重來。
 */
globalThis.Scheduler=(()=>{
const PASS=3,DAYS=[3,11];               // 第 3 天；再過 11 天＝第 14 天
const LIMIT=99999;
const pad=n=>String(n).padStart(2,'0');
// 本地日期字串，不用 toISOString，避免台北時間早上 8 點前算成前一天
const dayStr=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const addDays=(s,n)=>{const [y,m,d]=s.split('-').map(Number);return dayStr(new Date(y,m-1,d+n))};

const empty=(salt=1)=>({v:1,salt,lessons:{},wrong:[]});
const blank=()=>({turn:0,streak:0,right:0,tries:0,steps:false,passed:null});
const lesson=(st,id)=>st.lessons[id]??blank();

// 目前這一題的題型編號與種子（重新整理頁面仍是同一題）
const current=(st,id,genCount)=>{const t=lesson(st,id).turn;return {gen:t%genCount,seed:Rand.hash(`${st.salt}|${id}|${t}`)}};

// 記錄練習題的第一次作答
function answer(st,id,cur,ok,today){
 const l={...lesson(st,id)};
 l.turn++;l.tries++;
 if(ok){l.right++;l.streak++}else l.streak=0;
 if(!l.passed&&l.streak>=PASS)l.passed=today;
 // 同一題型只留最近一次的錯題，避免清單越積越長
 const wrong=ok?st.wrong:[...st.wrong.filter(w=>!(w.lesson===id&&w.gen===cur.gen)),{lesson:id,gen:cur.gen,seed:cur.seed,stage:0,due:addDays(today,DAYS[0])}];
 return {...st,lessons:{...st.lessons,[id]:l},wrong};
}
// 記錄錯題複習結果
function review(st,item,ok,today){
 const rest=st.wrong.filter(w=>!(w.lesson===item.lesson&&w.gen===item.gen));
 if(ok&&item.stage>=1)return {...st,wrong:rest};
 const next=ok?{...item,stage:1,seed:Rand.hash(`${item.seed}|again`),due:addDays(today,DAYS[1])}
              :{...item,stage:0,due:addDays(today,DAYS[0])};
 return {...st,wrong:[...rest,next]};
}
const stepsDone=(st,id)=>({...st,lessons:{...st.lessons,[id]:{...lesson(st,id),steps:true}}});
const due=(st,today)=>st.wrong.filter(w=>w.due<=today).sort((a,b)=>a.due<b.due?-1:a.due>b.due?1:0);
// ids＝同一條學習線的課（Lessons.track）。第一課永遠開放；之後要前一課過關
const unlocked=(st,ids,id)=>{const i=ids.indexOf(id);return i===0||(i>0&&!!lesson(st,ids[i-1]).passed)};
const nextLesson=(st,ids)=>ids.find(id=>!lesson(st,id).passed)??null;

// 清理匯入或讀回的資料：只留認得的欄位，格式不對就回傳 null
function clean(raw,genCounts){
 if(!raw||typeof raw!=='object'||raw.v!==1||typeof raw.lessons!=='object'||!raw.lessons||!Array.isArray(raw.wrong))return null;
 const int=(x,max=LIMIT)=>Number.isInteger(x)&&x>=0?Math.min(x,max):0;
 const date=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)?x:null;
 const has=id=>Object.hasOwn(genCounts,id);
 const st=empty(int(raw.salt,4294967295)||1);
 for(const [id,l] of Object.entries(raw.lessons))if(has(id)&&l&&typeof l==='object')
  st.lessons[id]={turn:int(l.turn),streak:int(l.streak),right:int(l.right),tries:int(l.tries),steps:l.steps===true,passed:date(l.passed)};
 for(const w of raw.wrong)if(w&&has(w.lesson)&&Number.isInteger(w.gen)&&w.gen>=0&&w.gen<genCounts[w.lesson]&&date(w.due)
   &&!st.wrong.some(x=>x.lesson===w.lesson&&x.gen===w.gen))
  st.wrong.push({lesson:w.lesson,gen:w.gen,seed:int(w.seed,4294967295),stage:w.stage===1?1:0,due:w.due});
 return st;
}
return {PASS,dayStr,addDays,empty,lesson,current,answer,review,stepsDone,due,unlocked,nextLesson,clean};
})();
