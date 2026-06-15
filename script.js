// ===== Аксонома — interactions =====
(function () {
  "use strict";

  /* header shadow on scroll */
  const header = document.querySelector(".site-header");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* mobile nav */
  const burger = document.querySelector(".burger");
  const nav = document.querySelector(".nav");
  if (burger && nav) {
    burger.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", (e) => {
      if (e.target.tagName === "A") {
        nav.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* scroll reveal */
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealTargets = document.querySelectorAll(
    ".sec-head, .svc, .offer, .step, .case, .num, .lead-copy, .lead-card, .band-inner, .quote-copy, .quote-form, .hero-copy, .hero-media"
  );
  if (!reduce && "IntersectionObserver" in window) {
    revealTargets.forEach((el, i) => {
      el.classList.add("reveal");
      el.style.transitionDelay = Math.min((i % 6) * 60, 300) + "ms";
    });
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealTargets.forEach((el) => io.observe(el));
  }

  /* animated counters */
  const counters = document.querySelectorAll(".num-val[data-count]");
  const runCount = (el) => {
    const target = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.dec || "0", 10);
    const dur = 1400;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = target * eased;
      el.textContent = dec ? val.toFixed(dec) : Math.round(val).toLocaleString("ru-RU");
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = dec ? target.toFixed(dec) : target.toLocaleString("ru-RU");
    };
    requestAnimationFrame(tick);
  };
  if ("IntersectionObserver" in window) {
    const cio = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            reduce
              ? (en.target.textContent =
                  en.target.dataset.dec
                    ? parseFloat(en.target.dataset.count).toFixed(en.target.dataset.dec)
                    : parseFloat(en.target.dataset.count).toLocaleString("ru-RU"))
              : runCount(en.target);
            cio.unobserve(en.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach((el) => cio.observe(el));
  }

  /* lead-magnet prefill -> form task field */
  document.querySelectorAll("[data-prefill]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const task = document.getElementById("task");
      if (task && !task.value) task.value = btn.dataset.prefill;
    });
  });

  /* form submit (demo, no backend) */
  const form = document.getElementById("quoteForm");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = form.name.value.trim();
      const phone = form.phone.value.trim();
      if (!name || phone.replace(/\D/g, "").length < 10) {
        form.querySelector(name ? "#phone" : "#name").focus();
        return;
      }
      const ok = document.getElementById("formOk");
      form.querySelectorAll(".field, .consent, button").forEach((n) => (n.style.display = "none"));
      if (ok) ok.hidden = false;
    });
  }
})();
