(function () {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  const emailTo = "shoshanatherapy@rocketmail.com";
  const currentPage = location.pathname.split("/").pop() || "index.html";

  function setMenu(open) {
    if (!header || !toggle || !nav) return;
    header.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      setMenu(!header.classList.contains("is-open"));
    });
  }

  document.addEventListener("click", function (event) {
    if (!header || !header.classList.contains("is-open")) return;
    if (header.contains(event.target)) return;
    setMenu(false);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && header && header.classList.contains("is-open")) {
      setMenu(false);
      toggle.focus();
    }
  });

  if (header) {
    header.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });
  }

  window.addEventListener("scroll", function () {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }, { passive: true });

  const desktopNav = window.matchMedia("(min-width: 1081px)");
  function closeIfDesktop() {
    if (desktopNav.matches) setMenu(false);
  }
  if (desktopNav.addEventListener) desktopNav.addEventListener("change", closeIfDesktop);
  else if (desktopNav.addListener) desktopNav.addListener(closeIfDesktop);

  document.querySelectorAll(".nav-links a, .nav-cta").forEach(function (anchor) {
    if (anchor.getAttribute("href") === currentPage) anchor.setAttribute("aria-current", "page");
  });

  document.querySelectorAll("[data-session]").forEach(function (link) {
    link.addEventListener("click", function () {
      const select = document.getElementById("session");
      if (!select) return;
      select.value = link.getAttribute("data-session");
      select.setAttribute("aria-invalid", "false");
      const error = document.getElementById("session-error");
      if (error) error.textContent = "";
    });
  });

  const form = document.getElementById("consult-form");
  const success = document.getElementById("form-success");
  const successHeading = document.getElementById("success-heading");
  const successText = document.getElementById("success-text");
  const resetBtn = document.getElementById("form-reset");

  const rules = [
    {
      id: "name",
      test: function (value) { return value.trim().length >= 2; },
      message: "Please enter your name."
    },
    {
      id: "email",
      test: function (value) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()); },
      message: "Please enter a valid email address."
    },
    {
      id: "phone",
      test: function (value) {
        const digits = value.replace(/\D/g, "");
        return digits.length === 10 || (digits.length === 11 && digits.charAt(0) === "1");
      },
      message: "Please enter a 10-digit phone number."
    },
    {
      id: "session",
      test: function (value) { return value.trim() !== ""; },
      message: "Please choose a session type."
    },
    {
      id: "message",
      test: function (value) { return value.trim().length >= 10; },
      message: "Please write at least a short sentence."
    }
  ];

  function clearError(id) {
    const field = document.getElementById(id);
    const error = document.getElementById(id + "-error");
    if (field) field.setAttribute("aria-invalid", "false");
    if (error) error.textContent = "";
  }

  rules.forEach(function (rule) {
    const field = document.getElementById(rule.id);
    if (!field) return;
    field.addEventListener("input", function () { clearError(rule.id); });
    field.addEventListener("change", function () { clearError(rule.id); });
  });

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      let firstInvalid = null;
      const values = {};

      rules.forEach(function (rule) {
        const field = document.getElementById(rule.id);
        const error = document.getElementById(rule.id + "-error");
        const value = field ? field.value : "";
        values[rule.id] = value.trim();
        const valid = rule.test(value);
        if (field) field.setAttribute("aria-invalid", valid ? "false" : "true");
        if (error) error.textContent = valid ? "" : rule.message;
        if (!valid && !firstInvalid) firstInvalid = field;
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const subject = "Consultation request from " + values.name;
      const body = [
        "Name: " + values.name,
        "Email: " + values.email,
        "Phone: " + values.phone,
        "Preferred session: " + values.session,
        "",
        values.message
      ].join("\r\n");
      const href = "mailto:" + emailTo + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      const canOpenMail = href.length < 1900;

      successHeading.textContent = "Thank you, " + values.name + ".";
      successText.textContent = canOpenMail
        ? "Your " + values.session + " consultation request is ready. An email to Shoshana should have opened with your note — please send it so she receives it. If nothing opened, call or text 407-920-9490 or email shoshanatherapy@rocketmail.com."
        : "Your note is a little too long to open in an email link. Please call or text 407-920-9490 or email shoshanatherapy@rocketmail.com and mention that you would like a " + values.session + " session.";

      form.hidden = true;
      success.hidden = false;
      successHeading.focus();
      if (canOpenMail) window.open(href);
    });
  }

  if (resetBtn && form && success) {
    resetBtn.addEventListener("click", function () {
      form.reset();
      rules.forEach(function (rule) { clearError(rule.id); });
      success.hidden = true;
      form.hidden = false;
      document.getElementById("name").focus();
    });
  }

  const lightbox = document.getElementById("lightbox");
  if (lightbox && typeof lightbox.showModal === "function") {
    const lightboxImg = document.getElementById("lightbox-img");
    const lightboxCaption = document.getElementById("lightbox-caption");
    document.querySelectorAll(".gallery-item").forEach(function (button) {
      button.addEventListener("click", function () {
        const source = button.querySelector("img");
        if (!source || !lightboxImg || !lightboxCaption) return;
        lightboxImg.src = source.src;
        lightboxImg.alt = source.alt;
        lightboxCaption.textContent = button.getAttribute("data-caption") || source.alt;
        lightbox.showModal();
      });
    });
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) lightbox.close();
    });
  }
})();
