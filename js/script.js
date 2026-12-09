/* =========================================================
   VIVERA CARE — main script
========================================================= */
$(function () {

  /* ---------- Preloader ---------- */
  $(window).on("load", function () {
    setTimeout(function () {
      $("#preloader").addClass("hide");
    }, 500);
  });

  /* ---------- AOS init ---------- */
  if (window.AOS) {
    AOS.init({ once: true, duration: 800, easing: "ease-out-cubic" });
  }

  /* ---------- Vanilla-Tilt init (3D tilt cards) ---------- */
  if (window.VanillaTilt) {
    VanillaTilt.init(document.querySelectorAll("[data-tilt]"), {
      max: 8,
      speed: 500,
      glare: false,
      scale: 1.02,
    });
  }

  /* ---------- Sticky navbar shrink on scroll ---------- */
  const $nav = $("#mainNav");
  const $backToTop = $("#backToTop");

  $(window).on("scroll", function () {
    const scrollY = $(window).scrollTop();
    $nav.toggleClass("scrolled", scrollY > 60);
    $backToTop.toggleClass("show", scrollY > 500);
    updateActiveNav();
  });

  /* ---------- Back to top ---------- */
  $backToTop.on("click", function () {
    $("html, body").animate({ scrollTop: 0 }, 700);
  });

  /* ---------- Smooth scroll + close mobile menu ---------- */
  $('a.nav-link[href^="#"], a.navbar-brand, a[href^="#"].btn-cta, .scroll-cue, a.service-link').on("click", function (e) {
    const href = $(this).attr("href");
    if (!href || href.charAt(0) !== "#" || href.length < 2) return;
    const target = $(href);
    if (target.length) {
      e.preventDefault();
      $("html, body").animate({ scrollTop: target.offset().top - 70 }, 700);
      const $collapse = $("#navMenu");
      if ($collapse.hasClass("show")) {
        bootstrap.Collapse.getOrCreateInstance($collapse[0]).hide();
      }
    }
  });

  /* ---------- Active nav link highlight ---------- */
  const sections = ["home", "about", "services", "doctors", "gallery", "testimonials", "contact"];
  function updateActiveNav() {
    const scrollPos = $(window).scrollTop() + 120;
    let current = sections[0];
    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el && el.offsetTop <= scrollPos) current = id;
    });
    $(".main-nav .nav-link").removeClass("active");
    $('.main-nav .nav-link[href="#' + current + '"]').addClass("active");
  }

  /* ---------- Animated counters (IntersectionObserver) ---------- */
  const counters = document.querySelectorAll(".counter");
  if (counters.length) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach((c) => counterObserver.observe(c));
  }

  function animateCounter(el) {
    const target = parseInt(el.getAttribute("data-count"), 10) || 0;
    const duration = 1600;
    const start = performance.now();
    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target).toLocaleString();
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target.toLocaleString();
    }
    requestAnimationFrame(step);
  }

  /* ---------- Doctor slider (drag/arrow scroll) ---------- */
  const $docTrack = $("#doctorTrack");
  $("#docNext").on("click", function () {
    $docTrack.animate({ scrollLeft: "+=296" }, 400);
  });
  $("#docPrev").on("click", function () {
    $docTrack.animate({ scrollLeft: "-=296" }, 400);
  });

  /* ---------- Testimonials slider ---------- */
  const $testiTrack = $("#testiTrack");
  const $testiCards = $testiTrack.find(".testi-card");
  const $testiDots = $("#testiDots");
  let testiIndex = 0;
  let testiTimer;

  $testiCards.each(function (i) {
    $testiDots.append('<button aria-label="Go to testimonial ' + (i + 1) + '"></button>');
  });
  const $dots = $testiDots.find("button");

  function goToTesti(i) {
    testiIndex = (i + $testiCards.length) % $testiCards.length;
    $testiTrack.css("transform", "translateX(-" + testiIndex * 100 + "%)");
    $dots.removeClass("active").eq(testiIndex).addClass("active");
  }
  function startTestiAuto() {
    clearInterval(testiTimer);
    testiTimer = setInterval(() => goToTesti(testiIndex + 1), 5000);
  }
  $dots.on("click", function () {
    goToTesti($dots.index(this));
    startTestiAuto();
  });
  goToTesti(0);
  startTestiAuto();

  /* ---------- Gallery lightbox modal ---------- */
  $(".gallery-item").on("click", function () {
    const src = $(this).data("img");
    $("#imgModalPic").attr("src", src);
  });

  /* ---------- Appointment form (client-side demo submit) ---------- */
  $("#appointmentForm").on("submit", function (e) {
    e.preventDefault();
    const form = this;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    $("#formSuccess").addClass("show");
    form.reset();
    setTimeout(() => $("#formSuccess").removeClass("show"), 6000);
  });

  $("#contactForm").on("submit", function (e) {
    e.preventDefault();
    const $btn = $(this).find("button[type=submit]");
    const original = $btn.html();
    $btn.html('<i class="fa-solid fa-check"></i> Message Sent!');
    this.reset();
    setTimeout(() => $btn.html(original), 2500);
  });

  $(".newsletter-form").on("submit", function (e) {
    e.preventDefault();
    const $btn = $(this).find("button");
    const original = $btn.text();
    $btn.text("Subscribed!");
    this.reset();
    setTimeout(() => $btn.text(original), 2200);
  });

  /* ---------- Custom cursor ---------- */
  const $dot = $(".cursor-dot");
  const $ring = $(".cursor-ring");
  if (window.matchMedia("(pointer: fine)").matches) {
    $(document).on("mousemove", function (e) {
      $dot.css({ left: e.clientX, top: e.clientY });
      $ring.css({ left: e.clientX, top: e.clientY });
    });
    $("a, button, .service-card, .doctor-flip, .gallery-item").on("mouseenter", function () {
      $ring.addClass("grow");
    }).on("mouseleave", function () {
      $ring.removeClass("grow");
    });
  } else {
    $dot.hide();
    $ring.hide();
  }

  /* ---------- Set min date for appointment date input to today ---------- */
  const today = new Date().toISOString().split("T")[0];
  $('#appointmentForm input[name="date"]').attr("min", today);

});
