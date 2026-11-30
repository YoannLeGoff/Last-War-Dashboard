"use strict";
/* QG Alliance — front. Logique d'affichage reprise du prototype (reference-index.html) ; données via /api. */
const LANG_CODES = LANGS.map(l=>l[0]);
let LANG = "fr";
try{ const sv=localStorage.getItem("lw_lang"); if(sv&&LANG_CODES.includes(sv)) LANG=sv; else { const nl=(navigator.language||"fr").slice(0,2); if(LANG_CODES.includes(nl)) LANG=nl; } }catch(e){}
const EMOJI_HEAD = /^(?:[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}][\uFE0F\u200D]?)+\s*/u;
function t(k, v={}, lang){ const d=I18N[lang||LANG]||I18N.fr; let s=String(d[k]!=null?d[k]:(I18N.fr[k]!=null?I18N.fr[k]:k));
  if(lang===undefined) s=s.replace(EMOJI_HEAD,"");   // charte : pas d'emoji dans l'interface (icônes SVG)
  return s.replace(/\{(\w+)\}/g,(m,x)=>v[x]!=null?v[x]:""); }
const locOf = lang => (LANGS.find(l=>l[0]===(lang||LANG))||LANGS[0])[2];
const cap1 = s => s ? s.charAt(0).toLocaleUpperCase(locOf())+s.slice(1) : s;
function dayName(date, lang, style="long"){ try{ return cap1(new Intl.DateTimeFormat(locOf(lang),{weekday:style,timeZone:"UTC"}).format(date)); }catch(e){ return ""; } }
// nom de bâtiment / phase par défaut (stocké en français) traduit à l'affichage
function tb(name, lang){
  lang=lang||LANG; if(!name || lang==="fr") return name;
  if(BLD_T[name]&&BLD_T[name][lang]) return BLD_T[name][lang];
  const m=name.match(/^(.*?)( [IVX]+)$/); if(m&&BLD_T[m[1]]&&BLD_T[m[1]][lang]) return BLD_T[m[1]][lang]+m[2];
  return name;
}

/* ================= utilitaires ================= */
const DK = ["d1","d2","d3","d4","d5","d6","d7"];       // VS : d1 = lundi …
const VS_DAYS = 5;                                      // VS compté du lundi au vendredi
// Semaine de l'alliance : du dimanche au samedi. Clé = semaine ISO du lundi qui suit le dimanche.
const TK = ["d0","d1","d2","d3","d4","d5","d6"];       // trains : d0 = dimanche … d6 = samedi
const DEFAULT_SETTINGS = {
  name:"Mon alliance", tag:"", vsMin:7200000, vsChests:9, dsMain:20, dsSubs:10,
  vipMode:"next7", avoidRepeat:true, startWeek:"", dsCloseDay:3, dsCloseTime:"20:00", rampageAnchor:"", serverUtcOffset:-2, eligPct:80, donMin:50000, vsReq:90, donReq:90, vsFloor:70, donFloor:50,
  buildings:[{n:"Hôpital de campagne I",c:2},{n:"Hôpital de campagne II",c:2},{n:"Hôpital de campagne III",c:2},{n:"Hôpital de campagne IV",c:2},{n:"Raffinerie de pétrole I",c:2},{n:"Raffinerie de pétrole II",c:2},{n:"Centre d'information",c:2},{n:"Hub scientifique",c:2},{n:"Arsenal",c:2},{n:"Usine de mercenaires",c:2},{n:"Silo nucléaire (fin de partie)",c:0},{n:"Champs de puits de pétrole",c:0}],
  phases:["Phase 1 — Ouverture (0–10 min)", "Phase 2 — Silo nucléaire (10 min)", "Phase 3 — Puits de pétrole (20 min)"]
};
const esc = s => String(s ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uidGen = () => "m" + Math.random().toString(36).slice(2,9);
function fmt(n){
  n = Number(n)||0; if(!n) return "—";
  const a=Math.abs(n);
  // toujours 2 décimales pour un affichage aligné (9.10M, 81.18M, 16.00K)
  if(a>=1e9) return (n/1e9).toFixed(2)+"G";
  if(a>=1e6) return (n/1e6).toFixed(2)+"M";
  if(a>=1e3) return (n/1e3).toFixed(2)+"K";
  return String(Math.round(n));
}
function parseNum(s){
  if(s==null) return 0;
  s = String(s).trim().replace(/\s/g,"").replace(/,/g,".");
  if(!s) return 0;
  const m = s.match(/^(-?[\d.]+)([kKmMgGbB]?)$/);
  if(!m){ const d = s.replace(/[^\d]/g,""); return d?Number(d):0; }
  let v = parseFloat(m[1]);
  if((m[1].match(/\./g)||[]).length>1) v = Number(m[1].replace(/\./g,""));
  const mul = {k:1e3,K:1e3,m:1e6,M:1e6,g:1e9,G:1e9,b:1e9,B:1e9}[m[2]]||1;
  return Math.round(v*mul);
}
// scores et puissances : un nombre seul < 1000 est lu en millions (« 7.2 » = 7,2M)
function parseBig(s){ const x=String(s||"").trim().replace(",","."); if(/^\d+(\.\d+)?$/.test(x) && parseFloat(x)<1000) return Math.round(parseFloat(x)*1e6); return parseNum(s); }
function isoWeek(d){
  const x=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));
  const day=x.getUTCDay()||7; x.setUTCDate(x.getUTCDate()+4-day);
  const y=x.getUTCFullYear(); const w=Math.ceil(((x-Date.UTC(y,0,1))/864e5+1)/7);
  return y+"-W"+String(w).padStart(2,"0");
}
function mondayOf(wk){
  const [y,w]=wk.split("-W").map(Number);
  const j4=new Date(Date.UTC(y,0,4)); const dow=j4.getUTCDay()||7;
  const mon=new Date(j4); mon.setUTCDate(j4.getUTCDate()-dow+1+(w-1)*7);
  return mon;
}
function weekShift(wk,n){ const m=mondayOf(wk); m.setUTCDate(m.getUTCDate()+7*n+3); return isoWeek(new Date(m.getUTCFullYear(),m.getUTCMonth(),m.getUTCDate())); }
function weekKey(d){ const x=new Date(d); if(x.getDay()===0) x.setDate(x.getDate()+1); return isoWeek(x); }
function tDate(wk,i){ const m=mondayOf(wk); m.setUTCDate(m.getUTCDate()+i-1); return m; } // 0 = dimanche … 6 = samedi
function dayDate(wk,i){ const m=mondayOf(wk); m.setUTCDate(m.getUTCDate()+i); return m; }   // 0 = lundi
const ddmm = d => String(d.getUTCDate()).padStart(2,"0")+"/"+String(d.getUTCMonth()+1).padStart(2,"0");
const dayLbl = (d,lang) => dayName(d,lang)+" "+ddmm(d);
function weekLabel(wk,lang){ const a=tDate(wk,0), b=tDate(wk,6); return t("week_label",{a:dayName(a,lang,"short")+" "+ddmm(a), b:dayName(b,lang,"short")+" "+ddmm(b)},lang); }
const THIS_WEEK = weekKey(new Date());
function todayIdx(wk){ if(wk!==THIS_WEEK) return -1; return new Date().getDay(); }
function dsDate(iso,lang){ if(!iso) return ""; const [y,m,d]=iso.split("-"); return dayLbl(new Date(Date.UTC(+y,+m-1,+d)),lang); }

/* ================= état ================= */
const S = {
  ready:false, err:null, stale:false,
  settings:{...DEFAULT_SETTINGS}, members:{}, weeks:{}, ds:{},
  isAdmin:false, isOwner:false, canSelf:false, groups:{}, notes:{}, logoV:0,
  // espace affiché : "public" (alliance, lecture) ou "r45" (saisie, réservé aux R4/R5) ; on n'édite que dans l'espace R4/R5
  // « voir comme » : le propriétaire agit à la place du membre, avec ses droits (espace R4+ si son compte est R4/R5)
  space:"public", get edit(){ return this.isAdmin && this.space==="r45"; },
  me:null, accounts:{users:[],invites:{}}, csrf:"", auth:null,
  ui:{ tab:"accueil", r45:"trains", week:THIS_WEEK, dsId:null, bulkDay:"d1", msgLang:null }
};
try{ const lw=localStorage.getItem("lw_ui"); if(lw){ const o=JSON.parse(lw); if(o.msgLang&&LANG_CODES.includes(o.msgLang)) S.ui.msgLang=o.msgLang; if(o.fold&&typeof o.fold==="object") S.ui.fold=o.fold; } }catch(e){}
// Identité : le pseudo rattaché au compte connecté
const meId = () => { const id=(S.me&&S.me.member_id)||""; return S.members[id]?id:""; };
function saveLocal(){ try{ localStorage.setItem("lw_ui",JSON.stringify({msgLang:S.ui.msgLang||"",fold:S.ui.fold||{}})); localStorage.setItem("lw_lang",LANG); }catch(e){} }
const msgLang = () => S.ui.msgLang || LANG;
// Blocs pliables (<details data-fold="clé">) : ouverts par défaut, état retenu sur l'appareil
const foldOpen = k => (S.ui.fold||{})[k]===false ? "" : "open";
document.addEventListener("toggle",e=>{ const d=e.target; if(!d.dataset||!d.dataset.fold) return;
  const F=S.ui.fold||(S.ui.fold={}); const k=d.dataset.fold; if((F[k]!==false)===d.open) return; F[k]=d.open; saveLocal(); },true);

/* ================= API ================= */
class ApiErr extends Error{ constructor(key,status,data){ super(key); this.key=key; this.status=status; this.data=data||{}; } }
async function http(route, body){
  const opt={method:body?"POST":"GET",credentials:"same-origin",headers:{"Accept":"application/json"}};
  if(body){ opt.headers["Content-Type"]="application/json"; opt.headers["X-CSRF-Token"]=S.csrf; opt.body=JSON.stringify(body); }
  let r, j;
  try{ r=await fetch("api/?r="+route, opt); }catch(e){ throw new ApiErr("err_network",0); }
  try{ j=await r.json(); }catch(e){ j={error:"w_err"}; }
  if(j && j.csrf) S.csrf=j.csrf;
  if(!r.ok) throw new ApiErr(j.error||"w_err", r.status, j);
  return j;
}
function errText(e){ const k=(e&&e.key)||"w_err"; if(k==="err_don_week"&&e.data&&e.data.week) return t(k,{w:rangeLbl(e.data.week)}); const s=t(k,e.data||{}); return s===k?t("w_err"):s; }
// Charge tout l'état de l'alliance
async function load(){
  const j=await http("state");
  S.settings={...DEFAULT_SETTINGS,...j.settings}; S.members=j.members||{}; S.weeks=j.weeks||{}; S.ds=j.ds||{};
  S.me=j.me; S.photos=j.photos||[]; S.photoCmp=j.photoCmp||{cur:[],prev:[]}; S.myPhotos=j.myPhotos||[]; S.accounts=j.accounts||{users:[],invites:{}}; S.groups=j.groups||{}; S.notes=j.notes||{};
  S.imp=j.impersonating||null; S.tz=j.tz||""; S.prefs=j.prefs||{tz:"",mode:"st"};      // « voir comme » (propriétaire, lecture seule)
  S.excluded=!!j.excluded;          // ancien membre (EX) : message seulement
  S.version=j.version||"";
  // version du cache de l'application (service worker « lwhq-<build> ») ; aucun en développement
  if(S.cacheV==null && self.caches) caches.keys().then(k=>{ const v=k.filter(x=>x.startsWith("lwhq-")).map(x=>x.slice(5)).map(x=>x==="__"+"BUILD__"?"dev":x); S.cacheV=v.length?v.join(", "):"—"; if(S.ui.menu) renderChrome(); }).catch(()=>{ S.cacheV="—"; });
  S.logoV=(j.settings&&j.settings.logo&&j.settings.logo.v)||0;
  clampWeek();
  S.isOwner=S.me.role==="owner"; S.isAdmin=S.isOwner||S.me.role==="officer"; S.canSelf=!!meId();
  S.ready=true; S.err=null;
}
// Écriture : une opération à la fois, puis rechargement de l'état. Renvoie la réponse ou null en cas d'erreur.
let chain=Promise.resolve();
function api(op, payload={}, quiet=false){
  const run=async()=>{
    try{ const r=await http("op",{op,...payload}); await load(); render(); return r; }
    catch(e){
      if(e.status===401){ S.auth={mode:"login"}; render(); }
      if(!quiet) toast(errText(e));
      try{ await load(); render(); }catch(_){}
      return null;
    }
  };
  chain=chain.then(run,run);
  return chain;
}

/* ================= UI helpers ================= */
// kind "ok" = confirmation (vert « validé » de la charte) ; un message qui contient ✔ l'est aussi
function toast(msg,kind){ document.querySelectorAll(".toast").forEach(x=>x.remove()); const el=document.createElement("div"); el.className="toast"+((kind==="ok"||/✔/.test(String(msg)))?" ok":""); el.setAttribute("role",kind==="ok"?"status":"alert"); el.textContent=msg; document.body.appendChild(el); setTimeout(()=>el.remove(),Math.max(2600,String(msg).length*70)); }
function confirmBox(msg){
  return new Promise(res=>{
    const bg=document.createElement("div"); bg.className="modal-bg";
    bg.innerHTML=`<div class="modal"><p style="margin-top:0">${esc(msg)}</p><div class="row" style="justify-content:flex-end"><button class="btn" data-x="0">${t("cancel")}</button><button class="btn pri" data-x="1">${t("confirm")}</button></div></div>`;
    bg.addEventListener("click",e=>{ const b=e.target.closest("[data-x]"); if(b||e.target===bg){ bg.remove(); res(b?b.dataset.x==="1":false); } });
    document.body.appendChild(bg);
  });
}
async function copyText(txt){
  try{ await navigator.clipboard.writeText(txt); toast(t("copied"),"ok"); }
  catch(e){ toast(t("copy_blocked")); }
}
const dis = () => S.edit ? "" : "disabled";
const isAct = m => !!m && m.active!==false && m.rank!=="EX";   // un EX n'est jamais actif
const membersList = (activeOnly) => Object.entries(S.members).map(([id,m])=>({id,...m})).filter(m=>!activeOnly||isAct(m)).sort((a,b)=>(a.name||"").localeCompare(b.name||"",undefined,{sensitivity:"base"}));
const mname = (id,lang) => (S.members[id]&&S.members[id].name) || (id?t("deleted",{},lang):"");
// banned : exclus (grisés) ; taken : Map id→suffixe, grisés (déjà pris dans l'autre rôle) ; noted : Map id→suffixe, choix possible avec ⚠
function memberOptions(sel, allowEmpty=true, banned=null, taken=null, noted=null){
  let h = allowEmpty?`<option value="">—</option>`:"";
  for(const m of membersList(true)){ const b=banned&&banned.has(m.id), tk=!b&&taken&&taken.get(m.id), nt=!b&&!tk&&noted&&noted.get(m.id);
    h+=`<option value="${esc(m.id)}" ${m.id===sel?"selected":""} ${(b||tk)&&m.id!==sel?"disabled":""}>${b?"⛔ ":nt?"⚠ ":""}${esc(m.name)}${b?t("banned_opt"):tk||nt||""}</option>`; }
  if(sel && !isAct(S.members[sel])) h+=`<option value="${esc(sel)}" selected>${esc(mname(sel))}</option>`;
  return h;
}
function langSelect(id, cur){ return `<select id="${id}" data-act="${id}">${LANGS.map(([c,n])=>`<option value="${c}" ${c===cur?"selected":""}>${n}</option>`).join("")}</select>`; }
const allianceName = () => (S.settings.name && S.settings.name!=="Mon alliance") ? S.settings.name : t("default_name");

/* ================= calculs ================= */
// % arrondi à l'entier inférieur, tolérant aux erreurs d'arrondi flottant (identique à Rules.php)
const pctFloor = x => Math.floor(x+1e-9);
const vsDay = (wk,mid,i) => Number(((S.weeks[wk]||{}).vs||{})[mid]?.[DK[i]])||0;
// score saisi (0 compris) ou case vide ?
const vsHas = (wk,mid,i) => { const v=((S.weeks[wk]||{}).vs||{})[mid]?.[DK[i]]; return v!==undefined && v!==null && v!==""; };
function vsTotals(wk){
  const vs=(S.weeks[wk]&&S.weeks[wk].vs)||{}; const out={};
  for(const [mid,row] of Object.entries(vs)){ if(!row) continue; let s=0; for(let i=0;i<VS_DAYS;i++) s+=Number(row[DK[i]])||0; out[mid]=s; }
  return out;
}
// % VS : moyenne des 5 jours, chaque jour plafonné à 100 % de l'objectif journalier
function vsPct(wk,mid){
  const R=rules(wk); if(!R.min) return 0;
  let s=0; for(let i=0;i<VS_DAYS;i++) s+=vsRatio(vsDay(wk,mid,i),R);
  return pctFloor(s/VS_DAYS*100);
}
function ranking(wk){
  const tot=vsTotals(wk);
  return Object.entries(tot).filter(([id,v])=>v>0 && S.members[id]).sort((a,b)=>b[1]-a[1]).map(([id,v],i)=>({id,total:v,rank:i+1}));
}
function donTotals(wk){ const d=(S.weeks[wk]&&S.weeks[wk].don)||{}; const o={}; for(const [k,v] of Object.entries(d)) if(v) o[k]=Number(v)||0; return o; }
// Sous le % requis en VS OU en dons pendant la semaine S-1 => interdit de conducteur/VIP en S.
// ===== Règle « sous les objectifs » : score global avec compensation =====
// Chaque critère actif donne un % d'atteinte plafonné à 100. Score = somme. Requis = somme des % visés.
// Sous l'objectif si score < requis OU si un critère passe sous son plancher.
// Un critère n'est actif que si des données sont saisies pour la semaine (et si son objectif est défini).
// jour VS i exclu du calcul des objectifs de la semaine wk (ex. jour de test avant de passer en économie)
const dayExcl = (wk,i) => ((S.weeks[wk]||{}).vsExcl||[]).includes(DK[i]);
// classement des dons exclu des objectifs de la semaine wk
const donExcl = wk => ((S.weeks[wk]||{}).vsExcl||[]).includes("don");
// Modes VS de l'alliance (Règles) : [{id, name, max}] ; sans liste, l'ancienne limite unique (vsMax) donne le mode « eco »
function vsModesList(){ const st=S.settings; if(Array.isArray(st.vsModes)) return st.vsModes.filter(m=>m&&m.id);
  return Number(st.vsMax)>0 ? [{id:"eco",name:"",max:Number(st.vsMax)}] : []; }
const vsModeName = m => (m&&m.name) || t("wk_mode_eco");
// règles des objectifs ; le mode VS est celui choisi pour la semaine wk (normal, ou un mode des Règles = une limite haute)
function rules(wk=S.ui.week){ const st=S.settings, W=S.weeks[wk]||{}; const n=(v,d)=>{ const x=Number(v); return isFinite(x)&&v!==""&&v!=null?x:d; };
  return {min:n(st.vsMin,0), dT:n(st.donMin,0), vsReq:n(st.vsReq,90), donReq:n(st.donReq,90), vsFloor:n(st.vsFloor,70), donFloor:n(st.donFloor,50), ...(()=>{ const m=vsModesList().find(x=>x.id===W.vsMode); return {eco:!!m, mode:m||null, max:Number(W.vsMax)>0?Number(W.vsMax):m?Number(m.max)||0:0}; })()}; }
// Mode économie (même règle que Rules::vsDayRatio) : au-delà de la limite haute, le dépassement est retiré
// de l'atteinte du jour, en part de la limite basse (basse 10M, haute 20M, 22M → 80 %).
// « Limite haute : 20M » mis en évidence (souligné, bordeaux) quand le mode économie est actif
const vsMaxLine = R => `<span class="vsmax">${t("vs_max_line",{max:fmt(R.max)})}</span>`;
const ecoOn = R => !!(R.eco && R.min>0 && R.max>=R.min);
function vsRatio(v,R){ if(!R.min) return 0; if(ecoOn(R)&&v>R.max) return Math.max(0,1-(v-R.max)/R.min); return Math.min(v,R.min)/R.min; }
// % affiché d'un jour (au-dessus de 100 % en mode normal ; pénalisé au-delà de la limite haute en économie)
function vsDayP(v,R=rules()){ return ecoOn(R)&&v>R.max ? pctFloor(vsRatio(v,R)*100) : pct0(v,R.min); }
// état d'un jour : "ok", "low" (sous la limite basse) ou "over" (au-dessus de la limite haute)
function vsState(v,R=rules()){ return R.min&&v<R.min ? "low" : ecoOn(R)&&v>R.max ? "over" : "ok"; }
const vsChip = (st,txt) => st==="ok" ? `<span class="chip ok" aria-label="${esc(t("st_done"))}">${txt}</span>` : `<span class="chip bad" aria-label="${esc(t(st==="over"?"st_over":"st_below"))}">${txt}</span>`;
function assess(wk, partial){
  const R=rules(wk), act=membersList(true), don=((S.weeks[wk]||{}).don)||{};
  const entered=[]; for(let i=0;i<VS_DAYS;i++) if(act.some(m=>vsHas(wk,m.id,i))) entered.push(i);
  // jours exclus des objectifs de la semaine (Résultats) : ignorés, comme Rules::assess
  const days = (partial ? entered : (entered.length? Array.from({length:VS_DAYS},(_,i)=>i) : [])).filter(i=>!dayExcl(wk,i));
  const vsOn=!!(days.length && R.min), donOn=!!(R.dT && Object.values(don).some(v=>Number(v)>0)) && !donExcl(wk);
  const req=(vsOn?R.vsReq:0)+(donOn?R.donReq:0);
  const out={R,days,vsOn,donOn,req,active:vsOn||donOn,rows:[],set:new Set(),banned:null,info:{}};
  if(out.active) for(const m of act){
    let vp=null, dp=null, score=0, noVs=false; const floor=[];
    // % VS = moyenne des SEULES cases remplies (un 0 saisi compte, une case vide non) — même règle que Rules::assess
    if(vsOn){ const mine=days.filter(i=>vsHas(wk,m.id,i));
      if(!mine.length){ if(partial){ out.info[m.id]={vp:null,dp:null,score:0,below:false,floor:[],noData:true}; continue; } noVs=true; vp=0; floor.push("vs"); }
      else { let sc=0; for(const i of mine) sc+=vsRatio(vsDay(wk,m.id,i),R); vp=pctFloor(sc/mine.length*100); score+=Math.min(vp,100); if(vp<R.vsFloor) floor.push("vs"); } }
    if(donOn){ dp=pctFloor((Number(don[m.id])||0)/R.dT*100); score+=Math.min(dp,100); if(dp<R.donFloor) floor.push("don"); }
    const below = score<req || floor.length>0;
    out.info[m.id]={vp,dp,score,below,floor,noVs};
    if(below){
      const why=[]; if(vsOn) why.push(noVs?t("no_vs_result"):`VS ${vp} %`+(floor.includes("vs")?" ⚠":"")); if(donOn) why.push(`${t("lbl_don")} ${dp} %`+(floor.includes("don")?" ⚠":""));
      out.rows.push({id:m.id,vp,dp,score,floor,why,whyTxt:why.join(" · ")+` — ${score}/${req}`});
      out.set.add(m.id);
    }
  }
  out.rows.sort((x,y)=>x.score-y.score); out.banned=out.set;
  return out;
}
function ruleText(L){ const R=rules(); const p=[];
  if(R.min) p.push(t("rule_vs",{req:R.vsReq,min:fmt(R.min)},L)); if(R.dT) p.push(t("rule_don",{req:R.donReq,dt:fmt(R.dT)},L));
  return t("rule_line",{parts:p.join(" + "),total:(R.min?R.vsReq:0)+(R.dT?R.donReq:0),fv:R.vsFloor,fd:R.donFloor},L)+ruleEco(L); }
const ruleEco = L => { const R=rules(); return ecoOn(R) ? " "+t("rule_eco",{max:fmt(R.max),min:fmt(R.min)},L) : ""; };
// version courte (sous « Mes objectifs de la semaine ») : sans la compensation ni les planchers
function ruleTextShort(L){ const R=rules(); const p=[];
  if(R.min) p.push(t("rule_vs",{req:R.vsReq,min:fmt(R.min)},L)); if(R.dT) p.push(t("rule_don",{req:R.donReq,dt:fmt(R.dT)},L));
  return t("rule_line_short",{parts:p.join(" + "),total:(R.min?R.vsReq:0)+(R.dT?R.donReq:0)},L)+ruleEco(L); }
// exclus de conducteur/VIP pour la semaine wk = évaluation complète de la semaine wk-1
function eligibility(wk){ return assess(weekShift(wk,-1), false); }
function underBox(r){ return `<div class="ubox ${r.id===meId()?"isme":""}"><div class="uname">${esc(mname(r.id))}</div><div class="uwhy">${esc(r.whyTxt)}</div></div>`; }
function conductorCount(mid, upto, n=8){
  let c=0,v=0; let wk=upto;
  for(let i=0;i<n;i++){ wk=weekShift(wk,-1); const tr=S.weeks[wk]&&S.weeks[wk].train; if(tr) for(const d of TK){ if(tr[d]&&tr[d].conductor===mid)c++; if(tr[d]&&tr[d].vip===mid)v++; } }
  return {c,v};
}

