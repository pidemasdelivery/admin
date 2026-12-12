/* ===== Pidemás · Pago del delivery (detalle para el panel Admin y el de Motorizado) =====
   Explica con claridad cuánto es el delivery, quién lo paga, cómo, quién lo cobra y si ya se cobró.
   Solo lee los datos del pedido: no guarda nada.
   Uso:  pdPagoDelivery(pedido,'admin'|'moto')  →  HTML para la vista por pasos
         pdPagoDeliveryInfo(pedido,'admin'|'moto') → los mismos datos como objeto */
(function(){
  if(window.pdPagoDelivery)return;
  const low=v=>String(v==null?'':v).toLowerCase().trim();
  const num=v=>{const n=Number(v);return isFinite(n)?n:0};
  const redondea=n=>Math.round(n*100)/100;

  /* La tarifa calculada queda guardada en las observaciones, después de la marca __PIDEMAS_DELIVERY__ */
  function tarifa(o){
    const t=String(o&&o.observaciones||''),i=t.indexOf('__PIDEMAS_DELIVERY__');if(i<0)return null;
    const a=t.indexOf('{',i);if(a<0)return null;
    let d=0,b=-1;
    for(let k=a;k<t.length;k++){const c=t[k];if(c==='{')d++;else if(c==='}'){d--;if(!d){b=k;break}}}
    if(b<0)return null;
    try{return JSON.parse(t.slice(a,b+1))}catch(e){return null}
  }

  function info(o,rol){
    const moto=rol==='moto';
    const U=window.PdPasos&&PdPasos.util,M=U&&U.money?U.money:(n=>'S/ '+num(n).toFixed(2));
    const hora=U&&U.hora?U.hora:(()=>'');
    const pa=low(o.pago_acordado),met=low(o.metodo_pago);
    const mon=num(o.costo_delivery),tot=num(o.total);
    const metTxt=met==='yape'?'Yape':met==='plim'?'Plin':'Efectivo';
    const avisoNeg=/DELIVERY PAGADO POR EL NEGOCIO/i.test(String(o.observaciones||''));
    const cobrado=o.pago_confirmado===true;
    let r;

    const efMoto=pa==='pagado'&&low(o.delivery_pago_negocio)==='efectivo_moto';
    if(efMoto){
      const rec=o.delivery_efectivo_recibido_en;
      r={tipo:'efectivo_moto',quien:'El negocio',forma:'Efectivo al motorizado al recoger',cobra:moto?'Tú (motorizado)':'Motorizado'};
      if(rec)r.estado={t:'El motorizado cobró '+M(mon)+' en efectivo al negocio · '+hora(rec),k:'ok'};
      else r.estado={t:moto?'Cobra '+M(mon)+' en efectivo al negocio cuando recojas el pedido.':'Pendiente: el motorizado cobra '+M(mon)+' en efectivo al negocio al recoger el pedido.',k:rec?'ok':''};
      r.accion=moto?(rec?'Ya registraste este cobro en tu caja.':'Cobra '+M(mon)+' en efectivo al negocio al recoger. Es solo el delivery: al cliente no le cobras nada, ya pagó todo.')
        :'El motorizado cobra '+M(mon)+' en efectivo al negocio al recoger y lo registra en su caja. El cliente ya pagó todo.';
      r.cobrable=moto&&!rec;
    }else if(pa==='pagado'||pa==='yape_negocio'){
      const yn=pa==='yape_negocio';
      r={tipo:pa,quien:'El negocio',forma:'Le paga a Pidemás',cobra:'Pidemás (al negocio)'};
      if(moto)r.estado={t:'El delivery no lo cobras tú.',k:'ok'};
      else if(o.delivery_negocio_cobrado_en)r.estado={t:'Delivery cobrado al negocio · '+hora(o.delivery_negocio_cobrado_en),k:'ok'};
      else if(o.delivery_captura_en)r.estado={t:'El negocio avisó que ya yapeó · '+hora(o.delivery_captura_en)+'. Confirma que te llegó el Yape antes de marcarlo cobrado.',k:''};
      else if(avisoNeg)r.estado={t:'El negocio envió una captura de pago por WhatsApp. Confirma que te llegó el Yape antes de marcarlo cobrado.',k:''};
      else r.estado={t:'Pendiente: el negocio aún debe '+M(mon)+' a Pidemás.',k:'mal'};
      if(yn)r.accion=moto?'Cobras '+M(tot)+' al cliente con el Yape del negocio. El delivery ('+M(mon)+') se lo cobra Pidemás al negocio, no tú.'
        :'El motorizado cobra '+M(tot)+' con el Yape del negocio. Tú cobras '+M(mon)+' de delivery al negocio.';
      else r.accion=moto?'No cobras nada al cliente: ya pagó todo. El delivery ('+M(mon)+') lo cobra Pidemás al negocio.'
        :'El motorizado no cobra nada: el cliente ya pagó todo. Tú cobras '+M(mon)+' de delivery al negocio.';
    }else{
      const sd=pa==='solo_delivery';
      r={tipo:sd?'solo_delivery':'cliente',quien:'El cliente',forma:metTxt+' al motorizado',cobra:'Motorizado'};
      if(cobrado){
        const rec=num(o.monto_recibido);
        r.estado={t:'Pago confirmado'+(met!=='yape'&&met!=='plim'&&rec>0?' · recibido '+M(rec):'')+' · '+metTxt,k:'ok'};
      }else r.estado={t:'Por cobrar al cliente al entregar',k:''};
      if(sd)r.accion=moto?'Cobras '+M(mon)+' al cliente solo por el delivery ('+metTxt+'). Los productos ya los pagó al negocio.'
        :'El motorizado cobra '+M(mon)+' al cliente solo por el delivery ('+metTxt+'). Los productos ya los pagó al negocio.';
      else r.accion=moto?'Cobras '+M(tot)+' al cliente ('+metTxt+'). Incluye el delivery de '+M(mon)+'.'
        :'El motorizado cobra '+M(tot)+' al cliente ('+metTxt+'), con el delivery de '+M(mon)+' incluido.';
    }
    r.monto=mon;
    r.captura=!!(o.delivery_captura_url&&!moto&&!efMoto);
    return r;
  }

  /* modo 'estado': solo el estado y los botones (para pasos donde el detalle ya se mostró antes) */
  function html(o,rol,modo){
    try{
      if(!o||!window.PdPasos||!PdPasos.util)return '';
      if(/^(cancelado|rechazado)$/.test(low(o.estado)))return '';
      const U=PdPasos.util,E=U.E,M=U.money;
      const d=info(o,rol);
      const li=(a,b)=>'<div class="li"><span>'+E(a)+'</span><b>'+E(b)+'</b></div>';
      const botones=(d.tipo==='efectivo_moto'&&rol!=='moto'&&!o.delivery_efectivo_recibido_en&&o.motorizado_id&&/^(en_camino|en_entrega|entregado)$/.test(low(o.estado))?'<button type="button" class="b" data-act="motoCobro">'+E((String(o.motorizado_nombre||'').split(' ')[0]||'El motorizado')+' ya lo cobró')+'</button>':'')+(d.captura?'<button type="button" class="b" data-act="vercap">Ver captura del negocio</button>':'')+
        (d.cobrable?'<button type="button" class="b o" data-act="cobdel">Ya cobré '+E(M(d.monto))+' al negocio</button>':'');
      if(modo==='estado')return U.st(E(d.estado.t),d.estado.k)+botones;
      let h='',tar='';
      /* Cómo se calculó la tarifa (si el pedido la guardó) */
      const m=tarifa(o);
      if(m){
        const filas=String(m.detalle||'').split(';').map(x=>x.trim()).filter(Boolean).map(x=>{
          const j=x.lastIndexOf('=');return j>0?[x.slice(0,j).trim(),num(x.slice(j+1))]:[x,null]});
        const suma=redondea(filas.reduce((s,f)=>s+(f[1]||0),0));
        const orig=num(m.delivery_original)||num(m.costo)||d.monto;
        const desc=num(m.descuento_delivery);
        const rows=[];
        filas.forEach(f=>rows.push(li(f[0],f[1]==null?'':M(f[1]))));
        const red=redondea(orig-suma);
        if(filas.length&&Math.abs(red)>0.004)rows.push(li('Redondeo',(red>0?'+ ':'− ')+M(Math.abs(red))));
        if(desc>0)rows.push(li('Descuento'+(m.codigo_descuento?' ('+m.codigo_descuento+')':''),'− '+M(desc)));
        if(num(m.km)>0)rows.push(li('Distancia'+(m.aproximado?' (aprox.)':''),num(m.km).toFixed(2)+' km'));
        if(m.zona)rows.push(li('Zona',m.zona));
        if(m.programado_txt)rows.push(li('Programado',m.programado_txt));
        if(rows.length)tar='<div class="sum"><div class="lbl">Cómo se calculó</div>'+rows.join('')+
          '<div class="li t"><span>Delivery</span><b>'+E(M(d.monto))+'</b></div></div>';
      }
      /* el monto del delivery se muestra una sola vez: en la tarifa si existe, si no en la tabla de pago */
      h='<div class="sum"><div class="lbl">Pago del delivery</div>'+((tar||rol!=='moto')?'':li('Delivery',M(d.monto)))+
        li('Lo paga',d.quien)+li('Forma',d.forma)+li('Lo cobra',d.cobra)+'</div>'+
        U.st(E(d.estado.t),d.estado.k)+U.note(E(d.accion))+botones+tar;
      return h;
    }catch(e){return ''}
  }

  window.pdPagoDelivery=html;
  window.pdPagoDeliveryInfo=info;
})();
