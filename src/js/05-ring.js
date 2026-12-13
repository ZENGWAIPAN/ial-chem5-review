const ringPts=(x,y,r)=>Array.from({length:6},(_,i)=>[x+r*Math.sin(i*Math.PI/3),y-r*Math.cos(i*Math.PI/3)]);
function ring(x,y,r,mode='circle',color=ink,w=2.6) {
 const p=ringPts(x,y,r);let z=line('M'+p.join('L')+'Z',color,w);
 if(mode==='circle')z+=circ(x,y,r*.59,'none',color,w);
 if(mode==='local'){
  const a=ringPts(x,y,r*.79);
  for(const j of [0,2,4])z+=line('M'+a[j]+'L'+a[j+1],color,w)
 }
 return z
}
function orbitalPic(mark='all',interactive=false){
 let s=ring(118,122,69,'circle');
 const p=ringPts(118,122,69);
 p.forEach(([x,y],i)=>{s+=line('M'+x+' '+y+'L'+(118+(x-118)*1.30)+' '+(122+(y-122)*1.30),ink,1.9);s+=txt(118+(x-118)*1.47,128+(y-122)*1.47,'H',16);s+=circ(x,y,mark==='all'||+mark===i?6:4,mark==='all'||+mark===i?teal:'#fff',ink)});
 s+=line('M247 24V228','#cbd3cd',1)+txt(118,252,'View from above',16);
 const pts=Array.from({length:6},(_,i)=>{const a=i*Math.PI/3+Math.PI/12;return [407+108*Math.sin(a),124-38*Math.cos(a)]});
 const orbit=(x,y,i)=>{
 const c=mark==='all'||+mark===i?1:.28;
 return '<g opacity="'+c+'"><path d="M'+x+' '+y+'c-9 -13 -25 -37 -16 -58q16 -28 32 0c9 21 -7 45 -16 58Z" fill="#55a79e" fill-opacity=".6" stroke="#16685f" stroke-width="1.5"/><path d="M'+x+' '+y+'c-9 13 -25 37 -16 58q16 28 32 0c9 -21 -7 -45 -16 -58Z" fill="#c98451" fill-opacity=".4" stroke="#94411d" stroke-width="1.5"/></g>'
 };
 for(const i of [0,5,1])s+=orbit(...pts[i],i);
 s+=line('M'+pts.join('L')+'Z',ink,3);
 for(const i of [4,2,3])s+=orbit(...pts[i],i);
 pts.forEach(([x,y])=>s+=circ(x,y,5,ink));
 s+=txt(407,252,'Tilted side view',16);
 if(interactive)p.forEach(([x,y],i)=>{s+=hit(x,y,24,'Highlight carbon '+(i+1)+' and its p orbital','lab','set/mark/'+i,mark===String(i))});
 return (interactive?liveSVG:svg)(560,272,'A regular ring with six carbon sites. Each carbon has one p orbital perpendicular to the ring plane, with a lobe on either side.',s)
}
figures.benzene=()=>[orbitalPic(),'Fig. A01   Six p orbitals. The two colours show opposite phases of each orbital. They do not represent charges.'];
const benzData=[['June 2023 · Q23',-120,-208],['January 2024 · Q13(c)',-118,-205]];
function levels(ref,obs,show){
 const d=ref*3,y=224+d*.49,z=224+obs*.49,id='ent'+ ++serial;
 let out=marker(id,ink)+line('M20 224H500','#426364',2)+txt(261,249,'Cyclohexane',17)+line('M26 '+y+'H214',copper,3)+txt(119,y-12,'Localised model',16,copper)+ar('M49 '+(y+6)+'V220',id,ink)+txt(60,155,d+' kJ mol⁻¹',17,copper,'start');
 if(show)out+=line('M277 '+z+'H489',teal,3)+txt(375,z-11,'Benzene',16,teal)+ar('M300 '+(z+5)+'V220',id,ink)+txt(316,182,obs+' kJ mol⁻¹',17,teal,'start')+line('M214 '+y+'H247V'+z+'H277',ink,1.6,'stroke-dasharray="4 4"')+txt(260,87,'?',19,ink);
 else out+=txt(377,133,'Measurement covered',16);
 return svg(520,264,'Predicted enthalpy change '+d+(show?', measured '+obs:'')+' kJ per mole, with the same final level.',out)
}
lab('W13','Benzene evidence','A01',{sheet:'0',evidence:'heat',mark:'all',hyp:'literal',pred:'',diff:'',claim:'',shown:false},
 (x,n)=>['A ring ends at the same product as the comparison structure but releases less energy. Where did it start?',['At lower enthalpy','At higher enthalpy','At the same enthalpy'],'Fix the common final level, then measure each drop upwards from that level.'],
 (x,trial)=>{
 const [source,ref,obs]=benzData[+x.sheet];const ev=x.evidence;
 let body=pickLab(x,'sheet',benzData.map((r,i)=>[String(i),r[0]]))+
 '<p>Reference C=C hydrogenation gives <strong>'+ref+' kJ mol⁻¹</strong> per double bond. Test a ring of three independent double bonds.</p>'+
 wrap(li('pred','Predicted change / kJ mol⁻¹',x.pred),lb('Uncover measurement','show','','primary'))+
 (x.shown?levels(ref,obs,true)+wrap(li('diff','Measured minus predicted / kJ mol⁻¹',x.diff),lb('Check the difference','check')):'');
 const paths={
 diffraction:['If the bonds were localised, which distances would you expect?', ['Two distinct lengths','One common length'],'Six equal distances of about 139 pm lie between typical single and double bond lengths. The alternating prediction fails.'],
 infrared:['What would a literal model of isolated C=C bonds lead you to look for?', ['An alkene band around 1650 cm⁻¹','Only C=O absorption'],'The usual isolated C=C stretch is absent and the ring shows arene bands. This supports a different bonding model. The spectrum alone cannot give a stabilisation energy.'],
 bromine:['If the ring contained ordinary isolated alkene bonds, what would dilute bromine do without a catalyst?', ['Lose its colour readily','Keep its colour indefinitely'],'An alkene polarises Br₂ readily. Benzene resists that addition. Bromination of benzene normally uses a halogen carrier and gives substitution.']
 };
 if(ev!=='heat'){
 const [prompt,opts,why]=paths[ev];
 body='<h3>'+prompt+'</h3>'+choices(shuffle(opts.map((o,i)=>[String(i),o]),ev),'lab','evidence/',x.choice)+(x.choice!==undefined?ringTestPicture(ev)+message((x.choice==='0'?'That is the old model’s prediction. ':'Go back to the isolated alkene comparison. ')+why,x.choice==='0'?'good':'bad'):'')
 }
 return pickLab(x,'evidence',[['heat','Enthalpy'],['diffraction','X-ray'],['infrared','IR'],['bromine','Bromine']])+(!trial?modelSwitch(x):'')+body+lnote(x)+
 (trial?'':'<div class="divider"><p>Select a carbon in the left-hand diagram. Find the same site in the tilted ring and follow its two lobes.</p>'+orbitalPic(x.mark,true)+wrap(ls('mark','Highlight a carbon and its p orbital',x.mark,[['all','All six'],...Array.from({length:6},(_,i)=>[String(i),'C'+(i+1)+' clockwise from top'])]))+'<output>'+(x.mark==='all'?'Each carbon contributes one p orbital.':'C'+(+x.mark+1)+' highlighted. The orbital extends both above and below the ring.')+'</output></div>')+
 lt('claim',trial?'Write your conclusion':'Write a measurement, its comparison and your inference',x.claim,3)+lb(trial?'Finish and compare':'Compare the argument','model')+
 (x.nudge&&!x.model?message('Lower than which prediction? Put '+(3*ref)+' and '+obs+' kJ mol⁻¹ on one number line. Which reaction releases more energy? Name the two starting structures.')+lb('Read the full comparison','full'):'')+
 (x.model?message((ev==='heat'?'Three localised C=C bonds predict '+(3*ref)+' kJ mol⁻¹. The measured change is '+(obs-3*ref)+' kJ mol⁻¹ less exothermic. Both routes end at cyclohexane, so benzene starts at a lower enthalpy than the hypothetical structure. This is evidence for stabilisation by delocalisation.':paths[ev][2])+'<br>Self-check · June 2023 Q23 uses bond lengths, hydrogenation and reactivity evidence. January 2024 Q13(c) asks about the enthalpy comparison. Use IR only where it is relevant to the question.<br>'+link('If the ring is stabilised, why does it react at all? '+arrow,'lesson/A04/W14')):'')
 },
 (x,k,v)=>{
 const [,ref,obs]=benzData[+x.sheet];
 if(k==='evidence'){x.choice=v;x.model=false}
 if(k==='show'){
  x.model=false;x.nudge=false;
  const ok=Chem.compare(x.pred,{n:ref*3,unit:'kJ mol⁻¹',implicit:true}).ok;
  x.shown=!!ok;sayLab(x,ok,ok?'Now subtract the negative prediction from the measured change.':'Write the sign for an exothermic change. Count three reference bonds.')
 }
 if(k==='check'){
  const ok=Chem.compare(x.diff,{n:obs-ref*3,unit:'kJ mol⁻¹',implicit:true}).ok;
  sayLab(x,ok,ok?'The positive difference means less energy was released than the localised model predicted.':'Lower than which prediction? Put '+(3*ref)+' and '+obs+' on one number line. Which releases more energy?')
 }
 if(k==='model'){if(x.evidence==='heat'&&!x.shown||x.evidence!=='heat'&&x.choice===undefined)return sayLab(x,false,'Make a prediction before comparing it with the evidence.');if(!x.claim.trim())return sayLab(x,false,'Try one sentence first. Name the comparison molecule.');
  x.nudge=x.evidence==='heat'&&/lower|less exothermic/i.test(x.claim)&&!/than|compar|locali[sz]ed|separate|hypothetical|expected|predic|model|\d/i.test(x.claim);
  x.model=!x.nudge
 }
 if(k==='full'&&x.nudge)x.model=true;
 },(x,k)=>{if(['sheet','evidence'].includes(k)){delete x.choice;Object.assign(x,{pred:'',diff:'',claim:'',shown:false,model:false,nudge:false})}});