/* ================= rendu ================= */
// Espace alliance : Accueil (ce qui me concerne), Alliance (vue générale), Desert Storm, Résultats
const TABS=[["accueil","nav_home","home"],["vs","nav_vs","vs"],["train","nav_train","train"],["desert-storm","nav_ds","ds"]];
// Espace R4/R5 : toute la saisie et la gestion
const R45=[["trains","r45_trains"],["resultats","r45_results"],["membres","r45_members"],["photos","r45_photos"],["annonces","r45_ann"],["ds","r45_ds"],["regles","r45_rules"],["identite","r45_identity"],["journal","r45_audit"]];
// rubriques réservées au propriétaire (admin), affichées en fin de menu sous forme d'icônes
const R45_OWNER={identite:"drop",journal:"book"};
// icônes des rubriques R4+ (rangée d'onglets sur grand écran : icône seule + infobulle)
const R45_ICO={trains:"train",resultats:"vs",membres:"users",photos:"camera",annonces:"megaphone",ds:"ds",regles:"rules",guide:"guide"};
const r45Allowed = k => !R45_OWNER[k] || S.isOwner;
const R45_WEEK=["trains","resultats","annonces","ds"];   // rubriques qui suivent la semaine affichée
// Identité : couleur d'accent et logo choisis par les R4/R5
// Logos de la charte (design/logo) : galons seuls sous 48 px, emblème complet au-delà
const LOGO_SVG = `<svg class="logo" viewBox="0 0 200 224" aria-hidden="true"><path d="M100 8 L186 38 V114 C186 164 150 198 100 216 C50 198 14 164 14 114 V38 Z" fill="#1B2129" stroke="#F2A33A" stroke-width="12" stroke-linejoin="round"/><path d="M58 92 L100 70 L142 92" fill="none" stroke="#F2A33A" stroke-width="18"/><path d="M58 132 L100 110 L142 132" fill="none" stroke="#F2A33A" stroke-width="18"/><path d="M58 172 L100 150 L142 172" fill="none" stroke="#F2A33A" stroke-width="18"/></svg>`;
const EMBLEM_SVG = `<svg viewBox="0 0 200 224" role="img" aria-label="MRC3"><path d="M100 8 L186 38 V114 C186 164 150 198 100 216 C50 198 14 164 14 114 V38 Z" fill="#1B2129" stroke="#F2A33A" stroke-width="7" stroke-linejoin="round"/><path d="M100 24 L172 49 V112 C172 154 142 183 100 199 C58 183 28 154 28 112 V49 Z" fill="none" stroke="#2A323D" stroke-width="2"/><text x="100" y="92" text-anchor="middle" font-family="'Saira Condensed','Arial Narrow',sans-serif" font-weight="700" font-size="50" fill="#E8ECF1" letter-spacing="1">MRC<tspan fill="#F2A33A">3</tspan></text><path d="M62 128 L100 109 L138 128" fill="none" stroke="#F2A33A" stroke-width="11"/><path d="M62 152 L100 133 L138 152" fill="none" stroke="#F2A33A" stroke-width="11"/><path d="M62 176 L100 157 L138 176" fill="none" stroke="#F2A33A" stroke-width="11"/></svg>`;
// Icônes trait 2 px, currentColor (charte : pas d'emoji)
const ICO = {
  gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8"/><path d="M18 14a6.5 6.5 0 0 1 3.5 6"/>',
  camera:'<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>',
  megaphone:'<path d="M3 10v4a1 1 0 0 0 1 1h3l9 5V4L7 9H4a1 1 0 0 0-1 1z"/><path d="M19.5 9a4 4 0 0 1 0 6"/>',
  rules:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  guide:'<path d="M3 5.5A1.5 1.5 0 0 1 4.5 4H10a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4.5A1.5 1.5 0 0 1 3 16.5z"/><path d="M21 5.5A1.5 1.5 0 0 0 19.5 4H14a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
  info:'<circle cx="12" cy="12" r="10"/><path d="M12 16v-5"/><path d="M12 8h.01"/>',
  edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  archive:`<rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>`,
  home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  vs:'<path d="M5 20V10M12 20V4M19 20v-7"/>',
  train:'<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M8 21l2-4M16 21l-2-4"/>',
  ds:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff:'<path d="M2 12s3.5-7 10-7c2 0 3.7.7 5.1 1.6M22 12s-3.5 7-10 7c-2 0-3.7-.7-5.1-1.6"/><path d="M9.9 14.1a3 3 0 0 1 4.2-4.2M3 21L21 3"/>',
  bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  burger:'<path d="M4 6h16M4 12h16M4 18h16"/>', close:'<path d="M6 6l12 12M18 6L6 18"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  back:'<path d="M15 6l-6 6 6 6"/>', next:'<path d="M9 6l6 6-6 6"/>',
  drop:'<path d="M12 3.5c3.2 4 6 7.3 6 10.5a6 6 0 0 1-12 0c0-3.2 2.8-6.5 6-10.5z"/>',
  book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7M8 11h7"/>',
  calendar:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  check:'<path d="M5 12l5 5 9-10"/>', lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', unlock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>', alert:'<path d="M12 6v8M12 18v.5"/>', clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  seat:'<path d="M7 4v9h10M7 13l-1 7M17 13v7M7 9h8"/>', install:'<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>', logout:'<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>'
};
const ico = (k, cls="ic", w=2) => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]||""}</svg>`;
function shade(hex, k){ const n=parseInt(hex.slice(1),16); const c=[n>>16,(n>>8)&255,n&255].map(v=>Math.round(k>0?v+(255-v)*k:v*(1+k))); return "#"+c.map(v=>v.toString(16).padStart(2,"0")).join(""); }
function applyBrand(){
  const root=document.documentElement.style, col=S.settings.color;
  if(/^#[0-9a-f]{6}$/i.test(col||"")){ root.setProperty("--mrc-accent",col); root.setProperty("--mrc-accent-hover",shade(col,.3)); }
  else { root.removeProperty("--mrc-accent"); root.removeProperty("--mrc-accent-hover"); }
  const box=document.getElementById("brandLogo"); if(!box) return;
  const want = S.logoV ? `<img class="logo" src="api/?r=logo&v=${S.logoV}" alt="">` : LOGO_SVG;
  if(box.dataset.v!==String(S.logoV)){ box.innerHTML=want; box.dataset.v=String(S.logoV); }
}
/* Champ mot de passe avec bouton « afficher » : le texte réapparaît masqué après PW_PEEK_MS ou à l'envoi */
const PW_PEEK_MS = 10000;
function pwInput(id, attrs){
  return `<div class="pwbox"><input id="${id}" type="password" ${attrs}><button type="button" class="pweye" data-act="pwPeek" data-for="${id}" aria-controls="${id}" aria-pressed="false" aria-label="${esc(t("pw_show"))}" title="${esc(t("pw_show"))}">${ico("eye")}</button></div>`;
}
function pwMask(inp, show){
  const b=inp.parentElement.querySelector(".pweye"); clearTimeout(inp._peek);
  inp.type = show ? "text" : "password";
  if(b){ b.setAttribute("aria-pressed",String(show)); const l=t(show?"pw_hide":"pw_show"); b.setAttribute("aria-label",l); b.title=l; b.innerHTML=ico(show?"eyeoff":"eye"); }
  if(show) inp._peek=setTimeout(()=>pwMask(inp,false),PW_PEEK_MS);
}
document.addEventListener("submit",e=>{ e.target.querySelectorAll?.(".pwbox input").forEach(i=>pwMask(i,false)); },true);
/* ---------- connexion / invitation ---------- */
// Sans connexion : uniquement le logo et le formulaire (la langue sert à lire l'écran)
function authLogo(){ return `<div class="authlogo">${S.logoV?`<img src="api/?r=logo&v=${S.logoV}" alt="">`:EMBLEM_SVG}</div>`; }
function authLang(){ return `<div class="authlang"><label for="langSelAuth">${t("lang_label")}</label>${langSelect("langSelAuth",LANG)}</div>`; }
function vAuth(){ return authLogo()+vAuthForm()+authLang(); }
function vAuthForm(){
  const A=S.auth||{mode:"login"};
  const err=A.err?`<div class="err">${esc(A.err)}</div>`:`<div class="err"></div>`;
  if(A.mode==="invite"){
    if(A.loading) return `<div class="auth"><div class="card"><div class="empty">${t("loading")}</div></div></div>`;
    if(A.bad) return `<div class="auth"><div class="card"><h2>✉️ ${t("inv_title")}</h2><p class="small">${t("err_invite")}</p><button class="btn" data-act="toLogin">${t("login_title")}</button></div></div>`;
    const info=A.info||{};
    return `<div class="auth"><form class="card" id="invForm" autocomplete="on"><h2>🔑 ${info.reset?t("inv_title_reset"):t("inv_title")}</h2>
      ${info.member?`<label>${t("inv_member")}</label><div class="chip ok" style="font-size:15px">${esc(info.member)}</div>`:""}
      <label for="invLogin">${t("login_user")}</label><input id="invLogin" name="username" autocomplete="username" value="${esc(info.reset?info.login:(A.login??info.member??""))}" ${info.reset?"readonly":""} maxlength="40" required>
      ${info.reset?"":`<div class="small muted">${t("inv_login_help")}</div>`}
      <label for="invPass">${t("login_pass")}</label>${pwInput("invPass",'name="new-password" autocomplete="new-password" minlength="8" required')}
      <label for="invPass2">${t("inv_pass2")}</label>${pwInput("invPass2",'autocomplete="new-password" minlength="8" required')}
      <div class="small muted" style="margin-top:6px">${t("inv_help")}</div>
      ${err}<button class="btn pri" type="submit">${t("inv_btn")}</button></form></div>`;
  }
  return `<div class="auth"><form class="card" id="loginForm" autocomplete="on"><h2>${t("login_title")}</h2>
    <label for="lgUser">${t("login_user")}</label><input id="lgUser" name="username" autocomplete="username" value="${esc(A.login||"")}" required>
    <label for="lgPass">${t("login_pass")}</label>${pwInput("lgPass",'name="password" autocomplete="current-password" required')}
    ${err}<button class="btn pri" type="submit">${t("login_btn")}</button>
    <p class="small muted" style="margin-bottom:0">${t("login_help")}</p></form></div>`;
}
function tzOptions(){
  let list=[]; try{ list=Intl.supportedValuesOf("timeZone"); }catch(e){ list=["Europe/Paris","Europe/London","America/New_York","America/Montreal","America/Sao_Paulo","Asia/Jakarta","Asia/Dubai","Africa/Casablanca"]; }
  const cur=(S.prefs&&S.prefs.tz)||"";
  return `<option value="" ${cur?"":"selected"}>${esc(t("tz_auto",{tz:browserTz()}))}</option>`+list.map(z=>`<option value="${esc(z)}" ${z===cur?"selected":""}>${esc(z.replace(/_/g," "))}</option>`).join("");
}
async function savePrefs(p){ S.prefs={...(S.prefs||{tz:"",mode:"st"}),...p}; render(); await api("me.prefs",{tz:S.prefs.tz||"",mode:S.prefs.mode||"st"},true); }
function clockNow(){ try{ return new Intl.DateTimeFormat(locOf(),{timeZone:dispTz(),hour:"2-digit",minute:"2-digit"}).format(new Date()); }catch(e){ return ""; } }
setInterval(()=>{ const c=document.getElementById("tzClock"); if(c) c.textContent=clockNow(); },20000);
// Infos perso (menu du compte et burger grand écran) : pseudo, rôle, puis fuseau horaire et langue ensemble
function mePart(who,role,sfx){
  return `<div class="who"><b>${esc(who)}</b><span class="muted small">${esc(role)}</span></div>
    <div class="tzpick"><label for="tzSel${sfx}">${t("tz_my")}</label><select id="tzSel${sfx}" data-act="tzSel">${tzOptions()}</select>
      <label for="langSelM${sfx}" style="margin-top:8px">${t("lang_label")}</label>${langSelect("langSelM"+sfx,LANG)}</div>
    ${PWA.evt?`<button role="menuitem" data-act="pwaInstall">${ico("install")} ${t("pwa_install")}</button>`:""}`;
}
const meEnd = () => `<button role="menuitem" class="danger" data-act="logout">${ico("logout")} ${t("logout")}</button>
  <div class="appver">${esc(t("app_version"))} ${esc(S.version||"—")}<br>${esc(t("app_cache"))} ${esc(S.cacheV??"…")}</div>`;
function renderChrome(){
  document.documentElement.lang=LANG; document.documentElement.dir = LANG==="ar"?"rtl":"ltr";
  const logged=!!(S.me&&!S.auth&&S.ready);
  const r45=logged && S.space==="r45";
  document.querySelector("header").classList.toggle("anon", !logged);
  document.querySelector("header").classList.toggle("r45mode", r45);
  document.body.classList.toggle("r45", r45);
  document.body.classList.toggle("has-tabbar", logged && !S.excluded);
  document.body.classList.toggle("imp", logged && !!S.imp);
  document.getElementById("impBar").innerHTML = logged && S.imp
    ? `<div class="impbar" role="status"><span>${t("imp_banner",{name:`<b>${esc(S.imp.name)}</b>`})}</span><button class="btn sm pri" data-act="impStop">${t("imp_stop")}</button></div>` : "";
  document.title = logged ? allianceName()+" — Last War" : "QG Alliance";
  // marque : le tag (MRC3), sinon le nom
  document.getElementById("allianceName").textContent = S.settings.tag || allianceName();
  document.getElementById("subtitle").textContent = S.settings.subtitle || t("subtitle");
  applyBrand();
  const rb=document.getElementById("roleBadge");
  rb.textContent = !logged?"":S.isOwner?t("role_owner"):S.isAdmin?t("role_officer"):t("role_member");
  // langue : bouton 44×56 avec le code, <select> natif invisible par-dessus
  const lc=document.getElementById("langCode"); if(lc) lc.textContent=LANG.toUpperCase();
  const ls=document.getElementById("langSel"); if(ls){ ls.value=LANG; ls.setAttribute("aria-label",t("lang_label")); }
  // accès à l'espace R4+ (R4/R5 et propriétaire)
  document.getElementById("r45Box").innerHTML = !logged||!S.isAdmin ? ""
    : r45 ? `<a class="iconbtn" href="#${S.ui.tab}" aria-label="${esc(t("r45_back"))}">${ico("back")}</a>`
    : `<a class="iconbtn r45" href="#r45-${S.ui.r45}" aria-label="${esc(t("r45_title"))}">${ico("shield")}<span>R4+</span></a>`;
  document.getElementById("installBox").innerHTML="";
  const tb=document.getElementById("tzBox");
  if(tb) tb.innerHTML = !logged ? "" : `<button class="iconbtn tzbtn" data-act="tzToggle" aria-label="${esc(t("tz_toggle"))}" title="${esc(t("tz_toggle"))}"><span class="tzmode">${isST()?"ST":t("tz_local")}</span><b id="tzClock">${clockNow()}</b></button>`;
  // compte : bouton + menu (pseudo, rôle, installation, déconnexion)
  const mc=document.getElementById("meChip");
  if(mc){ const me=meId(), who=me?mname(me):(S.me&&S.me.login)||"";
    mc.innerHTML = !logged ? "" : `<button class="iconbtn" data-act="menu" aria-haspopup="true" aria-expanded="${S.ui.menu?"true":"false"}" aria-label="${esc(who)}">${ico("user")}</button>`
      + (S.ui.menu ? `<div class="menu" role="menu">${mePart(who,rb.textContent,"")}
        ${S.isAdmin?`<a role="menuitem" href="#${r45?S.ui.tab:"r45-"+S.ui.r45}" data-act="menuClose">${ico(r45?"home":"shield")} ${t(r45?"r45_back":"r45_title")}</a>`:""}
        ${meEnd()}</div>` : ""); }
  // grand écran : un seul burger en haut à droite — 1. Espace R4+  2. Navigation  3. Infos perso
  const bm=document.getElementById("bigMenu");
  if(bm){ const me=meId(), who=me?mname(me):(S.me&&S.me.login)||"";
    bm.innerHTML = !logged || S.excluded ? "" : `<button class="iconbtn" data-act="bigMenu" aria-haspopup="true" aria-expanded="${S.ui.big?"true":"false"}" aria-label="${esc(t("menu_main"))}">${ico(S.ui.big?"close":"burger")}</button>`
      + (S.ui.big ? `<div class="menu bigmenu">
        ${S.isAdmin?`<div class="msec r45sec"><div class="mh">${ico("shield")} ${t("r45_title")}</div>${R45.filter(([k])=>r45Allowed(k)).map(([k,l])=>`<a href="#r45-${k}" data-act="bigClose" ${r45&&S.ui.r45===k?'aria-current="page"':""}>${t(l)}</a>`).join("")}<a href="guide/">${t("r45_guide")}</a></div>`:""}
        <nav class="msec" aria-label="${esc(t("nav_main"))}"><div class="mh">${t("nav_main")}</div>${TABS.map(([k,l,ic])=>`<a href="#${k}" data-act="bigClose" ${!r45&&S.ui.tab===k?'aria-current="page"':""}>${ico(ic)} ${t(l)}</a>`).join("")}</nav>
        <div class="msec">${mePart(who,rb.textContent,"B")}${meEnd()}</div></div>` : ""); }
  // semaine : seulement là où elle sert
  document.getElementById("weekbar").innerHTML = !logged || S.excluded ? ""
    : r45 && !R45_WEEK.includes(S.ui.r45) ? ""
    : weekBar();
  // espace R4+ : rubriques en haut
  document.getElementById("tabs").innerHTML = !r45 ? ""
    : `<span class="r45lbl">${t("r45_title")}</span>`+R45.filter(([k])=>!R45_OWNER[k]).map(([k,l])=>`<a class="tab ${S.ui.r45===k?"on":""}" href="#r45-${k}" ${S.ui.r45===k?'aria-current="page"':""} data-tip="${esc(t(l))}"><span class="tabi">${ico(R45_ICO[k])}</span><span class="tabt">${t(l)}</span></a>`).join("")+`<a class="tab" href="guide/" data-tip="${esc(t("r45_guide"))}"><span class="tabi">${ico("guide")}</span><span class="tabt">${t("r45_guide")}</span></a>`
      +(S.isOwner?R45.filter(([k])=>R45_OWNER[k]).map(([k,l])=>`<a class="tab tabico ${S.ui.r45===k?"on":""}" href="#r45-${k}" ${S.ui.r45===k?'aria-current="page"':""} aria-label="${esc(t(l))}" data-tip="${esc(t(l))}">${ico(R45_OWNER[k])}</a>`).join(""):"");
  // navigation principale : 4 onglets en bas
  document.getElementById("tabbar").innerHTML = !logged || S.excluded ? ""
    : `<div class="tabs">${TABS.map(([k,l,ic])=>`<a href="#${k}" ${!r45&&S.ui.tab===k?'aria-current="page"':""}>${ico(ic)}<span>${t(l)}</span></a>`).join("")}</div>`;
  document.getElementById("tabbar").setAttribute("aria-label",t("nav_main"));
  // téléphone en paysage : la barre du bas devient un menu burger (affiché par le CSS seulement dans ce cas)
  const nb=document.getElementById("navBurger");
  if(nb) nb.innerHTML = !logged || S.excluded ? ""
    : `<button class="iconbtn" data-act="navMenu" aria-haspopup="true" aria-expanded="${S.ui.nav?"true":"false"}" aria-label="${esc(t("nav_main"))}">${ico(S.ui.nav?"close":"burger")}</button>`
      + (S.ui.nav ? `<nav class="menu" aria-label="${esc(t("nav_main"))}">${TABS.map(([k,l,ic])=>`<a href="#${k}" data-act="navClose" ${!r45&&S.ui.tab===k?'aria-current="page"':""}>${ico(ic)} ${t(l)}</a>`).join("")}</nav>` : "");
}
function render(){
  const a=document.activeElement; const fid=a&&a.id; const sel=(a&&a.selectionStart!=null)?[a.selectionStart,a.selectionEnd]:null;
  // saisie en cours dans un champ texte : on garde ce qui est tapé pendant un rechargement
  const typed=(a&&a.tagName==="INPUT"&&a.type!=="checkbox"&&fid)||(a&&a.tagName==="TEXTAREA"&&fid)?a.value:null;
  if(S.space==="r45" && !S.isAdmin) S.space="public";   // réservé aux R4/R5 et au propriétaire (le serveur vérifie aussi)
  renderChrome();
  const app=document.getElementById("app");
  let h="";
  if(S.err) h+=`<div class="banner">${esc(t(S.err))}</div>`;
  if(PWA.update) h+=`<div class="banner info row">🔄 ${t("pwa_update")} <button class="btn sm pri" data-act="pwaReload">${t("pwa_reload")}</button></div>`;
  if(PWA.iosHint() && S.ready && !S.auth && S.space==="public") h+=`<div class="banner info row">📲 ${t("pwa_ios")}<span class="spacer"></span><button class="btn sm" data-act="pwaIosHide">✕</button></div>`;
  if(S.auth){ app.innerHTML=h+vAuth(); restoreFocus(fid,sel,typed); return; }
  if(!S.ready){ app.innerHTML=h+(S.err?"":`<div class="empty">${t("loading_data")}</div>`); return; }
  if(S.excluded){ app.innerHTML=h+`${authLogo()}<section class="card exmsg"><p>${t("ex_blocked")}</p></section>`; restoreFocus(fid,sel,typed); return; }
  if(S.space==="r45"){
    if(!r45Allowed(S.ui.r45)) S.ui.r45="trains";   // Identité et Journal : propriétaire uniquement (le serveur vérifie aussi)
    const c=S.ui.r45;
    h += S.ui.r45==="journal"?vAudit(): c==="identite"?vIdentity(): c==="trains"?vTrains()+vForecast(): c==="resultats"?vResults(): c==="membres"?vMembers(): c==="photos"?vPhotos(): c==="annonces"?vAnnAdmin(): c==="ds"?vDS(): vRules();
  } else {
    const tab=S.ui.tab;
    h += tab==="train"?vAlliance(): tab==="vs"?vVS(): tab==="desert-storm"?vDS(): vHome();
  }
  app.innerHTML=h;
  restoreFocus(fid,sel,typed);
  phGrow(document.getElementById("phText"));
}
function restoreFocus(fid,sel,typed){
  if(fid && fid!=="langSel"){ const el=document.getElementById(fid); if(el){ if(typed!=null && el.value!==typed && !el.readOnly) el.value=typed; el.focus(); if(sel&&el.setSelectionRange) try{el.setSelectionRange(sel[0],sel[1]);}catch(e){} } }
}
function weekNav(key){ return ""; }
function weekStatus(wk){ return wk===THIS_WEEK?"cur":(wk<THIS_WEEK?"past":"next"); }
// Première semaine affichée (réglage R4+) : on ne remonte pas avant
const startWk = () => /^\d{4}-W\d{2}$/.test(S.settings.startWeek||"") ? S.settings.startWeek : "";
const clampWeek = () => { const s0=startWk(); if(s0 && S.ui.week<s0) S.ui.week=s0; };
function weekBar(){
  const wk=S.ui.week, st=weekStatus(wk), rtl=LANG==="ar", atStart=!!startWk() && wk<=startWk();
  const n=Number(wk.split("-W")[1]);
  return `<button class="wbtn" data-act="wk" data-k="week" data-n="-1" aria-label="${esc(t("wb_prev"))}" ${atStart?"disabled":""}>${ico(rtl?"next":"back")}</button>
    <div class="wmid"><div class="wlbl">${esc(rangeLbl(wk))}</div><div class="wsub"><span class="wst ${st}">${t("wb_"+st)}</span> · ${t("wb_week",{n})}</div></div>
    <button class="wbtn" data-act="wk" data-k="week" data-n="1" aria-label="${esc(t("wb_nextbtn"))}">${ico(rtl?"back":"next")}</button>
    ${st!=="cur"?`<button class="btn sm" data-act="wk0" data-k="week">${t("this_week")}</button>`:""}`;
}
function weekNavOld(key){
  const wk=S.ui[key]; const rtl=LANG==="ar";
  return `<div class="row"><button class="btn sm" data-act="wk" data-k="${key}" data-n="-1">${rtl?"▶":"◀"}</button><span class="wk">${weekLabel(wk)}</span><button class="btn sm" data-act="wk" data-k="${key}" data-n="1">${rtl?"◀":"▶"}</button>${wk!==THIS_WEEK?`<button class="btn sm" data-act="wk0" data-k="${key}">${t("this_week")}</button>`:""}</div>`;
}
function noMembersHint(){
  return Object.keys(S.members).length?"":`<div class="banner info">${S.edit?t("no_members_admin"):t("no_members_ro")}</div>`;
}
function msgCard(titleKey, id, text, rows){
  return `<div class="card"><h2>${t(titleKey)}<span class="spacer"></span><span class="small muted" style="font-family:Inter,sans-serif;text-transform:none">${t("msg_lang")}</span>${langSelect("msgLangSel",msgLang())}<button class="btn sm" data-act="copy" data-src="${id}">${t("copy")}</button></h2><textarea id="${id}" rows="${rows}" readonly dir="${msgLang()==="ar"?"rtl":"ltr"}">${esc(text)}</textarea></div>`;
}

/* ---------- SEMAINE (feuille de route) ---------- */
function rangeLbl(wk,L){ const a=tDate(wk,0), b=tDate(wk,6); return dayName(a,L,"short")+" "+ddmm(a)+" – "+dayName(b,L,"short")+" "+ddmm(b); }
const okChip = (ok,txt) => `<span class="chip ${ok?"ok":""}" style="${ok?"":"color:var(--sand2);border-color:var(--sand)"}">${ok?"✔ ":"⏳ "}${txt}</span>`;
// dans l'espace alliance, un R4/R5 ne voit que les annonces qui le visent, comme un membre
function annList(wk){ const a=(S.weeks[wk]&&S.weeks[wk].ann)||{}; return Object.entries(a).filter(([id,x])=>x&&x.text&&(S.edit||x.forMe!==false)).map(([id,x])=>({id,...x})).sort((p,q)=>(q.imp?1:0)-(p.imp?1:0)||(p.day??9)-(q.day??9)||(p.at||0)-(q.at||0)); }
// Destinataires d'une annonce, vus par un R4/R5
function audDesc(x){
  const T=x.targets||[], few=a=>a.length>4?a.slice(0,4).join(", ")+" +"+(a.length-4):a.join(", ");
  if(x.aud==="rank") return T.join(", ");
  if(x.aud==="team") return T.map(v=>{ const [ev,tm]=[v.slice(0,-2),v.slice(-1)]; const e=S.ds[ev]; return t("team",{t:tm})+(e?" · "+dsDate(e.date):""); }).join(", ");
  if(x.aud==="group") return T.map(g=>(S.groups[g]||{}).name||"?").join(", ");
  if(x.aud==="members") return few(T.map(m=>mname(m)||"?"));
  return t("aud_all");
}
// Pourquoi je reçois cette annonce (le serveur n'envoie aux membres que celles qui les visent)
function audChip(x){
  if(!x.aud || x.aud==="all") return "";
  if(S.edit) return `<span class="chip aud">${esc(t("aud_for",{list:audDesc(x)}))}</span>`;
  const tag = x.aud==="members" ? t("aud_personal") : x.aud==="team" ? (x.tag||"").split(", ").map(tm=>t("team",{t:tm})).join(", ") : (x.tag||"");
  return `<span class="chip aud">${esc(tag)}</span>`;
}
function annItem(x,wk){
  return `<div class="ann ${x.imp?"imp":""} ${x.aud&&x.aud!=="all"?"targeted":""}"><div class="row" style="gap:6px">${x.imp?`<span class="chip bad">${ico("alert","",3)}${t("ann_imp")}</span>`:""}<span class="chip">${x.day!=null&&x.day!==""?esc(dayLbl(tDate(wk,Number(x.day)))):t("ann_all_week")}</span>${audChip(x)}<span class="spacer"></span>${S.edit?`<button class="btn sm" data-act="annImp" data-id="${esc(x.id)}" title="${esc(t("ann_imp"))}">❗</button><button class="btn sm danger" data-act="annDel" data-id="${esc(x.id)}" title="${esc(t("delete"))}">✕</button>`:""}</div><div class="anntext">${esc(x.text)}</div></div>`;
}
/* ---------- publication du planning des trains ---------- */
const trainPub = wk => (S.weeks[wk]||{}).trainPub||null;
// un membre ne voit les conducteurs/VIP qu'une fois publiés (le serveur ne les lui envoie pas avant)
const trainVisible = wk => S.edit || !!trainPub(wk);
const hasPlan = wk => { const tr=(S.weeks[wk]||{}).train||{}; return TK.some(k=>tr[k]&&(tr[k].conductor||tr[k].vip)); };
/* ---------- Heure : serveur du jeu (ST, UTC-2 par défaut) ou heure locale du joueur ---------- */
const stOffset = () => { const o=Number(S.settings.serverUtcOffset); return isFinite(o)?Math.round(o):-2; };
const stTz = () => { const n=stOffset(); return n===0?"Etc/UTC":"Etc/GMT"+(n>0?"-":"+")+Math.abs(n); };   // Etc/GMT a le signe inversé
const browserTz = () => { try{ return Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC"; }catch(e){ return "UTC"; } };
const localTz = () => (S.prefs&&S.prefs.tz)||browserTz();
const isST = () => !(S.prefs&&S.prefs.mode==="local");
const dispTz = () => isST()?stTz():localTz();
const stTag = () => isST()?" ST":"";
function fmtDT(ms, opts){ try{ return new Intl.DateTimeFormat(locOf(),{...opts,timeZone:dispTz()}).format(new Date(ms))+stTag(); }catch(e){ return ""; } }
// heure « HH:MM » saisie en heure du serveur, le jour iso → affichée dans l'heure choisie (avec le jour si elle change de date)
function stClock(iso, hhmm){
  const m=/^(\d{1,2}):(\d{2})$/.exec(String(hhmm||"").trim()); if(!m) return hhmm||"";
  if(isST()) return `${m[1].padStart(2,"0")}:${m[2]} ST`;
  const [y,mo,d]=String(iso).split("-").map(Number);
  const utc=Date.UTC(y,mo-1,d,Number(m[1]),Number(m[2]))-stOffset()*3600000;
  const tz=localTz(), day=x=>new Intl.DateTimeFormat("en-CA",{timeZone:tz,year:"numeric",month:"2-digit",day:"2-digit"}).format(x);
  const hm=new Intl.DateTimeFormat(locOf(),{timeZone:tz,hour:"2-digit",minute:"2-digit"}).format(new Date(utc));
  return day(new Date(utc))===iso ? hm : `${new Intl.DateTimeFormat(locOf(),{timeZone:tz,weekday:"short"}).format(new Date(utc))} ${hm}`;
}
function pubWhen(ms){ return fmtDT(ms,{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}); }
function pubBar(wk){
  if(!S.edit) return "";
  const p=trainPub(wk);
  if(p) return `<div class="row pubbar"><span class="chip ok">${ico("check","",3)}${t("pub_on",{d:esc(pubWhen(p.at))})}${p.by?t("pub_by",{u:esc(p.by)}):""}</span>
    <button class="btn" data-act="trainPub" data-w="${wk}" data-on="0">${t("pub_undo")}</button></div>`;
  return `<div class="row pubbar"><span class="chip warn">${ico("clock")}${t("pub_off")}</span>
    <button class="btn pri" data-act="trainPub" data-w="${wk}" data-on="1" ${hasPlan(wk)?"":"disabled"}>${t("pub_btn")}</button></div>`;
}
const pubHidden = () => `<p class="muted small pubhidden">${ico("clock")}<span>${t("pub_hidden")}</span>${S.isAdmin&&!S.edit?` <a href="#r45-trains">${t("r45_manage")} →</a>`:""}</p>`;

/* ---------- ACCUEIL : ce qui me concerne ---------- */
// Mes jours de train (planning publié uniquement)
function myDuty(wk){
  const me=meId(), tr=((S.weeks[wk]||{}).train)||{}, out=[];
  if(!me || !trainVisible(wk) || S.isAdmin&&!trainPub(wk)) return out;   // un R4/R5 ne voit ici que le planning publié, comme les membres
  TK.forEach((k,i)=>{ const d=tr[k]||{}; if(d.conductor===me) out.push({i,role:"cond",note:d.note}); if(d.vip===me) out.push({i,role:"vip",note:d.note}); });
  return out;
}
function dutyLine(wk,x){
  const dt=tDate(wk,x.i), today=wk===THIS_WEEK&&x.i===todayIdx(wk);
  return `<div class="duty ${today?"today":""}"><span class="dico">${ico(x.role==="cond"?"train":"seat")}</span><div>${t(x.role==="cond"?"duty_cond":"duty_vip",{day:`<b>${esc(dayLbl(dt))}</b>`})}${x.note?` <span class="muted">(${esc(x.note)})</span>`:""}${today?` <span class="chip ok">${t("duty_today")}</span>`:""}</div></div>`;
}
// Prochain Desert Storm qui me concerne : celui de la semaine affichée, sinon le prochain à venir
// Vote Desert Storm : clos à ev.closeAt (mercredi 20:00 par défaut), calculé par le serveur
const dsClosed = ev => !!(ev&&ev.closeAt) && Date.now() >= Date.parse(ev.closeAt);
function dsCloseLbl(ev){ return fmtDT(Date.parse(ev.closeAt),{weekday:"short",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}); }
function myDsEvent(wk){
  const iso=d=>d.toISOString().slice(0,10), w0=iso(tDate(wk,0)), w6=iso(tDate(wk,6)), today=new Date().toISOString().slice(0,10);
  const all=dsList().slice().reverse();   // du plus ancien au plus récent
  return all.find(e=>e.date>=w0&&e.date<=w6&&(wk!==THIS_WEEK||e.date>=today)) || all.find(e=>e.date>=w0&&e.date<=w6) || (wk===THIS_WEEK?all.find(e=>e.date>=today):null) || null;
}
// Les dons d'une semaine sont collectés le dimanche suivant (1er jour de la semaine d'après),
// mais ils comptent dans les objectifs de la semaine qui vient de finir : ils restent rangés sous cette semaine.
const donDay = wk => tDate(weekShift(wk,1),0);
const donDayLbl = wk => dayName(donDay(wk),LANG,"short")+" "+ddmm(donDay(wk));
const isoDay = d => d.toISOString().slice(0,10);
// format court des cases d'objectif : 59.2M, 850K
function fmtS(n){ n=Number(n)||0; const u=n>=1e9?[1e9,"G"]:n>=1e6?[1e6,"M"]:n>=1e3?[1e3,"K"]:[1,""]; const v=n/u[0]; return (v>=100||u[1]===""?Math.round(v):Math.round(v*10)/10)+u[1]; }
const ddmmIso = iso => iso ? iso.slice(8,10)+"/"+iso.slice(5,7) : "";
// période de mesure des dons d'une semaine : du lundi au dimanche de collecte (jamais dans le futur)
function donRange(wk){ const a=isoDay(tDate(wk,1)), b=isoDay(donDay(wk)), today=isoDay(new Date(Date.UTC(new Date().getFullYear(),new Date().getMonth(),new Date().getDate()))); return {min:a, max:b<today?b:today, ok:a<=today}; }
function donDateFor(wk){ const r=donRange(wk); const cur=S.ui.donPick; return cur&&cur>=r.min&&cur<=r.max ? cur : r.max; }
// semaine à laquelle compte une mesure de dons : un dimanche (collecte) compte pour la semaine qui vient de finir
const todayIso = () => isoDay(new Date(Date.UTC(new Date().getFullYear(),new Date().getMonth(),new Date().getDate())));
function donWeekOf(iso){ const d=new Date(iso+"T12:00:00"); if(d.getDay()===0) d.setDate(d.getDate()-1); return weekKey(d); }
// 6e case d'objectif : les dons de la semaine (dernière mesure et sa date)
function donBox(wk,mid){
  const R=rules(), v=Number(((S.weeks[wk]||{}).don||{})[mid])||0, at=((S.weeks[wk]||{}).donAt||{})[mid]||"", ok=R.dT&&v>=R.dT;
  return `<div class="vsd don ${v?(ok?"ok":"low"):""}"><div class="muted">${t("lbl_don")}</div><b>${v?fmtS(v):"—"}</b><div class="muted mini">${v&&at?esc(ddmmIso(at)):esc(t("don_pending",{d:ddmm(donDay(wk))}))}</div></div>`;
}
const pct0 = (a,b) => b ? Math.max(0,pctFloor(a/b*100)) : 0;
function vHome(){
  const wk=S.ui.week, me=meId(), nx=weekShift(wk,1), ti=todayIdx(wk);
  const R=rules(wk), min=Number(S.settings.vsMin)||0;
  // en-tête d'écran : jour · semaine, puis « Salut, pseudo »
  const kicker = wk===THIS_WEEK ? `${dayName(new Date(Date.UTC(new Date().getFullYear(),new Date().getMonth(),new Date().getDate())))} · ${t("wb_cur")}` : `${rangeLbl(wk)} · ${t("wb_"+weekStatus(wk))}`;
  let h=noMembersHint()+`<div class="screen-head"><div class="kicker">${esc(kicker)}</div><h1>${esc(t("hello",{name:me?mname(me):(S.me.login||"")}))}</h1></div>`;
  if(!me) h+=`<div class="banner info">${t("home_nolink")}</div>`;

  // 1. Si je suis conducteur ou VIP : on me le dit en premier
  if(me){
    const d1=myDuty(wk), d2=myDuty(nx);
    if(d1.length||d2.length){
      h+=`<section class="card dutycard"><h2>${t("duty_title")}</h2>${d1.map(x=>dutyLine(wk,x)).join("")}`;
      if(d2.length) h+=`<h3>${t("duty_next")} · ${esc(rangeLbl(nx))}</h3>${d2.map(x=>dutyLine(nx,x)).join("")}`;
      h+=`</section>`;
    }
  }
  // 2. Annonces publiées qui me concernent
  const anns=annList(wk);
  if(anns.length) h+=`<section class="card"><h2>${t("ann_week_title")}</h2>${anns.map(x=>annItem(x,wk)).join("")}</section>`;
  if(!me) return h;

  // 3. Mon VS du jour (lun.–ven.) — sinon mon VS de la semaine
  const A=assess(wk,true), inf=A.info[me]||{};
  const vi = wk===THIS_WEEK && ti>=1 && ti<=VS_DAYS ? ti-1 : -1;
  const noRes = !A.active;   // aucun VS ni don saisi cette semaine : on masque les cartes de résultats
  if(!noRes){
    // synthèse de la semaine (VS + dons combinés) et statut : atteint / en bonne voie / non atteint
    const sc=pct0(inf.score,A.req), myDon0=Number(((S.weeks[wk]||{}).don||{})[me])||0;
    const final = wk<THIS_WEEK || (A.days.length===VS_DAYS && (!R.dT || myDon0>0));
    const syn = inf.below ? `<span class="chip bad">${ico("alert","",3)}${t("st_not_reached")}</span>`
      : final ? `<span class="chip ok">${ico("check","",3)}${t("st_done")}</span>`
      : `<span class="chip info">${ico("clock")}${t("st_on_track")}</span>`;
    // chiffre principal : la synthèse de la semaine (VS + dons combinés)
    h+=`<section class="card"><h2>${t("vs_week_me")}<span class="spacer"></span>${syn}</h2>
      <div class="figure-row"><span class="figure ${inf.below?"low":""}">${sc} %</span><span class="of">${t("score_line",{s:inf.score,r:A.req})}</span></div>
      <div class="progress ${inf.below?"":"ok"}"><span style="width:${Math.min(100,sc)}%"></span></div>
      <div class="hint">${esc(ruleTextShort())}</div>`;
  }
  if(!noRes) h+=`<div class="vsdays">${Array.from({length:VS_DAYS},(_,i)=>{ const has=vsHas(wk,me,i), v=vsDay(wk,me,i), ok=has&&vsState(v,R)==="ok";
    return `<div class="vsd ${dayExcl(wk,i)?"excl":has?(ok?"ok":"low"):""} ${i===vi?"today":""}" ${dayExcl(wk,i)?`title="${esc(t("excl_chip"))}"`:""}><div class="muted">${esc(dayName(dayDate(wk,i),LANG,"short"))}</div><b>${has?fmtS(v):"—"}</b></div>`; }).join("")}${R.dT?donBox(wk,me):""}</div>
    <div class="hint">${t("vs_rule_hint")}${R.dT?" · "+t("don_rule_hint",{d:fmt(R.dT)}):""}</div></section>`;

  // 4. Train de la semaine : conducteur et siège VIP du jour (planning publié)
  const tr=((S.weeks[wk]||{}).train)||{}, di = ti>=0 ? ti : 0, d=tr[TK[di]]||{};
  const trHidden = !trainVisible(wk) || (S.isAdmin && !trainPub(wk));
  h+=`<section class="card"><h2>${t("train_week")}</h2>`;
  if(trHidden) h+=pubHidden().replace(/<a [^>]*>.*?<\/a>/,"");
  else h+=`<div class="muted small">${esc(ti>=0?t("train_today"):dayLbl(tDate(wk,di)))}</div>
    <div class="kv ${d.conductor===me?"me":""}"><span class="k">${t("conductor")}</span><span class="v">${d.conductor?esc(mname(d.conductor)):"—"}</span></div>
    <div class="kv ${d.vip===me?"me":""}"><span class="k">${t("vip_seat")}</span><span class="v">${d.vip?esc(mname(d.vip)):"—"}</span></div>`;
  // éligibilité de cette semaine (résultats de la semaine précédente)
  // seulement si la personne est exclue cette semaine (objectifs de la semaine précédente non atteints)
  { const el0=eligibility(wk); if(el0.active && el0.banned.has(me)) h+=`<div class="elig"><div class="eline bad">${ico("alert","",3)}<span>${t("elig_this_no")}</span></div></div>`; }
  // lien vers le planning seulement une fois les conducteurs publiés (l'onglet « Train » reste toujours accessible)
  h+=`${trHidden?"":`<a class="cardlink" href="#train">${t("train_see")} ${ico("next")}</a>`}</section>`;

  // 6. Boîte Desert Storm : la décision (équipe + rôle + horaire), sinon mon vote, sinon un message
  const ev=myDsEvent(wk);
  if(ev && isAct(S.members[me])){
    const su=effSignups(ev)[me], as=(ev.assign||{})[me], closed=dsClosed(ev);
    let body="", cta="";
    if(as&&as.team){
      body=`<div class="kv"><span class="k">${t("ds_decision")}</span><span class="v"><span class="chip ${as.team}">${t("team",{t:as.team})}</span></span></div>
        <div class="kv"><span class="k">${t("ds_role_lbl")}</span><span class="v">${t(as.role==="sub"?"ds_role_sub":"ds_role_main")}</span></div>
        <div class="kv"><span class="k">${t("ds_slot_lbl")}</span><span class="v">${ev["time"+as.team]?esc(stClock(ev.date,ev["time"+as.team])):"—"}</span></div>
        ${as.zone?`<div class="kv"><span class="k">${t("ds_post_lbl")}</span><span class="v">${esc(tb(as.zone))}</span></div>`:""}`;
    } else if(su && su.pref){
      body=`<div class="kv"><span class="k">${t("ds_vote_mine")}</span><span class="v">${su.pref==="X"?t("pref_X"):`${esc(prefLabel(su.pref).length<=1?t("team",{t:su.pref}):prefLabel(su.pref))} · ${t(su.role==="sub"?"ds_role_sub":"ds_role_main")}`}</span></div>
        <div class="row" style="margin-top:8px">${stChip(su.status)}<span class="hint">${closed?t("ds_wait_comp"):t("ds_vote_until",{d:esc(dsCloseLbl(ev))})}</span></div>`;
      if(!closed) cta=`<a class="cardlink" href="#desert-storm">${t("ds_vote_change")} ${ico("next")}</a>`;
    } else if(closed){
      body=`<div class="eline bad">${ico("alert","",3)}<span>${t("ds_vote_none_closed")}</span></div>`;
    } else {
      body=`<div class="eline">${ico("clock")}<span>${t("ds_vote_none_open",{d:esc(dsCloseLbl(ev))})}</span></div>`;
      cta=`<a class="btn pri btn-main incard" href="#desert-storm">${t("ds_vote_cta")} ${ico("next","ic",2.5)}</a>`;
    }
    h+=`<section class="card"><h2>Desert Storm<span class="spacer"></span><span class="chip">${esc(dsDate(ev.date))}</span></h2>${body}${cta}</section>`;
  }
  // 7. Ma dernière photo de l'alliance (rang, puissance, évolution depuis la précédente)
  h+=myPhotoCard()+myPhotoHist();
  // 8. Rampage Boss (un dimanche sur deux), en bas de l'accueil
  h+=rampageCard(wk);
  return h;
}

/* ---------- RAMPAGE BOSS (un dimanche sur deux) ---------- */
// d'après le guide lastwarvault.com : 3 boss (00:00, 06:00, 12:00 heure serveur), 3 attaques chacun, faibles à un type de héros
const RB=[{k:"tank",h:"Kimberly · Stetmann · Mason"},{k:"air",h:"DVA · Morrison · Schuyler"},{k:"missile",h:"Tesla · Fiona · Swift"}];
function isRampageWeek(wk){
  const a=S.settings.rampageAnchor; if(!/^\d{4}-\d{2}-\d{2}$/.test(a||"")) return false;
  const anchorMon=Date.parse(a+"T00:00:00Z")+86400000;          // le dimanche ouvre la semaine qui commence le lundi suivant
  const days=Math.round((mondayOf(wk).getTime()-anchorMon)/86400000);
  return ((days%14)+14)%14===0;
}
// même règle que Rules::parseDamage : undefined = illisible, null = vide
function parseDmg(raw){
  let x=String(raw??"").trim().replace(/[\s\u00A0\u202F']/g,""); if(!x) return null;
  x=x.replace(/(mds?|mrds?)$/i,"B");
  if(/^\d+$/.test(x)) return Number(x);
  if(/^\d{1,3}([.,])\d{3}(\1\d{3})*$/.test(x)) return Number(x.replace(/\D/g,""));
  const m=x.match(/^(\d+(?:[.,]\d+)?)([kmgbt])$/i); if(!m) return undefined;
  return Math.round(parseFloat(m[1].replace(",","."))*{k:1e3,m:1e6,g:1e9,b:1e9,t:1e12}[m[2].toLowerCase()]);
}
// champ de dégâts : contrôle local, message d'erreur sans effacer la saisie, confirmation à l'enregistrement
async function saveDmg(el, op, payload){
  const raw=el.value.trim(), v=parseDmg(raw);
  if(v===undefined){ el.classList.add("bad"); el.setAttribute("aria-invalid","true"); toast(t("err_dmg_input",{v:raw})); return; }
  el.classList.remove("bad"); el.removeAttribute("aria-invalid");
  const keep={id:el.id, raw};
  const r=await api(op,{...payload,value:raw});
  if(r){ toast(v==null?t("rb_cleared"):t("rb_saved_v",{v:fmtDmg(r.value??v)}),"ok"); return; }
  // refus du serveur : la page a été rechargée, on remet ce qui avait été tapé
  const e2=document.getElementById(keep.id); if(e2){ e2.value=keep.raw; e2.classList.add("bad"); e2.setAttribute("aria-invalid","true"); }
}
// unités K / M / G / T (comme fmt et fmtS) ; la saisie accepte toujours aussi « B » pour les milliards
function fmtDmg(n){ n=Number(n)||0; const u=n>=1e12?[1e12,"T"]:n>=1e9?[1e9,"G"]:n>=1e6?[1e6,"M"]:n>=1e3?[1e3,"K"]:[1,""]; const v=n/u[0]; return (u[1]?(Math.round(v*100)/100):Math.round(v))+u[1]; }
const rbTotal = x => Object.values(x||{}).reduce((a,att)=>a+Object.values(att||{}).reduce((p,v)=>p+(Number(v)||0),0),0);
// apparitions 00:00, 06:00, 12:00 et fin 24:00 en heure du serveur, le dimanche de l'événement
function rbTimes(wk){ const iso=isoDay(tDate(wk,0)), nx=isoDay(tDate(wk,1));
  return {times:["00:00","06:00","12:00"].map(h=>stClock(iso,h)).join(", "), end:isST()?"24:00 ST":stClock(nx,"00:00")}; }
function rampageCard(wk){
  const me=meId(); if(!me || !isRampageWeek(wk)) return "";
  const sun=tDate(wk,0); if(isoDay(sun)>isoDay(new Date())) return "";        // pas encore eu lieu
  const all=(S.weeks[wk]||{}).rampage||{}, mine=all[me]||{};
  const total=rbTotal(mine), nAtt=Object.values(mine).filter(x=>rbTotal({x})>0).length;   // nombre de boss renseignés
  const ranking=Object.entries(all).map(([mid,x])=>({mid,t:rbTotal(x)})).filter(r=>r.t>0&&S.members[r.mid]).sort((a,b)=>b.t-a.t);
  const myRank=ranking.findIndex(r=>r.mid===me)+1;
  let h=`<section class="card rampage"><h2>Rampage Boss<span class="spacer"></span><span class="chip">${esc(dayLbl(sun))}</span></h2>
    <p class="hint" style="margin-top:0">${t("rb_intro",rbTimes(wk))}</p>`;
  // un score par boss : le total de dégâts affiché par le jeu pour ce boss
  RB.forEach((b,bi)=>{ const v=(mine[String(bi+1)]||{})["1"];
    h+=`<div class="rbrow"><div class="rbname"><b>${t("rb_"+b.k)}</b><span class="hint">${esc(b.h)}</span></div>
      <input id="rb_${bi+1}_1" class="rbone" data-act="rampage" data-b="${bi+1}" data-a="1" value="${v!=null?fmtDmg(v):""}" placeholder="${t("rb_dmg")}" inputmode="decimal" aria-label="${esc(t("rb_"+b.k)+" — "+t("rb_dmg"))}" ${lockOf(wk,"rb")?"disabled":""}></div>`; });
  const myRk=((S.weeks[wk]||{}).rampageRank||{})[me];
  h+=`<div class="rbrow"><div class="rbname"><b>${t("rb_my_server_rank")}</b><span class="hint">${t("rb_my_server_rank_help")}</span></div>
      <input id="rb_rank" class="rbone" data-act="rampageRank" value="${myRk||""}" placeholder="ex. 152" inputmode="numeric" aria-label="${esc(t("rb_my_server_rank"))}" ${lockOf(wk,"rb")?"disabled":""}></div>`;
  h+=`<div class="figure-row" style="margin-top:12px"><span class="figure">${total?fmtDmg(total):"—"}</span><span class="of">${t("rb_total",{n:nAtt})}${myRank?` · ${t("rb_rank",{r:myRank,n:ranking.length})}`:""}</span></div>`;
  const allyT=Number((S.weeks[wk]||{}).rampageAlliance)||0, RKS=(S.weeks[wk]||{}).rampageRank||{};
  if(allyT) h+=`<div class="kv"><span class="k">${t("rb_ally_total")}</span><span class="v">${fmtDmg(allyT)}</span></div>
    ${total?`<div class="kv"><span class="k">${t("rb_my_share")}</span><span class="v">${(Math.round(total/allyT*1000)/10).toLocaleString(locOf())} %</span></div>`:""}`;
  if(ranking.length) h+=`<details class="rbsub"><summary><span class="sumtitle">${t("rb_ranking")}</span><span class="spacer"></span><span class="muted small">${t("rb_participants",{n:ranking.length})}</span></summary>
    ${ranking.map((r,i)=>`<div class="rankrow ${r.mid===me?"me":""}"><span class="rk">${i+1}</span><span class="nm">${esc(mname(r.mid))}${RKS[r.mid]?` <span class="chip" title="${esc(t("rb_server_rank"))}">#${RKS[r.mid]} ${t("rb_server_short")}</span>`:""}</span><span class="sc">${fmtDmg(r.t)}</span></div>`).join("")}</details>`;
  if(S.isAdmin) h+=`<a class="cardlink" href="#r45-resultats" data-act="goRbWeek" data-w="${wk}">${t("rb_ally_enter")} ${ico("next")}</a>`;
  h+=`<details class="rbsub"><summary><span class="sumtitle">${t("rb_why")}</span></summary><ul class="dsrules">${["rbt_1","rbt_2","rbt_3","rbt_4","rbt_5","rbt_6","rbt_7"].map(k=>`<li>${t(k,rbTimes(wk))}</li>`).join("")}</ul>
    <p class="hint" style="margin-bottom:0">${t("rb_source")}</p></details>`;
  return h+`</section>`;
}

/* ---------- ALLIANCE : vue générale ---------- */
function vAlliance(){
  const wk=S.ui.week, me=meId(), nx=weekShift(wk,1);
  let h=noMembersHint()+`<div class="screen-head"><div class="kicker">${esc(rangeLbl(wk))}</div><h1>${t("train_title")}</h1></div>`;
  // Planning conducteur / VIP (publié par les R4/R5)
  const tr=((S.weeks[wk]||{}).train)||{}, ti=todayIdx(wk);
  h+=`<section class="card"><h2>${t("plan_title")}</h2>`;
  if(!trainVisible(wk) || (S.isAdmin && !trainPub(wk))) h+=pubHidden();
  else{
    h+=`<div class="planrow head"><span>${t("imp_day")}</span><span>${t("conductor")}</span><span>${t("vip_seat")}</span></div>`;
    h+=TK.map((k,i)=>{ const d=tr[k]||{}, dt=tDate(wk,i);
      return `<div class="planrow ${i===ti?"today":""}"><span class="d">${esc(dayName(dt,LANG,"short"))}<small>${ddmm(dt)}</small></span>
        <span class="p ${d.conductor&&d.conductor===me?"me":""}">${d.conductor?esc(mname(d.conductor)):"—"}</span>
        <span class="p ${d.vip&&d.vip===me?"me":""}">${d.vip?esc(mname(d.vip)):"—"}</span>${d.note?`<span class="note">${esc(d.note)}</span>`:""}</div>`; }).join("");
  }
  h+=`</section>`;
  // Commandants sous les objectifs (cette semaine, sur ce qui est saisi) : ils risquent l'exclusion la semaine suivante
  const pb=projBanned(wk), basis=[];
  if(pb.vsOn) basis.push(t("ov_basis_vs",{days:pb.days.map(i=>dayName(dayDate(wk,i),LANG,"short")).join(", ")}));
  if(pb.donOn) basis.push(t("ov_basis_don"));
  if(pb.active){
  h+=`<section class="card"><h2>${t("ov_under")}<span class="spacer"></span><span class="chip ${pb.rows.length?"bad":"ok"}">${pb.rows.length}</span></h2>`;
  {
    h+= pb.rows.length?`<div class="under">${pb.rows.map(underBox).join("")}</div>`:`<p class="muted small" style="margin:0">${t("rm_risk_none")}</p>`;
    h+=`<div class="hint" style="margin-top:10px">${esc(ruleText())}<br>${t("ov_basis")} ${basis.join(" · ")}${pb.donOn?"":` · ${t("ov_don_pending",{d:donDayLbl(wk)})}`}</div>`;
  }
  h+=`</section>`;
  }
  // Exclus de cette semaine (résultats de la semaine précédente)
  const el=eligibility(wk);
  if(el.active && el.rows.length) h+=`<section class="card"><h2>${t("ex_title")}<span class="spacer"></span><span class="chip bad">${el.rows.length}</span></h2><div class="under">${el.rows.map(underBox).join("")}</div><div class="hint" style="margin-top:10px">${t("ex_basis",{w:esc(rangeLbl(weekShift(wk,-1)))})}</div></section>`;
  return h;
}

/* ---------- PRÉVISIONS S+1 ---------- */
function projBanned(wk){ return assess(wk,true); }
function vForecast(){
  const wk=S.ui.week, nx=weekShift(wk,1);
  const act=membersList(true), nAct=act.length;
  const pb=projBanned(wk), complete=pb.days.length===VS_DAYS;
  const plan=planTrain(nx, complete?undefined:pb.set);
  const rows = complete ? plan.el.rows : pb.rows;
  const nTr=(S.weeks[nx]||{}).train||{}; const validated=TK.some(k=>nTr[k]&&(nTr[k].conductor||nTr[k].vip));
  let h=noMembersHint();
  h+=`<div class="card"><h2>${t("fc_title",{next:esc(rangeLbl(nx))})}</h2>
    <p class="small" style="margin-top:0">${t("fc_help",{cur:`<b>${esc(rangeLbl(wk))}</b>`})}</p>
    <div class="row">${Array.from({length:VS_DAYS},(_,i)=>{ const c=act.filter(m=>vsHas(wk,m.id,i)).length; return `<span class="chip ${nAct&&c>=nAct?"ok":c?"":"bad"}">VS ${dayName(dayDate(wk,i),LANG,"short")} ${c}/${nAct}</span>`; }).join("")}
    <span class="chip ${complete?"ok":""}" style="${complete?"":"color:var(--sand2);border-color:var(--sand)"}">${complete?t("fc_final"):t("fc_partial",{n:pb.days.length,t:VS_DAYS})}</span></div></div>`;
  // planning projeté / validé : réservé aux R4/R5 tant qu'il n'est pas publié
  if(!trainVisible(nx)){
    h+=`<div class="card"><h2>🚂 ${t("fc_projected")}</h2>${pubHidden()}</div>`;
  } else {
  h+=`<div class="card"><h2>🚂 ${validated?t("fc_validated"):t("fc_projected")}<span class="spacer"></span>
    ${S.edit?`<button class="btn ${validated?"":"pri"}" data-act="genNext">${validated?t("fc_regen"):t("fc_validate")}</button>`:""}
    ${validated?`<button class="btn" data-act="goWeek" data-tab="trains" data-n="1">${t("fc_see")}</button>`:""}</h2>`;
  if(validated) h+=pubBar(nx);
  if(!complete && !validated) h+=`<p class="muted small" style="margin-top:0">${t("fc_warn")}</p>`;
  h+=`<div class="days">`;
  for(let i=0;i<7;i++){
    const dt=tDate(nx,i), d=validated?(nTr[TK[i]]||{}):{conductor:plan.cond[i],vip:plan.vip[i]};
    h+=`<div class="day"><div class="dname">${dayName(dt)} <span class="muted small">${ddmm(dt)}</span></div>
      <div class="small" style="margin-top:6px">🚂 ${t("conductor")} : <b>${d.conductor?esc(mname(d.conductor)):"—"}</b></div>
      <div class="small">💺 VIP : <b>${d.vip?esc(mname(d.vip)):"—"}</b></div></div>`;
  }
  h+=`</div></div>`;
  }
  // exclusions
  h+=`<div class="card"><h2>⛔ ${t("ov_under")} <span class="chip">${rows.length}</span></h2><p class="muted small" style="margin-top:0">${esc(ruleText())}</p>${rows.length?`<div class="under">${rows.map(underBox).join("")}</div>`:`<div class="muted small">${t("rm_risk_none")}</div>`}</div>`;
  // message
  if(validated && S.edit) h+=msgCard("msg_title","trainMsg",trainMessage(nx,msgLang()),11);
  return h;
}

/* ---------- TRAINS ---------- */
function vTrains(){
  const wk=S.ui.week, prev=weekShift(wk,-1);
  const tr=(S.weeks[wk]&&S.weeks[wk].train)||{};
  const ti=todayIdx(wk);
  const el=eligibility(wk);
  let h=noMembersHint();
  h+=`<div class="card"><h2>${t("tr_title")}<span class="spacer"></span>${weekNav("week")}</h2>`;
  if(S.edit){
    const rk=ranking(prev);
    // une seule action principale : « Générer » tant qu'il n'y a pas de planning, ensuite « Publier »
    h+=`<div class="row" style="margin-bottom:10px"><button class="btn ${hasPlan(wk)?"":"pri"}" data-act="genTrain">${t("tr_gen")}</button>
      <span class="muted small">${rk.length?t("tr_ranked",{n:rk.length}):t("tr_noresults")} · ${t("tr_rule_cond")}${S.settings.avoidRepeat?t("tr_rule_norepeat"):""} · ${S.settings.vipMode==="next7"?t("tr_rule_vip_next"):t("tr_rule_vip_rot")}</span></div>`;
  }
  h+=pubBar(wk);
  if(!trainVisible(wk)) h+=pubHidden();
  else {
  h+=`<div class="days">`;
  // jours de la semaine où chacun est conducteur / VIP
  const condDays=new Map(), vipDays=new Map(), sd=j=>dayName(tDate(wk,j),LANG,"short");
  for(let j=0;j<7;j++){ const x=tr[TK[j]]||{};
    if(x.conductor){ if(!condDays.has(x.conductor)) condDays.set(x.conductor,[]); condDays.get(x.conductor).push(j); }
    if(x.vip){ if(!vipDays.has(x.vip)) vipDays.set(x.vip,[]); vipDays.get(x.vip).push(j); } }
  // libellés « (VIP lun., mer.) » ; skip = jour à ne pas citer (le jour affiché)
  const tagMap=(days,key,skip)=>{ const o=new Map(); for(const [id,js] of days){ const l=js.filter(j=>j!==skip); if(l.length) o.set(id,t(key,{d:l.map(sd).join(", ")})); } return o; };
  // conducteur ET VIP dans la semaine : interdit (grisé) ; même rôle un autre jour : permis, avec avertissement
  const condOf=tagMap(condDays,"opt_is_cond",-1), vipOf=tagMap(vipDays,"opt_is_vip",-1);
  for(let i=0;i<7;i++){
    const d=tr[TK[i]]||{}; const dt=tDate(wk,i);
    const both=id=>id&&condDays.has(id)&&vipDays.has(id)?`<span class="chip bad">${t("cond_and_vip")}</span>`:"";
    const again=(id,days,key)=>{ const l=S.edit&&id&&days.has(id)?days.get(id).filter(j=>j!==i):[]; return l.length?`<span class="chip warn">⚠ ${t(key,{d:l.map(sd).join(", ")})}</span>`:""; };
    h+=`<div class="day ${i===ti?"today":""}"><div class="dname">${dayName(dt)} <span class="muted small">${ddmm(dt)}</span>${i===ti?` <span class="chip ok">${t("today")}</span>`:""}</div>
      <label>${t("conductor")} ${el.banned.has(d.conductor)?`<span class="chip bad">${t("not_reached")}</span>`:""}${both(d.conductor)}${again(d.conductor,condDays,"also_cond")}</label><select id="tc_${i}" data-act="train" data-d="${TK[i]}" data-f="conductor" ${dis()}>${memberOptions(d.conductor,true,el.banned,vipOf,tagMap(condDays,"opt_is_cond",i))}</select>
      <label>${t("vip_seat")} ${el.banned.has(d.vip)?`<span class="chip bad">${t("not_reached")}</span>`:""}${both(d.vip)}${again(d.vip,vipDays,"also_vip")}</label><select id="tv_${i}" data-act="train" data-d="${TK[i]}" data-f="vip" ${dis()}>${memberOptions(d.vip,true,el.banned,condOf,tagMap(vipDays,"opt_is_vip",i))}</select>
      <label>${t("note")}</label><input id="tn_${i}" data-act="train" data-d="${TK[i]}" data-f="note" value="${esc(d.note||"")}" placeholder="${S.edit?esc(t("note_ph")):""}" ${dis()}></div>`;
  }
  h+=`</div>`;
  }
  h+=`</div>`;
  { const er=el;
    h+=`<div class="card"><h2>${t("ex_title")} <span class="chip">${er.rows.length}</span></h2><p class="muted small" style="margin-top:0">${esc(ruleText())} — ${t("ex_basis",{w:esc(rangeLbl(weekShift(wk,-1)))})}</p>`;
    if(!er.active) h+=`<p class="muted small" style="margin:0">${t("ex_inactive")}</p>`;
    else h+= er.rows.length?`<div class="under">${er.rows.map(underBox).join("")}</div>`:`<p class="muted small" style="margin:0">${t("ex_all_ok")}</p>`;
    h+=`</div>`;
  }
  if(S.edit) h+=msgCard("msg_title","trainMsg",trainMessage(wk,msgLang()),11);
  const list=membersList(true);
  if(list.length){
    const rows=list.map(m=>({m,...conductorCount(m.id,weekShift(wk,1))})).sort((a,b)=>(b.c+b.v)-(a.c+a.v));
    h+=`<div class="card"><details><summary>${t("fair_title")}</summary><div class="tbl-wrap"><table><tr><th>${t("member")}</th><th class="n">${t("conductor")}</th><th class="n">VIP</th></tr>${rows.map(r=>`<tr><td>${esc(r.m.name)}</td><td class="n">${r.c||"—"}</td><td class="n">${r.v||"—"}</td></tr>`).join("")}</table></div></details></div>`;
  }
  return h;
}
function trainMessage(wk,L){
  const tr=(S.weeks[wk]&&S.weeks[wk].train)||{};
  let s=t("tm_head",{week:weekLabel(wk,L)},L)+"\n\n";
  for(let i=0;i<7;i++){ const d=tr[TK[i]]||{}; s+=t("tm_line",{day:dayLbl(tDate(wk,i),L),c:mname(d.conductor,L)||t("tbd",{},L),v:mname(d.vip,L)||t("tbd",{},L)},L)+(d.note?` (${d.note})`:"")+"\n"; }
  s+="\n"+t("tm_basis",{},L);
  s+="\n"+t("tm_rule2",{rule:ruleText(L)},L);
  s+=" "+t("tm_thanks",{},L);
  return s;
}
// Planning trains de la semaine wk à partir du VS de wk-1. banned : exclus (par défaut règle officielle)
function planTrain(wk, banned){
  const prev=weekShift(wk,-1);
  const el=eligibility(wk); const ban=banned||el.banned;
  const rk=ranking(prev).filter(r=>isAct(S.members[r.id])&&!ban.has(r.id));
  const prevTr=(S.weeks[prev]&&S.weeks[prev].train)||{};
  const avoid=new Set(S.settings.avoidRepeat?Object.values(prevTr).map(d=>d&&d.conductor).filter(Boolean):[]);
  let cond=rk.filter(r=>!avoid.has(r.id)).slice(0,7).map(r=>r.id);
  if(cond.length<7) cond=cond.concat(rk.filter(r=>!cond.includes(r.id)).slice(0,7-cond.length).map(r=>r.id));
  let vip;
  if(S.settings.vipMode==="next7"){ vip=rk.filter(r=>!cond.includes(r.id)).slice(0,7).map(r=>r.id); }
  else { const tot=vsTotals(prev);
    vip=membersList(true).filter(m=>!cond.includes(m.id)&&!ban.has(m.id)).map(m=>({id:m.id,v:conductorCount(m.id,wk).v,t:tot[m.id]||0})).sort((a,b)=>a.v-b.v||b.t-a.t).slice(0,7).map(x=>x.id); }
  return {cond,vip,rk,ban,el};
}
// Génération côté serveur. next=true : validation des Prévisions (planning de S+1, VS de S complet exigé)
async function genTrain(next=false){
  const wk=next?weekShift(S.ui.week,1):S.ui.week, prev=weekShift(wk,-1);
  const p=planTrain(wk);
  if(!p.rk.length){ toast(ranking(prev).length?t("gen_allbanned"):t("gen_nores")); return; }
  const cur=(S.weeks[wk]&&S.weeks[wk].train)||{};
  if(Object.values(cur).some(d=>d&&(d.conductor||d.vip)) && !(await confirmBox(t("gen_replace")))) return;
  const r=await api(next?"forecast.validate":"train.generate",{week:S.ui.week});
  if(r) toast(t("gen_ok")+(r.excluded?t("gen_ok_ex",{n:r.excluded}):"")+(r.unpublished?" "+t("pub_reset"):""),"ok");
}

// « Atteindre les 7.2M (9 coffres) » : nombre de coffres = réglage de l'alliance (vsChests ; 0 = non affiché)
// today = jour affiché = aujourd'hui (« … aujourd'hui (9 coffres de récompenses) ») ; sinon sans « aujourd'hui »
const vsReach = (min,today) => { const n=Number(S.settings.vsChests)||0; return t((today?"vs_reach_today":"vs_reach")+(n?"_chests":""),{min:fmtDmg(min),n}); };
/* ---------- VS : mon jour + classement de l'alliance (consultation) ---------- */
function vVS(){
  const wk=S.ui.week, me=meId(), min=Number(S.settings.vsMin)||0, ti=todayIdx(wk);
  // -1 = aucun jour sélectionné : vue de la semaine (classement combiné + tableau détaillé)
  if(S.ui.vsDay==null || S.ui.vsWeek!==wk){ S.ui.vsWeek=wk; S.ui.vsDay=-1; }
  const di=S.ui.vsDay;
  let h=noMembersHint()+`<div class="screen-head"><div class="kicker">${esc(rangeLbl(wk))}</div><h1>${t("vs_title")}</h1>${vsInfoChips(wk)?`<div class="row" style="gap:6px;margin-top:6px">${vsInfoChips(wk)}</div>`:""}</div>`;
  const dT=rules().dT;
  h+=`<div class="daypick ${dT?"six":""}" role="group" aria-label="${esc(t("imp_day"))}">${Array.from({length:VS_DAYS},(_,i)=>`<button type="button" data-act="vsDay" data-i="${i}" aria-pressed="${i===di}">${esc(dayName(dayDate(wk,i),LANG,"short"))}</button>`).join("")}${dT?`<button type="button" data-act="vsDay" data-i="5" aria-pressed="${di===5}">${t("lbl_don")}</button>`:""}</div>`;
  if(me && di===5){
    const v=Number(((S.weeks[wk]||{}).don||{})[me])||0, at=((S.weeks[wk]||{}).donAt||{})[me]||"", p=pct0(v,dT);
    const chip = !v ? `<span class="chip info">${ico("clock")}${t("st_pending")}</span>` : v>=dT ? `<span class="chip ok">${ico("check","",3)}${t("st_done")}</span>` : `<span class="chip bad">${ico("alert","",3)}${t("st_below")}</span>`;
    h+=`<section class="card"><h2>${t("don_week_title")}<span class="spacer"></span>${chip}</h2>
      <div class="figure-row"><span class="figure">${v?Math.min(p,999)+" %":"—"}</span><span class="of">${t("vs_of",{min:fmt(dT)})}${v?" · "+fmt(v):""}</span></div>
      <div class="progress ${v>=dT?"ok":""}"><span style="width:${Math.min(100,p)}%"></span></div>
      ${donExcl(wk)?`<p class="banner info" style="margin:8px 0 0">⊘ ${t("excl_don_on_help")}</p>`:""}
      <div class="hint">${v&&at?t("don_measured",{d:esc(ddmmIso(at))})+" · ":""}${t("don_pending",{d:esc(donDayLbl(wk))})}</div></section>`;
  }
  else if(me && di>=0){
    const RR=rules(wk), has=vsHas(wk,me,di), v=vsDay(wk,me,di), p=vsDayP(v,RR), st=vsState(v,RR);
    const chip = !has ? `<span class="chip info">${ico("clock")}${t("st_pending")}</span>` : st==="ok" ? `<span class="chip ok">${ico("check","",3)}${t("st_done")}</span>` : `<span class="chip bad">${ico("alert","",3)}${t(st==="over"?"st_over":"st_below")}</span>`;
    h+=`<section class="card"><h2>${esc(dayName(dayDate(wk,di)))}<span class="spacer"></span>${chip}</h2>
      ${has?`<div class="figure-row"><span class="figure">${Math.min(p,999)} %</span><span class="of">${t("vs_of",{min:fmt(min)})} · ${fmt(v)}</span></div>
      <div class="progress ${st==="ok"?"ok":""}"><span style="width:${Math.min(100,p)}%"></span></div>`
      // pas encore de résultat ce jour : message explicite et objectif à atteindre (avec les coffres correspondants)
      :`<p class="vsnodata">${t("vs_nodata")}</p>${min?`<p class="vsreach">${vsReach(min,di===ti)}</p>`:""}`}
      ${dayExcl(wk,di)?`<p class="banner info" style="margin:8px 0 0">⊘ ${t("excl_on_help")}</p>`:""}
      <div class="hint">${ecoOn(RR)?vsMaxLine(RR)+" · ":""}${t("vs_day_hint")}</div></section>`;
  }
  // classement du jour choisi (score du jour + % de l'objectif), ou des dons (montant, %, date de dernière collecte)
  if(di>=0){ h+=dayRanking(wk,di); return h; }
  // vue de la semaine : score combiné VS + dons (mêmes règles que les exclusions) et tableau détaillé
  const A=assess(wk,true);
  // classement sur le % affiché : même % = même rang (1, 1, 1, 2…), égalités départagées par le pseudo
  const rows=membersList(true).map(m=>{ const inf=A.info[m.id]; return {m,inf,p:pct0((inf||{}).score||0,A.req)}; })
    .sort((a,b)=>b.p-a.p||(a.m.name||"").localeCompare(b.m.name||"",undefined,{sensitivity:"base"}));
  { let rk=0, prev=null; for(const r of rows){ if(r.p!==prev){ rk++; prev=r.p; } r.rk=rk; } }
  if(A.active){
  // accordéon replié par défaut
  h+=`<details class="card"><summary><span class="sumtitle">${t("vs_rank_title")}</span><span class="spacer"></span><span class="muted small">${t("vs_combined")}</span></summary>`;
  h+=rows.map((r,i)=>{ const inf=r.inf||{}, ok=!inf.below, lbl=ok?t("st_done"):t("st_below");
    return `<div class="rankrow ${r.m.id===me?"me":""}"><span class="rk">${r.rk}</span><span class="nm">${esc(r.m.name)}</span><span class="sc">${r.p} %</span><span class="dot ${ok?"ok":"bad"}" role="img" aria-label="${esc(lbl)}">${ico(ok?"check":"alert","",3)}</span></div>`; }).join("");
  h+=`<div class="hint" style="margin-top:10px">${esc(ruleText())}</div></details>`;
  }
  h+=`<details class="card" open><summary><span class="sumtitle">${t("vs_detail")}</span></summary>${vResults()}</details>`;
  return h;
}

function dayRanking(wk,di){
  const me=meId(), R=rules(wk), act=membersList(true), isDon=di===5;
  const target=isDon?R.dT:(Number(S.settings.vsMin)||0); if(!target) return "";
  const W=S.weeks[wk]||{}, don=W.don||{}, donAt=W.donAt||{};
  const rows=[], none=[];
  for(const m of act){
    const has=isDon ? Number(don[m.id])>0 : vsHas(wk,m.id,di);
    if(!has){ none.push(m); continue; }
    rows.push({m, v:isDon?Number(don[m.id]):vsDay(wk,m.id,di), at:isDon?(donAt[m.id]||""):""});
  }
  if(!rows.length) return "";
  rows.sort((a,b)=>b.v-a.v||(a.m.name||"").localeCompare(b.m.name||""));
  const title = isDon ? t("rank_don_title") : t("rank_day_title",{d:esc(dayName(dayDate(wk,di)))});
  let h=`<section class="card"><h2>${title}<span class="spacer"></span><span class="muted" style="text-transform:none;letter-spacing:0">${isDon?t("rank_don_sub",{t:fmt(target)}):t("rank_day_sub",{t:fmt(target)})}</span></h2>`;
  h+=rows.map((r,i)=>{ const p=isDon?pct0(r.v,target):vsDayP(r.v,R), st=isDon?(r.v>=target?"ok":"low"):vsState(r.v,R), ok=st==="ok";
    return `<div class="rankrow ${r.m.id===me?"me":""}"><span class="rk">${i+1}</span><span class="nm">${esc(r.m.name)}${isDon&&r.at?`<span class="mini muted">${t("rank_don_at",{d:esc(ddmmIso(r.at))})}</span>`:""}</span>
      <span class="sc">${fmtS(r.v)}</span>${vsChip(st,p+" %")}</div>`; }).join("");
  if(!isDon&&ecoOn(R)) h+=`<div class="hint" style="margin-top:10px">${vsMaxLine(R)}</div>`;
  if(none.length) h+=`<div class="hint" style="margin-top:10px">${t(isDon?"rank_none_don":"rank_none_day",{n:none.length})}</div>`;
  if(isDon){ const last=Object.values(donAt).sort().pop(); if(last) h+=`<div class="hint">${t("rank_don_last",{d:esc(ddmmIso(last))})}</div>`; }
  return h+`</section>`;
}

// Espace R4+ : total de l'alliance (relevé dans le jeu) + récapitulatif des saisies des membres
// dernière semaine de Rampage Boss déjà commencée (pour y renvoyer depuis une autre semaine)
function lastRampageWeek(){ let w=THIS_WEEK; for(let i=0;i<2;i++){ if(isRampageWeek(w)) return w; w=weekShift(w,-1); } return ""; }
function rampageBody(wk){
  const W=S.weeks[wk]||{}, all=W.rampage||{}, allyT=Number(W.rampageAlliance)||0, ed=S.edit&&!lockOf(wk,"rb");
  const rows=Object.entries(all).map(([mid,x])=>({mid,t:rbTotal(x)})).filter(r=>r.t>0&&S.members[r.mid]).sort((a,b)=>b.t-a.t);
  const sum=rows.reduce((a,r)=>a+r.t,0);
  let h=lockNote(wk,"rb");
  h+=`<div class="row"><label for="rbAlly">${t("rb_ally_total")}</label>${ed?`<input id="rbAlly" data-act="rampageAlly" value="${allyT?fmtDmg(allyT):""}" placeholder="ex. 1.5T" inputmode="decimal" style="width:160px;text-align:end">`:`<b>${allyT?fmtDmg(allyT):"—"}</b>`}</div>
    <p class="hint">${t("rb_ally_help")}</p>
    <div class="kv"><span class="k">${t("rb_members_sum",{n:rows.length})}</span><span class="v">${sum?fmtDmg(sum):"—"}${allyT&&sum?` · ${Math.round(sum/allyT*100)} %`:""}</span></div>`;
  const RKS=W.rampageRank||{};
  if(rows.length) h+=`<div class="tbl-wrap"><table class="restbl"><tr><th class="n">#</th><th>${t("member")}</th><th class="n">${t("th_score")}</th><th class="n">${t("rb_th_server")}</th></tr>${rows.map((r,i)=>`<tr class="${r.mid===meId()?"merow":""}"><td class="n"><span class="rank ${i<3?"r"+(i+1):""}">${i+1}</span></td><td>${esc(mname(r.mid))}</td><td class="n">${fmtDmg(r.t)}</td><td class="n">${RKS[r.mid]?"#"+RKS[r.mid]:"—"}</td></tr>`).join("")}</table></div>`;
  return h;
}
function rampageAdmin(wk){
  if(!S.edit) return "";
  if(!isRampageWeek(wk)){ const rw=lastRampageWeek(); return rw?`<div class="banner info row"><span style="flex:1">${t("rb_goto",{d:esc(dayLbl(tDate(rw,0)))})}</span><button class="btn sm pri" data-act="goRbWeek" data-w="${rw}">${t("rb_goto_btn")}</button></div>`:""; }
  const W=S.weeks[wk]||{}, all=W.rampage||{}, allyT=Number(W.rampageAlliance)||0;
  const rows=Object.entries(all).map(([mid,x])=>({mid,t:rbTotal(x)})).filter(r=>r.t>0&&S.members[r.mid]).sort((a,b)=>b.t-a.t);
  const sum=rows.reduce((a,r)=>a+r.t,0);
  return `<div class="card"><h2>Rampage Boss<span class="spacer"></span><span class="chip">${esc(dayLbl(tDate(wk,0)))}</span></h2>
    <div class="row"><label for="rbAlly">${t("rb_ally_total")}</label><input id="rbAlly" data-act="rampageAlly" value="${allyT?fmtDmg(allyT):""}" placeholder="ex. 1.5T" inputmode="decimal" style="width:160px;text-align:end"></div>
    <p class="hint">${t("rb_ally_help")}</p>
    <div class="kv"><span class="k">${t("rb_members_sum",{n:rows.length})}</span><span class="v">${sum?fmtDmg(sum):"—"}${allyT&&sum?` · ${Math.round(sum/allyT*100)} %`:""}</span></div></div>`;
}

/* ---------- Verrouillage des résultats (d1..d5 = jours VS, don = dons) ---------- */
const lockOf = (wk,slot) => (((S.weeks[wk]||{}).locks)||{})[slot]||null;
const SLOTS = ["d1","d2","d3","d4","d5","don"];   // + "book" (livre) et "rb" (Rampage Boss), verrouillables aussi
const slotLbl = (wk,slot) => slot==="don" ? t("lbl_don") : slot==="book" ? t("book_title") : slot==="rb" ? "Rampage Boss" : "VS "+dayName(dayDate(wk,Number(slot.slice(1))-1),LANG,"short");

/* ---------- RÉSULTATS ---------- */
// Recherche libre du tableau des objectifs : chaque mot doit correspondre (séparés par des espaces)
//   r1…r5, ex → rang exact ; qg30 / hq30 → QG 30 ; qg30+ → QG 30 et plus ; autre mot → morceau du pseudo
function rfWord(w,m,nrm){
  if(["r1","r2","r3","r4","r5","ex"].includes(w)) return nrm(m.rank||"R1")===w;
  const h=/^(?:qg|hq)(\d{1,2})(\+?)$/.exec(w);
  if(h){ const v=Number(m.hq)||0, n=Number(h[1]); return h[2] ? v>=n : v===n; }
  return nrm(m.name).includes(w);
}
// pictogramme (i) : bulle d'aide sur les mots-clés de la recherche
const rfHelp = () => `<span class="infowrap"><button type="button" class="infobtn" data-act="rfHelp" aria-expanded="${!!S.ui.rfHelp}" aria-controls="rfHelpBox" aria-label="${esc(t("rf_help_title"))}" title="${esc(t("rf_help_title"))}">${ico("info")}</button>
  ${S.ui.rfHelp?`<div class="infobubble" id="rfHelpBox" role="note"><b>${t("rf_help_title")}</b><ul>${["rf_h_name","rf_h_rank","rf_h_hq","rf_h_hqplus","rf_h_combo"].map(k=>`<li>${t(k)}</li>`).join("")}</ul></div>`:""}</span>`;
// VS de la semaine : type de ligue et adversaire (pastilles, vides = rien)
const vsInfoChips = wk => { const W=S.weeks[wk]||{}, lg=[W.vsLeague,W.vsTier?t("wk_tier")+" "+W.vsTier:""].filter(Boolean).join(" · "), op=[W.vsOpp,W.vsOppServer?`(${t("wk_server_short")} ${W.vsOppServer})`:""].filter(Boolean).join(" ");
  return (lg?`<span class="chip">${t("wk_league")} : ${esc(lg)}</span>`:"")+(op?`<span class="chip">vs ${esc(op)}</span>`:""); };
// Résultats (R4/R5) : réglages de la semaine — type de ligue, adversaire et mode des objectifs VS (roue dentée)
function vsModeBar(wk,R){
  const open=S.ui.vsModeOpen===wk, modes=vsModesList(), cur=R.mode?R.mode.id:"normal";
  const W=S.weeks[wk]||{};
  let h=`<div class="vsmodebar">${vsInfoChips(wk)}<span class="chip ${R.eco?"warn":""}">${R.eco?esc(vsModeName(R.mode)):t("wk_mode_normal")}${R.eco&&R.max?` · ${vsMaxLine(R)}`:""}</span>
    <button type="button" class="iconbtn sm gearbtn" data-act="vsModeOpen" aria-expanded="${open}" aria-controls="vsModePanel" title="${esc(t("wk_mode_set"))}" aria-label="${esc(t("wk_mode_set"))}">${ico("gear")}</button></div>`;
  if(open) h+=`<div class="card vsmodepanel" id="vsModePanel"><h3 style="margin-top:0">${t("wk_mode_title",{w:esc(rangeLbl(wk))})}</h3>
    <div class="row" style="gap:10px;flex-wrap:wrap;margin-bottom:10px">
      <label for="wkLeague" class="small muted">${t("wk_league")}</label><input id="wkLeague" list="wkLeagues" value="${esc(W.vsLeague||"")}" maxlength="40" placeholder="${esc(t("wk_league_ph"))}" style="width:150px">
      <datalist id="wkLeagues">${[...new Set(Object.values(S.weeks).map(x=>x&&x.vsLeague).filter(Boolean))].sort().map(l=>`<option value="${esc(l)}"></option>`).join("")}</datalist>
      <label for="wkTier" class="small muted">${t("wk_tier")}</label><input id="wkTier" list="wkTiers" value="${esc(W.vsTier||"")}" maxlength="20" placeholder="${esc(t("wk_tier_ph"))}" style="width:80px">
      <datalist id="wkTiers">${[...new Set(Object.values(S.weeks).map(x=>x&&x.vsTier).filter(Boolean))].sort().map(l=>`<option value="${esc(l)}"></option>`).join("")}</datalist></div>
    <div class="row" style="gap:10px;flex-wrap:wrap;margin-bottom:10px">
      <label for="wkOpp" class="small muted">${t("wk_opp")}</label><input id="wkOpp" value="${esc(W.vsOpp||"")}" maxlength="80" placeholder="${esc(t("wk_opp_ph"))}" style="width:200px">
      <label for="wkOppSrv" class="small muted">${t("wk_server")}</label><input id="wkOppSrv" value="${esc(W.vsOppServer||"")}" maxlength="20" placeholder="${esc(t("wk_server_ph"))}" inputmode="numeric" style="width:90px"></div>
    <div class="row" style="gap:10px;flex-wrap:wrap"><label for="wkMode" class="small muted">${t("obj_mode")}</label>
      <select id="wkMode"><option value="normal" ${cur==="normal"?"selected":""}>${t("obj_mode_normal")}</option>${modes.map(m=>`<option value="${esc(m.id)}" ${cur===m.id?"selected":""}>${esc(vsModeName(m))} — ${t("obj_max")} ${fmt(m.max)}</option>`).join("")}</select>
      <button class="btn pri sm" data-act="vsModeSave">${t("save")}</button></div>
    <p class="small muted" style="margin:8px 0 0">${modes.length?t("wk_mode_pick"):t("wk_mode_none")} <a href="#r45-regles">${t("r45_rules")} →</a></p>${R.eco&&!ecoOn(R)?`<p class="small bad" style="margin:6px 0 0">${t("obj_max_bad")}</p>`:""}</div>`;
  return h;
}
function vResults(){
  const wk=S.ui.week; const don=(S.weeks[wk]&&S.weeks[wk].don)||{};
  const tot=vsTotals(wk); const rk=ranking(wk); const rmap={}; rk.forEach(r=>rmap[r.id]=r.rank);
  const min=Number(S.settings.vsMin)||0, RR=rules(wk), AS=assess(wk,true);
  const list=membersList(false).filter(m=>isAct(m) || tot[m.id]>0);
  list.sort((a,b)=>(tot[b.id]||0)-(tot[a.id]||0) || (a.name||"").localeCompare(b.name||""));
  // --- tri et filtre du tableau
  const dT=Number(S.settings.donMin)||0;
  const sortVal=(m,k)=>{ if(k==="name") return (m.name||"").toLowerCase(); if(k==="rank") return rmap[m.id]||9999;
    if(k[0]==="d"&&k.length===2) return vsHas(wk,m.id,+k[1])?vsDay(wk,m.id,+k[1]):-1;
    if(k==="tot") return tot[m.id]||0; if(k==="pct") return (AS.info[m.id]||{}).vp??-1; if(k==="don") return Number(don[m.id])||0;
    if(k==="dpct") return dT?(Number(don[m.id])||0)/dT:0;
    if(k==="obj"){ const i=AS.info[m.id]; return AS.active&&i&&!i.noData?pct0(i.score,AS.req):-1; } return 0; };
  const so=S.ui.rSort||{k:"rank",dir:1};
  const nrm=x=>String(x||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  const q=nrm(S.ui.rFilter||"").trim(), qf=S.ui.rQuick||"all";
  // synthèse : seulement les membres avec au moins un score VS saisi ou un don (la saisie par jour garde tout le monde)
  const fullList=list.filter(m=>Array.from({length:VS_DAYS},(_,i)=>i).some(i=>vsHas(wk,m.id,i)) || Number(don[m.id])>0);
  const view=fullList.filter(m=>{
    if(q && !q.split(/\s+/).every(w=>rfWord(w,m,nrm))) return false;
    if(qf==="under") return AS.active && AS.set.has(m.id);
    if(qf==="ok") return AS.active && isAct(m) && !AS.set.has(m.id);
    if(qf==="missing") return Array.from({length:VS_DAYS},(_,i)=>i).some(i=>!vsHas(wk,m.id,i));
    if(qf==="zero") return Array.from({length:VS_DAYS},(_,i)=>i).some(i=>vsHas(wk,m.id,i)&&min&&vsDay(wk,m.id,i)<min);
    if(qf==="r45") return m.rank==="R4"||m.rank==="R5";
    return true; });
  view.sort((a,b)=>{ const x=sortVal(a,so.k), y=sortVal(b,so.k); const c = typeof x==="string"? x.localeCompare(y) : x-y; return c*so.dir || (rmap[a.id]||9999)-(rmap[b.id]||9999); });
  const sum=Object.values(tot).reduce((a,b)=>a+b,0);
  let under=0;
  for(const m of list){ for(let i=0;i<VS_DAYS;i++){ const v=vsDay(wk,m.id,i); if(vsHas(wk,m.id,i)&&!dayExcl(wk,i)&&vsState(v,RR)!=="ok") under++; } }
  let h=noMembersHint()+(S.edit?vsModeBar(wk,RR):"");
  h+=`<div class="kpis"><div class="kpi"><div class="v">${fmt(sum)}</div><div class="l">${t("k_total_vs")}</div></div><div class="kpi"><div class="v">${fmt(Object.values(don).reduce((a,b)=>a+(Number(b)||0),0))}</div><div class="l">${t("k_don")}</div></div>${S.edit?`<div class="kpi"><div class="v">${weekMvpOf(wk)?esc(mname(weekMvpOf(wk))):"—"}</div><div class="l">${t("k_mvp")}</div></div>`:""}<div class="kpi"><div class="v">${under}</div><div class="l">${t("k_under",{min:fmt(min)})}</div></div></div>`;
  // un dimanche, les dons collectés comptent pour la semaine qui vient de finir : on y envoie la saisie
  if(!isRampageWeek(wk)) h+=rampageAdmin(wk);   // hors semaine Rampage : lien vers la dernière
  if(S.edit && wk===THIS_WEEK){
    const pv=weekShift(wk,-1), sunday=todayIdx(wk)===0;
    h+=`<div class="banner info row"><span style="flex:1">${t(sunday?"don_sunday_hint":"don_week_hint",{d:donDayLbl(wk),w:esc(rangeLbl(pv))})}</span>${sunday?`<button class="btn sm pri" data-act="wk" data-k="week" data-n="-1">${t("don_goto")}</button>`:""}</div>`;
  }
  const synBody=()=>{ let h="";
    const th=(k,lab,n=true,slot)=>`<th class="${n?"n":""} sortable ${so.k===k?"sorted":""} ${slot&&lockOf(wk,slot)?"locked":""}" data-act="rSort" data-k="${k}">${lab}${slot&&lockOf(wk,slot)?" 🔒":""}${so.k===k?(so.dir>0?" ▲":" ▼"):""}</th>`;
    const QF=[["all","rq_all"],["under","rq_under"],["ok","rq_ok"],["zero","rq_zero"],["missing","rq_missing"],["r45","rq_r45"]];
    h+=`<div class="row" style="margin-bottom:8px"><input id="rFilter" type="search" value="${esc(S.ui.rFilter||"")}" placeholder="${esc(t("mem_filter_ph"))}" style="min-width:220px">
      ${rfHelp()}
      <select id="rQuick" data-act="rQuick">${QF.map(([k,l])=>`<option value="${k}" ${qf===k?"selected":""}>${t(l)}</option>`).join("")}</select>
      <span class="chip">${view.length} / ${fullList.length}</span>${(q||qf!=="all"||so.k!=="rank")?`<button class="btn sm" data-act="rReset">${t("rq_reset")}</button>`:""}</div>`;
    h+=`<div class="tbl-wrap"><table><tr>${th("rank","#")}${th("name",t("member"),false)}${th("obj",t("my_ph_obj"))}${Array.from({length:VS_DAYS},(_,i)=>th("d"+i,dayName(dayDate(wk,i),LANG,"short")+(dayExcl(wk,i)?` <span class="exclh" title="${esc(t("excl_chip"))}" aria-label="${esc(t("excl_chip"))}">⊘</span>`:""),true,DK[i])).join("")}${th("tot",t("th_total_vs"))}${th("pct",t("th_pct_vs"))}${th("don",t("th_don")+(donExcl(wk)?` <span class="exclh" title="${esc(t("excl_chip"))}" aria-label="${esc(t("excl_chip"))}">⊘</span>`:"")+` <span class="thsub">${esc(donDayLbl(wk))}</span>`,true,"don")}${th("dpct",t("th_pct_don"))}</tr>`;
    if(!view.length) h+=`<tr><td colspan="${VS_DAYS+7}" class="empty">${t(fullList.length?"mem_no_match":"syn_empty")}</td></tr>`;
    for(const m of view){
      const r=rmap[m.id];
      h+=`<tr class="${m.id===meId()?"merow":""}"><td class="n"><span class="rank ${r<=3?"r"+r:""}">${r||"—"}</span></td><td>${esc(m.name)} ${m.rank==="R4"||m.rank==="R5"||m.rank==="EX"?`<span class="chip ${m.rank}">${m.rank}</span>`:""}</td>`;
      // pastille « Objectifs » : synthèse VS + dons de la semaine (même calcul et statut que « Mes objectifs de la semaine »)
      { const io=AS.info[m.id]; h+=`<td class="n">${AS.active&&io&&!io.noData?`<span class="chip ${io.below?"bad":"ok"}" title="${esc(t("score_line",{s:io.score,r:AS.req}))}" aria-label="${esc(t(io.below?"st_not_reached":"st_done"))}">${pct0(io.score,AS.req)} %</span>`:"—"}</td>`; }
      for(let i=0;i<VS_DAYS;i++){
        const v=vsDay(wk,m.id,i), has=vsHas(wk,m.id,i);
        const cls=has?(vsState(v,RR)==="ok"?"good":"low"):"";
        const shown=has?(v?fmt(v):"0"):"";
        h+= false
          ? `<td class="n"><input class="cell ${cls}" id="vs_${esc(m.id)}_${i}" data-act="vs" data-m="${esc(m.id)}" data-d="${DK[i]}" value="${shown}" inputmode="decimal"></td>`
          : `<td class="n ${dayExcl(wk,i)?"excl":cls==="low"?"over":""}">${shown||"—"}</td>`;
      }
      const inf=AS.info[m.id]||{}, pc=inf.vp, ok=pc!=null&&pc>=RR.vsReq;
      const dv=Number(don[m.id])||0, dt=RR.dT, dpc=dt?pctFloor(dv/dt*100):0, dok=dpc>=RR.donReq;
      h+=`<td class="n"><b>${fmt(tot[m.id])}</b></td><td class="n">${pc!=null?`<span class="chip ${ok?"ok":"bad"}">${pc} %</span>`:"—"}</td>`;
      const dat=((S.weeks[wk]||{}).donAt||{})[m.id]||"";
      h+= false?`<td class="n"><input class="cell ${dv&&dt?(dok?"good":"low"):""}" id="don_${esc(m.id)}" data-act="don" data-m="${esc(m.id)}" value="${dv?fmt(dv):""}" inputmode="decimal" ${donRange(wk).ok?"":"disabled"}>${dv&&dat?`<div class="mini muted">${esc(ddmmIso(dat))}</div>`:""}</td>`
        :`<td class="n ${donExcl(wk)?"excl":""}">${fmt(dv)}${dv&&dat?`<div class="mini muted">${esc(ddmmIso(dat))}</div>`:""}</td>`;
      h+=`<td class="n">${dt&&dv?(donExcl(wk)?`<span class="muted" title="${esc(t("excl_chip"))}">⊘</span>`:`<span class="chip ${dok?"ok":"bad"}">${dpc} %</span>`):"—"}</td></tr>`;
    }
    h+=`</table></div>`;
    if(donExcl(wk)||Array.from({length:VS_DAYS},(_,i)=>i).some(i=>dayExcl(wk,i))) h+=`<p class="hint" style="margin:6px 0 0">⊘ ${t("excl_legend")}</p>`;
    return h; };
  // page « Objectifs » des membres : tableau détaillé + livre en lecture seule (la collecte reste dans l'espace R4/R5)
  if(S.space!=="r45"){
    h+=`<div class="card"><h2>${t("res_title")}<span class="spacer"></span>${weekNav("week")}</h2>${list.length?synBody():`<div class="empty">${t("no_member")}</div>`}</div>`;
    h+=`<div class="card"><h2>${t("book_title")}</h2>${vBook(wk,false)}</div>`;
    return h;
  }
  h+=`<div class="card"><h2>${t("res_collect")}<span class="spacer"></span>${weekNav("week")}</h2>`;
  h+=`<p class="hint" style="margin:0 0 12px">${t("res_acc_help")}</p>`;
  if(!list.length) h+=`<div class="empty">${t("no_member")}</div>`;
  else{
    h+=resAcc(wk,"syn",t("acc_syn"),"",synBody,false);   // synthèse en tête, puis un bloc par élément collecté
    for(let i=0;i<VS_DAYS;i++) h+=resAcc(wk,DK[i],`VS · ${dayLbl(dayDate(wk,i))}`,vsDaySum(wk,i,list,min),()=>vsDayBody(wk,i,list,min));
    if(rules().dT || Object.keys(don).length) h+=resAcc(wk,"don",`${t("lbl_don")} · ${t("acc_don_on",{d:donDayLbl(wk)})}`,donSum(wk,list),()=>donBody(wk,list));
  }
  h+=resAcc(wk,"book",t("book_title"),bookSum(wk),()=>vBook(wk,S.edit&&!lockOf(wk,"book")));
  if(isRampageWeek(wk)) h+=resAcc(wk,"rb",`Rampage Boss · ${dayLbl(tDate(wk,0))}`,rbSum(wk),()=>rampageBody(wk));
  h+=`</div>`;
  return h;
}

/* ---------- Résultats : un accordéon par élément collecté, verrouillable ---------- */
function resAcc(wk,sl,title,sum,body,lockable=true){
  const O=S.ui.resOpen||(S.ui.resOpen={}), open=!!O[sl], L=lockable&&lockOf(wk,sl);
  return `<section class="racc ${open?"open":""} ${L?"locked":""}">
    <div class="racc-h"><button class="racc-tg" data-act="resAcc" data-s="${sl}" aria-expanded="${open}"><span class="chev" aria-hidden="true">${ico("next")}</span><span class="racc-t">${esc(title)}</span>${sum?`<span class="racc-sum">${sum}</span>`:""}</button>
    ${lockable?(S.edit?lockToggle(wk,sl):(L?`<span class="chip">${ico("lock","lockhint")}</span>`:"")):""}</div>
    ${open?`<div class="racc-b">${body()}</div>`:""}</section>`;
}
function lockToggle(wk,sl){ const L=lockOf(wk,sl);
  return `<button class="lockbtn ${L?"on":""}" data-act="lockSlot" data-s="${sl}" aria-pressed="${!!L}" title="${esc(L?t("lock_by",{d:pubWhen(L.at),u:L.by||"?"}):t("lock_do"))}" aria-label="${esc((L?t("lock_on"):t("lock_off"))+" — "+slotLbl(wk,sl))}">${ico(L?"lock":"unlock")}<span>${t(L?"lock_on":"lock_off")}</span></button>`; }
function lockNote(wk,sl){ const L=lockOf(wk,sl); if(!L||!S.edit) return "";
  return `<div class="banner info small">${ico("lock","lockhint")} ${esc(t("lock_by",{d:pubWhen(L.at),u:L.by||"?"}))}. ${t("lock_unlock_hint")}</div>`; }
const rankChip = m => m.rank==="R4"||m.rank==="R5"||m.rank==="EX"?` <span class="chip ${m.rank}">${m.rank}</span>`:"";
// ordre des lignes figé tant que l'accordéon reste ouvert (la ligne ne saute pas pendant la saisie)
// Classement par score décroissant (puis pseudo), recalculé à chaque affichage ;
// figé seulement pendant la saisie dans une case du tableau, pour que les lignes ne bougent pas sous le curseur.
function rowOrder(key,list,score){
  const C=S.ui.resOrd||(S.ui.resOrd={});
  const typing=document.activeElement&&document.activeElement.matches&&document.activeElement.matches(".restbl input.cell");
  if(!C[key]||!typing) C[key]=list.slice().sort((a,b)=>score(b)-score(a)||(a.name||"").localeCompare(b.name||"")).map(m=>m.id);
  const ids=C[key].filter(id=>list.some(m=>m.id===id)); for(const m of list) if(!ids.includes(m.id)) ids.push(m.id);
  return ids.map(id=>list.find(m=>m.id===id));
}
function impBox(wk,sl){
  const T=S.ui.bulkTexts||{}, mine=S.ui.bulkFailDay===sl&&S.ui.bulkFailWeek===wk;
  return `<div class="impbox"><div class="small"><b>${t("imp_short")}</b> <span class="muted">${t("imp_help")}</span></div>
    <textarea id="bulk_${sl}" data-bulk="${sl}" rows="4" dir="ltr" placeholder="1. DarkWolf 9.8M&#10;2. Lyra 8 450 000&#10;Kraken	7.1M">${esc(T[sl]||"")}</textarea>
    <div class="row"><button class="btn ${mine&&(S.ui.bulkFail||[]).length?"":"pri"}" data-act="bulkVs" data-s="${sl}">${t("import")}</button><span class="muted small">${mine?esc(S.ui.bulkMsg||""):""}</span></div>
    ${mine?fixForm():""}</div>`;
}
function vsDaySum(wk,i,list,min){
  const R=rules(wk); let n=0,sum=0,low=0,over=0; for(const m of list){ if(!vsHas(wk,m.id,i)) continue; n++; const v=vsDay(wk,m.id,i); sum+=v; const st=vsState(v,R); if(st==="low") low++; else if(st==="over") over++; }
  const ex=dayExcl(wk,i)?`<span class="chip warn">⊘ ${t("excl_chip")}</span> `:"";
  return ex+(n?`${t("sum_filled",{n,N:list.length})} · ${fmt(sum)}${low?` · <span class="bad">${t("sum_low",{n:low})}</span>`:""}${over?` · <span class="bad">${t("sum_over",{n:over})}</span>`:""}`:`<span class="muted">${t("sum_empty")}</span>`);
}
function vsDayBody(wk,i,list,min){
  const sl=DK[i], ed=S.edit&&!lockOf(wk,sl);
  const rows=rowOrder(wk+sl,list,m=>vsHas(wk,m.id,i)?vsDay(wk,m.id,i):-1);
  const ex=dayExcl(wk,i);
  let h=(S.edit?`<div class="exclrow ${ex?"on":""}"><button type="button" class="btn sm ${ex?"pri":""}" data-act="vsExcl" data-d="${sl}" aria-pressed="${ex}">${ex?t("excl_undo"):t("excl_do")}</button><span class="small ${ex?"":"muted"}">${t(ex?"excl_on_help":"excl_help")}</span></div>`:"")+lockNote(wk,sl)+(ed?impBox(wk,sl):"");
  const R=rules(wk);
  h+=`<p class="muted small">${ed?t("res_help_admin"):""}${t("res_min_day",{min:fmt(min)})}${ecoOn(R)?" · "+vsMaxLine(R):""}</p>`;
  h+=`<div class="tbl-wrap"><table class="restbl"><tr><th>${t("member")}</th><th class="n">${t("th_score")}</th><th class="n">${t("th_pct_min")}</th></tr>`;
  for(const m of rows){ const has=vsHas(wk,m.id,i), v=vsDay(wk,m.id,i), st=vsState(v,R), cls=has?(st==="ok"?"good":"low"):"", shown=has?(v?fmt(v):"0"):"";
    h+=`<tr class="${m.id===meId()?"merow":""}"><td>${esc(m.name)}${rankChip(m)}</td>
      <td class="n">${ed?`<input class="cell ${cls}" id="vs_${esc(m.id)}_${i}" data-act="vs" data-m="${esc(m.id)}" data-d="${sl}" value="${shown}" inputmode="decimal" aria-label="${esc(m.name)}">`:`<span class="${cls==="low"?"over":""}">${shown||"—"}</span>`}</td>
      <td class="n">${has&&min?vsChip(st,vsDayP(v,R)+" %"):"—"}</td></tr>`; }
  return h+`</table></div>`;
}
function donSum(wk,list){
  const don=(S.weeks[wk]||{}).don||{}; let n=0,sum=0; for(const m of list){ const v=Number(don[m.id])||0; if(don[m.id]!=null&&don[m.id]!==""){ n++; sum+=v; } }
  return (donExcl(wk)?`<span class="chip warn">⊘ ${t("excl_chip")}</span> `:"")+(n?`${t("sum_filled",{n,N:list.length})} · ${fmt(sum)}`:`<span class="muted">${t("sum_empty")}</span>`);
}
function donBody(wk,list){
  const W=S.weeks[wk]||{}, don=W.don||{}, at=W.donAt||{}, dt=rules().dT, RR=rules(), ed=S.edit&&!lockOf(wk,"don"), ex=donExcl(wk);
  let h=(S.edit?`<div class="exclrow ${ex?"on":""}"><button type="button" class="btn sm ${ex?"pri":""}" data-act="vsExcl" data-d="don" aria-pressed="${ex}">${ex?t("excl_don_undo"):t("excl_don_do")}</button><span class="small ${ex?"":"muted"}">${t(ex?"excl_don_on_help":"excl_don_help")}</span></div>`:"")+lockNote(wk,"don");
  if(ed){ const r=donRange(wk);
    h+=`<div class="row donrow"><label for="donDate"><b>${t("don_date_lbl")}</b></label><input type="date" id="donDate" data-act="donDate" value="${r.ok?donDateFor(wk):todayIso()}" max="${todayIso()}">
      <span class="hint">${t("don_date_help2",{w:esc(rangeLbl(wk)),d:esc(donDayLbl(wk))})}</span></div>`; }
  if(ed && donRange(wk).ok) h+=impBox(wk,"don");
  h+=`<p class="muted small">${t("res_don_line",{v:dt?fmt(dt):"—"})}</p>`;
  const rows=rowOrder(wk+"don",list,m=>don[m.id]!=null&&don[m.id]!==""?Number(don[m.id])||0:-1);
  h+=`<div class="tbl-wrap"><table class="restbl"><tr><th>${t("member")}</th><th class="n">${t("th_don")}</th><th class="n">${t("th_date")}</th><th class="n">${t("th_pct_don")}</th></tr>`;
  for(const m of rows){ const dv=Number(don[m.id])||0, dpc=dt?pctFloor(dv/dt*100):0, dok=dpc>=RR.donReq, d=at[m.id]||"";
    h+=`<tr class="${m.id===meId()?"merow":""}"><td>${esc(m.name)}${rankChip(m)}</td>
      <td class="n">${ed?`<input class="cell ${dv&&dt?(dok?"good":"low"):""}" id="don_${esc(m.id)}" data-act="don" data-m="${esc(m.id)}" value="${dv?fmt(dv):""}" inputmode="decimal" ${donRange(wk).ok?"":"disabled"} aria-label="${esc(m.name)}">`:(dv?fmt(dv):"—")}</td>
      <td class="n muted small">${dv&&d?esc(ddmmIso(d)):"—"}</td>
      <td class="n">${dt&&dv?`<span class="chip ${dok?"ok":"bad"}">${dpc} %</span>`:"—"}</td></tr>`; }
  return h+`</table></div>`;
}
function bookSum(wk){ const d=(bookOf(wk).d0)||{}; let n=0; for(const [c] of BOOK_CATS) n+=(d[c]||[]).filter(Boolean).length;
  return n?t("sum_book",{n,N:BOOK_CATS.length*3}):`<span class="muted">${t("sum_empty")}</span>`; }
function rbSum(wk){ const W=S.weeks[wk]||{}, n=Object.values(W.rampage||{}).filter(x=>rbTotal(x)>0).length, a=Number(W.rampageAlliance)||0;
  return n||a?`${a?t("rb_ally_short",{v:fmtDmg(a)})+" · ":""}${t("rb_n_members",{n})}`:`<span class="muted">${t("sum_empty")}</span>`; }

/* ---------- Import rapide : correction des lignes non ajoutées ---------- */
const nrmName = x => String(x||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/^\[.*?\]/,"").replace(/[^a-z0-9]/g,"");
function lev(a,b){ if(Math.abs(a.length-b.length)>2) return 9; const d=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){ let p=d[0]; d[0]=i; for(let j=1;j<=b.length;j++){ const t0=d[j]; d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1)); p=t0; } } return d[b.length]; }
// membre au nom proche (accents, espaces, ponctuation, 1–2 fautes de frappe)
function nameSuggest(name){ const n=nrmName(name); if(n.length<3) return "";
  let best="", bd=9; for(const m of membersList(true)){ const k=nrmName(m.name); const d=k===n?0:lev(n,k); if(d<bd){ bd=d; best=m.name; } }
  return bd<=2 && best.toLowerCase()!==String(name).toLowerCase() ? best : ""; }
