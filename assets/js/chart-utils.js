/*
 * 共用函式：每個示範都會用到的小工具，統一放在全域物件 ChartUtils。
 * 使用一般 script（不是 ES module），直接雙擊 HTML 檔也能執行。
 */
window.ChartUtils=(()=>{
// 用 id 取得頁面元素
const $=i=>document.getElementById(i);
// 讀取 base.css 裡的顏色變數
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
// 數字格式化：v＝數值，d＝小數位數
const fmt=(v,d=1)=>Number(v).toLocaleString('zh-TW',{minimumFractionDigits:d,maximumFractionDigits:d});
// 取得目前配色，畫 SVG 時使用（add＝藍色的加，sub＝橘色的減）
const colors=()=>({ink:css('--ink'),mut:css('--mut'),add:css('--add'),sub:css('--sub'),line:css('--line'),pale:css('--pale'),bg:css('--bg')});
// 中點法數值積分：把 a~b 切成 n 片，加總「高 × 寬」
const integ=(f,a,b,n)=>{let s=0,dx=(b-a)/n;for(let i=0;i<n;i++)s+=f(a+(i+.5)*dx)*dx;return s};
// 掛上示範：滑桿或輸入框一動就重畫；圖框尺寸改變時也重畫（第一次顯示也由它觸發）
const mount=(svgId,inputIds,draw)=>{
 inputIds.forEach(id=>$(id).addEventListener('input',draw));
 new ResizeObserver(draw).observe($(svgId));
};
return {$,fmt,colors,integ,mount};
})();
