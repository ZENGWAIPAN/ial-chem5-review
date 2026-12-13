// A decision changes the observation, then a separate judgement is recorded against a precise claim.
const scenes=[
 ['12','Read a cell','W01','A standard Zn | Zn²⁺ half-cell is on the left, Cu²⁺ | Cu on the right. Check a report that Cu is the positive electrode.','Can this observation, together with the named connections, support the report?',[
 ['Red on Cu, black on Zn, high-resistance meter','+1.10 V. The display settles.','yes','Red minus black is positive. Copper is at the higher potential.'],
 ['Red on Zn, black on Cu, high-resistance meter','−1.10 V. The display settles.','yes','The black terminal is now at the higher potential. The reversed sign still supports Cu as positive.'],
 ['Remove the ionic bridge','The display drifts. There is no stable comparison.','no','Without an ionic connection there is no reliable cell measurement. Replace the bridge and repeat.']]],
 ['13a','Follow a drop','W06','Use 0.0200 mol dm⁻³ manganate(VII) for 25.0 cm³ of acidified iron(II). The intended visible end point takes 24.95 cm³ into the flask.','Can the indicated titre stand as the volume delivered into this flask at the end point?',[
 ['Read with a 0.15 cm³ bubble still in the jet, which fills during the run','The reading difference is 25.10 cm³. The pink is just persistent.','no','The scale includes 0.15 cm³ that filled the jet. The apparent iron concentration is too high. Clear the jet before the initial reading and repeat.'],
 ['Fill the jet first and mix after each final drop','The reading difference is 24.95 cm³. The faint pink persists.','yes','The reading tracks the volume entering the flask. This is one usable titre. Obtain concordant repeats before reporting a mean.'],
 ['Continue for four extra 0.05 cm³ drops after the faint pink persists','The reading difference is 25.15 cm³. The liquid is distinctly pink.','no','The extra 0.20 cm³ is excess oxidising agent. An uncorrected titre would overestimate iron(II). Repeat with a fresh portion.']]],
 ['13b','Keep iodine in the flask','W07','A copper(II) aliquot releases iodine. Compare identical portions using 0.100 mol dm⁻³ thiosulfate.','Can you use this titre to estimate the initial copper(II) amount?',[
 ['Leave the liberated iodine in an open flask for a prolonged interval','The iodine colour fades before titration. The titre is 17.95 cm³.','no','Escaped iodine never reacts with thiosulfate. The result underestimates the original copper(II).'],
 ['Titrate promptly and add starch when pale yellow','Blue-black vanishes at 18.75 cm³. A white solid remains.','yes','The solid is CuI. Loss of the starch–iodine colour marks the end point. The Cu²⁺ and thiosulfate amounts are equal in this two-reaction sequence.'],
 ['Keep adding thiosulfate until the flask is clear','At 19.50 cm³ there is still a white solid. The blue-black colour disappeared earlier.','no','You have overshot. Removal of CuI is not the end point. Record a fresh run.']]],
 ['14','Weigh the product','W10','The collecting dish is 21.340 g. The theoretical maximum mass of the specified hydrated complex is 4.910 g.','Do these data support reporting a dry, isolated yield, assuming the specified product?',[
 ['Weigh the newly drained crystals once','The dish and wet crystals weigh 26.510 g.','no','Liquid trapped between crystals contributes mass. Report the anomalous apparent yield and dry under suitable conditions before reweighing.'],
 ['Reweigh after successive periods of appropriate drying','Combined masses are 25.505, 25.470 and 25.470 g.','yes','The last two masses agree. This supports a dry mass of 4.130 g under those conditions. Constant mass alone cannot establish purity.'],
 ['Leave soluble salts on the crystals and dry to constant mass','Combined masses are 26.440 and 26.440 g. A known contaminant remains.','no','Drying removes volatile material. A non-volatile salt can remain at constant mass. Washing and re-isolation are needed.']]],
 ['15','Narrow a green precipitate','W11','Candidates are Fe²⁺, Ni²⁺ and Cu²⁺. A few drops of NaOH give a green precipitate.','Can you now identify Ni²⁺ within this set?',[
 ['Add excess NaOH to the same portion','A green precipitate remains.','no','Both nickel(II) and iron(II) can fit this. A fresh ammonia test separates them.'],
 ['Add a little ammonia to a fresh portion and stop','A green precipitate forms.','no','You have repeated a shared observation. Record what happens in excess ammonia.'],
 ['Use excess ammonia after a few drops on a fresh portion','The green solid dissolves to give a blue solution.','yes','Iron(II) hydroxide would remain and copper(II) would have given a pale blue precipitate. Nickel(II) fits the sequence.']]],
 ['15','Trust a negative test','W17','A carbonyl sample is either propanal or propanone. It gives no silver deposit with Tollens’ reagent on gentle warming.','Does the complete evidence now support propanone over propanal?',[
 ['Check an aldehyde control and a solvent blank','The aldehyde gives a silver mirror. The blank gives no deposit.','yes','The known aldehyde responds and the blank is clean. The negative result now distinguishes the two candidates.'],
 ['Use a positive control which also gives no deposit','Neither sample nor known aldehyde gives silver.','no','The test failed its control. A failed test cannot exclude an aldehyde. Repeat with a functioning system.'],
 ['Use a fresh portion for 2,4-DNPH without checking the silver reagent','An orange precipitate forms. There is still no control for the original silver test.','no','Both candidates form derivatives. The new result does not rescue the original negative test.']]],
 ['16','Recover aspirin','W19','A simulated preparation gives 3.360 g of crude dry solid. The theoretical maximum aspirin mass is 3.600 g.','Does the result support reporting a yield of isolated recrystallised product?',[
 ['Collect and dry the solid before recrystallisation','A dry mass of 3.360 g. Melting range 124–131 °C.','no','This is crude mass. Impurities can raise the mass and broaden the melting range.'],
 ['Recrystallise, cool, collect by suction and dry to constant mass','A dry mass of 2.750 g. Melting range 134–135 °C.','yes','The isolated product is drier and the narrow range is consistent with the reference. The percentage yield uses 3.600 g as denominator.'],
 ['Discard the crystals and evaporate all the mother liquor','The residue weighs 0.480 g. The melting range is broad.','no','The retained liquid contains soluble impurities and some product. The isolated crystals were the fraction to keep.']]],
 ['16','Check the melting range','W19','A reference measured on this apparatus melts at 134–136 °C. A sample is labelled aspirin.','Is this good evidence for a relatively pure material consistent with the reference?',[
 ['Heat very rapidly through the expected range','The thermometer reads 139–144 °C as the sample melts.','no','Temperature lag can give a high, broad reading. Slow down near the expected range and compare under matched conditions.'],
 ['Use a dry, finely powdered sample and heat slowly near the range','The first liquid appears at 134 °C. The last crystal disappears at 135 °C.','yes','A narrow range near the reference supports relative purity. Agreement alone does not prove identity.'],
 ['Test visibly damp crystals','The sample softens at 122 °C and the last solid disappears at 131 °C.','no','Residual solvent can depress and broaden the transition. Dry the sample appropriately and repeat.']]]
];
scenes.push(...D.techniques);
function benchReport(x){
 const [cp,name,lab,task,claim,actions]=scenes[x.scene],i=+x.pick;
 if(cp.startsWith('20.'))return techniqueObservation(cp,i);
 if(cp==='12'&&i!==2)return cellArt(cell('Zn','Cu',i===1,false));
 if(cp==='13a'||cp==='13b'){
  const v=(cp==='13a'?[25.10,24.95,25.15]:[17.95,18.75,19.50])[i],c=v*(cp==='13a'?.02*5:.100)/25;
  return readings([['Titre',v.toFixed(2)+' cm³'],['Apparent c · 25.0 cm³ aliquot',c.toPrecision(3)+' mol dm⁻³']])+'<p class="caption">Calculated as if the reading were valid. Decide whether to use it.</p>'
 }
 if(cp==='14'||(cp==='16'&&x.scene==='6')){
  const m=(cp==='14'?[5.170,4.130,5.100]:[3.360,2.750,.480])[i],t=cp==='14'?4.910:3.600;
  return readings([['Material weighed',m.toFixed(3)+' g'],['Apparent yield',(100*m/t).toPrecision(3)+'%']])+formula(m.toFixed(3)+' ÷ '+t.toFixed(3)+' × 100')
 }
 if(x.scene==='4')return svg(320,172,'The first sample gives a green solid. The second result is described in the observation.',tube(77,7,'green',true,.73)+tube(238,7,i===2?'blue':'green',i!==2,.73)+txt(77,159,'Initial',15)+txt(238,159,'After test',15));
 if(x.scene==='7')return meltRanges([[134,136],[[139,144],[134,135],[122,131]][i]]);
 return ''
}
function meltRanges(data,label='Sample'){
 const a=t=>70+(t-120)*12.8;
 let s=line('M70 120H390',ink,1.7);
 for(let n=120;n<=145;n+=5)s+=line('M'+a(n)+' 120v6',ink,1.5)+txt(a(n),143,n,14);
 data.forEach(([u,v],i)=>{
  const y=41+i*53,c=i?copper:teal;
  s+=txt(7,y+4,i?label:'Ref.',14,ink,'start')+line('M'+a(u)+' '+y+'H'+a(v),c,6)+line('M'+a(u)+' '+(y-10)+'v20M'+a(v)+' '+(y-10)+'v20',c,2.3)+txt((a(u)+a(v))/2,y-15,u+'–'+v,14,c)
 });
 return svg(418,181,'Reference and '+label.toLowerCase()+' melting ranges in degrees Celsius. Reference '+data[0].join(' to ')+', '+label.toLowerCase()+' '+data[1].join(' to ')+'.',s+txt(231,169,'Temperature / °C',16))
}
function decisionView(x,trial){
 const [cp,title,model,task,claim,options]=scenes[x.scene],option=options[x.pick];
 return ls('scene','Select a decision',x.scene,scenes.map(([id,t],i)=>[String(i),techniqueHeading(id)+' · '+t]))+
 '<p class="caption">Simulated school record · compare outcomes under supervision.</p><h3>'+title+'</h3><p>'+task+'</p>'+
 choices(shuffle(options.map(([t],i)=>[String(i),t]),'cp'+x.scene),'lab','pick/',x.pick)+
 (option?'<div id="observed"><h4>What happened</h4><output>'+fmt(option[1])+'</output>'+benchReport(x)+'</div><p><b>'+claim+'</b></p>'+wrap(lb('Yes, with this evidence','judge','yes'),lb('No, check again','judge','no'))+lnote(x):'')+
 (x.note?wrap(lb('Next decision','next','','primary'),lb('Repeat this decision','repeat')):'')+
 (x.log.length?'<details><summary>Decisions recorded · '+x.log.length+'</summary>'+(x.log.length>30?'<p class="caption">Showing your last 30 judgements.</p>':'')+x.log.slice(-30).reverse().map(([k,i,v])=>'<p><strong>'+scenes[k][1]+'</strong> · '+scenes[k][5][i][0]+'<br>'+scenes[k][4]+' '+(v==='yes'?'Yes':'No')+' · '+(scenes[k][5][i][2]===v?'Supported':'Reconsider')+'</p>').join('')+'</details>':'')+
 techniqueLinks(cp,model)
}
lab('W19','Practical decisions','S08',{scene:'0',pick:'',log:[]},
 (x,n)=>n%2?['Can an indicator show the end point even if a precipitate remains?',['Yes, if the solid is a product','No, the flask must be transparent','Only if every ion is colourless'],'Track the coloured species. CuI can remain when the last starch–iodine colour disappears.']:
 ['A mass is unchanged on redrying but the apparent yield is 104%. Can you accept the purity claim?',['No, a dry contaminant can remain','Yes, the mass is constant','Report 100% instead'],'Constant mass addresses loss on drying. It cannot exclude a dry salt or a wrong product formula.'],
 decisionView,(x,k,v)=>{
  if(k==='pick')x.pick=v;
  if(k==='next'||k==='repeat'){if(k==='next')x.scene=String((+x.scene+1)%scenes.length);x.pick=''}
  if(k==='judge'){
   const a=scenes[x.scene][5][x.pick],ok=v===a[2];x.log.push([x.scene,x.pick,v]);
   sayLab(x,ok,(ok?'Your judgement fits. ':a[2]==='no'?'The conclusion goes too far. ':'This evidence can support the limited claim. ')+a[3])
  }
 },x=>{x.pick=''});
