// Service worker: activa/desactiva el rediseño, avisa de versiones nuevas (GitHub releases) y pone el badge.
importScripts("config.js", "tema.js");

// Los content scripts se registran desde acá (no en el manifest) para poder apagarlos desde el popup
const SX_CS = {
  id: "sysacad",
  matches: [SX_SITIO + "/*"],
  css: ["styles/base.css", "styles/login.css", "styles/error-servidor.css", "styles/loader.css", "styles/interna.css", "styles/menu.css", "styles/carrera.css", "styles/tramites.css", "styles/inscripciones.css", "styles/aero.css"],
  js: ["loader.js", "content.js", "screens/marco.js", "screens/login.js", "screens/error-servidor.js", "screens/menu.js", "screens/carrera.js", "screens/tramites.js", "screens/inscripciones.js", "screens/barra.js"],
  runAt: "document_start",
  persistAcrossSessions: true,
};

// Las llamadas se encolan: si dos se pisan (instalación + arranque, o el interruptor tocado rápido),
// ambas ven "no registrado" y la segunda falla con "Duplicate script ID".
let cola = Promise.resolve();
const registrar = () => (cola = cola.then(async () => {
  const { sxActivo = true } = await chrome.storage.local.get("sxActivo");
  const ya = await chrome.scripting.getRegisteredContentScripts({ ids: [SX_CS.id] });
  if (ya.length) await chrome.scripting.unregisterContentScripts({ ids: [SX_CS.id] });
  if (sxActivo) await chrome.scripting.registerContentScripts([SX_CS]);
}).catch((e) => console.warn("[SYSACAD] registro de scripts:", e.message)));

// Recarga las pestañas abiertas del SYSACAD (al activar/desactivar)
const recargarPestanas = async () => {
  const tabs = await chrome.tabs.query({ url: SX_SITIO + "/*" });
  for (const t of tabs) chrome.tabs.reload(t.id);
};

// ---------- Actualizaciones ----------
const INTERVALO = 12 * 60;   // minutos entre chequeos de versión
const mayor = (a, b) => {
  const x = String(a).split(".").map(Number), y = String(b).split(".").map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
};
const actualizarBadge = async () => {
  const { sxRelease } = await chrome.storage.local.get("sxRelease");
  const hay = sxRelease && mayor(sxRelease.version, chrome.runtime.getManifest().version);
  await chrome.action.setBadgeText({ text: hay ? "1" : "" });
  if (hay) await chrome.action.setBadgeBackgroundColor({ color: "#1d3e6c" });
};
// La versión publicada se lee del manifest.json de main (raw.githubusercontent.com no tiene el
// límite de 60 consultas/hora de la API). Regla: la versión de main se sube recién al publicar el release.
const versionPublicada = async () => {
  const r = await fetch(`https://raw.githubusercontent.com/${SX_REPO}/main/manifest.json`, { cache: "no-store" });
  if (!r.ok) throw new Error("raw " + r.status);
  const { version } = await r.json();
  return version ? { version, url: `https://github.com/${SX_REPO}/releases/latest` } : null;
};
const chequear = async (forzar = false) => {
  if (SX_REPO.startsWith("USUARIO/")) return false;      // repo sin configurar
  const { sxReleaseFecha = 0 } = await chrome.storage.local.get("sxReleaseFecha");
  if (!forzar && Date.now() - sxReleaseFecha < INTERVALO * 60 * 1000) { await actualizarBadge(); return true; }
  let ok = false;
  try {
    await chrome.storage.local.set({ sxRelease: await versionPublicada(), sxReleaseFecha: Date.now() });
    ok = true;
  } catch (e) { console.warn("[SYSACAD] no se pudo consultar la versión:", e.message); }
  await actualizarBadge();
  return ok;
};

chrome.runtime.onInstalled.addListener(async ({ reason, previousVersion }) => {
  // Si quedó guardado un tema que todavía no está terminado (o que ya no existe, como el Azul), volver a Verde
  const { sxTema } = await chrome.storage.local.get("sxTema");
  if (sxTema && !SX_TEMAS.find((t) => t.id === sxTema)?.listo) await chrome.storage.local.set({ sxTema: "verde", sxTemaVars: null, sxOscuroVars: null });
  // Hasta la 0.6.0 el modo quedaba fijo en "claro" porque el oscuro estaba apagado: pasar a "sistema", el valor por defecto
  if (reason === "update" && previousVersion && mayor("0.6.0", previousVersion)) await chrome.storage.local.set({ sxModo: "sistema" });
  await registrar();
  chrome.alarms.create("sx-actualizacion", { periodInMinutes: INTERVALO });
  chequear();
});
chrome.runtime.onStartup.addListener(() => { registrar(); chequear(); });
chrome.alarms.onAlarm.addListener((a) => { if (a.name === "sx-actualizacion") chequear(true); });

// Botón "Buscar actualizaciones" del popup
chrome.runtime.onMessage.addListener((m, _remitente, responder) => {
  if (m?.tipo !== "chequear") return;
  chequear(true).then((ok) => responder({ ok }));
  return true;   // respuesta asíncrona
});

chrome.storage.onChanged.addListener(async (cambios, area) => {
  if (area !== "local") return;
  if ("sxActivo" in cambios) { await registrar(); recargarPestanas(); }
  if ("sxRelease" in cambios) actualizarBadge();
});
