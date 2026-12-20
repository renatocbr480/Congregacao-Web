"use strict";
/* Congregação — protótipo web com dados de exemplo.
   Nenhum dado real: tudo fica no localStorage deste aparelho.
   O botão Google usa o Firebase do Renato só para autenticação;
   na versão real, o e-mail da conta Google liga a pessoa ao
   cadastro feito pelo administrador. */
const CG = window.CG;
const firebaseConfig = {
      apiKey: "AIzaSyCWrA3axgkVdb4W0oH_7BubIvM9P5zgUeY",
      authDomain: "jogo-abc-e1d09.firebaseapp.com",
      projectId: "jogo-abc-e1d09",
      storageBucket: "jogo-abc-e1d09.firebasestorage.app",
      messagingSenderId: "833694130926",
      appId: "1:833694130926:web:f6bf540fd2e8e7345a89ff",
      measurementId: "G-QGWTPPQ2Q6"
    };
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>\"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const todayISO = () => new Date().toISOString().slice(0, 10);
const thisMonth = () => todayISO().slice(0, 7);
const DB_KEY = "congregacao-prototipo-db-v1";
const SESSION_KEY = "congregacao-prototipo-sessao-v1";

let db = loadDb();
let session = loadSession(); // {personId, via}
let view = "inicio";
let selectedTerritory = null;
let reportMonth = "2026-12";

function loadDb() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) { const d = JSON.parse(raw); if (d && d.version === 1) return d; }
  } catch (e) { /* segue para o exemplo */ }
  return CG.seed();
}
function saveDb() { try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch (e) {} }
function loadSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); } catch (e) { return null; }
}
function saveSession() {
  try {
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else localStorage.removeItem(SESSION_KEY);
  } catch (e) {}
}
const me = () => session ? CG.personById(db, session.personId) : null;
const name = id => CG.personName(db, id);
const can = area => CG.canAdmin(me(), area);

function toast(msg) {
  const t = document.createElement("div");
  t.className = "toast"; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}
function personOptions(selected, blankLabel) {
  let h = blankLabel ? `<option value="">${esc(blankLabel)}</option>` : "";
  for (const p of db.people)
    h += `<option value="${p.id}"${p.id === selected ? " selected" : ""}>${esc(p.name)}</option>`;
  return h;
}
function initials(n) {
  return n.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase();
}

/* ---------- entrada ---------- */
function renderLogin() {
  $("#app").innerHTML = `
  <div class="login">
    <div style="text-align:center;margin-bottom:18px">
      <img src="icon.svg" alt="" style="width:84px;height:84px;border-radius:22px">
      <h1 style="margin:12px 0 4px;font-size:26px;letter-spacing:-.5px">Congregação</h1>
      <div class="sub">Suas designações, territórios e relatórios num lugar só.</div>
    </div>
    <div class="banner">🧪 Protótipo com dados de exemplo — nenhum dado real da congregação.</div>
    <button class="googlebtn" id="btnGoogle">
      <svg width="20" height="20" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>
      Entrar com Google
    </button>
    <p class="sub" style="text-align:center;margin:14px 0">Na versão real, é só isso: sem ID, sem PIN.<br>Pra navegar no protótipo agora:</p>
    <div class="grid2">
      <button class="btn" id="btnDemoAdmin">👑 Ver como administrador</button>
      <button class="btn sec" id="btnDemoPub">👤 Ver como publicador</button>
    </div>
  </div>`;
  $("#btnDemoAdmin").onclick = () => enter("p1", "demonstração");
  $("#btnDemoPub").onclick = () => enter("p2", "demonstração");
  $("#btnGoogle").onclick = googleLogin;
}
function enter(personId, via) {
  session = { personId, via };
  saveSession();
  view = "inicio";
  render();
}
async function googleLogin() {
  try {
    if (typeof firebase === "undefined") throw new Error("sem Firebase");
    if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
    const provider = new firebase.auth.GoogleAuthProvider();
    const res = await firebase.auth().signInWithPopup(provider);
    const email = (res.user && res.user.email || "").toLowerCase();
    const found = db.people.find(p => p.email.toLowerCase() === email);
    if (found) { enter(found.id, "Google"); toast("Olá, " + found.name + "!"); }
    else {
      enter("p1", "Google");
      toast("Protótipo: seu e-mail não está nos exemplos, entrando como administrador de exemplo.");
    }
  } catch (e) {
    toast("Não consegui entrar com Google aqui — use a demonstração.");
  }
}

