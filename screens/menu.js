// Menú del alumno (menuAlumno.asp). Diseño: tablero "Menú del alumno" del lienzo.
// Los <a> originales se MUEVEN (href intacto) a cuatro tarjetas con títulos de grupo; Salir va a la barra.
SX.pantallas.menu = () => {
  const ICO = {
    materiasPlan: '<path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h10"/>',
    estadoAcademico: '<path d="M9 6h10"/><path d="M9 12h10"/><path d="M9 18h10"/><path d="M4.5 6l1 1 2-2"/><path d="M4.5 12l1 1 2-2"/><path d="M4.5 18l1 1 2-2"/>',
    examenes: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 13h6"/><path d="M10 17h4"/>',
    notasParciales: '<path d="M5 20V10"/><path d="M12 20V4"/><path d="M19 20v-7"/>',
    materiasExamen: '<path d="M4 6h16v14H4z"/><path d="M4 10h16"/><path d="M8 3v4"/><path d="M16 3v4"/><path d="M9 15l2 2 4-4"/>',
    materiasCursado: '<path d="M9 4h6v3H9z"/><path d="M7 5H5v16h14V5h-2"/><path d="M9 13h6"/><path d="M9 17h4"/>',
    correlatividadCursado: '<path d="M6 5v6a3 3 0 0 0 3 3h9"/><path d="M15 11l3 3-3 3"/>',
    correlatividadExamen: '<path d="M6 19V9a3 3 0 0 1 3-3h9"/><path d="M15 3l3 3-3 3"/>',
    cambioPassword: '<path d="M6 11h12v9H6z"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    menuAvisosAlumnos: '<path d="M6 17v-6a6 6 0 0 1 12 0v6l1.5 2h-15z"/><path d="M10 21h4"/>',
    boletoEstudiantil: '<path d="M5 5h14v12H5z"/><path d="M5 11h14"/><path d="M8 20v-3"/><path d="M16 20v-3"/>',
    otro: '<path d="M9 6l6 6-6 6"/>',
  };
  // Columnas y grupos del diseño, por nombre de página del enlace
  const COLUMNAS = [
    [["MI CARRERA", ["materiasPlan", "estadoAcademico", "examenes", "notasParciales"]],
     ["INSCRIPCIONES", ["materiasExamen", "materiasCursado"]]],
    [["CORRELATIVIDADES", ["correlatividadCursado", "correlatividadExamen"]],
     ["CUENTA Y TRÁMITES", ["cambioPassword", "menuAvisosAlumnos", "boletoEstudiantil"]]],
  ];

  const lista = document.querySelector("ul.textoTabla") || document.querySelector("ul");
  if (!lista) return;
  const pagina = (a) => (a.getAttribute("href") || "").split("?")[0].replace(/\.asp$/i, "").split("/").pop();
  const enlaces = new Map();
  let salir = null;
  for (const a of lista.querySelectorAll("a[href]")) {
    const p = pagina(a);
    if (/^loginAlumno$/i.test(p)) salir = a;
    else enlaces.set(p, a);
  }

  // Nombre del alumno: el texto original del encabezado de la tabla
  const th = document.querySelector("td.tituloTabla");
  const titulo = th ? [...th.childNodes] : null;
  const h1Frag = document.createDocumentFragment();
  if (titulo) titulo.forEach((n) => h1Frag.append(n));

  const main = SX.marco({ titulo: h1Frag, salir });
  main.classList.add("sx-menu");

  const fila = (a, p) => {
    a.classList.add("sx-fila");
    const txt = document.createElement("span");
    txt.className = "sx-fila-txt";
    txt.append(...a.childNodes);                       // el texto original, movido
    a.innerHTML = `<span class="sx-ico"><svg aria-hidden="true" viewBox="0 0 24 24">${ICO[p] || ICO.otro}</svg></span>`;
    a.append(txt);
    a.insertAdjacentHTML("beforeend", '<svg class="sx-chev" aria-hidden="true" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>');
    return a;
  };
  const tarjeta = (nombre, items) => {
    const s = document.createElement("section");
    s.className = "sx-tarjeta";
    s.innerHTML = `<div class="sx-grupo"></div>`;
    s.firstChild.textContent = nombre;
    items.forEach(([a, p]) => s.append(fila(a, p)));
    return s;
  };

  const usados = new Set();
  const cols = COLUMNAS.map((grupos) => {
    const col = document.createElement("div");
    col.className = "sx-col-menu";
    for (const [nombre, paginas] of grupos) {
      const items = paginas.filter((p) => enlaces.has(p)).map((p) => (usados.add(p), [enlaces.get(p), p]));
      if (items.length) col.append(tarjeta(nombre, items));
    }
    return col;
  });
  // Enlaces que el diseño no conoce (p. ej. una opción nueva del sistema): no se pierden
  const resto = [...enlaces].filter(([p]) => !usados.has(p)).map(([p, a]) => [a, p]);
  if (resto.length) cols[1].append(tarjeta("OTROS", resto));
  main.append(...cols);
};
