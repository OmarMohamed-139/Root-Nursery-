(function () {
    const titles = {
        ar: 'البرامج التعليمية والأعمار | حضانة Roots',
        en: 'Programs & Age Groups | Roots Nursery'
    };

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

    /* تصفية البرامج حسب الفئة العمرية */
    const filterButtons = Array.from(document.querySelectorAll('.prog-filter-btn'));
    const programCards = Array.from(document.querySelectorAll('.prog-card'));
    const tableRows = Array.from(document.querySelectorAll('.prog-compare-section tbody tr'));

    function revealMatchingCards() {
        programCards.forEach((card, idx) => {
            if (card.classList.contains('is-hidden')) {
                card.classList.remove('is-visible');
                return;
            }
            setTimeout(() => {
                card.classList.add('is-visible');
            }, idx * 70);
        });
    }

    function applyAgeFilter(ageGroup) {
        filterButtons.forEach((btn) => {
            const isSelected = btn.dataset.age === ageGroup;
            btn.classList.toggle('on', isSelected);
            btn.setAttribute('aria-pressed', String(isSelected));
        });

        programCards.forEach((card) => {
            const match = ageGroup === 'all' || card.dataset.age === ageGroup;
            card.classList.toggle('is-hidden', !match);
            card.classList.remove('is-visible');
        });

        tableRows.forEach((row, idx) => {
            const cardAge = programCards[idx] ? programCards[idx].dataset.age : 'all';
            const match = ageGroup === 'all' || cardAge === ageGroup;
            row.style.display = match ? '' : 'none';
        });

        requestAnimationFrame(revealMatchingCards);
    }

    filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            applyAgeFilter(btn.dataset.age || 'all');
        });
    });

    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || !('IntersectionObserver' in window)) {
        programCards.forEach((card) => card.classList.add('is-visible'));
    } else {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting && !entry.target.classList.contains('is-hidden')) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12 }
        );

        programCards.forEach((card) => observer.observe(card));
        setTimeout(() => {
            programCards.forEach((card) => {
                if (!card.classList.contains('is-hidden')) {
                    card.classList.add('is-visible');
                }
            });
        }, 350);
    }
})();
