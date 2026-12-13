import fs from 'node:fs';
import assert from 'node:assert/strict';
export const read=path=>fs.readFileSync(path,'utf8').replace(/^\uFEFF/,'').replace(/\r/g,'');
// Do not invalidate a local page already open in another QA process.
export function write(path,body){
 const bytes=Buffer.from(body+'\n');
 if(fs.existsSync(path)&&fs.readFileSync(path).equals(bytes))return;
 fs.writeFileSync(path,bytes)
}
export const roman='i ii iii iv v vi vii viii ix'.split(' ');
export const counts=[19,33,6,12,5];
export function specIndex() {
 const points=read('src/content/spec.txt').trim().split('\n').map(row=>{
   const [id,ls,p,title,...sub]=row.split('|'),lessons=ls.split(' ');
   return {id,lessons,page:+p,title,parts:sub.map((text,i)=>({id:id+'('+roman[i]+')',title:text,lessons:id==='16.17'?[lessons[i]]:id==='20.3'?[i===0?'S05':'S06']:lessons}))};
 });
 assert.deepEqual(points.map(p=>p.id),counts.flatMap((c,i)=>Array.from({length:c},(_,j)=>(16+i)+'.'+(1+j))));
 const refs=points.flatMap(p=>p.parts.length?p.parts:[p]);
 assert.equal(new Set(points.flatMap(p=>p.lessons)).size,42);
 const romanCount=points.reduce((n,p)=>n+p.parts.length,0);
 return {points,refs,romanCount};
}
export function coverage(data={}) {
 const {points,refs,romanCount}=specIndex();
 const report=['# 考綱逐項核對','',`Pearson IAL YCH11 WCH15/01，Issue 1，印刷頁 58–69。共 ${points.length} 條，含 ${romanCount} 個明列羅馬數字分項。具分項者拆開後共 ${refs.length} 列。PDF 頁次為印刷頁加 2。建議實驗另計。以下使用教材自己的措辭與代碼。`,'',
 '每一列連到實際講解及獨立檢核。點開檢核的例子可見本表所列文字。題庫欄只收錄完全對應此 ID 的題，綜合題會在多列出現。單一題目不一定考遍整列內容。獨立檢核不計入 240 題。採用離線入口時可從 [學習索引](../START_HERE.html#spec) 逐點開啟。另見 [具體小節與後續活動](anchors.md)。','',
 '|Spec|印刷頁|範圍|講解|示例|獨立檢核|題庫題號|狀態|','|--|--|--|--|--|--|--|--|'];
 const safe=t=>(t||'—').replaceAll('¦','&#124;').replaceAll('|','&#124;');
 const anchor=(label,path)=>'['+safe(label)+'](../START_HERE.html#'+path+')';
 for (const p of points)for(const part of p.parts.length?p.parts:[p]) {
  const id=part.id,c=data.checks?.[id];
  const q=(data.questions||[]).filter(q=>q.spec.includes(id)).map(q=>anchor(q.id,'q/'+q.id)).join(', ')||'—';
  if(data.questions)assert(q!=='—',id+' needs its own question reference');
  const lesson=part.lessons[0];
  const links=c?.places?.map(o=>anchor(o.lesson+' · '+o.title,'lesson/'+o.lesson+'/model/'+id)).join(' / ')||part.lessons.join(' / ');
  const check=c?anchor(c.ask,'lesson/'+lesson+'/checks/'+id):'—';
  const title=(part===p?'':safe(p.title)+' · ')+safe(part.title);
  report.push('| '+[id,p.page,title,links,safe(c?.sample),check,q,c?.places?.length&&data.lessons?.[lesson]?'implemented':'todo'].join(' | ')+' |')
 }
 write('reports/coverage.md',report.join('\n'));
 console.log(points.length,romanCount,refs.length,'rows mapped to 42 lessons');
}
if(process.argv[1].replaceAll('\\','/').endsWith('scripts/index.mjs')) {
 fs.mkdirSync('reports',{recursive:true});
 coverage(fs.existsSync('tmp/course.json')?JSON.parse(read('tmp/course.json')):{})
}
