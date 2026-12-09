// Séances planifiées, import de l'ordre du jour, exports, sauvegarde et effacement.
// Chargé avant app.js : les fonctions d'app.js sont appelées seulement au moment de l'usage.

/* ---------- Outils ZIP (Word et Excel) ---------- */
const crcTable=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
function crc32(bytes){let c=0xFFFFFFFF;for(let i=0;i<bytes.length;i++)c=crcTable[(c^bytes[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0;}
function zipStore(files){
  const enc=new TextEncoder(),parts=[],central=[];let offset=0;
  const d=new Date(),time=(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1),date=((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate();
  for(const [name,content] of files){
    const nameB=enc.encode(name),data=typeof content==="string"?enc.encode(content):content,crc=crc32(data);
    const h=new DataView(new ArrayBuffer(30));
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);
    h.setUint16(10,time,true);h.setUint16(12,date,true);h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);
    h.setUint16(26,nameB.length,true);h.setUint16(28,0,true);
    parts.push(new Uint8Array(h.buffer),nameB,data);
    const c=new DataView(new ArrayBuffer(46));
    c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(10,0,true);
    c.setUint16(12,time,true);c.setUint16(14,date,true);c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);
    c.setUint16(28,nameB.length,true);c.setUint32(42,offset,true);
    central.push(new Uint8Array(c.buffer),nameB);
    offset+=30+nameB.length+data.length;
  }
  const size=central.reduce((s,p)=>s+p.length,0),e=new DataView(new ArrayBuffer(22));
  e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,size,true);e.setUint32(16,offset,true);
  return new Blob([...parts,...central,new Uint8Array(e.buffer)]);
}
async function zipRead(buffer,wanted){
  const v=new DataView(buffer),u8=new Uint8Array(buffer);let eocd=-1;
  for(let i=buffer.byteLength-22;i>=Math.max(0,buffer.byteLength-70000);i--)if(v.getUint32(i,true)===0x06054b50){eocd=i;break;}
  if(eocd<0)throw Error("Fichier Word illisible.");
  let p=v.getUint32(eocd+16,true);const n=v.getUint16(eocd+10,true),dec=new TextDecoder();
  for(let k=0;k<n;k++){
    const method=v.getUint16(p+10,true),csize=v.getUint32(p+20,true),nlen=v.getUint16(p+28,true),xlen=v.getUint16(p+30,true),clen=v.getUint16(p+32,true),loc=v.getUint32(p+42,true);
    const name=dec.decode(u8.subarray(p+46,p+46+nlen));
    if(name===wanted){
      const start=loc+30+v.getUint16(loc+26,true)+v.getUint16(loc+28,true),raw=u8.subarray(start,start+csize);
      if(method===0)return dec.decode(raw);
      const stream=new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
      return await new Response(stream).text();
    }
    p+=46+nlen+xlen+clen;
  }
  throw Error("Ce fichier ne semble pas être un document Word (.docx).");
}
const xmlEsc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,"");
function download(blob,name){
  const a=document.createElement("a"),url=URL.createObjectURL(blob);
  a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);
}
const heureDe=t=>new Date(t).toLocaleTimeString("fr-CA",{hour:"2-digit",minute:"2-digit"}).replace(":"," h ");
const heureFr=h=>{const [a,b]=h.split(":");return Number(a)+" h"+(b&&b!=="00"?" "+b:"");};
const fileDate=(d=new Date())=>d.toLocaleDateString("en-CA");

/* ---------- Séances planifiées ---------- */
const seances=()=>{const s=load("seances",[]);return Array.isArray(s)?s:[];};
const saveSeances=list=>save("seances",list);
const seanceById=id=>seances().find(s=>s.id===id);
const activeSeance=()=>{const id=load("seanceActive."+instance.value,"");const s=id&&seanceById(id);return s&&s.inst===instance.value?s:null;};
const instName=id=>DATA.instances.find(a=>a.id===id)?.name||id;
const dateLong=iso=>{if(!iso)return "Date à préciser";const [y,m,d]=iso.split("-").map(Number);return new Date(y,m-1,d).toLocaleDateString("fr-CA",{weekday:"long",day:"numeric",month:"long",year:"numeric"});};
const dateCourt=iso=>{if(!iso)return "";const [y,m,d]=iso.split("-").map(Number);return new Date(y,m-1,d).toLocaleDateString("fr-CA",{day:"numeric",month:"short"});};
function statutoryAgenda(inst,date){
  const a=DATA.instances.find(x=>x.id===inst)||current(),m=date?Number(date.slice(5,7)):0;
  const list=DATA.orders[a.order].filter(([,t])=>{const q=normalize(t);return !(m&&((/septembre seulement/.test(q)&&m!==9)||(/decembre seulement/.test(q)&&m!==12)));});
  return list.map(([n,t],i)=>[String(i+1),t.replace(/;?\s*\((assemblée de )?(septembre|décembre) seulement\)\s*;?/i,"").replace(/\s*\((assemblée de )?(septembre|décembre) seulement\)/i,"")]);
}
function agendaActive(){
  const s=activeSeance();
  if(s?.agenda?.length)return s.agenda;
  return s?statutoryAgenda(s.inst,s.date):DATA.orders[current().order];
}
function upsertSeance(data){
  const list=seances(),i=list.findIndex(s=>s.id===data.id);
  if(i>=0)list[i]={...list[i],...data};else list.push({id:crypto.randomUUID(),statut:"prevue",agenda:null,...data});
  saveSeances(list);return data.id||list[list.length-1].id;
}
function openSeance(id){
  const s=seanceById(id);if(!s)return;
  const journal=load("journal."+s.inst,[]),current=load("seanceActive."+s.inst,"");
  if(journal.length&&current!==id){
    instance.value=s.inst;save("instance",s.inst);
    if(!confirm("Le journal de cette instance contient déjà des entrées. Les archiver pour ouvrir « "+instName(s.inst)+" du "+dateLong(s.date)+" »?"))return;
    archiveJournal();
  }
  instance.value=s.inst;save("instance",s.inst);
  save("seanceActive."+s.inst,id);
  upsertSeance({id,statut:"encours"});
  saveAssembly("active",0);saveAssembly("pointsContext",{});
  setPhase(load("phase."+s.inst,""));
  toast("Séance ouverte : "+instName(s.inst)+", "+dateLong(s.date)+".");
  go("preparer");
}
function archiveJournal(){
  const s=activeSeance();
  const archives=byAssembly("archives",[]);
  archives.unshift({time:new Date().toISOString(),seance:s||null,agenda:agendaActive(),appel:appelSummary(),rows:byAssembly("journal",[]),notes:byAssembly("notes",""),notesPoints:byAssembly("notesPoints",{}),drafts:readDrafts(),checks:byAssembly("checked",[])});
  if(!saveAssembly("archives",archives))return false;
  for(const [k,v] of Object.entries({journal:[],appel:{},notes:"",notesPoints:{},checked:[],active:0,textes:{},interrompu:"",feedback:"",avantPause:"",amended:false,pointsContext:{},ajournementQuestion:null,procedure:{},seanceActive:""}))saveAssembly(k,v);
  if(s)upsertSeance({id:s.id,statut:"terminee"});
  if(localRule?.assembly===instance.value)changeRule(null);
  setPhase("");
  return true;
}

