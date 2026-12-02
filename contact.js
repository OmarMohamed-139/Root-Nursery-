(function () {
    const WHATSAPP_NUMBER = '972592998887';
    const WHATSAPP_DISPLAY = '+972 592 998 887';
    const NURSERY_EMAIL = 'roots.private.school@outlook.com';
    const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${encodeURIComponent(NURSERY_EMAIL)}`;
    const STORAGE_KEY = 'roots-contact-draft-v1';

    const NAME_REGEX = /^[\u0600-\u06FFa-zA-Z\s'-]{2,80}$/;
    const PHONE_REGEX = /^\+?[0-9\s()-]{7,20}$/;
    const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    const titles = {
        ar: 'القبول والتواصل | حضانة Roots',
        en: 'Admissions & Contact | Roots Nursery'
    };

    const i18nUI = {
        en: {
            placeholders: {
                childName: "Enter child's full name (letters only)",
                nationality: 'Enter Nationality',
                previousNursery: 'Enter school name',
                languagesSpoken: 'e.g. Arabic, English',
                transferReason: 'Enter your reason (optional)',
                parentName: 'Enter parent or guardian full name',
                phoneNum: '+972 592 998 887',
                parentEmail: 'name@example.com',
                homeAddress: 'Enter residential address',
                admNotes: 'Enter notes, allergies, or questions'
            },
            options: {
                selectDefault: 'Select',
                age1_2: '1–2 (Toddlers)',
                age2_3: '2–3 (Pre-School)',
                age3_5: '3–5 (Kindergarten)',
                sessionMorning: 'Morning (7:30 AM - 12:00 PM)',
                sessionFull: 'Full Day (7:30 AM - 4:00 PM)'
            },
            errors: {
                childNameInvalid: 'Please enter a valid child name (at least 2 letters, no numbers).',
                parentNameRequired: 'Parent / Guardian name is required.',
                parentNameInvalid: 'Please enter a valid name (at least 2 letters, no numbers).',
                phoneRequired: 'Phone / WhatsApp number is required.',
                phoneInvalid: 'Please enter a valid phone number (7 to 15 digits).',
                emailInvalid: 'Please enter a valid email address (e.g. name@example.com).',
                pastDate: 'Visit date cannot be in the past.',
                declarationRequired: 'Please check the declaration box before submitting.'
            },
            subtabs: {
                intro: {
                    title: 'Introduction to Roots Nursery',
                    desc: 'Roots Nursery blends nurturing care, modern Montessori & AI-supported learning, and bilingual foundations from ages 1 to 5.'
                },
                process: {
                    title: 'Admissions Process',
                    desc: '1) Complete the application steps below, 2) Book a campus tour, 3) Meet our admissions team and finalize enrollment.'
                },
                tour: {
                    title: 'Book A Tour',
                    desc: 'Select your preferred visit date and morning or full-day session in the Additional Information step below.'
                },
                fees: {
                    title: 'Tuition & Fees',
                    desc: 'Tuition varies by age group and session timing. Submit your inquiry or message us directly for full fee details.'
                },
                inquire: {
                    title: 'Inquire Directly',
                    desc: 'Send your application or question via WhatsApp (+972 592 998 887) or Email (roots.private.school@outlook.com).'
                }
            }
        },
        ar: {
            placeholders: {
                childName: 'أدخل الاسم الكامل للطفل (حروف فقط)',
                nationality: 'أدخل الجنسية',
                previousNursery: 'أدخل اسم الحضانة أو الروضة السابقة',
                languagesSpoken: 'مثال: العربية، الإنجليزية',
                transferReason: 'اذكر سبب الانتقال إن وجد',
                parentName: 'أدخل اسم ولي الأمر الكامل',
                phoneNum: '+972 592 998 887',
                parentEmail: 'name@example.com',
                homeAddress: 'أدخل العنوان السكني',
                admNotes: 'أدخل أي ملاحظات أو حساسية أو استفسارات'
            },
            options: {
                selectDefault: 'اختر',
                age1_2: 'من سنة إلى سنتين (الحضانات الصغرى)',
                age2_3: 'من 2 إلى 3 سنوات (ما قبل التمهيدي)',
                age3_5: 'من 3 إلى 5 سنوات (الروضة)',
                sessionMorning: 'فترة صباحية (7:30 ص – 12:00 م)',
                sessionFull: 'يوم كامل (7:30 ص – 4:00 م)'
            },
            errors: {
                childNameInvalid: 'يرجى إدخال اسم طفل صحيح (حرفان على الأقل بدون أرقام).',
                parentNameRequired: 'اسم ولي الأمر مطلوب.',
                parentNameInvalid: 'يرجى إدخال اسم صحيح (حرفان على الأقل بدون أرقام).',
                phoneRequired: 'رقم الهاتف / واتساب مطلوب.',
                phoneInvalid: 'يرجى إدخال رقم هاتف صحيح (من 7 إلى 15 رقمًا).',
                emailInvalid: 'يرجى إدخال بريد إلكتروني صحيح (مثال: name@example.com).',
                pastDate: 'لا يمكن اختيار تاريخ زيارة في الماضي.',
                declarationRequired: 'يرجى تأكيد مربع الإقرار قبل إرسال الطلب.'
            },
            subtabs: {
                intro: {
                    title: 'مقدمة عن حضانة Roots',
                    desc: 'تجمع حضانة Roots بين الرعاية الدافئة والتربية الحديثة والذكاء الاصطناعي والتأسيس ثنائي اللغة للأطفال من عمر سنة إلى 5 سنوات.'
                },
                process: {
                    title: 'آلية القبول والتسجيل',
                    desc: '1) تعبئة خطوات نموذج التقديم بالأسفل، 2) حجز زيارة تعريفية للحضانة، 3) التواصل مع فريق القبول لإتمام التسجيل.'
                },
                tour: {
                    title: 'حجز زيارة تعريفية',
                    desc: 'حدد موعد الزيارة المفضل والفترة المناسبة في خطوة معلومات إضافية بالأسفل أو أرسل طلبك مباشرة.'
                },
                fees: {
                    title: 'الرسوم الدراسية',
                    desc: 'تختلف الرسوم حسب الفئة العمرية ونظام الدوام. أرسل استفسارك أو تواصل معنا لمعرفة التفاصيل الكاملة.'
                },
                inquire: {
                    title: 'استفسر وتواصل مباشرة',
                    desc: 'يمكنك إرسال طلبك أو استفسارك عبر واتساب (+972 592 998 887) أو البريد الإلكتروني (roots.private.school@outlook.com).'
                }
            }
        }
    };

    const steps = Array.from(document.querySelectorAll('.ct-step'));
    const panels = Array.from(document.querySelectorAll('.ct-panel'));
    const subtabs = Array.from(document.querySelectorAll('.ct-subnav-list a'));
    const subtabInfoBox = document.getElementById('subtabInfoBox');
    const subtabInfoTitle = document.getElementById('subtabInfoTitle');
    const subtabInfoDesc = document.getElementById('subtabInfoDesc');
    const returnToFormBtn = document.getElementById('returnToFormBtn');
    const headerBookTourBtn = document.getElementById('headerBookTourBtn');
    const prevStepBtn = document.getElementById('prevStepBtn');
    const nextStepBtn = document.getElementById('nextStepBtn');
    const clearFormBtn = document.getElementById('clearFormBtn');
    const admissionsForm = document.getElementById('admissionsForm');
    const admStatus = document.getElementById('admStatus');
    const sendWhatsappBtn = document.getElementById('sendWhatsappBtn');
    const sendEmailBtn = document.getElementById('sendEmailBtn');
    const summaryEl = document.getElementById('ctSummary');

    let currentStep = 0;
    let activeSubtab = 'form';

    function isEnglish() {
        return document.documentElement.lang === 'en';
    }

    function setFieldError(fieldId, message) {
        const inputEl = document.getElementById(fieldId);
        const errEl = document.getElementById(`err-${fieldId}`);
        const wrapper = inputEl?.closest('.ct-field');

        if (errEl) errEl.textContent = message || '';
        if (wrapper) wrapper.classList.toggle('is-invalid', Boolean(message));
        if (inputEl) inputEl.setAttribute('aria-invalid', message ? 'true' : 'false');
    }

    function clearAllFieldErrors() {
        [
            'childName', 'childAge', 'nationality', 'previousNursery', 'languagesSpoken',
            'transferReason', 'parentName', 'phoneNum', 'parentEmail', 'homeAddress',
            'visitDate', 'sessionTime', 'admNotes', 'confirmAccuracy'
        ].forEach((id) => setFieldError(id, ''));
    }

    function getTodayIsoDate() {
        const now = new Date();
        const yyyy = now.getFullYear();
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const dd = String(now.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    }

    function validateField(fieldId, data) {
        const errs = (isEnglish() ? i18nUI.en : i18nUI.ar).errors;
        const d = data || getFormData();

        if (fieldId === 'childName') {
            if (d.childName && !NAME_REGEX.test(d.childName)) {
                setFieldError('childName', errs.childNameInvalid);
                return false;
            }
            setFieldError('childName', '');
            return true;
        }

        if (fieldId === 'parentName') {
            if (!d.parentName) {
                setFieldError('parentName', errs.parentNameRequired);
                return false;
            }
            if (!NAME_REGEX.test(d.parentName)) {
                setFieldError('parentName', errs.parentNameInvalid);
                return false;
            }
            setFieldError('parentName', '');
            return true;
        }

        if (fieldId === 'phoneNum') {
            const digitsCount = (d.phoneNum.match(/\d/g) || []).length;
            if (!d.phoneNum) {
                setFieldError('phoneNum', errs.phoneRequired);
                return false;
            }
            if (!PHONE_REGEX.test(d.phoneNum) || digitsCount < 7 || digitsCount > 15) {
                setFieldError('phoneNum', errs.phoneInvalid);
                return false;
            }
            setFieldError('phoneNum', '');
            return true;
        }

        if (fieldId === 'parentEmail') {
            if (d.parentEmail && !EMAIL_REGEX.test(d.parentEmail)) {
                setFieldError('parentEmail', errs.emailInvalid);
                return false;
            }
            setFieldError('parentEmail', '');
            return true;
        }

        if (fieldId === 'visitDate') {
            if (d.visitDate && d.visitDate < getTodayIsoDate()) {
                setFieldError('visitDate', errs.pastDate);
                return false;
            }
            setFieldError('visitDate', '');
            return true;
        }

        if (fieldId === 'confirmAccuracy') {
            const checked = Boolean(document.getElementById('confirmAccuracy')?.checked);
            if (!checked) {
                setFieldError('confirmAccuracy', errs.declarationRequired);
                return false;
            }
            setFieldError('confirmAccuracy', '');
            return true;
        }

        return true;
    }

    function validateStep(stepIdx, focusFirstInvalid) {
        const data = getFormData();
        const stepFields = {
            0: ['childName'],
            1: ['parentName', 'phoneNum', 'parentEmail'],
            2: ['visitDate'],
            3: ['confirmAccuracy']
        };

        const fields = stepFields[stepIdx] || [];
        let firstInvalidId = null;

        fields.forEach((id) => {
            const ok = validateField(id, data);
            if (!ok && !firstInvalidId) {
                firstInvalidId = id;
            }
        });

        if (firstInvalidId && focusFirstInvalid) {
            document.getElementById(firstInvalidId)?.focus();
        }
        return !firstInvalidId;
    }

    function validateAllSteps() {
        const order = [0, 1, 2, 3];
        for (const stepIdx of order) {
            if (!validateStep(stepIdx, false)) {
                setStep(stepIdx);
                validateStep(stepIdx, true);
                const isEn = isEnglish();
                setStatus(
                    isEn
                        ? 'Please fix the highlighted fields before submitting.'
                        : 'يرجى تصحيح الحقول المحددة قبل إرسال الطلب.',
                    'is-error'
                );
                return false;
            }
        }
        return true;
    }

    function applyLocalizedFormUI(lang) {
        const pack = i18nUI[lang] || i18nUI.en;

        Object.entries(pack.placeholders).forEach(([id, text]) => {
            const el = document.getElementById(id);
            if (el) el.placeholder = text;
        });

        document.querySelectorAll('[data-i18n-opt]').forEach((opt) => {
            const key = opt.getAttribute('data-i18n-opt');
            if (key && pack.options[key]) {
                opt.textContent = pack.options[key];
            }
        });

        updateSubtabInfoCard(activeSubtab, lang);
        renderSummary();
    }

    function updateSubtabInfoCard(tabKey, lang) {
        const activeLang = lang || (isEnglish() ? 'en' : 'ar');
        const pack = i18nUI[activeLang] || i18nUI.en;
        const info = pack.subtabs[tabKey];

        if (!subtabInfoBox || !subtabInfoTitle || !subtabInfoDesc) return;

        if (!info || tabKey === 'form') {
            subtabInfoBox.classList.remove('is-open');
            return;
        }

        subtabInfoTitle.textContent = info.title;
        subtabInfoDesc.textContent = info.desc;
        subtabInfoBox.classList.add('is-open');
    }

    function setActiveSubtab(tabKey) {
        activeSubtab = tabKey || 'form';
        subtabs.forEach((a) => {
            const isMatch = a.dataset.subtab === activeSubtab;
            a.classList.toggle('on', isMatch);
            if (isMatch) {
                a.setAttribute('aria-current', 'page');
            } else {
                a.removeAttribute('aria-current');
            }
        });
        updateSubtabInfoCard(activeSubtab);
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

        applyLocalizedFormUI(lang);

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

    function getFormData() {
        return {
            childName: document.getElementById('childName')?.value.trim() || '',
            childAge: document.getElementById('childAge')?.value.trim() || '',
            nationality: document.getElementById('nationality')?.value.trim() || '',
            previousNursery: document.getElementById('previousNursery')?.value.trim() || '',
            languagesSpoken: document.getElementById('languagesSpoken')?.value.trim() || '',
            transferReason: document.getElementById('transferReason')?.value.trim() || '',
            parentName: document.getElementById('parentName')?.value.trim() || '',
            phoneNum: document.getElementById('phoneNum')?.value.trim() || '',
            parentEmail: document.getElementById('parentEmail')?.value.trim() || '',
            homeAddress: document.getElementById('homeAddress')?.value.trim() || '',
            visitDate: document.getElementById('visitDate')?.value.trim() || '',
            sessionTime: document.getElementById('sessionTime')?.value.trim() || '',
            admNotes: document.getElementById('admNotes')?.value.trim() || ''
        };
    }

    function saveDraft() {
        try {
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify(getFormData()));
        } catch (_) { }
    }

    function restoreDraft() {
        try {
            const raw = sessionStorage.getItem(STORAGE_KEY);
            if (!raw) return;
            const data = JSON.parse(raw);
            if (!data || typeof data !== 'object') return;
            Object.entries(data).forEach(([key, val]) => {
                const el = document.getElementById(key);
                if (el && typeof val === 'string') {
                    el.value = val;
                }
            });
        } catch (_) { }
    }

    function renderSummary() {
        if (!summaryEl) return;
        const isEn = isEnglish();
        const d = getFormData();
        const na = isEn ? 'Not provided' : 'غير مدخل';

        summaryEl.textContent = isEn
            ? [
                `Child Name: ${d.childName || na}`,
                `Age Group: ${d.childAge || na}`,
                `Parent / Guardian: ${d.parentName || na}`,
                `Phone / WhatsApp: ${d.phoneNum || na}`,
                `Parent Email: ${d.parentEmail || na}`,
                `Preferred Visit Date: ${d.visitDate || na}`,
                `Preferred Session: ${d.sessionTime || na}`
            ].join('\n')
            : [
                `اسم الطفل: ${d.childName || na}`,
                `الفئة العمرية: ${d.childAge || na}`,
                `ولي الأمر: ${d.parentName || na}`,
                `الهاتف / واتساب: ${d.phoneNum || na}`,
                `بريد ولي الأمر: ${d.parentEmail || na}`,
                `موعد الزيارة: ${d.visitDate || na}`,
                `الفترة المفضلة: ${d.sessionTime || na}`
            ].join('\n');
    }

    function setStep(stepIdx) {
        const maxIdx = panels.length - 1;
        currentStep = Math.max(0, Math.min(maxIdx, stepIdx));

        steps.forEach((btn, idx) => {
            const active = idx === currentStep;
            btn.classList.toggle('is-active', active);
            btn.classList.toggle('is-done', idx < currentStep);
            btn.setAttribute('aria-selected', String(active));
        });

        panels.forEach((panel, idx) => {
            panel.classList.toggle('is-active', idx === currentStep);
        });

        if (prevStepBtn) prevStepBtn.disabled = currentStep === 0;
        if (nextStepBtn) nextStepBtn.disabled = currentStep === maxIdx;

        renderSummary();
    }

    steps.forEach((btn, idx) => {
        btn.addEventListener('click', () => {
            setActiveSubtab('form');
            setStep(idx);
        });
    });

    subtabs.forEach((link) => {
        link.addEventListener('click', (e) => {
            const tabKey = link.dataset.subtab || 'form';
            if (tabKey === 'form') {
                e.preventDefault();
                setActiveSubtab('form');
                setStep(0);
                document.getElementById('application-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            } else if (tabKey === 'tour') {
                e.preventDefault();
                setActiveSubtab('tour');
                setStep(2);
                document.getElementById('application-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            } else if (tabKey === 'inquire') {
                setActiveSubtab('inquire');
            } else {
                e.preventDefault();
                setActiveSubtab(tabKey);
                subtabInfoBox?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        });
    });

    returnToFormBtn?.addEventListener('click', () => {
        setActiveSubtab('form');
        document.getElementById('application-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    headerBookTourBtn?.addEventListener('click', (e) => {
        e.preventDefault();
        setActiveSubtab('tour');
        setStep(2);
        document.getElementById('application-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    prevStepBtn?.addEventListener('click', () => setStep(currentStep - 1));

    nextStepBtn?.addEventListener('click', () => {
        if (!validateStep(currentStep, true)) {
            setStatus(
                isEnglish()
                    ? 'Please complete or correct the required fields in this step.'
                    : 'يرجى استكمال أو تصحيح الحقول المطلوبة في هذه الخطوة.',
                'is-error'
            );
            return;
        }
        setStatus('', '');
        setStep(currentStep + 1);
    });

    ['childName', 'parentName', 'phoneNum', 'parentEmail', 'visitDate'].forEach((id) => {
        const el = document.getElementById(id);
        el?.addEventListener('input', () => {
            validateField(id);
        });
        el?.addEventListener('blur', () => {
            validateField(id);
        });
    });

    document.getElementById('confirmAccuracy')?.addEventListener('change', () => {
        validateField('confirmAccuracy');
    });

    admissionsForm?.addEventListener('input', () => {
        saveDraft();
        renderSummary();
    });

    clearFormBtn?.addEventListener('click', () => {
        admissionsForm?.reset();
        const checkbox = document.getElementById('confirmAccuracy');
        if (checkbox) checkbox.checked = true;
        clearAllFieldErrors();
        try {
            sessionStorage.removeItem(STORAGE_KEY);
        } catch (_) { }
        setStep(0);
        renderSummary();
        setStatus(
            isEnglish() ? 'All form fields have been cleared.' : 'تم مسح جميع حقول النموذج.',
            ''
        );
    });

    function setStatus(message, type) {
        if (!admStatus) return;
        admStatus.textContent = message;
        admStatus.classList.remove('is-error', 'is-success');
        if (type) admStatus.classList.add(type);
    }

    function buildMessage(data, isEn) {
        const lines = isEn
            ? [
                'Hello Roots Nursery, here is a new admissions / tour request:',
                data.childName ? `Child Name: ${data.childName}` : '',
                data.childAge ? `Age Group: ${data.childAge}` : '',
                data.nationality ? `Nationality: ${data.nationality}` : '',
                data.previousNursery ? `Previous School/Nursery: ${data.previousNursery}` : '',
                data.languagesSpoken ? `Languages Spoken: ${data.languagesSpoken}` : '',
                data.transferReason ? `Transfer Reason: ${data.transferReason}` : '',
                `Parent: ${data.parentName}`,
                `Phone: ${data.phoneNum}`,
                data.parentEmail ? `Parent Email: ${data.parentEmail}` : '',
                data.homeAddress ? `Address: ${data.homeAddress}` : '',
                data.visitDate ? `Preferred Visit Date: ${data.visitDate}` : '',
                data.sessionTime ? `Preferred Session: ${data.sessionTime}` : '',
                data.admNotes ? `Notes: ${data.admNotes}` : ''
            ]
            : [
                'مرحبًا حضانة Roots، هذا طلب قبول / زيارة جديد:',
                data.childName ? `اسم الطفل: ${data.childName}` : '',
                data.childAge ? `الفئة العمرية: ${data.childAge}` : '',
                data.nationality ? `الجنسية: ${data.nationality}` : '',
                data.previousNursery ? `الحضانة/المدرسة السابقة: ${data.previousNursery}` : '',
                data.languagesSpoken ? `اللغات: ${data.languagesSpoken}` : '',
                data.transferReason ? `سبب الانتقال: ${data.transferReason}` : '',
                `ولي الأمر: ${data.parentName}`,
                `الهاتف: ${data.phoneNum}`,
                data.parentEmail ? `بريد ولي الأمر: ${data.parentEmail}` : '',
                data.homeAddress ? `العنوان: ${data.homeAddress}` : '',
                data.visitDate ? `موعد الزيارة: ${data.visitDate}` : '',
                data.sessionTime ? `الفترة المفضلة: ${data.sessionTime}` : '',
                data.admNotes ? `ملاحظات: ${data.admNotes}` : ''
            ];

        return lines.filter(Boolean).join('\n');
    }

    function submitViaWhatsApp() {
        const isEn = isEnglish();
        if (!validateAllSteps()) return;
        const data = getFormData();

        const text = buildMessage(data, isEn);
        const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=` + encodeURIComponent(text);
        window.open(waUrl, '_blank', 'noopener,noreferrer');

        setStatus(
            isEn
                ? `WhatsApp request prepared. If it did not open, message ${WHATSAPP_DISPLAY}.`
                : `تم تجهيز طلب واتساب. إذا لم يفتح تلقائيًا يمكنك التواصل على ${WHATSAPP_DISPLAY}.`,
            'is-success'
        );
    }

    async function submitViaEmail() {
        const isEn = isEnglish();
        if (!validateAllSteps()) return;
        const data = getFormData();

        if (sendEmailBtn) sendEmailBtn.disabled = true;
        setStatus(isEn ? 'Sending your request...' : 'جاري إرسال طلبك...', '');

        const payload = {
            _subject: isEn
                ? `Roots Nursery Application - ${data.parentName} (${data.childAge || 'General'})`
                : `طلب قبول حضانة Roots - ${data.parentName} (${data.childAge || 'عام'})`,
            _template: 'table',
            _captcha: 'false',
            'Child Name / اسم الطفل': data.childName || '-',
            'Age Group / عمر الطفل': data.childAge || '-',
            'Nationality / الجنسية': data.nationality || '-',
            'Previous Nursery/School / السابق': data.previousNursery || '-',
            'Languages / اللغات': data.languagesSpoken || '-',
            'Transfer Reason / سبب الانتقال': data.transferReason || '-',
            'Parent Name / ولي الأمر': data.parentName,
            'Phone / رقم الهاتف': data.phoneNum,
            'Parent Email / بريد ولي الأمر': data.parentEmail || '-',
            'Address / العنوان': data.homeAddress || '-',
            'Visit Date / موعد الزيارة': data.visitDate || '-',
            'Session / الفترة': data.sessionTime || '-',
            'Notes / ملاحظات': data.admNotes || '-'
        };

        try {
            const response = await fetch(FORMSUBMIT_ENDPOINT, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json'
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error('Request failed');
            }

            setStatus(
                isEn
                    ? 'Your request has been sent successfully! Our team will contact you soon.'
                    : 'تم إرسال طلبك بنجاح! سيتواصل معك فريقنا في أقرب وقت.',
                'is-success'
            );
            admissionsForm?.reset();
            const checkbox = document.getElementById('confirmAccuracy');
            if (checkbox) checkbox.checked = true;
            clearAllFieldErrors();
            try {
                sessionStorage.removeItem(STORAGE_KEY);
            } catch (_) { }
            setStep(0);
            renderSummary();
        } catch (_) {
            setStatus(
                isEn
                    ? `Could not send directly. Please try again or email ${NURSERY_EMAIL}.`
                    : `تعذر الإرسال المباشر حاليًا. يرجى المحاولة مرة أخرى أو مراسلتنا على ${NURSERY_EMAIL}.`,
                'is-error'
            );
        } finally {
            if (sendEmailBtn) sendEmailBtn.disabled = false;
        }
    }

    sendWhatsappBtn?.addEventListener('click', submitViaWhatsApp);
    sendEmailBtn?.addEventListener('click', submitViaEmail);

    admissionsForm?.addEventListener('submit', function (e) {
        e.preventDefault();
        submitViaEmail();
    });

    const visitDateInput = document.getElementById('visitDate');
    if (visitDateInput) {
        visitDateInput.min = getTodayIsoDate();
    }

    restoreDraft();
    setStep(0);
    renderSummary();
})();