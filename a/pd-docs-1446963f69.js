/* Pidemás · PDF real (sin imprimir): convierte el HTML de un documento (contrato, boleta, captura) en un archivo PDF y lo descarga. */
(function(){
  if(window.pdPdf)return;
  const W=595.28,H=841.89,M=50,AN=W-2*M;
  const cv=document.createElement('canvas'),cx=cv.getContext('2d');
  const ancho=(t,s,b)=>{cx.font=(b?'bold ':'')+s+'px Arial, Helvetica, Liberation Sans, sans-serif';return cx.measureText(t).width};
  const ESP={'€':128,'‚':130,'„':132,'…':133,'‘':145,'’':146,'“':147,'”':148,'•':149,'–':150,'—':151,'™':153};
  const hex=t=>{let o='';for(const ch of t){let c=ch.charCodeAt(0);if(ESP[ch])c=ESP[ch];else if(c>255||(c>=128&&c<160))c=63;o+=(c<16?'0':'')+c.toString(16)}return '<'+o+'>'};
  async function imgJpeg(src){
    let bmp;
    try{const r=await fetch(src);const b=await r.blob();bmp=await createImageBitmap(b)}
    catch(_){bmp=await new Promise((ok,no)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=no;i.src=src})}
    const w=bmp.width,h=bmp.height,k=Math.min(1,1600/Math.max(w,h));const c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);
    const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(bmp,0,0,c.width,c.height);
    const u=c.toDataURL('image/jpeg',.88),bin=atob(u.split(',')[1]),by=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)by[i]=bin.charCodeAt(i);
    return {by,w:c.width,h:c.height}}
  /* runs: [{t,b}] -> líneas */
  function partir(runs,size,max){
    const pal=[];runs.forEach(r=>{if(r.br){pal.push({br:1});return}String(r.t).replace(/\s+/g,' ').split(/(\s)/).forEach(w=>{if(w)pal.push({t:w,b:r.b})})});
    const L=[];let cur=[],w=0;
    const cierra=()=>{while(cur.length&&cur[cur.length-1].t===' ')cur.pop();L.push(cur);cur=[];w=0};
    for(const p of pal){if(p.br){cierra();continue}
      if(p.t===' '&&!cur.length)continue;
      const pw=ancho(p.t,size,p.b);
      if(w+pw>max&&cur.length&&p.t!==' '){cierra()}
      if(p.t===' '&&!cur.length)continue;
      if(pw>max){let s='';for(const ch of p.t){if(ancho(s+ch,size,p.b)>max){cur.push({t:s,b:p.b});cierra();s=''}s+=ch}cur.push({t:s,b:p.b});w=ancho(s,size,p.b);continue}
      cur.push(p);w+=pw}
    if(cur.length)cierra();return L}
  function runsDe(el,b){const o=[];el.childNodes.forEach(n=>{
    if(n.nodeType===3)o.push({t:n.nodeValue,b});
    else if(n.nodeType===1){const tg=n.tagName;if(tg==='BR')o.push({br:1});else if(tg==='IMG')return;else o.push(...runsDe(n,b||tg==='B'||tg==='STRONG'||/^H\d/.test(tg)))}});return o}
  async function bloques(root){
    const B=[];
    const walk=async el=>{for(const n of Array.from(el.childNodes)){
      if(n.nodeType===3){if(n.nodeValue.trim())B.push({k:'p',runs:[{t:n.nodeValue}]});continue}
      if(n.nodeType!==1)continue;const tg=n.tagName,cl=n.className||'';
      if(tg==='H1')B.push({k:'h1',runs:runsDe(n,1)});
      else if(/^H[2-4]$/.test(tg))B.push({k:'h2',runs:runsDe(n,1)});
      else if(tg==='P')B.push({k:/meta/.test(cl)?'meta':'p',runs:runsDe(n)});
      else if(tg==='OL'||tg==='UL'){let i=1;for(const li of n.children)B.push({k:'li',n:tg==='OL'?(i++)+'.':'•',runs:runsDe(li)})}
      else if(/firmas/.test(cl)){const cols=[];for(const fi of n.querySelectorAll('.fi')){const im=fi.querySelector('img');let img=null;if(im)try{img=await imgJpeg(im.getAttribute('src'))}catch(_){}
          const t=fi.cloneNode(true);const x=t.querySelector('.im');const pend=x&&!im?x.textContent.trim():'';if(x)x.remove();cols.push({img,pend,runs:runsDe(t)})}B.push({k:'firmas',cols})}
      else if(/\bev\b/.test(cl))B.push({k:'ev',runs:runsDe(n)});
      else if(tg==='IMG'){try{B.push({k:'img',img:await imgJpeg(n.getAttribute('src'))})}catch(_){}}
      else if(tg==='TABLE'){for(const tr of n.querySelectorAll('tr')){const cs=tr.children;if(cs.length===2){B.push({k:'kv',runs:runsDe(cs[0],cs[0].tagName==='TH'),v:cs[1].textContent.trim()});continue}B.push({k:'p',runs:[].concat(...Array.from(cs).map((td,i)=>[...(i?[{t:'  ·  '}]:[]),...runsDe(td,td.tagName==='TH')]))})}}
      else if(n.querySelector('img,p,h1,h2,ol,ul,table,div'))await walk(n);
      else if(n.textContent.trim())B.push({k:'p',runs:runsDe(n)})}};
    await walk(root);return B}
  window.pdPdf=async function(titulo,html){
    const doc=new DOMParser().parseFromString('<div id="r">'+html+'</div>','text/html');
    const B=await bloques(doc.getElementById('r'));
    const pages=[],imgs=[];let ops=[],y=H-M;
    const nueva=()=>{pages.push(ops);ops=[];y=H-M};
    const sitio=h=>{if(y-h<M+20)nueva()};
    const linea=(ln,size,x0,ali,gris,max)=>{const lw=ln.reduce((a,r)=>a+ancho(r.t,size,r.b),0);let x=ali==='c'?x0+(max-lw)/2:x0;
      ops.push(gris?'0.42 0.37 0.33 rg':'0.12 0.1 0.09 rg');
      /* toda la línea en un solo bloque de texto: el visor separa las palabras con el ancho real de su fuente (así no se juntan en ningún celular) */
      let t='BT '+x.toFixed(2)+' '+(y-size).toFixed(2)+' Td',fa='';for(const r of ln){const f=r.b?'F2':'F1';if(f!==fa){t+=' /'+f+' '+size+' Tf';fa=f}t+=' '+hex(r.t)+' Tj'}ops.push(t+' ET')};
    const texto=(runs,size,o)=>{o=o||{};const x0=M+(o.ind||0),max=AN-(o.ind||0),lh=size*1.42;const L=partir(runs,size,max*0.95);
      L.forEach((ln,i)=>{sitio(lh);if(i===0&&o.num){ops.push('0.12 0.1 0.09 rg');ops.push('BT /F1 '+size+' Tf '+(M+4).toFixed(2)+' '+(y-size).toFixed(2)+' Td '+hex(o.num)+' Tj ET')}linea(ln,size,x0,o.ali,o.gris,max);y-=lh});};
    const pon=(img,x,w,h)=>{let k=imgs.indexOf(img);if(k<0){imgs.push(img);k=imgs.length-1}ops.push('q '+w.toFixed(2)+' 0 0 '+h.toFixed(2)+' '+x.toFixed(2)+' '+(y-h).toFixed(2)+' cm /Im'+k+' Do Q')};
    for(const b of B){
      if(b.k==='h1'){y-=4;texto(b.runs,14,{ali:'c'});y-=8}
      else if(b.k==='h2'){sitio(40);y-=8;texto(b.runs,11.5);y-=3}
      else if(b.k==='meta'){texto(b.runs,9.5,{ali:'c',gris:1});y-=10}
      else if(b.k==='p'){texto(b.runs,10.5);y-=6}
      else if(b.k==='kv'){const vw=b.v?ancho(b.v,10.5,0)+8:0,L=partir(b.runs,10.5,AN-Math.max(vw,40)),lh=10.5*1.42;sitio(lh*L.length+4);const y0=y;
        L.forEach(ln=>{linea(ln,10.5,M,'',0,AN);y-=lh});if(b.v){ops.push('0.12 0.1 0.09 rg BT /F1 10.5 Tf '+(W-M-ancho(b.v,10.5,0)).toFixed(2)+' '+(y0-10.5).toFixed(2)+' Td '+hex(b.v)+' Tj ET')}
        y-=2;ops.push('0.95 0.9 0.86 RG 0.5 w '+M+' '+y.toFixed(2)+' m '+(W-M)+' '+y.toFixed(2)+' l S');y-=4}
      else if(b.k==='li'){texto(b.runs,10.5,{ind:20,num:b.n});y-=3}
      else if(b.k==='ev'){y-=6;sitio(30);ops.push('0.89 0.81 0.76 RG 0.6 w '+M+' '+y.toFixed(2)+' m '+(W-M)+' '+y.toFixed(2)+' l S');y-=6;texto(b.runs,8.5,{gris:1})}
      else if(b.k==='img'){const w=Math.min(AN,b.img.w),h=b.img.h*w/b.img.w,hh=Math.min(h,H-2*M-30),ww=w*hh/h;sitio(hh);pon(b.img,M+(AN-ww)/2,ww,hh);y-=hh+10}
      else if(b.k==='firmas'){y-=18;sitio(150);const cw=(AN-30)/2,y0=y;let yMin=y;
        b.cols.forEach((c,i)=>{y=y0;const x=b.cols.length===1?M+(AN-cw)/2:M+i*(cw+30);
          if(c.img){const h=Math.min(70,c.img.h*cw/c.img.w),w=c.img.w*h/c.img.h;pon(c.img,x+(cw-w)/2,w,h)}
          else if(c.pend){const s=c.pend;ops.push('0.7 0.33 0.04 rg BT /F2 9 Tf '+(x+(cw-ancho(s,9,1))/2).toFixed(2)+' '+(y-62).toFixed(2)+' Td '+hex(s)+' Tj ET')}
          y-=74;ops.push('0.12 0.1 0.09 RG 1 w '+x.toFixed(2)+' '+y.toFixed(2)+' m '+(x+cw).toFixed(2)+' '+y.toFixed(2)+' l S');y-=6;
          partir(c.runs,9,cw).forEach(ln=>{linea(ln,9,x,'c',0,cw);y-=12.5});yMin=Math.min(yMin,y)});y=yMin-6}
    }
    pages.push(ops);
    /* escribir PDF */
    const enc=new TextEncoder(),parts=[],off=[];let len=0;
    const put=x=>{const b=typeof x==='string'?enc.encode(x):x;parts.push(b);len+=b.length};
    const obj=(n,body)=>{off[n]=len;put(n+' 0 obj\n');if(Array.isArray(body))body.forEach(put);else put(body);put('\nendobj\n')};
    put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    const nP=pages.length,base=5,imgBase=base+nP*2;
    obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
    obj(3,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    obj(4,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    const xo=imgs.map((_,k)=>'/Im'+k+' '+(imgBase+k)+' 0 R').join(' ');
    const kids=[];
    pages.forEach((o,i)=>{const pn=base+i*2,cn=pn+1;kids.push(pn+' 0 R');
      const pie='0.55 0.5 0.46 rg BT /F1 8 Tf '+(W/2-ancho('Página '+(i+1)+' de '+nP,8)/2).toFixed(2)+' 28 Td '+hex('Página '+(i+1)+' de '+nP)+' Tj ET';
      const s=enc.encode(o.concat(pie).join('\n'));
      obj(pn,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+W+' '+H+'] /Resources << /Font << /F1 3 0 R /F2 4 0 R >>'+(xo?' /XObject << '+xo+' >>':'')+' >> /Contents '+cn+' 0 R >>');
      obj(cn,['<< /Length '+s.length+' >>\nstream\n',s,'\nendstream'])});
    obj(2,'<< /Type /Pages /Kids ['+kids.join(' ')+'] /Count '+nP+' >>');
    imgs.forEach((im,k)=>obj(imgBase+k,['<< /Type /XObject /Subtype /Image /Width '+im.w+' /Height '+im.h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+im.by.length+' >>\nstream\n',im.by,'\nendstream']));
    const tot=imgBase+imgs.length;const xr=len;
    let x='xref\n0 '+tot+'\n0000000000 65535 f \n';for(let n=1;n<tot;n++)x+=String(off[n]||0).padStart(10,'0')+' 00000 n \n';
    put(x+'trailer\n<< /Size '+tot+' /Root 1 0 R /Info << /Title '+hex(titulo||'Documento')+' /Producer (Pidemas) >> >>\nstartxref\n'+xr+'\n%%EOF');
    return new Blob(parts,{type:'application/pdf'})};
  window.pdDescargarPdf=async function(titulo,html,nombre){
    const blob=await window.pdPdf(titulo,html);
    const fn=(nombre||String(titulo||'documento').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w.-]+/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'').toLowerCase()||'documento')+'.pdf';
    const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download=fn;a.rel='noopener';a.style.display='none';document.body.appendChild(a);a.click();
    setTimeout(()=>{a.remove();URL.revokeObjectURL(u)},60000);return fn};
})();