function seanceCard(s){
  const act=load("seanceActive."+s.inst,"")===s.id;
  return '<article class="entry seance-card'+(act?" is-active":"")+'"><div class="stamp">'+esc(instName(s.inst))+(act?' · <strong>Séance ouverte</strong>':s.statut==="terminee"?" · Terminée":"")+'</div>'+
    '<h3>'+esc(s.titre||dateLong(s.date))+'</h3>'+hint([s.titre?dateLong(s.date):"",s.heure,s.lieu].filter(Boolean).join(" · "))+
    hint(s.agenda?.length?s.agenda.length+" points à l’ordre du jour importé":"Ordre du jour des statuts")+
    '<div class="bar-actions">'+(act?'':'<button class="primary" type="button" data-seance-open="'+esc(s.id)+'">Ouvrir cette séance</button>')+
    '<a class="secondary" href="#seance/'+esc(s.id)+'">Modifier et ordre du jour</a></div></article>';
}
function seancesPage(){
  const list=seances().slice().sort((a,b)=>(a.date||"9").localeCompare(b.date||"9")||(a.heure||"").localeCompare(b.heure||""));
  const today=fileDate();
  const coming=list.filter(s=>s.statut!=="terminee"),done=list.filter(s=>s.statut==="terminee").reverse();
  return lead("Séances","Planifie une séance à l’avance ou ouvre-la sur-le-champ.")+
   '<section class="paper"><form id="seance-form"><h2>Nouvelle séance</h2>'+
   '<label>Type d’assemblée<select name="inst">'+DATA.instances.map(a=>'<option value="'+a.id+'"'+(a.id===instance.value?" selected":"")+'>'+esc(a.name)+'</option>').join("")+'</select></label>'+
   '<div class="cols"><label>Date<input type="date" name="date" required value="'+today+'"></label><label>Heure<input type="time" name="heure"></label></div>'+
   '<label>Lieu<input name="lieu" maxlength="200" autocomplete="off"></label>'+
   '<label>Titre (facultatif)<input name="titre" maxlength="120" placeholder="Ex. AGO de décembre" autocomplete="off"></label>'+
   '<div class="bar-actions"><button class="primary" name="go" value="now">Ouvrir maintenant</button><button class="secondary" name="go" value="later">Planifier pour plus tard</button></div>'+
   '<p class="meta">Tu peux aussi remplir la séance à partir de l’avis de convocation : crée-la, puis importe l’avis dans « Modifier et ordre du jour ».</p></form></section>'+
   '<h2>À venir et en cours</h2>'+(coming.map(seanceCard).join("")||hint("Aucune séance planifiée."))+
   (done.length?fold("Séances terminées ("+done.length+")",done.map(seanceCard).join("")):"");
}
function seancePage(id){
  const s=seanceById(id);
  if(!s)return lead("Séance introuvable")+row("Voir les séances","seances");
  const order=DATA.instances.find(a=>a.id===s.inst)?.order;
  const items=(s.agenda?.length?s.agenda:statutoryAgenda(s.inst,s.date)).map(([,t])=>t).join("\n");
  return backLink()+lead(s.titre||instName(s.inst),dateLong(s.date))+
   '<section class="paper"><form id="seance-edit" data-id="'+esc(s.id)+'"><h2>Détails</h2>'+
   '<label>Type d’assemblée<select name="inst">'+DATA.instances.map(a=>'<option value="'+a.id+'"'+(a.id===s.inst?" selected":"")+'>'+esc(a.name)+'</option>').join("")+'</select></label>'+
   '<div class="cols"><label>Date<input type="date" name="date" required value="'+esc(s.date||"")+'"></label><label>Heure<input type="time" name="heure" value="'+esc(s.heure||"")+'"></label></div>'+
   '<label>Lieu<input name="lieu" maxlength="200" value="'+esc(s.lieu||"")+'"></label>'+
   '<label>Titre<input name="titre" maxlength="120" value="'+esc(s.titre||"")+'"></label>'+
   '<h2>Ordre du jour</h2>'+
   '<label class="file-pick">Importer l’avis de convocation ou l’ordre du jour (Word ou PDF)<input type="file" id="agenda-file" accept=".docx,.pdf,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"></label>'+
   '<p id="agenda-status" role="status" class="meta"></p>'+
   '<label>Un point par ligne, dans l’ordre<textarea name="agenda" id="agenda-text" rows="12">'+esc(items)+'</textarea></label>'+
   '<div id="agenda-check">'+agendaCheck(s.inst,items.split("\n"),s.date)+'</div>'+
   '<div class="bar-actions"><button class="primary" name="act" value="save">Enregistrer</button><button class="secondary" name="act" value="statutes" type="submit">Revenir à l’ordre du jour des statuts</button></div></form></section>'+
   '<div class="shelf">'+(load("seanceActive."+s.inst,"")===s.id?"":'<button class="primary" type="button" data-seance-open="'+esc(s.id)+'">Ouvrir cette séance</button>')+
   '<button class="link danger" type="button" data-seance-del="'+esc(s.id)+'">Supprimer cette séance</button></div>';
}

