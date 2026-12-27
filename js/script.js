document.addEventListener("DOMContentLoaded", function () {
    initMobileMenu();
    initFAQ();
    if (typeof window.aplicarContatos === "function") {
        window.aplicarContatos();
    }
});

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
