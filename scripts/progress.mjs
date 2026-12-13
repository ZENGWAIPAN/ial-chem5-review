import {read,write} from './index.mjs';
const d=JSON.parse(read('tmp/course.json')),l=Object.keys(d.lessons).sort(),q=d.questions;
let s=['# 依建置資料計算的目前狀態','','每列為 implemented 的內容。實測與審校另見 qa-results.md。','', '|Topic|課程|檢核列|選擇|計算|書寫|綜合|合計|','|--|--|--|--|--|--|--|--|'];
for(const {code:c,num} of d.topics){
 const qs=q.filter(x=>x.id[0]===c);
 s.push('| '+[num,l.filter(x=>x[0]===c).join(' '),Object.keys(d.checks).filter(x=>x.startsWith(num+'.')).length,...[...'CNWX'].map(t=>qs.filter(x=>x.type===t).length),qs.length].join(' | ')+' |')
}
s.push('',l.length+' 課，'+q.length+' 題，'+Object.keys(d.checks).length+' 獨立分項檢核，'+Object.keys(d.cp).length+' 實驗，'+d.papers.length+' 真題，'+d.mocks.length+' 模考。');
write('reports/progress.md',s.join('\n'));console.log(s.slice(5).join('\n'));
