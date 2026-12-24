/*
 * 批改：把輸入文字轉成數字、判斷對錯，並找出常見錯因。
 * 全部是純函式，瀏覽器和 node 測試共用。
 */
globalThis.Grader=(()=>{
// 解析輸入：接受全形數字、千分位逗號、各種負號、分數（3/4）、度分秒（120°15′30″，換成十進位度數）
function parse(text){
 const s=String(text??'').normalize('NFKC').replace(/[−–—]/g,'-').replace(/[,\s]/g,'');
 const a=s.match(/^([+-]?)(\d+(?:\.\d+)?)[°度](?:(\d+(?:\.\d+)?)['′’分])?(?:(\d+(?:\.\d+)?)(?:["″”秒]|['′’]{2}))?$/);
 if(a)return (a[1]==='-'?-1:1)*(+a[2]+(+(a[3]??0))/60+(+(a[4]??0))/3600);
 const n='[+-]?(?:\\d+\\.?\\d*|\\.\\d+)(?:e[+-]?\\d+)?';
 const m=s.match(new RegExp(`^(${n})(?:/(${n}))?$`,'i'));
 if(!m)return null;
 const v=m[2]===undefined?+m[1]:+m[1]/+m[2];
 return Number.isFinite(v)?v:null;
}
// 容許誤差：答案的 0.5%，或四捨五入到指定小數位的誤差，取較大者。
// 坐標、方位角、高程這類「數字大但要求準」的答案，用 f.tol 指定固定的容許誤差
const tolerance=f=>f.tol??Math.max(Math.abs(f.answer)*.005,.5*10**-(f.d??2)*1.02);
const near=(v,target,f)=>Math.abs(v-target)<=tolerance({...f,answer:target});

// 批改一格。f＝{answer,d,tol?,traps:[{v,say}]}，回傳 {state:'blank'|'bad'|'ok'|'no',say}
function grade(text,f){
 if(String(text??'').trim()==='')return {state:'blank',say:'這格還沒填。'};
 const v=parse(text);
 if(v===null)return {state:'bad',say:'看不懂這個數字，只填數值就好，不用寫單位。'};
 if(near(v,f.answer,f))return {state:'ok',say:''};
 for(const t of f.traps??[])if(near(v,t.v,f))return {state:'no',say:t.say};
 if(f.answer!==0&&v!==0){
  if(near(-v,f.answer,f))return {state:'no',say:'大小對了，正負號相反。檢查方向的規定。'};
  for(const p of [1,2,3,4,5,6])for(const q of [10**p,10**-p])
   if(near(v*q,f.answer,f))return {state:'no',say:`差了 ${(10**p).toLocaleString('en-US')} 倍，檢查單位換算或小數點。`};
  if(near(v*2,f.answer,f)||near(v/2,f.answer,f))return {state:'no',say:'剛好差 2 倍，檢查有沒有漏掉或多乘 ½。'};
 }
 return {state:'no',say:'數值不對，回頭檢查列式。'};
}
return {parse,tolerance,grade};
})();
