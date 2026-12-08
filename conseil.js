const passages = {
  "14.01":"Par ailleurs, lorsqu'une question jugée d'intérêt pour les membres du Syndicat est soumise à l’assemblée du Conseil syndical, elle peut, par un vote majoritaire des membres présents, référer avec ses recommandations, cette question au Conseil exécutif et/ou à la prochaine assemblée générale ordinaire ou extraordinaire, selon le cas.",
  "14.07 L)":"Adopter la recommandation du Conseil exécutif en lien avec toute convention collective ou toute lettre d'entente relative au personnel salarié du Syndicat;",
  "15.06 B)":"Recommander pour ratification toute convention collective ou toute lettre d'entente relative au personnel salarié du Syndicat, sous réserve de la ratification par le Conseil syndical;",
  "16.04":"Sans le consentement de la majorité des membres actifs présents, il n'est pas permis de s'écarter de l'ordre du jour adopté par l'assemblée.",
  "16.10":"Cependant, le scrutin secret est accordé lorsque la proposition d'un membre actif à cet effet est adoptée par plus de cinquante pour cent (50 %) des membres actifs présents à l'assemblée.",
  "16.16":"Une motion d'ajournement est toujours dans l'ordre et elle ne peut être débattue; elle doit être adoptée par les deux tiers (2/3) des membres actifs présents.",
  "10.01":"L’assemblée générale extraordinaire ne peut débattre que des sujets annoncés à l'ordre du jour et inscrits à l'avis de convocation.",
  "11.01":"L'assemblée générale extraordinaire d’urgence ne peut débattre que des sujets annoncés à l'ordre du jour et inscrits à l'avis de convocation.",
  "12.02":"À ces assemblées, il ne peut être discuté que des sujets spécifiés en cet avis.",
  "13.01":"L’assemblée d’accréditation extraordinaire d’urgence, l’assemblée d’arrondissement extraordinaire d’urgence ou l’assemblée de service extraordinaire d’urgence ne peut débattre que des sujets annoncés à l'ordre du jour et inscrits à l'avis de convocation.",
  "16.08":"Lorsqu’un membre actif soulève un de ces points, la personne qui a la parole doit suspendre son intervention et laisser le président d’assemblée y répondre.",
  "16.09":"Dans le seul cas d’égalité des voix, le président d’assemblée a droit de vote.",
  "16.11":"Tant qu'une proposition n'est pas décidée, aucune autre n'est reçue, à moins que ce ne soit pour l'amender.",
  "16.13":"L’amendement doit se rapporter à la question soulevée par la proposition principale.",
  "16.14":"Le sous-amendement ne doit se rapporter qu’aux termes de l’amendement.",
  "16.18":"Tous les cas non prévus dans ces règlements sont régis par les Statuts du Syndicat canadien de la fonction publique et par les « Règles de procédures Bourinot ».",
  "19.03.1":"A l’autorité d’interpréter les présents Statuts et règlements. Son interprétation est sujette à appel au Conseil exécutif;",
  "16.15":"Si l'assemblée rejette la question préalable, le débat reprend son cours.",
};
const source301="https://chatgpt.com/library?file_id=libfile_6179da2d3ab08191ad5cce4702679d55&account_id=personal";
const cases301 = [
  {label:"Renvoi pendant un débat",phase:"pending",query:"Une proposition est déjà en débat. Puis-je renvoyer le dossier au comité avant le vote?"},
  {label:"Vote avec sous-amendement pendant",phase:"subamendment",query:"Le président annonce le vote sur la proposition principale alors qu’un sous-amendement est encore pendant. Comment intervenir?"},
  {label:"Point ajouté en extraordinaire",instance:"AGE",query:"On veut ajouter un sujet qui ne figure pas à l’avis de convocation. Comment intervenir?"},
];
const urgentRule = {AGE:"10.01",AGEU:"11.01",AAE:"12.02",ARRE:"12.02",ASE:"12.02",AAEU:"13.01",ARREU:"13.01",ASEU:"13.01"};
function staffQuestion(q, assembly, prior){
  const council=assembly.id==="CS" || /conseil syndical|(?:^| )cs(?: |$)/.test(q);
  const ownStaff=/(salaries?|employes?|personnel|equipe du bureau|staff).{0,38}(du (syndicat|301|scfp)|de la section locale|syndical|interne)|personnel salarie|employes? (administratifs?|de bureau)|salaries? (internes?|syndicaux)/.test(q);
  const terms=/conditions?|salaire|remuneration|horaires?|vacances|convention collective|lettre d entente|avantages?|classification/.test(q);
  const follow=prior==="staff301" && /rapport|recommand|renvoi|renvoy|refer|transmett|soumett|ratif|^et si/.test(q);
  if(!follow && !(council&&ownStaff&&terms))return null;
  const refs=["14.01","14.07 L)","15.06 B)"];
  const next=[["Recommandation du CE déjà reçue","Il y a déjà une recommandation formelle du CE à ratifier."],
    ["Transmettre la demande au CE","Comment renvoyer la demande au CE pour étude?"]];
  if(!/sans recommand|pas de recommand|aucune recommand/.test(q) &&
    /(?:deja|formelle|formellement|recue|transmise|soumise|ratifier).{0,44}recommand|recommandation.{0,44}(?:deja|formelle|recue|transmise|soumise|ratifier)/.test(q)){
    return {topic:"staff301", staffAction:"ratify", ids:["M01","I03"], headline:"Traiter la recommandation du CE soumise à ratification",
      summary:"Si la recommandation porte sur une convention collective ou une lettre d’entente relative au personnel salarié du Syndicat, le CE recommande et le CS statue sur la ratification. Faire lire le texte exact avant de décider.",
      president:"« Je fais lire la recommandation du Conseil exécutif avant que le Conseil syndical statue sur sa ratification. »", micro:"« Je demande la lecture de la recommandation du Conseil exécutif avant la ratification. »",
      archivist:"Joindre la recommandation et le texte soumis. Confirmer l’objet et la règle du scrutin avant la mise aux voix.",
      why:"Les articles 15.06 B) et 14.07 L) attribuent ces deux étapes à des instances distinctes. Le seuil et le mode de scrutin dépendent de la décision exacte soumise.",refs,next};
  }
  if(/renvoi|renvoy|refer|transmett|pour etude/.test(q)){
    return {topic:"staff301",staffAction:"refer",ids:["M09","I03"],headline:"Proposer un renvoi au Conseil exécutif",
      summary:"Le Conseil syndical peut référer au CE une question d’intérêt avec ses recommandations, par vote majoritaire des membres présents. Si une autre proposition est pendante, vérifier d’abord l’art. 16.11.",
      president:"« La proposition vise à référer la demande au Conseil exécutif pour étude. Est-elle appuyée? »", micro:"« Je propose de renvoyer cette demande au Conseil exécutif pour étude et retour avec recommandation. »",
      archivist:"Consigner l’objet du renvoi et la suite demandée au CE.",
      why:"L’art. 14.01 permet de transmettre une question avec les recommandations du CS. Le renvoi ne modifie pas lui-même les conditions d’emploi.",refs:[...refs,"16.11"],next};
  }
  return {topic:"staff301",staffAction:"clarify",ids:["I03","M09"],headline:"Clarifier l’objet de la proposition avant le vote",
    summary:"Si la proposition cherche à modifier directement une convention collective ou une lettre d’entente du personnel salarié du 301, vérifier d’abord la recommandation du CE. Le CS statue sur cette recommandation. Si le membre veut simplement demander une étude, le CS peut référer la question au CE.",
    president:"« Le Conseil exécutif a-t-il déposé une recommandation à ratifier? Sinon, la demande vise-t-elle un renvoi pour étude? »", micro:"« Question de règlement. A-t-on une recommandation du Conseil exécutif à ratifier, ou nous demande-t-on de lui transmettre le dossier? »",
    archivist:"Identifier le texte visé, vérifier si une recommandation du CE a été déposée et consigner la décision sur la recevabilité.",
    why:"Appliquer les articles 15.06 B) et 14.07 L) si la modification relève d’une convention collective ou d’une lettre d’entente. Si elle porte sur une autre mesure administrative, identifier le texte et l’autorité applicables avant de décider.",refs:[...refs,"16.08"],next};
}
const voteChoices=[
  ["Aucun appui","La proposition n’a pas été appuyée. Peut-on voter?"],
  ["Texte qui n’a pas été lu","Le texte de la proposition n’a pas été lu. Peut-on voter?"],
  ["Amendement en débat","On veut voter sur le fond alors qu’un amendement est encore en débat."],
  ["Doute sur le quorum","Des membres sont partis et je doute que le quorum soit atteint."],
  ["Désaccord sur le fond","Je suis contre le fond. Je ne vois aucune irrégularité."],
  ["Besoin d’une étude","Une proposition est déjà en débat. Puis-je renvoyer au comité pour étude?"]
];

