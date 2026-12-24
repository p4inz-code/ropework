// Small behaviours: the theme choice, copy buttons, tabs, the guide search. Nothing here talks to any address.
(function () {
  var root = document.documentElement;

  // ---- theme
  function applyTheme(choice) {
    if (choice === "light" || choice === "dark") root.setAttribute("data-theme", choice);
    else root.removeAttribute("data-theme");
    document.querySelectorAll("[data-theme-set]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-theme-set") === (choice || "system")));
    });
  }
  var saved = null;
  try {
    saved = localStorage.getItem("ropework.theme");
  } catch (e) {
    /* blocked */
  }
  applyTheme(saved);
  document.querySelectorAll("[data-theme-set]").forEach(function (b) {
    b.addEventListener("click", function () {
      var c = b.getAttribute("data-theme-set");
      applyTheme(c === "system" ? null : c);
      try {
        if (c === "system") localStorage.removeItem("ropework.theme");
        else localStorage.setItem("ropework.theme", c);
      } catch (e) {
        /* the choice lasts for this page */
      }
    });
  });

  // ---- copy buttons
  document.querySelectorAll("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var text = b.getAttribute("data-copy");
      var done = function () {
        var old = b.lastChild.textContent;
        b.lastChild.textContent = " Copied";
        setTimeout(function () {
          b.lastChild.textContent = old;
        }, 1500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () {});
    });
  });

  // ---- download tabs (arrow keys move between them)
  var tabs = Array.prototype.slice.call(document.querySelectorAll("[data-tab]"));
  function select(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      var p = document.querySelector('[data-panel="' + t.getAttribute("data-tab") + '"]');
      if (p) p.hidden = !on;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () {
      select(t);
    });
    t.addEventListener("keydown", function (e) {
      var j = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : -1;
      if (j < 0) return;
      e.preventDefault();
      var n = tabs[(j + tabs.length) % tabs.length];
      select(n);
      n.focus();
    });
  });

  // sections that open and close (the mobile menu, older releases): a button with aria-expanded and the panel it controls
  document.querySelectorAll("[data-toggle]").forEach(function (b) {
    var panel = document.getElementById(b.getAttribute("data-toggle"));
    if (!panel) return;
    b.addEventListener("click", function () {
      var open = b.getAttribute("aria-expanded") === "true";
      b.setAttribute("aria-expanded", String(!open));
      panel.hidden = open;
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    document.querySelectorAll('[data-toggle="menu-panel"][aria-expanded="true"]').forEach(function (b) { b.click(); b.focus(); });
  });

  // ---- guide: questions open and close, a search box filters them, the contents list follows the page
  var qs = Array.prototype.slice.call(document.querySelectorAll(".qa"));
  qs.forEach(function (q) {
    var b = q.querySelector(".qa-q");
    var a = q.querySelector(".qa-a");
    function set(open) {
      b.setAttribute("aria-expanded", String(open));
      a.hidden = !open;
    }
    set(false);
    b.addEventListener("click", function () {
      set(b.getAttribute("aria-expanded") !== "true");
    });
    if (location.hash === "#" + q.id) set(true);
  });
  var box = document.querySelector(".qa-search");
  if (box) {
    var none = document.querySelector(".qa-none");
    box.addEventListener("input", function () {
      var term = box.value.trim().toLowerCase();
      var shown = 0;
      qs.forEach(function (q) {
        var hit = !term || q.textContent.toLowerCase().indexOf(term) !== -1;
        q.hidden = !hit;
        if (hit) shown++;
        if (term && hit) {
          q.querySelector(".qa-q").setAttribute("aria-expanded", "true");
          q.querySelector(".qa-a").hidden = false;
        }
      });
      if (none) none.hidden = shown !== 0;
    });
  }
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll(".toc a"));
  if (tocLinks.length && "IntersectionObserver" in window) {
    var seen = {};
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          seen[e.target.id] = e.isIntersecting;
        });
        var first = tocLinks.filter(function (l) {
          return seen[l.getAttribute("href").slice(1)];
        })[0];
        if (first) tocLinks.forEach(function (l) { l.setAttribute("aria-current", String(l === first)); });
      },
      { rootMargin: "-80px 0px -60% 0px" }
    );
    tocLinks.forEach(function (l) {
      var s = document.getElementById(l.getAttribute("href").slice(1));
      if (s) io.observe(s);
    });
  }


  // ---- home: the picture viewer (without a script the first picture stays). Arrow keys, Home and End move between the tabs.
  document.querySelectorAll("[data-viewer]").forEach(function (v) {
    var list = v.querySelector("[role=tablist]");
    var all = Array.prototype.slice.call(list.querySelectorAll("[role=tab]"));
    function show(tab) {
      all.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).classList.toggle("on", on);
      });
    }
    all.forEach(function (t, i) {
      t.addEventListener("click", function () { show(t); });
      t.addEventListener("keydown", function (e) {
        var to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: all.length - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        var n = all[(to + all.length) % all.length];
        show(n);
        n.focus();
      });
    });
    list.hidden = false;
  });

  // ---- pictures and the lines between parts arrive once, when they come into view. What is on the first screen never waits.
  if ("IntersectionObserver" in window && window.matchMedia && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var arrive = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          e.target.classList.remove("wait");
          arrive.unobserve(e.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    document.querySelectorAll(".sfig, .band.edge").forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.classList.add("wait");
      arrive.observe(el);
    });
  }

  // ---- pictures: no right-click menu and no dragging on them. This only deters casual saving; anything a browser shows can be copied.
  document.addEventListener("contextmenu", function (e) {
    if (e.target && e.target.closest && e.target.closest("img, picture")) e.preventDefault();
  });
  document.addEventListener("dragstart", function (e) {
    if (e.target && e.target.tagName === "IMG") e.preventDefault();
  });

})();
