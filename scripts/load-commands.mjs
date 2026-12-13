export default(d,{rows,assert})=>{
 d.commands=rows('commands').map(([word,guide,prompt,answer,...evidence])=>{assert(word&&guide&&prompt&&answer&&evidence.length===2);return{word,guide,prompt,answer,evidence}});
 assert(new Set(d.commands.map(c=>c.word)).size===11)
};
