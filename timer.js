// Minuteur des interventions. Pratique habituelle au 301 : 2 minutes par intervention.
(() => {
  const KEY="a301.timerDuration";
  const choices=[60,120,180,300];
  let duration=120, endAt=0, left=120, running=false, tick=null, lock=null, warned=false, ended=false, audio=null;
  try{const saved=Number(JSON.parse(localStorage.getItem(KEY)));if(choices.includes(saved))duration=saved;}catch{}
  left=duration;

  const header=document.querySelector(".bar>div");
  const openBtn=document.createElement("button");
  openBtn.type="button";openBtn.className="timer-open";openBtn.setAttribute("aria-haspopup","dialog");
  openBtn.setAttribute("aria-label","Minuteur des interventions");
  header.prepend(openBtn);

  const pill=document.createElement("button");
  pill.type="button";pill.className="timer-pill";pill.hidden=true;
  pill.setAttribute("aria-label","Ouvrir le minuteur");
  document.body.append(pill);

  const dialog=document.createElement("dialog");
  dialog.id="timer-dialog";dialog.setAttribute("aria-labelledby","timer-title");
  dialog.innerHTML='<h2 id="timer-title">Minuteur des interventions</h2>'+
    '<p class="meta">Pratique habituelle : 2 minutes par intervention. Cette limite n’est pas inscrite aux Statuts et règlements; la présidence l’annonce et l’applique à tous de la même façon.</p>'+
    '<div class="timer-face" id="timer-face" role="timer" aria-live="off">2:00</div>'+
    '<p class="timer-state" id="timer-state" role="status"></p>'+
    '<div class="timer-main"><button type="button" class="primary" id="timer-toggle">Démarrer</button>'+
    '<button type="button" class="secondary" id="timer-next">Prochain intervenant</button>'+
    '<button type="button" class="secondary" id="timer-reset">Remettre à zéro</button></div>'+
    '<div class="timer-lengths" role="group" aria-label="Durée">'+choices.map(s=>'<button type="button" data-len="'+s+'">'+(s/60)+' min</button>').join("")+'</div>'+
    '<form method="dialog"><button class="link">Fermer (le minuteur continue)</button></form>';
  document.body.append(dialog);
  const $t=id=>document.getElementById(id);

  const fmt=s=>{const a=Math.abs(s),m=Math.floor(a/60),r=String(a%60).padStart(2,"0");return (s<0?"+":"")+m+":"+r;};
  function beep(times){
    try{
      audio=audio||new (window.AudioContext||window.webkitAudioContext)();
      for(let i=0;i<times;i++){
        const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*0.35;
        o.frequency.value=880;o.connect(g);g.connect(audio.destination);
        g.gain.setValueAtTime(0.25,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.28);
        o.start(t);o.stop(t+0.3);
      }
    }catch{}
    try{navigator.vibrate?.(times>1?[300,150,300,150,300]:[150]);}catch{}
  }
  async function keepAwake(on){
    try{
      if(on&&!lock&&"wakeLock" in navigator)lock=await navigator.wakeLock.request("screen");
      if(!on&&lock){await lock.release();lock=null;}
    }catch{lock=null;}
  }
  function paint(){
    const s=running?Math.ceil((endAt-Date.now())/1000):left;
    const state=s<=0?"over":s<=30?"warn":"ok";
    if(running&&s<=30&&!warned){warned=true;beep(1);}
    if(running&&s<=0&&!ended){ended=true;beep(3);}
    const text=fmt(s);
    $t("timer-face").textContent=text;$t("timer-face").dataset.state=state;
    openBtn.textContent="⏱ "+text;openBtn.dataset.state=running||left!==duration?state:"idle";
    pill.textContent=(s<=0?"Temps écoulé ":"")+"⏱ "+text;pill.dataset.state=state;
    pill.hidden=!(running||left!==duration)||dialog.open;
    $t("timer-toggle").textContent=running?"Pause":left!==duration?"Reprendre":"Démarrer";
    $t("timer-state").textContent=s<=0?"Temps écoulé. Le dépassement s’affiche avec un +.":running?"En cours":left!==duration?"En pause":"Prêt";
    dialog.querySelectorAll("[data-len]").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.len)===duration)));
  }
  function start(){
    if(running)return;
    try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();audio.resume?.();}catch{}
    endAt=Date.now()+left*1000;running=true;warned=left<=30;ended=left<=0;
    tick=setInterval(paint,250);keepAwake(true);paint();
  }
  function pause(){
    if(!running)return;
    left=Math.ceil((endAt-Date.now())/1000);running=false;clearInterval(tick);keepAwake(false);paint();
  }
  function reset(){running=false;clearInterval(tick);left=duration;warned=false;ended=false;keepAwake(false);paint();}
  function open(){paint();if(!dialog.open)dialog.showModal();pill.hidden=true;}

  openBtn.addEventListener("click",open);
  pill.addEventListener("click",open);
  dialog.addEventListener("close",paint);
  $t("timer-toggle").addEventListener("click",()=>running?pause():start());
  $t("timer-reset").addEventListener("click",reset);
  $t("timer-next").addEventListener("click",()=>{reset();start();});
  dialog.addEventListener("click",e=>{
    const b=e.target.closest("[data-len]");if(!b)return;
    duration=Number(b.dataset.len);try{localStorage.setItem(KEY,JSON.stringify(duration));}catch{}
    reset();
  });
  document.addEventListener("click",e=>{if(e.target.closest("[data-timer]")){e.preventDefault();open();}});
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&running){keepAwake(true);paint();}});
  window.timerOpen=open;
  window.timerNext=()=>{reset();start();};
  paint();
})();
