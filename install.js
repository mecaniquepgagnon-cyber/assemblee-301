(() => {
  const label=document.getElementById("offline");
  const help=document.getElementById("install-help");
  const dialog=document.getElementById("install-dialog");
  const status=document.getElementById("install-status");
  const button=document.getElementById("install-now");
  const standalone=window.matchMedia("(display-mode: standalone)").matches||navigator.standalone;
  let prompt=null, ready=false, initialized=false;
  function render(){
    label.textContent=ready?(navigator.onLine?"Hors ligne disponible":"Hors ligne"):"";
    help.textContent=standalone?"Vérifier le mode hors ligne":"Installer l’application";
    status.textContent=ready?"Les fichiers nécessaires sont prêts sur cet appareil.":initialized?"Recharge l’application avec Internet pour préparer le mode hors ligne.":"Préparation du mode hors ligne…";
    button.hidden=!prompt||standalone;
  }
  function check(){
    const worker=navigator.serviceWorker?.controller;
    if(!worker){render();return;}
    const channel=new MessageChannel();
    const timer=setTimeout(()=>{
      channel.port1.close();initialized=true;render();
    },2500);
    channel.port1.onmessage=({data})=>{
      clearTimeout(timer);channel.port1.close();
      ready=data?.ready===true&&data.version==="assemblee-301-v16b";initialized=true;render();
    };
    worker.postMessage("offline-status",[channel.port2]);
  }
  const ua=navigator.userAgent, ios=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1), android=/Android/.test(ua), mobile=ios||android;
  const steps={
    ios:["Ouvre ce site dans <strong>Safari</strong> (pas dans une autre application).","Touche le bouton <strong>Partager</strong> (le carré avec une flèche vers le haut), en bas de l’écran.","Fais défiler et choisis <strong>Sur l’écran d’accueil</strong>, puis <strong>Ajouter</strong>.","Ouvre Assemblée 301 depuis sa nouvelle icône une première fois avec Internet. Attends le message <strong>Hors ligne disponible</strong> en bas de l’écran."],
    android:["Dans <strong>Chrome</strong>, touche le bouton <strong>Installer</strong> ci-dessous s’il apparaît. Sinon, ouvre le menu <strong>⋮</strong> et choisis <strong>Ajouter à l’écran d’accueil</strong>, puis <strong>Installer</strong>.","Ouvre Assemblée 301 depuis sa nouvelle icône une première fois avec Internet.","Attends le message <strong>Hors ligne disponible</strong> en bas de l’écran."],
    pc:["Dans <strong>Chrome</strong> ou <strong>Edge</strong>, clique sur le bouton <strong>Installer</strong> ci-dessous s’il apparaît. Sinon, clique sur l’icône d’installation à droite de la barre d’adresse.","L’application s’ouvre dans sa propre fenêtre et se retrouve dans le menu Démarrer.","Attends le message <strong>Hors ligne disponible</strong> en bas de la fenêtre."]
  };
  const kind=ios?"ios":android?"android":"pc";
  document.getElementById("install-steps").innerHTML='<p class="meta">'+({ios:"iPhone ou iPad",android:"Android",pc:"Ordinateur"})[kind]+'</p><ol>'+steps[kind].map(t=>"<li>"+t+"</li>").join("")+"</ol>";
  window.addEventListener("beforeinstallprompt",event=>{event.preventDefault();prompt=event;render();});
  window.addEventListener("appinstalled",()=>{prompt=null;render();});
  window.addEventListener("online",check);
  window.addEventListener("offline",check);
  help.addEventListener("click",()=>{check();dialog.showModal();});
  button.addEventListener("click",async()=>{
    if(!prompt)return;
    const request=prompt;prompt=null;
    try{await request.prompt();}finally{render();}
  });
  if("serviceWorker" in navigator){
    navigator.serviceWorker.addEventListener("controllerchange",check);
    navigator.serviceWorker.register("./sw.js").then(check).catch(()=>{initialized=true;render();});
  }else{initialized=true;}
  render();
})();
