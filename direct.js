const tactical = {
 D01:["Élection d’une présidence de séance","Election of a chair","Selon les statuts","Non","À vérifier","À vérifier","Selon les statuts","Je propose que [nom] préside la séance, si nos statuts permettent cette élection.","Vérifier l’ordre de remplacement du 301. Une élection exige un fondement.","301, art. 19.03.1 à 19.03.3 · Bourinot, art. 30 à 33"],
 M19:["Modification de l’ordre du jour","Amendment to the agenda","Oui","Non","Oui, avant adoption","Selon le stade","Après adoption : majorité des membres actifs présents","Je propose de déplacer le point [X] immédiatement après le point [Y].","En extraordinaire, rester dans les sujets annoncés à l’avis.","301, art. 16.04 et 16.11"],
 M12:["Mise de côté de la question","Lay on the table","À vérifier","Non","À vérifier","À vérifier","À vérifier","Si cette motion est recevable ici, je propose de mettre la question de côté temporairement.","Vérifier l’accord préalable, l’art. 16.11 et la voie de reprise. La levée ne règle pas automatiquement le fond.","301, art. 16.11 et 16.18 · Bourinot, art. 40 d)"],
 D02:["Report indéfini","Postpone indefinitely","À vérifier","Non","À vérifier","À vérifier","À vérifier","Si cette motion est recevable, je propose de reporter indéfiniment l’étude de la question.","Vérifier l’accord préalable et l’art. 16.11. Préciser l’effet sur le texte pendant avant de voter.","301, art. 16.11 et 16.18 · Bourinot, art. 40 d)"],
 M07:["Renvoi au comité","Motion to refer","Oui","Non","Oui","Oui","Majorité ordinaire, sauf règle spéciale","Je propose de renvoyer le dossier au comité [nom] pour étudier [enjeu] et faire rapport le [date].","Définir le mandat. Si un texte est déjà pendant, vérifier d’abord la recevabilité du renvoi.","301, art. 16.11 · Bourinot, art. 40 e)"],
 M08:["Question de règlement sur un renvoi incident","Point of order on a proposed referral","Non","Oui, comme question de règlement","Non","Non","Présidence : recevabilité","Question de règlement. L’article 16.11 permet-il de recevoir ce renvoi pendant que la proposition est pendante?","Faire trancher la recevabilité avant tout vote sur le renvoi.","301, art. 16.08, 16.11 et 16.18 · Bourinot, art. 40 e)"],
 M03:["Amendement restrictif","Restrictive amendment","Oui","Non","Oui","Oui","Majorité ordinaire, sauf règle spéciale","Je propose d’ajouter à la proposition les mots suivants : « à la condition que [condition] ».","La condition doit modifier le texte et rester dans le sujet.","301, art. 16.11 et 16.13"],
 M04:["Sous-amendement","Subamendment","Oui","Non","Oui","Niveau suivant à vérifier","Majorité ordinaire, sauf règle spéciale","Je propose de remplacer, dans l’amendement, « [mot] » par « [nouveau mot] ».","Viser l’amendement. L’ordre de parole demeure régi par les règles de séance.","301, art. 16.06 et 16.14"],
 M06:["Division de la question","Division of a question","À vérifier","Non","À vérifier","À vérifier","À vérifier","Je demande que nous vérifiions si les parties autonomes de la proposition peuvent être votées séparément.","Un texte soumis en bloc peut relever d’une règle particulière.","301, art. 16.11 et 16.13 · Bourinot, art. 38 et 42"],
 M14:["Question préalable","Previous question","Oui","Non","Non","Non","Deux tiers des membres actifs présents","Je demande la question préalable.","Si elle échoue, le débat reprend. Préciser le texte visé avant le vote.","301, art. 16.11 et 16.15"],
 M15:["Ajournement de l’assemblée","Motion to adjourn","Oui","Non","Non","À vérifier selon le libellé","Deux tiers des membres actifs présents","Je propose l’ajournement de l’assemblée.","Après un rejet, attendre l’examen d’une autre question avant de reproposer.","301, art. 16.11 et 16.16"],
 M16:["Suspension de séance","Recess","Selon la voie","Selon le motif","Selon la voie","Selon la voie","À vérifier pour une motion","Je demande une suspension de [durée] minutes pour [motif].","Distinguer la pause ordonnée par la présidence d’une motion soumise à l’assemblée.","301, art. 16.05, 16.07 et 16.18 · Bourinot, art. 44"],
 I10:["Vérification du quorum","Point of no quorum","Non","Oui, comme question de règlement","Non","Non","Aucun vote : constat","Question de règlement. Je demande une vérification du quorum avant de poursuivre.","Faire constater le nombre et le seuil applicables. Arrêter les affaires officielles si le quorum manque.","301, art. 8.04, 9.04, 14.04, 15.04 et 16.08 · Bourinot, art. 34"],
 I03:["Question de règlement","Point of order","Non","Oui","Non","Non","Aucun vote : présidence","Question de règlement. L’article [X] prévoit [règle]. Je demande une décision avant de poursuivre.","Nommer l’écart précis et la décision attendue.","301, art. 16.06 et 16.08"],
 I04:["Question de privilège","Question of privilege","Non pour soulever","Oui","Selon la mesure","Selon la mesure","Présidence sur la question urgente","Question de privilège. [Problème] empêche les membres de participer. Je demande que la situation soit corrigée.","Identifier le droit atteint et la mesure immédiate demandée.","301, art. 16.06, 16.07 et 16.11"],
 I07:["Appel d’une décision de procédure","Appeal from the decision of the chair","Oui, sous Bourinot","À soulever immédiatement","Non, sous Bourinot","Non","Majorité pour accueillir, sous Bourinot","J’en appelle de la décision de procédure de la présidence sur [point].","L’appel d’une interprétation des Statuts est dirigé au CE.","301, art. 19.03.1 C) · Bourinot, art. 44"],
 I08:["Appel d’une interprétation des Statuts","Appeal of a bylaws interpretation","Selon la procédure du CE","Non","Selon la procédure du CE","Selon la procédure du CE","Selon la procédure du CE","Je demande que mon appel de cette interprétation soit transmis au Conseil exécutif.","Identifier l’article et l’interprétation contestée.","301, art. 19.03.1 C)"],
 V02:["Demande de scrutin secret","Motion for a secret ballot","Oui","Non","À vérifier","Sans objet pour le mode seul","Plus de la moitié des membres actifs présents","Je propose que le vote sur cette question se tienne au scrutin secret.","Voter sur la demande séparément du fond. Vérifier si le secret est déjà obligatoire.","301, art. 16.10 et 16.11"],
 V06:["Demande de vote par appel nominal","Request for a roll-call vote","Selon la règle applicable","Non","À vérifier","À vérifier","Aucun seuil local confirmé pour l’appel nominal","Je demande si nos règles permettent de procéder par appel nominal sur cette question.","Une règle de congrès ne fixe pas le seuil local. Préserver tout secret obligatoire.","301, art. 16.10 et 16.18 · SCFP, annexe A.12 pour le congrès"],
 M05:["Retrait d’une proposition","Withdrawal of a motion","Demande conjointe","Non","Consentement à obtenir","Sans objet","Consentement de la majorité","Mon appuyeur et moi demandons à l’assemblée de consentir au retrait de la proposition.","Demander le retrait avant que le texte soit décidé ou amendé.","301, art. 16.11"],
 M17:["Révocation d’une décision d’assemblée générale","Motion to rescind","Oui","Non","Oui, selon le débat","Sous réserve de l’avis","Deux tiers des membres actifs présents","Je propose de révoquer la résolution [X], conformément à l’avis déposé.","Transmettre l’avis au secrétaire archiviste au moins 30 jours avant la prochaine AG.","301, art. 16.12"],
 M18:["Réexamen d’une décision hors assemblée générale","Motion to reconsider","Selon la règle applicable","Non","À vérifier","À vérifier","Deux tiers d’usage sous Bourinot, application à vérifier","Je demande la procédure et l’avis requis pour réexaminer la décision [X].","Vérifier l’instance, l’avis et la différence entre réexamen et révocation.","301, art. 16.18 · Bourinot, art. 36 à 39"],
};
const hierarchy301="S&R du 301 d’abord. Pour les cas non prévus, vérifier les Statuts du SCFP applicables et Bourinot à titre supplétif (art. 16.18).";
function directId(question,result,phase,prior){
 const q=normalize(question);
 if(/elire.*presiden|capture.*presiden|presiden.*de seance/.test(q) && !/contest|appel/.test(q))return "D01";
 if(/indefini|sans date/.test(q)&&/report|remet|postpon/.test(q))return "D02";
 if(/depos.*table|mettre.*table|lay on the table/.test(q))return "M12";
 if(/appel nominal|roll call/.test(q))return "V06";
 if(/interrupt|empecher|bloquer|stopper/.test(q)&&/vot|scrutin/.test(q)&&!result.topic){
   return result.ids.length===1&&result.ids[0]==="I10"?"I10":"I03";
 }
 if(result.guided)return result.ids[0];
 if(result.topic==="subvote")return "I03";
 if(result.topic==="extra"&&!/contest|appel/.test(q))return "I03";
 return result.ids[0];
}
function tacticalCard(question,result,a,phase,rule){
 const id=directId(question,result,phase);
 const motion=DATA.motions.find(m=>m.id===id);
 const fallbacks={M01:"Main motion",M02:"Alternative proposal",M09:"Referral by the union council",M10:"Referral back to committee",M11:"Motion to postpone",M13:"Motion to proceed to the next business",M20:"Motion to suspend the rules",I01:"Request for recognition",I02:"Request for information",I05:"Call for the orders of the day",I06:"Call to order",I09:"Notice of motion",I11:"Request to read the motion",I12:"Request to record dissent",I13:"Declaration of interest",I14:"Request for a closed session",I15:"Motion to limit or extend debate",I16:"Replacement of the chair",I17:"Correction of minutes",I18:"Question of jurisdiction",V01:"Ordinary vote",V03:"Mandatory secret ballot",V04:"Tie vote",V05:"Challenge to the vote or recount"};
 const fallback=motion?[motion.name,fallbacks[id]||"Procedural request",motion.support,"Non, sauf exception expresse",motion.debate,motion.amendment,motion.vote,(DATA.say[id]||"").replace(/^[« ]+|[» ]+$/g,""),motion.outcome,motion.ref]:["Préciser le stade","Clarify the pending business","À déterminer","À déterminer","À déterminer","À déterminer","À déterminer","Sur quel texte l’assemblée travaille-t-elle présentement?","Indiquer si le texte est en débat ou déjà mis aux voix.","301, art. 16.06 et 16.11"];
 const card=[...(tactical[id]||fallback)];
 const q=normalize(question);
 if(result.guided){card[7]=result.micro;card[8]=result.trap;card[9]=result.ref;}
 if(result.topic==="staff301"){
   if(result.staffAction==="refer"){
     card.splice(0,10,"Renvoi au Conseil exécutif","Referral to the executive board","Oui","Non","Oui, si recevable","Oui, sur le renvoi","Majorité des membres présents",(result.micro||result.president).replace(/^« | »$/g,""),"Le renvoi demande une étude. Si une motion est pendante, vérifier l’art. 16.11.","301, art. 14.01 et 16.11");
   } else if(result.staffAction==="ratify"){
     card.splice(0,10,"Ratification d’une recommandation","Ratification of a recommendation","Oui","Non","Selon la règle applicable","Vérifier le mandat","Vérifier le scrutin applicable",(result.micro||result.president).replace(/^« | »$/g,""),"Vérifier le texte soumis et distinguer recommandation et ratification.","301, art. 14.07 L) et 15.06 B)");
   } else {
     card[7]=(result.micro||result.president).replace(/^« | »$/g,"");
     card[8]="Pour une convention ou une lettre d’entente, le CE recommande et le CS statue sur la ratification.";
     card[9]="301, art. 16.08, 14.07 L) et 15.06 B)";
   }
 }
 if(id==="M19"&&/avant.*adop|projet d ordre/.test(q))card[6]="Majorité ordinaire avant adoption";
 if(id==="I03"&&result.topic==="subvote")card[7]="Question de règlement. Un sous-amendement est pendant. Je demande que la présidence identifie le texte à traiter avant de poursuivre le vote.";
 if(id==="I03"&&result.topic==="extra"){
   card[7]="Question de règlement. Quel passage de l’avis autorise le traitement de ce point?";
   card[9]="301, art. "+(urgentRule[a.id]||"16.04")+" et 16.08";
 }
 if(id==="I03"&&/empecher|bloquer|stopper/.test(q)&&!result.topic)card[8]="Il faut un écart précis. Si tu contestes le fond, demande la parole ou propose un amendement recevable.";
 if(rule?.id===id&&rule.assembly===a.id){
   for(const [key,index] of [["support",2],["interrupt",3],["debate",4],["amend",5],["threshold",6]])if(rule[key])card[index]=rule[key];
   card[8]="Appliquer l’extrait local fourni pour cette séance.";
   card[9]="Extrait local fourni en séance";
 }
 return {id,card};
}
