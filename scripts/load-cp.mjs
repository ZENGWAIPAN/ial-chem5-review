export default function(data,{lines,unique,list,assert}){
 let cp;
 for(const line of lines('practicals')){
  const ch=line[0],t=line.slice(1),a=t.split('|');
  if(ch==='@'){
   const [id,lesson,title,fig,tools,aim]=a;
   cp={id,lesson,title,fig,labs:list(tools),aim,blocks:[],points:[],practice:data.questions.filter(q=>q.cp===id).map(q=>q.id)};
   assert(data.lessons[lesson].cp===id&&aim&&title&&fig,line);
   unique(data.cp,id,cp)
  }else if(ch==='!')cp.task=t;
  else if(ch==='>')cp.points.push(t);
  else if(ch==='<')cp.exam=t;
  else cp.blocks.push('#=^%*'.includes(ch)?[ch,t]:['p',line]);
 }
 for(const c of Object.values(data.cp))assert(c.task&&c.exam&&c.points.length>=3&&c.blocks.filter(b=>b[0]==='%').length>=3&&c.blocks.length>=10,c.id);
}
