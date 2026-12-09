// Fiches complémentaires indexées par le répertoire et la recherche.
const additionalProcedure = {
  voteHabilite: {
    base:"I03", title:"Une personne vote sans y avoir droit", en:"Voter eligibility",
    chair:"Je vérifie qui a le droit de voter sur ce point et si le décompte peut être corrigé avant la proclamation.",
    member:"Question de règlement. Le décompte semble inclure une personne non habilitée à voter sur ce point. Je demande une vérification.",
    trap:"Distinguer droit d’assister, droit de parler, droit de vote et quorum. En cas de doublon, de mauvais secteur ou de vote déjà proclamé, documenter le fait et vérifier la voie de correction. Préserver le secret des choix. Au CS et au CE, seuls les membres de l’instance votent.",
    archive:"Consigner l’article, l’heure, le nombre de votes touchés, le constat sur le quorum et la correction retenue. Protéger les choix individuels.",
    ref:"301, art. 5.02, 14.01, 15.01, 16.08 et 16.10",
    conditions:["Non","Oui, question de règlement","Non","Non","Constat de la présidence sur l’habilitation"],
    keys:"vote en double;double vote;invité a voté;non habilité;vote mauvais secteur;qui a le droit de vote;personne ne siège pas;pas le droit de voter"
  },
  voteConteste: {
    base:"V05", title:"Le résultat est déjà proclamé et on le conteste", en:"Challenge after declaration",
    chair:"Contestons-nous le décompte, la transcription au procès-verbal ou la décision elle-même? Précisez l’écart.",
    member:"Je demande que le relevé original et les présences au moment du vote soient vérifiés avant toute reprise du scrutin.",
    trap:"Vérifier le relevé original et distinguer sa correction d’un nouveau vote. Toute reprise exige de confirmer la voie applicable et le quorum actuel. La correction du procès-verbal doit refléter ce qui a été décidé.",
    archive:"Conserver le résultat annoncé, l’heure, la contestation, le relevé, les présences et la suite décidée.",
    ref:"301, art. 16.08, 16.10 et 16.12 · Bourinot, § 43 et 47",
    conditions:["Non pour signaler","Oui si question de règlement","Selon le recours","Selon le recours","Selon le recours retenu"],
    keys:"recompter après proclamation;refaire le vote les membres sont partis;erreur de décompte;résultat déjà annoncé"
  },
  modificationPendante: {
    base:"I03", title:"On demande « Au vote! » alors qu’une modification est pendante", en:"Previous question with an amendment pending",
    chair:"Un amendement ou un sous-amendement reste à décider. L’archiviste va relire le texte pendant. Je précise la séquence avant toute mise aux voix.",
    member:"Question de règlement. Le texte de la modification est toujours pendant. Quel texte l’assemblée doit-elle décider d’abord?",
    trap:"Le 16.15 prévoit la question préalable et son seuil, sans détailler ce cas. Vérifier le texte pendant et le fondement de la séquence. Bourinot § 38 donne l’ordre ordinaire des décisions, du sous-amendement jusqu’à la principale.",
    archive:"Consigner les textes encore pendants, l’appui éventuel, la décision sur la séquence, son fondement et les résultats distincts.",
    ref:"301, art. 16.08, 16.11, 16.13, 16.14 et 16.15 · Bourinot, § 38",
    conditions:["Non pour le rappel","Oui si question de règlement","Non pour le rappel","Non pour le rappel","Présidence : séquence à clarifier. Question préalable recevable : deux tiers des membres actifs présents"],
    keys:"au vote amendement pendant;question préalable avec sous amendement;clore alors qu un amendement reste;voter direct sur la principale"
  },
  chainesModifications: {
    base:"I03", title:"On enchaîne les amendements et sous-amendements", en:"Successive amendments",
    chair:"Identifions le texte déjà pendant. Je vérifie si les mots proposés modifient l’amendement sans rétablir les termes déjà modifiés dans la principale.",
    member:"Je demande qu’on relise le texte pendant. Je pourrai ensuite indiquer quels mots je souhaite changer.",
    trap:"Au 301, un amendement peut changer la nature de la principale tant qu’il reste sur le sujet. Un sous-amendement doit viser l’amendement et éviter de rétablir les termes de la principale modifiés par celui-ci. Traiter un amendement et un sous-amendement à la fois. Un autre texte pertinent peut suivre.",
    archive:"Noter les mots exacts, chaque appui, l’ordre, le motif d’irrecevabilité et les résultats séparés.",
    ref:"301, art. 16.11, 16.13 et 16.14 · Bourinot, § 38",
    conditions:["Oui pour chaque modification","Non","Oui, sur le texte pendant","Amendement : sous-amendement possible","Majorité ordinaire, sous réserve d’une règle spéciale"],
    keys:"trop de sous amendements;troisième amendement;enchaîner les amendements;multiplier les amendements;obstruction amendement"
  },
  horsAvis: {
    base:"I05", title:"Un amendement introduit un sujet hors convocation", en:"Business outside the notice",
    chair:"L’archiviste va relire le sujet annoncé. J’examine si les mots proposés changent ce sujet ou introduisent une décision distincte.",
    member:"Rappel à l’ordre du jour. L’avis annonce [X]. L’amendement demande une décision sur [Y].",
    trap:"En assemblée limitée aux sujets annoncés, comparer l’avis et l’effet du texte avant tout vote. Le consentement pour modifier l’ordre du jour ne lève pas une limite statutaire. Vérifier les règles propres aux réunions extraordinaires du CE.",
    archive:"Consigner l’avis, les deux libellés, la règle de l’instance et le motif de la décision.",
    ref:"301, art. 10.01, 11.01, 12.02, 13.01, 15.02, 16.04, 16.06, 16.08 et 16.13",
    conditions:["Non pour le rappel","Oui, rappel à l’ordre du jour","Non pour le rappel","Non pour le rappel","Présidence : recevabilité du sujet"],
    keys:"hors avis;hors convocation;sujet absent convocation;ajouter sujet extraordinaire;déguiser en amendement;introduire autre sujet"
  },
  modificationStatuts: {
    base:"I03", title:"Une résolution modifierait les statuts du 301", en:"Bylaw amendment disguised as a resolution",
    chair:"Quel article serait modifié? Vérifions l’avis, l’instance et la procédure statutaire avant de soumettre le texte.",
    member:"Question de règlement. Cette proposition aurait pour effet de modifier l’article [X]. Quel avis autorise son examen?",
    trap:"Voie ordinaire : avis déposé en AGO, examen et rapport du conseil compétent, préavis écrit d’au moins 60 jours avant l’AGA. Le 17.02 C) prévoit une voie de concordance limitée à des situations précises et une base de vote différente.",
    archive:"Consigner l’article visé, le texte, les dates de dépôt et de diffusion, la recommandation, l’instance, la base et le résultat.",
    ref:"301, art. 16.08, 16.11, 17.01 et 17.02",
    conditions:["Oui pour la motion formelle","Seulement pour le rappel","Selon la voie","Dans la portée de l’avis","Deux tiers selon la base du 17.02 B) ou C)"],
    keys:"changer les statuts par résolution;modifier règlement sans avis;modifier une règle statutaire;concordance statutaire"
  },
  interruptionsRepetees: {
    base:"I03", title:"On répète un rappel au règlement ou invoque un privilège pour reprendre le débat", en:"Repeated points of order or privilege",
    chair:"Quel écart précis ou quel droit urgent est touché? Si le fait a déjà été tranché, nous reprenons l’intervention au point interrompu.",
    member:"Question de règlement. Je signale [fait précis]. Si la question est réglée, je demande que la parole revienne à la personne interrompue.",
    trap:"La présidence statue sur le fait et redonne la parole. Une véritable question de privilège, par exemple la perte du son qui empêche de suivre le vote, est prioritaire. Une contestation recevable suit sa propre voie.",
    archive:"Noter le fait, la décision, la correction, la reprise de parole et tout appel.",
    ref:"301, art. 16.06, 16.07 et 16.08 · Bourinot, § 44 et 45",
    conditions:["Non pour le signalement","Oui dans les cas prévus","Non sur le signalement","Non","Présidence : qualifier et statuer"],
    keys:"faux rappel au règlement;rappel répété;privilège abusif;détourner le débat;interrompre pour reprendre le micro"
  }
};

