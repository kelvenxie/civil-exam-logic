/* 科目四 工程測量：水準閉合路線與閉合差 */
(()=>{
const {$,fmt,colors,mount}=ChartUtils;

// 示範高程差（m），同時當作輸入框的預設值
const dh=[1.234,-0.567,2.010,-1.300,-1.371];
// 依示範值產生輸入框
$('l-in').innerHTML=dh.map((v,i)=>`<div><label for="l-${i}">Δh${i+1}（m）</label><input id="l-${i}" type="number" step="0.001" value="${v}"></div>`).join('');
function drawLev(){
 const s=$('l-svg'),W=s.clientWidth,H=240,k=colors();
 const v=dh.map((_,i)=>parseFloat($('l-'+i).value)||0);
 // 從起點 100 m 開始，逐段累加出每個點的高程
 const el=[100];v.forEach(d=>el.push(el[el.length-1]+d));
 const sum=el[el.length-1]-100,mn=Math.min(...el),mxE=Math.max(...el),pad=40;
 // X、Y：換算成畫面座標
 const X=i=>pad+(W-2*pad)*i/v.length,Y=e=>H-36-(H-80)*(e-mn)/((mxE-mn)||1);
 const names=['BM',...v.map((_,i)=>i===v.length-1?'BM':'P'+(i+1))];
 let g=`<line x1="${pad}" y1="${Y(100)}" x2="${W-pad}" y2="${Y(100)}" stroke="${k.line}" stroke-width="1.5" stroke-dasharray="5 4"/>`;
 // 每段高程差的連線與數字
 el.forEach((e,i)=>{if(i){g+=`<line x1="${X(i-1)}" y1="${Y(el[i-1])}" x2="${X(i)}" y2="${Y(e)}" stroke="${k.sub}" stroke-width="2.5"/><text x="${(X(i-1)+X(i))/2}" y="${(Y(el[i-1])+Y(e))/2+4}" fill="${k.sub}" stroke="${k.bg}" stroke-width="5" paint-order="stroke" font-size="12" font-weight="700" text-anchor="middle">${v[i-1]>0?'+':''}${fmt(v[i-1],3)}</text>`}});
 // 每個測點與名稱
 el.forEach((e,i)=>{g+=`<circle cx="${X(i)}" cy="${Y(e)}" r="6" fill="${k.ink}"/><text x="${X(i)}" y="${H-12}" fill="${k.mut}" font-size="12" text-anchor="middle">${names[i]}</text>`});
 g+=`<text x="${W-pad-12}" y="${Math.min(Y(100)+18,H-26)}" fill="${k.add}" font-size="12" text-anchor="end" font-weight="700">應回到 100.000</text>`;
 s.innerHTML=g;
 // 閉合差（mm）與平均分攤的改正量
 const mm=sum*1000,corr=-mm/v.length;
 $('l-read').innerHTML=`<span><b style="color:${k.add}">Σ Δh</b> = <b>${fmt(sum,3)}</b> m</span><span>閉合差 <b style="color:${k.sub}">${fmt(mm,1)}</b> mm</span><span>每段改正 <b>${fmt(corr,1)}</b> mm</span>`;
}

mount('l-svg',dh.map((_,i)=>'l-'+i),drawLev);
})();
