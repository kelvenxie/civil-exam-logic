/*
 * 可重現的亂數：同一個種子永遠產生同一題，錯題複習才能重現原題。
 */
globalThis.Rand=(()=>{
// 把文字轉成 32 位元整數種子
function hash(s){let h=2166136261;for(const c of String(s)){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0}
// mulberry32 演算法，回傳出題用的小工具
function make(seed){
 let a=seed>>>0;
 const next=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 return {
  next,
  int:(lo,hi)=>lo+Math.floor(next()*(hi-lo+1)),                         // lo~hi 的整數
  step:(lo,hi,st)=>+(lo+st*Math.floor(next()*(Math.round((hi-lo)/st)+1))).toFixed(6), // 固定間隔
  pick:arr=>arr[Math.floor(next()*arr.length)]                           // 任選一個
 };
}
return {hash,make};
})();
