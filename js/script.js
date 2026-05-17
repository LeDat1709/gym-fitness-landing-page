const CONFIG = {
    animationDuration: 720,
    scrollOffset: 90,
    formSubmitDelay: 900,
    scrollTopThreshold: 520,
    headerScrollThreshold: 36
};

const SELECTORS = {
    hamburger: '.hamburger',
    navMenu: '.nav-menu',
    navLinks: '.nav-menu a',
    overlay: '.mobile-overlay',
    contactForm: '.contact-form form',
    contactSection: '#contact',
    clubTiers: '.club-tier'
};

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const scrollToElement = (element, offset = 0) => {
    const targetPosition = element.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({
        top: Math.max(targetPosition, 0),
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
    });
};

const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const validatePhone = (phone) => /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,12}$/.test(phone.replace(/\s/g, ''));

const initAOS = () => {
    if (!window.AOS) return;

    window.AOS.init({
        duration: CONFIG.animationDuration,
        easing: 'ease-out-cubic',
        once: true,
        offset: CONFIG.scrollOffset,
        disable: prefersReducedMotion
    });
};

const initNavigation = () => {
    const hamburger = $(SELECTORS.hamburger);
    const navMenu = $(SELECTORS.navMenu);
    const overlay = $(SELECTORS.overlay);

    if (!hamburger || !navMenu) return;

    const setMenuState = (isOpen) => {
        hamburger.classList.toggle('active', isOpen);
        navMenu.classList.toggle('active', isOpen);
        overlay?.classList.toggle('active', isOpen);
        document.body.classList.toggle('menu-open', isOpen);
        hamburger.setAttribute('aria-expanded', String(isOpen));
        hamburger.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    };

    hamburger.addEventListener('click', () => {
        setMenuState(!navMenu.classList.contains('active'));
    });

    overlay?.addEventListener('click', () => setMenuState(false));

    $$(SELECTORS.navLinks).forEach((link) => {
        link.addEventListener('click', () => setMenuState(false));
    });

    window.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') setMenuState(false);
    });
};

const initSmoothScroll = () => {
    $$('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', (event) => {
            const href = anchor.getAttribute('href');
            if (!href || href === '#') return;

            const target = $(href);
            if (!target) return;

            event.preventDefault();
            scrollToElement(target, 18);
        });
    });
};

const showToast = (message) => {
    const toast = document.createElement('div');
    toast.textContent = message;
    toast.setAttribute('role', 'status');
    Object.assign(toast.style, {
        position: 'fixed',
        left: '50%',
        bottom: '24px',
        zIndex: '1200',
        maxWidth: 'min(420px, calc(100% - 32px))',
        padding: '13px 18px',
        border: '1.5px solid #202020',
        borderRadius: '999px',
        background: '#f2f2f0',
        color: '#202020',
        boxShadow: '0 18px 55px rgba(0,0,0,0.18)',
        transform: 'translate(-50%, 12px)',
        opacity: '0',
        transition: 'opacity 220ms ease, transform 220ms ease',
        textAlign: 'center',
        fontWeight: '900',
        textTransform: 'uppercase',
        fontSize: '0.76rem'
    });

    document.body.appendChild(toast);
    requestAnimationFrame(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translate(-50%, 0)';
    });

    window.setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translate(-50%, 12px)';
        window.setTimeout(() => toast.remove(), 240);
    }, 3000);
};

const initContactForm = () => {
    const form = $(SELECTORS.contactForm);
    if (!form) return;

    form.addEventListener('submit', (event) => {
        event.preventDefault();

        const name = $('input[name="name"]', form)?.value.trim() || '';
        const phone = $('input[name="phone"]', form)?.value.trim() || '';
        const email = $('input[name="email"]', form)?.value.trim() || '';
        const submitButton = $('.submit-btn', form);

        if (!name || !phone) {
            showToast('Please fill in your name and phone number.');
            return;
        }

        if (!validatePhone(phone)) {
            showToast('Please enter a valid phone number.');
            return;
        }

        if (email && !validateEmail(email)) {
            showToast('Please enter a valid email address.');
            return;
        }

        const originalText = submitButton?.textContent || '';
        if (submitButton) {
            submitButton.textContent = 'Sending...';
            submitButton.disabled = true;
        }

        window.setTimeout(() => {
            showToast('Request sent. Noalos will contact you shortly.');
            form.reset();
            if (submitButton) {
                submitButton.textContent = originalText;
                submitButton.disabled = false;
            }
        }, CONFIG.formSubmitDelay);
    });
};

const initScrollToTop = () => {
    const button = document.createElement('button');
    button.className = 'scroll-top-btn';
    button.type = 'button';
    button.textContent = 'Top';
    button.setAttribute('aria-label', 'Scroll to top');
    document.body.appendChild(button);

    const updateVisibility = () => {
        button.classList.toggle('visible', window.scrollY > CONFIG.scrollTopThreshold);
    };

    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    button.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
};

const initLazyImageFallbacks = () => {
    $$('img').forEach((image) => {
        image.addEventListener('error', () => {
            image.style.background = '#d5d5d5';
            image.style.minHeight = '220px';
        }, { once: true });
    });
};

const initPricingTiers = () => {
    const tiers = $$(SELECTORS.clubTiers);
    
    tiers.forEach((tier, index) => {
        const tierName = tier.querySelector('h3')?.textContent || `Plan ${index + 1}`;
        
        const details = document.createElement('div');
        details.className = 'tier-details';
        details.innerHTML = `
            <div class="price">${tierName === 'Basic' ? '$29' : tierName === 'Premium' ? '$59' : '$99'}/mo</div>
            <p>${tierName === 'Basic' ? 'Access to all equipment, group classes, and basic training support.' : tierName === 'Premium' ? 'Everything in Basic plus personal training sessions and nutrition guidance.' : 'All-access membership with unlimited PT, recovery services, and priority booking.'}</p>
        `;
        
        tier.appendChild(details);
        
        tier.addEventListener('click', () => {
            const isExpanded = tier.classList.contains('expanded');
            
            tiers.forEach(t => t.classList.remove('expanded'));
            
            if (!isExpanded) {
                tier.classList.add('expanded');
            }
        });
    });
};

const initParallax = () => {
    const hero = $('.hero-media');
    if (!hero || prefersReducedMotion) return;
    
    window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        const heroRect = hero.getBoundingClientRect();
        
        if (heroRect.bottom > 0 && heroRect.top < window.innerHeight) {
            const img = hero.querySelector('img');
            if (img) {
                const parallaxOffset = scrolled * 0.15;
                img.style.transform = `translateY(${parallaxOffset}px) scale(1.08)`;
            }
        }
    }, { passive: true });
};

const initVideoButton = () => {
    const videoBtn = $('.video-meta button');
    if (!videoBtn) return;
    
    videoBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const originalText = videoBtn.textContent;
        videoBtn.textContent = 'Pause';
        videoBtn.style.background = 'var(--ink)';
        videoBtn.style.color = 'var(--white)';
        
        showToast('Intro video is loading.');
        
        setTimeout(() => {
            videoBtn.textContent = originalText;
            videoBtn.style.background = 'var(--white)';
            videoBtn.style.color = 'var(--ink)';
        }, 2000);
    });
};

const init = () => {
    initAOS();
    initNavigation();
    initSmoothScroll();
    initContactForm();
    initScrollToTop();
    initLazyImageFallbacks();
    initPricingTiers();
    initParallax();
    initVideoButton();
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
