/* ===== Pidemás · Fotos livianas =====
   Toda foto nueva que se sube a «restaurantes» (productos, logos, portadas) se achica antes de subirla:
   máx. 1200 px (logos 600 px), en WebP. Se ve igual en el celular y pesa ~10 veces menos.
   No toca fotos ya guardadas. No toca QR de Yape, archivos de configuración ni fotos de compras. */
(function(){
  if(window.__pdFotosLivianas)return;window.__pdFotosLivianas=1;
  const MIN=120*1024;
  function saltar(path,file){
    const p=String(path||'').toLowerCase();
    if(/^config\/|yape|qr|^compras\//.test(p))return true;
    const t=String(file&&file.type||'');
    return !(file instanceof Blob)||!/^image\/(jpeg|png|webp)$/.test(t)||file.size<MIN;
  }
  function achicar(file,max){return new Promise(res=>{
    try{const u=URL.createObjectURL(file),im=new Image();
      im.onload=()=>{try{URL.revokeObjectURL(u);const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');
        c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);
        c.toBlob(b=>{if(b&&b.type==='image/webp'&&b.size<file.size)res(b);else res(null)},'image/webp',0.82)}catch(_){res(null)}};
      im.onerror=()=>{try{URL.revokeObjectURL(u)}catch(_){}res(null)};im.src=u}catch(_){res(null)}})}
  function parchar(cli){
    try{const api=cli&&cli.storage&&cli.storage.from('restaurantes');if(!api)return false;
      const P=Object.getPrototypeOf(api);if(!P||P.__pdLiv)return true;const orig=P.upload;if(typeof orig!=='function')return false;
      P.upload=async function(path,file,opts){
        try{if(this.bucketId==='restaurantes'&&!saltar(path,file)){
          const b=await achicar(file,/logo/i.test(String(path))?600:1200);
          if(b){file=b;opts=Object.assign({},opts||{},{contentType:'image/webp'});if(!opts.cacheControl||opts.cacheControl==='3600')opts.cacheControl='86400'}}}catch(_){}
        return orig.call(this,path,file,opts)};
      P.__pdLiv=1;return true}catch(_){return false}}
  let n=0;const t=setInterval(()=>{n++;let c=null;try{c=typeof db!=='undefined'?db:null}catch(_){}c=c||window.db||window.sb||window.supabaseClient;
    if((c&&parchar(c))||n>120)clearInterval(t)},500);
})();
