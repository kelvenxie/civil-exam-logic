/*
 * 課程登記處：每個課程檔載入時呼叫 Lessons.add()，載入順序就是學習順序。
 */
globalThis.Lessons=(()=>{
const all=[];
// 學習線：預設是主線；課程寫了 track 就自成一條，從該線第一課開始學，不必先過完主線
const tracks=()=>[...new Set(all.map(l=>l.track??''))].map(t=>all.filter(l=>(l.track??'')===t).map(l=>l.id));
return {all,add:l=>all.push(l),get:id=>all.find(l=>l.id===id),ids:()=>all.map(l=>l.id),
 tracks,track:id=>tracks().find(t=>t.includes(id))??[],
 // 單元名稱，依課程順序、不重複
 units:()=>[...new Set(all.map(l=>l.unit))]};
})();
