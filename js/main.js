/**
 * Soluna Foundation — site behaviour.
 * Plain ES modules-free script, loaded with `defer` on every page.
 * Each feature checks for its own markup, so one file serves all pages.
 */
(function () {
  "use strict";

  document.documentElement.classList.remove("no-js");

  /* ---------- Mobile navigation ---------- */
  function initNav() {
    const toggle = document.querySelector(".nav__toggle");
    const menu = document.getElementById("primary-menu");
    if (!toggle || !menu) return;

    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "Close" : "Menu";
      menu.classList.toggle("is-open", open);
      document.body.classList.toggle("menu-open", open);
    };

    toggle.addEventListener("click", () => {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menu.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });

    menu.addEventListener("click", (e) => {
      if (e.target.closest("a")) setOpen(false);
    });

    window.matchMedia("(min-width: 921px)").addEventListener("change", (e) => {
      if (e.matches) setOpen(false);
    });
  }

  /* ---------- Header shadow on scroll ---------- */
  function initHeader() {
    const header = document.querySelector(".site-header");
    if (!header) return;
    const update = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
  }

  /* ---------- Reveal on scroll ---------- */
  function initReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* ---------- Footer year ---------- */
  function initYear() {
    document.querySelectorAll("[data-year]").forEach((el) => {
      el.textContent = String(new Date().getFullYear());
    });
  }

  /* ---------- Program filter (programs.html) ---------- */
  function initProgramFilter() {
    const bar = document.querySelector("[data-filter-bar]");
    if (!bar) return;

    const buttons = bar.querySelectorAll(".filter-btn");
    const programs = document.querySelectorAll(".program");
    const status = document.querySelector("[data-filter-status]");

    bar.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn");
      if (!btn) return;

      const filter = btn.dataset.filter;
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));

      let shown = 0;
      programs.forEach((p) => {
        const groups = (p.dataset.groups || "").split(" ");
        const match = filter === "all" || groups.includes(filter);
        p.hidden = !match;
        if (match) {
          shown += 1;
          p.classList.add("is-visible");
        }
      });

      if (status) {
        status.textContent = `Showing ${shown} program area${shown === 1 ? "" : "s"}.`;
      }
    });
  }

  /* ---------- Donation picker (get-involved.html) ---------- */
  function initDonate() {
    const form = document.querySelector("[data-donate]");
    if (!form) return;

    const note = form.querySelector("[data-impact]");
    const custom = form.querySelector("#custom-amount");
    const submit = form.querySelector("[data-donate-submit]");

    // Illustrative examples only; real figures should come from the Foundation.
    const impact = {
      25: "could help stock a family's pantry shelf for a week.",
      50: "could provide school supplies for two students.",
      100: "could support a newcomer family's first month of settlement help.",
      250: "could fund a community workshop for 20 participants.",
    };

    const format = (n) =>
      new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 }).format(n);

    const update = () => {
      const picked = form.querySelector('input[name="amount"]:checked');
      const freq = form.querySelector('input[name="frequency"]:checked');
      const customVal = Number.parseFloat(custom.value);
      const amount = custom.value && customVal > 0 ? customVal : picked ? Number(picked.value) : 0;
      const monthly = freq && freq.value === "monthly";

      if (!amount) {
        note.textContent = "Choose an amount to see how your gift helps.";
        submit.textContent = "Donate";
        return;
      }

      const text = impact[amount] || "goes directly to programs where the need is greatest right now.";
      note.textContent = `${format(amount)}${monthly ? " each month" : ""} ${text}`;
      submit.textContent = `Donate ${format(amount)}${monthly ? " / month" : ""}`;
    };

    form.addEventListener("change", (e) => {
      if (e.target.name === "amount") custom.value = "";
      update();
    });

    custom.addEventListener("input", () => {
      if (custom.value) {
        form.querySelectorAll('input[name="amount"]').forEach((r) => (r.checked = false));
      }
      update();
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const status = form.querySelector(".form-status");
      status.hidden = false;
      status.textContent =
        "Thank you! Online giving is being set up. A member of our team will follow up — or contact us to give today.";
    });

    update();
  }

  /* ---------- Generic form validation ---------- */
  function initForms() {
    const forms = document.querySelectorAll("form[data-validate]");

    forms.forEach((form) => {
      const status = form.querySelector(".form-status");

      const messageFor = (input) => {
        const v = input.validity;
        const label = input.dataset.label || "This field";
        if (v.valueMissing) return `${label} is required.`;
        if (v.typeMismatch && input.type === "email") return "Please enter a valid email address.";
        if (v.patternMismatch) return input.dataset.patternMessage || `${label} is not in the right format.`;
        if (v.tooShort) return `${label} should be at least ${input.minLength} characters.`;
        return "";
      };

      const check = (input) => {
        const field = input.closest(".field");
        const error = field && field.querySelector(".field__error");
        const msg = input.checkValidity() ? "" : messageFor(input);
        if (field) field.classList.toggle("has-error", Boolean(msg));
        if (error) error.textContent = msg;
        input.setAttribute("aria-invalid", msg ? "true" : "false");
        return !msg;
      };

      const inputs = form.querySelectorAll("input[required], select[required], textarea[required], input[pattern]");

      inputs.forEach((input) => {
        input.addEventListener("blur", () => check(input));
        input.addEventListener("input", () => {
          if (input.closest(".field")?.classList.contains("has-error")) check(input);
        });
      });

      form.addEventListener("submit", (e) => {
        e.preventDefault();
        let firstInvalid = null;
        inputs.forEach((input) => {
          if (!check(input) && !firstInvalid) firstInvalid = input;
        });

        if (firstInvalid) {
          firstInvalid.focus();
          return;
        }

        // No backend is wired up yet: confirm receipt client-side.
        // Replace with a fetch() to your form handler when one exists.
        if (status) {
          status.hidden = false;
          status.textContent = form.dataset.success || "Thank you — we've received your message.";
          status.focus();
        }
        form.reset();
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initNav();
    initHeader();
    initReveal();
    initYear();
    initProgramFilter();
    initDonate();
    initForms();
  });
})();
