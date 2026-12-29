/* الناف بار: الظل مع النزول، والصفحة الحالية، ونص الدايرة اللي بتلف على الموبايل */
(() => {
    const bar = document.querySelector('.nb');
    if (!bar) return;
    const root = document.documentElement;
    const links = Array.from(bar.querySelectorAll('#nav a'));
    const portal = bar.querySelector('.nb-portal');

    /* ---------- نص الدايرة: بتتبني من نفس روابط الناف بار ---------- */
    const ICONS = {
        home: 'M3 11l9-8 9 8M5 9.500V21h14V9.500M10 21v-6h4v6',
        about: 'M12 22V11M12 15c-5 0-7-3-7-7 5 0 7 3 7 7zM12 12c0-5 2-8 7-8 0 5-2 8-7 8zM7 22h10',
        programs: 'M4 13h7v7H4zM13 13h7v7h-7zM8.500 4h7v7h-7z',
        videos: 'M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zM12 6v14',
        activities: 'M12 3a9 9 0 100 18c2 0 2-1.500 1.500-2.500-.8-1.700.3-3 2-3H18a3 3 0 003-3c0-5-4-9.500-9-9.500zM7.500 11v.01M11 7.500v.01M15.500 8.500v.01',
        contact: 'M3 6h18v13H3zM3 7l9 7 9-7',
        portal: 'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21c0-4.500 3.500-7 8-7s8 2.500 8 7'
    };
    const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
    const STEP = 30; // درجة بين كل رابط والتاني
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const avatar = document.querySelector('roots-avatar');
    const isHome = Boolean(document.getElementById('home'));

    const dial = document.createElement('nav');
    dial.className = 'dial';
    dial.setAttribute('aria-label', 'القائمة | Menu');
    dial.innerHTML = '<div class="dial-disc"></div><div class="dial-spot"></div>'
        + '<button class="dial-hub" type="button" aria-expanded="false"></button>';
    const [disc, spot, hub] = dial.children;

    const sources = portal ? [...links, portal] : links;
    const N = sources.length;
    const items = sources.map((src) => {
        const href = src.getAttribute('href');
        const key = src === portal ? 'portal' : Object.keys(ICONS).find((k) => href.endsWith('#' + k) || href === k + '.html');
        const a = document.createElement('a');
        a.className = 'dial-item';
        a.href = href;
        a.draggable = false;
        a.innerHTML = svg(ICONS[key] || ICONS.home) + '<span></span>';
        a.lastChild.append(...Array.from(src.querySelectorAll('ar, en'), (n) => n.cloneNode(true)));
        dial.insertBefore(a, hub);
        return a;
    });

    let open = false;
    let rot = 0;      // مكان اللفة دلوقتي
    let goal = 0;     // المكان اللي رايحة له
    let r = 0;
    let frame = 0;
    let drag = null;
    let moved = false;
    let quietUntil = 0;

    const dir = () => (root.dir === 'rtl' ? -1 : 1);
    const wrap = (x, n) => { const m = ((x % n) + n) % n; return m > n / 2 ? m - n : m; };
    const current = () => Math.max(0, links.findIndex((a) => a.classList.contains('on')));

    function draw() {
        const s = dir();
        items.forEach((a, k) => {
            const deg = wrap(k - rot, N) * STEP * s;
            const rad = deg * Math.PI / 180;
            const far = Math.abs(deg);
            a.style.transform = `translate(${r * Math.sin(rad)}px, ${-r * Math.cos(rad)}px)`;
            a.style.opacity = far > 90 ? Math.max(0, 1 - (far - 90) / 14) : 1;
            a.classList.toggle('on', far < 13);
        });
        spot.style.transform = `translate(0, ${-r}px)`;
        disc.style.setProperty('--turn', `${-rot * STEP * s}deg`);
    }

    function tick() {
        const d = goal - rot;
        if (reduced.matches || Math.abs(d) < .002) {
            rot = goal;
            frame = 0;
        } else {
            rot += d * .16;
            frame = requestAnimationFrame(tick);
        }
        draw();
    }

    function turnTo(k) {
        goal += wrap(k - goal, N);
        if (!frame) frame = requestAnimationFrame(tick);
    }

    function paintHub() {
        hub.setAttribute('aria-expanded', String(open));
        hub.innerHTML = open
            ? svg('M6 6l12 12M18 6L6 18') + '<span><ar>اقفل</ar><en>Close</en></span>'
            : svg('M4 7h16M4 12h16M4 17h16') + '<span><ar>القائمة</ar><en>Menu</en></span>';
    }

    function setOpen(next) {
        if (next && avatar && avatar.offsetHeight > 200) return; // أحمد مفتوح
        if (next) turnTo(current());
        if (next === open) return;
        open = next;
        dial.classList.toggle('is-open', open);
        root.classList.toggle('dial-open', open);
        paintHub();
    }

    function size() {
        const R = Math.min(195, root.clientWidth / 2 - 3);
        r = R - 47;
        dial.style.setProperty('--R', R + 'px');
        dial.style.setProperty('--shut', String(66 / R));
        root.style.setProperty('--dial-h', (R + 44) + 'px');
        draw();
    }

    const angle = (e) => {
        const b = dial.getBoundingClientRect();
        return Math.atan2(e.clientX - b.left, b.top - e.clientY) * 180 / Math.PI;
    };
    dial.addEventListener('pointerdown', (e) => {
        moved = false;
        if (open && !e.target.closest('.dial-hub')) drag = { a: angle(e), x: e.clientX, y: e.clientY };
    });
    window.addEventListener('pointermove', (e) => {
        if (!drag || (!moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7)) return;
        moved = true;
        const a = angle(e);
        rot -= wrap(a - drag.a, 360) / STEP * dir();
        goal = rot;
        drag.a = a;
        draw();
    });
    const release = () => {
        if (drag && moved) turnTo(Math.round(rot));
        drag = null;
    };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);

    items.forEach((a, k) => a.addEventListener('click', (e) => {
        if (moved) { e.preventDefault(); return; }       // ده كان لف مش دوسة
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        turnTo(k);
        setTimeout(() => {
            quietUntil = Date.now() + 900;
            const samePage = a.href.split('#')[0] === window.location.href.split('#')[0];
            if (samePage) setOpen(false);
            window.location.href = a.href;
        }, reduced.matches ? 0 : 200);
    }));
    hub.addEventListener('click', () => setOpen(!open));
    if (avatar) avatar.addEventListener('click', () => setOpen(false));
    document.addEventListener('click', (e) => { const path = e.composedPath(); if (open && !path.includes(dial) && !path.includes(bar)) setOpen(false); });
    document.addEventListener('keydown', (e) => {
        if (!open) return;
        if (e.key === 'Escape') { setOpen(false); hub.focus(); return; }
        if (!dial.contains(e.target) || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
        e.preventDefault();
        const next = Math.round(goal) + (e.key === 'ArrowRight' ? 1 : -1) * dir();
        turnTo(next);
        items[((next % N) + N) % N].focus({ preventScroll: true });
    });

    document.body.append(dial);
    paintHub();
    size();
    window.addEventListener('resize', size);
    new MutationObserver(draw).observe(root, { attributes: true, attributeFilter: ['dir'] });
    window.addEventListener('pageshow', (e) => { if (e.persisted) setOpen(false); });

    /* ---------- النزول في الصفحة ---------- */
    let lastY = window.scrollY;
    const roomy = () => window.innerHeight >= 560;
    const onScroll = () => {
        const y = window.scrollY;
        bar.classList.toggle('is-scrolled', y > 8);
        if (open && y > lastY + 6 && y > 40 && !drag) setOpen(false);
        // في الصفحة الرئيسية بترجع تفتح لما توصل لأول الصفحة
        if (isHome && !open && y < 8 && lastY >= 8 && roomy() && Date.now() > quietUntil) setOpen(true);
        lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* الصفحة الرئيسية بتبدّل أقسامها من الرابط، فبنحدّث الرابط الحالي هنا كمان */
    const syncCurrent = () => {
        links.forEach((a, k) => [a, items[k]].forEach((el) => {
            if (a.classList.contains('on')) el.setAttribute('aria-current', 'page');
            else el.removeAttribute('aria-current');
        }));
        turnTo(current());
    };
    window.addEventListener('hashchange', () => setTimeout(syncCurrent, 0));
    setTimeout(() => {
        syncCurrent();
        const hash = window.location.hash;
        if (isHome && (!hash || hash === '#home') && window.scrollY < 8 && roomy()) setOpen(true);
    }, 0);

    /* نجهّز الصفحات قبل الدوسة عشان تفتح على طول */
    if (window.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {
        const rules = document.createElement('script');
        rules.type = 'speculationrules';
        rules.textContent = JSON.stringify({ prefetch: [{ where: { href_matches: './*' }, eagerness: 'moderate' }] });
        document.head.append(rules);
    }
})();
