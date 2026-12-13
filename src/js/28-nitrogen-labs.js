const amines={
 Ph:['Phenylamine','C₆H₅NH₂','C₆H₅NH₃⁺','Direct attachment lets the pair overlap with the ring. Protonation removes that stabilising interaction.'],
 Bz:['Phenylmethanamine','C₆H₅CH₂NH₂','C₆H₅CH₂NH₃⁺','The saturated CH₂ breaks conjugation. The lone pair is more available than in phenylamine.'],
 Am:['Ammonia','NH₃','NH₄⁺','There is no electron-donating alkyl group to increase the electron density at N.'],
 Bu:['Butylamine','CH₃CH₂CH₂CH₂NH₂','CH₃CH₂CH₂CH₂NH₃⁺','The alkyl group donates electron density through σ bonds. The pair is more available than in ammonia.'],
 Et:['Ethylamine','CH₃CH₂NH₂','CH₃CH₂NH₃⁺','An ethyl group donates electron density. No adjacent π system can share the nitrogen pair.'],
 Ac:['Ethanamide','CH₃CONH₂','','The lone pair can overlap with C=O. Amide nitrogen is a very weak base. In sufficiently strong acid the amide can protonate on O.']
};
const aminePairs=[['Ph','Bz',1],['Bu','Am',0],['Ph','Am',1],['Et','Ac',0]];
function basePic(x){
 const pair=aminePairs[x.case];let s='';
 for(const i of [0,1]){
  const k=pair[i],y=65+i*154,n=245;
  if(k==='Ph'||k==='Bz'){
   const a=k==='Ph'?167:114;
   s+=ring(a,y+22,44)+line('M'+(a+38.1)+' '+y+'h'+(k==='Ph'?23:14),ink,2.2);
   if(k==='Bz')s+=txt(187,y+6,'CH₂',17,copper)+line('M209 '+y+'H229',ink,2.2);
   if(k==='Ph'&&x.analysed)s+=line('M236 '+(y-25)+'q-37 -19 -60 21',copper,2.1,'stroke-dasharray="4 4"');
  }else if(k==='Am')s+=txt(183,y+6,'H',19)+line('M199 '+y+'H229');
  else{
   s+=txt(189,y+6,{Bu:'CH₃CH₂CH₂CH₂',Et:'CH₃CH₂',Ac:'CH₃C'}[k],19,ink,'end')+line('M195 '+y+'H229');
   if(k==='Ac')s+=line('M180 '+(y-10)+'v-19M186 '+(y-10)+'v-19')+txt(183,y-35,'O',19,copper)
  }
  const bound=x.analysed&&pair[2]===i;
  s+=txt(n,y+7,'N',21,teal,'middle',700)+txt(n+28,y+7,bound?'H₃⁺':'H₂',19,teal,'start');
  if(!bound)s+=circ(n-4,y-18,2.3,copper)+circ(n+4,y-18,2.3,copper);
  s+=txt(16,y+81,amines[k][0]+(bound?' · after H⁺':''),16,ink,'start')+hit(n,y,23,amines[k][1]+' nitrogen','lab','site/'+i,x.site===String(i));
 }
 return liveSVG(333,315,'Two nitrogen centres. Choose the one whose lone pair is more available to a proton.',s+line('M9 158H322','#c5cfc9',1.3),'basePic')
}
const sidechains={Gly:'CH₂',Ala:'CH(CH₃)',Val:'CH[CH(CH₃)₂]'};
const aaMenu=[['Gly','Glycine'],['Ala','Alanine'],['Val','Valine']];
const chargeWord=q=>q>0?'+'+q:q<0?'−'+(-q):'0';
function aaDraft(x){
 const [a,b]=[x.nterm,x.cterm],z=(a==='plus'?1:0)+(b==='minus'?-1:0);
 return [a==='plus'?'H₃N⁺':'H₂N',sidechains[x.acid],b==='minus'?'COO⁻':'COOH',z]
}
const aaRegions={acid:['plus','hold','Excess H⁺ favours the ammonium group and COOH.'],middle:['plus','minus','The carboxyl group has lost H⁺. The amino end still carries one extra H. Opposite charges cancel.'],base:['free','minus','At high pH, OH⁻ removes H⁺ from NH₃⁺ to give NH₂ and water. The carboxyl group remains COO⁻.']};
function aaView(x){
 const [n,r,c,z]=aaDraft(x),solved=x.analysed;
 return wrap(ls('acid','Amino acid',x.acid,aaMenu),ls('region','Solution region',x.region,[['acid','Strongly acidic'],['middle','Middle region · zwitterion'],['base','Strongly alkaline']]))+
 '<p>Choose the predominant form in this region. These side chains have no other ionising groups in the model.</p>'+formula(n+'–'+r+'–'+c)+
 '<div class="checkgrid">'+ls('nterm','Amino end',x.nterm,[['free','H₂N–'],['plus','H₃N⁺–']])+ls('cterm','Acid end',x.cterm,[['hold','–COOH'],['minus','–COO⁻']])+labSelect(x,'net','Predicted net charge',['−2','−1','0','+1','+2'])+'</div>'+
 lb('Account for every charge','analyse','','primary')+lnote(x)+(solved?readings([['Amino end',n==='H₃N⁺'?'+1':'0'],['Acid end',c==='COO⁻'?'−1':'0'],['Net charge',chargeWord(z)]])+
 (z===0&&n==='H₃N⁺'?'<p>Both ends are charged. This is a zwitterion.</p>':''):'')+
 '<p>'+(x.acid==='Gly'?'Glycine has two H atoms on the α-carbon. There is no chiral centre.':'The α-carbon has four different groups. Both enantiomers have the same charge in the same region.')+'</p><p class="caption">These are qualitative regions. To calculate the proportions at a given pH we would need the acid dissociation constants. Extension · The pH at which the mean charge is zero is called the isoelectric point. It need not be pH 7.</p>'
}
lab('W15','Lone pairs and pH','N02',{view:'lone',case:'0',site:'',acid:'Gly',region:'middle',nterm:'free',cterm:'hold',net:'',analysed:false},
 (x,n)=>n%2?['From a zwitterion, which end accepts added H⁺ first?',['COO⁻','NH₃⁺','The α-carbon'],'COO⁻ accepts H⁺ to form COOH. The nitrogen already has four bonds.']:
 ['Which nitrogen can share its lone pair directly with a benzene ring?',['C₆H₅NH₂','C₆H₅CH₂NH₂','C₆H₅CH₂CH₂NH₂'],'A saturated spacer interrupts conjugation. Check the atom adjacent to N.'],
 (x,t)=>{
  const nav=pickLab(x,'view',[['lone','Compare nitrogens'],['aa','Move through the pH regions']]);if(x.view==='aa')return nav+aaView(x);
  const pair=aminePairs[x.case],keys=pair.slice(0,2),best=amines[pair[pair[2]]];
  return nav+ls('case','Pair to compare',x.case,aminePairs.map(([a,b],i)=>[String(i),amines[a][0]+' / '+amines[b][0].toLowerCase()]))+
  '<h3>Which N accepts H⁺ more readily in water?</h3><p>Select a nitrogen. Compare at the same temperature and dissolved concentration.</p>'+
  basePic(x)+wrap(keys.map((k,i)=>lb(amines[k][0],'site',i,'small '+(x.site===String(i)?'selected':''))))+lb('Test the choice','analyse','','primary')+lnote(x)+
  (x.analysed?formula(best[1]+' + H₂O ⇌ '+best[2]+' + OH⁻')+keys.map(k=>'<p><strong>'+amines[k][0]+'.</strong> '+amines[k][3]+'</p>').join('')+'<p class="caption">The stronger base is drawn after it accepts a proton. This compares tendencies. It does not show complete conversion.</p>':'')
 },
 (x,k,v)=>{
  if(k==='site'){x.site=v;x.analysed=false}
  if(k!=='analyse')return;
  if(x.view==='lone'){
   if(x.site==='')return sayLab(x,false,'Select a nitrogen on the diagram or by name.');
   const ok=+x.site===aminePairs[x.case][2];x.analysed=true;
   return sayLab(x,ok,ok?'Yes. Follow the pair into the new N–H bond.':'Look one bond back from your chosen nitrogen. Compare the influence of its neighbour with the other case below.')
  }
  if(!x.net)return sayLab(x,false,'Choose a charge before checking the structure.');
  x.analysed=true;const [a,b,why]=aaRegions[x.region],z=aaDraft(x)[3],matched=x.nterm===a&&x.cterm===b,ok=chargeWord(z)===x.net;
  sayLab(x,matched&&ok,(ok?'Your charge matches your drawing. ':'Your drawing sums to '+chargeWord(z)+'. Count positive and negative groups separately. ')+(matched?'The form fits this region. ':x.nterm!==a?'Reconsider the amino end. ':'Reconsider the acid end. ')+why)
 },(x,k)=>{x.analysed=false;if(k==='case'||k==='view')x.site='';if(k==='region'||k==='acid')x.net=''});