/* Pidemás · documentos del motorizado (contratos y boletas).
   Lo usan el admin y la app del motorizado:
   - pdFirmar(): firma con el dedo y devuelve una imagen PNG.
   - pdVerDoc(): muestra un documento a pantalla completa, con «Descargar PDF».
   - pdContrato.html(datos): arma el texto del contrato con los datos del perfil del motorizado. */
(function(){
  if(window.pdContrato)return;
  const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const FONT="Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";

  /* ---------- Firma con el dedo ---------- */
  window.pdFirmar=function(o){o=o||{};return new Promise(res=>{
    const host=document.createElement('pd-firma');host.style.cssText='all:initial;position:fixed;inset:0;z-index:2147483647;display:block';
    const r=host.attachShadow({mode:'open'});
    r.innerHTML=`<style>*{box-sizing:border-box}.f{position:absolute;inset:0;background:rgba(31,26,23,.55);display:flex;align-items:flex-end;justify-content:center;font-family:${FONT}}
      .c{width:100%;max-width:520px;background:#FFF9F5;border-radius:24px 24px 0 0;padding:18px 16px calc(16px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:12px}
      b{font-size:19px;color:#1F1A17}p{margin:0;font-size:14px;color:#6B5E55;line-height:1.4}
      .z{position:relative;height:220px;border:2px dashed #E3CFC2;border-radius:18px;background:#fff;touch-action:none;overflow:hidden}
      canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
      .l{position:absolute;left:18px;right:18px;bottom:44px;border-top:1.5px solid #E3CFC2}.h{position:absolute;left:0;right:0;bottom:16px;text-align:center;font-size:12.5px;color:#9A8578;pointer-events:none}
      .r{display:grid;grid-template-columns:1fr 1fr;gap:10px}button{height:50px;border-radius:14px;font:800 16px ${FONT};cursor:pointer;-webkit-tap-highlight-color:transparent}
      .n{background:#fff;border:1.5px solid #E3CFC2;color:#1F1A17}.s{background:#C4410C;border:0;color:#fff}.s[disabled]{opacity:.45}.x{background:none;border:0;color:#9A330A;height:auto;font-size:14px;align-self:flex-start;padding:0}</style>
      <div class="f"><div class="c" role="dialog" aria-label="${E(o.titulo||'Firma')}"><b>${E(o.titulo||'Firma aquí')}</b><p>${E(o.texto||'Firma con el dedo dentro del recuadro, como en tu DNI.')}</p>
      <div class="z"><canvas></canvas><div class="l"></div><div class="h">Firma sobre la línea</div></div>
      <button type="button" class="x" data-a="borrar">Borrar y volver a firmar</button>
      <div class="r"><button type="button" class="n" data-a="no">Cancelar</button><button type="button" class="s" data-a="si" disabled>${E(o.boton||'Guardar firma')}</button></div></div></div>`;
    document.documentElement.appendChild(host);
    const cv=r.querySelector('canvas'),z=r.querySelector('.z'),si=r.querySelector('.s');let ctx,dib=false,trazos=0,ult=null;
    function tam(){const b=z.getBoundingClientRect(),d=Math.max(2,window.devicePixelRatio||1);cv.width=Math.round(b.width*d);cv.height=Math.round(b.height*d);ctx=cv.getContext('2d');ctx.scale(d,d);ctx.lineWidth=2.6;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#14213D'}
    requestAnimationFrame(tam);
    const pt=e=>{const b=cv.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top}};
    cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}dib=true;ult=pt(e);ctx.beginPath();ctx.arc(ult.x,ult.y,1.2,0,7);ctx.fillStyle='#14213D';ctx.fill()});
    cv.addEventListener('pointermove',e=>{if(!dib)return;e.preventDefault();const p=pt(e);ctx.beginPath();ctx.moveTo(ult.x,ult.y);ctx.lineTo(p.x,p.y);ctx.stroke();ult=p;trazos++;if(trazos>12)si.disabled=false});
    const fin=()=>{dib=false};cv.addEventListener('pointerup',fin);cv.addEventListener('pointercancel',fin);
    const cerrar=v=>{host.remove();res(v)};
    r.addEventListener('click',e=>{const a=e.target.closest('[data-a]');if(!a)return;const k=a.dataset.a;
      if(k==='borrar'){ctx.clearRect(0,0,cv.width,cv.height);trazos=0;si.disabled=true;return}
      if(k==='no'){cerrar(null);return}
      if(k==='si'&&!si.disabled){
        /* recorta los bordes vacíos para que la firma quede bien en el documento */
        const w=cv.width,h=cv.height,px=ctx.getImageData(0,0,w,h).data;let x0=w,y0=h,x1=0,y1=0;
        for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2)if(px[(y*w+x)*4+3]>10){if(x<x0)x0=x;if(y<y0)y0=y;if(x>x1)x1=x;if(y>y1)y1=y}
        const m=16;x0=Math.max(0,x0-m);y0=Math.max(0,y0-m);x1=Math.min(w,x1+m);y1=Math.min(h,y1+m);
        const o2=document.createElement('canvas');o2.width=Math.max(10,x1-x0);o2.height=Math.max(10,y1-y0);o2.getContext('2d').drawImage(cv,x0,y0,o2.width,o2.height,0,0,o2.width,o2.height);
        o2.toBlob(b=>cerrar(b),'image/png')}});
  })};

  /* ---------- Ver un documento a pantalla completa ---------- */
  const CSS_DOC=`.doc{font-family:${FONT};color:#1F1A17;font-size:14.5px;line-height:1.55;max-width:720px;margin:0 auto;padding:18px 18px 40px;background:#fff}
    .doc h1{font-size:19px;line-height:1.3;text-align:center;margin:4px 0 14px}.doc h2{font-size:15px;margin:18px 0 6px}
    .doc p{margin:0 0 10px}.doc ol{margin:0 0 10px;padding-left:22px}.doc li{margin:0 0 4px}
    .doc .meta{text-align:center;color:#6B5E55;font-size:13px;margin:-8px 0 16px}
    .doc .firmas{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:26px;page-break-inside:avoid}
    .doc .fi{text-align:center;font-size:12.5px;color:#4A3F38}.doc .fi .im{height:86px;display:flex;align-items:flex-end;justify-content:center;border-bottom:1.5px solid #1F1A17;margin-bottom:6px}
    .doc .fi img{max-height:82px;max-width:100%}.doc .fi .pend{color:#B45309;font-weight:700;font-size:12px;padding-bottom:6px}
    .doc .ev{margin-top:18px;font-size:11.5px;color:#6B5E55;border-top:1px solid #E3CFC2;padding-top:8px}
    @media print{.doc{padding:0;font-size:12.5px}}`;
  window.pdVerDoc=function(o){o=o||{};
    const host=document.createElement('pd-ver-doc');host.style.cssText='all:initial;position:fixed;inset:0;z-index:2147483646;display:block';
    const r=host.attachShadow({mode:'open'});
    r.innerHTML=`<style>*{box-sizing:border-box}.v{position:absolute;inset:0;display:flex;flex-direction:column;background:#F6F0EB;font-family:${FONT}}
      .h{flex:0 0 auto;display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top,0px) + 10px) 12px 10px;background:#FFF9F5;border-bottom:1px solid #F1E4DA}
      .x{width:44px;height:44px;border-radius:14px;border:1px solid #F1E4DA;background:#fff;display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer}
      .t{flex:1;min-width:0;font-weight:800;font-size:17px;color:#1F1A17;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .p{height:40px;padding:0 12px;border-radius:12px;border:0;background:#C4410C;color:#fff;font:800 14px ${FONT};cursor:pointer;display:flex;align-items:center;gap:6px}
      .c{flex:1 1 auto;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:12px}
      .pie{max-width:720px;margin:12px auto 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px));background:#FFF9F5;border:1px solid #F1E4DA;border-radius:16px}
      .pie:empty{display:none}${CSS_DOC}.doc{border-radius:16px;box-shadow:0 2px 10px rgba(31,26,23,.06)}</style>
      <div class="v"><div class="h"><button type="button" class="x" aria-label="Cerrar"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#1F1A17" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></button><span class="t">${E(o.titulo||'Documento')}</span>${o.html?'<button type="button" class="p">Descargar PDF</button>':''}</div>
      <div class="c"><div class="doc">${o.html||''}</div><div class="pie"></div></div></div>`;
    const cerrar=()=>{host.remove();if(o.alCerrar)try{o.alCerrar()}catch(_){}};
    r.querySelector('.x').onclick=cerrar;
    const p=r.querySelector('.p');if(p)p.onclick=async()=>{if(p.disabled)return;p.disabled=true;const t0=p.textContent;p.textContent='Preparando…';try{await window.pdDescargarPdf(o.titulo,o.html,o.archivo)}catch(e){try{console.warn('pdf',e)}catch(_){}window.pdImprimirDoc(o.titulo,o.html)}finally{p.disabled=false;p.textContent=t0}};
    if(o.pie){const pie=r.querySelector('.pie');pie.appendChild(o.pie)}
    document.documentElement.appendChild(host);
    return {cerrar,raiz:r};
  };
  window.pdImprimirDoc=function(titulo,html){
    const ifr=document.createElement('iframe');ifr.style.cssText='position:fixed;width:0;height:0;border:0;left:-9999px';document.body.appendChild(ifr);
    const d=ifr.contentDocument;d.open();d.write(`<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>${E(titulo||'Documento')}</title><style>@page{margin:16mm 14mm}body{margin:0}${CSS_DOC}</style></head><body><div class="doc">${html}</div></body></html>`);d.close();
    const ir=()=>{try{ifr.contentWindow.focus();ifr.contentWindow.print()}catch(e){}setTimeout(()=>ifr.remove(),60000)};
    const imgs=[...d.images];if(!imgs.length)setTimeout(ir,200);else{let n=0;const uno=()=>{if(++n>=imgs.length)setTimeout(ir,150)};imgs.forEach(i=>{if(i.complete)uno();else{i.onload=uno;i.onerror=uno}})}
  };

  /* ---------- Contrato ---------- */
  const SBM=1230, GAS_DIA=8, GAS_Q=12;
  const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  const fLarga=s=>{if(!s)return '';const [y,m,d]=String(s).slice(0,10).split('-').map(Number);return d+' de '+MES[m-1]+' de '+y};
  const soles=n=>'S/ '+Number(n||0).toLocaleString('es-PE',{minimumFractionDigits:2,maximumFractionDigits:2});
  const hm=t=>{if(!t)return '';const [H,M]=String(t).split(':').map(Number);const h12=((H+11)%12)+1;return h12+(M?':'+String(M).padStart(2,'0'):'')+(H<12?' a. m.':' p. m.')};
  const DIAS={lunes:'lunes',martes:'martes',miercoles:'miércoles',jueves:'jueves',viernes:'viernes',sabado:'sábado',domingo:'domingo'};
  function sumarMeses(s,n){const [y,m,d]=s.split('-').map(Number);const f=new Date(Date.UTC(y,m-1+n,d));f.setUTCDate(f.getUTCDate()-1);return f.toISOString().slice(0,10)}
  function datosDe(m,extra){extra=extra||{};
    let hi=m.horario_inicio,hf=m.horario_fin;
    if((!hi||!hf)&&m.horario_trabajo){const x=String(m.horario_trabajo).match(/(\d{1,2}:\d{2}).*?(\d{1,2}:\d{2})/);if(x){hi=x[1];hf=x[2]}}
    const dias=Array.isArray(m.dias_laborables)&&m.dias_laborables.length?m.dias_laborables.map(d=>DIAS[d]||d):[];
    const inicio=extra.inicio,fin=sumarMeses(inicio,3);
    return {nombre:String(m.nombre_completo||'').trim(),dni:String(m.documento||'').replace(/\D/g,''),telefono:String(m.telefono||'').replace(/\D/g,'').slice(-9),
      placa:String(m.placa||'').trim(),tipo:m.tipo_sueldo==='por_horas'?'por_horas':'completo',sueldo:SBM,gas_dia:GAS_DIA,gas_q:GAS_Q,
      hi:hi||'',hf:hf||'',dias,inicio,fin,renovacion:!!extra.renovacion,anterior:extra.anterior||null,
      empresa:'GRUPO PIDEMAS E.I.R.L.',ruc:'20614781468',rep:extra.rep||'Roberto Gil Facundo',rep_dni:extra.rep_dni||'43562653'};
  }
  function faltantes(m){const f=[];const n=String(m.nombre_completo||'').trim();
    if(n.split(/\s+/).length<2)f.push('nombre completo (nombres y apellidos)');
    if(String(m.documento||'').replace(/\D/g,'').length!==8)f.push('DNI');
    if(String(m.telefono||'').replace(/\D/g,'').length<9)f.push('celular');
    if(!String(m.placa||'').trim())f.push('placa de la moto');
    return f}
  function html(d){
    const mins=t=>{const x=String(t||'').match(/(\d{1,2}):(\d{2})/);return x?(+x[1])*60+(+x[2]):null};
    const a0=mins(d.hi),b0=mins(d.hf),hDia=a0!=null&&b0!=null&&b0>a0?Math.round((b0-a0)/60*100)/100:null;
    const nDias=(d.dias||[]).length;
    const parcial=d.tipo!=='por_horas'&&hDia&&hDia<8;
    const r2=n=>Math.round(n*100)/100;
    const mes=parcial?r2(d.sueldo*hDia/8):d.sueldo,dia=r2(mes/30),quin=r2(mes/2);
    const hTxt=h=>String(h).replace('.',',')+(h===1?' hora':' horas');
    if(parcial){
      const sueldoP=`una remuneración mensual de <b>${soles(mes)}</b>, que es la remuneración mínima vital de ${soles(d.sueldo)} en proporción a su jornada de ${hTxt(hDia)} diarias (${soles(d.sueldo)} × ${String(hDia).replace('.',',')} ÷ 8), equivalente a <b>${soles(dia)} por día</b>`;
      const jornadaP=`a tiempo parcial de <b>${hTxt(hDia)} diarias</b>${nDias?`, <b>${nDias} ${nDias===1?'día':'días'} a la semana</b> (${hTxt(r2(hDia*nDias))} semanales)`:''}`;
      return html0(d,sueldoP,jornadaP,quin);
    }
    return html0(d);
  }
  function html0(d,sueldoP,jornadaP,quin){
    const sueldo=sueldoP||(d.tipo==='por_horas'
      ?`una remuneración proporcional a las horas efectivamente trabajadas, sobre la base de <b>${soles(d.sueldo)}</b> mensuales por una jornada completa de 8 horas diarias (equivalente a ${soles(d.sueldo/30/8)} por hora)`
      :`una remuneración mensual de <b>${soles(d.sueldo)}</b>`);
    const jornada=jornadaP||(d.tipo==='por_horas'?'a tiempo parcial, según las horas que se programen en la app':'de hasta 8 horas diarias y 48 semanales');
    const horario=d.hi&&d.hf?`de <b>${E(hm(d.hi))}</b> a <b>${E(hm(d.hf))}</b>`:'en el horario que EL EMPLEADOR le comunica por la app';
    const dias=d.dias.length?`los días <b>${E(d.dias.join(', '))}</b>`:'los días que se programen en la app';
    return `<h1>CONTRATO DE TRABAJO SUJETO A MODALIDAD POR INICIO O INCREMENTO DE ACTIVIDAD</h1>
<p class="meta">Contrato N.° {{NUMERO}}${d.renovacion&&d.anterior?' · Renovación del contrato N.° '+E(d.anterior):''}</p>
<p>Conste por el presente documento el contrato de trabajo a plazo fijo que celebran, al amparo del Texto Único Ordenado del Decreto Legislativo N.° 728 (Decreto Supremo N.° 003-97-TR):</p>
<ol><li><b>EL EMPLEADOR:</b> ${E(d.empresa)}, con RUC N.° ${E(d.ruc)}, con domicilio en Piura, Perú, que opera la plataforma Pidemás Delivery, representada por su titular gerente <b>${E(d.rep)}</b>, identificado con DNI N.° ${E(d.rep_dni)}.</li>
<li><b>EL TRABAJADOR:</b> <b>${E(d.nombre)}</b>, identificado con DNI N.° <b>{{DNI}}</b>, con domicilio en <b>{{DOMICILIO}}</b>, celular ${E(d.telefono)}${d.placa?', conductor de la motocicleta de placa <b>'+E(d.placa)+'</b>':''}.</li></ol>
<h2>Primera. Causa objetiva</h2><p>EL EMPLEADOR es una empresa que inició sus operaciones recientemente e incrementa su servicio de delivery en Piura. Para atender esa nueva actividad y su crecimiento, contrata temporalmente a EL TRABAJADOR, conforme al artículo 57 del Decreto Supremo N.° 003-97-TR.</p>
<h2>Segunda. Puesto y funciones</h2><p>EL TRABAJADOR ocupa el puesto de <b>motorizado repartidor</b>. Sus funciones son recoger y entregar pedidos, hacer compras y llevar encomiendas, cobrar a los clientes y rendir el dinero cobrado, siguiendo los pasos de la app Pidemás Motorizado y las indicaciones de EL EMPLEADOR.</p>
<h2>Tercera. Plazo y renovación</h2><p>El contrato dura <b>3 meses</b>, del <b>${fLarga(d.inicio)}</b> al <b>${fLarga(d.fin)}</b>. Puede renovarse por periodos de 3 meses, sin superar el plazo máximo que la ley permite para esta modalidad. Cada renovación se firma por escrito en la app antes del vencimiento. Si no se renueva, el contrato termina en su fecha.</p>
<h2>Cuarta. Periodo de prueba</h2><p>${d.renovacion?'Al tratarse de una renovación, no se aplica un nuevo periodo de prueba.':'Las partes acuerdan un periodo de prueba de 3 meses, conforme al artículo 10 del Decreto Supremo N.° 003-97-TR. No aplica en las renovaciones.'}</p>
<h2>Quinta. Jornada y horario</h2><p>La jornada es ${jornada}, ${horario}, ${dias}. EL TRABAJADOR tiene derecho a un día de descanso semanal y a los feriados de ley. EL EMPLEADOR puede cambiar el horario dentro de los límites de ley, avisando con anticipación.</p>
<h2>Sexta. Remuneración</h2><p>EL TRABAJADOR percibe ${sueldo}, pagada en dos quincenas${quin?` de <b>${soles(quin)}</b> cada una`:''}, los días 15 y último de cada mes, en efectivo o por Yape. El detalle de cada quincena (días trabajados, descansos, faltas y descuentos) se ve en la Billetera de la app. El monto se ajusta si sube la remuneración mínima vital. EL EMPLEADOR entrega la boleta de pago de cada periodo en la app.</p>
<h2>Sétima. Asignación por combustible</h2><p>Como EL TRABAJADOR usa su propia moto para el trabajo, EL EMPLEADOR le entrega <b>${soles(d.gas_dia)} por cada día de servicio</b>, hasta <b>${d.gas_q} días por quincena</b>. Esta asignación es una condición de trabajo para cubrir el combustible y no forma parte de la remuneración.</p>
<h2>Octava. Régimen laboral y beneficios</h2><p>EL EMPLEADOR está inscrito en el REMYPE como <b>microempresa</b>, por lo que este contrato se rige por el régimen laboral especial de la microempresa. EL TRABAJADOR está en la planilla electrónica y tiene derecho a: la remuneración mínima vital como piso, en proporción a su jornada si es a tiempo parcial; <b>15 días calendario de vacaciones</b> por cada año completo de servicios; descanso semanal y feriados; pago de horas extras y de trabajo en feriados o días de descanso con las sobretasas de ley; seguro de salud (SIS semicontributivo o EsSalud); y Seguro Vida Ley. EL TRABAJADOR elige su sistema de pensiones (ONP o AFP).</p>
<h2>Novena. Obligaciones de EL TRABAJADOR</h2><ol><li>Cumplir su horario y avisar con anticipación si no puede asistir.</li><li>Cumplir el Reglamento de trabajo publicado en la app, que forma parte de este contrato.</li><li>Entregar cada pedido completo, cerrado y en buen estado.</li><li>Cobrar exactamente el monto indicado en la app y rendir el dinero al cierre de cada día.</li><li>Respetar las normas de tránsito y las normas de seguridad y salud en el trabajo.</li><li>Mantener vigentes su licencia de conducir para moto y el SOAT de su vehículo.</li></ol>
<h2>Décima. Obligaciones de EL EMPLEADOR</h2><p>Pagar la remuneración y la asignación por combustible a tiempo; registrar a EL TRABAJADOR en la planilla y contratar su Seguro Vida Ley; registrar este contrato ante la Autoridad Administrativa de Trabajo; entregar la mochila de reparto y la indumentaria de Pidemás, que EL TRABAJADOR cuida y devuelve al terminar el contrato; y dar acceso a la app.</p>
<h2>Décimo primera. Dinero a cargo</h2><p>El dinero que EL TRABAJADOR cobra pertenece a EL EMPLEADOR y a los negocios. Cualquier faltante se revisa entre ambas partes. Solo se descuenta de la remuneración si EL TRABAJADOR lo autoriza por escrito después de revisarlo.</p>
<h2>Décimo segunda. Confidencialidad y datos personales</h2><p>EL TRABAJADOR usa los datos de los clientes solo para entregar los pedidos, conforme a la Ley N.° 29733. No los guarda, copia ni comparte, ni durante ni después del contrato. Tampoco comparte su usuario, su contraseña ni los códigos de recojo y entrega.</p>
<h2>Décimo tercera. Terminación</h2><p>El contrato termina al vencer su plazo, por renuncia de EL TRABAJADOR con 30 días de aviso (EL EMPLEADOR puede exonerarlo), por mutuo acuerdo, o por las causas de despido que establece la ley.</p>
<h2>Décimo cuarta. Firma electrónica</h2><p>EL TRABAJADOR decide libremente firmar este contrato por medios electrónicos en la app Pidemás, conforme a la Ley N.° 27269 y al Decreto Legislativo N.° 1310. La app registra la fecha, la hora, el usuario, el DNI y la firma de cada parte. EL TRABAJADOR recibe una copia en PDF del contrato firmado.</p>
<h2>Décimo quinta. Domicilio y jurisdicción</h2><p>Las comunicaciones se hacen por la app, por WhatsApp o al correo soporte@pidemas.pe. Para cualquier controversia, las partes se someten a los jueces de trabajo de Piura.</p>
<p>Firmado en Piura, en dos ejemplares electrónicos de igual valor.</p>`;
  }
  /* Arma el documento final: texto + datos que se completan al firmar + firmas */
  function completo(c,urls){urls=urls||{};const d=c.datos||{};
    let t=String(c.texto||html(c.datos||{})).replace('{{NUMERO}}',E(String(c.numero||'').padStart(4,'0')))
      .replace('{{DNI}}',E(c.firma_dni||d.dni||'________'))
      .replace('{{DOMICILIO}}',E(c.firma_domicilio||'(se completa al firmar)'));
    const fh=s=>s?new Date(s).toLocaleString('es-PE',{timeZone:'America/Lima',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):'';
    t+=`<div class="firmas"><div class="fi"><div class="im">${urls.empresa?`<img src="${E(urls.empresa)}" alt="Firma del empleador">`:'<span class="pend">Falta firma</span>'}</div><b>EL EMPLEADOR</b><br>${E(d.empresa||'GRUPO PIDEMAS E.I.R.L.')}<br>${E(c.firma_empresa_nombre||d.rep||'')}${c.firmado_empresa_en?'<br>'+E(fh(c.firmado_empresa_en)):''}</div>
      <div class="fi"><div class="im">${urls.trabajador?`<img src="${E(urls.trabajador)}" alt="Firma del trabajador">`:'<span class="pend">Pendiente de firma</span>'}</div><b>EL TRABAJADOR</b><br>${E(d.nombre||'')}<br>DNI ${E(c.firma_dni||d.dni||'')}${c.firmado_en?'<br>'+E(fh(c.firmado_en)):''}</div></div>`;
    if(c.firmado_en)t+=`<div class="ev">Firmado electrónicamente en la app Pidemás Motorizado (${E(fh(c.firmado_en))}) · DNI declarado: ${E(c.firma_dni||'')} · Registro: ${E(c.id||'')}</div>`;
    return t}
  window.pdContrato={datosDe,faltantes,html,completo,sumarMeses,fLarga,SBM};
})();