for (const [id, {keys, ...entry}] of Object.entries(additionalProcedure)) {
  liveExtras[id]=entry;
  liveLabels[id]=[entry.title,entry.title];
  aliases[id]=keys;
}
liveGroups.voting[1]+=" voteHabilite voteConteste";
liveGroups.authority[1]+=" horsAvis modificationStatuts";
liveGroups.floor[1]+=" interruptionsRepetees";
liveGroups.business[1]+=" chainesModifications modificationPendante";
liveMoments.amendment.unshift("chainesModifications","modificationPendante");
liveMoments.subamendment.unshift("chainesModifications","modificationPendante");
liveMoments.vote.unshift("voteHabilite");
liveMoments.after.unshift("voteConteste");
liveTrees.incident.choices.push(["Un rappel ou un privilège est répété pour reprendre le débat","interruptionsRepetees"],["Un vote semble compter une personne non habilitée","voteHabilite"]);
liveTrees.revenir.choices=liveTrees.revenir.choices.map(([label,id])=>[label,id==="V05"?"voteConteste":id]);
liveFollow.voteHabilite=[["Le résultat est déjà proclamé","voteConteste"],["Vérifier le quorum","I10"]];
liveFollow.voteConteste=[["La transcription est en cause","I17"],["Réexaminer la décision de fond","revenir"]];
liveFollow.modificationPendante=[["Identifier le texte pendant","ordreVote"]];
liveFollow.chainesModifications=[["Relire le texte en cours","I11"],["Identifier le prochain vote","ordreVote"]];
liveFollow.horsAvis=[["Vérifier le mandat de l’instance","I18"]];
liveFollow.modificationStatuts=[["Vérifier la procédure d’avis","I09"]];
liveFollow.interruptionsRepetees=[["Reprendre au point interrompu","reprendreDebat"],["Identifier la voie d’appel","appel"]];

