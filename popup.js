// Popup de la extensión (tablero "Popup de la extensión" del lienzo)
const $ = (id) => document.getElementById(id);
const version = chrome.runtime.getManifest().version;
$("version").textContent = "Versión " + version;

const abrir = (url) => (e) => { e.preventDefault(); chrome.tabs.create({ url }); window.close(); };
$("abrir").addEventListener("click", abrir(SX_SITIO + "/"));
const repo = !SX_REPO.startsWith("USUARIO/");
if (repo) {
  $("issues").addEventListener("click", abrir(`https://github.com/${SX_REPO}/issues`));
  $("github").addEventListener("click", abrir(`https://github.com/${SX_REPO}`));
} else {
  $("issues").hidden = $("github").hidden = true;   // repo sin configurar en config.js
}

// Colores del popup según el tema
const pintar = (id) => {
  const t = SX_TEMAS.find((x) => x.id === id) || SX_TEMAS[0];
  const P = sxPalette(t.color);
  const st = document.documentElement.style;
  st.setProperty("--ad", P.ad); st.setProperty("--bg", P.bg); st.setProperty("--bd", P.bd); st.setProperty("--fo", P.fo);
};

// Interruptor
const pintarEstado = (on) => {
  $("sw").setAttribute("aria-checked", String(on));
  $("estado-tit").textContent = on ? "Rediseño activado" : "Rediseño desactivado";
  $("estado-txt").textContent = on ? "Desactivalo para ver el SYSACAD original." : "Estás viendo el SYSACAD original.";
  $("temas").classList.toggle("pp-apagado", !on);
};

// Temas
const botones = SX_TEMAS.map((t) => {
  const b = document.createElement("button");
  b.type = "button"; b.className = "pp-tema"; b.setAttribute("role", "radio"); b.dataset.id = t.id;
  const ad = sxPalette(t.color).ad;
  b.style.setProperty("--sel", ad);
  const m = document.createElement("span");
  m.className = "pp-muestra"; m.setAttribute("aria-hidden", "true");
  m.style.background = `linear-gradient(135deg, ${t.color} 0 50%, ${ad} 50% 100%)`;
  b.append(m, t.nombre);
  b.addEventListener("click", () => elegir(t.id));
  $("grilla").append(b);
  return b;
});
const marcar = (id) => botones.forEach((b) => {
  const sel = b.dataset.id === id;
  b.setAttribute("aria-checked", String(sel));
  b.tabIndex = sel ? 0 : -1;
});
const elegir = (id) => {
  pintar(id); marcar(id);
  // Las pestañas abiertas se recolorean solas (content.js escucha sxTemaVars)
  chrome.storage.local.set({ sxTema: id, sxTemaVars: id === "verde" ? null : sxVarsTema(id) });
};
// Flechas dentro del grupo de radios
$("grilla").addEventListener("keydown", (e) => {
  const i = botones.indexOf(document.activeElement);
  if (i < 0 || !["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)) return;
  e.preventDefault();
  const j = (i + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1) + botones.length) % botones.length;
  botones[j].focus(); elegir(botones[j].dataset.id);
});

$("sw").addEventListener("click", async () => {
  const on = $("sw").getAttribute("aria-checked") !== "true";
  pintarEstado(on);
  await chrome.storage.local.set({ sxActivo: on });   // el service worker registra/quita los scripts y recarga las pestañas
});

const mayor = (a, b) => {
  const x = String(a).split(".").map(Number), y = String(b).split(".").map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
};
let urlRelease = null;
$("update-link").addEventListener("click", (e) => { e.preventDefault(); if (urlRelease) abrir(urlRelease)(e); });
const mostrarUpdate = (sxRelease) => {
  const hay = !!sxRelease && mayor(sxRelease.version, version);
  if (hay) { $("update-version").textContent = sxRelease.version; urlRelease = sxRelease.url; }
  $("update").hidden = !hay;
  return hay;
};

// Buscar actualizaciones a mano (el service worker consulta GitHub)
if (!repo) $("buscar").hidden = true;
let aviso;
$("buscar").addEventListener("click", async () => {
  const b = $("buscar");
  clearTimeout(aviso);
  b.disabled = true; b.classList.add("pp-girando");
  $("version").textContent = "Buscando actualizaciones…";
  let r;
  try { r = await chrome.runtime.sendMessage({ tipo: "chequear" }); } catch { r = { ok: false }; }
  const { sxRelease } = await chrome.storage.local.get("sxRelease");
  const hay = mostrarUpdate(sxRelease);
  b.disabled = false; b.classList.remove("pp-girando");
  $("version").textContent = !r?.ok ? "No se pudo conectar" : hay ? "Hay una versión nueva" : "Estás al día";
  aviso = setTimeout(() => { $("version").textContent = "Versión " + version; }, 3000);
});

// Estado inicial
chrome.storage.local.get(["sxActivo", "sxTema", "sxRelease"]).then(({ sxActivo = true, sxTema = "verde", sxRelease }) => {
  pintarEstado(sxActivo); pintar(sxTema); marcar(sxTema);
  mostrarUpdate(sxRelease);
});
