// Pantallas de error a pantalla partida (mismo armado que el login):
//   - error-servidor: "No está ejecutándose el servidor de peticiones…" (cualquier URL)
//   - error-login:    credenciales incorrectas (menuAlumno.asp sin el menú)
// El mensaje original se MUEVE debajo de un título agregado, sin el "ERROR:" inicial.
SX.pantallaError = ({ patron, titulo, botones }) => {
  const u = (p) => chrome.runtime.getURL(p);

  // Mensaje original: puede venir suelto en el body o dentro de un <font>/<p>
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let nodo = null;
  while (walker.nextNode()) {
    if (patron.test(walker.currentNode.nodeValue)) { nodo = walker.currentNode; break; }
  }
  if (!nodo) return;
  nodo.nodeValue = nodo.nodeValue.replace(/^\s*ERROR:\s*/i, "");
  const msg = document.createElement("span");
  nodo.replaceWith(msg);
  msg.appendChild(nodo);

  const wrap = document.createElement("div");
  wrap.className = "sx-login";
  wrap.innerHTML = `
    <div class="sx-foto">
      <img class="sx-logo" src="${u("img/logo-claro.png")}" alt="UTN Facultad Regional Delta">
      <img class="sx-logo-clasico" src="${u("img/utn-3d.png")}" alt="">
      <div class="sx-foto-txt">Universidad Tecnológica Nacional<br>Facultad Regional Delta</div>
    </div>
    <div class="sx-hoja">
      <img class="sx-agua" src="${u("img/simbolo.png")}" alt="" aria-hidden="true">
      <div class="sx-col sx-col--error">
        <h1 class="sx-marca"><b>SYSACAD</b> <span>ALUMNOS</span></h1>
        <div class="sx-alerta" role="alert">
          <div class="sx-alerta-fila">
            <div class="sx-alerta-icono"><svg viewBox="0 0 22 22" aria-hidden="true"><path d="M11 5.5v6.5"/><path d="M11 16.4v.1"/></svg></div>
            <h2></h2>
          </div>
          <div class="sx-alerta-msg"></div>
          <div class="sx-alerta-acc"></div>
        </div>
      </div>
    </div>`;
  wrap.querySelector(".sx-alerta h2").textContent = titulo;
  wrap.querySelector(".sx-alerta-msg").appendChild(msg);

  // Botones: al tocar uno se bloquean todos y el tocado muestra el anillo (como el envío del login)
  const acc = wrap.querySelector(".sx-alerta-acc");
  const lista = botones.map(({ texto, cargando, secundario, accion }) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "sx-btn" + (secundario ? " sx-btn--sec" : "");
    b.innerHTML = `<span class="sx-anillo" aria-hidden="true"></span><span class="sx-btn-txt"></span>`;
    b.querySelector(".sx-btn-txt").textContent = texto;
    b.dataset.texto = texto;
    b.dataset.cargando = cargando;
    b.addEventListener("click", () => { bloquear(b); accion(); });
    acc.append(b);
    return b;
  });
  let destrabe = null;
  function bloquear(activo) {
    for (const b of lista) {
      const este = b === activo;
      b.disabled = !!activo;
      b.classList.toggle("sx-cargando", este);
      b.querySelector(".sx-btn-txt").textContent = este ? b.dataset.cargando : b.dataset.texto;
      if (este) b.setAttribute("aria-busy", "true"); else b.removeAttribute("aria-busy");
    }
    clearTimeout(destrabe);
    // Si la navegación no ocurre (p. ej. se cancela el aviso de reenvío del formulario), se destraba solo
    if (activo) destrabe = setTimeout(() => bloquear(null), 15000);
  }
  addEventListener("pageshow", (e) => { if (e.persisted) bloquear(null); });

  document.body.prepend(wrap);
};

const sxAlLogin = () => { location.href = "loginAlumno.asp"; };

SX.pantallas["error-servidor"] = () => SX.pantallaError({
  patron: /servidor de peticiones/i,
  titulo: "Servicio no disponible",
  botones: [
    { texto: "Reintentar", cargando: "Reintentando…", accion: () => location.reload() },
    { texto: "Volver al inicio de sesión", cargando: "Volviendo…", secundario: true, accion: sxAlLogin },
  ],
});

SX.pantallas["error-login"] = () => SX.pantallaError({
  patron: /^\s*ERROR:/i,
  titulo: "No se pudo iniciar sesión",
  botones: [{ texto: "Volver a iniciar sesión", cargando: "Volviendo…", accion: sxAlLogin }],
});
