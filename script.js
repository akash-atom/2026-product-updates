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

  // "In the flow" video carousel (Swiper; its CSS isn't loaded, the r26-reel classes carry the layout). Cards hold
  // native Webflow Video embeds: a video someone played is reloaded (which stops it) once another slide is chosen.
  function initReel() {
    var root = $('[data-r26="reel"]');
    if (!root || typeof Swiper === "undefined") return;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var sw = new Swiper(root, {
      wrapperClass: "r26-reel-wrapper",
      slideClass: "r26-reel-slide",
      slidesPerView: "auto",
      spaceBetween: 24,
      breakpoints: { 0: { spaceBetween: 16 }, 768: { spaceBetween: 24 } },
      speed: reduce ? 0 : 500,
      grabCursor: true,
      navigation: { nextEl: '[data-r26="flow-next"]', prevEl: '[data-r26="flow-prev"]', disabledClass: "is-disabled" }
    });
    // Clicking into a cross-origin iframe blurs the window and leaves it as the active element.
    window.addEventListener("blur", function () {
      var f = document.activeElement;
      if (f && f.tagName === "IFRAME" && root.contains(f)) f.setAttribute("data-played", "");
    });
    sw.on("slideChange", function () {
      var active = sw.slides[sw.activeIndex];
      var played = root.querySelectorAll("iframe[data-played]");
      for (var i = 0; i < played.length; i++) {
        if (active.contains(played[i])) continue;
        played[i].removeAttribute("data-played");
        played[i].src = played[i].src;
      }
    });
  }

  /* Release dates and titles from the 2026 Releases CMS collection (heatmap only). */
  var RELEASES = {
    "2026-01-02": ["New integrations to power your workflows","Determine approvers at runtime","Align workflows with specific dates and milestones"],
    "2026-01-16": ["Custom domains for your Atomicwork portal","Turn Rapid7 investigations into action"],
    "2026-01-30": ["Speak to Atom in your language","Atom, without the @","Smarter user access with domain-based controls","See what's driving your Insights"],
    "2026-02-06": ["Bring Atom's intelligence to your email channel","Find the right requests faster with dedicated views"],
    "2026-02-13": ["Attach files anywhere","Know the difference between a thank-you and a new issue","Customize the preview when hovering over a user's name","More power in your workflow toolkit"],
    "2026-02-20": ["See what's really happening with your changes","No more stale approvals cluttering your queue","Track incident trends from first response to resolution"],
    "2026-02-27": ["Know exactly how your service requests are performing","Import your assets without breaking a sweat","Get dashboards built around the metrics you actually care about","Atom now learns smarter from your Slack conversations"],
    "2026-03-06": ["Access that expires so you don't have to remember to revoke it","New integrations to power your processes","More workflow muscle for smarter automations","Set up workspaces that match how each team actually works"],
    "2026-03-20": ["Smart prompts that know what you need","AI-powered Recommendations to boost deflection","New integrations to build better workflows"],
    "2026-03-27": ["Go from spreadsheet to dropdowns in one step","Lists that fit the way you work"],
    "2026-04-17": ["Iterate freely, promote when ready","Atom listens better now"],
    "2026-04-24": ["Same platform, new look","Build automations by describing them","Let AI write your workflow code","Arrange your dashboard, your way","Spot what matters with treemap charts"],
    "2026-05-01": ["New: Upgrading the Atom experience on Teams","Set yourself as away, skip the queue","Contextual workflows for smarter automation","Every access request, tracked automatically","Sign in with Azure AD via SAML"],
    "2026-05-08": ["Skip the scroll, jump to the latest update","A smarter Atom landing for every user"],
    "2026-05-15": ["Audit logs you can filter, export, and trust","Skip straight to the latest update on changes and problems"],
    "2026-05-22": ["Connect related work without leaving the request","Sharper access reviews with real usage data","Upgrades to the Analytics views"],
    "2026-05-27": ["Use Atomicwork from Claude, Cursor, or any MCP-compatible AI assistant"],
    "2026-05-28": ["See where conversations flow and where they leak"],
    "2026-05-29": ["Lock credentials to the endpoints you trust","Approvals don't stall when an owner is out","User exports now include workspace roles"],
    "2026-06-04": ["Use the AI Workforce on top of your ServiceNow platform"],
    "2026-06-05": ["Decide which email senders you trust"],
    "2026-06-12": ["Ingest Data sources from Notion","New IdPs for IGA: Google Workspace and JumpCloud"],
    "2026-06-16": ["Custom Objects to model any data your team works with"],
    "2026-06-17": ["Triage and manage major incidents end-to-end"],
    "2026-06-18": ["Employees can raise their own change requests"],
    "2026-06-19": ["Additional single sign-on options for your team","Find integrations faster with category browsing"],
    "2026-06-23": ["Everything about a user, on one page"],
    "2026-07-01": ["Automate your assets like you do requests"],
    "2026-07-10": ["Build one employee profile from every system"],
    "2026-07-14": ["Your whole support conversation, now inside Teams"],
    "2026-07-16": ["Control how Atom responds in Slack channels"],
    "2026-07-17": ["Sort any queue the way you think","Filter queues by follower, approver, and more","A cleaner, faster editor on every request"],
    "2026-07-24": ["Scope custom objects to the right workspaces"],
    "2026-07-30": ["Self-hosted MCP servers for your AI Workforce"],
    "2026-08-11": ["Talk to Atom like any other Slack DM"],
    "2026-08-14": ["Monitor and fix syncs without leaving the page"],
    "2026-08-17": ["Coworkers that pause instead of giving up","Know who a Coworker acted for","Connect your own systems to a Coworker","Coworkers that remember what they've done","Put hard rules around every tool call"],
    "2026-08-18": ["Yes, we Kanban!"],
    "2026-08-19": ["Manage an asset without leaving its page"],
    "2026-08-20": ["Give agents the employee view on their requests"],
    "2026-08-21": ["Your personal lists now work like the queue","Bulk-import records into any custom object","See and trust every AI integration you add","Clone more of what you've already built"],
    "2026-08-22": ["Let ADP drive onboarding and offboarding"],
    "2026-08-23": ["Manage every device from one asset inventory"],
    "2026-08-28": ["Approve or decline without opening a request","Automations that know when files are attached"],
    "2026-08-31": ["See what a user owns, accesses, and changed"],
    "2026-09-02": ["Automate people-driven workflows"],
    "2026-09-04": ["See what your AI Coworkers cost per request","Set up and tune every AI Coworker in one place","Bring the AI Workforce to HR service delivery too"],
    "2026-09-11": ["Follow and mention teams, not just people","Restart a stalled approval stage","Simpler, safer connections for your AI Workforce"],
    "2026-09-19": ["Create tickets by chatting with Atom","Reply and change status in one step"],
    "2026-09-26": ["Create requests without losing your place","Reply faster with a better composer","More context without more clicks"],
    "2026-09-29": ["Give every task in a change its own conversation"],
    "2026-09-30": ["Request details, arranged the way you work"],
    "2026-10-09": ["Approval workflows that handle cancellations","Close requests in bulk, even when fields are required","Classify requests by category, type, and item","Edit problem assessments right on the problem"],
    "2026-10-13": ["Find, filter, and manage anyone from the People directory"],
    "2026-10-21": ["See every workflow run, from trigger to ticket"],
    "2026-10-23": ["Keep your change data when a stage restarts","Email threads that are easier to follow"],
    "2026-10-26": ["Atom's got its 👀 on your Slack threads"],
    "2026-10-27": ["Write a script once, reuse it everywhere"],
    "2026-10-28": ["Make default attributes fit your team's language"],
    "2026-10-29": ["Start workflows from anywhere, or on a schedule"],
    "2026-10-30": ["Forwarded emails reach the right requester"],
    "2026-11-02": ["Slice every default report the way you need"],
    "2026-11-03": ["Manage Addigy devices alongside your MDMs"],
    "2026-11-04": ["Bring your own Skills to your AI Workforce"],
    "2026-11-05": ["Tell Service Assist what you need, and it sets it up"],
    "2026-11-12": ["Keep secrets out of your code"],
    "2026-11-13": ["Put AI Coworkers on a schedule"],
    "2026-11-16": ["Test and tune your AI Coworkers"],
    "2026-11-17": ["Mask sensitive data in conversations and tickets"],
    "2026-11-18": ["Connect Okta without an admin API token"],
    "2026-11-19": ["Decide exactly what syncs with ServiceNow"],
    "2026-11-20": ["Service Assist covers more of the admin portal","Control who can use each tool","Provision access to apps without connectors","See what changed in user updates"],
    "2026-11-24": ["Describe an automation, review every step"],
    "2026-11-25": ["Stop changes landing in a freeze","Schedule automations on changes","Draft, version, and restore change templates"],
    "2026-11-26": ["Forward any request to anyone by email"],
    "2026-11-27": ["More device and Slack admin, inside Atomicwork","Find where a support email went","Service Assist opens beside your page"],
    "2026-12-04": ["API keys now expire, with reminders"]
  };

  /* Hero heatmap: one square per day of 2026, Monday-first weeks. */
  function initHeatmap() {
    var host = $("[data-ri=heatmap]");
    var status = $("[data-ri=status]");
    if (!host) return;

    var CELL = 18, GAP = 4, LABEL_W = 32, LABEL_GAP = 12;
    var STEP = CELL + GAP;
    var idle = status ? status.textContent : "";
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function pad(n) { return (n < 10 ? "0" : "") + n; }
    function key(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
    function level(n) { return n >= 4 ? 4 : n; } // 0 uses the base swatch, 1-4 use .l1-.l4

    var start = new Date(2026, 0, 1);
    var offset = (start.getDay() + 6) % 7; // Monday = 0
    var cells = [];
    var monthCols = [];

    var wrap = document.createElement("div");
    wrap.style.cssText = "position:relative;width:" + (LABEL_W + LABEL_GAP + 53 * STEP - GAP) + "px;padding-top:28px";

    var rowLabels = document.createElement("div");
    rowLabels.setAttribute("aria-hidden", "true");
    rowLabels.style.cssText = "position:absolute;left:0;top:28px;width:" + LABEL_W + "px";
    ["Mon", "", "Wed", "", "Fri", "", ""].forEach(function (t) {
      var l = document.createElement("div");
      l.textContent = t;
      l.style.cssText = "height:" + CELL + "px;margin-bottom:" + GAP + "px;font:12px/" + CELL + "px monospace;color:#5c5c5c";
      rowLabels.appendChild(l);
    });
    wrap.appendChild(rowLabels);

    var grid = document.createElement("div");
    grid.style.cssText = "display:grid;grid-auto-flow:column;grid-template-rows:repeat(7," + CELL + "px);grid-auto-columns:" + CELL + "px;gap:" + GAP + "px;margin-left:" + (LABEL_W + LABEL_GAP) + "px";
    wrap.appendChild(grid);

    // Leading blanks keep Jan 1 on its weekday row.
    for (var b = 0; b < offset; b++) grid.appendChild(document.createElement("div"));

    var day = new Date(start.getTime());
    var i = 0;
    while (day.getFullYear() === 2026) {
      var k = key(day);
      var list = RELEASES[k] || [];
      var col = Math.floor((offset + i) / 7);
      var c = document.createElement("div");
      c.className = "r26-sw" + (list.length ? " l" + level(list.length) : "");
      c.style.cssText = "width:" + CELL + "px;height:" + CELL + "px;box-sizing:border-box";
      c.setAttribute("data-date", k);
      if (list.length) {
        c.tabIndex = 0;
        c.setAttribute("role", "button");
        c.setAttribute("aria-label", MONTHS[day.getMonth()] + " " + day.getDate() + ": " + list.length + (list.length === 1 ? " release" : " releases"));
        c.style.cursor = "pointer";
      }
      if (!reduce) c.style.opacity = "0";
      c.setAttribute("data-col", col);
      // The first Monday of a month names its column.
      if (day.getDay() === 1 && monthCols[day.getMonth()] === undefined) monthCols[day.getMonth()] = col;
      grid.appendChild(c);
      cells.push(c);
      day.setDate(day.getDate() + 1);
      i++;
    }

    monthCols.forEach(function (col, m) {
      var t = document.createElement("div");
      t.textContent = MONTHS[m];
      t.setAttribute("aria-hidden", "true");
      t.style.cssText = "position:absolute;top:0;left:" + (LABEL_W + LABEL_GAP + col * STEP) + "px;font:12px/16px monospace;color:#5c5c5c";
      wrap.appendChild(t);
    });

    function show(el) {
      if (!status) return;
      var k = el.getAttribute("data-date");
      var list = RELEASES[k];
      if (!list) return;
      var d = k.split("-");
      status.textContent = "";
      var when = document.createElement("span");
      when.textContent = MONTHS[+d[1] - 1] + " " + (+d[2]);
      when.style.cssText = "font-family:monospace;font-size:12px;color:#b98af4;margin-right:10px";
      status.appendChild(when);
      status.appendChild(document.createTextNode(list[0] + (list.length > 1 ? " + " + (list.length - 1) + " more" : "")));
    }
    function reset() { if (status) status.textContent = idle; }

    grid.addEventListener("mouseover", function (e) { if (e.target.getAttribute && e.target.getAttribute("data-date")) show(e.target); });
    grid.addEventListener("mouseleave", reset);
    grid.addEventListener("focusin", function (e) { show(e.target); });
    grid.addEventListener("focusout", reset);
    grid.addEventListener("click", function (e) {
      var k = e.target.getAttribute && e.target.getAttribute("data-date");
      var s = $("[data-fs-list-search], input[fs-list-field], .r26-search input");
      if (!k || !RELEASES[k] || !s) return;
      s.value = RELEASES[k][0];
      s.dispatchEvent(new Event("input", { bubbles: true }));
      var idx = $("#index"); if (idx) idx.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    });

    host.appendChild(wrap);

    function fill() {
      if (!window.gsap) { cells.forEach(function (c) { c.style.opacity = "1"; }); return; }
      gsap.to(cells, { opacity: 1, duration: 0.3, ease: "power1.out", delay: function (n, el) { return Math.min(el.getAttribute("data-col") * 12, 600) / 1000; } });
    }
    if (reduce || !("IntersectionObserver" in window)) fill();
    else {
      var io = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { fill(); io.disconnect(); }
      }, { threshold: 0.2 });
      io.observe(host);
    }
  }

  // By-area accordion: one open item per list. Footer CSS sets the resting states; GSAP animates between them.
  function initAccordion() {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var animate = window.gsap && !reduce;

    function setOpen(item, open) {
      var head = item.querySelector(".r26-acc-head");
      var body = item.querySelector(".r26-acc-body");
      var icon = item.querySelector(".r26-acc-icon");
      var title = item.querySelector(".r26-acc-title");
      head.setAttribute("aria-expanded", open ? "true" : "false");
      if (!animate) { item.classList.toggle("is-open", open); return; }
      // Keep the closing body visible inline until its tween ends; CSS would hide it at once.
      if (!open) gsap.set(body, { display: "flex" });
      item.classList.toggle("is-open", open);
      // The class has already switched, so tween from explicit start values rather than computed ones.
      var shut = { height: 0, marginTop: 0, opacity: 0, overflow: "hidden" };
      var shown = { height: body.offsetHeight, marginTop: 12, opacity: 1, overflow: "hidden" };
      gsap.fromTo(body, open ? shut : shown, {
        height: open ? "auto" : 0, marginTop: open ? 12 : 0, opacity: open ? 1 : 0,
        duration: open ? 0.45 : 0.35, ease: open ? "power2.out" : "power2.inOut", overwrite: true, clearProps: "all"
      });
      // The chevron SVG strokes with currentColor, so tweening the icon's color recolours it.
      gsap.fromTo(icon, { rotation: open ? 0 : 45, color: open ? "#71717a" : "#18181b" },
        { rotation: open ? 45 : 0, color: open ? "#18181b" : "#71717a", duration: 0.35, ease: "power2.out", overwrite: true });
      gsap.fromTo(title, { color: open ? "#71717a" : "#18181b" }, { color: open ? "#18181b" : "#71717a", duration: 0.3, ease: "power1.out", overwrite: true, clearProps: "color" });
    }

    // Each area's image box holds one .r26-area-screen per accordion item, in item order; show the open item's one.
    function showShot(item, fade) {
      var panel = item.closest(".r26-area-panel");
      var stage = panel && panel.querySelector(".r26-area-stage");
      if (!stage) return;
      var shots = stage.querySelectorAll(".r26-area-screen");
      var next = shots[Array.prototype.indexOf.call(item.parentNode.querySelectorAll(".r26-acc-item"), item)];
      if (!next) return; // fewer shots than items: keep the current one
      var display = next.tagName === "IMG" ? "block" : "flex";
      var prev = null;
      for (var i = 0; i < shots.length; i++) {
        if (shots[i] !== next && getComputedStyle(shots[i]).display !== "none") prev = shots[i];
      }
      if (!prev) { gsap.set(next, { display: display, opacity: 1 }); return; }
      if (!fade) { gsap.set(prev, { display: "none" }); gsap.set(next, { display: display, opacity: 1 }); return; }
      gsap.killTweensOf(shots);
      for (var j = 0; j < shots.length; j++) if (shots[j] !== prev) gsap.set(shots[j], { display: "none" });
      gsap.timeline()
        .to(prev, { opacity: 0, duration: 0.2, ease: "power1.in" })
        .set(prev, { display: "none" })
        .set(next, { display: display, opacity: 0 })
        .to(next, { opacity: 1, duration: 0.35, ease: "power2.out" });
    }

    // Where the panel stacks (991px and below), the image box moves into the open item's body, under its text;
    // wider, it goes back beside the list. The closing body's height is already tweening, so moving it out doesn't jump.
    var stacked = window.matchMedia("(max-width: 991px)");
    function place(item) {
      var panel = item.closest(".r26-area-panel");
      var stage = panel && panel.querySelector(".r26-area-stage");
      if (!stage) return;
      if (!stage._home) stage._home = { parent: stage.parentNode, next: stage.nextSibling };
      if (stacked.matches) item.querySelector(".r26-acc-body").appendChild(stage);
      else if (stage.parentNode !== stage._home.parent) stage._home.parent.insertBefore(stage, stage._home.next);
    }

    function toggle(head) {
      var item = head.parentNode;
      if (item.classList.contains("is-open")) { setOpen(item, false); return; } // the x closes it
      var open = item.parentNode.querySelector(".r26-acc-item.is-open");
      if (open) setOpen(open, false);
      place(item);
      setOpen(item, true);
      showShot(item, animate);
    }
    // Only one open item per list: a copied item can carry is-open from the one it was copied from.
    var lists = document.querySelectorAll(".r26-acc-list");
    for (var l = 0; l < lists.length; l++) {
      var opened = lists[l].querySelectorAll(".r26-acc-item.is-open");
      for (var o = 1; o < opened.length; o++) {
        opened[o].classList.remove("is-open");
        opened[o].querySelector(".r26-acc-head").setAttribute("aria-expanded", "false");
      }
    }
    var current = document.querySelectorAll(".r26-acc-item.is-open");
    function placeAll() {
      var open = document.querySelectorAll(".r26-acc-item.is-open");
      for (var i = 0; i < open.length; i++) place(open[i]);
    }
    for (var k = 0; k < current.length; k++) showShot(current[k], false);
    placeAll();
    if (stacked.addEventListener) stacked.addEventListener("change", placeAll);
    else stacked.addListener(placeAll); // Safari < 14
    document.addEventListener("click", function (e) {
      var head = e.target.closest && e.target.closest(".r26-acc-head");
      if (head) toggle(head);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var head = e.target.closest && e.target.closest(".r26-acc-head");
      if (!head) return;
      e.preventDefault();
      toggle(head);
    });
  }

  // Ticket log coworker cards (native Webflow tabs, .r26-cow links). While #ticket-log is on screen the current card's
  // .r26-cow-bar fills over 11s, then the next card is clicked so Webflow switches the pane. Choosing a card restarts
  // the bar and staggers in that pane's steps.
  function initCoworkers() {
    var section = $("#ticket-log");
    var cards = document.querySelectorAll(".r26-cow");
    if (!section || !cards.length) return;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var bars = section.querySelectorAll(".r26-cow-bar");
    var tween = null, inView = false;

    function start(card, reveal) {
      var i = Array.prototype.indexOf.call(cards, card);
      if (tween) tween.kill();
      gsap.set(bars, { scaleX: 0 });
      if (reveal) {
        var pane = section.querySelectorAll(".w-tab-pane")[i];
        var steps = pane ? pane.querySelectorAll(".r26-step") : [];
        if (steps.length) gsap.fromTo(steps, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out", stagger: 0.06, overwrite: true });
      }
      var row = card.parentNode; // a swipe row on phones: bring the current card into view
      if (row.scrollWidth > row.clientWidth) gsap.to(row, { scrollLeft: row.scrollLeft + card.getBoundingClientRect().left - row.getBoundingClientRect().left, duration: 0.5, ease: "power2.out" });
      var bar = card.querySelector(".r26-cow-bar");
      if (!bar) return;
      tween = gsap.to(bar, { scaleX: 1, duration: 11, ease: "none", paused: !inView,
        onComplete: function () {
          var had = document.activeElement, next = cards[(i + 1) % cards.length];
          next.click();
          // Webflow focuses the clicked tab; an auto-advance shouldn't steal focus unless it was already on a card
          if (!(had && had.classList && had.classList.contains("r26-cow"))) next.blur();
        } });
    }

    for (var c = 0; c < cards.length; c++) {
      cards[c].addEventListener("click", function () { if (!reduce) start(this, true); });
      if (reduce) continue;
      cards[c].addEventListener("mouseenter", function () { gsap.to(this, { y: -2, duration: 0.25, ease: "power2.out", overwrite: true }); });
      cards[c].addEventListener("mouseleave", function () { gsap.to(this, { y: 0, duration: 0.3, ease: "power2.out", overwrite: true }); });
    }
    if (reduce || !("IntersectionObserver" in window)) return;
    start(section.querySelector(".r26-cow.w--current") || cards[0], false);
    new IntersectionObserver(function (entries) {
      inView = entries[0].isIntersecting;
      if (tween) inView ? tween.play() : tween.pause();
    }, { threshold: 0.35 }).observe(section);
  }

  // "Your stack" logo tiles: drift against the pointer, rise with scroll, bob gently. Runs only while the hero is on screen.
  function initFloats() {
    var floats = document.querySelectorAll('[data-r26="float"]');
    if (!floats.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var hero = floats[0].parentNode, mx = 0, cmx = 0, on = false;
    window.addEventListener("pointermove", function (e) { mx = e.clientX / window.innerWidth - 0.5; });
    function tick() {
      var s = hero.getBoundingClientRect().top / window.innerHeight, t = Date.now();
      cmx += (mx - cmx) * 0.06;
      for (var i = 0; i < floats.length; i++) {
        var d = (i % 3 + 1) * 0.6, r = (i * 53) % 13 - 6;
        gsap.set(floats[i], { x: cmx * -36 * d, y: s * 110 * d + Math.sin(t / 1400 + i) * 7, rotation: r + s * 16 * d });
      }
    }
    if (!("IntersectionObserver" in window)) return;
    new IntersectionObserver(function (entries) {
      var vis = entries[0].isIntersecting;
      if (vis === on) return;
      on = vis;
      if (on) gsap.ticker.add(tick); else gsap.ticker.remove(tick);
    }).observe(hero);
  }

  // Thank-you fold (#thank-you): [data-r26=ty] is 300vh with a sticky stage. As the visitor scrolls through it the team
  // photos go from a pile to spread around the copy, and the background and copy fade in; once spread they drift
  // against the pointer. Card sizes and positions depend on the viewport, so they are inline styles. Under reduced
  // motion the spread layout shows straight away.
  function initThanks() {
    var ty = document.querySelector('[data-r26="ty"]');
    if (!ty) return;
    var box = ty.querySelector('[data-r26="ty-cards"]'), copy = ty.querySelector('[data-r26="ty-copy"]');
    var bg = ty.querySelector('[data-r26="ty-bg"]'), hint = ty.querySelector('[data-r26="ty-hint"]');
    var start = ty.querySelector('[data-r26="ty-start"]');
    var els = ty.querySelectorAll('[data-r26="ty-card"]');
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Per card, from the Figma spread (node 19195:4014, 1440x836, measured from the centre):
    // [spread x (vw), spread y (vh), width (vw)].
    var D = [[-39,-30,12.3],[22.4,33,12.3],[-1,-36,13.9],[16,-33,9.6],[36,-30,14.3],[-37,-4,14.1],
             [-31,15,8.1],[-39.3,33,13.4],[-23.6,37,13.6],[-8.2,34,12.9],[31,15,11.3],[6.7,38,12.7],
             [36,-4,18],[-20,-35,15.6],[38.9,36,14.3]];
    // The starting pile, from Figma node 19116:7131 (1440 wide, px from the centre): [x, y, rotation, width].
    var P = [[-86,-50,-16,150],[115,-59,14,151],[-130,17,-5,170],[43,-42,-3,118],[144,25,7,175],[-72,50,6,172],[86,67,-8,99],[-144,67,4,164],
             [158,-17,-10,167],[-29,75,3,158],[72,33,-6,138],[-43,-25,9,155],[0,0,0,246],[101,50,-12,191],[-101,-33,-7,175]];
    var TOP = 12; // card 13 (Fusion '26) sits on top of the pile
    // Phones: the first 12 spread into three columns above and below the copy; the rest are hidden.
    var M = [[-32,-37.5],[0,-37.5],[32,-37.5],[-32,-25.5],[0,-25.5],[32,-25.5],[-32,25.5],[0,25.5],[32,25.5],[-32,37.5],[0,37.5],[32,37.5]];
    var n = Math.min(els.length, D.length), S = [], small = false, raw = -1, last = "", px = 0, py = 0, sx = 0, sy = 0, on = false, k = 1;
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function measure() {
      var vw = window.innerWidth / 100, vh = box.clientHeight / 100;
      var f = Math.min(1, vh / vw * 1440 / 836); // shrink cards on screens shorter than the 1440x836 design, so they don't overlap
      small = window.innerWidth <= 767 || window.matchMedia("(pointer: coarse)").matches;
      k = small ? window.innerWidth / 533 : f * window.innerWidth / 1440; // Figma px -> screen px for the pile
      for (var i = 0; i < n; i++) {
        var d = D[i], q = P[i], ar = parseFloat(els[i].getAttribute("data-ar")) || 1.33;
        var w = Math.round((small ? 30 : d[2] * f) * vw), h = Math.round(small ? w * 0.74 : w / ar), m = M[i] || M[0];
        gsap.set(els[i], { width: w, height: h, marginLeft: -w / 2, marginTop: -h / 2, zIndex: i === TOP ? n + 1 : i + 1, autoAlpha: small && !M[i] ? 0 : 1 });
        S[i] = { sx: q[0] * k, sy: q[1] * k, ex: (small ? m[0] : d[0]) * vw, ey: (small ? m[1] : d[1]) * vh, rot: q[2],
                 ps: small ? 1 : q[3] * k / w, depth: 0.55 + i / (n - 1) * 0.75 };
      }
      raw = -1; last = "";
    }
    function frame() {
      var H = window.innerHeight, r = ty.getBoundingClientRect(), target = clamp(-r.top / (r.height - H), 0, 1);
      raw = raw < 0 ? target : raw + (target - raw) * 0.16; // soften jumpy wheel and trackpad input
      if (Math.abs(target - raw) < 0.0004) raw = target;
      var p = reduce ? 1 : ease(clamp((raw - 0.1) / 0.62, 0, 1));
      var co = reduce ? 1 : clamp((raw - 0.32) / 0.3, 0, 1), bo = clamp((p - 0.55) / 0.45, 0, 1);
      var live = p > 0.98 && !small && !reduce;
      sx += ((live ? px : 0) - sx) * 0.08; sy += ((live ? py : 0) - sy) * 0.08;
      var key = raw.toFixed(4) + "|" + sx.toFixed(3) + "|" + sy.toFixed(3);
      if (key === last) return; // nothing moved
      last = key;
      gsap.set(bg, { opacity: bo });
      gsap.set(copy, { opacity: co, scale: 0.9 + 0.1 * co, zIndex: co > 0.6 ? 3 : 1, pointerEvents: co > 0.6 ? "auto" : "none" });
      if (hint) gsap.set(hint, { opacity: reduce ? 0 : 1 - clamp(raw / 0.1, 0, 1) });
      if (start) { var so = reduce ? 0 : 1 - clamp(raw / 0.12, 0, 1); gsap.set(start, { y: -164 * k - 24 * (1 - so), autoAlpha: so }); }
      var vw = window.innerWidth / 100, vh = box.clientHeight / 100;
      for (var i = 0; i < n; i++) {
        var c = S[i];
        gsap.set(els[i], { x: c.sx + (c.ex - c.sx) * p - sx * 2.6 * c.depth * vw, y: c.sy + (c.ey - c.sy) * p - sy * 2.2 * c.depth * vh,
                           rotation: c.rot * (1 - p), scale: c.ps + (1 - c.ps) * p });
      }
    }
    measure();
    frame();
    window.addEventListener("resize", function () { measure(); frame(); });
    if (reduce || !("IntersectionObserver" in window)) return;
    window.addEventListener("pointermove", function (e) { px = e.clientX / window.innerWidth * 2 - 1; py = e.clientY / window.innerHeight * 2 - 1; });
    new IntersectionObserver(function (entries) {
      var vis = entries[0].isIntersecting;
      if (vis === on) return;
      on = vis;
      if (on) gsap.ticker.add(frame); else gsap.ticker.remove(frame);
    }).observe(ty);
  }

  // Stacked folders: each child of [data-r26=cards] (the hero's ScrollTrigger pin-spacer stands in for the hero) sticks
  // once scrolled through, and the next one slides over it. Top and z-index depend on each card's live height, so they
  // are inline styles; without JS the sections simply flow. The wrapper ends at the thank-you fold, so the stack
  // releases before the footer.
  var layoutStack = function () {};
  var hookStack = function () {};
  function initStack() {
    var wrap = document.querySelector('[data-r26="cards"]');
    if (!wrap) return;
    var nav = document.querySelector(".nav_latest");
    var cards = wrap.children;

    layoutStack = function () {
      var vh = window.innerHeight;
      var navH = nav && window.getComputedStyle(nav).position === "sticky" ? nav.offsetHeight : 0;
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i];
        var tab = c.querySelector(".r26-stab");
        // Short cards stop below the nav with their tab showing; tall ones stick once their bottom reaches the viewport's.
        c.style.setProperty("position", "sticky", "important");
        c.style.top = Math.min(navH + (tab ? tab.offsetHeight : 0), vh - c.offsetHeight) + "px";
        c.style.zIndex = i + 1;
      }
    };
    // ScrollTrigger must measure the hero pin with nothing stuck, so step out of the way during its refresh.
    function clear() {
      for (var i = 0; i < cards.length; i++) {
        cards[i].style.removeProperty("position");
        cards[i].style.top = "";
      }
    }
    var hooked = false;
    hookStack = function () {
      if (hooked || !window.ScrollTrigger) return;
      hooked = true;
      ScrollTrigger.addEventListener("refreshInit", clear);
      ScrollTrigger.addEventListener("refresh", layoutStack);
    };

    layoutStack();
    hookStack();
    window.addEventListener("resize", layoutStack);
    window.addEventListener("load", layoutStack);
    // Accordions, tab switches and late images change card heights.
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () { layoutStack(); });
      for (var i = 0; i < cards.length; i++) ro.observe(cards[i]);
    }
  }

  // Hero (#hero): "11" counts up, and from tablet up the hero pins while the month timeline scrolls sideways.
  function initHero() {
    var hero = document.querySelector('[data-r26="hero"]');
    if (!hero || !window.gsap) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var count = hero.querySelector('[data-r26="count"]');
    if (count) {
      var n = { v: 0 };
      count.textContent = "0";
      gsap.to(n, { v: +count.getAttribute("data-to"), duration: 1.4, delay: 0.35, ease: "power3.out",
        onUpdate: function () { count.textContent = Math.round(n.v); } });
    }
    var track = hero.querySelector('[data-r26="track"]');
    if (!track) return;
    var withST = window.ScrollTrigger ? function (cb) { cb(); } : function (cb) { loadScript("https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js", cb); };
    withST(function () {
      if (!window.ScrollTrigger) return;
      gsap.registerPlugin(ScrollTrigger);
      // How far the track overflows the viewport's right edge.
      function dist() { return Math.max(0, track.scrollWidth - (window.innerWidth - track.parentNode.getBoundingClientRect().left)); }
      // Below 768px the timeline is a native horizontal scroller (set in Webflow), so no pin.
      gsap.matchMedia().add("(min-width: 768px)", function () {
        // initStack made the hero sticky; the pin-spacer is its card now, and a leftover sticky top shifts the pin down.
        hero.style.removeProperty("position");
        hero.style.top = "";
        // Fill the screen below the banner and nav exactly (the banner isn't always there), so every folder tab shows.
        var inner = hero.querySelector(".r26-hero2-in");
        var wrap = hero.closest('[data-r26="cards"]');
        function fit() {
          if (inner && wrap) inner.style.minHeight = Math.max(0, window.innerHeight - (wrap.getBoundingClientRect().top + window.pageYOffset)) + "px";
        }
        fit();
        ScrollTrigger.addEventListener("refreshInit", fit);
        gsap.to(track, { x: function () { return -dist(); }, ease: "none",
          scrollTrigger: { trigger: hero, start: "clamp(bottom bottom)", end: function () { return "+=" + dist() * 1.2; },
            pin: true, scrub: 0.6, invalidateOnRefresh: true } });
        return function () {
          ScrollTrigger.removeEventListener("refreshInit", fit);
          if (inner) inner.style.minHeight = "";
        };
      });
      // The pin wraps the hero in a pin-spacer, which becomes the hero's card in the stack.
      hookStack();
      layoutStack();
    });
  }

  // Hero folder tabs ([data-r26=tab] links): GSAP-tweened scroll to the section, landing below the sticky nav.
  function initTabs() {
    if (!document.querySelector('[data-r26="tab"]')) return;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var root = document.documentElement;
    var tween = null;

    function stop() {
      if (!tween) return;
      tween.kill();
      tween = null;
      root.style.scrollBehavior = "";
    }
    // The visitor scrolling takes over from the tween instead of fighting it.
    var stops = ["wheel", "touchstart", "keydown"];
    for (var i = 0; i < stops.length; i++) window.addEventListener(stops[i], stop, { passive: true });

    function navOffset() {
      var nav = document.querySelector(".nav_latest");
      return nav && window.getComputedStyle(nav).position === "sticky" ? nav.offsetHeight : 0;
    }
    // Where a section sits in the page flow. A stuck card's own rect reports where it is stuck, so cards in the
    // stack are measured from the wrapper plus the heights of the cards before them.
    function flowTop(el) {
      var wrap = el.parentNode;
      if (!wrap || !wrap.getAttribute || wrap.getAttribute("data-r26") !== "cards") return el.getBoundingClientRect().top + window.pageYOffset;
      var y = wrap.getBoundingClientRect().top + window.pageYOffset;
      for (var c = wrap.firstElementChild; c && c !== el; c = c.nextElementSibling) y += c.offsetHeight;
      return y;
    }
    // Land with the section's own folder tab (.r26-stab, which sits above its top edge) in view.
    function targetY(el) {
      var tab = el.querySelector(".r26-stab");
      var lift = tab ? tab.offsetHeight : 0;
      return Math.max(0, Math.round(flowTop(el) - navOffset() - lift));
    }

    function go(el, settle) {
      stop();
      var y = targetY(el);
      var from = window.pageYOffset;
      if (reduce || !window.gsap) { window.scrollTo(0, y); return; }
      var s = { y: from };
      // Per-frame scrollTo must not be smoothed again by a CSS scroll-behavior.
      root.style.scrollBehavior = "auto";
      tween = gsap.to(s, {
        y: y,
        duration: settle ? 0.4 : Math.min(1.6, Math.max(0.7, Math.abs(y - from) / 2500)),
        ease: settle ? "power2.out" : "power3.inOut",
        onUpdate: function () { window.scrollTo(0, s.y); },
        onComplete: function () {
          tween = null;
          root.style.scrollBehavior = "";
          // Lazy images or the hero pin can move the target mid-scroll; glide the rest of the way once.
          if (!settle && Math.abs(targetY(el) - window.pageYOffset) > 2) go(el, true);
        }
      });
    }

    // Capture phase, so Webflow's own anchor scrolling never runs for these links.
    window.addEventListener("click", function (e) {
      var tab = e.target.closest && e.target.closest('[data-r26="tab"]');
      if (!tab) return;
      var hash = tab.getAttribute("href");
      var el = hash && hash.charAt(0) === "#" && document.getElementById(hash.slice(1));
      if (!el) return;
      e.preventDefault();
      e.stopPropagation();
      if (window.history.replaceState) window.history.replaceState(null, "", hash);
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
      go(el, false);
    }, true);

    if (!window.gsap || reduce) return;
    var tabs = document.querySelectorAll('[data-r26="tab"]');
    for (var t = 0; t < tabs.length; t++) {
      tabs[t].addEventListener("mouseenter", function () { gsap.to(this, { y: -3, color: "#18181b", duration: 0.25, ease: "power2.out", overwrite: true }); });
      tabs[t].addEventListener("mouseleave", function () { gsap.to(this, { y: 0, color: "#52525b", duration: 0.3, ease: "power2.out", overwrite: true }); });
    }
  }

  function loadScript(src, cb) {
    var s = document.createElement("script");
    s.src = src;
    s.onload = s.onerror = cb;
    document.head.appendChild(s);
  }

  // Use the page's GSAP if Webflow already loaded it, otherwise fetch it; start either way.
  function withGsap(cb) {
    if (window.gsap) return cb();
    loadScript("https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js", cb);
  }

  function init() { initCarousel(); initReel(); withGsap(function () { initHeatmap(); initAccordion(); initCoworkers(); initFloats(); initThanks(); initStack(); initHero(); initTabs(); }); }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
