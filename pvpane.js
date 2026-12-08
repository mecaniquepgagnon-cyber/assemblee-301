// Écran partagé sur ordinateur : PV en direct à gauche, application à droite.
// Chargé avant app.js; render() appelle renderPane().

const SPLIT_MQ=window.matchMedia("(min-width: 1100px)");
const paneHidden=()=>load("paneHidden",false)===true;
const pane=document.createElement("aside");
pane.id="pv-pane";pane.setAttribute("aria-label","Procès-verbal en direct");pane.hidden=true;
document.body.prepend(pane);
const paneBtn=document.createElement("button");
paneBtn.type="button";paneBtn.className="pane-toggle";paneBtn.hidden=true;
document.querySelector(".bar>div").prepend(paneBtn);
let editingRes=null;

function splitActive(){return SPLIT_MQ.matches&&!!activeSeance()&&!paneHidden();}
function resItem(it,p){
  const r=it.r;
  if(editingRes===r.id){
    return '<form class="res-edit" data-res="'+esc(r.id)+'"><p class="res-no">'+esc(it.no)+'</p>'+
     '<label>Il est proposé que<textarea name="lib" rows="3">'+esc(it.lib)+'</textarea></label>'+
     '<div class="cols"><label>Proposé par<input name="prop" list="noms-301" value="'+esc(r.proposeur||"")+'"></label><label>Appuyé par<input name="app" list="noms-301" value="'+esc(r.appuyeur||"")+'"></label></div>'+
     '<label>Résultat<select name="res"><option value="Adopté."'+(it.res==="Adopté."?" selected":"")+'>Adopté</option><option value="Rejeté."'+(it.res==="Rejeté."?" selected":"")+'>Rejeté</option><option value=""'+(!it.res?" selected":"")+'>À déterminer</option></select></label>'+
     '<div class="bar-actions"><button class="primary small">Enregistrer la correction</button><button type="button" class="link" data-res-cancel>Annuler</button></div></form>';
  }
  return '<div class="pv-res"><p><strong>'+esc(it.no)+'</strong> Il est proposé que '+esc(it.lib||"[libellé]")+'.</p>'+
   '<p class="pv-ind"><strong>Proposé :</strong> '+esc(r.proposeur||"________")+'<br><strong>Appuyé :</strong> '+esc(r.appuyeur||"________")+'<br><strong class="'+(it.res?"":"todo")+'">'+esc(it.res||"[Adopté ou rejeté]")+'</strong></p>'+
   '<button type="button" class="link small" data-res-edit="'+esc(r.id)+'">Corriger</button></div>';
}
function paneHtml(){
  const s=activeSeance(),rows=byAssembly("journal",[]),meta=seanceMeta(s,rows),ag=agenda();
  const model=pvModel(ag,rows,pvPrefix(meta)),cur=contextByAssembly(instance.value),notes=byAssembly("notesPoints",{});
  const head='<div class="pane-head"><p class="eyebrow">PV en direct · brouillon</p><h2>'+esc(s.titre||instName(meta.inst))+'</h2>'+hint([dateLong(meta.date),meta.heure&&heureFr(meta.heure),meta.lieu].filter(Boolean).join(" · "))+
   '<div class="bar-actions"><button type="button" class="secondary small" data-export="pv">Exporter en Word</button><button type="button" class="link small" data-pane-hide>Masquer le volet</button></div></div>';
  const pts=model.points.map(p=>{
    const active=p.i+1===cur;
    const items=p.items.map(it=>it.type==="res"?resItem(it,p):it.type==="int"?
      '<p class="pv-int"><strong>'+esc(it.r.speaker)+(it.r.position?" ("+esc(it.r.position.toLowerCase())+")":"")+' :</strong> '+esc(it.r.text||"intervient.")+'</p>':
      '<p class="pv-note"><span class="stamp">'+esc(heureDe(it.r.time))+'</span> <strong>'+esc(it.r.title)+'</strong>'+(it.r.text?'<br>'+esc(it.r.text):'')+'</p>').join("");
    return '<section class="pv-point'+(active?" is-current":"")+(isSub([p.n])?" is-sub":"")+'" id="pv-pt-'+(p.i+1)+'">'+
      '<button type="button" class="pv-point-title" data-pane-point="'+(p.i+1)+'" aria-current="'+(active?"true":"false")+'"><span>'+esc(p.n)+'.</span> '+esc(p.t.replace(/[.;\s]+$/,""))+'</button>'+
      (/^appel/.test(normalize(p.t))?appelCompact():'')+(items||(active&&!/^appel/.test(normalize(p.t))?'<p class="meta">Les propositions, votes et interventions consignés s’afficheront ici.</p>':''))+
      '<label class="pv-free">Notes<textarea rows="'+(active||notes[p.t]?3:1)+'" data-pv-note="'+esc(p.t)+'" placeholder="Ce qui se passe sur ce point">'+esc(notes[p.t]||"")+'</textarea></label></section>';
  }).join("");
  const extra=model.extra.length?'<section class="pv-point"><h3>Entrées sans point</h3>'+model.extra.map(it=>it.type==="res"?resItem(it,null):'<p class="pv-note"><strong>'+esc(it.r.title)+'</strong>'+(it.r.text?'<br>'+esc(it.r.text):'')+'</p>').join("")+'</section>':"";
  return head+namesDatalist()+pts+extra;
}
function renderPane(){
  const on=splitActive();
  document.body.classList.toggle("split",on);
  pane.hidden=!on;
  paneBtn.hidden=!(SPLIT_MQ.matches&&activeSeance());
  paneBtn.textContent=on?"Masquer le PV":"Afficher le PV";
  if(!on)return;
  const f=document.activeElement,key=f?.dataset?.pvNote,sel=key?[f.selectionStart,f.selectionEnd]:null,scroll=pane.scrollTop;
  pane.innerHTML=paneHtml();
  pane.scrollTop=scroll;
  if(key){const t=[...pane.querySelectorAll("[data-pv-note]")].find(x=>x.dataset.pvNote===key);if(t){t.focus();t.setSelectionRange(...sel);}}
  if(editingRes)pane.querySelector(".res-edit textarea")?.focus();
}
function scrollToCurrent(){const el=pane.querySelector(".pv-point.is-current");if(el)el.scrollIntoView({block:"start",behavior:"smooth"});}

