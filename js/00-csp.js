/* Política de seguridad de contenido (CSP) de respaldo para el editor.
   La protección principal es la cabecera HTTP del servidor (ver .htaccess / servidor/*.conf);
   esto la refuerza cuando el hosting no permite configurar cabeceras.
   Solo se aplica en http(s): al abrir editor.html desde el disco (file://) no se activa. */
(function(){
    if(!/^https?:$/.test(location.protocol))return;
    var m=document.createElement('meta');
    m.httpEquiv='Content-Security-Policy';
    m.content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' data: blob:; worker-src 'self' blob:; frame-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'";
    document.head.insertBefore(m,document.head.firstChild);
})();
