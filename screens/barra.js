// Barra de progreso de la barra superior (tablero "Carga: barra de progreso (al hacer clic)").
// Al tocar un enlace o enviar un formulario dentro de una página interna, una línea de 4 px en el borde
// superior avanza hasta ~70 % rápido y después se arrastra hacia ~90 % mientras llega la página nueva.
// La página nueva la reemplaza sola; si la navegación no ocurre (descarga, cancelación), se va a los 12 s.
(() => {
  let barra = null, quitarTimer = null;

  const asegurar = () => {
    const header = document.querySelector(".sx-app .sx-barra");
    if (!header) return null;
    if (!barra) {
      barra = document.createElement("div");
      barra.className = "sx-progreso";
      barra.setAttribute("role", "progressbar");
      barra.setAttribute("aria-label", "Cargando");
      header.prepend(barra);
    }
    return barra;
  };

  const iniciar = () => {
    const b = asegurar(); if (!b) return;
    b.classList.remove("sx-progreso--fin", "sx-progreso--on");
    void b.offsetWidth;                       // reinicia la animación si ya estaba corriendo
    b.classList.add("sx-progreso--on");
    clearTimeout(quitarTimer);
    quitarTimer = setTimeout(detener, 12000);
  };
  const detener = () => {
    if (!barra) return;
    barra.classList.add("sx-progreso--fin");    // completa y se desvanece
    setTimeout(() => barra?.classList.remove("sx-progreso--on", "sx-progreso--fin"), 450);
  };

  // Enlaces que navegan: mismo sitio o "volver atrás" del original; no imprimir, ni pestañas nuevas
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest?.(".sx-app a[href]");
    if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
    const h = a.getAttribute("href");
    if (/^javascript:/i.test(h) && !/history\.(go|back)/i.test(h)) return;
    if (!/^javascript:/i.test(h)) {
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search && url.hash) return; // ancla en la misma página
    }
    iniciar();
  });
  // Formularios (elegir fecha/comisión, cambio de contraseña): solo si el envío no fue cancelado
  document.addEventListener("submit", (e) => {
    if (!e.target.closest?.(".sx-app")) return;
    setTimeout(() => { if (!e.defaultPrevented) iniciar(); }, 0);
  });
  // Volver con la caché del navegador: sin barra colgada
  addEventListener("pageshow", (e) => { if (e.persisted) { clearTimeout(quitarTimer); barra?.classList.remove("sx-progreso--on", "sx-progreso--fin"); } });
})();
