/*
 * 學習功能的載入清單：依順序載入核心、課程，最後載入該頁自己的程式。
 * 用法：<script src="../assets/js/boot.js" data-page="lesson"></script>
 * 新增課程時，只要在 LESSONS 加一個檔名，順序就是學習順序。
 */
(()=>{
const LESSONS=[
 '01-units-trig','02-slope-derivative','03-area-integral',
 '04-moment-fbd','05-reactions','06-shear-moment',
 '07-axial-torsion','08-section-properties','09-bending-stress',
 '10-shear-stress','11-mohr-circle','12-beam-deflection',
 '13-column-buckling','14-truss','15-virtual-work',
 '16-force-method','17-slope-deflection','18-moment-distribution',
 '19-influence-beam','20-influence-truss','21-frame',
 '22-soil-phases','23-effective-stress','24-seepage',
 '25-consolidation-settlement','26-consolidation-time','27-shear-strength',
 '28-earth-pressure','29-bearing-capacity','30-rc-beam',
 '31-doubly-beam','32-t-beam','33-shear',
 '34-column','35-development','36-serviceability',
 '37-steel-basics','38-tension','39-compression',
 '40-steel-beam','41-bolts','42-weld',
 '43-coordinates','44-errors','45-leveling',
 '46-traverse','47-curves','48-area-gnss',
 '49-diaphragm-wall'
];
const CORE=['random','grader','scheduler','beam','section','truss','pic','mark','soil','rc','steel','survey','essay','ask'];
const me=document.currentScript,base=me.src.replace(/boot\.js.*$/,'');
const files=[...CORE.map(f=>`core/${f}`),'lessons/registry',...LESSONS.map(f=>`lessons/${f}`),'core/progress','core/ui',`pages/${me.dataset.page}`,...(me.dataset.page==='home-today'?[]:['pages/ask'])];   // 首頁不放「問 AI」
for(const f of files){const s=document.createElement('script');s.src=`${base}${f}.js`;s.async=false;document.head.append(s)}
})();
