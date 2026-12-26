/* ============================================================
   ONSIDE LIVE — js/lightbox.js
   معرض اللقطات: حالات التحميل (Skeleton / Error) + اللايت بوكس
   ============================================================ */

(function () {
  "use strict";

  function $(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function $all(selector, scope) {
    return Array.prototype.slice.call(
      (scope || document).querySelectorAll(selector)
    );
  }

  function initGallery() {
    var lightbox = $("#lightbox");
    var lightboxImg = $("#lightbox-img");
    var lightboxCaption = $("#lightbox-caption");
    var lastFocused = null;

    function openLightbox(src, caption, alt) {
      if (!lightbox || !lightboxImg) return;
      lastFocused = document.activeElement;
      lightboxImg.src = src;
      lightboxImg.alt = alt || caption || "";
      if (lightboxCaption) lightboxCaption.textContent = caption || "";
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
      var closeBtn = $(".lightbox__close", lightbox);
      if (closeBtn) closeBtn.focus();
    }

    function closeLightbox() {
      if (!lightbox || lightbox.hidden) return;
      lightbox.hidden = true;
      document.body.style.overflow = "";
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    }

    $all("[data-lightbox]").forEach(function (item) {
      var img = $(".shot-card__img", item);
      var errorBox = $(".shot-card__error", item);

      if (img) {
        var markLoaded = function () {
          item.classList.remove("is-error");
          item.classList.add("is-loaded");
          if (errorBox) errorBox.hidden = true;
        };
        var markError = function () {
          item.classList.remove("is-loaded");
          item.classList.add("is-error");
          if (errorBox) errorBox.hidden = false;
          if (window.ONSideUI) window.ONSideUI.renderIcons();
        };

        if (img.complete) {
          if (img.naturalWidth > 0) markLoaded();
          else markError();
        }
        img.addEventListener("load", markLoaded);
        img.addEventListener("error", markError);
      }

      item.addEventListener("click", function () {
        if (item.classList.contains("is-error")) return;
        openLightbox(
          item.getAttribute("data-full") || (img ? img.src : ""),
          item.getAttribute("data-caption") || "",
          img ? img.alt : ""
        );
      });
    });

    if (lightbox) {
      $all("[data-lightbox-close]", lightbox).forEach(function (el) {
        el.addEventListener("click", closeLightbox);
      });

      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") closeLightbox();
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initGallery);
  } else {
    initGallery();
  }
})();
