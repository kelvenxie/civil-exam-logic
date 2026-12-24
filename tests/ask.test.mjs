/* 問 AI：讀畫面文字與組提問。用最小的假元素代替瀏覽器 */
import test from 'node:test';import assert from 'node:assert/strict';
import './helpers.mjs';
const {Ask}=globalThis;
const T=data=>({nodeType:3,data,textContent:data});
const E=(tagName,o={},...kids)=>{const c=kids.map(k=>typeof k==='string'?T(k):k),cls=(o.cls??'').split(' ');
 return {nodeType:1,tagName,hidden:false,dataset:{},value:'',...o,childNodes:c,children:c.filter(k=>k.nodeType===1),textContent:c.map(k=>k.textContent).join(''),
  classList:{contains:x=>cls.includes(x)},getAttribute:k=>o.attr?.[k]??null,
  querySelectorAll(t){return c.flatMap(k=>k.nodeType!==1?[]:[...(k.tagName===t?[k]:[]),...k.querySelectorAll(t)])}}};
test('上標、下標不會黏在一起',()=>{
 assert.equal(Ask.read(E('P',{},'A = 10',E('SUP',{},'3'),' mm',E('SUP',{},'2'))),'A = 10^3 mm^2');
 assert.equal(Ask.read(E('P',{},'R',E('SUB',{},'A'),'、10',E('SUP',{},'−6'))),'R_A、10^(−6)');
});
test('圖用說明和標示代替，圖說不重複',()=>{
 const svg=E('svg',{attr:{'aria-label':'斜力'}},E('text',{},'R',E('tspan',{attr:{dy:'4'}},'A'),E('tspan',{attr:{dy:'-4'}},'\u200b')),E('text',{},'?'));
 assert.equal(Ask.read(E('FIGURE',{},svg,E('FIGCAPTION',{},'斜力'))),'〔圖：斜力。圖上標示：R_A、?〕');
});
test('作答內容讀得到，按鈕和隱藏內容不讀',()=>{
 const f=E('FORM',{},E('LABEL',{},'水平分力'),E('INPUT',{type:'text',value:' 25 '}),E('BUTTON',{cls:'btn'},'對答案'),E('P',{hidden:true},'答案 43.3'));
 assert.equal(Ask.read(f),'水平分力\n我填的：25');
 assert.match(Ask.read(E('INPUT',{type:'text'})),/還沒填/);
 assert.equal(Ask.read(E('BUTTON',{cls:'choice'},E('i',{},'2'),E('span',{},'導溝'))),'（我排第 2）導溝');
 assert.equal(Ask.read(E('LABEL',{cls:'choice'},E('INPUT',{type:'checkbox',checked:true}),E('span',{},'穩定液'))),'［已勾］穩定液');
});
test('提問：還沒答對時要求只給提示，答完就不限制',()=>{
 const a=Ask.build({q:' 為什麼除以面積？ ',now:'題目',text:'課文',where:'第 7 課',open:true}),b=Ask.build({q:'x',now:'題目',open:false});
 assert.match(a,/^【我的問題】\n為什麼除以面積？\n/);assert.match(a,/先給提示/);assert.doesNotMatch(b,/先給提示/);
 for(const h of ['我正在看','目前的題目','課文'])assert.ok(a.includes(`【${h}】`),h);
 assert.doesNotMatch(b,/【課文】|【我圈起來的字】|undefined/);
 assert.doesNotMatch(Ask.build({q:'x'}),/下面教材/);
});