// Précisions sur les fiches existantes. Les modalités non établies restent visibles.
Object.assign(liveFollow,{
  M11:[["Vérifier la mise de côté","M12"],["Vérifier le report indéfini","D02"],["Préciser un changement dans le texte","M03"]],
  M12:[["Vérifier la reprise du texte mis de côté","reprendreTable"],["Vérifier le report à date","M11"]],
  M18:[["Vérifier la révocation d’une motion adoptée en AG","M17"],["Corriger la transcription au PV","I17"]],
  I11:[["Reprendre au point interrompu","reprendreDebat"],["Proposer une modification du texte","M03"]]
});
liveExtras.reprendreTable={
  base:"M12",title:"Reprendre une question mise de côté",en:"Taking a motion from the table",
  chair:"Quel texte a été mis de côté, à quelles conditions et quelle règle permet de le reprendre aujourd’hui?",
  member:"Je demande la reprise du texte [libellé], si cette voie est recevable à cette étape.",
  trap:"Bourinot prévoit une décision immédiate sans débat ni amendement sur la reprise. Vérifier l’accord préalable sur l’usage de cette procédure, les conditions de reprise et le 16.11 avant de mettre la demande aux voix.",
  archive:"Rattacher la demande au libellé et aux modifications mis de côté, et consigner le fondement et la suite.",
  ref:"301, art. 16.11 et 16.18 · Bourinot, § 40 d)",
  conditions:["Vérifier la motion applicable","Non","Non sous Bourinot","Non sous Bourinot","Assemblée, si la voie est recevable"]
};
liveLabels.reprendreTable=["Reprendre une question mise de côté","« Reprenons ce qu’on avait mis sur la table »"];
aliases.reprendreTable="sortir de la table;reprendre motion mise de côté;reprendre motion tablee";
liveGroups.timing[1]+=" reprendreTable";

// Précisions issues de l'audit de la version 12.
function quorumRule(assembly) {
  if (["CE","CEE"].includes(assembly.id)) {
    return "Trois quarts des membres du Conseil exécutif (art. 15.04–15.05). Si les 17 sièges sont occupés, le seuil est de 13. En cas de vacance, confirmer le corps de référence et consigner le registre et le fondement retenu.";
  }
  if (urgentRule[assembly.id]) {
    return "À VÉRIFIER DANS LE TEXTE DU 301. Aucun chiffre propre à cette instance n’a été relevé dans les art. 10 à 13. Vérifier le corps de référence et la règle applicable. À défaut d’une disposition, Bourinot § 34 prévoit la majorité de l’effectif total de ce corps.";
  }
  return assembly.quorum;
}