/* ---------- Contrôle des points exigés par les statuts ---------- */
const STOP=new Set("de du des la le les l d et a au aux en pour sur par un une sa son ses qui ou derniere dernier".split(" "));
const keyWords=t=>normalize(t).split(" ").filter(w=>w.length>2&&!STOP.has(w)).slice(0,6);
function agendaCheck(inst,lines,date){
  const a=DATA.instances.find(x=>x.id===inst);if(!a)return "";
  const month=date?Number(date.slice(5,7)):0;
  const got=lines.map(normalize).filter(Boolean);
  const missing=[];
  for(const [,t] of DATA.orders[a.order]){
    const q=normalize(t);
    if(/septembre seulement/.test(q)&&month&&month!==9)continue;
    if(/decembre seulement/.test(q)&&month&&month!==12)continue;
    const kw=keyWords(t.replace(/\(.*?\)|;.*$/g,""));
    const ok=got.some(g=>kw.filter(w=>g.includes(w.slice(0,6))).length>=Math.max(1,Math.ceil(kw.length*0.6)));
    if(!ok)missing.push(t.replace(/\.$/,""));
  }
  if(!missing.length)return '<p class="ok-note">Tous les points exigés par l’art. '+esc(a.order)+' sont présents.</p>';
  return '<aside class="notice"><strong>Points exigés par l’art. '+esc(a.order)+' introuvables</strong><ul>'+missing.map(m=>"<li>"+esc(m)+"</li>").join("")+'</ul><p class="meta">Vérification par mots-clés : confirme toi-même avant l’envoi de l’avis.</p></aside>';
}

