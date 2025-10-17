// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function () {

    // If true, disable all scroll-driven visual effects (header changes, parallax, reveal animations)
    const DISABLE_SCROLL_EFFECTS = true;

    // Mobile Menu Toggle
    const menuToggle = document.querySelector('.menu-toggle');
    const navMenu = document.querySelector('.nav-menu');

    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', function () {
            navMenu.classList.toggle('active');
            menuToggle.classList.toggle('active');
            // header height may change when mobile menu opens; recalculate CSS vars
            try { updateHeaderHeightVar(); updateHeroOffset(); } catch (e) { }
            // ensure recalculation after layout/transition settles
            try { setTimeout(() => { requestAnimationFrame(() => { updateHeaderHeightVar(); updateHeroOffset(); }); }, 120); } catch (e) { }
        });

        // Close menu when clicking on a link, except when clicking a dropdown parent
        const navLinks = document.querySelectorAll('.nav-menu a');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                const parentDropdown = link.closest('.dropdown');
                // Only treat the link as a dropdown toggle if it's the top-level anchor
                // directly inside the .dropdown (i.e. the toggle), not a submenu item.
                const isTopLevelDropdownToggle = parentDropdown && parentDropdown === link.parentElement && parentDropdown.querySelector('.dropdown-menu');

                if (isTopLevelDropdownToggle) {
                    parentDropdown.classList.toggle('open');
                    // prevent default to avoid jumping when toggling
                    e.preventDefault();
                    // dropdown height changed — recalc header/hero offsets now and shortly after
                    try { updateHeaderHeightVar(); updateHeroOffset(); } catch (err) { }
                    try { setTimeout(() => { requestAnimationFrame(() => { updateHeaderHeightVar(); updateHeroOffset(); }); }, 120); } catch (err) { }
                    return;
                }

                // For regular links (including submenu items), close the mobile nav if open and let the link behave normally
                navMenu.classList.remove('active');
                menuToggle.classList.remove('active');
            });
        });
    }

    // Smooth scrolling for anchor links (skip links that are dropdown parents)
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    anchorLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            // if this anchor is inside a dropdown parent, don't perform smooth scroll here
            if (this.closest && this.closest('.dropdown')) return;

            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);

            if (targetElement) {
                const headerEl = document.querySelector('.header');
                const headerHeight = headerEl ? headerEl.offsetHeight : 0;
                const targetPosition = targetElement.offsetTop - headerHeight - 20;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Header scroll effect (guard if header missing)
    const header = document.querySelector('.header');

    // Update CSS variable --header-height based on actual header height so CSS offsets match DOM
    function updateHeaderHeightVar() {
        const headerEl = document.querySelector('.header');
        const height = headerEl ? headerEl.offsetHeight : 0;
        try {
            document.documentElement.style.setProperty('--header-height', `${height}px`);
        } catch (e) {
            // ignore in old browsers
        }
    }
    // Apply inline body padding equal to header height to guard against layout shift on mobile
    function applyInlineBodyPadding() {
        try {
            const headerEl = document.querySelector('.header');
            const h = headerEl ? headerEl.offsetHeight : 0;
            document.body.style.paddingTop = h + 'px';
        } catch (e) { }
    }
    // Update CSS variable --hero-offset so sections below hero are pushed down to avoid overlap
    function updateHeroOffset() {
        const heroEl = document.querySelector('.hero');
        const headerEl = document.querySelector('.header');
        const heroH = heroEl ? heroEl.offsetHeight : 0;
        const headerH = headerEl ? headerEl.offsetHeight : 0;
        // Compute raw offset (distance from header bottom to hero bottom)
        const raw = Math.max(heroH - headerH, 0);
        // Reduce the gap: add small extra spacing and clamp to a reasonable range
        const offset = Math.min(Math.max(raw + 10, 10), 80); // between 10px and 80px
        try {
            document.documentElement.style.setProperty('--hero-offset', `${offset}px`);
        } catch (e) { }
    }
    // initial update and on resize
    updateHeaderHeightVar();
    updateHeroOffset();
    applyInlineBodyPadding();
    window.addEventListener('resize', updateHeaderHeightVar);
    window.addEventListener('resize', updateHeroOffset);
    window.addEventListener('resize', function () { try { applyInlineBodyPadding(); } catch (e) { } });
    // Ensure correct values after all resources (fonts/images) loaded
    window.addEventListener('load', function () {
        try { updateHeaderHeightVar(); updateHeroOffset(); applyInlineBodyPadding(); } catch (e) { }
    });
    let lastScrollTop = 0;

    if (!DISABLE_SCROLL_EFFECTS) {
        window.addEventListener('scroll', function () {
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

            if (header) {
                if (scrollTop > 100) {
                    header.style.background = 'rgba(255, 255, 255, 0.95)';
                    header.style.backdropFilter = 'blur(10px)';
                } else {
                    header.style.background = '#fff';
                    header.style.backdropFilter = 'none';
                }
            }

            lastScrollTop = scrollTop;
        });
    }

    // Intersection Observer for animations
    if (!DISABLE_SCROLL_EFFECTS) {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver(function (entries) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, observerOptions);

        // Observe elements for animation
        const animatedElements = document.querySelectorAll('.service-card, .testimonial-card, .blog-card, .process-step');
        animatedElements.forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            observer.observe(el);
        });
    }


    // Quote button functionality
    const quoteBtn = document.querySelector('.quote-btn');
    const ctaBtn = document.querySelector('.cta-btn');

    function scrollToContact() {
        const contactSection = document.querySelector('.contact-form');
        if (contactSection) {
            const headerEl = document.querySelector('.header');
            const headerHeight = headerEl ? headerEl.offsetHeight : 0;
            const targetPosition = contactSection.offsetTop - headerHeight - 20;

            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    }

    if (quoteBtn) {
        quoteBtn.addEventListener('click', scrollToContact);
    }

    // Eğer CTA bir link ise (iletisim.html'e gidiyorsa), scroll davranışı uygulanmasın
    if (ctaBtn) {
        const isLink = ctaBtn.tagName === 'A' && ctaBtn.getAttribute('href');
        if (!isLink) {
            ctaBtn.addEventListener('click', scrollToContact);
        }
    }

    // Service card hover effects
    const serviceCards = document.querySelectorAll('.service-card');
    serviceCards.forEach(card => {
        card.addEventListener('mouseenter', function () {
            this.style.transform = 'translateY(-10px) scale(1.02)';
        });

        card.addEventListener('mouseleave', function () {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });

    // Testimonial card interactions
    const testimonialCards = document.querySelectorAll('.testimonial-card');
    testimonialCards.forEach(card => {
        card.addEventListener('click', function () {
            // Add a subtle animation on click
            this.style.transform = 'scale(0.98)';
            setTimeout(() => {
                this.style.transform = 'translateY(-5px)';
            }, 150);
        });
    });

    // Blog card interactions
    const blogCards = document.querySelectorAll('.blog-card');
    blogCards.forEach(card => {
        card.addEventListener('click', function (e) {
            // If clicking on the card but not on a link, simulate link click
            if (!e.target.closest('a')) {
                const link = this.querySelector('.blog-link');
                if (link) {
                    e.preventDefault();
                    showNotification('Blog yazısı yakında yayınlanacak!', 'info');
                }
            }
        });
    });

    // Service link interactions
    const serviceLinks = document.querySelectorAll('.service-link');
    serviceLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (!href || href === '#') {
                e.preventDefault();
                showNotification('Hizmet detayları yakında eklenecek!', 'info');
            }
        });
    });

    // View all blog posts button
    const viewAllBtn = document.querySelector('.view-all-btn');
    if (viewAllBtn) {
        viewAllBtn.addEventListener('click', function (e) {
            e.preventDefault();
            showNotification('Tüm blog yazıları yakında eklenecek!', 'info');
        });
    }

    // Notification system
    function showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => notification.remove());

        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-message">${message}</span>
                <button class="notification-close">&times;</button>
            </div>
        `;

        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#007bff'};
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            z-index: 10000;
            transform: translateX(400px);
            transition: transform 0.3s ease;
            max-width: 400px;
        `;

        const contentEl = notification.querySelector('.notification-content');
        const closeBtn = notification.querySelector('.notification-close');
        if (contentEl) {
            contentEl.style.cssText = `
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 15px;
            `;
        }

        if (closeBtn) {
            closeBtn.style.cssText = `
                background: none;
                border: none;
                color: white;
                font-size: 20px;
                cursor: pointer;
                padding: 0;
                line-height: 1;
            `;
        }

        // Add to document
        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);

        // Close button functionality
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                notification.style.transform = 'translateX(400px)';
                setTimeout(() => notification.remove(), 300);
            });
        }

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.transform = 'translateX(400px)';
                setTimeout(() => notification.remove(), 300);
            }
        }, 5000);
    }

    // Expose notification helper globally so page-specific scripts can use it
    try { window.showNotification = showNotification; } catch (e) { }

    // Replace testimonial contents with a placeholder message
    (function replaceTestimonialContents() {
        const testimonialCards = document.querySelectorAll('.testimonial-card');
        if (!testimonialCards || testimonialCards.length === 0) return;

        testimonialCards.forEach(card => {
            // Prefer to replace only the testimonial content region if present
            const contentEl = card.querySelector('.testimonial-content');
            if (contentEl) {
                contentEl.innerHTML = '<p class="coming-soon">Yorumlar yakında eklenecek.</p>';
            } else {
                card.innerHTML = '<p class="coming-soon">Yorumlar yakında eklenecek.</p>';
            }
        });
    })();

    // Parallax effect for hero section
    const hero = document.querySelector('.hero');
    if (!DISABLE_SCROLL_EFFECTS && hero) {
        window.addEventListener('scroll', function () {
            const scrolled = window.pageYOffset;
            const parallaxSpeed = 0.5;
            hero.style.transform = `translateY(${scrolled * parallaxSpeed}px)`;
        });
    }

    // Counter animation for stats
    const statNumbers = document.querySelectorAll('.stat-item h3');
    if (!DISABLE_SCROLL_EFFECTS) {
        const statsObserver = new IntersectionObserver(function (entries) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const target = entry.target;
                    const finalNumber = target.textContent;

                    // Extract number from text (assuming format like "100+" or just "100")
                    const numberMatch = finalNumber.match(/\d+/);
                    if (numberMatch) {
                        const finalValue = parseInt(numberMatch[0]);
                        let currentValue = 0;
                        const increment = finalValue / 50; // 50 steps

                        const counter = setInterval(() => {
                            currentValue += increment;
                            if (currentValue >= finalValue) {
                                target.textContent = finalNumber;
                                clearInterval(counter);
                            } else {
                                target.textContent = Math.floor(currentValue) + (finalNumber.includes('+') ? '+' : '');
                            }
                        }, 30);
                    }

                    statsObserver.unobserve(target);
                }
            });
        }, { threshold: 0.5 });

        statNumbers.forEach(stat => {
            statsObserver.observe(stat);
        });
    }

    // Add loading animation to buttons
    function addButtonLoadingEffect(button) {
        button.addEventListener('click', function () {
            const originalText = this.textContent;
            this.textContent = 'Yükleniyor...';
            if ('disabled' in this) this.disabled = true;

            setTimeout(() => {
                this.textContent = originalText;
                if ('disabled' in this) this.disabled = false;
            }, 2000);
        });
    }

    // Apply loading effect to all non-submit buttons (avoid interfering with form submit)
    const allButtons = document.querySelectorAll('button:not([type="submit"]):not(.submit-btn), .cta-btn, .view-all-btn');
    allButtons.forEach(button => {
        if (!button.classList.contains('notification-close')) {
            addButtonLoadingEffect(button);
        }
    });

    // Add ripple effect to buttons
    function addRippleEffect(button) {
        button.addEventListener('click', function (e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;

            ripple.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                left: ${x}px;
                top: ${y}px;
                background: rgba(255, 255, 255, 0.3);
                border-radius: 50%;
                transform: scale(0);
                animation: ripple 0.6s linear;
                pointer-events: none;
            `;

            // Ensure container can hold absolute children
            const computed = window.getComputedStyle(this);
            if (computed.position === 'static') this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);

            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    }

    // Add ripple effect to all buttons
    allButtons.forEach(button => {
        if (!button.classList.contains('notification-close')) {
            addRippleEffect(button);
        }
    });

    // Add CSS for ripple animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes ripple {
            to {
                transform: scale(4);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);

    // Lazy loading for images (if any are added later)
    const images = document.querySelectorAll('img[data-src]');
    const imageObserver = new IntersectionObserver(function (entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                imageObserver.unobserve(img);
            }
        });
    });

    images.forEach(img => {
        imageObserver.observe(img);
    });

    // Add scroll to top functionality
    const scrollToTopBtn = document.createElement('button');
    scrollToTopBtn.innerHTML = '↑';
    scrollToTopBtn.className = 'scroll-to-top';
    scrollToTopBtn.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        width: 50px;
        height: 50px;
        border-radius: 50%;
        background: #007bff;
        color: white;
        border: none;
        font-size: 20px;
        cursor: pointer;
        opacity: 0;
        visibility: hidden;
        transition: all 0.3s ease;
        z-index: 1000;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
    `;

    document.body.appendChild(scrollToTopBtn);

    window.addEventListener('scroll', function () {
        if (window.pageYOffset > 300) {
            scrollToTopBtn.style.opacity = '1';
            scrollToTopBtn.style.visibility = 'visible';
        } else {
            scrollToTopBtn.style.opacity = '0';
            scrollToTopBtn.style.visibility = 'hidden';
        }
    });

    scrollToTopBtn.addEventListener('click', function () {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    // Add hover effect to scroll to top button
    scrollToTopBtn.addEventListener('mouseenter', function () {
        this.style.transform = 'scale(1.1)';
        this.style.background = '#0056b3';
    });

    scrollToTopBtn.addEventListener('mouseleave', function () {
        this.style.transform = 'scale(1)';
        this.style.background = '#007bff';
    });
});
