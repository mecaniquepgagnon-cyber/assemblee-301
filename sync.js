// Partage en direct entre appareils (Supabase). Aucune donnée ni adresse de serveur dans le code :
// l'adresse du projet et la clé publique sont saisies dans l'application et restent sur l'appareil.
// Chaque personne a son propre courriel et mot de passe. Sans connexion, l'application fonctionne comme avant.
(function(){
"use strict";
const T="etat";
const EXCL=new Set(["a301.instance","a301.phase","a301.paneHidden","a301.guideRole","a301.histories","a301.timerDuration","a301.localRule"]);
const syncable=k=>typeof k==="string"&&k.startsWith("a301.")&&!EXCL.has(k);
const S=Storage.prototype,oGet=S.getItem,oSet=S.setItem,oRem=S.removeItem;
const LS=window.localStorage;
const rd=(k,d)=>{try{return JSON.parse(oGet.call(LS,k))??d;}catch{return d;}};
const wr=(k,v)=>{try{oSet.call(LS,k,JSON.stringify(v));}catch{}};
const meta=()=>rd("a301sync.ts",{}),pend=()=>rd("a301sync.pending",{});
let DEV=oGet.call(LS,"a301sync.device");
if(!DEV){DEV=(crypto.randomUUID?crypto.randomUUID():String(Math.random()).slice(2));try{oSet.call(LS,"a301sync.device",DEV);}catch{}}
let applying=false,paused=false;
// Horodatage unique : microsecondes simulées + hasard, pour éviter deux écritures au même instant.
const stamp=()=>Date.now()*1000+Math.floor(Math.random()*1000);

function touched(k){
  if(applying||paused||!syncable(k))return;
  const m=meta(),p=pend();
  m[k]=Math.max(stamp(),(m[k]||0)+1);p[k]=1;
  wr("a301sync.ts",m);wr("a301sync.pending",p);
  scheduleFlush();
}
const isJournal=k=>/^a301\.journal\./.test(k);
const isTomb=k=>/^a301\.journalSuppr\./.test(k);
const tombOf=k=>k.replace("a301.journal.","a301.journalSuppr.");
const idsOf=str=>{try{const a=JSON.parse(str);return Array.isArray(a)?a.map(x=>x&&x.id).filter(Boolean):[];}catch{return [];}};
// Mémorise les entrées supprimées du journal, pour qu'une fusion ne les fasse pas réapparaître.
function trackDeletes(k,before,after){
  if(applying||paused||!isJournal(k))return;
  const gone=new Set(idsOf(before)),now=idsOf(after);now.forEach(id=>gone.delete(id));
  const tk=tombOf(k);let t=idsOf2(oGet.call(LS,tk));const back=now.filter(id=>t.includes(id));
  if(!gone.size&&!back.length)return;
  t=t.filter(id=>!back.includes(id));gone.forEach(id=>{if(!t.includes(id))t.push(id);});
  if(t.length>3000)t=t.slice(-3000);
  LS.setItem(tk,JSON.stringify(t));
}
const idsOf2=str=>{try{const a=JSON.parse(str);return Array.isArray(a)?a.filter(x=>typeof x==="string"):[];}catch{return [];}};
S.setItem=function(k,v){
  if(this!==LS)return oSet.call(this,k,v);
  const before=oGet.call(this,k);
  oSet.call(this,k,v);
  if(before!==String(v)){trackDeletes(k,before,String(v));touched(k);}
};
S.removeItem=function(k){
  if(this!==LS)return oRem.call(this,k);
  const before=oGet.call(this,k);
  oRem.call(this,k);
  if(before!==null){trackDeletes(k,before,"[]");touched(k);}
};

/* ---------- Connexion ---------- */
let sb=null,ch=null,user=null,state="off",others=[],flushTimer=0,retryTimer=0,flushing=false,lastError="";
const cfg=()=>rd("a301sync.config",null);
function client(){
  const c=cfg();
  if(!c||!window.supabase)return null;
  if(sb&&sb.__u===c.u&&sb.__k===c.k)return sb;
  sb=window.supabase.createClient(c.u,c.k,{auth:{storageKey:"a301sync.auth",persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
  sb.__u=c.u;sb.__k=c.k;
  sb.auth.onAuthStateChange((ev,session)=>{
    const nu=session?.user||null;
    if(nu&&(!user||user.id!==nu.id)){user=nu;start();}
    else if(!nu&&user){user=null;stop();}
  });
  return sb;
}
async function boot(){
  const c=client();if(!c){setState("off");return;}
  try{const {data}=await c.auth.getSession();if(data?.session?.user&&!user){user=data.session.user;start();}else if(!user)setState("login");}
  catch{setState("login");}
}
async function start(){
  setState("connecting");
  try{await pull();}catch(e){lastError=msg(e);setState("offline");retryLater();}
  subscribe();
}
function stop(){
  if(ch){try{sb.removeChannel(ch);}catch{}ch=null;}
  others=[];setState(cfg()?"login":"off");
}
function subscribe(){
  if(!sb||!user)return;
  if(ch){try{sb.removeChannel(ch);}catch{}}
  ch=sb.channel("a301-etat",{config:{presence:{key:DEV}}});
  ch.on("postgres_changes",{event:"*",schema:"public",table:T},p=>onRemote(p.new||{}))
    .on("presence",{event:"sync"},()=>{
      const st=ch.presenceState(),before=others.join("|");others=[];
      for(const [k,arr] of Object.entries(st))if(k!==DEV)for(const x of arr)others.push(x.email||"appareil");
      if(others.join("|")===before)return;
      paintPill();if(routeIs("partage"))repaintPage();
    })
    .subscribe(async status=>{
      if(status==="SUBSCRIBED"){
        try{await ch.track({email:user?.email||"",depuis:new Date().toISOString()});}catch{}
        if(state!=="live"){try{await pull();}catch{}}
        setState(Object.keys(pend()).length?"pending":"live");flush();
      }else if(status==="CHANNEL_ERROR"||status==="TIMED_OUT"||status==="CLOSED"){
        if(user){setState("offline");retryLater();}
      }
    });
}
function retryLater(){clearTimeout(retryTimer);retryTimer=setTimeout(()=>{if(user&&state!=="live")start();},15000);}
window.addEventListener("online",()=>{if(user)start();});

/* ---------- Échange ---------- */
async function pull(){
  const {data,error}=await sb.from(T).select("cle,maj");
  if(error)throw error;
  const m=meta(),p=pend(),remote=new Map();
  for(const r of data||[])remote.set(r.cle,Number(r.maj)||0);
  const need=[];
  for(const [k,rm] of remote){if(!syncable(k))continue;const l=m[k]||0;if((rm>l&&!(p[k]&&l>=rm))||(mergeable(k)&&rm!==l))need.push(k);else if(l>rm)p[k]=1;}
  for(let i=0;i<LS.length;i++){const k=LS.key(i);if(syncable(k)&&!remote.has(k)){if(!m[k])m[k]=stamp();p[k]=1;}}
  wr("a301sync.ts",m);wr("a301sync.pending",p);
  let changed=false;
  for(let i=0;i<need.length;i+=40){
    const {data:rows,error:e2}=await sb.from(T).select("cle,valeur,maj").in("cle",need.slice(i,i+40));
    if(e2)throw e2;
    for(const r of rows||[])if(apply(r))changed=true;
  }
  if(changed)refreshUI();
  await flush();
}
// Journal : fusion par identifiant (union des deux versions, moins les entrées supprimées),
// pour que deux ajouts presque simultanés ne s'écrasent pas.
const mergeable=k=>isJournal(k)||isTomb(k);
function mergeVals(k,localStr,remoteStr,preferLocal){
  if(isTomb(k)){const u=[...new Set([...idsOf2(remoteStr),...idsOf2(localStr)])];return JSON.stringify(u.slice(-3000));}
  let L,R;try{L=JSON.parse(localStr)||[];R=JSON.parse(remoteStr)||[];}catch{return null;}
  if(!Array.isArray(L)||!Array.isArray(R))return null;
  const dead=new Set(idsOf2(oGet.call(LS,tombOf(k))));
  const map=new Map();
  for(const x of (preferLocal?[...R,...L]:[...L,...R]))if(x&&x.id)map.set(x.id,x);
  return JSON.stringify([...map.values()].filter(x=>!dead.has(x.id)).sort((x,y)=>String(y.time||"").localeCompare(String(x.time||""))));
}
function pruneJournal(tk){
  const jk=tk.replace("a301.journalSuppr.","a301.journal."),cur=oGet.call(LS,jk);if(cur===null)return;
  const dead=new Set(idsOf2(oGet.call(LS,tk)));let a;try{a=JSON.parse(cur);}catch{return;}
  if(!Array.isArray(a))return;const b=a.filter(x=>!(x&&dead.has(x.id)));
  if(b.length!==a.length){applying=true;try{oSet.call(LS,jk,JSON.stringify(b));}catch{}applying=false;}
}
function apply(r){
  const k=r.cle,rm=Number(r.maj)||0;if(!syncable(k))return false;
  const m=meta(),p=pend();
  if(mergeable(k)&&r.valeur!=null&&oGet.call(LS,k)!==null){
    const local=oGet.call(LS,k),merged=mergeVals(k,local,r.valeur,!!p[k]);
    if(merged!==null){
      applying=true;try{oSet.call(LS,k,merged);}catch{}applying=false;
      if(isTomb(k))pruneJournal(k);
      if(merged!==r.valeur){m[k]=Math.max(stamp(),rm+1,(m[k]||0)+1);p[k]=1;scheduleFlush();}
      else{m[k]=Math.max(m[k]||0,rm);delete p[k];}
      wr("a301sync.ts",m);wr("a301sync.pending",p);
      return merged!==local;
    }
  }
  if((m[k]||0)>=rm)return false;
  applying=true;
  try{if(r.valeur===null||r.valeur===undefined)oRem.call(LS,k);else oSet.call(LS,k,r.valeur);}catch{}
  applying=false;
  m[k]=rm;delete p[k];wr("a301sync.ts",m);wr("a301sync.pending",p);
  if(isTomb(k))pruneJournal(k);
  return true;
}
async function onRemote(row){
  if(!row.cle||row.appareil===DEV||!syncable(row.cle))return;
  const rm=Number(row.maj)||0;if((meta()[row.cle]||0)>=rm&&!mergeable(row.cle))return;
  try{
    let r=row;
    if(!("valeur" in row)){const {data,error}=await sb.from(T).select("cle,valeur,maj").eq("cle",row.cle).maybeSingle();if(error||!data)return;r=data;}
    if(apply(r)){refreshUI();toastSoft();}
  }catch{}
}
function scheduleFlush(){if(!user)return;clearTimeout(flushTimer);flushTimer=setTimeout(flush,450);paintPill();}
async function flush(){
  if(!sb||!user||flushing)return;
  let uiChanged=false;
  const p=pend(),keys=Object.keys(p).filter(syncable).sort((a,b)=>isTomb(b)-isTomb(a));
  if(!keys.length){if(state==="pending")setState("live");return;}
  flushing=true;
  // Journal : relire la version du serveur juste avant d'écrire, puis fusionner.
  const mk=keys.filter(k=>mergeable(k)&&oGet.call(LS,k)!==null);
  if(mk.length){
    try{
      const {data:srv,error:e0}=await sb.from(T).select("cle,valeur,maj").in("cle",mk);
      if(!e0)for(const r of (srv||[]).sort((a,b)=>isTomb(b.cle)-isTomb(a.cle))){
        if(r.valeur==null)continue;
        const merged=mergeVals(r.cle,oGet.call(LS,r.cle),r.valeur,true);
        if(merged&&merged!==oGet.call(LS,r.cle)){applying=true;try{oSet.call(LS,r.cle,merged);}catch{}applying=false;if(isTomb(r.cle))pruneJournal(r.cle);uiChanged=true;}
        const mm=meta();if((mm[r.cle]||0)<=Number(r.maj)){mm[r.cle]=Number(r.maj)+1;wr("a301sync.ts",mm);}
      }
    }catch{}
  }
  const m=meta();
  const rows=keys.map(k=>({cle:k,valeur:oGet.call(LS,k),maj:m[k]||stamp(),appareil:DEV}));
  let ok=false;
  try{const {error}=await sb.from(T).upsert(rows,{onConflict:"cle"});if(error)throw error;ok=true;}
  catch(e){lastError=msg(e);}
  flushing=false;
  if(uiChanged)refreshUI();
  if(ok){
    const p2=pend(),m2=meta();for(const r of rows)if((m2[r.cle]||0)===r.maj)delete p2[r.cle];
    wr("a301sync.pending",p2);
    if(Object.keys(p2).length)scheduleFlush();else if(state!=="offline")setState("live");
  }else{setState("offline");retryLater();}
}

/* ---------- Affichage ---------- */
let uiDirty=false;
function refreshUI(){
  const a=document.activeElement;
  if(a&&a.matches&&a.matches("input,textarea,select")&&a.closest("#view,#pv-pane,dialog")){uiDirty=true;return;}
  doRender();
}
document.addEventListener("focusout",()=>{if(!uiDirty)return;setTimeout(()=>{const a=document.activeElement;if(!(a&&a.matches&&a.matches("input,textarea,select"))){uiDirty=false;doRender();}},60);});
function doRender(){
  try{if(typeof phase!=="undefined"&&typeof load==="function")phase.value=load("phase."+instance.value,phase.value);}catch{}
  try{if(typeof render==="function")render(false);}catch{}
}
let softT=0;function toastSoft(){clearTimeout(softT);softT=setTimeout(()=>{if(typeof toast==="function")toast("Mis à jour par ton collègue.");},300);}
function setState(s){const same=s===state;state=s;paintPill();if(!same&&routeIs("partage"))repaintPage();}
function routeIs(r){return (location.hash.slice(1).split("/")[0])===r;}
function repaintPage(){const a=document.activeElement;if(a&&a.matches&&a.matches("input,textarea"))return;doRender();}
const LABEL={off:"Partage",login:"Partage",connecting:"Connexion…",live:"En direct",pending:"Envoi…",offline:"Hors ligne"};
function paintPill(){
  let el=document.getElementById("sync-pill");
  if(!el){
    const box=document.querySelector("header .bar>div");if(!box)return;
    el=document.createElement("a");el.id="sync-pill";el.href="#partage";el.className="sync-pill";box.prepend(el);
  }
  const s=(state==="live"&&Object.keys(pend()).length)?"pending":state;
  el.dataset.state=s;
  el.textContent=LABEL[s]||"Partage";
  el.setAttribute("aria-label","Partage en direct : "+(LABEL[s]||"inactif")+(others.length?", "+others.length+" autre appareil connecté":""));
}
function msg(e){
  const t=String(e?.message||e||"");
  if(/invalid login|invalid_credentials/i.test(t))return "Courriel ou mot de passe incorrect.";
  if(/failed to fetch|network|load failed/i.test(t))return "Pas de connexion Internet ou serveur injoignable.";
  if(/relation .* does not exist|etat/i.test(t))return "La table « etat » n’existe pas encore dans le projet Supabase. Exécute le script de préparation.";
  if(/JWT|row-level|permission/i.test(t))return "Accès refusé par le serveur. Reconnecte-toi.";
  return t||"Erreur inconnue.";
}
const h=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const b64e=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const b64d=s=>JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g,"+").replace(/_/g,"/")))));
function shareLink(){const c=cfg();return location.origin+location.pathname+"#partage/"+b64e({u:c.u,k:c.k});}

