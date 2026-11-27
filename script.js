(function () {
    const ids = ['home', 'about', 'activities', 'contact'];
    const titles = {
        ar: 'حضانة Roots | جذور قوية ومستقبل مشرق',
        en: 'Roots Nursery | Strong roots, bright future'
    };

    const topVideo = document.getElementById('topStageVideo');
    const videoStageSection = document.getElementById('videoStageSection');
    const coverBars = Array.from(document.querySelectorAll('#videoCoverBars .vc-bar'));
    const nurserySection = document.getElementById('nurseryShowcaseSection');
    const nurserySteps = Array.from(document.querySelectorAll('#nurseryShowcaseSection .nursery-step'));
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function clamp(v, min, max) {
        return Math.min(max, Math.max(min, v));
    }

    function lerp(current, target, factor) {
        return current + (target - current) * factor;
    }

    function smoothstep(edge0, edge1, x) {
        const t = clamp((x - edge0) / Math.max(0.0001, edge1 - edge0), 0, 1);
        return t * t * (3 - 2 * t);
    }

    function playTopVideo() {
        if (!topVideo) return;
        topVideo.muted = true;
        topVideo.playsInline = true;
        const p = topVideo.play();
        if (p && typeof p.catch === 'function') {
            p.catch(function () { });
        }
    }

    function updateVideoCoverBars() {
        if (!videoStageSection || !coverBars.length) return;

        if (reducedMotion) {
            coverBars.forEach(function (bar) {
                bar.style.transform = 'scaleY(0)';
            });
            return;
        }

        const rect = videoStageSection.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const totalScrollable = Math.max(1, rect.height - vh);
        const progress = clamp(-rect.top / totalScrollable, 0, 1);

        const count = coverBars.length;
        coverBars.forEach(function (bar, idx) {
            const stagger = (idx / Math.max(1, count - 1)) * 0.25;
            const localP = clamp((progress - stagger) / (1 - 0.25), 0, 1);
            const eased = smoothstep(0, 1, localP);
            bar.style.transform = 'scaleY(' + eased.toFixed(4) + ')';
        });
    }

    /* Scroll-Driven Reveal شبيه بـ "Roots في لمحة": يمين أولاً -> كلام الشمال ثانياً -> الصورة ثالثاً */
    const nurseryStates = nurserySteps.map(function () {
        return {
            opacity: 0,
            ty: 32,
            scale: 0.97
        };
    });

    function computeNurseryTargets() {
        if (!nurserySection || !nurserySteps.length) return [];

        if (reducedMotion) {
            return nurserySteps.map(function () {
                return { opacity: 1, ty: 0, scale: 1 };
            });
        }

        const rect = nurserySection.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const scrollable = Math.max(1, rect.height - vh);
        const progress = clamp(-rect.top / scrollable, 0, 1);

        // 0: جزء اليمين، 1: كلام الشمال، 2: الصورة المرفقة
        const windows = [
            [0.02, 0.28],
            [0.24, 0.52],
            [0.48, 0.78]
        ];

        return nurserySteps.map(function (_, idx) {
            const win = windows[idx] || [0.1 + idx * 0.2, 0.35 + idx * 0.2];
            const localP = clamp((progress - win[0]) / Math.max(0.05, win[1] - win[0]), 0, 1);
            const eased = smoothstep(0, 1, localP);
            return {
                opacity: eased,
                ty: (1 - eased) * clamp(vh * 0.04, 18, 36),
                scale: 0.96 + eased * 0.04
            };
        });
    }

    function applyNurseryStates(list) {
        nurserySteps.forEach(function (el, idx) {
            const st = list[idx];
            if (!st) return;
            el.style.opacity = st.opacity.toFixed(4);
            el.style.transform = 'translate3d(0, ' + st.ty.toFixed(2) + 'px, 0) scale(' + st.scale.toFixed(4) + ')';
        });
    }

    function syncNurseryImmediate() {
        const targets = computeNurseryTargets();
        targets.forEach(function (t, idx) {
            nurseryStates[idx] = Object.assign({}, t);
        });
        applyNurseryStates(nurseryStates);
    }

    function showPage() {
        let hash = (location.hash || '#home').slice(1);
        if (!ids.includes(hash)) hash = 'home';

        ids.forEach((id) => {
            const el = document.getElementById(id);
            if (el) el.classList.toggle('on', id === hash);
        });

        document.querySelectorAll('#nav a').forEach((link) => {
            link.classList.toggle('on', link.getAttribute('href') === '#' + hash);
        });

        window.scrollTo(0, 0);
        if (hash === 'home') {
            playTopVideo();
        }
        updateVideoCoverBars();
        syncNurseryImmediate();
        syncHighlightsImmediate();
    }

    function setLang(lang) {
        const html = document.documentElement;
        html.lang = lang;
        html.dir = lang === 'ar' ? 'rtl' : 'ltr';
        document.title = titles[lang];

        document.querySelectorAll('.lsw button').forEach((btn) => {
            const active = btn.dataset.l === lang;
            btn.classList.toggle('on', active);
            btn.setAttribute('aria-pressed', String(active));
        });

        try {
            localStorage.setItem('roots-lang', lang);
        } catch (_) { }
    }

    let savedLang = 'ar';
    try {
        savedLang = localStorage.getItem('roots-lang') || 'ar';
    } catch (_) { }
    setLang(savedLang === 'en' ? 'en' : 'ar');

    document.querySelectorAll('.lsw button').forEach((btn) => {
        btn.addEventListener('click', () => setLang(btn.dataset.l));
    });

    /* نموذج القبول وحجز الزيارة في صفحة التواصل */
    const admissionsForm = document.getElementById('admissionsForm');
    const admStatus = document.getElementById('admStatus');
    if (admissionsForm) {
        admissionsForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const isEn = document.documentElement.lang === 'en';
            const parentName = document.getElementById('parentName')?.value.trim() || '';
            const phoneNum = document.getElementById('phoneNum')?.value.trim() || '';
            const childAge = document.getElementById('childAge')?.value || '';
            const visitDate = document.getElementById('visitDate')?.value || '';
            const admNotes = document.getElementById('admNotes')?.value.trim() || '';

            const text = isEn
                ? `Hello Roots Nursery, I would like to book a tour / inquire about admissions.\nParent: ${parentName}\nPhone: ${phoneNum}\nAge group: ${childAge}${visitDate ? `\nPreferred date: ${visitDate}` : ''}${admNotes ? `\nNotes: ${admNotes}` : ''}`
                : `مرحبًا حضانة Roots، أرغب في حجز زيارة / الاستفسار عن القبول.\nولي الأمر: ${parentName}\nالهاتف: ${phoneNum}\nالفئة العمرية: ${childAge}${visitDate ? `\nموعد الزيارة: ${visitDate}` : ''}${admNotes ? `\nملاحظات: ${admNotes}` : ''}`;

            const waUrl = 'https://wa.me/201000000000?text=' + encodeURIComponent(text);
            window.open(waUrl, '_blank', 'noopener,noreferrer');

            if (admStatus) {
                admStatus.textContent = isEn
                    ? 'WhatsApp message prepared. If it did not open, message +20 100 000 0000.'
                    : 'تم تجهيز رسالة واتساب. إذا لم تفتح تلقائيًا يمكنك التواصل على +20 100 000 0000.';
            }
        });
    }

    /* Scroll-Driven Parallax Highlights ("Roots في لمحة") */
    const section = document.getElementById('glanceSection');
    const cards = Array.from(document.querySelectorAll('.hc'));
    const bgSlides = Array.from(document.querySelectorAll('.hlbg .ph'));

    const cardStates = cards.map(() => ({
        opacity: 0,
        tx: 0,
        ty: 0,
        scale: 1,
        zIndex: 1
    }));
    const bgStates = bgSlides.map(() => ({
        opacity: 0,
        ty: 0,
        scale: 1.14
    }));

    let rafId = null;

    function computeTargets() {
        const total = cards.length;
        const bgTargets = bgSlides.map((_, idx) => ({
            opacity: idx === 0 ? 1 : 0,
            ty: 0,
            scale: 1.14
        }));
        const cardTargets = cards.map((_, idx) => ({
            opacity: idx === 0 ? 1 : 0,
            tx: 0,
            ty: 0,
            scale: 1,
            zIndex: idx === 0 ? 18 : 1
        }));

        if (!section || !cards.length || reducedMotion) {
            return { bgTargets, cardTargets };
        }

        const rect = section.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const vw = window.innerWidth || 1200;
        const scrollable = Math.max(1, rect.height - vh);
        const progress = clamp(-rect.top / scrollable, 0, 1);

        const bgPos = progress * Math.max(1, total - 1);
        const bgShiftY = (progress - 0.5) * clamp(vh * 0.04, 18, 36);

        bgSlides.forEach((_, idx) => {
            const dist = Math.abs(bgPos - idx);
            const leadFactor = idx === 0 ? clamp(1 - progress * 2.6, 0.28, 1) : 1;
            const bgOpacity = clamp((1 - dist * 0.72) * leadFactor, 0, 1);
            const localScale = 1.14 + (idx - bgPos) * 0.018;

            bgTargets[idx] = {
                opacity: bgOpacity,
                ty: bgShiftY,
                scale: localScale
            };
        });

        // إزاحة متجاوبة تمنع خروج البطاقات خارج الشاشات الضيقة والعريضة
        const sideOffset = vw <= 600 ? vw * 0.09 : Math.min(250, vw * 0.2);
        const followerCount = Math.max(1, total - 1);

        cards.forEach((card, i) => {
            const side = card.dataset.side || (i % 2 === 1 ? 'left' : 'right');
            const dir = side === 'left' ? -1 : side === 'right' ? 1 : 0;

            let visibility = 0;
            let tx = 0;
            let ty = 0;
            let scale = 1;
            let zIndex = 1;

            if (i === 0) {
                const leadP = clamp(progress / 0.22, 0, 1);
                visibility = 1 - smoothstep(0.3, 1, leadP);
                scale = 1 + smoothstep(0, 1, leadP) * 0.22;
                ty = -smoothstep(0, 1, leadP) * 16;
                zIndex = visibility > 0.04 ? 18 : 1;
            } else {
                const slotStart = 0.12 + ((i - 1) / followerCount) * 0.68;
                const slotSpan = Math.min(0.42, 1.35 / followerCount);
                const u = clamp((progress - slotStart) / slotSpan, 0, 1);

                const inV = smoothstep(0, 0.44, u);
                const outV = 1 - smoothstep(0.56, 1, u);
                visibility = clamp(inV * outV, 0, 1);

                const settle = smoothstep(0, 0.65, u);
                tx = dir * sideOffset * (0.6 + settle * 0.4);
                ty = (0.5 - u) * clamp(vh * 0.08, 36, 72);
                scale = 0.93 + visibility * 0.07;
                zIndex = visibility > 0.03 ? Math.round(10 + visibility * 10) : 1;
            }

            cardTargets[i] = {
                opacity: visibility,
                tx,
                ty,
                scale,
                zIndex
            };
        });

        return { bgTargets, cardTargets };
    }

    function applyStates(bgList, cardList) {
        bgSlides.forEach((bg, idx) => {
            const st = bgList[idx];
            if (!st) return;
            bg.style.opacity = st.opacity.toFixed(4);
            bg.style.transform = `translate3d(0, ${st.ty.toFixed(2)}px, 0) scale(${st.scale.toFixed(4)})`;
        });

        cards.forEach((card, idx) => {
            const st = cardList[idx];
            if (!st) return;
            card.style.opacity = st.opacity.toFixed(4);
            card.style.transform = `translate3d(${st.tx.toFixed(2)}px, ${st.ty.toFixed(2)}px, 0) scale(${st.scale.toFixed(4)})`;
            card.style.zIndex = String(st.zIndex);
        });
    }

    function syncHighlightsImmediate() {
        const { bgTargets, cardTargets } = computeTargets();
        bgTargets.forEach((t, idx) => {
            bgStates[idx] = { ...t };
        });
        cardTargets.forEach((t, idx) => {
            cardStates[idx] = { ...t };
        });
        applyStates(bgStates, cardStates);
    }

    function stepSmoothHighlights() {
        rafId = null;
        const { bgTargets, cardTargets } = computeTargets();
        const nurseryTargets = computeNurseryTargets();
        const factor = reducedMotion ? 1 : 0.14;
        let needsMore = false;

        nurseryTargets.forEach(function (t, idx) {
            const cur = nurseryStates[idx];
            cur.opacity = lerp(cur.opacity, t.opacity, factor);
            cur.ty = lerp(cur.ty, t.ty, factor);
            cur.scale = lerp(cur.scale, t.scale, factor);

            if (
                Math.abs(cur.opacity - t.opacity) > 0.0015 ||
                Math.abs(cur.ty - t.ty) > 0.12 ||
                Math.abs(cur.scale - t.scale) > 0.0015
            ) {
                needsMore = true;
            }
        });
        applyNurseryStates(nurseryStates);

        bgTargets.forEach((t, idx) => {
            const cur = bgStates[idx];
            cur.opacity = lerp(cur.opacity, t.opacity, factor);
            cur.ty = lerp(cur.ty, t.ty, factor);
            cur.scale = lerp(cur.scale, t.scale, factor);

            if (
                Math.abs(cur.opacity - t.opacity) > 0.0015 ||
                Math.abs(cur.ty - t.ty) > 0.08 ||
                Math.abs(cur.scale - t.scale) > 0.0015
            ) {
                needsMore = true;
            }
        });

        cardTargets.forEach((t, idx) => {
            const cur = cardStates[idx];
            cur.opacity = lerp(cur.opacity, t.opacity, factor);
            cur.tx = lerp(cur.tx, t.tx, factor);
            cur.ty = lerp(cur.ty, t.ty, factor);
            cur.scale = lerp(cur.scale, t.scale, factor);
            cur.zIndex = t.zIndex;

            if (
                Math.abs(cur.opacity - t.opacity) > 0.0015 ||
                Math.abs(cur.tx - t.tx) > 0.12 ||
                Math.abs(cur.ty - t.ty) > 0.12 ||
                Math.abs(cur.scale - t.scale) > 0.0015
            ) {
                needsMore = true;
            }
        });

        applyStates(bgStates, cardStates);

        if (needsMore) {
            rafId = requestAnimationFrame(stepSmoothHighlights);
        }
    }

    function scheduleSmoothHighlights() {
        updateVideoCoverBars();
        if (reducedMotion) {
            syncNurseryImmediate();
            syncHighlightsImmediate();
            return;
        }
        if (!rafId) {
            rafId = requestAnimationFrame(stepSmoothHighlights);
        }
    }

    window.addEventListener('scroll', scheduleSmoothHighlights, { passive: true });
    window.addEventListener('resize', scheduleSmoothHighlights, { passive: true });
    window.addEventListener('hashchange', showPage);
    showPage();
})();