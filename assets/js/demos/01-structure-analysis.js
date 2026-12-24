/* 科目一 結構分析：簡支梁的載重 → 剪力 → 彎矩 */
(()=>{
const {$,fmt,colors,mount}=ChartUtils;

function drawBeam(){
 // L＝跨度（m），R＝支承反力
 const s=$('b-svg'),W=s.clientWidth,k=colors(),w=+$('b-w').value,x=+$('b-x').value,L=8,R=w*L/2;
 $('b-wv').textContent=w;$('b-xv').textContent=fmt(x,1);
 // X：位置 t（m）換算成畫面座標
 const p=40,X=t=>p+(W-2*p)*t/L;
 // 簡支梁均布載重的剪力、彎矩公式
 const V=t=>R-w*t,M=t=>R*t-w*t*t/2,Mmax=w*L*L/8;
 // 梁
 let g=`<text x="${p}" y="16" fill="${k.mut}" font-size="13">① 載重 w</text>`;
 const by=78;
 for(let i=0;i<=16;i++){const t=X(i*L/16);g+=`<line x1="${t}" y1="${by-34}" x2="${t}" y2="${by-8}" stroke="${k.sub}" stroke-width="1.6"/><path d="M${t-4} ${by-12}l4 6 4-6z" fill="${k.sub}"/>`}
 g+=`<line x1="${X(0)}" y1="${by-34}" x2="${X(L)}" y2="${by-34}" stroke="${k.sub}" stroke-width="1.6"/>`;
 g+=`<rect x="${X(0)}" y="${by-6}" width="${X(L)-X(0)}" height="12" fill="${k.pale}" stroke="${k.ink}" stroke-width="2"/>`;
 g+=`<path d="M${X(0)} ${by+6}l-9 15h18z" fill="none" stroke="${k.ink}" stroke-width="2"/><circle cx="${X(L)}" cy="${by+14}" r="7" fill="none" stroke="${k.ink}" stroke-width="2"/>`;
 g+=`<text x="${X(0)}" y="${by+38}" fill="${k.add}" font-size="12" text-anchor="middle">R=${fmt(R,1)}</text><text x="${X(L)}" y="${by+38}" fill="${k.add}" font-size="12" text-anchor="middle">R=${fmt(R,1)}</text>`;
 // 剪力
 const v0=212,vh=58,VY=v=>v0-vh*v/R;
 g+=`<text x="${p}" y="${v0-vh-12}" fill="${k.mut}" font-size="13">② 剪力 V（載重從左邊一路加過來）</text>`;
 let pa=`M${X(0)} ${v0}`;for(let i=0;i<=40;i++){const t=x*i/40;pa+=`L${X(t)} ${VY(V(t))}`}pa+=`L${X(x)} ${v0}Z`;
 g+=`<path d="${pa}" fill="${k.add}" opacity=".3"/>`;
 g+=`<line x1="${X(0)}" y1="${v0}" x2="${X(L)}" y2="${v0}" stroke="${k.ink}" stroke-width="1.2"/><path d="M${X(0)} ${v0}L${X(0)} ${VY(R)}L${X(L)} ${VY(-R)}L${X(L)} ${v0}" fill="none" stroke="${k.ink}" stroke-width="2.2"/>`;
 // 彎矩
 const m0=324,mh=78,MY=m=>m0+mh*m/Mmax;
 g+=`<text x="${p}" y="${m0-14}" fill="${k.mut}" font-size="13">③ 彎矩 M（剪力圖面積一路加過來）</text>`;
 let pm=`M${X(0)} ${m0}`;for(let i=0;i<=60;i++){const t=L*i/60;pm+=`L${X(t)} ${MY(M(t))}`}
 g+=`<line x1="${X(0)}" y1="${m0}" x2="${X(L)}" y2="${m0}" stroke="${k.ink}" stroke-width="1.2"/><path d="${pm}" fill="none" stroke="${k.ink}" stroke-width="2.2"/>`;
 // 目前位置的彎矩點
 g+=`<circle cx="${X(x)}" cy="${MY(M(x))}" r="6" fill="${k.add}"/>`;
 // 斜率
 const sl=V(x),dx=0.9,x1=Math.max(0,x-dx),x2=Math.min(L,x+dx);
 g+=`<line x1="${X(x1)}" y1="${MY(M(x)+sl*(x1-x))}" x2="${X(x2)}" y2="${MY(M(x)+sl*(x2-x))}" stroke="${k.sub}" stroke-width="2.5"/>`;
 // 最大彎矩標籤與游標線
 g+=`<text x="${X(L/2)}" y="${MY(Mmax)+20}" fill="${k.mut}" font-size="12" text-anchor="middle">V = 0 處，M 最大 = ${fmt(Mmax,1)}</text>`;
 g+=`<line x1="${X(x)}" y1="${by-40}" x2="${X(x)}" y2="${m0+mh+6}" stroke="${k.add}" stroke-width="1.5" stroke-dasharray="5 4"/>`;
 s.innerHTML=g;
 // 更新圖下方的讀數
 $('b-read').innerHTML=`<span>剪力 V = <b style="color:${k.add}">${fmt(V(x),1)}</b> kN</span><span>彎矩 M = <b style="color:${k.add}">${fmt(M(x),1)}</b> kN·m</span><span>彎矩斜率 = <b style="color:${k.sub}">${fmt(V(x),1)}</b>（剛好等於 V）</span>`;
}

mount('b-svg',['b-w','b-x'],drawBeam);
})();
