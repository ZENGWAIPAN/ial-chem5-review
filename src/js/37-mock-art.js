figures.nickelEn=()=>{
 const id='nickel'+ ++serial;
 const s=marker(id,teal)+txt(167,39,'CH₂',22)+txt(308,39,'CH₂',22)+line('M195 32H280M143 47L108 88M330 47L365 88',ink,2.2)+txt(100,112,'N',23,teal)+txt(86,112,'H₂',21,ink,'end')+txt(375,112,'N',23,teal)+txt(389,112,'H₂',21,ink,'start')+txt(238,207,'Ni²⁺',25,ink,'middle',700)+ar('M114 119L209 185',id,teal,2.5)+ar('M361 119L267 185',id,teal,2.5);
 return [svg(476,234,'Two N donors joined through CH₂–CH₂ each donate a lone pair to the same Ni²⁺ ion.',s),'Only one ligand is drawn. Each arrow represents donation of one electron pair.']
};
figures.propanoyl=()=>[threeStages('C⁺(=O)C₂H₅','COC₂H₅'),'The ring forms a bond to carbonyl C. In the intermediate, H and COC₂H₅ share one ring carbon.'];
figures.hydroxyKetone=()=>[svg(506,249,'CH₃ C double bond O, single bond C with two methyl groups and OH.',txt(53,129,'H₃C',23)+txt(163,129,'C',24)+txt(163,42,'O',22,copper)+txt(304,129,'C',24)+txt(304,42,'OH',22,teal)+txt(304,217,'CH₃',22)+txt(424,129,'CH₃',22)+line('M84 121H145M159 101V55M167 101V55M179 121H288M304 102V55M304 141V189M321 121H394',ink,2.3)),'Three methyl groups but two methyl environments. The two on the right belong to one six-proton signal.'];
figures.nylonSix=()=>[svg(570,144,'Two nylon-6 repeats with the central C(=O)–NH link marked.',txt(285,57,'–NH–(CH₂)₅–C(=O)–NH–(CH₂)₅–C(=O)–',23,ink,'middle',550)+line('M206 72V82H319V72',copper,2.1)+txt(262,117,'Amide link',18,copper)),'Follow the backbone on both sides of the marked amide link.'];
figures.faultyMeter=()=>{
 let z=line('M119 127V46H441V127',ink,3)+circ(280,46,28,'#ffffff',ink,2.4)+txt(280,54,'A',23,ink,'middle',700);
 for(const [x,fill,s] of [[119,'#cfe6f0','Cu²⁺(aq)'],[441,'#eef0cf','Fe³⁺(aq), Fe²⁺(aq)']]){
  z+='<rect x="'+(x-90)+'" y="172" width="180" height="107" fill="'+fill+'"/>'+line('M'+(x-90)+' 144v135h180V144',ink,2.4)+line('M'+(x-89)+' 172h178',teal,1.7);
  z+='<rect x="'+(x-11)+'" y="96" width="22" height="129" fill="#c38252" stroke="#683e25" stroke-width="1.7"/>'+txt(x-23,117,'Cu',19,ink,'end',600)+txt(x,261,s,18)
 }
 z+=line('M177 202V128H383V202','#3e625d',16)+line('M177 202V128H383V202','#f5efe4',11)+txt(280,108,'KNO₃(aq) on paper',17);
 return [svg(560,299,'Two copper strips connected through ammeter A. The left is in copper(II) solution and the right in iron(III) and iron(II) solution. A potassium nitrate paper bridge joins them.',z),'Figure 1   Proposed apparatus. Both metal strips are copper.']
};
figures.aspirinPair=()=>[svg(532,249,'Aspirin with adjacent COOH and OCOCH₃ attached through oxygen, plus ethanoic acid.',aryl(131,144,62,{0:'COOH',1:'OCOCH₃'})+txt(348,145,'+',21)+txt(439,145,'CH₃COOH',21)),'One phenolic oxygen gains the acetyl group. The other half of the anhydride forms ethanoic acid.'];
figures.methylColour=()=>{
 const z=aryl(144,142,52,{0:'CH₃'})+ring(385,121,52)+line('M99 168L65 188M189 116L221 97M248 98L283 152M242 102L277 156M307 166L340 147',ink,2.4)+txt(60,198,'HO',19,teal,'end')+txt(233,97,'N',20,copper)+txt(295,177,'N',20,copper);
 return [svg(514,240,'Two rings joined by an azo group, with OH para to the bridge and a methyl next to the azo group on the same ring.',z),'Start at OH as position 1. Count round to CH₃ at 3 and the azo group at 4.']
};
figures.solventRoute=()=>[carbonMap('H₃C','C₂H₅','C₂H₅','Butan-2-one with ethylmagnesium bromide'),'The alcohol centre carries two ethyl groups and a methyl group. The two ethyl groups are equivalent.'];
