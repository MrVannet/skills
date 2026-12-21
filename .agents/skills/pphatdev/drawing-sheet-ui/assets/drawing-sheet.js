/* Drawing-sheet design system: the behaviour contract (see references/components.md).
   Plain JS, no libraries, CSP-safe (load with <script src defer>). Event delegation on document,
   so it works for markup added later.

   App code plugs in through window.DrawingSheet:
     DrawingSheet.actions["save-item"] = function (formOrButton, submitter) { ...; return result; };
       - runs for <form data-action="save-item"> on submit and <button data-action="save-item"> on click
       - may return a Promise; return/resolve { error: true } (after showing a bad toast) to keep a dialog open
     DrawingSheet.toast("Saved.")                      ok toast, 5 s
     DrawingSheet.toast("Failed.", { bad: true, detail: "..." })   error toast, 20 s
     DrawingSheet.confirm(triggerEl, "Remove x?")      -> Promise<boolean>
     DrawingSheet.setTheme("system" | "light" | "dark")
     DrawingSheet.flashRow(tr)                         teal flash on a newly added row
     DrawingSheet.setBadge(el, state)                  swap a .badge's state class + text */
(function () {
  "use strict";

  var root = document.documentElement;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var actions = {};

  /* ---------- toasts ---------- */
  function toast(message, opts) {
    opts = opts || {};
    var box = $("#toasts");
    if (!box) return null;
    var bad = !!opts.bad;
    var el = document.createElement("div");
    el.className = "toast" + (bad ? " bad" : "");
    el.setAttribute("role", bad ? "alert" : "status");
    var msg = document.createElement("div");
    msg.className = "msg";
    var text = document.createElement("span");
    text.textContent = (bad ? "✕ " : "✓ ") + message;
    var x = document.createElement("button");
    x.type = "button"; x.setAttribute("data-dismiss", ""); x.setAttribute("aria-label", "Dismiss"); x.textContent = "×";
    msg.append(text, x);
    el.append(msg);
    if (opts.detail) { var pre = document.createElement("pre"); pre.textContent = opts.detail; el.append(pre); }
    box.append(el);
    setTimeout(function () { el.remove(); }, bad || opts.detail ? 20000 : 5000);
    return el;
  }
  window.addEventListener("offline", function () {
    toast("Network is down. Changes will not be sent until it is back.", { bad: true });
  });

  /* ---------- theme ---------- */
  function syncTheme() {
    var cur = root.getAttribute("data-theme") || "system";
    $$("[data-theme-set]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-theme-set") === cur)); });
  }
  function setTheme(mode) {
    var forced = mode === "light" || mode === "dark";
    if (forced) root.setAttribute("data-theme", mode); else root.removeAttribute("data-theme");
    try { if (forced) localStorage.setItem("theme", mode); else localStorage.removeItem("theme"); } catch (e) { /* storage blocked */ }
    syncTheme();
  }

  /* ---------- drawer + account drop-up ---------- */
  function setMenu(open, returnFocus) {
    var t = $(".menu-toggle");
    if (!t) return;
    root.classList.toggle("menu-open", open);
    t.setAttribute("aria-expanded", String(open));
    t.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (open) { var first = $(".nav a"); if (first) setTimeout(function () { first.focus(); }, 30); }
    else if (returnFocus) t.focus();
  }
  function closeWho(focusSummary) {
    $$(".who-menu[open]").forEach(function (d) { d.open = false; if (focusSummary) d.querySelector("summary").focus(); });
  }

  /* ---------- busy ---------- */
  function runBusy(trigger, fn) {
    var sp = trigger ? trigger.querySelector(".spinner") : null;
    if (trigger) trigger.setAttribute("aria-busy", "true");
    if (sp) sp.hidden = false;
    return Promise.resolve().then(fn).catch(function (err) {
      toast("The request failed. Check the connection and try again.", { bad: true, detail: String(err) });
      return { error: true };
    }).finally(function () {
      if (trigger) trigger.removeAttribute("aria-busy");
      if (sp) sp.hidden = true;
    });
  }

  /* ---------- dialogs: data-open / data-reset / data-fill / data-title / data-close ---------- */
  function fillForm(form, data) {
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || el.type === "submit" || el.type === "button") return;
      var v = Object.prototype.hasOwnProperty.call(data, el.name) ? data[el.name] : null;
      if (el.type === "checkbox") { el.checked = !!v; return; }
      if (el.tagName === "SELECT") {
        var want = v == null ? "" : String(v);
        var match = Array.prototype.some.call(el.options, function (o) { return o.value === want; });
        if (match) el.value = want; else el.selectedIndex = 0;
        return;
      }
      el.value = v == null ? "" : String(v);
    });
  }
  function openDialog(opener) {
    var dlg = document.getElementById(opener.getAttribute("data-open"));
    if (!dlg) return;
    var form = dlg.querySelector("form");
    if (form && opener.hasAttribute("data-reset")) form.reset();
    if (form && opener.hasAttribute("data-fill")) {
      var data = {};
      try { data = JSON.parse(opener.getAttribute("data-fill")) || {}; } catch (e) { data = {}; }
      fillForm(form, data);
    }
    if (opener.hasAttribute("data-title")) {
      var title = opener.getAttribute("data-title");
      $$("[data-title]", dlg).forEach(function (el) { el.textContent = title; });
    }
    dlg.showModal();
  }

  /* ---------- confirm: data-confirm, danger mode ---------- */
  var DANGER_WORDS = /delete|remove|clear|power off|revoke|disable|cannot be undone/i;
  function labelOf(el) { return el ? el.textContent.replace(/\s+/g, " ").trim() : ""; }
  function askConfirm(trigger, question) {
    var dlg = $("#confirm-dialog");
    if (!dlg) return Promise.resolve(window.confirm(question));
    var ok = $("[data-confirm-ok]", dlg), cancel = $("[data-confirm-cancel]", dlg);
    var label = labelOf(trigger), short = label && label.length < 40;
    var danger = !!(trigger && trigger.matches(".danger, .ghost-danger")) || DANGER_WORDS.test(question);
    $("#confirm-title", dlg).textContent = short ? "Confirm · " + label : "Confirm";
    ok.textContent = short ? label : "Confirm";
    $("#confirm-message", dlg).textContent = question;
    var mark = $(".confirm-mark", dlg); if (mark) mark.textContent = danger ? "!" : "?";
    dlg.classList.toggle("is-danger", danger);
    ok.classList.toggle("danger", danger);
    ok.classList.toggle("primary", !danger);
    dlg.returnValue = "";
    dlg.showModal();
    (danger ? cancel : ok).focus();
    return new Promise(function (resolve) {
      dlg.addEventListener("close", function () { resolve(dlg.returnValue === "ok"); }, { once: true });
    });
  }

  /* ---------- typed-name guard + select all ---------- */
  function syncGuard(input) {
    var btn = input.form && input.form.querySelector("[type=submit]");
    if (btn) btn.disabled = input.value.trim() !== input.getAttribute("data-expected");
  }
  function syncToggleAll(name) {
    var boxes = $$('input[type=checkbox][name="' + CSS.escape(name) + '"]');
    var n = boxes.filter(function (b) { return b.checked; }).length;
    $$('[data-toggle-all="' + CSS.escape(name) + '"]').forEach(function (head) {
      head.checked = boxes.length > 0 && n === boxes.length;
      head.indeterminate = n > 0 && n < boxes.length;
      head.disabled = boxes.length === 0;
    });
  }

  /* ---------- live helpers ---------- */
  function flashRow(tr) { tr.classList.remove("new-row"); void tr.offsetWidth; tr.classList.add("new-row"); }
  var STATES = ["online", "offline", "connecting", "starting", "ok", "bad", "warn"];
  function setBadge(el, state, text) {
    STATES.forEach(function (s) { el.classList.remove(s); });
    if (state) el.classList.add(state);
    el.textContent = text == null ? state : text;
  }

  /* ---------- delegation ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!(t instanceof Element)) return;
    $$(".who-menu[open]").forEach(function (d) { if (!d.contains(t)) d.open = false; });

    var opener = t.closest("[data-open]");
    if (opener) { e.preventDefault(); openDialog(opener); return; }
    var closer = t.closest("[data-close]");
    if (closer) { var d = closer.closest("dialog"); if (d) d.close(); return; }
    var dismiss = t.closest("[data-dismiss]");
    if (dismiss) { var tt = dismiss.closest(".toast"); if (tt) tt.remove(); return; }
    var themeBtn = t.closest("[data-theme-set]");
    if (themeBtn) { setTheme(themeBtn.getAttribute("data-theme-set")); return; }
    if (t.closest(".menu-toggle")) { setMenu(!root.classList.contains("menu-open")); return; }
    if (t.closest("[data-menu-close]")) { setMenu(false, true); return; }
    if (t.closest(".nav a")) setMenu(false);
    if (t.closest(".who-cell")) { closeWho(false); setMenu(false); }

    var act = t.closest("button[data-action], a[data-action], button[data-confirm]");
    if (act && !act.form) {
      var name = act.getAttribute("data-action");
      var q = act.getAttribute("data-confirm");
      e.preventDefault();
      (q ? askConfirm(act, q) : Promise.resolve(true)).then(function (yes) {
        if (!yes) return;
        if (actions[name]) runBusy(act, function () { return actions[name](act); });
        else if (act.tagName === "A" && act.href) location.href = act.href;
      });
    }
  });

  document.addEventListener("submit", function (e) {
    var form = e.target;
    if (form.method === "dialog") return;                 // the confirm dialog closes itself
    var name = form.getAttribute("data-action");
    var q = form.getAttribute("data-confirm");
    if (!name && !q) return;                              // plain forms submit normally
    e.preventDefault();
    var submitter = e.submitter || form.querySelector("[type=submit]");
    if (!form.checkValidity()) { form.reportValidity(); return; }
    (q ? askConfirm(submitter, q) : Promise.resolve(true)).then(function (yes) {
      if (!yes) return;
      if (!actions[name]) { if (!name) form.submit(); return; }
      runBusy(submitter, function () { return actions[name](form, submitter); }).then(function (res) {
        if (res && res.error) return;
        var dlg = form.closest("dialog");
        if (dlg) dlg.close();
        var guard = form.querySelector("[data-expected]");
        if (guard) { guard.value = ""; syncGuard(guard); }
      });
    });
  });

  document.addEventListener("input", function (e) {
    if (e.target.matches && e.target.matches("[data-expected]")) syncGuard(e.target);
  });

  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t.matches("[data-toggle-all]")) {
      var name = t.getAttribute("data-toggle-all");
      $$('input[type=checkbox][name="' + CSS.escape(name) + '"]').forEach(function (b) { b.checked = t.checked; });
      syncToggleAll(name);
    } else if (t.type === "checkbox" && t.name && $('[data-toggle-all="' + CSS.escape(t.name) + '"]')) {
      syncToggleAll(t.name);
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (root.classList.contains("menu-open") && !$("dialog[open]")) { setMenu(false, true); return; }
    if ($(".who-menu[open]")) closeWho(true);
  });

  document.addEventListener("DOMContentLoaded", function () {
    syncTheme();
    $$("[data-expected]").forEach(syncGuard);
  });

  window.DrawingSheet = {
    actions: actions, toast: toast, confirm: askConfirm, setTheme: setTheme,
    fillForm: fillForm, flashRow: flashRow, setBadge: setBadge
  };
})();