// Values printed in the comparison on PDF p.20, June 2023. No drawing is to scale.
function ringTestPicture(ev){
 if(ev==='diffraction'){
  let s=ring(109,105,58)+ring(337,105,58,'blank')+line('M380 80V130',ink,2.6);
  for(const [x,dist] of [[109,[139,139,139,139,139,139]],[337,[150,129,150,153,153,153]]]){
   const p=ringPts(x,105,95);
   dist.forEach((v,i)=>{const [a,b]=p[i],[u,w]=p[(i+1)%6];s+=txt((a+u)/2,(b+w)/2+5,v,16,v===139?teal:copper)})
  }
  s+=txt(109,220,'Benzene',17)+txt(337,220,'Cyclohexene',17);
  return svg(446,236,'C–C distances in pm. Six times 139 in benzene. In cyclohexene the C=C measures 129. Single bonds measure 150 or 153.',s)+'<p class="caption">June 2023 · Q23. Distances in pm. Use the labels to compare lengths, as the structures are schematic.</p>'
 }
 if(ev==='infrared'){
  let s=line('M46 15V233H419',ink,1.7);
  const ax=v=>46+(1800-v)*373/400;
  for(let a=1800;a>=1400;a-=100){s+=line('M'+ax(a)+' 233v6',ink,1.5)+txt(ax(a),255,a,14)}
  s+=txt(230,280,'Wavenumber / cm⁻¹',16)+txt(48,14,'Transmittance / %',14,ink,'start');
  for(const [y,c,n,peaks] of [[40,copper,'Alkene',[1655]],[151,teal,'Arene',[1600,1500]]]){
   let d='';
   for(let a=1800;a>=1400;a-=2)d+=(d?'L':'M')+ax(a)+' '+(y+peaks.reduce((r,p)=>r+56*Math.exp(-(((a-p)/9)**2)),0));
   s+=line(d,c,2.4)+txt(58,y+28,n,17,c,'start')+txt(40,y+4,'90',13,ink,'end')+txt(40,y+60,'30',13,ink,'end');
   for(const p of peaks)s+=txt(ax(p),y+75,p,14,c)
  }
  return svg(442,294,'Simulated IR windows on separate scales. Alkene dips at 1655, model arene at 1600 and 1500 inverse centimetres.',s)+'<p class="caption">Teaching simulation · two separate traces on the same wavenumber scale. A typical arene is shown. Ring symmetry affects which vibrations appear. Neither paper supplies these traces.</p>'
 }
 const s=tube(88,11,'colourless',false,.78)+tube(300,11,'#bf671f',false,.78)+txt(88,180,'Cyclohexene',16)+txt(300,180,'Benzene',16)+txt(88,203,'Colour fades',15,teal)+txt(300,203,'Orange remains',15,copper);
 return svg(398,220,'Without a catalyst, in the dark at room temperature, cyclohexene rapidly decolourises bromine. Benzene does not.',s)+'<p class="caption">Qualitative model in an inert solvent at room temperature, away from UV. In June 2023 Q23 compare addition to cyclohexene with substitution on heating benzene with Br₂ and FeBr₃.</p>'
}
function modelSwitch(x){
 const local=x.hyp==='literal',s=ring(82,81,57,local?'local':'circle')+txt(173,53,local?'Three separate':'One continuous',17,ink,'start')+txt(173,78,local?'π bonds':'π system',17,ink,'start')+txt(173,114,local?'Two bond lengths':'One bond length',16,teal,'start');
 return pickLab(x,'hyp',[['literal','Localised prediction'],['common','Delocalised prediction']])+svg(360,162,local?'Localised ring with alternating bonds':'Delocalised ring with a common bond length',s,'hypothesis')
}