/* ---------- estrutura ---------- */
function render() {
  if (!me()) return renderLogin();
  const views = { inicio: viewInicio, programacao: viewProgramacao, territorios: viewTerritorios, relatorios: viewRelatorios, mais: viewMais };
  $("#app").innerHTML = `
  <div class="wrap">
    <header class="top">
      <img src="icon.svg" alt="">
      <div class="grow"><h1>${esc(db.congregation)}</h1><div class="sub">Protótipo · dados de exemplo</div></div>
      <button class="btn sec small" id="btnSair">Sair</button>
    </header>
    <div class="rolebar">
      <span aria-hidden="true">🎭</span>
      <select id="roleSelect" aria-label="Ver como">
        ${db.people.map(p => `<option value="${p.id}"${p.id === me().id ? " selected" : ""}>Ver como ${esc(p.name)}${CG.isAdmin(p) ? " (administra)" : ""}</option>`).join("")}
      </select>
    </div>
    <main id="main"></main>
  </div>
  <nav class="bottom">
    ${[["inicio", "🏠", "Início"], ["programacao", "🗓️", "Programação"], ["territorios", "🗺️", "Territórios"], ["relatorios", "📋", "Relatórios"], ["mais", "☰", "Mais"]]
      .map(([v, ic, label]) => `<button data-view="${v}" class="${view === v ? "on" : ""}"><span class="ic">${ic}</span>${label}</button>`).join("")}
  </nav>`;
  $("#btnSair").onclick = () => { session = null; saveSession(); render(); };
  $("#roleSelect").onchange = e => { session.personId = e.target.value; saveSession(); render(); };
  document.querySelectorAll("nav.bottom button").forEach(b => b.onclick = () => { view = b.dataset.view; render(); window.scrollTo(0, 0); });
  (views[view] || viewInicio)($("#main"));
}

function assignmentRows(list) {
  if (!list.length) return `<p class="muted">Nada por aqui ainda.</p>`;
  return list.map(a => `<div class="listrow"><div class="grow"><div class="bold">${esc(a.text)}</div><div class="sub">${esc(a.label)}</div></div></div>`).join("");
}

