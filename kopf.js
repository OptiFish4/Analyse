/* Gemeinsamer Kopf und Fuss der Konto-Seiten. Aufruf: OPTI.seite("konto"|"spieler"|...) */
(function(){
  const LOGO='<svg role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0a2540"/><path d="M0 47c8-5 14-5 22 0s14 5 21 0 14-5 21 0v17H0z" fill="#12395e"/><path d="M10 34c7-10 20-12 31-3 2 1.600 3.600 3 5 4.200l8-7v20l-8-7c-1.400 1.200-3 2.600-5 4.200-11 9-24 7-31-3z" fill="#fff"/><circle cx="18" cy="32" r="2.600" fill="#ff5a1f"/><path d="M27 24v-4M33 24v-8M39 24v-12M45 24v-16" stroke="#2ec4b6" stroke-width="3.200" stroke-linecap="round"/></svg>';
  const WELLEN='<svg class="wellen" viewBox="0 0 1200 34" preserveAspectRatio="none" aria-hidden="true"><path d="M0 20c100-18 200-18 300 0s200 18 300 0 200-18 300 0 200 18 300 0v14H0z" fill="#12395e"/><path d="M0 28c100-12 200-12 300 0s200 12 300 0 200-12 300 0 200 12 300 0v6H0z" fill="#1b6ca8" opacity=".55"/></svg>';
  window.OPTI={seite:function(aktiv){
    const a=(k,h,t)=>'<a href="'+h+'"'+(aktiv===k?' class="an"':'')+'>'+t+'</a>';
    document.getElementById("kopf").innerHTML='<header class="kopf">'+WELLEN+'<div class="kopfinnen"><a class="logo" href="./" aria-label="OptiFish4">'+LOGO+'<div><div class="wort">Opti<b>Fish</b><i>4</i></div><div class="claim">Fangauswertung</div></div></a><nav class="hauptnav" id="hauptnav">'+a("meine","./","Meine Fänge")+a("spieler","spieler.html","Alle Spieler")+a("konto","konto.html","Konto")+'</nav></div></header>';
    var L="de";try{L=localStorage.getItem("optifish4_lang")||"de"}catch(e){}
    const FT=L==="de"?{fan:'inoffizielles Fan-Projekt, nicht von FishSoft oder den Entwicklern des Spiels betrieben, unterstützt oder genehmigt. „Russian Fishing 4“ ist ein Werk und eine Marke der jeweiligen Rechteinhaber.',imp:"Impressum",ds:"Datenschutz",k:"Kontakt"}:{fan:'unofficial fan project, not operated, endorsed or approved by FishSoft or the developers of the game. “Russian Fishing 4” is a work and trademark of its respective owners.',imp:"Legal notice",ds:"Privacy",k:"Contact"};
    document.getElementById("fuss").innerHTML='<footer class="fuss"><span><b>OptiFish4</b> · '+FT.fan+'</span><a href="impressum.html">'+FT.imp+'</a><a href="datenschutz.html">'+FT.ds+'</a><a href="mailto:admin@optifish4.com">'+FT.k+'</a></footer>';
    if(window.KONTO){KONTO.sitzung().then(function(s){const n=document.getElementById("hauptnav");if(s&&n){const k=n.querySelector('a[href="konto.html"]');if(k)k.textContent="Konto ✓"}}).catch(function(){})}
  }};
})();