const archiveDecision = "Noter le libellé exact, l’appui, la décision de la présidence, la règle invoquée et le résultat proclamé. Conserver le relevé et les présences utiles.";
const auditedProcedure = {
  M01:{archive:archiveDecision},
  I03:{archive:"Consigner le rappel, l’article invoqué, la décision de la présidence, son motif et la reprise de l’intervention. Rattacher tout appel à cette décision."},
  M15:{archive:"Consigner le résultat proclamé, l’heure annoncée par la présidence et les questions qui restent en suspens."},
  M04:{conditions:["Oui","Non","Oui sur le texte pendant","Aucun troisième degré pendant","Seuil applicable à l’objet"]},
  M05:{
    chair:"L’auteur et l’appuyeur demandent le retrait d’un texte encore indécis et non amendé. Qui consent au retrait ? Si la majorité le refuse, le texte reste devant nous.",
    trap:"Une objection oblige à constater le consentement de la majorité. Consigner le sort du retrait séparément du fond.",
    archive:"Identifier la demande conjointe, le consentement ou le refus et la suite. Un retrait consenti se fait sans vote sur le fond."
  },
  M12:{
    chair:"Demandez-vous de déposer un document, de reporter l’étude ou de reprendre une question déjà mise de côté ? Pour la mise de côté ou la reprise, précisez le texte, l’accord préalable et l’effet convenu.",
    trap:"La reprise recevable sous Bourinot se décide immédiatement sans débat ni amendement. À VÉRIFIER DANS LE TEXTE DU 301 pour la mise de côté et sa portée.",
    conditions:["Oui pour la motion reçue","Non","Distinguer mise de côté et reprise","À vérifier pour la mise de côté","Si recevable, seuil applicable"]
  },
  M11:{trap:"Vérifier le fondement du report à date, l’appui et le débat permis avant de le soumettre. Sous Bourinot, une demande de report recevable et appuyée peut faire l’objet d’un débat sur la date proposée."},
  D02:{trap:"Vérifier le fondement du report indéfini, l’appui et le débat permis. Déterminer l’effet sur le texte pendant avant toute mise aux voix."},
  I18:{
    chair:"Quel article donne compétence à l’instance et quel passage de l’avis couvre le texte ? Je statue sur la recevabilité avant le vote.",
    conditions:["Non pour le rappel","Oui, si question de règlement, question de privilège ou rappel à l’ordre du jour","La présidence entend le point","Sans objet","Présidence : recevabilité"],
    trap:"Une consultation ou un vote majoritaire ne confère pas à l’instance une compétence que les statuts ne lui donnent pas."
  },
  I07:{
    chair:"La contestation vise la conduite du débat. Y a-t-il un appui ? Nous vérifions le quorum avant le vote sur l’appel. Une majorité en faveur de l’appel renverse ma décision.",
    archive:"Rattacher le rappel, la décision initiale, l’appel, l’appui, la vérification du quorum et l’issue. Garder l’appel en suspens pendant une perte de quorum.",
    trap:"Un appel de conduite appuyé se décide sans débat selon Bourinot § 44. Un appel sur l’interprétation présidentielle des statuts va au Conseil exécutif.",
    ref:"301, art. 16.08, 16.18 et 19.03.1 C) · Bourinot, §§ 34 et 44"
  },
  V01:{
    trap:"Confirmer l’objet, l’habilitation, le quorum et la règle du mode de vote. En assemblée de membres tenue virtuellement, appliquer SCFP B.6.2 et assurer le secret lorsqu’il est requis.",
    ref:"301, art. 16.01 et 16.09–16.11 · SCFP, annexe B.6.2"
  },
  V02:{
    chair:"L’objet figure-t-il dans l’avis lorsqu’il est exigé et relève-t-il de cette instance ? Après admission, je détermine si le secret est obligatoire ou si la demande de scrutin secret doit être soumise.",
    archive:"Joindre l’avis et le fondement de la compétence. Inscrire séparément la décision sur le mode et celle sur le fond.",
    trap:"Si le secret est obligatoire, organiser directement le scrutin. Sinon, la demande appuyée se décide séparément à plus de la moitié des actifs présents."
  },
  V05:{
    chair:"Le résultat a-t-il été proclamé ? Avant la proclamation, je vérifie le décompte. S’il y a doute après un vote à main levée en salle, je demande le vote debout sur le même texte.",
    trap:"Après proclamation, protéger le relevé initial et qualifier la contestation. Pour une élection de dirigeants ou de directeurs, vérifier la voie propre à l’art. 27.24.",
    conditions:["Non pour le signalement","Oui si question de règlement","Non sur le signalement","Sans objet","Vérification ou recours selon le moment"],
    ref:"301, art. 16.08–16.10 et 27.24"
  },
  V06:{
    title:"Distinguer vote électronique et vote nominal",
    chair:"En assemblée des membres organisée virtuellement, le vote se tient par voie électronique et le secret doit pouvoir être maintenu lorsqu’il est requis. Pour un appel nominal, je vérifie séparément l’autorité qui l’autorise.",
    trap:"À VÉRIFIER DANS LE TEXTE DU 301 pour les modalités de l’appel nominal. Pour les conseils et le mode hybride, vérifier la disposition applicable avant de choisir le mode.",
    conditions:["À vérifier pour le vote nominal","Non","À vérifier pour le vote nominal","Sans objet pour le mode prescrit","Aucun vote pour appliquer SCFP B.6.2"],
    ref:"301, art. 16.01, 16.10 et 16.18 · SCFP, annexe B.6.2"
  },
  ratifier:{
    chair:"Le CE recommande la ratification de ce texte. La modification proposée est-elle couverte par cette recommandation ? Si elle en change la portée, obtenons une recommandation couvrant le nouveau texte avant de le ratifier.",
    conditions:["Oui pour la motion","Non","Sur la ratification","Portée de la recommandation à vérifier","Seuil et mode propres au texte soumis"]
  },
  apresPrealable:{
    chair:"La clôture a été adoptée. Je mets [texte final] aux voix sans débat. Le seuil est celui du fond, selon l’objet.",
    trap:"Consigner séparément la clôture et le vote sur le fond. Les deux tiers de la question préalable ne deviennent pas le seuil du fond.",
    conditions:["Aucun nouvel appui","Non","Non","Non","Seuil propre au fond"],
    ref:"301, art. 16.10–16.11 et 16.15"
  },
  voteDebout:{
    chair:"En salle, le résultat à main levée est douteux. Je demande le vote debout sur le même texte avant la proclamation.",
    conditions:["Aucun","La présidence constate le doute","Non","Non","Aucun vote sur le changement de mode"],
    ref:"301, art. 16.10"
  },
  M18:{
    title:"Réexaminer un rejet ou une décision prise hors AG",
    trap:"Vérifier l’instance, l’avis, le texte et l’état d’exécution. Bourinot § 37 décrit un avis, une motion formelle et les deux tiers comme usage. Aucun droit général au second vote immédiat n’a été établi.",
    ref:"301, art. 16.12 et 16.18 · Bourinot, § 37"
  },
  D01:{
    chair:"En l’absence du président, le vice-président des relations de travail préside. Si les deux sont absents, le vice-président des services aux membres préside. Si aucun n’est disponible, je vérifie le fondement applicable avant toute autre désignation.",
    ref:"301, art. 19.03.1 D), 19.03.2 D) et 19.03.3 D) · SCFP, annexe B.3.1–2"
  },
  I16:{archive:"Consigner la personne qui assume la présidence, l’heure et le fondement de la suppléance."},
  I14:{trap:"Distinguer le droit d’assister, de prendre la parole et de voter selon l’instance. Les membres retraités relèvent notamment des art. 6.02 et 6.02.1."},
  modificationStatuts:{
    archive:"Consigner le texte, les dates d’avis, la voie suivie, la base du vote et l’adoption locale. Conserver la demande d’approbation écrite à la présidence nationale et la date de réception de l’approbation avant d’annoncer l’entrée en vigueur.",
    ref:"301, art. 17.01–17.02 et 19.03.5 L) · SCFP, art. 12.3 et annexe B.5.1"
  },
  voteConteste:{
    chair:"Le résultat a été proclamé. Quel écart précis peut-on vérifier sur le relevé initial ? L’archiviste conserve le relevé et les présences au moment du scrutin.",
    trap:"Recompter le relevé initial utilise les voix déjà exprimées. Une personne arrivée ensuite n’y ajoute pas de voix. Ouvrir un nouveau vote exige un fondement et un contrôle distinct de l’habilitation et du quorum.",
    ref:"301, art. 14.07 R), 15.06 G), 16.08–16.12 et 27.24 · Bourinot, §§ 43 et 47"
  }
};

