// Popup de la extensión (tablero "Popup de la extensión" del lienzo)
const $ = (id) => document.getElementById(id);
const version = chrome.runtime.getManifest().version;
$("version").textContent = "Versión " + version;

const abrir = (url) => (e) => {
    e.preventDefault();
    chrome.tabs.create({ url });
    window.close();
};
// "Abrir SYSACAD": abre una pestaña nueva; se oculta si la pestaña actual ya es el SYSACAD
$("abrir").addEventListener("click", abrir(SX_SITIO + "/"));
chrome.tabs
    .query({ active: true, currentWindow: true })
    .then(([actual]) => {
        // La URL de la pestaña solo es visible si es del SYSACAD (permiso del sitio)
        if (actual?.url?.startsWith(SX_SITIO + "/")) $("abrir").hidden = true;
    });
const repo = !SX_REPO.startsWith("USUARIO/");
if (repo) {
    $("issues").addEventListener(
        "click",
        abrir(`https://github.com/${SX_REPO}/issues/new`),
    );
    $("github").addEventListener(
        "click",
        abrir(`https://github.com/${SX_REPO}`),
    );
} else {
    $("issues").hidden = $("github").hidden = true; // repo sin configurar en config.js
}

// Colores del popup según el tema y el modo (tablero "Popup v2" del lienzo)
let temaActual = "verde";
let persActual = SX_PERS_DEFECTO;
let modoActual = "sistema";
let contrasteActual = false;
const sistema = matchMedia("(prefers-color-scheme: dark)");
// Con alto contraste el Clásico y el Aero no aplican, así que el modo vuelve a contar
const soloClaro = () => sxSoloClaro(temaActual) && !contrasteActual;
const esOscuro = () => sxModoEfectivo(soloClaro() ? temaActual : "", modoActual, sistema.matches) === "oscuro";
const pintar = () => {
    const color = sxColorTema(temaActual, persActual);
    const P = sxPalette(color);
    const oscuro = esOscuro();
    const hc = contrasteActual;
    const vars = { "--ad": P.ad, "--bg": P.bg, "--bd": P.bd, "--fo": P.fo };
    if (oscuro) {
        const D = sxDarkPalette(color);
        Object.assign(vars, {
            "--bg": D.bg, "--sf": D.sf, "--hv": D.hv, "--bd": D.bd, "--fo": D.fo,
            "--tx": D.tx, "--tx2": D.tx2, "--seg": D.bg, "--swoff": "#4a5551",
            "--ibg": "#1c2c45", "--itx": "#c9dcf6", "--ibt": "#3a6ea5",
            "--segsel": D.l4, "--segsel-tx": D.tx,
        });
    }
    // Alto contraste (Popup v2 del lienzo): blanco y negro, bordes de 2 px
    if (hc) {
        const N = oscuro ? "#000000" : "#ffffff", T = oscuro ? "#ffffff" : "#000000";
        Object.assign(vars, {
            "--ad": oscuro ? P.ad : P.d3, "--bg": N, "--sf": N, "--tx": T, "--tx2": T, "--bd": T, "--bw": "2px",
            "--seg": N, "--hv": oscuro ? "#222222" : "#eeeeee", "--fo": T,
            "--segsel": T, "--segsel-tx": N, "--ibg": N, "--itx": T, "--ibt": T,
        });
    }
    const st = document.documentElement.style;
    st.cssText = "";
    for (const [k, v] of Object.entries(vars)) st.setProperty(k, v);
    document.documentElement.style.colorScheme = oscuro ? "dark" : "light";
    // Borde del tema elegido y muestra de Personal (el anillo interior toma el fondo de la tarjeta)
    botones.forEach((b) => {
        const t = SX_TEMAS.find((x) => x.id === b.dataset.id);
        const c = sxColorTema(t.id, persActual);
        b.style.setProperty("--sel", hc ? (oscuro ? "#ffffff" : "#000000") : oscuro ? sxDarkPalette(c).ad : sxPalette(c).ad);
        if (t.id === "personalizado") {
            const fondo = hc && oscuro ? "#000000" : oscuro ? sxDarkPalette(c).sf : "#ffffff";
            b.firstChild.style.boxShadow = `inset 0 0 0 7px ${fondo}, inset 0 0 0 30px ${c}`;
        }
    });
    colores.forEach((b) => b.style.setProperty("--sel", hc ? (oscuro ? "#ffffff" : "#000000") : sxPalette(b.dataset.color).ad));
};
sistema.addEventListener("change", () => pintar());

