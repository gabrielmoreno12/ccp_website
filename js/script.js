document.addEventListener("DOMContentLoaded", function () {
    initMobileMenu();
    initFAQ();
    if (typeof window.aplicarContatos === "function") {
        window.aplicarContatos();
    }
    initAnimations();
});

function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function initMobileMenu() {
    const hamburger = document.querySelector(".hamburger");
    const navMenu = document.querySelector(".nav-menu");
    const navLinks = document.querySelectorAll(".nav-link");

    if (!hamburger || !navMenu) {
        return;
    }

    hamburger.addEventListener("click", function () {
        const aberto = hamburger.classList.toggle("active");
        navMenu.classList.toggle("active", aberto);
        document.body.classList.toggle("menu-open", aberto);
        hamburger.setAttribute("aria-expanded", aberto ? "true" : "false");
    });

    navLinks.forEach(function (link) {
        link.addEventListener("click", function () {
            hamburger.classList.remove("active");
            navMenu.classList.remove("active");
            document.body.classList.remove("menu-open");
            hamburger.setAttribute("aria-expanded", "false");
        });
    });
}

function initFAQ() {
    document.querySelectorAll(".faq-question").forEach(function (button) {
        button.addEventListener("click", function () {
            const item = button.closest(".faq-item");
            const aberto = item.classList.contains("open");

            document.querySelectorAll(".faq-item.open").forEach(function (abertoItem) {
                abertoItem.classList.remove("open");
                abertoItem.querySelector(".faq-question").setAttribute("aria-expanded", "false");
            });

            if (!aberto) {
                item.classList.add("open");
                button.setAttribute("aria-expanded", "true");
            }
        });
    });
}

function initAnimations() {
    const root = document.documentElement;

    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
        root.classList.remove("js-anim");
        return;
    }

    try {
        initHeroEntrance();
        initScrollReveal();
        initCountUp();
    } catch (error) {
        root.classList.remove("js-anim");
        document.querySelectorAll(".reveal").forEach(function (el) {
            el.classList.add("is-visible");
        });
    }
}

function initHeroEntrance() {
    const heroItems = document.querySelectorAll(".hero-grid > div, .page-hero .container > *");
    heroItems.forEach(function (el, index) {
        el.classList.add("hero-enter");
        el.style.setProperty("--hero-delay", (index * 0.08) + "s");
    });
}

function initScrollReveal() {
    const groups = [
        ".section-header",
        ".about-copy",
        ".about-photo",
        ".feature-item",
        ".stat-item",
        ".reform-note",
        ".reform-actions",
        ".cnpj-actions",
        ".reform-news-title",
        ".reform-news-lead",
        ".channel-panel",
        ".contact-layout > .card",
        ".map-wrap",
        ".faq-item",
        ".dept-heading",
        ".cta-inner",
        ".section > .container > .section-title"
    ];

    groups.forEach(function (selector) {
        document.querySelectorAll(selector).forEach(function (el) {
            if (!el.closest(".hero") && !el.closest(".page-hero")) {
                el.classList.add("reveal");
            }
        });
    });

    document.querySelectorAll(".cards-5, .cards-4, .cards-3, .cards-2, .reform-pair, .reform-news-grid, .testimonials-grid, .process-grid, .feature-list").forEach(function (grid) {
        Array.prototype.forEach.call(grid.children, function (child, index) {
            child.classList.add("reveal");
            child.style.setProperty("--reveal-delay", Math.min(index * 0.07, 0.35) + "s");
        });
    });

    document.querySelectorAll(".cards-single .card").forEach(function (card) {
        card.classList.add("reveal");
    });

    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });

    document.querySelectorAll(".reveal").forEach(function (el) {
        observer.observe(el);
    });
}

function initCountUp() {
    const numbers = document.querySelectorAll(".stat-number");
    if (!numbers.length) {
        return;
    }

    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) {
                return;
            }
            animateCount(entry.target);
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.5 });

    numbers.forEach(function (el) {
        const parsed = parseStat(el.textContent);
        if (!parsed) {
            return;
        }
        el.dataset.countTarget = String(parsed.value);
        el.dataset.countSuffix = parsed.suffix;
        el.textContent = "0" + parsed.suffix;
        observer.observe(el);
    });
}

function parseStat(text) {
    const match = String(text).trim().match(/^(\d+)(.*)$/);
    if (!match) {
        return null;
    }
    return { value: Number(match[1]), suffix: match[2] || "" };
}

function animateCount(el) {
    const target = Number(el.dataset.countTarget || "0");
    const suffix = el.dataset.countSuffix || "";
    const duration = 900;
    const start = performance.now();

    function frame(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(target * eased);
        el.textContent = String(current) + suffix;
        if (progress < 1) {
            requestAnimationFrame(frame);
        } else {
            el.textContent = String(target) + suffix;
        }
    }

    requestAnimationFrame(frame);
}
