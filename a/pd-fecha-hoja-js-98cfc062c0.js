/* Todo campo de fecha, mes u hora (<input type="date|month|time|datetime-local">) se abre como hoja desde abajo con el diseño de Pidemás, no con el calendario del celular. */
(function(){
  if(window.__pdFechaHoja)return;window.__pdFechaHoja=true;
  const TIPOS=['date','month','time','datetime-local'];
  const MES=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  const MC=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
  const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const p2=n=>String(n).padStart(2,'0');
  const apto=i=>i&&i.tagName==='INPUT'&&TIPOS.includes(String(i.type).toLowerCase())&&!i.disabled&&!i.readOnly&&!i.closest('[data-nativo]');
  const inDe=e=>{let t=e.composedPath?e.composedPath()[0]:e.target;if(!t||t.nodeType!==1)t=e.target;return t&&t.closest?t.closest('input'):null};
  const hoyLima=()=>{const d=new Date(new Date().toLocaleString('en-US',{timeZone:'America/Lima'}));return {y:d.getFullYear(),m:d.getMonth(),d:d.getDate(),h:d.getHours(),mi:d.getMinutes()}};
  function titulo(s){let t='';
    if(s.id){const rn=s.getRootNode&&s.getRootNode();const l=(rn&&rn.querySelector?rn:document).querySelector('label[for="'+CSS.escape(s.id)+'"]');if(l)t=l.textContent}
    if(!t&&s.closest('label'))t=[...s.closest('label').childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(' ');
    if(!t)t=s.getAttribute('aria-label')||s.title||'';
    if(!t){const f=s.closest('.field,.fld,.f,.cnxF,.profileItem,.x-eLbl');const l=f&&f.querySelector('label,span,.l');if(l&&!l.contains(s))t=l.textContent}
    t=String(t).replace(/\s+/g,' ').replace(/\(opcional\)/i,'').trim();
    const ty=s.type;return t||(ty==='time'?'Elige la hora':ty==='month'?'Elige el mes':'Elige la fecha')}
  let hoja=null,actual=null,st=null;
  function cerrar(){if(!hoja||hoja.hidden)return;try{if(hoja.hidePopover&&hoja.matches(':popover-open'))hoja.hidePopover()}catch(e){}hoja.hidden=true;document.documentElement.style.overflow=hoja.__ov||'';const s=actual;actual=null;if(s)try{s.focus({preventScroll:true})}catch(e){}}
  function poner(v){const s=actual;if(!s)return;if(s.value!==v){s.value=v;s.dispatchEvent(new Event('input',{bubbles:true,composed:true}));s.dispatchEvent(new Event('change',{bubbles:true,composed:true}))}cerrar()}
  /* límites */
  const fmtD=(y,m,d)=>y+'-'+p2(m+1)+'-'+p2(d);
  const fuera=(v,s)=>{const mn=s.min||'',mx=s.max||'';return (mn&&v<mn.slice(0,v.length))||(mx&&v>mx.slice(0,v.length))};
  function leer(s){const v=String(s.value||''),h=hoyLima();let y=h.y,m=h.m,d=null,hh=null,mi=null;
    let r;if((r=v.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?/))){y=+r[1];m=+r[2]-1;if(r[3])d=+r[3]}
    if((r=v.match(/(?:^|T)(\d{2}):(\d{2})/))){hh=+r[1];mi=+r[2]}
    if(!v&&s.min&&fuera(fmtD(y,m,h.d),s)){const q=s.min.match(/^(\d{4})-(\d{2})/);if(q){y=+q[1];m=+q[2]-1}}
    return {y,m,d,hh,mi,vy:y,vm:m}}
  function hCal(){const s=actual,{vy,vm}=st,h=hoyLima();const pri=(new Date(vy,vm,1).getDay()+6)%7,nd=new Date(vy,vm+1,0).getDate();
    const prev=fmtD(vm?vy:vy-1,vm?vm-1:11,new Date(vm?vy:vy-1,vm?vm:12,0).getDate()),next=fmtD(vm===11?vy+1:vy,vm===11?0:vm+1,1);
    let g='<div class="pdFhNav"><button type="button" data-n="-1" aria-label="Mes anterior"'+(s.min&&prev<s.min.slice(0,10)?' disabled':'')+'>‹</button><b>'+MES[vm]+' '+vy+'</b><button type="button" data-n="1" aria-label="Mes siguiente"'+(s.max&&next>s.max.slice(0,10)?' disabled':'')+'>›</button></div>';
    g+='<div class="pdFhSem">'+['L','M','M','J','V','S','D'].map(x=>'<span>'+x+'</span>').join('')+'</div><div class="pdFhDias">';
    for(let i=0;i<pri;i++)g+='<span></span>';
    for(let d=1;d<=nd;d++){const v=fmtD(vy,vm,d),sel=st.d===d&&st.y===vy&&st.m===vm,hoy=h.y===vy&&h.m===vm&&h.d===d;
      g+='<button type="button" class="pdFhD'+(sel?' on':'')+(hoy?' hoy':'')+'" data-d="'+d+'"'+(fuera(v,s)?' disabled':'')+' aria-label="'+d+' de '+MES[vm]+'">'+d+'</button>'}
    return g+'</div>'}
  function hMes(){const s=actual,{vy}=st,h=hoyLima();
    let g='<div class="pdFhNav"><button type="button" data-y="-1" aria-label="Año anterior"'+(s.min&&String(vy-1)<s.min.slice(0,4)?' disabled':'')+'>‹</button><b>'+vy+'</b><button type="button" data-y="1" aria-label="Año siguiente"'+(s.max&&String(vy+1)>s.max.slice(0,4)?' disabled':'')+'>›</button></div><div class="pdFhMeses">';
    MC.forEach((x,i)=>{const v=vy+'-'+p2(i+1),sel=st.y===vy&&st.m===i&&s.value,hoy=h.y===vy&&h.m===i;g+='<button type="button" class="pdFhM'+(sel?' on':'')+(hoy?' hoy':'')+'" data-m="'+i+'"'+(fuera(v,s)?' disabled':'')+'>'+MES[i]+'</button>'});
    return g+'</div>'}
  function hHora(){const hh=st.hh==null?null:st.hh,pm=hh!=null?hh>=12:st.pm,h12=hh==null?null:(hh%12||12);st.pm=pm;
    let mins=[0,5,10,15,20,25,30,35,40,45,50,55];if(st.mi!=null&&!mins.includes(st.mi)){mins.push(st.mi);mins.sort((a,b)=>a-b)}
    let g='<div class="pdFhLbl">Hora</div><div class="pdFhSeg"><button type="button" data-ap="0" class="'+(!pm?'on':'')+'">a. m.</button><button type="button" data-ap="1" class="'+(pm?'on':'')+'">p. m.</button></div><div class="pdFhHoras">';
    for(let i=1;i<=12;i++)g+='<button type="button" class="pdFhH'+(h12===i?' on':'')+'" data-h="'+i+'">'+i+'</button>';
    g+='</div><div class="pdFhLbl">Minutos</div><div class="pdFhMins">'+mins.map(m=>'<button type="button" class="pdFhH'+(st.mi===m?' on':'')+'" data-mi="'+m+'">:'+p2(m)+'</button>').join('')+'</div>';
    return g}
  function valor(){const s=actual,t=s.type;
    if(t==='date')return st.d?fmtD(st.y,st.m,st.d):'';
    if(t==='month')return st.y+'-'+p2(st.m+1);
    const tm=st.hh==null?'':p2(st.hh)+':'+p2(st.mi==null?0:st.mi);
    if(t==='time')return tm;
    return st.d&&tm?fmtD(st.y,st.m,st.d)+'T'+tm:''}
  function resumen(){const s=actual,t=s.type;if(t==='month'||t==='date')return '';
    const h=st.hh==null?'—':((st.hh%12||12)+':'+p2(st.mi==null?0:st.mi)+(st.hh>=12?' p. m.':' a. m.'));
    const f=t==='datetime-local'?(st.d?st.d+' de '+MES[st.m].toLowerCase()+' · ':'Elige el día · '):'';return f+h}
  function pinta(){const s=actual,t=s.type;
    let c='';if(t==='date'||t==='datetime-local')c+=hCal();if(t==='month')c+=hMes();if(t==='time'||t==='datetime-local')c+=hHora();
    const listo=t==='time'||t==='datetime-local';
    hoja.querySelector('.pdFhCuerpo').innerHTML=c;
    hoja.querySelector('.pdFhPie').innerHTML=(listo?'<div class="pdFhRes">'+E(resumen())+'</div>':'')
      +'<div class="pdFhBtns">'+(!s.required&&s.value?'<button type="button" class="pdFhB" data-x="borrar">Borrar</button>':'')
      +(t==='date'||t==='month'?'<button type="button" class="pdFhB" data-x="hoy">'+(t==='month'?'Este mes':'Hoy')+'</button>':t==='time'?'<button type="button" class="pdFhB" data-x="ahora">Ahora</button>':'')
      +(listo?'<button type="button" class="pdFhB o" data-x="listo"'+(valor()?'':' disabled')+'>Listo</button>':'')+'</div>'}
  function clic(e){const b=e.target.closest('button');if(!b||b.disabled||!actual)return;const s=actual,t=s.type,ds=b.dataset;
    if(b.classList.contains('pdFhX')){cerrar();return}
    if(ds.n){let m=st.vm+(+ds.n),y=st.vy;if(m<0){m=11;y--}if(m>11){m=0;y++}st.vm=m;st.vy=y;pinta();return}
    if(ds.y){st.vy+=+ds.y;pinta();return}
    if(ds.d){st.d=+ds.d;st.y=st.vy;st.m=st.vm;if(t==='date'){poner(valor());return}pinta();return}
    if(ds.m!=null&&ds.m!==''&&t==='month'&&b.classList.contains('pdFhM')){st.y=st.vy;st.m=+ds.m;poner(valor());return}
    if(ds.ap!=null&&ds.ap!==''){st.pm=ds.ap==='1';if(st.hh!=null)st.hh=(st.hh%12)+(st.pm?12:0);pinta();return}
    if(ds.h){const h=+ds.h%12;st.hh=h+(st.pm?12:0);if(st.mi==null)st.mi=0;pinta();return}
    if(ds.mi!=null&&ds.mi!==''){st.mi=+ds.mi;if(st.hh==null){st.hh=st.pm?12:9}pinta();return}
    if(ds.x==='borrar'){poner('');return}
    if(ds.x==='hoy'){const h=hoyLima();if(t==='month'){st.y=h.y;st.m=h.m}else{st.y=h.y;st.m=h.m;st.d=h.d}const v=valor();if(!fuera(v,s))poner(v);else{st.vy=h.y;st.vm=h.m;pinta()}return}
    if(ds.x==='ahora'){const h=hoyLima();st.hh=h.h;st.mi=h.mi;poner(valor());return}
    if(ds.x==='listo'){const v=valor();if(v)poner(v);return}}
  function abrir(s){if(!apto(s))return;actual=s;st=leer(s);st.pm=st.hh!=null?st.hh>=12:hoyLima().h>=12;
    if(!hoja){hoja=document.createElement('div');hoja.id='pdFhHoja';hoja.hidden=true;if('popover' in hoja)hoja.setAttribute('popover','manual');
      hoja.setAttribute('role','dialog');hoja.setAttribute('aria-modal','true');
      hoja.addEventListener('click',e=>{if(e.target===hoja){cerrar();return}clic(e)});
      document.addEventListener('keydown',e=>{if(e.key==='Escape'&&hoja&&!hoja.hidden){e.preventDefault();cerrar()}});
      document.body.appendChild(hoja)}
    const t=titulo(s);hoja.setAttribute('aria-label',t);
    hoja.innerHTML='<div class="pdFhCard"><div class="pdFhGrab"></div><div class="pdFhHead"><b>'+E(t)+'</b><button type="button" class="pdFhX" aria-label="Cerrar">×</button></div><div class="pdFhCuerpo"></div><div class="pdFhPie"></div></div>';
    pinta();
    hoja.__ov=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';
    const dlg=s.closest('dialog[open]');if(hoja.parentNode!==(dlg||document.body)||hoja.nextSibling){try{if(hoja.hidePopover&&hoja.matches(':popover-open'))hoja.hidePopover()}catch(e){}(dlg||document.body).appendChild(hoja)}
    hoja.hidden=false;try{if(hoja.showPopover&&!hoja.matches(':popover-open'))hoja.showPopover()}catch(e){}
    try{const cd=hoja.querySelector('.pdFhCard');cd.tabIndex=-1;cd.focus({preventScroll:true})}catch(e){}}
  window.pdAbrirFecha=abrir;
  let t0=null;
  document.addEventListener('touchstart',e=>{const s=inDe(e);t0=apto(s)&&e.touches.length===1?{s,x:e.touches[0].clientX,y:e.touches[0].clientY}:null},{capture:true,passive:true});
  document.addEventListener('touchend',e=>{if(!t0)return;const s=t0.s,c=e.changedTouches[0];const mov=c&&(Math.abs(c.clientX-t0.x)>10||Math.abs(c.clientY-t0.y)>10);t0=null;if(mov)return;if(e.cancelable)e.preventDefault();abrir(s)},{capture:true,passive:false});
  document.addEventListener('mousedown',e=>{const s=inDe(e);if(!apto(s))return;e.preventDefault();if(e.button===0)abrir(s)},true);
  document.addEventListener('click',e=>{const s=inDe(e);if(apto(s))e.preventDefault()},true);
  document.addEventListener('keydown',e=>{const s=inDe(e)||e.target;if(!apto(s))return;if(e.key===' '||e.key==='Enter'||(e.altKey&&e.key==='ArrowDown')||e.key==='F4'){e.preventDefault();abrir(s)}},true);
  /* por si algo intenta abrir el calendario del navegador directamente */
  try{const sp=HTMLInputElement.prototype.showPicker;if(sp)HTMLInputElement.prototype.showPicker=function(){if(apto(this)){abrir(this);return}return sp.apply(this,arguments)}}catch(e){}
})();
