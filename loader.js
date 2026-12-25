// Pantalla de carga (spinner del símbolo UTN). Diseño: tablero "Carga: símbolo" del lienzo.
// Aparece mientras carga la página de login y el dashboard (menuAlumno.asp), pero solo si la
// espera pasa de ~280 ms desde que arrancó la navegación: si la página está lista antes, no se ve nada.
// Fases: .cargando (loop del contorno, sigue mientras la página carga) -> .rellenando (relleno de abajo
// hacia arriba, recién cuando la página terminó de cargar y de reordenarse) -> fundido.
// Al enviar el formulario de login no hace nada (queda como el original).
// En el tema Clásico, en vez del contorno va el logo 3D de la UTN (de costado, como en el menú): un fantasma
// tenue que se llena de abajo hacia arriba en loop, y al final se llena entero (mismas fases).
// En el Aero, el símbolo va dentro de una burbuja de vidrio, con burbujas subiendo (styles/aero.css).
const SXLoader = (() => {
  const RETARDO = 280;   // ms antes de mostrar algo
  const RELLENO = 900;   // ms del relleno
  const SALIDA = 400;    // ms del fundido final
  const LIMITE = 20000;  // ms: tope de seguridad con el velo puesto
  const MIN_FORZADO = 3600; // ms: con el interruptor, vuelta y media de loop (dibuja, desdibuja, dibuja): el relleno arranca con el contorno cerrado
  const PAGINAS = /^\/$|\/(loginalumno|menualumno)\.asp$/i; // login ("/" también lo sirve) y dashboard
  const D = "M0.0 2.0 L0.0 5.8 L1.0 6.2 L1.0 15.5 L2.0 16.2 L2.0 21.5 L3.0 22.2 L3.0 26.5 L4.0 27.2 L4.0 30.5 L5.0 31.2 L5.0 33.5 L6.0 34.2 L6.0 36.5 L7.0 37.2 L7.0 39.5 L8.0 40.2 L8.0 42.5 L9.0 43.2 L9.0 44.5 L10.0 45.2 L10.0 46.5 L11.0 47.2 L11.0 49.5 L12.0 50.2 L12.0 51.5 L14.0 53.2 L14.0 54.5 L15.0 55.2 L15.0 56.5 L16.0 57.2 L16.0 58.5 L18.0 60.2 L18.0 61.5 L19.0 62.2 L19.0 63.5 L22.0 66.2 L22.0 67.5 L25.0 70.2 L25.0 71.5 L31.0 77.2 L31.0 78.5 L36.2 83.8 L37.5 83.8 L43.2 89.8 L44.5 89.8 L47.2 92.8 L48.5 92.8 L50.2 94.8 L51.5 94.8 L53.2 96.8 L54.5 96.8 L55.2 97.8 L56.5 97.8 L58.2 99.8 L59.5 99.8 L60.2 100.8 L61.5 100.8 L62.2 101.8 L63.5 101.8 L64.2 102.8 L65.5 102.8 L66.2 103.8 L68.5 103.8 L69.2 104.8 L70.5 104.8 L71.2 105.8 L72.5 105.8 L73.2 106.8 L75.5 106.8 L76.2 107.8 L78.5 107.8 L79.2 108.8 L82.5 108.8 L83.5 109.8 L86.5 109.8 L87.0 110.2 L86.5 111.0 L1.2 111.0 L0.5 112.0 L0.0 112.0 L0.0 155.8 L0.5 155.8 L1.2 156.8 L2.2 155.8 L80.5 155.8 L81.2 156.8 L82.2 155.8 L86.5 155.8 L87.0 156.2 L86.5 157.0 L85.5 157.0 L84.5 158.0 L81.5 158.0 L80.5 159.0 L78.2 159.0 L77.5 160.0 L75.2 160.0 L74.5 161.0 L72.2 161.0 L71.5 162.0 L70.2 162.0 L69.5 163.0 L68.2 163.0 L67.5 164.0 L65.2 164.0 L64.5 165.0 L63.2 165.0 L62.5 166.0 L61.2 166.0 L59.5 168.0 L58.2 168.0 L57.5 169.0 L56.2 169.0 L55.5 170.0 L54.2 170.0 L52.5 172.0 L51.2 172.0 L49.5 174.0 L48.2 174.0 L45.5 177.0 L44.2 177.0 L40.5 181.0 L39.2 181.0 L28.0 192.2 L28.0 193.5 L23.0 198.2 L23.0 199.5 L21.0 201.2 L21.0 202.5 L19.0 204.2 L19.0 205.5 L17.0 207.2 L17.0 208.5 L15.0 210.2 L15.0 211.5 L14.0 212.2 L14.0 213.5 L13.0 214.2 L13.0 215.5 L12.0 216.2 L12.0 217.5 L11.0 218.2 L11.0 219.5 L10.0 220.2 L10.0 222.5 L9.0 223.2 L9.0 224.5 L8.0 225.2 L8.0 227.5 L7.0 228.2 L7.0 229.5 L6.0 230.2 L6.0 232.5 L5.0 233.2 L5.0 236.5 L4.0 237.2 L4.0 240.5 L3.0 241.2 L3.0 245.5 L2.0 246.2 L2.0 251.5 L1.0 252.2 L1.0 261.5 L0.0 262.0 L0.0 265.8 L0.5 265.8 L1.2 266.8 L45.5 266.8 L45.8 258.2 L46.8 257.5 L46.8 251.2 L47.8 250.5 L47.8 247.2 L48.8 246.5 L48.8 245.2 L49.8 244.5 L49.8 242.2 L50.8 241.5 L50.8 239.2 L51.8 238.5 L51.8 237.2 L52.8 236.5 L52.8 235.2 L53.8 234.5 L53.8 233.2 L55.8 231.5 L55.8 230.2 L57.8 228.5 L57.8 227.2 L60.8 224.5 L60.8 223.2 L70.2 213.8 L71.5 213.8 L74.2 210.8 L75.5 210.8 L77.2 208.8 L78.5 208.8 L79.2 207.8 L80.5 207.8 L81.2 206.8 L82.5 206.8 L83.2 205.8 L84.5 205.8 L85.2 204.8 L86.5 204.8 L87.2 203.8 L88.5 203.8 L89.5 202.8 L91.0 204.2 L91.0 266.5 L135.5 266.8 L135.8 203.2 L136.5 202.8 L137.2 203.8 L139.5 203.8 L140.2 204.8 L141.5 204.8 L142.2 205.8 L143.5 205.8 L144.2 206.8 L145.5 206.8 L147.2 208.8 L148.5 208.8 L149.2 209.8 L150.5 209.8 L153.2 212.8 L154.5 212.8 L167.0 225.2 L167.0 226.5 L169.0 228.2 L169.0 229.5 L171.0 231.2 L171.0 232.5 L172.0 233.2 L172.0 234.5 L174.0 236.2 L174.0 237.5 L175.0 238.2 L175.0 240.5 L176.0 241.2 L176.0 243.5 L177.0 244.2 L177.0 245.5 L178.0 246.2 L178.0 249.5 L179.0 250.2 L179.0 254.5 L180.0 255.2 L180.0 263.5 L181.0 264.2 L181.2 266.8 L224.5 266.8 L225.8 265.5 L225.8 256.2 L224.8 255.5 L224.8 249.2 L223.8 248.5 L223.8 244.2 L222.8 243.5 L222.8 240.2 L221.8 239.5 L221.8 235.2 L220.8 234.5 L220.8 232.2 L219.8 231.5 L219.8 229.2 L218.8 228.5 L218.8 226.2 L217.8 225.5 L217.8 224.2 L216.8 223.5 L216.8 222.2 L215.8 221.5 L215.8 219.2 L214.8 218.5 L214.8 217.2 L213.8 216.5 L213.8 215.2 L212.8 214.5 L212.8 213.2 L210.8 211.5 L210.8 210.2 L209.8 209.5 L209.8 208.2 L208.8 207.5 L208.8 206.2 L206.8 204.5 L206.8 203.2 L203.8 200.5 L203.8 199.2 L200.8 196.5 L200.8 195.2 L193.8 188.5 L193.5 187.0 L192.2 187.0 L184.5 179.0 L183.2 179.0 L179.5 175.0 L178.2 175.0 L176.5 173.0 L175.2 173.0 L173.5 171.0 L172.2 171.0 L171.5 170.0 L170.2 170.0 L168.5 168.0 L167.2 168.0 L166.5 167.0 L165.2 167.0 L164.5 166.0 L163.2 166.0 L162.5 165.0 L161.2 165.0 L160.5 164.0 L159.2 164.0 L158.5 163.0 L156.2 163.0 L155.5 162.0 L154.2 162.0 L153.5 161.0 L151.2 161.0 L150.5 160.0 L148.2 160.0 L147.5 159.0 L145.2 159.0 L144.2 158.0 L141.2 158.0 L139.8 156.2 L140.2 155.8 L143.5 155.8 L144.5 156.8 L145.2 155.8 L225.5 155.8 L225.8 112.2 L224.5 111.0 L140.2 111.0 L139.8 110.2 L140.2 109.8 L143.2 109.8 L144.2 108.8 L146.5 108.8 L147.2 107.8 L149.5 107.8 L150.2 106.8 L152.5 106.8 L153.2 105.8 L154.5 105.8 L155.2 104.8 L157.5 104.8 L158.2 103.8 L159.5 103.8 L160.2 102.8 L161.5 102.8 L162.2 101.8 L163.5 101.8 L164.2 100.8 L165.5 100.8 L166.2 99.8 L167.5 99.8 L168.2 98.8 L169.5 98.8 L171.2 96.8 L172.5 96.8 L173.2 95.8 L174.5 95.8 L176.2 93.8 L177.5 93.8 L180.2 90.8 L181.5 90.8 L185.2 86.8 L186.5 86.8 L198.8 74.5 L198.8 73.2 L202.8 69.5 L202.8 68.2 L205.8 65.5 L205.8 64.2 L207.8 62.5 L207.8 61.2 L209.8 59.5 L209.8 58.2 L210.8 57.5 L210.8 56.2 L211.8 55.5 L211.8 54.2 L212.8 53.5 L212.8 52.2 L213.8 51.5 L213.8 50.2 L214.8 49.5 L214.8 48.2 L215.8 47.5 L215.8 46.2 L216.8 45.5 L216.8 44.2 L217.8 43.5 L217.8 41.2 L218.8 40.5 L218.8 38.2 L219.8 37.5 L219.8 35.2 L220.8 34.5 L220.8 32.2 L221.8 31.5 L221.8 28.2 L222.8 27.5 L222.8 24.2 L223.8 23.5 L223.8 19.2 L224.8 18.5 L224.8 12.2 L225.8 11.5 L225.8 1.2 L181.2 1.0 L181.0 2.5 L180.0 3.2 L180.0 11.5 L179.0 12.2 L179.0 17.5 L178.0 18.2 L178.0 21.5 L177.0 22.2 L177.0 23.5 L176.0 24.2 L176.0 26.5 L175.0 27.2 L175.0 28.5 L174.0 29.2 L174.0 30.5 L173.0 31.2 L173.0 32.5 L172.0 33.2 L172.0 34.5 L170.0 36.2 L170.0 37.5 L169.0 38.2 L169.0 39.5 L166.0 42.2 L166.0 43.5 L156.5 53.0 L155.2 53.0 L151.5 57.0 L150.2 57.0 L149.5 58.0 L148.2 58.0 L146.5 60.0 L145.2 60.0 L144.5 61.0 L143.2 61.0 L142.5 62.0 L141.2 62.0 L140.5 63.0 L138.2 63.0 L137.5 64.0 L136.2 64.0 L135.8 63.5 L135.5 1.0 L91.0 1.2 L91.0 63.5 L90.5 64.0 L88.2 64.0 L87.5 63.0 L86.2 63.0 L85.5 62.0 L83.2 62.0 L82.5 61.0 L81.2 61.0 L79.5 59.0 L78.2 59.0 L76.5 57.0 L75.2 57.0 L74.5 56.0 L73.2 56.0 L68.5 51.0 L67.2 51.0 L61.8 45.5 L61.8 44.2 L58.8 41.5 L58.8 40.2 L55.8 37.5 L55.8 36.2 L54.8 35.5 L54.8 34.2 L53.8 33.5 L53.8 32.2 L52.8 31.5 L52.8 30.2 L51.8 29.5 L51.8 28.2 L50.8 27.5 L50.8 26.2 L49.8 25.5 L49.8 23.2 L48.8 22.5 L48.8 20.2 L47.8 19.5 L47.8 16.2 L46.8 15.5 L46.8 10.2 L45.8 9.5 L45.5 1.0 L1.2 1.0 L0.5 2.0Z";     // path del símbolo, copiado tal cual del lienzo

  // Aero: burbujas que suben por la pantalla [left %, tamaño px, duración s, demora s]
  const BURBUJAS = [[8, 22, 9, 0], [17, 12, 7, 2.5], [26, 34, 11, 1], [38, 16, 8, 4], [61, 26, 10, 0.6], [70, 14, 7.5, 3.2], [81, 40, 12, 1.8], [90, 18, 9, 5], [48, 10, 6.5, 2], [55, 20, 9.5, 6]];

  const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Interruptor de prueba: en la consola de la página, localStorage.sxCarga = "siempre" y F5
  // (localStorage.removeItem("sxCarga") lo apaga). Muestra el spinner en cada carga, sin depender de la red.
  const forzado = (() => { try { return localStorage.getItem("sxCarga") === "siempre"; } catch { return false; } })();

  let revelar = () => {};
  let el = null, timer = null, mostradoEn = 0;
  let pendiente = false, yaReordenado = false, rellenando = false, rellenado = false, terminado = false, agotado = false;

  const quitar = () => { el?.remove(); el = null; };

  function crear() {
    const nodo = document.createElement("div");
    nodo.id = "sx-carga";
    nodo.className = "cargando sx-entrando";
    nodo.setAttribute("role", "status");
    nodo.setAttribute("aria-label", "Cargando");
    const burbujas = BURBUJAS.map(([x, t, dur, dem]) =>
      `<span class="sx-burbujita" style="left:${x}%;width:${t}px;height:${t}px;animation-duration:${dur}s;animation-delay:${dem}s"></span>`).join("");
    nodo.innerHTML = `
      <div class="sx-burbujas" aria-hidden="true">${burbujas}<span class="sx-burbuja"></span></div>
      <svg class="sx-sim" viewBox="-4 -4 235 276" width="140" height="165" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="sx-aero-agua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fe2ff"/><stop offset=".5" stop-color="#1fa3e3"/><stop offset="1" stop-color="#0a66ad"/></linearGradient>
          <linearGradient id="sx-aero-brillo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient>
        </defs>
        <path class="rell" d="${D}"/>
        <path class="rell brillo" d="${D}"/>
        <path class="trazo" d="${D}" pathLength="1"/>
      </svg>
      <div class="sx-sim3d" aria-hidden="true">
        <img class="sx-sim3d-base" src="${chrome.runtime.getURL("img/utn-3d.png")}" alt="">
        <img class="sx-sim3d-rell" src="${chrome.runtime.getURL("img/utn-3d.png")}" alt="">
      </div>
      <div class="sx-carga-txt" aria-hidden="true">SYSACAD</div>`;
    document.documentElement.appendChild(nodo); // fuera del body: el reordenado del DOM no lo toca
    return nodo;
  }

  function mostrar() {
    if (el || terminado) return;
    el = crear();
    mostradoEn = performance.now();
  }

  function iniciarRelleno() {
    rellenando = true;
    const trazo = el.querySelector(".trazo");
    if (!reducido) {
      const actual = getComputedStyle(trazo).strokeDashoffset; // dónde estaba el loop
      trazo.style.strokeDashoffset = actual;                    // lo congelamos ahí
      el.classList.remove("cargando");
      void trazo.getBoundingClientRect();
      trazo.style.transition = "stroke-dashoffset .3s ease-out"; // y lo cerramos suave
      trazo.style.strokeDashoffset = "0px";
    } else {
      el.classList.remove("cargando");
    }
    el.classList.add("rellenando");
    setTimeout(() => { rellenado = true; avanzar(); }, reducido ? 0 : RELLENO);
  }

  function salir() {
    if (terminado) return;
    terminado = true;
    revelar();
    if (!el) return;
    if (reducido) { quitar(); return; }
    el.classList.add("sx-saliendo");
    const nodo = el;
    setTimeout(() => nodo.remove(), SALIDA + 60);
  }

  // 0-70%: loop mientras la página carga | 70-100%: relleno cuando ya cargó todo y se reordenó | 100%: fundido
  function avanzar() {
    if (terminado || !el) return;
    const cargada = yaReordenado && (document.readyState === "complete" || agotado);
    if (cargada && !rellenando) {
      const falta = forzado ? MIN_FORZADO - (performance.now() - mostradoEn) : 0;
      if (falta > 0) { setTimeout(avanzar, falta); return; } // interruptor: deja ver el loop completo
      iniciarRelleno();
    }
    if (rellenado) salir();
  }

  // content.js lo llama al arrancar (document_start)
  function iniciar(rev) {
    revelar = rev;
    addEventListener("load", avanzar);
    // Volver atrás (caché de páginas): no dejar el velo puesto
    addEventListener("pageshow", (e) => { if (e.persisted) { quitar(); revelar(); } });
    if (!PAGINAS.test(location.pathname)) return;
    pendiente = true;
    // performance.now() cuenta desde que arrancó la navegación: si el servidor ya tardó, sale enseguida
    const espera = forzado ? 0 : Math.max(0, RETARDO - performance.now());
    if (espera === 0) mostrar(); // sin timer: así no compite con el final de la carga
    else timer = setTimeout(mostrar, espera);
    setTimeout(() => { agotado = yaReordenado = true; avanzar(); }, LIMITE); // tope: cierra igual, con relleno y fundido
  }

  // content.js lo llama cuando terminó de reordenar el DOM, con el nombre de la pantalla detectada
  function reordenado(pantalla = "") {
    yaReordenado = true;
    revelar(); // la página original solo estuvo oculta mientras se reordenaba
    if (!pendiente) return;
    // Lista antes del retardo, o es una pantalla de error (menuAlumno.asp también sirve errores,
    // pero eso recién se sabe al llegar el contenido): sin spinner, se quita en el acto
    if (!el || /^error/.test(pantalla)) { clearTimeout(timer); terminado = true; quitar(); return; }
    avanzar();
  }

  return { iniciar, reordenado };
})();
