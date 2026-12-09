// Service worker: activa/desactiva el rediseño, avisa de versiones nuevas (GitHub releases) y pone el badge.
importScripts("config.js");

// Los content scripts se registran desde acá (no en el manifest) para poder apagarlos desde el popup
const SX_CS = {
  id: "sysacad",
  matches: [SX_SITIO + "/*"],
  css: ["styles/base.css", "styles/login.css", "styles/error-servidor.css", "styles/loader.css", "styles/interna.css", "styles/menu.css", "styles/carrera.css", "styles/tramites.css", "styles/inscripciones.css"],
  js: ["loader.js", "content.js", "screens/marco.js", "screens/login.js", "screens/error-servidor.js", "screens/menu.js", "screens/carrera.js", "screens/tramites.js", "screens/inscripciones.js", "screens/barra.js"],
  runAt: "document_start",
  persistAcrossSessions: true,
};

const registrar = async () => {
  const { sxActivo = true } = await chrome.storage.local.get("sxActivo");
  const ya = await chrome.scripting.getRegisteredContentScripts({ ids: [SX_CS.id] });
  if (ya.length) await chrome.scripting.unregisterContentScripts({ ids: [SX_CS.id] });
  if (sxActivo) await chrome.scripting.registerContentScripts([SX_CS]);
};

// Recarga las pestañas abiertas del SYSACAD (al activar/desactivar)
const recargarPestanas = async () => {
  const tabs = await chrome.tabs.query({ url: SX_SITIO + "/*" });
  for (const t of tabs) chrome.tabs.reload(t.id);
};

// ---------- Actualizaciones ----------
const DIA = 24 * 60 * 60 * 1000;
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
const chequear = async (forzar = false) => {
  if (SX_REPO.startsWith("USUARIO/")) return false;      // repo sin configurar
  const { sxReleaseFecha = 0 } = await chrome.storage.local.get("sxReleaseFecha");
  if (!forzar && Date.now() - sxReleaseFecha < DIA) { await actualizarBadge(); return true; }
  let ok = false;
  try {
    const r = await fetch(`https://api.github.com/repos/${SX_REPO}/releases/latest`, { headers: { Accept: "application/vnd.github+json" }, cache: "no-store" });
    if (r.ok) {
      const j = await r.json();
      const version = String(j.tag_name || "").replace(/^v/i, "");
      await chrome.storage.local.set({ sxRelease: version ? { version, url: j.html_url } : null, sxReleaseFecha: Date.now() });
      ok = true;
    } else if (r.status === 404) {
      await chrome.storage.local.set({ sxRelease: null, sxReleaseFecha: Date.now() }); // todavía no hay releases
      ok = true;
    }
  } catch { /* sin red: se reintenta en la próxima alarma */ }
  await actualizarBadge();
  return ok;
};

chrome.runtime.onInstalled.addListener(async () => {
  await registrar();
  chrome.alarms.create("sx-actualizacion", { periodInMinutes: 24 * 60 });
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