for (const [id,entry] of Object.entries(auditedProcedure)) {
  liveExtras[id]={base:id,...liveExtras[id],...entry};
}
Object.assign(liveExtras, {
  recomptage:{base:"V05",title:"Vérifier le décompte sur le relevé initial",
    chair:"Je fais vérifier les voix déjà exprimées sur le relevé initial et j’annonce le constat selon la voie applicable.",
    archive:"Conserver les deux décomptes, l’écart, le moment de la contestation et le fondement de toute correction.",
    ref:"301, art. 16.08–16.10 et 27.24"},
  nouveauScrutin:{base:"V05",title:"Vérifier si un nouveau scrutin est autorisé",
    chair:"Quelle disposition nous autorise à ouvrir un scrutin distinct ? Il faut vérifier le quorum et l’habilitation à ce nouveau moment.",
    archive:"Conserver le résultat initial, l’autorité invoquée, les présences et les conditions d’admissibilité.",
    trap:"À VÉRIFIER DANS LE TEXTE DU 301 pour la réouverture d’un vote ordinaire après proclamation. Pour une élection visée, vérifier l’art. 27.24.",
    ref:"301, art. 16.08–16.12 et 27.24"},
  retraitConteste:{base:"M05",title:"Constater le consentement au retrait",
    chair:"L’auteur et l’appuyeur demandent le retrait de la proposition intacte. Il y a objection. Qui consent au retrait ?",
    archive:"Inscrire la demande conjointe et le résultat du consentement avant de poursuivre sur le fond.",
    ref:"301, art. 16.11"}
});
Object.assign(liveFollow, {
  M05:[["La majorité consent au retrait","@retraitOui"],["Une personne s’oppose au retrait","retraitConteste"],["La majorité refuse le retrait","@retraitNon"]],
  retraitConteste:[["La majorité consent au retrait","@retraitOui"],["La majorité refuse le retrait","@retraitNon"]],
  V02:[["Demande de scrutin secret adoptée","@secretOui"],["Demande de scrutin secret rejetée","@secretNon"]],
  M14:[["Confirmer le résultat de la question préalable","resultatPrealable"]],
  I07:[["L’appel porte sur une interprétation statutaire","I08"],["Vérifier le quorum et préserver l’appel","I10"],["La majorité renverse la décision","@appelOui"],["La décision est maintenue","@appelNon"]],
  voteConteste:[["Recompter le relevé initial","recomptage"],["Corriger la transcription","I17"],["Vérifier la voie d’un nouveau scrutin","nouveauScrutin"],["Réexaminer la décision de fond","revenir"]],
  recomptage:[["Consigner la vérification et sa source","journalRectification"]],
  nouveauScrutin:[["Vérifier les personnes habilitées","voteHabilite"],["Vérifier le quorum applicable","I10"]],
  mandatRenvoi:[["Consigner le résultat du renvoi","resultatRenvoi"]]
});
liveTrees.resultatPrealable.choices=[["Question préalable adoptée","@prealableOui"],["Question préalable rejetée","@prealableNon"]];
liveTrees.resultatRenvoi.choices=[["Renvoi adopté","@renvoiOui"],["Renvoi rejeté","@renvoiNon"]];
liveTrees.revenir.choices.splice(1,0,["Une proposition rejetée en assemblée générale","M18"]);
liveTrees.appel.choices=liveTrees.appel.choices.map(([label,id])=>[label,id==="V05"?"voteConteste":id]);
liveTrees.incident.choices[2]=["Rappel à l’ordre du jour","I05"];
liveExtras.journalRectification={base:"I17",title:"Documenter la rectification",
 chair:"Quel résultat a été annoncé, à quel moment et quelle source établit l’écart ?",
 archive:"Conserver le relevé initial, l’écart et le fondement de la rectification. Dans Suivi, choisir « Rectification documentaire ».",
 ref:"301, art. 16.08–16.10 et 19.03.5"};
liveGroups.voting[1]+=" recomptage nouveauScrutin";
liveGroups.business[1]+=" retraitConteste";
for(const id of ["recomptage","nouveauScrutin","retraitConteste"])liveLabels[id]=[liveExtras[id].title,liveExtras[id].title];

