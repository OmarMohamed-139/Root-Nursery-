/* Roots في لمحة: الكاميرا بتطير بين الصور مع السكرول، وبعدها الصور بتتجمع في لوحة واحدة */
(() => {
    const section = document.getElementById('glanceSection');
    if (!section || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const stick = section.querySelector('.gl-stick');
    const scene = document.getElementById('glScene');
    const cards = Array.from(scene.querySelectorAll('.gl-card'));
    const caps = cards.map((c) => c.querySelector('.gl-cap'));
    const inners = cards.map((c) => c.querySelector('.gl-in'));
    const backs = Array.from(section.querySelectorAll('.gl-bg img'));
    const bar = section.querySelector('.gl-bar i');
    const N = cards.length;
    if (!N) return;
    section.classList.add('fly');

    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const mix = (a, b, t) => a + (b - a) * t;
    const ease = (t) => { t = clamp(t, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); };

    const COLORS = ['#3f9b86', '#e8b963', '#c8473f'];
    const leaves = Array.from({ length: 16 }, (_, i) => {
        const el = document.createElement('span');
        el.className = 'gl-leaf';
        el.setAttribute('aria-hidden', 'true');
        el.innerHTML = `<svg viewBox="0 -16 36 28"><path fill="${COLORS[i % 3]}" d="M0 0C5-13 21-17 36-7 27 9 10 12 0 0Z"/><path d="M3-1C12-5 22-7 31-6" fill="none" stroke="#08183670" stroke-width="1.4" stroke-linecap="round"/></svg>`;
        scene.append(el);
        const a = i * 2.4;
        return { el, x: Math.cos(a) * (.3 + (i % 5) * .09), y: Math.sin(a) * (.24 + (i % 4) * .08), z: (i / 16) * 5200, s: .7 + (i % 4) * .18, r: i * 47 };
    });

    let W = 0, H = 0, cw = 0, ch = 0, small = false, cy = 0, slots = [];
    function size() {
        W = stick.clientWidth; H = stick.clientHeight;
        if (!W) return;
        small = W <= 900 && H > W;                 // شاشة بالطول
        const ratio = small ? 1.36 : 1.5;
        cw = small ? Math.min(W * .86, H * .5 * ratio, 660) : Math.min(W * .52, H * (H < 420 ? .5 : .62) * ratio, 780);
        ch = cw / ratio;
        const dock = W <= 1120 ? 96 : 30;           // مكان نص الدايرة على الموبايل
        const head = clamp(H * .13, 58, 104);
        cy = (head - dock) / 2;
        cards.forEach((c) => { c.style.width = cw + 'px'; c.style.height = ch + 'px'; c.style.margin = `${-ch / 2}px 0 0 ${-cw / 2}px`; });

        /* أماكن الصور في اللوحة الأخيرة */
        const g = small ? 8 : 14, roomW = Math.min(W - (small ? 28 : 72), 1320), roomH = H - head - dock - 20;
        slots = [];
        if (small) {
            const s = Math.min((roomW - g) / 2, ((roomH - 3 * g) / 5) * ratio), h = s / ratio, big = 2 * s + g, bh = big / ratio, top = -(bh + 3 * h + 3 * g) / 2;
            slots.push({ x: 0, y: top + bh / 2, s: big / cw });
            for (let i = 0; i < 6; i++) slots.push({ x: (i % 2 ? -1 : 1) * (s + g) / 2, y: top + bh + g + h / 2 + (i >> 1) * (h + g), s: s / cw });
        } else {
            const s = Math.min((roomW - 4 * g) / 5, ((roomH - g) / 2) * ratio), h = s / ratio, big = (2 * h + g) * ratio, total = big + 3 * s + 3 * g, start = total / 2;
            slots.push({ x: start - big / 2, y: 0, s: big / cw });
            for (let i = 0; i < 6; i++) slots.push({ x: start - big - g - s / 2 - (i % 3) * (s + g), y: (i < 3 ? -1 : 1) * (h + g) / 2, s: s / cw });
        }
    }

    let P = 0, live = false, last = 0, mx = 0, my = 0, tx = 0, ty = 0;
    function target() {
        const r = section.getBoundingClientRect();
        const pin = parseFloat(getComputedStyle(stick).top) || 0;
        return clamp((pin - r.top) / Math.max(1, r.height - H), 0, 1);
    }

    function draw(t) {
        const rtl = document.documentElement.dir === 'rtl' ? 1 : -1;
        /* بنبطّأ عند كل صورة شوية عشان تتشاف وتتقري */
        const raw = clamp(P / .7, 0, 1) * (N - 1 + .5), k = Math.floor(raw), q = raw - k;
        const f = k + q - Math.sin(q * Math.PI * 2) / (Math.PI * 2) * .82;
        const m = clamp((P - .7) / .24, 0, 1);
        const lane = small ? .02 : .13, wide = small ? .2 : .14;

        cards.forEach((c, i) => {
            const d = f - i, far = Math.max(0, -d), near = Math.max(0, d), side = (i % 2 ? -1 : 1) * rtl, focus = Math.max(0, 1 - Math.abs(d) * 1.6);
            let x = side * W * (lane + far * wide + near * .62);
            let y = cy - far * H * .045 + near * 34 + Math.sin(t * 1.1 + i) * 5;
            let z = far * -1500 + near * 780;
            let ry = -side * Math.min(1, far) * 24 + side * near * -34 + mx * 7 * focus;
            let rx = -my * 5 * focus;
            let s = 1;
            let o = clamp((3 - far) / 1, 0, 1) * clamp(1 - (near - .34) / .42, 0, 1);
            let fog = Math.min(.82, far * .42), cap = clamp(1 - far * 1.5, 0, 1);
            const e = ease(m * 1.5 - i * .075);
            if (e > 0) {
                const g = slots[i];
                x = mix(x, g.x * rtl, e); y = mix(y, cy + g.y + 6, e); z = mix(Math.min(z, 520), 0, e); ry = mix(ry, 0, e); rx = mix(rx, 0, e); s = mix(1, g.s, e);
                o = Math.max(o, ease(e * 1.8)); fog = mix(fog, 0, e); cap = Math.max(cap, e);
            }
            const shown = o > .01;
            c.style.visibility = shown ? 'visible' : 'hidden';
            if (!shown) return;
            c.style.opacity = o.toFixed(3);
            c.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) scale(${s.toFixed(4)})`;
            c.style.zIndex = String(Math.round(1000 + z / 10));
            inners[i].style.setProperty('--fog', fog.toFixed(3));
            inners[i].style.setProperty('--g', mix(52, i ? 8 : 40, Math.max(0, e)).toFixed(0) + '%');
            /* الكلام مايصغرش مع الصورة في اللوحة */
            const tiny = slots[i].s * ch < 92;
            const grow = tiny ? 1 : e > 0 && i ? mix(1, clamp((small ? .62 : .56) / slots[i].s, 1, 2.1), e) : 1;
            caps[i].style.transform = `scale(${grow.toFixed(3)})`;
            caps[i].style.width = (100 / grow).toFixed(2) + '%';
            caps[i].style.opacity = cap.toFixed(3);
            caps[i].lastElementChild.style.opacity = tiny ? (1 - e).toFixed(3) : '';
        });

        backs.forEach((b, i) => { b.style.opacity = clamp(1 - Math.abs(clamp(f, 0, N - 1) - i), 0, 1).toFixed(3); });
        leaves.forEach((l) => {
            const z = ((l.z + f * 900 + t * 38) % 5200) - 4300, a = clamp((z + 4300) / 1300, 0, 1) * clamp((760 - z) / 420, 0, 1);
            l.el.style.opacity = (a * .8 * (1 - m * .55)).toFixed(3);
            l.el.style.transform = `translate3d(${(l.x * W * 1.5).toFixed(1)}px,${(l.y * H * 1.7).toFixed(1)}px,${z.toFixed(1)}px) rotateZ(${(l.r + t * 16).toFixed(1)}deg) rotateX(${(t * 34 + l.r).toFixed(1)}deg) scale(${l.s})`;
        });
        bar.style.transform = `scaleX(${P.toFixed(4)})`;
    }

    function frame(now) {
        if (!live) return;
        const dt = Math.min(.05, (now - last) / 1000 || .016);
        last = now;
        P += (target() - P) * (1 - Math.exp(-dt * 7));
        mx += (tx - mx) * (1 - Math.exp(-dt * 5));
        my += (ty - my) * (1 - Math.exp(-dt * 5));
        if (W) draw(now / 1000);
        requestAnimationFrame(frame);
    }

    scene.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { tx = (e.clientX / innerWidth - .5) * 2; ty = (e.clientY / innerHeight - .5) * 2; } });
    scene.addEventListener('pointerleave', () => { tx = ty = 0; });
    new ResizeObserver(() => { size(); if (W && !live) draw(0); }).observe(stick);
    new IntersectionObserver((es) => {
        const on = es[es.length - 1].isIntersecting;
        if (on === live) return;
        live = on;
        if (live) { size(); P = target(); last = performance.now(); requestAnimationFrame(frame); }
    }, { rootMargin: '120px 0px' }).observe(section);
    size();
})();
