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

    window.addEventListener('scroll', updateVideoCoverBars, { passive: true });
    window.addEventListener('resize', updateVideoCoverBars, { passive: true });
    window.addEventListener('hashchange', function () {
        if (document.startViewTransition && !reducedMotion) document.startViewTransition(showPage);
        else showPage();
    });
    showPage();
})();