(() => {
    'use strict';

    const WHATSAPP_NUMBER = '59170000000';

    const header = document.querySelector('.site-header');
    const menuBtn = document.querySelector('.menu-btn');
    const nav = document.getElementById('primary-nav');

    if (!header || !menuBtn || !nav) return;

    const navLinks = nav.querySelectorAll('a');
    const navSectionLinks = nav.querySelectorAll('.nav-link');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const defaultTitle = document.title;
    const homeSections = Array.from(document.querySelectorAll('#app-main > section:not(.subpage)'));
    const subpages = Array.from(document.querySelectorAll('.subpage'));
    const subpageMap = new Map(subpages.map((page) => [page.dataset.view, page]));
    const homeAnchors = [
        ...homeSections.map((section) => section.id).filter(Boolean),
        ...Array.from(document.querySelectorAll('footer[id]')).map((footer) => footer.id)
    ];
    const viewNavTargets = {
        mudanzas: '#servicios',
        'carga-pesada': '#servicios',
        'envios-express': '#servicios',
        'rutas-nacionales': '#servicios'
    };

    const scrollBehavior = (instant) => (instant || prefersReducedMotion ? 'auto' : 'smooth');

    /* Menú móvil
       ====================================================================== */
    const setMenu = (open) => {
        header.classList.toggle('menu-open', open);
        menuBtn.setAttribute('aria-expanded', String(open));
        menuBtn.setAttribute(
            'aria-label',
            open ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'
        );
    };

    menuBtn.addEventListener('click', () => {
        setMenu(!header.classList.contains('menu-open'));
    });

    navLinks.forEach((link) => {
        link.addEventListener('click', () => setMenu(false));
    });

    document.addEventListener('click', (event) => {
        if (header.classList.contains('menu-open') && !header.contains(event.target)) {
            setMenu(false);
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') setMenu(false);
    });

    const desktopQuery = window.matchMedia('(min-width: 900px)');
    desktopQuery.addEventListener('change', (event) => {
        if (event.matches) setMenu(false);
    });

    /* Header al hacer scroll
       ====================================================================== */
    const onScroll = () => {
        header.classList.toggle('scrolled', window.scrollY > 8);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* Navegación activa
       ====================================================================== */
    const setActiveNav = (href) => {
        navSectionLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === href);
        });
    };

    const scrollToHomeSection = (id, instant = false) => {
        const target = document.getElementById(id);
        if (!target) return;

        window.requestAnimationFrame(() => {
            target.scrollIntoView({
                behavior: scrollBehavior(instant),
                block: 'start'
            });
        });
    };

    /* Router por hash
       ====================================================================== */
    const showHome = (sectionId = null, instant = false) => {
        subpages.forEach((page) => {
            page.hidden = true;
        });
        homeSections.forEach((section) => {
            section.hidden = false;
        });

        document.title = defaultTitle;
        setActiveNav(sectionId ? `#${sectionId}` : '#inicio');

        if (sectionId && sectionId !== 'inicio') {
            scrollToHomeSection(sectionId, instant);
        } else {
            window.scrollTo({ top: 0, behavior: scrollBehavior(instant) });
        }
    };

    const showSubpage = (slug) => {
        const page = subpageMap.get(slug);
        if (!page) return;

        homeSections.forEach((section) => {
            section.hidden = true;
        });
        subpages.forEach((subpage) => {
            subpage.hidden = subpage !== page;
        });

        document.title = `${page.dataset.title} | Transportes Express Oruro`;
        setActiveNav(viewNavTargets[slug] || '');
        window.scrollTo({ top: 0, behavior: 'auto' });
    };

    const applyRoute = (instant = false) => {
        const route = window.location.hash.replace(/^#\/?/, '');

        if (route && subpageMap.has(route)) {
            showSubpage(route);
        } else if (route && homeAnchors.includes(route)) {
            showHome(route, instant);
        } else {
            showHome(null, instant);
        }

        setMenu(false);
    };

    document.querySelectorAll('a[href^="#/"]').forEach((link) => {
        link.addEventListener('click', () => {
            if (link.getAttribute('href') === window.location.hash) applyRoute();
        });
    });

    /* Sección visible en el menú
       ====================================================================== */
    if ('IntersectionObserver' in window) {
        const observedSections = document.querySelectorAll(
            '#app-main > section:not(.subpage)[id], footer[id]'
        );

        const observer = new IntersectionObserver(
            (entries) => {
                if (subpages.some((page) => !page.hidden)) return;

                entries.forEach((entry) => {
                    if (entry.isIntersecting) setActiveNav(`#${entry.target.id}`);
                });
            },
            { rootMargin: '-45% 0px -50% 0px' }
        );

        observedSections.forEach((section) => observer.observe(section));
    }

    /* Formularios → WhatsApp
       ====================================================================== */
    const openWhatsApp = (message) => {
        const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
        window.open(url, '_blank', 'noopener,noreferrer');
    };

    const trackingForm = document.getElementById('tracking-form');

    if (trackingForm) {
        trackingForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const code = String(new FormData(trackingForm).get('codigo') || '').trim();
            openWhatsApp(`Hola, quiero rastrear mi envío. Código de guía: ${code}`);
        });
    }

    const quoteForm = document.getElementById('quote-form');

    if (quoteForm) {
        const quoteDate = document.getElementById('quote-date');

        if (quoteDate) {
            const now = new Date();
            const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
            quoteDate.min = localDate.toISOString().slice(0, 10);
        }

        quoteForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const data = new FormData(quoteForm);
            const message = [
                'Hola, quiero cotizar un servicio con Transportes Express Oruro.',
                `Nombre: ${data.get('nombre')}`,
                `Teléfono: ${data.get('telefono')}`,
                `Servicio: ${data.get('servicio')}`,
                `Origen: ${data.get('origen')}`,
                `Destino: ${data.get('destino')}`,
                `Fecha aproximada: ${data.get('fecha') || 'Por definir'}`,
                `Detalle: ${data.get('detalle') || 'Sin detalle adicional'}`
            ].join('\n');

            openWhatsApp(message);
        });
    }

    window.addEventListener('hashchange', () => applyRoute());
    applyRoute(true);
})();
