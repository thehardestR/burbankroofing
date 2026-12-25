// --- Google Analytics 4 (site-wide, loaded via this shared script) ---
// Paste your Measurement ID below (Google Analytics > Admin > Data Streams).
// Until a real "G-..." ID is set, analytics stays off.
(function () {
    var GA_MEASUREMENT_ID = "G-XXXXXXXXXX"; // <-- replace with your real GA4 ID
    if (GA_MEASUREMENT_ID.indexOf("G-") !== 0 || GA_MEASUREMENT_ID === "G-XXXXXXXXXX") return;
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_MEASUREMENT_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag("js", new Date());
    gtag("config", GA_MEASUREMENT_ID);
})();

// Count call and text taps once GA4 is on (events: call_click, text_click)
document.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('a[href^="tel:"], a[href^="sms:"]');
    if (!link || typeof window.gtag !== 'function') return;
    gtag('event', link.getAttribute('href').indexOf('sms:') === 0 ? 'text_click' : 'call_click', {
        page_path: location.pathname,
        link_text: (link.textContent || '').trim().slice(0, 60)
    });
});

// Mobile Navigation Toggle
document.addEventListener('DOMContentLoaded', function() {
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            navToggle.classList.toggle('active');
        });

        // Close menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
                navMenu.classList.remove('active');
                navToggle.classList.remove('active');
            }
        });

        // Close menu when clicking a link
        navMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                navToggle.classList.remove('active');
            });
        });
    }

    // FAQ Accordion
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        if (question) {
            question.addEventListener('click', () => {
                // Close other items
                faqItems.forEach(otherItem => {
                    if (otherItem !== item) {
                        otherItem.classList.remove('active');
                    }
                });
                // Toggle current item
                item.classList.toggle('active');
            });
        }
    });

    // Form Validation
    const contactForm = document.querySelector('.contact-form form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            // Basic validation
            const name = this.querySelector('input[name="name"]');
            const email = this.querySelector('input[name="email"]');
            const phone = this.querySelector('input[name="phone"]');
            const captcha = this.querySelector('input[name="captcha"]');
            
            let isValid = true;

            // Reset previous error states
            this.querySelectorAll('input, textarea').forEach(input => {
                input.style.borderColor = '#ddd';
            });

            // Validate name
            if (!name.value.trim()) {
                name.style.borderColor = '#c9302c';
                isValid = false;
            }

            // Validate email
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email.value)) {
                email.style.borderColor = '#c9302c';
                isValid = false;
            }

            // Validate phone
            if (!phone.value.trim()) {
                phone.style.borderColor = '#c9302c';
                isValid = false;
            }

            // Validate captcha
            const captchaAnswer = captcha.getAttribute('data-answer');
            if (captcha.value !== captchaAnswer) {
                captcha.style.borderColor = '#c9302c';
                isValid = false;
                alert('Please answer the math question correctly.');
                e.preventDefault();
                return;
            }

            if (!isValid) {
                e.preventDefault();
            }
            // Form will submit to Formspree if valid
        });
    }

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Header scroll effect
    const header = document.querySelector('.header');
    let lastScroll = 0;

    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;

        if (currentScroll > 100) {
            header.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.15)';
        } else {
            header.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
        }

        lastScroll = currentScroll;
    });

    // Generate random captcha question
    const captchaInputs = document.querySelectorAll('input[name="captcha"]');
    captchaInputs.forEach(input => {
        const num1 = Math.floor(Math.random() * 10) + 1;
        const num2 = Math.floor(Math.random() * 10) + 1;
        const answer = num1 + num2;
        
        const label = input.parentElement.querySelector('.captcha-question');
        if (label) {
            label.textContent = `${num1} + ${num2} = `;
        }
        input.setAttribute('data-answer', answer.toString());
    });
});
