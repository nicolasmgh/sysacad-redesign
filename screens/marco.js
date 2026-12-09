// Marco común de las páginas internas: barra superior (símbolo + marca + Salir) y banner de 208 px.
// Devuelve el <main> donde cada pantalla mueve su contenido original.
//   titulo:    nodo o texto del título del banner (si es nodo, se MUEVE)
//   subtitulo: nodo o texto opcional
//   volver:    <a> original de "Volver a menú principal" (se mueve arriba a la izquierda del banner)
//   salir:     <a> original de "Salir"; si la página no lo trae, se agrega uno igual al del menú
//   foto:      imagen del banner (por defecto, el edificio)
SX.marco = ({ titulo, subtitulo, volver, salir, foto = "login-foto.jpg", banner = true } = {}) => {
  const u = (p) => chrome.runtime.getURL(p);
  const app = document.createElement("div");
  app.className = "sx-app";
  app.innerHTML = `
    <header class="sx-barra">
      <div class="sx-barra-in">
        <a class="sx-barra-marca" href="menuAlumno.asp" aria-label="SYSACAD Alumnos: ir al menú principal">
          <span class="sx-sim-solido" aria-hidden="true"></span>
          <span class="sx-barra-txt" aria-hidden="true"><b>SYSACAD</b> <span>ALUMNOS</span></span>
        </a>
        <div class="sx-barra-acc"></div>
      </div>
    </header>
    <section class="sx-banner">
      <img class="sx-banner-foto" src="${u("img/" + foto)}" alt="">
      <span class="sx-banner-sim" aria-hidden="true"></span>
      <div class="sx-banner-in">
        <div class="sx-banner-volver"></div>
        <div class="sx-banner-tit"><h1></h1></div>
      </div>
    </section>
    <main class="sx-main"></main>`;

  const pon = (dest, x) => { if (x == null) return; dest.append(typeof x === "string" ? document.createTextNode(x) : x); };
  pon(app.querySelector(".sx-banner-tit h1"), titulo);
  if (subtitulo) { const p = document.createElement("p"); p.className = "sx-banner-sub"; pon(p, subtitulo); app.querySelector(".sx-banner-tit").append(p); }
  if (volver) {
    volver.classList.add("sx-volver");
    volver.insertAdjacentHTML("afterbegin", `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>`);
    app.querySelector(".sx-banner-volver").append(volver);
  }
  if (!salir) { salir = document.createElement("a"); salir.href = "loginAlumno.asp?refrescar"; salir.textContent = "Salir"; }
  salir.classList.add("sx-salir");
  salir.insertAdjacentHTML("afterbegin", `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M10 4H5v16h5"/><path d="M14 8l4 4-4 4"/><path d="M18 12H9"/></svg>`);
  app.querySelector(".sx-barra-acc").append(salir);
  if (!banner) { app.querySelector(".sx-banner").remove(); app.classList.add("sx-app--sin-banner"); }
  document.body.prepend(app);
  return app.querySelector(".sx-main");
};

// Páginas internas con la estructura de siempre: título en td.tituloTabla, una tabla de datos y
// "Volver a menú principal" abajo. Arma el marco, mueve la tabla a una tarjeta y la devuelve.
//   partir: título fijo de la pantalla; separa "<título> de <nombre> al <fecha>" en título y subtítulo
SX.interna = ({ partir = "", foto } = {}) => {
  const celdaTit = document.querySelector("td.tituloTabla");
  const textoTit = (celdaTit?.textContent || "").replace(/\s+/g, " ").trim();
  let titulo = textoTit, subtitulo = null;
  // partir: el título fijo de la pantalla; "Estado académico de <nombre> al <fecha>" -> título + subtítulo
  if (partir && textoTit.startsWith(partir + " ")) {
    const resto = textoTit.slice(partir.length + 1).replace(/^de /, ""); // "<nombre>" o "<nombre> al <fecha>"
    const m = resto.match(/^(.+) al (\d{1,2}\/\d{1,2}\/\d{4}.*)$/);
    titulo = partir; subtitulo = m ? `${m[1]} · ${m[2]}` : resto;
  }
  const volver = [...document.querySelectorAll("a[href]")].find((a) => /menuAlumno\.asp/i.test(a.getAttribute("href")));
  const tabla = [...document.querySelectorAll("table")].find((t) => t.querySelector(":scope > tbody > tr.textoTabla"));

  const main = SX.marco({ titulo, subtitulo, volver, foto });
  const caja = document.createElement("div");
  caja.className = "sx-caja";
  if (tabla) {
    tabla.className = "sx-tabla";
    for (const a of ["border", "cellspacing", "cellpadding", "bgcolor", "width", "align"]) tabla.removeAttribute(a);
    // La primera fila (los <th>) pasa a un <thead>
    const enc = tabla.querySelector(":scope > tbody > tr.textoTabla");
    if (enc?.querySelector("th")) { const thead = tabla.createTHead(); thead.append(enc); enc.querySelectorAll("th").forEach((th) => th.setAttribute("scope", "col")); }
    caja.append(tabla);
  }
  main.append(caja);
  const filas = tabla ? [...tabla.tBodies[0]?.rows || []] : [];
  return { main, caja, tabla, filas };
};

// --- Utilidades de celdas ---
SX.txt = (td) => (td?.textContent || "").replace(/ /g, " ").trim();
SX.guion = (etiqueta) => {
  const s = document.createElement("span");
  s.className = "sx-vacio"; s.textContent = "—"; s.setAttribute("aria-label", etiqueta);
  return s;
};
SX.chip = (clase, texto) => {
  const s = document.createElement("span");
  s.className = "sx-chip sx-chip--" + clase; s.textContent = texto;
  return s;
};
SX.tilde = () => {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("class", "sx-tilde"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("role", "img"); s.setAttribute("aria-label", "Sí");
  s.innerHTML = '<path d="M5 12.5l4.5 4.5L19 7.5"/>';
  return s;
};
// Agrupa por año: saca la celda del año (índice col) y antepone una franja "AÑO N" al cambiar
SX.agruparPorAnio = (tabla, filas, col) => {
  const ncols = (tabla.tHead?.rows[0]?.cells.length || 1) - 1;
  tabla.tHead?.rows[0]?.cells[col]?.remove();
  let previo = null;
  for (const tr of filas) {
    const td = tr.cells[col];
    const anio = SX.txt(td);
    td?.remove();
    if (anio !== previo) {
      const franja = document.createElement("tr");
      franja.className = "sx-anio";
      const th = document.createElement("th");
      th.colSpan = ncols; th.scope = "colgroup"; th.textContent = "AÑO " + anio;
      franja.append(th);
      tr.before(franja);
      previo = anio;
    }
  }
};