function viewInicio(el) {
  const p = me();
  const mine = CG.myAssignments(db, p.id);
  const myTerr = db.territories.filter(t => t.checkout && t.checkout.personId === p.id);
  const myReport = db.reports.find(r => r.personId === p.id && r.month === reportMonth);
  const summary = CG.reportSummary(db, reportMonth);
  const avg = CG.attendanceAverages(db);
  el.innerHTML = `
    <div class="card">
      <div class="row"><div class="avatar">${esc(initials(p.name))}</div>
        <div class="grow"><div class="bold" style="font-size:18px">Olá, ${esc(p.name.split(" ")[0])}!</div>
        <div class="sub">${esc(p.group)} · ${esc(p.email)}</div></div></div>
      <div style="margin-top:8px">${p.privileges.map(x => `<span class="tag">${esc(x)}</span>`).join("") || '<span class="tag">Publicador</span>'}</div>
    </div>
    <h2 class="sec">Minhas designações</h2>
    <div class="card">${assignmentRows(mine)}</div>
    <h2 class="sec">Meu território</h2>
    <div class="card">${myTerr.length ? myTerr.map(t => `
      <div class="listrow"><div class="grow"><div class="bold">Território ${t.number} — ${esc(t.name)}</div>
      <div class="sub">${esc(CG.territoryStatus(db, t, todayISO()).text)}</div></div>
      <button class="btn sec small" data-terr="${t.id}">Ver mapa</button></div>`).join("")
      : `<p class="muted">Nenhum território com você agora.</p>`}</div>
    <h2 class="sec">Meu relatório</h2>
    <div class="card"><div class="row"><div class="grow">
      ${myReport ? `<span class="tag green">Enviado ✓</span> <span class="sub">${myReport.studies} estudo(s)${myReport.hours ? " · " + myReport.hours + "h" : ""}</span>`
                 : `<span class="tag gold">Ainda não enviado</span>`}
      </div><button class="btn small" id="btnMyReport">${myReport ? "Editar" : "Enviar"}</button></div></div>
    ${CG.isAdmin(p) ? `
    <h2 class="sec">Administração</h2>
    <div class="grid2">
      <div class="stat"><div class="n">${db.people.length}</div><div class="sub">publicadores</div></div>
      <div class="stat"><div class="n">${summary.sent}/${db.people.length}</div><div class="sub">relatórios do mês</div></div>
      <div class="stat"><div class="n">${avg.semana}</div><div class="sub">assistência média · semana</div></div>
      <div class="stat"><div class="n">${avg.fimDeSemana}</div><div class="sub">assistência média · fim de semana</div></div>
    </div>` : ""}`;
  el.querySelectorAll("[data-terr]").forEach(b => b.onclick = () => { selectedTerritory = b.dataset.terr; view = "territorios"; render(); });
  $("#btnMyReport").onclick = () => { view = "relatorios"; render(); };
}

