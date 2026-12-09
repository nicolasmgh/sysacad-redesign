// Cuenta y trámites: Cambio de contraseña (+ resultado), Boleto estudiantil y Avisos.
// Diseño: tableros "Cambio de contraseña", "Boleto estudiantil" y "Avisos" del lienzo.

const sxVolverMenu = () => {
  // Las páginas que no traen "Volver a menú principal" reciben uno igual al de las demás
  const a = document.createElement("a");
  a.href = "menuAlumno.asp"; a.textContent = "Volver a menú principal";
  return a;
};

// ---------- Cambio de contraseña (formulario) ----------
SX.pantallas.password = () => {
  const form = document.forms.cambioPassword;
  if (!form) return;
  const tit = SX.txt(form.querySelector("td.tituloTabla")) || "Cambio de contraseña";
  const main = SX.marco({ titulo: tit, volver: sxVolverMenu() });

  const panel = document.createElement("div");
  panel.className = "sx-panel sx-panel--form";
  // Indicación original (en <b><i>): se mueve a la caja ámbar
  const ind = form.querySelector("td[colspan] b, td[colspan] i");
  if (ind) { const box = document.createElement("div"); box.className = "sx-indicacion"; box.append(...ind.closest("td").childNodes); panel.append(box); }
  // Cada campo con su etiqueta original
  for (const input of form.querySelectorAll('input[type="password"]')) {
    const celdaLbl = input.closest("tr")?.cells[0];
    const grupo = document.createElement("div"); grupo.className = "sx-grupo-campo";
    const lbl = document.createElement("label"); lbl.className = "sx-lbl";
    input.id = input.id || "sx-" + input.name;
    lbl.htmlFor = input.id;
    if (celdaLbl) lbl.append(...celdaLbl.childNodes);
    input.classList.add("sx-campo");
    grupo.append(lbl, input);
    panel.append(grupo);
  }
  const boton = form.querySelector('input[type="submit"]');
  if (boton) { boton.className = "sx-boton sx-boton--pri sx-boton--grande"; panel.append(boton); }
  // El <form> original (con su onsubmit) envuelve el panel nuevo; su tabla vieja queda vacía y oculta
  const vieja = form.querySelector("table");
  form.append(panel);
  vieja?.remove();
  form.removeAttribute("style");
  form.classList.add("sx-form");
  main.append(form);
};

// ---------- Resultado del cambio de contraseña (POST a CambioPassword.asp) ----------
// Diseño: tablero "Contraseña cambiada". Ícono de tilde en verde si salió bien; si el mensaje es otro, alerta roja.
SX.pantallas["password-resultado"] = () => {
  const ps = [...document.querySelectorAll("body > p")].filter((p) => SX.txt(p));
  if (!ps.length) return;
  const ir = ps.map((p) => p.querySelector("a[href]")).find(Boolean);
  const main = SX.marco({ titulo: "Cambio de contraseña" });
  main.classList.add("sx-main--aviso");
  const ok = ps.some((p) => !p.contains(ir) && /correctamente/i.test(SX.txt(p)));
  if (!ok) { main.closest(".sx-app").remove(); return; } // solo se vio el caso exitoso: lo demás queda como viene
  const caja = document.createElement("div");
  caja.className = "sx-alerta-ins" + (ok ? " sx-alerta-ins--ok" : "");
  caja.setAttribute("role", ok ? "status" : "alert");
  caja.innerHTML = `
    <div class="sx-alerta-icono"><svg viewBox="0 0 ${ok ? "24 24" : "22 22"}" aria-hidden="true">${ok ? '<path d="M5 12.5l4.5 4.5L19 7.5"/>' : '<path d="M11 5.5v6.5"/><path d="M11 16.4v.1"/>'}</svg></div>
    <div class="sx-alerta-ins-cuerpo"><h2></h2><div class="sx-alerta-ins-acc"></div></div>`;
  const h2 = caja.querySelector("h2");
  ps.filter((p) => !p.contains(ir)).forEach((p, i) => { if (i) h2.append(document.createElement("br")); h2.append(...p.childNodes); });
  if (ir) { ir.className = "sx-boton sx-boton--pri"; caja.querySelector(".sx-alerta-ins-acc").append(ir); }
  main.append(caja);
};

