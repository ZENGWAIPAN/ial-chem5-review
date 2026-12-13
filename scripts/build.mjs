// Reaction Notes. Zero runtime dependencies. All paths resolve from the project root.
import {specIndex,coverage,read,write} from './index.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
for(const path of ['tmp','tmp/pdfs','reports'])fs.mkdirSync(path,{recursive:true});
export const data={version:'1.0.0',...specIndex(),lessons:{},checks:{},questions:[],cp:{},bridges:{},sources:{},papers:[],mocks:[],sheets:{},diagnostic:[],topics:[]};
export const content='src/content/';
export const lines=dir=>fs.existsSync(content+dir)?fs.readdirSync(content+dir).sort().filter(x=>x.endsWith('.txt')).flatMap(f=>read(content+dir+'/'+f).split('\n').map(s=>s.trim()).filter(s=>s&&!s.startsWith('//'))):[];
export const list=s=>s?s.split(' '):[];
const specIds=new Set([...data.points,...data.refs].map(s=>s.id));
const unique=(o,k,x)=>{assert(k&&!Object.hasOwn(o,k),k+' duplicate or missing');o[k]=x};
const rows=p=>read(content+p+'.txt').trim().split('\n').filter(s=>s&&!s.startsWith('//')).map(s=>s.split('|'));
for(const [code,name,question,goal,cp] of rows('topics'))data.topics.push({code,name,question,goal,cp:list(cp),num:data.topics.length+16});
for(const [id,title,q,yes,no,body,second,right,wrong,reason,match,nudge,extra] of rows('bridges')) {
 assert(reason&&match&&nudge&&!extra,id);unique(data.bridges,id,{id,title,q,yes,no,body,second,right,wrong,reason,match,nudge});
}
let lesson;
for(const line of lines('lessons')){
 const tag=line[0],t=line.slice(1),a=t.split('|');
 if(tag==='@') {
  const [id,title,min,bridge,labs,fig,cp]=a;
  lesson={id,title,min:+min,bridge,labs:list(labs),fig,cp,blocks:[],steps:[],spec:data.points.filter(p=>p.lessons.includes(id)).map(p=>p.id),refs:data.refs.filter(p=>p.lessons.includes(id)).map(p=>p.id)};
  unique(data.lessons,id,lesson);
 } else if(tag==='?') [lesson.ask,lesson.yes,lesson.no,lesson.reason]=a;
 else if(tag==='!')lesson.example=t;
 else if(tag==='>')lesson.steps.push(t);
 else if(tag==='<')lesson.exam=t;
 else if(tag==='+')lesson.next=t;
 else if(tag===':')lesson.practice=list(t);
 else if(tag==='~')lesson.method=a;
 else {
  const block='#=^%*'.includes(tag)&&!line.startsWith('**')?[tag,t]:['p',line];
  assert(!block[1].replace(/\*\*[^*]+\*\*/g,'').includes('*'),lesson.id+' unmatched emphasis');
  lesson.blocks.push(block);
 }
}
for(const line of lines('checks')){
 const [id,sample,ask,...evidence]=line.split('|');
 assert(specIds.has(id)&&sample&&ask&&evidence.at(0),line);
 unique(data.checks,id,{id,sample,ask,evidence});
}
let q;
for(const line of lines('questions')){
 const tag=line[0],t=line.slice(1),a=t.split('|');
 if(tag==='@'){
  const [id,refs,command,level,prompt,cp,fig]=a;
  assert(/^[RMANS]\d\d[CNWX]\d+$/.test(id)&&prompt&&['1','2','3'].includes(level),line);
  q={id,lesson:id.slice(0,3),type:id[3],spec:list(refs),command,level:+level,prompt,cp,fig,version:1,source:'original',rubric:[],hints:[]};
  for(const r of q.spec)assert(specIds.has(r),id+' '+r);
  data.questions.push(q);
 } else if(tag==='?'){
  q.options=a.map((x,i)=>{const [text,why]=x.split('~');assert(why,line);return{id:q.id+'-'+i,text,why}});
  q.exam=q.options[0].text+'. '+q.options[0].why;
  q.rubric=[q.options[0].why];
 } else if(tag==='='){
  const [n,unit,tol,sf]=a;q.numeric={n:+n,unit,tol:+tol,sf:+sf||0};
 } else if(tag==='&')q.equation={key:a[0],lowest:a.includes('lowest'),states:a.includes('states')};
 else if(tag==='>')q.rubric.push(...a);
 else if(tag==='<')q.exam=t;
 else if(tag==='!'){q.error=a[0];q.hints=a.slice(1)}
 else if(tag==='~')[q.partial,q.repair,q.alternative]=a;
 else if(tag==='%')q.extra=t;
 else if(tag==='^')q.answerFig=t;
 else throw Error(line)
}
fs.mkdirSync('reports',{recursive:true});
fs.mkdirSync('tmp',{recursive:true});
const ids=new Set();
for (const q of data.questions) {
 assert(!ids.has(q.id)&&q.exam&&q.rubric.length&&q.hints[0]&&q.error,JSON.stringify(q));
 assert(q.type!=='C'||(q.options.length===4&&new Set(q.options.map(o=>o.text)).size===4),q.id);
 assert(q.type!=='N'||q.numeric&&Number.isFinite(q.numeric.n)&&q.numeric.unit,q.id);
 ids.add(q.id);q.marks=q.rubric.length;
}
for(const l of Object.values(data.lessons)){
 assert(l.spec.length&&l.practice?.length>=3&&l.practice.every(x=>ids.has(x))&&l.steps.length>=2&&l.ask&&l.reason&&l.exam&&l.next&&l.method?.length>=2&&l.example&&data.bridges[l.bridge]&&l.blocks.length>=4,l.id+' incomplete');
}
for(const file of fs.readdirSync('scripts').filter(f=>f.startsWith('load-')&&f.endsWith('.mjs')).sort())(await import('./'+file)).default(data,{read,write,lines,rows,unique,list,assert});
for(const c of [...Object.values(data.lessons),...Object.values(data.cp)]){
 for(const [i,[k,row]] of c.blocks.entries()){
  if(k!=='%')continue;
  const other=c.blocks[i-1]?.[0]==='%'?c.blocks[i-1]:c.blocks[i+1];
  assert(other?.[0]==='%'&&row.split('|').length===other[1].split('|').length,c.id+' isolated or uneven table row '+row)
 }
}
for(const q of data.questions){
 const pool=data.questions.filter(x=>x.id!==q.id&&x.lesson===q.lesson);
 q.transfer=pool.find(x=>x.level>=2&&x.type!==q.type&&x.spec.some(r=>q.spec.includes(r)))?.id||pool.find(x=>x.type!==q.type)?.id||pool[0]?.id;
}
export function build(){
 fs.mkdirSync('dist',{recursive:true});
 const html=read('src/shell.html');
 const css=fs.readdirSync('src/style').sort().filter(f=>f.endsWith('.css')).map(f=>read('src/style/'+f)).join('\n');
 const js=fs.readdirSync('src/js').filter(f=>f.endsWith('.js')).sort().map(f=>'// '+f+'\n'+read('src/js/'+f)).join('\n');
 const code='(()=>{\n"use strict";\nconst D='+JSON.stringify(data).replaceAll('<','\\u003c')+';\n'+js+'\n})();';
 new vm.Script(code);
 assert(!/<\/script/i.test(code));
 write('dist/course.js',code);write('dist/course.css',css);
 const inlineHash=createHash('sha256').update(code).digest('base64');
 const site=html.replace("script-src 'self' 'unsafe-inline'","script-src 'self'").replace('<!--css-->','<link rel="stylesheet" href="course.css">').replace('<!--js-->','<script src="course.js"></script>');
 const portable=html.replace("script-src 'self' 'unsafe-inline'","script-src 'sha256-"+inlineHash+"'").replace('<!--css-->',()=>'<style>'+css+'</style>').replace('<!--js-->',()=>'<script>'+code+'</script>');
 write('dist/index.html',site);write('START_HERE.html',portable);
 write('tmp/course.json',JSON.stringify(data,null,2));coverage(data);
 console.log('Built',Object.keys(data.lessons).length,'lessons,',data.questions.length,'questions,',Object.keys(data.checks).length,'checks,',Buffer.byteLength(portable),'bytes');
}
if(process.argv[1].replaceAll('\\','/').endsWith('scripts/build.mjs'))build();