/* ---------- Lecture d'un avis ou d'un ordre du jour ---------- */
function cleanPoint(t){return t.replace(/ /g," ").replace(/^\s*(point\s*)?\d{1,2}\s*[.)\-–:]?\s+/i,"").replace(/\s*[;.]\s*$/,"").replace(/\s+/g," ").trim();}
function parseNotice(paras){
  // paras : [{text, list}] dans l'ordre du document
  const meta={},points=[];let inList=false,started=false;
  const lines=paras.map(p=>({...p,text:p.text.replace(/ /g," ").replace(/\s+/g," ").trim()})).filter(p=>p.text);
  let lieuOpen=false,lastOpen=false;
  for(const p of lines){
    const t=p.text,n=normalize(t);
    if(!started){
      let m;
      if((m=t.match(/^objet\s*:\s*(.+)$/i))){meta.objet=m[1];lieuOpen=false;continue;}
      if((m=t.match(/^quand\s*:\s*(.+)$/i))||(m=t.match(/^date\s*:\s*(.+)$/i))){meta.quand=m[1];lieuOpen=false;continue;}
      if((m=t.match(/^heure\s*:\s*(.+)$/i))){meta.heure=m[1];lieuOpen=false;continue;}
      if((m=t.match(/^lieu\s*:\s*(.+)$/i))){meta.lieu=[m[1]];lieuOpen=true;continue;}
    }
    if(/ordre du jour\s*:?$/.test(n)||/^points? a l ordre du jour/.test(n)){
      if(started&&points.length)break; // deuxième exemplaire de l'avis
      started=true;inList=true;lieuOpen=false;continue;
    }
    if(lieuOpen&&!started){meta.lieu.push(t);continue;}
    if(started){
      if(/^(syndicalement|solidairement|veuillez|secretaire|signature)/.test(n))break;
      const numbered=/^\s*(point\s*)?\d{1,2}\s*[.)\-–:]?\s+\S/i.test(t);
      if(p.list||numbered){points.push(cleanPoint(t));lastOpen=!/[;.]\s*$/.test(t);continue;}
      if(points.length&&(lastOpen||/^[a-zà-ÿ(]/.test(t))){points[points.length-1]+=" "+cleanPoint(t);lastOpen=!/[;.]\s*$/.test(t);continue;}
      if(points.length)break;
    }
  }
  return {meta,points:points.filter(Boolean)};
}
function docxParas(xml){
  const out=[];const re=/<w:p[ >][\s\S]*?<\/w:p>/g;let m;
  while((m=re.exec(xml))){
    const p=m[0];
    const text=p.replace(/<w:tab\/>/g," ").replace(/<w:br\/>/g," ").match(/<w:t[^>]*>[^<]*<\/w:t>|<w:t\/>/g)?.map(x=>x.replace(/<[^>]+>/g,"")).join("")||"";
    const dec=text.replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&apos;/g,"'");
    out.push({text:dec,list:/<w:numPr>/.test(p)});
  }
  return out;
}
async function pdfParas(buffer){
  const pdfjs=await import("./pdfjs.js?v=17");
  pdfjs.GlobalWorkerOptions.workerSrc=new URL("pdfjs-worker.js?v=17",location.href).href;
  const doc=await pdfjs.getDocument({data:new Uint8Array(buffer)}).promise;
  const out=[];
  for(let i=1;i<=doc.numPages;i++){
    const page=await doc.getPage(i),content=await page.getTextContent();
    let line="",lastY=null;
    for(const it of content.items){
      const y=Math.round(it.transform[5]);
      if(lastY!==null&&Math.abs(y-lastY)>3){out.push({text:line,list:false});line="";}
      line+=(line&&!line.endsWith(" ")&&!it.str.startsWith(" ")?" ":"")+it.str;lastY=y;
      if(it.hasEOL){out.push({text:line,list:false});line="";lastY=null;}
    }
    if(line)out.push({text:line,list:false});
  }
  return out;
}
const MOIS={janvier:1,fevrier:2,mars:3,avril:4,mai:5,juin:6,juillet:7,aout:8,septembre:9,octobre:10,novembre:11,decembre:12};
function parseFrenchDate(s){
  const n=normalize(s||"");const m=n.match(/(\d{1,2}) (?:er )?(janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre) (\d{4})/);
  if(m)return m[3]+"-"+String(MOIS[m[2]]).padStart(2,"0")+"-"+m[1].padStart(2,"0");
  const iso=(s||"").match(/(\d{4})-(\d{2})-(\d{2})/);return iso?iso[0]:"";
}
function parseHeure(s){const m=normalize(s||"").match(/(\d{1,2}) ?h ?(\d{2})?/);return m?m[1].padStart(2,"0")+":"+(m[2]||"00"):"";}
function matchInstance(objet){
  const n=normalize(objet||"");if(!n)return "";
  const scored=DATA.instances.map(a=>({id:a.id,s:normalize(a.name)===n?100:n.includes(normalize(a.name))?normalize(a.name).length:0})).sort((x,y)=>y.s-x.s);
  return scored[0].s?scored[0].id:"";
}
async function importAgendaFile(file){
  const status=$("agenda-status");status.textContent="Lecture du fichier…";
  try{
    const buf=await file.arrayBuffer();
    const isPdf=/\.pdf$/i.test(file.name)||file.type==="application/pdf";
    const paras=isPdf?await pdfParas(buf):docxParas(await zipRead(buf,"word/document.xml"));
    const {meta,points}=parseNotice(paras);
    if(!points.length){status.textContent="Aucun point numéroté trouvé. Colle ou tape les points dans la case, un par ligne.";return;}
    const form=$("seance-edit");
    form.agenda.value=points.join("\n");
    const filled=[];
    const inst=matchInstance(meta.objet);if(inst){form.inst.value=inst;filled.push("type");}
    const date=parseFrenchDate(meta.quand);if(date){form.date.value=date;filled.push("date");}
    const heure=parseHeure(meta.heure);if(heure){form.heure.value=heure;filled.push("heure");}
    if(meta.lieu?.length){form.lieu.value=meta.lieu.join(", ");filled.push("lieu");}
    $("agenda-check").innerHTML=agendaCheck(form.inst.value,points,form.date.value);
    status.textContent=points.length+" points lus"+(filled.length?", ainsi que "+filled.join(", "):"")+". Vérifie, corrige au besoin, puis touche Enregistrer.";
  }catch(e){status.textContent=(e?.message||"Lecture impossible.")+" Tu peux coller les points dans la case.";}
}

