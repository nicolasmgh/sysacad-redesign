// Temas y paleta (compartido por el popup y el service worker).
// La escala sale de OKLCH: mismo tono que el acento, se mantiene la saturación y solo cambia la luminosidad.
// palette() y darkPal() son las del lienzo, copiadas tal cual.

// Personal: el usuario elige uno de estos 12 colores (grilla de 2 × 6 del lienzo). Sin Verde: ya es un tema.
const SX_COLORES = [
    { nombre: "Aero", color: "#3fa7c9" },
    { nombre: "Azul", color: "#3a6ea5" },
    { nombre: "Índigo", color: "#5b5fc7" },
    { nombre: "Violeta", color: "#8a56c2" },
    { nombre: "Fucsia", color: "#c04f9e" },
    { nombre: "Rosa", color: "#d9607e" },
    { nombre: "Rojo", color: "#d0544b" },
    { nombre: "Naranja", color: "#e07b39" },
    { nombre: "Ámbar", color: "#d9a521" },
    { nombre: "Oliva", color: "#8a9a3b" },
    { nombre: "Marrón", color: "#9c6b4e" },
    { nombre: "Grafito", color: "#6b7a86" },
];
const SX_PERS_DEFECTO = "#8a56c2";

const SX_TEMAS = [
    { id: "verde", nombre: "Verde", color: "#48b795", listo: true },
    { id: "aero", nombre: "Aero", color: "#3fa7c9", listo: false },
    { id: "personalizado", nombre: "Personal", color: null, listo: true }, // color: el elegido (sxPers)
    { id: "clasico", nombre: "Clásico", color: "#2747c9", listo: false },
];
// Alto contraste: interruptor aparte, todavía sin pasar a las páginas
const SX_CONTRASTE_LISTO = false;

// Color de acento de un tema (Personal usa el color guardado)
const sxColorTema = (id, pers = SX_PERS_DEFECTO) => {
    const t = SX_TEMAS.find((x) => x.id === id) || SX_TEMAS[0];
    return t.id === "personalizado" ? pers : t.color;
};

const sxPalette = function (hex) {
    const toLin = (c) => {
        c /= 255;
        return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };
    const toS = (c) => {
        c = c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
        return Math.round(Math.min(1, Math.max(0, c)) * 255);
    };
    const rgb = [1, 3, 5].map((i) => toLin(parseInt(hex.slice(i, i + 2), 16)));
    const l_ = Math.cbrt(
        0.4122214708 * rgb[0] + 0.5363325363 * rgb[1] + 0.0514459929 * rgb[2],
    );
    const m_ = Math.cbrt(
        0.2119034982 * rgb[0] + 0.6806995451 * rgb[1] + 0.1073969566 * rgb[2],
    );
    const s_ = Math.cbrt(
        0.0883024619 * rgb[0] + 0.2817188376 * rgb[1] + 0.6299787005 * rgb[2],
    );
    const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_,
        A = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_,
        B = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
    const C0 = Math.hypot(A, B),
        H = Math.atan2(B, A);
    const back = (L, C) => {
        for (let c = C; c >= 0; c -= 0.002) {
            const a = c * Math.cos(H),
                b = c * Math.sin(H);
            const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3,
                m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3,
                s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
            const r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
                g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
                bb = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
            if ([r, g, bb].every((v) => v >= -0.0005 && v <= 1.0005))
                return (
                    "#" +
                    [r, g, bb]
                        .map((v) => toS(v).toString(16).padStart(2, "0"))
                        .join("")
                );
        }
        return "#000000";
    };
    const st = (l, cf) => back(l, C0 * cf);
    return {
        ad: st(0.53, 0.78),
        d2: st(0.46, 0.72),
        d3: st(0.39, 0.6),
        d4: st(0.34, 0.5),
        d5: st(0.56, 0.85),
        tint: st(0.3, 0.5),
        fo: st(0.8, 0.75),
        l2: st(0.9, 0.42),
        l3: st(0.92, 0.38),
        l1: st(0.935, 0.32),
        bd: st(0.91, 0.2),
        bd2: st(0.95, 0.16),
        sub: st(0.95, 0.25),
        l4: st(0.975, 0.14),
        bg: st(0.975, 0.1),
    };
};