function fixForm(){
  const F=S.ui.bulkFail||[]; if(!F.length) return "";
  return `<div class="impfail" role="alert"><b>${ico("alert","",3)} ${t("imp_fail_title",{n:F.length})}</b>
    <datalist id="memNames">${membersList(true).map(m=>`<option value="${esc(m.name)}">`).join("")}</datalist>
    <div class="fixrows">${F.map((f,i)=>{ const sug=f.why==="unknown"?nameSuggest(f.name):"";
      return `<div class="fixrow"><div class="fixsrc"><span class="muted">${t("imp_line",{n:f.n})}</span> <code>${esc(f.line)}</code>
          <span class="chip bad">${f.why==="unknown"?t("imp_why_unknown_short"):t("imp_why_format_short")}</span></div>
        <div class="fixedit"><input id="fixN_${i}" data-fix="name" data-i="${i}" list="memNames" value="${esc(f.name||"")}" aria-label="${esc(t("th_name"))}" autocomplete="off">
          <input id="fixV_${i}" data-fix="val" data-i="${i}" value="${esc(f.valTxt!=null?f.valTxt:(f.val!=null?String(f.val):""))}" inputmode="decimal" aria-label="${esc(t("imp_value"))}" placeholder="${esc(t("imp_value"))}">
          <button class="btn sm" data-act="fixSave" data-i="${i}">${t("save")}</button></div>
        ${sug?`<div class="small">${t("imp_suggest")} <button class="linkbtn" data-act="fixSug" data-i="${i}" data-name="${esc(sug)}">${esc(sug)}</button></div>`:""}</div>`; }).join("")}</div>
    <div class="row" style="margin-top:10px"><button class="btn pri" data-act="fixAll">${t("imp_fix_all")}</button><button class="btn" data-act="fixDrop">${t("imp_fix_drop")}</button></div>
    <div class="small muted" style="margin-top:6px">${t("imp_fix_help")}</div></div>`;
}
// renvoie les lignes corrigées au même import (même jour, même date de mesure des dons)
async function fixSubmit(idx){
  const F=S.ui.bulkFail||[], rows=idx.map(i=>({i,f:F[i]})).filter(x=>x.f && (x.f.name||"").trim() && String(x.f.valTxt!=null?x.f.valTxt:(x.f.val??"")).trim());
  if(!rows.length){ toast(t("imp_fix_empty")); return; }
  const day=S.ui.bulkFailDay||S.ui.bulkDay, wk=S.ui.bulkFailWeek||S.ui.week;
  const text=rows.map(x=>`${x.f.name.trim()}\t${String(x.f.valTxt!=null?x.f.valTxt:x.f.val).trim()}`).join("\n");
  const r=await api("vs.import",{week:wk,day,text,...(day==="don"?{date:donDateFor(wk)}:{})});
  if(!r) return;
  // les lignes encore en échec gardent leur numéro et leur texte d'origine
  const still=(r.failed||[]).map(x=>{ const o=rows[x.n-1].f; return {...o,why:x.why,name:o.name,valTxt:o.valTxt}; });
  const sent=new Set(rows.map(x=>x.i));
  S.ui.bulkFail=F.filter((f,i)=>!sent.has(i)).concat(still);
  S.ui.bulkMsg=t("imp_done",{n:r.n}); render(); toast(S.ui.bulkMsg,(S.ui.bulkFail||[]).length?"":"ok");
}

