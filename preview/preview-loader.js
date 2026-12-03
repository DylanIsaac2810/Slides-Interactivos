/* Recibe el HTML de la vista previa desde el editor (su ventana padre) y lo muestra aislado, con su propia CSP. */
(function(){
    var CSP="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; base-uri 'none'; form-action 'none'";
    window.addEventListener('message',function(e){
        if(e.source!==window.parent)return;
        var d=e.data;
        if(!d||d.type!=='itv-preview'||typeof d.html!=='string')return;
        var html=d.html.replace(/<head>/i,'<head><meta http-equiv="Content-Security-Policy" content="'+CSP+'">');
        document.open();document.write(html);document.close();
    });
})();
