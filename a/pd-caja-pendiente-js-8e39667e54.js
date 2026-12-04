/* Efectivo o Yape que Pidemás le da al motorizado (sencillo, compra, encomienda):
   NO suma a su caja hasta que él confirme que lo recibió. Mientras tanto la fila aparece como
   «PENDIENTE DE CONFIRMAR» con monto 0 (el monto real va en monto_pendiente) y el saldo no la cuenta. */
(function(){
  if(window.__pdCajaPend)return;window.__pdCajaPend=true;
  const RX=/^\s*INGRESO DE ADMINISTRADOR/i;
  const pend=m=>!!m&&typeof m==='object'&&m.tipo==='ingreso'&&RX.test(String(m.descripcion||''))&&!!m.metodo&&!m.recibido_confirmado_en&&!m.comprobante_url&&!/PENDIENTE DE CONFIRMAR/i.test(String(m.descripcion||''));
  window.pdCajaPendiente=pend;
  function aplicar(r){try{if(r&&Array.isArray(r.data))r.data.forEach(m=>{if(pend(m)){m.monto_pendiente=Number(m.monto)||0;m.monto=0;m.descripcion=String(m.descripcion)+' · PENDIENTE DE CONFIRMAR S/ '+m.monto_pendiente.toFixed(2)}})}catch(e){}return r}
  function engancha(){
    let c=null;try{c=typeof db!=='undefined'?db:window.db}catch(e){c=window.db}
    if(!c||typeof c.from!=='function')return false;if(c.__pdCajaPend)return true;c.__pdCajaPend=true;
    const orig=c.from.bind(c);
    c.from=function(t){
      const q=orig(t);if(t!=='movimientos_caja'||!q)return q;
      const st={keep:false};
      const wrap=x=>new Proxy(x,{get(tg,p){
        if(p==='then')return(res,rej)=>new Promise((ok,ko)=>tg.then(ok,ko)).then(r=>st.keep?r:aplicar(r)).then(res,rej);
        const v=tg[p];
        if(typeof v==='function')return(...a)=>{
          if(p==='is'&&a[0]==='recibido_confirmado_en')st.keep=true;
          if(p==='select'&&typeof a[0]==='string'&&a[0].trim()!=='*'&&/\bdescripcion\b/.test(a[0])&&/\bmonto\b/.test(a[0])){
            ['tipo','metodo','recibido_confirmado_en','comprobante_url'].forEach(k=>{if(!new RegExp('\\b'+k+'\\b').test(a[0]))a[0]+=','+k})}
          const out=v.apply(tg,a);return out&&(typeof out==='object'||typeof out==='function')&&typeof out.then==='function'?wrap(out):out};
        return v}});
      return wrap(q)};
    return true}
  if(!engancha()){let n=0;const t=setInterval(()=>{if(engancha()||++n>100)clearInterval(t)},100)}
})();
