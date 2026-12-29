(function () {
    const ids = ['home', 'about', 'activities'];
    const titles = {
        ar: 'حضانة Roots | جذور قوية ومستقبل مشرق',
        en: 'Roots Nursery | Strong roots, bright future'
    };

    const topVideo = document.getElementById('topStageVideo');
    const videoStageSection = document.getElementById('videoStageSection');
    const coverBars = Array.from(document.querySelectorAll('#videoCoverBars .vc-bar i'));
    const heroOverlay = document.getElementById('heroOverlay');
    const welcomeDirSection = document.getElementById('welcomeDirectorSection');
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* تبديل نص الهيرو الكبير فوق الفيديو */
    const heroSlides = Array.from(document.querySelectorAll('#heroOverlay .hero-overlay-text'));
    if (heroSlides.length > 1 && !reducedMotion) {
        let heroIdx = 0;
        setInterval(function () {
            heroSlides[heroIdx].classList.remove('on');
            heroIdx = (heroIdx + 1) % heroSlides.length;
            heroSlides[heroIdx].classList.add('on');
        }, 4200);
    }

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

    /* الستارة: بتمشي ورا السكرول بنعومة، والكلام بيطلع قبل ما توصله */
    const stage = videoStageSection ? videoStageSection.querySelector('.video-stage-sticky') : null;
    const socialRail = stage ? stage.querySelector('.social-rail') : null;
    let curtain = 0;
    let curtainFrame = 0;
    let curtainTime = 0;

    function curtainTarget() {
        const rect = videoStageSection.getBoundingClientRect();
        const travel = Math.max(1, rect.height - stage.offsetHeight);
        const pin = parseFloat(getComputedStyle(stage).top) || 0;
        return clamp((pin - rect.top) / (travel * 0.72), 0, 1);
    }

    function paintCurtain(p) {
        const last = Math.max(1, coverBars.length - 1);
        coverBars.forEach(function (bar, idx) {
            const wait = ((last - idx) / last) * 0.52;
            const t = smoothstep(0, 1, (p - wait) / 0.48);
            bar.style.transform = 'translate3d(0,' + ((1 - t) * 102).toFixed(2) + '%,0)';
            bar.style.borderTopColor = t > 0.995 ? '#0a1f44' : '';
        });
        if (heroOverlay) {
            const out = smoothstep(0.08, 0.5, p);
            heroOverlay.style.opacity = (1 - out).toFixed(3);
            heroOverlay.style.transform = 'translate3d(0,' + (-out * 60).toFixed(1) + 'px,0)';
        }
        if (socialRail) {
            socialRail.style.opacity = (1 - smoothstep(0.1, 0.55, p)).toFixed(3);
            socialRail.style.visibility = p > 0.6 ? 'hidden' : '';
        }
        if (topVideo) {
            topVideo.style.transform = 'scale(' + (1 + p * 0.06).toFixed(4) + ')';
            if (p >= 1 && !topVideo.paused) topVideo.pause();
            else if (p < 1 && topVideo.paused) playTopVideo();
        }
    }

    function curtainStep(now) {
        const dt = Math.min(0.05, (now - curtainTime) / 1000 || 0.016);
        curtainTime = now;
        const target = curtainTarget();
        curtain += (target - curtain) * (1 - Math.exp(-dt * 10));
        if (Math.abs(target - curtain) < 0.0008) curtain = target;
        paintCurtain(curtain);
        curtainFrame = curtain === target ? 0 : requestAnimationFrame(curtainStep);
    }

    function updateVideoCoverBars(jump) {
        if (!stage || !coverBars.length || reducedMotion || !videoStageSection.offsetHeight) return;
        if (jump === true) {
            curtain = curtainTarget();
            paintCurtain(curtain);
        } else if (!curtainFrame) {
            curtainTime = performance.now();
            curtainFrame = requestAnimationFrame(curtainStep);
        }
    }

    /* سكشن المديرة: الجذور والفروع بترسم نفسها، والكلام بيظهر كلمة كلمة */
    if (welcomeDirSection && !reducedMotion && 'IntersectionObserver' in window) {
        const wd = welcomeDirSection;
        ['ar', 'en'].forEach(function (lang) {
            let i = 0;
            wd.querySelectorAll('.wd-title ' + lang + ', .wd-text ' + lang).forEach(function (box) {
                const words = box.textContent.trim().split(/\s+/);
                box.textContent = '';
                words.forEach(function (word) {
                    const span = document.createElement('span');
                    span.className = 'w';
                    span.style.setProperty('--i', i++);
                    span.textContent = word;
                    box.append(span, ' ');
                });
            });
        });

        const fall = document.createElement('div');
        fall.className = 'wd-fall';
        fall.setAttribute('aria-hidden', 'true');
        fall.innerHTML = [['8%', 17, 3, '#3f9b86'], ['37%', 21, 9, '#e8b963'], ['63%', 19, 14, '#c8473f'], ['88%', 23, 6, '#3f9b86']].map(function (l) {
            return '<i style="--x:' + l[0] + ';--t:' + l[1] + 's;--w:' + l[2] + 's"><svg viewBox="0 -16 36 28"><path fill="' + l[3] + '" d="M0 0C5-13 21-17 36-7 27 9 10 12 0 0Z"/></svg></i>';
        }).join('');
        wd.prepend(fall);
        wd.classList.add('rise');

        const photo = wd.querySelector('.wd-photo');
        let live = false;
        let px = 0, py = 0, tx = 0, ty = 0;

        /* عمق بسيط مع الماوس والسكرول */
        function drift() {
            if (!live) return;
            const r = photo.getBoundingClientRect();
            const depth = clamp((r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight, -1, 1);
            px = lerp(px, tx, 0.06);
            py = lerp(py, ty + depth * 1.6, 0.06);
            photo.style.setProperty('--px', px.toFixed(3));
            photo.style.setProperty('--py', py.toFixed(3));
            requestAnimationFrame(drift);
        }
        wd.addEventListener('pointermove', function (e) {
            if (e.pointerType !== 'mouse') return;
            tx = (e.clientX / window.innerWidth - 0.5) * 2;
            ty = (e.clientY / window.innerHeight - 0.5) * 2;
        });
        wd.addEventListener('pointerleave', function () { tx = ty = 0; });

        new IntersectionObserver(function (entries) {
            const e = entries[entries.length - 1];
            if (e.intersectionRatio > 0.22 && !wd.classList.contains('in')) {
                wd.classList.add('in');
                setTimeout(function () { wd.classList.add('grown'); }, 3400);
            }
            if (e.isIntersecting !== live) {
                live = e.isIntersecting;
                wd.classList.toggle('live', live);
                if (live) requestAnimationFrame(drift);
            }
        }, { threshold: [0, 0.23] }).observe(wd);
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

        window.scrollTo({ top: 0, behavior: 'instant' });
        if (hash === 'home') {
            playTopVideo();
        }
        updateVideoCoverBars(true);
        syncHighlightsImmediate();
    }

    function setLang(lang) {
        const html = document.documentElement;
        html.lang = lang;
        html.dir = lang === 'ar' ? 'rtl' : 'ltr';
        document.title = titles[lang] || titles.en;

        document.querySelectorAll('.lsw button').forEach((btn) => {
            const active = btn.dataset.l === lang;
            btn.classList.toggle('on', active);
            btn.setAttribute('aria-pressed', String(active));
        });

        try {
            localStorage.setItem('roots-lang', lang);
        } catch (_) { }
    }

    let savedLang = 'en';
    try {
        savedLang = localStorage.getItem('roots-lang') || 'en';
    } catch (_) { }
    setLang(savedLang === 'ar' ? 'ar' : 'en');

    document.querySelectorAll('.lsw button').forEach((btn) => {
        btn.addEventListener('click', () => setLang(btn.dataset.l));
    });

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
        const factor = reducedMotion ? 1 : 0.14;
        let needsMore = false;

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
            syncHighlightsImmediate();
            return;
        }
        if (!rafId) {
            rafId = requestAnimationFrame(stepSmoothHighlights);
        }
    }

    window.addEventListener('scroll', scheduleSmoothHighlights, { passive: true });
    window.addEventListener('resize', scheduleSmoothHighlights, { passive: true });
    window.addEventListener('hashchange', function () {
        if (document.startViewTransition && !reducedMotion) document.startViewTransition(showPage);
        else showPage();
    });
    showPage();
})();