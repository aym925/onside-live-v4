/* ============================================================
   ONSIDE LIVE — js/stats.js
   عدّاد تصاعدي لأرقام الإحصائيات في الهيرو ([data-count])
   يعمل فقط إذا كان المتصفح يدعم IntersectionObserver
   ============================================================ */

(function () {
  "use strict";

  var reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function animate(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    if (isNaN(target)) return;

    var duration = 1100;
    var start = null;

    function frame(now) {
      if (start === null) start = now;
      var progress = Math.min((now - start) / duration, 1);
      // ease-out
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) window.requestAnimationFrame(frame);
      else el.textContent = String(target);
    }

    window.requestAnimationFrame(frame);
  }

  function init() {
    var items = document.querySelectorAll("[data-count]");
    if (!items.length) return;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      return; // يبقى الرقم النهائي كما هو في HTML
    }

    items.forEach(function (el) {
      el.textContent = "0";
    });

    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          animate(entry.target);
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.4 }
    );

    items.forEach(function (el) {
      observer.observe(el);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
