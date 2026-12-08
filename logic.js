const aliases = {
 M01:"introduire un sujet;deposer une resolution;faire une proposition;presenter une motion;je veux proposer",
 M02:"contrer;alternative;contre proposition;autre solution;proposition concurrente;je suis contre;autre option",
 M03:"modifier;changer le texte;changer la proposition;corriger la motion;ajouter une condition;enlever une partie;modifier une motion;proposer un changement",
 M04:"modifier l amendement;amender un amendement;sous amendement;changer l amendement",
 M05:"retirer;annuler ma proposition;enlever ma motion;je retire;retrait;abandonner la motion",
 M06:"scinder;diviser;voter separement;separer les points;deux votes;vote distinct;diviser la question",
 M07:"renvoi;renvoyer;comite;envoyer au comite;faire etudier;faire analyser;attendre un rapport;confier le dossier;retourner en comite",
 M08:"renvoi pendant le debat;proposition deja en debat;renvoyer au comite pendant;contrer par un renvoi;renvoi incident",
 M09:"referer au conseil executif;recommandation du conseil syndical;transmettre a une ago;transmettre a une age;referer a l assemblee;referer la question",
 M10:"rapport rejete;rejeter un rapport;retour pour reexamen;rapport refuse",
 M11:"reporter;remettre a plus tard;differer;gagner du temps;repousser le vote;ne pas voter maintenant;attendre une autre seance",
 M12:"mise de cote;mettre sur la table;deposer sur la table;reprendre un sujet;remettre sur la table;deterre la motion;reprendre un point",
 M13:"point suivant;passer au prochain sujet;passer a autre chose;changer de sujet",
 M14:"arreter le debat;clore le debat;fin au debat;fermer le debat;forcer un vote;passer au vote;passer directement au vote;je demande le vote;je demande la question;demander la question;mettre aux voix immediatement;voter tout de suite;question prealable",
 M15:"lever la seance;terminer la reunion;fermer la seance;mettre fin a l assemblee;ajourner;ajournement",
 M16:"pause;suspendre la reunion;suspendre la seance;interrompre temporairement;recess;prendre une pause",
 M17:"abroger;revoquer;annuler une decision;revenir sur un vote;annuler un vote;revenir sur une decision",
 M18:"reconsiderer;reexamen;reouvrir;revenir sur une decision;annuler une resolution;revenir sur un vote",
 M19:"ordre du jour;changer l agenda;ajouter un point;modifier l ordre du jour;deplacer un sujet;affaires nouvelles;varia",
 M20:"suspendre une regle;deroger;mettre un reglement de cote;ecarter une regle;dispense",
 I01:"droit de parole;prendre la parole;parler au micro;intervenir;qui peut parler;lever la main",
 I02:"demander un renseignement;question de procedure;question d information;demande de precision;obtenir une precision",
 I03:"rappel au reglement;point d ordre;question de reglement;point de reglement;regle pas respectee;violation de procedure;interrompre un orateur",
 I04:"question de privilege;atteinte a mes droits;je n entends pas;je n ai pas le son;probleme de micro;ne peux pas participer",
 I05:"hors sujet;recentrer;revenons au point;debat deraille;rappel a l ordre du jour",
 I06:"decorum;expulser;insulte;perturbe;perturbation;retirer des paroles;mettre quelqu un dehors;retirer le droit de parole",
 I07:"appel;contester le president;contester la presidence;renverser sa decision;faire appel;challenger;la presidence refuse",
 I08:"contester une interpretation;interpretation des statuts;interprete mal les statuts;appel au ce",
 I09:"avis de motion;donner avis;preavis;annoncer une motion;a l avance;modifier les statuts",
 I10:"quorum;pas assez de monde;combien de membres;combien de personnes;perte de quorum;partent;deconnexion;seuil de presence",
 I11:"relire;lecture de la motion;texte exact;libelle;corriger le libelle;qu est ce qu on vote",
 I12:"dissidence;faire consigner;noter mon opposition;inscrire mon opposition;au proces verbal mon vote",
 I13:"conflit d interets;declaration d interet;recusation;se retirer du vote;impartialite",
 I14:"huis clos;confidentialite;sortir un invite;exclure un invite;fermer la salle",
 I15:"limite de temps;temps de parole;limiter les interventions;prolonger le debat;temps au micro",
 I16:"president absent;preside en son absence;remplacer le president;céder la presidence;vice president;qui preside",
 I17:"corriger le pv;modifier le proces verbal;erreur au pv;adopter le pv;corriger le compte rendu",
 I18:"hors mandat;hors competence;hors convocation;non annonce;qui decide;instance competente;irrecevable;refuser un point;bloquer un point;empecher une decision",
 V01:"main levee;vote debout;majorite;abstention;compter les voix;pour et contre;decompte;seuil",
 V02:"demander un vote secret;obtenir le secret;secret du vote;exiger un scrutin secret;demande de vote secret",
 V03:"vote secret;bulletin secret;greve;ratification;rapport de mediation;election;vote obligatoire",
 V04:"egalite;egalite des voix;bris d egalite;departage;ex aequo;vote du president;voix preponderante",
 V05:"recompte;contester le resultat;annuler le scrutin;vote interrompu;bulletin rejete;vote coupe;incident de vote;resultat douteux",
 V06:"vote a distance;vote en ligne;appel nominal;teams;electronique;hybride;action network"
};
const normalize = value => String(value).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
const has = (value,pattern) => pattern.test(value);
function ranked(records, query) {
  const q = normalize(query), padded = " "+q+" ";
  if (!q) return [];
  const words = q.split(" ").filter(w => w.length > 2 && !/^(comment|pour|peux|une|les|des|est|que|faire|veux|pendant|vais|peut|estce|puis|avec)$/.test(w));
  return records.map(record => {
    const names = [record.name,...(aliases[record.id] || "").split(";")].map(normalize).filter(Boolean);
    const index = " "+normalize([record.id,record.name,record.goal,record.ref,...names].join(" "))+" ";
    const phrase = Math.max(0,...names.map(term => padded.includes(" "+term+" ") ? 8 + term.split(" ").length*3 : 0));
    const termScore = words.filter(w => index.includes(" "+w+" ")).length;
    const related = words.some(w => w.length >= 5 && names.some(name =>
      name.split(" ").some(token => token.length >= 5 &&
        (token.startsWith(w) || w.startsWith(token) ||
         (token.length === w.length && [...w].filter((c,i)=>c!==token[i]).length===1)))));
    const approximate = related ? 7 : 0;
    const article = /\d+\.\d+/.test(query) && normalize(record.ref).includes(q) ? 22 : 0;
    return {record, score:phrase + termScore*2 + article + approximate};
  }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
}
function route(query, instance, phase, records) {
  const q=normalize(query);
  const pending= /deja (en debat|propose|presente)|pendant (le |un )?debat|en train de (discuter|debattre)|motion pendante|deja sais|est en debat|motion (est |deja )?sur la table/.test(q) || phase==="pending";
  const before=/avant (de proposer|le debat|toute proposition)|aucune (motion|proposition)/.test(q) || phase==="before";
  const results=ranked(records,query);
  const id = results[0]?.record.id;
  const missing = (results[0]?.score ?? 0) < 9;
  if (/renvoi|renvo|au comite|en comite|etudi(e|er)|faire analyser/.test(q) && !/rapport (rejete|refuse)|rejeter (un |le )?rapport/.test(q)) {
    if (/referer|transmettre/.test(q) && (instance.id==="CS" || /conseil syndical/.test(q))) return {ids:["M09","M07","M08"]};
    if (phase==="vote") return {ids:["V05","I03","M08"],clarify:"Le vote est déjà en cours. Vérifie d’abord s’il y a une irrégularité à traiter avant la proclamation."};
    if (pending && !before) return {ids:["M08","M03","M05"],scenario:"renvoi"};
    if (before && !pending) return {ids:["M07","M08"],scenario:"renvoi"};
    return {ids:["M07","M08"],scenario:"renvoi",clarify:"Une proposition est-elle déjà en débat? Le choix du moment change la marche à suivre."};
  }
  if (/revenir sur (le vote|un vote|une decision)|annuler (un vote|la decision|une decision)|revoqu|reconsider/.test(q)) {
    return {ids:[["AGA","AGO","AGE","AGEU"].includes(instance.id)?"M17":"M18","I17"]};
  }
  if (/vote (precipit|trop rapide)|empecher (de voter|un vote)|stopper (le|un) scrutin/.test(q)) return {ids:["I03","M11","I10","V05"],scenario:"options",clarify:"Qu’est-ce qui rend le vote prématuré? Vérifie le texte soumis, le droit de parole, le quorum et le stade exact du scrutin."};
  if (/contest(er|e) (une |la )?decision|faire appel/.test(q) && !/resultat|interpreta/.test(q)) return {ids:["I07","I08","I03"],clarify:"L’appel dépend de ce qui est contesté : la conduite du débat, une interprétation des Statuts ou le résultat du scrutin."};
  if (/force(r)? (un|le) vote|vote(r)? (tout de suite|immediatement)|clore le debat|arret(er)? le debat|fin au debat|demande(r)? (le vote|la question)|passer (directement )?au vote/.test(q)) return {ids:["M14","V01"]};
  if (/egalite|ex aequo|departag|preponderante/.test(q)) return {ids:["V04","V05"]};
  if (/hors (sujet|mandat|competence|convocation)|non annonce|pas annonce|pas a l ordre du jour/.test(q)) return {ids:[/hors sujet/.test(q)?"I05":"I18","I03","M19"]};
  if (/pirat/.test(q) || (/bloqu|empecher|stopper|contrer/.test(q) && (!id || missing || id==="M02"))) {
    return {ids:["I03","M03","M07","M11","I07","V01"],scenario:"options",clarify:"Qu’est-ce que tu veux interrompre? Précise le texte, le stade du débat et la règle en cause si tu la connais."};
  }
  if (!results.length || missing) return {ids:[],clarify:"Précise ce que la personne veut faire et le moment de la séance. Essaie par exemple « quelqu’un veut ajouter un point hors convocation » ou « une proposition est déjà en débat et je souhaite la modifier »."};
  return {ids:results.slice(0,4).map(x=>x.record.id)};
}
if (typeof module !== "undefined") module.exports={normalize,ranked,route};
