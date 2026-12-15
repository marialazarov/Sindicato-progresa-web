/* =========================================================
   BARRA DE DIRECCIONES LIMPIA
   Cada página se carga normal, pero en la barra solo se ve el
   dominio (sindicato-progresa.com), sin /calendario ni
   #quienes-somos. Se carga en el <head> de todas las páginas.
   ========================================================= */
(function () {
    if (!window.history || !history.replaceState) return;

    // Carpeta donde está la web: "/" en el dominio oficial,
    // "/Sindicato-progresa-web/" en la copia de GitHub Pages.
    const base = location.pathname.replace(/[^/]*$/, '');

    // Dirección real de esta página (antes de limpiarla), para que los
    // enlaces sigan llevando a donde deben aunque la barra muestre solo "/".
    const real = location.href;
    const pagina = u => u.pathname.replace(/(index)?(\.html)?$/, '');

    document.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const a = e.target.closest && e.target.closest('a[href]');
        if (!a || a.target === '_blank' || a.hasAttribute('download') || a.hasAttribute('data-bs-toggle')) return;
        const href = a.getAttribute('href');
        if (/^(mailto:|tel:|javascript:|https?:|\/\/)/i.test(href)) return;
        const destino = new URL(href, real);
        e.preventDefault();
        if (pagina(destino) === pagina(new URL(real))) {
            // Sección de esta misma página: bajar sin cambiar la dirección
            const id = decodeURIComponent(destino.hash.slice(1));
            const el = id && document.getElementById(id);
            if (el) el.scrollIntoView({ behavior: 'smooth' });
            else if (!destino.hash) window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            // Si el destino coincide con lo que muestra la barra ("/#contacto"
            // estando en otra página), el navegador solo buscaría la sección
            // aquí; con "?" se fuerza a cargar la portada de verdad.
            let ir = destino.href;
            if (destino.pathname + destino.search === location.pathname + location.search) {
                ir = destino.origin + destino.pathname + '?' + destino.search.slice(1) + destino.hash;
            }
            location.href = ir;
        }
    });

    function limpiar() {
        if (location.pathname + location.search + location.hash !== base) {
            history.replaceState(history.state, '', base);
        }
    }

    // Si se llega con una sección (#contacto…), primero se baja hasta ella
    // y luego se limpia la dirección.
    function irASeccionYLimpiar() {
        const id = decodeURIComponent(location.hash.slice(1));
        const destino = id && document.getElementById(id);
        if (destino) destino.scrollIntoView();
        limpiar();
    }

    if (location.hash) {
        window.addEventListener('load', irASeccionYLimpiar);
    } else {
        limpiar();
    }

    // Al pulsar un enlace a una sección de la misma página
    window.addEventListener('hashchange', limpiar);
})();
