const voteRules = {
  ordinaire: ["Décision ordinaire", "16.10", "Membres actifs présents exerçant leur droit de vote", false, false],
  prealable: ["Question préalable", "16.15", "Membres actifs présents", true, true],
  ajournement: ["Ajournement", "16.16", "Membres actifs présents", true, true],
  secret: ["Demande de scrutin secret", "16.10", "Membres actifs présents", true, false],
  revocation: ["Révocation d’une décision d’AG", "16.12", "Membres actifs présents", true, true],
  reglements: ["Amendement statutaire ordinaire", "17.02", "Membres actifs présents exerçant leur droit de vote (B)", false, true],
  concordance: ["Concordance statutaire exceptionnelle", "17.02", "Membres actifs présents (C)", true, true],
  renvoiCS: ["Renvoi par le Conseil syndical", "14.01", "Membres présents du Conseil syndical", true, false],
  depensesAGA: ["Entérinement de la politique de dépenses en AGA", "8.01", "Membres actifs présents exerçant leur droit de vote", false, true],
  agenda: ["Écart à l’ordre du jour adopté", "16.04", "Membres actifs présents", true, false],
  decorum: ["Mesure pour refus d’obtempérer", "16.05.2", "Membres actifs présents", true, false]
};

function assessVote(key, base, yes, no, abstentions, invalid) {
  if (!Object.hasOwn(voteRules, key)) return {error:"Choisis l’objet du vote."};
  const [, , , onPresence, twoThirds] = voteRules[key];
  if (![base,yes,no,abstentions,invalid].every(n=>Number.isSafeInteger(n) && n>=0 && n<=1e9) || !base) {
    return {error:"Saisis des nombres entiers valides et une base supérieure à zéro."};
  }
  if (yes+no>base || (onPresence && yes+no+abstentions+invalid>base)) {
    return {error:"Les décomptes dépassent la base saisie. Vérifie les nombres."};
  }
  const minimum = twoThirds ? Math.ceil(2*base/3) : Math.floor(base/2)+1;
  return {minimum, met:yes>=minimum, tie:yes===no && yes>0};
}

function voteRuleAvailable(key) {
  return key==="renvoiCS"?current().id==="CS":key==="depensesAGA"?current().id==="AGA":true;
}

function votePage(key) {
  const chosen = Object.hasOwn(voteRules,key)&&voteRuleAvailable(key) ? key : "ordinaire";
  const available=Object.entries(voteRules).filter(([id])=>voteRuleAvailable(id));
  const labels = [["base","Nombre dans la base confirmée"],["yes","Pour"],["no","Contre"],["abstentions","Abstentions, si relevées"],["invalid","Bulletins nuls, s’il y a lieu"]];
  return backLink()+lead("Calculer le seuil d’un vote",current().name)+
    '<section class="paper"><form id="vote-calculator"><label>Objet du vote<select id="vote-rule" name="rule">'+
    available.map(([id,[name]])=>'<option value="'+id+'" '+(id===chosen?'selected':'')+'>'+esc(name)+'</option>').join("")+
    '</select></label><div id="vote-basis"></div>'+
    '<label>Texte ou objet précis pour le relevé<input name="subject" maxlength="250"></label>'+
    '<div class="cols"><label>Membres de l’instance<input name="members" type="number" inputmode="numeric" min="0" max="1000000000" step="1"></label><label>Actifs habilités présents<input name="eligible" type="number" inputmode="numeric" min="0" max="1000000000" step="1"></label><label>Personnes ayant exercé le droit de vote<input name="exercised" type="number" inputmode="numeric" min="0" max="1000000000" step="1"></label></div><div class="cols">'+labels.map(([name,label])=>
    '<label>'+label+'<input name="'+name+'" type="number" inputmode="numeric" min="'+(name==="base"?1:0)+'" max="1000000000" step="1" '+(name==="base"||name==="yes"?'required':'')+'></label>').join("")+
    '</div><label>Source du relevé, règle particulière ou écarts expliqués<input name="explanation" maxlength="400"></label>'+
    '<button class="primary" value="calculate">Calculer le seuil</button> <button class="secondary" value="record">Consigner le relevé</button><p id="vote-result" role="status"></p></form></section>'+
    fold("Habilitation, quorum et règles spéciales",hint(quorumRule(current()))+hint(current().voters)+
    hint("Confirmer la base pour ce point et vérifier toute règle spéciale à l’instance ou à l’objet. Pour une base liée à l’exercice du droit de vote, faire confirmer le traitement des abstentions et des bulletins nuls. Le calcul indique le seuil arithmétique avant tout départage applicable.")+
    row("Vérifier le quorum","fiche/I10")+row("Vérifier le droit de vote","fiche/voteHabilite"),true);
}

function describeVoteRule() {
  const [,,basis,,twoThirds] = voteRules[$("vote-rule").value];
  const [,ref] = voteRules[$("vote-rule").value];
  $("vote-basis").innerHTML=hint(basis+" · "+(twoThirds?"Deux tiers":"Plus de la moitié"))+row("Lire l’article "+ref,"article/"+ref);
  $("vote-result").textContent="";
}

function showVoteCalculation(values, record=false) {
  const output=$("vote-result");
  if(!voteRuleAvailable(values.rule)){output.textContent="Cette règle vise une autre instance.";return;}
  const result=assessVote(values.rule,...["base","yes","no","abstentions","invalid"].map(k=>Number(values[k])));
  output.textContent=result.error||
    "Minimum : "+result.minimum+" voix pour. Seuil "+(result.met?"atteint":"non atteint")+" avec "+values.yes+" voix pour."+
    (result.tie?" Égalité des voix : vérifier l’article 16.09 et la règle particulière du scrutin.":"");
  if(!record||result.error)return;
  const subject=values.subject.trim(), source=values.explanation.trim();
  if(!activeStage()){output.textContent="Pour vérifier un vote antérieur, utilise la rectification documentaire avec le relevé original.";return;}
  if(!subject||!source){output.textContent="Indique le texte ou l’objet précis et la source du relevé.";return;}
  const [label,article,basis]=voteRules[values.rule];
  const population=[["members","Membres de l’instance"],["eligible","Actifs habilités présents"],["exercised","Droit de vote exercé"]]
    .filter(([field])=>values[field]!=="").map(([field,name])=>name+" : "+values[field]).join(" · ");
  const counts=[["yes","Pour"],["no","Contre"],["abstentions","Abstentions"],["invalid","Bulletins nuls"]]
    .filter(([field])=>values[field]!=="").map(([field,name])=>name+" : "+values[field]).join(" · ");
  const text=label+" (art. "+article+") · Base confirmée : "+values.base+" — "+basis+". "+[population,counts,"Source : "+source].filter(Boolean).join(" · ");
  const journalId=addEntry({title:"Relevé de vote · "+subject,text,kind:"Relevé de vote",stage:phase.value});
  if(!journalId)return;
  const state=procedureState();
  state.tally={id:journalId,subject,rule:values.rule};
  saveAssembly("procedure",state);
  output.textContent+=" Relevé consigné. Le résultat proclamé se consigne séparément.";
}
