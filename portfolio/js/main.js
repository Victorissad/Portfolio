/**
 * Portfolio Main JavaScript
 * Author: Victor
 * Description: Interactive functionality for portfolio website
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
        observerThreshold: 0.1,
        cursorSize: {
            normal: { cursor: 10, follower: 40 },
            hover: { cursor: 20, follower: 60 }
        }
    };

    const TYPED_STRINGS = [
        'Junior Full-Stack Developer',
        'Java Enthusiast',
        'Spring Boot Developer',
        'Problem Solver',
        'Clean Code Advocate'
    ];

    // ========================================
    // DOM ELEMENTS
    // ========================================
    const elements = {
        cursor: document.querySelector('.cursor'),
        cursorFollower: document.querySelector('.cursor-follower'),
        header: document.querySelector('.header'),
        navToggle: document.querySelector('.nav__toggle'),
        navMenu: document.querySelector('.nav__menu'),
        navLinks: document.querySelectorAll('.nav__link'),
        themeToggle: document.querySelector('.theme-toggle'),
        typedElement: document.querySelector('.hero__title-typed'),
        projectCards: document.querySelectorAll('.project-card'),
        animatedElements: document.querySelectorAll('.animate-on-scroll'),
        contactForm: document.getElementById('contact-form'),
        bgElements: document.querySelectorAll('.bg-element'),
        yearElement: document.getElementById('current-year')
    };

    // ========================================
    // STATE
    // ========================================
    let state = {
        mouseX: 0,
        mouseY: 0,
        currentSection: 'hero',
        isTyping: false,
        typedIndex: 0,
        charIndex: 0,
        isDeleting: false
    };

    // ========================================
    // UTILITY FUNCTIONS
    // ========================================

    /**
     * Debounce function to limit execution rate
     */
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    /**
     * Throttle function to limit execution rate
     */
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

    /**
     * Check if device supports hover (non-touch)
     */
    function supportsHover() {
        return window.matchMedia('(hover: hover)').matches;
    }

    /**
     * Check if user prefers reduced motion
     */
    function prefersReducedMotion() {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    // ========================================
    // CUSTOM CURSOR
    // ========================================
    const cursor = {
        init() {
            if (!supportsHover() || !elements.cursor || !elements.cursorFollower) return;

            document.addEventListener('mousemove', this.move.bind(this));
            document.addEventListener('mouseenter', this.show.bind(this));
            document.addEventListener('mouseleave', this.hide.bind(this));

            // Add hover effect to interactive elements
            const hoverElements = document.querySelectorAll('a, button, .project-card, .skills__category, .timeline__content');
            hoverElements.forEach(el => {
                el.addEventListener('mouseenter', this.hover.bind(this));
                el.addEventListener('mouseleave', this.unhover.bind(this));
            });
        },

        move(e) {
            state.mouseX = e.clientX;
            state.mouseY = e.clientY;

            requestAnimationFrame(() => {
                elements.cursor.style.left = `${state.mouseX}px`;
                elements.cursor.style.top = `${state.mouseY}px`;
                elements.cursorFollower.style.left = `${state.mouseX}px`;
                elements.cursorFollower.style.top = `${state.mouseY}px`;
            });
        },

        show() {
            elements.cursor.classList.add('cursor--active');
            elements.cursorFollower.classList.add('cursor-follower--active');
        },

        hide() {
            elements.cursor.classList.remove('cursor--active');
            elements.cursorFollower.classList.remove('cursor-follower--active');
        },

        hover() {
            elements.cursor.classList.add('cursor--hover');
            elements.cursorFollower.classList.add('cursor-follower--hover');
        },

        unhover() {
            elements.cursor.classList.remove('cursor--hover');
            elements.cursorFollower.classList.remove('cursor-follower--hover');
        }
    };

    // ========================================
    // HEADER SCROLL EFFECT
    // ========================================
    const headerScroll = {
        init() {
            window.addEventListener('scroll', throttle(this.handleScroll.bind(this), 100));
            this.handleScroll(); // Initial check
        },

        handleScroll() {
            const scrollY = window.scrollY;

            if (scrollY > CONFIG.scrollThreshold) {
                elements.header.classList.add('header--scrolled');
            } else {
                elements.header.classList.remove('header--scrolled');
            }
        }
    };

    // ========================================
    // MOBILE NAVIGATION
    // ========================================
    const mobileNav = {
        init() {
            if (!elements.navToggle || !elements.navMenu) return;

            elements.navToggle.addEventListener('click', this.toggle.bind(this));

            // Close menu when clicking nav links
            elements.navLinks.forEach(link => {
                link.addEventListener('click', this.close.bind(this));
            });

            // Close menu on escape key
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') this.close();
            });
        },

        toggle() {
            const isOpen = elements.navMenu.classList.contains('nav__menu--open');

            elements.navToggle.classList.toggle('nav__toggle--active');
            elements.navMenu.classList.toggle('nav__menu--open');
            elements.navToggle.setAttribute('aria-expanded', !isOpen);

            // Prevent body scroll when menu is open
            document.body.style.overflow = isOpen ? '' : 'hidden';
        },

        close() {
            elements.navToggle.classList.remove('nav__toggle--active');
            elements.navMenu.classList.remove('nav__menu--open');
            elements.navToggle.setAttribute('aria-expanded', 'false');
            document.body.style.overflow = '';
        }
    };

    // ========================================
    // ACTIVE NAV LINK
    // ========================================
    const activeNavLink = {
        init() {
            const sections = document.querySelectorAll('section[id]');

            const observer = new IntersectionObserver(
                (entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            const id = entry.target.getAttribute('id');
                            this.setActive(id);
                        }
                    });
                },
                { threshold: 0.3, rootMargin: '-100px 0px -50% 0px' }
            );

            sections.forEach(section => observer.observe(section));
        },

        setActive(sectionId) {
            elements.navLinks.forEach(link => {
                const href = link.getAttribute('href').substring(1);
                if (href === sectionId) {
                    link.classList.add('nav__link--active');
                } else {
                    link.classList.remove('nav__link--active');
                }
            });
        }
    };

    // ========================================
    // THEME TOGGLE
    // ========================================
    const themeToggle = {
        init() {
            if (!elements.themeToggle) return;

            // Check for saved theme or system preference
            const savedTheme = localStorage.getItem('theme');
            const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

            if (savedTheme) {
                document.documentElement.setAttribute('data-theme', savedTheme);
            } else if (!systemPrefersDark) {
                document.documentElement.setAttribute('data-theme', 'light');
            }

            elements.themeToggle.addEventListener('click', this.toggle.bind(this));
        },

        toggle() {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
        }
    };

    // ========================================
    // TYPING ANIMATION
    // ========================================
    const typingAnimation = {
        init() {
            if (!elements.typedElement || prefersReducedMotion()) {
                if (elements.typedElement) {
                    elements.typedElement.textContent = TYPED_STRINGS[0];
                }
                return;
            }

            this.type();
        },

        type() {
            const currentString = TYPED_STRINGS[state.typedIndex];

            if (state.isDeleting) {
                // Deleting characters
                elements.typedElement.textContent = currentString.substring(0, state.charIndex - 1);
                state.charIndex--;

                if (state.charIndex === 0) {
                    state.isDeleting = false;
                    state.typedIndex = (state.typedIndex + 1) % TYPED_STRINGS.length;
                    setTimeout(() => this.type(), 500);
                    return;
                }
            } else {
                // Typing characters
                elements.typedElement.textContent = currentString.substring(0, state.charIndex + 1);
                state.charIndex++;

                if (state.charIndex === currentString.length) {
                    state.isDeleting = true;
                    setTimeout(() => this.type(), CONFIG.typingPauseTime);
                    return;
                }
            }

            const speed = state.isDeleting ? CONFIG.typingDeleteSpeed : CONFIG.typingSpeed;
            setTimeout(() => this.type(), speed);
        }
    };

    // ========================================
    // SCROLL ANIMATIONS
    // ========================================
    const scrollAnimations = {
        init() {
            if (prefersReducedMotion()) {
                elements.animatedElements.forEach(el => {
                    el.classList.add('animate-on-scroll--visible');
                });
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

            elements.animatedElements.forEach(el => observer.observe(el));
        }
    };

    // ========================================
    // PROJECT CARDS FLIP
    // ========================================
    const projectCards = {
        init() {
            elements.projectCards.forEach(card => {
                card.addEventListener('click', this.flip.bind(this, card));

                // Keyboard accessibility
                card.setAttribute('tabindex', '0');
                card.setAttribute('role', 'button');
                card.setAttribute('aria-label', 'Click to flip card and see project details');

                card.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        this.flip(card);
                    }
                });
            });
        },

        flip(card) {
            card.classList.toggle('project-card--flipped');
        }
    };

    // ========================================
    // PARALLAX BACKGROUND
    // ========================================
    const parallaxBg = {
        init() {
            if (prefersReducedMotion() || !supportsHover()) return;

            window.addEventListener('scroll', throttle(this.handleScroll.bind(this), 16));
        },

        handleScroll() {
            const scrollY = window.scrollY;

            elements.bgElements.forEach((el, index) => {
                const speed = 0.05 + (index * 0.02);
                const yPos = scrollY * speed;
                el.style.transform = `translate3d(0, ${yPos}px, 0)`;
            });
        }
    };

    // ========================================
    // SMOOTH SCROLL FOR ANCHOR LINKS
    // ========================================
    const smoothScroll = {
        init() {
            document.querySelectorAll('a[href^="#"]').forEach(anchor => {
                anchor.addEventListener('click', this.handleClick.bind(this));
            });
        },

        handleClick(e) {
            const href = e.currentTarget.getAttribute('href');
            if (href === '#') return;

            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({
                    behavior: prefersReducedMotion() ? 'auto' : 'smooth'
                });
            }
        }
    };

    // ========================================
    // CONTACT FORM
    // ========================================
    const contactForm = {
        init() {
            if (!elements.contactForm) return;

            elements.contactForm.addEventListener('submit', this.handleSubmit.bind(this));
        },

        handleSubmit(e) {
            e.preventDefault();

            const formData = new FormData(elements.contactForm);
            const statusElement = elements.contactForm.querySelector('.form__status');

            // Validate form
            const name = formData.get('name');
            const email = formData.get('email');
            const message = formData.get('message');

            if (!this.validateEmail(email)) {
                this.showStatus(statusElement, 'Please enter a valid email address.', 'error');
                return;
            }

            // Simulate form submission (frontend only)
            const submitBtn = elements.contactForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;

            submitBtn.innerHTML = '<span>Sending...</span>';
            submitBtn.disabled = true;

            // Simulate API call
            setTimeout(() => {
                this.showStatus(
                    statusElement,
                    'Message sent successfully! I\'ll get back to you soon.',
                    'success'
                );
                elements.contactForm.reset();
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }, 1500);
        },

        validateEmail(email) {
            const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return re.test(email);
        },

        showStatus(element, message, type) {
            element.textContent = message;
            element.className = `form__status form__status--${type}`;

            // Clear status after 5 seconds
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
            if (elements.yearElement) {
                elements.yearElement.textContent = new Date().getFullYear();
            }
        }
    };

    // ========================================
    // KEYBOARD NAVIGATION IMPROVEMENTS
    // ========================================
    const keyboardNav = {
        init() {
            // Skip to main content
            const skipLink = document.createElement('a');
            skipLink.href = '#about';
            skipLink.className = 'sr-only';
            skipLink.textContent = 'Skip to main content';
            skipLink.style.cssText = `
                position: fixed;
                top: 10px;
                left: 10px;
                z-index: 9999;
                padding: 10px 20px;
                background: var(--color-accent);
                color: white;
                border-radius: 4px;
            `;
            skipLink.addEventListener('focus', () => {
                skipLink.style.clip = 'auto';
                skipLink.style.width = 'auto';
                skipLink.style.height = 'auto';
            });
            skipLink.addEventListener('blur', () => {
                skipLink.style.clip = 'rect(0, 0, 0, 0)';
                skipLink.style.width = '1px';
                skipLink.style.height = '1px';
            });
            document.body.insertBefore(skipLink, document.body.firstChild);

            // Focus visible polyfill behavior
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Tab') {
                    document.body.classList.add('keyboard-nav');
                }
            });

            document.addEventListener('mousedown', () => {
                document.body.classList.remove('keyboard-nav');
            });
        }
    };

    // ========================================
    // PERFORMANCE OPTIMIZATIONS
    // ========================================
    const performance = {
        init() {
            // Lazy load images when we add them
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

            // Pause animations when page is not visible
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
    // INITIALIZE ALL MODULES
    // ========================================
    function init() {
        // Wait for DOM to be fully loaded
        cursor.init();
        headerScroll.init();
        mobileNav.init();
        activeNavLink.init();
        themeToggle.init();
        typingAnimation.init();
        scrollAnimations.init();
        projectCards.init();
        parallaxBg.init();
        smoothScroll.init();
        contactForm.init();
        dynamicYear.init();
        keyboardNav.init();
        performance.init();

        // Log initialization
        console.log('%c Portfolio initialized successfully! ',
            'background: linear-gradient(135deg, #3b82f6, #8b5cf6); color: white; padding: 10px; border-radius: 5px; font-weight: bold;');
    }

    // Run initialization when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
