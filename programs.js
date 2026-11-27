(function () {
    const titles = {
        ar: 'البرامج التعليمية والأعمار | حضانة Roots',
        en: 'Programs & Age Groups | Roots Nursery'
    };

    function setLang(lang) {
        const html = document.documentElement;
        html.lang = lang;
        html.dir = lang === 'ar' ? 'rtl' : 'ltr';
        document.title = titles[lang] || titles.ar;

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

    /* تصفية البرامج حسب الفئة العمرية */
    const filterButtons = Array.from(document.querySelectorAll('.prog-filter-btn'));
    const programCards = Array.from(document.querySelectorAll('.prog-card'));
    const tableRows = Array.from(document.querySelectorAll('.prog-compare-section tbody tr'));

    function applyAgeFilter(ageGroup) {
        filterButtons.forEach((btn) => {
            const isSelected = btn.dataset.age === ageGroup;
            btn.classList.toggle('on', isSelected);
            btn.setAttribute('aria-pressed', String(isSelected));
        });

        programCards.forEach((card) => {
            const match = ageGroup === 'all' || card.dataset.age === ageGroup;
            card.classList.toggle('is-hidden', !match);
        });

        tableRows.forEach((row, idx) => {
            const cardAge = programCards[idx] ? programCards[idx].dataset.age : 'all';
            const match = ageGroup === 'all' || cardAge === ageGroup;
            row.style.display = match ? '' : 'none';
        });
    }

    filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            applyAgeFilter(btn.dataset.age || 'all');
        });
    });
})();