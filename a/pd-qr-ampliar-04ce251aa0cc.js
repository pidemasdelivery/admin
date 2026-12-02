/* ===== Pidemás · Tocar un QR de Yape lo abre en grande =====
   Sirve para cualquier QR (de Pidemás o del negocio) en todos los pagos: tarjetas con QR («.qr»),
   imágenes con texto «QR…» y las que están dentro de ventanas aisladas (Shadow DOM).
   Solo lee la pantalla: no guarda ni cambia nada. */
(function(){
  if(window.__pdQrAmpliar)return;window.__pdQrAmpliar=1;
  const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  try{
    const st=document.createElement('style');st.id='pd-qr-ampliar-css';
    st.textContent='.qr:not([data-act="qr"]) .im,.qrbox img,img[alt^="QR de Yape"]{cursor:zoom-in}';
    (document.head||document.documentElement).appendChild(st);
  }catch(_){}

  function bgUrl(el){
    try{const m=/url\((['"]?)(.*?)\1\)/.exec(getComputedStyle(el).backgroundImage||'');return m?m[2]:''}catch(_){return ''}
  }
  function buscar(e){
    const path=e.composedPath?e.composedPath():[e.target];
    for(const n of path){
      if(!n||n.nodeType!==1)continue;
      if(n.tagName==='PD-QR-AMPLIAR')return null;
      if(n.tagName==='IMG'&&/QR/i.test(n.getAttribute('alt')||'')){
        const u=n.currentSrc||n.getAttribute('src')||'';
        if(u&&!/^data:image\/gif/i.test(u))return {url:u,texto:''};
        return null;
      }
      if(n.classList&&n.classList.contains('qr')&&n.getAttribute('data-act')!=='qr'){
        const im=n.querySelector('.im');const u=im?bgUrl(im):'';
        if(!u)return null;
        const t=n.querySelector('.t');
        const lineas=t?Array.from(t.children).map(x=>String(x.textContent||'').trim()).filter(Boolean):[];
        return {url:u,texto:lineas.join('\n')};
      }
    }
    return null;
  }

  const CSS=`:host{all:initial;position:fixed;inset:0;z-index:2147483647;display:block;font-family:PdInter,Inter,system-ui,-apple-system,"Segoe UI",sans-serif}
  *{box-sizing:border-box}
  .v{position:absolute;inset:0;background:rgba(31,26,23,.72);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:16px}
  .c{width:min(92vw,440px);max-height:94vh;overflow:auto;background:#fff;border-radius:22px;padding:16px;display:flex;flex-direction:column;align-items:center;gap:12px;box-shadow:0 20px 50px rgba(0,0,0,.35)}
  .c img{width:100%;max-width:400px;height:auto;max-height:68vh;object-fit:contain;border-radius:12px;background:#fff}
  .tx{white-space:pre-line;text-align:center;font-weight:700;font-size:16px;line-height:1.4;color:#1F1A17}
  .x{width:100%;height:50px;border-radius:14px;border:1.5px solid #EBDDD2;background:#fff;color:#1F1A17;font:700 16px PdInter,Inter,system-ui,sans-serif}`;

  let abierto=null;
  function cerrar(){if(abierto){abierto.remove();abierto=null;document.removeEventListener('keydown',tecla,true)}}
  function tecla(ev){if(ev.key==='Escape'){ev.stopPropagation();cerrar()}}
  function abrir(d){
    cerrar();
    const h=document.createElement('pd-qr-ampliar');h.setAttribute('data-pd-aislado','1');
    const r=h.attachShadow({mode:'open'});
    r.innerHTML=`<style>${CSS}</style><div class="v" data-k="fondo"><div class="c" role="dialog" aria-modal="true" aria-label="QR de Yape ampliado"><img src="${E(d.url)}" alt="QR ampliado">${d.texto?`<div class="tx">${E(d.texto)}</div>`:''}<button type="button" class="x" data-k="cerrar">Cerrar</button></div></div>`;
    r.addEventListener('click',ev=>{const k=ev.target.closest&&ev.target.closest('[data-k]');if(!k)return;if(k.dataset.k==='cerrar'||ev.target===k)cerrar()});
    document.body.appendChild(h);abierto=h;document.addEventListener('keydown',tecla,true);
  }
  document.addEventListener('click',e=>{
    const d=buscar(e);if(!d)return;
    e.preventDefault();e.stopPropagation();abrir(d);
  },true);
})();
