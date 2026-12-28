(() => {
    'use strict';

    const section = document.getElementById('build-showcase');
    if (!section) return;

    const $ = selector => section.querySelector(selector);
    const layers = [...section.querySelectorAll('.photo-layer')];
    const images = layers.map(layer => layer.querySelector('img'));
    const steps = [...section.querySelectorAll('.step-btn')];
    const modes = [...section.querySelectorAll('[data-mode]')];
    const articles = [...section.querySelectorAll('.phase')];
    const stage = $('.stage-sticky');
    const stack = $('.photo-stack');
    const scan = $('.scan-line');
    const divider = $('.peel-divider');
    const knob = $('.peel-knob');
    const compare = $('.peel-controls');
    const left = $('.peel-left');
    const right = $('.peel-right');
    const splitLabels = $('.split-labels');
    const progressLine = $('.stepper-progress-fill');
    const pinToggle = $('.pin-toggle');
    const pinLayer = $('.hotspot-layer');
    const pop = $('.hotspot-popover');
    const counter = $('.phase-counter b');
    const card = $('.phase-card');
    const cardToggle = $('.card-toggle');
    const detailsToggle = $('.details-toggle');
    const cue = $('.scroll-cue');
    const menu = $('.showcase-menu');
    const menuToggle = $('.showcase-menu-toggle');
    const menuPanel = $('.showcase-menu-panel');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    const details = [
        [
            [.28, .48, 'Retaining System', 'Board-Formed Hillside Wall', 'Concrete retaining walls help stabilize a terraced hillside.'],
            [.48, .63, 'Structural Concrete', 'Slab & Reinforcement', 'Steel reinforcement and prepared plumbing are placed before the slab is poured.'],
            [.73, .64, 'Site Logistics', 'Excavation & Material Staging', 'Grading and organized material staging prepare the site for construction.']
        ],
        [
            [.50, .36, 'Roof Structure', 'Engineered Gable Rafters', 'Roof framing establishes the shape and structure of the home.'],
            [.49, .51, 'Second-Story Span', 'Covered Balcony', 'Structural framing creates the balcony and covered outdoor space.'],
            [.38, .57, 'Jobsite Access', 'Perimeter Scaffolding', 'Scaffolding provides access for work on the exterior.']
        ],
        [
            [.62, .35, 'Roofing System', 'Standing-Seam Metal Roof', 'Metal panels form a durable roof covering.'],
            [.56, .53, 'Building Envelope', 'Weather Barrier', 'A continuous weather barrier helps protect the walls from moisture.'],
            [.76, .43, 'Architectural Glass', 'Black-Framed Windows', 'Architectural glazing frames the hillside views.']
        ],
        [
            [.48, .45, 'Warm Accent', 'Cedar & Glass Railings', 'Wood accents and glass railings complement the home’s modern lines.'],
            [.56, .58, 'Facade Finish', 'Smooth Stucco', 'A smooth exterior finish catches the golden-hour light.'],
            [.81, .58, 'Custom Entry', 'Garage Door', 'A contemporary garage door completes the entry elevation.']
        ],
        [
            [.19, .68, 'Outdoor Living', 'Fire-Pit Courtyard', 'A courtyard extends the living space outdoors.'],
            [.58, .76, 'Landscape', 'Pavers & Planting', 'Pavers and drought-tolerant planting finish the grounds.'],
            [.50, .46, 'Architectural Lighting', 'Evening Illumination', 'Warm lighting highlights the home and its outdoor spaces.']
        ]
    ];

    let mode = 'scroll';
    let activePhase = -1;
    let pinsEnabled = true;
    let openPin = null;
    let peel = .5;
    let dragging = false;
    let hoverPhase = 2;
    let raf = 0;

    const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
    const scrollProgress = () => {
        const span = Math.max(1, section.offsetHeight - stage.offsetHeight);
        return clamp(-section.getBoundingClientRect().top / span, 0, 1);
    };

    function schedule() {
        if (!raf) raf = requestAnimationFrame(render);
    }

    function setDetails(open) {
        section.classList.toggle('details-open', open);
        detailsToggle.setAttribute('aria-expanded', String(open));
    }

    function closePopover(restoreFocus = false) {
        if (!openPin) return;
        const pin = openPin;
        pin.setAttribute('aria-expanded', 'false');
        pop.hidden = true;
        openPin = null;
        if (restoreFocus && pin.isConnected) pin.focus();
    }

    function setPhase(index) {
        if (index === activePhase) return;
        closePopover();
        activePhase = index;
        steps.forEach((step, i) => {
            step.classList.toggle('active', i === index);
            if (i === index) step.setAttribute('aria-current', 'step');
            else step.removeAttribute('aria-current');
        });
        articles.forEach((article, i) => article.classList.toggle('active', i === index));
        counter.textContent = String(index + 1).padStart(2, '0');
        rebuildPins();
    }

    function rebuildPins() {
        pinLayer.replaceChildren();
        if (!pinsEnabled || mode === 'split' || activePhase < 0) return;
        details[activePhase].forEach((detail, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'hotspot-pin';
            button.textContent = '+';
            button.setAttribute('aria-label', detail[3]);
            button.setAttribute('aria-expanded', 'false');
            const showDetails = () => {
                closePopover();
                openPin = button;
                button.setAttribute('aria-expanded', 'true');
                $('.popover-tag').textContent = detail[2];
                $('.popover-title').textContent = detail[3];
                $('.popover-body').textContent = detail[4];
                pop.hidden = false;
                positionPopover(button);
            };
            button.addEventListener('pointerenter', event => {
                if (event.pointerType === 'mouse' && openPin !== button) showDetails();
            });
            button.addEventListener('pointerleave', event => {
                if (event.pointerType === 'mouse' && openPin === button && !pop.contains(event.relatedTarget)) closePopover();
            });
            button.addEventListener('click', () => {
                if (openPin === button) return;
                showDetails();
                if (window.matchMedia('(hover: none)').matches) setDetails(true);
            });
            button.dataset.index = index;
            pinLayer.append(button);
        });
    }

    function positionPins() {
        const image = images[activePhase];
        if (!image || !image.naturalWidth) return;
        const width = stage.clientWidth;
        const height = stage.clientHeight;
        const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
        const w = image.naturalWidth * scale;
        const h = image.naturalHeight * scale;
        const x0 = (width - w) / 2;
        const y0 = (height - h) / 2;
        const topBar = $('.top-bar');
        const topLimit = topBar.getClientRects().length ? topBar.getBoundingClientRect().bottom - stage.getBoundingClientRect().top : 0;
        [...pinLayer.children].forEach(button => {
            const [x, y] = details[activePhase][Number(button.dataset.index)];
            const px = x0 + x * w;
            const py = y0 + y * h;
            const visible = px > 18 && px < width - 18 && py > topLimit + 18 && py < height - 18 && (mode !== 'peel' || px > peel * width);
            button.hidden = !visible;
            button.style.left = `${px}px`;
            button.style.top = `${py}px`;
            if (!visible && button === openPin) closePopover();
        });
        if (openPin) positionPopover(openPin);
    }

    function positionPopover(pin) {
        const bounds = stage.getBoundingClientRect();
        const rect = pin.getBoundingClientRect();
        const x = rect.left - bounds.left + rect.width / 2;
        const y = rect.top - bounds.top + rect.height / 2;
        const width = pop.offsetWidth;
        const height = pop.offsetHeight;
        const topBar = $('.top-bar');
        const topLimit = topBar.getClientRects().length ? topBar.getBoundingClientRect().bottom - bounds.top + 8 : 8;
        pop.style.left = `${clamp(x + 22 + width > bounds.width - 14 ? x - width - 22 : x + 22, 14, Math.max(14, bounds.width - width - 14))}px`;
        pop.style.top = `${clamp(y - height / 2, topLimit, Math.max(topLimit, bounds.height - height - 14))}px`;
    }

    function resetLayers() {
        layers.forEach(layer => {
            layer.style.visibility = 'hidden';
            layer.style.clipPath = '';
            layer.style.maskImage = '';
            layer.style.webkitMaskImage = '';
        });
        scan.style.visibility = 'hidden';
    }

    function show(index) {
        // Keep a loaded image visible while another phase is still loading.
        if (!images[index].complete || !images[index].naturalWidth) return false;
        layers[index].style.visibility = 'visible';
        return true;
    }

    function renderScroll(progress) {
        const scaled = progress * 4;
        const segment = Math.min(3, Math.floor(scaled));
        const first = 4 - segment;
        const next = first - 1;
        const local = scaled - segment;
        const t = clamp((local - .08) / .84, 0, 1);
        const eased = t * t * (3 - 2 * t);
        setPhase(4 - Math.min(4, Math.round(scaled)));
        const base = show(first);
        if (!base) show(4);
        if (t >= 1) {
            if (show(next)) layers[first].style.visibility = 'hidden';
        } else if (t > 0 && show(next)) {
            const edge = -8 + eased * 116;
            const mask = `linear-gradient(to right, #000 ${edge - 8}%, transparent ${edge + 8}%)`;
            layers[next].style.zIndex = '2';
            layers[next].style.maskImage = mask;
            layers[next].style.webkitMaskImage = mask;
            scan.style.left = `${edge}%`;
            scan.style.visibility = edge >= 0 && edge <= 100 ? 'visible' : 'hidden';
            scan.style.opacity = String(Math.sin(t * Math.PI));
        }
    }

    function renderPeel() {
        const first = Number(left.value);
        const second = Number(right.value);
        setPhase(second);
        if (!show(second)) show(0);
        if (show(first) && first !== second) {
            layers[first].style.zIndex = '2';
            layers[first].style.clipPath = `inset(0 ${100 - peel * 100}% 0 0)`;
        }
        divider.style.left = `${peel * 100}%`;
        knob.setAttribute('aria-valuenow', String(Math.round(peel * 100)));
    }

    function renderSplit() {
        setPhase(hoverPhase);
        show(0);
        layers.forEach((layer, i) => {
            if (show(i)) layer.style.clipPath = `inset(0 ${100 - (i + 1) * 20}% 0 ${i * 20}%)`;
        });
    }

    function render() {
        raf = 0;
        const progress = scrollProgress();
        if (header) header.classList.toggle('is-solid', section.getBoundingClientRect().bottom <= header.offsetHeight);
        layers.forEach(layer => { layer.style.zIndex = ''; });
        resetLayers();
        if (mode === 'peel') renderPeel();
        else if (mode === 'split') renderSplit();
        else renderScroll(progress);
        progressLine.style.transform = `scaleX(${progress})`;
        cue.style.opacity = mode === 'scroll' ? '1' : '0';
        positionPins();
    }

    function setMode(next) {
        if (mode === next) return;
        closePopover();
        mode = next;
        modes.forEach(button => {
            const active = button.dataset.mode === mode;
            button.classList.toggle('active', active);
            button.setAttribute('aria-pressed', String(active));
        });
        compare.hidden = divider.hidden = mode !== 'peel';
        splitLabels.hidden = mode !== 'split';
        activePhase = -1;
        schedule();
    }

    modes.forEach(button => button.addEventListener('click', () => setMode(button.dataset.mode)));
    pinToggle.addEventListener('click', () => {
        pinsEnabled = !pinsEnabled;
        pinToggle.classList.toggle('active', pinsEnabled);
        pinToggle.setAttribute('aria-pressed', String(pinsEnabled));
        closePopover();
        rebuildPins();
        schedule();
    });
    cardToggle.addEventListener('click', () => {
        const minimized = card.classList.toggle('minimized');
        cardToggle.textContent = minimized ? 'Info' : 'Hide';
        cardToggle.setAttribute('aria-expanded', String(!minimized));
    });
    detailsToggle.addEventListener('click', () => {
        setDetails(detailsToggle.getAttribute('aria-expanded') !== 'true');
    });
    steps.forEach((step, i) => step.addEventListener('click', () => {
        if (window.matchMedia('(hover: none)').matches) setDetails(true);
        if (mode === 'peel') {
            right.value = String(i);
            left.value = String(Math.max(0, i - 1));
            schedule();
            return;
        }
        if (mode === 'split') setMode('scroll');
        const span = Math.max(0, section.offsetHeight - stage.offsetHeight);
        const top = window.scrollY + section.getBoundingClientRect().top + span * (4 - i) / 4;
        window.scrollTo({ top, behavior: reduced.matches ? 'instant' : 'smooth' });
    }));
    [left, right].forEach(select => select.addEventListener('change', schedule));

    function pointerPeel(event) {
        const bounds = stage.getBoundingClientRect();
        peel = clamp((event.clientX - bounds.left) / bounds.width, .04, .96);
        schedule();
    }
    knob.addEventListener('pointerdown', event => {
        dragging = true;
        knob.setPointerCapture(event.pointerId);
        pointerPeel(event);
    });
    knob.addEventListener('pointermove', event => { if (dragging) pointerPeel(event); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => knob.addEventListener(type, () => { dragging = false; }));
    knob.addEventListener('keydown', event => {
        const next = { ArrowLeft: peel - .05, ArrowDown: peel - .05, ArrowRight: peel + .05, ArrowUp: peel + .05, Home: .04, End: .96 }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        peel = clamp(next, .04, .96);
        schedule();
    });
    stack.addEventListener('pointermove', event => {
        if (mode !== 'split' || event.pointerType !== 'mouse') return;
        const bounds = stage.getBoundingClientRect();
        hoverPhase = clamp(Math.floor((event.clientX - bounds.left) / bounds.width * 5), 0, 4);
        schedule();
    });
    stack.addEventListener('pointerdown', event => {
        if (mode !== 'split') return;
        const bounds = stage.getBoundingClientRect();
        hoverPhase = clamp(Math.floor((event.clientX - bounds.left) / bounds.width * 5), 0, 4);
        schedule();
    });
    function setMenu(open) {
        menuPanel.hidden = !open;
        menuToggle.setAttribute('aria-expanded', String(open));
        menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    }
    menuToggle.addEventListener('click', () => setMenu(menuPanel.hidden));
    menuPanel.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
    $('.popover-close').addEventListener('click', () => closePopover(true));
    document.addEventListener('keydown', event => {
        if (event.key !== 'Escape') return;
        closePopover(true);
        if (!menuPanel.hidden) {
            setMenu(false);
            menuToggle.focus();
        }
    });
    document.addEventListener('click', event => {
        if (openPin && !pop.contains(event.target) && event.target !== openPin) closePopover();
        if (!menuPanel.hidden && !menu.contains(event.target)) setMenu(false);
    });
    images.forEach(image => image.addEventListener('load', schedule));
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const header = document.querySelector('.header');
    if (header) {
        const updateHeader = () => {
            section.style.setProperty('--header-height', `${header.getBoundingClientRect().height}px`);
            schedule();
        };
        if ('ResizeObserver' in window) new ResizeObserver(updateHeader).observe(header);
        else window.addEventListener('resize', updateHeader);
        updateHeader();
    }
    section.classList.add('is-interactive');
    schedule();
})();