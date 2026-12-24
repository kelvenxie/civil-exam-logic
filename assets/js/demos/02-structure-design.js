/* 科目二 結構設計：受壓區切成薄層，把每層壓力加總 */
(()=>{
const {$,fmt,colors,integ,mount}=ChartUtils;

// 示範值：混凝土強度 f′c（MPa）、梁寬 b（mm）、中性軸深度 c（mm）
const fc=28,bw=300,cc=200;
// Hognestad 應力曲線：y＝離中性軸的距離（mm），回傳應力（MPa）
const sig=y=>{const e=0.003*y/cc,e0=0.002;return e<=e0?fc*(2*e/e0-(e/e0)**2):fc*(1-0.15*(e-e0)/(0.0038-e0))};
// 切 4000 層當作積分值，單位 kN
const rExact=integ(sig,0,cc,4000)*bw/1000;
function drawRC(){
 const s=$('r-svg'),W=s.clientWidth,H=320,k=colors(),n=+$('r-n').value;
 $('r-nv').textContent=n;
 // 梁斷面的外框尺寸
 const top=30,sd=250,secW=Math.min(150,W*0.3),x0=24,cpx=sd*cc/500,dy=cc/n;
 let g=`<text x="${x0}" y="18" fill="${k.mut}" font-size="13">梁斷面</text>`;
 g+=`<rect x="${x0}" y="${top}" width="${secW}" height="${sd}" fill="${k.pale}" stroke="${k.ink}" stroke-width="2"/>`;
 let sum=0;const sx=x0+secW+40,sw=W-sx-24;
 // 窄螢幕改成靠右對齊，標題才不會超出圖框
 const narrow=W<300;
 g+=`<text x="${narrow?W-2:sx}" y="18" fill="${k.mut}" font-size="13" text-anchor="${narrow?'end':'start'}">每層應力 σ（越長越大）</text>`;
 // 逐層畫出斷面薄片與應力長條，同時累加壓力
 for(let i=0;i<n;i++){const yTop=cc-(i)*dy,ym=yTop-dy/2,sv=sig(ym);sum+=sv*bw*dy;
  const py=top+(cc-yTop)/cc*cpx,ph=cpx/n;
  g+=`<rect x="${x0}" y="${py}" width="${secW}" height="${ph}" fill="${k.add}" opacity="${.15+.6*sv/fc}" stroke="${k.bg}" stroke-width="${n>25?0:1}"/>`;
  g+=`<rect x="${sx}" y="${py}" width="${sw*sv/fc}" height="${ph}" fill="${k.add}" opacity=".55" stroke="${k.bg}" stroke-width="${n>25?0:1}"/>`;}
 // 應力曲線
 let d='';for(let i=0;i<=60;i++){const y=cc*i/60;d+=(i?'L':'M')+(sx+sw*sig(y)/fc)+' '+(top+(cc-y)/cc*cpx)}
 g+=`<path d="${d}" fill="none" stroke="${k.ink}" stroke-width="2"/>`;
 // 中性軸
 g+=`<line x1="${x0-8}" y1="${top+cpx}" x2="${W-16}" y2="${top+cpx}" stroke="${k.sub}" stroke-width="2" stroke-dasharray="6 4"/><text x="${W-18}" y="${top+cpx+16}" fill="${k.sub}" font-size="12" text-anchor="end">中性軸（c = 200 mm）</text>`;
 g+=`<line x1="${sx}" y1="${top}" x2="${sx}" y2="${top+cpx}" stroke="${k.ink}" stroke-width="1.5"/>`;
 // 底部鋼筋
 for(let i=0;i<3;i++)g+=`<circle cx="${x0+secW*(i+1)/4}" cy="${top+sd-22}" r="8" fill="${k.ink}"/>`;
 g+=`<text x="${x0+secW/2}" y="${top+sd+20}" fill="${k.mut}" font-size="12" text-anchor="middle">底部鋼筋受拉</text>`;
 s.innerHTML=g;
 // 更新圖下方的讀數
 sum/=1000;const err=Math.abs(sum-rExact)/rExact*100;
 $('r-read').innerHTML=`<span><b style="color:${k.add}">Σ</b> ${n} 層加總 C = <b>${fmt(sum,0)}</b> kN</span><span><b style="color:${k.add}">∫</b> 積分 = <b>${fmt(rExact,0)}</b> kN</span><span>誤差 <b style="color:${k.sub}">${fmt(err,2)}%</b></span>`;
}

mount('r-svg',['r-n'],drawRC);
})();
