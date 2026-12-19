SX.pantallas.login = async () => {
  const form = document.querySelector("form[name=login]");
  if (!form) return;
  const u = (p) => chrome.runtime.getURL(p);
  const legajo = form.elements.legajo;
  const clave = form.elements.password;
  const facultad = form.elements.selectFacultad;

  // Estructura nueva alrededor del formulario original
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
      <div class="sx-col">
        <h1 class="sx-marca"><b>SYSACAD</b> <span>ALUMNOS</span></h1>
      </div>
    </div>`;
  wrap.querySelector(".sx-col").appendChild(form); // se MUEVE el nodo original
  document.body.prepend(wrap);

  // Placeholders del diseño (no tocan name/id)
  legajo.placeholder = "Número de legajo";
  legajo.inputMode = "numeric";
  clave.placeholder = "Tu contraseña";

  // Ojito para ver la contraseña
  const ojo = document.createElement("button");
  ojo.type = "button";
  ojo.className = "sx-ojo";
  ojo.setAttribute("aria-label", "Mostrar contraseña");
  ojo.innerHTML = `
    <svg class="abierto" viewBox="0 0 20 20" aria-hidden="true"><path d="M2 10s3.2-6 8-6 8 6 8 6-3.2 6-8 6-8-6-8-6z"/><circle cx="10" cy="10" r="2.5"/></svg>
    <svg class="cerrado" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8c1.8 3 4 4.5 7 4.5S15.2 11 17 8"/><path d="M5.2 11.2L3.9 13.1"/><path d="M10 12.5v2.2"/><path d="M14.8 11.2l1.3 1.9"/></svg>`;
  ojo.addEventListener("click", () => {
    const ver = clave.type === "password";
    clave.type = ver ? "text" : "password";
    ojo.dataset.visible = String(ver);
    ojo.setAttribute("aria-label", ver ? "Ocultar contraseña" : "Mostrar contraseña");
  });
  clave.parentElement.appendChild(ojo);

  // Envío: bloquear campos y botón, "Iniciando sesión…" con el anillo (diseño "Login enviando: botón")
  const boton = form.querySelector('input[type="submit"]');
  const etiqueta = document.createElement("span");          // texto + anillo encima del botón original
  etiqueta.className = "sx-enviando-txt";
  etiqueta.setAttribute("aria-hidden", "true");
  etiqueta.innerHTML = `<span class="sx-anillo"></span>Iniciando sesión…`;
  boton.parentElement.appendChild(etiqueta);
  const campos = [facultad, legajo, clave, boton];
  const bloquear = (si) => {
    for (const c of campos) c.disabled = si;                 // disabled no borra el valor escrito
    form.classList.toggle("sx-enviando", si);
    if (si) { boton.setAttribute("aria-busy", "true"); boton.setAttribute("aria-label", "Iniciando sesión…"); }
    else { boton.removeAttribute("aria-busy"); boton.removeAttribute("aria-label"); }
  };
  form.addEventListener("submit", (e) => {
    // Un tick después: el navegador ya armó los datos del envío (un campo deshabilitado antes no se enviaría)
    setTimeout(() => { if (!e.defaultPrevented) bloquear(true); }, 0);
  });
  // Volver atrás (caché de páginas): que el formulario no quede bloqueado
  addEventListener("pageshow", (e) => { if (e.persisted) bloquear(false); });

  // El select de facultades lo llena la página con fetch: esperamos un instante para no mostrarlo vacío
  await new Promise((res) => {
    const t0 = performance.now();
    (function chk() {
      if (facultad.options.length || performance.now() - t0 > 1200) res();
      else setTimeout(chk, 30);
    })();
  });

  // La página elige la facultad con una variable propia (facultadAlumno); la reaplicamos tras mover el formulario
  const m = [...document.scripts].map((x) => x.textContent).join("\n").match(/facultadAlumno\s*=\s*'(\d+)'/);
  if (m) facultad.value = m[1];

  // Mostrar y recuperar el foco que el script original puso antes de mover el formulario
  SX.revelar();
  (legajo.value ? clave : legajo).focus();
};
