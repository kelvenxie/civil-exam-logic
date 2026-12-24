/*
 * 進度儲存：讀寫瀏覽器的 localStorage，並提供匯出、匯入。
 */
globalThis.Progress=(()=>{
const KEY='civil-exam-progress';
let memory=null;                         // 瀏覽器禁止儲存時，暫時放在記憶體
let saved=true;
const counts=()=>Object.fromEntries(Lessons.all.map(l=>[l.id,l.practice.length]));
const fresh=()=>Scheduler.empty(1+Math.floor(Math.random()*4294967290));
function load(){
 if(memory&&!saved)return memory;
 try{
  const raw=localStorage.getItem(KEY);
  const st=raw&&Scheduler.clean(JSON.parse(raw),counts());
  if(st)return st;
 }catch{/* 讀不到或格式壞掉，當成全新開始 */}
 return save(memory??fresh());
}
function save(st){
 memory=st;
 try{localStorage.setItem(KEY,JSON.stringify(st));saved=true}catch{saved=false}
 return st;
}
// 讀最新進度 → 套用規則 → 存回，避免兩個分頁互相蓋掉
const update=fn=>save(fn(load()));
// 下載進度檔
function exportFile(){
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([JSON.stringify(load(),null,1)],{type:'application/json'}));
 a.download=`土木技師學習進度-${Scheduler.dayStr()}.json`;
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
// 解析進度檔內容；格式不對回傳 null，不會動到現有進度
function parse(text){try{return Scheduler.clean(JSON.parse(text),counts())}catch{return null}}
return {load,save,update,exportFile,parse,canSave:()=>saved};
})();
