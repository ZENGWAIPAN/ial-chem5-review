// Only reviewed transformations are checked. A reverse step still specifies the forward laboratory operation.
const structures={
 mebr:['Bromomethane','CH₃Br'],etbr:['Bromoethane','CH₃CH₂Br'],me:['Methylmagnesium bromide','CH₃MgBr'],et:['Ethylmagnesium bromide','CH₃CH₂MgBr'],
 cn:['Propanenitrile','CH₃CH₂CN'],acid:['Propanoic acid','CH₃CH₂COOH'],acyl:['Propanoyl chloride','CH₃CH₂COCl'],amide:['Propanamide','CH₃CH₂CONH₂'],amine:['Propan-1-amine','CH₃CH₂CH₂NH₂'],
 etoh:['Ethanol','CH₃CH₂OH'],iso:['Propan-2-ol','CH₃CH(OH)CH₃'],tert:['2-Methylpropan-2-ol','(CH₃)₃COH'],ethacid:['Ethanoic acid','CH₃COOH'],but:['Butan-2-ol','CH₃CH(OH)CH₂CH₃'],
 eneal:['But-3-enal','CH₂=CHCH₂CHO'],eneacid:['But-3-enoic acid','CH₂=CHCH₂COOH'],propanone:['Propanone','CH₃COCH₃'],ethene:['Ethene','CH₂=CH₂']
};
const reagentList={mg:'Mg',direct:'Aqueous NaOH',cyan:'KCN',hyd:'Dilute aqueous HCl',hal:'PCl₅',amm:'Excess NH₃',reduce:'LiAlH₄',co:'CO₂',hcho:'HCHO',etcho:'CH₃CHO',prcho:'CH₃CH₂CHO',ket:'(CH₃)₂CO',water:'H₂O',x:'Reagent X',oxidise:'Acidified dichromate(VI)'};
const conditions={dry:'Dry ether, exclude water',wet:'Aqueous from the start',alcohol:'Ethanol, heat under reflux',reflux:'Aqueous, heat under reflux',cold:'Cool, excess aqueous reagent',room:'Room temperature as specified',dryroom:'Dry conditions, room temperature',distil:'Warm and distil immediately'};
const workUps={acid:'Dilute aqueous acid after addition',save:'Retain the dry ether solution',isolate:'Separate and purify the organic product',release:'Hydrolyse, then liberate the free amine',filter:'Filter and purify crystals on cooling',alkali:'Keep the aqueous carboxylate salt',none:'No isolation or work-up needed'};
const reactionDeck={
 formMe:['mebr','me','mg','dry','save','Insert Mg into C–Br without adding a carbon. A proton donor would consume the reagent.','Med','1 · bromomethane'],
 formEt:['etbr','et','mg','dry','save','The two-carbon skeleton is retained. The carbon attached to Mg now acts as a nucleophile.','Etd','1, 2 · bromoethane'],
 cyano:['etbr','cn','cyan','alcohol','isolate','Substitution attaches the carbon of CN⁻. Using OH⁻ instead gives an alcohol with only two carbons.','CN','1, 2 · bromoethane  /  3 · cyanide'],
 hydro:['cn','acid','hyd','reflux','isolate','The nitrile carbon becomes the carboxyl carbon. Isolate the acid before a moisture-sensitive next step.','Ac','1, 2 · bromoethane  /  3 · cyanide'],
 carbon:['et','acid','co','dry','acid','Capture CO₂ first. Acid then converts the magnesium carboxylate to the free acid.','Ac','1, 2 · bromoethane  /  3 · CO₂'],
 activate:['acid','acyl','hal','dryroom','isolate','Replacing the acid OH by Cl activates the carbonyl carbon. Moisture would hydrolyse the acyl chloride.','Ch','1–3 · acid skeleton retained'],
 amide:['acyl','amide','amm','cold','isolate','Ammonia attacks the acyl carbon and a second molecule accepts a proton. Excess ammonia favours the amide.','Am','1–3 · acid skeleton retained'],
 free:['cn','amine','reduce','dry','release','The C≡N group becomes CH₂NH₂. The nitrile carbon and nitrogen are both retained.','Ba','1, 2 · bromoethane  /  3 · cyanide'],
 primary:['me','etoh','hcho','dry','acid','Methanal has two H on its carbonyl carbon. They both remain at the carbon bearing OH.','EtOH','1 · CH₃MgBr  /  2 · methanal'],
 secondary:['me','iso','etcho','dry','acid','Ethanal retains one H on the carbonyl carbon. It becomes the CH bearing OH.','Iso','1 · CH₃MgBr  /  2, 3 · ethanal'],
 tertiary:['me','tert','ket','dry','acid','The carbonyl carbon has two carbon neighbours already. The new methyl group makes a third.','Tert','1 · CH₃MgBr  /  2, 3, 4 · propanone'],
 ethacid:['me','ethacid','co','dry','acid','The new carbon comes from CO₂. Keep both oxygen atoms and protonate the carboxylate at work-up.','Eth','1 · CH₃MgBr  /  2 · CO₂'],
 butMe:['me','but','prcho','dry','acid','Add methyl to the carbonyl carbon of propanal. That carbon becomes C2 in butan-2-ol.','But','1 · CH₃MgBr  /  2, 3, 4 · propanal'],
 butEt:['et','but','etcho','dry','acid','Here the two-carbon group comes from the organomagnesium reagent. Ethanal supplies C1 and C2.','But','1, 2 · ethanal  /  3, 4 · C₂H₅MgBr'],
 newX:['eneal','eneacid','x','room','isolate','Use the supplied selectivity. Only the aldehyde is oxidised. A retained isolated C=C is part of the target.','En','1–4 · aldehyde skeleton retained'],
 alcohol:['etbr','etoh','direct','reflux','isolate','Aqueous hydroxide favours substitution. Hot concentrated ethanolic base could give ethene by elimination.','EtOH','1, 2 · bromoethane']
};
const routeCases={
 me:['Four partners for CH₃MgBr',['me'],['etoh','iso','tert','ethacid'],['primary','secondary','tertiary','ethacid'],1,'Choose HCHO, CH₃CHO, (CH₃)₂CO or CO₂. Match the product after work-up. Repeat with a different partner.'],
 but:['Two cuts for butan-2-ol',['mebr','etbr'],['but'],['formMe','formEt','butMe','butEt'],2,'Choose either halogenoalkane. You may supply one aldehyde. Which part of the product did that aldehyde contribute?'],
 amide:['Four steps to propanamide',['etbr'],['amide'],['cyano','hydro','carbon','formEt','activate','amide','alcohol'],4,'Make the three-carbon amide from bromoethane via the acid and acyl chloride. Use two different sources for the extra carbon on successive attempts.'],
 amine:['One extra carbon, then an amine',['etbr'],['amine'],['cyano','free','alcohol','hydro'],2,'Keep the nitrile nitrogen in the product. Count carbons before choosing a reduction.'],
 x:['New reaction card',['eneal'],['eneacid'],['newX'],1,'Reagent X converts RCHO to RCOOH at room temperature, leaving an isolated C=C unchanged. Isolate the acid. No reaction of ketones is specified.']
};
const routeLabels={Med:'¹CH₃MgBr',Etd:'¹CH₃–²CH₂MgBr',CN:'¹CH₃–²CH₂–³C≡N',Ac:'¹CH₃–²CH₂–³COOH',Ch:'¹CH₃–²CH₂–³COCl',Am:'¹CH₃–²CH₂–³CONH₂',Ba:'¹CH₃–²CH₂–³CH₂NH₂',EtOH:'¹CH₃–²CH₂OH',Iso:'¹CH₃–²CH(OH)–³CH₃',Tert:'¹CH₃–²C(OH)(³CH₃)–⁴CH₃',Eth:'¹CH₃–²COOH',But:'¹CH₃–²CH(OH)–³CH₂–⁴CH₃',En:'¹CH₂=²CH–³CH₂–⁴COOH'};
const planReset={steps:[],start:'',substrate:'',reagent:'',conditions:'',workup:'',complete:false};
const structureText=k=>structures[k][1]+' · '+structures[k][0].toLowerCase();
const menuEntries=(obj,keys=Object.keys(obj))=>keys.map(k=>[k,obj[k]]);
const routeStarts=x=>routeCases[x.task][x.direction==='forward'?1:2];
function routeProgress(x){
 const [name,starts,targets,ids,limit,prompt]=routeCases[x.task],back=x.direction==='back',dest=back?starts:targets;
 const fixed=x.start||routeStarts(x)[0],current=x.steps.length?reactionDeck[x.steps.at(-1)][back?0:1]:fixed;
 return {name,starts,targets,ids,limit,prompt,back,dest,fixed,current}
}
const routeTargets=(x,p)=>[...new Set([...p.ids.flatMap(i=>reactionDeck[i].slice(0,2)),...(x.task==='x'?['propanone','acid']:['ethene','etoh','acyl','amine','cn','acid'])])].filter(k=>k!==p.current);
function carbonTrack(x){
 const ids=x.direction==='back'?x.steps.slice().reverse():x.steps;
 if(!ids.length)return '';
 return '<h3>Your route in the forward direction</h3><ol class="routelist">'+ids.map(id=>{
  const [u,v,r,c,w,why,map,source]=reactionDeck[id];
  return '<li>'+formula(structures[u][1]+' → '+structures[v][1])+'<p>'+reagentList[r]+' · '+conditions[c]+' · '+workUps[w]+'</p><p>'+why+'</p><strong>'+routeLabels[map]+'</strong><p class="caption">'+source+'</p></li>'
 }).join('')+'</ol><p class="caption">Superscript numbers here are tracing labels, not isotopes or charges. Match each labelled C to the source below it.</p>'
}
function routePlanner(x,trial){
 const p=routeProgress(x),start=routeStarts(x),end=p.dest.map(structureText).join(' or '),extra=x.task==='me'?['water','mg']:x.task==='x'?['oxidise','reduce','hyd','mg']:['mg','direct','cyan','hyd','ket','amm','water','reduce','oxidise'];
 const reagents=shuffle([...new Set([...p.ids.map(k=>reactionDeck[k][2]),...extra])],x.task);
 let s=ls('task','Route brief',x.task,Object.entries(routeCases).map(([k,d])=>[k,d[0]]))+pickLab(x,'direction',[['forward','From the starting material'],['back','From the target']])+
 '<p class="'+(x.task==='x'?'note':'')+'">'+p.prompt+'</p>';
 if(!x.steps.length&&start.length>1)s+=ls('start',p.back?'Target':'Starting material',p.fixed,start.map(k=>[k,structureText(k)]));
 s+=formula(structures[p.fixed][1]+(p.back?' ⇐ ':' → ')+p.dest.map(k=>structures[k][1]).join(' or '));
 if(p.back)s+='<p class="caption">Choose a precursor, then supply the reagents and conditions for the forward reaction. A disconnection is a planning step.</p>';
 if(!x.complete){
  s+='<h3>Step '+(x.steps.length+1)+' of '+p.limit+' · '+structures[p.current][1]+'</h3><div class="checkgrid">'+
  labSelect(x,'substrate',p.back?'Proposed precursor':'Proposed product',shuffle(routeTargets(x,p).map(k=>[k,structureText(k)]),p.current))+
  labSelect(x,'reagent','Reagent or partner',menuEntries(reagentList,reagents))+
  labSelect(x,'conditions','Conditions',menuEntries(conditions))+labSelect(x,'workup','Then…',menuEntries(workUps))+'</div>'+
  lb('Test this step','step','','primary')
 }
 s+=lnote(x)+wrap(x.steps.length>0&&lb('Undo one step','undo','','small'),lb('Try another route','retry','','small'))+carbonTrack(x);
 if(x.doneRoutes.length)s+='<details><summary>Completed sequences · '+x.doneRoutes.length+'</summary>'+x.doneRoutes.map(r=>'<p>'+r.split(',').map(i=>structures[reactionDeck[i][0]][1]+' ('+reagentList[reactionDeck[i][2]]+')').join(' → ')+' → '+structures[reactionDeck[r.split(',').at(-1)][1]][1]+'</p>').join('')+'</details>';
 return s+'<details data-keep="manualRoute"><summary>Other valid route · check manually</summary>'+lt('other','Structures, reagents, conditions and isolation at each arrow',x.other,5)+'<p>Check electron-rich and electron-poor partners, count every carbon and keep water away from organomagnesium reagents until the correct stage. Justify any selectivity using the supplied evidence. This draft is for self-review.</p></details><p class="caption">Paper chemistry in a supervised teaching context. These are selected exam transformations. Hazard assessment and authorised laboratory procedures are separate requirements.</p>'
}
const clearDecision=x=>Object.assign(x,{reagent:'',workup:'',conditions:'',substrate:'',complete:false});
function routeAction(x,k){
 if(k==='undo'){x.steps.pop();clearDecision(x)}
 if(k==='retry'){resetRoute(x)}
 if(k!=='step')return;
 const p=routeProgress(x),fail=t=>sayLab(x,false,t),u=p.back?x.substrate:p.current,v=p.back?p.current:x.substrate;
 if(!u||!v||!x.reagent||!x.conditions||!x.workup)return fail('Choose both structures, a reagent, the conditions and a work-up.');
 const found=p.ids.find(i=>reactionDeck[i][0]===u&&reactionDeck[i][1]===v),r=found&&reactionDeck[found],org=['me','et'].includes(u),making=x.reagent==='mg';
 if(org&&(x.reagent==='water'||['wet','reflux','alcohol','cold'].includes(x.conditions)))return fail('The proton donor destroys the organomagnesium reagent before addition. '+(u==='me'?'CH₃MgBr + H₂O → CH₄ + Mg(OH)Br.':'C₂H₅MgBr + H₂O → C₂H₆ + Mg(OH)Br.')+' You now have an alkane. Restart the step with a dry sample.');
 if(making&&['wet','alcohol','reflux','cold'].includes(x.conditions))return fail('You cannot keep a Grignard reagent in a protic solvent. Water or ethanol consumes it. Choose a dry medium.');
 if(x.reagent==='x'&&u!=='eneal')return fail('The card specifies RCHO. Check the H on the carbonyl carbon. A ketone lies outside the rule.');
 if(u==='etbr'&&x.reagent==='direct'&&v!=='etoh')return fail('Aqueous hydroxide favours ethanol here. It cannot give a third carbon. A hot concentrated ethanolic base would favour elimination to ethene.');
 if(!r){
  if(x.reagent==='co'&&!org)return fail('CO₂ needs the nucleophilic carbon partner. Build it from the halide before attempting carboxylation.');
  return fail('That connection is outside the reviewed steps for this brief. Check the carbon count and the functional group. If you have a different valid route, use the manual check below.')
 }
 const [, ,reag,cond,w,why]=r;
 if(x.reagent!==reag){
  if(org)return fail('Rebuild the product around the carbon bonded to oxygen. Keep the group from RMgBr intact. The partner must supply every remaining carbon and the required oxygen atoms.');
  if(u==='cn')return fail('Hydrolysis converts the nitrile carbon into a carboxyl carbon. Reduction keeps the nitrogen as an amino group. Which outcome do you need?');
  if(x.task==='x')return fail('Choose the reaction for which the stated selectivity is guaranteed.');
  return fail('This reagent does not match the selected change in the reviewed route. Name the bond to form before choosing it.')
 }
 if(x.conditions!==cond)return fail(cond==='dry'?'Use dry ether until the carbon–carbon bond has formed.':cond==='dryroom'?'The product would hydrolyse on contact with water. Use the dry conditions in the list.':cond==='reflux'?'Keep a volatile reactant in contact with the aqueous reagent as you heat.':cond==='alcohol'?'The cyanide substitution here uses an ethanolic medium with prolonged heating.':cond==='cold'?'The acyl halide reacts readily. Use the cool, excess reagent option.':'Read the temperature from the information card.');
 if(x.workup!==w)return fail(w==='save'?'Keep the organomagnesium reagent in its dry ether solution. An aqueous treatment now would destroy it.':w==='acid'?(x.reagent==='co'?'The immediate product is a carboxylate. Release the acid.':'The immediate product is a magnesium alkoxide. Protonate its oxygen after addition.'):w==='release'?'Account for the aluminium species first and recover the unprotonated amine.':'The next arrow needs the isolated organic material. A soluble product may remain in a filtrate. Choose separation and purification.');
 const left=p.limit-x.steps.length-1,next=p.back?u:v;
 function reachable(node,n){
  if(p.dest.includes(node))return true;
  if(n===0)return false;
  return p.ids.some(i=>{const d=reactionDeck[i];return d[p.back?1:0]===node&&reachable(d[p.back?0:1],n-1)})
 }
 if(!reachable(next,left))return fail('This reaction could make '+structures[v][1]+'. It leaves no reviewed route to the target in '+left+' further steps. Keep the chemistry and rethink the plan.');
 x.steps.push(found);clearDecision(x);x.complete=p.dest.includes(next);
 if(x.complete){
  const path=(p.back?x.steps.slice().reverse():x.steps).join(',');
  if(!x.doneRoutes.includes(path))x.doneRoutes.push(path)
 }
 sayLab(x,true,(x.complete?'Route complete. ':'Step fits. ')+structures[v][0]+' · '+why)
}
function resetRoute(x){Object.assign(x,structuredClone(planReset))}
lab('W18','Route planner','S06',{...planReset,task:'me',direction:'forward',other:'',doneRoutes:[]},
 (x,n)=>n%2?['Which partner can supply the new carboxyl carbon to a Grignard reagent?',['Carbon dioxide','Water','Magnesium'],'CO₂ supplies one carbon and two oxygen atoms. Acid work-up supplies the proton.']:
 ['A proposed route uses water to dilute CH₃MgBr before adding ethanal. Which hydrocarbon forms?',['Methane','Ethane','Propene'],'The methyl end accepts a proton. You lose the reagent needed for C–C bond formation.'],
 routePlanner,routeAction,(x,k,v)=>{if(['task','direction','start'].includes(k)){resetRoute(x);if(k==='start')x.start=v}});