/* ---------- programação ---------- */
function editableSelect(area, value, onchangeAttr, blankLabel) {
  if (!can(area)) return `<span class="bold">${esc(value ? name(value) : "—")}</span>`;
  return `<select class="field" style="width:auto;max-width:220px;padding:7px 10px" ${onchangeAttr}>${personOptions(value, blankLabel || "—")}</select>`;
}
function viewProgramacao(el) {
  el.innerHTML = `
    <h2 class="sec">Reunião Vida e Ministério</h2>
    ${db.clm.map(w => `<div class="card"><h3>${esc(w.label)}</h3>
      <div class="listrow"><div class="grow">Presidente</div>${editableSelect("reuniao", w.chairmanId, `data-clm="${w.id}" data-field="chairmanId"`)}</div>
      <div class="listrow"><div class="grow">Oração</div>${editableSelect("reuniao", w.prayerId, `data-clm="${w.id}" data-field="prayerId"`)}</div>
      ${w.parts.map(part => `<div class="listrow"><div class="grow">${esc(part.title)}${part.partnerId ? `<div class="sub">ajudante: ${esc(name(part.partnerId))}</div>` : ""}${part.readerId ? `<div class="sub">leitor: ${esc(name(part.readerId))}</div>` : ""}</div>
        ${editableSelect("reuniao", part.personId, `data-clm="${w.id}" data-part="${part.id}"`)}</div>`).join("")}
    </div>`).join("")}
    <h2 class="sec">Discursos públicos</h2>
    ${db.talks.map(t => `<div class="card"><div class="row"><h3 class="grow" style="margin:0">${esc(t.label)}</h3>
      <span class="tag ${t.kind === "Local" ? "green" : t.kind === "Visitante" ? "gold" : ""}">${esc(t.kind)}</span></div>
      <p style="margin:8px 0"><span class="bold">${esc(t.speaker)}</span> <span class="muted">(${esc(t.congregation)})</span><br><span class="sub">${esc(t.theme)}</span></p>
      <div class="listrow"><div class="grow">Presidente</div>${editableSelect("discursos", t.chairmanId, `data-talk="${t.id}" data-field="chairmanId"`)}</div>
      <div class="listrow"><div class="grow">Leitura de A Sentinela</div>${editableSelect("discursos", t.readerId, `data-talk="${t.id}" data-field="readerId"`)}</div>
      ${t.hospitality ? `<div class="sub" style="margin-top:6px">🏠 Hospitalidade: ${esc(t.hospitality)}</div>` : ""}
    </div>`).join("")}
    <h2 class="sec">Tarefas</h2>
    <div class="card">${db.duties.map(d => `
      <div class="bold" style="margin-top:6px">${esc(d.label)}</div>
      ${[["soundId", "Som"], ["videoId", "Vídeo"], ["mic1Id", "Microfone 1"], ["mic2Id", "Microfone 2"], ["attendantId", "Indicador"]]
        .map(([k, n]) => `<div class="listrow"><div class="grow">${n}</div>${editableSelect("tarefas", d[k], `data-duty="${d.id}" data-field="${k}"`)}</div>`).join("")}`).join("")}
    </div>
    <h2 class="sec">Limpeza</h2>
    <div class="card">${db.cleaning.map(c => `<div class="listrow"><div class="grow"><div class="bold">${esc(c.group)}</div><div class="sub">${esc(c.label)}</div></div>
      ${editableSelect("limpeza", c.personId, `data-clean="${c.id}"`)}</div>`).join("")}</div>
    <h2 class="sec">Serviço de campo</h2>
    <div class="card">${db.fieldService.map(f => `<div class="listrow"><div class="grow"><div class="bold">${esc(f.label)}</div><div class="sub">${esc(f.place)}</div></div>
      ${editableSelect("campo", f.conductorId, `data-field-service="${f.id}"`)}</div>`).join("")}</div>
    <h2 class="sec">Testemunho público</h2>
    <div class="card">${db.publicWitnessing.map(w => `<div class="listrow"><div class="grow"><div class="bold">${esc(w.label)}</div><div class="sub">${esc(w.place)}</div></div>
      <div class="bold">${esc(name(w.person1Id))} e ${esc(name(w.person2Id))}</div></div>`).join("")}</div>`;
  el.querySelectorAll("select[data-clm]").forEach(s => s.onchange = () => {
    const w = db.clm.find(x => x.id === s.dataset.clm);
    if (s.dataset.part) w.parts.find(x => x.id === s.dataset.part).personId = s.value;
    else w[s.dataset.field] = s.value;
    saveDb(); toast("Programação atualizada ✓");
  });
  el.querySelectorAll("select[data-talk]").forEach(s => s.onchange = () => {
    db.talks.find(x => x.id === s.dataset.talk)[s.dataset.field] = s.value; saveDb(); toast("Atualizado ✓");
  });
  el.querySelectorAll("select[data-duty]").forEach(s => s.onchange = () => {
    db.duties.find(x => x.id === s.dataset.duty)[s.dataset.field] = s.value; saveDb(); toast("Atualizado ✓");
  });
  el.querySelectorAll("select[data-clean]").forEach(s => s.onchange = () => {
    db.cleaning.find(x => x.id === s.dataset.clean).personId = s.value; saveDb(); toast("Atualizado ✓");
  });
  el.querySelectorAll("select[data-field-service]").forEach(s => s.onchange = () => {
    db.fieldService.find(x => x.id === s.dataset.fieldService).conductorId = s.value; saveDb(); toast("Atualizado ✓");
  });
}

