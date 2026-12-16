(() => {
"use strict";
/* Contradicta 2.0 — cliente. Datos compartidos vía API + eventos en vivo (SSE). */

const CATS = ["Política nacional","Política internacional","Mexicanos en el extranjero","Economía","Sociedad","Derechos","Medio ambiente","Cultura","Otro"];
const TYPES = {
  single:   {name:"Opción única",   desc:"Elegir una sola respuesta."},
  multiple: {name:"Opción múltiple",desc:"Marcar varias respuestas."},
  likert:   {name:"Grado de acuerdo",desc:"De totalmente en desacuerdo a totalmente de acuerdo."},
  spectrum: {name:"Espectro",       desc:"Ubicarse entre dos polos opuestos (0–10)."}
};
const LIKERT = ["Totalmente en desacuerdo","En desacuerdo","Neutral","De acuerdo","Totalmente de acuerdo"];
const REGION_NAME = {mx:"México", ext:"El extranjero"};

/* Preguntas frecuentes por categoría: [pregunta, tipo, opciones | [polo0, polo10]] */
const SUGGEST = {
  "Política nacional":[
    ["¿Cómo calificas el desempeño del gobierno federal?","likert"],
    ["¿Apruebas la elección por voto popular de jueces y ministros?","single",["Sí","No","No sé"]],
    ["¿Qué tema debe ser la prioridad del gobierno?","single",["Seguridad","Economía y empleo","Salud","Educación","Corrupción"]],
    ["¿Dónde te ubicas políticamente?","spectrum",["Izquierda","Derecha"]],
    ["¿Debe mantenerse la Guardia Nacional bajo mando militar?","single",["Sí","No","No sé"]],
    ["¿Qué tanto confías en el INE?","likert"]
  ],
  "Política internacional":[
    ["¿Cómo debe ser la relación de México con Estados Unidos?","spectrum",["Mayor autonomía","Mayor integración"]],
    ["¿Debe México revisar el T-MEC?","single",["Sí, renegociarlo","Mantenerlo igual","Salir del tratado","No sé"]],
    ["¿Cuál debe ser la postura ante la migración en tránsito por México?","single",["Contención y control","Regularización y acogida","Equilibrio entre ambas","No sé"]],
    ["¿Debe México mantener una política exterior de no intervención?","likert"],
    ["¿Con qué región debe México fortalecer sus lazos?","multiple",["Norteamérica","América Latina","Europa","Asia","África"]]
  ],
  "Mexicanos en el extranjero":[
    ["¿Debe facilitarse el voto de los mexicanos en el extranjero?","single",["Sí, con voto por internet","Sí, con más casillas en consulados","Mantenerlo como está","No sé"]],
    ["¿Debe haber diputados y senadores que representen a los migrantes?","single",["Sí","No","No sé"]],
    ["¿Cómo calificas la atención de los consulados mexicanos?","likert"],
    ["¿Qué debe priorizar el gobierno para los mexicanos en el extranjero?","single",["Protección legal y consular","Documentos de identidad","Defensa ante deportaciones","Facilidades para enviar remesas","Programas de retorno"]],
    ["¿Qué tanto te afecta el impuesto de 1% de EE. UU. a las remesas pagadas en efectivo (vigente desde enero de 2026)?","likert"],
    ["¿Cómo debe responder México a las deportaciones masivas?","spectrum",["Cooperación con EE. UU.","Confrontación diplomática"]],
    ["¿Planeas regresar a vivir a México?","single",["Sí, pronto","Algún día","No","No sé"]],
    ["¿Qué apoyos necesitan los connacionales que regresan a México?","multiple",["Empleo","Revalidación de estudios","Vivienda","Salud","Trámites de identidad"]]
  ],
  "Economía":[
    ["¿Quién debe dirigir la economía?","spectrum",["Estado","Mercado"]],
    ["¿Cómo percibes tu situación económica frente al año pasado?","single",["Mejor","Igual","Peor"]],
    ["¿Debe aumentar el salario mínimo por encima de la inflación?","likert"],
    ["¿Qué tipo de reforma fiscal apoyas?","single",["Más impuestos a altos ingresos","Menos impuestos en general","Mantener como está","No sé"]],
    ["¿Debe el sector energético estar en manos del Estado?","spectrum",["Control estatal","Apertura privada"]],
    ["¿Cuál es el principal problema económico del país?","single",["Inflación","Desempleo","Bajos salarios","Informalidad","Desigualdad"]]
  ],
  "Sociedad":[
    ["¿Cuál es el principal problema de tu comunidad?","single",["Inseguridad","Falta de empleo","Servicios públicos","Transporte","Contaminación"]],
    ["¿Te sientes seguro en tu colonia?","likert"],
    ["¿Debe legalizarse el uso recreativo de la marihuana?","single",["Sí","No","No sé"]],
    ["¿Qué tanto confías en la policía local?","likert"],
    ["¿Los programas sociales deben ser universales o focalizados?","spectrum",["Universales","Focalizados"]]
  ],
  "Derechos":[
    ["¿Apoyas el matrimonio igualitario en todo el país?","single",["Sí","No","No sé"]],
    ["¿Debe despenalizarse el aborto en todo el país?","single",["Sí","No","No sé"]],
    ["¿Se respeta la libertad de expresión en México?","likert"],
    ["¿Qué derecho está menos garantizado hoy?","single",["Salud","Vivienda","Seguridad","Acceso a la justicia","Educación"]],
    ["¿Seguridad o libertades civiles: qué debe priorizarse?","spectrum",["Libertades civiles","Seguridad"]]
  ],
  "Medio ambiente":[
    ["¿Debe México acelerar la transición a energías renovables?","likert"],
    ["¿Crecimiento económico o protección ambiental?","spectrum",["Protección ambiental","Crecimiento económico"]],
    ["¿Cuál es el problema ambiental más grave?","single",["Escasez de agua","Contaminación del aire","Deforestación","Basura y plásticos","Cambio climático"]],
    ["¿Apoyas prohibir los plásticos de un solo uso?","single",["Sí","No","No sé"]],
    ["¿Qué tanto te preocupa la falta de agua en tu ciudad?","likert"]
  ],
  "Cultura":[
    ["¿Debe aumentar el presupuesto público para cultura?","likert"],
    ["¿Qué actividades culturales realizas con frecuencia?","multiple",["Leer","Cine","Museos","Conciertos","Teatro","Ninguna"]],
    ["¿Cómo te informas principalmente sobre política?","single",["Redes sociales","Televisión","Prensa digital","Radio","Conversaciones"]],
    ["¿Los medios de comunicación son imparciales?","likert"],
    ["¿Debe regularse la desinformación en redes sociales?","spectrum",["Sin regulación","Regulación estricta"]]
  ],
  "Otro":[
    ["¿Qué tan interesado estás en la política?","likert"],
    ["¿Participarías en una consulta popular?","single",["Sí","No","Depende del tema"]],
    ["¿Qué tema quieres que encuestemos después?","single",["Seguridad","Economía","Elecciones","Derechos","Medio ambiente"]],
    ["¿Qué tan útiles te parecen las encuestas de opinión?","likert"]
  ]
};
/* Solo una pregunta sugerida por categoría (la primera de cada lista). */
const sugFor = cat => cat==="Todas" ? CATS.flatMap(c=>(SUGGEST[c]||[]).slice(0,1).map(x=>[...x,c])) : (SUGGEST[cat]||[]).slice(0,1).map(x=>[...x,cat]);

/* ---------- Estado ---------- */
const store = (k, v) => { try { if (v===undefined) return localStorage.getItem(k); if (v===null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch(_) { return null; } };
const S = {
  polls:new Map(), loaded:false, failed:false, stats:null, online:0, live:false,
  region: store("region") || null,
  meta:{admin:false, turnstile:null},
  account:{enabled:false, user:null, unread:0},
  filter:{cat:"Todas", q:"", sort:"recientes"},
  draft:{}, builtFor:null, detail:{id:null, args:[], comments:[], canManage:false}, debate:{text:"", replyTo:null, replyText:""}, scrollTo:null
};
const $ = (s, r=document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt = n => Number(n||0).toLocaleString("es-MX");
const getPoll = id => S.polls.get(id);
let toastT;
function toast(msg){ const t=$("#toast"); t.textContent=msg; t.classList.add("on"); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove("on"), 2400); }
function ago(ts){
  const s=Math.max(1,Math.round((Date.now()-ts)/1000));
  if (s<60) return "hace un momento"; const m=Math.round(s/60); if (m<60) return `hace ${m} min`;
  const h=Math.round(m/60); if (h<24) return `hace ${h} h`; const d=Math.round(h/24); if (d<30) return `hace ${d} d`;
  return new Date(ts).toLocaleDateString(I18N.locale(),{day:"numeric",month:"short",year:"numeric"});
}

/* ---------- API ---------- */
async function api(method, url, body, retried){
  const headers = {"Accept":"application/json"};
  if (body!==undefined) headers["Content-Type"]="application/json";
  const r = await fetch(url, {method, headers, credentials:"same-origin", body: body===undefined?undefined:JSON.stringify(body)});
  let data=null; try { data = await r.json(); } catch(_){}
  // El servidor pide verificación anti-bots: mostrar el reto y reintentar una vez con el token.
  const sitekey = data && (data.sitekey || S.meta.turnstile);
  // Falta el consentimiento expreso: pedirlo y reintentar una vez.
  if (r.status===403 && data && data.needConsent && retried!=="consent" && retried!==true){
    await consentDialog(data.version);
    return api(method, url, body, "consent");
  }
  if (r.status===403 && data && data.needHuman && retried!==true && sitekey){
    S.meta.turnstile = sitekey;   // por si la página se abrió antes de activar la verificación
    const token = await humanCheck();
    return api(method, url, {...(body||{}), turnstile: token}, true);
  }
  if (!r.ok){ const e = new Error((data&&data.error)||"No se pudo completar la acción."); e.status=r.status; e.data=data; throw e; }
  return data;
}

/* ---------- Verificación anti-bots (Cloudflare Turnstile) ---------- */
let tsLoading=null;
function loadTurnstile(){
  if (window.turnstile) return Promise.resolve();
  if (!tsLoading) tsLoading = new Promise((ok, ko)=>{
    const s=document.createElement("script");
    s.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; s.async=true;
    s.onload=()=>ok(); s.onerror=()=>{ tsLoading=null; ko(new Error("No se pudo cargar la verificación. Revisa tu conexión.")); };
    document.head.appendChild(s);
  });
  return tsLoading;
}
function humanCheck(){
  return new Promise(async (resolve, reject)=>{
    const ov=document.createElement("div");
    ov.className="modal";
    ov.innerHTML=`<div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="hc-t"><h3 id="hc-t">Un momento</h3>
      <p class="note">Confirma que eres una persona para continuar: <b>marca la casilla</b> del recuadro de Cloudflare. Solo se pide una vez cada 12 horas.</p>
      <div id="ts-box" class="ts-box"><span class="note" id="ts-loading">Cargando la verificación de Cloudflare…</span></div>
      <p class="note ts-help" id="ts-help" hidden></p>
      <div class="row" style="margin-top:6px"><button class="btn ghost" id="hc-retry" hidden>Reintentar</button><button class="btn ghost" id="hc-x">Cancelar</button></div></div>`;
    document.body.appendChild(ov);
    let wid=null, done=false;
    const help = msg => { const h=$("#ts-help", ov); h.innerHTML=msg; h.hidden=false; $("#hc-retry", ov).hidden=false; };
    const BLOCKER = "¿No ves la casilla? Algún bloqueador de anuncios o de rastreo puede estar ocultándola: permite <b>challenges.cloudflare.com</b> para este sitio, o prueba en otro navegador.";
    const close=()=>{ done=true; clearTimeout(slow); try { if (wid!==null) window.turnstile.remove(wid); } catch(_){} ov.remove(); };
    // Si en 20 s no se completa, explicar qué puede estar pasando.
    const slow = setTimeout(()=>{ if (!done) help(BLOCKER); }, 20000);
    $("#hc-x", ov).addEventListener("click", ()=>{ close(); reject(new Error("Verificación cancelada.")); });
    $("#hc-retry", ov).addEventListener("click", ()=>{ try { if (wid!==null) window.turnstile.reset(wid); else location.reload(); } catch(_){ location.reload(); } });
    try {
      await loadTurnstile();
      if (done) return;
      const ld=$("#ts-loading", ov); if (ld) ld.remove();
      wid = window.turnstile.render($("#ts-box", ov), {
        sitekey: S.meta.turnstile, language:I18N.turnstileLang(), theme:"light", size:"flexible",
        callback: t=>{ close(); resolve(t); },
        "error-callback": code=>{ help(`La verificación falló (código ${esc(code||"desconocido")}). Pulsa <b>Reintentar</b>. ${BLOCKER}`); return true; },
        "expired-callback": ()=>{ try { window.turnstile.reset(wid); } catch(_){} },
        "unsupported-callback": ()=>help("Tu navegador no es compatible con la verificación de Cloudflare. Prueba con Chrome, Edge, Firefox o Safari actualizados."),
      });
    } catch(e){ help(`No se pudo cargar la verificación de Cloudflare. ${BLOCKER}`); }
  });
}

/* ---------- Consentimiento expreso (aviso de privacidad simplificado) ---------- */
let consentPending = null;
function consentDialog(version){
  if (consentPending) return consentPending;   // varias acciones a la vez comparten la misma ventana
  consentPending = new Promise((resolve, reject)=>{
    const ov=document.createElement("div");
    ov.className="modal";
    ov.innerHTML=`<div class="modal-box consent-box" role="dialog" aria-modal="true" aria-labelledby="cs-t"><h3 id="cs-t">Antes de participar</h3>
      <div translate="no">${window.LEGAL_DOCS ? LEGAL_DOCS.consentText() : ""}</div>
      <label class="check" translate="no"><input type="checkbox" id="cs-adult"> <span>Confirmo que tengo <b>18 años o más</b>.</span></label>
      <label class="check" translate="no"><input type="checkbox" id="cs-accept"> <span>He leído y acepto el <a href="#privacidad" target="_blank">aviso de privacidad</a> y los <a href="#terminos" target="_blank">términos y condiciones</a>, y <b>doy mi consentimiento expreso</b> para el tratamiento anónimo de mis opiniones.</span></label>
      <div class="err" id="cs-err"></div>
      <div class="row"><button class="btn" id="cs-ok" disabled>Aceptar y continuar</button><button class="btn ghost" id="cs-x">Ahora no</button></div></div>`;
    document.body.appendChild(ov);
    const ok=$("#cs-ok", ov), a=$("#cs-adult", ov), b=$("#cs-accept", ov);
    const sync=()=>{ ok.disabled = !(a.checked && b.checked); };
    a.addEventListener("change", sync); b.addEventListener("change", sync);
    const done=(fn,v)=>{ ov.remove(); consentPending=null; fn(v); };
    $("#cs-x", ov).addEventListener("click", ()=>done(reject, new Error("Para participar necesitas aceptar el aviso de privacidad.")));
    ok.addEventListener("click", async ()=>{
      ok.disabled=true;
      try { await api("POST", "/api/consent", {version, adult:a.checked, accept:b.checked}); done(resolve, true); }
      catch(e){ ok.disabled=false; $("#cs-err", ov).textContent=e.message; }
    });
  });
  return consentPending;
}

/* ---------- Reportar contenido ---------- */
const REASONS = [["ofensivo","Lenguaje ofensivo o insultos"],["odio","Discurso de odio o discriminación"],["violencia_genero","Violencia política contra las mujeres en razón de género"],["encuesta_electoral","Encuesta de intención de voto (no permitida)"],["spam","Spam o publicidad"],["datos_personales","Datos personales de alguien"],["desinformacion","Desinformación deliberada"],["otro","Otro motivo"]];
function reportDialog(type, id){
  return new Promise(resolve=>{
    const ov=document.createElement("div");
    ov.className="modal";
    ov.innerHTML=`<div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="rp-t"><h3 id="rp-t">Reportar ${type==="poll"?"encuesta":type==="arg"?"argumento":"mensaje"}</h3>
      <p class="note">Si varias personas lo reportan, se oculta automáticamente hasta que alguien de moderación lo revise.</p>
      <div class="reasons">${REASONS.map(([k,l],i)=>`<label><input type="radio" name="rr" value="${k}"${i===0?" checked":""}> ${l}</label>`).join("")}</div>
      <div class="err" id="rp-err"></div>
      <div class="row"><button class="btn" id="rp-ok">Reportar</button><button class="btn ghost" id="rp-x">Cancelar</button></div></div>`;
    document.body.appendChild(ov);
    const done = v => { ov.remove(); resolve(v); };
    $("#rp-x", ov).addEventListener("click", ()=>done(false));
    ov.addEventListener("click", e=>{ if (e.target===ov) done(false); });
    $("#rp-ok", ov).addEventListener("click", async e=>{
      e.target.disabled=true;
      const reason = ($('input[name="rr"]:checked', ov)||{}).value || "otro";
      try { const d = await api("POST", "/api/report", {type, id, reason}); toast(d.hidden?"Reportado. El contenido quedó oculto para revisión.":"Gracias. Lo revisaremos."); done(true); }
      catch(err){ e.target.disabled=false; $("#rp-err", ov).textContent=err.message; }
    });
  });
}
function mergePoll(p){
  const old = S.polls.get(p.id);
  if (old && !("myVote" in p)) { p.myVote = old.myVote; p.myVoteAt = old.myVoteAt; p.mine = old.mine; p.reported = old.reported; }
  S.polls.set(p.id, p);
}

/* ---------- Tensión ---------- */
const tensionOf = p => p.agg ? p.agg.tension : null;
function tensionLabel(t){
  if (t===null || t===undefined) return "Sin datos suficientes";
  if (t<.34) return "Consenso";
  if (t<.67) return "Disputa";
  return "Contradicción aguda";
}
function stanceLabel(p, v){
  if (v===null || v===undefined) return "";
  const lp = L(p), en = I18N.lang()==="en";
  if (p.type==="single") return lp.options[v] ?? "";
  if (p.type==="multiple") return (Array.isArray(v)?v:[v]).map(i=>lp.options[i]).filter(Boolean).join(" + ");
  if (p.type==="likert") return I18N.t(LIKERT[v-1] ?? "");
  return v<5 ? `${v}/10 · ${en?"toward":"hacia"} ${lp.left}` : v>5 ? `${v}/10 · ${en?"toward":"hacia"} ${lp.right}` : (en ? "5/10 · center" : "5/10 · al centro");
}

/* ---------- Contenido de las encuestas en el idioma elegido ----------
 * Orden: 1) traducción que aportó quien creó la encuesta (p.i18n[lang]);
 *        2) diccionario del contenido propio de la plataforma (content-i18n.js);
 *        3) traducción automática en el propio navegador (API Translator de Chrome, sin enviar datos);
 *        4) el texto original. */
const autoTr = new Map();          // "lang|texto" -> traducción automática
const AUTO_KEY = "autoTr.v1";
try { const c = JSON.parse(localStorage.getItem(AUTO_KEY) || "{}"); for (const k in c) autoTr.set(k, c[k]); } catch(_){}
function tcInfo(s, override){
  const lang = I18N.lang();
  if (!s || lang==="es") return {text:s, auto:false};
  if (override) return {text:override, auto:false};
  const d = (window.CONTENT_I18N||{})[lang];
  if (d && Object.prototype.hasOwnProperty.call(d, s)) return {text:d[s], auto:false};
  const a = autoTr.get(lang+"|"+s);
  if (a) return {text:a, auto:true};
  queueAuto(s, lang);
  return {text:s, auto:false, missing:true};
}
const tc = (s, override) => tcInfo(s, override).text;
function L(p){
  const o = (p.i18n && p.i18n[I18N.lang()]) || {};
  return {
    title: tc(p.title, o.title), description: tc(p.description, o.description),
    left: tc(p.left, o.left), right: tc(p.right, o.right),
    options: (p.options||[]).map((x,i)=>tc(x, (o.options||[])[i])),
  };
}
function autoBadge(p){
  if (I18N.lang()==="es") return "";
  const o = (p.i18n && p.i18n[I18N.lang()]) || {};
  const info = tcInfo(p.title, o.title);
  if (info.auto) return `<p class="note auto-tr">Traducción automática hecha en tu navegador · <span translate="no">${esc(p.title)}</span></p>`;
  if (info.missing) return `<p class="note auto-tr">Pregunta en su idioma original (sin traducción disponible).</p>`;
  return "";
}
// Traducción automática local: solo si el navegador ya tiene el modelo disponible (no descarga nada ni envía datos).
let autoQueue = new Set(), autoTimer = null, translators = {}, autoOff = false, autoBusy = false;
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, ko)=>setTimeout(()=>ko(new Error("timeout")), ms))]);
function queueAuto(s, lang){
  if (autoOff || !("Translator" in self) || lang!=="en" || autoQueue.has(s) || s.length > 600) return;
  autoQueue.add(s); clearTimeout(autoTimer); autoTimer = setTimeout(runAuto, 250);
}
async function runAuto(){
  if (autoBusy || autoOff) { if (!autoOff) autoTimer = setTimeout(runAuto, 500); return; }
  autoBusy = true;
  const lang = I18N.lang(), items = [...autoQueue]; autoQueue.clear();
  try {
    if (!translators[lang]) {
      // Si el traductor del navegador no responde pronto o no tiene el modelo listo, se desactiva en esta visita.
      const av = await withTimeout(self.Translator.availability({sourceLanguage:"es", targetLanguage:lang}), 3000);
      if (av !== "available") { autoOff = true; return; }
      translators[lang] = await withTimeout(self.Translator.create({sourceLanguage:"es", targetLanguage:lang}), 5000);
    }
    let added = 0;
    for (const s of items) {
      if (autoTr.has(lang+"|"+s)) continue;
      const out = await withTimeout(translators[lang].translate(s), 5000);
      if (out && out !== s) { autoTr.set(lang+"|"+s, out); added++; }
    }
    if (added) {
      try { const obj = Object.fromEntries([...autoTr].slice(-800)); localStorage.setItem(AUTO_KEY, JSON.stringify(obj)); } catch(_){}
      const r = route(), typing = document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName);
      if (r!=="crear" && !typing) { S.builtFor=null; render(true); }
    }
  } catch(_){ autoOff = true; }
  finally { autoBusy = false; }
}

