function validLab(id,state){
 if(!known(labs)(id))return false;
 const trial=a=>shape(a,{q:isText,answer:isText,ok:isBool,at:timeValue},['q','answer','ok','at']);
 if(!shape(state,{mode:oneOf('explore','try'),x:record,trials:listOf(trial),ok:isBool,result:isText,unlocked:isBool},['mode','x','trials']))return false;
 const x=state.x,init=labs[id].init,keys=Object.keys(init),rules={note:isText,correct:isBool};
 const digits=(n,lo=0)=>v=>isText(v)&&/^(?:0|[1-9]\d*)$/.test(v)&&integer(lo,n)(+v);
 const opt=fn=>v=>v===''||fn(v);
 const choices=list=>member(list.map(a=>String(a[0])));
 const strict=(obj,types)=>shape(obj,types,Object.keys(types));
 for(const k of keys)rules[k]=Array.isArray(init[k])?Array.isArray:typeof init[k]==='boolean'?isBool:typeof init[k]==='number'?finite:isText;
 const replace=fields=>Object.assign(rules,fields);
 switch(id){
 case 'W01':replace({l:known(halves),r:known(halves)});break;
 case 'W02':replace({direction:oneOf('f','r'),mult:digits(3,1),sign:oneOf('','pos','neg','zero')});break;
 case 'W03':{
  const log=v=>isText(v)&&v!==''&&Number.isInteger(+v*4)&&+v>=-4&&+v<=0&&!/[^\d.\-]/.test(v);
  replace({variable:oneOf('z','c'),z:log,c:log,guess:oneOf('','fall','rise','same')});break
 }
 case 'W04':replace({scheme:oneOf('Cu','Fe','H','X'),reverse:oneOf('yes','no'),mid:opt(digits(2))});break;
 case 'W05':replace({medium:oneOf('acid','alkali'),ion:oneOf('','H⁺','OH⁻','e⁻'),way:oneOf('','right','left')});break;
 case 'W06':{
  const measurement=v=>finite(v)&&v>=0&&v<=50.001;
  replace({system:known(systems),drops:integer(0,1000),mixed:integer(0,x.drops),starch:oneOf('','near the end','too early','too late'),records:listOf(r=>strict(r,{kind:isText,s:known(systems),start:measurement,end:measurement,v:measurement,result:isText}))});break
 }
 case 'W07':replace({case:known(calculationCases),log:listOf(a=>strict(a,{input:isText,help:isBool}),calculationCases[x.case]?.[4]?.length||0),attempts:textList});break;
 case 'W08':replace({basis:oneOf('each','titre'),n:oneOf('1','2'),weigh:oneOf('1','2'),choice:opt(digits(3))});break;
 case 'W09':{
  if(!known(firstRow)(x.metal))return false;
  replace({metal:known(firstRow),charge:member(['0',...firstRow[x.metal].slice(3).map(String)]),page:oneOf('build','light'),lambda:choices(lightBands),d:digits(10),s:digits(2),can:oneOf('','yes','no'),tm:oneOf('','yes','no'),pass:opt(member(lightBands.map(r=>r[2])))});break
 }
 case 'W10':replace({card:digits(complexMenu.length-1),ligand:opt(known(ligandMenu)),count:opt(digits(6,1)),rotation:integer(0,3),slots:distinctList(integer(0,3),2),isomer:oneOf('','cis','trans')});break;
 case 'W11':{
  const ion=member(ionKeys);
  replace({kind:oneOf('known','blind','quiz'),index:integer(0,x.kind==='quiz'?31:7),m:ion,order:a=>distinctList(ion,8)(a)&&a.length===8,deck:a=>distinctList(integer(0,31),32)(a)&&a.length===32,
   p:a=>listOf(integer(0,2),2)(a)&&a.length===2,r:integer(0,1),observations:listOf(a=>Array.isArray(a)&&a.length===3&&reagents.includes(a[0])&&isBool(a[1])&&isText(a[2])),selected:distinctList(ion,8),eliminate:opt(member([...ionKeys,'none'])),quizEx:isBool});break
 }
 case 'W12':replace({tab:oneOf('v','cr',...Object.keys(cycleCases)),donor:oneOf('z','f','d','o'),reagent:oneOf('acid','base','zinc','air','peroxide'),stage:integer(0,vans.length-1),cr:known(chromeStates),track:textList,cancel:distinctList(integer(0,50),50),seed:oneOf('yes','no')});break;
 case 'W13':replace({sheet:digits(benzData.length-1),evidence:oneOf('heat','diffraction','infrared','bromine'),mark:oneOf('all','0','1','2','3','4','5'),hyp:oneOf('local','literal','common'),nudge:isBool,model:isBool,choice:digits(5)});break;
 case 'W14':{
  if(!choices(workshopMenu)(x.k))return false;
  const left=opt(known(arrowLoc(x.k,false))),right=opt(known(arrowLoc(x.k,true)));
  replace({k:choices(workshopMenu),mode:oneOf('guide','repair','blank'),stage:integer(0,4),demo:isBool,from:left,to:left,back:right,into:right});break
 }
 case 'W15':replace({case:digits(aminePairs.length-1),view:oneOf('lone','aa'),acid:choices(aaMenu),region:oneOf('acid','base','middle'),site:opt(digits(1)),nterm:oneOf('free','plus'),cterm:oneOf('minus','hold')});break;
 case 'W16':replace({made:isBool,compare:isBool,a:choices(aaMenu),b:choices(aaMenu),poly:choices(polyMenu),direction:oneOf('join','cut'),size:digits(8,2)});break;
 case 'W17':{
  const any=digits(unknowns.length-1),channel=choices(channels);
  if(!any(x.sample)||x.sample!==x.lastCase||!channel(x.channel))return false;
  const peak=(j,k,i)=>['comb','test'].includes(k)?i==='':k==='C'&&i==='all'||digits(unknowns[j][k].length-1)(i);
  const book=j=>listOf(a=>strict(a,{k:channel,i:isText,verdict:v=>isText(v)&&/^[sxu]{2}$/.test(v),reliable:isBool})&&peak(j,a.k,a.i));
  replace({sample:any,lastCase:any,channel,peak:opt(i=>peak(x.sample,x.channel,i)),which:isText,va:opt(choices(evidenceOptions)),vb:opt(choices(evidenceOptions)),book:book(x.sample),past:v=>Array.isArray(v)&&v.length===unknowns.length&&v.every((a,i)=>book(i)(a))});break
 }
 case 'W18':{
  if(!known(routeCases)(x.task))return false;
  const r=routeCases[x.task];
  replace({steps:listOf(member(r[3]),r[4]),start:opt(member(routeStarts(x))),substrate:opt(known(structures)),reagent:opt(known(reagentList)),conditions:opt(known(conditions)),workup:opt(known(workUps)),task:known(routeCases),direction:oneOf('forward','back'),doneRoutes:listOf(s=>isText(s)&&listOf(known(reactionDeck),10)(s.split(',')))});break
 }
 case 'W19':{
  const scene=digits(scenes.length-1),choice=(k,v)=>scene(k)&&digits(scenes[k][5].length-1)(v);
  replace({scene,origin:member(scenes.map(a=>a[0])),pick:opt(v=>choice(x.scene,v)),log:listOf(a=>Array.isArray(a)&&a.length===3&&choice(a[0],a[1])&&oneOf('yes','no')(a[2]))});break
 }
 default:return false
 }
 return shape(x,rules,keys)
}
