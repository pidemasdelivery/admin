/* Notas de pedidos legibles: junta los «CAMBIO DE PAGO» repetidos en una sola línea y pasa a minúsculas los textos del sistema en MAYÚSCULAS. */
(function(){
  if(window.pdNotas)return;
  const caps=z=>{const k=z.indexOf('('),A=k>0?z.slice(0,k):z,B=k>0?z.slice(k):'';const L=A.replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ]/g,'');if(L.length<8)return z;const up=L.replace(/[^A-ZÁÉÍÓÚÑ]/g,'').length;if(up/L.length<0.8)return z;
    const t=A.toLowerCase().replace(/\bpidemás\b|\bpidemas\b/g,'Pidemás').replace(/\byape\b/g,'Yape').replace(/\bdni\b/g,'DNI').replace(/\bruc\b/g,'RUC').replace(/#([a-f0-9]{6,8})\b/g,(m,c)=>'#'+c.toUpperCase());
    return t.charAt(0).toUpperCase()+t.slice(1)+B};
  const cap=s=>s.charAt(0).toUpperCase()+s.slice(1).toLowerCase();
  window.pdNotas=function(lista){
    const L=(Array.isArray(lista)?lista:String(lista||'').split(/\s*[|·]\s*/)).map(x=>String(x||'').trim()).filter(Boolean);
    const cb=[],rest=[];
    L.forEach(z=>{const m=z.match(/^CAMBIO DE PAGO:\s*([^→]+?)\s*→\s*([^(]+?)\s*\((?:lo informó el motorizado )?a las ([^)]+)\)/i);if(m)cb.push({a:cap(m[1].trim()),b:cap(m[2].trim()),h:m[3].trim()});else if(/^CAMBIO DE PAGO:/i.test(z))cb.push({a:'',b:'',h:'',raw:z});else rest.push(z)});
    const out=rest.map(caps);
    const ok=cb.filter(x=>!x.raw);
    if(ok.length){const ini=ok[0].a,fin=ok[ok.length-1].b,hh=ok[0].h===ok[ok.length-1].h?ok[0].h:ok[0].h+' – '+ok[ok.length-1].h;
      out.push(ini===fin?'El motorizado cambió la forma de pago '+ok.length+' veces ('+hh+') y quedó igual: '+fin:ok.length===1?'Cambio de pago: '+ini+' → '+fin+' (lo informó el motorizado a las '+hh+')':'Cambio de pago: '+ini+' → '+fin+' (el motorizado lo cambió '+ok.length+' veces, '+hh+')')}
    else if(cb.length)out.push(caps(cb[cb.length-1].raw));
    return out.filter((x,i,a)=>a.indexOf(x)===i)};
})();
