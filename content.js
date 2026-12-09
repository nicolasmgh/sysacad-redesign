const SX = {
  pantallas: {},                       // cada screens/*.js registra su función acá
  root: document.documentElement,
  loader: SXLoader,                      // loader.js (se carga antes que este archivo)
  revelar() { SX.root.classList.add("sx-ready"); },
};

// Tema elegido en el popup: sus variables se escriben en <html> (sin recargar)
(() => {
  const aplicar = (vars) => {
    const st = document.documentElement.style;
    for (let i = st.length - 1; i >= 0; i--) if (st[i].startsWith("--")) st.removeProperty(st[i]);
    for (const [k, v] of Object.entries(vars || {})) st.setProperty(k, v);
  };
  chrome.storage.local.get("sxTemaVars").then(({ sxTemaVars }) => aplicar(sxTemaVars));
  chrome.storage.onChanged.addListener((c, area) => { if (area === "local" && "sxTemaVars" in c) aplicar(c.sxTemaVars.newValue); });
})();

(() => {
  SX.loader.iniciar(SX.revelar); // decide si corresponde mostrar el spinner (menú tras el login)

  // Si algo falla, la página se muestra igual a los 2,5 s
  const failsafe = setTimeout(SX.revelar, 2500);

  function detectar() {
    const p = location.pathname.toLowerCase();
    // El texto manda: la misma URL puede servir la pantalla normal o el error
    if (/servidor de peticiones/i.test(document.body?.textContent || "")) return "error-servidor";
    if (p.endsWith("/loginalumno.asp")) return "login";
    const internas = { materiasplan: "materias", estadoacademico: "estado", examenes: "examenes", notasparciales: "notas", webcomision: "archivos",
      correlatividadcursado: "corr-cursar", correlatividadexamen: "corr-rendir", boletoestudiantil: "boleto", menuavisosalumnos: "avisos",
      materiasexamen: "insc-materias", materiascursado: "cur-materias" };
    const pag = p.split("/").pop().replace(/\.asp$/, "");
    if (internas[pag]) return internas[pag];
    // Cambio de contraseña: el formulario (GET) o el resultado del envío (POST, misma página sin formulario)
    // Elegir fecha/comisión: si la materia no cumple, la misma página trae solo el error
    if (pag === "fechasexamen") return document.forms.inscripcion ? "insc-fecha" : "insc-error";
    if (pag === "cursoscursado") return document.forms.inscripcion ? "cur-comision" : "cur-error";
    // Resultado de "Inscribirse" (POST): si trae un error ("Tiene una inscripción sin nota cargada.", etc.)
    if (pag === "inscripcionexamen") return document.querySelector("p.textoError") ? "insc-error" : "insc-listo";
    if (pag === "inscripcioncursado" && document.querySelector("p.textoError")) return "cur-error";
    if (pag === "certificadoexamen") return "insc-cert";
    if (pag === "certificadocursado") return "cur-cert";
    if (pag === "cambiopassword") return document.forms.cambioPassword ? "password" : "password-resultado";
    if (p.endsWith("/menualumno.asp")) {
      // La misma URL sirve el menú o el error de credenciales: el menú es el que trae los enlaces
      return document.querySelector('a[href*="materiasPlan.asp" i]') ? "menu" : "error-login";
    }
    if (document.querySelector('input[type="password"]')) return "login"; // "/"
    return "otra";
  }

  document.addEventListener("DOMContentLoaded", async () => {
    const pantalla = detectar();
    SX.root.dataset.sysacad = pantalla;
    try {
      await SX.pantallas[pantalla]?.();
    } catch (e) {
      console.error("[SYSACAD]", pantalla, e);
    } finally {
      clearTimeout(failsafe);
      SX.loader.reordenado(pantalla); // muestra la página y, si hay spinner, lo termina (o lo quita si es un error)
    }
  });
})();