/* ---------- Rutas ---------- */
function route(){ return (location.hash||"").replace(/^#/,"") || "encuestas"; }
function render(force){
  const r = route();
  document.querySelectorAll("#tabs a").forEach(a=>a.classList.toggle("on", a.dataset.r===r || (a.dataset.r==="encuestas" && r.startsWith("p-"))));
  if (r==="crear"){ if (force || S.builtFor!=="crear") renderCreate(); return; }
  if (r==="manifiesto"){ if (force || S.builtFor!=="manifiesto") renderAbout(); return; }
  if (r==="pulso") return renderPulse();
  if (r==="debates") return renderDebates();
  if (r==="admin"){ if (force || S.builtFor!=="admin") renderAdminLogin(); return; }
  if (r==="moderar") return renderModeration();
  if (r==="panel") return renderPanel();
  if (r==="privacidad"||r==="terminos"||r==="metodologia"){ if (force || S.builtFor!==r) renderLegal(r); return; }
  if (["entrar","entrar-vencido","bienvenida","cuenta","alertas"].includes(r)){ if (force || S.builtFor!==r) renderAccount(r); return; }
  if (r.startsWith("p-")) return renderDetail(r.slice(2), force);
  if (r!=="encuestas") return renderNotFound();
  renderList();
}

/* ---------- Documentos legales ---------- */
function renderLegal(doc){
  S.builtFor=doc;
  const v=$("#view");
  if (!window.LEGAL_DOCS){ v.innerHTML=`<div class="empty">Cargando…</div>`; return; }
  const L = S.meta.legal || {};
  v.innerHTML = doc==="privacidad" ? LEGAL_DOCS.privacidad(L) : doc==="terminos" ? LEGAL_DOCS.terminos(L) : LEGAL_DOCS.metodologia(L, S.meta);
  document.querySelectorAll(".legal-nav a").forEach(a=>a.classList.toggle("on", a.getAttribute("href")==="#"+doc));
  const f=$("#forget-me");
  if (f) f.addEventListener("click", async ()=>{
    if (f.dataset.armed!=="1"){ f.dataset.armed="1"; f.textContent="¿Seguro? Pulsa de nuevo para borrar todo"; return; }
    f.disabled=true;
    try {
      const d = await api("DELETE", "/api/me");
      $("#forget-note").textContent = `Listo: se eliminaron ${d.deleted} registros y este dispositivo tiene un identificador nuevo.`;
      f.textContent="Datos eliminados";
      S.draft={}; loadAll();
    } catch(e){ f.disabled=false; $("#forget-note").textContent=e.message; }
  });
}
window.addEventListener("hashchange", ()=>{
  const r = route();
  // Enlaces viejos del tipo #admin=CONTRASEÑA: no se usan más; se descarta el valor y se limpia el historial.
  if (r.startsWith("admin=")){ history.replaceState(null, "", "/#admin"); }
  S.builtFor=null; render(true); if (!S.scrollTo) window.scrollTo(0,0);
});

/* ---------- Región del participante ---------- */
function paintRegion(){
  document.querySelectorAll("#region button").forEach(b=>b.classList.toggle("on", b.dataset.g===S.region));
}
document.querySelectorAll("#region button").forEach(b=>b.addEventListener("click", ()=>{
  S.region = S.region===b.dataset.g ? null : b.dataset.g;
  store("region", S.region);
  paintRegion();
  toast(S.region ? `Participas desde ${REGION_NAME[S.region].toLowerCase()}` : "Región sin indicar");
  const r=route(); if (r.startsWith("p-")) { const p=getPoll(r.slice(2)); if (p) renderVote(p); }
}));

/* ---------- Estado de conexión ---------- */
function paintStatus(){
  const el=$("#status");
  if (S.failed && !S.loaded){ el.className="status warn"; el.textContent="No se pudo conectar con el servidor. Reintentando…"; return; }
  if (!S.loaded){ el.className="status warn"; el.textContent="Conectando…"; return; }
  const st=S.stats||{};
  el.className="status"+(S.live?"":" warn");
  el.innerHTML = `${S.live?"En vivo":"Reconectando…"} · ${fmt(S.polls.size)} encuestas · ${fmt(st.participants)} participantes · ${fmt(st.votes)} votos<span class="live">${S.online?`${S.online} ${S.online===1?"persona conectada":"personas conectadas"}`:""}</span>`;
}
function refreshStats(){
  const voters = S.stats ? S.stats.participants : 0;
  let votes=0, args=0; for (const p of S.polls.values()){ votes+=p.agg.n; args+=p.argsCount||0; }
  S.stats = {...(S.stats||{}), polls:S.polls.size, votes, args, participants: Math.max(voters, 0)};
}

/* ---------- Lista ---------- */
function renderList(){
  const v = $("#view");
  const searchHadFocus = document.activeElement && document.activeElement.id==="q";
  let polls = [...S.polls.values()];
  const f = S.filter;
  if (f.cat!=="Todas") polls = polls.filter(p=>p.category===f.cat);
  if (f.q.trim()){ const q=f.q.toLowerCase(); polls = polls.filter(p=>(p.title+" "+(p.description||"")+" "+L(p).title).toLowerCase().includes(q)); }
  if (f.sort==="recientes") polls.sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
  if (f.sort==="votadas") polls.sort((a,b)=>b.agg.n-a.agg.n);
  if (f.sort==="tensas") polls.sort((a,b)=>(tensionOf(b)??-1)-(tensionOf(a)??-1));
  if (f.sort==="tendencia") polls.sort((a,b)=>b.agg.last24-a.agg.last24 || b.agg.n-a.agg.n);
  if (f.sort==="debatidas") polls.sort((a,b)=>((b.commentsCount||0)+(b.argsCount||0))-((a.commentsCount||0)+(a.argsCount||0)));
  // Sin búsqueda, solo una encuesta por categoría (la primera según el orden elegido). Buscando, se ven todas.
  const total=polls.length;
  if (!f.q.trim()){ const seen=new Set(); polls = polls.filter(p=>{ if (seen.has(p.category)) return false; seen.add(p.category); return true; }); }

  const cards = polls.map(p=>{ const t=p.agg, tn=tensionOf(p); const fresh = Date.now()-(p.createdAt||0) < 864e5;
    return `
    <a class="card" href="#p-${esc(p.id)}">
      <div class="meta"><span class="tag">${esc(p.category)}</span><span>${esc(TYPES[p.type]?.name||"")}</span>${p.closed?'<span class="tag red">Cerrada</span>':""}${fresh&&!p.closed?'<span class="badge-new">Nueva</span>':""}${p.myVote!==null&&p.myVote!==undefined?"<span>· votaste</span>":""}</div>
      <h3 translate="no">${esc(L(p).title)}</h3>
      <div class="foot"><span>${fmt(t.n)} ${t.n===1?"voto":"votos"}${t.last24?` <span class="hot">· +${t.last24} hoy</span>`:""}${p.argsCount?` <span class="args-n">· ${p.argsCount} arg.</span>`:""}${p.commentsCount?` <span class="args-n">· ${p.commentsCount} msj.</span>`:""}</span>
        <span style="display:flex;align-items:center">${tn===null?"Tensión —":"Tensión "+Math.round(tn*100)}<span class="tbar"><i style="width:${Math.round((tn||0)*100)}%"></i></span></span></div>
    </a>`; }).join("");

  v.innerHTML = `
    <h2 class="sec">Encuestas abiertas al debate</h2>
    <div class="toolbar">
      <input id="q" list="qsug" autocomplete="off" placeholder="Buscar una pregunta… (p. ej. ${esc(tc((sugFor(f.cat)[0]||[""])[0]))})" value="${esc(f.q)}" aria-label="Buscar">
      <datalist id="qsug">${sugFor(f.cat).map(x=>`<option value="${esc(tc(x[0]))}">`).join("")}</datalist>
      <select id="sort" aria-label="Ordenar">
        <option value="recientes"${f.sort==="recientes"?" selected":""}>Más recientes</option>
        <option value="tendencia"${f.sort==="tendencia"?" selected":""}>En tendencia (24 h)</option>
        <option value="votadas"${f.sort==="votadas"?" selected":""}>Más votadas</option>
        <option value="tensas"${f.sort==="tensas"?" selected":""}>Más tensas</option>
        <option value="debatidas"${f.sort==="debatidas"?" selected":""}>Más debatidas</option>
      </select>
    </div>
    <div class="chips">${["Todas",...CATS].map(c=>`<button class="chip${f.cat===c?" on":""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("")}</div>
    ${!S.loaded ? `<div class="empty">${S.failed?"No se pudo conectar. Reintentando…":"Cargando encuestas…"}</div>`
      : cards ? `<div class="grid">${cards}</div>${total>polls.length?`<p class="note" style="margin-top:12px">Se muestra una encuesta por categoría. Usa el buscador para ver las ${fmt(total)}.</p>`:""}`
      : `<div class="empty">${S.polls.size?"Ninguna encuesta coincide con el filtro.":"Aún no hay encuestas."}<br><br><a class="btn" href="#crear">Crear la primera</a></div>`}
  `;
  S.builtFor="encuestas";
  const qi=$("#q");
  qi.addEventListener("input", e=>{ S.filter.q=e.target.value; renderList(); });
  if (searchHadFocus){ qi.focus(); qi.setSelectionRange(qi.value.length, qi.value.length); }
  $("#sort").addEventListener("change", e=>{ S.filter.sort=e.target.value; renderList(); });
  v.querySelectorAll("[data-cat]").forEach(b=>b.addEventListener("click", ()=>{ S.filter.cat=b.dataset.cat; renderList(); }));
}

/* ---------- Pulso (panel general) ---------- */
function renderPulse(){
  S.builtFor="pulso";
  if (!S.loaded){ $("#view").innerHTML = `<h2 class="sec">Pulso de la contradicción</h2><div class="empty">${S.failed?"No se pudo conectar. Reintentando…":"Cargando…"}</div>`; return; }
  const v=$("#view");
  const polls=[...S.polls.values()];
  const st=S.stats||{};
  const withT = polls.filter(p=>tensionOf(p)!==null);
  const avgT = withT.length ? withT.reduce((s,p)=>s+tensionOf(p),0)/withT.length : null;
  const rank = (arr, val) => arr.length ? `<div class="rank">${arr.map((p,i)=>`<a href="#p-${esc(p.id)}"><i>${i+1}</i><span translate="no">${esc(L(p).title)}</span><b>${val(p)}</b></a>`).join("")}</div>` : `<div class="empty">Aún no hay datos.</div>`;
  const tense = [...withT].sort((a,b)=>tensionOf(b)-tensionOf(a)).slice(0,5);
  const consensus = [...withT].sort((a,b)=>tensionOf(a)-tensionOf(b)).slice(0,5);
  const voted = [...polls].filter(p=>p.agg.n).sort((a,b)=>b.agg.n-a.agg.n).slice(0,5);
  const trending = [...polls].filter(p=>p.agg.last24).sort((a,b)=>b.agg.last24-a.agg.last24).slice(0,5);
  const heat = CATS.map(c=>{ const ps=withT.filter(p=>p.category===c); const n=polls.filter(p=>p.category===c).reduce((s,p)=>s+p.agg.n,0);
    const w=ps.reduce((s,p)=>s+p.agg.n,0); const t = ps.length ? ps.reduce((s,p)=>s+tensionOf(p)*p.agg.n,0)/(w||1) : null; return {c,t,n,k:polls.filter(p=>p.category===c).length}; });
  v.innerHTML = `
    <h2 class="sec">Pulso de la contradicción</h2>
    <div class="kpis">
      <div><b>${fmt(st.participants)}</b><span>participantes</span></div>
      <div><b>${fmt(st.votes)}</b><span>votos emitidos</span></div>
      <div><b>${fmt(polls.length)}</b><span>encuestas</span></div>
      <div><b>${fmt(st.args)}</b><span>argumentos publicados</span></div>
      <div><b>${fmt(st.comments)}</b><span>mensajes de debate</span></div>
      <div><b>${avgT===null?"—":Math.round(avgT*100)}</b><span>tensión media · ${tensionLabel(avgT).toLowerCase()}</span></div>
    </div>
    <div class="two-col">
      <section class="panel"><h4>Contradicciones más agudas</h4>${rank(tense, p=>Math.round(tensionOf(p)*100))}</section>
      <section class="panel"><h4>Mayor consenso</h4>${rank(consensus, p=>Math.round(tensionOf(p)*100))}</section>
      <section class="panel"><h4>Más votadas</h4>${rank(voted, p=>fmt(p.agg.n)+" votos")}</section>
      <section class="panel"><h4>En tendencia · últimas 24 h</h4>${rank(trending, p=>"+"+fmt(p.agg.last24))}</section>
    </div>
    <h2 class="sec">Tensión por categoría</h2>
    <div class="heat">${heat.map(h=>`<div style="background:${h.t===null?"var(--card)":`rgba(255,61,90,${(0.08+h.t*0.45).toFixed(2)})`}">
      <span>${esc(h.c)}</span><b>${h.t===null?"—":Math.round(h.t*100)}</b><small>${h.k} ${h.k===1?"encuesta":"encuestas"} · ${fmt(h.n)} votos</small></div>`).join("")}</div>
    <p class="note" style="margin-top:14px">Tensión ponderada por número de votos. 0 = unanimidad; 100 = polarización máxima.</p>`;
}

/* ---------- Detalle ---------- */
async function loadDetail(pid){
  try {
    const d = await api("GET", `/api/polls/${encodeURIComponent(pid)}`);
    mergePoll(d.poll);
    S.detail = {id:pid, args:d.args, comments:d.comments||[], canManage:d.canManage};
  } catch(e){
    if (e.status===404){ S.polls.delete(pid); S.detail={id:pid, args:[], comments:[], canManage:false, missing:true}; }
  }
  if (route()==="p-"+pid) render(true);
}
function renderDetail(pid, force){
  const v = $("#view");
  const p = getPoll(pid);
  if (S.detail.id!==pid){ S.detail={id:pid, args:[], comments:[], canManage:false, loading:true}; S.debate={text:"", replyTo:null, replyText:""}; loadDetail(pid); }
  if (!p){
    S.builtFor=null;
    v.innerHTML = `<a class="back" href="#encuestas">← Todas las encuestas</a><div class="empty">${S.detail.missing||(S.loaded&&!S.detail.loading)?"Esta encuesta no existe o fue eliminada.":"Cargando encuesta…"}</div>`;
    return;
  }
  if (force || S.builtFor!=="p-"+pid){
    const closes = p.closesAt && !p.closed ? `<span>· cierra ${new Date(p.closesAt).toLocaleString(I18N.locale(),{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}</span>` : "";
    v.innerHTML = `
      <a class="back" href="#encuestas">← Todas las encuestas</a>
      <div class="detail">
        <div class="q-head">
          <div class="meta"><span class="tag">${esc(p.category)}</span><span>${esc(TYPES[p.type]?.name||"")}</span>${p.closed?'<span class="tag red">Cerrada</span>':""}<span>${p.createdAt?new Date(p.createdAt).toLocaleDateString(I18N.locale(),{day:"numeric",month:"long",year:"numeric"}):""}</span>${closes}</div>
          <h2 translate="no">${esc(L(p).title)}</h2>${autoBadge(p)}
          ${p.description?`<p translate="no">${esc(L(p).description)}</p>`:""}
          <div class="share" style="margin-top:16px">
            <button class="btn ghost" id="sh-copy">Copiar enlace</button>
            ${navigator.share?'<button class="btn ghost" id="sh-native">Compartir…</button>':""}
            <a class="btn ghost" id="sh-wa" target="_blank" rel="noopener">WhatsApp</a>
            <a class="btn ghost" id="sh-x" target="_blank" rel="noopener">X</a>
            <button class="btn ghost" id="sh-qr">Código QR</button>
            ${S.account.enabled?`<button class="btn ghost${isFollowing(p.id)?" on":""}" id="sh-follow">${isFollowing(p.id)?"Siguiendo ✓":"Seguir pregunta"}</button>`:""}
            <a class="btn ghost" href="/api/polls/${esc(p.id)}/export.csv" download>Descargar CSV</a>
            ${p.mine?"":p.reported?'<span class="reported" style="align-self:center">Encuesta reportada</span>':`<button class="btn ghost" data-report="poll:${esc(p.id)}">Reportar</button>`}
            ${S.meta.admin&&p.hidden?'<span class="mod-badge" style="align-self:center">Encuesta oculta</span>':""}
          </div>
        </div>
        <section class="panel" id="vote-panel"></section>
        <section class="panel" id="res-panel"></section>
        <section class="panel cmp-panel" id="cmp-panel"></section>
        <section class="panel debate" id="debate-panel"></section>
        <section class="panel args" id="args-panel"></section>
        <div class="q-head row" id="admin"></div>
      </div>`;
    S.builtFor="p-"+pid;
    wireShare(p);
    wireReports($(".share"));
    renderVote(p); renderAdmin(p);
  }
  renderResults(p); renderCompare(p); renderArgs(p); renderDebate(p);
  if (S.scrollTo==="debate" && !S.detail.loading){ S.scrollTo=null; const d=$("#debate-panel"); if (d) d.scrollIntoView({behavior:"smooth", block:"start"}); }
}

function wireShare(p){
  const url = `${location.origin}/p/${encodeURIComponent(p.id)}`;
  const text = `${L(p).title} — toma posición en Contradicta`;
  $("#sh-copy").addEventListener("click", async ()=>{ try { await navigator.clipboard.writeText(url); toast("Enlace copiado"); } catch(_){ prompt("Copia el enlace:", url); } });
  const n=$("#sh-native"); if (n) n.addEventListener("click", ()=>navigator.share({title:"Contradicta", text, url}).catch(()=>{}));
  $("#sh-wa").href = "https://wa.me/?text="+encodeURIComponent(text+" "+url);
  $("#sh-x").href = "https://x.com/intent/post?text="+encodeURIComponent(text)+"&url="+encodeURIComponent(url);
  $("#sh-qr").addEventListener("click", ()=>qrDialog(`/p/${p.id}`, "Escanéalo para abrir esta encuesta en el celular."));
  const fb=$("#sh-follow"); if (fb) fb.addEventListener("click", ()=>toggleFollow(p.id, fb));
}

/* Código QR (lo genera el servidor, solo para enlaces del propio sitio) */
function qrDialog(path, hint){
  const q = "path="+encodeURIComponent(path);
  const ov=document.createElement("div");
  ov.className="modal";
  ov.innerHTML=`<div class="modal-box qr-box" role="dialog" aria-modal="true" aria-labelledby="qr-t"><h3 id="qr-t">Código QR</h3>
    <p class="note">${esc(hint)}</p>
    <img src="/qr.svg?${q}" alt="Código QR" width="260" height="260">
    <p class="note qr-url" translate="no">${esc(location.origin+path)}</p>
    <div class="row"><a class="btn" href="/qr.png?${q}&download=1" download>Descargar PNG</a><a class="btn ghost" href="/qr.svg?${q}&download=1" download>Descargar SVG</a><button class="btn ghost" id="qr-x">Cerrar</button></div></div>`;
  document.body.appendChild(ov);
  const close=()=>ov.remove();
  $("#qr-x", ov).addEventListener("click", close);
  ov.addEventListener("click", e=>{ if (e.target===ov) close(); });
}
document.addEventListener("click", e=>{ const a=e.target.closest && e.target.closest("[data-site-qr]"); if (a){ e.preventDefault(); qrDialog("/", "Escanéalo para abrir Contradicta en el celular."); } });

/* Plazo para corregir el voto: después queda definitivo. */
const lockMs = () => S.meta.voteLockMs || 3*60e3;
const lockMinutes = () => Math.round(lockMs()/60e3);
function lockLeft(p){ return p.myVoteAt ? p.myVoteAt + lockMs() - Date.now() : null; }
const mmss = ms => { const s=Math.max(0,Math.ceil(ms/1000)); return `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`; };
function renderVote(p){
  const box = $("#vote-panel"); if (!box) return;
  const current = p.myVote ?? undefined;
  const voted = current!==undefined;
  const left = voted ? lockLeft(p) : null;
  const locked = voted && left!==null && left<=0;
  const d = S.draft[p.id] !== undefined && !locked ? S.draft[p.id] : current;
  const disabled = p.closed || locked;
  let body="";
  if (p.type==="single" || p.type==="multiple"){
    const sel = new Set(Array.isArray(d)?d:(d!==undefined?[d]:[]));
    body = p.options.map((o,i)=>`<button class="opt${p.type==="single"?" round":""}${sel.has(i)?" sel":""}" data-i="${i}" ${disabled?"disabled":""}><span class="box"></span><span translate="no">${esc(L(p).options[i])}</span></button>`).join("");
  } else if (p.type==="likert"){
    body = `<div class="likert">${LIKERT.map((l,i)=>`<button class="opt${d===i+1?" sel":""}" data-i="${i+1}" ${disabled?"disabled":""}><b>${i+1}</b>${esc(l)}</button>`).join("")}</div>`;
  } else {
    const val = d!==undefined ? d : 5;
    body = `<div class="spectrum">
      <div class="poles" translate="no"><span>← ${esc(L(p).left||"Tesis")}</span><span>${esc(L(p).right||"Antítesis")} →</span></div>
      <input type="range" min="0" max="10" step="1" value="${val}" id="rng" aria-label="Tu posición" ${disabled?"disabled":""}>
      <div class="val" id="rngv">${val}</div></div>`;
  }
  const editable = voted && !locked && !p.closed;
  box.dataset.lock = editable ? String(p.myVoteAt + lockMs()) : "";
  box.dataset.closed = String(!!p.closed);
  box.innerHTML = `<h4>${p.closed?"Votación cerrada":locked?"Tu voto · definitivo":voted?"Tu posición":"Toma posición"}</h4>${body}
    <div class="row">
      ${p.closed||locked?"":`<button class="btn" id="cast">${voted?"Actualizar voto":"Votar"}</button>`}
      ${editable?`<button class="btn ghost" id="retract">Retirar voto</button>`:""}
      <span class="note${voted?" ok":""}" id="vnote">${
        locked ? "Voto registrado y definitivo." :
        voted ? "Voto registrado." :
        p.type==="multiple" ? "Puedes marcar varias opciones." : ""}</span>
    </div>
    ${editable ? `<div class="lock-msg">⏱ Puedes cambiar o retirar tu voto durante <b data-lockleft>${mmss(left)}</b>. Después quedará <b>definitivo</b>.<span class="tbar"><i data-lockbar style="width:${Math.round(left/lockMs()*100)}%"></i></span></div>`
      : !voted && !p.closed ? `<p class="note" style="margin-top:12px">Al votar tendrás ${lockMinutes()} ${lockMinutes()===1?"minuto":"minutos"} para corregir tu voto; después será definitivo.</p>` : ""}
    ${!p.closed && !S.region ? `<p class="note" style="margin-top:12px">Indica arriba si participas desde México o desde el extranjero para comparar ambas miradas.</p>` : ""}`;

  if (p.type==="single"||p.type==="multiple"||p.type==="likert"){
    box.querySelectorAll(".opt").forEach(b=>b.addEventListener("click", ()=>{
      const i = Number(b.dataset.i);
      if (p.type==="multiple"){
        const base = S.draft[p.id] ?? current;
        const cur = new Set(Array.isArray(base) ? base : []);
        cur.has(i)?cur.delete(i):cur.add(i);
        S.draft[p.id] = [...cur].sort((a,b)=>a-b);
      } else S.draft[p.id] = i;
      renderVote(p);
    }));
  } else {
    const r=$("#rng"); if (r) r.addEventListener("input", ()=>{ S.draft[p.id]=Number(r.value); $("#rngv").textContent=r.value; });
  }
  const c=$("#cast");
  if (c) c.addEventListener("click", async ()=>{
    let val = S.draft[p.id] !== undefined ? S.draft[p.id] : current;
    if (p.type==="spectrum" && val===undefined) val = Number($("#rng").value);
    if (val===undefined || (Array.isArray(val) && !val.length)){ $("#vnote").textContent="Elige una opción primero."; $("#vnote").className="note"; return; }
    c.disabled=true; $("#vnote").textContent="Guardando…";
    try {
      const d = await api("POST", `/api/polls/${encodeURIComponent(p.id)}/vote`, {value:val, region:S.region});
      delete S.draft[p.id]; mergePoll(d.poll); const np=getPoll(p.id);
      renderVote(np); renderResults(np); renderCompare(np); renderArgs(np);
      toast(voted?"Voto actualizado":`Voto registrado · tienes ${lockMinutes()} min para corregirlo`);
    } catch(e){ if (e.data && e.data.locked){ delete S.draft[p.id]; return loadDetail(p.id); } c.disabled=false; $("#vnote").textContent=e.message; $("#vnote").className="note"; }
  });
  const rt=$("#retract");
  if (rt) rt.addEventListener("click", async ()=>{
    rt.disabled=true;
    try { const d = await api("DELETE", `/api/polls/${encodeURIComponent(p.id)}/vote`); delete S.draft[p.id]; mergePoll(d.poll); const np=getPoll(p.id); renderVote(np); renderResults(np); renderCompare(np); renderArgs(np); toast("Voto retirado"); }
    catch(e){ if (e.data && e.data.locked){ delete S.draft[p.id]; return loadDetail(p.id); } rt.disabled=false; $("#vnote").textContent=e.message; }
  });
}

function renderResults(p){
  const box=$("#res-panel"); if (!box) return;
  const t = p.agg;
  const mine = p.myVote;
  let body="";
  const legend = `<p class="legal-note">Ejercicio de opinión no probabilístico: no es una encuesta por muestreo, no tiene margen de error y no representa a la población. <a href="#metodologia">Metodología</a></p>`;
  if (t.masked){
    box.innerHTML = `<h4>Resultados en vivo</h4><div class="veda-box"><b>Veda electoral</b><p>Los resultados de las encuestas de política nacional se ocultan durante la veda electoral (LGIPE, art. 213). Puedes seguir votando: se mostrarán al terminar la veda.</p><div class="stats"><span>Votos <b>${fmt(t.n)}</b></span></div></div>${legend}`;
    return;
  }
  if (t.n===0){ body = `<div class="note">Todavía no hay votos. La contradicción espera ser expresada.</div>`; }
  else if (p.type==="single"||p.type==="multiple"){
    const mineSet = new Set(Array.isArray(mine)?mine:(mine!==null&&mine!==undefined?[mine]:[]));
    const max = Math.max(...t.counts);
    body = p.options.map((o,i)=>{ const pct = t.n? t.counts[i]/t.n*100 : 0;
      return `<div class="res-row${mineSet.has(i)?" mine":""}${t.counts[i]===max&&max>0?" lead":""}"><div class="lbl"><span translate="no">${esc(L(p).options[i])}</span><span>${Math.round(pct)}% · ${fmt(t.counts[i])}</span></div><div class="res-bar"><i style="width:${pct}%"></i></div></div>`; }).join("");
    if (p.type==="multiple") body += `<div class="note">Porcentajes sobre ${fmt(t.n)} participantes; pueden sumar más de 100%.</div>`;
  } else if (p.type==="likert"){
    body = LIKERT.map((l,i)=>{ const pct=t.counts[i]/t.n*100;
      return `<div class="res-row${mine===i+1?" mine":""}"><div class="lbl"><span>${i+1}. ${esc(l)}</span><span>${Math.round(pct)}% · ${fmt(t.counts[i])}</span></div><div class="res-bar"><i style="width:${pct}%"></i></div></div>`; }).join("");
  } else {
    const max = Math.max(...t.counts,1);
    const meanPos = t.mean/10;
    body = `<div class="poles" translate="no" style="display:flex;justify-content:space-between;font-weight:700;font-size:13px;margin-bottom:22px"><span>← ${esc(L(p).left||"Tesis")}</span><span>${esc(L(p).right||"Antítesis")} →</span></div>
      <div class="hist">${t.counts.map((c,i)=>`<div class="${mine===i?"mine":""}" style="height:${c/max*100}%" title="${i}: ${c}"></div>`).join("")}
        <span class="mean" style="left:calc(${(meanPos*(10/11)+ (0.5/11))*100}% - 1px)"></span></div>
      <div class="hist-x">${t.counts.map((c,i)=>`<span>${i}</span>`).join("")}</div>`;
  }
  const stats = (p.type==="likert"||p.type==="spectrum") && t.n ? `<div class="stats"><span>Media <b>${t.mean.toFixed(1)}</b></span><span>Desv. <b>${t.sd.toFixed(2)}</b></span><span>Votos <b>${fmt(t.n)}</b></span>${t.last24?`<span>Hoy <b>+${fmt(t.last24)}</b></span>`:""}</div>`
    : `<div class="stats"><span>Votos <b>${fmt(t.n)}</b></span>${t.last24?`<span>Hoy <b>+${fmt(t.last24)}</b></span>`:""}</div>`;
  const tp = t.tension===null?null:Math.round(t.tension*100);
  box.innerHTML = `<h4>Resultados en vivo</h4>${body}${stats}
    <div class="tension">
      <div class="big"><b>${tp===null?"—":tp}</b><span>${tensionLabel(t.tension)}</span></div>
      <div class="tmeter">${tp===null?"":`<i style="left:calc(${tp}% - 1px)"></i>`}</div>
      <div class="note" style="margin-top:6px">Índice de tensión (0–100): cuán dividida está la opinión. 0 = unanimidad; 100 = polarización máxima.</div>
    </div>${legend}`;
}

/* México vs. extranjero */
function renderCompare(p){
  const box=$("#cmp-panel"); if (!box) return;
  const t=p.agg, N=t.regionN;
  if (t.masked){ box.innerHTML = `<h4>México vs. el extranjero</h4><div class="note">Oculto durante la veda electoral.</div>`; return; }
  if (!N.mx && !N.ext){ box.innerHTML = `<h4>México vs. el extranjero</h4><div class="note">Aún no hay votos con región indicada. Elige arriba desde dónde participas para que tu voto entre en la comparación.</div>`; return; }
  let body="";
  if (p.type==="likert"||p.type==="spectrum"){
    const f = x => x===null ? "—" : x.toFixed(1);
    const gap = t.means.mx!==null && t.means.ext!==null ? Math.abs(t.means.mx-t.means.ext) : null;
    const scale = p.type==="likert"?4:10;
    body = `<div class="cmp-grid">
        <div class="st"><b>${f(t.means.mx)}</b><span>media en México · ${fmt(N.mx)} votos</span></div>
        <div class="off"><b>${f(t.means.ext)}</b><span>media en el extranjero · ${fmt(N.ext)} votos</span></div>
      </div>
      ${gap===null?"":`<div class="gap">Brecha: <b>${gap.toFixed(1)}</b> puntos · ${gap/scale<.1?"miradas casi idénticas":gap/scale<.25?"diferencia moderada":"contradicción entre ambas orillas"}</div>`}`;
  } else {
    const labels = L(p).options;
    body = `<div class="mini-lg"><span><i class="sw st"></i>México · ${fmt(N.mx)}</span><span><i class="sw off"></i>El extranjero · ${fmt(N.ext)}</span></div>` +
      labels.map((l,i)=>{ const a=N.mx?t.byRegion.mx[i]/N.mx*100:0, b=N.ext?t.byRegion.ext[i]/N.ext*100:0; const d=a-b;
        return `<div class="cmp-row"><div class="lbl"><span translate="no">${esc(l)}</span><em class="${d>0?"up":"down"}">${N.mx&&N.ext?(d>0?"+":"")+Math.round(d)+" pts":""}</em></div>
          <div class="pair"><i class="st" style="width:${a*.85}%"></i><b>${Math.round(a)}%</b></div>
          <div class="pair"><i class="off" style="width:${b*.85}%"></i><b>${Math.round(b)}%</b></div></div>`; }).join("");
  }
  box.innerHTML = `<h4>México vs. el extranjero</h4>${body}`;
}

/* Argumentos */
function renderArgs(p){
  const box=$("#args-panel"); if (!box) return;
  const list = S.detail.id===p.id ? S.detail.args : [];
  const voted = p.myVote!==null && p.myVote!==undefined;
  const keep = $("#arg-text") ? $("#arg-text").value : "";
  const hadFocus = document.activeElement && document.activeElement.id==="arg-text";
  box.innerHTML = `<h4>Argumentos · ${list.length}</h4>
    ${voted ? `<div class="arg-form"><textarea id="arg-text" maxlength="400" aria-label="Tu argumento" placeholder="¿Por qué piensas así? Defiende tu posición (${esc(stanceLabel(p,p.myVote))})."></textarea><button class="btn" id="arg-send">Publicar</button></div><div class="err" id="arg-err"></div>`
      : `<p class="note">Vota para poder publicar un argumento que defienda tu posición.</p>`}
    ${list.length ? list.map(a=>`<div class="arg${a.hidden?" is-hidden":""}">
        <span class="stance" translate="no">${esc(stanceLabel(p,a.stance))}</span>${modBadge(a)}
        <p translate="no">${esc(a.text)}</p>
        <div class="row"><span class="when">${ago(a.createdAt)}${a.mine?" · tuyo":""}</span>
          <span style="display:flex;gap:10px;align-items:center">${reportBtn("arg", a)}${a.mine||S.detail.canManage?`<button class="linkbtn" data-del="${esc(a.id)}">Eliminar</button>`:""}
          <button class="like${a.liked?" on":""}" data-like="${esc(a.id)}" aria-pressed="${a.liked}">▲ ${a.likes}</button></span></div>
      </div>`).join("") : `<div class="note">Todavía nadie ha argumentado. Sé la primera voz.</div>`}`;
  const ta=$("#arg-text");
  if (ta){ ta.value=keep; if (hadFocus){ ta.focus(); ta.setSelectionRange(keep.length, keep.length); } }
  const send=$("#arg-send");
  if (send) send.addEventListener("click", async ()=>{
    send.disabled=true; $("#arg-err").textContent="";
    try { const d=await api("POST", `/api/polls/${encodeURIComponent(p.id)}/args`, {text:ta.value}); ta.value=""; S.detail.args=d.args; renderArgs(getPoll(p.id)); toast("Argumento publicado"); }
    catch(e){ send.disabled=false; $("#arg-err").textContent=e.message; }
  });
  box.querySelectorAll("[data-like]").forEach(b=>b.addEventListener("click", async ()=>{
    b.disabled=true;
    try { const d=await api("POST", `/api/args/${encodeURIComponent(b.dataset.like)}/like`); S.detail.args=d.args; renderArgs(getPoll(p.id)); }
    catch(e){ b.disabled=false; toast(e.message); }
  }));
  box.querySelectorAll("[data-del]").forEach(b=>b.addEventListener("click", async ()=>{
    if (b.dataset.armed!=="1"){ b.dataset.armed="1"; b.textContent="¿Seguro?"; return; }
    try { const d=await api("DELETE", `/api/args/${encodeURIComponent(b.dataset.del)}`); S.detail.args=d.args; renderArgs(getPoll(p.id)); }
    catch(e){ toast(e.message); }
  }));
  wireReports(box);
}

/* Botón "Reportar" y distintivos de moderación */
function reportBtn(type, item){
  if (item.mine || item.hidden && !S.meta.admin) return "";
  return item.reported ? `<span class="reported">Reportado</span>` : `<button class="linkbtn" data-report="${type}:${esc(item.id)}">Reportar</button>`;
}
function modBadge(item){
  if (!S.meta.admin) return "";
  return `${item.hidden?'<span class="mod-badge">Oculto</span>':""}${item.reports?`<span class="mod-badge soft">${item.reports} ${item.reports===1?"reporte":"reportes"}</span>`:""}`;
}
function wireReports(box){
  box.querySelectorAll("[data-report]").forEach(b=>b.addEventListener("click", async ()=>{
    const [type, id] = b.dataset.report.split(":");
    if (await reportDialog(type, id)){ b.outerHTML = `<span class="reported">Reportado</span>`; if (S.detail.id) loadDetail(S.detail.id); }
  }));
}

/* ---------- Debate (mensajes de hasta 200 caracteres) ---------- */
const DEBATE_MAX = 200;
const DEBATE_MS = 24*3600e3;
const charLen = s => [...s].length;
/* Cada debate dura 24 h desde su primer mensaje. */
function debateState(p){
  if (!p.debateEndsAt) return {phase:"new"};
  const left = p.debateEndsAt - Date.now();
  return left > 0 ? {phase:"open", left} : {phase:"ended"};
}
function leftLabel(ms){
  const m = Math.max(1, Math.ceil(ms/60000)); const h = Math.floor(m/60);
  return h ? `${h} h ${m%60} min` : `${m} min`;
}
function composer(id, value, placeholder, btn){
  const n = charLen(value);
  return `<div class="composer">
    <textarea id="${id}" maxlength="${DEBATE_MAX}" rows="2" aria-label="Mensaje de debate" placeholder="${esc(placeholder)}">${esc(value)}</textarea>
    <div class="composer-foot"><span class="count${n>DEBATE_MAX-20?" warn":""}${n>DEBATE_MAX?" over":""}" data-count="${id}">${n}/${DEBATE_MAX}</span>
      <button class="btn" data-send="${id}" ${n<2||n>DEBATE_MAX?"disabled":""}>${btn}</button></div>
  </div>`;
}
function renderDebate(p){
  const box=$("#debate-panel"); if (!box) return;
  const list = S.detail.id===p.id ? (S.detail.comments||[]) : [];
  const D = S.debate;
  const focusId = document.activeElement && document.activeElement.tagName==="TEXTAREA" ? document.activeElement.id : null;
  const caret = focusId ? document.activeElement.selectionStart : 0;
  const total = list.reduce((s,c)=>s+1+c.replies.length,0);
  const ds = debateState(p), open = ds.phase!=="ended";
  if (!open){ D.replyTo=null; }
  box.dataset.ends = p.debateEndsAt || "";
  box.dataset.phase = ds.phase;
  const banner = ds.phase==="new"
    ? `<div class="deb-timer new">⏱ El debate dura <b>24 horas</b> a partir del primer mensaje.</div>`
    : ds.phase==="open"
    ? `<div class="deb-timer open">⏱ Debate abierto · cierra en <b data-countdown="${p.debateEndsAt}">${leftLabel(ds.left)}</b><span class="tbar"><i style="width:${Math.round(ds.left/DEBATE_MS*100)}%"></i></span></div>`
    : `<div class="deb-timer ended">Debate cerrado · duró 24 horas y terminó el ${new Date(p.debateEndsAt).toLocaleString(I18N.locale(),{day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"})}. Puedes leerlo, pero ya no recibe mensajes.</div>`;
  const msg = (c, isReply) => (c.hidden && !S.meta.admin)
    ? `<div class="msg${isReply?" reply":""} is-hidden"><p class="note" style="margin:0">Mensaje oculto por reportes de la comunidad, pendiente de revisión.</p></div>`
    : `<div class="msg${isReply?" reply":""}${c.mine?" own":""}${c.hidden?" is-hidden":""}">
      <div class="msg-h"><b>${esc(c.author)}</b>${c.mine?'<span class="you">tú</span>':""}${c.stance!==null&&c.stance!==undefined?`<span class="stance" translate="no">${esc(stanceLabel(p,c.stance))}</span>`:'<span class="nostance">sin votar</span>'}${modBadge(c)}<span class="when">${ago(c.createdAt)}</span></div>
      <p translate="no">${esc(c.text)}</p>
      <div class="msg-a">${isReply||!open||c.hidden?"":`<button class="linkbtn" data-reply="${esc(c.id)}">${D.replyTo===c.id?"Cancelar":"Responder"}</button>`}${reportBtn("comment", c)}${c.mine||S.detail.canManage?`<button class="linkbtn" data-cdel="${esc(c.id)}">Eliminar</button>`:""}</div>
    </div>`;
  box.innerHTML = `<h4>Debate · ${total} ${total===1?"mensaje":"mensajes"}</h4>
    ${banner}
    ${open ? `<p class="note" style="margin:0 0 12px">Máximo ${DEBATE_MAX} caracteres por mensaje: di lo esencial.${p.myVote===null||p.myVote===undefined?" Si votas, tu posición aparecerá junto a tu mensaje.":""}</p>
    ${composer("deb-new", D.text, "¿Qué opinas? Responde a la pregunta o a otra postura…", "Enviar")}` : ""}
    <div class="err" id="deb-err"></div>
    <div class="thread">${list.length ? list.map(c=>`<div class="msg-group">${msg(c,false)}
        ${c.replies.map(r=>msg(r,true)).join("")}
        ${D.replyTo===c.id?`<div class="reply-box">${composer("deb-reply", D.replyText, `Responder a ${c.author}…`, "Responder")}</div>`:""}
      </div>`).join("") : `<div class="note">${open?"Aún no hay mensajes. Abre el debate: el primer mensaje inicia el reloj de 24 horas.":"Este debate no tuvo mensajes."}</div>`}</div>`;

  box.querySelectorAll("textarea").forEach(ta=>ta.addEventListener("input", ()=>{
    if (ta.id==="deb-new") D.text=ta.value; else D.replyText=ta.value;
    const n=charLen(ta.value), c=box.querySelector(`[data-count="${ta.id}"]`), b=box.querySelector(`[data-send="${ta.id}"]`);
    c.textContent=`${n}/${DEBATE_MAX}`; c.classList.toggle("warn", n>DEBATE_MAX-20); c.classList.toggle("over", n>DEBATE_MAX);
    b.disabled = n<2 || n>DEBATE_MAX;
  }));
  box.querySelectorAll("textarea").forEach(ta=>ta.addEventListener("keydown", e=>{
    if (e.key==="Enter" && (e.ctrlKey||e.metaKey)){ e.preventDefault(); const b=box.querySelector(`[data-send="${ta.id}"]`); if (!b.disabled) b.click(); }
  }));
  box.querySelectorAll("[data-send]").forEach(b=>b.addEventListener("click", async ()=>{
    const isReply = b.dataset.send==="deb-reply";
    const text = (isReply?D.replyText:D.text).trim();
    b.disabled=true; $("#deb-err").textContent="";
    try {
      const d = await api("POST", `/api/polls/${encodeURIComponent(p.id)}/comments`, {text, parentId: isReply?D.replyTo:null});
      S.detail.comments=d.comments;
      const cur=getPoll(p.id); if (cur && !cur.debateEndsAt) cur.debateEndsAt = Date.now()+DEBATE_MS;
      if (isReply){ D.replyText=""; D.replyTo=null; } else D.text="";
      renderDebate(getPoll(p.id)); toast(isReply?"Respuesta enviada":"Mensaje enviado");
    } catch(e){ b.disabled=false; $("#deb-err").textContent=e.message; }
  }));
  box.querySelectorAll("[data-reply]").forEach(b=>b.addEventListener("click", ()=>{
    D.replyTo = D.replyTo===b.dataset.reply ? null : b.dataset.reply; D.replyText="";
    renderDebate(getPoll(p.id)); const t=$("#deb-reply"); if (t) t.focus();
  }));
  box.querySelectorAll("[data-cdel]").forEach(b=>b.addEventListener("click", async ()=>{
    if (b.dataset.armed!=="1"){ b.dataset.armed="1"; b.textContent="¿Seguro?"; return; }
    try { const d=await api("DELETE", `/api/comments/${encodeURIComponent(b.dataset.cdel)}`); S.detail.comments=d.comments; renderDebate(getPoll(p.id)); }
    catch(e){ toast(e.message); }
  }));
  wireReports(box);
  if (focusId){ const t=document.getElementById(focusId); if (t){ t.focus(); t.setSelectionRange(caret, caret); } }
}

/* Pestaña Debates: conversaciones activas */
function renderDebates(){
  S.builtFor="debates";
  const v=$("#view");
  const polls=[...S.polls.values()];
  const live = polls.filter(p=>debateState(p).phase==="open").sort((a,b)=>a.debateEndsAt-b.debateEndsAt);
  const quiet = polls.filter(p=>debateState(p).phase==="new").sort((a,b)=>b.agg.n-a.agg.n);
  const ended = polls.filter(p=>debateState(p).phase==="ended").sort((a,b)=>b.debateEndsAt-a.debateEndsAt);
  const card = p => { const ds=debateState(p); return `<a class="card" href="#p-${esc(p.id)}" data-debate="1">
      <div class="meta"><span class="tag">${esc(p.category)}</span>${ds.phase==="open"?`<span class="badge-new">⏱ quedan ${leftLabel(ds.left)}</span>`:ds.phase==="ended"?'<span class="tag red">Debate cerrado</span>':""}</div>
      <h3 translate="no">${esc(L(p).title)}</h3>
      <div class="foot"><span>${p.commentsCount?`${fmt(p.commentsCount)} ${p.commentsCount===1?"mensaje":"mensajes"} · ${ago(p.lastComment)}`:"Sin mensajes todavía"}</span><span>${tensionOf(p)===null?"Tensión —":"Tensión "+Math.round(tensionOf(p)*100)}</span></div>
    </a>`; };
  const active = live;
  v.innerHTML = `
    <h2 class="sec">Debates</h2>
    <p class="note" style="margin:-8px 0 20px;font-size:15px">Cada pregunta tiene su propio debate en vivo. Mensajes de máximo ${DEBATE_MAX} caracteres, y cada debate dura <b>24 horas</b> desde su primer mensaje.</p>
    ${!S.loaded ? '<div class="empty">Cargando…</div>' : `
      ${active.length?`<h4 class="sub-h">En curso · cierran pronto primero</h4><div class="grid" style="margin-bottom:28px">${active.map(card).join("")}</div>`:""}
      ${quiet.length?`<h4 class="sub-h">Abre el debate</h4><div class="grid" style="margin-bottom:28px">${quiet.map(card).join("")}</div>`:""}
      ${ended.length?`<h4 class="sub-h">Cerrados · solo lectura</h4><div class="grid">${ended.map(card).join("")}</div>`:""}
      ${!polls.length?'<div class="empty">Aún no hay encuestas.</div>':""}`}`;
  v.querySelectorAll("[data-debate]").forEach(a=>a.addEventListener("click", ()=>{ S.scrollTo="debate"; }));
}

function renderAdmin(p){
  const box=$("#admin"); if (!box) return;
  if (!(p.mine || S.detail.canManage)){ box.innerHTML=""; return; }
  box.innerHTML = `<button class="btn ghost" id="toggle">${p.closed?"Reabrir votación":"Cerrar votación"}</button>
    <button class="btn danger" id="del">Eliminar encuesta</button><span class="note" id="anote"></span>`;
  $("#toggle").addEventListener("click", async e=>{
    e.target.disabled=true;
    try{ const d=await api("PATCH", `/api/polls/${encodeURIComponent(p.id)}`, {closed:!p.closed}); mergePoll(d.poll); S.builtFor=null; render(true); }
    catch(ex){ $("#anote").textContent=ex.message; e.target.disabled=false; }
  });
  let armed=false;
  $("#del").addEventListener("click", async e=>{
    if (!armed){ armed=true; e.target.textContent="¿Seguro? Pulsa de nuevo"; setTimeout(()=>{ if(armed && e.target.isConnected){armed=false; e.target.textContent="Eliminar encuesta";} },4000); return; }
    e.target.disabled=true;
    try{ await api("DELETE", `/api/polls/${encodeURIComponent(p.id)}`); S.polls.delete(p.id); toast("Encuesta eliminada"); location.hash="encuestas"; }
    catch(ex){ $("#anote").textContent=ex.message; e.target.disabled=false; }
  });
}

/* ---------- Panel del creador (solo administración) ---------- */
function renderPanel(){
  S.builtFor="panel";
  const v=$("#view");
  if (!S.meta.admin){ v.innerHTML = `<h2 class="sec">Panel del creador</h2><div class="empty">Entra con tu contraseña de administración para ver el panel.<br><br><a class="btn" href="#admin">Entrar</a></div>`; return; }
  if (!S.loaded){ v.innerHTML = `<h2 class="sec">Panel del creador</h2><div class="empty">Cargando…</div>`; return; }
  const sort = S.panelSort || "votadas";
  const polls=[...S.polls.values()];
  const sum=(f)=>polls.reduce((a,p)=>a+(f(p)||0),0);
  const tot={n:sum(p=>p.agg.n), hoy:sum(p=>p.agg.last24), mx:sum(p=>p.agg.regionN&&p.agg.regionN.mx), ext:sum(p=>p.agg.regionN&&p.agg.regionN.ext), args:sum(p=>p.argsCount), msgs:sum(p=>p.commentsCount)};
  if (sort==="votadas") polls.sort((a,b)=>b.agg.n-a.agg.n);
  if (sort==="hoy") polls.sort((a,b)=>b.agg.last24-a.agg.last24 || b.agg.n-a.agg.n);
  if (sort==="recientes") polls.sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
  if (sort==="tensas") polls.sort((a,b)=>(tensionOf(b)??-1)-(tensionOf(a)??-1));
  const result = p => { const t=p.agg; if (!t.n) return "Sin votos todavía";
    if (t.masked) return "Resultados ocultos por veda electoral";
    if (p.type==="single"||p.type==="multiple"){ let i=0; t.counts.forEach((c,k)=>{ if (c>t.counts[i]) i=k; }); return `Va ganando: ${L(p).options[i]??""} (${Math.round(t.counts[i]/t.n*100)} %)`; }
    return t.mean===null ? "" : `Promedio: ${stanceLabel(p, Math.round(t.mean))}`; };
  const tile=(n,l)=>`<div class="pn-tile"><b>${fmt(n)}</b><span>${l}</span></div>`;
  const rows=polls.map(p=>{ const t=p.agg, tn=tensionOf(p), rn=t.regionN||{mx:0,ext:0};
    const est = p.hidden?'<span class="tag red">Oculta</span>':p.closed?'<span class="tag red">Cerrada</span>':'<span class="tag">Abierta</span>';
    return `<div class="pn-row">
      <div class="meta">${est}<span>${esc(p.category)}</span><span>${esc(TYPES[p.type]?.name||"")}</span></div>
      <a class="pn-title" href="#p-${esc(p.id)}" translate="no">${esc(L(p).title)}</a>
      <div class="pn-res">${esc(result(p))}</div>
      <div class="pn-stats"><span><b>${fmt(t.n)}</b> votos${t.last24?` · <span class="hot">+${fmt(t.last24)} hoy</span>`:""}</span><span>México ${fmt(rn.mx)} · Extranjero ${fmt(rn.ext)}</span><span>Tensión ${tn===null?"—":Math.round(tn*100)}</span><span>${fmt(p.argsCount||0)} arg. · ${fmt(p.commentsCount||0)} msj.</span></div>
      <div class="pn-links"><a href="#p-${esc(p.id)}">Ver detalle</a><a href="/api/polls/${esc(p.id)}/export.csv" download>CSV</a></div>
    </div>`; }).join("");
  v.innerHTML = `<h2 class="sec">Panel del creador</h2>
    <p class="note">Todas las encuestas, incluidas las ocultas y cerradas. Se actualiza en vivo.</p>
    <div class="pn-tiles">${tile(polls.length,"encuestas")}${tile(tot.n,"votos")}${tile(tot.hoy,"votos hoy")}${tile(tot.mx,"desde México")}${tile(tot.ext,"desde el extranjero")}${tile(tot.args+tot.msgs,"argumentos y mensajes")}</div>
    <div class="toolbar"><select id="pnsort" aria-label="Ordenar">
      <option value="votadas"${sort==="votadas"?" selected":""}>Más votadas</option>
      <option value="hoy"${sort==="hoy"?" selected":""}>Más votos hoy</option>
      <option value="recientes"${sort==="recientes"?" selected":""}>Más recientes</option>
      <option value="tensas"${sort==="tensas"?" selected":""}>Más tensas</option></select>
      <a class="btn ghost" href="#moderar">Moderación</a></div>
    <div class="pn-list">${rows||'<div class="empty">Aún no hay encuestas.</div>'}</div>`;
  $("#pnsort").addEventListener("change", e=>{ S.panelSort=e.target.value; renderPanel(); });
}

/* ---------- Crear ---------- */
function renderCreate(){
  S.builtFor="crear";
  const v=$("#view");
  const pf = S.prefill; S.prefill=null;
  const st = {type:"single", options:["",""], tr:{title:"", description:"", options:[], left:"", right:""}};
  if (pf){ st.type=pf.type; if ((pf.type==="single"||pf.type==="multiple") && pf.extra) st.options=[...pf.extra]; if (pf.type==="spectrum" && pf.extra){ st.left=pf.extra[0]; st.right=pf.extra[1]; } }
  // Las preguntas sugeridas ya traen su traducción al inglés.
  if (pf){ const D=(window.CONTENT_I18N||{}).en||{}; st.tr.title=D[pf.title]||""; st.tr.options=st.options.map(o=>D[o]||""); st.tr.left=D[st.left]||""; st.tr.right=D[st.right]||""; }
  const drawTr = () => {
    const box=$("#tr-typed"); if (!box) return;
    box.innerHTML = st.type==="single"||st.type==="multiple"
      ? st.options.map((o,i)=>`<input data-to="${i}" maxlength="140" placeholder="${esc(o||("Opción "+(i+1)))} → English" value="${esc(st.tr.options[i]||"")}">`).join("")
      : st.type==="spectrum" ? `<div class="two"><input id="left-en" maxlength="60" placeholder="${esc(st.left||"Polo izquierdo")} → English" value="${esc(st.tr.left)}"><input id="right-en" maxlength="60" placeholder="${esc(st.right||"Polo derecho")} → English" value="${esc(st.tr.right)}"></div>` : "";
    box.querySelectorAll("[data-to]").forEach(i=>i.addEventListener("input", ()=>{ st.tr.options[Number(i.dataset.to)] = i.value; }));
    const le=$("#left-en"), re=$("#right-en"); if (le){ le.addEventListener("input",()=>st.tr.left=le.value); re.addEventListener("input",()=>st.tr.right=re.value); }
  };
  const draw = () => {
    const optsHtml = st.type==="single"||st.type==="multiple" ? `
      <div class="field"><label>Opciones de respuesta</label>
        <div id="opts">${st.options.map((o,i)=>`<div class="optline"><input data-o="${i}" value="${esc(o)}" placeholder="Opción ${i+1}" aria-label="Opción ${i+1}" maxlength="140">${st.options.length>2?`<button type="button" data-rm="${i}" aria-label="Quitar">✕</button>`:""}</div>`).join("")}</div>
        ${st.options.length<10?`<button type="button" class="btn ghost" id="addopt" style="margin-top:4px">+ Añadir opción</button>`:""}
      </div>` : st.type==="spectrum" ? `
      <div class="field"><label>Los dos polos de la contradicción</label>
        <div class="two"><input id="left" placeholder="Polo izquierdo (0) · p. ej. Estado" maxlength="60" value="${esc(st.left||"")}"><input id="right" placeholder="Polo derecho (10) · p. ej. Mercado" maxlength="60" value="${esc(st.right||"")}"></div>
      </div>` : `<div class="field"><label>Escala</label><div class="note">${LIKERT.map((l,i)=>`${i+1}. ${l}`).join(" · ")}</div></div>`;
    $("#typed").innerHTML = optsHtml;
    v.querySelectorAll(".types button").forEach(b=>b.classList.toggle("on", b.dataset.t===st.type));
    v.querySelectorAll("[data-o]").forEach(i=>i.addEventListener("input", ()=>{ st.options[Number(i.dataset.o)] = i.value; const t=v.querySelector(`[data-to="${i.dataset.o}"]`); if (t) t.placeholder = (i.value||"…")+" → English"; }));
    v.querySelectorAll("[data-rm]").forEach(b=>b.addEventListener("click", ()=>{ const k=Number(b.dataset.rm); st.options.splice(k,1); st.tr.options.splice(k,1); draw(); }));
    drawTr();
    const add=$("#addopt"); if (add) add.addEventListener("click", ()=>{ st.options.push(""); draw(); const ins=v.querySelectorAll("[data-o]"); ins[ins.length-1].focus(); });
    const l=$("#left"), r=$("#right"); if (l){ l.addEventListener("input",()=>st.left=l.value); r.addEventListener("input",()=>st.right=r.value); }
  };
  v.innerHTML = `
    <h2 class="sec">Plantear una pregunta</h2>
    <div class="caveat" id="cprefill" hidden>Pregunta sugerida precargada. Ajusta el texto, el tipo o las opciones antes de publicar.</div>
    <form class="form" id="cf" novalidate>
      <div class="field"><label for="ct">Pregunta</label><input id="ct" maxlength="200" placeholder="¿Debe el Estado garantizar la vivienda como derecho?"></div>
      <div class="field"><label for="cd">Contexto (opcional)</label><textarea id="cd" maxlength="600" placeholder="Datos, antecedentes o matices que ayuden a responder."></textarea></div>
      <div class="two">
        <div class="field"><label for="cc">Categoría</label><select id="cc">${CATS.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join("")}</select></div>
        <div class="field"><label for="cz">Cierre automático (opcional)</label><input id="cz" type="datetime-local"><small class="hint">Déjalo vacío para mantenerla abierta.</small></div>
      </div>
      <div class="field"><label>Tipo de encuesta</label>
        <div class="types">${Object.entries(TYPES).map(([k,t])=>`<button type="button" data-t="${k}"><b>${t.name}</b><small>${t.desc}</small></button>`).join("")}</div></div>
      <div id="typed"></div>
      <details class="field tr-box"${pf?" open":""}><summary>Traducción al inglés (opcional)</summary>
        <p class="note">Si la agregas, quienes usen Contradicta en inglés verán tu pregunta traducida.</p>
        <input id="ct-en" maxlength="200" placeholder="Question in English" value="${esc(st.tr.title)}">
        <textarea id="cd-en" maxlength="600" placeholder="Context in English (optional)"></textarea>
        <div id="tr-typed"></div>
      </details>
      <label class="check"><input type="checkbox" id="cnoel"> <span>Confirmo que esta pregunta <b>no mide intención de voto</b> ni preferencias por candidaturas, partidos o coaliciones (no permitidas por la ley electoral). <a href="#terminos" target="_blank">Más información</a></span></label>
      <div class="err" id="cerr"></div>
      <div class="row"><button class="btn" type="submit" id="csub">Publicar encuesta</button><span class="note">Podrás cerrarla o eliminarla desde este dispositivo.</span></div>
    </form>`;
  v.querySelectorAll(".types button").forEach(b=>b.addEventListener("click", ()=>{ st.type=b.dataset.t; draw(); }));
  draw();
  if (pf){ $("#ct").value=pf.title; if (pf.category) $("#cc").value=pf.category; $("#cprefill").hidden=false; }
  $("#cf").addEventListener("submit", async e=>{
    e.preventDefault();
    const err=$("#cerr"); err.textContent="";
    const title=$("#ct").value.trim();
    if (title.length<5){ err.textContent="Escribe una pregunta (mínimo 5 caracteres)."; return; }
    if (!$("#cnoel").checked){ err.textContent="Confirma que la pregunta no mide intención de voto por candidaturas, partidos o coaliciones."; return; }
    const body = {title, description:$("#cd").value.trim(), category:$("#cc").value, type:st.type, noElectoral:true};
    const cz=$("#cz").value; if (cz){ const ts=new Date(cz).getTime(); if (!(ts>Date.now())){ err.textContent="La fecha de cierre debe estar en el futuro."; return; } body.closesAt=ts; }
    let trOpts = [];
    if (st.type==="single"||st.type==="multiple"){
      const pairs = st.options.map((o,i)=>[o.trim(), (st.tr.options[i]||"").trim()]).filter(([o])=>o);
      const opts = pairs.map(([o])=>o); trOpts = pairs.map(([,t])=>t);
      if (opts.length<2){ err.textContent="Añade al menos dos opciones."; return; }
      if (new Set(opts.map(o=>o.toLowerCase())).size!==opts.length){ err.textContent="Hay opciones repetidas."; return; }
      body.options=opts;
    }
    if (st.type==="spectrum"){
      body.left=(st.left||"").trim(); body.right=(st.right||"").trim();
      if (!body.left||!body.right){ err.textContent="Define ambos polos del espectro."; return; }
    }
    const tTitle = $("#ct-en").value.trim();
    if (tTitle) body.i18n = { en: { title:tTitle, description:$("#cd-en").value.trim(), options:trOpts, left:(st.tr.left||"").trim(), right:(st.tr.right||"").trim() } };
    $("#csub").disabled=true;
    try { const d = await api("POST", "/api/polls", body); mergePoll(d.poll); toast("Encuesta publicada"); location.hash = "p-"+d.poll.id; }
    catch(ex){
      $("#csub").disabled=false;
      if (ex.status===409 && ex.data && ex.data.id){ err.innerHTML = `${esc(ex.message)} <a href="#p-${esc(ex.data.id)}">Ir a votarla →</a>`; }
      else err.textContent = ex.message;
    }
  });
}

/* Aviso de veda electoral bajo la barra de estado */
function paintVeda(){
  let el=$("#veda-note");
  const v=S.meta.veda||{};
  if (!v.active){ if (el) el.remove(); return; }
  if (!el){ el=document.createElement("div"); el.id="veda-note"; el.className="veda-note"; $("#i18n-note").after(el); }
  el.innerHTML = `<b>Veda electoral en curso</b> · hasta el ${new Date(v.until).toLocaleString(I18N.locale(),{day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"})} · Se ocultan los resultados de las encuestas de política nacional (LGIPE, art. 213).`;
}

/* ---------- Cuentas, onboarding y alertas ---------- */
const en_ = () => I18N.lang()==="en";
async function loadAccount(){
  try { const d = await api("GET", "/api/account"); S.account = {enabled:d.enabled, user:d.user, unread:d.unread||0}; } catch(_){}
  paintAccount();
}
function paintAccount(){
  const box=$("#acct"); if (!box) return;
  const A=S.account;
  box.innerHTML = A.user
    ? `<a class="bell" href="#alertas" aria-label="Alertas">🔔${A.unread?`<b>${A.unread>99?"99+":A.unread}</b>`:""}</a><a class="acct-btn" href="#cuenta">Mi cuenta</a>`
    : `<a class="acct-btn primary" href="#entrar">Entrar</a>`;
}
const isFollowing = pid => !!(S.account.user && S.account.user.follows.polls.includes(pid));
async function toggleFollow(pid, btn){
  if (!S.account.user){ S.afterLogin = "p-"+pid; location.hash="entrar"; return; }
  const on = !isFollowing(pid);
  btn.disabled=true;
  try {
    const d = await api("POST", "/api/account/follow", {pollId:pid, on});
    S.account.user = d.user;
    btn.textContent = on ? "Siguiendo ✓" : "Seguir pregunta"; btn.classList.toggle("on", on);
    toast(on ? "Te avisaremos de novedades en esta pregunta" : "Dejaste de seguir esta pregunta");
  } catch(e){ toast(e.message); }
  btn.disabled=false;
}
function notifText(n){
  const d=n.data||{}, en=en_();
  const title = (en && d.i18n && d.i18n.en && d.i18n.en.title) || tc(d.title || "");
  const cat = I18N.t(d.category || "");
  if (n.type==="new_poll") return en ? `New poll in ${cat}: “${title}”` : `Nueva encuesta en ${cat}: «${title}»`;
  if (n.type==="debate") return en ? `New messages in the debate on “${title}”` : `Nuevos mensajes en el debate de «${title}»`;
  if (n.type==="shift") return d.leaderChanged
    ? (en ? `The leading option changed in “${title}”${d.leader?`: now “${tc(d.leader)}”`:""}` : `Cambió la opción líder en «${title}»${d.leader?`: ahora va «${d.leader}»`:""}`)
    : (en ? `Tension in “${title}” moved from ${d.from} to ${d.to}` : `La tensión en «${title}» pasó de ${d.from} a ${d.to}`);
  if (n.type==="closing") return d.what==="debate" ? (en?`The debate on “${title}” closes soon`:`El debate de «${title}» cierra pronto`) : (en?`Voting on “${title}” closes soon`:`La votación de «${title}» cierra pronto`);
  return title;
}
const NOTIF_ICON = {new_poll:"🆕", debate:"💬", shift:"📈", closing:"⏳"};

// Controles compartidos por el onboarding y Mi cuenta
function prefsForm(u){
  const f=u.follows, p=u.prefs;
  return `
    <div class="field"><label>Temas que sigues</label>
      <div class="chips" id="pf-cats">${CATS.map(c=>`<button type="button" class="chip${f.cats.includes(c)?" on":""}" data-c="${esc(c)}">${esc(c)}</button>`).join("")}</div></div>
    <div class="field"><label for="pf-kw">Palabras clave (separadas por comas)</label>
      <input id="pf-kw" maxlength="400" placeholder="p. ej. agua, remesas, salario mínimo" value="${esc(f.keywords.join(", "))}">
      <small class="hint">Te avisamos cuando se publique una encuesta que las mencione.</small></div>
    <div class="field"><label>Avísame cuando…</label>
      <label class="check"><input type="checkbox" data-t="newPoll"${p.triggers.newPoll?" checked":""}> <span>se publique una encuesta nueva de mis temas</span></label>
      <label class="check"><input type="checkbox" data-t="debate"${p.triggers.debate?" checked":""}> <span>haya mensajes nuevos en el debate de preguntas que sigo</span></label>
      <label class="check"><input type="checkbox" data-t="shift"${p.triggers.shift?" checked":""}> <span>los resultados de una pregunta que sigo cambien con fuerza</span></label>
      <label class="check"><input type="checkbox" data-t="closing"${p.triggers.closing?" checked":""}> <span>una votación o debate que sigo esté por cerrar</span></label></div>
    <div class="field"><label>Alertas por correo</label>
      <div class="radios">${[["inmediato","Al momento (agrupadas cada 15 min)"],["diario","Resumen diario (8:00 a. m.)"],["nunca","No enviar correos"]].map(([v,l])=>`<label class="check"><input type="radio" name="pf-freq" value="${v}"${p.emailFreq===v?" checked":""}> <span>${l}</span></label>`).join("")}</div>
      <label class="check" translate="no"><input type="checkbox" id="pf-mailok"${p.emailConsent?" checked":""}> <span>Acepto recibir en mi correo las alertas que elegí. Puedo darme de baja con un clic en cualquier correo.</span></label>
      <small class="hint">En la app siempre verás tus alertas en la campana 🔔.</small></div>`;
}
function readPrefs(box){
  const cats=[...box.querySelectorAll("#pf-cats .chip.on")].map(b=>b.dataset.c);
  const keywords=$("#pf-kw",box).value.split(",").map(s=>s.trim()).filter(s=>s.length>=3);
  const triggers={}; box.querySelectorAll("[data-t]").forEach(i=>triggers[i.dataset.t]=i.checked);
  const freq=(box.querySelector('input[name="pf-freq"]:checked')||{}).value||"diario";
  const mailok=$("#pf-mailok",box).checked;
  return { follows:{cats, keywords}, prefs:{triggers, emailFreq: mailok?freq:"nunca", emailConsent:mailok, lang:I18N.lang()} };
}
function wirePrefs(box){ box.querySelectorAll("#pf-cats .chip").forEach(b=>b.addEventListener("click", ()=>b.classList.toggle("on"))); }

async function renderAccount(r){
  S.builtFor=r;
  const v=$("#view"), A=S.account, u=A.user;
  if ((r==="entrar"||r==="entrar-vencido") && u){ location.hash = u.onboarded ? "cuenta" : "bienvenida"; return; }
  if (r==="entrar"||r==="entrar-vencido"){
    v.innerHTML = `<h2 class="sec">Entrar o crear cuenta</h2>
      ${r==="entrar-vencido"?`<div class="caveat legal-warn">El enlace venció o ya se usó. Pide uno nuevo.</div>`:""}
      ${!A.enabled ? `<div class="empty">Las cuentas estarán disponibles muy pronto. Mientras tanto puedes votar y debatir sin registrarte.</div>` : `
      <form class="form" id="lf2" novalidate style="max-width:520px">
        <p class="note" style="margin-top:0">Con una cuenta puedes seguir temas y preguntas y recibir alertas. <b>Tus votos siguen siendo anónimos</b>: no se asocian a tu cuenta.</p>
        <div class="field"><label for="le">Tu correo</label><input id="le" type="email" autocomplete="email" placeholder="nombre@correo.com" required></div>
        <label class="check" translate="no"><input type="checkbox" id="la-adult"> <span>Confirmo que tengo <b>18 años o más</b>.</span></label>
        <label class="check" translate="no"><input type="checkbox" id="la-accept"> <span>Acepto el <a href="#privacidad" target="_blank">aviso de privacidad</a> y los <a href="#terminos" target="_blank">términos y condiciones</a>.</span></label>
        <div class="err" id="lerr2"></div>
        <div class="row"><button class="btn" type="submit" id="lsub2">Enviarme el enlace</button></div>
        <p class="note">Te enviaremos un enlace para entrar, sin contraseña. Vence en 20 minutos.</p>
      </form>`}`;
    const f=$("#lf2");
    if (f) f.addEventListener("submit", async e=>{
      e.preventDefault(); const b=$("#lsub2"); b.disabled=true; $("#lerr2").textContent="";
      try {
        await api("POST", "/api/auth/request", {email:$("#le").value.trim(), adult:$("#la-adult").checked, accept:$("#la-accept").checked, lang:I18N.lang()==="en"?"en":"es"});
        f.innerHTML = `<h3 style="margin-top:0">Revisa tu correo 📬</h3><p>Si la dirección es correcta, te llegará un enlace para entrar en unos segundos. Revisa también la carpeta de spam o promociones.</p>`;
      } catch(err){ b.disabled=false; $("#lerr2").textContent=err.message; }
    });
    return;
  }
  if (!u){ v.innerHTML = `<div class="empty">Inicia sesión para ver esta sección.<br><br><a class="btn" href="#entrar">Entrar</a></div>`; return; }

  if (r==="bienvenida"){
    let step = 0;
    const steps = ["Bienvenida","Temas y alertas","Listo"];
    const draw = () => {
      v.innerHTML = `<h2 class="sec">${step===0?"¡Bienvenida, bienvenido!":step===1?"¿Qué te interesa?":"Todo listo"}</h2>
        <div class="steps">${steps.map((s,i)=>`<span class="${i<=step?"on":""}">${i+1}. ${s}</span>`).join("")}</div>
        <div class="form onboard" id="ob">${
          step===0 ? `<p>Contradicta mide <b>cuán dividida está la opinión</b> sobre los temas que importan. Con tu cuenta (<span translate="no">${esc(u.email)}</span>) puedes:</p>
            <ul class="ob-list"><li>🔎 <b>Seguir temas</b> y palabras clave, y enterarte cuando se publique una encuesta.</li><li>⭐ <b>Seguir preguntas</b> con el botón «Seguir pregunta».</li><li>🔔 Recibir <b>alertas</b> de debates, cambios fuertes de resultados y cierres próximos, en la app o por correo.</li><li>🕶️ Tus <b>votos siguen siendo anónimos</b>: nunca se ligan a tu cuenta.</li></ul>
            <div class="row"><button class="btn" id="ob-next">Empezar</button><a class="btn ghost" href="#encuestas" id="ob-skip">Saltar por ahora</a></div>`
          : step===1 ? `${prefsForm(u)}<div class="err" id="ob-err"></div><div class="row"><button class="btn" id="ob-next">Guardar y continuar</button><button class="btn ghost" id="ob-back">Atrás</button></div>`
          : `<p>Ya puedes explorar. Entra a cualquier encuesta y pulsa <b>«Seguir pregunta»</b> para recibir sus novedades. Tus alertas aparecen en la campana 🔔 de arriba.</p>
            <div class="row"><a class="btn" href="#encuestas">Ver encuestas</a><a class="btn ghost" href="#cuenta">Ajustar mi cuenta</a></div>`}</div>`;
      const ob=$("#ob");
      if (step===1) wirePrefs(ob);
      const nx=$("#ob-next"), bk=$("#ob-back"), sk=$("#ob-skip");
      if (bk) bk.addEventListener("click", ()=>{ step--; draw(); });
      if (sk) sk.addEventListener("click", ()=>{ api("PUT","/api/account",{onboarded:true}).then(d=>{ S.account.user=d.user; }).catch(()=>{}); });
      if (nx) nx.addEventListener("click", async ()=>{
        if (step===1){
          nx.disabled=true;
          try { const d = await api("PUT", "/api/account", {...readPrefs(ob), onboarded:true}); S.account.user=d.user; }
          catch(e){ nx.disabled=false; $("#ob-err").textContent=e.message; return; }
        }
        step++; draw();
        if (step===2 && S.afterLogin){ const go=S.afterLogin; S.afterLogin=null; setTimeout(()=>{ location.hash=go; }, 1200); }
      });
    };
    draw();
    return;
  }

  if (r==="cuenta"){
    const followed = u.follows.polls.map(id=>getPoll(id)).filter(Boolean);
    v.innerHTML = `<h2 class="sec">Mi cuenta</h2>
      <p class="note" style="margin-top:-8px">Sesión iniciada como <b translate="no">${esc(u.email)}</b> · <a href="#alertas">Ver mis alertas</a></p>
      <div class="form" id="acc" style="max-width:760px">
        ${prefsForm(u)}
        <div class="field"><label>Preguntas que sigues (${followed.length})</label>
          ${followed.length ? `<div class="rank">${followed.map(p=>`<a href="#p-${esc(p.id)}"><i>⭐</i><span translate="no">${esc(L(p).title)}</span><b data-unf="${esc(p.id)}" role="button">Dejar de seguir</b></a>`).join("")}</div>` : `<p class="note">Aún no sigues ninguna. Entra a una encuesta y pulsa «Seguir pregunta».</p>`}</div>
        <div class="err" id="acc-err"></div>
        <div class="row"><button class="btn" id="acc-save">Guardar cambios</button><button class="btn ghost" id="acc-out">Cerrar sesión</button><button class="btn danger" id="acc-del">Eliminar mi cuenta</button></div>
        <p class="note">Eliminar tu cuenta borra tu correo, tus preferencias, los temas que sigues y tus alertas. Tus votos anónimos no se ven afectados; para borrarlos usa «Eliminar mis datos» en el <a href="#privacidad">aviso de privacidad</a>.</p>
      </div>`;
    const acc=$("#acc"); wirePrefs(acc);
    acc.querySelectorAll("[data-unf]").forEach(b=>b.addEventListener("click", async e=>{ e.preventDefault(); e.stopPropagation();
      try { const d=await api("POST","/api/account/follow",{pollId:b.dataset.unf, on:false}); S.account.user=d.user; renderAccount("cuenta"); } catch(err){ toast(err.message); } }));
    $("#acc-save").addEventListener("click", async e=>{
      e.target.disabled=true; $("#acc-err").textContent="";
      try { const d=await api("PUT","/api/account",readPrefs(acc)); S.account.user=d.user; toast("Cambios guardados"); }
      catch(err){ $("#acc-err").textContent=err.message; }
      e.target.disabled=false;
    });
    $("#acc-out").addEventListener("click", async ()=>{ await api("POST","/api/auth/logout"); S.account.user=null; S.account.unread=0; paintAccount(); toast("Sesión cerrada"); location.hash="encuestas"; });
    $("#acc-del").addEventListener("click", async e=>{
      const b=e.target; if (b.dataset.armed!=="1"){ b.dataset.armed="1"; b.textContent="¿Seguro? Pulsa de nuevo"; return; }
      try { await api("DELETE","/api/account"); S.account.user=null; S.account.unread=0; paintAccount(); toast("Cuenta eliminada"); location.hash="encuestas"; }
      catch(err){ toast(err.message); }
    });
    return;
  }

  if (r==="alertas"){
    v.innerHTML = `<h2 class="sec">Mis alertas</h2><div class="empty">Cargando…</div>`;
    let d; try { d = await api("GET","/api/notifications"); } catch(e){ v.innerHTML=`<div class="empty">${esc(e.message)}</div>`; return; }
    if (route()!=="alertas") return;
    const items=d.items||[];
    v.innerHTML = `<h2 class="sec">Mis alertas</h2>
      <div class="row" style="margin:-6px 0 16px"><a class="btn ghost" href="#cuenta">Temas y preferencias</a>${items.some(n=>!n.read)?`<button class="btn ghost" id="al-read">Marcar todo como leído</button>`:""}</div>
      ${items.length ? `<div class="notif-list" translate="no">${items.map(n=>`<a class="notif${n.read?"":" unread"}" href="#p-${esc(n.pollId)}"><span class="ni">${NOTIF_ICON[n.type]||"🔔"}</span><span class="nt">${esc(notifText(n))}</span><span class="nw">${ago(n.createdAt)}</span></a>`).join("")}</div>`
        : `<div class="empty">Aún no tienes alertas. Sigue temas y preguntas para recibirlas.<br><br><a class="btn" href="#cuenta">Elegir temas</a></div>`}`;
    const mark = async () => { try { const r2=await api("POST","/api/notifications/read",{ids:"all"}); S.account.unread=r2.unread; paintAccount(); } catch(_){} };
    const b=$("#al-read"); if (b) b.addEventListener("click", ()=>{ mark().then(()=>renderAccount("alertas")); });
    if (items.some(n=>!n.read)) setTimeout(()=>{ if (route()==="alertas") mark(); }, 2500);
  }
}

/* ---------- Administración ---------- */
async function loadMeta(){
  try { const m = await api("GET", "/api/meta"); S.meta = {admin:!!m.admin, turnstile:m.turnstile||null, reportHideAt:m.reportHideAt, voteLockMs:m.voteLockMs, legal:m.legal||{}, consentVersion:m.consentVersion, veda:m.veda||{active:false}}; } catch(_){}
  paintAdminTab();
  paintVeda();
}
function paintAdminTab(){
  let a = document.querySelector('#tabs a[data-r="moderar"]');
  if (S.meta.admin && !a){ a=document.createElement("a"); a.href="#moderar"; a.dataset.r="moderar"; a.textContent="Moderación"; $("#tabs").appendChild(a); }
  if (!S.meta.admin && a) a.remove();
  if (a) a.classList.toggle("on", route()==="moderar");
}
function renderAdminLogin(){
  S.builtFor="admin";
  const v=$("#view");
  if (S.meta.admin){
    v.innerHTML = `<h2 class="sec">Administración</h2>
      <div class="form"><p>Tienes una sesión de administración activa en este navegador (dura 12 horas).</p>
      <div class="row"><a class="btn" href="#panel">Panel del creador</a><a class="btn ghost" href="#moderar">Ir a moderación</a><button class="btn ghost" id="logout">Cerrar sesión</button></div></div>`;
    $("#logout").addEventListener("click", async ()=>{ await api("POST","/api/admin/logout"); await loadMeta(); toast("Sesión cerrada"); location.hash="encuestas"; });
    return;
  }
  v.innerHTML = `<h2 class="sec">Administración</h2>
    <form class="form" id="lf" novalidate style="max-width:460px">
      <div class="field"><label for="lp">Contraseña de administración</label><input id="lp" type="password" autocomplete="current-password" required></div>
      <div class="err" id="lerr"></div>
      <div class="row"><button class="btn" type="submit" id="lsub">Entrar</button></div>
      <p class="note" style="margin-top:14px">Solo para quien modera Contradicta. Tras 5 intentos fallidos se bloquea el acceso durante 15 minutos.</p>
    </form>`;
  $("#lf").addEventListener("submit", async e=>{
    e.preventDefault();
    const b=$("#lsub"); b.disabled=true; $("#lerr").textContent="";
    try { await api("POST","/api/admin/login",{token:$("#lp").value}); $("#lp").value=""; await loadMeta(); await loadAll(); toast("Sesión iniciada"); location.hash="moderar"; }
    catch(err){ b.disabled=false; $("#lerr").textContent=err.message; }
  });
}
const TYPE_NAME = {comment:"Mensaje de debate", arg:"Argumento", poll:"Encuesta"};
const REASON_NAME = Object.fromEntries(REASONS.map(([k,l])=>[k,l]));
async function renderModeration(){
  S.builtFor="moderar";
  const v=$("#view");
  if (!S.meta.admin){ v.innerHTML = `<div class="empty">Necesitas iniciar sesión como administrador.<br><br><a class="btn" href="#admin">Entrar</a></div>`; return; }
  v.innerHTML = `<h2 class="sec">Moderación</h2><div class="empty">Cargando…</div>`;
  let items=[];
  try { items = (await api("GET","/api/admin/moderation")).items; }
  catch(e){ if (e.status===401){ await loadMeta(); return renderModeration(); } v.innerHTML=`<div class="empty">${esc(e.message)}</div>`; return; }
  if (route()!=="moderar") return;
  const hidden = items.filter(i=>i.hidden).length;
  v.innerHTML = `<h2 class="sec">Moderación</h2>
    <p class="note" style="margin:-8px 0 18px;font-size:15px">${items.length} ${items.length===1?"elemento":"elementos"} por revisar · ${hidden} ${hidden===1?"oculto":"ocultos"}. El contenido se oculta solo al recibir ${S.meta.reportHideAt||3} reportes de personas distintas.</p>
    <div class="row" style="margin:-6px 0 18px"><a class="btn ghost" href="/api/admin/backup" download>Descargar respaldo de la base de datos</a><span class="note">Archivo JSON con todos los datos, incluidos correos: guárdalo en un lugar seguro.</span></div>
    ${items.length ? `<div class="mod-list">${items.map(i=>`<div class="mod-item${i.hidden?" is-hidden":""}">
        <div class="meta"><span class="tag">${TYPE_NAME[i.type]}</span>${i.hidden?'<span class="mod-badge">Oculto</span>':'<span class="tag">Visible</span>'}<span>${i.reports} ${i.reports===1?"reporte":"reportes"}</span>${i.lastReport?`<span>· ${ago(i.lastReport)}</span>`:""}</div>
        <p class="mod-text" translate="no">${esc(i.text)}</p>
        ${i.type!=="poll"?`<a class="note" href="#p-${esc(i.pollId)}">En: ${esc(i.pollTitle)}</a>`:`<a class="note" href="#p-${esc(i.pollId)}">Abrir encuesta</a>`}
        ${Object.keys(i.reasons).length?`<div class="stats">${Object.entries(i.reasons).map(([k,n])=>`<span>${esc(REASON_NAME[k]||k)} <b>${n}</b></span>`).join("")}</div>`:""}
        <div class="row">
          ${i.hidden?`<button class="btn ghost" data-act="restore" data-t="${i.type}" data-id="${esc(i.id)}">Restaurar</button>`:`<button class="btn ghost" data-act="hide" data-t="${i.type}" data-id="${esc(i.id)}">Ocultar</button>`}
          ${i.reports&&!i.hidden?`<button class="btn ghost" data-act="dismiss" data-t="${i.type}" data-id="${esc(i.id)}">Descartar reportes</button>`:""}
          <button class="btn danger" data-act="delete" data-t="${i.type}" data-id="${esc(i.id)}">Eliminar</button>
        </div></div>`).join("")}</div>`
      : `<div class="empty">No hay nada pendiente. 🎉</div>`}`;
  v.querySelectorAll("[data-act]").forEach(b=>b.addEventListener("click", async ()=>{
    if (b.dataset.act==="delete" && b.dataset.armed!=="1"){ b.dataset.armed="1"; b.textContent="¿Eliminar definitivamente?"; return; }
    b.disabled=true;
    try { await api("POST","/api/admin/moderate",{type:b.dataset.t, id:b.dataset.id, action:b.dataset.act}); toast("Hecho"); renderModeration(); loadAll(); }
    catch(e){ b.disabled=false; toast(e.message); }
  }));
}

/* ---------- Manifiesto ---------- */
function renderAbout(){
  S.builtFor="manifiesto";
  $("#view").innerHTML = `
    <div class="cols">
      <div><h3>Praxis</h3><p>La opinión no es un dato inerte: se forma al confrontarse. Aquí cada pregunta es una tesis puesta a prueba por quienes participan.</p></div>
      <div><h3>Polos</h3><p>Las encuestas de espectro sitúan la opinión entre dos fuerzas opuestas —Estado y mercado, orden y libertad— en lugar de reducirla a sí o no.</p></div>
      <div><h3>Tensión</h3><p>Cada resultado lleva un índice de tensión: 0 cuando hay unanimidad, 100 cuando la sociedad está partida. No buscamos el consenso, lo medimos.</p></div>
      <div><h3>Compromiso</h3><p>Tras votar tienes ${lockMinutes()} minutos para corregir o retirar tu voto; después queda definitivo. Una posición tomada es una posición sostenida, y los resultados se actualizan en vivo para todos.</p></div>
      <div><h3>Argumento</h3><p>Votar no basta: cada posición puede defenderse con razones, y las mejores suben por el respaldo de los demás.</p></div>
      <div><h3>Dos orillas</h3><p>Millones de mexicanos viven fuera del país. Contradicta compara lo que se piensa en México y en el extranjero.</p></div>
    </div>
    <h2 class="sec" style="margin-top:36px">Tipos de encuesta</h2>
    <div class="cols">${Object.values(TYPES).map(t=>`<div><h3>${t.name}</h3><p>${t.desc}</p></div>`).join("")}</div>
    <h2 class="sec" style="margin-top:36px">Cómo funciona</h2>
    <div class="cols">
      <div><h3>Un voto por dispositivo</h3><p>No pedimos registro. Una cookie anónima identifica tu dispositivo para que no se duplique tu voto.</p></div>
      <div><h3>Datos abiertos</h3><p>Cada encuesta puede descargarse como CSV con los resultados agregados, sin datos personales.</p></div>
      <div><h3>Sin muestra representativa</h3><p>Los resultados reflejan solo a quienes participan. Son una conversación, no un sondeo científico.</p></div>
    </div>`;
}

/* ---------- Datos en vivo ---------- */
function onData(){
  paintStatus();
  const r = route();
  if (["crear","manifiesto","admin","moderar","privacidad","terminos","metodologia","entrar","entrar-vencido","bienvenida","cuenta","alertas"].includes(r)) return;
  if (r==="panel") return renderPanel();
  if (r==="pulso") return renderPulse();
  if (r==="debates") return renderDebates();
  if (r.startsWith("p-")){
    const pid=r.slice(2), p=getPoll(pid);
    if (!p || S.builtFor!=="p-"+pid){ render(true); return; }
    renderResults(p); renderCompare(p);
    const db=$("#debate-panel"); if (db && db.dataset.ends!==String(p.debateEndsAt||"")) renderDebate(p);
    // Si la encuesta se cerró o reabrió, redibujar (se compara un atributo, no el texto, que depende del idioma).
    const vp = $("#vote-panel");
    if (vp && vp.dataset.closed !== String(!!p.closed)) render(true);
    return;
  }
  renderList();
}

async function loadAll(){
  try {
    const d = await api("GET", "/api/polls");
    S.polls = new Map(d.polls.map(p=>[p.id,p]));
    S.stats = d.stats; S.online = d.online || S.online; S.loaded=true; S.failed=false;
  } catch(_){ S.failed=true; setTimeout(loadAll, 4000); }
  onData();
}

let statsTimer=null;
function scheduleStats(){ clearTimeout(statsTimer); statsTimer=setTimeout(async ()=>{ try { const d=await api("GET","/api/polls"); S.stats=d.stats; paintStatus(); if (route()==="pulso") renderPulse(); } catch(_){} }, 1500); }

function connect(){
  if (!window.EventSource) return;
  const es = new EventSource("/api/stream");
  let first = true;
  es.addEventListener("hello", e=>{ S.live=true; try { S.online=JSON.parse(e.data).online; } catch(_){} if (!first){ loadAll(); if (S.detail.id) loadDetail(S.detail.id); } first=false; paintStatus(); });
  es.addEventListener("online", e=>{ try { S.online=JSON.parse(e.data).online; } catch(_){} paintStatus(); });
  es.addEventListener("poll", e=>{ try { const p=JSON.parse(e.data); mergePoll(p); refreshStats(); scheduleStats(); onData(); } catch(_){} });
  es.addEventListener("deleted", e=>{ try { const {id}=JSON.parse(e.data); S.polls.delete(id); scheduleStats(); onData(); } catch(_){} });
  es.addEventListener("notify", e=>{ try { const d=JSON.parse(e.data); if (d.notification){ S.account.unread=(S.account.unread||0)+1; paintAccount(); toast(I18N.lang()==="en"?"New alert":"Nueva alerta"); if (route()==="alertas") renderAccount("alertas"); } } catch(_){} });
  es.addEventListener("resync", ()=>{ loadMeta(); loadAll(); if (S.detail.id) loadDetail(S.detail.id); });
  es.addEventListener("comments", async e=>{
    try {
      const {pollId}=JSON.parse(e.data);
      if (S.detail.id===pollId){ const d=await api("GET", `/api/polls/${encodeURIComponent(pollId)}/comments`); S.detail.comments=d.comments; if (route()==="p-"+pollId) renderDebate(getPoll(pollId)); }
      scheduleStats();
    } catch(_){}
  });
  es.addEventListener("args", async e=>{
    try {
      const {pollId}=JSON.parse(e.data);
      if (S.detail.id===pollId){ const d=await api("GET", `/api/polls/${encodeURIComponent(pollId)}`); mergePoll(d.poll); S.detail.args=d.args; const p=getPoll(pollId); if (route()==="p-"+pollId) renderArgs(p); }
      scheduleStats();
    } catch(_){}
  });
  es.onerror = () => { S.live=false; paintStatus(); };
}

/* Reloj del voto: cuenta regresiva del plazo para corregir; al terminar, el voto se muestra como definitivo */
setInterval(()=>{
  const box=$("#vote-panel"); if (!box || !box.dataset.lock) return;
  const left = Number(box.dataset.lock) - Date.now();
  if (left <= 0){ const r=route(); const p=r.startsWith("p-") && getPoll(r.slice(2)); if (p){ delete S.draft[p.id]; renderVote(p); toast("Tu voto ya es definitivo"); } return; }
  const t=$("[data-lockleft]", box); if (t) t.textContent = mmss(left);
  const bar=$("[data-lockbar]", box); if (bar) bar.style.width = Math.round(left/lockMs()*100)+"%";
}, 1000);

/* Reloj del debate: actualiza la cuenta regresiva y cierra el debate al llegar a 24 h */
setInterval(()=>{
  const r = route();
  if (r==="debates") return renderDebates();
  if (!r.startsWith("p-")) return;
  const p = getPoll(r.slice(2)), box=$("#debate-panel");
  if (!p || !box) return;
  if (box.dataset.phase !== debateState(p).phase) return renderDebate(p);
  document.querySelectorAll("[data-countdown]").forEach(el=>{
    const left = Number(el.dataset.countdown) - Date.now();
    el.textContent = leftLabel(left);
    const bar = el.parentElement.querySelector(".tbar i"); if (bar) bar.style.width = Math.round(Math.max(0,left)/DEBATE_MS*100)+"%";
  });
}, 20000);

/* ---------- Página no encontrada (dentro de la app) ---------- */
function renderNotFound(){
  S.builtFor="404";
  $("#view").innerHTML = `<div class="empty notfound"><p class="nf-code">404</p><h2 class="sec">Página no encontrada</h2><p>La sección que buscas no existe o cambió.</p><br><a class="btn" href="#encuestas">Volver al inicio</a></div>`;
}

/* ---------- Accesibilidad: teclado ---------- */
// "Saltar al contenido" lleva el foco al área principal sin cambiar de sección.
document.addEventListener("click", e=>{ const a=e.target.closest && e.target.closest("[data-skip]"); if (a){ e.preventDefault(); $("#view").focus(); } });
// Escape cierra la ventana emergente abierta (verificación, consentimiento, reporte, QR).
document.addEventListener("keydown", e=>{
  if (e.key!=="Escape") return;
  const modals=document.querySelectorAll(".modal"); const top=modals[modals.length-1];
  if (top){ const x=top.querySelector('[id$="-x"]'); if (x) x.click(); }
});
// Al abrir una ventana emergente, poner el foco en su primer control.
new MutationObserver(muts=>{ for (const m of muts) for (const n of m.addedNodes) if (n.classList && n.classList.contains("modal")) setTimeout(()=>{ const f=n.querySelector("input,button,a,textarea"); if (f) f.focus(); }, 30); }).observe(document.body, {childList:true});

/* ---------- Arranque ---------- */
const m = location.pathname.match(/^\/p\/([A-Za-z0-9_-]+)/);
if (m) history.replaceState(null, "", "/#p-"+m[1]);
store("adminToken", null);   // limpia la contraseña guardada por versiones anteriores
// Al cambiar de idioma, redibujar para que fechas y textos calculados usen el idioma nuevo.
window.addEventListener("langchange", ()=>{ if (route()!=="crear") { S.builtFor=null; render(true); } paintStatus(); });
paintRegion();
loadMeta().then(()=>{ if (["admin","moderar","panel","privacidad","terminos","metodologia"].includes(route())) render(true); });
loadAccount().then(()=>{ if (["entrar","entrar-vencido","bienvenida","cuenta","alertas"].includes(route()) || route().startsWith("p-")) { S.builtFor=null; render(true); } });
render(true);
loadAll();
connect();
})();
