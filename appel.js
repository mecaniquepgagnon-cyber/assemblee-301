// Appel des dirigeants et du Conseil exécutif, invités. Les noms restent sur l'appareil (jamais dans le code).

const POSTES_CE=["Président","Vice-président des relations de travail","Vice-président des services aux membres","Secrétaire-trésorier","Secrétaire archiviste",...Array.from({length:12},(_,i)=>"Directeur "+(i+1))];
function roster(){
  let r=load("roster",null);
  if(!r||!Array.isArray(r.ce)){r={ce:POSTES_CE.map(p=>({id:crypto.randomUUID(),poste:p,nom:"",vacant:false})),invites:[]};save("roster",r);}
  if(!Array.isArray(r.invites))r.invites=[];
  return r;
}
const appelState=()=>{const a=byAssembly("appel",{});return {members:a.members||{},invites:a.invites||{},extra:a.extra||[],time:a.time||""};};
const saveAppel=a=>saveAssembly("appel",a);
const personLabel=m=>(m.nom?m.nom+", ":"")+m.poste.toLowerCase().replace(/^directeur/,"directeur");
function appelCounts(){
  const r=roster(),a=appelState(),filled=r.ce.filter(m=>!m.vacant);
  const present=filled.filter(m=>a.members[m.id]==="present").length;
  const absent=filled.filter(m=>["absent","avise"].includes(a.members[m.id])).length;
  return {filled:filled.length,present,absent,pending:filled.length-present-absent,quorum:Math.ceil(filled.length*0.75)};
}
function appelSummary(){
  const r=roster(),a=appelState(),filled=r.ce.filter(m=>!m.vacant);
  const pres=filled.filter(m=>a.members[m.id]==="present").map(personLabel);
  const avise=filled.filter(m=>a.members[m.id]==="avise").map(personLabel);
  const abs=filled.filter(m=>a.members[m.id]==="absent").map(personLabel);
  const inv=[...r.invites.filter(g=>a.invites[g.id]).map(g=>g.nom+(g.titre?", "+g.titre:"")),...a.extra.filter(g=>g.present).map(g=>g.nom+(g.titre?", "+g.titre:""))];
  return {pres,avise,abs,inv};
}
function appelPage(){
  const r=roster(),a=appelState(),c=appelCounts(),inst=current();
  const ceInst=["CE","CEE"].includes(inst.id);
  const rows=r.ce.map(m=>{
    if(m.vacant)return '<li class="appel-row vacant"><span><strong>'+esc(m.poste)+'</strong><small>Poste vacant</small></span></li>';
    const st=a.members[m.id]||"";
    return '<li class="appel-row'+(st?" is-"+st:"")+'"><span><strong>'+esc(m.nom||"Nom à inscrire")+'</strong><small>'+esc(m.poste)+'</small></span>'+
      '<span class="appel-btns" role="group" aria-label="'+esc(m.nom||m.poste)+'"><button type="button" data-appel="'+esc(m.id)+'" data-st="present" aria-pressed="'+(st==="present")+'">Présent</button><button type="button" data-appel="'+esc(m.id)+'" data-st="absent" aria-pressed="'+(["absent","avise"].includes(st))+'">Absent</button></span>'+
      (["absent","avise"].includes(st)?'<label class="check avise"><input type="checkbox" data-avise="'+esc(m.id)+'"'+(st==="avise"?" checked":"")+'> Absence avisée</label>':'')+'</li>';
  }).join("");
  const guests=[...r.invites.map(g=>({...g,saved:true,present:!!a.invites[g.id]})),...a.extra.map(g=>({...g,saved:false}))];
  return backLink()+lead("Appel des membres du Conseil exécutif",inst.name+(activeSeance()?" · "+dateLong(activeSeance().date):""))+
   '<div class="now appel-count"><p><strong>'+c.present+'</strong> présents · <strong>'+c.absent+'</strong> absents · <strong>'+c.pending+'</strong> à cocher, sur '+c.filled+' postes pourvus</p>'+
   (ceInst?'<p class="'+(c.present>=c.quorum?"ok-note":"todo")+'">Quorum du CE : '+c.quorum+' présences (trois quarts des postes pourvus, art. 15.04) · '+(c.present>=c.quorum?"atteint":"non atteint")+'</p>':hint("Présence obligatoire des membres du Conseil syndical, des comités et des conseils selon l’instance (8.05, 9.05, 10.05). Une absence non avisée peut faire l’objet d’une plainte à l’Ombudsman (16.17)."))+
   '<div class="bar-actions"><button class="secondary small" type="button" data-appel-all>Tous présents</button><button class="link small" type="button" data-appel-clear>Tout décocher</button></div></div>'+
   '<ol class="appel-list">'+rows+'</ol>'+
   '<h2>Invités</h2>'+(guests.length?'<ul class="appel-list">'+guests.map(g=>'<li class="appel-row"><label class="check"><input type="checkbox" data-guest="'+esc(g.id)+'" data-saved="'+g.saved+'"'+(g.present?" checked":"")+'> <span><strong>'+esc(g.nom)+'</strong>'+(g.titre?'<small>'+esc(g.titre)+'</small>':'')+'</span></label>'+(g.saved?'':'<button class="link small" type="button" data-guest-keep="'+esc(g.id)+'">Garder dans ma liste</button>')+'</li>').join("")+'</ul>':hint("Aucun invité pour l’instant."))+
   '<form id="guest-form" class="guest-form cols"><label>Nom de l’invité<input name="nom" required maxlength="80" autocomplete="off"></label><label>Titre ou organisation<input name="titre" maxlength="100" placeholder="Ex. conseiller SCFP" autocomplete="off"></label><button class="secondary">Ajouter l’invité</button></form>'+
   '<div class="shelf"><button class="primary" type="button" data-appel-log>Consigner l’appel au journal</button></div>'+
   fold("Modifier la liste des dirigeants",'<form id="roster-form">'+r.ce.map((m,i)=>'<div class="roster-row"><input name="poste-'+i+'" value="'+esc(m.poste)+'" aria-label="Poste"><input name="nom-'+i+'" value="'+esc(m.nom)+'" placeholder="Nom" aria-label="Nom"><label class="check"><input type="checkbox" name="vacant-'+i+'"'+(m.vacant?" checked":"")+'> Vacant</label></div>').join("")+
     hint("Les noms restent sur cet appareil, dans ta copie de sauvegarde et, si le partage en direct est activé, dans ton projet Supabase protégé par mot de passe. Ils ne sont jamais publiés sur GitHub.")+
     (r.invites.length?'<h3>Invités gardés</h3>'+r.invites.map(g=>'<p>'+esc(g.nom)+(g.titre?" · "+esc(g.titre):"")+' <button class="link danger small" type="button" data-guest-forget="'+esc(g.id)+'">Retirer</button></p>').join(""):"")+
     '<button class="primary">Enregistrer la liste</button></form>');
}
function appelCompact(){
  const r=roster(),a=appelState(),c=appelCounts(),ceInst=["CE","CEE"].includes(current().id);
  const rows=r.ce.filter(m=>!m.vacant).map(m=>{
    const st=a.members[m.id]||"",abs=["absent","avise"].includes(st);
    return '<li class="ap-row'+(st?" is-"+st:"")+'"><span class="ap-name">'+esc(m.nom||m.poste)+(m.nom?'<small>'+esc(m.poste)+'</small>':'')+'</span>'+
      '<span class="appel-btns"><button type="button" data-appel="'+esc(m.id)+'" data-st="present" aria-pressed="'+(st==="present")+'">P</button><button type="button" data-appel="'+esc(m.id)+'" data-st="absent" aria-pressed="'+abs+'">A</button></span>'+
      (abs?'<label class="check ap-avise"><input type="checkbox" data-avise="'+esc(m.id)+'"'+(st==="avise"?" checked":"")+'> avisée</label>':'')+'</li>';
  }).join("");
  const guests=[...r.invites.map(g=>({...g,saved:true,present:!!a.invites[g.id]})),...a.extra.map(g=>({...g,saved:false}))];
  return '<div class="pv-appel"><p class="ap-count"><strong>'+c.present+'</strong> présents · <strong>'+c.absent+'</strong> absents · '+c.pending+' à cocher'+(ceInst?' · <span class="'+(c.present>=c.quorum?"ok-note":"todo")+'">quorum '+c.quorum+' '+(c.present>=c.quorum?"atteint":"non atteint")+'</span>':'')+'</p>'+
    '<div class="bar-actions"><button class="secondary small" type="button" data-appel-all>Tous présents</button><a class="link small" href="#appel">Liste des dirigeants</a></div>'+
    (r.ce.some(m=>m.nom)?'':'<p class="meta">Inscris d’abord les noms dans « Liste des dirigeants ».</p>')+
    '<ul class="ap-list">'+rows+'</ul>'+
    '<p class="ap-sub"><strong>Invités</strong></p>'+(guests.length?'<ul class="ap-list">'+guests.map(g=>'<li class="ap-row"><label class="check"><input type="checkbox" data-guest="'+esc(g.id)+'" data-saved="'+g.saved+'"'+(g.present?" checked":"")+'> '+esc(g.nom)+(g.titre?' <small>'+esc(g.titre)+'</small>':'')+'</label></li>').join("")+'</ul>':'')+
    '<form class="guest-form ap-guest"><input name="nom" required maxlength="80" placeholder="Nom de l’invité" aria-label="Nom de l’invité" autocomplete="off"><input name="titre" maxlength="100" placeholder="Titre" aria-label="Titre" autocomplete="off"><button class="secondary small">Ajouter</button></form>'+
    '<button class="primary small" type="button" data-appel-log>Consigner l’appel au journal</button></div>';
}
function logAppel(){
  const s=appelSummary(),c=appelCounts();
  const lines=["Présents ("+s.pres.length+") : "+(s.pres.join("; ")||"aucun")];
  if(s.avise.length)lines.push("Absences avisées : "+s.avise.join("; "));
  if(s.abs.length)lines.push("Absents : "+s.abs.join("; "));
  if(s.inv.length)lines.push("Invités : "+s.inv.join("; "));
  if(c.pending)lines.push(c.pending+" poste(s) non coché(s)");
  if(["CE","CEE"].includes(current().id))lines.push("Quorum du CE : "+c.quorum+" requis, "+c.present+" présents ("+(c.present>=c.quorum?"atteint":"non atteint")+")");
  const a=appelState();a.time=new Date().toISOString();saveAppel(a);
  if(addEntry({title:"Appel des membres du Conseil exécutif",text:lines.join("\n"),kind:"Appel"}))go("direct");
}
document.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;const d=b.dataset;
  if(d.appel){const a=appelState();a.members[d.appel]=a.members[d.appel]===d.st||(d.st==="absent"&&a.members[d.appel]==="avise")?"":d.st;saveAppel(a);render();return;}
  if(d.appelAll!==undefined){const a=appelState();for(const m of roster().ce)if(!m.vacant&&!a.members[m.id])a.members[m.id]="present";saveAppel(a);render();return;}
  if(d.appelClear!==undefined){if(!confirm("Décocher toutes les présences?"))return;const a=appelState();a.members={};saveAppel(a);render();return;}
  if(d.appelLog!==undefined){logAppel();return;}
  if(d.guestKeep){const a=appelState(),g=a.extra.find(x=>x.id===d.guestKeep);if(!g)return;const r=roster();r.invites.push({id:g.id,nom:g.nom,titre:g.titre});save("roster",r);a.extra=a.extra.filter(x=>x.id!==g.id);a.invites[g.id]=g.present;saveAppel(a);render();return;}
  if(d.guestForget){const r=roster();r.invites=r.invites.filter(x=>x.id!==d.guestForget);save("roster",r);render();}
});
document.addEventListener("change",e=>{
  const t=e.target;
  if(t.dataset.avise){const a=appelState();a.members[t.dataset.avise]=t.checked?"avise":"absent";saveAppel(a);render();}
  if(t.dataset.guest){const a=appelState();if(t.dataset.saved==="true")a.invites[t.dataset.guest]=t.checked;else{const g=a.extra.find(x=>x.id===t.dataset.guest);if(g)g.present=t.checked;}saveAppel(a);}
});
document.addEventListener("submit",e=>{
  const f=e.target;
  if(f.matches(".guest-form")){e.preventDefault();e.stopImmediatePropagation();const v=Object.fromEntries(new FormData(f));if(!v.nom.trim())return;const a=appelState();a.extra.push({id:crypto.randomUUID(),nom:v.nom.trim(),titre:v.titre.trim(),present:true});saveAppel(a);render();}
  if(f.id==="roster-form"){e.preventDefault();e.stopImmediatePropagation();const v=Object.fromEntries(new FormData(f)),r=roster();r.ce=r.ce.map((m,i)=>({...m,poste:(v["poste-"+i]||m.poste).trim(),nom:(v["nom-"+i]||"").trim(),vacant:!!v["vacant-"+i]}));save("roster",r);toast("Liste des dirigeants enregistrée.");render();}
},true);
