/* Portada del negocio: «Centrar foto» deja arrastrarla; «Listo» guarda el punto elegido */
(function(){
  if(window.PdPortada)return;
  const guardadas={},OK=/^(100|\d{1,2})% (100|\d{1,2})%$/;
  const pos=o=>{const v=o&&(String(o.id) in guardadas?guardadas[o.id]:o.portada_pos);return OK.test(String(v||''))?v:'50% 50%'};
  let m=null; /* portada que se está acomodando */
  window.PdPortada={pos,olvidar:id=>{delete guardadas[id]}};
  const en=(e,sel)=>e.composedPath().find(n=>n.matches&&n.matches(sel));
  const parar=e=>{e.stopImmediatePropagation();if(e.cancelable)e.preventDefault()};
  const dentro=e=>m&&m.el.isConnected&&e.composedPath().includes(m.el)&&!en(e,'.pfMv');
  function empezar(btn){
    const el=btn.closest('.pfCv');if(!el)return;
    const url=(el.style.backgroundImage.match(/url\(["']?(.*?)["']?\)/)||[])[1];if(!url)return;
    const p=el.style.backgroundPosition.split(' ').map(parseFloat),img=new Image();img.src=url;
    const antes=el.style.backgroundPosition;
    m={el,btn,img,antes,x:isNaN(p[0])?50:p[0],y:isNaN(p[1])?50:p[1],d:null};
    el.classList.add('mov');btn.textContent='Listo';
  }
  async function terminar(){
    const t=m;m=null;t.el.classList.remove('mov');
    const id=t.btn.dataset.neg,v=Math.round(t.x)+'% '+Math.round(t.y)+'%';t.btn.textContent='Guardando…';
    let error=null;
    try{const d=typeof db!=='undefined'?db:window.db;const q=await d.from('negocios').update({portada_pos:v}).eq('id',id).select('id').maybeSingle();error=q.error||(q.data?null:new Error('sin permiso'))}catch(e){error=e}
    if(error){t.el.style.backgroundPosition=t.antes;t.btn.textContent='No se guardó'}
    else{guardadas[id]=v;t.btn.textContent='Guardado ✓'}
    setTimeout(()=>{if(!m||m.btn!==t.btn)t.btn.textContent='Centrar foto'},1800);
  }
  addEventListener('click',e=>{
    const btn=en(e,'.pfMv');
    if(btn){parar(e);if(m&&m.btn===btn)terminar();else empezar(btn);return}
    if(en(e,'.pfCv.mov'))parar(e); /* mientras se acomoda no se abre el selector de fotos */
  },true);
  addEventListener('pointerdown',e=>{if(!dentro(e))return;parar(e);m.d={x:e.clientX,y:e.clientY,px:m.x,py:m.y};try{m.el.setPointerCapture(e.pointerId)}catch(_){}},true);
  addEventListener('pointermove',e=>{
    if(!m||!m.d)return;parar(e);
    const W=m.el.clientWidth,H=m.el.clientHeight,w=m.img.naturalWidth,h=m.img.naturalHeight;if(!w||!h)return;
    const s=Math.max(W/w,H/h),sx=w*s-W,sy=h*s-H,lim=n=>Math.min(100,Math.max(0,n));
    if(sx>1)m.x=lim(m.d.px-(e.clientX-m.d.x)/sx*100);
    if(sy>1)m.y=lim(m.d.py-(e.clientY-m.d.y)/sy*100);
    m.el.style.backgroundPosition=m.x+'% '+m.y+'%';
  },true);
  const soltar=()=>{if(m)m.d=null};
  addEventListener('pointerup',soltar,true);addEventListener('pointercancel',soltar,true);
  /* que arrastrar la foto no cierre la ventana ni abra el menú */
  for(const t of ['touchstart','touchmove','touchend'])addEventListener(t,e=>{if(!dentro(e))return;e.stopImmediatePropagation();if(t==='touchmove'&&e.cancelable)e.preventDefault()},{capture:true,passive:false});
})();
