// A record can support a limited conclusion even if a different conclusion would need more evidence.
function practicalEntry(x){
 const key=parts[0]==='lesson'?({R03:'12',M11:'14',N08:'15',S07:'20.5(i)',S08:'16'})[parts[1]]:parts[2];
 const idx=scenes.findIndex(v=>v[0]===key);
 if(idx<0){delete x.origin;return}
 if(x.origin===key)return;
 x.origin=key;x.scene=String(idx);x.pick='';x.note='';x.correct=false
}
function techniqueHeading(id){
 return id.startsWith('20.')?'Spec '+id:'CP'+id
}
function techniqueLinks(cp,model){
 if(cp.startsWith('20.'))return wrap(link('Read the explanation',goLesson('S07','model')+'/'+cp,'textlink'),link('Try the spec check',checkLink(cp),'textlink'));
 return wrap(link('Read CP'+cp,'cp/'+cp,'textlink'),model==='W19'?link('Purification methods',goLesson('S07','model'),'textlink'):link('Try '+labs[model].name,'lab/'+model,'textlink'))
}
function recoveryArt(title,n,total,threshold){
 const w=392,start=40,edge=start+w*n/total,cut=start+w*threshold/100,percentage=100*n/total;
 let s=txt(40,32,title,18,ink,'start',650)+txt(432,32,Number(percentage.toFixed(1))+'%',19,teal,'end',650);
 s+='<rect x="40" y="57" width="392" height="24" fill="#dfe6e3"/><rect x="40" y="57" width="'+(edge-start)+'" height="24" fill="#157669"/>';
 for(const v of [0,25,50,75,100]){
  const x=40+w*v/100;
  s+=line('M'+x+' 85v6',ink,1.2)+txt(x,112,v+'%',15)
 }
 if(threshold>0)s+=line('M'+cut+' 45V87',copper,3)+txt(432,146,'Target   '+threshold+'%',16,copper,'end',650);
 return svg(472,threshold>0?164:128,title+'. '+percentage.toFixed(1)+' per cent.'+(threshold?' Target '+threshold+' per cent.':''),s)
}
function pressureArt(water,oil){
 const factor=3.42;
 let s=txt(30,35,'Vapour pressure / kPa',18,ink,'start',600);
 for(const [n,x,c] of [[water,30,'#336f87'],[oil,30+water*factor,copper]])if(n>0){
  s+='<rect x="'+x+'" y="77" width="'+n*factor+'" height="37" fill="'+c+'"/>';
  s+=txt(x+factor*n/2,101,n.toFixed(1),16,'#fff','middle',650)
 }
 const x=30+101.3*factor;
 s+=line('M30 116H425M'+x+' 65V122',ink,1.9)+txt(x,55,'Air   101.3',16,ink,'end',650);
 s+=circ(40,147,7,'#336f87')+txt(54,153,'Water',17,ink,'start')+circ(156,147,7,copper)+txt(170,153,'Oil',17,ink,'start')+txt(424,153,'Total   '+(water+oil).toFixed(1),17,ink,'end',650);
 return svg(457,177,'Water '+water+' kPa, oil '+oil+' kPa and external pressure 101.3 kPa.',s)
}
function fractionTrace(values,lo,hi,label){
 const x=i=>70+i*340/(values.length-1),y=v=>184-128*(v-lo)/(hi-lo);
 let s=txt(18,25,label+' / °C',16,ink,'start',600);
 for(const t of [lo,(lo+hi)/2,hi])s+=line('M65 '+y(t)+'H426','#a8bcb9',1.3)+txt(51,y(t)+6,t,15,ink,'end');
 s+=line('M70 42V185H426',ink,2)+line('M'+values.map((v,i)=>x(i)+' '+y(v)).join('L'),teal,3);
 values.forEach((v,i)=>s+=circ(x(i),y(v),4,'#fff',teal,2));
 return svg(455,248,label+' in degrees Celsius at equal intervals. '+values.join(', ')+'.',s+txt(244,225,'Time at equal intervals',16))
}
function techniqueObservation(cp,i){
 const figure=(body,caption)=>'<figure class="plate technique-figure">'+body+'<figcaption>'+fmt(caption)+'</figcaption></figure>';
 switch(cp){
  case '20.5(i)':return figure((i===0?refluxArt():i===1?distilArt():'')+recoveryArt('Tracer in flask',[99,32,100][i],100,0),'A tracer records movement during heating. It cannot by itself measure conversion.');
  case '20.5(ii)':return figure(funnelArt(i===2?'Ester':'Ester · kept',i===2?'Wash · kept':'Wash',true),'The upper liquid is less dense in this system. Colours distinguish the layers in the diagram.');
  case '20.5(iii)':{
   const times=i===0?1:2,each=30/times,left=120*(60/(4*each+60))**times;
   return figure(recoveryArt('Solute collected',i===1?left:120-left,120,70),'Recovery uses the mass in the portion kept, divided by the original 120 mg.')
  }
  case '20.5(iv)':return figure(recoveryArt('Product collected',i===0?0:4.8-[0,.8,1.6][i],4.8,80),'The percentage refers to the 4.80 g of actual product in the original material.');
  case '20.5(v)':return i===1?figure(funnelArt('Water','Organic'),'The visible water is still present.'):readings([['Kept',i?'Filter residue':'Filtrate'],['Physical state',i?'Solid':'Liquid']]);
  case '20.5(vi)':return i===0?figure(refluxArt(),'The path of condensed vapour during this run.'):figure(fractionTrace(i===1?[76.5,77,78.2,79.7,80.8,81.2]:[76.1,76,76.1,76.1,76.2,76.2],75,83,'Head temperature'),'Simulated readings during collection. Composition is measured separately.');
  case '20.5(vii)':return figure(pressureArt(i===0?0:84.6,i===2?0:16.7),'The vertical mark shows the external pressure at the stated temperature.');
  case '20.5(viii)':return i===0?readings([['Onset','Missing'],['Last crystal','135 °C']]):figure(meltRanges([[134,136],i===1?[130,142]:[134,135]],'Mix'),i===1?'The rapid trial gives only a poorly resolved interval. Use the same heating rate for a fair comparison.':'The lower line shows the dry mixture heated slowly. Compare its onset and the disappearance of the final crystal.');
  case '20.5(ix)':return figure(fractionTrace([[78.1,78.8,79,79.1,79,79.1],[79,80,82,85,87.5,89],[71.2,71.9,72,72.1,72,72]][i],70,90,i===1?'Liquid in the flask':'Vapour at the side arm'),'Simulated readings at '+(i===2?'78':'101')+' kPa. Compare both the bulb position and pressure.');
  default:return ''
 }
}
