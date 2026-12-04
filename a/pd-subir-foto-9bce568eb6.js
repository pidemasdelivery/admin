/* Pidemás · Subir fotos: en cualquier botón que sube una imagen, pregunta «Tomar foto» o «Elegir de la galería».
   La galería nueva de Android ya no muestra la cámara, por eso se ofrece aparte. */
(function(){
  if(window.__pdSubirFoto)return;window.__pdSubirFoto=1;
  const esImg=i=>i&&i.tagName==='INPUT'&&i.type==='file'&&(!i.accept||/image/i.test(i.accept));
  const CSS=':host{all:initial;position:fixed;inset:0;z-index:2147483647;display:block}*{box-sizing:border-box}#pdSf{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:flex-end;justify-content:center;background:rgba(31,26,23,.45);font-family:PdInter,Inter,system-ui,sans-serif;animation:pdSfF .15s ease-out}#pdSf .h{width:100%;max-width:520px;background:#FFFFFF;border-radius:22px 22px 0 0;padding:10px 16px calc(16px + env(safe-area-inset-bottom));box-sizing:border-box;animation:pdSfU .2s ease-out}#pdSf .g{width:40px;height:4px;border-radius:2px;background:#E8D9CE;margin:0 auto 12px}#pdSf b.t{display:block;font-size:17px;font-weight:800;color:#1F1A17;margin:0 4px 12px}#pdSf .o{all:unset;box-sizing:border-box;width:100%;display:flex;align-items:center;gap:14px;padding:14px;border-radius:16px;border:1.5px solid #F1E4DA;background:#FFF8F3;margin-bottom:10px;cursor:pointer;font-size:16px;font-weight:800;color:#1F1A17}#pdSf .o:active{transform:scale(.98)}#pdSf .o i{width:44px;height:44px;border-radius:13px;background:#C4410C;color:#FFFFFF;display:flex;align-items:center;justify-content:center;flex:none}#pdSf .o i svg{width:24px;height:24px}#pdSf .o small{display:block;font-size:13px;font-weight:500;color:#6B5E55;margin-top:2px}#pdSf .x{all:unset;display:block;width:100%;text-align:center;padding:12px;font-size:15px;font-weight:700;color:#6B5E55;cursor:pointer}@keyframes pdSfF{from{opacity:0}}@keyframes pdSfU{from{transform:translateY(40px)}}';
  const S=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
  function hoja(inp){
    document.querySelectorAll('pd-sf-hoja').forEach(x=>x.remove());
    const host=document.createElement('pd-sf-hoja');const sr=host.attachShadow({mode:'open'});const st=document.createElement('style');st.textContent=CSS;sr.appendChild(st);
    const d=document.createElement('div');d.id='pdSf';d.setAttribute('role','dialog');const pdf=/pdf/i.test(inp.accept||'');d.setAttribute('aria-label',pdf?'Subir archivo':'Subir foto');
    d.innerHTML='<div class="h"><div class="g"></div><b class="t">'+(pdf?'Subir archivo':'Subir foto')+'</b>'+
      '<button type="button" class="o" data-v="cam"><i>'+S('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>')+'</i><span>Tomar foto<small>Abre la cámara</small></span></button>'+
      '<button type="button" class="o" data-v="gal"><i>'+S('<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>')+'</i><span>Elegir de la galería<small>Fotos o capturas guardadas</small></span></button>'+
      (pdf?'<button type="button" class="o" data-v="pdf"><i>'+S('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 14h6M9 17h4"/>')+'</i><span>Elegir PDF<small>Desde Archivos, Descargas o Drive</small></span></button>':'')+
      '<button type="button" class="x" data-v="no">Cancelar</button></div>';
    d.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b&&e.target!==d)return;const v=b?b.dataset.v:'no';host.remove();if(v==='no'){try{inp.dispatchEvent(new Event('cancel'))}catch(_){}return}
      const a0=inp.getAttribute('accept')||'',di=inp.getAttribute('data-in'),id0=inp.id,rn=inp.getRootNode();
      const tmp=document.createElement('input');tmp.type='file';tmp.style.cssText='position:fixed;left:-9999px;width:1px;height:1px;opacity:0';
      tmp.accept=v==='pdf'?'application/pdf,.pdf':pdf?(a0.split(',').filter(x=>!/pdf/i.test(x)).join(',')||'image/*'):a0;
      if(v==='cam')tmp.setAttribute('capture','environment');if(inp.multiple)tmp.multiple=true;
      const vivo=()=>{if(inp.isConnected)return inp;const sel=di?'input[type=file][data-in="'+String(di).replace(/["\\]/g,'\\$&')+'"]':id0?'#'+CSS.escape(id0):null;if(!sel)return null;
        const ok=z=>z&&z.isConnected;let t=rn&&rn.querySelector?rn.querySelector(sel):null;if(ok(t))return t;t=document.querySelector(sel);if(ok(t))return t;
        for(const h of document.querySelectorAll('*')){if(h.shadowRoot){const z=h.shadowRoot.querySelector(sel);if(ok(z))return z}}return null};
      tmp.addEventListener('change',()=>{const fs=tmp.files;window.__pdArchivoT=Date.now()-240000;setTimeout(()=>tmp.remove(),0);if(!fs||!fs.length)return;
        let n=0;const pasa=()=>{const t=vivo();if(!t){if(++n<40)setTimeout(pasa,100);return}try{t.files=fs}catch(_){return}t.dispatchEvent(new Event('input',{bubbles:true,composed:true}));t.dispatchEvent(new Event('change',{bubbles:true,composed:true}))};pasa()},{once:true});
      tmp.addEventListener('cancel',()=>{setTimeout(()=>tmp.remove(),0);try{inp.dispatchEvent(new Event('cancel'))}catch(_){}},{once:true});
      setTimeout(()=>{try{tmp.remove()}catch(_){}},10*60*1000);
      document.body.appendChild(tmp);window.__pdArchivoT=Date.now();tmp.__pdSfOk=1;try{tmp.click()}finally{tmp.__pdSfOk=0}});
    sr.appendChild(d);document.body.appendChild(host);
  }
  /* toque directo o por etiqueta: se intercepta el clic del input (también dentro de las apps con Shadow DOM) */
  addEventListener('click',e=>{const t=e.composedPath?e.composedPath()[0]:e.target;if(!esImg(t)||t.__pdSfOk||t.disabled)return;e.preventDefault();e.stopImmediatePropagation();hoja(t)},true);
  /* botones que abren el input con .click() desde el código */
  const oc=HTMLInputElement.prototype.click;
  HTMLInputElement.prototype.click=function(){if(esImg(this)&&!this.__pdSfOk&&!this.disabled){hoja(this);return}return oc.apply(this,arguments)};
})();
