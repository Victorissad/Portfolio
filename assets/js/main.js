/**
 * Portfolio Main JavaScript
 * Author: Victor
 * Description: Interactive functionality for portfolio website (multi-page)
 */

(function() {
    'use strict';

    // ========================================
    // CONFIGURATION
    // ========================================
    const CONFIG = {
        typingSpeed: 100,
        typingDeleteSpeed: 50,
        typingPauseTime: 2000,
        scrollThreshold: 50,
        observerThreshold: 0.1
    };

    const TYPED_STRINGS = [
        'Developpeur Full-Stack Junior',
        'Passione de Java',
        'Developpeur Spring Boot',
        'Problem Solver',
        'Clean Code Advocate'
    ];

    // ========================================
    // UTILITY FUNCTIONS
    // ========================================
    function throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    function supportsHover() {
        return window.matchMedia('(hover: hover)').matches;
    }

    function prefersReducedMotion() {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    // ========================================
    // CUSTOM CURSOR
    // ========================================
    const cursor = {
        init() {
            const cursorEl = document.querySelector('.cursor');
            const followerEl = document.querySelector('.cursor-follower');
            if (!supportsHover() || !cursorEl || !followerEl) return;

            let mouseX = 0, mouseY = 0;

            document.addEventListener('mousemove', (e) => {
                mouseX = e.clientX;
                mouseY = e.clientY;
                requestAnimationFrame(() => {
                    cursorEl.style.left = `${mouseX}px`;
                    cursorEl.style.top = `${mouseY}px`;
                    followerEl.style.left = `${mouseX}px`;
                    followerEl.style.top = `${mouseY}px`;
                });
            });

            document.addEventListener('mouseenter', () => {
                cursorEl.classList.add('cursor--active');
                followerEl.classList.add('cursor-follower--active');
            });

            document.addEventListener('mouseleave', () => {
                cursorEl.classList.remove('cursor--active');
                followerEl.classList.remove('cursor-follower--active');
            });

            const hoverElements = document.querySelectorAll('a, button, .project-card-v2, .skills__category, .timeline__content, .veille-card, .cv-experience');
            hoverElements.forEach(el => {
                el.addEventListener('mouseenter', () => {
                    cursorEl.classList.add('cursor--hover');
                    followerEl.classList.add('cursor-follower--hover');
                });
                el.addEventListener('mouseleave', () => {
                    cursorEl.classList.remove('cursor--hover');
                    followerEl.classList.remove('cursor-follower--hover');
                });
            });
        }
    };

    // ========================================
    // HEADER SCROLL EFFECT
    // ========================================
    const headerScroll = {
        init() {
            const header = document.querySelector('.header');
            if (!header) return;

            const handleScroll = () => {
                if (window.scrollY > CONFIG.scrollThreshold) {
                    header.classList.add('header--scrolled');
                } else {
                    header.classList.remove('header--scrolled');
                }
            };

            window.addEventListener('scroll', throttle(handleScroll, 100));
            handleScroll();
        }
    };

    // ========================================
    // MOBILE NAVIGATION
    // ========================================
    const mobileNav = {
        init() {
            const toggle = document.querySelector('.nav__toggle');
            const menu = document.querySelector('.nav__menu');
            if (!toggle || !menu) return;

            const links = menu.querySelectorAll('.nav__link');

            toggle.addEventListener('click', () => {
                const isOpen = menu.classList.contains('nav__menu--open');
                toggle.classList.toggle('nav__toggle--active');
                menu.classList.toggle('nav__menu--open');
                toggle.setAttribute('aria-expanded', !isOpen);
                document.body.style.overflow = isOpen ? '' : 'hidden';
            });

            links.forEach(link => {
                link.addEventListener('click', () => {
                    toggle.classList.remove('nav__toggle--active');
                    menu.classList.remove('nav__menu--open');
                    toggle.setAttribute('aria-expanded', 'false');
                    document.body.style.overflow = '';
                });
            });

            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    toggle.classList.remove('nav__toggle--active');
                    menu.classList.remove('nav__menu--open');
                    toggle.setAttribute('aria-expanded', 'false');
                    document.body.style.overflow = '';
                }
            });
        }
    };

    // ========================================
    // THEME TOGGLE
    // ========================================
    const themeToggle = {
        init() {
            const btn = document.querySelector('.theme-toggle');
            if (!btn) return;

            const savedTheme = localStorage.getItem('theme');
            const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

            if (savedTheme) {
                document.documentElement.setAttribute('data-theme', savedTheme);
            } else if (!systemPrefersDark) {
                document.documentElement.setAttribute('data-theme', 'light');
            }

            btn.addEventListener('click', () => {
                const currentTheme = document.documentElement.getAttribute('data-theme');
                const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
                document.documentElement.setAttribute('data-theme', newTheme);
                localStorage.setItem('theme', newTheme);
            });
        }
    };

    // ========================================
    // TYPING ANIMATION (homepage only)
    // ========================================
    const typingAnimation = {
        init() {
            const typedElement = document.querySelector('.hero__title-typed');
            if (!typedElement) return;

            if (prefersReducedMotion()) {
                typedElement.textContent = TYPED_STRINGS[0];
                return;
            }

            let typedIndex = 0;
            let charIndex = 0;
            let isDeleting = false;

            function type() {
                const currentString = TYPED_STRINGS[typedIndex];

                if (isDeleting) {
                    typedElement.textContent = currentString.substring(0, charIndex - 1);
                    charIndex--;

                    if (charIndex === 0) {
                        isDeleting = false;
                        typedIndex = (typedIndex + 1) % TYPED_STRINGS.length;
                        setTimeout(type, 500);
                        return;
                    }
                } else {
                    typedElement.textContent = currentString.substring(0, charIndex + 1);
                    charIndex++;

                    if (charIndex === currentString.length) {
                        isDeleting = true;
                        setTimeout(type, CONFIG.typingPauseTime);
                        return;
                    }
                }

                const speed = isDeleting ? CONFIG.typingDeleteSpeed : CONFIG.typingSpeed;
                setTimeout(type, speed);
            }

            type();
        }
    };

    // ========================================
    // SCROLL ANIMATIONS
    // ========================================
    const scrollAnimations = {
        init() {
            const elements = document.querySelectorAll('.animate-on-scroll');
            if (elements.length === 0) return;

            if (prefersReducedMotion()) {
                elements.forEach(el => el.classList.add('animate-on-scroll--visible'));
                return;
            }

            const observer = new IntersectionObserver(
                (entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add('animate-on-scroll--visible');
                        }
                    });
                },
                { threshold: CONFIG.observerThreshold, rootMargin: '0px 0px -50px 0px' }
            );

            elements.forEach(el => observer.observe(el));
        }
    };

    // ========================================
    // PARALLAX BACKGROUND
    // ========================================
    const parallaxBg = {
        init() {
            if (prefersReducedMotion() || !supportsHover()) return;

            const bgElements = document.querySelectorAll('.bg-element');
            if (bgElements.length === 0) return;

            window.addEventListener('scroll', throttle(() => {
                const scrollY = window.scrollY;
                bgElements.forEach((el, index) => {
                    const speed = 0.05 + (index * 0.02);
                    el.style.transform = `translate3d(0, ${scrollY * speed}px, 0)`;
                });
            }, 16));
        }
    };

    // ========================================
    // SMOOTH SCROLL (same-page anchors only)
    // ========================================
    const smoothScroll = {
        init() {
            document.querySelectorAll('a[href^="#"]').forEach(anchor => {
                anchor.addEventListener('click', (e) => {
                    const href = anchor.getAttribute('href');
                    if (href === '#') return;

                    const target = document.querySelector(href);
                    if (target) {
                        e.preventDefault();
                        target.scrollIntoView({
                            behavior: prefersReducedMotion() ? 'auto' : 'smooth'
                        });
                    }
                });
            });
        }
    };

    // ========================================
    // CONTACT FORM
    // ========================================
    const contactForm = {
        init() {
            const form = document.getElementById('contact-form');
            if (!form) return;

            form.addEventListener('submit', (e) => {
                e.preventDefault();

                const formData = new FormData(form);
                const statusElement = form.querySelector('.form__status');
                const email = formData.get('email');

                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                    this.showStatus(statusElement, 'Veuillez entrer une adresse email valide.', 'error');
                    return;
                }

                const submitBtn = form.querySelector('button[type="submit"]');
                const originalText = submitBtn.innerHTML;
                submitBtn.innerHTML = '<span>Envoi en cours...</span>';
                submitBtn.disabled = true;

                setTimeout(() => {
                    this.showStatus(statusElement, 'Message envoye avec succes ! Je vous repondrai bientot.', 'success');
                    form.reset();
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                }, 1500);
            });
        },

        showStatus(element, message, type) {
            element.textContent = message;
            element.className = `form__status form__status--${type}`;
            setTimeout(() => {
                element.textContent = '';
                element.className = 'form__status';
            }, 5000);
        }
    };

    // ========================================
    // DYNAMIC YEAR
    // ========================================
    const dynamicYear = {
        init() {
            const yearEl = document.getElementById('current-year');
            if (yearEl) {
                yearEl.textContent = new Date().getFullYear();
            }
        }
    };

    // ========================================
    // PERFORMANCE OPTIMIZATIONS
    // ========================================
    const performance = {
        init() {
            if ('IntersectionObserver' in window) {
                const imageObserver = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            const img = entry.target;
                            if (img.dataset.src) {
                                img.src = img.dataset.src;
                                img.removeAttribute('data-src');
                            }
                            imageObserver.unobserve(img);
                        }
                    });
                });

                document.querySelectorAll('img[data-src]').forEach(img => {
                    imageObserver.observe(img);
                });
            }

            document.addEventListener('visibilitychange', () => {
                if (document.hidden) {
                    document.body.classList.add('animations-paused');
                } else {
                    document.body.classList.remove('animations-paused');
                }
            });
        }
    };

    // ========================================
    // E4 TABLE INTERACTIVITY
    // ========================================
    const e4Table = {
        init() {
            const table = document.querySelector('.synthese-table');
            if (!table) return;

            const rows = table.querySelectorAll('tbody tr');
            rows.forEach(row => {
                row.addEventListener('click', () => {
                    rows.forEach(r => r.classList.remove('synthese-table__row--active'));
                    row.classList.toggle('synthese-table__row--active');
                });
            });
        }
    };

    // ========================================
    // INITIALIZE
    // ========================================
    function init() {
        cursor.init();
        headerScroll.init();
        mobileNav.init();
        themeToggle.init();
        typingAnimation.init();
        scrollAnimations.init();
        parallaxBg.init();
        smoothScroll.init();
        contactForm.init();
        dynamicYear.init();
        performance.init();
        e4Table.init();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
