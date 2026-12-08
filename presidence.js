// Parcours de consultation. Seules les confirmations du journal modifient la séance.
const chairTitle = "Bloquer une proposition ou encadrer un vote";
const chairMoments = {
  depot: {name:"Avant le débat", phases:["opening","before"], cases:["competence","ordre","appui-lecture","etude","personnel-cs"]},
  debat: {name:"Proposition en débat", phases:["pending"], cases:["renvoi-pendant","report","condition","retrait","contre","parole","cloture","conclusion","ajourner","quorum","appel","personnel-cs"]},
  amendements: {name:"Amendement en débat", phases:["amendment","subamendment"], cases:["priorite","parole","quorum","appel"]},
  scrutin: {name:"Scrutin commencé", phases:["vote"], cases:["incident-vote","secret-obligatoire","compte","quorum"]},
  decision: {name:"Résultat proclamé", phases:["after"], cases:["resultat","rapport","revocation"]},
  pause: {name:"Séance suspendue", phases:["paused"], cases:["reprise"]},
  fin: {name:"Séance levée", phases:["closed"], cases:["revocation","resultat"]}
};
const chairCases = {
  competence: {
    label:"L’instance peut-elle trancher ce point ?", name:"Vérifier la compétence", en:"Jurisdiction",
    rule:"La présidence vérifie le pouvoir de l’instance avant de soumettre la proposition.", say:"Quelle décision demandez-vous et quel article permet à notre assemblée de la prendre ?",
    next:"Si l’instance est compétente, recevoir le texte. Sinon, citer la disposition et indiquer où la question peut être portée.",
    record:"Noter l’objet, la règle applicable et la décision rendue.", refs:["16.02","16.08"], card:"I18"
  },
  ordre: {
    label:"On veut voter sur un sujet absent de l’ordre du jour",name:"Faire respecter l’ordre du jour",en:"Orders of the day",
    rule:"Ordre du jour déjà adopté. Pour s’en écarter, il faut le consentement de la majorité des membres actifs présents, sous réserve des limites de l’avis de convocation.",
    say:"Quel point de l’ordre du jour couvre cette demande ? Vérifions ensemble le sujet annoncé.",
    next:"Si le sujet est permis, soumettre l’écart à l’assemblée. Si l’avis limite les sujets, appliquer la restriction de cette instance.",
    record:"Conserver l’avis, l’ordre du jour et le résultat sur l’écart demandé.", refs:["16.04"],card:"M19"
  },
  "appui-lecture": {
    label:"Il manque un appui ou le texte exact", name:"Vérifier l’appui et la lecture", en:"Seconding and reading the motion",
    rule:"La proposition doit être appuyée, notée par l’archiviste et lue à l’assemblée avant discussion.",
    say:"Qui appuie la proposition ? Une fois l’appui reçu, je demande à l’archiviste de lire les mots exacts.",
    next:"Sans appui, passer à la suite. Une fois la proposition appuyée, notée et lue, ouvrir le débat.",
    record:"Conserver le libellé et identifier le proposeur et l’appuyeur.",refs:["16.11"],card:"sansAppui"
  },
  etude: {
    label:"Faire étudier le dossier avant de décider du fond",name:"Proposition principale d’étude ou de renvoi",en:"Main motion to refer",
    rule:"Aucune proposition pendante. Un membre propose un mandat relevant de l’instance. Appui, lecture, débat et décision de l’assemblée.",
    say:"Quelle étude proposez-vous, qui doit la faire et quand doit-on recevoir le rapport ?",
    member:"Je propose que [comité] vérifie [question] et fasse rapport à [instance] le [date].",
    next:"Adoptée, la proposition confie l’étude. Rejetée, le point demeure disponible pour une proposition sur le fond.",
    record:"Inscrire le mandat, le responsable et la date de retour.",refs:["16.09","16.10","16.11"],card:"M07"
  },
  "renvoi-pendant": {
    label:"On propose un renvoi pour éviter le vote",name:"Statuer sur un renvoi en cours de débat",en:"Ruling on a proposed referral",
    rule:"La présidence statue sur la recevabilité. L’article 16.11 écarte une seconde proposition indépendante pendant qu’une proposition demeure à décider.",
    say:"La proposition à l’étude est [texte]. Quels mots voulez-vous modifier et quel serait le nouveau libellé ?",
    next:"Si le renvoi est une nouvelle proposition, le déclarer irrecevable et reprendre le débat. Si le texte est un amendement pertinent, demander un appui, le faire noter et lire.",
    record:"Inscrire les deux libellés, la décision de recevabilité et son motif.",refs:["16.08","16.11","16.13"],card:"M08"
  },
  report: {
    label:"On veut mettre la proposition sur la table ou reporter le vote",name:"Vérifier la recevabilité du report",en:"Postponement or tabling",
    rule:"Un membre demande un report. Identifier la proposition pendante et la règle qui permet de la différer. L’article 16.11 régit les propositions concurrentes.",
    say:"Demandez-vous de changer la date d’exécution dans le texte ou de suspendre son étude ? À quel moment le dossier reviendrait-il ?",
    next:"Un changement de date pertinent peut être soumis comme amendement. Pour différer l’étude elle-même, établir le fondement applicable avant de soumettre la demande. À défaut, poursuivre le débat.",
    record:"Noter le texte en suspens, le motif et les conditions de reprise si un report est décidé.",refs:["16.11","16.13","16.18"],card:"M11"
  },
  condition: {
    label:"Changer la décision pour éviter un engagement immédiat",name:"Amendement conditionnel",en:"Amendment",
    rule:"Un membre propose une modification liée au sujet. Appui et lecture requis. L’assemblée décide de l’amendement, puis de la principale.",
    say:"Vous voulez soumettre l’achat à une condition. Quels mots proposez-vous d’ajouter ?",
    member:"Je propose d’ajouter après « autoriser l’achat » les mots « sous réserve de la réception de deux soumissions écrites ». ",
    next:"Adopté, l’amendement ajoute la condition au texte à voter. Rejeté, la principale conserve son libellé précédent.",
    record:"Lire et conserver le texte final. Consigner séparément les deux décisions.",refs:["16.10","16.11","16.13"],card:"M03"
  },
  retrait: {
    label:"Le proposeur veut retirer la proposition", name:"Retrait avant décision ou amendement", en:"Withdrawal of a motion",
    rule:"Le proposeur et l’appuyeur demandent le retrait avant que la proposition soit décidée ou amendée. Le consentement de la majorité est requis.",
    say:"Le proposeur et l’appuyeur demandent le retrait. L’assemblée y consent-elle ?",
    next:"Consentement accordé, le point se termine sans vote sur le fond. Refusé, revenir au texte pendant.",
    record:"Noter la demande conjointe et la décision sur le retrait.",refs:["16.11"],card:"M05"
  },
  contre: {
    label:"Je suis contre, mais la proposition est recevable",name:"Soumettre le fond à l’assemblée",en:"Putting the question",
    rule:"La présidence distribue la parole et fait décider l’assemblée. Son droit de vote s’exerce uniquement en cas d’égalité, selon l’article 16.09.",
    say:"La proposition est recevable. Qui demande la parole sur ce texte avant la mise aux voix ?",
    next:"Les membres peuvent défendre le rejet ou proposer un amendement pertinent. Au terme du débat, faire voter le texte restant selon le seuil applicable.",
    record:"Noter le libellé final et le résultat.",refs:["16.06","16.09","16.10"],card:"V01"
  },
  parole: {
    label:"Un membre monopolise le micro ou s’éloigne du sujet", name:"Rappel au sujet et attribution de la parole", en:"Call to order",
    rule:"La présidence accorde la parole. L’intervention doit porter sur le sujet. Un rappel au règlement, une question de privilège ou un rappel à l’ordre du jour peuvent interrompre.",
    say:"Le débat porte sur [texte]. Quel est le lien avec votre intervention ? Je donnerai ensuite la parole à [membre].",
    next:"Si le membre revient au sujet, le laisser poursuivre. En cas de refus après rappel au décorum, appliquer les conditions de l’article 16.05.2.",
    record:"Relever la règle invoquée, l’intervention de la présidence et toute décision de l’assemblée.",refs:["16.05.2","16.06","16.08"],card:"I05"
  },
  cloture: {
    label:"Quelqu’un crie « Au vote ! » et d’autres veulent parler",name:"Question préalable",en:"Previous question",
    rule:"Un membre propose la question préalable et obtient un appui. Aucun débat ni amendement sur les deux motions. Seuil de deux tiers des membres actifs présents.",
    say:"Demandez-vous formellement la question préalable ? Si elle est appuyée, nous voterons d’abord sur la clôture.",
    next:"Deux tiers atteints, mettre immédiatement la principale aux voix sans débat selon son propre seuil. Sinon, redonner la parole sur le fond.",
    record:"Séparer le vote sur la clôture du vote sur le fond et noter la base de calcul.",refs:["16.11","16.15"],card:"M14"
  },
  conclusion: {
    label:"Le débat a fait le tour de la question",name:"Inviter le proposeur à conclure",en:"Mover’s closing remarks",
    rule:"Lorsque la présidence juge la question suffisamment débattue, elle peut inviter la personne qui l’a proposée à exercer son privilège de clôture.",
    say:"La question a été suffisamment débattue. Souhaitez-vous exercer votre privilège de clore le débat ?",
    next:"Si le proposeur conclut, identifier le texte à mettre aux voix. S’il décline, reprendre la conduite du débat.",
    record:"Garder le libellé exact de la question qui reste à décider.",refs:["16.16"],card:"replique"
  },
  ajourner: {
    label:"Un membre veut lever la séance avant le vote",name:"Ajournement de l’assemblée",en:"Motion to adjourn",
    rule:"Motion toujours dans l’ordre. Appui requis, sans débat. Seuil de deux tiers des membres actifs présents.",
    say:"La motion d’ajournement est appuyée. Qui est pour la levée de la séance ?",
    next:"Adoptée, lever la séance et relever les points en suspens. Rejetée, reprendre les travaux. Une autre question doit avoir été considérée avant une nouvelle motion d’ajournement.",
    record:"Consigner le résultat sur l’ajournement, l’heure et les questions qui restent en suspens.",refs:["16.11","16.16"],card:"M15"
  },
  priorite: {
    label:"On veut voter sur la principale avant l’amendement",name:"Faire décider les textes dans l’ordre",en:"Order of voting on amendments",
    rule:"Le sous-amendement vise seulement les termes de l’amendement. Décider d’abord de la modification la plus récente encore pendante.",
    say:"Le texte à décider en premier est [sous-amendement ou amendement]. Je demande à l’archiviste de le relire.",
    next:"Après chaque vote, relire le texte résultant. Décider de l’amendement, puis de la principale dans sa version finale.",
    record:"Inscrire les libellés successifs et le résultat de chaque vote.",refs:["16.11","16.13","16.14"],more:"Bourinot, art. 38",card:"ordreVote"
  },
  quorum: {
    label:"Des membres sont partis et le quorum est en doute",name:"Vérification du quorum",en:"Quorum check",
    rule:"La présidence vérifie les présences et le seuil propre à l’instance. Utiliser le relevé des personnes habilitées.",
    say:"Avant de poursuivre, je demande à l’archiviste de vérifier les présences nécessaires au quorum.",
    next:"Quorum confirmé, reprendre au point interrompu. Si le seuil applicable manque, suspendre les décisions qui exigent le quorum.",
    record:"Inscrire l’heure, le nombre constaté, le seuil appliqué et la suite.",refs:[],card:"I10"
  },
  appel: {
    label:"Un membre conteste ma décision",name:"Identifier la voie d’appel",en:"Appeal from the chair",
    rule:"Une interprétation des statuts par le président relève de l’appel au Conseil exécutif. Pour une décision de conduite, vérifier le recours applicable selon l’article 16.18.",
    say:"Contestez-vous ma façon de conduire le débat ou le sens que j’ai donné à l’article [numéro] ?",
    next:"Pour l’interprétation, identifier l’article et transmettre l’appel au CE. Pour la conduite, obtenir un appui, vérifier le quorum et soumettre immédiatement l’appel sans débat. Une majorité en faveur de l’appel renverse la décision.",
    record:"Noter la décision contestée, le motif, le recours et la suite donnée.",refs:["19.03.1","16.18"],more:"Bourinot, art. 44",card:"appel"
  },
  "incident-vote": {
    label:"On veut arrêter le scrutin ou faire un renvoi",name:"Question de règlement pendant le scrutin",en:"Point of order during a vote",
    rule:"Demander le fait précis et la règle en cause. La demande de renvoi, à elle seule, laisse le vote en cours.",
    say:"Le vote porte sur [texte]. Quel incident concret empêche le scrutin de se poursuivre régulièrement ?",
    next:"Si un écart est établi, statuer sur sa correction avant la proclamation. En l’absence d’écart, terminer le scrutin sur le texte annoncé.",
    record:"Noter l’incident, le moment où il est signalé et la correction décidée.",refs:["16.08","16.10","16.11"],card:"renvoiVote"
  },
  "secret-obligatoire": {
    label:"Le vote a commencé à main levée alors que le secret est obligatoire",name:"Rétablir le scrutin secret obligatoire",en:"Required secret ballot",
    rule:"Vérifier l’objet. L’article 16.10 exige le secret pour un mandat de grève, un renouvellement de convention, une entente ou un document qui en modifie les termes, ou un rapport de médiation.",
    say:"L’objet exige le scrutin secret. Nous allons organiser ce scrutin avant de proclamer un résultat.",
    next:"Identifier les membres habilités, assurer le secret et procéder au dépouillement.",
    record:"Consigner l’objet, le mode de scrutin et le résultat global.",refs:["16.08","16.10"],card:"V03"
  },
  compte: {
    label:"Le résultat à main levée est douteux",name:"Vote debout",en:"Standing vote",
    rule:"En cas de doute sur le vote à main levée, la présidence doit demander un vote debout.",
    say:"Le résultat à main levée est incertain. Je demande le vote debout sur le même texte.",
    next:"Faire compter les voix et appliquer le seuil propre à la décision avant d’annoncer le résultat.",
    record:"Consigner le mode, le décompte et le résultat proclamé.",refs:["16.09","16.10"],card:"voteDebout"
  },
  resultat: {
    label:"On demande de refaire le vote ou de changer le procès-verbal",name:"Qualifier la contestation",en:"Challenge to a recorded result",
    rule:"Distinguer l’erreur de transcription, l’erreur de décompte alléguée et la demande de changer la décision.",
    say:"Quel élément contestez-vous exactement, le chiffre annoncé, le texte inscrit ou la décision elle-même ?",
    next:"Vérifier le relevé initial, corriger la transcription ou déterminer le fondement d’un nouveau scrutin. Les votes déjà exprimés sont les seuls à recompter.",
    record:"Conserver le résultat annoncé, le motif de contestation et la suite.",refs:["16.09","16.10","16.12"],card:"voteConteste"
  },
  rapport: {
    label:"Le rapport d’un comité vient d’être rejeté",name:"Retour du rapport au comité",en:"Referral back after rejection",
    rule:"Le rejet d’un rapport de comité entraîne son retour au comité pour un nouvel examen.",
    say:"Le rapport a été rejeté. Il retourne au comité pour un nouvel examen.",
    next:"Transmettre le rapport et le résultat au comité. L’adoption du rapport, à l’inverse, en fait une décision de l’assemblée.",
    record:"Inscrire la décision et le comité responsable du nouvel examen.",refs:["16.09"],card:"M10"
  },
  revocation: {
    label:"On veut révoquer une décision déjà adoptée en AG",name:"Avis de motion de révocation",en:"Notice of motion to rescind",
    rule:"Pour une proposition adoptée en AG, signifier l’avis à l’archiviste au moins 30 jours avant la prochaine AG. Adoption aux deux tiers des membres actifs présents.",
    say:"De quelle assemblée générale vient cette décision et à quelle date l’archiviste a-t-il reçu l’avis ?",
    next:"Vérifier la décision visée, la date de réception et l’AG appelée à trancher. Pour une décision d’un conseil, vérifier la procédure de cette instance.",
    record:"Dater l’avis et y rattacher le libellé et le procès-verbal d’origine.",refs:["16.12"],card:"revenir"
  },
  reprise: {
    label:"On veut voter pendant la suspension",name:"Vérifier les conditions de reprise",en:"Resumption of proceedings",
    rule:"Vérifier le motif de suspension et le stade où les travaux ont été interrompus.",
    say:"L’archiviste peut-il confirmer les présences et relire le dernier texte en débat ?",
    next:"Lorsque le motif de suspension est réglé et les conditions réunies, annoncer la reprise. Revenir au texte qui était pendant.",
    record:"Noter l’heure de reprise et la question qui revient devant l’assemblée.",refs:["16.10","16.11"],card:"I10"
  },
  "personnel-cs": {
    label:"Au CS, un membre veut modifier les conditions d’emploi du personnel du 301",name:"Vérifier la recommandation de l’exécutif",en:"Ratification of an executive recommendation",
    rule:"Pour une convention ou une lettre d’entente du personnel salarié, le CE recommande le texte au CS pour ratification. Le CS peut aussi demander une étude.",
    say:"Demandez-vous une étude des conditions d’emploi ou la ratification d’un texte précis recommandé par l’exécutif ?",
    next:"Avec la recommandation, examiner la ratification. Sans recommandation, écarter la ratification directe. Traiter une étude selon le stade de la proposition. Pour une autre mesure, vérifier la compétence correspondante.",
    record:"Identifier l’instrument visé et joindre la recommandation, si elle existe.",refs:["14.07","15.06","16.11"],card:"personnel",assembly:"CS"
  }
};

