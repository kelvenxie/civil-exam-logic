/* 首頁切片機：長條加總（Σ）怎麼逼近曲線下面積（∫） */
(()=>{
const {$,fmt,colors,integ,mount}=ChartUtils;

// 示範用的載重曲線
const hf=x=>2+1.4*Math.sin(x*0.9)+0.35*x;
// 切 4000 片當作「真實面積」
const hExact=integ(hf,0,6,4000);
function drawHero(){
 const s=$('h-svg'),W=s.clientWidth,H=270,p=34,k=colors(),n=+$('h-n').value;
 $('h-nv').textContent=n;
 // X、Y：把實際數值換算成畫面座標
 const X=x=>p+(W-2*p)*x/6,Y=y=>H-p-(H-2*p)*y/6;
 // 逐片畫長方形，同時累加面積
 let r='',sum=0,dx=6/n;
 for(let i=0;i<n;i++){const x=i*dx,y=hf(x);sum+=y*dx;r+=`<rect x="${X(x)}" y="${Y(y)}" width="${Math.max(X(dx)-X(0)-(n>40?0:1),.5)}" height="${Y(0)-Y(y)}" fill="${k.add}" opacity=".28" stroke="${k.add}" stroke-width="${n>40?0:1}"/>`}
 // 畫出平滑的原始曲線
 let d='';for(let i=0;i<=120;i++){const x=6*i/120;d+=(i?'L':'M')+X(x)+' '+Y(hf(x))}
 // Δx 標記的左右端點
 const b0=X(2*dx>6?0:dx),b1=X(2*dx>6?dx:2*dx);
 // 組成整張 SVG
 s.innerHTML=`${r}<path d="${d}" fill="none" stroke="${k.ink}" stroke-width="2.5"/>
 <line x1="${p}" y1="${Y(0)}" x2="${W-p+6}" y2="${Y(0)}" stroke="${k.ink}" stroke-width="1.5"/>
 <line x1="${b0}" y1="${Y(0)+12}" x2="${b1}" y2="${Y(0)+12}" stroke="${k.sub}" stroke-width="3"/>
 <text x="${(b0+b1)/2}" y="${Y(0)+28}" fill="${k.sub}" font-size="13" font-weight="700" text-anchor="middle">Δx</text>
 <text x="${p}" y="18" fill="${k.mut}" font-size="13">載重 w（高度）</text>
 <text x="${W-p}" y="${Y(0)+28}" fill="${k.mut}" font-size="13" text-anchor="end">位置 x</text>`;
 // 更新圖下方的讀數
 const err=Math.abs(sum-hExact)/hExact*100;
 $('h-read').innerHTML=`<span><b style="color:${k.add}">Σ</b> ${n} 片加總 = <b>${fmt(sum,2)}</b></span><span><b style="color:${k.add}">∫</b> 真實面積 = <b>${fmt(hExact,2)}</b></span><span>誤差 <b style="color:${k.sub}">${fmt(err,1)}%</b></span>`;
}

mount('h-svg',['h-n'],drawHero);
})();
