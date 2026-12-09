// Pantallas de "Mi carrera": Materias del plan, Estado académico, Exámenes, Notas de parciales
// y Archivos de la comisión (webComision.asp). Diseño: tableros homónimos del lienzo.
// Las filas originales se mueven a la tabla nueva; solo se transforma el contenido de algunas celdas.

const sxCols = (tabla, clases) => {
  // clases: un string por columna ("c dic", "det", "" ...), aplicado a th y td
  const pon = (tr) => [...tr.cells].forEach((c, i) => clases[i] && c.classList.add(...clases[i].split(" ")));
  if (tabla.tHead) pon(tabla.tHead.rows[0]);
  for (const tr of tabla.tBodies[0].rows) if (!tr.classList.contains("sx-anio")) pon(tr);
};

// ---------- Materias del plan: Año | Dic. | Materia | Se Cursa | Se Rinde ----------
SX.pantallas.materias = () => {
  const { tabla, filas } = SX.interna();
  if (!tabla) return;
  // Materia antes que Dic. (orden del diseño), en el encabezado y en cada fila
  for (const tr of [tabla.tHead.rows[0], ...filas]) tr.cells[1]?.before(tr.cells[2]);
  for (const tr of filas) for (const i of [3, 4]) {
    const td = tr.cells[i]; if (!td) continue;
    const t = SX.txt(td);
    if (/^si$/i.test(t)) td.replaceChildren(SX.tilde());
    else if (!t) td.replaceChildren(SX.guion("No"));
  }
  SX.agruparPorAnio(tabla, filas, 0);
  sxCols(tabla, ["", "c dic", "c", "c"]);
  tabla.classList.add("sx-tabla--materias");
};

// ---------- Estado académico: Año | Materia | Estado | Plan ----------
SX.estadoChip = (td, vacio = "Sin estado") => {
  const t = SX.txt(td);
  if (!t) { td.replaceChildren(SX.guion(vacio)); return; }
  const m = t.match(/^(Aprobada|Regular|Cursa)\b\s*(.*)$/i);
  if (!m) return; // texto que el diseño no contempla: queda como viene
  const clase = { aprobada: "ok", regular: "reg", cursa: "cur" }[m[1].toLowerCase()];
  const fila = document.createElement("div");
  fila.className = "sx-estado";
  fila.append(SX.chip(clase, m[1]));
  if (m[2]) {
    const det = document.createElement("span");
    det.className = "sx-det";
    const n = m[2].match(/^con (\d+)(.*)$/); // "con 9 (5 hs.) Tomo…": la nota en negrita
    if (n) { const b = document.createElement("b"); b.textContent = n[1]; det.append("con ", b, n[2]); }
    else det.textContent = m[2];
    fila.append(det);
  }
  td.replaceChildren(fila);
};
SX.pantallas.estado = () => {
  const { tabla, filas } = SX.interna({ partir: "Estado académico" });
  if (!tabla) return;
  for (const tr of filas) if (tr.cells[2]) SX.estadoChip(tr.cells[2]);
  SX.agruparPorAnio(tabla, filas, 0);
  sxCols(tabla, ["", "", "c dic"]);
};

// ---------- Exámenes: Fecha | Materia | Nota | Especialidad | Plan | Código ----------
const SX_NOTAS = ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez"];
SX.pantallas.examenes = () => {
  const { tabla, filas } = SX.interna({ partir: "Exámenes" });
  if (!tabla) return;
  for (const tr of filas) {
    const td = tr.cells[2]; if (!td) continue;
    const t = SX.txt(td);
    const n = SX_NOTAS.indexOf(t.toLowerCase());
    const clase = /^ausen/i.test(t) ? "reg" : /^insc/i.test(t) ? "cur" : n >= 6 ? "ok" : n >= 0 ? "mal" : null;
    if (clase) td.replaceChildren(SX.chip(clase, t));
  }
  sxCols(tabla, ["det fecha", "", "c", "det", "c dic", "c dic"]);
};