function chairMomentNow() {
  return Object.keys(chairMoments).find(key => chairMoments[key].phases.includes(phase.value));
}
function chairAvailable(item) {
  return !item.assembly || item.assembly === current().id;
}
function chairMomentList() {
  return '<div class="rows">'+Object.entries(chairMoments).map(([key,m]) => row(m.name, "presidence/"+key)).join("")+'</div>';
}
function chairHub(key) {
  const moment = chairMoments[key];
  const heading = backLink()+lead(chairTitle, "Point de vue de la présidence");
  if (!moment) return heading+'<h2>Où en est la proposition ?</h2>'+chairMomentList();
  const items = moment.cases.filter(id => chairAvailable(chairCases[id]));
  return heading+'<section class="branch"><h2>'+esc(moment.name)+'</h2><div class="rows">'+
    items.map(id => row(chairCases[id].label, "presidence/"+id)).join("")+
    ({depot:["horsAvis","modificationStatuts"],debat:["interruptionsRepetees","horsAvis"],amendements:["modificationPendante","chainesModifications"],scrutin:["voteHabilite"],decision:["voteConteste"]}[key]||[]).map(id=>row(liveExtras[id].title,"fiche/"+id)).join("")+'</div></section>'+
    fold("Consulter un autre moment", chairMomentList());
}
function chairDetail(id) {
  const c = chairCases[id];
  const groups = Object.entries(chairMoments).filter(([,m]) => m.cases.includes(id));
  const stages = groups.map(([,m]) => m.name).join(" · ");
  let rule = c.rule;
  const refs = [...c.refs];
  const a = current();
  if (id === "ordre" && urgentRule[a.id]) {
    rule = "Dans cette instance, seuls les sujets annoncés à l’avis peuvent être débattus. Comparer la proposition au libellé de l’avis.";
    refs.unshift(urgentRule[a.id]);
  }
  if (id === "quorum" || id === "reprise") rule += " "+quorumRule(a);
  if (id === "competence") rule += " "+a.mandate;
  if (id === "etude" && a.id === "CS") {
    refs.unshift("14.01","14.07");
    rule += " Au CS, le renvoi au CE ou à la prochaine AG avec recommandations exige un vote majoritaire des membres présents (art. 14.01).";
  }
  const heading = backLink()+lead(c.name, c.en+" · "+stages);
  if (!chairAvailable(c)) return heading+hint("Ce cas concerne le Conseil syndical.")+'<button class="primary" data-council>Ouvrir pour le Conseil syndical</button>';
  const momentNow = chairMomentNow();
  const outOfStage = momentNow && !groups.some(([key]) => key === momentNow);
  const amended = id === "retrait" && byAssembly("amended", false);
  const guard = guideGuard(c.card,phase.value,a);
  if(!outOfStage && guard) return heading+'<aside class="notice">'+esc(guard[0])+'</aside>'+
    procedureChoices(guard[1])+row("Ouvrir la procédure guidée","fiche/"+c.card);
  const info = outOfStage ? '<aside class="notice">La séance est à l’étape « '+esc(phaseLabel())+' ». Cette fiche concerne un autre moment.'+row("Voir les gestes à mon étape","presidence/"+momentNow)+'</aside>' : "";
  const excluded = amended ? '<aside class="notice">La proposition de ce point a déjà été amendée. Le retrait prévu à l’article 16.11 ne peut plus servir à l’écarter.</aside>' : "";
  const refLinks = refs.map(k => row("Lire l’article "+k, "article/"+k)).join("");
  const source = fold("Fondement et articles du 301", refLinks+(c.more?official("bourinot",c.more):"")+hint(hierarchy301));
  const extra = localRule?.assembly === a.id && localRule.id === c.card ? '<aside class="notice">'+esc(localRule.text)+'</aside>' : "";
  return heading+info+excluded+extra+'<article class="decision"><h2>Conditions de recevabilité</h2><p>'+esc(rule)+'</p>'+
    (!amended?'<h2>Au micro</h2><blockquote>« '+esc(c.say)+' »</blockquote><h2>Quelle suite donner ?</h2><p>'+esc(c.next)+'</p>':"")+
    (c.member?fold("Formulation pour le membre",'<p>« '+esc(c.member.trim())+' »</p>'):"")+
    fold("À consigner par l’archiviste",'<p>'+esc(c.record)+'</p>')+source+'</article>'+
    '<div class="shelf"><button type="button" class="secondary" data-chair-card="'+esc(c.card)+'">Ouvrir la procédure guidée</button>'+
    row("Autres moyens à ce stade","presidence/"+(momentNow||groups[0][0]))+'</div>';
}
function chairPage(id) {
  if (Object.hasOwn(chairCases,id)) return chairDetail(id);
  return chairHub(Object.hasOwn(chairMoments,id)?id:chairMomentNow());
}
function chairSearch(q, matches) {
  // Les expressions habituelles mènent au stade de la séance. Un fait précis ouvre sa fiche.
  const intent = /pirat|detourn|bloqu|empech|contrecarr|contrer|eviter|retard|repouss|stopper|garder.{0,18}(main|control)|(?:maitris|control|cadr|dirig|encadr|men)er.{0,28}(debat|assemblee|vote)|vote.{0,16}(precipit|trop vite)|pas voter|pas au vote/.test(q);
  const cases = Object.entries(chairCases).filter(([,c]) => chairAvailable(c));
  const found = cases.find(([,c]) => normalize(c.label)===q || normalize(c.name)===q);
  if (found) return [[found[1].name,"Au micro et décision de la présidence.","presidence/"+found[0]]];
  const useful = [
    [/conditions? d emploi|personnel du (301|syndicat)|salari[eé]s du 301/, "personnel-cs"],
    [/sur (la )?table|report(er)? (le|un) vote|remettre (ca |le vote )?a plus tard/,"report"],
    [/monopol|hors sujet|garder.{0,16}(controle|main).{0,20}(parole|micro)/,"parole"],
    [/sans appui|personne.{0,10}appui|pas d appui/,"appui-lecture"],
    [/au vote|clore le debat|couper (court au |le )debat|question prealable/,"cloture"],
    [/sans.{0,8}vot(er|e).{0,12}fond|retir(er|e).{0,14}(motion|proposition)/,"retrait"],
    [/condition.{0,18}(achat|depense)|ajouter une condition/,"condition"],
    [/doute.{0,20}main levee/,"compte"]
  ];
  let selected = useful.find(([re]) => re.test(q))?.[1];
  const stage = chairMomentNow();
  if (/renvo|referer|comite/.test(q) && !selected) selected = ({depot:"etude",debat:"renvoi-pendant",scrutin:"incident-vote"})[stage];
  const rows = [];
  if (selected && chairAvailable(chairCases[selected]) && (!stage || chairMoments[stage].cases.includes(selected))) {
    rows.push([chairCases[selected].name, "Réponse de la présidence au micro.", "presidence/"+selected]);
  }
  if (intent) rows.push([chairTitle,stage?chairMoments[stage].name:"Choisir le moment du débat.","presidence"]);
  if (!rows.length && guideState.role==="chair" && matches.length) {
    const related = cases.find(([key,c]) => c.card===matches[0] && (!stage || chairMoments[stage].cases.includes(key)));
    if (related) rows.push([related[1].label,"Réponse de la présidence au micro.","presidence/"+related[0]]);
  }
  return rows;
}
