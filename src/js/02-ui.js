const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=s=>esc(s).replaceAll('¦','|').replace(/10\^\(([-−\d.pOH]+)\)/g,'10<sup>$1</sup>').replace(/\[solute\](organic|water)/g,'[solute]<sub>$1</sub>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/(E°?|ΔS°?|ΔH°?)(cell|total|system|surroundings|solution|hyd|a)\b/g,'$1<sub>$2</sub>').replace(/\b(\d+(?:\.\d+)?) (cm³|dm³|kJ|mol|K|mV|V|g|nm|pm|kPa|°C|J|cm⁻¹|ppm|s|min)(?![\p{L}\p{N}])/gu,'$1&nbsp;$2').replaceAll('\\n','<br>');
const icons={next:'M4 12h16m-6-6 6 6-6 6',back:'M20 12H4m6-6-6 6 6 6',book:'M12 6C9 4 6 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14',search:'M16 16l5 5M18 10a8 8 0 1 0-16 0 8 8 0 0 0 16 0',close:'M5 5l14 14M5 19 19 5',menu:'M3 6h18M3 12h18M3 18h18',check:'M4 13l5 5L20 6',print:'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6z',down:'M6 9l6 6 6-6',flag:'M5 21V4c5-4 9 4 15 0v10c-6 4-10-4-15 0',ext:'M12 5H4v15h15v-8M11 13 21 3m-8 0h8v8',reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',save:'M5 3h11l4 4v14H4V3zm2 0v6h9V3M8 21v-7h8v7'};
const icon=(k,size=19)=>'<svg class="icon" aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
const arrow=icon('next'),back=icon('back');
const btn=(label,act,val='',cls='',extra='')=>'<button type="button" class="'+cls+'" data-act="'+act+'" data-v="'+esc(val)+'" '+extra+'>'+label+'</button>';
const link=(label,href,cls='',attrs='')=>'<a tabindex="0" href="#'+esc(href)+'" class="'+cls+'" '+attrs+'>'+label+'</a>';
const external=(label,href)=>'<a tabindex="0" href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' '+icon('ext',15)+'</a>';
const wrap=(...xs)=>'<div class="row">'+xs.flat().filter(Boolean).join('')+'</div>';
const message=(html,type='')=>'<div class="note '+type+'" role="status">'+html+'</div>';
const field=(name,label,value='',attrs='')=>'<label class="field"><span>'+fmt(label)+'</span><input data-field="'+esc(name)+'" value="'+esc(value)+'" autocomplete="off" '+attrs+'></label>';
const area=(name,label,value='',rows=4,extra='')=>'<label class="field">'+esc(label)+'<textarea rows="'+rows+'" data-field="'+esc(name)+'" '+extra+'>'+esc(value)+'</textarea></label>';
function select(name,label,value,options,attrs=''){
 const rows=options.map(o=>Array.isArray(o)?o:[o,o]),matches=([v])=>String(v)===String(value);
 const native='<select data-field="'+esc(name)+'" '+attrs+'>'+rows.map(([v,t])=>'<option value="'+esc(v)+'" '+(matches([v])?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select>';
 // Keep the native picker, including its focus ring. Let the closed value occupy more
 // than one line when an equation or a full condition would be clipped.
 const wrapValue=!name.startsWith('testSure:'),shown=(rows.find(matches)||rows[0])?.[1];
 const control=wrapValue?'<span class="picker">'+native+'<span class="pickface" aria-hidden="true" data-label="'+esc(shown)+'"></span></span>':native;
 return '<label class="field"><span>'+fmt(label)+'</span>'+control+'</label>'
}
const ticking=(name,label,checked=false)=>'<label class="tick"><input type="checkbox" data-field="'+esc(name)+'" '+(checked?'checked':'')+'><span>'+fmt(label)+'</span></label>';
const choices=(list,act,prefix,v)=>'<div class="options">'+list.map(([id,t],i)=>btn('<span class="letter">'+String.fromCharCode(65+i)+'</span><span>'+fmt(t)+'</span>',act,prefix+id,id===v?'choice chosen':'choice','aria-pressed="'+(id===v)+'"')).join('')+'</div>';
const tabs=(opts,act,val,prefix='')=>wrap(opts.map(([id,t])=>btn(esc(t),act,prefix+id,'small '+(val===id?'selected':''),'aria-pressed="'+(val===id)+'"')));
const table=(rows,label='Data table',klass='')=>'<div tabindex="0" role="region" aria-label="'+esc(label)+'" class="table-wrap '+klass+'"><table>'+rows.map((r,i)=>{let c=i?'td':'th',s=i?'':' scope="col"';return (i?'':'<thead>')+'<tr>'+r.map(x=>'<'+c+s+'>'+fmt(x)+'</'+c+'>').join('')+'</tr>'+(i?'':'</thead><tbody>')}).join('')+'</tbody></table></div>';
const formula=t=>'<p class="equation">'+fmt(t).replace(/ {5,}/g,' &emsp; ')+'</p>';
const tag=t=>'<span class="tag">'+esc(t)+'</span>';
const topicFor=id=>D.topics.find(t=>t.code===id[0]||t.num==id);
const lookup=id=>order.filter(x=>x[0]===id[0]);
const goLesson=(id,step='start')=>'lesson/'+id+'/'+step;
const goQ=id=>Q[id]?.source==='past'?'paper/'+id:'q/'+id;
const shuffle=(arr,seed)=>{let n=0;for(const c of seed)n=(Math.imul(n,31)+c.charCodeAt(0))>>>0;const out=arr.slice();for(let i=out.length-1;i>0;i--){n=(Math.imul(n,1664525)+1013904223)>>>0;const j=n%(i+1);[out[i],out[j]]=[out[j],out[i]]}return out};
const actions={},fields={},routes={},figures={},labs={},prints={};
let path='',parts=[],pageName='',routeInfo='',lock=false,problem='',previous='',lastFocus,session=uid();
function speak(t){$('#spoken').textContent=t}
function storageNotice(){$('#notice').innerHTML=warning?message(esc(warning)+' '+link('Back up now','settings'),'bad'):''}
function showDialog(title,html){
 const d=$('#dialog');if(!d.open)lastFocus=document.activeElement;
 d.innerHTML='<div class="between"><h2 id="dialogTitle">'+esc(title)+'</h2>'+btn(icon('close'),'close','','square','aria-label="Close"')+'</div>'+html;
 if(!d.open)d.showModal();
 (d.querySelector('input,textarea')||d.querySelector('button'))?.focus()
}
actions.close=()=>{$('#dialog').close();lastFocus?.focus?.({preventScroll:true})};
const route=(id)=>{if(path===id)render(false);else location.hash=id};
function refresh(target,focus=false){
 const active=document.activeElement,opened=$$('details[open][data-keep]').map(el=>el.dataset.keep);
 const key=active?.dataset?.act!==undefined?'[data-act="'+active.dataset.act+'"][data-v="'+CSS.escape(active.dataset.v)+'"]':active?.dataset?.field?'[data-field="'+CSS.escape(active.dataset.field)+'"]':null;
 const a=active?.selectionStart,b=active?.selectionEnd;
 const oldTop=key?active.getBoundingClientRect().top:null,y=scrollY;
 render(true);
 for(const el of $$('details[data-keep]'))if(opened.includes(el.dataset.keep))el.open=true;
 const el=key?$(key):null;
 if(el){
  el.focus({preventScroll:true});
  if(a!=null)el.setSelectionRange?.(a,b);
  if(oldTop!==null&&Math.abs(el.getBoundingClientRect().top-oldTop)>2)window.scrollBy(0,el.getBoundingClientRect().top-oldTop)
 }else scrollTo(0,y);
 if(target){const t=$(target);if(t){if(focus)t.focus({preventScroll:true});const r=t.getBoundingClientRect();if(r.top<70||r.top>innerHeight-130)t.scrollIntoView({block:'start'})}}
 save()
}
function track(k,v){S.ui[k]=v;deferSave()}
fields.ui=(k,v)=>{if(k==='micro'){S.ui.volumeMsg='';$('#vmsg')?.remove()}track(k,v)};
actions.ui=v=>{const [k,x]=v.split(':');track(k,x);refresh()};
actions.print=()=>window.print();
function drawPic(id,opts={}){
 const draw=figures[id];if(!draw)return '';
 const [html,caption]=draw(opts);return '<figure class="plate">'+html+(caption?'<figcaption>'+fmt(caption)+'</figcaption>':'')+'</figure>';
}