// Guarda la elección: las pestañas abiertas se recolorean solas (content.js escucha estas claves)
const guardar = () => {
    const verde = temaActual === "verde";
    const color = sxColorTema(temaActual, persActual);
    chrome.storage.local.set({
        sxTema: temaActual,
        sxPers: persActual,
        sxTemaVars: verde ? null : temaActual === "clasico" ? sxVarsClasico() : temaActual === "aero" ? sxVarsAero() : sxVarsTema(color),
        sxOscuroVars: verde ? null : sxVarsOscuro(color),
        sxContrasteVars: sxVarsContraste(color, false),
        sxContrasteOscuroVars: sxVarsContraste(color, true),
    });
};

// Modo claro / oscuro / sistema
const modos = [...document.querySelectorAll(".pp-modo")];
const marcarModo = () => {
    const fijo = soloClaro();
    const nombre = SX_TEMAS.find((t) => t.id === temaActual)?.nombre;
    modos.forEach((b) => {
        const sel = fijo
            ? b.dataset.modo === "claro"
            : b.dataset.modo === modoActual;
        b.setAttribute("aria-checked", String(sel));
        b.tabIndex = sel ? 0 : -1;
        b.disabled = fijo;
    });
    $("nota-claro").hidden = !fijo;
    $("nota-claro").textContent = `El tema ${nombre} es solo claro.`;
    $("nota-contraste").hidden = !(sxSoloClaro(temaActual) && contrasteActual);
    $("nota-contraste").textContent = `Con alto contraste, el ${nombre} se ve como el tema normal.`;
};
const elegirModo = (modo) => {
    modoActual = modo;
    marcarModo();
    pintar();
    chrome.storage.local.set({ sxModo: modo }); // content.js lo aplica en las pestañas abiertas
};
modos.forEach((b) =>
    b.addEventListener("click", () => elegirModo(b.dataset.modo)),
);

// Interruptor
const pintarEstado = (on) => {
    $("sw").setAttribute("aria-checked", String(on));
    $("estado-tit").textContent = on
        ? "Rediseño activado"
        : "Rediseño desactivado";
    $("estado-txt").textContent = on
        ? "Desactivalo para ver el SYSACAD original."
        : "Estás viendo el SYSACAD original.";
    $("temas").classList.toggle("pp-apagado", !on);
};

// Temas: Verde, Aero, Personal, Clásico
const botones = SX_TEMAS.map((t) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "pp-tema";
    b.setAttribute("role", "radio");
    b.dataset.id = t.id;
    const m = document.createElement("span");
    m.className = "pp-muestra";
    m.setAttribute("aria-hidden", "true");
    m.style.background =
        t.id === "personalizado"
            ? "conic-gradient(#d0544b, #d9a521, #48b795, #3fa7c9, #5b5fc7, #c9578f, #d0544b)"
            : `linear-gradient(135deg, ${t.color} 0 50%, ${sxPalette(t.color).ad} 50% 100%)`;
    b.append(m, t.nombre);
    if (t.listo) b.addEventListener("click", () => elegir(t.id));
    else {
        b.disabled = true;
        b.title = "Próximamente";
    } // temas todavía sin pasar al código
    $("grilla").append(b);
    return b;
});
const marcar = () => {
    botones.forEach((b) => {
        const sel = b.dataset.id === temaActual;
        b.setAttribute("aria-checked", String(sel));
        b.tabIndex = sel ? 0 : -1;
    });
    $("pers").hidden = temaActual !== "personalizado";
};
const elegir = (id) => {
    temaActual = id;
    marcar();
    marcarModo();
    marcarColor();
    pintar();
    guardar();
};

// Personal: 12 colores
const colores = SX_COLORES.map(({ nombre, color }) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "pp-color";
    b.setAttribute("role", "radio");
    b.setAttribute("aria-label", nombre);
    b.title = nombre;
    b.dataset.color = color;
    b.style.background = color;
    b.addEventListener("click", () => elegirColor(color));
    $("colores").append(b);
    return b;
});
const marcarColor = () =>
    colores.forEach((b) => {
        const sel = b.dataset.color === persActual;
        b.setAttribute("aria-checked", String(sel));
        b.tabIndex = sel ? 0 : -1;
    });
const elegirColor = (color) => {
    persActual = color;
    marcarColor();
    pintar();
    guardar();
};