paneBtn.addEventListener("click",()=>{save("paneHidden",!paneHidden());renderPane();});
SPLIT_MQ.addEventListener?.("change",renderPane);
pane.addEventListener("input",e=>{
  const k=e.target.dataset.pvNote;if(k===undefined)return;
  const notes=byAssembly("notesPoints",{});notes[k]=e.target.value;saveAssembly("notesPoints",notes);
  if(e.target.rows<3)e.target.rows=3;
});
pane.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;const d=b.dataset;
  if(d.panePoint){const n=Number(d.panePoint);if(n!==contextByAssembly(instance.value))selectPoint(n);editingRes=null;go("direct");setTimeout(scrollToCurrent,50);return;}
  if(d.resEdit){editingRes=d.resEdit;renderPane();return;}
  if(d.resCancel!==undefined){editingRes=null;renderPane();return;}
  if(d.paneHide!==undefined){save("paneHidden",true);renderPane();}
});
pane.addEventListener("submit",e=>{
  const f=e.target.closest(".res-edit");if(!f)return;
  e.preventDefault();
  const id=f.dataset.res,v=Object.fromEntries(new FormData(f));
  const before=byAssembly("journal",[]).find(r=>r.id===id);if(!before)return;
  const meta=seanceMeta(activeSeance(),byAssembly("journal",[]));
  const it=pvModel(agenda(),byAssembly("journal",[]),pvPrefix(meta)).points.flatMap(p=>p.items).find(x=>x.r.id===id);
  const changes=[];
  const lib=v.lib.trim().replace(/[.\s]+$/,"");
  if(lib!==it.lib)changes.push("libellé : « "+lib+" »");
  if((v.prop||"")!==(before.proposeur||""))changes.push("proposé par : "+(v.prop||"—"));
  if((v.app||"")!==(before.appuyeur||""))changes.push("appuyé par : "+(v.app||"—"));
  if(v.res!==(it.res||""))changes.push("résultat : "+(v.res||"à déterminer"));
  if(!changes.length){editingRes=null;renderPane();return;}
  // L'entrée de correction passe en premier pour que « Annuler » rétablisse aussi la résolution.
  if(!addEntry({title:"Correction au PV de la résolution "+it.no,text:changes.join(" · "),kind:"Correction au PV",point:before.point}))return;
  const rows=byAssembly("journal",[]),r=rows.find(x=>x.id===id);
  r.pvText=lib;r.proposeur=v.prop.trim()||undefined;r.appuyeur=v.app.trim()||undefined;r.pvResult=v.res;
  saveAssembly("journal",rows);
  editingRes=null;render();
});
