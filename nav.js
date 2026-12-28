/* الناف بار: فتح القايمة على الموبايل، والظل مع النزول، والصفحة الحالية */
(() => {
    const bar = document.querySelector('.nb');
    if (!bar) return;
    const burger = bar.querySelector('.nb-burger');
    const links = Array.from(bar.querySelectorAll('#nav a'));

    const setOpen = (open) => {
        bar.classList.toggle('is-open', open);
        burger.setAttribute('aria-expanded', String(open));
    };

    burger.addEventListener('click', () => setOpen(!bar.classList.contains('is-open')));
    bar.querySelectorAll('.nb-menu a, .nb-cta').forEach((a) => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('click', (e) => { if (!bar.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape' || !bar.classList.contains('is-open')) return;
        setOpen(false);
        burger.focus();
    });
    window.matchMedia('(min-width: 1121px)').addEventListener('change', () => setOpen(false));

    const onScroll = () => bar.classList.toggle('is-scrolled', window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // الصفحة الرئيسية بتبدّل أقسامها من الرابط، فبنحدّث الرابط الحالي لقارئ الشاشة كمان
    const syncCurrent = () => links.forEach((a) => {
        if (a.classList.contains('on')) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
    });
    window.addEventListener('hashchange', () => setTimeout(syncCurrent, 0));
    setTimeout(syncCurrent, 0);
})();
