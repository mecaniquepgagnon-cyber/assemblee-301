const $ = id => document.getElementById(id);
const view=$("view"), instance=$("instance"), phase=$("phase");
const esc = val => String(val??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const load = (key,fallback) => {try{return JSON.parse(localStorage.getItem("a301."+key))??fallback;}catch{return fallback;}};
const save = (key,value) => {
 try{localStorage.setItem("a301."+key,JSON.stringify(value));return true;}
 catch{const message=$("storage-status");if(message)message.textContent="Enregistrement local impossible. Vérifie l’espace disponible sur cet appareil.";return false;}
};
const current = () => DATA.instances.find(a=>a.id===instance.value)||DATA.instances[0];
const byId = id => DATA.motions.find(m=>m.id===id);
instance.innerHTML=DATA.instances.map(a=>`<option value="${a.id}">${esc(a.name)}</option>`).join("");
instance.value = load("instance","CE");
if (!instance.value) instance.value="CE";
phase.value=load("phase."+instance.value,load("phase",""));
const contextByAssembly=id=>load("active."+id,0);
const phaseLabel=()=>phase.selectedOptions[0].text;
function setPhase(value) { phase.value=value; save("phase",phase.value); save("phase."+instance.value,phase.value); }

let localRule=null;
try{localRule=JSON.parse(sessionStorage.getItem("a301.localRule"));}catch{}
function changeRule(rule){
  localRule=rule;
  try{rule?sessionStorage.setItem("a301.localRule",JSON.stringify(rule)):sessionStorage.removeItem("a301.localRule");}catch{}
}
function agendaRoles(title){
  const q=normalize(title);
  const options=[
    [/^ouverture/,"« Il est [heure]. J’ouvre la séance. »","Confirmer l’heure et le quorum vérifié."],
    [/^appel/,"« Nous passons à l’appel des membres désignés. »","Faire l’appel et distinguer présences, quorum et droits de vote."],
    [/^adoption de l ordre/,"« Je reçois une proposition d’adoption de l’ordre du jour. »","Relire l’ordre du jour. En extraordinaire, vérifier les sujets annoncés à l’avis."],
    [/proces verbal.*suivi|suivi.*proces verbal/,"« Revenons sur les suivis de la dernière assemblée générale. »","Retrouver les mandats et leur état."],
    [/proces verbal/,"« Y a-t-il des corrections au procès-verbal? »","Consigner les corrections et la décision. Archiver la version adoptée."],
    [/amendements aux statuts/,"« Je soumets le texte annoncé et je rappelle le seuil applicable. »","Vérifier le dépôt, l’avis et le seuil de l’art. 17.02."],
    [/avis de motion/,"« Nous recevons le rapport sur les avis de motion. »","Identifier chaque avis, le rapport et l’échéance de suivi."],
    [/candidature.*honoraire/,"« La proposition porte sur les candidatures aux titres de membre honoraire. »","Vérifier le cheminement prévu à l’art. 7.02 et le texte soumis."],
    [/ajournement/,"« La proposition d’ajournement est mise aux voix sans débat. »","Appliquer l’art. 16.16 et consigner le résultat et l’heure."],
    [/affaires nouvelles/,"« Passons aux affaires nouvelles admises à l’ordre du jour. »","Vérifier compétence, sujet et texte avant de consigner le résultat."],
    [/affaires commencees/,"« Reprenons le dossier à l’étape atteinte. »","Retrouver les motions pendantes et les mandats antérieurs."],
    [/deliberations|propositions et/,"« La parole porte sur le sujet annoncé. Quel est le texte proposé? »","Vérifier l’objet, l’appui, le mode de vote et les personnes habilitées."]
  ];
  return options.find(([test])=>test.test(q))?.slice(1)||["« Invitons la personne responsable à présenter le point. Quelle décision est demandée? »","Identifier le document et son statut. Consigner les propositions, le résultat et les suivis."];
}
const liveHome="accueil";
const guideState={role:load("guideRole","chair")==="act"?"act":"chair"};
let searchText="", family="", lastQuestion="", thread=null, topic=null;
let histories=load("histories",[]);if(!Array.isArray(histories))histories=[];
const docs=[["Statuts et règlements du 301","Règles de la section locale · 2025","301"],["Statuts du SCFP","Dispositions nationales applicables · 2025","scfp"],["Règles de procédure de Bourinot","Quatrième édition · Cas non prévus","bourinot"]];
const manoeuvres={
 opening:[["Faire ajouter un sujet","On veut ajouter un point","M19"],["Garder un point obligatoire","On veut enlever un point exigé par les statuts","pointObligatoire"],["Faire respecter la voie disciplinaire","On propose de destituer un dirigeant","destitution"],["Faire respecter l’avis de convocation","Le sujet annoncé est dépassé","I18"]],
 before:[["Demander une étude avant toute proposition","Un membre demande un renvoi","renvoi"],["Demander le texte et l’appui","On veut débattre sans texte précis","I11"]],
 pending:[["Retarder un vote pour un motif précis","Un membre tente de bloquer le vote","blocage"],["Faire respecter les deux tiers de l’ajournement","On propose d’« ajourner le débat » à la majorité","ajournementDebat"],["Modifier l’effet d’une proposition","Une contre-proposition est déposée","M02"],["Faire étudier le dossier","Un renvoi est proposé pendant le débat","renvoi"],["Demander la fin du débat","Un membre crie « au vote ! »","M14"],["Contester une décision de conduite","Un membre conteste la présidence","appel"]],
 amendment:[["Agir sur les mots de l’amendement","Le sous-amendement semble ramener le texte initial","M04"],["Empêcher un vote prématuré sur la principale","On veut voter sur la principale en premier","ordreVote"]],
 subamendment:[["Faire décider le bon texte en premier","On passe directement au texte principal","ordreVote"],["Obtenir une relecture","Le libellé soumis est contesté","I11"]],
 vote:[["Soulever une irrégularité précise","On réclame un renvoi en plein scrutin","renvoiVote"],["Écarter un vote par procuration","Un membre vote pour un absent","procuration"],["Faire vérifier le décompte","Un membre conteste le résultat","V05"]],
 after:[["Vérifier la voie de révocation","Un membre demande de refaire le vote","revenir"],["Bloquer le retour d’une question décidée","La même proposition revient reformulée","memeQuestion"],["Faire inscrire mon opposition","Un membre demande une dissidence au PV","I12"]],
 paused:[["Demander la vérification des présences","On veut reprendre malgré un doute sur le quorum","I10"]],
 closed:[["Déposer un avis pour une prochaine AG","Un membre veut annuler une décision d’AG","M17"],["Corriger la transcription","Une modification de fond est présentée comme une correction du PV","I17"]]};
const stageActions={
 "":[["Empêcher un vote précipité","blocage"],["Renvoyer un dossier","renvoi"],["Gérer une interruption","incident"]],
 opening:[["Vérifier le quorum","I10"],["Modifier l’ordre du jour","M19"],["Vérifier la compétence","I18"]],
 before:[["Proposer un texte","M01"],["Confier une étude","renvoi"],["Vérifier l’objet annoncé","I18"]],
 pending:[["Modifier le texte","M03"],["Empêcher un vote précipité","blocage"],["Renvoyer le dossier","renvoi"],["Mettre fin au débat","M14"]],
 amendment:[["Sous-amender","M04"],["Vérifier l’ordre des votes","ordreVote"],["Relire les mots exacts","I11"]],
 subamendment:[["Décider du sous-amendement","voteSous"],["Éviter un vote sur le mauvais texte","ordreVote"],["Soulever une irrégularité","I03"]],
 vote:[["Question de règlement","I03"],["Question de privilège","I04"],["Rappel à l’ordre du jour","I05"],["Vérifier le quorum","I10"],["Signaler un incident de scrutin","V05"],["Consigner le résultat proclamé","resultat"]],
 after:[["Consigner le résultat","resultat"],["Contester le résultat proclamé","voteConteste"],["Revenir sur la décision","revenir"]],
 paused:[["Vérifier le quorum","I10"],["Rétablir la participation","I04"],["Reprendre le bon texte","I11"]],
 closed:[["Préparer un avis de motion","I09"],["Corriger le procès-verbal","I17"],["Revoir une décision","revenir"]]};
const byAssembly=(k,def)=>load(k+"."+instance.value,def);
const saveAssembly=(k,v)=>save(k+"."+instance.value,v);
const agenda=()=>agendaActive();
const pointName=()=>agenda()[contextByAssembly(instance.value)-1]?.[1]||"Sans point sélectionné";
const when=d=>new Date(d).toLocaleString("fr-CA",{dateStyle:"short",timeStyle:"short"});
const lead=(title,desc="")=>'<div class="lead"><h1 tabindex="-1">'+esc(title)+'</h1>'+(desc?'<p>'+esc(desc)+'</p>':'')+'</div>';
const fold=(title,body,open=false)=>'<details class="fold"'+(open?" open":"")+'><summary>'+esc(title)+'</summary><div>'+body+'</div></details>';
const hint=s=>'<p class="meta">'+esc(s)+'</p>';
const row=(name,path,detail="")=>'<a class="row" href="#'+esc(path)+'"><strong>'+esc(name)+'</strong>'+(detail?'<small>'+esc(detail)+'</small>':'')+'</a>';
const nameOf=id=>liveExtras[id]?.title||byId(id)?.name||liveTrees[id]?.name||tactical[id]?.[0]||liveLabel(id,guideState.role);
const actions=items=>'<div class="rows">'+items.map(([label,id])=>row(label,"fiche/"+id)).join("")+'</div>';
const backLink=()=>'<button type="button" class="link back" data-back>Retour</button>';
const switchRole=()=>'<div class="role-switch" role="group" aria-label="Point de vue">'+[["act","J’interviens"],["chair","Je préside"]].map(([r,n])=>'<button aria-pressed="'+(r===guideState.role)+'" data-role="'+r+'">'+n+'</button>').join("")+'</div>';
const official=(file,label)=>'<a href="./'+file+'.pdf" target="_blank" rel="noopener">'+esc(label)+'</a>';
const phaseButton=()=>'<button class="secondary" data-context>Instance et point à l’ordre du jour</button>';
function go(path){if(location.hash==="#"+path)render();else location.hash=path;}
function routeInfo(){const [raw,id=""]=location.hash.slice(1).split("/");const aliases={question:"recherche",micro:"direct",repertoire:"catalogue"};return [aliases[raw]||raw||"accueil",id];}
function searchBox(onSearch=false){return '<form data-search><label for="query">Que veux-tu faire ou que dit le membre ?</label><div class="query"><input type="search" id="query" autocomplete="off" maxlength="350" placeholder="Ex. Envoyer ça au comité" value="'+esc(onSearch?searchText:"")+'"><button class="primary">Chercher</button></div></form>';}
function context(){
 const ctxBtn=$("context-open");const sa=activeSeance();ctxBtn.innerHTML='<span class="ctx-inst">'+esc(current().name)+(sa?" · "+esc(dateCourt(sa.date)):"")+'</span><span class="ctx-phase">'+esc(phase.value?phaseLabel():"Choisir l’étape")+'</span>';ctxBtn.dataset.state=phase.value?"set":"unset";ctxBtn.setAttribute("aria-label","Contexte : "+current().name+", "+(phase.value?phaseLabel():"étape à choisir")+". Changer");
 $("point").innerHTML='<option value="0">Aucun point sélectionné</option>'+agenda().map(([n,t],i)=>'<option value="'+(i+1)+'">'+esc(n+" · "+t)+'</option>').join("");
 $("point").value=String(contextByAssembly(instance.value));
 updateVoteContext();
}
function seanceBanner(){
 const s=activeSeance();
 const next=seances().filter(x=>x.statut!=="terminee"&&x.date>=fileDate()).sort((a,b)=>a.date.localeCompare(b.date))[0];
 if(s)return '<a class="row seance-banner is-active" href="#seance/'+esc(s.id)+'"><small>Séance ouverte</small><strong>'+esc(s.titre||instName(s.inst))+'</strong><small>'+esc([dateLong(s.date),s.heure,s.lieu].filter(Boolean).join(" · "))+'</small></a>';
 return '<a class="row seance-banner" href="#seances"><small>'+(next?"Prochaine séance : "+esc(instName(next.inst)+", "+dateLong(next.date)):"Aucune séance ouverte")+'</small><strong>Planifier ou ouvrir une séance</strong></a>';
}
function home(){return seanceBanner()+'<div class="hero">'+lead("Mon assemblée")+searchBox()+'</div><div class="desks">'+[
 ["Préparer","Vérifier la convocation, le quorum et l’ordre du jour.","preparer"],
 ["Piloter","Choisir un geste ou répondre à une intervention.","direct"],
 ["Faire le suivi","Retrouver les décisions et les mandats à exécuter.","suivi"]].map(([n,d,k])=>row(n,k,d)).join("")+'</div>'+
 '<div class="shelf">'+row("Répertoire des interventions","catalogue")+row("Hiérarchie des règles","sources")+'</div>';}
function agendaMotion(t){const q=normalize(t);if(/quorum|appel des membres|appel des dirigeants/.test(q))return "I10";if(/ajournement/.test(q))return "M15";if(/ordre du jour/.test(q))return "M19";if(/proces verbal/.test(q))return "I17";if(/avis de motion/.test(q))return "I09";if(/rapport/.test(q))return "I02";return "I18";}
function checkRow(i,t,p,s,id,point){
  const checked=byAssembly("checked",[]).includes(i);
  return '<div class="task">'+fold(t,'<h3>Présidence</h3><p>'+esc(p)+'</p><h3>Secrétaire archiviste</h3><p>'+esc(s)+'</p>'+row("Consulter la procédure","fiche/"+id)+(point?'<button class="primary" data-point="'+point+'">Piloter ce point</button>':'')+'<label class="check"><input type="checkbox" data-step="'+i+'" '+(checked?"checked":"")+'>Étape faite</label>')+'<span class="tick" aria-label="'+(checked?"Étape faite":"À faire")+'">'+(checked?"✓":"")+'</span></div>';
}
function prepare(){const a=current();const s=activeSeance();return lead("Préparer l’assemblée",a.name+(s?" · "+dateLong(s.date):""))+'<div class="shelf">'+(s?row("Modifier la séance et importer l’ordre du jour","seance/"+s.id,[s.heure,s.lieu].filter(Boolean).join(" · ")||"Avis de convocation Word ou PDF"):row("Planifier ou ouvrir une séance","seances","Type, date, heure, lieu et ordre du jour"))+row("Appel des membres du Conseil exécutif","appel","Présents, absents et invités")+'</div>'+'<section class="paper">'+
 fold("Convocation et mandat","<h3>Convocation</h3><p>"+esc(a.notice)+"</p><h3>Compétence</h3><p>"+esc(a.mandate)+"</p>"+hint("S&R du 301 · art. "+a.ref),true)+
 fold("Quorum et personnes habilitées","<p>"+esc(quorumRule(a))+"</p><p>"+esc(a.voters)+"</p>"+row("Vérifier le quorum","fiche/I10"))+
 fold("Contrôles avant l’ouverture",DATA.opening.map(([t,p,s],i)=>checkRow(i,t,p,s,["I18","I14","I10","I16"][i])).join(""))+'</section>'+
 agendaAddForm()+'<h2>Ordre du jour</h2>'+hint((s?.agenda?.length?"Ordre du jour importé pour cette séance":"Article "+a.order)+" · Ouvre le point que tu veux préparer.")+(a.id.startsWith("C")?"":hint("Vérifier aussi la concordance avec l’annexe B.6.1 du SCFP, dont la reconnaissance du territoire et l’Énoncé sur l’égalité, ainsi que toute dérogation approuvée applicable."))+'<div class="paper">'+agenda().map(([n,t],i)=>checkRow(DATA.opening.length+i,n+". "+t,...agendaRoles(t),agendaMotion(t),i+1)).join("")+'</div>';}
function stagePicker(stage){
 return '<div class="stage-picker" role="group" aria-label="Étape en cours">'+[...phase.options].filter(o=>o.value).map(o=>'<button type="button" data-stage-pick="'+o.value+'" aria-pressed="'+(o.value===stage)+'">'+esc(o.text)+'</button>').join("")+'</div>';
}
function pilot(){const stage=phase.value, feedback=byAssembly("feedback","");
 const options=stageActions[stage]||stageActions[""];
 const next=stage==="pending"&&feedback.startsWith("Amendement")?"voteFond":stage==="amendment"&&feedback.startsWith("Sous-amendement")?"voteAmend":null;
 const chairEntry = guideState.role==="chair" ? '<div class="chair-entry">'+row(chairTitle,"presidence","Choisir quoi dire et qui décide, selon l’étape du débat.")+'</div>' : "";
 return lead("Piloter l’assemblée")+switchRole()+chairEntry+'<div class="now"><p class="eyebrow">Étape en cours · touche pour changer</p>'+stagePicker(stage)+(contextByAssembly(instance.value)?hint(pointName())+(/^appel/.test(normalize(pointName()))?row("Faire l’appel des membres du Conseil exécutif","appel",(c=>c.present+" présent"+(c.present>1?"s":"")+", "+c.absent+" absent"+(c.absent>1?"s":"")+", "+c.pending+" à cocher")(appelCounts())):""):"")+phaseButton()+(voteTarget()?hint("Texte mis aux voix : "+voteTexts[voteTarget()]):"")+(procedureState().appeal?row("Appel de conduite en suspens","fiche/I07"):"")+(procedureState().referral?row("Renvoi pendant","fiche/mandatRenvoi"):"")+(procedureState().prealable?row("Question préalable pendante","fiche/resultatPrealable"):"")+(feedback?hint(feedback):"")+(next?row("Traiter maintenant "+(next==="voteFond"?"la principale":"l’amendement"),"fiche/"+next):"")+'</div><h2>'+(guideState.role==="chair"?"Que se passe-t-il ?":"Que puis-je faire ?")+'</h2>'+
 actions(options.map(([n,id])=>[guideState.role==="chair"&&liveLabels[id]?liveLabel(id,"chair"):n,id]))+
 speakersPanel()+'<div class="shelf"><button class="secondary" type="button" data-timer>Minuteur 2 min</button>'+row("Calculer un seuil de vote","seuil")+row("Orienter ou contrer une action","tactique")+row("Voir les interventions à ce stade","possibles")+row("Traiter une interruption","fiche/incident")+'</div>'+agendaAddForm()+liveDraftPanel();}
function tactics(){
 const set=manoeuvres[phase.value]||manoeuvres.pending;
 return backLink()+lead("Orienter ou contrer une action",phase.value?phaseLabel():"Choisis l’étape pour adapter les options.")+phaseButton()+switchRole()+
 '<h2>'+(guideState.role==="act"?"Quel effet cherches-tu ?":"Quelle manœuvre observes-tu ?")+'</h2>'+
 (guideState.role==="chair"?row(chairTitle,"presidence"):"")+actions(set.map(([goal,heard,id])=>[guideState.role==="act"?goal:heard,id]))+row("Explorer tous les gestes","possibles");
}
function catalogue(byStage=false){
 const pool=byStage||!family?Object.keys(liveLabels):liveGroups[family][1].split(" ");
 const ids=pool.filter(id=>liveScope(id,current()));
 const list=arr=>actions(arr.map(id=>[nameOf(id),id]));
 if(byStage){const top=(liveMoments[phase.value]||liveMoments[""]).filter(id=>liveScope(id,current())&&!guideGuard(id,phase.value,current()));const blocked=ids.filter(id=>guideGuard(id,phase.value,current()));const rest=ids.filter(id=>!blocked.includes(id)&&!top.includes(id));
 return backLink()+lead("Interventions à ce stade",phaseLabel())+phaseButton()+'<h2>À examiner en premier</h2>'+list(top)+fold("Autres gestes à examiner ("+rest.length+")",list(rest))+fold("Stade ou conditions à revoir ("+blocked.length+")",list(blocked));}
 return lead("Répertoire des interventions")+'<label>Famille<select id="family"><option value="">Toutes les familles</option>'+Object.entries(liveGroups).map(([k,[t]])=>'<option value="'+k+'" '+(k===family?"selected":"")+'>'+esc(t)+'</option>').join("")+'</select></label>'+hint(ids.length+" entrées pour cette sélection")+list(ids);
}
function explain(m,why){
 const localPart=m.ref.split(/Bourinot|SCFP A\.|Code du travail/i)[0];
 const ids=[...new Set(localPart.match(/\d+\.\d+(?:\.\d+)?/g)||[])].filter(k=>localArticles[k]);
 const lines=ids.map(k=>row("Lire l’article "+k,"article/"+k)).join("");
 return fold("Règles et sources",'<p>'+esc(m.ref)+'</p>'+lines+hint(hierarchy301)+row("Ouvrir les documents de référence","sources"));
}
function card(id){
 if(!(Object.hasOwn(liveTrees,id)||Object.hasOwn(liveLabels,id)||Object.hasOwn(liveExtras,id)))return lead("Fiche introuvable")+row("Parcourir le répertoire","catalogue");
 const tree=liveTrees[id], saved=byAssembly("interrompu","");
 const toolbar='<div class="tools">'+backLink()+switchRole()+'</div>';
 if(tree&&!liveScope(id,current()))return toolbar+lead(tree.name)+"<p>Ce cas concerne le Conseil syndical.</p>"+'<button class="primary" data-council>Ouvrir pour le Conseil syndical</button>';
 let body;
 if(tree){
 body=lead(tree.name)+'<section class="branch"><h2>'+esc(tree.question)+'</h2>'+procedureChoices(tree.choices.filter(([,t])=>liveScope(t,current())))+'</section>';}
 else body='<article class="decision">'+liveCard(id)+'</article>';
 return toolbar+(id==="blocage"&&guideState.role==="chair"?row(chairTitle,"presidence"):"")+body+'<div class="shelf">'+(saved?'<button class="secondary" data-resume>Reprendre le parcours interrompu</button>':id!=="incident"?'<button class="secondary" data-interrupt>Traiter une interruption</button>':"")+row("Autre intervention","direct")+'</div>';
}
function scopeSearch(q){
 const a=current(),normal=normalize(q);
 if(!q.trim())return row("Parcourir les interventions","catalogue")+row("Consulter les documents","sources");
 const nums=q.match(/\b\d+\.\d+(?:\.\d+)?\b/g)||[];
 const articles=[...new Set(nums)].filter(k=>localArticles[k]);
 const matches=searchGuide(q,a,guideState.role);
 const info=[];
 if(/deux tiers|2 3|abstention|seuil|combien de voix|majorite simple/.test(normal)){
   const calc=/politique.{0,30}depenses|enterin/.test(normal)&&a.id==="AGA"?"depensesAGA":/renvoi|referer/.test(normal)&&a.id==="CS"?"renvoiCS":/prealable|clor/.test(normal)?"prealable":/ajour/.test(normal)?"ajournement":/secret/.test(normal)?"secret":/revok|revoqu|revocation/.test(normal)?"revocation":"ordinaire";
   info.push(["Calculer le seuil d’un vote","Choisir la base du scrutin.","seuil/"+calc]);
 }
 if(/convocation|qui convoque|delai.{0,30}avis/.test(normal))info.push(["Convocation",a.notice,"preparer"]);
 if(/quorum|combien de membres|combien de personnes/.test(normal))info.push(["Quorum de cette instance",quorumRule(a),"fiche/I10"]);
 if(/ordre du jour|deroule/.test(normal))info.push(["Ordre du jour",a.name,"preparer"]);
 if(/qui (peut |a le droit de )?vote|droit de vote/.test(normal))info.push(["Droit de vote",a.voters,"preparer"]);
 if(/pirater|controler l assemblee|contrer une action|manoeuvre|man uvre/.test(normal))info.unshift(["Orienter ou contrer une action","Choisir le geste selon le stade du débat.","tactique"]);
 info.unshift(...chairSearch(normal,matches));
 const threshold=matches.length>0||info.length>0||articles.length>0;
 return '<div aria-live="polite">'+(threshold?'<h2>Résultats</h2>':'<h2>Aucune correspondance</h2><p>Essaie les paroles du membre, l’effet recherché ou un numéro d’article.</p>')+'</div>'+
 info.map(([l,d,k])=>row(l,k,d)).join("")+articles.map(k=>row("Article "+k,"article/"+k,localArticles[k].slice(0,95)+"…")).join("")+
 actions(matches.slice(0,5).map(id=>[nameOf(id),id]))+
 (matches.length>5?fold("Autres résultats ("+(matches.length-5)+")",actions(matches.slice(5).map(id=>[nameOf(id),id]))):"")+
 '<div class="shelf">'+row("Voir toutes les interventions","catalogue")+'<button class="link" data-chat-bridge>Préparer la question pour ChatGPT</button></div>';
}
function searchPage(){return lead("Rechercher")+searchBox(true)+'<div id="matches">'+scopeSearch(searchText)+'</div>';}
function sources(){
 const articles=Object.keys(localArticles).map(k=>'<option value="'+k+'">Article '+k+'</option>').join("");
 const rule=localRule?.assembly===instance.value?localRule:null;
 return lead("Sources et règles","Pour chaque intervention, commence par le texte qui régit l’instance.")+
 '<div class="paper documents">'+docs.map(([title,desc,file],i)=>'<div><span>'+String(i+1).padStart(2,"0")+'</span><div>'+official(file,title)+hint(desc)+'</div></div>').join("")+'</div>'+
 '<p>'+esc(hierarchy301)+'</p><label>Lire un article du 301<select id="article-select"><option value="">Choisir un article</option>'+articles+'</select></label>'+
 fold("Ajouter une note statutaire à la séance",'<form id="rule-form"><label>Intervention<select name="id">'+Object.keys(liveLabels).map(id=>'<option '+(rule?.id===id?"selected":"")+' value="'+id+'">'+esc(nameOf(id))+'</option>').join("")+'</select></label><label>Article, édition ou provenance<input name="source" required maxlength="240" value="'+esc(rule?.source||"")+'"></label><label>Champ d’application<input name="scope" required maxlength="240" value="'+esc(rule?.scope||"")+'"></label><label>Texte exact<textarea required maxlength="3500" name="text">'+esc(rule?.text||"")+'</textarea></label>'+hint("La note s’affiche à côté des conditions de la fiche. Si les textes divergent, faire déterminer la règle applicable avant la proclamation.")+'<button class="primary">Enregistrer la note</button></form>'+(rule?'<button class="link" data-rule-clear>Retirer l’extrait</button>':'')+'<p id="rule-status" role="status"></p>')+
 fold("Aide-mémoire et outils du SCFP",official("aide-memoire","Bourinot en un clin d’œil")+hint("Tableau générique, non adopté par le 301. Il diverge du 301 sur la question préalable (au 301 : deux tiers, sans débat, le débat reprend si elle échoue, 16.15), l’ajournement (deux tiers, 16.16) et l’amendement (au 301, il peut changer la nature de la proposition s’il reste dans le sujet, 16.13). Le Code Morin, le code Lespérance et les Robert’s Rules ne s’appliquent pas au 301.")+guideReferences.map(([n,d,u])=>'<p><a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(n)+'</a><br>'+esc(d)+'</p>').join(""));
}
function articlePage(k){if(!Object.hasOwn(localArticles,k))return sources();
 const related=searchGuide(k,current(),guideState.role).filter(id=>new RegExp('(?:^|[^0-9.])'+k.replaceAll('.','\\.')+'(?![0-9.])').test(liveExtras[id]?.ref||byId(id)?.ref||tactical[id]?.[9]||""));
 return backLink()+lead("Article "+k,"Statuts et règlements du 301 · Texte de référence")+'<div class="paper statute">'+esc(localArticles[k])+'</div>'+official("301","Ouvrir le document intégral")+(related.length?"<h2>Interventions liées</h2>"+actions(related.map(id=>[nameOf(id),id])):"");
}
function addEntry(entry){
 const rows=byAssembly("journal",[]), id=crypto.randomUUID(), prev=rows[0];
 if(prev&&prev.title===entry.title&&(prev.text||"")===(entry.text||"")&&prev.kind===entry.kind&&Date.now()-new Date(prev.time).getTime()<15000){toast("Déjà consigné il y a quelques secondes.");return null;}
 const snap=snapshotAssembly();
 rows.unshift({id,time:new Date().toISOString(),point:pointName(),seance:activeSeance()?.id||"",...entry});
 if(!saveAssembly("journal",rows))return null;
 lastUndo=snap;toast("Consigné : "+entry.title,true);
 return id;
}
function confirmStep(raw,label){
 const error=resultBlock(raw);
 if(error){showProcedureStatus(error);return;}
 const step=resultActions[raw],state=procedureState(), oldStage=phase.value;
 const result=raw.split(":")[1];
 const field={main:"main",amend:"amend",sub:"sub"}[step.target];
 const draft=field?readDrafts()[contextByAssembly(instance.value)]?.[field]:"";
 const who=field?readDrafts()[contextByAssembly(instance.value)]||{}:{};
 const pending=step.target==="appel"?state.appeal:step.target==="renvoi"?state.referral:step.target==="prealable"?state.prealable:step.secret?state.admission:null;
 const text=draft||pending?.text||"";
 const title=label.trim();
 const rule=step.secret?"secret":step.adjourn?"ajournement":step.target==="prealable"?"prealable":step.target==="renvoi"?"renvoiCS":null;
 const isTextVote=["main","amend","sub"].includes(step.target);
 const tallyMatches=rule?state.tally?.rule===rule:isTextVote&&state.tally?.subject===draft?.trim()&&!!draft&&!["secret","prealable","ajournement","renvoiCS"].includes(state.tally.rule);
 const tally=tallyMatches?state.tally:null;
 if(!addEntry({title,text,proposeur:who[field+"By"]||undefined,appuyeur:who[field+"Sec"]||undefined,vote:tally?"Relevé associé : "+tally.subject:undefined,relatedTally:tally?.id,kind:"Étape confirmée",stage:oldStage,result:step.outcome||result,
   target:step.target,parent:pending?.entry,quorum:pending?.quorum}))return;
 if(tally)delete state.tally;
 if(raw==="@autreQuestionExaminee")saveAssembly("ajournementQuestion",false);
 if(raw==="@ajournementRejete")saveAssembly("ajournementQuestion",true);
 if(step.stage==="paused"){
   pauseContext();
   if(state.appeal)state.appeal={...state.appeal,quorum:null};
 }
 if(step.target==="appel"){
   state.vote=pending.vote;
   state.origin=pending.origin;
   delete state.appeal;
 }
 if(step.target==="renvoi")delete state.referral;
 if(step.target==="prealable"){delete state.prealable;state.cloture=raw==="@prealableOui";}
 if(step.target==="main")delete state.cloture;
 if(step.secret)state.admission={...state.admission,secretApproved:raw==="@secretOui"};
 if(result==="amOui")saveAssembly("amended",true);
 if(["before","after","opening"].includes(step.stage))saveAssembly("amended",false);
 if(["before","after","opening","closed"].includes(step.stage)){delete state.admission;delete state.cloture;}
 if(step.openVote){state.vote=step.openVote;state.origin="pending";}
 else if(step.stage&&step.stage!=="paused"){delete state.vote;delete state.origin;}
 saveAssembly("procedure",state);
 if(step.resume)setPhase(pending.stage);
 else if(step.stage)setPhase(step.stage);
 saveAssembly("feedback",liveFeedback[result]||title);
 showProcedureStatus("");
 go(step.resume?"fiche/reprendreDebat":(step.next||"direct"));
}
function resumeMeeting(){
 const stage=byAssembly("avantPause","");
 if(phase.value!=="paused"||!stage||stage==="paused"){showProcedureStatus("Le stade de reprise doit être établi.");return;}
 if(!addEntry({title:"Reprise après vérification du quorum",kind:"Contrôle de procédure",stage}))return;
 saveAssembly("avantPause","");
 setPhase(stage);
 go(procedureState().appeal?"fiche/I10":"direct");
}
function journalHtml(rows,readonly=false){
 return rows.length?rows.map(r=>'<article class="entry"><div class="stamp">'+esc(when(r.time))+' · '+esc(r.point)+'</div><h3>'+esc(r.title)+'</h3>'+(r.text?'<p>'+esc(r.text)+'</p>':'')+(r.proposeur||r.appuyeur?hint([r.proposeur&&"Proposé par "+r.proposeur,r.appuyeur&&"Appuyé par "+r.appuyeur].filter(Boolean).join(" · ")):"")+(r.owner||r.due?hint([r.owner,r.due].filter(Boolean).join(" · ")):"")+(r.kind==="Mandat"?(readonly?hint(r.done?"Terminé":"À faire"):'<label class="check"><input type="checkbox" data-done="'+esc(r.id)+'" '+(r.done?"checked":"")+'>Mandat terminé</label>'):"")+(readonly?"":'<button type="button" class="link danger small" data-del-entry="'+esc(r.id)+'">Supprimer</button>')+'</article>').join(""):hint("Les décisions et mandats consignés pendant la séance apparaissent ici.");
}
function historical(){
 const list=histories.filter(h=>h.assembly===instance.value);
 return list.length?list.map(h=>fold(h.messages?.[0]?.question||"Question", (h.messages||[]).map(m=>'<p><strong>'+esc(m.question)+'</strong></p><p>'+esc(m.result?.summary||m.result?.headline||m.result?.clarify||"")+'</p>'+actions((m.result?.ids||[]).filter(liveKnown).map(id=>[nameOf(id),id]))).join("")+'<button data-delete-history="'+esc(h.id)+'" class="link">Supprimer cette conversation</button>')).join(""):hint("Aucune question enregistrée pour cette instance.");
}
function follow(){
 const rows=byAssembly("journal",[]),archives=byAssembly("archives",[]),notes=byAssembly("notes","");
 return lead("Suivi de l’assemblée",current().name)+
 '<div class="paper">'+fold("Consigner une décision ou un mandat",'<form id="entry-form"><label>Type<select name="kind"><option>Décision</option><option>Mandat</option><option>Note au procès-verbal</option><option>Rectification documentaire</option></select></label><label>Décision, action ou rectification<textarea name="title" required maxlength="2500"></textarea></label><label>Pour une rectification, heure ou moment réel</label><input aria-label="Moment réel" name="moment" maxlength="100"><label>Pour une rectification, source du relevé</label><input aria-label="Source du relevé" name="provenance" maxlength="350"><p id="entry-status" role="status"></p><div class="cols"><label>Proposé par<input name="proposeur" list="noms-301" maxlength="80"></label><label>Appuyé par<input name="appuyeur" list="noms-301" maxlength="80"></label></div>'+namesDatalist()+'<div class="cols"><label>Responsable<input name="owner" maxlength="100"></label><label>Échéance<input type="date" name="due"></label></div><button class="primary">Consigner</button></form>',!rows.length)+'</div>'+
 '<h2>Journal de séance</h2>'+journalHtml(rows)+fold("Notes du secrétaire archiviste",'<label>Notes<textarea id="notes" maxlength="20000">'+esc(notes)+'</textarea></label>')+
 fold("Contrôles de clôture",DATA.closing.map(([t,p,s],i)=>checkRow(DATA.opening.length+agenda().length+i,t,p,s,["V01","M15","I17"][i])).join(""))+
 fold("Séances précédentes ("+archives.length+")",archives.map((s,ai)=>fold((s.seance?(s.seance.titre||dateLong(s.seance.date))+" · ":"")+"archivée le "+when(s.time),archiveTools(ai)+journalHtml(s.rows,true)+(s.notes?'<p>'+esc(s.notes)+'</p>':"")+Object.entries(s.drafts||{}).map(([n,d])=>fold((s.agenda||agenda())[Number(n)-1]?.[1]||"Textes sans point",Object.entries(d).map(([k,v])=>'<p><strong>'+esc(draftLabel(k))+'</strong> '+esc(v)+'</p>').join(""))).join(""))).join("")||hint("Aucune séance archivée."))+
 fold("Questions enregistrées",historical())+exportPanel()+'<div class="shelf"><button class="secondary" data-new>Terminer et archiver la séance</button></div>';
}
let activeRoute="",previousRoutes=[];
function render(focus=false){
 context();
 const [page,id]=routeInfo();
 const pages={partage:()=>partagePage(),appel:appelPage,seances:seancesPage,seance:()=>seancePage(id),accueil:home,preparer:prepare,direct:pilot,suivi:follow,recherche:searchPage,catalogue:catalogue,possibles:()=>catalogue(true),tactique:tactics,presidence:()=>chairPage(id),seuil:()=>votePage(id),sources,article:()=>articlePage(id),fiche:()=>card(id),historique:()=>lead("Questions enregistrées")+historical()};
 const active={partage:"accueil",appel:"preparer",seances:"preparer",seance:"preparer",seuil:"direct",presidence:"direct",fiche:"direct",tactique:"direct",possibles:"direct",historique:"suivi",article:"sources",catalogue:"recherche"}[page]||page;
 document.querySelectorAll("header a, nav a").forEach(el=>{if(el.hash==="#"+active)el.setAttribute("aria-current","page");else el.removeAttribute("aria-current");});
 view.innerHTML=Object.hasOwn(pages,page)?pages[page]():home();
 if(page==="seuil")describeVoteRule();
 view.querySelector('.stage-picker [aria-pressed="true"]')?.scrollIntoView({block:"nearest",inline:"center"});
 const pause=byAssembly("avantPause","");
 if(page==="direct"&&phase.value==="paused"&&pause&&pause!=="paused"&&Object.hasOwn(stageActions,pause))view.querySelector(".now").insertAdjacentHTML("beforeend",'<button class="secondary" data-restart>Quorum vérifié · reprendre les travaux</button>');
 renderPane();
 if(focus){const heading=view.querySelector("h1,h2");if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}window.scrollTo(0,0);}
}
function rememberQuestion(q){
 if(!q||histories.some(h=>h.assembly===instance.value&&h.messages?.[0]?.question===q))return;
 thread=crypto.randomUUID();
 const result={ids:searchGuide(q,current(),guideState.role).slice(0,4)};
 histories.unshift({id:thread,assembly:instance.value,messages:[{question:q,result,phase:phase.value,date:new Date().toISOString()}]});save("histories",histories);
}
function resetMeeting(){
 if(!confirm("Terminer et archiver cette séance (journal, notes et textes), puis repartir à neuf ?"))return;
 if(archiveJournal()){toast("Séance archivée. Tu la retrouves dans Suivi.");go("seances");}
}
function selectPoint(n){
 const old=contextByAssembly(instance.value);
 if(old===n)return;
 const stages=byAssembly("pointsContext",{});
 stages[old]={phase:phase.value,feedback:byAssembly("feedback",""),amended:byAssembly("amended",false),pause:byAssembly("avantPause",""),procedure:procedureState(),interrupted:byAssembly("interrompu","")};
 saveAssembly("pointsContext",stages);saveAssembly("active",n);
 const restored=stages[n]||{};setPhase(restored.phase||"");saveAssembly("feedback",restored.feedback||"");saveAssembly("amended",!!restored.amended);saveAssembly("avantPause",restored.pause||"");saveAssembly("interrompu",restored.interrupted||"");saveAssembly("procedure",restored.procedure||{});
}
function chooseInstance(){save("instance",instance.value);setPhase(byAssembly("phase",""));thread=null;topic=null;render();}
instance.addEventListener("change",chooseInstance);
phase.addEventListener("change",()=>chooseStage(phase.value));
$("vote-target").addEventListener("change",e=>{
 const state=procedureState();
 if(phase.value!=="vote"||!voteChoicesFor(state.origin,state).includes(e.target.value))return;
 state.vote=e.target.value;saveAssembly("procedure",state);render();
});
$("point").addEventListener("change",e=>{selectPoint(Number(e.target.value));render();});
$("context-open").onclick=()=>$("context").showModal();
view.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;
 const d=b.dataset;
 if("back" in d){if(previousRoutes.length){const to=previousRoutes.pop();activeRoute="";go(to);}else go("direct");return;}
 if("context" in d){$("context").showModal();return;}
 if(d.stagePick!==undefined){if(d.stagePick!==phase.value)chooseStage(d.stagePick);const msg=$("storage-status").textContent;if(msg)window.scrollTo({top:0,behavior:"smooth"});return;}
 if(d.role){guideState.role=d.role;save("guideRole",d.role);render();view.querySelector('[data-role="'+d.role+'"]')?.focus();return;}
 if(d.chairCard&&liveKnown(d.chairCard)){guideState.role="chair";save("guideRole","chair");go("fiche/"+d.chairCard);return;}
 if(d.go){
  if(d.go.startsWith("@")){confirmStep(d.go,b.querySelector("span")?.textContent||b.textContent);return;}
  if(liveKnown(d.go))go("fiche/"+d.go);return;
 }
 if(d.point){const point=Number(d.point);selectPoint(point);go("direct");return;}
 if("council" in d){instance.value="CS";chooseInstance();return;}
 if("interrupt" in d){saveAssembly("interrompu",routeInfo()[1]);go("fiche/incident");return;}
 if("resume" in d){const path=byAssembly("interrompu","");saveAssembly("interrompu","");go(liveKnown(path)?"fiche/"+path:"direct");return;}
 if("restart" in d){resumeMeeting();return;}
 if("new" in d){resetMeeting();return;}
 if("ruleClear" in d){changeRule(null);render();return;}
 if(d.deleteHistory&&confirm("Supprimer cette conversation de cet appareil ?")){histories=histories.filter(h=>h.id!==d.deleteHistory);save("histories",histories);render();}
});
view.addEventListener("input",e=>{
 const el=e.target;
 if(el.id==="query"&&$("matches")){searchText=el.value;$("matches").innerHTML=scopeSearch(searchText);}
 if(el.closest("#vote-calculator"))$("vote-result").textContent="";
 if(el.id==="notes")saveAssembly("notes",el.value);
 if(el.dataset.draft)updateDraft(el.dataset.draft,el.value);
});
view.addEventListener("change",e=>{
 const el=e.target;
 if(el.id==="vote-rule"){describeVoteRule();return;}
 if(el.id==="family"){family=el.value;render();return;}
 if(el.id==="article-select"&&el.value){go("article/"+el.value);return;}
 if(el.dataset.step!==undefined){const idx=Number(el.dataset.step),checked=new Set(byAssembly("checked",[]));el.checked?checked.add(idx):checked.delete(idx);saveAssembly("checked",[...checked]);const tick=el.closest(".task")?.querySelector(".tick");if(tick){tick.textContent=el.checked?"✓":"";tick.setAttribute("aria-label",el.checked?"Étape faite":"À faire");}}
 if(el.dataset.done){const rows=byAssembly("journal",[]);const row=rows.find(r=>r.id===el.dataset.done);if(row){row.done=el.checked;saveAssembly("journal",rows);}}
});
view.addEventListener("submit",e=>{
 e.preventDefault();const form=e.target;
 if(form.hasAttribute("data-search")){searchText=$("query").value.trim();lastQuestion=searchText;rememberQuestion(searchText);go("recherche");return;}
 const values=Object.fromEntries(new FormData(form));
 if(form.id==="vote-calculator"){showVoteCalculation(values,e.submitter?.value==="record");return;}
 if(form.dataset.procedure){recordProcedure(form.dataset.procedure,values.statement?.trim(),e.submitter?.value,values.mode);return;}
 if(form.id==="entry-form"&&values.title.trim()){
   const state=procedureState();
   const historical=values.kind==="Rectification documentaire";
   const error=historical&&(!values.moment.trim()||!values.provenance.trim())?"Indique le moment réel et la source qui établit la rectification.":
     values.kind==="Décision"&&(!activeStage()||["pending","vote","amendment","subamendment"].includes(phase.value)||state.appeal||state.prealable||state.referral)?"Utilise le parcours du texte pendant pour consigner son résultat, ou la rectification documentaire pour une décision antérieure.":"";
   if(error){$("entry-status").textContent=error;return;}
   if(addEntry({...values,title:values.title.trim(),text:historical?"Moment réel : "+values.moment.trim()+" · Source : "+values.provenance.trim():""}))render();
   return;
 }
 if(form.id==="rule-form"){if(!values.text.trim()||!values.source.trim()||!values.scope.trim())return;changeRule({...values,assembly:instance.value});$("rule-status").textContent="Note enregistrée à côté des conditions de la fiche.";if(!view.querySelector("[data-rule-clear]"))$("rule-status").insertAdjacentHTML("afterend",'<button class="link" data-rule-clear>Retirer l’extrait</button>');}

});
view.addEventListener("toggle",e=>{if(e.target.matches(".guide-drafts")&&!e.target.open&&routeInfo()[0]==="fiche")render();},true);
window.addEventListener("hashchange",()=>{const dest=location.hash.slice(1)||"accueil";if(activeRoute&&activeRoute!==dest)previousRoutes.push(activeRoute);activeRoute=dest;render(true);});
activeRoute=location.hash.slice(1)||"accueil";render();
