function labBookText(c,mode=''){
 if(!c)return '';
 const k='cp'+c.id,show=mode==='answers'||!mode&&S.ui[k+'show'],d=S.ui[k+'draft']||'';
 const heading=tag('Core practical '+c.id+'   /   '+c.lesson)+'<h1>'+fmt(c.title)+'</h1><p class="intro">'+fmt(c.aim)+'</p>'+
 message('<strong>Simulated record.</strong> Interpret these observations as supervised school work. They are not instructions for home experiments. Follow your school’s risk assessment, eye protection and waste procedures.');
 const raw=heading+drawPic(c.fig)+blocks(c)+(mode?'<section class="practical-end">':'')+'<h2>Change one condition</h2><p>'+fmt(c.task)+'</p>';
 if(mode)return raw+(show?'<ol>'+c.points.map(t=>'<li>'+fmt(t)+'</li>').join('')+'</ol>'+message(fmt(c.exam)):emptyLines(8))+'</section>';
 return raw+area('ui:'+k+'draft','Your conclusion and evidence',d,5)+wrap(btn(show?'Cover the reasoning':'Compare my reasoning','cpShow',c.id,'primary'),tag('Self-check · '+c.points.length+' points'))+
 (show?'<section id="cpAnswer"><h3>Does your answer include each link?</h3>'+c.points.map((t,i)=>ticking('ui:'+k+'point'+i,t,!!S.ui[k+'point'+i])).join('')+message(fmt(c.exam),'good')+'</section>':'')
}
actions.cpShow=id=>{const k='cp'+id+'show';S.ui[k]=!S.ui[k];refresh('#cpAnswer')};
routes.practicals=()=>'<div class="reading">'+tag('Practical chemistry')+'<h1>Evidence from the bench</h1><p class="intro">Find the observation that would make you reject a result. Each record includes a change of conditions to explain on your own.</p><ol class="topiclist">'+Object.values(D.cp).sort((a,b)=>a.id.localeCompare(b.id)).map(c=>'<li>'+link(tag('CP'+c.id)+'<span>'+fmt(c.title)+'</span><small>'+c.lesson+'</small>'+arrow,'cp/'+c.id)+'</li>').join('')+'</ol>'+wrap(link('Practical decisions '+arrow,'lab/W19','btn primary'),link('All chapters','home','btn'))+'</div>';
routes.cp=([id])=>{
 const c=D.cp[id];if(!c)return '';
 if(!redrawing)setCursor(path,'CP'+id+' · '+c.title);
 return '<article class="reading">'+wrap(link(back+' Practical work','practicals','textlink'),link('Print record','print/cp/'+id,'btn small quiet'),link('Print with reasoning','print/cp/'+id+'/answers','btn small quiet'))+labBookText(c)+
 '<h2>Test the same skill</h2>'+wrap(link('Return to '+c.lesson,goLesson(c.lesson,'model'),'btn'),c.labs.filter(k=>labs[k]).map(k=>link(labs[k].name,'lab/'+k+(k==='W19'?'/'+c.id:''),'btn')).join(''))+
 '<ol class="topiclist">'+c.practice.map(h=>'<li>'+link(tag(h)+'<span>'+esc(Q[h].command)+' · '+Q[h].marks+' mark'+(Q[h].marks===1?'':'s')+'</span>'+arrow,goQ(h))+'</li>').join('')+'</ol></article>'
};
prints.cp=(id,mode)=>labBookText(D.cp[id],mode||'blank');
figures.cp12=()=>[cellArt(cell()),'High-resistance meter and a potassium nitrate bridge. Red on Cu, black on Zn. The display gives the reference prediction for the standard comparison.'];
function titrationArt(iodine=false){
 const dark=iodine?'#dbeaec':'#824985',liquid=iodine?'#d4a040':'#d6ede7',id='titra'+ ++serial;
 const s=marker(id,teal)+glass('pipette',82,43,iodine?'#aad9ed':liquid)+txt(82,25,'Pipette',17)+txt(79,223,'25.0 cm³',16)+ar('M105 229Q131 265 185 264',id)+glass('burette',242,23,dark)+glass('conical',242,185,liquid)+circ(242,185,3,dark)+line('M129 338H359',ink,4)+line('M265 58H330M258 154H330M283 287H330M366 337H396',ink,1.3)+txt(342,62,'Burette',17,ink,'start')+txt(342,92,iodine?'Thiosulfate':'Manganate(VII)',16,teal,'start')+txt(342,160,'Tap',17,ink,'start')+txt(342,266,'Conical flask',17,ink,'start')+txt(342,293,iodine?'Iodine and CuI':'Acidified Fe²⁺',16,teal,'start')+txt(410,342,'White tile',16,ink,'start');
 return svg(525,364,'Pipette transfers a measured portion to a conical flask over a white tile. The burette contains '+(iodine?'thiosulfate.':'manganate(VII).'),s)
}
figures.cp13a=()=>[titrationArt(),'The fixed volume belongs to the iron solution. Manganate(VII) is delivered from the burette.'];
figures.cp13b=()=>[titrationArt(true),'Transfer the copper solution by pipette. The brown iodine is generated in the flask. White CuI will remain at the end point.'];
figures.cp15=()=>[svg(540,270,'Separate tests. Left, a fresh portion of inorganic sample U. Centre and right, blank and positive control for the silver test on organic liquid V.',tube(85,34,'green')+tube(265,34,'colourless')+tube(445,34,'colourless')+line('M419 188Q445 218 471 188','#839799',9)+txt(86,24,'Inorganic U',17)+txt(267,24,'V · blank',17)+txt(445,24,'V · control',17)+txt(85,254,'Fresh portion',16)+txt(268,254,'No deposit',16)+txt(445,254,'Silver deposit',16)),'The left tube is a fresh portion of U. The other two are controls for the silver test on V. Treat the solvent blank and the known aldehyde under the same conditions as the unknown organic liquid.'];
figures.cp16=()=>[suctionArt('Aspirin crystals','#f6f6eb'),'Suction filtration after cooling. Keep the crystals. Use a trap between the side-arm flask and the suction source.'];