// Version 15 : manœuvres ajoutées après vérification. Ordre d'application : S&R du 301, Statuts du SCFP, puis Bourinot pour les cas non prévus (art. 16.18).
const manoeuvres15 = {
  ajournementDebat:{
    base:"M15", title:"On propose d’« ajourner le débat » pour enterrer la proposition", en:"Motion to adjourn the debate",
    chair:"Votre motion vise-t-elle à lever la séance ou à écarter la proposition en débat? Au 301, la motion d’ajournement se décide sans débat aux deux tiers des membres actifs présents (16.16). Une motion qui écarte le texte pendant doit aussi respecter le 16.11.",
    member:"Question de règlement. L’article 16.16 fixe l’ajournement aux deux tiers des membres actifs présents. Je demande que ce seuil s’applique à cette motion.",
    trap:"Bourinot § 40 a) admet l’ajournement du débat à la majorité, mais Bourinot ne sert qu’aux cas non prévus (16.18). Le 301 prévoit déjà l’ajournement et son seuil : un seuil majoritaire emprunté ailleurs ne doit pas contourner les deux tiers. Si la présidence interprète le 16.16, l’appel va au CE (19.03.1 C)).",
    archive:"Consigner le libellé exact de la motion, l’interprétation retenue de la présidence, le seuil appliqué et le résultat.",
    ref:"301, art. 16.11, 16.16, 16.18 et 19.03.1 C) · Bourinot, § 40 a)",
    conditions:["Oui","Non","Non (16.16)","Non","Deux tiers des membres actifs présents (16.16)"],
    keys:"ajourner le debat;ajournement du debat;enterrer la proposition;tuer la motion;remettre le debat;suspendre le debat sur la proposition"
  },
  memeQuestion:{
    base:"I03", title:"On ramène dans la même séance une proposition déjà décidée", en:"Renewing a decided question",
    chair:"Cette question a été décidée plus tôt dans la séance. Le nouveau texte diffère-t-il réellement sur le fond? Sinon, il ne peut être soumis de nouveau dans cette séance.",
    member:"Question de règlement. Cette proposition reprend celle décidée plus tôt dans la séance. Je demande une décision sur sa recevabilité.",
    trap:"Les S&R ne règlent pas ce cas, sauf pour l’ajournement (16.16) et la révocation d’une décision d’AG (16.12 : avis de 30 jours et deux tiers). Bourinot § 36 s’applique alors : une question décidée ne revient pas dans la même séance. Surveiller les reformulations présentées après le départ des membres.",
    archive:"Joindre les deux libellés, l’heure du premier vote, la décision de la présidence et son motif.",
    ref:"301, art. 16.08, 16.12, 16.16 et 16.18 · Bourinot, §§ 36 et 37",
    conditions:["Non pour le rappel","Oui, question de règlement","Non","Sans objet","Présidence : recevabilité"],
    keys:"revoter la meme proposition;representer une proposition rejetee;reformuler une motion battue;revenir a la charge;meme question deja decidee"
  },
  destitution:{
    base:"I18", title:"On propose de destituer un dirigeant ou de déclarer son poste vacant", en:"Removal of an officer",
    chair:"Les Statuts et règlements ne prévoient pas la destitution d’un dirigeant par un vote d’assemblée. Je déclare la proposition irrecevable sous cette forme et j’indique la voie prévue.",
    member:"Question de règlement. Quel article permet à cette assemblée de destituer un dirigeant élu?",
    trap:"Un manquement se traite par plainte et procès selon les art. 37 et 38 (recommandation de l’Ombudsman au CS, 25.02.2 G)). Une motion de blâme ou de censure (14.07 J), au CS) n’enlève pas le poste. La vacance pour absences relève de l’annexe B.2.5 du SCFP (trois assemblées ou réunions consécutives sans motif valable) : faits à établir, interprétation à valider, puis remplacement selon 27.25.",
    archive:"Consigner le libellé, la décision sur la recevabilité, la voie indiquée et toute plainte déposée.",
    ref:"301, art. 14.07 J), 16.08, 16.17, 25.02.2 G), 27.25, 37.01 et 38.01 · SCFP, annexe B.1.4 et B.2.5",
    conditions:["Non pour le rappel","Oui, question de règlement","Sur la recevabilité","Sans objet","Présidence : recevabilité"],
    keys:"destituer;destitution;demettre le president;renverser l executif;vote de non confiance;declarer le poste vacant;expulser un dirigeant"
  },
  procuration:{
    base:"I03", title:"Un membre veut voter pour un absent ou prête son carton", en:"Proxy voting",
    chair:"Le vote appartient aux membres actifs présents. Les S&R ne prévoient aucune procuration. Chaque carton de vote est personnel.",
    member:"Question de règlement. Un vote est exprimé au nom d’une personne absente. Je demande une vérification.",
    trap:"Les art. 16.09 et 16.10 visent les membres actifs présents. Le carton distinctif n’est remis qu’aux membres actifs concernés à l’inscription (16.10). En élection, la pièce d’identité est obligatoire (26.12). La procuration de Bourinot vise les sociétés par actions et ne s’applique pas.",
    archive:"Noter le constat, le nombre de votes touchés, l’effet sur le décompte et la correction faite avant la proclamation.",
    ref:"301, art. 16.01, 16.08, 16.09, 16.10 et 26.12",
    conditions:["Non pour le rappel","Oui, question de règlement","Non","Sans objet","Aucun vote par procuration"],
    keys:"procuration;voter pour un absent;voter a la place;preter son carton;carton de vote prete;deux cartons;voter pour mon collegue"
  },
  pointObligatoire:{
    base:"M19", title:"On veut retirer de l’ordre du jour un point exigé par les statuts", en:"Removing a mandatory agenda item",
    chair:"Ce point fait partie de ceux que l’ordre du jour doit inclure selon nos statuts. L’assemblée adopte l’ordre du jour, mais elle ne peut pas en retirer un point obligatoire.",
    member:"Question de règlement. L’article [8.03, 9.03, 10.04, 11.03, 12.04, 13.03, 14.03 ou 15.03] exige ce point. Je demande qu’il demeure à l’ordre du jour.",
    trap:"Le 16.04 permet de s’écarter de l’ordre adopté avec le consentement de la majorité, pas d’écarter un point que l’article de l’instance exige. Surveiller le rapport financier de septembre et les prévisions budgétaires de décembre en AGO.",
    archive:"Consigner la demande, l’article de l’instance et la décision de la présidence.",
    ref:"301, art. 8.03, 9.03, 10.04, 11.03, 12.04, 13.03, 14.03, 15.03, 16.04 et 16.08",
    conditions:["Oui pour une motion","Oui, question de règlement","Sur la recevabilité","Sans objet","Présidence : recevabilité"],
    keys:"enlever un point de l ordre du jour;retirer le rapport financier;sauter un point obligatoire;biffer un point;retirer les previsions budgetaires"
  },
  cotisationDeguisee:{
    base:"I18", title:"On présente une hausse de cotisation comme un « prélèvement »", en:"Dues change disguised as a levy",
    chair:"S’agit-il d’une modification du pourcentage de la cotisation ou d’un prélèvement pour une fin et une durée précises? La voie et le seuil diffèrent.",
    member:"Question de règlement. Cette mesure modifie-t-elle la cotisation syndicale? Si oui, l’art. 32.03 exige un avis de 60 jours et les deux tiers.",
    trap:"Cotisation : avis préalable d’au moins 60 jours et deux tiers des membres actifs en assemblée générale (32.03). Le 301 ne prévoit pas les prélèvements : l’annexe B.4.2 du SCFP s’applique (majorité, préavis suffisant, au moins 7 jours en extraordinaire, fin et durée précises, approbation du président national). Un prélèvement ne comprend pas la cotisation régulière (B.4.2 d)).",
    archive:"Consigner la qualification retenue, l’avis donné et sa date, le seuil, le résultat et la demande d’approbation nationale s’il y a lieu.",
    ref:"301, art. 16.08, 16.18 et 32.03 · SCFP, annexe B.4.2 et B.4.3",
    conditions:["Oui pour la motion","Oui, question de règlement","Selon la voie","Dans la portée de l’avis","Deux tiers (32.03) ou majorité (SCFP B.4.2)"],
    keys:"hausse de cotisation;augmenter la cotisation;prelevement;contribution speciale;cotisation speciale;levee de fonds obligatoire"
  }
};
for (const [id,{keys,...entry}] of Object.entries(manoeuvres15)) {
  liveExtras[id]=entry; liveLabels[id]=[entry.title,entry.title]; aliases[id]=keys;
}
liveGroups.timing[1]+=" ajournementDebat memeQuestion";
liveGroups.authority[1]+=" destitution cotisationDeguisee";
liveGroups.voting[1]+=" procuration";
liveGroups.meeting[1]+=" pointObligatoire";
liveMoments.pending.push("ajournementDebat");
liveMoments.after.push("memeQuestion");
liveMoments.opening.push("pointObligatoire");
liveMoments.vote.push("procuration");
liveFollow.ajournementDebat=[["Calculer les deux tiers","M15"],["L’interprétation est contestée","I08"]];
liveFollow.memeQuestion=[["Il s’agit d’une décision d’AG à révoquer","M17"],["Le texte diffère réellement","M01"]];
liveFollow.destitution=[["Déposer une plainte selon les statuts","I03"],["Contester l’interprétation","I08"]];
liveFollow.procuration=[["Vérifier les personnes habilitées","voteHabilite"],["Le résultat est déjà proclamé","voteConteste"]];
liveFollow.pointObligatoire=[["Déplacer plutôt le point","M19"],["Contester la décision","appel"]];
liveFollow.cotisationDeguisee=[["Vérifier l’avis requis","I09"],["Vérifier la compétence","I18"]];
liveTrees.blocage.choices.push(["On propose d’ajourner le débat","ajournementDebat"]);
liveTrees.revenir.choices.push(["La même proposition revient dans la séance","memeQuestion"]);