function proceduralIssue(q, assembly, phase){
  const voting=phase==="vote"||/vote (est )?(deja )?en cours|scrutin a (deja )?commence/.test(q);
  const after=phase==="after"||/resultat (deja )?proclame|vote (est )?(deja )?termine/.test(q);
  const ce=assembly.id==="CE"||assembly.id==="CEE";
  const cs=assembly.id==="CS";
  const ag=assembly.id==="AGA"||assembly.id==="AGO";
  const quorum=/quorum|pas assez de (monde|membres)|plus assez de (monde|membres)/.test(q);
  if(quorum&&/dout|part|perd|perte|reste|pas|manqu|verifi|verifier/.test(q)){
    const article=ce?"15.04":cs?"14.04":ag?assembly.id==="AGA"?"8.04":"9.04":null;
    return {topic:"procedureVote",guided:true,ids:["I10","I03"],
      headline:"Faire vérifier le quorum",
      summary:assembly.quorum+" S’il y a perte du quorum, interrompre les affaires décisionnelles.",
      president:"« Je suspends le traitement des affaires le temps de vérifier le quorum. »",
      archivist:"Prends le nombre de présents, note l’heure du constat et confirme la règle applicable.",
      micro:"Question de règlement. Je demande une vérification du quorum avant de poursuivre.",
      trap:"Demande un constat sur les présences actuelles. Une estimation ne suffit pas.",
      ref:"301, art. "+(article?article+" et ":"")+"16.08 · Bourinot, art. 34",
      refs:["16.08"],next:[["Revenir aux motifs possibles","Comment empêcher un vote précipité?"]]};
  }
  const notSupported=/sans appui|aucun appui|pas (ete )?appuye|personne n a appuye|pas d appuyeur/.test(q);
  const notRead=/pas (ete )?lu|sans (lire|lecture)|pas lu le texte|n a pas lu|texte non lu/.test(q) && /proposition|motion|texte/.test(q);
  if(notSupported||notRead){
    return {topic:"procedureVote",guided:true,ids:[after?"V05":"I03","I11"],
      headline:after?"Faire constater l’objection au vote déjà tenu":"Soulever l’étape de procédure manquante",
      summary:"L’art. 16.11 exige que la proposition soit appuyée, notée et lue avant la discussion. "+(after?"Demander une décision sur la suite appropriée avant de reprendre ou de refaire un vote.":"Faire vérifier "+(notSupported?"l’appui":"la lecture du texte")+" avant de poursuivre."),
      president:"« Je vérifie "+(notSupported?"si la proposition a été appuyée":"si le texte exact a été lu")+" et je statue sur la suite. »",
      archivist:"Vérifie si l’étape manquante figure au dossier. Note le texte, le stade du vote et la décision de la présidence.",
      micro:"Question de règlement. Je demande de vérifier "+(notSupported?"si cette proposition a été appuyée":"si le texte exact a été lu")+" conformément à l’article 16.11.",
      trap:after?"Une objection ne révoque pas automatiquement le résultat.":"Fais préciser la décision de la présidence avant la mise aux voix.",
      ref:"301, art. 16.08 et 16.11",refs:["16.08","16.11"]};
  }
  if(/amendement/.test(q)&&!/sous amendement/.test(q)&&
     /encore|toujours|deja|pendant|en debat/.test(q)&&/vote|voter|scrutin/.test(q)&&!after){
    return {topic:"procedureVote",guided:true,ids:["I03","M03","I11"],
      headline:"Faire préciser le texte qui doit être traité",
      summary:"Un amendement est encore pendant. Demande à la présidence de préciser quel texte est soumis avant de passer au vote sur le fond.",
      president:"« Je fais relire le texte pendant avant de déterminer ce qui est soumis au vote. »",
      archivist:"Retrouve le libellé exact de l’amendement et la dernière décision prononcée.",
      micro:"Question de règlement. L’amendement est encore en débat. Quel texte soumet-on au vote?",
      trap:"Précise s’il s’agit d’un vote sur l’amendement, sur la proposition ou sur la question préalable.",
      ref:"301, art. 16.08, 16.11, 16.13 et 16.15",refs:["16.08","16.13","16.15"]};
  }
  if(/contre (le fond|la proposition)|desaccord sur le fond|aucune irregularite/.test(q)&&!after){
    return {topic:"procedureVote",guided:true,ids:voting?["V01","I03"]:["I01","M03"],
      headline:voting?"Exprimer son opposition au vote":"Demander la parole sur le fond",
      summary:voting?"Si la mise aux voix est ouverte et que tu as droit de vote, exprime ton opposition selon le mode de scrutin annoncé.":"Expose ton désaccord au moment prévu. Si tu veux modifier le texte, propose un amendement pertinent.",
      president:"« Nous suivons l’ordre des interventions et le mode de vote applicable. »",
      archivist:"Vérifie que le texte soumis et les droits de vote sont clairs.",
      micro:voting?"Je vote contre, selon le mode de scrutin annoncé.":"Monsieur ou Madame la présidence, je demande la parole sur la proposition.",
      trap:"Un désaccord sur le fond se traite dans le débat ou par le vote. Un rappel au règlement exige un écart précis.",
      ref:"301, art. 16.06, 16.08, 16.10 et 16.13",refs:["16.08","16.10","16.13"]};
  }
  if(after&&/empech|stopper|bloqu|eviter/.test(q)&&/vot|scrutin/.test(q)){
    return {topic:"procedureVote",guided:true,ids:["V05"],
      headline:"Identifier la décision déjà proclamée et le recours applicable",
      summary:"Le vote a eu lieu. Identifie d’abord si tu contestes un écart de procédure ou si tu veux révoquer la décision elle-même.",
      micro:"Je demande que soit précisée la voie applicable pour contester la décision déjà proclamée.",
      trap:"Consigne le résultat et le motif de contestation. Évite de demander de recommencer le vote sans décision préalable.",
      ref:"301, art. 16.08, 16.12 et 16.18",refs:["16.08","16.18"]};
  }
  if(!after&&/empech|stopper|bloqu|eviter/.test(q)&&/vot|scrutin/.test(q)&&
     !/renvo|comite|report|retir|hors sujet|hors convocation|hors mandat|pas annonce|question prealable|revoir/.test(q)){
    return {topic:"procedureVote",chooseIssue:true,ids:[],
      clarify:"Quel est le problème précis avant le vote? Choisis un motif pour voir la marche à suivre.",
      next:voteChoices};
  }
  return null;
}