/* ---------- territórios ---------- */
function mapSvg() {
  const streets = [];
  for (let x = 0; x <= 500; x += 50) streets.push(`<line x1="${x}" y1="0" x2="${x}" y2="360" stroke="#ffffff" stroke-width="9"/>`);
  for (let y = 0; y <= 360; y += 45) streets.push(`<line x1="0" y1="${y}" x2="500" y2="${y}" stroke="#ffffff" stroke-width="9"/>`);
  const polys = db.territories.map(t => {
    const pts = t.polygon.map(p => p.join(",")).join(" ");
    const cx = t.polygon.reduce((s, p) => s + p[0], 0) / t.polygon.length;
    const cy = t.polygon.reduce((s, p) => s + p[1], 0) / t.polygon.length;
    const sel = selectedTerritory === t.id;
    return `<g data-map-terr="${t.id}" style="cursor:pointer">
      <polygon points="${pts}" fill="${t.color}" fill-opacity="${sel ? 0.45 : 0.25}" stroke="${t.color}" stroke-width="${sel ? 4 : 2.5}" stroke-linejoin="round"/>
      <circle cx="${cx}" cy="${cy}" r="17" fill="${t.color}"/>
      <text x="${cx}" y="${cy + 6}" text-anchor="middle" fill="#fff" font-weight="800" font-size="17">${t.number}</text>
    </g>`;
  }).join("");
  return `<svg viewBox="0 0 500 360" role="img" aria-label="Mapa de exemplo dos territórios">
    <rect width="500" height="360" fill="#eef3ea"/>${streets.join("")}${polys}
    <text x="14" y="350" font-size="12" fill="#68708c">Ruas de exemplo — na versão real, o desenho vem do KML do NWS</text></svg>`;
}
function viewTerritorios(el) {
  const sel = db.territories.find(t => t.id === selectedTerritory);
  el.innerHTML = `
    <h2 class="sec">Mapa dos territórios</h2>
    <div class="mapbox">${mapSvg()}</div>
    ${sel ? territoryDetail(sel) : ""}
    <h2 class="sec">Territórios</h2>
    <div class="card">${db.territories.map(t => {
      const st = CG.territoryStatus(db, t, todayISO());
      return `<div class="listrow"><div class="avatar" style="background:${t.color}">${t.number}</div>
        <div class="grow"><div class="bold">${esc(t.name)}</div><div class="sub">${esc(st.text)}</div></div>
        <span class="tag ${st.state === "disponivel" ? "green" : "gold"}">${st.state === "disponivel" ? "Disponível" : "Entregue"}</span>
        <button class="btn sec small" data-open-terr="${t.id}">Abrir</button></div>`;
    }).join("")}</div>`;
  el.querySelectorAll("[data-map-terr]").forEach(g => g.onclick = () => { selectedTerritory = g.dataset.mapTerr; render(); });
  el.querySelectorAll("[data-open-terr]").forEach(b => b.onclick = () => { selectedTerritory = b.dataset.openTerr; render(); window.scrollTo(0, 0); });
  const btnOut = $("#btnCheckout"), btnBack = $("#btnReturn"), btnDnv = $("#btnDnv");
  if (btnOut) btnOut.onclick = () => {
    const personId = $("#checkoutPerson").value;
    if (CG.checkoutTerritory(db, sel.id, personId, todayISO())) { saveDb(); toast("Território entregue a " + name(personId) + " ✓"); render(); }
  };
  if (btnBack) btnBack.onclick = () => {
    const worked = $("#workedCheck").checked;
    if (CG.returnTerritory(db, sel.id, todayISO(), worked)) { saveDb(); toast(worked ? "Devolvido e registrado como trabalhado ✓" : "Devolvido ✓"); render(); }
  };
  if (btnDnv) btnDnv.onclick = () => {
    const v = $("#dnvInput").value.trim();
    if (!v) return;
    sel.doNotVisit.push(v); saveDb(); render();
  };
}
function territoryDetail(t) {
  const st = CG.territoryStatus(db, t, todayISO());
  const admin = can("territorios");
  const mine = t.checkout && t.checkout.personId === me().id;
  return `<div class="card">
    <div class="row"><div class="avatar" style="background:${t.color}">${t.number}</div>
      <div class="grow"><div class="bold" style="font-size:17px">Território ${t.number} — ${esc(t.name)}</div>
      <div class="sub">${esc(st.text)}${t.checkout ? " · desde " + esc(t.checkout.since.split("-").reverse().join("/")) : ""}</div></div></div>
    ${t.doNotVisit.length ? `<h2 class="sec">🚫 Não visitar</h2>${t.doNotVisit.map(a => `<div class="listrow"><div class="grow">${esc(a)}</div></div>`).join("")}` : ""}
    ${admin ? `<label class="flabel">Adicionar endereço que não deve ser visitado</label>
      <div class="row"><input class="field grow" id="dnvInput" placeholder="Rua, número"><button class="btn sec small" id="btnDnv">Adicionar</button></div>` : ""}
    ${!t.checkout && admin ? `<label class="flabel">Entregar para</label>
      <div class="row"><select class="field grow" id="checkoutPerson">${personOptions(me().id)}</select>
      <button class="btn small" id="btnCheckout">Entregar</button></div>` : ""}
    ${t.checkout && (admin || mine) ? `<label class="flabel"><input type="checkbox" id="workedCheck" checked> Foi trabalhado por completo</label>
      <button class="btn wide" id="btnReturn">Devolver território</button>` : ""}
    ${t.history.length ? `<h2 class="sec">Histórico</h2>${t.history.map(h => `
      <div class="listrow"><div class="grow"><span class="bold">${esc(name(h.personId))}</span>
      <div class="sub">${esc(h.out.split("-").reverse().join("/"))} → ${esc(h.back.split("-").reverse().join("/"))}</div></div>
      ${h.worked ? '<span class="tag green">Trabalhado ✓</span>' : '<span class="tag">Devolvido</span>'}</div>`).join("")}` : ""}
  </div>`;
}

