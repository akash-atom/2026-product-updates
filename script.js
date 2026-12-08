/* 2026 product updates: custom JS for the Webflow page.
   ES5 / var only. Swiper is loaded from the CDN in the page footer. */
(function () {
  "use strict";

  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var WINDOW = 3; // months named in the progress label

  function $(sel, root) { return (root || document).querySelector(sel); }

  /* Month-by-month carousel (Swiper) */
  function initCarousel() {
    var root = $(".r26-swiper");
    if (!root || typeof Swiper === "undefined") return;

    var head = $("#by-month .r26-sec-head");
    var label = $(".r26-progress-label");
    var thumb = $(".r26-thumb");
    var total = root.querySelectorAll(".r26-swiper-slide").length;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Line the first slide up with the section heading, whatever the viewport.
    function edge() { return head ? Math.round(head.getBoundingClientRect().left) : 64; }

    var sw = new Swiper(root, {
      wrapperClass: "r26-swiper-wrapper",
      slideClass: "r26-swiper-slide",
      slidesPerView: "auto",
      spaceBetween: 16,
      slidesOffsetBefore: edge(),
      slidesOffsetAfter: edge(),
      speed: reduce ? 0 : 400,
      grabCursor: true,
      navigation: { nextEl: "[data-r26=next]", prevEl: "[data-r26=prev]", disabledClass: "is-disabled" }
    });

    function progress() {
      var p = Math.min(1, Math.max(0, sw.progress || 0));
      var start = Math.round(p * (total - WINDOW));
      if (label) label.textContent = MONTHS[start] + " – " + MONTHS[start + WINDOW - 1] + " of " + total + " months";
      // The thumb is 1/4 of the rail wide, so 300% of its own width is the full travel.
      if (thumb) thumb.style.transform = "translateX(" + (p * (total / WINDOW - 1) * 100) + "%)";
    }

    sw.on("progress", progress);
    sw.on("resize", function () {
      sw.params.slidesOffsetBefore = edge();
      sw.params.slidesOffsetAfter = edge();
      sw.update();
    });
    progress();
  }

  function init() { initCarousel(); }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
