// L'état de procédure est rattaché au point courant de chaque instance.
const voteStages = {pending:"main", amendment:"amend", subamendment:"sub"};
const voteTexts = {main:"la proposition principale", amend:"l’amendement", sub:"le sous-amendement",
  prealable:"la question préalable", renvoi:"le renvoi", appel:"l’appel de conduite"};
const resultActions = {
  "@pending":{from:["opening","before"],stage:"pending"},
  "@amendment":{from:["pending"],stage:"amendment"},
  "@subamendment":{from:["amendment"],stage:"subamendment"},
  "@before":{from:["opening","before","after"],stage:"before"},
  "@amendment:subOui":{target:"sub",stage:"amendment"},
  "@amendment:subNon":{target:"sub",stage:"amendment"},
  "@pending:amOui":{target:"amend",stage:"pending"},
  "@pending:amNon":{target:"amend",stage:"pending"},
  "@after:fondOui":{target:"main",stage:"after"},
  "@after:fondNon":{target:"main",stage:"after"},
  "@prealableOui":{target:"prealable",stage:"vote",openVote:"main",next:"fiche/apresPrealable",outcome:"adoptée"},
  "@prealableNon":{target:"prealable",stage:"pending",next:"fiche/reprendreDebat",outcome:"rejetée"},
  "@renvoiOui":{target:"renvoi",stage:"after",next:"fiche/suiviRenvoi",outcome:"adopté"},
  "@renvoiNon":{target:"renvoi",stage:"pending",next:"fiche/reprendreDebat",outcome:"rejeté"},
  "@appelOui":{target:"appel",resume:true,outcome:"renversée"},
  "@appelNon":{target:"appel",resume:true,outcome:"maintenue"},
  "@secretOui":{active:true,secret:true,next:"fiche/organiserSecret",outcome:"adoptée"},
  "@secretNon":{active:true,secret:true,next:"fiche/modeOrdinaire",outcome:"rejetée"},
  "@retraitOui":{from:["pending"],stage:"before",outcome:"consenti"},
  "@retraitNon":{from:["pending"],stage:"pending",next:"fiche/reprendreDebat",outcome:"refusé"},
  "@closed":{active:true,adjourn:true,stage:"closed",outcome:"adopté"},
  "@ajournementRejete":{active:true,adjourn:true,next:"fiche/reprendreDebat",outcome:"rejeté"},
  "@paused":{active:true,stage:"paused"},
  "@autreQuestionExaminee":{active:true,next:"fiche/M15"}
};
const procedureState=()=>byAssembly("procedure",{})||{};
const activeStage=()=>!!phase.value&&!["after","paused","closed"].includes(phase.value);
const voteTarget=()=>phase.value==="vote"?procedureState().vote:"";
function resultBlock(action){
  const step=resultActions[action], stage=phase.value, state=procedureState();
  if(!step)return "Confirmation indisponible.";
  if(step.adjourn&&byAssembly("ajournementQuestion",false))return "Une autre question doit être examinée depuis le rejet de l’ajournement (art. 16.16).";
  if(step.active&&!activeStage()&&!(stage==="after"&&(step.adjourn||action==="@autreQuestionExaminee")))return "Précise le stade des travaux ou confirme la reprise avant cette action.";
  if(action.startsWith("@retrait")&&(state.vote||state.referral||state.appeal||byAssembly("amended",false)))return "Le texte a été amendé ou une décision reste pendante. Vérifie la recevabilité du retrait.";
  if(step.secret&&(!state.admission?.admitted||state.admission.mode!=="requested"||typeof state.admission.secretApproved==="boolean"||state.appeal||state.prealable||state.referral||stage==="vote"))return "La demande de scrutin secret exige un objet admissible et un résultat distinct du vote sur le fond.";
  if(step.from&&!step.from.includes(stage))return "Le stade actuel ne permet pas de consigner cette étape. Vérifie le texte qui reste pendant.";
  if(!step.target)return "";
  if(step.target==="main"&&state.admission?.mode==="requested"&&typeof state.admission.secretApproved!=="boolean")return "Consigne d’abord le résultat de la demande de scrutin secret.";
  if(step.target==="main"&&urgentRule[current().id]&&!state.admission?.admitted)return "Confirme l’objet inscrit à l’avis et la compétence de l’instance.";
  if(step.target==="main"&&state.admission?.admitted===false)return "La présidence a déclaré cet objet irrecevable.";
  if(["paused","closed"].includes(stage)||!stage)return "Confirme d’abord le stade et la reprise des travaux.";
  if(state.appeal&&step.target!=="appel")return "L’appel de conduite reste pendant. Vérifie le quorum et règle l’appel avant de reprendre le point.";
  if(state.referral&&["main","prealable","amend","sub"].includes(step.target))return "Un renvoi recevable reste pendant. Décide d’abord de ce renvoi.";
  if(state.prealable&&step.target==="main")return "La question préalable reste pendante. Consigne son résultat séparément.";
  if(step.target==="appel"){
    return state.appeal?.quorum?"":"Il faut un appel appuyé et un quorum confirmé avant de consigner son résultat.";
  }
  if(step.target==="renvoi")return state.referral && (stage==="pending"||voteTarget()==="renvoi")?"":"Confirme d’abord qu’un renvoi est recevable et pendant.";
  if(step.target==="prealable"&&!state.prealable)return "Confirme d’abord le texte visé et l’appui de la question préalable.";
  if(step.target==="prealable"&&stage==="pending")return "";
  if(stage==="vote")return voteTarget()===step.target?"":"Identifie dans le contexte le texte effectivement mis aux voix. Une modification pendante conserve sa priorité.";
  return voteStages[stage]===step.target?"":"Le résultat doit porter sur le texte actuellement pendant. Décide d’abord de toute modification de niveau inférieur.";
}
function voteChoicesFor(origin,state){
  if(state.appeal)return ["appel"];
  if(state.referral)return ["renvoi"];
  if(state.prealable)return ["prealable"];
  return voteStages[origin]?[voteStages[origin]]:["sub","amend","main"];
}
function chooseStage(value){
  const state=procedureState();
  const previous=load("phase."+instance.value,"");
  if(previous==="closed"&&value!=="closed"){
    phase.value=previous;
    return showProcedureStatus("Pour reprendre après une levée, ouvre une nouvelle séance depuis Suivi.");
  }
  if(previous==="paused"&&value!=="paused"){
    phase.value=previous;
    return showProcedureStatus("Confirme la reprise après vérification du quorum dans Piloter.");
  }
  if(["vote","amendment","subamendment"].includes(previous)||state.appeal||state.referral||state.prealable){
    if(![previous,"vote","paused"].includes(value)){
      phase.value=previous;
      return showProcedureStatus("Consigne d’abord le résultat de la question pendante avant de passer à un autre stade.");
    }
  }
  if(value==="vote"){
    state.origin=previous==="vote"?(state.origin||""):previous;
    const allowed=voteChoicesFor(state.origin,state);
    state.vote=allowed.length===1?allowed[0]:(allowed.includes(state.vote)?state.vote:"");
  }else if(value==="paused"&&previous!=="paused"){
    saveAssembly("avantPause",previous);
    if(state.appeal)state.appeal={...state.appeal,quorum:null};
  }
  saveAssembly("procedure",state);
  setPhase(value);
  saveAssembly("feedback","");
  showProcedureStatus("");
  render();
}
function updateVoteContext(){
  const input=$("vote-target");
  const state=procedureState();
  const targets=voteChoicesFor(state.origin,state);
  input.closest("label").hidden=phase.value!=="vote";
  input.disabled=targets.length===1;
  input.innerHTML='<option value="">À préciser</option>'+targets.map(id=>'<option value="'+id+'">'+esc(voteTexts[id])+'</option>').join("");
  input.value=state.vote||(targets.length===1?targets[0]:"");
}
function showProcedureStatus(message){
  const dialog=$("context");
  $(dialog.open?"context-status":"storage-status").textContent=message;
}
function pauseContext(){
  saveAssembly("avantPause",phase.value);
}
function procedureForm(id){
  const state=procedureState();
  const fields={
    I18:["admission","Consigner la décision sur la recevabilité","Objet exact, article de compétence et passage de l’avis s’il est requis"],
    V02:["admission","Confirmer la recevabilité avant le vote sur le mode","Objet exact, article de compétence et passage de l’avis s’il est requis"],
    V03:["admission","Confirmer la recevabilité avant d’organiser le secret","Objet exact, article de compétence et passage de l’avis s’il est requis"],
    mandatRenvoi:["referral","Confirmer le renvoi recevable et pendant","Libellé, appui, destinataire et fondement de la recevabilité"],
    M14:["prealable","Confirmer la question préalable appuyée","Libellé visé et nom de l’appuyeur"],
    I07:["appeal","Consigner l’appel de conduite appuyé","Décision contestée, motif et nom de l’appuyeur"],
    I10:["quorum","Consigner la vérification du quorum","Effectif vérifié, seuil et article applicable"]
  };
  const config=fields[id];
  if(!config||!activeStage()||(id==="I10"&&!state.appeal))return "";
  const [key,title,label]=config;
  const existing=key==="quorum"?state.appeal.quorum:state[key]?.text;
  const confirmation=key==="admission" && state.admission?hint(state.admission.admitted?"Objet admis : "+state.admission.text:"Objet déclaré irrecevable : "+state.admission.text):"";
  if((key==="appeal"||key==="prealable"||key==="referral")&&existing)return hint("Confirmation au journal : "+existing);
  const modes={ordinary:"Appliquer le mode prévu pour l’objet",required:"Secret obligatoire pour l’objet",requested:"Demande de scrutin secret soumise séparément"};
  const mode=key==="admission"?'<label>Mode pour un objet admissible<select name="mode">'+Object.entries(modes).map(([value,label])=>'<option value="'+value+'"'+(state.admission?.mode===value?" selected":"")+'>'+label+'</option>').join("")+'</select></label>':"";
  const buttons=key==="admission"?'<button class="primary" name="outcome" value="eligible">Objet admissible</button> <button class="secondary" name="outcome" value="ineligible">Objet irrecevable</button>':key==="quorum"?'<button class="primary" name="outcome" value="ok">Quorum confirmé</button> <button class="secondary" name="outcome" value="pause">Quorum non confirmé · suspendre</button>':'<button class="primary">Consigner la confirmation</button>';
  return '<form class="paper" data-procedure="'+key+'"><label>'+esc(label)+'<textarea required maxlength="1400" name="statement">'+esc(existing||"")+'</textarea></label>'+mode+buttons+confirmation+'</form>';
}
function recordProcedure(key,statement,outcome,mode){
  const state=procedureState();
  if(!statement||!activeStage())return;
  const entries={
    admission:outcome==="ineligible"?"Objet déclaré irrecevable par la présidence":"Objet admis par la présidence",
    referral:"Renvoi recevable et pendant",
    prealable:"Question préalable reçue et appuyée",
    appeal:"Appel de conduite appuyé",
    quorum:outcome==="ok"?"Quorum confirmé avant l’appel":"Quorum non confirmé · appel en suspens"
  };
  if(!Object.hasOwn(entries,key))return;
  if(key==="quorum"&&!state.appeal)return;
  if(key==="admission"&&(!["eligible","ineligible"].includes(outcome)||!["ordinary","required","requested"].includes(mode)))return;
  if(key==="referral"&&(phase.value!=="pending"||state.prealable||state.appeal||state.referral))return;
  if(key==="prealable"&&(phase.value!=="pending"||state.referral||state.appeal||state.prealable))return;
  if(key==="appeal"&&state.appeal)return;
  const entry=addEntry({title:entries[key],text:statement,kind:"Contrôle de procédure",stage:phase.value,parent:key==="quorum"?state.appeal?.entry:undefined,mode:key==="admission"?mode:undefined});
  if(!entry)return;
  if(key==="quorum"){
    state.appeal={...state.appeal,quorum:outcome==="ok"?statement:null};
    if(outcome!=="ok"){pauseContext();setPhase("paused");}
  }else if(key==="admission"){
    state.admission={text:statement,entry,admitted:outcome==="eligible",mode};
  }else{
    state[key]={text:statement,entry,stage:phase.value};
    if(key==="appeal"){state.appeal.vote=state.vote;state.appeal.origin=state.origin;}
  }
  saveAssembly("procedure",state);
  if(key==="quorum"&&outcome!=="ok")go("direct");
  else if(key==="quorum")go("fiche/I07");
  else render();
}
