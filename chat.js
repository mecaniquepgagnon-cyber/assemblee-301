const references301 = [
  ["Statuts et règlements du SCFP 301", "https://chatgpt.com/library?file_id=libfile_6179da2d3ab08191ad5cce4702679d55&account_id=personal"],
  ["Statuts du SCFP 2025", "https://chatgpt.com/library?file_id=libfile_8555d1c2b648819185fadacb4c89ce1e&account_id=personal"],
  ["Bourinot’s Rules of Order, 4e édition", "https://unifor567.ca/wp-content/uploads/2022/10/bourinot-rules-of-order_fourth-edition_geoffrey-h.-stanford.pdf"],
];

function chatBrief(question,{assembly,phase,point,refs=[],history=[],excerpt=""}){
  const sourceLines=references301.map(([label,url])=>"- "+label+" — "+url).join("\n");
  const statutes=refs.filter((r,i)=>refs.indexOf(r)===i&&passages[r]).map(r=>"Art. "+r+" — "+passages[r]);
  const messages=history.map(text=>"- "+text).join("\n");
  return [
    "Aide-moi à trancher la question ci-dessous pour le SCFP 301, en français.",
    "Applique en priorité les Statuts et règlements du 301. Pour les cas non prévus, vérifie les Statuts du SCFP applicables, puis Bourinot à titre supplétif (art. 16.18). Les règles du congrès national ne s’appliquent que dans leur champ propre. N’utilise ni le Code Morin, ni le code Lespérance, ni les Robert’s Rules, et ne reprends aucun terme ou seuil qui en vient.",
    "Identifie l’instance compétente, le texte pendant et le stade. Vérifie les articles avant de citer. Si une source est inaccessible ou qu’un fait peut changer la réponse, dis ce qui manque et distingue les options conditionnelles.",
    "Donne quatre blocs courts pour le micro : manœuvre (français et anglais), recevabilité (appui, interruption, débat, amendement et seuil), phrase à lire et piège à éviter. Ajoute une citation précise ou indique qu’elle reste à vérifier.",
    ["Contexte de séance", "Instance sélectionnée — "+assembly, "Stade sélectionné — "+phase,point?"Point en cours — "+point:""].filter(Boolean).join("\n"),
    messages?"Questions précédentes à titre de contexte\n"+messages:"",
    statutes.length?"Extraits des Statuts et règlements du 301\n"+statutes.join("\n"):"",
    excerpt?"Extrait local fourni en séance, à vérifier\n"+excerpt:"",
    "Sources à vérifier\n"+sourceLines,
    "Ma question\n"+question.trim()
  ].filter(Boolean).join("\n\n");
}

function bindChatBridge(){
  const dialog=$("chat-dialog");
  const brief=$("chat-brief"), field=$("chat-question");
  function prepare(){
    const question=field.value.trim();
    const a=current(), active=DATA.orders[a.order][contextByAssembly(a.id)-1];
    const result=question?advice301(question,a,phase.value,topic):null;
    const first=result?.ids[0]&&byId(result.ids[0]);
    const matching=first?Object.keys(passages).filter(ref=>first.ref.includes(ref)):[];
    const prior=$("chat-include-history").checked?(histories.find(h=>h.id===thread)?.messages||[])
      .filter(m=>m.question!==question).slice(-3).map(m=>m.question):[];
    brief.value=question?chatBrief(question,{
      assembly:a.name,phase:phaseLabel(),point:active?.join(" · "),
      refs:[...(result?.refs||[]),...matching],history:prior,
      excerpt:$("chat-include-excerpt").checked&&localRule?.assembly===a.id?localRule.text:""
    }):"";
    $("chat-copy").disabled=!brief.value;
    $("chat-status").textContent="";
  }
  document.addEventListener("click",e=>{
    if(!e.target.closest("[data-chat-bridge]"))return;
    field.value=$("query")?.value.trim()||lastQuestion||"";
    $("chat-include-history").checked=false;
    $("chat-include-excerpt").checked=false;
    $("chat-include-excerpt").disabled=localRule?.assembly!==current().id;
    prepare();
    dialog.showModal();
  });
  field.addEventListener("input",prepare);
  $("chat-include-history").addEventListener("change",prepare);
  $("chat-include-excerpt").addEventListener("change",prepare);
  $("chat-copy").addEventListener("click",async()=>{
    if(!brief.value)return;
    try{
      await navigator.clipboard.writeText(brief.value);
      $("chat-status").textContent="Question copiée. Ouvre ChatGPT et colle-la dans ta conversation.";
    }catch{
      brief.focus();brief.select();
      $("chat-status").textContent="Le texte est sélectionné. Copie-le avec ton appareil.";
    }
  });
}
bindChatBridge();
