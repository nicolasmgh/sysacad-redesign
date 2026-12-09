// Inscripciones a examen y a cursado: listas de materias, elección de fecha/comisión y errores.
// Diseño: tableros "Inscripción a examen: …" y "Inscripción a cursado: …" del lienzo.
// Los formularios originales (con sus campos ocultos y el botón "Inscribirse") se MUEVEN intactos.

const SX_ICO_DOC = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 13h6"/><path d="M10 17h4"/></svg>';

// ---------- Listas: Año | Materia | Inscripción | Plan | Cód. ----------
SX.listaInscripcion = (partir) => {
  const { main, tabla, filas } = SX.interna({ partir });
  if (!tabla) return;
  for (const tr of filas) {
    const td = tr.cells[2]; if (!td) continue;
    const a = td.querySelector("a[href]");
    if (a) { a.className = "sx-boton sx-boton--sm"; a.textContent = a.textContent.trim(); continue; }
    // Ya inscripto: queda el detalle (fecha/comisión) resaltado
    const t = SX.txt(td);
    if (t) { const s = document.createElement("span"); s.className = "sx-det"; s.append(...td.childNodes); td.replaceChildren(s); tr.classList.add("sx-inscripto"); }
  }
  sxCols(tabla, ["c dic", "sx-materia", "sx-insc", "c dic", "c dic"]);
  tabla.classList.add("sx-tabla--insc");
  for (const c of tabla.querySelectorAll("td, th")) c.removeAttribute("align");
  // "Certificado de …": botón debajo de la tabla
  const cert = [...document.querySelectorAll("a[href]")].find((a) => /certificado/i.test(a.getAttribute("href")));
  if (cert) {
    const pie = document.createElement("div"); pie.className = "sx-pie";
    cert.className = "sx-boton"; cert.insertAdjacentHTML("afterbegin", SX_ICO_DOC);
    pie.append(cert); main.append(pie);
  }
};
SX.pantallas["insc-materias"] = () => SX.listaInscripcion("Materias que puede inscribirse a examen");
SX.pantallas["cur-materias"] = () => SX.listaInscripcion("Materias que puede inscribirse a cursado");

// ---------- Elegir fecha (examen) o comisión (cursado) ----------
SX.eleccion = () => {
  const form = document.forms.inscripcion;
  if (!form) return;
  const tit = SX.txt(form.querySelector("td.tituloTabla"));
  const volver = [...document.querySelectorAll("a[href]")].find((a) => /history\.go\(-1\)/.test(a.getAttribute("href")));
  const main = SX.marco({ titulo: tit, volver });
  const celda = form.querySelector('input[type="radio"]')?.closest("td");
  const boton = form.querySelector('input[type="submit"]');
  const ocultos = [...form.querySelectorAll('input[type="hidden"]')];
  const opciones = [];
  let label = null;
  // Cada radio + el texto que le sigue (hasta el próximo radio) se agrupa en una tarjeta <label>
  for (const n of [...(celda?.childNodes || [])]) {
    if (n.nodeName === "INPUT" && n.type === "radio") {
      label = document.createElement("label"); label.className = "sx-opt";
      const txt = document.createElement("span"); txt.className = "sx-opt-txt";
      label.append(n, txt); opciones.push(label);
      continue;
    }
    if (!label || n.nodeName === "P" || (n.nodeName === "INPUT" && n.type !== "radio")) continue;
    label.lastChild.append(n);
  }
  for (const l of opciones) {
    // Primera línea en negrita, el resto (horarios) tenue; los <br> del original separan las líneas
    const txt = l.querySelector(".sx-opt-txt");
    const lineas = []; let cur = [];
    for (const n of [...txt.childNodes]) { if (n.nodeName === "BR") { lineas.push(cur); cur = []; } else cur.push(n); }
    lineas.push(cur);
    const llenas = lineas.filter((ns) => ns.some((n) => n.textContent.trim()));
    txt.replaceChildren();
    llenas.forEach((ns, i) => { const s = document.createElement("span"); s.className = i ? "sx-det" : "sx-opt-pri"; s.append(...ns); txt.append(s); });
  }
  const marcar = () => opciones.forEach((l) => l.classList.toggle("sx-opt--on", l.querySelector("input").checked));
  form.addEventListener("change", marcar);
  const caja = document.createElement("div"); caja.className = "sx-cen";
  caja.append(...ocultos, ...opciones);
  if (boton) { boton.className = "sx-boton sx-boton--pri sx-boton--grande"; caja.append(boton); }
  form.querySelector("table")?.remove();
  form.append(caja);
  form.classList.add("sx-form");
  main.append(form);
  marcar();
};

// ---------- Error al elegir (correlatividades, etc.): sin banner, alerta centrada ----------
SX.errorInscripcion = () => {
  const p = document.querySelector("p.textoError");
  if (!p || !SX.txt(p)) return; // mensaje vacío: se deja la página como viene
  const volver = [...document.querySelectorAll("a[href]")].find((a) => /history\.go\(-1\)/.test(a.getAttribute("href")));
  const main = SX.marco({ banner: false });
  const alerta = document.createElement("div");
  alerta.className = "sx-alerta-ins"; alerta.setAttribute("role", "alert");
  alerta.innerHTML = `
    <div class="sx-alerta-icono"><svg viewBox="0 0 22 22" aria-hidden="true"><path d="M11 5.5v6.5"/><path d="M11 16.4v.1"/></svg></div>
    <div class="sx-alerta-ins-cuerpo">
      <div class="sx-alerta-ins-txt"><h1>No es posible la inscripción</h1><div class="sx-alerta-ins-msg"></div></div>
      <div class="sx-alerta-ins-acc"></div>
    </div>`;
  // Cada línea del mensaje original (separadas por <br>) en su propio renglón
  const msg = alerta.querySelector(".sx-alerta-ins-msg");
  let linea = document.createElement("div");
  for (const n of [...p.childNodes]) {
    if (n.nodeName === "BR") { msg.append(linea); linea = document.createElement("div"); } else linea.append(n);
  }
  msg.append(linea);
  for (const d of [...msg.children]) if (!d.textContent.trim()) d.remove();
  // "Horario Duplicado con:" (visto en inscripcionCursado.asp) -> esa línea es el título
  const h1 = alerta.querySelector("h1");
  const primera = msg.firstElementChild;
  if (primera && msg.children.length > 1 && /:\s*$/.test(primera.textContent)) { h1.replaceChildren(...primera.childNodes); primera.remove(); }
  if (volver) { volver.className = "sx-boton sx-boton--pri"; alerta.querySelector(".sx-alerta-ins-acc").append(volver); }
  main.append(alerta);
};