// v23 : tactiques ajoutées à la vérification complète (accès, enregistrement, compétence exclusive)
const manoeuvres23 = {
  enregistrementNonAutorise:{
    base:"I06", title:"Un membre filme ou diffuse l’assemblée en direct", en:"Unauthorized recording or live stream",
    chair:"Nos assemblées sont privées. Seul l’enregistrement audiovisuel officiel du Syndicat est autorisé (16.01). Je vous demande de cesser d’enregistrer ou de diffuser maintenant.",
    member:"Question de règlement. Une personne enregistre ou diffuse l’assemblée. L’article 16.01 ne permet que l’enregistrement officiel du Syndicat.",
    trap:"La présidence peut exiger l’arrêt, mais pas saisir un téléphone ni forcer l’effacement. Si la personne refuse, appliquer 16.05.1 puis 16.05.2 : perte du droit de parole ou expulsion, sous réserve de l’acceptation de la majorité des membres actifs présents. Une diffusion faite dans le but de nuire peut faire l’objet d’une plainte (37.01, 11)), mais pas d’une sanction décidée sur-le-champ par l’assemblée.",
    archive:"Consigner l’heure, le constat, la demande de cesser, la réponse, toute mesure du 16.05.2 avec son résultat et toute plainte annoncée. Ne pas inscrire de nom au PV sans nécessité.",
    ref:"301, art. 16.01, 16.05.1, 16.05.2, 16.08 et 37.01",
    conditions:["Non pour le rappel","Oui, question de règlement","Non","Sans objet","Majorité des membres actifs présents pour une mesure du 16.05.2"],
    keys:"filmer l assemblee;enregistrer l assemblee;diffuser en direct;live facebook;facebook live;enregistrement audio;cellulaire qui filme;telephone qui enregistre;diffusion sur les reseaux"
  },
  admissionContestee:{
    base:"I14", title:"Des personnes non identifiées ou non membres sont dans la salle", en:"Admission and identification of attendees",
    chair:"Seuls les membres et les personnes dûment autorisées peuvent assister (16.01). Je demande aux personnes qui ne sont pas inscrites de se présenter à l’accueil avec une pièce d’identité avec photo émise par une autorité gouvernementale.",
    member:"Question de règlement. Des personnes présentes ne semblent pas avoir été admises selon l’article 16.01. Je demande une vérification.",
    trap:"La vérification se fait à l’accueil, avant le vote, sans débat de fond dans la salle. Les invités autorisés n’ont ni carton ni droit de vote. Le carton distinctif n’est remis qu’aux membres actifs concernés à l’inscription (16.10). Les membres retraités peuvent assister aux AGA et AGO sans parole ni vote, sauf les cas du 6.02.1 (6.02 B)). Si un vote est déjà en cours, traiter d’abord le décompte (voteHabilite).",
    archive:"Consigner l’heure, le nombre de personnes vérifiées, celles qui ont quitté, l’effet sur le quorum et sur tout vote déjà pris.",
    ref:"301, art. 6.02, 16.01, 16.02, 16.08 et 16.10",
    conditions:["Non pour le rappel","Oui, question de règlement","Non","Sans objet","Aucun vote : vérification"],
    keys:"pas membre dans la salle;non membre;personne non inscrite;verifier les cartes;piece d identite;intrus;faire sortir les non membres;qui est dans la salle;carte de membre"
  },
  competenceExclusive:{
    base:"I18", title:"On veut voter une grève, un mandat ou une entente en assemblée générale", en:"Matter reserved to another assembly",
    chair:"Cette décision relève du mandat exclusif de l’assemblée d’accréditation, d’arrondissement ou de service extraordinaire (12.01). Cette assemblée-ci peut en débattre, mais elle ne peut pas trancher. Je déclare la proposition irrecevable sous cette forme.",
    member:"Question de règlement. L’article 12.01 réserve ce type de décision à l’assemblée extraordinaire de l’accréditation visée. Je demande une décision sur la recevabilité.",
    trap:"La manœuvre passe souvent par les affaires nouvelles d’une AGO, quand la salle est mobilisée. L’AGO peut adopter une recommandation ou demander la convocation, mais pas le mandat de grève, le mandat de négociation, la ratification ou l’entente. Le vote secret serait de toute façon obligatoire (16.10), et l’assemblée compétente se convoque selon 12.02 et 12.03. Contester l’interprétation va au CE (19.03.1 C)).",
    archive:"Consigner le libellé, l’article invoqué, la décision sur la recevabilité, la voie indiquée et toute demande de convocation.",
    ref:"301, art. 9.03, 12.01, 12.02, 12.03, 16.08, 16.10 et 19.03.1 C)",
    conditions:["Oui pour la motion","Oui, question de règlement","Sur la recevabilité","Sans objet","Présidence : recevabilité"],
    keys:"voter la greve en assemblee generale;mandat de greve aux affaires nouvelles;voter la greve ce soir;ratifier l entente ici;voter le mandat de negociation;adopter l entente de principe en ago;greve en ago"
  }
};
for (const [id,{keys,...entry}] of Object.entries(manoeuvres23)) {
  liveExtras[id]=entry; liveLabels[id]=[entry.title,entry.title]; aliases[id]=keys;
}
liveGroups.floor[1]+=" enregistrementNonAutorise";
liveGroups.meeting[1]+=" admissionContestee";
liveGroups.authority[1]+=" competenceExclusive";
liveMoments.opening.push("admissionContestee");
liveMoments.before.push("competenceExclusive");
liveMoments.paused.push("enregistrementNonAutorise");
liveFollow.enregistrementNonAutorise=[["La personne refuse d’obtempérer","I06"],["Contester la décision","appel"]];
liveFollow.admissionContestee=[["Un vote compte une personne non habilitée","voteHabilite"],["Le quorum est en doute","I10"]];
liveFollow.competenceExclusive=[["Proposer plutôt une recommandation","M01"],["Contester l’interprétation","I08"]];
liveTrees.incident.choices.push(["Quelqu’un filme ou diffuse l’assemblée","enregistrementNonAutorise"],["Des non-membres sont dans la salle","admissionContestee"]);
