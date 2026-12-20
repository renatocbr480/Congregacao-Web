"use strict";
/* Congregação — protótipo com dados de exemplo.
   Lógica pura (sem tela), testável no Node e no navegador. */
(function (root) {
  const AREAS = [
    ["publicadores", "Publicadores"], ["reuniao", "Reunião Vida e Ministério"],
    ["discursos", "Discursos públicos"], ["tarefas", "Tarefas"],
    ["relatorios", "Relatórios"], ["assistencia", "Assistência"],
    ["territorios", "Territórios"], ["limpeza", "Limpeza"],
    ["campo", "Serviço de campo"], ["testemunho", "Testemunho público"]
  ];
  const PRIVILEGES = ["Ancião", "Servo ministerial", "Pioneiro regular", "Pioneiro auxiliar",
    "Presidente", "Leitura", "Oração", "Discurso público", "Som e vídeo", "Microfones", "Indicador"];

  function seed() {
    const people = [
      ["p1", "Carlos Almeida", "carlos.exemplo@gmail.com", "Grupo 1", ["Ancião", "Presidente", "Discurso público", "Oração"], AREAS.map(a => a[0])],
      ["p2", "Mariana Souza", "mariana.exemplo@gmail.com", "Grupo 1", ["Pioneiro regular"], []],
      ["p3", "João Pereira", "joao.exemplo@gmail.com", "Grupo 2", ["Servo ministerial", "Leitura", "Som e vídeo", "Microfones"], ["tarefas", "territorios"]],
      ["p4", "Ana Beatriz Lima", "ana.exemplo@gmail.com", "Grupo 2", [], []],
      ["p5", "Paulo Santos", "paulo.exemplo@gmail.com", "Grupo 3", ["Ancião", "Presidente", "Oração", "Discurso público"], ["reuniao", "discursos", "relatorios", "assistencia"]],
      ["p6", "Fernanda Costa", "fernanda.exemplo@gmail.com", "Grupo 3", ["Pioneiro auxiliar"], []],
      ["p7", "Lucas Oliveira", "lucas.exemplo@gmail.com", "Grupo 1", ["Servo ministerial", "Leitura", "Indicador", "Microfones"], ["limpeza", "campo", "testemunho"]],
      ["p8", "Juliana Rocha", "juliana.exemplo@gmail.com", "Grupo 2", [], []]
    ].map(([id, name, email, group, privileges, adminAreas]) =>
      ({ id, name, email, group, privileges, adminAreas, family: id === "p1" ? "Família Almeida" : id === "p2" ? "Família Almeida" : "" }));
    return {
      version: 1,
      congregation: "Congregação Exemplo",
      people,
      groups: [
        { id: "g1", name: "Grupo 1", overseerId: "p1", assistantId: "p7", place: "Casa da família Almeida", time: "Sábado 8h30" },
        { id: "g2", name: "Grupo 2", overseerId: "p3", assistantId: "", place: "Salão do Reino", time: "Domingo 8h" },
        { id: "g3", name: "Grupo 3", overseerId: "p5", assistantId: "", place: "Casa da família Santos", time: "Sábado 15h" }
      ],
      clm: [
        { id: "c1", date: "2026-12-24", label: "Quinta, 24 de dezembro", chairmanId: "p1", prayerId: "p5", readingId: "p3",
          parts: [
            { id: "c1a", title: "Tesouros da Palavra de Deus", personId: "p5" },
            { id: "c1b", title: "Joias espirituais", personId: "p1" },
            { id: "c1c", title: "Leitura da Bíblia", personId: "p3" },
            { id: "c1d", title: "Faça seu melhor no ministério — conversa inicial", personId: "p2", partnerId: "p4" },
            { id: "c1e", title: "Nossa vida cristã", personId: "p1" },
            { id: "c1f", title: "Necessidades locais", personId: "p1" },
            { id: "c1g", title: "Estudo bíblico de congregação", personId: "p5", readerId: "p7" }
          ] },
        { id: "c2", date: "2026-12-31", label: "Quinta, 31 de dezembro", chairmanId: "p5", prayerId: "p1", readingId: "p7",
          parts: [
            { id: "c2a", title: "Tesouros da Palavra de Deus", personId: "p1" },
            { id: "c2b", title: "Leitura da Bíblia", personId: "p7" },
            { id: "c2c", title: "Faça seu melhor no ministério — revisita", personId: "p6", partnerId: "p8" },
            { id: "c2d", title: "Nossa vida cristã", personId: "p5" },
            { id: "c2e", title: "Estudo bíblico de congregação", personId: "p1", readerId: "p3" }
          ] }
      ],
      talks: [
        { id: "t1", date: "2026-12-26", label: "Sábado, 26 de dezembro", kind: "Local", speaker: "Carlos Almeida", congregation: "Exemplo", theme: "Tema de exemplo nº 1", chairmanId: "p5", readerId: "p3", hospitality: "Família Santos" },
        { id: "t2", date: "2027-01-02", label: "Sábado, 2 de janeiro", kind: "Visitante", speaker: "Orador Visitante (exemplo)", congregation: "Congregação Vizinha", theme: "Tema de exemplo nº 2", chairmanId: "p1", readerId: "p7", hospitality: "Família Almeida" },
        { id: "t3", date: "2027-01-09", label: "Sábado, 9 de janeiro", kind: "Fora", speaker: "Paulo Santos", congregation: "Congregação Vizinha", theme: "Tema de exemplo nº 3", chairmanId: "", readerId: "", hospitality: "" }
      ],
      duties: [
        { id: "d1", date: "2026-12-24", label: "Quinta, 24/12", soundId: "p3", videoId: "p3", mic1Id: "p7", mic2Id: "p3", attendantId: "p7" },
        { id: "d2", date: "2026-12-26", label: "Sábado, 26/12", soundId: "p3", videoId: "p7", mic1Id: "p7", mic2Id: "p3", attendantId: "p1" }
      ],
      cleaning: [
        { id: "cl1", date: "2026-12-27", label: "Domingo, 27/12 — depois da reunião", group: "Grupo 1", personId: "p7" },
        { id: "cl2", date: "2027-01-03", label: "Domingo, 3/1 — depois da reunião", group: "Grupo 2", personId: "p3" }
      ],
      fieldService: [
        { id: "f1", date: "2026-12-26", label: "Sábado, 26/12 · 8h30", place: "Salão do Reino", conductorId: "p1" },
        { id: "f2", date: "2026-12-27", label: "Domingo, 27/12 · 8h", place: "Casa da família Santos", conductorId: "p5" }
      ],
      publicWitnessing: [
        { id: "w1", date: "2026-12-26", label: "Sábado, 26/12 · 9h–11h", place: "Praça central (exemplo)", person1Id: "p2", person2Id: "p6" },
        { id: "w2", date: "2027-01-02", label: "Sábado, 2/1 · 9h–11h", place: "Feira livre (exemplo)", person1Id: "p4", person2Id: "p8" }
      ],
      attendance: [
        { id: "a1", date: "2026-12-03", kind: "Semana", total: 58 }, { id: "a2", date: "2026-12-05", kind: "Fim de semana", total: 71 },
        { id: "a3", date: "2026-12-10", kind: "Semana", total: 62 }, { id: "a4", date: "2026-12-12", kind: "Fim de semana", total: 74 },
        { id: "a5", date: "2026-12-17", kind: "Semana", total: 60 }, { id: "a6", date: "2026-12-19", kind: "Fim de semana", total: 69 }
      ],
      reports: [
        { id: "r1", personId: "p2", month: "2026-12", participated: true, studies: 3, hours: 52, note: "" },
        { id: "r2", personId: "p4", month: "2026-12", participated: true, studies: 1, hours: 0, note: "" },
        { id: "r3", personId: "p6", month: "2026-12", participated: true, studies: 2, hours: 31, note: "" }
      ],
      closedMonths: [],
      territories: [
        { id: "m1", number: 1, name: "Centro — quadras A–D", color: "#2563eb",
          polygon: [[30, 30], [230, 30], [230, 170], [30, 170]],
          checkout: { personId: "p2", since: "2026-12-10" },
          history: [{ personId: "p6", out: "2026-09-02", back: "2026-11-20", worked: true }],
          doNotVisit: ["Rua Exemplo, 120", "Av. Modelo, 45"] },
        { id: "m2", number: 2, name: "Bairro Alto", color: "#059669",
          polygon: [[250, 30], [470, 30], [470, 170], [250, 170]],
          checkout: null,
          history: [{ personId: "p4", out: "2026-08-15", back: "2026-12-01", worked: true }],
          doNotVisit: [] },
        { id: "m3", number: 3, name: "Vila Nova", color: "#d97706",
          polygon: [[30, 190], [230, 190], [230, 330], [30, 330]],
          checkout: { personId: "p8", since: "2026-12-15" },
          history: [], doNotVisit: ["Rua das Flores (exemplo), 8"] },
        { id: "m4", number: 4, name: "Zona rural — estrada velha", color: "#7c3aed",
          polygon: [[250, 190], [470, 190], [470, 330], [250, 330]],
          checkout: null, history: [], doNotVisit: [] }
      ]
    };
  }

  const personById = (db, id) => db.people.find(p => p.id === id) || null;
  const personName = (db, id) => (personById(db, id) || {}).name || "—";
  const canAdmin = (person, area) => !!person && person.adminAreas.includes(area);
  const isAdmin = person => !!person && person.adminAreas.length > 0;

  function myAssignments(db, personId) {
    const out = [];
    for (const w of db.clm) {
      if (w.chairmanId === personId) out.push({ date: w.date, label: w.label, text: "Presidente da reunião" });
      if (w.prayerId === personId) out.push({ date: w.date, label: w.label, text: "Oração" });
      if (w.readingId === personId) out.push({ date: w.date, label: w.label, text: "Leitura da Bíblia" });
      for (const part of w.parts) {
        if (part.personId === personId) out.push({ date: w.date, label: w.label, text: part.title });
        if (part.partnerId === personId) out.push({ date: w.date, label: w.label, text: part.title + " (ajudante)" });
        if (part.readerId === personId) out.push({ date: w.date, label: w.label, text: part.title + " (leitor)" });
      }
    }
    for (const t of db.talks) {
      if (t.chairmanId === personId) out.push({ date: t.date, label: t.label, text: "Presidente do discurso público" });
      if (t.readerId === personId) out.push({ date: t.date, label: t.label, text: "Leitura de A Sentinela" });
    }
    const dutyNames = [["soundId", "Som"], ["videoId", "Vídeo"], ["mic1Id", "Microfone 1"], ["mic2Id", "Microfone 2"], ["attendantId", "Indicador"]];
    for (const d of db.duties) for (const [k, n] of dutyNames)
      if (d[k] === personId) out.push({ date: d.date, label: d.label, text: "Tarefa: " + n });
    for (const c of db.cleaning) if (c.personId === personId)
      out.push({ date: c.date, label: c.label, text: "Limpeza (" + c.group + ")" });
    for (const f of db.fieldService) if (f.conductorId === personId)
      out.push({ date: f.date, label: f.label, text: "Dirigir saída de campo — " + f.place });
    for (const w of db.publicWitnessing) if (w.person1Id === personId || w.person2Id === personId)
      out.push({ date: w.date, label: w.label, text: "Testemunho público — " + w.place });
    return out.sort((a, b) => a.date.localeCompare(b.date));
  }

  function attendanceAverages(db) {
    const avg = kind => {
      const rows = db.attendance.filter(a => a.kind === kind);
      return rows.length ? Math.round(rows.reduce((s, a) => s + a.total, 0) / rows.length * 10) / 10 : 0;
    };
    return { semana: avg("Semana"), fimDeSemana: avg("Fim de semana") };
  }

  function reportSummary(db, month) {
    const rows = db.reports.filter(r => r.month === month);
    return {
      month, sent: rows.length, missing: db.people.length - rows.length,
      participated: rows.filter(r => r.participated).length,
      studies: rows.reduce((s, r) => s + (r.studies || 0), 0),
      hours: rows.reduce((s, r) => s + (r.hours || 0), 0),
      closed: db.closedMonths.includes(month)
    };
  }

  function territoryStatus(db, t, todayISO) {
    if (!t.checkout) return { state: "disponivel", text: "Disponível" };
    const days = Math.max(0, Math.round((Date.parse(todayISO) - Date.parse(t.checkout.since)) / 86400000));
    return { state: "entregue", days, text: "Com " + personName(db, t.checkout.personId) + " há " + days + (days === 1 ? " dia" : " dias") };
  }

  function checkoutTerritory(db, territoryId, personId, dateISO) {
    const t = db.territories.find(x => x.id === territoryId);
    if (!t || t.checkout) return false;
    t.checkout = { personId, since: dateISO };
    return true;
  }
  function returnTerritory(db, territoryId, dateISO, worked) {
    const t = db.territories.find(x => x.id === territoryId);
    if (!t || !t.checkout) return false;
    t.history.unshift({ personId: t.checkout.personId, out: t.checkout.since, back: dateISO, worked: !!worked });
    t.checkout = null;
    return true;
  }

  const api = { AREAS, PRIVILEGES, seed, personById, personName, canAdmin, isAdmin,
    myAssignments, attendanceAverages, reportSummary, territoryStatus, checkoutTerritory, returnTerritory };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.CG = api;
})(typeof window !== "undefined" ? window : globalThis);
