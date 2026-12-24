/* 科目三 大地工程：總應力 σ、水壓 u、有效應力 σ′ */
(()=>{
const {$,fmt,colors,mount}=ChartUtils;

// 示範土層：n 名稱、t 頂深、b 底深（m）、g 水位上單位重、gs 水位下單位重（kN/m³）、c 顏色
const layers=[{n:'回填',t:0,b:3,g:18,gs:19,c:'#d9b45a'},{n:'黏土',t:3,b:10,g:17,gs:18,c:'#8a6a4b'},{n:'砂',t:10,b:15,g:19,gs:20,c:'#c9a77a'}];
function drawSoil(){
 const s=$('g-svg'),W=s.clientWidth,H=360,k=colors(),z=+$('g-z').value,zw=+$('g-w').value;
 $('g-zv').textContent=fmt(z,1);$('g-wv').textContent=fmt(zw,1);
 // Y：深度（m）換算成畫面座標
 const top=24,ph=300,Y=d=>top+ph*d/15,cw=Math.min(130,W*0.32),x0=20;
 let g='',terms=[],sig=0;
 // 逐層畫圖並累加 γ × h
 layers.forEach(L=>{g+=`<rect x="${x0}" y="${Y(L.t)}" width="${cw}" height="${Y(L.b)-Y(L.t)}" fill="${L.c}" stroke="${k.ink}" stroke-width="1.5"/><text x="${x0+8}" y="${Y(L.t)+18}" fill="#1d1b18" font-size="13" font-weight="700">${L.n}</text>`;
  // 每層以地下水位切成上下兩段，各用不同單位重
  const cuts=[L.t,Math.min(Math.max(zw,L.t),L.b),L.b];
  for(let j=0;j<2;j++){const a=cuts[j],b=Math.min(cuts[j+1],z);if(b>a){const gm=j?L.gs:L.g;sig+=gm*(b-a);terms.push(`${gm}×${fmt(b-a,1)}`)}}});
 // 水壓與有效應力
 const u=z>zw?9.81*(z-zw):0,eff=sig-u;
 // 水位以下的藍色範圍與水位線
 g+=`<rect x="${x0}" y="${Y(zw)}" width="${cw}" height="${Y(15)-Y(zw)}" fill="#3b82f6" opacity=".22"/>`;
 g+=`<line x1="${x0-6}" y1="${Y(zw)}" x2="${x0+cw+6}" y2="${Y(zw)}" stroke="#2563eb" stroke-width="2.5"/><text x="${x0+cw+10}" y="${Y(zw)+4}" fill="#2563eb" font-size="12" font-weight="700">▽ 水位</text>`;
 // 目前查看的深度
 g+=`<line x1="${x0-6}" y1="${Y(z)}" x2="${x0+cw+6}" y2="${Y(z)}" stroke="${k.sub}" stroke-width="2.5"/><circle cx="${x0+cw/2}" cy="${Y(z)}" r="6" fill="${k.sub}"/>`;
 // 左側深度刻度
 for(let d=0;d<=15;d+=5)g+=`<text x="${x0-4}" y="${Y(d)+4}" fill="${k.mut}" font-size="11" text-anchor="end">${d}</text>`;
 // 右側三條應力長條
 const bx=x0+cw+70,bw2=W-bx-60,mx=300,rows=[['總應力 σ',sig,k.add],['水壓 u',u,'#2563eb'],['有效應力 σ′',eff,k.sub]];
 // 窄螢幕改成靠右對齊，標題才不會超出圖框
 const narrow=W<300;
 g+=`<text x="${narrow?W-2:bx}" y="${top+6}" fill="${k.mut}" font-size="13" text-anchor="${narrow?'end':'start'}">${fmt(z,1)} m 深（kPa）</text>`;
 rows.forEach((r,i)=>{const y=top+30+i*58;g+=`<text x="${bx}" y="${y}" fill="${k.ink}" font-size="13" font-weight="700">${r[0]}</text><rect x="${bx}" y="${y+8}" width="${Math.max(2,bw2*r[1]/mx)}" height="22" fill="${r[2]}"/><text x="${bx+Math.max(2,bw2*r[1]/mx)+6}" y="${y+24}" fill="${k.ink}" font-size="13">${fmt(r[1],1)}</text>`});
 s.innerHTML=g;
 // 更新圖下方的算式
 $('g-read').innerHTML=`<div>σ = <span style="color:${k.add}">Σ γh</span> = ${terms.length?terms.join(' + '):'0'} = <b style="color:${k.add}">${fmt(sig,1)}</b> kPa</div><div>σ′ = σ <span style="color:${k.sub}">−</span> u = ${fmt(sig,1)} − ${fmt(u,1)} = <b style="color:${k.sub}">${fmt(eff,1)}</b> kPa</div>`;
}

mount('g-svg',['g-z','g-w'],drawSoil);
})();
