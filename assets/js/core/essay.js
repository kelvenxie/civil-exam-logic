/*
 * 申論題的出題與批改：排順序、挑要點、默寫。全部是純函式，不碰瀏覽器。
 * 題庫格式（寫在各課程檔裡）：
 *   工序  {prompt, steps:[{t:步驟, why:為什麼在這裡}…]}                 → order()
 *   選項  {prompt, opts:[{t:說法, ok:對或錯, why:理由}…]}               → pick()
 *   要點  {prompt, points:[{t:要點, must:必寫, k:['甲|乙','丙'], src:出處}…]} → recall()
 *         k＝關鍵詞：每一組都要出現，同一組用 | 分隔的說法擇一即可
 */
globalThis.Essay=(()=>{
const RATE=.7;                           // 默寫：必寫要點全中，而且總共寫到七成
// 洗牌：只用傳入的亂數，同一個種子永遠得到同一題
const shuffle=(r,a)=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=r.int(0,i);[b[i],b[j]]=[b[j],b[i]]}return b};
const src=s=>s?` <small class="src">${s}</small>`:'';

// ① 排順序：步驟太多時隨機抽幾步，先後關係不變
function order(r,set,b,take=6){
 const keep=shuffle(r,b.steps.map((_,i)=>i)).slice(0,take).sort((x,y)=>x-y),items=keep.map(i=>b.steps[i]);
 let shown=shuffle(r,items.map((_,i)=>i));
 if(shown.every((v,i)=>v===i))shown=[...shown.slice(1),shown[0]];   // 剛好洗成正解就轉一格
 return {kind:'order',data:{set,keep},prompt:b.prompt,items,shown,solution:items.map(x=>`<b>${x.t}</b>：${x.why}`)};
}
// seq＝作答者排的步驟編號；at＝第一個排錯的位置
function gradeOrder(q,seq){
 if(seq.length<q.items.length)return {state:'blank',at:-1};
 const at=seq.findIndex((v,i)=>v!==i);
 return {state:at<0?'ok':'no',at};
}

// ② 挑要點：從對的和似是而非的說法各抽幾個
function pick(r,set,b,n=6){
 const all=b.opts.map((o,i)=>({...o,i})),good=all.filter(o=>o.ok),bad=all.filter(o=>!o.ok);
 const g=Math.max(n-bad.length,Math.min(r.int(2,4),good.length));
 const opts=shuffle(r,[...shuffle(r,good).slice(0,g),...shuffle(r,bad).slice(0,n-g)]);
 return {kind:'pick',data:{set,ids:opts.map(o=>o.i)},prompt:b.prompt,opts,
  solution:[...opts].sort((x,y)=>y.ok-x.ok).map(o=>`<b class="${o.ok?'a':'s'}">${o.ok?'對':'不對'}</b>　${o.t}。${o.why}`)};
}
// chosen＝選了哪些（opts 的位置）；extra＝不該選的、miss＝漏選幾個
function gradePick(q,chosen){
 if(!chosen.length)return {state:'blank',extra:[],miss:0};
 const extra=chosen.filter(i=>!q.opts[i].ok),miss=q.opts.filter((o,i)=>o.ok&&!chosen.includes(i)).length;
 return {state:extra.length||miss?'no':'ok',extra,miss};
}

// ③ 默寫：先用關鍵詞比對，再由作答者對照確認
const recall=(set,b)=>({kind:'recall',data:{set},prompt:b.prompt,points:b.points,solution:b.points.map(line)});
const line=p=>`${p.t}${p.must?' <b class="s">必寫</b>':''}${src(p.src)}`;
// 全形半形、大小寫、空白與標點都不影響比對
const norm=s=>String(s).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const hits=(points,text)=>{const s=norm(text);return points.map(p=>p.k.every(g=>g.split('|').some(w=>s.includes(norm(w)))))};
function gradeRecall(points,got){
 const n=got.filter(Boolean).length,must=points.filter((p,i)=>p.must&&!got[i]).length;
 return {ok:!must&&n>=points.length*RATE-1e-9,n,total:points.length,must};
}
return {RATE,shuffle,order,gradeOrder,pick,gradePick,recall,line,norm,hits,gradeRecall};
})();
