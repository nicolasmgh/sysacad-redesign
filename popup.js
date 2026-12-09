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

// Colores del popup según el tema y el modo
let temaActual = "verde";
let modoActual = "claro";
const sistema = matchMedia("(prefers-color-scheme: dark)");
const pintar = (id = temaActual) => {
    temaActual = id;
    const t = SX_TEMAS.find((x) => x.id === id) || SX_TEMAS[0];
    const P = sxPalette(t.color);
    const oscuro =
        sxModoEfectivo(id, modoActual, sistema.matches) === "oscuro";
    const vars = { "--ad": P.ad, "--bg": P.bg, "--bd": P.bd, "--fo": P.fo };
    if (oscuro) {
        const D = sxDarkPalette(t.color);
        Object.assign(vars, {
            "--bg": D.bg, "--sf": D.sf, "--hv": D.hv, "--bd": D.bd,
            "--tx": D.tx, "--tx2": D.tx2, "--seg": D.bg, "--swoff": "#4a5551",
            "--ibg": "#1c2c45", "--itx": "#c9dcf6", "--ibt": "#3a6ea5",
            "--segsel": D.l4, "--segsel-tx": D.tx,
        });
    }
    const st = document.documentElement.style;
    st.cssText = "";
    for (const [k, v] of Object.entries(vars)) st.setProperty(k, v);
    document.documentElement.style.colorScheme = oscuro ? "dark" : "light";
};
sistema.addEventListener("change", () => pintar());

// Modo claro / oscuro / sistema
const modos = [...document.querySelectorAll(".pp-modo")];
const marcarModo = () => {
    const clasico = temaActual === "clasico";
    modos.forEach((b) => {
        const sel = clasico
            ? b.dataset.modo === "claro"
            : b.dataset.modo === modoActual;
        b.setAttribute("aria-checked", String(sel));
        b.tabIndex = sel ? 0 : -1;
        const pronto = !SX_OSCURO_LISTO && b.dataset.modo !== "claro";
        b.disabled = clasico || pronto;
        b.title = pronto ? "Próximamente" : "";
    });
    $("nota-clasico").hidden = !clasico;
    // Aviso mientras haya temas o modos sin terminar
    $("nota-pronto").hidden =
        clasico || (SX_OSCURO_LISTO && SX_TEMAS.every((t) => t.listo));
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
$("modos").addEventListener("keydown", (e) => {
    const habilitados = modos.filter((b) => !b.disabled);
    const i = habilitados.indexOf(document.activeElement);
    if (i < 0 || !["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key))
        return;
    e.preventDefault();
    const j =
        (i + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1) + habilitados.length) %
        habilitados.length;
    habilitados[j].focus();
    elegirModo(habilitados[j].dataset.modo);
});

// Interruptor
const pintarEstado = (on) => {
    $("sw").setAttribute("aria-checked", String(on));
    $("estado-tit").textContent = on
        ? "Rediseño activado"
        : "Rediseño desactivado";
    $("temas").classList.toggle("pp-apagado", !on);
};

// Temas
const botones = SX_TEMAS.map((t) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "pp-tema";
    b.setAttribute("role", "radio");
    b.dataset.id = t.id;
    const ad = sxPalette(t.color).ad;
    b.style.setProperty("--sel", ad);
    const m = document.createElement("span");
    m.className = "pp-muestra";
    m.setAttribute("aria-hidden", "true");
    m.style.background = `linear-gradient(135deg, ${t.color} 0 50%, ${ad} 50% 100%)`;
    b.append(m, t.nombre);
    if (t.listo) b.addEventListener("click", () => elegir(t.id));
    else {
        b.disabled = true;
        b.title = "Próximamente";
    } // temas todavía sin diseñar
    $("grilla").append(b);
    return b;
});
const marcar = (id) =>
    botones.forEach((b) => {
        const sel = b.dataset.id === id;
        b.setAttribute("aria-checked", String(sel));
        b.tabIndex = sel ? 0 : -1;
    });
const elegir = (id) => {
    pintar(id);
    marcar(id);
    marcarModo();
    // Las pestañas abiertas se recolorean solas (content.js escucha estas claves)
    chrome.storage.local.set({
        sxTema: id,
        sxTemaVars: id === "verde" ? null : sxVarsTema(id),
        sxOscuroVars: id === "verde" ? null : sxVarsOscuro(id),
    });
};
// Flechas dentro del grupo de radios
$("grilla").addEventListener("keydown", (e) => {
    const listos = botones.filter((b) => !b.disabled);
    const i = listos.indexOf(document.activeElement);
    if (
        i < 0 ||
        !["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)
    )
        return;
    e.preventDefault();
    const j =
        (i +
            (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1) +
            listos.length) %
        listos.length;
    listos[j].focus();
    elegir(listos[j].dataset.id);
});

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
    .get(["sxActivo", "sxTema", "sxModo", "sxRelease"])
    .then(({ sxActivo = true, sxTema = "verde", sxModo = "claro", sxRelease }) => {
        modoActual = SX_OSCURO_LISTO ? sxModo : "claro"; // oscuro todavía apagado
        pintarEstado(sxActivo);
        if (!SX_TEMAS.find((t) => t.id === sxTema)?.listo)
            elegir("verde"); // tema guardado que todavía no existe
        else {
            pintar(sxTema);
            marcar(sxTema);
            marcarModo();
        }
        mostrarUpdate(sxRelease);
    });