// Flechas dentro de los grupos de radios
const flechas = (lista, alElegir) => (e) => {
    const habilitados = lista().filter((b) => !b.disabled);
    const i = habilitados.indexOf(document.activeElement);
    if (
        i < 0 ||
        !["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)
    )
        return;
    e.preventDefault();
    const j =
        (i +
            (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1) +
            habilitados.length) %
        habilitados.length;
    habilitados[j].focus();
    alElegir(habilitados[j]);
};
$("grilla").addEventListener("keydown", flechas(() => botones, (b) => elegir(b.dataset.id)));
$("colores").addEventListener("keydown", flechas(() => colores, (b) => elegirColor(b.dataset.color)));
$("modos").addEventListener("keydown", flechas(() => modos, (b) => elegirModo(b.dataset.modo)));

// Alto contraste: interruptor aparte (vale para cualquier color y modo; con el Clásico, se ve el tema normal)
const pintarContraste = () => $("hc").setAttribute("aria-checked", String(contrasteActual));
if (!SX_CONTRASTE_LISTO) {
    $("hc").disabled = true;
    $("hc").title = "Próximamente";
    $("hc-txt").textContent = "Próximamente.";
} else {
    $("hc").addEventListener("click", () => {
        contrasteActual = !contrasteActual;
        pintarContraste();
        marcarModo();
        pintar();
        guardar(); // por si las variables del contraste todavía no estaban guardadas
        chrome.storage.local.set({ sxContraste: contrasteActual });
    });
}

$("sw").addEventListener("click", async () => {
    const on = $("sw").getAttribute("aria-checked") !== "true";
    pintarEstado(on);
    await chrome.storage.local.set({ sxActivo: on }); // el service worker registra/quita los scripts y recarga las pestañas
});

const mayor = (a, b) => {
    const x = String(a).split(".").map(Number),
        y = String(b).split(".").map(Number);
    for (let i = 0; i < Math.max(x.length, y.length); i++)
        if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
    return false;
};
let urlRelease = null;
$("update-link").addEventListener("click", (e) => {
    e.preventDefault();
    if (urlRelease) abrir(urlRelease)(e);
});
const mostrarUpdate = (sxRelease) => {
    const hay = !!sxRelease && mayor(sxRelease.version, version);
    if (hay) {
        $("update-version").textContent = sxRelease.version;
        urlRelease = sxRelease.url;
    }
    $("update").hidden = !hay;
    return hay;
};

// Buscar actualizaciones a mano (el service worker consulta GitHub)
if (!repo) $("buscar").hidden = true;
let aviso;
$("buscar").addEventListener("click", async () => {
    const b = $("buscar");
    clearTimeout(aviso);
    b.disabled = true;
    b.classList.add("pp-girando");
    $("version").textContent = "Buscando actualizaciones…";
    let r;
    try {
        r = await chrome.runtime.sendMessage({ tipo: "chequear" });
    } catch {
        r = { ok: false };
    }
    const { sxRelease } = await chrome.storage.local.get("sxRelease");
    const hay = mostrarUpdate(sxRelease);
    b.disabled = false;
    b.classList.remove("pp-girando");
    $("version").textContent = !r?.ok
        ? "No se pudo conectar"
        : hay
          ? "Hay una versión nueva"
          : "Estás al día";
    aviso = setTimeout(() => {
        $("version").textContent = "Versión " + version;
    }, 3000);
});

// Estado inicial
chrome.storage.local
    .get(["sxActivo", "sxTema", "sxPers", "sxModo", "sxContraste", "sxRelease"])
    .then(({ sxActivo = true, sxTema = "verde", sxPers = SX_PERS_DEFECTO, sxModo = "sistema", sxContraste = false, sxRelease }) => {
        modoActual = sxModo;
        // Un color que ya no está en la lista (el Verde, que se sacó de Personal) vuelve al de por defecto
        const persVieja = !SX_COLORES.some((c) => c.color === sxPers);
        persActual = persVieja ? SX_PERS_DEFECTO : sxPers;
        pintarEstado(sxActivo);
        contrasteActual = SX_CONTRASTE_LISTO && sxContraste;
        pintarContraste();
        if (!SX_TEMAS.find((t) => t.id === sxTema)?.listo)
            elegir("verde"); // tema guardado que todavía no existe (o el Azul, que se sacó)
        else {
            temaActual = sxTema;
            marcar();
            marcarModo();
            marcarColor();
            pintar();
            if (persVieja && sxTema === "personalizado") guardar(); // recolorea las pestañas con el nuevo color
        }
        mostrarUpdate(sxRelease);
    });
