/* آخر سكشنين في الرئيسية: البرامج بتفتح لما تقف عليها، وجذور "لماذا Roots؟" بتنمو مع السكرول */
(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const progs = document.getElementById('progs');
    const why = document.getElementById('why');

    if (progs) {
        const items = Array.from(progs.querySelectorAll('.prog'));
        const wide = matchMedia('(min-width: 801px)');
        const pick = (el) => items.forEach((x) => x.classList.toggle('on', x === el));
        items.forEach((el) => {
            el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pick(el); });
            el.addEventListener('focus', () => { if (el.matches(':focus-visible')) pick(el); });
            /* على التابلت: أول لمسة تفتح الكارت، والتانية تدخل الصفحة */
            let touch = false;
            el.addEventListener('pointerdown', (e) => { touch = e.pointerType !== 'mouse'; });
            el.addEventListener('click', (e) => {
                if (touch && wide.matches && !el.classList.contains('on')) { e.preventDefault(); pick(el); }
            });
        });
        if (!still) {
            progs.classList.add('go');
            const io = new IntersectionObserver((es) => {
                if (!es.some((e) => e.isIntersecting)) return;
                io.disconnect();
                progs.classList.add('in');
                setTimeout(() => progs.classList.add('done'), 2000);
            }, { rootMargin: '0px 0px -22% 0px' });
            io.observe(progs.querySelector('.prog-row'));
        }
    }

    if (why) {
        const items = Array.from(why.querySelectorAll('.why-item'));
        const roots = Array.from(why.querySelectorAll('.why-roots path'));
        const rootOf = (i) => roots[document.documentElement.dir === 'rtl' ? roots.length - 1 - i : i];
        items.forEach((el, i) => {
            el.addEventListener('pointerenter', () => rootOf(i).classList.add('hot'));
            el.addEventListener('pointerleave', () => roots.forEach((r) => r.classList.remove('hot')));
        });
        if (still) return;
        const soil = why.querySelector('.why-soil');
        const list = why.querySelector('.why-list');
        const clamp = (v) => Math.min(1, Math.max(0, v));
        let p = 0, t = 0, live = false, last = 0;
        why.classList.add('go');

        const step = (now) => {
            if (!live) return;
            const dt = Math.min(.05, (now - last) / 1000 || .016), k = 1 - Math.exp(-dt * 6);
            last = now;
            const vh = innerHeight, r = soil.getBoundingClientRect(), small = innerWidth <= 800;
            const end = document.documentElement.scrollHeight - scrollY - vh < 4;
            const a = small ? list.getBoundingClientRect() : r;
            const goal = end ? 1 : small ? clamp((vh * .72 - a.top) / a.height) : clamp((vh * .9 - r.top) / (vh * .42));
            const up = end ? 1 : clamp((vh * 1.12 - r.top) / (vh * .3));
            p += (Math.max(p, goal) - p) * k;      // النمو مابيرجعش لورا
            t += (Math.max(t, up) - t) * k;
            why.style.setProperty('--p', p.toFixed(4));
            why.style.setProperty('--t', t.toFixed(4));
            items.forEach((el, i) => {
                const at = small ? (el.offsetTop + 20) / a.height : (i === 1 || i === 2 ? .62 : .84);
                if (p >= at) el.classList.add('in');
            });
            if (p > .998 && t > .998) { why.classList.remove('go'); live = false; io.disconnect(); return; }
            requestAnimationFrame(step);
        };
        const io = new IntersectionObserver((es) => {
            const on = es[es.length - 1].isIntersecting;
            if (on === live) return;
            live = on;
            if (live) { last = performance.now(); requestAnimationFrame(step); }
        });
        io.observe(why);
    }
})();
