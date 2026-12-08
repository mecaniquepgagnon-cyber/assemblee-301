// Chaque entrée fournit le vocabulaire du membre et celui entendu par la présidence.
const liveLabels = {
 M01:["Déposer une proposition","« Je propose que… »"], M02:["Présenter une autre solution","« J’ai une contre-proposition »"],
 M03:["Modifier la proposition","« Je veux changer le texte »"], M04:["Modifier l’amendement","« Je sous-amende »"],
 M05:["Retirer ma proposition","« Je retire ma motion »"], M06:["Séparer deux questions","« Votons les deux parties séparément »"],
 M07:["Confier un mandat au comité","« Envoyons ça au comité »"], M08:["Demander un renvoi pendant le débat","« Je propose un renvoi avant le vote »"],
 M09:["Transmettre une question au CE ou à l’AG","« Le conseil devrait référer la question »"], M10:["Faire retourner un rapport rejeté","« Le rapport du comité est rejeté »"],
 M11:["Reporter l’étude à plus tard","« On pourrait remettre ça »"], M12:["Mettre de côté ou reprendre","« On met ça sur la table »"],
 M13:["Passer au prochain point","« Passons aux affaires suivantes »"], M14:["Mettre fin au débat","« Je demande le vote »"],
 M15:["Lever la séance","« Je propose l’ajournement »"], M16:["Demander une pause","« Peut-on suspendre dix minutes ? »"],
 M17:["Révoquer une décision d’AG","« Revenons sur la décision de l’AG »"], M18:["Réexaminer une décision hors AG","« Reprenons cette décision du conseil »"],
 M19:["Changer l’ordre du jour","« J’aimerais ajouter un point »"], M20:["Vérifier si une règle peut être suspendue","« Suspendons cette règle »"],
 I01:["Prendre la parole","« Je veux intervenir »"], I02:["Demander une précision","« J’ai une question d’information »"],
 I03:["Soulever une question de règlement","« Point d’ordre ! »"], I04:["Signaler une atteinte urgente à un droit","« Question de privilège ! »"],
 I05:["Ramener le débat au sujet","« On s’éloigne du sujet »"], I06:["Faire rétablir l’ordre","« On m’insulte au micro »"],
 I07:["Contester une décision de procédure","« J’en appelle de votre décision »"], I08:["Contester une interprétation des statuts","« Ce n’est pas ce que disent les statuts »"],
 I09:["Donner un avis de motion","« Je donne avis pour la prochaine assemblée »"], I10:["Faire vérifier le quorum","« Il n’y a plus assez de monde »"],
 I11:["Faire relire les mots exacts","« Sur quoi vote-t-on au juste ? »"], I12:["Faire inscrire ma dissidence","« Je veux que mon opposition soit au PV »"],
 I13:["Déclarer un intérêt","« Je suis personnellement concerné »"], I14:["Demander le huis clos","« Est-ce que les invités doivent sortir ? »"],
 I15:["Limiter ou prolonger le temps de parole","« Ça fait longtemps qu’il parle »"], I16:["Vérifier qui doit présider","« Qui remplace le président ? »"],
 I17:["Faire corriger le procès-verbal","« Le PV contient une erreur »"], I18:["Vérifier si l’assemblée peut décider","« Ce sujet est-il de notre ressort ? »"],
 V01:["Mettre un texte aux voix","« Qui est pour ? Qui est contre ? »"], V02:["Demander le scrutin secret","« Je veux voter en secret »"],
 V03:["Appliquer le secret obligatoire","« Peut-on voter cette convention à main levée ? »"], V04:["Traiter une égalité","« C’est moitié-moitié »"],
 V05:["Vérifier un résultat contesté","« Le décompte ne balance pas »"], V06:["Vérifier le mode de vote","« Peut-on voter par appel nominal ou en ligne ? »"],
 D01:["Vérifier la désignation de la présidence","« Élisez une présidence de séance »"], D02:["Reporter sans fixer de date","« Remettons ça indéfiniment »"],
 appui:["Appuyer une proposition","« J’appuie »"], replique:["Inviter le proposeur à conclure","« Est-ce que le proposeur peut conclure ? »"]
};

