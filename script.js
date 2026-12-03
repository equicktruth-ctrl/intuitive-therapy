(function () {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  const emailTo = "shoshanatherapy@rocketmail.com";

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

  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
  const sections = Array.prototype.map.call(navAnchors, function (anchor) {
    return document.querySelector(anchor.getAttribute("href"));
  }).filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navAnchors.forEach(function (anchor) {
          const current = anchor.getAttribute("href") === "#" + entry.target.id;
          if (current) anchor.setAttribute("aria-current", "true");
          else anchor.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-30% 0px -60% 0px", threshold: 0.01 });
    sections.forEach(function (section) { spy.observe(section); });
  }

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

  const carousel = document.getElementById("testimonial-carousel");
  if (carousel) {
    const slides = Array.prototype.slice.call(carousel.querySelectorAll(".slide"));
    const dots = Array.prototype.slice.call(carousel.querySelectorAll(".dot"));
    const pauseBtn = carousel.querySelector(".pause-btn");
    const motionOK = window.matchMedia("(prefers-reduced-motion: reduce)").matches === false;
    let index = 0;
    let timer = null;
    let paused = !motionOK;

    function render(next) {
      index = (next + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        const active = i === index;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", active ? "false" : "true");
      });
      dots.forEach(function (dot, i) {
        const active = i === index;
        dot.classList.toggle("is-active", active);
        if (active) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });
    }

    function stop() {
      if (timer) window.clearInterval(timer);
      timer = null;
    }

    function start() {
      stop();
      if (paused || !motionOK) return;
      timer = window.setInterval(function () { render(index + 1); }, 7000);
    }

    function setPaused(nextPaused) {
      paused = nextPaused;
      if (pauseBtn) {
        pauseBtn.setAttribute("aria-pressed", paused ? "true" : "false");
        pauseBtn.textContent = paused ? "Play" : "Pause";
      }
      if (paused) stop();
      else start();
    }

    carousel.querySelector("[data-carousel='prev']").addEventListener("click", function () {
      render(index - 1);
      start();
    });
    carousel.querySelector("[data-carousel='next']").addEventListener("click", function () {
      render(index + 1);
      start();
    });
    dots.forEach(function (dot, i) {
      dot.addEventListener("click", function () {
        render(i);
        start();
      });
    });
    if (pauseBtn) {
      if (paused) setPaused(true);
      pauseBtn.addEventListener("click", function () { setPaused(!paused); });
    }

    carousel.addEventListener("mouseenter", stop);
    carousel.addEventListener("mouseleave", start);
    carousel.addEventListener("focusin", stop);
    carousel.addEventListener("focusout", function (event) {
      if (!carousel.contains(event.relatedTarget)) start();
    });
    carousel.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") render(index - 1);
      if (event.key === "ArrowRight") render(index + 1);
    });

    let touchX = null;
    carousel.addEventListener("touchstart", function (event) {
      touchX = event.changedTouches[0].screenX;
    }, { passive: true });
    carousel.addEventListener("touchend", function (event) {
      if (touchX === null) return;
      const delta = event.changedTouches[0].screenX - touchX;
      if (Math.abs(delta) > 40) render(index + (delta < 0 ? 1 : -1));
      touchX = null;
      start();
    }, { passive: true });

    if ("IntersectionObserver" in window) {
      const watch = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) start();
          else stop();
        });
      }, { threshold: 0.35 });
      watch.observe(carousel);
    } else {
      start();
    }
  }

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
})();
