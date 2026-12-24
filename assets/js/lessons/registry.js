/*
 * 課程登記處：每個課程檔載入時呼叫 Lessons.add()，載入順序就是學習順序。
 */
globalThis.Lessons=(()=>{
const all=[];
return {all,add:l=>all.push(l),get:id=>all.find(l=>l.id===id),ids:()=>all.map(l=>l.id),
 // 單元名稱，依課程順序、不重複
 units:()=>[...new Set(all.map(l=>l.unit))]};
})();
