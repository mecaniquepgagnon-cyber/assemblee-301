function liveLabel(id, role) {
  return liveTrees[id]?.name || liveGroups[id]?.[0] || liveLabels[id]?.[role==="chair"?1:0] || liveExtras[id]?.title || id;
}
function liveKnown(id) {
  return id===liveHome || id==="tout" || Object.hasOwn(liveTrees,id) || Object.hasOwn(liveLabels,id) || Object.hasOwn(liveExtras,id) || Object.hasOwn(liveGroups,id);
}
function liveScope(id, a) {
  return !["M09","personnel","ratifier","sansRec","autreMesure"].includes(id) || a.id==="CS";
}
const colloquial={
 I10:"le monde quitte;la salle se vide;du monde est parti;combien faut il etre",I04:"on n entend rien;micro coupe;ça coupe sur teams;je n entends plus rien",
 I06:"il sacre;il crie;elle m insulte;il refuse de retirer ses paroles",M19:"varia;point divers;il manque un point",
 I07:"decision du president contestee",V04:"cinquante cinquante;autant de pour que de contre;match nul",
 V05:"mauvais compte;recompter les votes;le compte est faux",M03:"changer un mot;rajouter une condition;changer le montant",
 M04:"sous amandement;amender l amendement",M05:"retirer ma proposition;retirer sa motion",I11:"on ne sait pas sur quoi on vote",
 M14:"on vote tu;votez maintenant;la question;assez parlé",sansAppui:"pas d appuyeur;pas seconde;pas été appuyée;personne ne seconde;aucun appui",
 nonLu:"pas lu;pas été lue;pas fait la lecture;texte non lu",I17:"erreur au pv;corriger le pv",appui:"je seconde;qui appuie;appuyeur",
 voteDebout:"vote debout;doute à main levée",M15:"finir la réunion;on ferme",
 personnel:"conditions d emploi des salaries;conditions de travail des employes du syndicat;salaire des employés du 301"
};
const stopLive=new Set(normalize("un une le la les du des de d l et je j on il elle nous vous a à au aux en que qui quoi ce ça cette se sur si mon ma me mes faut fait faire demande demandeur est suis sont veut voudrais veux peut peux puis comment assemblée membre propose motion proposition").split(" "));
function liveTerms(s){return normalize(s).split(" ").filter(t=>t.length>1&&!stopLive.has(t));}
function nearLive(a,b) {
  if(Math.min(a.length,b.length)<5||Math.abs(a.length-b.length)>1)return false;
  if(a.length>b.length)return nearLive(b,a);
  let i=0,j=0,errors=0;
  while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue;}if(++errors>1)return false;
    if(a.length===b.length){if(a[i]===b[j+1]&&a[i+1]===b[j]){i++;j++;}i++;}j++;}
  return errors+b.length-j<=1;
}
let guideIndex;
function searchGuide(query,a,role){
  if(!guideIndex)guideIndex=[...new Set([...Object.keys(liveLabels),...Object.keys(liveTrees),...Object.keys(liveExtras)])].map(id=>{
    const motion=byId(id),extra=liveExtras[id],tree=liveTrees[id];
    const phrases=[...(liveLabels[id]||[]),motion?.name,extra?.title,tree?.name,tactical[id]?.[1],...(aliases[id]||"").split(";"),...(colloquial[id]||"").split(";"),...(tree?.keys||"").split(";")].filter(Boolean).map(normalize);
    return {id,phrases,words:new Set(phrases.flatMap(liveTerms)),ref:extra?.ref||motion?.ref||tactical[id]?.[9]||""};
  });
  const q=normalize(query), words=[...new Set(liveTerms(query))], articles=query.match(/\d+\.\d+(?:\.\d+)?/g)||[];
  if(!q)return [];
  const rankedItems=guideIndex.map(({id,phrases,words:keywords,ref})=>{
    const exact=phrases.includes(q);
    const phrase=Math.max(0,...phrases.filter(s=>s.length>=4&&(" "+q+" ").includes(" "+s+" ")&&liveTerms(s).length).map(s=>10+liveTerms(s).length*2));
    let score=exact?70:phrase;
    let hits=0;
    for(const word of words){
      if(keywords.has(word)){score+=5;hits++;}
      else if([...keywords].some(w=>nearLive(w,word)||(word.length>=4&&(w.startsWith(word)||word.startsWith(w)&&w.length>=5)))){score+=2;hits++;}
    }
    if(hits && words.length)score+=hits/words.length*3;
    if(articles.length){const found=(ref.match(/\d+\.\d+(?:\.\d+)?/g)||[]);if(articles.some(x=>found.includes(x)))score+=55;else if(!hits&&!exact)return {id,score:0};}
    if(q===id.toLowerCase())score=120;
    if(score&&liveTrees[id])score+=3;
    if(!liveScope(id,a)&&id!=="personnel")return {id,score:0};
    return {id,score};
  }).filter(row=>row.score>0).sort((x,y)=>y.score-x.score||liveLabel(x.id,role).localeCompare(liveLabel(y.id,role),"fr"));
  const floor=Math.min(12,(rankedItems[0]?.score||0)*0.35);
  return rankedItems.filter(row=>row.score>=floor).map(row=>row.id);
}
function guideChoice(id,label,sub=""){
  return '<button type="button" class="guide-choice" data-go="'+esc(id)+'"><span>'+esc(label)+'</span>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</button>';
}
function guideList(choices){return '<div class="guide-choices">'+choices.join("")+'</div>';}
function procedureChoices(options) {
  return guideList(options.map(([label,to])=>{
    if(!to.startsWith("@"))return guideChoice(to,label);
    const error=resultBlock(to);
    return error?'<div class="notice">'+esc(label)+" · "+esc(error)+'</div>':guideChoice(to,label,"Confirmer en séance");
  }));
}
function guideGuard(id,stage,a){
  const state=procedureState();
  if(id==="V05"&&(["after","closed"].includes(stage)||(stage==="paused"&&byAssembly("avantPause","")==="after")))return ["Le résultat est déjà proclamé. Utiliser le relevé initial pour qualifier la contestation.",[["Contester le résultat proclamé","voteConteste"]]];
  if(["V02","V03","organiserSecret","modeOrdinaire"].includes(id)&&!state.admission?.admitted)
    return ["La présidence vérifie la compétence de l’instance et, s’il y a lieu, la portée de l’avis avant toute décision sur le mode de scrutin.",[["Vérifier l’objet et l’avis","I18"]]];
  if(id==="V03"&&state.admission?.mode!=="required")return ["Vérifier quel texte exige le secret pour l’objet exact. Corriger la confirmation de recevabilité si cette obligation s’applique.",[["Vérifier l’objet et l’avis","I18"]]];
  if(id==="V02"&&state.admission?.mode==="ordinary")return ["Confirmer que la demande distincte de scrutin secret est soumise à l’assemblée.",[["Revoir la confirmation de l’objet et le mode","I18"]]];
  if(id==="V02"&&state.admission?.mode==="required")
    return ["Le secret est obligatoire pour l’objet confirmé. Organiser directement le scrutin.",[["Organiser le scrutin secret","organiserSecret"]]];
  if(id==="organiserSecret"&&state.admission?.mode!=="required"&&!state.admission?.secretApproved)
    return ["Le scrutin secret suppose une obligation liée à l’objet ou une demande adoptée.",[["Vérifier ou consigner la demande de scrutin secret","V02"]]];
  if(id==="modeOrdinaire"&&(state.admission?.mode==="required"||state.admission?.secretApproved!==false))
    return ["Vérifier le mode applicable à l’objet avant de poursuivre.",[["Vérifier le mode de vote","secret"]]];
  if(id==="M14"&&state.referral)return ["Un renvoi recevable est déjà pendant. Il passe avant la question préalable sous Bourinot § 40 e).",[["Traiter le renvoi pendant","mandatRenvoi"]]];
  if(id==="M14"&&state.appeal)return ["L’appel de conduite reste pendant.",[["Traiter l’appel","I07"]]];
  if(id==="M08"&&["amendment","subamendment"].includes(stage))return ["Le texte modificatif demeure pendant. Une nouvelle proposition indépendante de renvoi attend. Faire déterminer la recevabilité et conserver tous les textes.",[["Relire le texte pendant","I11"],["Vérifier l’ordre des votes","ordreVote"]]];
  if(id==="apresPrealable"&&!state.cloture)return ["Confirmer d’abord le résultat de la question préalable. L’adoption de la clôture ouvre le vote distinct sur le fond.",[["Vérifier le résultat","resultatPrealable"]]];
  if(id==="M05"&&["after","closed","paused","vote"].includes(stage))return ["Confirmer s’il reste un texte encore indécis et intact. Une rectification d’une décision antérieure se consigne séparément.",[["Vérifier le texte et le stade","I11"]]];
  const modificationPending = ["amendment","subamendment"].includes(stage);
  if(modificationPending && ["M14","apresPrealable"].includes(id))return ["L’article 16.15 ne détaille pas cette séquence. Faire relire la modification pendante et déterminer l’ordre applicable avant de passer au vote sur la principale.",[["Vérifier la séquence","modificationPendante"]]];
  if(id==="voteDebout"&&stage==="after")return ["Le résultat est proclamé. Vérifier si la demande concerne le décompte, la transcription ou la décision de fond.",[["Traiter la contestation","voteConteste"]]];
  if(id==="M15"&&byAssembly("ajournementQuestion",false))return ["Une demande d’ajournement a été rejetée. L’article 16.16 permet de la représenter après l’examen d’une autre question.",[["Poursuivre les travaux","reprendreDebat"],["Confirmer qu’une autre question a été examinée","@autreQuestionExaminee"]]];

  if(stage==="closed" && /^(M(0[1-9]|1[1-6]|19|20)|appui|replique|renvoiVote|V0[1236]|voteSous|voteAmend|voteFond)$/.test(id))return ["La séance est levée. Consigner les suites ou préparer la prochaine assemblée.",[["Vérifier un avis futur","I09"],["Vérifier la décision antérieure","revenir"]]];
  if(id==="M05"&&byAssembly("amended",false))return ["Cette proposition a déjà été amendée. Le retrait prévu à l’article 16.11 vise un texte qui n’a pas encore été décidé ou amendé.",[["Vérifier le libellé restant","I11"],["Soulever une question de règlement","I03"]]];
  if(id==="M05"&&["amendment","subamendment"].includes(stage))return ["Un amendement est pendant. Distinguer le texte dont le retrait est demandé et vérifier les conditions de l’article 16.11 avant toute décision.",[["Faire préciser le texte","I11"]]];
  if(!liveScope(id,a))return ["Ce parcours porte sur le Conseil syndical. L’instance sélectionnée est « "+a.name+" ».",[["Vérifier la compétence de mon instance","I18"]]];
  if(id==="M08"&&["before","opening"].includes(stage))return ["La séance indique qu’aucune proposition n’est encore en débat. Un renvoi peut être présenté comme proposition principale.",[["Présenter un renvoi autonome","M07"]]];
  if(id==="M09"&&["pending","amendment","subamendment","vote"].includes(stage))return ["Le pouvoir de renvoi du CS exige aussi de vérifier le stade de la proposition (art. 14.01 et 16.11).",[["Une proposition est en débat","M08"],["Le scrutin est engagé","renvoiVote"]]];
  if(id==="M07"&&["pending","amendment","subamendment","vote"].includes(stage))return ["Un renvoi autonome suppose qu’aucune proposition ne soit pendante (art. 16.11).",[[stage==="vote"?"Vérifier le scrutin en cours":"Traiter la demande pendant le débat",stage==="vote"?"renvoiVote":"M08"]]];
  if(id==="M01"&&["pending","amendment","subamendment"].includes(stage))return ["Une proposition est déjà en débat. Vérifier si le nouveau texte est un amendement pertinent (art. 16.11 à 16.14).",[["Préciser le changement demandé","M02"],["Retirer le texte pendant","M05"]]];
  if((id==="M03"&&["amendment","subamendment"].includes(stage))||(id==="M04"&&stage==="subamendment"))return ["Un texte modificatif est déjà pendant. Identifier le texte visé avant de recevoir la modification.",[[stage==="amendment"?"Modifier l’amendement":"Identifier le texte à décider",stage==="amendment"?"M04":"ordreVote"],["Demander la lecture","I11"]]];
  if(id==="M04"&&["before","pending","opening"].includes(stage))return ["Un sous-amendement exige un amendement en débat (art. 16.14).",[["Modifier la proposition principale","M03"],["Relire le texte pendant","I11"]]];
  if(["M03","M05","M14"].includes(id)&&["before","opening"].includes(stage))return ["Ce geste suppose qu’une proposition soit déjà devant l’assemblée. Vérifier le texte et son appui (art. 16.11).",[["Déposer la proposition","M01"],["Vérifier le texte","I11"]]];
  if((id==="voteFond"&&["amendment","subamendment"].includes(stage))||(id==="voteAmend"&&stage==="subamendment"))return ["Une modification reste à décider avant de passer au texte de niveau supérieur.",[["Traiter le texte pendant",stage==="subamendment"?"voteSous":"voteAmend"],["Faire relire le libellé","I11"]]];
  if(stage==="vote"&&["M01","M02","M03","M04","M05","M07","M08","M11","M12","M14","V02","sansAppui","nonLu"].includes(id))return ["Le scrutin est engagé. Identifier le texte mis aux voix et demander une décision sur tout écart de procédure avant la proclamation.",[["Signaler l’écart précis","I03"],["Vérifier le scrutin","V05"]]];
  if(stage==="after"&&["M03","M04","M05","M08","sansAppui","nonLu","M14"].includes(id))return ["La décision a déjà été proclamée. Identifier si la contestation porte sur le vote, la décision ou son inscription au PV.",[["Identifier le recours","revenir"]]];
  if(["closed","paused"].includes(stage)&&["M01","M03","M04","M07","M14","V01","voteFond","voteAmend","voteSous"].includes(id))return ["Les travaux sont "+(stage==="closed"?"levés. Ouvrir une nouvelle séance avant de soumettre un texte.":"suspendus. Vérifier le quorum et confirmer la reprise avant de décider."),[["Vérifier le quorum","I10"]]];
  return null;
}
function displayFacts(values){
  return '<dl class="guide-facts">'+["Appui","Interruption","Débat","Amendement","Vote ou seuil"].map((label,i)=>'<div><dt>'+label+'</dt><dd>'+esc(values[i])+'</dd></div>').join("")+'</dl>';
}
function liveCard(id){
  const a=current(),{role}=guideState,ex=liveExtras[id],base=ex?.base||id,m=byId(base);
  const {card}=tacticalCard("",{ids:[base]},a,phase.value,null);
  const local=(localRule?.id===id||localRule?.id===base) && localRule.assembly===a.id;
  const condition=ex?.conditions?[...ex.conditions]:card.slice(2,7);
  if(base==="I05"&&!ex?.conditions)condition[1]="Oui (art. 16.06)";
  if(base==="V06"&&!ex?.conditions)condition[4]="Vérifier le mode et le seuil applicables";
  const name=ex?.title||(id==="M08"?"Vérifier la recevabilité du renvoi":m?.name)||card[0];
  const en=ex?.en||(id==="M03"?"Amendment":id==="V06"?"Roll-call or electronic vote":card[1]);
  const member=id==="opposition"&&phase.value==="vote"?"Je vote contre, selon le mode de scrutin annoncé.":ex?.member||memberWords[id]||card[7];
  const chair=id==="opposition"&&phase.value==="vote"?"Le scrutin est en cours. Veuillez exprimer votre vote selon le mode annoncé.":ex?.chair||DATA.say[id]||(id==="D01"?"Je vérifie qui est habilité à présider en vertu de nos statuts.":"La demande vise un report sans date. Je vérifie sa recevabilité et son effet sur le texte pendant.");
  const archival=ex?.archive||m?.outcome||(id==="D01"?"Consigner la disposition applicable et l’identité de la personne qui préside.":"Noter le texte pendant, le fondement de la décision et les conditions de reprise.");
  const source=ex?.ref||m?.ref||card[9];
  const trap=ex?.trap||((tactical[id]&&id!=="M03")?card[8]:m?.timing||card[8]);
  const guards=guideGuard(id,phase.value,a);
  const caution=!ex&&m&&/valid|confirm|identifier|vérifier/i.test(m.status);
  const quote=s=>"« "+s.replace(/^[«\s]+|[»\s]+$/g,"")+" »";
  const activeText=role==="chair"?chair:member;
  const context=id==="M19"&&urgentRule[a.id]?passages[urgentRule[a.id]]:id==="I10"||id==="sansQuorum"?quorumRule(a):id==="I18"?a.mandate:id==="V01"||id==="V03"?a.voters:null;
  const options=(liveFollow[id]||[]).filter(([,to])=>liveScope(to,a));
  if(id==="apresPrealable")options.push(["Vérifier le seuil propre au fond","voteFond"]);
  if(id==="M14"&&procedureState().prealable)options.unshift(["La question préalable est pendante","resultatPrealable"]);
  if((id==="V02"||id==="V03")&&procedureState().admission?.admitted)options.unshift(["Vérifier les personnes habilitées","voteHabilite"]);
  if(id==="V02"&&typeof procedureState().admission?.secretApproved==="boolean"){
    options.splice(0,options.length,procedureState().admission.secretApproved?["Organiser le scrutin secret","organiserSecret"]:["Appliquer le mode prévu","modeOrdinaire"]);
  }
  if(id==="I10"&&procedureState().appeal)options.splice(0,options.length,["Revenir à l’appel de conduite","I07"]);
  if(id==="M19"&&urgentRule[a.id])options.unshift(["Vérifier le sujet inscrit à l’avis","I18"]);
  const reference=explain({ref:source,timing:ex?.trap||m?.timing||trap},hierarchy301);
  const responseTips={
    M14:["Obtenir la parole, proposer la question préalable et solliciter un appui.","Recevoir la motion formelle et l’appui. Soumettre la clôture aux deux tiers des membres actifs présents. Si elle échoue, reprendre le débat."],
    M08:["Faire préciser la recevabilité avant de présenter le renvoi au vote.","Identifier le texte déjà pendant. Si le renvoi est déclaré irrecevable, garder la principale en débat et entendre tout amendement pertinent."],
    M02:["Formuler précisément le changement qui reste dans le sujet.","Demander les mots à changer. Une proposition indépendante attend que celle en débat soit décidée."],
    I03:["Nommer l’écart de procédure et demander une décision.","Faire suspendre l’intervention. Demander la règle invoquée, statuer et redonner la parole au stade atteint."],
    M04:["Préciser les mots à changer dans l’amendement.","Vérifier que le sous-amendement porte uniquement sur l’amendement et ne rétablit pas les termes déjà modifiés de la principale."],
    I11:["Demander la lecture du libellé exact et l’identification de la version de l’annexe qui fait partie de la décision.","Relire le libellé et préciser la version de toute annexe visée. Identifier les passages nécessaires à la décision avant de poursuivre."],
    I13:["Déclarer le conflit propre au point. S’abstenir de discussion et de vote selon le 18.03.","Appliquer le 18.03 à la discussion et au vote. Vérifier séparément l’effet sur le quorum."],
    M18:["Identifier si la motion a été rejetée ou si la décision a été prise hors AG. Vérifier la voie et l’avis.","Bourinot § 37 décrit l’avis préalable et les deux tiers comme usage pour le réexamen. Confirmer la règle de l’instance, l’état d’exécution et la voie avant de soumettre le fond."],
    M20:["Identifier la règle précise et le motif de la demande.","Vérifier si la règle est suspendable. L’usage de l’assentiment unanime décrit par Bourinot § 27 ne permet pas d’écarter une exigence statutaire du 301."],
    I17:["Identifier la différence entre le texte décidé et sa transcription.","Comparer le PV au texte décidé. Pour modifier la décision elle-même, vérifier le recours approprié."]
  };
  const counter=!ex&&responseTips[id]?responseTips[id][role==="chair"?1:0]:trap;
  const body='<h3>Au micro · '+(role==="chair"?"présidence":"membre")+'</h3><blockquote>'+esc(quote(liveReadText(id,role,activeText)))+'</blockquote>'+
    '<h3>Point à surveiller</h3><p>'+esc(counter)+'</p>'+fold("Recevabilité, appui et majorité",displayFacts(condition))+
    fold("Pour le secrétaire archiviste",'<p>'+esc(archival)+'</p>'+(context?hint(context):""));
  const calculators={M14:"prealable",M15:"ajournement",M17:"revocation",V01:"ordinaire",V02:"secret",V04:"ordinaire",V05:"ordinaire",modificationStatuts:"reglements",refusOrdre:"decorum"};
  const calcKey=id==="M09"&&a.id==="CS"?"renvoiCS":calculators[id];
  const calc=!guards&&calcKey?row("Calculer le seuil","seuil/"+calcKey):"";
  const ref=local?'<aside class="notice"><strong>Note statutaire de séance</strong><p>'+esc(localRule.text)+'</p>'+hint([localRule.source,localRule.scope].filter(Boolean).join(" · ")||"Provenance et portée à vérifier.")+'</aside>':"";
  const form=(!guards||["V02","V03"].includes(id))?procedureForm(id):"";
  const special=id==="journalRectification"?row("Consigner dans le suivi","suivi"):id==="voteFond"&&urgentRule[a.id]&&!procedureState().admission?.admitted?row("Confirmer la recevabilité","fiche/I18"):id==="modificationStatuts"?row("Vérifier le seuil de concordance","seuil/concordance"):"";
  return '<p class="eyebrow">Intervention</p><h1 tabindex="-1">'+esc(name)+'</h1>'+hint(en)+ref+
    (guards?'<aside class="notice"><b>À ce stade</b><p>'+esc(guards[0])+'</p></aside>'+procedureChoices(guards[1])+fold("Consulter les conditions à un autre stade",body):
      (caution?hint(m.status):"")+body)+
    '<p class="ref">'+esc(source)+'</p>'+reference+calc+form+special+
    (!guards&&options.length?'<h2>Quelle est la suite ?</h2>'+procedureChoices(options):"");
}
const draftFields={main:"Proposition principale",amend:"Amendement",sub:"Sous-amendement"};
function draftKey(){return "textes."+current().id;}
function readDrafts(){return load(draftKey(),{})||{};}
function liveDraftPanel(){
  return draftsPanelLive();
  const drafts=readDrafts()[contextByAssembly(current().id)]||{};
  return '<details class="guide-detail guide-drafts"><summary>Textes du point en cours</summary><p class="meta">Inscris les libellés à relire au micro. Après un amendement adopté, mets à jour le texte qui sera soumis.</p>'+Object.entries(draftFields).map(([k,l])=>'<label class="field">'+l+'<textarea rows="2" maxlength="6000" data-draft="'+k+'">'+esc(drafts[k]||"")+'</textarea></label>').join("")+'</details>';
}
function updateDraft(key,value){
  if(!/^(main|amend|sub)(By|Sec)?$/.test(key))return;
  const drafts=readDrafts(),point=contextByAssembly(current().id);
  drafts[point]={...drafts[point],[key]:value};save(draftKey(),drafts);
}
function liveReadText(id,role,s){
  if(role!=="chair")return s;
  const field={voteSous:"sub",voteAmend:"amend",voteFond:"main"}[id];
  if(!field)return s;
  const text=readDrafts()[contextByAssembly(current().id)]?.[field]?.trim();
  return text?s.replace(/\[texte(?: final)?\]/,()=>text):s;
}
