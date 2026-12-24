/*
 * 問 AI：把畫面上的教材整理成純文字，組成一段可以直接貼給 Claude 的提問。
 * 這裡只處理文字，不連網路；按鈕和對話框在 pages/ask.js。
 */
globalThis.Ask=(()=>{
const BLOCK=/^(P|DIV|H[1-6]|OL|UL|LI|DL|DT|FIELDSET|LEGEND|FIGURE|FORM|SECTION|DETAILS|LABEL|TEXTAREA)$/;
const has=(n,c)=>n.classList?.contains(c);
// 上標、下標要留記號，否則 10³ 會變成 103、R 的下標會黏成 RA
const mark=(sign,t)=>t&&(t.length>1?`${sign}(${t})`:sign+t);
// 圖：用說明文字代替，再附上圖裡標的字
function drawing(svg,cap){
 const tags=[...svg.querySelectorAll('text')].map(t=>[...t.childNodes].map(c=>c.nodeType===1&&+c.getAttribute('dy')>0?mark('_',c.textContent):c.textContent).join('').replace(/\u200b/g,'').trim()).filter(Boolean);
 return `\n〔圖：${cap.replace(/。$/,'')}${tags.length?`。圖上標示：${[...new Set(tags)].join('、')}`:''}〕\n`;
}
// 逐一走訪畫面元素；作答者填的內容也一起讀出來
function walk(n){
 if(n.nodeType===3)return n.data.replace(/\s+/g,' ');
 if(n.nodeType!==1||n.hidden)return '';
 const t=n.tagName.toUpperCase(),inner=()=>[...n.childNodes].map(walk).join('');
 if(t==='SVG')return drawing(n,n.getAttribute('aria-label')??'');
 if(t==='FIGCAPTION'||t==='SELECT'||t==='SUMMARY')return '';   // 圖說已經跟著圖讀過了
 if(t==='SUP')return mark('^',inner());
 if(t==='SUB')return mark('_',inner());
 if(t==='BR')return '\n';
 if(t==='BUTTON'){
  // 排順序的選項讀出「第幾個」，想一想的選項照列，其他按鈕略過
  if(has(n,'choice')){const [no,text]=n.children;return `\n（${no.textContent?`我排第 ${no.textContent}`:'還沒排'}）${walk(text)}\n`}
  return has(n,'opt')?`\n・${inner()}${n.dataset.state?'（我選了這個）':''}\n`:'';
 }
 if(t==='TEXTAREA')return `\n我寫的：${n.value.trim()||'（還沒寫）'}\n`;
 if(t==='INPUT')return n.type==='range'?'':n.type==='checkbox'?(n.checked?'［已勾］':'［沒勾］'):` 我填的：${n.value.trim()||'（還沒填）'} `;
 if(t==='LI')return `\n・${inner()}\n`;
 return BLOCK.test(t)?`\n${inner()}\n`:inner();
}
const tidy=s=>s.split('\n').map(x=>x.replace(/ {2,}/g,' ').trim()).filter(Boolean).join('\n');
const read=n=>tidy(walk(n));

/* 組成提問。q 問題、picked 圈起來的字、where 正在看哪裡、now 目前的題目、text 課文、open 題目還沒答完 */
function build({q,picked='',where='',now='',text='',open=false}){
 const rules=['先直接回答我的問題，再解釋原因。用白話，不要跳步驟。',
  '盡量畫圖說明，把名詞直接標在圖上；沒辦法畫圖時，就說清楚它在圖上的哪個位置。',
  ...(open?['這題我還沒答對，先給提示就好，不要直接講答案。等我說「給我答案」再講完整解法。']:[]),
  ...(text||now?['符號、單位和正負號照下面教材的寫法。如果教材有錯，直接指出來。']:[]),
  '不確定的規範條號或數值，請直接說不確定，不要猜。'];
 const part=(h,t)=>t?`【${h}】\n${t}`:'';
 return [part('我的問題',q.trim()),part('我圈起來的字',picked.trim()),
  part('請這樣回答',['我在自學，準備考土木工程技師，力學基礎不好。請用繁體中文回答。',...rules.map((r,i)=>`${i+1}. ${r}`)].join('\n')),
  part('我正在看',where),part('目前的題目',now),part('課文',text)].filter(Boolean).join('\n\n');
}
return {read,build};
})();
