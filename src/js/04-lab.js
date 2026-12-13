// Labs keep their own notebook. Every challenge stores a prediction before the model is uncovered.
function lab(id,name,lesson,init,predict,view,act=()=>{},change=()=>{}){labs[id]={id,name,lesson,init,predict,view,act,change}}
const labState=id=>S.labs[id]??=( {mode:'explore',x:structuredClone(labs[id].init),trials:[]} );
let activeLab='';
const lb=(t,k,v='',cl='')=>btn(t,'lab',k+'/'+v,cl);
const ls=(k,t,v,o,attrs='')=>select('lab:'+k,t,v,o,attrs);
const li=(k,t,v='',extra='')=>field('lab:'+k,t,v,extra);
const lt=(k,t,v='',rows=2)=>area('lab:'+k,t,v,rows);
const lnote=(x)=>x.note?'<div id="labfeedback">'+message(fmt(x.note),x.correct?'good':'bad')+'</div>':'';
const sayLab=(x,ok,t)=>{x.note=t;x.correct=ok};
const pickLab=(x,k,values)=>wrap(values.map(([v,t])=>btn(fmt(t),'lab','set/'+k+'/'+v,'small '+(x[k]===v?'selected':''),'aria-pressed="'+(x[k]===v)+'"')));
function labPage(id,embed=false){
 const l=labs[id];if(!l)return '';
 activeLab=id;
 const s=labState(id),x=s.x;
 if(id==='W19')practicalEntry(x);
 const tryIt=s.mode==='try',pre=l.predict(x,s.trials.length),locked=tryIt&&!s.unlocked;
 let out='<section class="lab" id="instrument"><div class="between">'+tag(l.id+'  /  '+l.name)+btn(icon('reset')+' Reset','labReset',id,'quiet small')+'</div>';
 out+=tabs([['explore','Explore'],['try','Try it unaided']],'labMode',s.mode);
 if(locked){
  out+='<h3>'+fmt(pre[0])+'</h3>'+choices(shuffle(pre[1].map((t,i)=>[String(i),t]),id+s.trials.length),'labPred','',null);
 }else{
  if(tryIt)out+=message(fmt(id==='W13'?(s.ok?'Your prediction fits.':'Check the first decision.'):s.result),s.ok?'good':'bad');
  out+='<div class="scene">'+l.view(x,tryIt)+'</div>';
 }
 if(!locked&&id!=='W01'&&id!=='W13')out+='<div class="labfoot">'+lb('Start a fresh challenge','again','','quiet small')+'</div>';
 if(s.trials.length)out+='<details><summary>Prediction record · '+s.trials.length+'</summary>'+s.trials.slice(-10).map(a=>'<p>'+fmt(a.q)+'<br><strong>'+fmt(a.answer)+'</strong> · '+(a.ok?'Agrees':'Revisit')+'</p>').join('')+'</details>';
 if(!embed)out+=link(back+' Return to '+l.lesson,goLesson(l.lesson,'model'),'textlink');
 return out+'</section>'
}
actions.labMode=m=>{const s=labState(activeLab);s.mode=m;s.unlocked=false;s.x=structuredClone(labs[activeLab].init);refresh('#instrument')};
actions.labReset=()=>actions.labMode(labState(activeLab).mode);
actions.labPred=v=>{
 const s=labState(activeLab),p=labs[activeLab].predict(s.x,s.trials.length);s.ok=+v===0;s.unlocked=true;
 s.result=(s.ok?'Your prediction fits. ':'Check the first decision. ')+p[2];
 if(activeLab==='W06'&&s.trials.length%2)s.x.system='ox';
 if(activeLab==='W01'){const i=s.trials.length%3;Object.assign(s.x,[{leads:true},{l:'Fe',r:'Mn'},{l:'H',r:'Cu'}][i])}
 s.trials.push({q:p[0],answer:p[1][v],ok:s.ok,at:now()});refresh('#instrument');speak(s.result)
};
const labCursor=()=>{const l=labs[activeLab];setCursor(path,l.name+' · '+l.lesson,scrollY)};
actions.lab=v=>{
 const s=labState(activeLab),x=s.x;let [k,a,b]=v.split('/');if(k==='again'){actions.labMode('try');return}
 x.note='';if(k==='set'){x[a]=b;labs[activeLab].change(x,a,b,s.mode==='try')}else labs[activeLab].act(x,k,a,s.mode==='try',b);
 labCursor();refresh(x.note?'#labfeedback':activeLab==='W19'?(k==='pick'?'#observed':'#instrument'):null);speak(x.note||$('.scene')?.innerText.slice(0,300)||'Updated')
};
fields.lab=(k,v,el,event)=>{
 const s=labState(activeLab),x=s.x;x[k]=v;x.note='';labCursor();
 const live=el.type==='range'||el.tagName==='SELECT'||el.type==='checkbox'||el.hasAttribute('data-live');
 if(!live&&activeLab==='W13'&&(x.nudge||x.model||k==='pred'&&x.shown)){
  x.model=false;x.nudge=false;if(k==='pred'){x.shown=false;x.diff=''}refresh()
 }
 if(!live){$('#labfeedback')?.remove();if(activeLab==='W16'&&x.made){x.made=false;refresh()}if(activeLab==='W10'&&x.built){x.built=false;refresh()}if(['W04','W05'].includes(activeLab)&&(x.show||x.answer)){x.answer=false;x.show=false;refresh()}}
 if(live&&event==='input'){labs[activeLab].change(x,k,v,s.mode==='try');refresh();speak($('.scene output')?.innerText||'Model updated')}
};
routes.lab=([id])=>labs[id]?'<div class="reading"><h1>'+esc(labs[id].name)+'</h1>'+labPage(id)+'</div>':'';
const halfMenu=Object.entries(halves).map(([k,h])=>[k,h[0]]);
lab('W01','Cell lab','R04',{l:'Zn',r:'Cu',leads:false,load:false},
 (x,n)=>{const rows=[
 ['Keep the beakers still. What will reversing the leads do?',['Reverse the sign only','Make copper supply electrons','Double the e.m.f.'],'The red terminal is now at zinc. Under load zinc still loses electrons.'],
 ['The Fe³⁺/Fe²⁺ system is left and acidified MnO₄⁻/Mn²⁺ right. Which species remains on the left of the net equation?',['8H⁺','5e⁻','4H₂O'],'The iron half-equation supplies electrons only. Eight protons remain.'],
 ['The standard hydrogen electrode is on the left, copper on the right and red lead. What will the meter read?',['+0.34 V','−0.34 V','0.00 V'],'Subtract the reference potential of zero from the copper potential.']
 ];return rows[n%3]},
 (x,trial)=>{
 const m=cell(x.l,x.r,x.leads,x.load),zero=m.E===0;
 const leads='Red on '+(x.leads?'left':'right')+' · Black on '+(x.leads?'right':'left');
 return wrap(ls('l','Left half-cell',x.l,halfMenu),ls('r','Right half-cell',x.r,halfMenu))+
 '<div class="model-split"><div>'+cellArt(m)+'<p class="caption">'+(x.load?'Load connected · meter removed':leads)+'</p></div><div>'+
 wrap(lb('Swap positions','swap'),lb('Reverse leads','leads'),lb(x.load?'Measure on open circuit':'Connect a load','load','','primary'))+
 '<output><b>'+(x.load?'Discharging circuit':signed(m.reading)+' V at the meter')+'</b><p>'+(zero?'The standard potentials are equal. There is no net driving force.':x.load?'Electrons travel from the '+(m.E>0?'left':'right')+' electrode to the '+(m.E>0?'right':'left')+' electrode. Bridge anions move towards oxidation, cations towards reduction.':'Almost no current flows. '+leads+'. The meter samples red minus black.')+'</p></output></div></div>'+
 '<h3>As written, with reduction on the right</h3>'+formula(m.diagram)+formula('E°cell = ('+signed(m.b[1])+') − ('+signed(m.a[1])+') = '+signed(m.E)+' V')+
 (zero?formula(halfLine(x.l))+'<p>The two opposing changes cancel.</p>':formula(halfLine(x.l,true))+formula(halfLine(x.r))+formula(m.eq)+
 message('<strong>On discharge</strong> · '+fmt(m.donor)+' supplies electrons to '+fmt(m.acceptor)+'. '+(m.E<0?'Reverse the written reaction. ':'The written direction is favourable. ')+formula(m.discharge)))+
 '<p class="smalltext">Ideal standard comparison at 298 K. Assume separate half-cells with compatible electrolytes, each relevant ion at 1.00 mol dm⁻³ and gases at 100 kPa. The gas symbols mark contact with platinum. The model omits liquid-junction potentials, side reactions and overpotentials. A load shows direction only. Its voltage depends on current.</p>'+
 (['Mn','Cl','H'].some(k=>[x.l,x.r].includes(k))?'<p class="caption">These are theoretical reference systems. Keep the solutions separated. Strong oxidants or gases can react directly on contact.</p>':'')+
 wrap(lb('Zn with Cu','preset','Zn,Cu'),lb('Iron with manganate(VII)','preset','Fe,Mn'),lb('SHE with Cu','preset','H,Cu'))},
 (x,k,v)=>{if(k==='swap')[x.l,x.r]=[x.r,x.l];if(k==='leads'){x.leads=!x.leads;x.load=false}if(k==='load')x.load=!x.load;
 if(k==='preset'){[x.l,x.r]=v.split(',');x.leads=x.load=false}});
