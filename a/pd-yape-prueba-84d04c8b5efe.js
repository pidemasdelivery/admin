/* ===== Pidemás · Prueba del Yape a Pidemás =====
   Todo cobro por Yape al QR de Pidemás se confirma con la foto de la captura del Yape.
   Si no se puede tomar la foto, se pide el número de operación. La hora del Yape se guarda sola
   (la de la foto, o la del momento en que se confirma). Se guarda en el pedido:
   comprobante_pago_url, yape_operacion y yape_pagado_en. */
(function(){
  /* Foto con cámara (botón): la foto se toma o cambia solo tocando la cámara al pie de ella */
  const FCB_CSS='<style>.pdFc{position:relative;display:block;box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent;border-radius:18px;border:1px solid #F1E4DA;background:#FDEBDD center/cover no-repeat;margin:0}button.pdFc{appearance:none;-webkit-appearance:none;padding:0;font:inherit;width:100%;color:inherit;min-height:0;height:auto}.pdFc .fcV{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:12px 60px 12px 14px;text-align:center;color:#6B5E55;font-size:14px;font-weight:700;line-height:1.35}.pdFc .fcCam{position:absolute;right:10px;bottom:10px;width:48px;height:48px;border-radius:50%;background:#C4410C;color:#FFFFFF;border:3px solid #FFFFFF;box-shadow:0 4px 12px rgba(196,65,12,.32);display:flex;align-items:center;justify-content:center;box-sizing:border-box}.pdFc .fcCam svg{width:22px;height:22px;display:block}.pdFc .fcOk{position:absolute;left:10px;top:10px;padding:4px 10px;border-radius:999px;background:#15803D;color:#FFFFFF;font-size:12px;font-weight:800}.pdFc:active{opacity:.92}</style>';
  const FCB_CAM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
  const fcb=(u,ph,act,al,ok)=>`${FCB_CSS}<button type="button" class="pdFc" data-act="${act}" aria-label="${al}" style="aspect-ratio:16/10;${u?`background-image:url('${String(u).replace(/'/g,'%27').replace(/"/g,'&quot;')}');`:''}">${u?(ok?`<span class="fcOk">${ok}</span>`:''):`<span class="fcV">${ph}</span>`}<span class="fcCam">${FCB_CAM}</span></button>`;
  if(window.PdYapeP)return;
  const S={};const st=(id,q)=>{const k=id+(q&&q.dest?':'+q.dest:'');return S[k]||(S[k]={})};const key=(id,q)=>id+(q&&q.dest?':'+q.dest:'');
  /* q.dest='agencia': cobro al cliente de lo pagado en las agencias (se guarda aparte en pago_agencia_prueba) */
  const prev=(o,q)=>{if(q&&q.dest==='agencia'){const x=o&&o.pago_agencia_prueba;return x&&(x.url||x.operacion)?{url:x.url,op:x.operacion,hora:x.hora}:null}return o&&(o.comprobante_pago_url||o.yape_operacion)?{url:o.comprobante_pago_url,op:o.yape_operacion,hora:o.yape_pagado_en}:null};
  const D=()=>{try{return db}catch(e){return window.db}};
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const hora=t=>{try{return new Date(t).toLocaleTimeString('es-PE',{hour:'numeric',minute:'2-digit'})}catch(_){return ''}};
  const render=()=>{try{window.PdPasos&&PdPasos.render()}catch(_){}};
  /* hora del Yape: la de la foto si es de hoy (últimas 12 h); si no, ahora */
  function horaDe(f){const t=Number(f&&f.lastModified)||0,now=Date.now();return t&&t<=now+60000&&now-t<12*3600e3?new Date(t).toISOString():new Date().toISOString()}
  function yaTiene(o,q){return !!prev(o,q)}
  function html(o,q){
    const id=String(o.id),s=st(id,q),pv=prev(o,q),tit=q&&q.titulo||'Prueba del Yape';
    if(pv&&!s.file&&!s.op)return `<div class="sum"><div class="lbl">${E(tit)}</div>${pv.url?`<a href="${E(pv.url)}" target="_blank" rel="noopener"><img src="${E(pv.url)}" alt="Captura del Yape" style="width:100%;max-height:200px;object-fit:cover;border-radius:12px;display:block"></a>`:''}${pv.op?`<div class="li"><span>N.° de operación</span><b>${E(pv.op)}</b></div>`:''}${pv.hora?`<div class="li"><span>Hora del Yape</span><b>${E(hora(pv.hora))}</b></div>`:''}</div>`;
    const h=s.file?s.hora:(String(s.op||'').trim()?new Date().toISOString():'');
    return `<div class="sum" style="gap:10px"><div class="lbl">${E(tit)} · obligatoria</div>
      <a href="https://wa.me/51986233533?text=${encodeURIComponent(['*CAPTURA DEL YAPE*'+(q&&q.dest==='agencia'?' · *PAGO DE AGENCIA*':''),'','Pedido: *#'+id.slice(0,8).toUpperCase()+'*','','Adjunto la captura.'].join('\n'))}" target="_blank" rel="noopener" style="display:flex;align-items:center;justify-content:center;width:100%;box-sizing:border-box;min-height:52px;padding:12px;border-radius:14px;border:1.5px solid #1F8A4C;background:#fff;color:#15803D;font-weight:800;font-size:16px;text-decoration:none">Enviar captura del Yape por WhatsApp</a>
      ${s.file?'':`<div><div class="lbl">N.° de operación del Yape</div><input class="inp" data-act="yfOp" inputmode="numeric" placeholder="Ej. 01234567" value="${E(s.op||'')}"></div>`}
      ${h?`<div class="vto info"><span>Hora del Yape</span><b>${E(hora(h))}</b></div>`:''}</div>`;
  }
  function acts(o,q){const id=String(o.id),st0=()=>st(id,q);return {
    yfShot:b=>{const f=b.getRootNode().querySelector('[data-act="yfFile"]');if(f)f.click()},
    yfFile:inp=>{const f=inp.files&&inp.files[0];if(!f)return;const s=st0();try{if(s.url)URL.revokeObjectURL(s.url)}catch(_){}s.file=f;s.hora=horaDe(f);try{s.url=URL.createObjectURL(f)}catch(_){}s.op='';render()},
    yfOp:inp=>{inp.value=inp.value.replace(/[^\d]/g,'').slice(0,20);st0().op=inp.value}
  }}
  function falta(o,q){if(yaTiene(o,q))return '';const s=st(String(o.id),q);if(s.file)return '';if(String(s.op||'').trim().length>=4)return '';
    return 'Escribe el número de operación del Yape (y manda la captura por WhatsApp).'}
  async function achicar(f){try{const img=await new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=URL.createObjectURL(f)});
      const k=Math.min(1,1400/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);
      return await new Promise(r=>c.toBlob(b=>r(b||f),'image/jpeg',.82))}catch(_){return f}}
  /* sube la foto (si hay) y guarda la prueba en el pedido; lanza error si no se pudo */
  async function guardar(o,q){
    if(yaTiene(o,q))return;const id=String(o.id),s=st(id,q),m=falta(o,q);if(m)throw new Error(m);
    const ag=q&&q.dest==='agencia',hr=s.file?s.hora:new Date().toISOString(),op=s.file?null:String(s.op).trim();
    let url=null;
    if(s.file){const {data:au}=await D().auth.getUser();const uid=au&&au.user&&au.user.id;if(!uid)throw new Error('Vuelve a iniciar sesión.');
      const blob=await achicar(s.file),path=uid+'/yape/'+id+'_'+Date.now()+'.jpg',b=D().storage.from('fotos-motorizados');
      const up=await b.upload(path,blob,{cacheControl:'3600',upsert:false,contentType:'image/jpeg'});if(up.error)throw new Error('No se pudo subir la captura: '+up.error.message);
      url=b.getPublicUrl(path)?.data?.publicUrl||null;if(!url)throw new Error('No se obtuvo el enlace de la captura.')}
    const patch=ag?{pago_agencia_prueba:{url,operacion:op,hora:hr}}:Object.assign({yape_pagado_en:hr,yape_operacion:op},url?{comprobante_pago_url:url}:{});
    const {error}=await D().from('pedidos').update(patch).eq('id',o.id);if(error)throw new Error('No se pudo guardar la prueba del Yape: '+error.message);
    Object.assign(o,patch);try{if(s.url)URL.revokeObjectURL(s.url)}catch(_){}delete S[key(id,q)];
  }
  window.PdYapeP={html,acts,falta,guardar,yaTiene};
})();