function advice301(question, assembly, phase, prior=null) {
  const q=normalize(question);
  const staff=staffQuestion(q,assembly,prior);
  if(staff)return staff;
  const issue=proceduralIssue(q,assembly,phase);
  if(issue)return issue;
  const normalizedPhase=["amendment","subamendment"].includes(phase)?"pending":phase;
  const pending=normalizedPhase==="pending" || /deja en debat|pendante|pendant le debat|deja proposee/.test(q);
  const voting=phase==="vote" || /scrutin a (deja )?commence|vote (est )?(deja )?en cours|vote a (deja )?commence/.test(q);
  const concise=q.split(" ").length<=14;
  const follow=concise && /^(et |si |alors )|refus|conteste|ensuite|quel texte/.test(q);
  const extraordinary=urgentRule[assembly.id];
  const refused=/refus|irrecevab|rejete/.test(q);
  const appeal=/contest|appel/.test(q);
  const committee=/renvoi|renvo|au comite|en comite|faire etud|faire analyser/.test(q)
    || (prior==="renvoi" && follow);
  const sub=/sous amendement/.test(q) || phase==="subamendment" || (prior==="subvote" && follow);
  const announced=/vote|scrutin|voter|decision/.test(q) || voting;
  if(extraordinary && (/ajout|pas.*avis|pas.*annonce|pas.*convocation|hors convocation|non annonce/.test(q) || (prior==="extra"&&follow))) {
    return {topic:"extra",ids:appeal?["I07","I08","I18"]:["I18","I03","M19"],
      headline:"Vérifier le sujet annoncé avant d’ajouter le point",
      summary:"Seuls les sujets annoncés peuvent être débattus dans cette assemblée. Comparer le nouveau point au texte de l’avis. Un sujet autonome hors avis doit suivre une convocation qui le prévoit.",
      president:"« Quel passage de l’avis couvre ce point? Je statue sur sa recevabilité avant d’en ouvrir le débat. »",
      archivist:"Garder l’avis sous les yeux. Noter le texte demandé, la décision de recevabilité et l’éventuelle contestation.",
      why:"Un changement de l’ordre du jour ne suffit pas à étendre l’objet annoncé. Si la décision porte sur l’interprétation des Statuts, l’appel prévu à l’art. 19.03.1 C) est dirigé au CE. Distinguer cette voie d’un appel sur la conduite immédiate des travaux.",
      refs:[extraordinary,"16.08","19.03.1"], next:[["La décision est contestée","Et si je conteste la décision?"],["Le vote a commencé","Le vote a commencé sur ce point non annoncé."]]};
  }
  if(sub && announced){
    const when=voting?"Si le scrutin a commencé, soulever la question de règlement immédiatement. Demander à la présidence de suspendre le traitement et de rendre sa décision avant toute proclamation. Si un résultat a déjà été proclamé, vérifier la voie applicable avant de reprendre ou de refaire le vote.":"Demander de préciser le texte soumis avant le vote. Dans la séquence ordinaire, traiter le sous-amendement, puis l’amendement dans sa version résultante, puis la proposition principale.";
    return {topic:"subvote",ids:voting?["I03","V05","M04","M14"]:["M04","I03","I11","M14"],
      headline:voting?"Soulever une question de règlement avant la proclamation":"Faire préciser le texte soumis au vote",
      summary:when,president:"« Sur quel texte la mise aux voix porte-t-elle? Je suspends le traitement le temps de clarifier la question pendante. »",
      archivist:"Identifier les trois textes et le dernier vote valablement terminé. Si le scrutin est engagé, relever son stade, l’heure et la décision de la présidence.",
      why:"Le sous-amendement porte sur l’amendement. Vérifier si une question préalable est distinctement soumise et à quel texte elle s’applique avant d’annoncer la suite.",
      refs:["16.14","16.08","16.15"],next:[["Le vote a commencé","Et si le scrutin a déjà commencé?"],["Le texte est clarifié","Sur quel texte faut-il voter ensuite?"]]};
  }
  if(committee && voting){
    return {topic:"renvoi",ids:["V05","I03","M08"],headline:"Vérifier le vote déjà engagé",summary:"Une demande de renvoi ne suspend pas à elle seule un scrutin. Si une irrégularité est en cause, soulever une question de règlement et demander une décision de la présidence avant la proclamation.",refs:["16.08","16.11"],next:[["La décision est contestée","Et si je conteste la décision sur le renvoi?"]]};
  }
  if(committee && (pending || prior==="renvoi"&&follow)){
    return {topic:"renvoi",ids:appeal||refused?["I07","I08","M03","M05","M08"]:["M08","M03","M05","M07"],
      headline:refused||appeal?"Vérifier le motif du refus, puis choisir la suite":"Vérifier la recevabilité du renvoi avant tout vote",
      summary:refused||appeal?"Demander la règle qui motive le refus. Distinguer une décision de procédure d’une interprétation des Statuts. Si le renvoi demeure irrecevable, examiner l’amendement ou le retrait aux conditions de l’art. 16.11.":"L’art. 16.11 limite les nouvelles propositions pendant un débat. Un renvoi incident décrit par Bourinot ne doit pas être mis aux voix tant que sa recevabilité au 301 demeure incertaine. Examiner un amendement pertinent ou un retrait conforme avant un éventuel renvoi autonome.",
      president:"« Une proposition est déjà pendante. Je précise la règle applicable et je statue sur la recevabilité du renvoi. »",
      archivist:"Noter le texte qui reste pendant et le motif de la décision. Si le texte est retiré avec le consentement requis, enregistrer le renvoi autonome et son mandat séparément.",
      why:"Bourinot, art. 40 e), décrit le renvoi pendant le débat. L’art. 16.11 du 301 limite la réception d’une nouvelle proposition. L’art. 16.18 ne permet d’utiliser les règles complémentaires que pour un cas non prévu.",
      refs:["16.11","16.13","16.18"],next:[["Renvoi refusé","Et si la présidence refuse le renvoi?"],["Décision contestée","Et si je conteste la décision?"],["Vote commencé","Et si le vote est déjà en cours sur la proposition?"]]};
  }
  if(follow && prior && /commenc|en cours/.test(q)) return {topic:prior,ids:["V05","I03","V01"],summary:"Vérifier la question en cours de scrutin et l’irrégularité invoquée avant de proclamer le résultat.",refs:["16.08","16.10"]};
  const result=route(question,assembly,normalizedPhase,DATA.motions);
  if(pending && result.ids[0]==="M01")return {...result,ids:["M02","M03","M01"],headline:"Une proposition est déjà en débat",summary:"Si la nouvelle proposition est indépendante, attendre que le texte pendant soit décidé. Un amendement pertinent peut être reçu maintenant.",refs:["16.11","16.13"]};
  return {...result,topic:result.scenario==="renvoi"?"renvoi":null,
    next:result.scenario==="renvoi"?[["Proposition en débat","La proposition est déjà en débat. Comment faire un renvoi?"],["Aucune proposition","Peut-on faire un renvoi avant toute proposition?"]]:[]};
}
const consequences = {
  M03:["Le libellé modifié reste à décider après l’amendement.","Le texte antérieur demeure en débat."],
  M05:["Le texte est retiré et un renvoi autonome peut ensuite être proposé, s’il est recevable.","La proposition demeure en débat."],
  M07:["Le dossier est confié au destinataire avec le mandat retenu.","Le dossier n’est pas renvoyé par cette motion."],
  M08:["Si le renvoi est recevable et adopté, le fond attend le retour du comité.","Si irrecevable ou rejeté, reprendre la proposition au stade atteint."],
  M04:["Reprendre l’amendement dans sa version modifiée.","Reprendre l’amendement dans sa version antérieure."],
  M14:["Passer au vote applicable dans l’ordre confirmé.","Reprendre le débat au stade atteint."],
  I03:["Appliquer la décision sur la règle avant de reprendre.","La présidence précise la procédure qui demeure applicable."],
  I07:["Si le recours est recevable et accueilli, appliquer la décision de l’assemblée.","La décision de procédure est maintenue."],
  I18:["Si le point est recevable, poursuivre dans les limites de l’avis.","Le point n’est pas traité dans cette séance."],
};
if(typeof module!=="undefined") module.exports={advice301,passages,cases301};
