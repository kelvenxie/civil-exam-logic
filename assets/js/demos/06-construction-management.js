/* 科目六 營建管理：每月成本（Δ）累加成 S 曲線（Σ） */
(()=>{
const {$,fmt,colors,mount}=ChartUtils;

// 示範的每月成本（百萬元）
const mc=[2,4,8,12,14,12,8,5,3,2];
function drawS(){
 const s=$('c-svg'),W=s.clientWidth,H=280,k=colors(),K=+$('c-k').value,tot=mc.reduce((a,b)=>a+b,0);
 $('c-kv').textContent=K;
 // Yb：每月長條的高度座標；Yc：累計曲線的高度座標
 const p=40,bwid=(W-p-30)/mc.length,Yb=v=>H-34-(H-70)*v/16*0.45,Yc=v=>H-34-(H-70)*v/tot;
 let g=`<line x1="${p}" y1="${H-34}" x2="${W-20}" y2="${H-34}" stroke="${k.ink}" stroke-width="1.5"/>`,cum=0,d='M'+p+' '+Yc(0);
 // 逐月畫長條，同時累加出 S 曲線
 mc.forEach((v,i)=>{const x=p+i*bwid;g+=`<rect x="${x+bwid*.18}" y="${Yb(v)}" width="${bwid*.64}" height="${H-34-Yb(v)}" fill="${k.sub}" opacity="${i<K?.85:.25}"/><text x="${x+bwid/2}" y="${H-16}" fill="${k.mut}" font-size="11" text-anchor="middle">${i+1}</text>`;cum+=v;d+=`L${x+bwid} ${Yc(cum)}`});
 g+=`<path d="${d}" fill="none" stroke="${k.add}" stroke-width="3"/>`;
 // 到第 K 月為止的累計
 const cK=mc.slice(0,K).reduce((a,b)=>a+b,0);
 g+=`<circle cx="${p+K*bwid}" cy="${Yc(cK)}" r="7" fill="${k.add}"/><line x1="${p+K*bwid}" y1="${Yc(cK)}" x2="${p+K*bwid}" y2="${H-34}" stroke="${k.add}" stroke-width="1.5" stroke-dasharray="4 4"/>`;
 g+=`<text x="${p}" y="16" fill="${k.mut}" font-size="13">橘色長條 = 每月成本 Δ　藍線 = 累計 Σ</text>`;
 s.innerHTML=g;
 // 更新圖下方的讀數
 $('c-read').innerHTML=`<span>第 ${K} 月花費 <b style="color:${k.sub}">${mc[K-1]}</b> 百萬</span><span>累計 <b style="color:${k.add}">${cK}</b> / ${tot} 百萬（${fmt(cK/tot*100,0)}%）</span>`;
}

mount('c-svg',['c-k'],drawS);
})();
