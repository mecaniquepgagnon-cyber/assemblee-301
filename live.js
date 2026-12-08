// En séance : ajout de points à l'ordre du jour, tour de parole et proposeurs.
// Chargé avant app.js; les fonctions d'app.js sont appelées seulement au moment de l'usage.

const POSITIONS=["Pour","Contre","Question","Information","Autre"];
const isSub=p=>p[2]==="sub"||/\./.test(String(p[0]));
function renumber(ag){
  let main=0,sub=0;
  return ag.map(p=>{if(isSub(p)){sub++;return [main+"."+sub,p[1],"sub"];}main++;sub=0;return [String(main),p[1]];});
}
function ensureSeance(){
  let s=activeSeance();
  if(!s){
    const id=crypto.randomUUID(),list=seances();
    list.push({id,inst:instance.value,date:fileDate(),heure:"",lieu:"",titre:"",agenda:null,statut:"encours"});
    saveSeances(list);save("seanceActive."+instance.value,id);s=seanceById(id);
  }
  if(!s.agenda?.length){upsertSeance({id:s.id,agenda:statutoryAgenda(s.inst,s.date)});s=seanceById(s.id);}
  return s;
}
function shiftAfter(pos){
  // pos : nombre de points qui restent avant le point inséré (index 0 du nouveau point)
  const act=contextByAssembly(instance.value);if(act>pos)saveAssembly("active",act+1);
  const remap=obj=>{const out={};for(const [k,v] of Object.entries(obj||{})){const n=Number(k);out[n>pos?n+1:n]=v;}return out;};
  saveAssembly("pointsContext",remap(byAssembly("pointsContext",{})));
  const drafts=readDrafts();save(draftKey(),remap(drafts));
  const base=DATA.opening.length;saveAssembly("checked",byAssembly("checked",[]).map(i=>i>=base+pos?i+1:i));
}
function insertPoint(title,mode,after){
  const s=ensureSeance();let ag=s.agenda.map(p=>[...p]);
  let pos;
  if(mode==="nouvelles"){
    let idx=-1;ag.forEach((p,i)=>{if(!isSub(p)&&/affaires? nouvelles?/.test(normalize(p[1]))&&!/adoption/.test(normalize(p[1])))idx=i;});
    if(idx<0)return {error:"Aucun point « Affaires nouvelles » dans cet ordre du jour. Ajoute plutôt un nouveau point."};
    pos=idx+1;while(pos<ag.length&&isSub(ag[pos]))pos++;
    ag.splice(pos,0,["",title,"sub"]);
  }else{
    const i=Number(after);pos=i+1;while(pos<ag.length&&isSub(ag[pos]))pos++;
    ag.splice(pos,0,["",title]);
  }
  ag=renumber(ag);
  upsertSeance({id:s.id,agenda:ag});
  shiftAfter(pos);
  return {point:ag[pos],pos};
}
function agendaAddForm(){
  const ag=agenda(),a=current(),limit=urgentRule[a.id];
  const hasNew=ag.some(p=>!isSub(p)&&/affaires? nouvelles?/.test(normalize(p[1]))&&!/adoption/.test(normalize(p[1])));
  return fold("Ajouter un point à l’ordre du jour",
   '<form id="point-add"><label>Titre du point<input name="title" required maxlength="200" autocomplete="off"></label>'+
   '<label>Où l’ajouter?<select name="mode">'+(hasNew?'<option value="nouvelles">Sous les affaires nouvelles</option>':'')+'<option value="point">Comme nouveau point</option></select></label>'+
   '<label class="point-after">Après le point<select name="after">'+ag.map((p,i)=>'<option value="'+i+'"'+(i===ag.length-2?" selected":"")+'>'+esc(p[0]+". "+p[1])+'</option>').join("")+'</select></label>'+
   '<label>Moment<select name="moment"><option value="avant">Avant l’adoption de l’ordre du jour</option><option value="apres">Après l’adoption : consentement de la majorité des membres actifs présents obtenu (16.04)</option></select></label>'+
   (limit?'<label class="check"><input type="checkbox" name="avis" required> Le sujet est inscrit à l’avis de convocation (art. '+esc(limit)+')</label>':'')+
   hint(limit?"Cette assemblée ne peut débattre que des sujets annoncés à l’avis. Un sujet hors avis est irrecevable, même avec le consentement de la salle.":
     a.id==="AGO"?"À l’AGO, les affaires nouvelles se fixent à l’adoption de l’ordre du jour (9.03). Après l’adoption, s’en écarter exige le consentement de la majorité des membres actifs présents (16.04).":
     "Après l’adoption, s’écarter de l’ordre du jour exige le consentement de la majorité des membres actifs présents (16.04).")+
   '<button class="primary">Ajouter le point</button><p id="point-add-status" role="status"></p></form>');
}

