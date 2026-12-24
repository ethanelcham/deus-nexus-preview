/* Deus Nexus: header, mobile menu, hero draw, contact form. No dependencies. */
(function () {
  "use strict";
  var doc = document.documentElement;

  /* Header: transparent at the top, black once the page scrolls */
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-menu");
  var mq = window.matchMedia("(max-width: 1099px)");

  function focusables() {
    return nav ? Array.prototype.slice.call(nav.querySelectorAll("a[href], button")) : [];
  }
  function setMenu(open, returnFocus) {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.querySelector(".menu-label").textContent = open ? "Close" : "Menu";
    nav.classList.toggle("is-open", open);
    header.classList.toggle("menu-open", open);
    document.body.classList.toggle("no-scroll", open);
    if (open) {
      var first = focusables()[0];
      if (first) first.focus();
    } else if (returnFocus) {
      toggle.focus();
    }
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true", true);
    });
    document.addEventListener("keydown", function (e) {
      var open = toggle.getAttribute("aria-expanded") === "true";
      if (!open) return;
      if (e.key === "Escape") { setMenu(false, true); return; }
      if (e.key === "Tab") {
        var items = [toggle].concat(focusables());
        var i = items.indexOf(document.activeElement);
        if (e.shiftKey && (i <= 0)) { e.preventDefault(); items[items.length - 1].focus(); }
        else if (!e.shiftKey && i === items.length - 1) { e.preventDefault(); items[0].focus(); }
      }
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a") && mq.matches) setMenu(false, false);
    });
    var onMq = function () { if (!mq.matches) setMenu(false, false); };
    if (mq.addEventListener) mq.addEventListener("change", onMq); else mq.addListener(onMq);
  }

  /* Hero: draw the nexus once on load */
  var art = document.querySelector(".hero-art");
  if (art) {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { art.classList.add("is-drawn"); });
    });
  }

  /* Contact form: validate, then open the visitor's email app */
  var form = document.getElementById("enquiry-form");
  if (form) {
    var TO = "andre@deusnexus.com.au";
    var status = document.getElementById("form-status");
    var rules = {
      name: function (v) { return v ? "" : "Enter your name."; },
      email: function (v) {
        if (!v) return "Enter your email address.";
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Enter an email address like name@company.com.au.";
      },
      phone: function (v) {
        return !v || /^[+()\d\s-]{6,20}$/.test(v) ? "" : "Enter a phone number using digits, spaces and +, or leave it blank.";
      },
      area: function (v) { return v ? "" : "Choose an area of interest."; },
      message: function (v) { return v.length >= 10 ? "" : (v ? "Add a little more detail so we can help." : "Tell us briefly what you would like to discuss."); }
    };

    function check(name) {
      var el = form.elements[name];
      var msg = rules[name](el.value.trim());
      var err = document.getElementById(name + "-error");
      el.setAttribute("aria-invalid", msg ? "true" : "false");
      if (err) err.textContent = msg;
      return msg;
    }

    Object.keys(rules).forEach(function (name) {
      // Clear an error as soon as it is fixed (while typing, not on blur, so the
      // layout doesn't shift under a pointer that is heading for the button).
      ["input", "change"].forEach(function (type) {
        form.elements[name].addEventListener(type, function () {
          if (form.elements[name].getAttribute("aria-invalid") === "true") check(name);
        });
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var bad = Object.keys(rules).filter(function (n) { return check(n); });
      if (bad.length) {
        status.className = "form-status is-error";
        status.textContent = bad.length === 1
          ? "One field needs attention before your message can be prepared."
          : bad.length + " fields need attention before your message can be prepared.";
        form.elements[bad[0]].focus();
        return;
      }
      var f = form.elements;
      var area = f.area.value;
      var body = [
        "Name: " + f.name.value.trim(),
        "Email: " + f.email.value.trim(),
        "Phone: " + (f.phone.value.trim() || "Not provided"),
        "Area of interest: " + area,
        "",
        f.message.value.trim()
      ].join("\r\n");
      var href = "mailto:" + TO +
        "?subject=" + encodeURIComponent("Website enquiry: " + area) +
        "&body=" + encodeURIComponent(body);
      form.setAttribute("data-mailto", href);
      status.className = "form-status is-ok";
      status.textContent = "Your email app should open with the message ready to send. If it doesn't, email " + TO + " directly.";
      if (!form.hasAttribute("data-test")) window.location.href = href;
    });
  }

  doc.classList.add("js-ready");
})();