/* ---------- Exports ---------- */
function seanceMeta(s,fallbackRows){
  const first=(fallbackRows||[]).slice(-1)[0];
  return {inst:s?.inst||instance.value,date:s?.date||(first?first.time.slice(0,10):fileDate()),heure:s?.heure||"",lieu:s?.lieu||"",titre:s?.titre||""};
}
function decisionResult(r){
  const t=normalize([r.result,r.title].join(" "));
  if(/rejet|refus|maintenue|non/.test(normalize(r.result||"")))return "Rejeté.";
  if(/adopt|consenti|renvers|fondoui|amoui|suboui/.test(t))return "Adopté.";
  return "";
}
const isResolution=r=>r.kind==="Décision"||(r.kind==="Étape confirmée"&&["main","amend","sub","renvoi","prealable","appel"].includes(r.target));
function pvModel(agenda,rows,prefix){
  const chrono=rows.slice().reverse().filter(r=>r.kind!=="Correction au PV");
  const points=agenda.map(([n,t],i)=>({n:n||String(i+1),t,i,items:[]}));
  const extra=[];
  for(const r of chrono){
    const p=points.find(x=>x.t===r.point);
    const item={r,type:isResolution(r)?"res":r.kind==="Intervention"?"int":"note"};
    if(item.type==="res"){item.lib=(r.pvText??(r.text||r.title)??"").replace(/[.\s]+$/,"");item.res=r.pvResult!==undefined?r.pvResult:decisionResult(r);}
    (p?p.items:extra).push(item);
  }
  let k=0;
  for(const it of [...points.flatMap(p=>p.items),...extra])if(it.type==="res")it.no=prefix+"-"+String(++k).padStart(2,"0");
  return {points,extra,chrono};
}
const pvPrefix=meta=>meta.inst+"-"+meta.date.slice(2).replace(/-/g,"");
function pvDocx({meta,agenda,rows,notes,drafts,notesPoints,appel}){
  const F='<w:rFonts w:ascii="Arial Narrow" w:hAnsi="Arial Narrow" w:cs="Arial"/>';
  const run=(t,{b=false,sz=24,color=""}={})=>String(t).split("\n").map((part,i)=>(i?'<w:r><w:br/></w:r>':'')+'<w:r><w:rPr>'+F+(b?'<w:b/>':'')+(color?'<w:color w:val="'+color+'"/>':'')+'<w:sz w:val="'+sz+'"/></w:rPr><w:t xml:space="preserve">'+xmlEsc(part)+'</w:t></w:r>').join("");
  const para=(runs,{after=120,jc="both",ind=0,keep=false}={})=>'<w:p><w:pPr>'+(keep?'<w:keepNext/>':'')+'<w:spacing w:after="'+after+'"/>'+(ind?'<w:ind w:left="'+ind+'"/>':'')+'<w:jc w:val="'+jc+'"/></w:pPr>'+runs+'</w:p>';
  const prefix=pvPrefix(meta);
  const body=[];
  body.push(para(run("BROUILLON",{b:true,color:"C00000"}),{jc:"right"}));
  body.push(para(run(("Procès-verbal de l’"+instName(meta.inst)+(meta.lieu?", tenue au "+meta.lieu:"")+", en date du "+dateLong(meta.date)+(meta.heure?", à "+heureFr(meta.heure):"")).toUpperCase(),{b:true,sz:28}),{after:240}));
  body.push(para(run("Ouverture de la réunion : ",{b:true})+run("xx h xx",{b:true,color:"C00000"}),{after:240}));
  body.push(para(run("Étaient présents :",{b:true}),{after:120}));
  if(appel&&(appel.pres.length||appel.abs.length||appel.avise.length||appel.inv.length)){
    appel.pres.forEach(p=>body.push(para(run(p),{after:20,ind:360,jc:"left"})));
    if(appel.avise.length){body.push(para(run("Absences avisées :",{b:true}),{after:20}));appel.avise.forEach(p=>body.push(para(run(p),{after:20,ind:360,jc:"left"})));}
    if(appel.abs.length){body.push(para(run("Absents :",{b:true}),{after:20}));appel.abs.forEach(p=>body.push(para(run(p),{after:20,ind:360,jc:"left"})));}
    if(appel.inv.length){body.push(para(run("Invités :",{b:true}),{after:20}));appel.inv.forEach(p=>body.push(para(run(p),{after:20,ind:360,jc:"left"})));}
    body.push(para("",{after:200}));
  }else body.push(para(run("[À compléter]",{color:"C00000"}),{after:240,ind:360}));
  body.push(para(run("Points à l’ordre du jour :",{b:true}),{after:120}));
  agenda.forEach(([n,t],i)=>body.push(para(run((n||i+1)+". "+t.replace(/[.;\s]+$/,"")+(i===agenda.length-1?".":" ;")),{after:40,ind:/\./.test(n)?720:360})));
  body.push(para("",{after:240}));
  const model=pvModel(agenda,rows,prefix);
  const chrono=model.chrono;
  for(const p of model.points){
    body.push(para(run(p.n+". "+p.t.replace(/[.;\s]+$/,""),{b:true}),{after:120,keep:true}));
    for(const it of p.items){
      const r=it.r;
      if(it.type==="res"){
        body.push(para(run(it.no+" ",{b:true})+run("Il est proposé que "+(it.lib||"[libellé]")+"."),{after:80}));
        body.push(para(run("Proposé : ",{b:true})+run(r.proposeur||"________________"),{after:40,ind:360}));
        body.push(para(run("Appuyé : ",{b:true})+run(r.appuyeur||"________________"),{after:40,ind:360}));
        body.push(para(it.res?run(it.res,{b:true}):run("[Adopté ou rejeté]",{b:true,color:"C00000"}),{after:80,ind:360}));
        body.push(para(run(it.res==="Rejeté."?"La proposition est rejetée.":"Est résolu que "+(it.lib||"[libellé]")+"."),{after:200}));
      }else if(it.type==="int"){
        body.push(para(run(r.speaker+(r.position?" ("+r.position.toLowerCase()+")":"")+" : ",{b:true})+run(r.text||"intervient."),{after:80,jc:"left",ind:360}));
      }else{
        body.push(para(run(heureDe(r.time)+" · "+r.title,{b:true})+(r.text?run("\n"+r.text):"")+((r.owner||r.due)?run("\nResponsable : "+(r.owner||"—")+(r.due?" · Échéance : "+r.due:"")):""),{after:160,jc:"left"}));
      }
    }
    const note=(notesPoints||{})[p.t];
    if(note&&note.trim())body.push(para(run(note.trim()),{after:160,jc:"left"}));
    if(drafts?.[p.i+1]){const d=drafts[p.i+1];for(const f of ["main","amend","sub"])if(d[f]&&!p.items.some(it=>it.type==="res"))body.push(para(run(draftFields[f]+" : ",{b:true})+run(d[f]),{after:120,ind:360}));}
  }
  const sans=model.extra.map(it=>it.r);
  if(sans.length){body.push(para(run("Entrées sans point à l’ordre du jour",{b:true}),{after:120}));sans.forEach(r=>body.push(para(run(when(r.time)+" · "+r.title,{b:true})+(r.text?run("\n"+r.text):""),{after:160,jc:"left"})));}
  const mandats=chrono.filter(r=>r.kind==="Mandat");
  if(mandats.length){body.push(para(run("Mandats et suivis",{b:true}),{after:120}));mandats.forEach(r=>body.push(para(run("• "+r.title+(r.owner?" · "+r.owner:"")+(r.due?" · "+r.due:"")+(r.done?" · terminé":"")),{after:60,ind:360})));}
  if(notes){body.push(para(run("Notes du secrétaire archiviste",{b:true}),{after:120}));body.push(para(run(notes),{after:200}));}
  body.push(para(run("Il n’y a plus d’affaires. L’assemblée est ajournée à ")+run("xx h xx",{color:"C00000"})+run("."),{after:360}));
  body.push(para(run("Brouillon produit par Assemblée 301 à partir du journal de séance. Les numéros de résolution, les proposeurs, les appuyeurs et les heures sont à valider par le secrétaire archiviste.",{sz:18,color:"666666"})));
  const doc='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body.join("")+'<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>';
  return zipStore([
    ["[Content_Types].xml",'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'],
    ["_rels/.rels",'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
    ["word/document.xml",doc]
  ]);
}
function allSessions(){
  const out=[];
  for(const a of DATA.instances){
    const rows=load("journal."+a.id,[]);
    const sid=load("seanceActive."+a.id,"");const s=sid&&seanceById(sid);
    if(rows.length)out.push({label:"En cours",inst:a.id,seance:s,rows});
    for(const ar of load("archives."+a.id,[]))out.push({label:"Archivée le "+when(ar.time),inst:a.id,seance:ar.seance,rows:ar.rows||[]});
  }
  return out;
}
function xlsxBlob(){
  const head=["Instance","Séance","Date de la séance","Statut","Date et heure","Point","Type","Titre","Texte","Résultat","Étape","Responsable","Échéance","Terminé","Proposé par","Appuyé par","Intervenant","Position"];
  const lines=[head];
  for(const g of allSessions())for(const r of g.rows.slice().reverse())
    lines.push([instName(g.inst),g.seance?.titre||"",g.seance?.date||"",g.label,when(r.time),r.point||"",r.kind||"",r.title||"",r.text||"",r.result||"",r.stage||"",r.owner||"",r.due||"",r.kind==="Mandat"?(r.done?"Oui":"Non"):"",r.proposeur||"",r.appuyeur||"",r.speaker||"",r.position||""]);
  const col=i=>String.fromCharCode(65+i);
  const sheet='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>'+head.map((h,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+([7,8].includes(i)?50:18)+'" customWidth="1"/>').join("")+'</cols><sheetData>'+
    lines.map((l,ri)=>'<row r="'+(ri+1)+'">'+l.map((v,ci)=>'<c r="'+col(ci)+(ri+1)+'" t="inlineStr"'+(ri===0?' s="1"':'')+'><is><t xml:space="preserve">'+xmlEsc(v)+'</t></is></c>').join("")+'</row>').join("")+'</sheetData>'+(lines.length>1?'<autoFilter ref="A1:'+col(head.length-1)+lines.length+'"/>':'')+'</worksheet>';
  return zipStore([
    ["[Content_Types].xml",'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
    ["_rels/.rels",'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ["xl/workbook.xml",'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Journal" sheetId="1" r:id="rId1"/></sheets></workbook>'],
    ["xl/_rels/workbook.xml.rels",'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
    ["xl/styles.xml",'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf/><xf fontId="1" applyFont="1"/></cellXfs></styleSheet>'],
    ["xl/worksheets/sheet1.xml",sheet]
  ]);
}
function seanceText(meta,agenda,rows,notes){
  const lines=[instName(meta.inst)+" · "+dateLong(meta.date)+(meta.heure?" · "+meta.heure:"")+(meta.lieu?" · "+meta.lieu:""),""];
  for(const r of rows.slice().reverse())lines.push(when(r.time)+" · "+(r.point||"")+"\n"+r.title+(r.text?"\n"+r.text:"")+((r.owner||r.due)?"\n"+[r.owner,r.due].filter(Boolean).join(" · "):""),"");
  if(notes)lines.push("Notes",notes);
  return lines.join("\n");
}
function currentExport(){
  const s=activeSeance(),rows=byAssembly("journal",[]);
  return {meta:seanceMeta(s,rows),agenda:agendaActive(),rows,notes:byAssembly("notes",""),drafts:readDrafts(),notesPoints:byAssembly("notesPoints",{}),appel:appelSummary()};
}
function archiveExport(i){
  const ar=byAssembly("archives",[])[i];if(!ar)return null;
  return {meta:seanceMeta(ar.seance,ar.rows),agenda:ar.agenda||agendaActive(),rows:ar.rows||[],notes:ar.notes||"",drafts:ar.drafts||{},notesPoints:ar.notesPoints||{},appel:ar.appel||null};
}
async function shareText(text){
  try{if(navigator.share){await navigator.share({title:"Assemblée 301",text});return;}}catch(e){if(e?.name==="AbortError")return;}
  try{await navigator.clipboard.writeText(text);toast("Texte copié. Colle-le dans ton courriel ou ton message.");}
  catch{toast("Copie impossible sur cet appareil.");}
}
function backupBlob(){
  const data={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith("a301."))data[k]=localStorage.getItem(k);}
  return new Blob([JSON.stringify({app:"Assemblée 301",version:17,date:new Date().toISOString(),data},null,1)],{type:"application/json"});
}
async function restoreBackup(file){
  try{
    const json=JSON.parse(await file.text());
    if(json.app!=="Assemblée 301"||typeof json.data!=="object")throw 0;
    const keys=Object.keys(json.data).filter(k=>k.startsWith("a301."));
    const live=window.a301Sync&&a301Sync.connected();
    if(!confirm("Remplacer toutes les données de cet appareil par la sauvegarde du "+new Date(json.date).toLocaleString("fr-CA")+" ("+keys.length+" éléments)?"+(live?" Le partage en direct est actif : les données de ton collègue seront remplacées aussi.":"")))return;
    for(const k of Object.keys(localStorage).filter(k=>k.startsWith("a301.")))localStorage.removeItem(k);
    for(const k of keys)localStorage.setItem(k,json.data[k]);
    location.hash="suivi";location.reload();
  }catch{toast("Ce fichier n’est pas une sauvegarde d’Assemblée 301.");}
}
async function resetAll(){
  if(!confirm("Effacer TOUTES les données d’Assemblée 301 sur cet appareil : séances, journaux, archives, notes et questions? Fais d’abord une copie de sauvegarde si tu veux les garder. Si le partage en direct est actif, tu seras déconnecté et les données en ligne ne seront pas touchées."))return;
  if(!confirm("Dernière confirmation : tout effacer? Cette action ne peut pas être annulée."))return;
  if(window.a301Sync)await a301Sync.localOnly();
  for(const k of Object.keys(localStorage).filter(k=>k.startsWith("a301.")))localStorage.removeItem(k);
  try{sessionStorage.removeItem("a301.localRule");}catch{}
  location.hash="accueil";location.reload();
}

/* ---------- Effacement et annulation ---------- */
let lastUndo=null;
function snapshotAssembly(){
  const inst=instance.value,snap={};
  for(const k of Object.keys(localStorage))if(k.startsWith("a301.")&&(k.endsWith("."+inst)||k==="a301.phase"||k==="a301.seances"))snap[k]=localStorage.getItem(k);
  return {inst,snap};
}
function undoLast(){
  if(!lastUndo)return;
  const {inst,snap}=lastUndo;lastUndo=null;
  for(const k of Object.keys(localStorage))if(k.startsWith("a301.")&&(k.endsWith("."+inst)||k==="a301.phase"||k==="a301.seances")&&!(k in snap))localStorage.removeItem(k);
  for(const [k,v] of Object.entries(snap))localStorage.setItem(k,v);
  instance.value=inst;phase.value=load("phase."+inst,"");
  hideToast();render();toast("Dernière entrée annulée.");
}
function deleteEntry(id){
  const rows=byAssembly("journal",[]),r=rows.find(x=>x.id===id);if(!r)return;
  if(!confirm("Supprimer cette entrée du journal?\n\n« "+r.title+" »"))return;
  saveAssembly("journal",rows.filter(x=>x.id!==id));
  const st=procedureState();let changed=false;
  for(const k of ["admission","referral","prealable","appeal","tally"])if(st[k]&&(st[k].entry===id||st[k].id===id)){delete st[k];changed=true;}
  if(changed)saveAssembly("procedure",st);
  render();toast("Entrée supprimée.");
}
function deleteArchive(i){
  const ar=byAssembly("archives",[]);if(!ar[i])return;
  if(!confirm("Supprimer définitivement la séance archivée du "+when(ar[i].time)+"?"))return;
  ar.splice(i,1);saveAssembly("archives",ar);render();toast("Séance archivée supprimée.");
}
function deleteSeance(id){
  const s=seanceById(id);if(!s)return;
  if(!confirm("Supprimer la séance « "+(s.titre||instName(s.inst)+" du "+dateLong(s.date))+" » du calendrier? Le journal déjà consigné reste dans Suivi."))return;
  saveSeances(seances().filter(x=>x.id!==id));
  if(load("seanceActive."+s.inst,"")===id)save("seanceActive."+s.inst,"");
  go("seances");
}

/* ---------- Message temporaire ---------- */
let toastTimer=null;
function toast(msg,undo=false){
  let t=document.getElementById("toast");
  if(!t){t=document.createElement("div");t.id="toast";t.setAttribute("role","status");document.body.append(t);}
  t.innerHTML='<span>'+esc(msg)+'</span>'+(undo?'<button type="button" data-undo>Annuler</button>':'');
  t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(hideToast,undo?10000:4000);
}
function hideToast(){const t=document.getElementById("toast");if(t)t.hidden=true;}

/* ---------- Écrans d'export dans Suivi ---------- */
function exportPanel(){
  const archives=byAssembly("archives",[]);
  return fold("Exporter, sauvegarder ou effacer",
    '<h3>Séance en cours</h3><div class="tool-grid">'+
    '<button class="secondary" type="button" data-export="pv">Brouillon de PV (Word)</button>'+
    '<button class="secondary" type="button" data-export="text">Texte à copier ou partager</button></div>'+
    '<h3>Toutes les séances</h3><div class="tool-grid">'+
    '<button class="secondary" type="button" data-export="xlsx">Tableau du journal (Excel)</button>'+
    '<button class="secondary" type="button" data-export="backup">Copie de sauvegarde</button>'+
    '<label class="secondary file-btn">Restaurer une sauvegarde<input type="file" id="restore-file" accept=".json,application/json"></label></div>'+
    hint("La copie de sauvegarde contient toutes les données de cet appareil. Garde-la en lieu sûr : elle peut contenir des renseignements sur des membres.")+
    '<h3>Effacer</h3><p class="meta">Chaque entrée du journal a son bouton Supprimer. Les séances archivées aussi.</p>'+
    '<button class="link danger" type="button" data-reset-all>Tout effacer sur cet appareil</button>',false);
}
function archiveTools(i){
  return '<div class="bar-actions"><button class="secondary" type="button" data-export-archive="'+i+'">Brouillon de PV (Word)</button><button class="link danger" type="button" data-del-archive="'+i+'">Supprimer cette séance archivée</button></div>';
}

/* ---------- Événements ---------- */
document.addEventListener("click",e=>{
  const b=e.target.closest("button,[data-seance-open]");if(!b)return;const d=b.dataset;
  if(d.undo!==undefined){undoLast();return;}
  if(d.seanceOpen){openSeance(d.seanceOpen);return;}
  if(d.seanceDel){deleteSeance(d.seanceDel);return;}
  if(d.delEntry){deleteEntry(d.delEntry);return;}
  if(d.delArchive!==undefined){deleteArchive(Number(d.delArchive));return;}
  if(d.resetAll!==undefined){resetAll();return;}
  if(d.exportArchive!==undefined){const x=archiveExport(Number(d.exportArchive));if(x)download(pvDocx(x),"PV-brouillon-"+x.meta.inst+"-"+x.meta.date+".docx");return;}
  if(d.export){
    if(d.export==="pv"){const x=currentExport();if(!x.rows.length&&!confirm("Le journal est vide. Produire quand même un brouillon avec l’ordre du jour?"))return;download(pvDocx(x),"PV-brouillon-"+x.meta.inst+"-"+x.meta.date+".docx");}
    if(d.export==="text"){const x=currentExport();shareText(seanceText(x.meta,x.agenda,x.rows,x.notes));}
    if(d.export==="xlsx")download(xlsxBlob(),"Assemblee-301-journal-"+fileDate()+".xlsx");
    if(d.export==="backup")download(backupBlob(),"Assemblee-301-sauvegarde-"+fileDate()+".json");
  }
});
document.addEventListener("change",e=>{
  if(e.target.id==="restore-file"&&e.target.files[0])restoreBackup(e.target.files[0]);
  if(e.target.id==="agenda-file"&&e.target.files[0])importAgendaFile(e.target.files[0]);
  if(e.target.closest("#seance-edit")&&["inst","date"].includes(e.target.name)){const f=$("seance-edit");$("agenda-check").innerHTML=agendaCheck(f.inst.value,f.agenda.value.split("\n"),f.date.value);}
});
document.addEventListener("input",e=>{
  if(e.target.id==="agenda-text"){const f=$("seance-edit");clearTimeout(window.__agt);window.__agt=setTimeout(()=>{$("agenda-check").innerHTML=agendaCheck(f.inst.value,f.agenda.value.split("\n"),f.date.value);},400);}
});
document.addEventListener("submit",e=>{
  const f=e.target;
  if(f.id==="seance-form"){
    e.preventDefault();e.stopImmediatePropagation();
    const v=Object.fromEntries(new FormData(f));
    const id=crypto.randomUUID();
    const list=seances();list.push({id,inst:v.inst,date:v.date,heure:v.heure,lieu:v.lieu.trim(),titre:v.titre.trim(),agenda:null,statut:"prevue"});saveSeances(list);
    if(e.submitter?.value==="now")openSeance(id);else{toast("Séance planifiée.");go("seance/"+id);}
  }
  if(f.id==="seance-edit"){
    e.preventDefault();e.stopImmediatePropagation();
    const v=Object.fromEntries(new FormData(f));
    const statutes=e.submitter?.value==="statutes";
    const pts=v.agenda.split("\n").map(cleanPoint).filter(Boolean);
    const old=seanceById(f.dataset.id);
    const agendaNew=statutes?null:pts.map((t,i)=>[String(i+1),t]);
    upsertSeance({id:f.dataset.id,inst:v.inst,date:v.date,heure:v.heure,lieu:v.lieu.trim(),titre:v.titre.trim(),agenda:agendaNew});
    if(load("seanceActive."+old.inst,"")===old.id&&JSON.stringify(old.agenda)!==JSON.stringify(agendaNew)){saveAssembly("active",0);saveAssembly("pointsContext",{});}
    if(old.inst!==v.inst&&load("seanceActive."+old.inst,"")===old.id)save("seanceActive."+old.inst,"");
    toast(statutes?"Ordre du jour des statuts rétabli.":"Séance enregistrée.");
    render();
  }
},true);
