
(function(){
var LIB='lib/',geladen=null,datei=null;
function lade(src){return new Promise(function(ok,nein){var s=document.createElement('script');s.src=LIB+src;s.onload=ok;s.onerror=function(){nein(new Error('Laden fehlgeschlagen: '+src));};document.head.appendChild(s);});}
function libs(){if(!geladen){geladen=lade('html2canvas.min.js').then(function(){return lade('jspdf.umd.min.js');});geladen.catch(function(){geladen=null;});}return geladen;}
function $(id){return document.getElementById(id);}
function zustand(z){$('onWarte').hidden=z!=='warte';$('onFertig').hidden=z!=='fertig';$('onFehler').hidden=z!=='fehler';}
function auf(){var d=$('onDlg');if(d.showModal){if(!d.open)d.showModal();}else d.setAttribute('open','');}
function zu(){var d=$('onDlg');if(d.close)d.close();else d.removeAttribute('open');}
function laden(){if(!datei)return;var a=document.createElement('a');a.href=URL.createObjectURL(datei);a.download=datei.name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},4000);}
window.inOneNote=function(el,name){
 datei=null;zustand('warte');auf();
 var aktiv=document.activeElement;if(aktiv&&aktiv.blur)aktiv.blur();
 libs().then(function(){
  return window.html2canvas(el,{scale:2,backgroundColor:'#ffffff',useCORS:true,logging:false,
   ignoreElements:function(e){return e.classList&&(e.classList.contains('no-onenote')||e.classList.contains('on-dlg'));}});
 }).then(function(cv){
  var pdf=new window.jspdf.jsPDF({unit:'mm',format:'a4',orientation:'portrait'}),rand=8,bw=210-2*rand,sh=297-2*rand;
  var pxProMm=cv.width/bw,seitePx=Math.floor(sh*pxProMm),y=0,erste=true;
  while(y<cv.height){
   var h=Math.min(seitePx,cv.height-y),t=document.createElement('canvas');t.width=cv.width;t.height=h;
   var c=t.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,t.width,h);c.drawImage(cv,0,y,cv.width,h,0,0,cv.width,h);
   if(!erste)pdf.addPage();pdf.addImage(t.toDataURL('image/jpeg',0.9),'JPEG',rand,rand,bw,h/pxProMm);erste=false;y+=h;}
  var blob=pdf.output('blob');
  datei=new File([blob],(name||'Blatt').replace(/[^\wäöüÄÖÜß\- ]/g,'')+'.pdf',{type:'application/pdf'});
  var teilbar=!!(navigator.canShare&&navigator.canShare({files:[datei]}));
  $('onSenden').textContent=teilbar?'An OneNote senden':'PDF herunterladen';
  $('onSenden').dataset.modus=teilbar?'teilen':'laden';
  zustand('fertig');
 }).catch(function(e){console.error(e);zustand('fehler');});
};
document.addEventListener('DOMContentLoaded',function(){
 $('onSenden').addEventListener('click',function(){
  if(!datei)return;
  if(this.dataset.modus!=='teilen'){laden();return;}
  navigator.share({files:[datei],title:datei.name}).catch(function(e){if(e&&e.name==='AbortError')return;laden();});
 });
 $('onLaden').addEventListener('click',laden);
 $('onZu').addEventListener('click',zu);$('onZu2').addEventListener('click',zu);
});
})();
