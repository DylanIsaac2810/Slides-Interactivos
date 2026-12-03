/* Utilidades y geometría de zonas (compartidas por el editor y la exportación) */
function slug(s){
    return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase()
        .replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'') || 'recurso';
}
function dataURLtoBytes(u){
    var i=u.indexOf(','), bin=atob(u.slice(i+1)), a=new Uint8Array(bin.length);
    for(var k=0;k<bin.length;k++) a[k]=bin.charCodeAt(k);
    return a;
}
function mimeExt(m){
    return ({'image/png':'png','image/jpeg':'jpg','image/jpg':'jpg','image/webp':'webp','image/gif':'gif','image/svg+xml':'svg'})[m]||'png';
}
function round1(n){ return Math.round(n*10)/10; }
function round2(n){ return Math.round(n*100)/100; }

/* Polígono regular de n lados normalizado al cuadro (0-100 %). rot = giro en grados; con rot=0 un vértice apunta hacia arriba. */
function regularPts(n,rot){
    var a0=-90+rot, pts=[], i, a, x, y, mnx=1e9, mxx=-1e9, mny=1e9, mxy=-1e9;
    for(i=0;i<n;i++){
        a=(a0+360*i/n)*Math.PI/180; x=Math.cos(a); y=Math.sin(a);
        pts.push([x,y]);
        if(x<mnx)mnx=x; if(x>mxx)mxx=x; if(y<mny)mny=y; if(y>mxy)mxy=y;
    }
    return pts.map(function(q){return [(q[0]-mnx)/(mxx-mnx)*100,(q[1]-mny)/(mxy-mny)*100];});
}
/* Valor CSS clip-path de una zona (relativo a su propio cuadro, por eso es responsivo). Vacío = rectángulo. */
function defVs(){return {fill:'#2e6da4',op:.9,str:'#ffffff',sw:2,txt:'Botón',col:'#ffffff',fs:15,b:true,rad:14,sh:true};}
function visPts(p){
    var pts;
    if(p.shape==='custom'){var l=p.x-p.w/2,t=p.y-p.h/2,w=Math.max(p.w,0.01),h=Math.max(p.h,0.01);pts=p.pts.map(function(q){return [(q[0]-l)/w*100,(q[1]-t)/h*100];});}
    else pts=regularPts(p.n,p.rot);
    return pts.map(function(q){return round2(q[0])+','+round2(q[1]);}).join(' ');
}
function visFor(p){
    if(!p.vis)return null;
    var v=Object.assign(defVs(),p.vs||{}), k=p.shape==='rect'?'rect':(p.shape==='ellipse'?'ellipse':'poly');
    v.k=k; v.pts=(k==='poly')?visPts(p):'';
    return v;
}
function itvVisHTML(p){
    var v=p.vs; if(!v) return '';
    function rgba(c,a){var n=parseInt(String(c).slice(1),16);return 'rgba('+(n>>16&255)+','+(n>>8&255)+','+(n&255)+','+a+')';}
    var st='left:'+(p.x-p.w/2)+'%;top:'+(p.y-p.h/2)+'%;width:'+p.w+'%;height:'+p.h+'%', sh=v.sh?' itv-vsh':'', body;
    if(v.k==='poly') body='<svg class="itv-vs'+sh+'" viewBox="0 0 100 100" preserveAspectRatio="none"><polygon points="'+itvEsc(v.pts)+'" fill="'+itvEsc(v.fill)+'" fill-opacity="'+v.op+'" stroke="'+itvEsc(v.str)+'" stroke-width="'+v.sw+'" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>';
    else body='<span class="itv-vs'+sh+'" style="background:'+rgba(v.fill,v.op)+';border:'+v.sw+'px solid '+itvEsc(v.str)+';border-radius:'+(v.k==='ellipse'?'50%':v.rad+'cqw')+'"></span>';
    if(String(v.txt||'').trim()) body+='<span class="itv-vt" style="font-size:'+v.fs+'cqw;color:'+itvEsc(v.col)+';font-weight:'+(v.b?700:400)+'">'+itvEsc(v.txt).replace(/\n/g,'<br>')+'</span>';
    return '<span class="itv-vb" style="'+st+'">'+body+'</span>';
}
function clipFor(p){
    if(p.shape==='rect') return '';
    if(p.shape==='ellipse') return 'ellipse(50% 50% at 50% 50%)';
    var pts;
    if(p.shape==='custom'){
        var l=p.x-p.w/2, t=p.y-p.h/2, w=Math.max(p.w,0.01), h=Math.max(p.h,0.01);
        pts=p.pts.map(function(q){return [(q[0]-l)/w*100,(q[1]-t)/h*100];});
    } else pts=regularPts(p.n,p.rot);
    return 'polygon('+pts.map(function(q){return round2(q[0])+'% '+round2(q[1])+'%';}).join(',')+')';
}

/* ---------- Seguridad: límites, ids limpios y tipo real de archivo ---------- */
var LIM={img:25*1048576,pdf:60*1048576,json:250*1048576,pages:60,screens:150,hot:300,els:200,blocks:60,text:20000,name:200};
/* Los ids solo pueden tener letras, números, guion y guion bajo (se usan dentro de atributos HTML) */
function cleanId(v){return String(v==null?'':v).replace(/[^A-Za-z0-9_-]/g,'').slice(0,64);}
/* Tipo real según los primeros bytes (no se confía en la extensión ni en el tipo que declara el navegador) */
function sniffType(b){
    if(b.length>=8&&b[0]===0x89&&b[1]===0x50&&b[2]===0x4E&&b[3]===0x47)return 'png';
    if(b.length>=3&&b[0]===0xFF&&b[1]===0xD8&&b[2]===0xFF)return 'jpeg';
    if(b.length>=6&&b[0]===0x47&&b[1]===0x49&&b[2]===0x46&&b[3]===0x38)return 'gif';
    if(b.length>=12&&b[0]===0x52&&b[1]===0x49&&b[2]===0x46&&b[3]===0x46&&b[8]===0x57&&b[9]===0x45&&b[10]===0x42&&b[11]===0x50)return 'webp';
    if(b.length>=5&&b[0]===0x25&&b[1]===0x50&&b[2]===0x44&&b[3]===0x46&&b[4]===0x2D)return 'pdf';
    return '';
}
function sniffFile(file){return file.slice(0,16).arrayBuffer().then(function(a){return sniffType(new Uint8Array(a));});}
/* Imagen incrustada (data URL) válida: solo PNG/JPG/GIF/WebP, con firma correcta y tamaño razonable (SVG no) */
function okImageData(d){
    if(typeof d!=='string'||d.length>LIM.img*1.4)return false;
    var m=/^data:image\/(png|jpe?g|gif|webp);base64,/i.exec(d); if(!m)return false;
    try{
        var h=atob(d.slice(m[0].length,m[0].length+24)), u=new Uint8Array(h.length);
        for(var i=0;i<h.length;i++)u[i]=h.charCodeAt(i);
        var t=sniffType(u); return !!t&&t!=='pdf';
    }catch(e){return false;}
}