SX.pantallas["insc-fecha"] = SX.eleccion;
SX.pantallas["cur-comision"] = SX.eleccion;
SX.pantallas["insc-error"] = SX.errorInscripcion;
SX.pantallas["cur-error"] = SX.errorInscripcion;

// ---------- Inscripto (examen/cursado) y certificados ----------
// Diseño: tableros "Inscripto a examen", "Inscripto a cursado" y "Certificado de inscripción …".
const SX_ICO_PRINT = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 9V3h10v6"/><path d="M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><path d="M7 14h10v7H7z"/></svg>';

// Parte un nodo en renglones por sus <br>; el <b> inicial (nombre de la materia) va como título.
// "Código de seguridad XXXX": el código en una etiqueta monoespaciada.
SX.bloqueRenglones = (nodo) => {
  const blk = document.createElement("div"); blk.className = "sx-bloque";
  let lin = [];
  const cerrar = () => {
    const ns = lin.filter((n) => n.textContent.trim() || n.nodeName === "B"); lin = [];
    if (!ns.some((n) => n.textContent.trim())) return;
    let d;
    if (ns.length === 1 && ns[0].nodeName === "B") { d = document.createElement("div"); d.className = "sx-bloque-tit"; d.append(...ns[0].childNodes); }
    else {
      d = document.createElement("div"); d.className = "sx-lin"; d.append(...ns);
      const t = d.textContent.match(/^(\s*Código de seguridad\s+)(\S+)\s*$/i);
      if (t) { const c = document.createElement("span"); c.className = "sx-cod2"; c.textContent = t[2]; d.replaceChildren(t[1].trim() + " ", c); }
    }
    blk.append(d);
  };
  for (const n of [...nodo.childNodes]) { if (n.nodeName === "BR") cerrar(); else lin.push(n); }
  cerrar();
  return blk;
};
const sxBotonesPie = (links, primero) => {
  const pie = document.createElement("div"); pie.className = "sx-acciones";
  links.forEach((a, i) => {
    a.className = "sx-boton" + (i === 0 && primero ? " sx-boton--pri" : "");
    if (i === 0 && primero) a.insertAdjacentHTML("afterbegin", SX_ICO_PRINT);
    pie.append(a);
  });
  return pie;
};

SX.inscripto = () => {
  const celda = document.querySelector("td.tituloTabla");
  const p = document.querySelector("table p.textoTabla") || document.querySelector("td[bgcolor] p");
  if (!celda || !p) return;
  const main = SX.marco({ titulo: SX.txt(celda) });
  const cen = document.createElement("div"); cen.className = "sx-cen";
  const panel = document.createElement("div"); panel.className = "sx-panel sx-panel--ins";
  panel.append(SX.bloqueRenglones(p));
  // Links del pie ("Imprimir certificado y salir", "Inscribirse a otra materia"), en su orden original
  const links = [...document.querySelectorAll("body > p a[href]")];
  cen.append(panel, sxBotonesPie(links, true));
  main.append(cen);
};
SX.pantallas["insc-listo"] = SX.inscripto;

SX.certificado = (partir) => {
  const celda = document.querySelector("td.tituloTabla");
  if (!celda) return;
  const volver = [...document.querySelectorAll("a[href]")].find((a) => /menuAlumno\.asp/i.test(a.getAttribute("href")));
  const imprimir = [...document.querySelectorAll("a[href]")].find((a) => /window\.print/i.test(a.getAttribute("href")));
  // SX.interna no aplica (no hay fila de encabezados): se arma a mano con el mismo marco
  const texto = SX.txt(celda);
  let titulo = texto, subtitulo = null;
  if (texto.startsWith(partir + " de ")) {
    const resto = texto.slice(partir.length + 4), m = resto.match(/^(.+) al (\d{1,2}\/\d{1,2}\/\d{4}.*)$/);
    titulo = partir; subtitulo = m ? `${m[1]} · ${m[2]}` : resto;
  }
  const main = SX.marco({ titulo, subtitulo, volver });
  const cen = document.createElement("div"); cen.className = "sx-cen";
  const panel = document.createElement("div"); panel.className = "sx-panel sx-panel--ins sx-panel--cert";
  for (const td of document.querySelectorAll("td.textoTabla")) {
    if (!SX.txt(td)) continue;
    if (panel.childNodes.length) { const hr = document.createElement("div"); hr.className = "sx-sep"; panel.append(hr); }
    panel.append(SX.bloqueRenglones(td));
  }
  cen.append(panel);
  if (imprimir) cen.append(sxBotonesPie([imprimir], true));
  main.append(cen);
};
SX.pantallas["insc-cert"] = () => SX.certificado("Certificado de inscripción a examen");
SX.pantallas["cur-cert"] = () => SX.certificado("Certificado de inscripción a cursado");