/* ---------- relatórios e assistência ---------- */
function viewRelatorios(el) {
  const p = me();
  const mine = db.reports.find(r => r.personId === p.id && r.month === reportMonth);
  const summary = CG.reportSummary(db, reportMonth);
  const avg = CG.attendanceAverages(db);
  el.innerHTML = `
    <h2 class="sec">Meu relatório — dezembro de 2026</h2>
    <div class="card">
      <label class="flabel"><input type="checkbox" id="repPart" ${!mine || mine.participated ? "checked" : ""}> Participei no ministério este mês</label>
      <label class="flabel">Estudos bíblicos</label>
      <input class="field" id="repStudies" type="number" min="0" inputmode="numeric" value="${mine ? mine.studies : 0}">
      <label class="flabel">Horas (pioneiros)</label>
      <input class="field" id="repHours" type="number" min="0" inputmode="numeric" value="${mine ? mine.hours : 0}">
      <div style="height:12px"></div>
      <button class="btn wide" id="btnSendReport" ${summary.closed ? "disabled" : ""}>${summary.closed ? "Mês fechado" : mine ? "Atualizar relatório" : "Enviar relatório"}</button>
    </div>
    ${can("relatorios") ? `
    <h2 class="sec">Relatórios da congregação</h2>
    <div class="grid2">
      <div class="stat"><div class="n">${summary.sent}</div><div class="sub">enviados</div></div>
      <div class="stat"><div class="n">${summary.missing}</div><div class="sub">faltando</div></div>
      <div class="stat"><div class="n">${summary.studies}</div><div class="sub">estudos bíblicos</div></div>
      <div class="stat"><div class="n">${summary.hours}h</div><div class="sub">horas de pioneiros</div></div>
    </div>
    <div class="card"><table><tr><th>Publicador</th><th>Grupo</th><th>Estudos</th><th>Horas</th><th></th></tr>
      ${db.people.map(person => {
        const r = db.reports.find(x => x.personId === person.id && x.month === reportMonth);
        return `<tr><td class="bold">${esc(person.name)}</td><td>${esc(person.group)}</td>
          <td>${r ? r.studies : "—"}</td><td>${r && r.hours ? r.hours + "h" : "—"}</td>
          <td>${r ? '<span class="tag green">✓</span>' : '<span class="tag gold">falta</span>'}</td></tr>`;
      }).join("")}</table>
      <div style="height:10px"></div>
      ${summary.closed ? `<span class="tag green">Mês fechado ✓</span>`
        : `<button class="btn wide" id="btnCloseMonth">Fechar o mês</button>`}
    </div>` : ""}
    <h2 class="sec">Assistência às reuniões</h2>
    <div class="grid2">
      <div class="stat"><div class="n">${avg.semana}</div><div class="sub">média · semana</div></div>
      <div class="stat"><div class="n">${avg.fimDeSemana}</div><div class="sub">média · fim de semana</div></div>
    </div>
    <div class="card">${[...db.attendance].reverse().map(a => `
      <div class="listrow"><div class="grow"><span class="bold">${esc(a.date.split("-").reverse().join("/"))}</span>
      <span class="sub"> · ${esc(a.kind)}</span></div><span class="bold">${a.total}</span></div>`).join("")}
      ${can("assistencia") ? `<label class="flabel">Registrar assistência</label>
      <div class="row"><select class="field" id="attKind" style="width:auto"><option>Semana</option><option>Fim de semana</option></select>
      <input class="field grow" id="attTotal" type="number" min="0" inputmode="numeric" placeholder="Total">
      <button class="btn small" id="btnAtt">Salvar</button></div>` : ""}
    </div>`;
  const btn = $("#btnSendReport");
  if (btn) btn.onclick = () => {
    const data = { participated: $("#repPart").checked, studies: +$("#repStudies").value || 0, hours: +$("#repHours").value || 0 };
    if (mine) Object.assign(mine, data);
    else db.reports.push({ id: "r" + Date.now(), personId: p.id, month: reportMonth, note: "", ...data });
    saveDb(); toast("Relatório enviado ✓"); render();
  };
  const close = $("#btnCloseMonth");
  if (close) close.onclick = () => {
    if (!confirm("Fechar o mês? Os relatórios não poderão mais ser alterados.")) return;
    db.closedMonths.push(reportMonth); saveDb(); toast("Mês fechado ✓"); render();
  };
  const att = $("#btnAtt");
  if (att) att.onclick = () => {
    const total = +$("#attTotal").value;
    if (!total) return;
    db.attendance.push({ id: "a" + Date.now(), date: todayISO(), kind: $("#attKind").value, total });
    saveDb(); toast("Assistência registrada ✓"); render();
  };
}

