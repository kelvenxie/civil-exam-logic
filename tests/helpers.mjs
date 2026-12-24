/* 測試共用：依 boot.js 的順序，把瀏覽器用的程式載入 node */
import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';
export const root=path.resolve(import.meta.dirname,'..');
const js=f=>path.join(root,'assets/js',f+'.js');
const boot=fs.readFileSync(js('boot'),'utf8');
export const lessonFiles=[...boot.match(/LESSONS=\[([\s\S]*?)\]/)[1].matchAll(/'([^']+)'/g)].map(m=>m[1]);
for(const f of ['core/random','core/grader','core/scheduler','core/beam','core/section','core/truss','core/pic','core/mark','core/soil','core/rc','core/steel','core/survey','core/essay','core/ask','lessons/registry',...lessonFiles.map(f=>'lessons/'+f)])vm.runInThisContext(fs.readFileSync(js(f),'utf8'),{filename:f});
