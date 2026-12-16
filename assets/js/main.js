(function () {
  document.documentElement.classList.add("js");

  /* Mobile menu ----------------------------------------------------------- */
  var navToggle = document.querySelector(".nav-toggle");
  function closeNav() {
    document.body.classList.remove("nav-open");
    if (navToggle) navToggle.setAttribute("aria-expanded", "false");
  }
  if (navToggle) {
    navToggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* Experiences sub-menu -------------------------------------------------- */
  document.querySelectorAll(".has-sub").forEach(function (item) {
    var btn = item.querySelector(".sub-toggle");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var open = item.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    item.addEventListener("focusout", function (e) {
      if (window.matchMedia("(min-width: 961px)").matches && !item.contains(e.relatedTarget)) {
        item.classList.remove("is-open");
        btn.setAttribute("aria-expanded", "false");
      }
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    document.querySelectorAll(".has-sub.is-open").forEach(function (item) {
      item.classList.remove("is-open");
      var btn = item.querySelector(".sub-toggle");
      btn.setAttribute("aria-expanded", "false");
      btn.focus();
    });
    if (document.body.classList.contains("nav-open")) { closeNav(); navToggle.focus(); }
  });
  document.addEventListener("click", function (e) {
    document.querySelectorAll(".has-sub.is-open").forEach(function (item) {
      if (!item.contains(e.target) && window.matchMedia("(min-width: 961px)").matches) {
        item.classList.remove("is-open");
        item.querySelector(".sub-toggle").setAttribute("aria-expanded", "false");
      }
    });
  });
  // Close the mobile menu when following an on-page link
  document.querySelectorAll(".nav a[href*='#']").forEach(function (a) {
    a.addEventListener("click", closeNav);
  });

  /* Sample menu tabs ------------------------------------------------------ */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".menu-tab"));
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus();
  }
  if (tabs.length) {
    selectTab(tabs[0], false);
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { selectTab(tab, false); });
      tab.addEventListener("keydown", function (e) {
        var next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : null;
        if (next === null) return;
        e.preventDefault();
        selectTab(tabs[(next + tabs.length) % tabs.length], true);
      });
    });
  }

  /* Fade sections in ------------------------------------------------------ */
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* Enquiry form ---------------------------------------------------------- */
  // Pre-select the experience from links such as contact.html?experience=farmhouse
  var preset = new URLSearchParams(window.location.search).get("experience");
  var experiences = {
    "private-chef": "Private Chef Experience",
    "farmhouse": "Farmhouse Dining and Celebrations",
    "event-catering": "Event Catering"
  };

  var messages = {
    name: "Please tell us your name.",
    email: "Please enter your email address so Andi can reply.",
    emailFormat: "That email address doesn’t look quite right. Please check it.",
    message: "Please tell us a little about your gathering."
  };

  function setError(field, text) {
    var input = field.querySelector("input, select, textarea");
    var error = field.querySelector(".error");
    if (text) {
      input.setAttribute("aria-invalid", "true");
      if (error) error.textContent = text;
    } else {
      input.removeAttribute("aria-invalid");
      if (error) error.textContent = "";
    }
  }

  function check(input) {
    var field = input.closest(".field");
    if (!field) return true;
    var value = input.value.trim();
    var text = "";
    if (input.required && !value) text = messages[input.name] || "Please fill in this field.";
    else if (input.type === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) text = messages.emailFormat;
    setError(field, text);
    return !text;
  }

  document.querySelectorAll("form.enquiry").forEach(function (form) {
    var select = form.querySelector("select[name='experience']");
    if (select && preset && experiences[preset]) select.value = experiences[preset];

    form.querySelectorAll("[required], input[type='email']").forEach(function (input) {
      input.addEventListener("blur", function () { if (input.value) check(input); });
      input.addEventListener("input", function () {
        if (input.getAttribute("aria-invalid") === "true") check(input);
      });
    });

    form.addEventListener("submit", function (event) {
      var firstBad = null;
      form.querySelectorAll("[required], input[type='email']").forEach(function (input) {
        if (!check(input) && !firstBad) firstBad = input;
      });
      var status = form.querySelector(".form__status");
      if (firstBad) {
        event.preventDefault();
        if (status) status.textContent = "Please check the highlighted fields.";
        firstBad.focus();
        return;
      }
      if (status) status.textContent = "";
    });
  });

  document.querySelectorAll("[data-carousel]").forEach(function (carousel) {
    var track = carousel.querySelector(".carousel__track");
    var prev = carousel.querySelector(".carousel__btn--prev");
    var next = carousel.querySelector(".carousel__btn--next");
    function step(dir) {
      var slides = Array.prototype.slice.call(track.children);
      var left = track.scrollLeft;
      var target = dir > 0
        ? slides.find(function (s) { return s.offsetLeft > left + 4; })
        : slides.slice().reverse().find(function (s) { return s.offsetLeft < left - 4; });
      track.scrollTo({ left: target ? target.offsetLeft : (dir > 0 ? track.scrollWidth : 0) });
    }
    function update() {
      prev.disabled = track.scrollLeft <= 4;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    }
    prev.addEventListener("click", function () { step(-1); });
    next.addEventListener("click", function () { step(1); });
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    });
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    track.querySelectorAll("img").forEach(function (img) { img.addEventListener("load", update); });
    update();
  });

  /* Photo lightbox for the room galleries ------------------------------- */
  var galleries = document.querySelectorAll("[data-lightbox]");
  if (galleries.length) {
    var box = document.createElement("div");
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Photo viewer");
    box.hidden = true;
    box.innerHTML =
      '<button class="lightbox__close" type="button" aria-label="Close photo viewer"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      '<button class="lightbox__btn lightbox__btn--prev" type="button" aria-label="Previous photo"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M15 5l-7 7 7 7"/></svg></button>' +
      '<figure class="lightbox__figure"><img class="lightbox__img" alt=""><figcaption class="lightbox__count" aria-live="polite"></figcaption></figure>' +
      '<button class="lightbox__btn lightbox__btn--next" type="button" aria-label="Next photo"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M9 5l7 7-7 7"/></svg></button>';
    document.body.appendChild(box);
    var lbImg = box.querySelector(".lightbox__img");
    var lbCount = box.querySelector(".lightbox__count");
    var lbPrev = box.querySelector(".lightbox__btn--prev");
    var lbNext = box.querySelector(".lightbox__btn--next");
    var lbClose = box.querySelector(".lightbox__close");
    var current = [], index = 0, opener = null;

    function largest(img) {
      var pic = img.closest("picture");
      var src = pic && pic.querySelector("source");
      var set = (src && src.getAttribute("srcset")) || img.getAttribute("srcset");
      if (!set) return img.currentSrc || img.src;
      var parts = set.split(",").map(function (s) { return s.trim().split(/\s+/); });
      parts.sort(function (a, b) { return parseInt(b[1], 10) - parseInt(a[1], 10); });
      return parts[0][0];
    }
    function show(i) {
      index = (i + current.length) % current.length;
      var img = current[index];
      lbImg.src = largest(img);
      lbImg.alt = img.alt;
      lbCount.textContent = (index + 1) + " of " + current.length;
    }
    function open(list, i, from) {
      current = list; opener = from;
      show(i);
      box.hidden = false;
      document.documentElement.classList.add("lightbox-open");
      lbClose.focus();
    }
    function close() {
      box.hidden = true;
      document.documentElement.classList.remove("lightbox-open");
      lbImg.removeAttribute("src");
      if (opener) opener.focus();
    }
    lbPrev.addEventListener("click", function () { show(index - 1); });
    lbNext.addEventListener("click", function () { show(index + 1); });
    lbClose.addEventListener("click", close);
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    document.addEventListener("keydown", function (e) {
      if (box.hidden) return;
      if (e.key === "Escape") { e.preventDefault(); close(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); show(index + 1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); show(index - 1); }
      else if (e.key === "Tab") {
        var f = [lbClose, lbPrev, lbNext];
        var at = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(at + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
      }
    });
    var startX = null;
    box.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
    box.addEventListener("touchend", function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) show(index + (dx < 0 ? 1 : -1));
      startX = null;
    });

    galleries.forEach(function (gallery) {
      var figs = Array.prototype.slice.call(gallery.querySelectorAll("figure"));
      var imgs = figs.map(function (f) { return f.querySelector("img"); });
      figs.forEach(function (fig, i) {
        fig.setAttribute("tabindex", "0");
        fig.setAttribute("role", "button");
        fig.setAttribute("aria-label", "View larger: " + imgs[i].alt);
        fig.addEventListener("click", function () { open(imgs, i, fig); });
        fig.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(imgs, i, fig); }
        });
      });
    });
  }

  var year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
})();
