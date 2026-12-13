figures.threeAndThree=()=>[complexArt('Co',['Cl','NH₃','Cl','NH₃','Cl','NH₃'],'oct')+complexArt('Co',['Cl','Cl','Cl','NH₃','NH₃','NH₃'],'oct'),'In the first octahedron each chloride is opposite an ammonia ligand. In the second, two chlorides are opposite one another. Both species are neutral.'];

figures.nitroFull=()=>{
 const a=svg(462,92,'Linear nitronium. O double bond N positive double bond O. Attack is at nitrogen.',txt(72,56,'O',25)+txt(159,56,'N⁺',25,teal,'middle',650)+txt(243,56,'O',25)+line('M89 44H136M89 52H136M181 44H225M181 52H225',ink,2)+txt(364,55,'Linear, 180°',19,copper));
 return [a+threeStages('NO₂⁺','NO₂'),'The shorthand NO₂⁺ below the full structure keeps the target N visible. In an expanded bonding picture one N=O π pair moves onto O as C–N forms. The attached group can be drawn as –N⁺(=O)–O⁻. The additional positive charge on the intermediate belongs to the ring.']
};
figures.blockedPhenol=()=>[svg(554,248,'2,6-Dimethylphenol before and after a bromine replaces H at carbon 4.',aryl(129,119,55,{0:'OH',1:'CH₃',5:'H₃C'},[],.54,19)+aryl(425,119,55,{0:'OH',1:'CH₃',3:'Br',5:'H₃C'},[],.54,19)+txt(277,120,'to',18,copper)),'In both structures the vertical mirror line exchanges the two methyl groups. The only new C–Br bond is opposite OH.'];
figures.labelledDye=()=>[azoArt(true),'The ring on the right came from the benzene feed. Follow its C–¹⁵N bond through nitration, reduction and coupling. The other N came from nitrite.'];
figures.twoAmides=()=>{
 const a='NH–CH₂–CH₂–NH–CO–CH₂–CO';
 return [svg(604,135,'Two consecutive repeats, each NH CH2 CH2 NH CO CH2 CO, with open bonds to the rest of the chain.',txt(302,53,'–'+a+'–'+a+'–',18,ink,'middle',500)+line('M36 69V76H298V69M306 69V76H568V69',teal,2)+txt(170,105,'First unit',16,teal)+txt(437,105,'Second unit',16,teal)),'CO in the backbone represents C(=O). Each terminal dash continues to a different neighbouring unit.'];
};
figures.xylenePairs=()=>{
 let s='';
 for(const [x,k] of [[132,1],[395,3]]){
  s+=aryl(x,130,62,{0:'CH₃',[k]:'CH₃'},[],.42,18);
  const names=k===1?'AABCCB':'ABBABB';
  for(const [i,[u,v]] of ringPts(x,130,62).entries()){
   const clr={A:copper,B:teal,C:'#735889'}[names[i]];
   s+=circ(u,v,12,'#fffaf0',clr,1.8)+txt(u,v+5,names[i],14.5,clr,'middle',700)
  }
  s+=txt(x,267,k===1?'1,2    ·    4 signals':'1,4    ·    3 signals',18,ink,'middle',550)
 }
 return [svg(530,291,'Adjacent methyl groups give three ring environments. Opposite methyl groups give only two. In each case there is one extra signal for the methyl carbons.',s),'Letters compare ring carbons within one structure. Both methyl carbons add one more environment in each case.']
};
figures.flavourH=()=>[peakPlot('¹H',[[1.2,null,'d',6],[2,null,'s',3],[5,null,'sept',1]],6,'Simulated flavour sample. Six-proton doublet at 1.2, three-proton singlet at 2.0 and one-proton septet at 5.0 ppm.')+septetDetail(),'The small septet belongs to just one H. It couples to the same six equivalent protons that supply the large doublet. Integration counts H across a whole signal. The enlarged detail has its own intensity scale.'];
figures.acylVsAlkyl=()=>[mechArt('acyl')+mechArt('alkyl'),'Above, the corrected acylation with CH₃CO⁺. Below, the alkylation with formal CH₃⁺. Each return arrow starts on the C–H bond at the attacked carbon.'];
figures.adjacentChlorines=()=>{
 const body=[82,242,402].map((x,i)=>{
  const y=102,r=43;
  let s=ring(x,y,r,i===2?'circle':'empty');
  const a=ringPts(x,y,r*.795);
  if(i<2)for(const k of [0,2,4])s+=line('M'+a[k+i]+'L'+a[(k+i+1)%6],ink,2.25);
  const [top,edge]=ringPts(x,y,r);
  return s+line('M'+top+'v-22M'+edge+'l19 -11',ink,2.35)+txt(x,30,'Cl',19,teal)+txt(x+67,77,'Cl',19,teal)+txt(x,171,['Fixed C=C','Fixed C–C','One isomer'][i],15,i===2?teal:ink)
 }).join('');
 const sets=[['AABCCB',3],['ABACDC',4],['ABBABB',2]].map(([types,n],k)=>{
  const x=82+160*k,y=112,r=46;
  let s=aryl(x,y,r,{0:'Cl',[k+1]:'Cl'},[],.42,16);
  for(const [j,[a,b]] of ringPts(x,y,r).entries()){
   const letter=types[j],colour={A:copper,B:teal,C:'#68538c',D:ink}[letter];
   s+=circ(a,b,10,'#fffaf0',colour,1.4)+txt(a,b+4.5,letter,13.5,colour,'middle',700)
  }
  return s+txt(x,223,'1,'+(k+2)+'   ·   '+n+' signals',15,ink,'middle',600)
 }).join('');
 return [svg(484,186,'Two drawings keep Cl on neighbouring carbons but switch the drawn bond between those carbons. A delocalised ring shows just one adjacent isomer.',body)+svg(494,239,'Carbon sets AABCCB, ABACDC and ABBABB for adjacent, 1,3 and opposite Cl substituents respectively.',sets),'Only the drawn π bonds change in the first two pictures. In the lower row, the same letter within one ring means the same ¹³C environment.']
};

figures.twoLayers=()=>{
 let s='<path d="M76 97H162V157A43 43 0 0 1 76 157Z" fill="#d7ede7"/><path d="M76 48H162V97H76Z" fill="#e69649"/>';
 s+=line('M76 19V157A43 43 0 0 0 162 157V19M68 18H170',ink,2.6)+line('M76 97H162M76 48Q119 54 162 48',ink,1.3);
 s+=line('M143 72H216M143 145H216',ink,1.4);
 for(const [y,a,b] of [[69,'Organic layer','Orange'],[142,'Aqueous layer','Almost colourless']]){
  s+=txt(228,y,a,19,ink,'start',650)+txt(228,y+24,b,18,ink,'start')
 }
 return [svg(430,220,'A tube contains an orange upper organic layer and an almost colourless lower aqueous layer.',s),'After the two liquids have separated. The hydrocarbon in this sample is less dense than water.']
};
