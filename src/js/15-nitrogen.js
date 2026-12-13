// Coordinates are in bond lengths. Trim bond ends to leave the atom labels readable.
function displayed(atoms,edges,x,y,u=45,size=16){
 const points=atoms.map(([name,a,b])=>[name,x+a*u,y+b*u]);
 let s='';
 for(const [i,j,n=1] of edges){
  const [,a,b]=points[i],[,p,q]=points[j],d=Math.hypot(p-a,q-b),dx=(p-a)/d,dy=(q-b)/d,g=.63*size;
  for(let m=0;m<n;m++){
   const f=(m-(n-1)/2)*5;
   s+=line('M'+(a+g*dx+f*dy)+' '+(b+g*dy-f*dx)+'L'+(p-g*dx+f*dy)+' '+(q-g*dy-f*dx),ink,1.9)
  }
 }
 for(const [name,a,b] of points)s+=txt(a,b+.33*size,name,size,name==='N'?teal:name==='O'?copper:ink,'middle',600);
 return s
}
function nitrogenNotation(k=0){
 const all=[
 ['Ethanamine','CH₃CH₂NH₂',[['H',0,0],['C',1,0],['C',2,0],['N',3,0],['H',4,0],['H',1,-1],['H',1,1],['H',2,-1],['H',2,1],['H',3,-1]],[[0,1],[1,2],[2,3],[3,4],[1,5],[1,6],[2,7],[2,8],[3,9]],line('M349 97L390 73L425 93',ink,2.5)+txt(431,103,'NH₂',18,teal,'start')],
 ['Ethanamide','CH₃CONH₂',[['H',0,0],['C',1,0],['C',2,0],['N',3,0],['H',4,0],['H',1,-1],['H',1,1],['O',2,-1],['H',3,1]],[[0,1],[1,2],[2,3],[3,4],[1,5],[1,6],[2,7,2],[3,8]],line('M349 116L390 92L425 112M387 93V57M393 93V57',ink,2.5)+txt(390,49,'O',18,copper)+txt(431,121,'NH₂',18,teal,'start')],
 ['2-Aminoethanoic acid','H₂NCH₂COOH',[['H',0,0],['N',1,0],['C',2,0],['C',3,0],['O',4,0],['H',5,0],['H',1,-1],['H',2,-1],['H',2,1],['O',3,-1]],[[0,1],[1,2],[2,3],[3,4],[4,5],[1,6],[2,7],[2,8],[3,9,2]],line('M339 97L376 118L417 94L450 113M414 95V58M420 95V58',ink,2.5)+txt(417,49,'O',18,copper)+txt(455,122,'OH',18,copper,'start')+txt(335,97,'H₂N',18,teal,'end')],
 ['N-Methylethanamide','CH₃CONHCH₃',[['H',0,0],['C',1,0],['C',2,0],['N',3,0],['C',4,0],['H',5,0],['H',1,-1],['H',1,1],['O',2,-1],['H',3,1],['H',4,-1],['H',4,1]],[[0,1],[1,2],[2,3],[3,4],[4,5],[1,6],[1,7],[2,8,2],[3,9],[4,10],[4,11]],line('M320 116L361 92L393 112M358 94V57M364 94V57M417 112L454 92',ink,2.5)+txt(361,49,'O',18,copper)+txt(405,121,'N',17,teal)+txt(405,142,'H',17,teal)]
 ];
 const [name,form,atoms,bonds,skel]=all[k];
 return svg(512,164,name+', '+form+', with every bond drawn on the left and skeletal notation on the right.',txt(256,23,name+'    ·    '+form,18,ink,'middle',650)+displayed(atoms,bonds,k>1?26:46,94,43,16)+line('M269 42V149','#c6d2ca',1.3)+skel)
}
figures.names=()=>[[0,1,2].map(nitrogenNotation).join(''),'Fig. N01   Read each structural formula above its displayed and skeletal forms. The label NH₂ includes the bonds to two hydrogens. No extra carbon is hiding under the label.'];
figures.nmeth=()=>[nitrogenNotation(3),'A methyl group sits on the nitrogen. One N–H bond remains.'];
figures.amineRoles=()=>{
 let s=txt(256,38,'R–NH₂',24,teal)+circ(258,12,2.6,copper)+circ(266,12,2.6,copper);
 for(const [i,[label,product,role]] of [['H⁺','RNH₃⁺','Base'],['CH₃COCl','CH₃CONHR','Nucleophile'],['Cu²⁺','R–NH₂ bound via N','Ligand']].entries()){
  const x=90+i*166;
  s+=line('M256 53L'+x+' 98')+txt(x,124,label,18,ink,'middle',650)+txt(x,162,product,i===2?14:18,teal)+txt(x,199,role,16);
 }
 return [svg(512,217,'An amine can accept H⁺, react at acyl carbon or donate a pair to Cu²⁺.',s),'Fig. N03   Three partners for the same nitrogen lone pair. Only the relevant product or donor contact is shown. The label R stands for butyl or phenyl.']
};
figures.aminePaths=()=>[svg(528,211,'Bromoethane gives a two-carbon amine directly or a three-carbon amine via propanenitrile.',txt(264,34,'CH₃CH₂Br',22)+line('M264 48L126 85M264 48L397 85M397 128V152')+txt(114,113,'CH₃CH₂NH₂',22)+txt(114,180,'Two carbons',17)+txt(397,113,'CH₃CH₂C≡N',22)+txt(397,180,'CH₃CH₂CH₂NH₂',22)+line('M417 123h11M398 191h28',copper,4)),'Fig. N04   On the right the marked nitrile carbon becomes the terminal CH₂. The two-step route adds one carbon in total.'];
function azoArt(label=false,methyl=false,ortho=false){
 let s=ring(144,106,52)+ring(385,85,52)+line('M99 132L65 152M189 80L221 61M248 62L283 116M242 66L277 120M307 130L340 111',ink,2.4)+txt(60,162,'HO',19,teal,'end')+txt(233,61,'N',20,copper)+txt(295,141,'N',20,copper);
 if(label)s+=txt(285,134,'15',13,copper,'end',600);
 if(ortho)s+=line('M99 80L65 60',ink,2.4)+txt(61,61,'H₃C',19,teal,'end');
 if(methyl)s+=line('M430 59L463 40',ink,2.4)+txt(468,42,'CH₃',19,teal,'start');
 return svg(methyl?536:514,200,(ortho?'The left ring carries a methyl group adjacent to the OH group. ':'')+(methyl?'The other ring carries CH₃ para to the azo group. ':'')+'One ring bears OH opposite the azo group. Two ring carbons are joined through N double bond N.'+(label?' The nitrogen next to the unsubstituted phenyl group carries the isotope label 15.':''),s)
}
figures.azo=()=>[azoArt(),'Fig. N05   The neutral para-coupled dye. Follow C–N=N–C across the centre. The N next to the phenol ring was the terminal diazonium nitrogen.'];
function polarimeter(turn=26){
 let id='polar'+ ++serial;
 let s=marker(id,copper)+ar('M22 111H516',id,copper,2);
 for(const [x,a,name] of [[104,0,'Polariser'],[433,turn,'Analyser']]){
  s+='<ellipse cx="'+x+'" cy="111" rx="40" ry="72" fill="#e7f0ee" fill-opacity=".85" stroke="#205958" stroke-width="2"/>'+line('M'+x+' 51V171',teal,3,'transform="rotate('+a+' '+x+' 111)"')+txt(x,208,name,17);
 }
 s+='<rect x="180" y="73" width="179" height="76" rx="10" fill="#cee6eb" stroke="#426166" stroke-width="2" fill-opacity=".65"/>'+txt(269,56,'Solution tube',17)+txt(270,140,'Fixed length',16)+txt(433,26,(turn>0?'+':'')+turn+'°',18,copper);
 return svg(540,231,'Single-wavelength light passes through a polariser, a tube of solution and an analyser turned through '+turn+' degrees relative to the blank.',s)
}
figures.polarimeter=()=>[polarimeter(),'Fig. N06   Schematic polarimeter. The example rotation is illustrative. The blank sets the reference direction and the solution changes it.'];
function polymerArt(kind='nylon'){
 const main=kind==='nylon',add=kind==='amide',num=main?24:22;
 if(main){
 let part=line('M20 93H71M99 93H126M187 93H217M309 93H332M395 93H417M447 93H515',ink,2.4);
 for(const cx of [85,231]){
  part+=txt(cx,101,'C',22)+txt(cx,32,'O',22,copper)+line('M'+(cx-3)+' 76V42M'+(cx+3)+' 76V42',ink,2.2)
 }
 for(const cx of [294,432])part+=txt(cx,101,'N',22,teal)+txt(cx,32,'H',22)+line('M'+cx+' 76V42',ink,2.2);
 part+=txt(157,100,'(CH₂)₄',19)+txt(363,100,'(CH₂)₆',19);
 part+=line('M245 93H279',copper,3.5)+line('M64 18H52V142H64M471 18H483V142H471',ink,2.3)+txt(500,160,'n',19);
 part+=line('M247 110V118H277V110M262 118V139',copper,1.7)+txt(262,165,'Main-chain amide link',17,copper,'middle',600);
 return svg(530,191,'Nylon-6,6 repeat. The amide C–N bond is part of the backbone. Each carbonyl oxygen is outside the chain.',part)
 }
 const side=add?'CONH₂':'OH';
 return svg(530,203,'Addition repeat CH₂–CH with '+side+' as side group.',line('M79 70H178M235 70H297M349 70H451M316 90V128',ink,2.4)+txt(206,77,'CH₂',num)+txt(324,77,'CH',num)+txt(307,157,side,num,copper,'start')+line('M146 24H133V178H146M385 24H398V178H385',ink,2.3)+txt(416,189,'n',19)+txt(209,155,'Side group',17,copper))
}
figures.polymer=()=>[polymerArt('amide')+polymerArt(),'Fig. N07   Top, poly(propenamide). Bottom, nylon-6,6. In both drawings follow the extension bonds across the brackets. The amide is in the backbone only in the lower drawing.'];
figures.pva=()=>[polymerArt('alcohol'),'The OH group is retained on alternate backbone carbons in poly(ethenol).'];
figures.branch=()=>[svg(530,249,'Few drops of NaOH give a green solid or a pale blue solid. Distinguish green solids using fresh samples with ammonia.',txt(262,24,'Few drops of NaOH(aq)',18)+line('M262 37L160 76M262 37L406 76M160 108V143M160 178L83 202M160 178L257 202M406 108V201')+txt(160,97,'Green precipitate',17,teal)+txt(406,97,'Pale blue solid',17,teal)+txt(160,166,'Fresh sample, excess NH₃',17)+txt(80,227,'Solid stays',16)+txt(257,227,'Solid dissolves',16)+txt(406,227,'Cu²⁺ candidate',16)),'Fig. N08   A decision tree for Fe²⁺, Ni²⁺ and Cu²⁺. Name the two missing candidates at the lower left. Both tests refer to fresh portions.'];
figures.dipeptides=()=>[peptideLink('Gly','Ala',true,true)+peptideLink('Ala','Gly',true,true),'The two ends carry opposite charges. The peptide bond joins a carbonyl carbon to the neutral amide nitrogen. Each carboxylate is shown using one of its two equivalent contributing structures.'];
