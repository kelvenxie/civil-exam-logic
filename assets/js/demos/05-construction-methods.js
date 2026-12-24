/* 科目五 施工法：混凝土成熟度（溫度 × 時間的累積） */
(()=>{
const {$,fmt,colors,mount}=ChartUtils;

function drawMat(){
 // T0＝基準溫度（°C），goal＝示範目標成熟度（°C·hr），maxH＝橫軸最大小時數
 const s=$('m-svg'),W=s.clientWidth,H=280,k=colors(),T=+$('m-t').value,T0=-10,goal=3000,maxH=240;
 $('m-tv').textContent=T;
 // X、Y：小時與成熟度換算成畫面座標
 const p=46,X=h=>p+(W-p-20)*h/maxH,Y=m=>H-36-(H-70)*m/6000;
 // 達標所需小時：目前溫度與 20°C 參考
 const hrs=goal/(T-T0),ref=goal/(20-T0);
 let g=`<line x1="${p}" y1="${Y(0)}" x2="${W-20}" y2="${Y(0)}" stroke="${k.ink}" stroke-width="1.5"/><line x1="${p}" y1="${Y(0)}" x2="${p}" y2="${Y(6000)}" stroke="${k.ink}" stroke-width="1.5"/>`;
 // 橫軸天數刻度
 for(let h=0;h<=maxH;h+=48)g+=`<text x="${X(h)}" y="${H-16}" fill="${k.mut}" font-size="11" text-anchor="middle">${h/24} 天</text>`;
 // 目標成熟度的水平線
 g+=`<line x1="${p}" y1="${Y(goal)}" x2="${W-20}" y2="${Y(goal)}" stroke="${k.mut}" stroke-width="1.5" stroke-dasharray="6 4"/><text x="${p+6}" y="${Y(goal)-6}" fill="${k.mut}" font-size="12">目標成熟度 3,000</text>`;
 // 畫一條成熟度直線，dash＝是否為虛線
 const line=(t,c,dash)=>{const hEnd=Math.min(maxH,6000/(t-T0));return `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(hEnd)}" y2="${Y((t-T0)*hEnd)}" stroke="${c}" stroke-width="${dash?2:3}" ${dash?'stroke-dasharray="5 4"':''}/>`};
 g+=line(20,k.mut,true)+line(T,k.add,false);
 // 在圖內達標時，標出交點
 if(hrs<=maxH)g+=`<circle cx="${X(hrs)}" cy="${Y(goal)}" r="6" fill="${k.sub}"/><line x1="${X(hrs)}" y1="${Y(goal)}" x2="${X(hrs)}" y2="${Y(0)}" stroke="${k.sub}" stroke-width="1.5"/>`;
 g+=`<text x="${p}" y="16" fill="${k.mut}" font-size="13">成熟度 M（°C·hr）　虛線 = 20°C 參考</text>`;
 s.innerHTML=g;
 // 更新圖下方的讀數
 $('m-read').innerHTML=`<span>每小時存入 <b style="color:${k.add}">${T-T0}</b> °C·hr</span><span>達標需 <b style="color:${k.sub}">${fmt(hrs,0)}</b> 小時（約 ${fmt(hrs/24,1)} 天）</span><span>比 20°C 多等 <b>${fmt(Math.max(0,hrs-ref),0)}</b> 小時</span>`;
}

mount('m-svg',['m-t'],drawMat);
})();