/* ---------- Tour de parole ---------- */
function speakerNames(){
  const set=new Set();
  for(const a of DATA.instances)for(const r of load("journal."+a.id,[])){if(r.speaker)set.add(r.speaker);if(r.proposeur)set.add(r.proposeur);if(r.appuyeur)set.add(r.appuyeur);}
  for(const d of Object.values(readDrafts()))for(const [k,v] of Object.entries(d||{}))if(/(By|Sec)$/.test(k)&&v)set.add(v);
  return [...set].sort((x,y)=>x.localeCompare(y,"fr"));
}
function namesDatalist(){return '<datalist id="noms-301">'+speakerNames().map(n=>'<option value="'+esc(n)+'">').join("")+'</datalist>';}
const queueAll=()=>byAssembly("fileParole",{})||{};
function queueFor(n){return queueAll()[n]||[];}
function setQueue(n,list){const q=queueAll();q[n]=list;saveAssembly("fileParole",q);}
function logIntervention(name,pos,text){
  const id=addEntry({title:"Intervention de "+name+(pos?" ("+pos.toLowerCase()+")":""),text:text||"",kind:"Intervention",speaker:name,position:pos||"",stage:phase.value});
  return id;
}
function speakersPanel(){
  const n=contextByAssembly(instance.value);
  if(!n)return '<div class="paper speakers">'+'<h2>Tour de parole</h2>'+hint("Choisis d’abord le point à l’ordre du jour dans le contexte.")+'<button class="secondary" data-context>Choisir le point</button></div>';
  const q=queueFor(n),name=pointName();
  const done=byAssembly("journal",[]).filter(r=>r.kind==="Intervention"&&r.point===name);
  return '<section class="paper speakers"><h2>Tour de parole</h2>'+hint("Point "+(agenda()[n-1]?.[0]||n)+" · "+name)+
   '<form id="speaker-form">'+namesDatalist()+'<div class="cols"><label>Nom<input name="name" list="noms-301" required maxlength="80" autocomplete="off"></label>'+
   '<label>Position<select name="pos">'+POSITIONS.map(p=>'<option>'+p+'</option>').join("")+'</select></label></div>'+
   '<label>Résumé (facultatif)<textarea name="text" rows="2" maxlength="2000"></textarea></label>'+
   '<div class="bar-actions"><button class="primary" name="act" value="now">Au micro maintenant</button><button class="secondary" name="act" value="queue">Ajouter à la file</button></div></form>'+
   (q.length?'<h3>File d’attente ('+q.length+')</h3><ol class="queue">'+q.map((s,i)=>'<li><span><strong>'+esc(s.name)+'</strong> · '+esc(s.pos)+'</span><span><button class="secondary small" type="button" data-q-mic="'+i+'">Au micro</button><button class="link danger small" type="button" data-q-del="'+i+'">Retirer</button></span></li>').join("")+'</ol>':hint("Aucune personne en file."))+
   (done.length?fold("Interventions consignées sur ce point ("+done.length+")",'<ol class="queue done">'+done.slice().reverse().map(r=>'<li><span>'+esc(heureDe(r.time))+' · <strong>'+esc(r.speaker)+'</strong> · '+esc(r.position)+(r.text?'<br><small>'+esc(r.text)+'</small>':'')+'</span></li>').join("")+'</ol>'):"")+
   '</section>';
}
function draftsPanelLive(){
  const drafts=readDrafts()[contextByAssembly(current().id)]||{};
  return '<details class="guide-detail guide-drafts"><summary>Textes du point en cours, proposeurs et appuyeurs</summary>'+namesDatalist()+
   '<p class="meta">Inscris les libellés à relire au micro et le nom des personnes qui proposent et appuient. Ils seront repris au journal et dans le brouillon de PV.</p>'+
   Object.entries(draftFields).map(([k,l])=>'<fieldset class="draft-set"><legend>'+l+'</legend><textarea rows="2" maxlength="6000" data-draft="'+k+'" aria-label="'+esc(l)+'">'+esc(drafts[k]||"")+'</textarea>'+
     '<div class="cols"><label>Proposé par<input data-draft="'+k+'By" list="noms-301" maxlength="80" value="'+esc(drafts[k+"By"]||"")+'"></label><label>Appuyé par<input data-draft="'+k+'Sec" list="noms-301" maxlength="80" value="'+esc(drafts[k+"Sec"]||"")+'"></label></div></fieldset>').join("")+'</details>';
}
const draftLabel=k=>draftFields[k]||({mainBy:"Principale · proposé par",mainSec:"Principale · appuyé par",amendBy:"Amendement · proposé par",amendSec:"Amendement · appuyé par",subBy:"Sous-amendement · proposé par",subSec:"Sous-amendement · appuyé par"})[k]||k;