/* ---------- LIVRE D'ALLIANCE ---------- */
const BOOK_CATS=[["exmvp","cat_exmvp","🎖️"],["doom","cat_doom","💀"],["crush","cat_crush","🪖"],["destroy","cat_destroy","💥"],["grind","cat_grind","⚡"],["don","cat_don","💰"],["dsA","cat_dsA","🏜️"],["dsB","cat_dsB","🏜️"],["mvp","cat_mvp","🏆"]];
// MVP de la semaine = 1er du classement « MVP » du livre (ancienne désignation manuelle en repli)
function weekMvpOf(wk){ const b=bookOf(wk), f=k=>b[k]&&Object.values(b[k]).some(a=>a&&a.some(Boolean));
  const dk=f("d0")?"d0":([...TK].reverse().find(f)||"d0"), m=((b[dk]||{}).mvp||[])[0];
  return (m&&S.members[m]) ? m : (((S.weeks[wk]||{}).weekMvp&&S.members[S.weeks[wk].weekMvp])?S.weeks[wk].weekMvp:""); }
const bookOf = wk => (S.weeks[wk]&&S.weeks[wk].book)||{};
function vBook(wk,ed){
  const book=bookOf(wk);
  // Un seul classement par semaine (publié en jeu le dimanche) : stocké sous d0.
  // Repli : anciennes saisies « par jour » → on affiche le dernier jour rempli.
  const filled=k=>book[k]&&Object.values(book[k]).some(a=>a&&a.some(Boolean));
  const dk=filled("d0")?"d0":([...TK].reverse().find(filled)||"d0"), day=book[dk]||{};
  S.ui.bookDay=0;
  let h=lockNote(wk,"book");
  h+=`<p class="muted small" style="margin-top:0"><span class="chip">${ico("calendar","",3)}${esc(t("book_pub",{d:donDayLbl(wk)}))}</span> ${t("book_help")}</p>`;
  h+=`<div class="bookgrid">`;
  for(const [c,lab,ico] of BOOK_CATS){
    const arr=day[c]||[], vals=(((S.weeks[wk]||{}).bookVal||{})[dk]||{})[c]||[];
    h+=`<div class="day"><div class="dname">${ico} ${t(lab)}</div>`;
    for(let i=0;i<3;i++){
      const v=vals[i];
      h+= ed
        ? `<div class="bkrow"><span class="rank ${"r"+(i+1)}">${i+1}</span><select id="bk_${c}_${i}" data-act="book" data-c="${c}" data-i="${i}" aria-label="${esc(t(lab))} #${i+1}">${memberOptions(arr[i]||"")}</select><input id="bkv_${c}_${i}" data-act="bookVal" data-c="${c}" data-i="${i}" value="${v!=null?fmtDmg(v):""}" placeholder="${esc(t("book_val_ph"))}" inputmode="decimal" ${arr[i]?"":"disabled"} aria-label="${esc(t(lab))} #${i+1} — ${esc(t("book_val_ph"))}"></div>`
        : `<div class="mrow"><span class="rank ${"r"+(i+1)}">${i+1}</span><span class="nm">${arr[i]?esc(mname(arr[i])):"<span class='muted'>—</span>"}</span>${arr[i]&&v!=null?`<span class="val">${fmtDmg(v)}</span>`:""}</div>`;
    }
    h+=`</div>`;
  }
  h+=`</div>`;
  // palmarès
  const tally={};
  for(const k of [dk]){ const d=book[k]||{}; for(const [c] of BOOK_CATS){ for(const mid of (d[c]||[])){ if(!mid||!S.members[mid]) continue; tally[mid]=tally[mid]||{tot:0}; tally[mid][c]=tally[mid][c]||0; tally[mid][c]++; tally[mid].tot++; } } }
  const rows=Object.entries(tally).sort((a,b)=>b[1].tot-a[1].tot||b[1].mvp-a[1].mvp);
  h+=`<h3>${t("book_tally")}</h3><p class="muted small" style="margin-top:0">${t("book_tally_help")}</p>`;
  if(!rows.length) h+=`<div class="muted small">${t("book_none")}</div>`;
  else h+=`<div class="tbl-wrap"><table class="restbl"><tr><th>${t("member")}</th><th class="n">${t("th_total")}</th><th>${t("book_cats")}</th></tr>${rows.map(([mid,v])=>`<tr><td>${esc(mname(mid))}</td><td class="n"><b>${v.tot}</b></td><td>${BOOK_CATS.filter(([c])=>v[c]).map(([c,lab,ic])=>`<span class="chip" title="${esc(t(lab))}">${ic} ${esc(t(lab))}</span>`).join(" ")}</td></tr>`).join("")}</table></div>`;
  return h;
}
function parseLines(txt, raw){
  const out=[];
  for(let line of txt.split(/\r?\n/)){
    line=line.trim(); if(!line) continue;
    line=line.replace(/^#?\d+\s*[.)\-–]\s*/,"");
    let name,val;
    if(line.includes("\t")){ const p=line.split("\t").filter(Boolean); name=p[0]; val=p.slice(1).join(""); }
    else{ const m=line.match(/^(.*?)[\s:;]+([\d][\d\s.,]*[kKmMgGbB]?)$/); if(!m) continue; name=m[1]; val=m[2]; }
    name=(name||"").trim(); if(!name) continue;
    out.push({name,val:raw?parseNum(val):parseBig(val)});
  }
  return out;
}
const findMember = name => { const n=name.toLowerCase().replace(/^\[.*?\]\s*/,""); return Object.entries(S.members).find(([id,m])=>(m.name||"").toLowerCase()===n); };

/* ---------- ESPACE R4/R5 : IDENTITÉ ---------- */
function vIdentity(){
  const st=S.settings, col=/^#[0-9a-f]{6}$/i.test(st.color||"")?st.color:"#d9a441";
  let h=`<div class="card"><h2>${t("id_title")}</h2>
    <div class="idgrid">
      <label>${t("set_name")}</label><input id="stName" data-act="set" data-f="name" value="${esc(st.name==="Mon alliance"?"":st.name)}" placeholder="${esc(t("default_name"))}" maxlength="60">
      <label>${t("set_tag")}</label><input id="stTag" data-act="set" data-f="tag" value="${esc(st.tag)}" style="width:90px" maxlength="8">
      <label>${t("id_subtitle")}</label><input id="stSub" data-act="set" data-f="subtitle" value="${esc(st.subtitle||"")}" placeholder="${esc(t("subtitle"))}" maxlength="80">
      <label>${t("id_color")}</label><div class="row"><input type="color" id="stColor" data-act="set" data-f="color" value="${col}">${st.color?`<button class="btn sm" data-act="colorReset">${t("id_color_reset")}</button>`:""}</div>
      <label>${t("id_logo")}</label><div class="row">${S.logoV?`<img class="logoprev" src="api/?r=logo&v=${S.logoV}" alt="">`:LOGO_SVG.replace('class="logo"','class="logoprev"')}
        <label class="btn sm">${t("id_logo_pick")}<input type="file" id="logoFile" accept="image/png,image/jpeg,image/webp" hidden></label>
        ${S.logoV?`<button class="btn sm danger" data-act="logoDel">${t("id_logo_del")}</button>`:""}</div>
    </div><p class="muted small">${t("id_logo_help")}</p></div>`;
  return h;
}
// Réduit l'image à 256 px (canvas) avant l'envoi : fichier léger, et le serveur ne reçoit qu'un PNG propre
function logoUpload(file){
  if(!file) return;
  if(!/^image\/(png|jpeg|webp)$/.test(file.type)){ toast(t("err_logo")); return; }
  const img=new Image(), url=URL.createObjectURL(file);
  img.onload=async()=>{
    const k=Math.min(1,256/Math.max(img.width,img.height)), c=document.createElement("canvas");
    c.width=Math.max(1,Math.round(img.width*k)); c.height=Math.max(1,Math.round(img.height*k));
    c.getContext("2d").drawImage(img,0,0,c.width,c.height); URL.revokeObjectURL(url);
    if(await api("identity.logo",{data:c.toDataURL("image/png")})) toast(t("id_logo_ok"),"ok");
  };
  img.onerror=()=>{ URL.revokeObjectURL(url); toast(t("err_logo")); };
  img.src=url;
}

/* ---------- ESPACE R4+ : JOURNAL D'AUDIT (propriétaire) ---------- */
const AU_CATS=[["","au_all"],["access","au_cat_access"],["entry","au_cat_entry"],["admin","au_cat_admin"],["denied","au_cat_denied"]];
function auditCat(a){ if(["login","login.fail","logout","invite.accept","export","impersonate.start","impersonate.stop","install"].includes(a)) return "access";
  if(a==="denied") return "denied"; if(/^(vs|don|book|mvp|forecast|ds|rampage|photo)\./.test(a)||a==="train.set"||a==="train.generate") return "entry"; return "admin"; }
async function auditLoad(more){
  const A=S.ui.audit; A.loading=true; render();
  const last=more&&A.rows.length?A.rows[A.rows.length-1].id:null;
  try{ const r=await http("audit"+(last?"&before="+last:"")+(A.cat?"&cat="+A.cat:"")+(A.q?"&q="+encodeURIComponent(A.q):""));
    A.rows=more?A.rows.concat(r.rows):r.rows; A.more=r.more; A.err=null; }
  catch(e){ A.err=errText(e); }
  A.loading=false; A.loaded=true; render();
}
// détails lisibles d'une ligne : semaine, membre (pseudo), valeur, jour, champ…
function auditDetails(r){
  const p=r.p||{}, out=[], who=id=>S.members[id]?S.members[id].name:id;
  if(p.opName) out.push(p.opName);
  if(p.why) out.push(t("au_why",{w:p.why}));
  if(p.login) out.push(p.login);
  if(p.week) out.push(p.week);
  if(p.event) out.push("DS "+p.event);
  if(p.member) out.push(who(p.member)); else if(p.id&&typeof p.id==="string"&&S.members[p.id]) out.push(who(p.id));
  if(p.day!=null&&p.day!=="") out.push(t("au_day",{d:p.day}));
  if(p.field) out.push(p.field); if(p.key) out.push(p.key); if(p.cat) out.push(p.cat);
  if(p.boss) out.push("boss "+p.boss);
  if(p.pref) out.push(p.pref+(p.role?" · "+p.role:""));
  if(p.status) out.push(p.status);
  if(p.value!=null&&p.value!=="") out.push("= "+(typeof p.value==="object"?JSON.stringify(p.value):String(p.value)));
  if(p.text) out.push("« "+String(p.text).slice(0,80)+(String(p.text).length>80?"…":"")+" »");
  if(p.date) out.push(t("au_date",{d:p.date}));
  return out.join(" · ");
}
function vAudit(){
  const A=S.ui.audit=S.ui.audit||{rows:[],cat:"",q:"",more:false};
  if(!A.loaded && !A.loading) setTimeout(()=>auditLoad(false),0);
  let h=`<div class="card"><h2>${t("au_title")}</h2><p class="hint" style="margin-top:0">${t("au_help")}</p>
    <div class="row"><select id="auCat" data-act="auCat" aria-label="${esc(t("au_filter"))}">${AU_CATS.map(([k,l])=>`<option value="${k}" ${A.cat===k?"selected":""}>${t(l)}</option>`).join("")}</select>
      <input id="auQ" type="search" value="${esc(A.q)}" placeholder="${esc(t("au_search"))}" style="flex:1;min-width:160px"><button class="btn sm" data-act="auSearch">${t("au_go")}</button></div></div>`;
  if(A.err) h+=`<div class="banner">${esc(A.err)}</div>`;
  h+=`<div class="card"><div class="aulist">`;
  if(!A.rows.length) h+=`<p class="muted small" style="margin:0">${A.loading?t("loading"):t("au_none")}</p>`;
  for(const r of A.rows){ const c=auditCat(r.action), d=new Date(r.at);
    let when=fmtDT(d.getTime(),{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit"})||r.at;
    const lbl=t("au_"+r.action.replace(/\./g,"_")), name=lbl.startsWith("au_")?r.action:lbl;
    h+=`<div class="aurow ${c}"><div class="auhead"><span class="chip ${c==="access"?"info":c==="denied"?"bad":c==="entry"?"":"warn"}">${t("au_cat_"+c)}</span>
        <b>${esc(name)}</b><span class="spacer"></span><span class="muted small">${esc(when)}</span></div>
      <div class="small"><span class="auwho">${r.p&&r.p._as?esc((r.login||"?")+"_i_"+r.p._as):esc(r.login||t("au_anon"))+(r.member&&S.members[r.member]?` (${esc(S.members[r.member].name)})`:"")}</span>
        ${auditDetails(r)?` · <span class="muted">${esc(auditDetails(r))}</span>`:""}${r.p&&r.p._ip?` <span class="muted mini">IP ${esc(r.p._ip)}</span>`:""}</div></div>`; }
  h+=`</div>${A.more?`<div class="row" style="margin-top:10px"><button class="btn" data-act="auMore" ${A.loading?"disabled":""}>${t("au_more")}</button></div>`:""}</div>`;
  return h;
}

/* ---------- ESPACE R4/R5 : RÈGLES ---------- */
function vRules(){
  const period=`<div class="card"><h2>${t("set_period")}</h2><div class="row"><label for="stStart">${t("set_start")}</label>
    <input type="week" id="stStart" data-act="set" data-f="startWeek" value="${esc(startWk())}" placeholder="2026-W47" style="min-width:180px"></div>
    <p class="hint" style="margin-bottom:0">${t("set_start_help")}</p></div>`;
  const stc=`<div class="card"><h2>${t("set_st")}</h2><div class="row"><label for="stOffset">UTC</label>
    <input type="number" id="stOffset" data-act="set" data-f="serverUtcOffset" value="${stOffset()}" min="-12" max="14" step="1" style="width:90px"></div>
    <p class="hint" style="margin-bottom:0">${t("set_st_help")}</p></div>`;
  const rb=`<div class="card"><h2>Rampage Boss</h2><div class="row"><label for="stRampage">${t("set_rb")}</label>
    <input type="date" id="stRampage" data-act="set" data-f="rampageAnchor" value="${esc(S.settings.rampageAnchor||"")}"></div>
    <p class="hint" style="margin-bottom:0">${t("set_rb_help")}</p></div>`;
  return period+stc+vSettings("vs")+vSettings("trains")+vSettings("ds")+rb;
}

/* ---------- ESPACE R4/R5 : ANNONCES ET GROUPES ---------- */
const AUDS=[["all","aud_all"],["rank","aud_rank"],["team","aud_team"],["group","aud_group"],["members","aud_members"]];
function annTargetOptions(aud){
  if(aud==="rank") return ["R1","R2","R3","R4","R5"].map(r=>({v:r,l:r}));
  if(aud==="team"){
    const a=tDate(S.ui.week,0).toISOString().slice(0,10), b=tDate(weekShift(S.ui.week,1),6).toISOString().slice(0,10);
    return dsList().filter(e=>e.date>=a&&e.date<=b).reverse().flatMap(e=>["A","B"].map(tm=>({v:e.id+":"+tm,l:`⚔️ ${dsDate(e.date)} — ${t("team",{t:tm})}`})));
  }
  if(aud==="group") return Object.entries(S.groups).map(([g,x])=>({v:g,l:`${x.name} (${x.members.length})`}));
  if(aud==="members"){
    const q=String(S.ui.annQ||"").toLowerCase();
    return membersList(true).filter(m=>!q||(m.name||"").toLowerCase().includes(q)||S.ui.annSel.has(m.id)).map(m=>({v:m.id,l:m.name}));
  }
  return [];
}
function vAnnAdmin(){
  const wk=S.ui.week, aud=S.ui.annAud||"all";
  if(!S.ui.annSel) S.ui.annSel=new Set();
  let h=`<div class="card"><h2>${t("ann_new")}</h2>
    <textarea id="annText" rows="3" maxlength="400" placeholder="${esc(t("ann_ph"))}">${esc(S.ui.annText||"")}</textarea>
    <div class="row" style="margin-top:8px"><select id="annDay"><option value="">${t("ann_all_week")}</option>${TK.map((k,i)=>`<option value="${i}" ${String(S.ui.annDay??"")===String(i)?"selected":""}>${esc(dayLbl(tDate(wk,i)))}</option>`).join("")}</select>
      <label class="small"><input type="checkbox" id="annImp" ${S.ui.annImp?"checked":""}> ❗ ${t("ann_imp")}</label></div>
    <label class="small muted" style="display:block;margin:10px 0 4px">${t("aud_label")}</label>
    <div class="pill-set">${AUDS.map(([k,l])=>`<button data-act="annAud" data-k="${k}" class="${aud===k?"on":""}">${t(l)}</button>`).join("")}</div>`;
  if(aud!=="all"){
    const opts=annTargetOptions(aud);
    if(aud==="members") h+=`<input id="annQ" type="search" value="${esc(S.ui.annQ||"")}" placeholder="${esc(t("mem_filter_ph"))}" style="margin-top:8px;min-width:220px">`;
    h+= opts.length ? `<div class="tgtlist">${opts.map((o,i)=>`<label><input type="checkbox" id="tg_${i}" data-act="annTgt" value="${esc(o.v)}" ${S.ui.annSel.has(o.v)?"checked":""}> ${esc(o.l)}</label>`).join("")}</div>`
      : `<p class="muted small">${t(aud==="team"?"aud_no_ds":aud==="group"?"aud_no_group":"mem_no_match")}</p>`;
    h+=`<div class="muted small">${t("aud_sel",{n:S.ui.annSel.size})}</div>`;
  }
  h+=`<div class="row" style="margin-top:10px"><button class="btn pri" data-act="annAdd">📣 ${t("ann_add")}</button></div></div>`;
  const anns=annList(wk);
  h+=`<div class="card"><h2>${t("ann_list")} <span class="chip">${anns.length}</span></h2>${anns.length?anns.map(x=>annItem(x,wk)).join(""):`<p class="muted small" style="margin:0">${t("ann_none")}</p>`}</div>`;
  // groupes
  h+=`<div class="card"><h2>${t("grp_title")}</h2><p class="muted small" style="margin-top:0">${t("grp_help")}</p>
    <div class="row" style="margin-bottom:8px"><input id="grpNew" placeholder="${esc(t("grp_new_ph"))}" maxlength="60"><button class="btn pri" data-act="grpAdd">${t("grp_add")}</button></div>`;
  for(const [g,x] of Object.entries(S.groups)){
    const open=S.ui.grpOpen===g;
    h+=`<div class="grp"><div class="row"><input id="gn_${g}" data-act="grpName" data-g="${g}" value="${esc(x.name)}" maxlength="60" style="min-width:180px">
      <span class="chip">${t("grp_count",{n:x.members.length})}</span>
      <button class="btn sm" data-act="grpOpen" data-g="${g}">${open?"▲":"▼"} ${t("grp_members")}</button>
      <span class="spacer"></span><button class="btn sm danger" data-act="grpDel" data-g="${g}" data-name="${esc(x.name)}">✕</button></div>`;
    if(open) h+=`<div class="tgtlist">${membersList(true).map(m=>`<label><input type="checkbox" id="gm_${g}_${esc(m.id)}" data-act="grpMem" data-g="${g}" data-m="${esc(m.id)}" ${x.members.includes(m.id)?"checked":""}> ${esc(m.name)}</label>`).join("")}</div>`;
    h+=`</div>`;
  }
  return h+`</div>`;
}

/* ---------- MEMBRES ---------- */
// Colonne « Compte » (R4/R5) : inviter, nouveau lien (mot de passe oublié), rôle, suppression
function accountCell(m){
  const u=(S.accounts.users||[]).find(x=>x.member_id===m.id);
  const inv=(S.accounts.invites||{})[m.id];
  let h=`<span class="acc">`;
  if(u){
    h+=`<span class="chip ok" title="${esc(u.last_login?t("acc_last",{d:u.last_login.slice(0,16).replace("T"," ")}):"")}">🔑 ${esc(u.login)}</span>`;
    if(S.isOwner && u.role!=="owner" && u.id!==S.me.id) h+=`<select id="ur_${u.id}" data-act="userRole" data-u="${u.id}" style="padding:2px 4px;font-size:12px"><option value="member" ${u.role==="member"?"selected":""}>${t("acc_role_member")}</option><option value="officer" ${u.role==="officer"?"selected":""}>${t("acc_role_officer")}</option></select>`;
    else h+=`<span class="chip ${u.role==="member"?"":"R4"}">${u.role==="owner"?t("role_owner"):u.role==="officer"?t("acc_role_officer"):t("acc_role_member")}</span>`;
    if(inv) h+=`<span class="chip" title="${esc(t("acc_pending"))}">✉️</span>`;
    h+=`<button class="btn sm" data-act="invite" data-m="${esc(m.id)}">${t("acc_reset")}</button>`;
    if(u.role!=="owner" && u.id!==S.me.id && (S.isOwner||u.role==="member")) h+=`<button class="btn sm danger" data-act="userDel" data-u="${u.id}" data-name="${esc(m.name)}" title="${esc(t("acc_delete"))}">🗑</button>`;
  } else if(isAct(m)){
    if(inv) h+=`<span class="chip" title="${esc(t("acc_pending"))}">✉️ ${inv.role==="officer"?t("acc_role_officer"):""}</span>`;
    if(S.isOwner) h+=`<select id="ir_${esc(m.id)}" style="padding:2px 4px;font-size:12px" title="${esc(t("acc_new_role"))}"><option value="member">${t("acc_role_member")}</option><option value="officer" ${m.rank==="R4"||m.rank==="R5"?"selected":""}>${t("acc_role_officer")}</option></select>`;
    h+=`<button class="btn sm ${inv?"":"pri"}" data-act="invite" data-m="${esc(m.id)}">✉️ ${inv?t("acc_reset"):t("acc_invite")}</button>`;
  }
  return h+`</span>`;
}
// Notes internes datées et signées (jamais envoyées aux membres par le serveur)
function notesBox(m){
  const list=S.notes[m.id]||[];
  return `<div class="notes"><div class="small"><b>${t("notes_title",{name:esc(m.name)})}</b> <span class="muted">— ${t("notes_help")}</span></div>
    ${list.length?list.map(n=>`<div class="note"><div class="muted small">${esc(pubWhen(n.at))} · ${esc(n.by||"?")}${(n.byId===S.me.id||S.isOwner)?` <button class="btn sm danger" data-act="noteDel" data-id="${n.id}">✕</button>`:""}</div><div class="anntext">${esc(n.text)}</div></div>`).join(""):`<div class="muted small">${t("notes_none")}</div>`}
    <div class="row" style="margin-top:6px"><textarea id="noteTxt_${esc(m.id)}" rows="2" maxlength="1000" placeholder="${esc(t("notes_add_ph"))}" style="flex:1;min-width:220px"></textarea><button class="btn sm pri" data-act="noteAdd" data-m="${esc(m.id)}">${t("notes_add")}</button></div></div>`;
}
// Suppression définitive d'un commandant : formulaire dédié, propriétaire uniquement (le serveur vérifie aussi)
function delMemberForm(list){
  const sel=S.ui.delMid&&S.members[S.ui.delMid]?S.ui.delMid:"";
  const sorted=[...list].sort((a,b)=>(a.name||"").localeCompare(b.name||""));
  return `<section class="card delcard"><h2>${t("del_title")}</h2>
    <p class="small" style="margin-top:0">${t("del_help")}</p>
    <label for="delMid">${t("del_pick")}</label>
    <select id="delMid" data-act="delPick" style="width:100%;margin:6px 0 12px"><option value="">—</option>${sorted.map(m=>`<option value="${esc(m.id)}" ${m.id===sel?"selected":""}>${esc(m.name)}${m.rank==="EX"?" (EX)":""}</option>`).join("")}</select>
    ${sel?`<label for="delConfirm">${t("del_type",{name:`<b>${esc(mname(sel))}</b>`})}</label>
    <input id="delConfirm" autocomplete="off" style="width:100%;margin:6px 0 12px">
    <button type="button" class="btn danger-solid" id="delBtn" data-act="delMem" data-m="${esc(sel)}" disabled>${t("del_btn")}</button>`:""}</section>`;
}
/* ---------- Photos de l'alliance : relevé daté rang + puissance (R4/R5), repris sur les fiches et l'accueil ---------- */
const phAtLbl = at => at ? `${at.slice(8,10)}/${at.slice(5,7)}/${at.slice(0,4)} ${at.slice(11,16)}` : "";
// maintenant, dans le fuseau de l'alliance (celui du serveur), au format datetime-local
function phNow(){ try{ const p=Object.fromEntries(new Intl.DateTimeFormat("en-CA",{timeZone:S.tz||undefined,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date()).map(x=>[x.type,x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`; }catch(e){ return new Date().toISOString().slice(0,16); } }
// nombre de lignes non vides collées (pour vérifier que tout le jeu de données est là)
const phCountLbl = txt => { const n=String(txt||"").split(/\r?\n/).filter(l=>l.trim()).length; return n?t("ph_count",{n}):""; };
// zone de collage : grandit avec le contenu (jusqu'à 70 % de l'écran, ensuite elle défile)
function phGrow(el){ if(!el) return; el.style.height="auto"; el.style.height=Math.min(el.scrollHeight+4, Math.round(innerHeight*.7))+"px"; }
const PH_ST = {"":"ok", unknown:"warn", dup:"bad", format:"bad", rank:"bad", power:"bad", hq:"bad"};
// rapprochement de pseudos : minuscules, sans espaces ni ponctuation, puis distance d'édition
const phNorm = s => String(s||"").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/^\[.*?\]\s*/,"").replace(/[^\p{L}\p{N}]/gu,"");
function phDist(a,b){ const m=a.length,n=b.length; if(!m||!n) return m||n; let p=Array.from({length:n+1},(_,j)=>j);
  for(let i=1;i<=m;i++){ const c=[i]; for(let j=1;j<=n;j++) c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1)); p=c; } return p[n]; }
function phSuggest(name,pool){ const x=phNorm(name); if(!x) return [];
  return pool.map(m=>{ const y=phNorm(m.name); const d=y===x?0:(y.includes(x)||x.includes(y))?1:phDist(x,y); return {m,d}; })
    .filter(o=>o.d<=Math.max(2,Math.floor(x.length/4))).sort((a,b)=>a.d-b.d).slice(0,3).map(o=>o.m); }
// explication d'une ligne ignorée (format, rang, puissance, QG, doublon)
const phWhy = r => r.why==="dup" ? t("ph_why_dup",{name:r.name,first:r.dupOf||"?"}) : t("ph_why_"+r.why);
function phBadBox(bad){
  return `<div class="phbad-wrap"><h3>${ico("alert","",3)} ${t("ph_bad_title",{n:bad.length})}</h3><p class="muted small" style="margin:0 0 6px">${t("ph_bad_fix")}</p>
    ${bad.map(r=>`<div class="phbad"><div><b>${t("ph_bad_line",{n:r.n})}</b> · <span class="chip bad">${t("ph_st_"+r.why)}</span></div>
      <code dir="ltr">${esc(r.line)}</code><div class="small">${esc(phWhy(r))}</div></div>`).join("")}</div>`;
}
// pseudos téléversés sans fiche membre : une ligne compacte chacun — pseudo modifiable (Entrée = appliquer),
// membres proches proposés d'après le texte du champ (mis à jour pendant la frappe), ou création du membre
const phPool = () => { const used=new Set((S.ui.phPrev||[]).filter(r=>r.mid).map(r=>r.mid)); return membersList(true).filter(m=>!used.has(m.id)); };
function phSugHtml(n,txt){
  const sug=phSuggest(txt,phPool());
  return sug.length ? sug.map(m=>`<button type="button" class="btn sm phsug" data-act="phPick" data-n="${n}" data-name="${esc(m.name)}" title="${esc(t("ph_nf_pick",{name:m.name}))}">${esc(m.name)}</button>`).join("")
    : `<span class="muted small">${t("ph_nf_nosug")}</span>`;
}
function phUnknownBox(unk){
  let h=`<details class="phfix-wrap" open><summary><h3>${ico("alert","",3)} ${t("ph_nf_title",{n:unk.length})}</h3></summary>
    <p class="muted small" style="margin:2px 0 6px">${t("ph_nf_help")}</p>
    <datalist id="phMembers">${phPool().map(m=>`<option value="${esc(m.name)}"></option>`).join("")}</datalist>`;
  for(const r of unk){
    const data=[r.rank,r.hq?t("my_photo_hq",{n:r.hq}):"",r.power?fmtDmg(r.power):""].filter(Boolean).join(" · ");
    h+=`<div class="phfix"><span class="muted small phn">${t("ph_nf_line",{n:r.n})}</span>
      <span class="phin"><input id="phName_${r.n}" value="${esc(r.name)}" maxlength="100" list="phMembers" data-n="${r.n}" aria-label="${esc(t("ph_nf_rename")+" — "+r.name)}"><button class="btn sm" data-act="phRename" data-n="${r.n}">${t("ph_nf_apply")}</button></span>
      <span class="phsugs" id="phSug_${r.n}" aria-live="polite">${phSugHtml(r.n,r.name)}</span>
      <span class="phdata muted small">${esc(data)}</span>
      <button class="btn sm" data-act="phCreateOne" data-n="${r.n}" title="${esc(t("ph_nf_create"))}">＋ ${t("ph_nf_create_s")}</button></div>`;
  }
  if(unk.length>1) h+=`<div class="row" style="margin-top:8px"><button class="btn sm" data-act="phCreate">${t("ph_create",{n:unk.length})}</button></div>`;
  return h+`</details>`;
}
// réécrit la ligne n du texte téléversé avec un autre pseudo (mêmes rang, puissance, QG), puis relance l'aperçu
async function phRewrite(n,name){
  const r=(S.ui.phPrev||[]).find(x=>x.n===n); if(!r||!name.trim()) return;
  const L=(S.ui.phText||"").split(/\r?\n/); L[n-1]=[name.trim(),r.rank,r.hq||"",r.power].filter(x=>x!=="").join(" ; ");
  S.ui.phText=L.join("\n"); await phPreview();
}
async function phPreview(){ const p=await api("photo.preview",{at:S.ui.phAt||phNow(),text:S.ui.phText||""}); if(p){ S.ui.phPrev=p.rows; render(); } }
// ligne de création de membre (format « member.bulkAdd » : pseudo;rang;puissance;QG)
const phLine = r => [r.name,r.rank,r.power,r.hq||""].join(";");
// Photos : tableau de bord de suivi (par défaut), nouvelle photo, ou historique
function vPhotos(){
  const v=S.ui.phTab||"dash";
  if(v==="dash") return vPhotoDash();
  return `<div class="row" style="margin-bottom:10px"><button class="btn sm" data-act="phTab" data-t="dash">${ico("back")} ${t("ph_back")}</button></div>`+(v==="new"?vPhotoNew():vPhotoHist());
}
// courbe de la puissance totale, photo après photo (ordre chronologique) : axe à partir de 10G (10 milliards),
// et, à partir de la 2e photo, l'écart avec la précédente écrit en léger au-dessus du point
const PH_Y0 = 10e9;
function phChart(L){
  const P=L.slice().reverse(), dense=P.length>12, W=600, H=dense?230:200, l=44, r=10, top=dense?62:26, bot=26;   // écarts écrits à la verticale quand les photos sont nombreuses
  const vs=P.map(p=>p.total), mn=Math.min(...vs), mx=Math.max(...vs);
  const y0=mn>=PH_Y0?PH_Y0:0;   // une alliance sous 10G garde un axe à partir de 0
  const raw=Math.max(1,(mx-y0)/4), mag=Math.pow(10,Math.floor(Math.log10(raw))), tk=[1,2,2.5,5,10].map(m=>m*mag).find(v=>v>=raw)||10*mag, y1=y0+Math.max(1,Math.ceil((mx-y0)/tk))*tk;
  // marge intérieure : premier et dernier point décollés des bords, pour que leurs écarts et dates restent lisibles
  const pad=dense?16:34, x0=l+pad, x1=W-r-pad;
  const x=i=>P.length>1?x0+i*(x1-x0)/(P.length-1):(x0+x1)/2, y=v=>top+(H-top-bot)*(1-(v-y0)/(y1-y0));
  const pts=P.map((p,i)=>`${x(i).toFixed(1)},${y(p.total).toFixed(1)}`).join(" ");
  const d=s=>esc(phAtLbl(s).slice(0,10));
  let g="";
  for(let v=y0;v<=y1+1;v+=tk) g+=`<line x1="${l}" x2="${W-r}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" class="${v===y0?"ax":"gr"}"/><text x="${l-6}" y="${(y(v)+4).toFixed(1)}" class="lb" text-anchor="end">${fmtDmg(v)}</text>`;
  g+=`<polyline points="${x(0).toFixed(1)},${H-bot} ${pts} ${x(P.length-1).toFixed(1)},${H-bot}" class="area"/><polyline points="${pts}" class="ln"/>`;
  P.forEach((p,i)=>{ const cx=x(i), cy=y(p.total), dl=i?p.total-P[i-1].total:null;
    g+=`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="4"><title>${d(p.at)} · ${fmtDmg(p.total)}${dl!=null?` (${dl>=0?"+":"−"}${fmtDmg(Math.abs(dl))})`:""}</title></circle>`;
    if(dl!=null){ const txt=`${dl>=0?"+":"−"}${fmtDmg(Math.abs(dl))}`, cls=`dl ${dl<0?"neg":""}`;
      g+= dense ? `<text x="${cx.toFixed(1)}" y="${(cy-8).toFixed(1)}" class="${cls}" transform="rotate(-90 ${cx.toFixed(1)} ${(cy-8).toFixed(1)})">${txt}</text>`
                : `<text x="${cx.toFixed(1)}" y="${(cy-9).toFixed(1)}" class="${cls}" text-anchor="middle">${txt}</text>`; } });
  g+=`<text x="${x(0).toFixed(1)}" y="${H-8}" class="lb" text-anchor="${P.length>1?"start":"middle"}">${d(P[0].at)}</text>${P.length>1?`<text x="${x(P.length-1).toFixed(1)}" y="${H-8}" class="lb" text-anchor="end">${d(P[P.length-1].at)}</text>`:""}`;
  return `<svg class="phchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t("ph_chart")+" : "+P.map(p=>phAtLbl(p.at).slice(0,10)+" "+fmtDmg(p.total)).join(", "))}">${g}</svg>`;
}
// Répartition des niveaux de QG, photo après photo (barres empilées : nombre de commandants par niveau)
// Couleur fixe par niveau (dégradé du jaune = QG le plus bas au vert = QG le plus haut), calculée sur TOUTES les photos
// pour qu'un changement de période ne repeigne pas les niveaux.
const PH_RAMP = ["#f5d742","#e6d23e","#d3cc3a","#bec537","#a8be35","#91b634","#7aad35","#64a337","#509939","#3e8f3b","#2e853c"];   // jaune (QG le plus bas) → vert (QG le plus haut)
const PH_UNK = "#4a525c";
function phHqColor(lv,lo,hi){
  const x=hi>lo?(lv-lo)/(hi-lo)*(PH_RAMP.length-1):PH_RAMP.length-1, i=Math.floor(x), f=x-i;
  if(i>=PH_RAMP.length-1) return PH_RAMP[PH_RAMP.length-1];
  const a=PH_RAMP[i], b=PH_RAMP[i+1], c=k=>Math.round(parseInt(a.substr(k,2),16)*(1-f)+parseInt(b.substr(k,2),16)*f).toString(16).padStart(2,"0");
  return "#"+c(1)+c(3)+c(5);
}
const PH_RANGES = [["3m",3],["6m",6],["1y",12],["all",0]];
function phHqBlock(L){
  const all=L.filter(p=>Object.keys(p.hq||{}).some(k=>Number(k)>0)); if(!all.length) return "";
  const lvAll=[...new Set(all.flatMap(p=>Object.keys(p.hq).map(Number).filter(k=>k>0)))], lo=Math.min(...lvAll), hi=Math.max(...lvAll);
  const rg=S.ui.phRange||"1y", mo=(PH_RANGES.find(r=>r[0]===rg)||[0,12])[1];
  let from=""; if(mo){ const d=new Date(phNow().slice(0,10)+"T00:00:00Z"); d.setUTCMonth(d.getUTCMonth()-mo); from=d.toISOString().slice(0,10); }
  const P=all.filter(p=>!from||p.at.slice(0,10)>=from).reverse();
  const lv=[...new Set(P.flatMap(p=>Object.keys(p.hq).map(Number).filter(k=>k>0)))].sort((a,b)=>b-a), unk=P.some(p=>(p.hq[0]||0)>0);
  const col=l=>phHqColor(l,lo,hi), d=p=>phAtLbl(p.at).slice(0,10);
  let h=`<div class="phhq"><h3>${t("ph_hq_title")}</h3>
    <div class="row phrange" role="group" aria-label="${esc(t("ph_hq_period"))}">${PH_RANGES.map(([k])=>`<button type="button" class="btn sm" data-act="phRange" data-r="${k}" aria-pressed="${k===rg}">${t("ph_rg_"+k)}</button>`).join("")}</div>`;
  if(!P.length) return h+`<div class="empty">${t("ph_hq_none")}</div></div>`;
  h+=`<div class="phlegend">${lv.map(l=>`<span><i style="background:${col(l)}"></i>${t("my_photo_hq",{n:l})}</span>`).join("")}${unk?`<span><i style="background:${PH_UNK}"></i>${t("ph_hq_unk")}</span>`:""}</div>`;
  const W=600, H=230, l=44, r=6, top=8, bot=40, pw=W-l-r, ph=H-top-bot, slot=pw/P.length, bw=Math.max(2,Math.min(24,slot*.72)), GAP=P.length>40?1:2;
  // axe en nombre de commandants : graduations « rondes » (1, 2, 2,5, 5 × 10ⁿ), environ 4 intervalles
  const tot=p=>Object.values(p.hq).reduce((a,b)=>a+b,0), mxN=Math.max(1,...P.map(tot));
  const raw=mxN/4, mag=Math.pow(10,Math.floor(Math.log10(raw))), tk=[1,2,2.5,5,10].map(m=>m*mag).find(v=>v>=raw&&Number.isInteger(v))||10*mag, ymax=Math.ceil(mxN/tk)*tk;
  const y=v=>top+ph*(1-v/ymax);
  let g="";
  for(let v=0;v<=ymax;v+=tk) g+=`<line x1="${l}" x2="${W-r}" y1="${y(v)}" y2="${y(v)}" class="${v?"gr":"ax"}"/><text x="${l-6}" y="${y(v)+4}" class="lb" text-anchor="end">${fmt(v)}</text>`;
  const step=Math.max(1,Math.ceil(P.length/6));
  P.forEach((p,i)=>{
    const n=tot(p)||1, x=l+i*slot+(slot-bw)/2;
    const parts=[...lv.slice().reverse().map(k=>[k,p.hq[k]||0]), ...(unk?[[0,p.hq[0]||0]]:[])].filter(z=>z[1]>0);
    let acc=0, segs="";
    for(const [k,c] of parts){ const y1=y(acc+c), y0=y(acc); acc+=c;
      const hgt=Math.max(0,y0-y1-GAP); if(hgt<=0) continue;
      segs+=`<rect x="${x.toFixed(1)}" y="${(y1+GAP/2).toFixed(1)}" width="${bw.toFixed(1)}" height="${hgt.toFixed(1)}" fill="${k?col(k):PH_UNK}"/>`; }
    const tip=`${d(p)} · ${t("ph_hq_n",{n:tot(p)})}\n`+parts.slice().reverse().map(([k,c])=>`${k?t("my_photo_hq",{n:k}):t("ph_hq_unk")} : ${c}`).join("\n");
    g+=`<g class="phbar">${segs}<rect x="${(l+i*slot).toFixed(1)}" y="${top}" width="${slot.toFixed(1)}" height="${ph}" class="hit"><title>${esc(tip)}</title></rect></g>`;
    if(i%step===0||i===P.length-1) g+=`<text x="${(x+bw/2).toFixed(1)}" y="${H-bot+16}" class="lb" text-anchor="middle">${esc(d(p).slice(0,5))}</text>`;
  });
  g+=`<text x="${W-r}" y="${H-6}" class="lb" text-anchor="end">${esc(d(P[0]).slice(6))}${d(P[0]).slice(6)!==d(P[P.length-1]).slice(6)?" – "+esc(d(P[P.length-1]).slice(6)):""}</text>`;
  const last=P[P.length-1];
  h+=`<svg class="phchart phhqchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t("ph_hq_title")+" — "+d(last)+" : "+lv.filter(k=>last.hq[k]).map(k=>t("my_photo_hq",{n:k})+" : "+last.hq[k]).join(", "))}">${g}</svg>`;
  // vue tableau : nombre de commandants par niveau de QG et par photo
  h+=`<details class="phhqtbl"><summary class="small">${t("ph_hq_table")}</summary><div class="tbl-wrap"><table class="restbl"><tr><th>${t("ph_hq_date")}</th>${lv.map(k=>`<th class="n">${k}</th>`).join("")}${unk?`<th class="n">?</th>`:""}</tr>
    ${P.slice().reverse().map(p=>`<tr><td>${esc(d(p))}</td>${lv.map(k=>`<td class="n">${p.hq[k]||""}</td>`).join("")}${unk?`<td class="n">${p.hq[0]||""}</td>`:""}</tr>`).join("")}</table></div></details>`;
  return h+`</div>`;
}
const phDelta = (d,pct) => `<span class="${d<0?"phdn":"phup"}">${d>=0?"+":"−"}${fmtDmg(Math.abs(d))}${pct!=null&&isFinite(pct)?` (${d>=0?"+":"−"}${Math.abs(pct).toFixed(1)} %)`:""}</span>`;
function vPhotoDash(){
  const L=S.photos||[], C=S.photoCmp||{cur:[],prev:[]}, a=L[0], b=L[1];
  const arch=L.length?`<button class="iconbtn phArch" data-act="phTab" data-t="hist" title="${esc(t("ph_archives",{n:L.length}))}" aria-label="${esc(t("ph_archives",{n:L.length}))}">${ico("archive")}<span class="phbadge">${L.length}</span></button>`:"";
  let h=`<div class="card"><h2>${t("ph_dash")}${a?`<span class="spacer"></span><span class="chip">${esc(phAtLbl(a.at))}</span>`:""}</h2>
    <div class="row phacts"><button class="btn pri" data-act="phTab" data-t="new">${t("ph_new")}</button>${arch}</div>`;
  if(!a) return h+`<div class="empty">${t("ph_dash_empty")}</div></div>`;
  const inCur=new Set(C.cur.filter(r=>r.mid).map(r=>r.mid)), missing=membersList(true).filter(m=>!inCur.has(m.id));
  const dt=b?a.total-b.total:0;
  h+=`<div class="kpis" style="margin-top:12px"><div class="kpi"><div class="v">${fmtDmg(a.total)}</div><div class="l kpi-pw">${pwIco()}${t("ph_k_total")}</div>${b?`<div class="small">${phDelta(dt,b.total?dt*100/b.total:null)}</div>`:""}</div>
    <div class="kpi"><div class="v">${a.n}</div><div class="l">${t("ph_k_cmd")}</div>${b?`<div class="small muted">${b.n} ${t("ph_k_before")}</div>`:""}</div>
    <div class="kpi"><div class="v">${fmtDmg(a.n?a.total/a.n:0)}</div><div class="l">${t("ph_k_avg")}</div></div>
    <div class="kpi"><div class="v ${missing.length?"over":""}">${missing.length}</div><div class="l">${t("ph_k_missing")}</div></div></div>`;
  if(L.length>1) h+=`<h3>${t("ph_chart")}</h3>${phChart(L.slice(0,30))}`;
  h+=phHqBlock(L);
  h+=`</div>`;
  // progressions entre les deux dernières photos (membres reconnus seulement)
  if(!b) h+=`<div class="card"><div class="empty">${t("ph_cmp_none")}</div></div>`;
  else{
    const P=new Map(C.prev.filter(r=>r.mid).map(r=>[r.mid,r])), D=[], newIn=[], rk=[];
    for(const r of C.cur){ if(!r.mid) continue; const o=P.get(r.mid); if(!o){ newIn.push(r); continue; }
      D.push({r,d:r.power-o.power,pct:o.power?(r.power-o.power)*100/o.power:null}); if(o.rank!==r.rank) rk.push({r,from:o.rank}); }
    const gone=C.prev.filter(r=>r.mid&&!inCur.has(r.mid));
    const nm=r=>esc(r.mid&&S.members[r.mid]?mname(r.mid):r.name);
    const list=(arr,empty)=>arr.length?arr.map(o=>`<div class="kv"><span class="k">${nm(o.r)}</span><span class="v">${phDelta(o.d,o.pct)}</span></div>`).join(""):`<div class="muted small">${empty}</div>`;
    const up=D.filter(o=>o.d>0).sort((x,y)=>y.d-x.d).slice(0,5), dn=D.filter(o=>o.d<0).sort((x,y)=>x.d-y.d).slice(0,5);
    const since=t("ph_since",{at:esc(phAtLbl(b.at).slice(0,10))});
    h+=`<div class="grid2"><div class="card"><h2>${t("ph_gain")}</h2><p class="muted small" style="margin-top:0">${since}</p>${list(up,t("ph_none_up"))}</div>
      <div class="card"><h2>${t("ph_loss")}</h2><p class="muted small" style="margin-top:0">${since}</p>${list(dn,t("ph_none_dn"))}</div></div>`;
    if(rk.length||newIn.length||gone.length){
      h+=`<div class="card"><h2>${t("ph_moves")}</h2><p class="muted small" style="margin-top:0">${since}</p>`;
      if(rk.length) h+=`<h3>${t("ph_rankchg")}</h3>`+rk.map(o=>`<div class="kv"><span class="k">${nm(o.r)}</span><span class="v"><span class="chip ${o.from}">${esc(o.from)}</span> → <span class="chip ${o.r.rank}">${esc(o.r.rank)}</span></span></div>`).join("");
      if(newIn.length) h+=`<h3>${t("ph_newin",{n:newIn.length})}</h3><div class="row">${newIn.map(r=>`<span class="chip">${nm(r)}</span>`).join("")}</div>`;
      if(gone.length) h+=`<h3>${t("ph_gone",{n:gone.length})}</h3><div class="row">${gone.map(r=>`<span class="chip warn">${nm(r)}</span>`).join("")}</div>`;
      h+=`</div>`;
    }
  }
  if(missing.length) h+=`<div class="card"><h2>${t("ph_missing",{n:missing.length})}</h2><p class="muted small" style="margin-top:0">${t("ph_missing_help")}</p><div class="row">${missing.map(m=>`<span class="chip ${m.rank||""}">${esc(m.name)}</span>`).join("")}</div></div>`;
  return h;
}
function vPhotoNew(){
  const at=S.ui.phAt||phNow(), prev=S.ui.phPrev;
  const ed=S.ui.phEditId;
  let h=`<div class="card"><h2>${ed?t("ph_edit_title",{d:esc(phAtLbl(S.ui.phEditAt||""))}):t("ph_title")}${ed?`<span class="spacer"></span><button class="btn sm" data-act="phEditCancel">${t("cancel")}</button>`:""}</h2>${ed?`<p class="banner info" style="margin:0 0 10px">${t("ph_edit_help")}</p>`:""}<p class="muted small" style="margin-top:0">${t("ph_help")}</p>
    <label for="phAt" class="small muted">${t("ph_at",{tz:esc(S.tz||"")})}</label>
    <div class="row" style="margin:4px 0 10px"><input type="datetime-local" id="phAt" value="${esc(at)}" max="${esc(phNow())}"></div>
    <textarea id="phText" class="phtext" rows="14" dir="ltr" wrap="off" spellcheck="false" placeholder="DarkWolf ; R4 ; 30 ; 123 456 789&#10;Lyra	R3	28	98,5M&#10;Kraken R2 25 45.2M">${esc(S.ui.phText||"")}</textarea>
    <div class="muted small" id="phCount" aria-live="polite">${phCountLbl(S.ui.phText)}</div>
    <div class="row" style="margin-top:8px"><button class="btn ${prev?"":"pri"}" data-act="phCheck">${t("ph_check")}</button>
    <span class="muted small">${t("ph_latest_note")}</span></div>`;
  if(prev){
    const ok=prev.filter(r=>r.why===""), unk=prev.filter(r=>r.why==="unknown"), bad=prev.filter(r=>r.why!==""&&r.why!=="unknown");
    h+=`<p style="margin:12px 0 6px"><b>${t("ph_sum",{ok:ok.length,u:unk.length,e:bad.length})}</b></p>`;
    if(bad.length) h+=phBadBox(bad);
    if(unk.length) h+=phUnknownBox(unk);
    h+=`<div class="tbl-wrap"><table class="restbl"><tr><th class="n">#</th><th>${t("member")}</th><th>${t("ph_th_rank")}</th><th class="n">${t("ph_th_hq")}</th><th class="n">${t("ph_th_power")}</th><th>${t("ph_th_status")}</th></tr>`;
    for(const r of prev) h+=`<tr><td class="n muted">${r.n}</td><td>${esc(r.mid?mname(r.mid):r.name)}${r.why==="format"?`<div class="muted small">${esc(r.line)}</div>`:""}</td><td>${r.rank?`<span class="chip ${r.rank}">${r.rank}</span>`:"—"}</td><td class="n">${r.hq||"—"}</td><td class="n">${r.power?fmt(r.power):"—"}</td><td><span class="chip ${PH_ST[r.why]||"bad"}" ${r.why&&r.why!=="unknown"?`title="${esc(phWhy(r))}"`:""}>${t("ph_st_"+(r.why||"ok"))}</span></td></tr>`;
    h+=`</table></div><div class="row" style="margin-top:10px">
      <button class="btn pri" data-act="phSave" ${ok.length+unk.length?"":"disabled"}>${t(ed?"ph_edit_save":"ph_save",{n:ok.length+unk.length})}</button>
      ${unk.length?`<span class="muted small">${t("ph_nf_keep")}</span>`:""}</div>`;
  }
  return h+`</div>`;
}
function vPhotoHist(){
  const L=S.photos||[], V=S.ui.phView;
  let h="";
  h+=`<div class="card"><h2>${t("ph_hist")}</h2>`;
  if(!L.length) h+=`<div class="empty">${t("ph_none")}</div>`;
  for(const p of L){
    h+=`<div class="mrow"><span class="nm">${esc(phAtLbl(p.at))} <span class="muted small">${p.by?esc(t("ph_by",{u:p.by})):""}</span></span>
      <span class="muted small">${t("ph_row",{n:p.n,m:p.matched,p:fmtDmg(p.total)})}</span>
      <button class="btn sm" data-act="phView" data-id="${p.id}" aria-expanded="${V&&V.id===p.id}">${V&&V.id===p.id?t("ph_hide"):t("ph_view")}</button>
      <button class="btn sm" data-act="phEdit" data-id="${p.id}" data-at="${esc(p.at)}" title="${esc(t("ph_edit"))}" aria-label="${esc(t("ph_edit")+" "+phAtLbl(p.at))}">${ico("edit")}</button>
      <button class="btn sm danger" data-act="phDel" data-id="${p.id}" data-at="${esc(p.at)}" title="${esc(t("delete"))}">✕</button></div>`;
    if(V&&V.id===p.id) h+=`<div class="tbl-wrap" style="margin:6px 0 10px"><table class="restbl"><tr><th>${t("member")}</th><th>${t("ph_th_rank")}</th><th class="n">${t("ph_th_hq")}</th><th class="n">${t("ph_th_power")}</th></tr>${(V.rows||[]).map(r=>`<tr><td>${esc(r.mid&&S.members[r.mid]?mname(r.mid):r.name)}${r.mid?"":` <span class="chip warn">${t("ph_st_unknown")}</span>`}</td><td><span class="chip ${r.rank}">${esc(r.rank||"—")}</span></td><td class="n">${r.hq||"—"}</td><td class="n">${fmt(r.power)}</td></tr>`).join("")}</table></div>`;
  }
  return h+`</div>`;
}
// Accueil du membre : sa dernière photo (et l'évolution depuis la précédente)
function myPhotoCard(){
  const P=S.myPhotos||[], a=P[0]; if(!a) return "";
  const b=P[1], d=b?a.power-b.power:0;
  return `<section class="card"><h2>${t("my_photo_title")}<span class="spacer"></span><span class="chip">${esc(phAtLbl(a.at))}</span></h2>
    <div class="figure-row myph"><span class="figure">${fmtDmg(a.power)}</span><span class="of">${t("ph_th_power")} · <span class="chip ${a.rank}">${esc(a.rank)}</span>${a.hq?` · <span class="chip">${t("my_photo_hq",{n:a.hq})}</span>`:""}</span></div>
    ${b?`<div class="kv"><span class="k">${t("my_photo_since",{at:esc(phAtLbl(b.at).slice(0,10))})}</span><span class="v ${d<0?"bad":""}">${d>=0?"+":"−"}${fmtDmg(Math.abs(d))}</span></div>`:""}
    ${a.pos&&a.n?`<div class="kv"><span class="k">${t("my_photo_pos")}</span><span class="v">${t(a.pos===1?"my_photo_of1":"my_photo_of",{p:a.pos,n:a.n})}${phPosMove(a.pos,b&&b.pos)}</span></div>`:""}
    ${a.hqPos&&a.hqN?`<div class="kv"><span class="k">${t("my_photo_hqpos",{n:a.hq})}</span><span class="v">${t(a.hqPos===1?"my_photo_of1":"my_photo_of",{p:a.hqPos,n:a.hqN})}</span></div>`:""}</section>`;
}
// Historique de mes photos : puissance, évolution, QG, classement, et % des objectifs VS de la semaine de la photo
// Historique de mes photos : puissance, évolution, QG, classement, et objectifs de la semaine de la photo
// (synthèse VS + dons, même calcul et même statut que « Mes objectifs de la semaine »)
function myPhotoHist(){
  const P=S.myPhotos||[], me=meId(); if(!P.length||!me) return "";
  const A={};
  const objOf=at=>{ const wk=weekKey(new Date(at.slice(0,10)+"T12:00:00"));
    if(!(wk in A)) A[wk]=assess(wk, wk>=THIS_WEEK);   // semaine en cours : jours saisis seulement
    const X=A[wk], inf=X.active?X.info[me]:null;
    return inf&&!inf.noData ? {p:pct0(inf.score,X.req), below:inf.below} : null; };
  let h=`<section class="card"><h2>${t("my_ph_hist")}<span class="spacer"></span><span class="muted small" style="text-transform:none;letter-spacing:0">${t("my_ph_hist_n",{n:P.length})}</span></h2>
    <div class="tbl-wrap"><table class="restbl"><tr><th>${t("ph_hq_date")}</th><th class="n">${t("ph_th_power")}</th><th class="n">${t("my_ph_evo")}</th><th class="n">${t("ph_th_hq")}</th><th class="n">${t("my_ph_pos")}</th><th class="n">${t("my_ph_obj")}</th></tr>`;
  P.forEach((p,i)=>{ const q=P[i+1], d=q?p.power-q.power:null, o=objOf(p.at);
    h+=`<tr><td>${esc(phAtLbl(p.at).slice(0,10))}</td><td class="n">${fmtDmg(p.power)}</td>
      <td class="n">${d==null?"—":`<span class="${d<0?"phdn":"phup"}">${d>=0?"+":"−"}${fmtDmg(Math.abs(d))}</span>`}</td>
      <td class="n">${p.hq||"—"}</td>
      <td class="n">${p.pos&&p.n?`${p.pos} / ${p.n}${phPosMove(p.pos,q&&q.pos)}`:"—"}</td>
      <td class="n">${o==null?"—":`<span class="chip ${o.below?"bad":"ok"}" aria-label="${esc(t(o.below?"st_not_reached":"st_done"))}">${o.p} %</span>`}</td></tr>`; });
  return h+`</table></div><p class="hint" style="margin-bottom:0">${t("my_ph_obj_hint")}</p></section>`;
}
// gain ou perte de places depuis la photo précédente (▲ 3 = trois places gagnées)
const phPosMove = (p,q) => !q||q===p ? "" : ` <span class="small ${q>p?"phup":"phdn"}" title="${esc(t(q>p?"my_photo_up":"my_photo_down",{n:Math.abs(q-p)}))}">${q>p?"▲":"▼"} ${Math.abs(q-p)}</span>`;
// pictogramme « puissance » (éclair), lu « Puissance » par les lecteurs d'écran
const pwIco = () => `<span class="pwico" role="img" aria-label="${esc(t("ph_th_power"))}">${ico("bolt","ic",2.2)}</span>`;
// Champ modifiable d'une fiche membre (tableau en édition groupée ou fiche plein écran) : enregistré à chaque changement
function memField(m,f,big){
  const id=esc(m.id), isEx=m.rank==="EX", lbl=esc(t({name:"th_name",rank:"th_rank",power:"th_power",hq:"ph_th_hq",active:"th_active",note:"th_note"}[f])+" — "+m.name);
  if(f==="name") return `<input id="mn_${id}" data-act="mem" data-m="${id}" data-f="name" value="${esc(m.name)}" style="width:${big?"100%":"140px"}" aria-label="${lbl}">`;
  if(f==="rank") return `<select id="mr_${id}" data-act="mem" data-m="${id}" data-f="rank" aria-label="${lbl}">${["R1","R2","R3","R4","R5","EX"].map(r=>`<option ${m.rank===r?"selected":""}>${r}</option>`).join("")}</select>`;
  if(f==="power") return `<input class="cell" id="mp_${id}" data-act="mem" data-m="${id}" data-f="power" value="${m.power?fmt(m.power):""}" placeholder="85M" aria-label="${lbl}" ${big?'style="width:160px"':""}>`;
  if(f==="hq") return `<input class="cell" id="mq_${id}" data-act="mem" data-m="${id}" data-f="hq" value="${m.hq||""}" inputmode="numeric" maxlength="2" style="width:52px" aria-label="${lbl}">`;
  if(f==="active") return `<input type="checkbox" id="ma_${id}" data-act="mem" data-m="${id}" data-f="active" ${m.active!==false?"checked":""} aria-label="${lbl}">`;
  return `<input id="mo_${id}" data-act="mem" data-m="${id}" data-f="note" value="${esc(m.note||"")}" placeholder="${isEx?esc(t("ex_note_ph")):""}" aria-label="${lbl}" style="width:${big?"100%":(isEx?260:150)+"px"};${isEx&&!m.note?"border-color:var(--red)":""}">`;
}
function inviteBox(m){
  const link=location.origin+location.pathname+"#invite="+S.ui.invite.token;
  return `<div class="invite-box"><div class="small">${t("acc_link",{name:esc(m.name)})}</div>
    <div class="row" style="margin-top:6px;flex-wrap:nowrap"><input id="invLink" readonly value="${esc(link)}" dir="ltr"><button class="btn sm pri" data-act="copyInv">${t("copy")}</button><button class="btn sm" data-act="closeInv">✕</button></div></div>`;
}
// Fiche d'un membre en plein écran : tous ses champs, notes privées, compte et invitation
function memEditDialog(m,tot){
  const row=(f,lab)=>`<div class="memf"><label for="${{name:"mn_",rank:"mr_",power:"mp_",hq:"mq_",active:"ma_",note:"mo_"}[f]}${esc(m.id)}">${lab}</label><div>${memField(m,f,true)}</div></div>`;
  return `<div class="modal-bg memfs" role="dialog" aria-modal="true" aria-labelledby="memEditT"><div class="modal memfs-in">
    <div class="memfs-head"><h2 id="memEditT">${esc(m.name)} <span class="chip ${m.rank||""}">${m.rank||"R1"}</span></h2><span class="spacer"></span>
      ${S.isOwner?`<button class="btn sm" data-act="impStart" data-m="${esc(m.id)}">${ico("eye")} ${t("imp_start")}</button>`:""}
      <button class="btn" data-act="memEditClose" aria-label="${esc(t("mem_close"))}">✕ ${t("mem_close")}</button></div>
    <div class="memfs-grid">${row("name",t("th_name"))}${row("rank",t("th_rank"))}${row("power",t("th_power"))}${row("hq",t("ph_th_hq"))}${row("active",t("th_active"))}${row("note","🔒 "+t("th_note"))}
      <div class="memf"><span class="muted">${t("th_vs_prev")}</span><div><b>${fmt(tot[m.id])}</b></div></div></div>
    <h3>${t("th_account")}</h3><div>${accountCell(m)}</div>${S.ui.invite&&S.ui.invite.mid===m.id?inviteBox(m):""}
    <h3>📝 ${t("notes_btn")}</h3>${notesBox(m)}
    <p class="muted small">${t("mem_edit_saved")}</p></div></div>`;
}
function vMembers(){
  const list=membersList(false);
  const prev=weekShift(THIS_WEEK,-1); const tot=vsTotals(prev);
  let h="";
  const act=list.filter(isAct);
  const pw=act.reduce((a,m)=>a+(Number(m.power)||0),0);
  // puissance des rangs R3, R4 et R5 (membres actifs)
  const pw345=act.filter(m=>["R3","R4","R5"].includes(m.rank)).reduce((a,m)=>a+(Number(m.power)||0),0);
  h+=`<div class="kpis"><div class="kpi"><div class="v">${act.length}</div><div class="l">${t("k_active")}</div></div><div class="kpi"><div class="v">${fmt(pw)}</div><div class="l kpi-pw" title="${esc(t("k_power"))}">${pwIco()}${t("k_pw_total")}</div></div><div class="kpi"><div class="v">${fmt(pw345)}</div><div class="l kpi-pw" title="${esc(t("k_power_r345"))}">${pwIco()}R3 / R4 / R5</div></div></div>`;
  // filtre libre : pseudo, rang ou note (sans tenir compte des majuscules ni des accents)
  const norm = x => String(x||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  const q=norm(S.ui.memFilter||"").trim();
  // un mot égal à un rang (r1…r5, ex) filtre sur le rang exact ; sinon recherche dans pseudo + note
  const RANKS=["r1","r2","r3","r4","r5","ex"];
  const shown = q ? list.filter(m=>q.split(/\s+/).every(w=> RANKS.includes(w) ? norm(m.rank||"R1")===w : norm(`${m.name} ${m.note||""}`).includes(w))) : list;
  h+=`<div class="card"><h2>${t("mem_title")}<span class="spacer"></span><input id="memFilter" type="search" value="${esc(S.ui.memFilter||"")}" placeholder="${esc(t("mem_filter_ph"))}" style="min-width:240px;font-family:Inter,sans-serif;text-transform:none;font-size:14px"><span class="chip">${shown.length} / ${list.length}</span>${S.edit?`<label class="membulk"><input type="checkbox" data-act="memBulk" ${S.ui.memBulk?"checked":""}> ${t("mem_bulk")}</label>`:""}</h2>`;
  if(!list.length) h+=`<div class="empty">${t("mem_empty")}</div>`;
  else if(!shown.length) h+=`<div class="empty">${t("mem_no_match")}</div>`;
  else{
    const list2=[...shown].sort((a,b)=>(a.rank==="EX")-(b.rank==="EX"));
    // lecture compacte par défaut ; « Édition groupée » = tout le tableau en saisie ; sinon un membre à la fois (fiche plein écran)
    const bulk=S.edit&&!!S.ui.memBulk;
    h+=`<div class="tbl-wrap"><table class="${bulk?"":"memtbl"}"><tr><th>${t("th_name")}</th><th>${t("th_rank")}</th><th class="n">${t("th_power")}</th><th class="n">${t("ph_th_hq")}</th><th>${t("th_active")}</th><th>🔒 ${t("th_note")}</th><th class="n">${t("th_vs_prev")}</th>${S.edit?`<th>${t("th_account")}</th><th></th>`:""}</tr>`;
    for(const m of list2){
      const isEx=m.rank==="EX";
      if(!bulk){
        const u=S.edit&&(S.accounts.users||[]).find(x=>x.member_id===m.id), inv=S.edit&&(S.accounts.invites||{})[m.id], nn=(S.notes[m.id]||[]).length;
        h+=`<tr class="${isEx?"exrow":""} ${m.id===meId()?"merow":""}" style="${!isAct(m)?"opacity:.6":""}"><td class="nm">${esc(m.name)}</td>
          <td><span class="chip ${m.rank||""}">${m.rank||"R1"}</span></td><td class="n">${m.power?fmtDmg(m.power):"—"}</td><td class="n">${m.hq||"—"}</td>
          <td>${m.active!==false?"✔":"—"}</td><td class="memnote" title="${esc(m.note||"")}">${esc(m.note||"")}${S.edit&&nn?` <span class="muted small">📝${nn}</span>`:""}</td>
          <td class="n">${tot[m.id]?fmtDmg(tot[m.id]):"—"}</td>
          ${S.edit?`<td>${u?`<span class="chip ok" title="${esc(u.login)}">🔑</span>`:inv?`<span class="chip" title="${esc(t("acc_pending"))}">✉️</span>`:"—"}</td>
          <td class="memacts"><button class="btn sm" data-act="memEdit" data-m="${esc(m.id)}" title="${esc(t("mem_edit"))}" aria-label="${esc(t("mem_edit")+" "+m.name)}">${ico("edit")}</button>${S.isOwner?`<button class="btn sm" data-act="impStart" data-m="${esc(m.id)}" title="${esc(t("imp_start"))}" aria-label="${esc(t("imp_start")+" "+m.name)}">${ico("eye")}</button>`:""}</td>`:""}</tr>`;
        continue;
      }
      h+=`<tr class="${isEx?"exrow":""} ${m.id===meId()?"merow":""}" style="${!isAct(m)?"opacity:.6":""}"><td>${memField(m,"name")}</td><td>${memField(m,"rank")}</td><td class="n">${memField(m,"power")}</td><td class="n">${memField(m,"hq")}</td><td>${memField(m,"active")}</td>
        <td>${memField(m,"note")} <button class="btn sm ${S.ui.notesFor===m.id?"pri":""}" data-act="notesOpen" data-m="${esc(m.id)}" title="${esc(t("notes_btn"))}">📝${(S.notes[m.id]||[]).length?" "+(S.notes[m.id]||[]).length:""}</button></td>
        <td class="n">${fmt(tot[m.id])}</td>
        <td>${accountCell(m)}</td><td>${S.isOwner?`<button class="btn sm" data-act="impStart" data-m="${esc(m.id)}" title="${esc(t("imp_start"))}" aria-label="${esc(t("imp_start")+" "+m.name)}">${ico("eye")}</button>`:""}</td></tr>`;
      if(S.ui.notesFor===m.id) h+=`<tr><td colspan="10">${notesBox(m)}</td></tr>`;
      if(S.ui.invite && S.ui.invite.mid===m.id) h+=`<tr><td colspan="10">${inviteBox(m)}</td></tr>`;
    }
    h+=`</table></div><p class="muted small">${t("mem_hint")}<br>${t("ex_hint")}${S.edit?"<br>"+t("acc_hint"):""}</p>`;
  }
  h+=`</div>`;
  if(S.edit && S.ui.memEdit && S.members[S.ui.memEdit]) h+=memEditDialog({id:S.ui.memEdit,...S.members[S.ui.memEdit]}, tot);
  if(S.edit){
    h+=`<div class="card"><h2>${t("export_btn")}</h2><p class="muted small" style="margin-top:0">${t("export_help")}</p>
      <div class="row"><a class="btn" href="api/?r=export" download>${t("export_btn")}</a><a class="btn" href="api/?r=export&week=${esc(S.ui.week)}" download>${esc(S.ui.week)}</a></div></div>`;
    h+=`<div class="card"><h2>${t("add_title")}</h2>
      <p class="muted small" style="margin-top:0">${t("add_help")}</p>
      <textarea id="bulkMem" rows="5" dir="ltr" placeholder="DarkWolf ; R5 ; 140M&#10;Lyra ; R4 ; 98M&#10;Kraken"></textarea>
      <div class="row" style="margin-top:8px"><button class="btn pri" data-act="addMem">${t("add")}</button></div></div>`;
    h+=`<div class="card"><h2>${t("set_access")}</h2><p class="small" style="margin:0">${t("set_access_txt")}</p></div>`;
    if(S.isOwner) h+=delMemberForm(list);
  }
  return h;
}

/* ---------- DESERT STORM ---------- */
function dsList(){ return Object.entries(S.ds).map(([id,e])=>({id,...e})).sort((a,b)=>(b.date||"").localeCompare(a.date||"")); }
// Inscriptions effectives, calculées par le serveur : {mid:{pref,note,self,status}}
// (auto-inscription « pending » tant qu'un R4/R5 ne l'a pas validée ; saisie par un R4/R5 validée d'office)
function effSignups(ev){
  const out={};
  for(const [mid,s] of Object.entries(ev.signups||{})) if(s&&s.pref&&S.members[mid]) out[mid]=s;
  return out;
}
// inscription complète : une équipe, et un rôle sauf pour « absent »
const selfReady = (pref,role) => !!pref && (pref==="X" || role==="main" || role==="sub");
const roleChip = r => r==="main"||r==="sub" ? `<span class="chip">${t(r==="main"?"ds_role_main":"ds_role_sub")}</span>` : "";
const isIn = s => s && s.status==="ok" && ["A","B","AB"].includes(s.pref);
// statut = couleur + mot + icône (charte)
const stChip = st => ({pending:`<span class="chip info">${ico("clock")}${t("chip_pending")}</span>`, ok:`<span class="chip ok">${ico("check","",3)}${t("chip_ok")}</span>`, no:`<span class="chip bad">${ico("alert","",3)}${t("chip_no")}</span>`}[st]||"");
const PREFS=["A","B","AB","X"];
const prefLabel = (p,lang) => p==="A"||p==="B"?p : p==="AB"?t("pref_AB",{},lang) : p==="X"?t("pref_X",{},lang) : "—";
function prefButtons(cur, who){
  const self=who==="self"; const can=self?S.canSelf:S.edit;
  return PREFS.map(k=>`<button data-act="${self?"selfPref":"pref"}" data-m="${esc(who)}" data-p="${k}" class="${cur===k?"on":""} ${k==="B"?"pB":k==="X"?"pX":""}" ${can?"":"disabled"}>${prefLabel(k)}</button>`).join("");
}
function nextFriday(){ const d=new Date(); const add=(5-d.getDay()+7)%7; d.setDate(d.getDate()+add); return d.toISOString().slice(0,10); }
// Effet de chaque bâtiment (d'après le guide lastwarguide.net) : nom par défaut, sans le numéro (I, II…)
const BLD_FX={"Hôpital de campagne":"bfx_hosp","Raffinerie de pétrole":"bfx_refi","Centre d'information":"bfx_info","Hub scientifique":"bfx_lab",
  "Arsenal":"bfx_arse","Usine de mercenaires":"bfx_merc","Silo nucléaire (fin de partie)":"bfx_silo","Champs de puits de pétrole":"bfx_well"};
function bldFx(n){ const base=String(n).replace(/ [IVX]+$/,""); const k=BLD_FX[base]; return k?`<div class="bfx">${t(k)}</div>`:""; }
// Plan schématique de la carte (disposition d'après le guide des bâtiments de lastwarguide.net ; carte symétrique,
// notre base à gauche). Positions indicatives dans un repère 400 × 260. Les noms viennent des réglages (traduits).
const DS_MAP=[
  {n:"Hôpital de campagne I",  c:"H1",x:91, y:171,k:"hosp"},{n:"Hôpital de campagne II", c:"H2",x:126,y:211,k:"hosp"},
  {n:"Hôpital de campagne III",c:"H3",x:267,y:46, k:"hosp"},{n:"Hôpital de campagne IV", c:"H4",x:312,y:81, k:"hosp"},
  {n:"Raffinerie de pétrole I",c:"R1",x:91, y:86, k:"refi"},{n:"Raffinerie de pétrole II",c:"R2",x:309,y:171,k:"refi"},
  {n:"Centre d'information",   c:"CI",x:133,y:36, k:"info"},{n:"Hub scientifique",       c:"HS",x:271,y:211,k:"lab"},
  {n:"Arsenal",                c:"AR",x:201,y:46, k:"t10"}, {n:"Usine de mercenaires",   c:"UM",x:201,y:211,k:"t10m"},
  {n:"Silo nucléaire (fin de partie)",c:"SN",x:204,y:128,k:"silo"}];
// Équipe affichée sur la carte et dans la stratégie : choix de l'écran, sinon l'équipe du membre, sinon A
function dsTeamV(ev){ const me=meId(), a=me&&ev&&(ev.assign||{})[me]; return S.ui.dsTeam || (a&&a.team) || "A"; }
function dsTeamSwitch(ev){ const T0=dsTeamV(ev);
  return `<div class="dsteamsw" role="tablist" aria-label="${esc(t("ds_team_view"))}">${["A","B"].map(T=>`<button type="button" role="tab" class="dsteam ${T}" data-act="dsTeamV" data-t="${T}" aria-selected="${T===T0}">${t("team",{t:T})}<span class="small">${esc([ev["time"+T]?stClock(ev.date,ev["time"+T]):"",ev["opp"+T]?"vs "+ev["opp"+T]:""].filter(Boolean).join(" · "))}</span></button>`).join("")}</div>`; }
function dsMap(ev){
  const as=(ev&&ev.assign)||{}, T0=dsTeamV(ev), cnt=(n,T)=>Object.values(as).filter(a=>a&&a.team===T&&a.zone===n).length;
  const who=n=>Object.entries(as).filter(([mid,a])=>a&&a.team===T0&&a.zone===n&&a.role!=="sub"&&S.members[mid]).map(([mid])=>mname(mid));
  const col={hosp:"var(--mrc-ok)",refi:"var(--mrc-accent)",info:"var(--mrc-info)",lab:"var(--mrc-info)",t10:"var(--mrc-text-2)",t10m:"var(--mrc-text-2)",silo:"var(--mrc-alert)"};
  const names=S.settings.buildings.map(b=>b.n);
  let svg=`<svg class="dsmap" viewBox="0 0 400 260" role="img" aria-label="${esc(t("map_title")+" — "+t("team",{t:T0}))}">
    <path d="M200 8 C320 8 392 70 392 130 C392 190 320 252 200 252 C80 252 8 190 8 130 C8 70 80 8 200 8Z" fill="var(--mrc-bg)" stroke="var(--mrc-border-strong)" stroke-width="1.5"/>
    <rect x="18" y="112" width="36" height="36" transform="rotate(45 36 130)" fill="rgba(90,169,255,.18)" stroke="var(--mrc-info)"/>
    <rect x="346" y="112" width="36" height="36" transform="rotate(45 364 130)" fill="rgba(255,122,107,.18)" stroke="var(--mrc-alert)"/>
    <text x="36" y="100" class="ml">${esc(t("map_us"))}</text><text x="364" y="100" class="ml">${esc(t("map_them"))}</text>`;
  for(const b of DS_MAP){
    const on=names.includes(b.n), c=col[b.k];
    svg+=`<g opacity="${on?1:.35}"><rect x="${b.x-17}" y="${b.y-14}" width="34" height="28" rx="7" fill="var(--mrc-surface)" stroke="${c}" stroke-width="2"/>
      <text x="${b.x}" y="${b.y+5}" class="mc" fill="${c}">${b.c}</text>${on&&cnt(b.n,T0)?`<circle cx="${b.x+15}" cy="${b.y-12}" r="8" fill="var(--${T0})"/><text x="${b.x+15}" y="${b.y-8.5}" class="mcn">${cnt(b.n,T0)}</text>`:""}</g>`;
  }
  svg+=`</svg>`;
  const seen=new Set();   // l'effet n'est écrit qu'une fois par type (ex. les 4 hôpitaux)
  const legend=DS_MAP.filter(b=>names.includes(b.n)).map(b=>{ const n=cnt(b.n,T0), w=who(b.n), fx=seen.has(b.k)?"":bldFx(b.n); seen.add(b.k);
    return `<li><b class="mk" style="color:${col[b.k]}">${b.c}</b><span class="ln"><b>${esc(tb(b.n))}</b>${fx}${w.length?`<div class="small muted">${esc(w.join(", "))}</div>`:""}</span>${n?`<span class="lc"><span class="chip ${T0}">${T0} ${n}</span></span>`:""}</li>`; }).join("");
  const wells=names.includes("Champs de puits de pétrole")?`<li><b class="mk">P</b><span class="ln"><b>${esc(tb("Champs de puits de pétrole"))}</b><div class="bfx">${t("map_wells")}</div></span></li>`:"";
  return `<details class="card" data-fold="dsMap" ${foldOpen("dsMap")}><summary><span class="sumtitle">${t("map_title")} · <span class="dsteamlbl ${T0}">${t("team",{t:T0})}</span></span></summary>${svg}<ul class="maplegend">${legend}${wells}</ul><p class="hint" style="margin-bottom:0">${t("map_note")}</p></details>`;
}
// Rappel des règles de l'événement (guide)
function dsRules(ev){ return `<details class="card"><summary><span class="sumtitle">${t("dsr_title")}</span></summary><ul class="dsrules">${["dsr_vote","dsr_match","dsr_prio1","dsr_prio2","dsr_points","dsr_rewards"].map(k=>`<li>${t(k,{d:ev?dsCloseLbl(ev):""})}</li>`).join("")}</ul></details>`; }
function vDS(){
  const iso=d=>d.toISOString().slice(0,10);
  const w0=iso(tDate(S.ui.week,0)), w6=iso(tDate(S.ui.week,6));
  const evs=dsList().filter(e=>e.date>=w0&&e.date<=w6);
  if(!S.ui.dsId || !evs.some(e=>e.id===S.ui.dsId)) S.ui.dsId = (evs[evs.length-1]||{}).id || null;
  let h=noMembersHint();
  if(!S.edit){
    // consultation : titre d'écran, date, créneaux et adversaires en lecture
    h+=`<div class="screen-head"><div class="kicker">${esc(rangeLbl(S.ui.week))}</div><h1>Desert Storm</h1></div>`;
    h+=dsRules(S.ui.dsId?S.ds[S.ui.dsId]:null);   // règles de l'événement : tout en haut
    if(!S.ui.dsId) return h+`<section class="card"><p class="muted" style="margin:0">${t("ds_none")}</p></section>`;
    const e0={id:S.ui.dsId,...S.ds[S.ui.dsId]};
    h+=`<section class="card"><div class="row">${evs.length>1?`<select id="dsSel" data-act="dsSel" aria-label="Desert Storm">${evs.map(e=>`<option value="${esc(e.id)}" ${e.id===S.ui.dsId?"selected":""}>${esc(dsDate(e.date))}</option>`).join("")}</select>`:`<span class="chip">${esc(dsDate(e0.date))}</span>`}
      ${["A","B"].map(T=>`<span class="chip ${T}">${t("team",{t:T})}${e0["time"+T]?" · "+esc(stClock(e0.date,e0["time"+T])):""}${e0["opp"+T]?" · vs "+esc(e0["opp"+T]):""}</span>`).join("")}</div></section>`;
  }
  else {
    // R4/R5 : trois vues — Préparation (instance puis équipes), Résultats, Historique des présences
    const vw=S.ui.dsView||"prep";
    h+=`<div class="dstabs" role="tablist" aria-label="Desert Storm">${[["prep","ds_view_prep"],["comp","comp_title"],["strat","ds_tab_strat"],["ann","ds_tab_ann"],["res","ds_view_res"],["att","ds_tab_hist"]].map(([k,l])=>`<button type="button" role="tab" class="dstab" data-act="dsView" data-v="${k}" aria-selected="${vw===k}">${t(l)}</button>`).join("")}</div>`;
    if(vw==="att") return h+dsHistory();
    if(vw==="ann") h+=dsRules(S.ui.dsId?S.ds[S.ui.dsId]:null);   // onglet Annonce : règles de l'événement, puis le message
    h+=`<div class="card"><h2>${vw==="prep"?t("ds_step_inst"):"Desert Storm"}<span class="spacer"></span>
    ${evs.length?`<select id="dsSel" data-act="dsSel">${evs.map(e=>`<option value="${esc(e.id)}" ${e.id===S.ui.dsId?"selected":""}>${esc(dsDate(e.date))}</option>`).join("")}</select>`:""}
    ${vw==="prep"?`<input type="date" id="dsNewDate" value="${iso(tDate(S.ui.week,5))}" min="${w0}" max="${w6}" aria-label="${esc(t("ds_new"))}"><button class="btn pri" data-act="dsNew">${t("ds_new")}</button>`:""}</h2>`;
  }
  if(!S.ui.dsId){
    if(!S.edit){ h+=`<div class="empty">${t("ds_none")}</div></div>`; return h; }
    // pas d'instance : ni votes à valider, ni inscriptions, ni équipes (le serveur refuse aussi tout enregistrement)
    if((S.ui.dsView||"prep")!=="prep") return h+`<div class="empty">${t("ds_res_noinst")}<div style="margin-top:10px"><button class="btn pri" data-act="dsView" data-v="prep">${t("ds_go_prep")}</button></div></div></div>`;
    return h+`<div class="empty">${t("ds_create_hint")}</div></div><h2 class="dsstep muted">${t("ds_step_teams")}</h2><div class="card dslocked"><p class="muted" style="margin:0">${ico("clock")} ${t("ds_teams_locked")}</p></div>`;
  }
  const ev={id:S.ui.dsId,...S.ds[S.ui.dsId]};
  // horaires A/B et suppression : avec l'instance (onglet Préparation, une fois créée) ; adversaires A/B : onglet Résultats
  const dvw=S.ui.dsView||"prep";
  if(S.edit && dvw!=="prep" && dvw!=="res") h+=`</div>`;
  else if(S.edit) h+= dvw==="res" ? `<div class="row">
    <label class="small muted" for="dsOA">${t("opp_team",{t:"A"})}</label><input id="dsOA" data-act="dsF" data-f="oppA" value="${esc(ev.oppA||"")}" style="width:140px" ${dis()}>
    <label class="small muted" for="dsOB">${t("opp_team",{t:"B"})}</label><input id="dsOB" data-act="dsF" data-f="oppB" value="${esc(ev.oppB||"")}" style="width:140px" ${dis()}></div>
</div>` : `<div class="row">
    <label class="small muted" for="dsTA">${t("slot_team",{t:"A"})}</label><input id="dsTA" data-act="dsF" data-f="timeA" value="${esc(ev.timeA||"")}" placeholder="14:00" style="width:90px" ${dis()}>
    <label class="small muted" for="dsTB">${t("slot_team",{t:"B"})}</label><input id="dsTB" data-act="dsF" data-f="timeB" value="${esc(ev.timeB||"")}" placeholder="21:00" style="width:90px" ${dis()}>
    <span class="spacer"></span><button class="btn sm danger" data-act="dsDel">${t("ds_delete")}</button></div>
</div>`;
  // vue « Résultats » : équipe, score et no-show de chaque joueur (puissance et disponibilités masquées)
  if(S.edit && S.ui.dsView==="res") return h+dsResults(ev);
  // onglet Annonce : message de l'événement à copier dans le jeu (équipes, horaires, postes)
  if(S.edit && S.ui.dsView==="ann") return h+msgCard("ann_title","dsMsg",dsMessage(ev,msgLang()),14);
  // R4/R5 : Préparation = votes, disponibilités, composition ; Stratégie = carte, postes et plans, annonce
  const dsVw=S.edit?(S.ui.dsView||"prep"):"";

  const su=effSignups(ev);
  if(!S.edit && S.canSelf && isAct(S.members[meId()])){
    const mine=su[meId()], closed=dsClosed(ev);
    h+=`<div class="banner ${closed?"":"info"} row">${ico(closed?"alert":"clock")}<span style="flex:1">${closed?t("ds_closed_lock",{d:esc(dsCloseLbl(ev))}):t("ds_vote_until_long",{d:esc(dsCloseLbl(ev))})}</span></div>`;
    const pref=S.ui.selfPref||(mine&&mine.pref)||"";
    const role=S.ui.selfRole||(mine&&mine.role)||"";
    const as=(ev.assign||{})[meId()];
    const sub={A:ev.timeA?t("ds_slot",{h:stClock(ev.date,ev.timeA)}):t("ds_noslot"),B:ev.timeB?t("ds_slot",{h:stClock(ev.date,ev.timeB)}):t("ds_noslot"),AB:t("ds_ab_sub"),X:t("ds_absent_sub")};
    h+=`<section class="card"><p class="muted" style="margin-top:0">${t("ds_intro")}</p>
      <fieldset class="choice"><legend>${t("ds_step_team")}</legend>
      ${PREFS.map(k=>`<button type="button" class="teamopt" data-act="selfPref" data-p="${k}" aria-pressed="${pref===k}" ${closed?"disabled":""}><span class="t"><b>${esc(prefLabel(k).length<=1?t("team",{t:k}):prefLabel(k))}</b><span>${esc(sub[k])}</span></span><span class="ring" aria-hidden="true"></span></button>`).join("")}
      </fieldset>
      <fieldset class="choice roleset" style="margin-top:16px" ${pref==="X"?"hidden":""}><legend>${t("ds_step_role")}</legend>
      <div class="rolegrid">${["main","sub"].map(r=>`<button type="button" class="roleopt" data-act="selfRole" data-r="${r}" aria-pressed="${role===r}" ${closed?"disabled":""}>${t(r==="main"?"ds_role_main":"ds_role_sub")}</button>`).join("")}</div></fieldset>
      <fieldset class="choice" style="margin-top:16px"><legend><label for="myNote">${t("ds_step_note3")}</label></legend>
      <input id="myNote" placeholder="${esc(t("my_note_ph"))}" value="${esc((mine&&mine.note)||"")}" maxlength="200" ${closed?"disabled":""}></fieldset></section>`;
    // suivi : demande envoyée → validation par un R4 → confirmée (placée dans une équipe)
    const st1 = mine ? "done" : "cur";
    const st2 = !mine ? "" : mine.status==="ok" ? "done" : mine.status==="no" ? "ko" : "cur";
    const st3 = as&&as.team ? "done" : mine&&mine.status==="ok" ? "cur" : "";
    const lab = st => ({done:t("trk_done"),cur:t("trk_wait"),ko:t("trk_refused")}[st]||t("trk_todo"));
    h+=`<section class="card tracker" aria-label="${esc(t("trk_title"))}">${[[t("trk_sent"),st1],[t("trk_review"),st2],[as&&as.team?t("trk_conf")+" · "+t("team",{t:as.team}):t("trk_conf"),st3]].map(([l,st],i)=>`<div class="tstep ${st}"><span class="n">${st==="done"?ico("check","",3):i+1}</span><span class="l">${esc(l)}</span><span class="s">${lab(st)}</span></div>`).join("")}</section>`;
    if(!closed) h+=`<button type="button" class="btn pri btn-main" id="selfSaveBtn" data-act="selfSave" ${selfReady(pref,role)?"":"disabled"}>${mine?t("ds_update"):t("ds_send")}</button>`;
  }

  const cut=h.length;   // début de la partie « Préparation » (retirée dans l'onglet Stratégie)
  if(S.edit) h+=`<h2 class="dsstep">${t("ds_step_teams")}</h2><div class="banner info row">${ico("clock")}<span style="flex:1">${t(dsClosed(ev)?"ds_r4_closed":"ds_r4_open",{d:esc(dsCloseLbl(ev))})}</span></div>`;
  const pend=Object.entries(su).filter(([mid,s])=>s.self&&s.status==="pending");
  const attEvs=S.isAdmin?dsAttEvents():[];   // 5 dernières semaines : no-show / inscriptions de chaque joueur
  if(S.edit){
    h+=`<div class="card" style="border-top:3px solid var(--sand)"><h2>${t("rv_title")} <span class="chip">${pend.length}</span><span class="spacer"></span>${pend.length>1?`<button class="btn sm pri" data-act="revAll">${t("rv_all")}</button>`:""}</h2>`;
    if(!pend.length) h+=`<p class="muted small" style="margin:0">${t("rv_none")}</p>`;
    for(const [mid,s] of pend.sort((a,b)=>(Number(S.members[b[0]].power)||0)-(Number(S.members[a[0]].power)||0))){
      h+=`<div class="mrow"><span class="nm">${esc(mname(mid))} <span class="muted small">${fmt(S.members[mid].power)}</span>${dsAbsChip(mid,attEvs)}</span>
        <span class="chip ${s.pref==="A"||s.pref==="B"?s.pref:""}">${esc(prefLabel(s.pref))}</span>${roleChip(s.role)}${s.note?`<span class="muted small">« ${esc(s.note)} »</span>`:""}
        <button class="btn sm pri" data-act="rev" data-m="${esc(mid)}" data-st="ok">${t("validate")}</button>
        <button class="btn sm danger" data-act="rev" data-m="${esc(mid)}" data-st="no">${t("refuse")}</button></div>`;
    }
    h+=`</div>`;
  }

  const all=membersList(true);
  const c={A:0,B:0,AB:0,X:0,pend:0,none:0};
  for(const m of all){ const s=su[m.id]; const k=!s?"none":s.status==="ok"?s.pref:s.status==="pending"?"pend":"none"; c[k]=(c[k]||0)+1; }
  h+=`<div class="card"><details ${S.edit?"open":""}><summary><b class="sumtitle">${t("su_title")}</b> — ${t("su_counts",{a:c.A,b:c.B,ab:c.AB,x:c.X,p:c.pend,n:c.none})}</summary><p class="muted small">${t("su_help")}</p>`;
  if(all.length){
    h+=`<div class="tbl-wrap"><table><tr><th>${t("member")}</th><th class="n">${t("th_power")}</th><th>${t("th_avail")}</th><th>${t("th_remark")}</th></tr>`;
    for(const m of [...all].sort((a,b)=>(Number(b.power)||0)-(Number(a.power)||0))){
      const s=su[m.id]||{};
      h+=`<tr><td>${esc(m.name)} ${roleChip(s.role)} ${s.self?stChip(s.status):""}${S.edit?dsAbsChip(m.id,attEvs):""}</td><td class="n">${fmt(m.power)}</td>
        <td><div class="pill-set">${prefButtons(s.pref||"",m.id)}</div></td>
        <td>${S.edit?`<input id="sn_${esc(m.id)}" data-act="suNote" data-m="${esc(m.id)}" value="${esc(s.note||"")}" style="width:170px">`:esc(s.note||"")}</td></tr>`;
    }
    h+=`</table></div>`;
  }
  h+=`</details></div>`;

  const cutComp=h.length;   // début de la composition (onglet « Composition des équipes » chez les R4/R5)
  const as=ev.assign||{};
  const team=(T)=>Object.entries(as).filter(([mid,a])=>a&&a.team===T&&S.members[mid]).map(([mid,a])=>({mid,...a,power:Number(S.members[mid].power)||0})).sort((a,b)=>(a.role==="sub")-(b.role==="sub")||b.power-a.power);
  const pool=Object.entries(su).filter(([mid,s])=>isIn(s) && S.members[mid] && !(as[mid]&&as[mid].team)).map(([mid,s])=>({mid,pref:s.pref,role:s.role,power:Number(S.members[mid].power)||0})).sort((a,b)=>b.power-a.power);
  // R4/R5 : 1re section « Attribution » (joueurs à placer), puis une section par équipe ; membres : bloc pliable
  h+=(S.edit?`<section class="card"><h2>${t("comp_s1")}</h2>`:`<details class="card" data-fold="dsComp" ${foldOpen("dsComp")}><summary><span class="sumtitle">${t("comp_title")}</span></summary>`)+`
    ${S.edit?`<div class="row" style="margin-bottom:8px"><button class="btn pri" data-act="autoDispatch">${t("auto_dispatch")}</button><button class="btn" data-act="autoZones">${t("auto_zones")}</button></div>`:""}
    <p class="muted small" style="margin-top:0">${S.edit?t("comp_help_admin",{m:S.settings.dsMain,s:S.settings.dsSubs}):t("comp_help_ro")}</p>`;
  if(pool.length) h+=`<h3>${t("pool_title",{n:pool.length})}</h3>${pool.map(x=>`<div class="mrow"><span class="nm">${esc(mname(x.mid))} <span class="chip ${x.pref==="AB"?"":x.pref}">${esc(prefLabel(x.pref))}</span> ${roleChip(x.role)}${S.edit?dsAbsChip(x.mid,attEvs):""}</span><span class="muted small">${fmt(x.power)}</span>${S.edit?`<button class="btn sm" data-act="put" data-m="${esc(x.mid)}" data-t="A">→ A</button><button class="btn sm" data-act="put" data-m="${esc(x.mid)}" data-t="B">→ B</button>`:""}</div>`).join("")}`;
  if(S.edit && !pool.length) h+=`<p class="muted" style="margin:0">${t("comp_pool_empty")}</p>`;
  if(S.edit) h+=`</section>`;
  h+=`<div class="grid2" style="margin-top:10px">`;
  for(const T of ["A","B"]){
    const tm=team(T); const main=tm.filter(x=>x.role!=="sub"), subs=tm.filter(x=>x.role==="sub");
    const pw=main.reduce((a,x)=>a+x.power,0);
    h+=`<div class="card team ${T}" style="margin:0"><h2>${t("team",{t:T})} <span class="cnt">${esc(ev["time"+T]?stClock(ev.date,ev["time"+T]):"")}${ev["opp"+T]?" · vs "+esc(ev["opp"+T]):""}</span><span class="spacer"></span><span class="cnt ${main.length>S.settings.dsMain?"over":""}">${main.length}/${S.settings.dsMain} ${t("tit_short")}</span><span class="cnt ${subs.length>S.settings.dsSubs?"over":""}">${subs.length}/${S.settings.dsSubs} ${t("sub_short")}</span></h2>
      <div class="muted small">${t("main_power")} <b>${fmt(pw)}</b>${S.isAdmin&&tm.some(x=>x.absent)?` · <span class="chip bad">${t("ds_absent_n",{n:tm.filter(x=>x.absent).length})}</span>`:""}</div>`;
    for(const [lab,arr] of [[t("mains"),main],[t("subs"),subs]]){
      h+=`<h3>${lab}</h3>`;
      if(!arr.length) h+=`<div class="muted small">—</div>`;
      for(const x of arr){
        const ab=S.isAdmin&&x.absent;
        h+=`<div class="mrow ${ab?"absent":""}"><span class="nm">${esc(mname(x.mid))} <span class="muted small">${fmt(x.power)}</span>${ab&&!S.edit?` <span class="chip bad">${t("ds_absent")}</span>`:""}${S.edit?dsAbsChip(x.mid,attEvs):""}</span>`;
        if(S.edit){
          h+=`<select id="z_${esc(x.mid)}" data-act="zone" data-m="${esc(x.mid)}"><option value="">${t("post_ph")}</option>${S.settings.buildings.map(b=>`<option value="${esc(b.n)}" ${x.zone===b.n?"selected":""}>${esc(tb(b.n))}</option>`).join("")}</select>
            <button class="btn sm" data-act="role" data-m="${esc(x.mid)}" title="${esc(t("role_tt"))}">${x.role==="sub"?t("to_main"):t("to_sub")}</button>
            <button class="btn sm absbtn" data-act="dsAbsent" data-m="${esc(x.mid)}" aria-pressed="${!!x.absent}" title="${esc(t("ds_absent_tt"))}">${t("ds_absent")}</button>
            <button class="btn sm" data-act="put" data-m="${esc(x.mid)}" data-t="${T==="A"?"B":"A"}" title="${esc(t("swap_tt"))}">⇄</button>
            <button class="btn sm danger" data-act="put" data-m="${esc(x.mid)}" data-t="" title="${esc(t("remove_tt"))}">✕</button>`;
        } else if(x.zone) h+=`<span class="chip">${esc(tb(x.zone))}</span>`;
        h+=`</div>`;
      }
    }
    h+=`</div>`;
  }
  h+=S.edit?`</div>`:`</div></details>`;
  // découpage des onglets R4/R5 : Préparation = instance + votes et disponibilités ; Composition = instance + attribution + équipes
  if(dsVw==="prep") return h.slice(0,cutComp);
  if(dsVw==="comp") return h.slice(0,cut)+h.slice(cutComp);
  if(dsVw==="strat") h=h.slice(0,cut);

  // carte et stratégie : une équipe à la fois (bascule A / B commune)
  h+=dsTeamSwitch(ev)+dsMap(ev);
  h+=`<details class="card" data-fold="dsStrat" ${foldOpen("dsStrat")}><summary><span class="sumtitle">${t("strat_title")} · <span class="dsteamlbl ${dsTeamV(ev)}">${t("team",{t:dsTeamV(ev)})}</span></span></summary><div>`;
  for(const T of [dsTeamV(ev)]){
    const tm=team(T).filter(x=>x.role!=="sub");
    h+=`<div><h3 style="color:var(--${T})">${t("team_posts",{t:T})}</h3><div class="bld">`;
    for(const b of S.settings.buildings){
      const who=tm.filter(x=>x.zone===b.n);
      // tous les postes restent visibles, même de capacité 0 (ex. Silo nucléaire, ouvert en fin de partie)
      h+=`<div><span class="need ${b.c&&who.length<b.c?"over":"muted"}">${who.length}/${b.c||0}</span><div class="bn">${esc(tb(b.n))}</div>${bldFx(b.n)}${who.map(x=>esc(mname(x.mid))).join(", ")||`<span class="muted small">${t("nobody")}</span>`}</div>`;
    }
    const free=tm.filter(x=>!x.zone);
    if(free.length) h+=`<div><div class="bn">${t("no_post")}</div>${free.map(x=>esc(mname(x.mid))).join(", ")}</div>`;
    h+=`</div>`;
    const plan=(ev.plan&&ev.plan[T])||{};
    S.settings.phases.forEach((ph,i)=>{
      h+=`<label class="small muted" style="display:block;margin-top:8px">${esc(tb(ph))}</label><textarea id="pl_${T}_${i}" data-act="plan" data-t="${T}" data-i="${i}" rows="2" ${dis()} placeholder="${S.edit?esc(t("plan_ph")):""}">${esc(plan["p"+i]||"")}</textarea>`;
    });
    h+=`<label class="small muted" style="display:block;margin-top:8px">${t("result")}</label><input id="res_${T}" data-act="dsRes" data-t="${T}" value="${esc((ev.result&&ev.result[T])||"")}" placeholder="${S.edit?esc(t("result_ph")):""}" style="width:100%" ${dis()}></div>`;
  }
  h+=`</div></details>`;
  return h;
}
/* ---------- Desert Storm, vue Résultats (R4/R5) : équipe A/B, score individuel, no-show ---------- */
function dsResults(ev){
  const as=ev.assign||{}, attEvs=dsAttEvents();
  const rows=Object.entries(as).filter(([mid,a])=>a&&a.team&&S.members[mid]).map(([mid,a])=>({mid,...a,name:mname(mid)}))
    .sort((x,y)=>x.team.localeCompare(y.team)||(x.role==="sub")-(y.role==="sub")||x.name.localeCompare(y.name,undefined,{sensitivity:"base"}));
  let h=`<div class="card"><h2>${t("ds_view_res")}</h2><p class="muted small" style="margin-top:0">${t("dsr_help")}</p>`;
  // totaux par équipe (scores saisis, no-shows)
  h+=`<div class="kpis">${["A","B"].map(T=>{ const tm=rows.filter(r=>r.team===T), sum=tm.reduce((a,r)=>a+(r.absent?0:Number(r.score)||0),0), ns=tm.filter(r=>r.absent).length, nf=tm.filter(r=>r.score!=null||r.absent).length;
    const oc=(ev.outcome||{})[T]||"";
    return `<div class="kpi team ${T}"><div class="v">${sum?fmtDmg(sum):"—"}</div><div class="l">${t("team",{t:T})}${ev["opp"+T]?" · vs "+esc(ev["opp"+T]):""}</div><div class="small muted">${t("dsr_kpi",{n:tm.length,f:nf})}${ns?` · <span class="bad">${t("dsr_ns_n",{n:ns})}</span>`:""}</div>
      <div class="row" style="margin-top:8px;gap:6px"><label class="small muted" for="dsOc${T}">${t("ds_outcome")}</label><select id="dsOc${T}" data-act="dsF" data-f="outcome${T}" class="${oc==="W"?"ocw":oc==="L"?"ocl":""}"><option value="">—</option><option value="W" ${oc==="W"?"selected":""}>${t("ds_win")}</option><option value="L" ${oc==="L"?"selected":""}>${t("ds_loss")}</option></select></div></div>`; }).join("")}</div>`;
  if(!rows.length) h+=`<div class="empty">${t("dsr_none")}</div>`;
  else{
    h+=`<div class="tbl-wrap"><table class="restbl dsres"><tr><th>${t("member")}</th><th>${t("dsr_team")}</th><th class="n">${t("dsr_score")}</th><th>${t("dsr_noshow")}</th></tr>`;
    for(const r of rows){ const id=esc(r.mid);
      h+=`<tr class="${r.absent?"absent":""}"><td>${esc(r.name)}${r.role==="sub"?` <span class="muted small">${t("sub_short")}</span>`:""}${dsAbsChip(r.mid,attEvs)}</td>
        <td><select id="dt_${id}" data-act="dsTeam" data-m="${id}" aria-label="${esc(t("dsr_team")+" — "+r.name)}">${["A","B"].map(T=>`<option value="${T}" ${r.team===T?"selected":""}>${T}</option>`).join("")}<option value="">${t("dsr_remove")}</option></select></td>
        <td class="n"><input class="cell" id="dsc_${id}" data-act="dsScore" data-m="${id}" value="${r.score!=null?fmt(r.score):""}" inputmode="decimal" placeholder="—" aria-label="${esc(t("dsr_score")+" — "+r.name)}" ${r.absent?"disabled":""}></td>
        <td><label class="dsns"><input type="checkbox" id="dns_${id}" data-act="dsNoShow" data-m="${id}" ${r.absent?"checked":""}> <span class="${r.absent?"bad":"muted"} small">${t("dsr_noshow")}</span></label></td></tr>`; }
    h+=`</table></div>`;
  }
  // ajouter un joueur venu sans être affecté
  const free=membersList(true).filter(m=>!(as[m.id]&&as[m.id].team));
  if(free.length) h+=`<div class="row" style="margin-top:10px"><label for="dsAddSel" class="small muted">${t("dsr_add")}</label>
    <select id="dsAddSel"><option value="">${t("dsr_add_ph")}</option>${free.map(m=>{ const r=dsRatio(m.id,attEvs); return `<option value="${esc(m.id)}">${esc(m.name)}${r.n?` — ${r.abs}/${r.n}`:""}</option>`; }).join("")}</select>
    <button class="btn sm" data-act="dsAdd" data-t="A">→ A</button><button class="btn sm" data-act="dsAdd" data-t="B">→ B</button></div>`;
  return h+`</div>`;
}
/* ---------- Desert Storm, onglet Historique (R4/R5) : résultats individuels ou bilan des équipes ---------- */
const DSH_PER=[["5",5],["10",10],["all",0]];
// événements passés (ou du jour) sur n semaines (0 = tous), du plus ancien au plus récent
function dsHistEvents(weeks){ const today=todayIso(), from=weeks?isoDay(tDate(weekShift(THIS_WEEK,-(weeks-1)),0)):"";
  return dsList().filter(e=>e.date&&e.date<=today&&(!from||e.date>=from)).reverse(); }
function dsHistory(){
  const vw=S.ui.dshView||"ind", per=S.ui.dshPer||"5", wk=(DSH_PER.find(x=>x[0]===per)||DSH_PER[0])[1], evs=dsHistEvents(wk);
  let h=`<section class="card"><h2>${t("ds_tab_hist")}</h2>
    <div class="row" style="gap:6px;margin-bottom:10px"><div class="row dsview" role="group" aria-label="${esc(t("ds_tab_hist"))}" style="gap:6px">${[["ind","dsh_ind"],["team","dsh_team"]].map(([k,l])=>`<button type="button" class="btn sm" data-act="dshView" data-v="${k}" aria-pressed="${vw===k}">${t(l)}</button>`).join("")}</div>
    <span class="spacer"></span><label class="small muted" for="dshPer">${t("dsh_period")}</label><select id="dshPer" data-act="dshPer">${DSH_PER.map(([k])=>`<option value="${k}" ${per===k?"selected":""}>${t("dsh_p_"+k)}</option>`).join("")}</select></div>`;
  if(!evs.length) return h+`<p class="muted" style="margin:0">${t("dsh_none")}</p></section>`;
  if(vw==="team"){
    // bilan par équipe : victoires / matchs (matchs = issue renseignée), puis le détail de chaque Desert Storm
    h+=`<div class="kpis">${["A","B"].map(T=>{ const n=evs.filter(e=>(e.outcome||{})[T]).length, w=evs.filter(e=>(e.outcome||{})[T]==="W").length;
      return `<div class="kpi team ${T}"><div class="v">${w} / ${n}</div><div class="l">${t("team",{t:T})} · ${t("dsh_wins_l")}</div>${n?`<div class="small muted">${Math.round(w*100/n)} %</div>`:""}</div>`; }).join("")}</div>`;
    const cell=(e,T)=>{ const as=e.assign||{}, tm=Object.values(as).filter(a=>a&&a.team===T), sc=tm.reduce((x,a)=>x+(a.absent?0:Number(a.score)||0),0), oc=(e.outcome||{})[T]||"";
      return `<td>${e["opp"+T]?esc(e["opp"+T]):`<span class="muted">—</span>`}</td><td class="n">${sc?fmtDmg(sc):"—"}</td><td>${oc==="W"?`<span class="chip ok">${t("ds_win")}</span>`:oc==="L"?`<span class="chip bad">${t("ds_loss")}</span>`:`<span class="muted">—</span>`}</td>`; };
    h+=`<div class="tbl-wrap"><table class="restbl"><tr><th>${t("dsh_date")}</th><th>${t("dsh_opp")} A</th><th class="n">${t("dsh_total")} A</th><th>${t("ds_outcome")} A</th><th>${t("dsh_opp")} B</th><th class="n">${t("dsh_total")} B</th><th>${t("ds_outcome")} B</th></tr>
      ${evs.slice().reverse().map(e=>`<tr><td>${esc(ddmmIso(e.date))}</td>${cell(e,"A")}${cell(e,"B")}</tr>`).join("")}</table></div>`;
    return h+`<p class="hint" style="margin-bottom:0">${t("dsh_team_hint")}</p></section>`;
  }
  // résultats individuels : score de chaque Desert Storm (NS = no-show, vide = pas affecté), moyenne, no-show / inscriptions
  const rows=membersList(true).map(m=>{ const c=evs.map(e=>{ const a=(e.assign||{})[m.id]; return a&&a.team?{ns:!!a.absent,sc:a.score!=null?Number(a.score):null,team:a.team}:null; });
    const sc=c.filter(x=>x&&!x.ns&&x.sc!=null).map(x=>x.sc), ins=c.filter(Boolean).length, ns=c.filter(x=>x&&x.ns).length;
    return {m,c,avg:sc.length?sc.reduce((a,b)=>a+b,0)/sc.length:null,ins,ns}; }).filter(r=>r.ins)
    .sort((a,b)=>(b.avg??-1)-(a.avg??-1)||(a.m.name||"").localeCompare(b.m.name||"",undefined,{sensitivity:"base"}));
  if(!rows.length) return h+`<p class="muted" style="margin:0">${t("dsh_none_ind")}</p></section>`;
  h+=`<p class="muted small" style="margin-top:0">${t("dsh_legend")}</p><div class="tbl-wrap"><table class="restbl atttbl"><tr><th>${t("member")}</th>${evs.map(e=>`<th class="n">${esc(ddmmIso(e.date))}</th>`).join("")}<th class="n">${t("dsh_avg")}</th><th class="n" title="${esc(t("att_col_ratio_tt"))}">${t("att_col_ratio")}</th></tr>`;
  for(const r of rows) h+=`<tr class="${r.m.id===meId()?"merow":""}"><td>${esc(r.m.name)}${rankChip(r.m)}</td>${r.c.map(x=>`<td class="n">${!x?"":x.ns?`<span class="chip bad" title="${esc(t("dsr_noshow"))}">NS</span>`:x.sc!=null?`<span title="${esc(t("team",{t:x.team}))}">${fmtDmg(x.sc)}</span>`:`<span class="muted" title="${esc(t("dsh_noscore"))}">·</span>`}</td>`).join("")}
    <td class="n"><b>${r.avg!=null?fmtDmg(r.avg):"—"}</b></td><td class="n"><span class="${r.ns?"bad":"muted"}">${r.ns}/${r.ins}</span></td></tr>`;
  return h+`</table></div></section>`;
}
/* ---------- Présence Desert Storm : fenêtre glissante des 5 dernières semaines (R4/R5) ---------- */
const DS_ATT_WEEKS = 5;
// événements passés (ou du jour) des 5 dernières semaines, du plus ancien au plus récent
function dsAttEvents(){ const from=isoDay(tDate(weekShift(THIS_WEEK,-(DS_ATT_WEEKS-1)),0)), today=todayIso();
  return dsList().filter(e=>e.date&&e.date>=from&&e.date<=today).reverse(); }
// case d'un joueur pour un événement : null = pas affecté (vide), 0 = affecté mais pas venu, 1 = venu
function dsAttCell(ev,mid){ const a=(ev.assign||{})[mid]; return a&&a.team ? (a.absent?0:1) : null; }
function dsAbsCount(mid,evs=dsAttEvents()){ return evs.filter(e=>dsAttCell(e,mid)===0).length; }
// « no-show / inscriptions » sur les 5 dernières semaines (inscription = affecté à une équipe) ; rien si jamais inscrit
function dsRatio(mid,evs=dsAttEvents()){ const c=evs.map(e=>dsAttCell(e,mid)).filter(x=>x!==null); return {abs:c.filter(x=>x===0).length,n:c.length}; }
function dsAbsChip(mid,evs){ if(!S.isAdmin) return ""; const r=dsRatio(mid,evs); if(!r.n) return "";
  return ` <span class="chip ${r.abs?"bad":""} dsratio" title="${esc(t("att_ratio_tt",{a:r.abs,n:r.n,w:DS_ATT_WEEKS}))}" aria-label="${esc(t("att_ratio_tt",{a:r.abs,n:r.n,w:DS_ATT_WEEKS}))}">${r.abs}/${r.n}</span>`; }
function dsAttendance(full){
  if(!S.isAdmin) return "";
  const evs=dsAttEvents(), open=full||!!S.ui.dsAtt;
  const rows=membersList(true).map(m=>{ const c=evs.map(e=>dsAttCell(e,m.id));
    return {m,c,abs:c.filter(x=>x===0).length,pres:c.filter(x=>x===1).length}; })
    .sort((a,b)=>b.abs-a.abs||b.pres-a.pres||(a.m.name||"").localeCompare(b.m.name||""));
  const nAbs=rows.filter(r=>r.abs).length;
  const sum=!evs.length?`<span class="muted">${t("att_none")}</span>`
    :`${t("att_sum",{e:evs.length})}${nAbs?` · <span class="bad">${t("att_sum_abs",{n:nAbs})}</span>`:""}`;
  let h=full ? `<section class="card"><h2>${t("att_title",{w:DS_ATT_WEEKS})}</h2><p class="small" style="margin-top:0">${sum}</p><div>`
    : `<section class="racc ${open?"open":""}"><div class="racc-h"><button class="racc-tg" data-act="dsAtt" aria-expanded="${open}"><span class="chev" aria-hidden="true">${ico("next")}</span><span class="racc-t">${t("att_title",{w:DS_ATT_WEEKS})}</span><span class="racc-sum">${sum}</span></button></div>`;
  if(open){
    h+=`<div class="racc-b">`;
    if(!evs.length) h+=`<p class="muted">${t("att_none")}</p>`;
    else {
      h+=`<p class="muted small">${t("att_legend")}</p><div class="tbl-wrap"><table class="restbl atttbl"><tr><th>${t("member")}</th>${evs.map(e=>`<th class="n">${esc(ddmmIso(e.date))}</th>`).join("")}<th class="n">${t("att_col_abs")}</th><th class="n" title="${esc(t("att_col_ratio_tt"))}">${t("att_col_ratio")}</th></tr>`;
      for(const r of rows){
        h+=`<tr class="${r.m.id===meId()?"merow":""}"><td>${esc(r.m.name)}${rankChip(r.m)}</td>${r.c.map(x=>`<td class="n">${x===null?"":x===0?`<span class="chip bad">0</span>`:`<span class="chip ok">1</span>`}</td>`).join("")}<td class="n">${r.abs?`<b class="bad">${r.abs}</b>`:`<span class="muted">0</span>`}</td><td class="n">${r.abs+r.pres?`<span class="${r.abs?"bad":"muted"}">${r.abs}/${r.abs+r.pres}</span>`:""}</td></tr>`;
      }
      h+=`</table></div>`;
    }
    h+=`</div>`;
  }
  return h+`</section>`;
}
function dsMessage(ev,L){
  const as=ev.assign||{};
  let s=`⚔️ DESERT STORM — ${dsDate(ev.date,L)}\n`;
  for(const T of ["A","B"]){
    const tm=Object.entries(as).filter(([mid,a])=>a&&a.team===T&&S.members[mid]).map(([mid,a])=>({mid,...a,power:Number(S.members[mid].power)||0})).sort((a,b)=>b.power-a.power);
    const main=tm.filter(x=>x.role!=="sub"), subs=tm.filter(x=>x.role==="sub");
    s+=`\n━━ ${t("dm_team",{t:T},L)}${ev["time"+T]?" — "+ev["time"+T]+" ST":""}${ev["opp"+T]?" (vs "+ev["opp"+T]+")":""} ━━\n`;
    if(!tm.length){ s+=t("dm_tbd",{},L)+"\n"; continue; }
    const NP="__none__"; const byZ={}; for(const x of main){ const z=x.zone||NP; (byZ[z]=byZ[z]||[]).push(mname(x.mid,L)); }
    for(const b of [...S.settings.buildings.map(b=>b.n),NP]) if(byZ[b]) s+=`• ${b===NP?t("no_post",{},L):tb(b,L)} : ${byZ[b].join(", ")}\n`;
    if(subs.length) s+=`${t("dm_subs",{},L)} : ${subs.map(x=>mname(x.mid,L)).join(", ")}\n`;
    const plan=(ev.plan&&ev.plan[T])||{};
    S.settings.phases.forEach((ph,i)=>{ if(plan["p"+i]) s+=`${tb(ph,L)} : ${plan["p"+i]}\n`; });
  }
  s+="\n"+t("dm_end",{},L);
  return s;
}
// Répartition et placement calculés côté serveur (Rules::dispatch / Rules::zones)
async function autoDispatch(){
  const ev=S.ds[S.ui.dsId]; if(!ev) return;
  if(!Object.values(effSignups(ev)).some(isIn)){ toast(t("disp_none")); return; }
  if(Object.values(ev.assign||{}).some(a=>a&&a.team) && !(await confirmBox(t("disp_confirm")))) return;
  const r=await api("ds.dispatch",{event:S.ui.dsId});
  if(r) toast(t("disp_done",{a:r.a,b:r.b}),"ok");
}
async function autoZones(){
  if(!S.ds[S.ui.dsId]) return;
  const r=await api("ds.zones",{event:S.ui.dsId});
  if(r) toast(t("zones_done"),"ok");
}

/* ---------- Règles : modes des objectifs VS (nom + limite haute par jour), choisis ensuite chaque semaine dans Résultats ---------- */
function vsModesEditor(R){
  const D=S.ui.vsModesDraft||(S.ui.vsModesDraft=vsModesList().map(m=>({...m})));
  let h=`<div class="vsmodes"><h3>${t("vm_title")}</h3><p class="small muted" style="margin-top:0">${t("vm_help")}</p>`;
  if(!D.length) h+=`<p class="small muted">${t("vm_none")}</p>`;
  D.forEach((m,i)=>{ const mx=parseNum(String(m.max||"")); h+=`<div class="row vmrow"><input id="vmn_${i}" value="${esc(m.name||"")}" placeholder="${esc(t("vm_name_ph"))}" maxlength="40" aria-label="${esc(t("vm_name"))}" ${dis()}>
    <label class="small muted" for="vmx_${i}">${t("obj_max")}</label><input id="vmx_${i}" value="${m.max?fmt(mx||m.max):""}" placeholder="20M" style="width:100px" ${dis()}> <span class="muted small">/ ${t("obj_day")}</span>
    <button class="btn sm danger" data-act="vmDel" data-i="${i}" aria-label="${esc(t("delete"))}" ${dis()}>✕</button>${mx&&mx<R.min?`<span class="small bad">${t("obj_max_bad")}</span>`:""}</div>`; });
  h+=`<div class="row" style="margin-top:8px"><button class="btn sm" data-act="vmAdd" ${dis()}>${t("vm_add")}</button><button class="btn sm pri" data-act="vmSave" ${dis()}>${t("vm_save")}</button></div></div>`;
  return h;
}
// relit les champs de l'éditeur (avant ajout, suppression ou enregistrement)
function vmRead(){ const D=S.ui.vsModesDraft||[]; D.forEach((m,i)=>{ const n=document.getElementById("vmn_"+i), x=document.getElementById("vmx_"+i); if(n) m.name=n.value.trim(); if(x) m.max=x.value.trim(); }); return D; }
/* ---------- RÉGLAGES ---------- */
function vSettings(sec){
  const st=S.settings; const pct=Number(st.eligPct)||0;
  const lab=(x)=>`<label class="small muted" style="display:block;margin:10px 0 4px">${x}</label>`;
  let h="";
  if(sec==="vs"){ const R=rules(); const num=(id,f,v,w=80)=>`<input id="${id}" data-act="set" data-f="${f}" data-num="1" value="${v}" style="width:${w}px" ${dis()}>`;
    h+=`<div class="card" style="border-top:3px solid var(--olive)"><h2>🎯 ${t("obj_title")}</h2>
    <p class="small" style="margin-top:0">${t("obj_help")}</p>
    <div class="tbl-wrap"><table style="min-width:520px"><tr><th>${t("obj_crit")}</th><th>${t("obj_target")}</th><th class="n">${t("obj_req")}</th><th class="n">${t("obj_floor")}</th></tr>
      <tr><td><b>VS</b> <span class="muted small">${t("obj_vs_hint")}</span></td><td><input id="stMin" data-act="set" data-f="vsMin" data-num="1" value="${fmt(R.min)}" style="width:110px" ${dis()}> <span class="muted small">/ ${t("obj_day")}</span>
        <div class="small muted" style="margin-top:6px"><label for="stChests">${t("obj_chests")}</label> <input id="stChests" data-act="set" data-f="vsChests" data-num="1" value="${Number(st.vsChests??9)||""}" inputmode="numeric" maxlength="2" style="width:52px" ${dis()}></div></td><td class="n">${num("stVsReq","vsReq",R.vsReq,60)} %</td><td class="n">${num("stVsFl","vsFloor",R.vsFloor,60)} %</td></tr>
      <tr><td><b>${t("lbl_don")}</b> <span class="muted small">${t("obj_don_hint")}</span></td><td><input id="stDon" data-act="set" data-f="donMin" data-num="1" value="${R.dT?fmt(R.dT):""}" placeholder="50K" style="width:110px" ${dis()}> <span class="muted small">/ ${t("obj_week")}</span></td><td class="n">${num("stDonReq","donReq",R.donReq,60)} %</td><td class="n">${num("stDonFl","donFloor",R.donFloor,60)} %</td></tr>
    </table></div>
    ${vsModesEditor(R)}
    <div class="banner info" style="margin-top:10px;margin-bottom:0">📐 ${esc(ruleText())}<br><span class="small">${t("obj_example",{vs:Math.min(100,R.vsReq+(100-R.donReq)),d:R.donReq-(100-R.vsReq)>0?Math.max(0,R.donReq-(100-R.vsReq)):0})}</span></div></div>`; }
  if(sec==="trains") h+=`<div class="card" style="border-top:3px solid var(--sand)"><h2>${t("set_trains")}</h2>
    ${lab(t("set_vipmode"))}
    <select id="stVip" data-act="set" data-f="vipMode" ${dis()}><option value="next7" ${st.vipMode==="next7"?"selected":""}>${t("vip_next")}</option><option value="rotation" ${st.vipMode==="rotation"?"selected":""}>${t("vip_rot")}</option></select>
    ${lab(t("set_cond"))}
    <label><input type="checkbox" id="stAvoid" data-act="set" data-f="avoidRepeat" ${st.avoidRepeat?"checked":""} ${dis()}> ${t("set_avoid")}</label>
    <p class="muted small">${t("set_cond_help")}</p>
    <p class="muted small">${t("obj_see")}</p></div>`;
  if(sec==="ds") h+=`<div class="card"><h2>${t("set_ds_close")}</h2><div class="row">
      <select id="stCloseDay" data-act="set" data-f="dsCloseDay" aria-label="${esc(t("set_ds_close"))}">${[0,1,2,3,4,5,6].map(i=>`<option value="${i}" ${Number(st.dsCloseDay??3)===i?"selected":""}>${esc(dayName(new Date(Date.UTC(2026,10,22+i))))}</option>`).join("")}</select>
      <input type="time" id="stCloseTime" data-act="set" data-f="dsCloseTime" value="${esc(st.dsCloseTime||"20:00")}"></div>
      <p class="hint" style="margin-bottom:0">${t("set_ds_close_help",{tz:esc(S.tz||"")})}</p></div>`;
  if(sec==="ds") h+=`<div class="card" style="border-top:3px solid var(--B)"><h2>${t("set_ds")}</h2>
    <div class="row"><label>${t("set_main")}</label><input id="stMain" data-act="set" data-f="dsMain" data-num="1" value="${st.dsMain}" style="width:60px" ${dis()}>
    <label>${t("set_subs")}</label><input id="stSubs" data-act="set" data-f="dsSubs" data-num="1" value="${st.dsSubs}" style="width:60px" ${dis()}></div>
    <div class="grid2"><div>${lab(t("set_bld"))}
    <textarea id="stBld" rows="11" ${dis()}>${esc(st.buildings.map(b=>`${tb(b.n)} ; ${b.c}`).join("\n"))}</textarea></div>
    <div>${lab(t("set_ph"))}
    <textarea id="stPh" rows="4" ${dis()}>${esc(st.phases.map(p=>tb(p)).join("\n"))}</textarea></div></div>
    ${S.edit?`<div class="row" style="margin-top:8px"><button class="btn pri" data-act="saveLists">${t("set_save_lists")}</button></div>`:""}</div>`;
  return h;
}
// à l'enregistrement : un nom affiché traduit qui correspond à un nom par défaut garde sa clé française
function untb(name){
  for(const base of Object.keys(BLD_T)){
    for(const tr of [base,...Object.values(BLD_T[base])]){
      if(name===tr) return base;
      if(name.startsWith(tr+" ") && /^ [IVX]+$/.test(name.slice(tr.length))) return base+name.slice(tr.length);
    }
  }
  return name;
}

/* ================= événements ================= */
const wkP = () => ({week:S.ui.week});
// le menu du compte se ferme au clic ailleurs et à chaque changement de page
document.addEventListener("click",e=>{ if(S.ui.menu && !e.target.closest("#meChip")){ S.ui.menu=false; renderChrome(); } },true);
document.addEventListener("click",e=>{ if(S.ui.nav && !e.target.closest("#navBurger")){ S.ui.nav=false; renderChrome(); } },true);
document.addEventListener("click",e=>{ if(S.ui.rfHelp && !e.target.closest(".infowrap")){ S.ui.rfHelp=false; render(); } },true);
document.addEventListener("keydown",e=>{ if(e.key==="Escape" && S.ui.rfHelp){ S.ui.rfHelp=false; render(); document.querySelector(".infobtn")?.focus(); } });
document.addEventListener("click",e=>{ if(S.ui.big && !e.target.closest("#bigMenu")){ S.ui.big=false; renderChrome(); } },true);
document.addEventListener("keydown",e=>{ if(e.key==="Escape" && S.ui.big){ S.ui.big=false; renderChrome(); document.querySelector("#bigMenu .iconbtn")?.focus(); } });
document.addEventListener("keydown",e=>{ if(e.key==="Escape" && S.ui.memEdit && !document.querySelector(".modal-bg:not(.memfs)")){ document.querySelector('[data-act="memEditClose"]')?.click(); } });
document.addEventListener("keydown",e=>{ if(e.key==="Escape" && S.ui.nav){ S.ui.nav=false; renderChrome(); document.querySelector("#navBurger .iconbtn")?.focus(); } });
// retour en portrait : on referme le menu burger
matchMedia("(orientation:landscape) and (max-height:540px)").addEventListener?.("change",e=>{ if(!e.matches && S.ui.nav){ S.ui.nav=false; renderChrome(); } });
function fromHash(){
  let h=location.hash.slice(1);
  if(h.startsWith("invite=")) return;
  // anciennes adresses (onglet Configuration)
  const legacy={semaine:"accueil",alliance:"train",trains:"train",prevision:"train",resultats:"vs",membres:"r45-membres",reglages:"r45-identite",config:"r45-membres","config-membres":"r45-membres","config-alliance":"r45-identite","config-vs":"r45-regles","config-trains":"r45-regles","config-ds":"r45-regles"};
  h=legacy[h]||h;
  if(h.startsWith("r45-")){ const c=h.slice(4); if(R45.some(x=>x[0]===c)){ S.space="r45"; S.ui.r45=r45Allowed(c)?c:"trains"; } }
  else if(TABS.some(x=>x[0]===h)){ S.space="public"; S.ui.tab=h; }
  S.ui.menu=false; S.ui.nav=false;
  window.scrollTo(0,0);
  render();
}
window.addEventListener("hashchange",fromHash);

document.addEventListener("click",async e=>{
  const b=e.target.closest("[data-act]"); if(!b||b.tagName==="SELECT"||b.tagName==="INPUT"||b.tagName==="TEXTAREA") return;
  const a=b.dataset.act;
  if(a==="wk"){ S.ui[b.dataset.k]=weekShift(S.ui[b.dataset.k],Number(b.dataset.n)); clampWeek(); S.ui.bookDay=null; render(); }
  else if(a==="wk0"){ S.ui[b.dataset.k]=THIS_WEEK; S.ui.bookDay=null; render(); }
  else if(a==="copy"){ copyText(document.getElementById(b.dataset.src).value); }
  else if(a==="go"){ if(b.dataset.day!=null) S.ui.bookDay=Number(b.dataset.day); location.hash=b.dataset.tab; if(b.dataset.book||b.dataset.day!=null) setTimeout(()=>{ const g=document.querySelector(".bookgrid"); if(g) g.closest(".card").scrollIntoView({behavior:"smooth"}); },80); }
  else if(a==="goWeek"){ S.ui.week=weekShift(S.ui.week,Number(b.dataset.n)); S.ui.bookDay=null; if(location.hash==="#"+b.dataset.tab) render(); else location.hash=b.dataset.tab; }
  else if(a==="rSort"){ const k=b.dataset.k, cur=S.ui.rSort||{k:"rank",dir:1}; S.ui.rSort = cur.k===k?{k,dir:-cur.dir}:{k,dir:(k==="name"||k==="rank")?1:-1}; render(); }
  else if(a==="rReset"){ S.ui.rSort=null; S.ui.rFilter=""; S.ui.rQuick="all"; render(); }
  else if(a==="rfHelp"){ S.ui.rfHelp=!S.ui.rfHelp; render(); }
  else if(a==="cfgGo"){ location.hash="r45-"+b.dataset.c; }
  else if(a==="fixSave"){ await fixSubmit([Number(b.dataset.i)]); }
  else if(a==="fixAll"){ await fixSubmit((S.ui.bulkFail||[]).map((f,i)=>i)); }
  else if(a==="fixDrop"){ S.ui.bulkFail=[]; render(); }
  else if(a==="fixSug"){ const f=(S.ui.bulkFail||[])[Number(b.dataset.i)]; if(f){ f.name=b.dataset.name; render(); } }
  else if(a==="goRbWeek"){ S.ui.week=b.dataset.w; if(location.hash!=="#r45-resultats") location.hash="r45-resultats"; else render(); }
  else if(a==="lockSlot"){
    const sl=b.dataset.s, wk=S.ui.week, L=lockOf(wk,sl), lbl=slotLbl(wk,sl);
    if(L){ if(!(await confirmBox(t("unlock_confirm",{d:lbl})))) return; }
    else if(!(await confirmBox(t("lock_confirm",{d:lbl})))) return;
    const r=await api("results.lock",{week:wk,slot:sl,on:!L}); if(r) toast(t(L?"unlock_done":"lock_done",{d:lbl}),"ok");
  }
  else if(a==="auMore"){ auditLoad(true); }
  else if(a==="auSearch"){ const A=S.ui.audit||{}; A.q=(document.getElementById("auQ")||{}).value||""; A.loaded=false; A.rows=[]; auditLoad(false); }
  else if(a==="vsDay"){ const i=Number(b.dataset.i); S.ui.vsDay = S.ui.vsDay===i ? -1 : i; render(); }
  else if(a==="bookDay"){ S.ui.bookDay=Number(b.dataset.i); render(); }
  else if(a==="impStart"){ const r=await api("impersonate.start",{member:b.dataset.m}); if(r){ S.space="public"; S.ui.tab="accueil"; history.replaceState(null,"","#accueil"); render(); window.scrollTo(0,0); } }
  else if(a==="impStop"){ const r=await api("impersonate.stop",{}); if(r){ location.hash="r45-membres"; } }
  else if(a==="tzToggle"){ savePrefs({mode:isST()?"local":"st"}); }
  else if(a==="menu"){ S.ui.menu=!S.ui.menu; renderChrome(); }
  else if(a==="menuClose"){ S.ui.menu=false; }
  else if(a==="navMenu"){ S.ui.nav=!S.ui.nav; S.ui.menu=false; renderChrome(); }
  else if(a==="navClose"){ S.ui.nav=false; renderChrome(); }
  else if(a==="bigMenu"){ S.ui.big=!S.ui.big; S.ui.menu=false; S.ui.nav=false; renderChrome(); }
  else if(a==="bigClose"){ S.ui.big=false; renderChrome(); }
  else if(a==="pwaInstall"){ const ev=PWA.evt; PWA.evt=null; renderChrome(); if(ev){ ev.prompt(); try{ const c=await ev.userChoice; if(c&&c.outcome==="accepted") toast(t("pwa_installed"),"ok"); }catch(_){} } }
  else if(a==="pwaReload"){ location.reload(); }
  else if(a==="pwaIosHide"){ try{ localStorage.setItem("lw_ios_hint","0"); }catch(_){} render(); }
  else if(a==="logout"){ try{ await http("logout",{}); }catch(_){}
    // on oublie tout ce qui concerne l'alliance (l'écran de connexion ne montre que le logo)
    Object.assign(S,{me:null,ready:false,auth:{mode:"login"},members:{},weeks:{},ds:{},groups:{},notes:{},accounts:{users:[],invites:{}},space:"public"});
    S.settings={...DEFAULT_SETTINGS,color:S.settings.color}; S.ui.tab="accueil";
    history.replaceState(null,"",location.pathname); render(); }
  else if(a==="pwPeek"){ const i=document.getElementById(b.dataset.for); if(i){ pwMask(i,i.type==="password"); i.focus(); } }
  else if(a==="toLogin"){ history.replaceState(null,"",location.pathname); S.auth={mode:"login"}; render(); }
  else if(a==="copyInv"){ copyText(document.getElementById("invLink").value); }
  else if(a==="closeInv"){ S.ui.invite=null; render(); }
  else if(a==="selfPref"||a==="selfRole"){
    if(a==="selfPref") S.ui.selfPref=b.dataset.p; else S.ui.selfRole=b.dataset.r;
    b.parentElement.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
    const ev=S.ds[S.ui.dsId]||{}, mine=effSignups(ev)[meId()]||{};
    const pref=S.ui.selfPref||mine.pref||"", role=S.ui.selfRole||mine.role||"";
    const rs=document.querySelector(".roleset"); if(rs) rs.hidden = pref==="X";
    const sb=document.getElementById("selfSaveBtn"); if(sb) sb.disabled=!selfReady(pref,role);
  }
  else if(a==="selfSave"){
    const mine=effSignups(S.ds[S.ui.dsId]||{})[meId()]||{};
    const pref=S.ui.selfPref||mine.pref, role=S.ui.selfRole||mine.role||"";
    if(!pref){ toast(t("pick_pref")); return; }
    if(!selfReady(pref,role)){ toast(t("pick_role")); return; }
    const r=await api("ds.self",{event:S.ui.dsId,pref,role:pref==="X"?"":role,note:document.getElementById("myNote").value.slice(0,200)});
    if(r){ S.ui.selfPref=null; S.ui.selfRole=null; render(); toast(t("signup_saved"),"ok"); }
  }
  else if(!S.isAdmin) return;
  else if(a==="genTrain") genTrain(false);
  else if(a==="genNext") genTrain(true);
  else if(a==="trainPub"){
    const on=b.dataset.on==="1";
    if(!on && !(await confirmBox(t("pub_undo_confirm")))) return;
    const r=await api("train.publish",{week:b.dataset.w,on});
    if(r) toast(on?t("pub_done"):t("pub_undone"),"ok");
  }
  else if(a==="annAdd"){
    const txt=document.getElementById("annText").value.trim(); if(!txt){ toast(t("ann_empty")); return; }
    const day=document.getElementById("annDay").value, aud=S.ui.annAud||"all", targets=aud==="all"?[]:[...(S.ui.annSel||[])];
    if(aud!=="all" && !targets.length){ toast(t("aud_pick")); return; }
    const r=await api("ann.add",{...wkP(),text:txt.slice(0,400),day:day===""?null:Number(day),imp:document.getElementById("annImp").checked,aud,targets});
    if(r){ S.ui.annText=""; S.ui.annSel=new Set(); S.ui.annImp=false; S.ui.annDay=""; render(); toast(t("ann_sent"),"ok"); }
  }
  else if(a==="annAud"){ annKeep(); if(S.ui.annAud!==b.dataset.k){ S.ui.annAud=b.dataset.k; S.ui.annSel=new Set(); S.ui.annQ=""; } render(); }
  else if(a==="grpAdd"){ const n=document.getElementById("grpNew").value.trim(); if(n){ const r=await api("group.create",{name:n}); if(r){ S.ui.grpOpen=r.id; render(); } } }
  else if(a==="grpOpen"){ annKeep(); S.ui.grpOpen=S.ui.grpOpen===b.dataset.g?null:b.dataset.g; render(); }
  else if(a==="grpDel"){ if(await confirmBox(t("grp_del_confirm",{name:b.dataset.name}))) await api("group.delete",{group:b.dataset.g}); }
  else if(a==="memEdit"){ S.ui.memEdit=b.dataset.m; S.ui.invite=null; render(); setTimeout(()=>document.getElementById("mn_"+b.dataset.m)?.focus(),30); }
  else if(a==="memEditClose"){ const id=S.ui.memEdit; S.ui.memEdit=null; S.ui.invite=null; render(); setTimeout(()=>document.querySelector(`[data-act="memEdit"][data-m="${CSS.escape(id||"")}"]`)?.focus(),30); }
  else if(a==="notesOpen"){ S.ui.notesFor=S.ui.notesFor===b.dataset.m?null:b.dataset.m; render(); }
  else if(a==="noteAdd"){
    const el=document.getElementById("noteTxt_"+b.dataset.m), txt=el?el.value.trim():""; if(!txt) return;
    if(await api("note.add",{member:b.dataset.m,text:txt})) toast(t("notes_saved"),"ok");
  }
  else if(a==="noteDel"){ if(await confirmBox(t("notes_del_confirm"))) await api("note.delete",{id:Number(b.dataset.id)}); }
  else if(a==="colorReset"){ await api("settings.set",{key:"color",value:""}); }
  else if(a==="logoDel"){ await api("identity.logo",{data:""}); }
  else if(a==="annImp"){ await api("ann.toggle",{id:b.dataset.id}); }
  else if(a==="annDel"){ if(await confirmBox(t("ann_del_confirm"))) await api("ann.delete",{id:b.dataset.id}); }
  else if(a==="resAcc"){ const sl=b.dataset.s, O=S.ui.resOpen||(S.ui.resOpen={}); O[sl]=!O[sl];
    if(sl==="don" && O[sl] && !donRange(S.ui.week).ok){ S.ui.donPick=todayIso(); S.ui.week=donWeekOf(S.ui.donPick); toast(t("don_week_switched",{w:rangeLbl(S.ui.week)})); } if(S.ui.resOrd) for(const k of Object.keys(S.ui.resOrd)) if(k.endsWith(sl)) delete S.ui.resOrd[k]; render(); }
  else if(a==="bulkVs"){
    const day=b.dataset.s; S.ui.bulkDay=day; const T=S.ui.bulkTexts||(S.ui.bulkTexts={});
    const r=await api("vs.import",{...wkP(),day,text:(document.getElementById("bulk_"+day)||{}).value||"",...(day==="don"?{date:donDateFor(S.ui.week)}:{})});
    if(r){
      const fail=r.failed||[];
      S.ui.bulkFail=fail; S.ui.bulkMsg=t("imp_done",{n:r.n}); S.ui.bulkFailDay=day; S.ui.bulkFailWeek=S.ui.week;
      // les lignes à corriger passent dans le formulaire de correction ; le champ de collage est vidé
      T[day]=""; if(S.ui.resOrd) delete S.ui.resOrd[S.ui.week+day];
      render(); toast(S.ui.bulkMsg+(fail.length?" "+t("imp_fail_title",{n:fail.length}):""),fail.length?"":"ok");
    }
  }
  else if(a==="addMem"){
    const r=await api("member.bulkAdd",{text:document.getElementById("bulkMem").value});
    if(r) toast(r.n?t("add_done",{n:r.n}):t("add_none"),r.n?"ok":"");
  }
  else if(a==="delMem"){
    const id=b.dataset.m, name=mname(id), typed=(document.getElementById("delConfirm")||{}).value||"";
    if(typed.trim()!==name){ toast(t("del_mismatch")); return; }
    if(await api("member.delete",{id})){ S.ui.delMid=null; toast(t("del_done",{name}),"ok"); render(); }
  }
  else if(a==="invite"){
    const sel=document.getElementById("ir_"+b.dataset.m);
    const r=await api("user.invite",{member:b.dataset.m,role:sel?sel.value:"member"});
    if(r){ S.ui.invite={mid:b.dataset.m,token:r.token}; render(); const i=document.getElementById("invLink"); if(i){ i.focus(); i.select(); } }
  }
  else if(a==="userDel"){ if(await confirmBox(t("acc_del_confirm",{name:b.dataset.name}))) await api("user.delete",{user:Number(b.dataset.u)}); }
  else if(a==="dsNew"){
    const d=document.getElementById("dsNewDate").value; if(!d){ toast(t("ds_choose_date")); return; }
    const r=await api("ds.create",{date:d}); if(r){ S.ui.dsId=r.id; render(); }
  }
  else if(a==="dsDel"){ if(await confirmBox(t("ds_del_confirm"))){ const id=S.ui.dsId; S.ui.dsId=null; await api("ds.delete",{event:id}); } }
  else if(a==="pref"){
    const mid=b.dataset.m, p=b.dataset.p; const cur=effSignups(S.ds[S.ui.dsId])[mid];
    await api("ds.pref",{event:S.ui.dsId,member:mid,pref:cur&&cur.pref===p&&!cur.self?"":p});
  }
  else if(a==="rev"||a==="revAll"){
    const st=a==="rev"?b.dataset.st:"ok";
    const r=await api("ds.review",{event:S.ui.dsId,status:st,...(a==="rev"?{member:b.dataset.m}:{all:true})});
    if(r) toast(st==="ok"?t("rv_ok",{n:r.n}):t("rv_no"),"ok");
  }
  else if(a==="put"){ await api("ds.put",{event:S.ui.dsId,member:b.dataset.m,team:b.dataset.t}); }
  else if(a==="role"){ await api("ds.role",{event:S.ui.dsId,member:b.dataset.m}); }
  else if(a==="phRange"){ S.ui.phRange=b.dataset.r; render(); }
  else if(a==="phTab"){ if(S.ui.phEditId){ S.ui.phEditId=null; S.ui.phText=""; S.ui.phPrev=null; S.ui.phAt=null; } S.ui.phTab=b.dataset.t; S.ui.phView=null; render(); scrollTo(0,0); }
  else if(a==="phCheck"){ const text=(document.getElementById("phText")||{}).value||"", at=(document.getElementById("phAt")||{}).value||phNow();
    S.ui.phText=text; S.ui.phAt=at; if(!text.trim()){ toast(t("err_photo_empty")); return; }
    const r=await api("photo.preview",{at,text}); if(r){ S.ui.phPrev=r.rows; render(); } }
  else if(a==="phSave"){ const ed=S.ui.phEditId;
    const r=await api(ed?"photo.update":"photo.import",{...(ed?{id:ed}:{}),at:S.ui.phAt||phNow(),text:S.ui.phText||""});
    if(r){ toast(ed?t("ph_edit_saved",{n:r.n,u:r.updated}):r.latest?t("ph_saved",{n:r.n,u:r.updated}):t("ph_saved_old",{n:r.n}),"ok");
      S.ui.phText=""; S.ui.phPrev=null; S.ui.phAt=null; S.ui.phEditId=null; S.ui.phView=null; S.ui.phTab=ed?"hist":"dash"; render(); } }
  // modifier une photo existante : le formulaire est prérempli (date + une ligne « pseudo ; rang ; QG ; puissance » par commandant)
  else if(a==="phEdit"){ const id=Number(b.dataset.id), r=await api("photo.rows",{id}); if(!r) return;
    S.ui.phText=r.rows.map(x=>[x.mid&&S.members[x.mid]?S.members[x.mid].name:x.name, x.rank, x.hq||"", x.power].filter(v=>v!=="").join(" ; ")).join("\n");
    S.ui.phEditId=id; S.ui.phEditAt=b.dataset.at; S.ui.phAt=b.dataset.at; S.ui.phPrev=null; S.ui.phTab="new"; render(); scrollTo(0,0); await phPreview(); }
  else if(a==="phEditCancel"){ S.ui.phEditId=null; S.ui.phText=""; S.ui.phPrev=null; S.ui.phAt=null; S.ui.phTab="hist"; render(); }
  else if(a==="phCreate"){ const unk=(S.ui.phPrev||[]).filter(r=>r.why==="unknown");
    const r=await api("member.bulkAdd",{text:unk.map(phLine).join("\n")});
    if(r){ toast(t("ph_created",{n:r.n}),"ok"); await phPreview(); } }
  else if(a==="phCreateOne"){ const x=(S.ui.phPrev||[]).find(r=>r.n===Number(b.dataset.n)); if(!x) return;
    const r=await api("member.bulkAdd",{text:phLine(x)}); if(r){ toast(t("ph_created_one",{name:x.name}),"ok"); await phPreview(); } }
  else if(a==="phPick"){ await phRewrite(Number(b.dataset.n),b.dataset.name); }
  else if(a==="phRename"){ const n=Number(b.dataset.n), v=(document.getElementById("phName_"+n)||{}).value||""; await phRewrite(n,v); }
  else if(a==="phView"){ const id=Number(b.dataset.id); if(S.ui.phView&&S.ui.phView.id===id){ S.ui.phView=null; render(); return; }
    const r=await api("photo.rows",{id}); if(r){ S.ui.phView={id,rows:r.rows}; render(); } }
  else if(a==="phDel"){ if(!(await confirmBox(t("ph_del_confirm",{d:phAtLbl(b.dataset.at)})))) return;
    const id=Number(b.dataset.id); if(S.ui.phView&&S.ui.phView.id===id) S.ui.phView=null; await api("photo.delete",{id}); }
  else if(a==="vmAdd"){ vmRead().push({id:"",name:"",max:""}); render(); document.getElementById("vmn_"+(S.ui.vsModesDraft.length-1))?.focus(); }
  else if(a==="vmDel"){ vmRead().splice(Number(b.dataset.i),1); render(); }
  else if(a==="vmSave"){ const D=vmRead(); if(D.some(m=>!m.name||!parseNum(String(m.max)))){ toast(t("err_vs_mode")); return; }
    const r=await api("settings.vsModes",{modes:D.map(m=>({id:m.id||"",name:m.name,max:String(m.max)}))}); if(r){ S.ui.vsModesDraft=null; toast(t("vm_saved"),"ok"); render(); } }
  else if(a==="vsExcl"){ const on=b.getAttribute("aria-pressed")!=="true"; await api("week.vsExcl",{week:S.ui.week,day:b.dataset.d,value:on}); }
  else if(a==="vsModeOpen"){ S.ui.vsModeOpen=S.ui.vsModeOpen===S.ui.week?null:S.ui.week; render(); }
  else if(a==="vsModeSave"){ const mode=(document.getElementById("wkMode")||{}).value||"normal";
    const md=vsModesList().find(x=>x.id===mode); if(md&&!(Number(md.max)>=rules().min)){ toast(t("obj_max_bad")); return; }
    const val=id=>((document.getElementById(id)||{}).value||"").trim();
    if(!(await api("week.vsInfo",{week:S.ui.week,league:val("wkLeague"),tier:val("wkTier"),opp:val("wkOpp"),server:val("wkOppSrv")}))) return;
    const r=await api("week.vsMode",{week:S.ui.week,mode}); if(r){ S.ui.vsModeOpen=null; toast(t("wk_mode_saved"),"ok"); render(); } }
  else if(a==="dshView"){ S.ui.dshView=b.dataset.v; render(); }
  else if(a==="dsTeamV"){ S.ui.dsTeam=b.dataset.t; render(); }
  else if(a==="dsView"){ S.ui.dsView=b.dataset.v; render(); }
  else if(a==="dsAdd"){ const m=(document.getElementById("dsAddSel")||{}).value; if(!m){ toast(t("dsr_add_ph")); return; } await api("ds.put",{event:S.ui.dsId,member:m,team:b.dataset.t}); }
  else if(a==="dsAtt"){ S.ui.dsAtt=!S.ui.dsAtt; render(); }
  else if(a==="dsAbsent"){ await api("ds.absent",{event:S.ui.dsId,member:b.dataset.m,value:b.getAttribute("aria-pressed")!=="true"}); }
  else if(a==="autoDispatch") autoDispatch();
  else if(a==="autoZones") autoZones();
  else if(a==="saveLists"){
    const buildings=document.getElementById("stBld").value.split(/\r?\n/).map(l=>l.trim()).filter(Boolean).map(l=>{ const [n,c]=l.split(/\s*;\s*/); return {n:untb(n.trim()),c:Math.max(0,parseInt(c)||0)}; });
    const phases=document.getElementById("stPh").value.split(/\r?\n/).map(l=>l.trim()).filter(Boolean).map(untb);
    if(await api("settings.lists",{buildings,phases})) toast(t("saved_settings"),"ok");
  }
});

document.addEventListener("change",async e=>{
  const el=e.target; const a=el.dataset&&el.dataset.act;
  if(el.id==="tzSel"||el.id==="tzSelB"){ savePrefs({tz:el.value}); return; }
  if(el.id==="langSel"||el.id==="langSelAuth"||el.id==="langSelM"||el.id==="langSelMB"){ LANG=el.value; saveLocal(); render(); if(S.me&&!S.auth) api("me.lang",{lang:LANG},true); return; }
  if(!a && el.id!=="logoFile") return;
  if(a==="msgLangSel"){ S.ui.msgLang=el.value; saveLocal(); render(); return; }
  if(a==="rQuick"){ S.ui.rQuick=el.value; render(); return; }
  if(a==="dshPer"){ S.ui.dshPer=el.value; render(); return; }
  if(a==="memBulk"){ S.ui.memBulk=el.checked; S.ui.memEdit=null; render(); return; }
  if(a==="phLink"){ if(el.value&&S.members[el.value]) await phRewrite(Number(el.dataset.n),S.members[el.value].name); return; }
  if(a==="dsSel"){ S.ui.dsId=el.value; render(); return; }
  // saisies ouvertes à tous les membres (leurs propres scores Rampage Boss et leur rang serveur)
  if(a==="rampage"){ await saveDmg(el,"rampage.set",{week:S.ui.week,boss:Number(el.dataset.b),attempt:Number(el.dataset.a)}); return; }
  if(a==="rampageRank"){ const raw=el.value.trim(), d=raw.replace(/\D/g,"");
    if(raw && (!d || +d<1 || +d>99999)){ el.classList.add("bad"); el.setAttribute("aria-invalid","true"); toast(t("err_rb_rank")); return; }
    el.classList.remove("bad"); el.removeAttribute("aria-invalid"); const r=await api("rampage.rank",{week:S.ui.week,value:d}); if(r) toast(r.value?t("rb_rank_saved",{r:r.value}):t("rb_cleared"),"ok"); return; }
  if(!S.isAdmin) return;
  if(el.id==="logoFile"){ logoUpload(el.files&&el.files[0]); el.value=""; return; }
  if(a==="annTgt"){ annKeep(); el.checked?S.ui.annSel.add(el.value):S.ui.annSel.delete(el.value); render(); return; }
  if(a==="rampageAlly"){ await saveDmg(el,"rampage.alliance",{week:S.ui.week}); return; }
  if(a==="auCat"){ const A=S.ui.audit||{}; A.cat=el.value; A.rows=[]; auditLoad(false); return; }
  if(a==="donDate"){
    // la date choisie décide de la semaine : on affiche celle qui recevra les dons
    const v=el.value; if(!/^\d{4}-\d{2}-\d{2}$/.test(v) || v>todayIso()){ toast(t("err_don_date")); render(); return; }
    S.ui.donPick=v; const w=donWeekOf(v);
    if(w!==S.ui.week){ S.ui.week=w; clampWeek(); if(S.ui.resOrd) for(const k of Object.keys(S.ui.resOrd)) if(k.endsWith("don")) delete S.ui.resOrd[k]; toast(t("don_week_switched",{w:rangeLbl(w)})); }
    render(); return; }
  if(a==="delPick"){ S.ui.delMid=el.value||null; render(); const c=document.getElementById("delConfirm"); if(c) c.focus(); return; }
  if(a==="grpMem"){ await api("group.member",{group:el.dataset.g,member:el.dataset.m,in:el.checked}); return; }
  if(a==="grpName"){ const n=el.value.trim(); if(n) await api("group.rename",{group:el.dataset.g,name:n}); else render(); return; }
  const ds={event:S.ui.dsId};
  if(a==="book"){
    const c=el.dataset.c, i=Number(el.dataset.i), arr=((bookOf(S.ui.week).d0||{})[c])||[];
    if(el.value && arr.some((x,j)=>j!==i&&x===el.value)){ toast(t("book_dup")); render(); return; }
    await api("book.set",{...wkP(),day:0,cat:c,pos:i+1,member:el.value});
  }
  else if(a==="bookVal") await saveDmg(el,"book.set",{...wkP(),day:0,cat:el.dataset.c,pos:Number(el.dataset.i)+1});
  else if(a==="train") await api("train.set",{...wkP(),day:Number(el.dataset.d.slice(1)),field:el.dataset.f,value:el.value});
  else if(a==="vs") await api("vs.set",{...wkP(),member:el.dataset.m,day:Number(el.dataset.d.slice(1)),value:el.value.trim()===""?null:el.value});
  else if(a==="don") await api("don.set",{...wkP(),member:el.dataset.m,value:el.value,date:donDateFor(S.ui.week)});
  else if(a==="mem"){
    const f=el.dataset.f; const v = f==="active"?el.checked : el.value.trim();
    if(f==="name"&&!v){ render(); return; }
    const r=await api("member.update",{id:el.dataset.m,field:f,value:v});
    if(r && f==="rank" && v==="EX"){ toast(t("ex_toast")); setTimeout(()=>{ const n=document.getElementById("mo_"+el.dataset.m); if(n) n.focus(); },150); }
  }
  else if(a==="userRole") await api("user.role",{user:Number(el.dataset.u),role:el.value});
  else if(a==="dsF") await api("ds.field",{...ds,field:el.dataset.f,value:el.value.trim()});
  else if(a==="dsRes") await api("ds.field",{...ds,field:"result"+el.dataset.t,value:el.value.trim()});
  else if(a==="suNote") await api("ds.note",{...ds,member:el.dataset.m,value:el.value});
  else if(a==="zone") await api("ds.zone",{...ds,member:el.dataset.m,value:el.value});
  else if(a==="dsTeam") await api("ds.put",{...ds,member:el.dataset.m,team:el.value});
  else if(a==="dsScore") await api("ds.score",{...ds,member:el.dataset.m,value:el.value.trim()});
  else if(a==="dsNoShow") await api("ds.absent",{...ds,member:el.dataset.m,value:el.checked});
  else if(a==="plan") await api("ds.plan",{...ds,team:el.dataset.t,i:Number(el.dataset.i),value:el.value});
  else if(a==="set") await api("settings.set",{key:el.dataset.f,value:el.type==="checkbox"?el.checked:el.value.trim()});
});
// garde la saisie d'une annonce entre deux affichages (changement de destinataires, rafraîchissement)
function annKeep(){ const x=document.getElementById("annText"); if(x) S.ui.annText=x.value; const d=document.getElementById("annDay"); if(d) S.ui.annDay=d.value; const i=document.getElementById("annImp"); if(i) S.ui.annImp=i.checked; }
document.addEventListener("input",e=>{ const id=e.target.id;
  if(id.startsWith("phName_")){ const box=document.getElementById("phSug_"+e.target.dataset.n); if(box) box.innerHTML=phSugHtml(e.target.dataset.n,e.target.value); }
  if(id==="memFilter"){ S.ui.memFilter=e.target.value; render(); } if(id==="rFilter"){ S.ui.rFilter=e.target.value; render(); }
  if(id==="annText") S.ui.annText=e.target.value;
  if(id==="phText"){ S.ui.phText=e.target.value; S.ui.phPrev=null; phGrow(e.target); const c=document.getElementById("phCount"); if(c) c.textContent=phCountLbl(e.target.value); } if(id==="phAt") S.ui.phAt=e.target.value;
  if(e.target.dataset && e.target.dataset.fix){ const f=(S.ui.bulkFail||[])[Number(e.target.dataset.i)]; if(f){ if(e.target.dataset.fix==="name") f.name=e.target.value; else f.valTxt=e.target.value; } }
  if(e.target.dataset && e.target.dataset.bulk){ (S.ui.bulkTexts||(S.ui.bulkTexts={}))[e.target.dataset.bulk]=e.target.value; }
  if(id==="delConfirm"){ const bt=document.getElementById("delBtn"); if(bt) bt.disabled = e.target.value.trim()!==mname(bt.dataset.m); }
  if(id==="annQ"){ annKeep(); S.ui.annQ=e.target.value; render(); } });
document.addEventListener("keydown",e=>{ if(e.key==="Enter" && e.target.id && e.target.id.startsWith("phName_")){ e.preventDefault(); phRewrite(Number(e.target.dataset.n),e.target.value); } });
document.addEventListener("keydown",e=>{ if(e.key==="Enter" && e.target.id==="auQ"){ e.preventDefault(); const A=S.ui.audit||{}; A.q=e.target.value; A.rows=[]; auditLoad(false); return; }
  if(e.key==="Enter" && e.target.dataset && e.target.dataset.fix){ e.preventDefault(); fixSubmit([Number(e.target.dataset.i)]); return; } if(e.key==="Enter" && e.target.classList && e.target.classList.contains("cell")){ e.preventDefault(); e.target.blur(); } });

/* ---------- connexion ---------- */
document.addEventListener("submit",async e=>{
  const f=e.target; if(f.id!=="loginForm" && f.id!=="invForm") return;
  e.preventDefault(); f.classList.add("busy");
  try{
    if(f.id==="loginForm"){
      const login=document.getElementById("lgUser").value.trim();
      S.auth={mode:"login",login};
      await http("login",{login,password:document.getElementById("lgPass").value});
    } else {
      const p1=document.getElementById("invPass").value, p2=document.getElementById("invPass2").value;
      const login=document.getElementById("invLogin").value.trim();
      S.auth={...S.auth,login};
      if(p1!==p2) throw new ApiErr("err_pass_match",400);
      await http("accept-invite",{token:S.auth.token,login,password:p1,lang:LANG});
      history.replaceState(null,"",location.pathname);
    }
    await enter();
  }catch(err){ S.auth={...S.auth,err:errText(err)}; render(); }
});
// Après connexion : langue du profil, données, affichage
async function enter(){
  const me=(await http("me")).me;
  if(me.lang && LANG_CODES.includes(me.lang)) LANG=me.lang;
  await load(); S.auth=null; saveLocal(); fromHash();
}

/* ================= application installable (PWA) ================= */
const PWA = {
  evt:null, update:false,
  standalone: () => (window.matchMedia&&window.matchMedia("(display-mode: standalone)").matches) || navigator.standalone===true,
  // Safari sur iPhone/iPad n'a pas de bouton d'installation : on explique la marche à suivre
  iosHint(){ const ios=/iphone|ipad|ipod/i.test(navigator.userAgent||"") || (navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
    let off=false; try{ off=localStorage.getItem("lw_ios_hint")==="0"; }catch(_){}
    return ios && !this.standalone() && !off; }
};
window.addEventListener("beforeinstallprompt",e=>{ e.preventDefault(); PWA.evt=e; renderChrome(); });
window.addEventListener("appinstalled",()=>{ PWA.evt=null; renderChrome(); });
if("serviceWorker" in navigator && (location.protocol==="https:" || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))){
  const hadController=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(reg=>{
    // une application installée peut rester ouverte des jours : on vérifie s'il existe une nouvelle version
    // toutes les 30 min et à chaque retour sur l'application
    const check=()=>reg.update().catch(()=>{});
    setInterval(check,30*60*1000);
    document.addEventListener("visibilitychange",()=>{ if(!document.hidden) check(); });
  }).catch(()=>{});
  // nouvelle version installée : rechargement automatique si l'application est en arrière-plan,
  // sinon bandeau « Recharger » (pour ne jamais perdre une saisie en cours)
  navigator.serviceWorker.addEventListener("controllerchange",()=>{
    if(!hadController) return;
    if(document.hidden) location.reload(); else { PWA.update=true; render(); }
  });
  document.addEventListener("visibilitychange",()=>{ if(document.hidden && PWA.update) location.reload(); });
}

/* ================= démarrage ================= */
// la langue se choisit dans le menu du compte, avec le fuseau horaire (écran de connexion : sélecteur dédié)
(async()=>{
  render();
  const m=location.hash.match(/^#invite=([a-f0-9]{64})$/);
  if(m){
    S.auth={mode:"invite",token:m[1],loading:true}; render();
    try{ S.auth.info=await http("invite&token="+m[1]); }catch(e){ if(e.key==="err_not_installed"){ S.err=e.key; } else S.auth.bad=true; }
    S.auth.loading=false; render(); return;
  }
  // identité de l'alliance, visible dès la page de connexion
  try{ const b=await http("brand"); S.settings.color=b.color||""; S.logoV=b.logo||0; render(); }catch(e){}
  try{ await http("me"); await enter(); }
  catch(e){
    if(e.status===401){ S.auth={mode:"login"}; render(); }
    else { S.err=e.key==="err_not_installed"?"err_not_installed":"err_unavail"; render(); }
  }
})();
// Rafraîchissement discret toutes les 60 s (si l'onglet est visible et qu'aucune saisie n'est en cours)
setInterval(async()=>{
  if(document.hidden || !S.ready || S.auth) return;
  const a=document.activeElement; if(a && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName)) return;
  try{ await load(); render(); }catch(e){ if(e.status===401){ S.auth={mode:"login"}; render(); } }
},60000);