// ---------- Boleto estudiantil: Estado | Nº Trámite | Link  +  indicaciones ----------
SX.pantallas.boleto = () => {
  const { main, caja, tabla, filas } = SX.interna({ partir: "Estado de tramite del boleto estudiantil" });
  if (!tabla) return;
  const pila = document.createElement("div"); pila.className = "sx-pila";
  caja.replaceWith(pila); pila.append(caja);
  for (const tr of filas) {
    const ancha = [...tr.cells].find((c) => c.colSpan > 1);
    if (ancha) {
      // Indicaciones: lo anterior al <ol> ("Nota importante:") va a un panel; desde el <ol>, a la caja ámbar
      const panel = document.createElement("div"); panel.className = "sx-panel sx-panel--texto";
      const nota = document.createElement("div"); nota.className = "sx-nota";
      let dest = panel;
      for (const n of [...ancha.childNodes]) {
        if (n.nodeName === "OL") { dest = nota; n.className = "sx-nota-tit"; }
        else if (n.nodeName === "UL") n.className = "sx-ul";
        dest.append(n);
      }
      if (SX.txt(panel)) pila.append(panel);
      if (SX.txt(nota)) pila.append(nota);
      tr.remove();
      continue;
    }
    const [est, num, link] = tr.cells;
    if (est) { const t = SX.txt(est); est.replaceChildren(SX.chip(/pendiente/i.test(t) ? "reg" : /finaliz|otorg|aprob|vigente/i.test(t) ? "ok" : "cur", t)); }
    num?.classList.add("det", "sx-mono");
    const a = link?.querySelector("a");
    if (a) { a.className = "sx-boton sx-boton--sm"; a.textContent = a.textContent.trim(); }
  }
  for (const c of tabla.querySelectorAll("td, th")) c.removeAttribute("align");
  // El encabezado original llega con un carácter roto en "Nº" (\uFFFD): se repara solo ese carácter
  for (const th of tabla.querySelectorAll("th")) for (const n of th.childNodes) if (n.nodeType === 3) n.nodeValue = n.nodeValue.replace(/N\uFFFD/g, "Nº");
};

// ---------- Avisos: cada fila es un aviso; "fecha - TÍTULO" -> chip de fecha + título ----------
SX.pantallas.avisos = () => {
  const { caja, tabla, filas } = SX.interna();
  if (!tabla) return;
  const lista = document.createElement("div"); lista.className = "sx-avisos";
  for (const tr of filas) {
    const td = tr.cells[0];
    if (!td || !SX.txt(td)) continue;
    const art = document.createElement("article"); art.className = "sx-panel sx-aviso";
    const sub = td.querySelector(".textoSubtituloTabla");
    if (sub) {
      const cab = document.createElement("div"); cab.className = "sx-aviso-cab";
      const m = SX.txt(sub).match(/^(\d{1,2}\/\d{1,2}\/\d{4})\s*-\s*(.*)$/);
      const h2 = document.createElement("h2");
      if (m) { const f = document.createElement("span"); f.className = "sx-fecha"; f.textContent = m[1]; h2.textContent = m[2]; cab.append(f, h2); }
      else { h2.append(...sub.childNodes); cab.append(h2); }
      sub.replaceWith(cab);
    }
    for (const a of td.querySelectorAll("a")) a.classList.add("sx-lnk");
    // Párrafos vacíos del final: fuera
    for (const p of td.querySelectorAll("p")) if (!SX.txt(p) && !p.querySelector("img")) p.remove();
    art.append(...td.childNodes);
    lista.append(art);
  }
  caja.replaceWith(lista);
};