/* ---------- mais: publicadores, grupos, ajustes ---------- */
function viewMais(el) {
  el.innerHTML = `
    <h2 class="sec">Publicadores</h2>
    <div class="card">
      ${db.people.map(person => `<div class="listrow"><div class="avatar">${esc(initials(person.name))}</div>
        <div class="grow"><div class="bold">${esc(person.name)}</div>
        <div class="sub">${esc(person.group)} · ${esc(person.email)}</div>
        <div>${person.privileges.map(x => `<span class="tag">${esc(x)}</span>`).join("")}${CG.isAdmin(person) ? '<span class="tag gold">administra</span>' : ""}</div></div>
        ${can("publicadores") ? `<button class="btn sec small" data-edit-person="${person.id}">✎</button>` : ""}</div>`).join("")}
      ${can("publicadores") ? `<div style="height:8px"></div><button class="btn wide" id="btnNewPerson">＋ Novo publicador</button>` : ""}
    </div>
    <h2 class="sec">Grupos de campo</h2>
    ${db.groups.map(g => `<div class="card"><h3>${esc(g.name)}</h3>
      <div class="sub">Superintendente: <span class="bold">${esc(name(g.overseerId))}</span>${g.assistantId ? " · ajudante: " + esc(name(g.assistantId)) : ""}</div>
      <div class="sub">📍 ${esc(g.place)} · 🕘 ${esc(g.time)}</div>
      <div style="margin-top:8px">${db.people.filter(x => x.group === g.name).map(x => `<span class="tag">${esc(x.name)}</span>`).join("")}</div>
    </div>`).join("")}
    <h2 class="sec">Protótipo</h2>
    <div class="card">
      <p class="sub" style="margin-top:0">Dados de exemplo guardados só neste aparelho. Nada é enviado para servidor nenhum.</p>
      <button class="btn sec wide" id="btnReset">↺ Voltar aos dados de exemplo</button>
    </div>`;
  el.querySelectorAll("[data-edit-person]").forEach(b => b.onclick = () => personForm(CG.personById(db, b.dataset.editPerson)));
  const btnNew = $("#btnNewPerson");
  if (btnNew) btnNew.onclick = () => personForm(null);
  $("#btnReset").onclick = () => {
    if (!confirm("Voltar aos dados de exemplo? As alterações do protótipo serão apagadas.")) return;
    db = CG.seed(); saveDb(); selectedTerritory = null; toast("Dados de exemplo restaurados ✓"); render();
  };
}
function personForm(person) {
  const isNew = !person;
  const p = person || { id: "p" + Date.now(), name: "", email: "", group: "Grupo 1", privileges: [], adminAreas: [], family: "" };
  const modal = document.createElement("div");
  modal.className = "modal";
  modal.innerHTML = `<div class="sheet">
    <h3 style="margin:0 0 4px">${isNew ? "Novo publicador" : "Editar publicador"}</h3>
    <p class="sub" style="margin:0">A pessoa entra só com a conta Google deste e-mail.</p>
    <label class="flabel">Nome</label><input class="field" id="pfName" value="${esc(p.name)}">
    <label class="flabel">E-mail da conta Google</label><input class="field" id="pfEmail" type="email" value="${esc(p.email)}" placeholder="nome@gmail.com">
    <label class="flabel">Grupo de campo</label>
    <select class="field" id="pfGroup">${db.groups.map(g => `<option${g.name === p.group ? " selected" : ""}>${esc(g.name)}</option>`).join("")}</select>
    <label class="flabel">Privilégios e designações que pode receber</label>
    <div class="checks">${CG.PRIVILEGES.map(x => `<label><input type="checkbox" data-priv="${esc(x)}" ${p.privileges.includes(x) ? "checked" : ""}>${esc(x)}</label>`).join("")}</div>
    <label class="flabel">Pode administrar</label>
    <div class="checks">${CG.AREAS.map(([k, label]) => `<label><input type="checkbox" data-area="${k}" ${p.adminAreas.includes(k) ? "checked" : ""}>${esc(label)}</label>`).join("")}</div>
    <div style="height:16px"></div>
    <div class="row"><button class="btn sec grow" id="pfCancel">Cancelar</button>
    <button class="btn grow" id="pfSave">Salvar</button></div>
  </div>`;
  document.body.appendChild(modal);
  modal.onclick = e => { if (e.target === modal) modal.remove(); };
  $("#pfCancel").onclick = () => modal.remove();
  $("#pfSave").onclick = () => {
    const nm = $("#pfName").value.trim(), em = $("#pfEmail").value.trim().toLowerCase();
    if (!nm || !em.includes("@")) { toast("Preencha nome e e-mail Google."); return; }
    p.name = nm; p.email = em; p.group = $("#pfGroup").value;
    p.privileges = [...modal.querySelectorAll("[data-priv]:checked")].map(x => x.dataset.priv);
    p.adminAreas = [...modal.querySelectorAll("[data-area]:checked")].map(x => x.dataset.area);
    if (isNew) db.people.push(p);
    saveDb(); modal.remove(); toast("Publicador salvo ✓"); render();
  };
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
render();
