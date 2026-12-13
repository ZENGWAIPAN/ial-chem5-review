export default (d,{rows,assert})=>{
 let s;
 for(const a of rows('sheets')){
  if(a[0].startsWith('@')){
   const [key,fig,title,lead,recall,answer]=a,id=key.slice(1);
   assert(a.length===6&&a.every(Boolean)&&d.topics.some(t=>t.code===id)&&!d.sheets[id],key);
   s=d.sheets[id]={id,fig,title,lead,recall,answer,items:[]}
  }else{
   const [lesson,title,body]=a;assert(a.length===3&&a.every(Boolean)&&lesson[0]===s.id&&d.lessons[lesson],lesson);
   s.items.push({lesson,title,body})
  }
 }
 for(const t of d.topics)assert(d.sheets[t.code]?.items.length===6,t.code)
};
