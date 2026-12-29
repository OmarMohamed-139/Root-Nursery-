(function () {
    const STORIES = [
        {
            id: 'luma-english',
            tone: 'teal',
            url: 'https://res.cloudinary.com/hhsruuab/video/upload/v1796598049/Learn_English_with_Luma_english_learnenglish_education_trending_viral_aivideo_aishorts.mp4',
            title: { ar: 'تعلّم الإنجليزية مع لوما', en: 'Learn English with Luma' }
        },
        {
            id: 'cute-animals',
            tone: 'red',
            url: 'https://res.cloudinary.com/hhsruuab/video/upload/v1796598050/Learn_English_with_Cute_Animals___What_Is_This____AI_Kids_Learning_Video_canoodle_funkidsenglish.mp4',
            title: { ar: 'ما هذا؟ مع الحيوانات اللطيفة', en: 'What Is This? Cute Animals' }
        },
        {
            id: 'magic-story-world',
            tone: 'teal',
            url: 'https://res.cloudinary.com/hhsruuab/video/upload/v1796598164/gemini_generated_video_647ca517.mp4',
            title: { ar: 'عالم الحكايات السحري', en: 'Magic Story World' }
        },
        {
            id: 'english-adventure',
            tone: 'gold',
            url: 'https://res.cloudinary.com/hhsruuab/video/upload/v1796598178/Learn_English_Educational_Video._english_learnenglish_education_ai_viral_trending.mp4',
            title: { ar: 'مغامرة الإنجليزية والذكاء', en: 'Smart English Adventure' }
        }
    ];

    const titles = {
        ar: 'شجرة الحكايات | حضانة Roots',
        en: 'Story Tree | Roots Nursery'
    };

    const STAR_KEY = 'roots-tree-stars';
    const starCountEl = document.getElementById('starCount');
    const starJar = starCountEl?.closest('.star-jar');
    const soundToggle = document.getElementById('soundToggle');
    const burstLayer = document.getElementById('burstLayer');

    let lang = 'en';
    let soundOn = true;
    let audioCtx = null;
    let stars = 0;

    try {
        stars = Math.max(0, parseInt(localStorage.getItem(STAR_KEY) || '0', 10) || 0);
    } catch (_) { }
    if (starCountEl) starCountEl.textContent = String(stars);

    function chime(notes) {
        if (!soundOn) return;
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        if (!audioCtx) audioCtx = new Ctx();
        if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => { });

        const now = audioCtx.currentTime;
        notes.forEach((freq, i) => {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now + i * 0.085);
            gain.gain.setValueAtTime(0.001, now + i * 0.085);
            gain.gain.exponentialRampToValueAtTime(0.11, now + i * 0.085 + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.085 + 0.28);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(now + i * 0.085);
            osc.stop(now + i * 0.085 + 0.3);
        });
    }

    function burstStars(originEl) {
        if (!burstLayer || !originEl) return;
        const r = originEl.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const host = theater?.open ? theater : burstLayer;
        const palette = ['#c8963e', '#5fb5a3', '#e0675f', '#fff3c4'];

        for (let i = 0; i < 12; i++) {
            const angle = (Math.PI * 2 * i) / 12 + Math.random() * 0.25;
            const dist = 55 + Math.random() * 75;
            const star = document.createElement('span');
            star.className = 'burst-star';
            star.textContent = '★';
            star.style.left = `${cx}px`;
            star.style.top = `${cy}px`;
            star.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
            star.style.setProperty('--dy', `${Math.sin(angle) * dist - 20}px`);
            star.style.setProperty('--c', palette[i % palette.length]);
            host.appendChild(star);
            star.addEventListener('animationend', () => star.remove());
        }
    }

    function addStar(originEl) {
        stars += 1;
        if (starCountEl) starCountEl.textContent = String(stars);
        try {
            localStorage.setItem(STAR_KEY, String(stars));
        } catch (_) { }
        if (starJar) {
            starJar.classList.remove('is-pop');
            void starJar.offsetWidth;
            starJar.classList.add('is-pop');
        }
        burstStars(originEl);
    }

    function parseVideo(url) {
        const yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([A-Za-z0-9_-]{11})/);
        if (yt) return { type: 'youtube', id: yt[1] };
        return { type: 'mp4', src: url };
    }

    /* ---------- الحكايات بتلف حوالين الشجرة ---------- */
    const TONES = { teal: '#3f9b86', red: '#d9584e', gold: '#dfae5a' };
    const orbit = document.getElementById('orbit');
    const scene = document.getElementById('orbitScene');
    const tree = document.getElementById('orbitTree');
    const nowEl = document.getElementById('orbitNow');
    const theater = document.getElementById('theater');
    const thCard = document.getElementById('thCard');
    const thScreen = document.getElementById('thScreen');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lite = Boolean(navigator.connection && navigator.connection.saveData);
    const N = STORIES.length;
    const wrap = (x, n) => { const m = ((x % n) + n) % n; return m > n / 2 ? m - n : m; };
    const tone = (item) => TONES[item.tone] || TONES.gold;
    let nodes = [];
    let rot = 0, goal = 0, vel = 0, front = -1, live = false, last = 0, drag = null, moved = false;
    let px = 0, py = 0, tx = 0, ty = 0, touched = false, idle = 0, enter = still ? 1 : 0;

    function poster(item) {
        const v = parseVideo(item.url);
        if (v.type === 'youtube') return `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`;
        return v.src.replace('/video/upload/', '/video/upload/so_1,w_540,q_auto,f_auto/').replace(/\.\w+$/, '.jpg');
    }

    function buildOrbit() {
        nodes = STORIES.map((item, i) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'story';
            btn.style.setProperty('--tone', tone(item));
            btn.innerHTML = '<span class="story-in"><img alt="" draggable="false"><span class="story-sheen"></span><span class="story-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg></span><span class="story-name"></span></span>';
            const img = btn.querySelector('img');
            img.onerror = () => img.remove();
            img.src = poster(item);
            btn.addEventListener('click', () => {
                if (moved) return;
                touched = true;
                if (Math.abs(wrap(i - goal, N)) > .01) { spinTo(i); chime([392.0]); } else openStory(i, btn);
            });
            btn.addEventListener('focus', () => { if (btn.matches(':focus-visible')) { touched = true; spinTo(i); } });
            scene.appendChild(btn);
            return { btn, box: btn.firstChild, video: null };
        });
    }

    function renameStories() {
        nodes.forEach((n, i) => { n.btn.querySelector('.story-name').textContent = STORIES[i].title[lang]; });
        nowEl.textContent = STORIES[Math.max(0, front)].title[lang];
        if (theater.open) document.getElementById('thTitle').textContent = STORIES[playing].title[lang];
    }

    const spinTo = (i) => { goal += wrap(i - goal, N); };
    const turn = (d) => { touched = true; goal = Math.round(goal) + d; chime([440.0]); };

    /* الحكاية اللي قدام بس هي اللي بتشتغل معاينة من غير صوت */
    function setFront(i) {
        if (i === front) return;
        if (front >= 0 && nodes[front].video) { nodes[front].video.pause(); nodes[front].video.classList.remove('on'); }
        front = i;
        nowEl.textContent = STORIES[i].title[lang];
        const n = nodes[i], src = parseVideo(STORIES[i].url);
        if (still || lite || src.type !== 'mp4') return;
        if (!n.video) {
            const v = n.video = document.createElement('video');
            v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none'; v.tabIndex = -1;
            v.setAttribute('aria-hidden', 'true');
            v.addEventListener('playing', () => v.classList.add('on'));
            v.src = src.src;
            n.box.querySelector('.story-sheen').before(v);
        }
        preview();
    }
    function preview() {
        const v = front >= 0 && nodes[front].video;
        if (!v) return;
        if (live && !theater.open && !document.hidden) v.play().catch(() => { }); else v.pause();
    }

    function drawOrbit(t) {
        const W = scene.clientWidth, H = scene.clientHeight;
        if (!W) return;
        const Rx = Math.min(W * (W < 820 ? .5 : .33), H * .78), Rz = H * .56, open = 1 - Math.pow(1 - enter, 3);
        nodes.forEach((n, i) => {
            const d = wrap(i - rot, N), a = d / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), f = Math.max(0, 1 - Math.abs(d) * 1.6);
            const x = s * Rx * open + px * -14 * c, y = -(1 - c) * H * .055 + H * .02 + Math.sin(t * 1.3 + i * 1.7) * 6 + (1 - open) * H * .16, z = (c - .62) * Rz;
            n.btn.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateY(${(s * 40 + px * 9 * f + (1 - open) * 70).toFixed(2)}deg) rotateX(${(-py * 6 * f).toFixed(2)}deg) scale(${(.84 + .16 * (c + 1) / 2).toFixed(4)})`;
            n.btn.style.opacity = enter < 1 ? open.toFixed(3) : '';
            n.btn.style.zIndex = String(Math.round(100 + c * 50));
            n.box.style.setProperty('--shade', ((1 - c) * .33).toFixed(3));
            n.box.style.setProperty('--front', f.toFixed(3));
            n.box.style.setProperty('--glow', f.toFixed(3));
            n.box.style.setProperty('--sheen', (d * 2.4 + px * .5).toFixed(3));
        });
        tree.style.transform = `translateZ(-40px) rotateY(${(Math.sin(rot / N * Math.PI * 2) * 13 + px * 6).toFixed(2)}deg)`;
    }

    function orbitFrame(now) {
        if (!live) return;
        const dt = Math.min(.05, (now - last) / 1000 || .016);
        last = now;
        if (!drag) {
            /* زنبرك ناعم من غير هزة */
            const w = 6.2, n = Math.ceil(dt / .008), h = dt / n;
            for (let k = 0; k < n; k++) { vel += (w * w * (goal - rot) - 2 * w * vel) * h; rot += vel * h; }
            if (still) { rot = goal; vel = 0; }
            idle += dt;
            if (!touched && !still && !theater.open && idle > 5) { goal = Math.round(goal) + 1; idle = 0; }
        }
        enter = Math.min(1, enter + dt / 1.3);
        px += (tx - px) * (1 - Math.exp(-dt * 5)); py += (ty - py) * (1 - Math.exp(-dt * 5));
        drawOrbit(still ? 0 : now / 1000);
        const f = ((Math.round(rot) % N) + N) % N;
        if (Math.abs(rot - Math.round(rot)) < .12 && Math.abs(vel) < 1) setFront(f);
        requestAnimationFrame(orbitFrame);
    }

    scene.addEventListener('pointerdown', (e) => { moved = false; if (e.button) return; drag = { x: e.clientX, y: e.clientY, r: rot, px: e.clientX, t: e.timeStamp }; vel = 0; });
    window.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'mouse') { tx = (e.clientX / innerWidth - .5) * 2; ty = (e.clientY / innerHeight - .5) * 2; }
        if (!drag) return;
        const dx = e.clientX - drag.x;
        if (!moved && Math.abs(dx) < 7) return;
        moved = touched = true;
        scene.classList.add('drag');
        const unit = Math.min(scene.clientWidth * .5, 420), dtm = Math.max(.004, (e.timeStamp - drag.t) / 1000);
        vel = vel * .6 + (-(e.clientX - drag.px) / unit / dtm) * .4;
        drag.px = e.clientX; drag.t = e.timeStamp;
        rot = drag.r - dx / unit;
    });
    const drop = () => {
        if (!drag) return;
        drag = null;
        scene.classList.remove('drag');
        vel = Math.max(-9, Math.min(9, vel));
        goal = moved ? Math.round(rot + vel * .16) : goal;
    };
    window.addEventListener('pointerup', drop);
    window.addEventListener('pointercancel', drop);
    document.getElementById('orbitPrev').addEventListener('click', () => turn(-1));
    document.getElementById('orbitNext').addEventListener('click', () => turn(1));
    orbit.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        turn(e.key === 'ArrowRight' ? 1 : -1);
        if (document.activeElement.classList.contains('story')) nodes[((goal % N) + N) % N].btn.focus({ preventScroll: true });
    });
    document.addEventListener('visibilitychange', preview);
    new IntersectionObserver((es) => {
        const on = es[es.length - 1].isIntersecting;
        if (on === live) return;
        live = on;
        preview();
        if (live) { last = performance.now(); requestAnimationFrame(orbitFrame); }
    }).observe(scene);

    /* ---------- المسرح ---------- */
    let playing = 0, busy = false;

    function mountVideo(i) {
        const item = STORIES[i], v = parseVideo(item.url);
        thScreen.replaceChildren();
        document.getElementById('thTitle').textContent = item.title[lang];
        document.getElementById('thCover').textContent = item.title[lang];
        thCard.style.setProperty('--tone', tone(item));
        document.getElementById('thNext').classList.remove('th-next-hint');
        if (v.type === 'youtube') {
            const f = document.createElement('iframe');
            f.src = `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0`;
            f.title = item.title[lang]; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true;
            thCard.style.setProperty('--a', 'calc(16 / 9)');
            thScreen.append(f);
            return null;
        }
        const el = document.createElement('video');
        el.poster = poster(item); el.controls = true; el.playsInline = true; el.preload = 'auto'; el.src = v.src;
        el.addEventListener('loadedmetadata', () => { if (el.videoWidth) thCard.style.setProperty('--a', `calc(${el.videoWidth} / ${el.videoHeight})`); });
        el.addEventListener('ended', () => { chime([523.25, 659.25, 783.99]); addStar(thCard); document.getElementById('thNext').classList.add('th-next-hint'); });
        thScreen.append(el);
        return el;
    }

    const fromRect = (btn) => {
        const a = btn.getBoundingClientRect(), b = thCard.getBoundingClientRect();
        return `translate3d(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px,0) scale(${a.height / b.height})`;
    };

    function openStory(i, btn) {
        if (busy) return;
        playing = i;
        chime([392.0, 523.25]);
        burstStars(btn);
        theater.classList.remove('shut');
        theater.showModal();
        const el = mountVideo(i);
        preview();
        if (el) el.play().catch(() => { });
        if (still) return;
        btn.style.visibility = 'hidden';
        const at = fromRect(btn);
        thCard.animate([
            { transform: `${at} rotateY(0deg)`, offset: 0 },
            { transform: `${at} rotateY(-60deg)`, offset: .14, easing: 'cubic-bezier(.3,.1,.2,1)' },
            { transform: 'translate3d(0,-2%,160px) scale(1) rotateY(-330deg)', offset: .82, easing: 'cubic-bezier(.3,.6,.3,1)' },
            { transform: 'translate3d(0,0,0) scale(1) rotateY(-360deg)', offset: 1 }
        ], { duration: 1250, easing: 'ease-in', fill: 'backwards' });
    }

    function swap(d) {
        if (busy) return;
        busy = true;
        nodes[playing].btn.style.visibility = '';
        const go = () => { playing = (playing + d + N) % N; spinTo(playing); const el = mountVideo(playing); if (el) el.play().catch(() => { }); };
        chime([440.0, 554.37]);
        if (still) { go(); busy = false; return; }
        thCard.animate([{ transform: 'rotateY(0)' }, { transform: `translateZ(-220px) rotateY(${-d * 180}deg)` }], { duration: 380, easing: 'cubic-bezier(.5,0,.8,.5)' }).finished.then(() => {
            go();
            return thCard.animate([{ transform: `translateZ(-220px) rotateY(${-d * 180}deg)` }, { transform: `rotateY(${-d * 360}deg)` }], { duration: 560, easing: 'cubic-bezier(.2,.7,.2,1)' }).finished;
        }).catch(() => { }).then(() => { busy = false; });
    }

    function closeStory() {
        if (busy || !theater.open) return;
        thScreen.querySelector('video')?.pause();
        const btn = nodes[playing].btn, done = () => {
            theater.close(); theater.classList.remove('shut'); thScreen.replaceChildren();
            nodes.forEach((n) => { n.btn.style.visibility = ''; });
            busy = false; preview(); btn.focus({ preventScroll: true });
        };
        if (still) return done();
        busy = true;
        theater.classList.add('shut');
        thCard.animate([{ transform: 'rotateY(0)' }, { transform: `${fromRect(btn)} rotateY(360deg)` }], { duration: 620, easing: 'cubic-bezier(.5,0,.25,1)', fill: 'forwards' }).finished.then((an) => { done(); an.cancel(); }, done);
    }
    document.getElementById('thClose').addEventListener('click', closeStory);
    document.getElementById('thPrev').addEventListener('click', () => swap(-1));
    document.getElementById('thNext').addEventListener('click', () => swap(1));
    theater.addEventListener('cancel', (e) => { e.preventDefault(); closeStory(); });
    theater.addEventListener('click', (e) => { if (e.target === theater || e.target.classList.contains('th-stage')) closeStory(); });

    function setLang(nextLang) {
        lang = nextLang === 'ar' ? 'ar' : 'en';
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

        renameStories();
    }

    soundToggle?.addEventListener('click', () => {
        soundOn = !soundOn;
        soundToggle.setAttribute('aria-pressed', String(soundOn));
        if (soundOn) chime([523.25, 659.25]);
    });

    document.querySelectorAll('.lsw button').forEach((btn) => {
        btn.addEventListener('click', () => setLang(btn.dataset.l));
    });

    let savedLang = 'en';
    try {
        savedLang = localStorage.getItem('roots-lang') || 'en';
    } catch (_) { }
    lang = savedLang === 'ar' ? 'ar' : 'en';

    buildOrbit();
    setLang(lang);
})();