/* Optional Vercel Web Analytics. Disabled until the owner approves and enables it.
   No tracking requests are made when disabled or in local/offline previews. */
(function(){
 const enabled=false;
 if(!enabled||location.protocol!=='https:'||!['littlearcade.online','www.littlearcade.online'].includes(location.hostname))return;
 window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};
 const script=document.createElement('script');script.defer=true;script.src='/_vercel/insights/script.js';document.head.append(script);
})();