/* ---------- Événements ---------- */
document.addEventListener("change",e=>{
  const f=e.target.closest("#point-add");
  if(f&&e.target.name==="mode")f.querySelector(".point-after").hidden=e.target.value==="nouvelles";
});
document.addEventListener("toggle",e=>{
  const f=e.target.querySelector?.("#point-add");if(f)f.querySelector(".point-after").hidden=f.mode.value==="nouvelles";
},true);
document.addEventListener("submit",e=>{
  const f=e.target;
  if(f.id==="point-add"){
    e.preventDefault();e.stopImmediatePropagation();
    const v=Object.fromEntries(new FormData(f));const title=v.title.trim();if(!title)return;
    const snap=snapshotAssembly();
    const res=insertPoint(title,v.mode,v.after);
    if(res.error){$("point-add-status").textContent=res.error;return;}
    const fond=v.moment==="apres"?"Ajout après l’adoption de l’ordre du jour, avec le consentement de la majorité des membres actifs présents (art. 16.04).":"Ajout avant l’adoption de l’ordre du jour.";
    addEntry({title:"Point ajouté à l’ordre du jour : "+res.point[0]+". "+title,text:fond+(urgentRule[instance.value]?" Sujet inscrit à l’avis de convocation (art. "+urgentRule[instance.value]+").":""),kind:"Ordre du jour",stage:phase.value});
    lastUndo=snap;render();
  }
  if(f.id==="speaker-form"){
    e.preventDefault();e.stopImmediatePropagation();
    const v=Object.fromEntries(new FormData(f));const name=v.name.trim();if(!name)return;
    const n=contextByAssembly(instance.value);
    if(e.submitter?.value==="queue"){setQueue(n,[...queueFor(n),{name,pos:v.pos,text:v.text.trim()}]);toast(name+" ajouté à la file.");render();return;}
    if(logIntervention(name,v.pos,v.text.trim())){window.timerNext?.();render();}
  }
},true);
document.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;const d=b.dataset;
  if(d.qMic!==undefined||d.qDel!==undefined){
    const n=contextByAssembly(instance.value),q=queueFor(n),i=Number(d.qMic??d.qDel),s=q[i];if(!s)return;
    q.splice(i,1);setQueue(n,q);
    if(d.qMic!==undefined){if(logIntervention(s.name,s.pos,s.text))window.timerNext?.();}
    render();
  }
});
