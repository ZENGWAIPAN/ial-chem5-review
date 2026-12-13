figures.leafCell=()=>[svg(356,150,'Under load, electrons flow from the negative zinc electrode to positive copper. The standard reduction potentials are −0.76 and +0.34 volts.', 
 line('M60 66V28H154m48 0h94v38',ink,2.6)+line('M154 28l4 -6 8 12 8 -12 8 12 8 -12 8 12 4 -6',ink,2.4)+
 line('M88 16h55l-8 -6m8 6 -8 6',teal,2.3)+txt(76,21,'e⁻',17,teal)+txt(178,54,'load',15,ink)+
 '<path d="M17 77h86v38H17 M253 77h86v38H253" fill="#e4f1ef"/>'+
 line('M17 64v51h86V64M253 64v51h86V64',ink,2)+
 line('M83 93V70h190v23','#657c7b',8)+line('M83 93V70h190v23','#ffffff',4)+txt(178,97,'salt bridge',16)+
 line('M60 41v56','#657c7b',12)+line('M296 41v56',copper,12)+txt(32,54,'Zn',17,ink)+txt(322,54,'Cu',17,copper)+txt(58,139,'−0.76 V',18)+txt(297,139,'+0.34 V',18)+txt(178,136,'E° (reduction)',15))];
figures.leafMetal=()=>[svg(356,144,'Start with fresh portions of aqueous copper(II). The pale blue precipitate remains in excess sodium hydroxide but gives a deep blue solution in excess ammonia.',
 txt(177,19,'Cu²⁺(aq) · fresh portions',18,ink,'middle',650)+line('M177 26v10H80v12m97 -12h98v12',ink,1.6)+
 [[80,'NaOH','solid remains'],[275,'NH₃','deep blue solution']].map(([x,label,result],i)=>
 '<g transform="translate('+x+' 0)">'+line('M-38 53V99Q-38 119 -14 119Q10 119 10 99V53',ink,2.3)+'<path d="M-35 '+(i?72:104)+'H7V101Q7 116 -14 116Q-35 116 -35 101Z" fill="'+(i?'#24539b':'#89bacb')+'"/>'+
 (i?'':line('M-35 72H7','#527283',1.4)+[-27,-19,-11,-4].map((v,k)=>circ(v,105+4*(k%2),2.3,ink)).join(''))+
 txt(19,75,'excess',15,ink,'start')+txt(19,97,label,17,teal,'start',700)+txt(0,140,result,16)+'</g>').join(''))];
figures.leafArene=()=>[svg(356,151,'Both routes end at cyclohexane. The predicted starting energy is higher than benzene by 152 kilojoules per mole.',
 line('M10 10v119',ink,1.7)+line('M10 10l-5 8m5 -8 5 8',ink,1.7)+
 line('M28 22h116M208 70h118M28 123h298',teal,3)+txt(84,16,'3 isolated C=C',15)+txt(267,62,'benzene',16)+
 line('M43 26V118l-5 -7m5 7 5 -7M309 74V118l-5 -7m5 7 5 -7',ink,2.3)+txt(84,88,'−360',18)+txt(262,104,'−208',18)+
 line('M146 22h32m6 48h21',copper,1.6,'stroke-dasharray="3 4"')+line('M180 22v48m-4 -42 4 -6 4 6m-8 36 4 6 4 -6',copper,2.1)+
 txt(150,53,'152',18,copper,'middle',700)+txt(177,148,'cyclohexane   ·   ΔH in kJ mol⁻¹',15))];
figures.leafNitrogen=()=>[svg(356,145,'Phenylamine has nitrogen directly bonded to the phenyl ring. Benzylamine has a CH₂ group between ring and nitrogen.',
 ring(77,82,30)+line('M77 52V31',ink,2.5)+txt(71,25,'NH₂',21,teal,'start',700)+circ(74,6,1.95,ink)+circ(81,6,1.95,ink)+
 ring(246,82,30)+line('M246 52V32M279 21h22',ink,2.5)+txt(239,27,'CH₂',21,copper,'start',700)+txt(306,27,'NH₂',21,teal,'start',700)+circ(310,8,1.95,ink)+circ(317,8,1.95,ink)+
 txt(77,137,'phenylamine',17)+txt(263,137,'benzylamine',17))];
figures.leafSpectrum=()=>{
 let out=line('M8 102H347',ink,2);
 for(const [v,pattern,t] of [[67,[.25,.75,.75,.25],'2H'],[206,[3],'3H'],[259,[.75,1.5,.75],'3H']]){
  out+=txt(v,23,t,17,teal,'middle',650)+pattern.map((n,i)=>{const x=v+4*(i-(pattern.length-1)/2);return line('M'+x+' 102v-'+(23*n),teal,2.4)}).join('')
 }
 for(let n=0;n<=5;n++){const x=343-67*n;out+=line('M'+x+' 102v6',ink,1.5)+txt(x,125,n,15)}
 return [svg(356,151,'Simplified proton NMR of ethyl ethanoate. From high to low chemical shift, 2H quartet, 3H singlet and 3H triplet.',out+txt(178,147,'δ / ppm  ·  simplified ¹H NMR',16))]
};
function revisionSheet(code,print=false){
 const s=D.sheets[code],t=topicFor(code);if(!s)return '';
 const title=tag('WCH15/01   /   Reaction Notes')+tag('Topic '+t.num+'   /   One-page review');
 const recall='<b>Cover and recall</b> &nbsp;'+fmt(s.recall);
 return '<article class="revision"><div class="between">'+title+'</div><h1>'+esc(t.name)+'</h1><section class="sheetLead">'+drawPic(s.fig)+'<div><h2>'+esc(s.title)+'</h2><p>'+fmt(s.lead)+'</p></div></section>'+
 '<div class="sheetGrid">'+s.items.map((x,i)=>'<section><h2><span>'+(i+1)+'</span> '+fmt(x.title)+'</h2><p>'+fmt(x.body)+'</p>'+(print?'':link('Revisit '+x.lesson+' '+arrow,goLesson(x.lesson,'model'),'textlink small'))+'</section>').join('')+'</div>'+
 '<div class="sheetRecall"><p>'+recall+'</p>'+(print?'<p>'+fmt(s.answer)+'</p>':'<details><summary>Check the answer</summary><p>'+fmt(s.answer)+'</p></details>')+'</div></article>'
}
routes.sheet=([code])=>{
 const menu='<nav class="stepsnav" aria-label="Review sheets">'+D.topics.map(t=>link('Topic '+t.num,'sheet/'+t.code,code===t.code?'here':'',code===t.code?'aria-current="page"':'')).join('')+'</nav>';
 if(!code)return '<div class="reading">'+tag('Before you look')+'<h1>One-page reviews</h1><p>Pick a chapter. On a blank sheet, write one rule and an exception from memory. Then check which detail would change your answer.</p><ol class="topiclist">'+D.topics.map(t=>'<li>'+link(tag(t.num)+'<span>'+esc(t.name)+'</span>'+arrow,'sheet/'+t.code)+'</li>').join('')+'</ol></div>';
 if(!D.sheets[code])return '';
 return '<div class="reading">'+menu+wrap(link(back+' Chapter','chapter/'+code,'textlink'),link(icon('print')+' Print one page','print/sheet/'+code,'btn small'))+revisionSheet(code)+
 wrap(link('Try the mixed test '+arrow,'mix/'+code,'btn primary'),link('Follow a connection','map/'+code,'btn'),link('All review sheets','sheet','textlink'))+'</div>'
};
prints.sheet=code=>revisionSheet(code,true);