window.partagePage=function(){
  const id=location.hash.slice(1).split("/")[1]||"";
  if(id){
    try{const c=b64d(id);if(/^https?:\/\//.test(c.u)&&c.k){const old=cfg();if(!old||old.u!==c.u||old.k!==c.k){wr("a301sync.config",{u:c.u,k:c.k});sb=null;user=null;boot();}}}catch{}
    history.replaceState(null,"","#partage");
  }
  const c=cfg();
  let out='<h1>Partage en direct</h1><p class="lead">Quand vous êtes connectés tous les deux, ce que l’un inscrit (séances, ordre du jour, journal, appel, notes, PV) apparaît chez l’autre en quelques secondes. Chacun a son propre mot de passe.</p>';
  if(!c){
    out+='<div class="paper"><h2>Relier l’application au serveur</h2><p>Le plus simple : ouvre le lien de partage reçu de ton collègue. Sinon, colle ici l’adresse du projet et la clé publique de Supabase.</p>'+
    '<form id="sync-config"><label>Adresse du projet<input name="u" type="url" required placeholder="https://xxxx.supabase.co" autocomplete="off"></label><label>Clé publique (anon ou publishable)<textarea name="k" required rows="3" autocomplete="off" spellcheck="false"></textarea></label><p class="meta" id="sync-msg" role="status"></p><button class="primary">Enregistrer</button></form></div>';
    return out+setupFold()+privacy();
  }
  if(!user){
    out+='<div class="paper"><h2>Se connecter</h2><form id="sync-login"><label>Courriel<input name="email" type="email" required autocomplete="username"></label><label>Mot de passe<input name="password" type="password" required autocomplete="current-password"></label><p class="meta" id="sync-msg" role="status">'+h(state==="connecting"?"Connexion…":"")+'</p><button class="primary">Se connecter</button></form>'+
    '<p class="meta">Serveur : '+h(c.u)+'</p><button class="link" type="button" data-sync-forget>Changer de serveur</button></div>';
    return out+privacy();
  }
  const n=Object.keys(pend()).length;
  const etat={live:"Connecté, en direct.",pending:"Connecté. Envoi de "+n+" changement(s)…",connecting:"Connexion…",offline:"Hors ligne. "+n+" changement(s) en attente, envoyés au retour d’Internet."+(lastError?" ("+lastError+")":"")}[state]||state;
  out+='<div class="paper"><h2>'+h(etat)+'</h2><p>Connecté comme <strong>'+h(user.email)+'</strong>.</p>'+
    '<p>'+(others.length?'Aussi en ligne : '+others.map(h).join(", ")+'.':'Personne d’autre n’est en ligne pour l’instant.')+'</p>'+
    '<div class="shelf"><button class="secondary" type="button" data-sync-now>Synchroniser maintenant</button><button class="secondary" type="button" data-sync-logout>Se déconnecter</button></div></div>'+
    '<div class="paper"><h2>Inviter ton collègue</h2><p>Envoie-lui ce lien. Il relie son application au même serveur. Il devra ensuite entrer son courriel et son mot de passe à lui. Le lien seul ne donne accès à rien.</p><div class="shelf"><button class="primary" type="button" data-sync-share>Envoyer le lien</button></div><p class="meta" id="sync-link-msg" role="status"></p></div>'+
    '<div class="paper"><h2>Changer mon mot de passe</h2><form id="sync-pass"><label>Nouveau mot de passe (10 caractères ou plus)<input name="p1" type="password" minlength="10" required autocomplete="new-password"></label><label>Répéter<input name="p2" type="password" minlength="10" required autocomplete="new-password"></label><p class="meta" id="sync-pass-msg" role="status"></p><button class="primary">Changer</button></form></div>';
  return out+privacy();
};
const SQL="create table if not exists public.etat (\n  cle text primary key,\n  valeur text,\n  maj bigint not null default 0,\n  appareil text,\n  par uuid default auth.uid(),\n  modifie timestamptz not null default now()\n);\nalter table public.etat enable row level security;\ngrant select, insert, update on public.etat to authenticated;\nrevoke all on public.etat from anon;\ndrop policy if exists \"lecture\" on public.etat;\ncreate policy \"lecture\" on public.etat for select to authenticated using (true);\ndrop policy if exists \"ajout\" on public.etat;\ncreate policy \"ajout\" on public.etat for insert to authenticated with check (true);\ndrop policy if exists \"modification\" on public.etat;\ncreate policy \"modification\" on public.etat for update to authenticated using (true) with check (true);\ncreate or replace function public.etat_plus_recent() returns trigger\nlanguage plpgsql set search_path = '' as $$\nbegin\n  if new.maj < old.maj then return null; end if;\n  new.par := auth.uid();\n  new.modifie := now();\n  return new;\nend $$;\ndrop trigger if exists etat_plus_recent on public.etat;\ncreate trigger etat_plus_recent before update on public.etat\nfor each row execute function public.etat_plus_recent();\ndo $$ begin\n  alter publication supabase_realtime add table public.etat;\nexception when duplicate_object then null;\nend $$;";
function setupFold(){return '<details class="fold"><summary>Préparer le serveur (une seule fois)</summary><div><p>Dans Supabase, ouvre SQL Editor, colle ce script, puis touche Run.</p><textarea readonly rows="6" id="sync-sql" spellcheck="false">'+h(SQL)+'</textarea><div class="shelf"><button class="secondary" type="button" data-sync-sql>Copier le script</button></div><p class="meta" id="sync-sql-msg" role="status"></p></div></details>';}
function privacy(){return '<p class="meta">Les données partagées sont gardées dans ton projet Supabase (serveurs au Canada si tu as choisi cette région) et seuls les comptes que tu as créés peuvent les lire. La durée du minuteur, l’affichage du volet PV et le choix d’assemblée restent propres à chaque appareil.</p>';}

document.addEventListener("submit",async e=>{
  const f=e.target;
  if(f.id==="sync-config"){
    e.preventDefault();
    const u=f.u.value.trim().replace(/\/+$/,""),k=f.k.value.trim();
    if(!/^https?:\/\//.test(u)||k.length<20){document.getElementById("sync-msg").textContent="Vérifie l’adresse et la clé.";return;}
    wr("a301sync.config",{u,k});sb=null;user=null;await boot();doRender();
  }
  if(f.id==="sync-login"){
    e.preventDefault();
    const m=document.getElementById("sync-msg");m.textContent="Connexion…";
    const c=client();if(!c){m.textContent="Module de connexion non chargé. Recharge la page avec Internet.";return;}
    try{
      const {data,error}=await c.auth.signInWithPassword({email:f.email.value.trim(),password:f.password.value});
      if(error)throw error;
      user=data.user;start();doRender();
    }catch(err){m.textContent=msg(err);}
  }
  if(f.id==="sync-pass"){
    e.preventDefault();
    const m=document.getElementById("sync-pass-msg");
    if(f.p1.value!==f.p2.value){m.textContent="Les deux mots de passe ne sont pas pareils.";return;}
    try{const {error}=await sb.auth.updateUser({password:f.p1.value});if(error)throw error;f.reset();m.textContent="Mot de passe changé.";}
    catch(err){m.textContent=msg(err);}
  }
});
document.addEventListener("click",async e=>{
  const b=e.target.closest("[data-sync-logout],[data-sync-forget],[data-sync-share],[data-sync-now],[data-sync-sql]");if(!b)return;
  if(b.matches("[data-sync-sql]")){const m=document.getElementById("sync-sql-msg");try{await navigator.clipboard.writeText(SQL);m.textContent="Script copié.";}catch{const t=document.getElementById("sync-sql");t.focus();t.select();m.textContent="Sélectionné : fais Copier.";}return;}
  if(b.matches("[data-sync-logout]")){
    if(Object.keys(pend()).length&&!confirm("Des changements ne sont pas encore envoyés. Se déconnecter quand même? Ils resteront sur cet appareil."))return;
    try{await sb.auth.signOut();}catch{}user=null;stop();doRender();
  }
  if(b.matches("[data-sync-forget]")){if(!confirm("Oublier ce serveur sur cet appareil?"))return;oRem.call(LS,"a301sync.config");oRem.call(LS,"a301sync.auth");sb=null;user=null;setState("off");doRender();}
  if(b.matches("[data-sync-now]")){start();}
  if(b.matches("[data-sync-share]")){
    const link=shareLink(),m=document.getElementById("sync-link-msg");
    if(navigator.share){try{await navigator.share({title:"Assemblée 301",text:"Lien pour relier ton application Assemblée 301 au partage en direct :",url:link});return;}catch(err){if(err&&err.name==="AbortError")return;}}
    try{await navigator.clipboard.writeText(link);m.textContent="Lien copié. Colle-le dans un texto ou un courriel.";}
    catch{m.innerHTML='Copie ce lien : <input readonly value="'+h(link)+'" onfocus="this.select()">';}
  }
});

/* ---------- Pour les autres modules ---------- */
window.a301Sync={
  connected:()=>!!user,
  // Effacer cet appareil seulement : ne touche pas aux données en ligne et déconnecte.
  localOnly:async()=>{paused=true;try{if(sb)await sb.auth.signOut();}catch{}oRem.call(LS,"a301sync.ts");oRem.call(LS,"a301sync.pending");oRem.call(LS,"a301sync.auth");},
  flushNow:()=>flush()
};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>{paintPill();boot();});else{paintPill();boot();}
})();