// ---------- Notas de parciales: Año | Materia | Comisión | Aula | Horarios | Notas | Inasist. | Obs. ----------
SX.pantallas.notas = () => {
  const { tabla, filas } = SX.interna({ partir: "Notas de parciales", foto: "banner-aula.jpg" });
  if (!tabla) return;
  const lineas = (td, clase, fn) => {
    const t = SX.txt(td); if (!t) return;
    const box = document.createElement("div"); box.className = clase;
    for (const parte of t.split(/,\s*/)) { const s = document.createElement("span"); fn(s, parte); box.append(s); }
    td.replaceChildren(box);
  };
  for (const tr of filas) {
    tr.cells[1]?.querySelector("a")?.classList.add("sx-lnk");
    lineas(tr.cells[4], "sx-hr", (s, p) => { s.textContent = p; });
    lineas(tr.cells[5], "sx-nt", (s, p) => {
      const m = p.match(/^(.+?:)\s*(\S+)\s*(\(.*\))?$/); // "Par. 1: 6 (seis)"
      if (!m) { s.textContent = p; return; }
      const a = document.createElement("span"); a.className = "sx-det"; a.textContent = m[1];
      const b = document.createElement("b"); b.textContent = m[2];
      s.append(a, " ", b);
      if (m[3]) { const c = document.createElement("span"); c.className = "sx-det"; c.textContent = m[3]; s.append(" ", c); }
    });
  }
  tabla.classList.add("sx-tabla--notas");
  sxCols(tabla, ["c dic", "", "c dic", "c dic", "", "", "c dic", ""]);
};

// ---------- Archivos de la comisión (webComision.asp) ----------
SX.pantallas.archivos = () => {
  const { caja, tabla, filas } = SX.interna({ foto: "banner-aula.jpg" });
  if (!tabla) return;
  // Filas sin contenido (la página trae una vacía cuando no hay archivos): fuera
  for (const tr of filas) if (!SX.txt(tr)) tr.remove();
  for (const a of tabla.querySelectorAll("tbody a")) a.classList.add("sx-lnk");
  sxCols(tabla, ["", "c dic"]);
  if (!tabla.tBodies[0]?.rows.length) { tabla.hidden = true; caja.classList.add("sx-caja--vacia"); }
};

// ---------- Correlatividades (para cursar y para rendir): Año | Materia | Correlatividad | Plan ----------
// "Puede cursar/inscribirse" -> chip; cada requisito (separados por <br>) -> línea con punto rojo,
// el motivo en negrita y "(Ord. …)" tenue; las líneas que no son requisitos van a una nota ámbar.
const SX_REQ = /^(No aprobó ni está inscripto a|No regularizó|No aprobó|No está inscripto a)\s+(.*?)\s*(\(Ord\.[^)]*\))?$/i;
SX.correlatividades = (partir) => {
  const { tabla, filas } = SX.interna({ partir });
  if (!tabla) return;
  for (const tr of filas) {
    const td = tr.cells[2]; if (!td) continue;
    const t = SX.txt(td);
    if (/^puede /i.test(t)) { td.replaceChildren(SX.chip("ok", t)); continue; }
    // Separar en líneas por los <br> originales
    const lineas = [];
    let actual = "";
    for (const n of td.childNodes) {
      if (n.nodeName === "BR") { lineas.push(actual); actual = ""; } else actual += n.textContent;
    }
    lineas.push(actual);
    const limpias = lineas.map((l) => l.replace(/\u00a0/g, " ").trim()).filter(Boolean);
    if (!limpias.length) { td.replaceChildren(SX.guion("Sin datos")); continue; }
    const req = document.createElement("div"); req.className = "sx-req";
    const nota = document.createElement("div"); nota.className = "sx-nota-req";
    for (const l of limpias) {
      const m = l.match(SX_REQ);
      if (!m) { const p = document.createElement("p"); p.textContent = l; if (/^[\d=x,\s]+$/i.test(l)) p.className = "sx-cod"; /* "300=x,338=x,…" */ nota.append(p); continue; }
      const fila = document.createElement("div");
      const b = document.createElement("b"); b.textContent = m[1];
      const s = document.createElement("span"); s.append(b, " " + m[2]);
      if (m[3]) { const em = document.createElement("em"); em.textContent = m[3]; s.append(" ", em); }
      fila.append(document.createElement("i"), s);
      req.append(fila);
    }
    if (req.children.length > 8) req.classList.add("sx-req--dos");
    td.replaceChildren(...[req, nota].filter((x) => x.childNodes.length));
  }
  SX.agruparPorAnio(tabla, filas, 0);
  sxCols(tabla, ["sx-top", "", "c dic sx-top"]);
  tabla.classList.add("sx-tabla--req");
};
SX.pantallas["corr-cursar"] = () => SX.correlatividades("Correlatividades para cursar");
SX.pantallas["corr-rendir"] = () => SX.correlatividades("Correlatividades para rendir");