// Escala oscura del lienzo (darkPal, copiada tal cual)
const sxDarkPalette = function (hex) {
    const toLin = (c) => {
        c /= 255;
        return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };
    const toS = (c) => {
        c = c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
        return Math.round(Math.min(1, Math.max(0, c)) * 255);
    };
    const rgb = [1, 3, 5].map((i) => toLin(parseInt(hex.slice(i, i + 2), 16)));
    const l_ = Math.cbrt(
        0.4122214708 * rgb[0] + 0.5363325363 * rgb[1] + 0.0514459929 * rgb[2],
    );
    const m_ = Math.cbrt(
        0.2119034982 * rgb[0] + 0.6806995451 * rgb[1] + 0.1073969566 * rgb[2],
    );
    const s_ = Math.cbrt(
        0.0883024619 * rgb[0] + 0.2817188376 * rgb[1] + 0.6299787005 * rgb[2],
    );
    const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_,
        A = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_,
        B = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
    const C0 = Math.hypot(A, B),
        H = Math.atan2(B, A);
    const back = (L, C) => {
        for (let c = C; c >= 0; c -= 0.002) {
            const a = c * Math.cos(H),
                b = c * Math.sin(H);
            const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3,
                m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3,
                s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
            const r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
                g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
                bb = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
            if ([r, g, bb].every((v) => v >= -0.0005 && v <= 1.0005))
                return (
                    "#" +
                    [r, g, bb]
                        .map((v) => toS(v).toString(16).padStart(2, "0"))
                        .join("")
                );
        }
        return "#000000";
    };
    const st = (l, cf) => back(l, C0 * cf);
    return {
        ad: st(0.8, 0.75),
        d2: st(0.86, 0.6),
        d3: st(0.88, 0.45),
        d4: st(0.86, 0.5),
        d5: st(0.7, 0.8),
        tint: st(0.27, 0.45),
        fo: st(0.62, 0.85),
        l1: st(0.3, 0.28),
        l2: st(0.35, 0.3),
        l3: st(0.36, 0.36),
        l4: st(0.26, 0.16),
        bg: st(0.19, 0.12),
        sf: st(0.235, 0.14),
        bd: st(0.33, 0.16),
        bd2: st(0.29, 0.14),
        hv: st(0.28, 0.18),
        sub: st(0.9, 0.25),
        tx: st(0.94, 0.05),
        tx2: st(0.78, 0.1),
        tx3: st(0.7, 0.12),
        onad: st(0.22, 0.4),
    };
};

// Variables CSS de la extensión a partir de un color de acento
const sxVarsTema = (color) => {
    const P = sxPalette(color);
    return {
        "--accent": color,
        "--accent-deep": P.ad,
        "--tint": P.tint,
        "--d2": P.d2,
        "--d3": P.d3,
        "--d4": P.d4,
        "--focus": P.d5,
        "--fo": P.fo,
        "--field": P.l1,
        "--l2": P.l2,
        "--l3": P.l3,
        "--l4": P.l4,
        "--hover": P.l4,
        "--bg": P.bg,
        "--line": P.bd,
        "--line-2": P.bd2,
        "--sub": P.sub,
    };
};

// Variables del modo oscuro (se aplican encima de las del tema). base.css tiene las mismas para el Verde.
const sxVarsOscuro = (color) => {
    const D = sxDarkPalette(color);
    return {
        "--accent-deep": D.ad,
        "--accent-text": D.ad,
        "--on-accent": D.onad,
        "--tint": D.tint,
        "--d2": D.d2,
        "--d3": D.d3,
        "--d4": D.d4,
        "--focus": D.d5,
        "--fo": D.fo,
        "--field": D.l1,
        "--l2": D.l2,
        "--l3": D.l3,
        "--l4": D.l4,
        "--hover": D.hv,
        "--bg": D.bg,
        "--panel": D.sf,
        "--line": D.bd,
        "--line-2": D.bd2,
        "--sub": D.sub,
        "--text": D.tx,
        "--text-2": D.tx2,
        "--muted": D.tx3,
    };
};

// El tema Clásico es solo claro
const sxModoEfectivo = (tema, modo, sistemaOscuro) =>
    tema === "clasico"
        ? "claro"
        : modo === "sistema"
          ? sistemaOscuro
              ? "oscuro"
              : "claro"
          : modo;
