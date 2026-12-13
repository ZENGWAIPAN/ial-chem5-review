// Inspection is a read-only snapshot. A small viewBox moves across the original
// drawing so that individual labels stay sharp, even in a narrow viewport.
const inspectGroups=new WeakMap();
let detailView;
function addFigureViews(root){
 const containers=new Map();
 for(const el of $$('svg.diagram',root)){
  const owner=el.closest('figure,.model-split>div:first-child,.scene');
  if(!owner||owner.closest('.printing,.sheetLead')||el.closest('button,a'))continue;
  if(!containers.has(owner))containers.set(owner,[]);
  containers.get(owner).push(el)
 }
 for(const [owner,images] of containers){
  const caption=$('figcaption',owner),single=images.length===1;
  const button=document.createElement('button');
  button.type='button';button.className='diagram-open quiet small';button.dataset.act='inspect';button.dataset.v='';
  button.setAttribute('aria-haspopup','dialog');
  button.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="M15 15l7 7M10 6v8M6 10h8"/></svg> Enlarge'+(single?'':' ('+images.length+')');
  inspectGroups.set(button,{images,button});
  for(const s of images)if(!s.querySelector('[data-act]')){
   s.classList.add('inspectable');
   inspectGroups.set(s,{images,button})
  }
  if(owner.classList.contains('heroart')){
   button.setAttribute('aria-label','Enlarge the cell diagram');
   button.classList.add('square');
   button.lastChild.remove();
   $('.between',owner).append(button)
  }else if(caption&&caption.closest('figure')===owner)caption.prepend(button);
  else{
   let anchor=images[0];while(anchor.parentElement!==owner)anchor=anchor.parentElement;
   anchor.after(button)
  }
 }
}
const detailLive=()=>detailView&&typeof document!=='undefined'&&$('#dialog')?.open&&detailView.viewport.isConnected;
function viewBounds(){
 if(!detailLive())return;
 const a=detailView,r=a.viewport.getBoundingClientRect(),s=Math.min(r.width/a.w,r.height/a.h)*a.zoom;
 if(!(s>0))return;
 const width=r.width/s,height=r.height/s;
 const fit=(v,total,range)=>range>=total?total/2:Math.max(range/2,Math.min(total-range/2,v));
 a.cx=fit(a.cx,a.w,width);a.cy=fit(a.cy,a.h,height);a.stepX=width*.26;a.stepY=height*.26;
 a.scale=s;
 a.image.setAttribute('viewBox',[a.cx-width/2,a.cy-height/2,width,height].join(' '));
 a.viewport.dataset.large=a.zoom>1?'yes':'no';
 $('#detail-scale').textContent=Math.round(a.zoom*100)+'%';
 for(const [key,blocked] of Object.entries({minus:a.zoom<=1,plus:a.zoom>=4,left:a.cx<=width/2+.05,right:a.cx>=a.w-width/2-.05,up:a.cy<=height/2+.05,down:a.cy>=a.h-height/2-.05})){
  const b=$('#dialog [data-v="'+key+'"]');b.setAttribute('aria-disabled',String(blocked))
 }
}
function selectDrawing(index){
 const a=detailView;
 a.index=(index+a.images.length)%a.images.length;
 const src=a.images[a.index],image=src.cloneNode(true),rect=src.viewBox.baseVal;
 a.image=image;image.setAttribute('class','detail-canvas');image.setAttribute('role','img');
 for(const el of $$('[data-act]',image)){
  for(const k of ['data-act','data-v','role','tabindex'])el.removeAttribute(k);
  if(el.getAttribute('aria-pressed')==='true')el.classList.add('recorded');
  el.removeAttribute('aria-pressed');el.setAttribute('aria-hidden','true')
 }
 const mark='inspect'+(++serial)+'-';
 for(const el of $$('[id]',image)){
  const id=el.id;el.id=mark+id;
  for(const d of $$('*',image))for(const attr of d.getAttributeNames()){
   const v=d.getAttribute(attr);
   if(v.includes('url(#'+id+')'))d.setAttribute(attr,v.replaceAll('url(#'+id+')','url(#'+el.id+')'))
  }
 }
 a.viewport.replaceChildren(image);
 Object.assign(a,{w:rect.width,h:rect.height,cx:rect.width/2,cy:rect.height/2,zoom:1});
 $('#dialogTitle').textContent=a.images.length>1?'Diagram '+(a.index+1)+' of '+a.images.length:'Diagram';
 viewBounds()
}
actions.viewMove=k=>{
 if(!detailLive())return;
 const a=detailView;
 switch(k){
  case 'next':case 'previous':return selectDrawing(a.index+(k==='next'?1:-1));
  case 'fit':a.zoom=1;break;
  case 'plus':a.zoom=Math.min(4,a.zoom*Math.SQRT2);break;
  case 'minus':a.zoom=Math.max(1.001,a.zoom/Math.SQRT2);if(a.zoom<1.01)a.zoom=1;break;
  case 'left':a.cx-=a.stepX;break;
  case 'right':a.cx+=a.stepX;break;
  case 'up':a.cy-=a.stepY;break;
  case 'down':a.cy+=a.stepY;break
 }
 viewBounds()
};
actions.inspect=(_,el)=>{
 const group=inspectGroups.get(el);if(!group)return;
 const images=group.images.filter(s=>s.isConnected&&s.getClientRects().length>0);
 if(!images.length)return;
 const key=(id,label,face)=>btn(face,'viewMove',id,'small','aria-label="'+label+'" title="'+label+'"');
 const browse=images.length>1?'<div class="view-step">'+key('previous','Previous diagram','‹')+key('next','Next diagram','›')+'</div>':'';
 const size='<div>'+key('minus','Zoom out','−')+'<output id="detail-scale" aria-live="polite"></output>'+key('plus','Zoom in','+')+key('fit','Fit the whole diagram','Fit')+'</div>';
 const pan='<div>'+['left','up','down','right'].map((k,i)=>key(k,'Pan '+k,['←','↑','↓','→'][i])).join('')+'</div>';
 // A tap on the drawing need not focus its button in WebKit.
 // Give native Escape the same return target as the Close control.
 group.button.focus({preventScroll:true});
 showDialog('Diagram','<div id="detail-frame" aria-label="Diagram viewer" tabindex="0" role="region"></div><div class="view-strip">'+size+pan+'</div><p class="caption">Zoom in, then drag or use the arrows. Close this view to continue.</p>');
 if(browse)$('#dialogTitle').insertAdjacentHTML('afterend',browse);
 lastFocus=group.button;
 const viewport=$('#detail-frame');detailView={images,viewport};
 selectDrawing(Math.max(0,images.indexOf(el)));viewport.focus({preventScroll:true});
 let grab;
 viewport.onpointerdown=e=>{
  if(detailView.zoom<=1||e.button!==0)return;
  grab={id:e.pointerId,x:e.clientX,y:e.clientY,cx:detailView.cx,cy:detailView.cy};
  viewport.setPointerCapture(e.pointerId)
 };
 viewport.onpointermove=e=>{
  if(grab?.id!==e.pointerId)return;
  detailView.cx=grab.cx+(grab.x-e.clientX)/detailView.scale;
  detailView.cy=grab.cy+(grab.y-e.clientY)/detailView.scale;
  viewBounds()
 };
 viewport.onlostpointercapture=()=>{grab=null}
};
if(typeof document!=='undefined'&&document.querySelector){
 window.addEventListener('resize',viewBounds);
 document.addEventListener('click',e=>{
  const pic=e.target.closest('svg.inspectable');if(pic)actions.inspect('',pic)
 });
 document.addEventListener('keydown',e=>{
  if(!detailLive()||e.ctrlKey||e.metaKey||e.altKey)return;
  const k={ArrowLeft:'left',ArrowUp:'up',ArrowDown:'down',ArrowRight:'right','-':'minus','+':'plus','=':'plus','0':'fit',PageUp:'previous',PageDown:'next'}[e.key];
  if(k){e.preventDefault();actions.viewMove(k)}
 });
 $('#dialog')?.addEventListener('close',()=>{if(detailView&&!$('#dialog').open)detailView=null})
}