// Formulations pour les fiches dont le répertoire historique donne la phrase de la présidence.
const memberWords = {
 M01:"Je propose que [mesure précise] soit adoptée.",M02:"Je souhaite proposer une autre solution. Puis-je préciser les mots que je veux modifier ?",
 M03:"Je propose de remplacer « [texte actuel] » par « [nouveau texte] » dans la proposition.",
 M09:"Je propose que le Conseil syndical réfère [question] à [instance], avec la recommandation suivante : [texte].",
 M10:"Le rapport ayant été rejeté, je demande que son renvoi au comité soit consigné.",
 M11:"Je demande si un report à [date] est recevable au stade où nous sommes.",
 M13:"Je demande le passage au point suivant. Quel sera le sort du point en cours ?",
 M20:"Quelle disposition permettrait de suspendre cette règle pour ce point ?",
 I01:"Je demande la parole sur la proposition.",I02:"J’aimerais une précision sur [élément] avant de me prononcer.",
 I05:"Rappel à l’ordre du jour. Le point soumis porte sur [sujet].",I06:"Je demande à la présidence d’intervenir au sujet des propos qui viennent d’être tenus.",
 I09:"Je donne avis de mon intention de proposer [texte] à [instance].",I11:"Je demande la relecture du texte exact avant le vote.",
 I12:"Je demande que ma dissidence sur [décision] soit inscrite au procès-verbal.",I13:"Je déclare mon intérêt dans cette question. Quelle règle encadre ma participation ?",
 I14:"Je demande que la présidence précise qui peut assister à l’étude de ce point.",I15:"Quelle règle encadre le temps de parole pour ce débat ?",
 I16:"Qui est habilité à prendre la présidence pour ce point ?",I17:"Au point [numéro] du procès-verbal, je demande de remplacer [texte] par [correction].",
 I18:"Question de règlement. Quel article donne à notre instance compétence pour décider de ce point ?",
 V01:"Je demande que le texte soumis soit précisé avant la mise aux voix.",V03:"Je demande que le scrutin secret prévu pour cette décision soit organisé.",
 V04:"Je demande que l’égalité soit confirmée et que la règle applicable soit précisée.",V05:"Je demande la vérification du décompte avant la proclamation du résultat.",
 V06:"Quel mode de vote nos règles autorisent-elles pour cette décision ?"
};
const liveGroups = {
 business:["Propositions et modifications","M01 appui M02 M03 M04 M05 M06 I11"],
 timing:["Renvoi, report et clôture","renvoi M07 M08 M09 M10 M11 D02 M12 M13 M14 replique M15 M16"],
 floor:["Parole et interruptions","I01 I02 I03 I04 I05 I06 I15"],
 voting:["Scrutin et résultat","blocage ordreVote resultat secret V01 V02 V03 V04 V05 V06 I12"],
 authority:["Présidence, recours et mandat","appel I07 I08 I18 personnel I13 I14 I16 D01 M20"],
 meeting:["Ordre du jour, quorum et suivi","I10 M19 I17 I09 M17 M18"]
};
const liveMoments = {
 "":["renvoi","blocage","M03","incident","appel","ordreVote"],
 opening:["I10","I16","M19","I18","I14","I17"],
 before:["M01","appui","renvoi","I18","M19","I01"],
 pending:["M03","renvoi","blocage","M05","M14","incident"],
 amendment:["M04","ordreVote","I11","blocage","M14","incident"],
 subamendment:["ordreVote","I11","I03","blocage","incident","M14"],
 vote:["ordreVote","I03","V05","I10","V04","V01"],
 after:["resultat","V05","revenir","I12","M10","I17","M13"],
 paused:["I10","I04","I11","I16","I18"],
 closed:["I17","I09","revenir","M10","I12"]
};
const liveTrees = {
 renvoi:{name:"Renvoyer une question au comité",question:"Où en est la proposition ?",keys:"envoyer ça au comité;envoyons ca en comite;renvoyer;renvoie;renvoi;faire étudier le dossier;referer au comite;mandater un comité", choices:[
 ["Aucune proposition en débat","M07"],["Une proposition est en débat","M08"],["Le vote est commencé","renvoiVote"],["Le résultat a été proclamé","revenir"],["Le CS veut saisir le CE ou l’AG","M09"]]},
 blocage:{name:"Intervenir avant un vote",question:"Pour quelle raison intervenir ?",keys:"empêcher le vote;bloquer une proposition;bloquer le vote;pas voter tout de suite;stopper le vote;contre cette motion;vote trop vite;voter sans debat;vote précipité",choices:[
 ["Personne n’a appuyé","sansAppui"],["Le texte n’a pas été lu","nonLu"],["Un amendement reste à décider","ordreVote"],["Des membres sont partis","I10"],["Il faut une étude","renvoi"],["Je suis contre le fond","opposition"],["La décision est déjà annoncée","revenir"]]},
 incident:{name:"Traiter une interruption",question:"Qu’est-ce qui interrompt la séance ?",keys:"on m interrompt;il coupe la parole;interruption;incident;plus de son",choices:[
 ["Une règle aurait été enfreinte","I03"],["Un droit ou la participation est compromis","I04"],["On s’écarte du sujet","I05"],["Des paroles offensantes sont prononcées","I06"],["Un membre veut seulement une précision","I02"],["Le quorum est en doute","I10"]]},
 appel:{name:"Contester la décision de la présidence",question:"Qu’est-ce qui est contesté ?",keys:"challenger le président;challenger la chaise;contester la décision;appel de la décision;président refuse",choices:[
 ["La manière de conduire le débat","I07"],["L’interprétation d’un article des statuts","I08"],["Le décompte du scrutin","V05"],["La décision de fond déjà adoptée","revenir"]]},
 ordreVote:{name:"Savoir quel texte voter en premier",question:"Quel texte reste à décider ?",keys:"ordre des votes;on vote quoi;sur quoi on vote;quel texte voter;amendement avant la principale;voter sur la principale;vote sur le sous amendement",choices:[
 ["Un sous-amendement","voteSous"],["Un amendement","voteAmend"],["La proposition principale seule","voteFond"],["Une question préalable","M14"],["Le texte est incertain","I11"]]},
 secret:{name:"Choisir le mode de scrutin",question:"Pourquoi demande-t-on le secret ?",keys:"vote secret;scrutin secret;voter en secret;vote anonyme;bulletin secret",choices:[
 ["L’objet exige le secret","V03"],["Un membre le demande pour un autre objet","V02"],["On propose un vote nominal ou électronique","V06"],["On conteste le droit de vote d’une personne","voteHabilite"]]},
 revenir:{name:"Revenir sur une décision",question:"Quelle décision veut-on revoir ?",keys:"revenir sur une décision;annuler une décision;refaire le vote;vote déjà passé;reconsidérer",choices:[
 ["Une décision adoptée en assemblée générale","M17"],["Une décision prise dans une autre instance","M18"],["Le résultat du décompte est contesté","V05"],["Le procès-verbal rapporte mal la décision","I17"]]},
 personnel:{name:"Conditions d’emploi des salariés du 301",question:"Qu’est-ce qui est soumis au Conseil syndical ?",keys:"modifier les conditions d emploi;conditions des employés du 301;salariés du 301;changer les salaires du personnel;personnel du syndicat;horaire des employes du bureau",choices:[
 ["Une convention ou lettre d’entente recommandée par le CE","ratifier"],["Une demande d’étude à transmettre au CE","M09"],["Une modification directe, sans recommandation","sansRec"],["Une autre mesure administrative","autreMesure"]]}
};
const liveExtras = {
 // Base pour les conditions, puis texte prioritaire au micro pour chaque rôle et tâche d’archive.
 sansAppui:{base:"I03",title:"Vérifier l’appui",en:"Point of order on seconding",member:"Question de règlement. Qui a appuyé cette proposition ?",chair:"Y a-t-il un appui ? J’attends l’appui avant d’ouvrir la discussion.",archive:"Identifier l’appuyeur si quelqu’un appuie, puis noter et lire le texte.",trap:"Un appui ne fait pas adopter la proposition.",ref:"301, art. 16.08 et 16.11"},
 nonLu:{base:"I03",title:"Faire lire le texte",en:"Point of order on reading the motion",member:"Question de règlement. Je demande que le texte exact soit lu avant le débat.",chair:"Je demande au secrétaire archiviste de relire le texte exact avant que nous poursuivions.",archive:"Relire la version notée et identifier toute modification proposée.",trap:"Une correction qui change le fond demande un amendement recevable.",ref:"301, art. 16.08, 16.11 et 16.13"},
 renvoiVote:{base:"I02",title:"Identifier le texte déjà mis aux voix",en:"Request for clarification",member:"Quel texte est présentement soumis au vote ?",chair:"Le scrutin porte sur [texte]. Quel écart de procédure précis est soulevé ?",archive:"Identifier le texte et le stade du scrutin, puis noter toute décision sur sa conduite.",trap:"Une demande de renvoi ne suspend pas le scrutin. Un écart précis peut donner lieu à une question de règlement.",ref:"301, art. 16.06, 16.08 et 16.11"},
 opposition:{base:"I01",title:"Exprimer son opposition",en:"Speaking against the motion",member:"Je demande la parole pour expliquer pourquoi je voterai contre cette proposition.",chair:"Vous avez la parole sur le fond de la proposition.",archive:"Garder le libellé à l’étude et la liste des demandes de parole.",trap:"Si le vote est ouvert, exprimer son choix selon le mode annoncé.",ref:"301, art. 16.06 et 16.10"},
 voteSous:{base:"V01",title:"Décider du sous-amendement",en:"Vote on the subamendment",member:"Je demande la lecture du sous-amendement soumis au vote.",chair:"Nous votons sur le sous-amendement suivant : [texte].",archive:"Noter le résultat. Relire ensuite l’amendement dans la version qui en découle.",trap:"La proposition principale attend la décision sur l’amendement.",ref:"301, art. 16.13 et 16.14 · Bourinot, art. 38"},
 voteAmend:{base:"V01",title:"Décider de l’amendement",en:"Vote on the amendment",member:"Je demande la lecture de l’amendement dans sa version actuelle.",chair:"Le vote porte sur l’amendement suivant : [texte].",archive:"Noter le résultat. Préparer la version de la principale qui sera soumise.",trap:"L’adoption de l’amendement laisse la principale à décider.",ref:"301, art. 16.11 et 16.13 · Bourinot, art. 38"},
 voteFond:{base:"V01",title:"Décider de la principale",en:"Vote on the main motion",member:"Je demande de relire la proposition dans sa version finale.",chair:"La proposition soumise à votre décision se lit comme suit : [texte final].",archive:"Inscrire le libellé final et le résultat proclamé.",trap:"Vérifier le quorum, le mode de scrutin et le seuil propre à l’objet.",ref:"301, art. 16.09 à 16.11"},
 appui:{base:"I01",title:"Appuyer la proposition",en:"Seconding a motion",member:"J’appuie la proposition.",chair:"L’appui est reçu. Le secrétaire archiviste va noter et lire la proposition.",archive:"Identifier la proposition et son appuyeur. Relire le texte avant la discussion.",trap:"L’appui permet de poursuivre l’examen du texte.",ref:"301, art. 16.11",conditions:["Non","Non","Non","Non","Aucun vote sur l’appui"]},
 replique:{base:"I01",title:"Inviter le proposeur à clore le débat",en:"Mover’s closing remarks",member:"La présidence souhaite-t-elle inviter le proposeur à clore le débat ?",chair:"J’estime que la question a été suffisamment débattue. J’invite la personne qui l’a proposée à clore le débat.",archive:"Identifier le texte demeuré en débat et préparer sa lecture.",trap:"La question préalable d’un membre suit sa propre procédure.",ref:"301, art. 16.15 et 16.16",conditions:["Non","Non","Sans objet","Sans objet","Décision de conduite"]},
 ratifier:{base:"M01",title:"Traiter la recommandation du CE",en:"Ratification of a recommendation",member:"Je demande la lecture de la recommandation du CE et du texte à ratifier.",chair:"Quelle convention ou lettre d’entente le CE recommande-t-il au Conseil syndical de ratifier ?",archive:"Joindre la recommandation et le texte exact, puis consigner la décision du CS.",trap:"Vérifier l’objet du scrutin et les personnes habilitées.",ref:"301, art. 14.07 L), 15.06 B), 16.10 et 16.11"},
 sansRec:{base:"I03",title:"Vérifier la compétence avant le vote",en:"Point of order on jurisdiction",member:"Question de règlement. Quelle recommandation du CE est soumise à ratification ?",chair:"Avant de soumettre cette modification, je vérifie si le CE a recommandé le texte et si le membre demande plutôt une étude.",archive:"Identifier la convention ou la lettre visée et la présence d’une recommandation du CE.",trap:"Un renvoi pour étude et une ratification sont deux décisions distinctes.",ref:"301, art. 14.01, 14.07 L), 15.06 B) et 16.08"},
 autreMesure:{base:"I02",title:"Identifier la mesure administrative",en:"Request for clarification",member:"Quel texte et quelle autorité encadrent cette modification ?",chair:"Précisez la mesure proposée et la disposition qui donne compétence à cette instance.",archive:"Relever le texte visé avant de qualifier la décision.",trap:"Les articles relatifs aux conventions et lettres d’entente visent ces instruments précis.",ref:"301, art. 14.07 L) et 15.06 B)"}
};
const liveFollow = {
 M01:[["L’appui manque","sansAppui"],["Appuyée, notée et lue","@pending"],["Une autre proposition est déjà pendante","M02"]],
 appui:[["Le texte est maintenant noté et lu","@pending"],["Le texte est incertain","I11"]],
 M02:[["Le changement concerne la principale","M03"],["Il concerne l’amendement","M04"],["Il s’agit d’un autre sujet","M13"]],
 M03:[["L’amendement est reçu, appuyé et lu","@amendment"],["La recevabilité est contestée","appel"]],
 M04:[["Le sous-amendement est reçu, appuyé et lu","@subamendment"],["On veut voter maintenant","ordreVote"]],
 M05:[["Retrait consenti et prononcé","@before"],["Retrait refusé","I01"]],
 M07:[["Le mandat doit être précisé","I11"],["Mise aux voix du renvoi","ordreVote"]],
 M08:[["Renvoi déclaré recevable : préciser le mandat","mandatRenvoi"],["Renvoi déclaré irrecevable : modifier le texte","M03"],["Demande conjointe de retrait","M05"],["Un membre conteste la décision","appel"]],
 M09:[["Il y a déjà une proposition en débat","M08"],["Faire lire le mandat de renvoi","I11"]],
 M10:[["Consigner le retour au comité","I17"]],M11:[["Une autre proposition est pendante","M08"],["On souhaite plutôt un mandat d’étude","renvoi"]],
 M12:[["Un membre veut un report daté","M11"],["Le texte à reprendre est incertain","I11"]],
 M14:[["Les deux tiers sont atteints","apresPrealable"],["Les deux tiers ne sont pas atteints","reprendreDebat"]],
 M15:[["Ajournement adopté et prononcé","@closed"],["Confirmer que l’ajournement est rejeté","@ajournementRejete"]],
 M16:[["Suspension prononcée","@paused"],["On souhaite lever la séance","M15"]],
 M17:[["Vérifier l’avis de motion","I09"]],M18:[["Il s’agit plutôt d’une erreur au PV","I17"]],
 I03:[["La présidence est contestée","appel"],["L’intervention est réglée","reprendreDebat"]],
 I04:[["Une pause est nécessaire","M16"],["Le problème est réglé","reprendreDebat"]],
 I06:[["Les propos sont retirés","reprendreDebat"],["La personne refuse d’obtempérer","refusOrdre"]],
 I07:[["L’appel porte sur les statuts","I08"],["La question de procédure est réglée","reprendreDebat"]],
 I10:[["Quorum confirmé","reprendreDebat"],["Quorum manquant ou indéterminé","sansQuorum"]],
 I11:[["La relecture suffit","reprendreDebat"],["Un changement de fond est demandé","M03"]],
 V01:[["Le décompte semble douteux","V05"],["Il y a égalité","V04"],["Résultat proclamé : identifier le texte décidé","resultat"]],
 V02:[["La demande est adoptée","organiserSecret"],["La demande est rejetée","modeOrdinaire"]],
 V03:[["Préparer le scrutin","organiserSecret"]],V05:[["Doute après un vote à main levée","voteDebout"],["Le résultat est déjà proclamé","voteConteste"]],
 voteSous:[["Sous-amendement adopté","@amendment:subOui"],["Sous-amendement rejeté","@amendment:subNon"]],
 voteAmend:[["Amendement adopté","@pending:amOui"],["Amendement rejeté","@pending:amNon"]],
 voteFond:[["Proposition adoptée et résultat proclamé","@after:fondOui"],["Proposition rejetée et résultat proclamé","@after:fondNon"]],
 sansAppui:[["Un membre appuie","appui"],["Personne n’appuie","finSansAppui"]],
 nonLu:[["Le secrétaire archiviste relit le texte","I11"]], sansRec:[["Le membre demande une étude","M09"],["Le CE a déposé une recommandation","ratifier"]]
};
Object.assign(liveExtras,{
 apresPrealable:{base:"M14",title:"Passer au vote sans débat",en:"Putting the question",member:"Quel est le texte exact mis aux voix ?",chair:"Les deux tiers requis sont atteints. Je mets la proposition principale aux voix sans débat.",archive:"Inscrire le résultat de la question préalable séparément du vote sur le fond.",trap:"Si plusieurs textes sont en jeu, faire clarifier la portée de la question préalable avant son vote.",ref:"301, art. 16.15"},
 reprendreDebat:{base:"I02",title:"Reprendre au point interrompu",en:"Resuming business",member:"Quelle question reprend-on et à qui revient la parole ?",chair:"Nous reprenons [texte exact] au stade [stade]. La parole revient à [personne].",archive:"Reprendre le dernier texte confirmé et la file de parole. Retrouver le point d’ordre du jour.",trap:"Après un incident de quorum, vérifier les présences avant toute décision.",ref:"301, art. 16.04, 16.06 et 16.08"},
 refusOrdre:{base:"I06",title:"Traiter le refus d’obtempérer",en:"Dealing with disorder",member:"Quelle mesure précise la présidence soumet-elle à l’assemblée ?",chair:"Le rappel est resté sans effet. Je soumets [mesure précise] à l’acceptation de la majorité des membres actifs présents.",archive:"Inscrire la mesure, le résultat et l’effet d’un départ sur le quorum.",trap:"L’article 16.05.2 encadre la perte du droit de parole et l’expulsion.",ref:"301, art. 16.05.1 et 16.05.2"},
 sansQuorum:{base:"I10",title:"Arrêter les affaires décisionnelles",en:"Absence of quorum",member:"Je demande que la vérification des présences et son résultat soient consignés.",chair:"Les affaires décisionnelles sont interrompues. Nous vérifions le seuil applicable et les présences.",archive:"Noter l’heure, le nombre vérifié et le dernier point réglé. Contrôler de nouveau avant la reprise.",trap:"Lorsque le seuil local est indéterminé, vérifier la règle applicable avant de décider.",ref:"301, art. 8.04, 9.04, 14.04, 15.04 et 16.18 · Bourinot, art. 34"},
 organiserSecret:{base:"V03",title:"Organiser le scrutin secret",en:"Conducting a secret ballot",member:"Qui est habilité à recevoir un bulletin pour ce vote ?",chair:"Voici le texte soumis, les membres habilités, les modalités du scrutin et l’heure de clôture.",archive:"Consigner les modalités et les totaux, en préservant le secret du choix individuel.",trap:"Vérifier la règle particulière du scrutin et l’unicité du vote.",ref:"301, art. 16.10 et dispositions propres à l’objet"},
 modeOrdinaire:{base:"V01",title:"Appliquer le mode de vote prévu",en:"Ordinary voting procedure",member:"Quel mode sera utilisé pour voter sur le fond ?",chair:"La demande de secret est rejetée. Pour ce vote, j’applique le mode prévu par nos statuts.",archive:"Consigner le résultat de la demande de secret et identifier séparément le vote au fond.",trap:"Vérifier toute exigence de secret obligatoire avant de poursuivre.",ref:"301, art. 16.10"},
 voteDebout:{base:"V01",title:"Vérifier le vote à main levée en salle",en:"Standing vote",member:"Je signale un doute sur le résultat du vote à main levée.",chair:"Il y a un doute sur le vote à main levée. Je demande un vote debout.",archive:"Noter le décompte vérifié et la proclamation de la présidence.",trap:"Pour un scrutin secret ou à distance, identifier la procédure propre à ce mode.",ref:"301, art. 16.10"},
 finSansAppui:{base:"I03",title:"Constater l’absence d’appui",en:"Motion without a seconder",member:"Je demande que soit précisé si la proposition a reçu un appui.",chair:"Aucun appui n’a été exprimé. La proposition ne passe pas à la discussion.",archive:"Distinguer l’absence d’appui d’un rejet au vote.",trap:"Aucun résultat de vote sur le fond ne doit être annoncé.",ref:"301, art. 16.11"}
});
const liveFeedback = {
 subOui:"Sous-amendement adopté. Relire l’amendement modifié.",subNon:"Sous-amendement rejeté. Relire l’amendement dans sa version précédente.",
 amOui:"Amendement adopté. Relire la proposition principale modifiée.",amNon:"Amendement rejeté. Revenir à la version précédente de la principale.",
 fondOui:"Proposition adoptée. Consigner le libellé final et le résultat.",fondNon:"Proposition rejetée. Consigner le résultat et vérifier le suivi applicable."
};
liveExtras.mandatRenvoi={base:"M07",title:"Mettre le renvoi recevable en décision",en:"Decision on referral",member:"Je propose de confier [question] à [comité] pour [mandat], avec rapport le [date].",chair:"La recevabilité a été tranchée sur le fondement de [règle]. Je fais lire le mandat du renvoi avant de le soumettre.",archive:"Consigner le fondement retenu, le mandat, le destinataire, l’échéance et le sort de la principale.",trap:"Les modalités de la motion incidente dépendent de la règle effectivement retenue. Un vote sur le renvoi ne tranche pas le fond.",ref:"301, art. 16.11 et 16.18 · Bourinot, art. 40 e)",conditions:["Selon la règle retenue","Non","Sur le renvoi si recevable","Sur le mandat si permis","Vérifier le seuil applicable"]};
liveFollow.mandatRenvoi=[["Renvoi adopté","suiviRenvoi"],["Renvoi rejeté","reprendreDebat"]];
liveExtras.suiviRenvoi={base:"I02",title:"Transmettre le mandat adopté",en:"Recording the referral",member:"À quelle séance le comité doit-il faire rapport ?",chair:"Le renvoi est adopté. Le dossier va à [comité] avec le mandat [mandat] et le retour prévu [échéance].",archive:"Transmettre le libellé adopté au destinataire. Inscrire le retour prévu à l’ordre des suivis.",trap:"Le procès-verbal doit refléter la décision sur le renvoi et l’état de la principale.",ref:"301, art. 16.11 et 16.18 · Bourinot, art. 40 e)",conditions:["Sans objet","Sans objet","Sans objet","Sans objet","Résultat déjà proclamé"]};
liveFollow.M07=[["Le mandat doit être précisé","I11"],["Renvoi autonome adopté","suiviRenvoi"],["Renvoi autonome rejeté","M13"]];
liveTrees.resultat={name:"Consigner le résultat annoncé",question:"Sur quoi portait le vote qui vient de se terminer ?",keys:"noter le résultat;résultat annoncé;résultat proclamé;vote terminé;motion adoptée;motion rejetée",choices:[["Sur un sous-amendement","resultatSous"],["Sur un amendement","resultatAmend"],["Sur la proposition principale","resultatFond"],["Sur la question préalable","resultatPrealable"],["Sur un renvoi recevable","resultatRenvoi"]]};
liveTrees.resultatSous={name:"Résultat du sous-amendement",question:"Quel résultat la présidence a-t-elle proclamé ?",choices:liveFollow.voteSous,keys:"sous amendement adopté;sous amendement rejeté"};
liveTrees.resultatAmend={name:"Résultat de l’amendement",question:"Quel résultat la présidence a-t-elle proclamé ?",choices:liveFollow.voteAmend,keys:"amendement adopté;amendement rejeté"};
liveTrees.resultatFond={name:"Résultat de la principale",question:"Quel résultat la présidence a-t-elle proclamé ?",choices:liveFollow.voteFond,keys:"principale adoptée;principale rejetée"};
liveTrees.resultatPrealable={name:"Résultat de la question préalable",question:"Les deux tiers des membres actifs présents ont-ils voté pour ?",choices:liveFollow.M14,keys:"question préalable adoptée;question préalable rejetée"};
liveTrees.resultatRenvoi={name:"Résultat du renvoi",question:"Quel est le résultat sur le renvoi ?",choices:liveFollow.mandatRenvoi,keys:"renvoi adopté;renvoi rejeté"};
const guideReferences = [
 ["SCFP · Guide de procédure des assemblées","Outil de formation du SCFP fondé sur Bourinot. Non contraignant : le 301 prévaut.","https://scfp.ca/sites/default/files/parli_pro_handbook_fr.pdf"],
 ["SCFP · Aide-mémoire pour la présidence","Outil de formation du SCFP. Non contraignant : le 301 prévaut.","https://scfp.ca/sites/default/files/parli_pro_guide_for_the_chair_fr.pdf"],
 ["SCFP · Glossaire","Vocabulaire seulement.","https://scfp.ca/sites/default/files/parli_pro_glossary_fr.pdf"]
];
// Suites procédurales qui peuvent survenir après les autres interventions du répertoire.
Object.assign(liveFollow,{
 M06:[["Le texte peut être divisé : relire chaque question","I11"],["Les éléments sont indissociables","M03"]],
 M13:[["Le point est réglé : aborder un nouveau point","@before"],["Un texte est toujours en débat","I11"]],
 M19:[["Le nouveau point dépasse l’avis","I18"],["L’ordre du jour adopté doit être relu","I11"]],
 M20:[["La présidence demande le fondement","I02"],["Son interprétation des statuts est contestée","I08"]],
 I01:[["Le membre formule une proposition","M01"],["Le membre veut modifier le texte","M03"],["L’orateur est interrompu","incident"]],
 I02:[["La précision porte sur le texte","I11"],["La réponse soulève un écart de procédure","I03"],["La réponse est donnée","reprendreDebat"]],
 I05:[["L’orateur revient au sujet","reprendreDebat"],["Le membre souhaite déplacer le point","M19"]],
 I08:[["Préciser l’interprétation à transmettre","I11"],["Consigner la décision rendue","I17"]],
 I09:[["L’avis vise une révocation en AG","M17"],["Identifier l’instance compétente","I18"]],
 I12:[["Le procès-verbal ne reflète pas la demande","I17"],["Le scrutin était secret","V03"]],
 I13:[["Un départ peut modifier le quorum","I10"],["La présidence doit déterminer les droits de participation","I18"]],
 I14:[["La présence d’une personne est contestée","I18"],["La restriction est levée","reprendreDebat"]],
 I15:[["On veut plutôt clore le débat","M14"],["Le membre veut la parole","I01"]],
 I16:[["La personne habilitée prend la présidence","reprendreDebat"],["On propose une élection de séance","D01"]],
 I17:[["La demande modifierait la décision de fond","revenir"],["Il faut relire le libellé décidé","I11"]],
 I18:[["Le membre demande un renvoi à l’instance compétente","renvoi"],["Le membre conteste la décision","appel"]],
 V04:[["Il y a un doute sur le décompte","V05"],["Consigner le résultat proclamé","resultat"]],
 V06:[["Le secret est requis pour cet objet","V03"],["La technologie tombe en panne","V05"]],
 D01:[["Vérifier la chaîne de remplacement au 301","I16"]],
 D02:[["Un membre préfère un report daté","M11"],["Un texte demeure en débat","I11"]],
 replique:[["Le proposeur a terminé : préciser le texte soumis","ordreVote"]],
 sansQuorum:[["Suspension confirmée","@paused"],["Refaire le compte des présences","I10"]],
 ratifier:[["Vérifier le mode de scrutin","secret"],["Faire lire le texte exact","I11"]],
 autreMesure:[["Vérifier les pouvoirs de cette instance","I18"],["La demande vise une étude","M09"]],
 finSansAppui:[["La présidence passe au prochain point","@before"]],
 voteDebout:[["Une égalité est constatée","V04"],["Identifier le texte décidé","resultat"]],
 organiserSecret:[["Un incident de scrutin est signalé","V05"],["Identifier le texte décidé","resultat"]]
});

liveTrees.blocage.keys+=";comment empêcher une proposition d être votée;empêcher la mise aux voix;contrer un vote;bloquer cette motion";
