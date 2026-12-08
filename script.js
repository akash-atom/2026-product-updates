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
      if (!reduce) {
        c.style.opacity = "0";
        c.style.transition = "opacity .3s ease " + Math.min(col * 12, 600) + "ms";
      }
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

    function fill() { cells.forEach(function (c) { c.style.opacity = "1"; }); }
    if (reduce || !("IntersectionObserver" in window)) fill();
    else {
      var io = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { fill(); io.disconnect(); }
      }, { threshold: 0.2 });
      io.observe(host);
    }
  }

  function init() { initHeatmap(); initCarousel(); }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
