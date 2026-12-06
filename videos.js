(function () {
    const STORIES = [
        {
            id: 'luma-english',
            tone: 'teal',
            glyph: 'Aa',
            pos: { x: 15, y: 27 },
            url: 'https://res.cloudinary.com/hhsruuab/video/upload/v1796598049/Learn_English_with_Luma_english_learnenglish_education_trending_viral_aivideo_aishorts.mp4',
            title: { ar: 'تعلّم الإنجليزية مع لوما', en: 'Learn English with Luma' }
        },
        {
            id: 'cute-animals',
            tone: 'red',
            glyph: '🐾',
            pos: { x: 15, y: 74 },
            url: 'https://res.cloudinary.com/hhsruuab/video/upload/v1796598050/Learn_English_with_Cute_Animals___What_Is_This____AI_Kids_Learning_Video_canoodle_funkidsenglish.mp4',
            title: { ar: 'ما هذا؟ مع الحيوانات اللطيفة', en: 'What Is This? Cute Animals' }
        },
        {
            id: 'magic-story-world',
            tone: 'teal',
            glyph: '✨',
            pos: { x: 85, y: 27 },
            url: 'https://res.cloudinary.com/hhsruuab/video/upload/v1796598164/gemini_generated_video_647ca517.mp4',
            title: { ar: 'عالم الحكايات السحري', en: 'Magic Story World' }
        },
        {
            id: 'english-adventure',
            tone: 'gold',
            glyph: '♪',
            pos: { x: 85, y: 74 },
            url: 'https://res.cloudinary.com/hhsruuab/video/upload/v1796598178/Learn_English_Educational_Video._english_learnenglish_education_ai_viral_trending.mp4',
            title: { ar: 'مغامرة الإنجليزية والذكاء', en: 'Smart English Adventure' }
        }
    ];

    const titles = {
        ar: 'شجرة الحكايات | حضانة Roots',
        en: 'Story Tree | Roots Nursery'
    };

    const STAR_KEY = 'roots-tree-stars';
    const fruitsLayer = document.getElementById('fruitsLayer');
    const heartLens = document.getElementById('heartLens');
    const heartScreen = document.getElementById('heartScreen');
    const starCountEl = document.getElementById('starCount');
    const starJar = starCountEl?.closest('.star-jar');
    const soundToggle = document.getElementById('soundToggle');
    const burstLayer = document.getElementById('burstLayer');

    let lang = 'en';
    let activeId = STORIES[0]?.id || null;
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
            burstLayer.appendChild(star);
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

    function mountStoryVideo(item, autoplay) {
        if (!heartScreen) return;
        heartScreen.replaceChildren();
        const parsed = parseVideo(item.url);

        if (parsed.type === 'youtube') {
            const iframe = document.createElement('iframe');
            iframe.src = `https://www.youtube-nocookie.com/embed/${parsed.id}?autoplay=${autoplay ? 1 : 0}&rel=0`;
            iframe.title = item.title[lang];
            iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
            iframe.allowFullscreen = true;
            heartScreen.appendChild(iframe);
        } else {
            const video = document.createElement('video');
            video.src = parsed.src;
            video.controls = true;
            video.playsInline = true;
            video.preload = 'metadata';
            if (autoplay) video.autoplay = true;
            video.addEventListener('ended', () => {
                chime([523.25, 659.25, 783.99]);
                addStar(heartLens);
            });
            heartScreen.appendChild(video);
        }
    }

    function openStory(item, autoplay, triggerEl) {
        activeId = item.id;
        mountStoryVideo(item, autoplay);

        if (heartLens) {
            heartLens.classList.remove('is-bloom');
            void heartLens.offsetWidth;
            heartLens.classList.add('is-bloom');
        }

        fruitsLayer?.querySelectorAll('.fruit').forEach((node) => {
            node.classList.toggle('is-active', node.dataset.id === item.id);
        });

        if (autoplay) {
            chime([392.0, 523.25]);
            burstStars(triggerEl);
        }
    }

    function renderFruits() {
        if (!fruitsLayer) return;
        fruitsLayer.replaceChildren();

        STORIES.forEach((item, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `fruit tone-${item.tone || 'gold'}`;
            btn.dataset.id = item.id;
            btn.style.setProperty('--x', `${item.pos.x}%`);
            btn.style.setProperty('--y', `${item.pos.y}%`);
            btn.style.setProperty('--delay', `${-idx * 1.1}s`);
            if (item.id === activeId) btn.classList.add('is-active');

            const orb = document.createElement('span');
            orb.className = 'fruit-orb';

            const parsed = parseVideo(item.url);
            if (parsed.type === 'mp4') {
                const preview = document.createElement('video');
                preview.src = `${parsed.src}#t=0.5`;
                preview.muted = true;
                preview.playsInline = true;
                preview.preload = 'metadata';
                orb.appendChild(preview);
            } else {
                const img = document.createElement('img');
                img.src = `https://i.ytimg.com/vi/${parsed.id}/hqdefault.jpg`;
                img.alt = item.title[lang];
                img.loading = 'lazy';
                img.onerror = () => img.remove();
                orb.appendChild(img);
            }

            const glyph = document.createElement('span');
            glyph.className = 'fruit-glyph';
            glyph.textContent = item.glyph;
            glyph.setAttribute('aria-hidden', 'true');
            orb.appendChild(glyph);

            const name = document.createElement('span');
            name.className = 'fruit-name';
            name.textContent = item.title[lang];

            btn.append(orb, name);
            btn.addEventListener('click', () => openStory(item, true, btn));
            fruitsLayer.appendChild(btn);
        });
    }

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

        renderFruits();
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

    if (STORIES[0]) openStory(STORIES[0], false, null);
    setLang(lang);
})();