// A finite chain has two free ends. Repeats in brackets extend through both sides.
const polyMenu=[['peptide','Dipeptide'],['acid','Nylon · diacid'],['chloride','Nylon · diacyl chloride'],['amide','Poly(propenamide)'],['alcohol','Poly(ethenol)'],['protein','Amino acid chain']];
const polyDescribe=x=>{
 const p=x.poly,a=sidechains[x.a],b=sidechains[x.b],di=p==='peptide',protein=p==='protein',nylon=['acid','chloride'].includes(p),add=!di&&!protein&&!nylon,cl=p==='chloride',al=p==='alcohol',n=+x.size;
 const separate=di?'H₂N–'+a+'–COOH  +  H₂N–'+b+'–COOH':protein?'H₂N–'+a+'–COOH':nylon?(cl?'ClCO(CH₂)₄COCl':'HOOC(CH₂)₄COOH')+'  +  H₂N(CH₂)₆NH₂':al?'CH₂=CHOH':'CH₂=CHCONH₂';
 const product=di?'H₂N–'+a+'–C(=O)–NH–'+b+'–COOH':protein?'[–NH–'+a+'–CO–]ₙ':nylon?'[–CO(CH₂)₄CO–NH(CH₂)₆NH–]ₙ':al?'[–CH₂–CH(OH)–]ₙ':'[–CH₂–CH(CONH₂)–]ₙ';
 const fragments=nylon?2*n:di?2:n,count=add?0:fragments-1;
 const small=add?'none':cl?'HCl':'H₂O',ends=add?'double':cl?'chloro':'acid';
 return {separate,product,small,di,protein,nylon,add,al,cl,count,fragments,ends}
};
function segmentStrip(x){
 const d=polyDescribe(x),n=d.di?1:Math.min(3,+x.size);
 const unit=d.nylon?'CO–(CH₂)₄–CO–NH–(CH₂)₆–NH':d.protein?'NH–'+sidechains[x.a]+'–CO':d.al?'CH₂–CH(OH)':'CH₂–CH(CONH₂)';
 if(d.di)return peptideLink(x.a,x.b,x.direction==='join'||!!x.made)+formula(d.product)+'<p class="caption">A single dipeptide has two free ends. Read from the free amino group.</p>';
 const units=Array.from({length:n},(_,i)=>i+1),label=units.map(i=>'<th scope="col">Repeat '+i+'</th>').join('');
 const row=units.map(i=>'<td>'+(i===1?'–':'')+esc(unit)+(i===n?'–':'<b>–</b>')+'</td>').join('');
 return (d.nylon?polymerArt():!d.protein?polymerArt(d.al?'alcohol':'amide'):proteinSection(({Gly:'H',Ala:'CH₃',Val:'CH(CH₃)₂'})[x.a]))+
 '<div class="table-wrap chainline" tabindex="0" role="region" aria-label="Adjacent repeats of one continuous chain"><table><thead><tr>'+label+'</tr></thead><tbody><tr>'+row+'</tr></tbody></table></div><p class="caption">One continuous section with '+n+' repeats shown. Underlined bonds join adjacent repeats. A bond leaves at each end. A finite chain needs actual end groups in place of the outer bonds.</p>'
}
function chainNote(x,d){
 if(d.di)return 'The acid end of '+x.a+' joins the amino end of '+x.b+'. '+(x.a===x.b?'Both residues are the same, so swapping makes no difference.':'Swap the starting materials. The free amino end changes, even though the total number of atoms stays the same.');
 if(d.add)return d.al?'The formal vinyl alcohol monomer rearranges readily to ethanal. In practice hydrolyse the side groups on poly(ethenyl ethanoate) to make poly(ethenol).':'The amide is a side group. The backbone runs through carbon atoms only.';
 return 'A single open chain from '+d.fragments+' molecules has '+d.count+' links and two free ends. '+(d.cl?'Each acid chloride end loses Cl and the amine loses H. A base may capture the HCl.':d.nylon?'The two carbonyl carbons bring the diacid count up to six.':'This is a model of one repeating residue. The sequence in a protein can vary.')
}
function chainView(x,trial){
 const d=polyDescribe(x),cut=x.direction==='cut';
 return pickLab(x,'direction',[['join','Build a chain'],['cut','Infer starting materials']])+ls('poly','Structure family',x.poly,polyMenu)+
 wrap((d.di||d.protein)&&ls('a',d.di?'Amino end':'Residue',x.a,aaMenu),d.di&&ls('b','Acid end',x.b,aaMenu),d.di&&lb('Reverse sequence','reverse'),!d.di&&slider('size',d.nylon?'Molecules of each monomer · '+x.size:'Monomer molecules · '+x.size,x.size,2,8))+
 (cut?'<h3>Which bond would you undo?</h3>'+segmentStrip(x)+'<p>Infer the precursors for the named route. This is a deduction on paper. Actual hydrolysis products depend on the medium.</p><div class="checkgrid">'+
 labSelect(x,'cut','Choose a bond',[['cn','Backbone C(=O)–N'],['cc','C–C in a two-carbon repeat'],['side','Side-chain C(=O)–N'],['co','Carbonyl C=O']])+
 labSelect(x,'cap','Restore the original groups',[['acid','OH at acyl C, H at N'],['chloro','Cl at acyl C, H at N'],['double','C=C, keep the side group'],['wrong','OH at N, H at acyl C']])+'</div>':
 '<h3>Which atoms stay in the product?</h3>'+formula(d.separate)+(d.di?'<p>Join the first carboxyl group to the second amino group. Use neutral formulae to account for atoms.</p>':'<p>Draw one open chain from '+d.fragments+' monomer molecules in all. Count what leaves the whole chain.</p>')+
 '<div class="checkgrid">'+labSelect(x,'link','New backbone connection',[['cn','Carbonyl C to N'],['cc','C to C as C=C opens'],['co','Carbonyl C to O'],['nn','N to N']])+labSelect(x,'loss','Small molecule per join',[['H₂O','H₂O'],['HCl','HCl'],['none','None']])+li('total','Total molecules lost',x.total,'inputmode="numeric"')+'</div>')+
 lb(cut?'Restore monomers':'Form the link','make','','primary')+lnote(x)+
 (x.made?(cut?formula(d.separate):(d.di?tag(x.a+'–'+x.b):formula(d.product))+segmentStrip(x))+'<p>'+chainNote(x,d)+'</p>'+
 wrap(lb(cut?'Try the forward direction':'Infer the starting materials','flip'),d.di&&lb('Compare '+x.b+'–'+x.a,'compare'))+
 (d.di&&x.compare?peptideLink(x.b,x.a)+formula(polyDescribe({...x,a:x.b,b:x.a}).product):''):'')
}
function clearChain(x){Object.assign(x,{made:false,compare:false,cap:'',cut:'',link:'',loss:'',total:''})}
lab('W16','Peptides and polymers','N07',{poly:'peptide',a:'Gly',b:'Ala',direction:'join',size:'3',cut:'',cap:'',link:'',loss:'',total:''},
 (x,n)=>n%2?['Four diamine and four diacid molecules form one open chain. How many links join them?',['Seven','Eight','Four'],'Each join reduces the number of separate molecules by one.']:
 ['A chain carries side groups ending in CONH₂. What would establish a condensation polyamide?',['C(=O)–N links in the backbone','An N–H anywhere','The presence of oxygen'],'Trace the chain from one extension bond to the other.'],
 chainView,(x,k)=>{
  if(k==='reverse'){[x.a,x.b]=[x.b,x.a];clearChain(x)}
  if(k==='flip'){x.direction=x.direction==='join'?'cut':'join';clearChain(x)}
  if(k==='compare')x.compare=!x.compare;
  if(k!=='make')return;
  const d=polyDescribe(x);x.made=false;
  const fail=t=>sayLab(x,false,t);
  if(x.direction==='join'){
   if(x.link!==(d.add?'cc':'cn'))return fail(d.add?'Follow the two C atoms that shared a double bond. Keep each side group on its carbon.':'The carbonyl survives. Connect its carbon to the nitrogen of an amino group.');
   if(x.loss!==d.small)return fail(d.add?'Opening C=C provides both extension bonds. Every atom is retained.':d.cl?'The carbonyl carbon was bonded to Cl, not OH. Pair Cl with one H.':'Remove OH from the acid end and H from the amino end. Which small molecule can they make?');
   if(!/^\d+$/.test(x.total.trim())||Number(x.total)!==d.count)return fail(d.add?'All atoms stay in the polymer. Enter the number lost as a digit.':'Draw '+d.fragments+' separate dots. Count joins along one open line. There is no join from last to first.');
   sayLab(x,true,d.add?'All the atoms are retained.':d.count+' '+d.small+' '+(d.count===1?'molecule leaves.':'molecules leave.'))
  }else{
   if(x.cut!==(d.add?'cc':'cn'))return fail(d.add?'Trace the backbone. Restore a double bond within a two-carbon section.':'Cut the single bond between the amide carbonyl and its nitrogen. Keep C=O.');
   if(x.cap!==d.ends)return fail(d.add?'Restore C=C and leave the side group alone.':d.cl?'The specified starting material is an acyl chloride. Hydrolysis would instead yield acid derivatives.':'Restore OH to the acyl carbon and H to the nitrogen.');
   sayLab(x,true,'The atoms and end groups now fit the named starting material'+(d.nylon?'s.':'.'))
  }
  x.made=true
 },(x,k)=>{if(['direction','poly','size','a','b'].includes(k))clearChain(x);else x.made=false});
