/* ============================================================
   ONSIDE LIVE — js/main.js  (v3)
   المكوّنات الأساسية: الأيقونات، القائمة، النسخ، التمرير، الأسئلة...
   ============================================================ */

(function () {
  "use strict";

  /* ------------------------------------------------------------
     الإعدادات — عدّل من هنا فقط
     ------------------------------------------------------------ */

  // قائمة التحديثات (اتركها فارغة لعرض حالة "لا توجد تحديثات")
  // مثال: { date: "2026-12-20", text: "إضافة قنوات beIN Sports الجديدة." }
  var UPDATES = [];

  /* ------------------------------------------------------------
     أدوات مساعدة
     ------------------------------------------------------------ */
  function $(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function $all(selector, scope) {
    return Array.prototype.slice.call(
      (scope || document).querySelectorAll(selector)
    );
  }

  function renderIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  /* ------------------------------------------------------------
     Toast
     ------------------------------------------------------------ */
  var toastEl = $("#toast");
  var toastTimer = null;

  function showToast(message, isError) {
    if (!toastEl) return;

    var textEl = $(".toast-text", toastEl);
    if (textEl) textEl.textContent = message;

    toastEl.classList.toggle("is-error", Boolean(isError));
    toastEl.classList.add("is-visible");

    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, 2600);
  }

  /* ------------------------------------------------------------
     النسخ إلى الحافظة
     ------------------------------------------------------------ */
  function legacyCopy(text) {
    return new Promise(function (resolve, reject) {
      try {
        var textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.top = "-9999px";
        document.body.appendChild(textarea);
        textarea.select();

        var ok = document.execCommand("copy");
        document.body.removeChild(textarea);

        if (ok) resolve();
        else reject(new Error("copy-failed"));
      } catch (error) {
        reject(error);
      }
    });
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      // إذا رفض المتصفح الكتابة (مثلاً عند فتح الملف محلياً) نستخدم البديل
      return navigator.clipboard.writeText(text).catch(function () {
        return legacyCopy(text);
      });
    }

    return legacyCopy(text);
  }

  function initCopyButtons() {
    $all("[data-copy]").forEach(function (button) {
      var label = $(".btn-label", button);
      var originalLabel = label ? label.textContent : "";
      var resetTimer = null;

      button.addEventListener("click", function () {
        var value = button.getAttribute("data-copy") || "";
        var name = button.getAttribute("data-copy-label") || "النص";

        copyText(value)
          .then(function () {
            button.classList.add("is-copied");
            if (label) label.textContent = "تم النسخ";

            window.clearTimeout(resetTimer);
            resetTimer = window.setTimeout(function () {
              button.classList.remove("is-copied");
              if (label) label.textContent = originalLabel;
            }, 2000);

            showToast("تم نسخ " + name, false);
          })
          .catch(function () {
            showToast("تعذّر النسخ — انسخ الرقم يدوياً", true);
          });
      });
    });
  }

  /* ------------------------------------------------------------
     لقطة الهيرو: Skeleton → صورة / خطأ + إعادة المحاولة
     ------------------------------------------------------------ */
  function initScreenshots() {
    $all("[data-shot]").forEach(function (shot) {
      var img = $(".shot-img", shot);
      var errorBox = $(".shot-error", shot);
      var retryButton = $("[data-retry]", shot);

      if (!img) return;

      function onLoad() {
        shot.classList.remove("is-error");
        shot.classList.add("is-loaded");
        if (errorBox) errorBox.hidden = true;
      }

      function onError() {
        shot.classList.remove("is-loaded");
        shot.classList.add("is-error");
        if (errorBox) errorBox.hidden = false;
        renderIcons();
      }

      if (img.complete) {
        if (img.naturalWidth > 0) onLoad();
        else onError();
      }

      img.addEventListener("load", onLoad);
      img.addEventListener("error", onError);

      if (retryButton) {
        retryButton.addEventListener("click", function () {
          var base = img.getAttribute("data-src") || img.src.split("?")[0];
          shot.classList.remove("is-loaded", "is-error");
          if (errorBox) errorBox.hidden = true;
          img.src = base + "?retry=" + Date.now();
        });
      }
    });
  }

  /* ------------------------------------------------------------
     قائمة الجوال
     ------------------------------------------------------------ */
  function initMobileNav() {
    var toggle = $("#nav-toggle");
    var nav = $("#main-nav");
    if (!toggle || !nav) return;

    function closeNav() {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "فتح قائمة التنقل");
    }

    toggle.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      toggle.setAttribute(
        "aria-label",
        isOpen ? "إغلاق قائمة التنقل" : "فتح قائمة التنقل"
      );
    });

    $all("a", nav).forEach(function (link) {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });
  }

  /* ------------------------------------------------------------
     الهيدر + شريط تقدم التمرير + زر العودة للأعلى
     ------------------------------------------------------------ */
  function initScrollUI() {
    var header = $(".site-header");
    var progress = $("#scroll-progress");
    var toTop = $("#to-top");

    function onScroll() {
      var scrollTop = window.scrollY || document.documentElement.scrollTop;
      var max = document.documentElement.scrollHeight - window.innerHeight;

      if (header) header.classList.toggle("is-scrolled", scrollTop > 8);

      if (progress) {
        var ratio = max > 0 ? Math.min(scrollTop / max, 1) : 0;
        progress.style.width = (ratio * 100).toFixed(2) + "%";
      }

      if (toTop) toTop.classList.toggle("is-visible", scrollTop > 700);
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    if (toTop) {
      toTop.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  }

  /* ------------------------------------------------------------
     ظهور العناصر أثناء التمرير
     ------------------------------------------------------------ */
  function initReveal() {
    var items = $all("[data-reveal]");
    if (!items.length) return;

    if (!("IntersectionObserver" in window)) {
      items.forEach(function (item) {
        item.classList.add("is-visible");
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    items.forEach(function (item) {
      observer.observe(item);
    });
  }

  /* ------------------------------------------------------------
     الأسئلة الشائعة: سؤال واحد مفتوح في كل مرة
     ------------------------------------------------------------ */
  function initFaq() {
    var all = $all(".faq details");

    all.forEach(function (detail) {
      detail.addEventListener("toggle", function () {
        if (!detail.open) return;
        all.forEach(function (other) {
          if (other !== detail && other.open) other.open = false;
        });
      });
    });
  }

  /* ------------------------------------------------------------
     قائمة التحديثات (حالة فراغ / قائمة)
     ------------------------------------------------------------ */
  function initUpdates() {
    var listEl = $("#updates-list");
    var emptyEl = $("#updates-empty");
    if (!listEl || !emptyEl) return;

    if (!UPDATES.length) {
      listEl.hidden = true;
      emptyEl.hidden = false;
      return;
    }

    UPDATES.forEach(function (item) {
      var li = document.createElement("li");

      var time = document.createElement("time");
      time.textContent = item.date || "";

      var p = document.createElement("p");
      p.textContent = item.text || "";

      li.appendChild(time);
      li.appendChild(p);
      listEl.appendChild(li);
    });

    listEl.hidden = false;
    emptyEl.hidden = true;
  }

  /* ------------------------------------------------------------
     سنة الحقوق
     ------------------------------------------------------------ */
  function initYear() {
    var yearEl = $("#year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------
     الإقلاع
     ------------------------------------------------------------ */
  function init() {
    renderIcons();
    initCopyButtons();
    initScreenshots();
    initMobileNav();
    initScrollUI();
    initReveal();
    initFaq();
    initUpdates();
    initYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  // تُستخدم من ملفات أخرى (lightbox.js) عند الحاجة
  window.ONSideUI = {
    renderIcons: renderIcons,
    showToast: showToast
  };
})();
