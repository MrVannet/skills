/* Cold Storage Monitor: static demo. Implements the drawing-sheet behaviour contract with
   event delegation on document, plus a hash router and simulated live data. No libraries. */
(function () {
  "use strict";

  /* ---------------- helpers ---------------- */
  var root = document.documentElement;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function h(tag, attrs) {
    var el = document.createElement(tag);
    attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else el.setAttribute(k, v === true ? "" : String(v));
    });
    for (var i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }
  function append(el, kid) {
    if (kid == null || kid === false) return;
    if (Array.isArray(kid)) { kid.forEach(function (k) { append(el, k); }); return; }
    el.append(kid instanceof Node ? kid : String(kid));
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function pad(n) { return String(n).padStart(2, "0"); }
  function clock(d) { return pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds()); }
  function stamp(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " + clock(d); }
  function temp(t) { return t == null ? "—" : t.toFixed(1) + " °C"; }
  function plural(n, one, many) { return n + " " + (n === 1 ? one : many); }
  function fmtInt(n) { return n.toLocaleString("en-US"); }

  /* ---------------- sample data ---------------- */
  var ROOMS = [
    { id: "FR-01", name: "Blast freezer", set: -24.0, pallets: 212, cap: 240, duty: 78, door: "closed" },
    { id: "FR-02", name: "Meat store", set: -18.0, pallets: 812, cap: 1000, duty: 64, door: "closed" },
    { id: "FR-03", name: "Ice cream", set: -22.0, pallets: 455, cap: 480, duty: 91, door: "open 1 min" },
    { id: "FR-04", name: "Seafood", set: -18.0, pallets: 130, cap: 600, duty: 41, door: "closed" }
  ];
  function roomOf(id) { return ROOMS.filter(function (r) { return r.id === id; })[0]; }
  var now = Date.now();
  var sensors = [
    { id: "fr-01", room: "FR-01", address: "10.20.1.11:502", status: "online", temp: -24.3, interval: 30, high: -20.0, offset: 0.0, delay: 300, enabled: true, polling: true, model: "TS-410", serial: "TS4-0193-A7", firmware: "2.4.1", installed: "2025-03-14", rows: 412880, seen: new Date(now - 4000) },
    { id: "fr-02", room: "FR-02", address: "10.20.1.21:502", status: "online", temp: -18.4, interval: 30, high: -15.0, offset: -0.2, delay: 300, enabled: true, polling: true, model: "TS-410", serial: "TS4-0207-C2", firmware: "2.4.1", installed: "2025-03-14", rows: 398112, seen: new Date(now - 9000) },
    { id: "fr-02-b", room: "FR-02", address: "10.20.1.22:502", status: "offline", temp: null, interval: 60, high: -15.0, offset: 0.0, delay: 300, enabled: true, polling: true, model: "TS-200", serial: "TS2-1140-B9", firmware: null, installed: "2023-11-02", rows: 1204533, seen: new Date(now - 4 * 3600e3 - 812e3) },
    { id: "fr-03", room: "FR-03", address: "10.20.1.31:502", status: "online", temp: -21.7, interval: 30, high: -18.0, offset: 0.1, delay: 120, enabled: true, polling: true, model: "TS-410", serial: "TS4-0311-F0", firmware: "2.4.0", installed: "2025-06-02", rows: 301455, seen: new Date(now - 2000) },
    { id: "fr-04", room: "FR-04", address: "10.20.1.41:502", status: "online", temp: -17.9, interval: 30, high: -15.0, offset: 0.0, delay: 300, enabled: true, polling: true, model: "TS-410", serial: "TS4-0412-D4", firmware: "2.4.1", installed: "2025-06-02", rows: 299871, seen: new Date(now - 12000) },
    { id: "dock-04", room: "FR-04", address: "10.20.1.45:502", status: "connecting", temp: -12.6, interval: 15, high: -8.0, offset: 0.0, delay: 900, enabled: true, polling: true, model: "TS-200", serial: "TS2-1188-E1", firmware: "1.9.7", installed: "2024-08-20", rows: 88204, seen: new Date(now - 95000) }
  ];
  function sensorOf(id) { return sensors.filter(function (s) { return s.id === id; })[0]; }
  function stateOf(s, t) {
    if (t == null) return { cls: "plain", text: "no data" };
    if (t > s.high) return { cls: "bad", text: "alarm" };
    if (t > s.high - 1.5) return { cls: "warn", text: "drifting" };
    return { cls: "ok", text: "in range" };
  }
  var settings = { apiKeySet: true, phoneSet: false, readingsToday: 18402 };
  var FEED_LIMIT = 8;
  var feed = [];
  (function seed() {
    var live = sensors.filter(function (s) { return s.temp != null && s.status === "online"; });
    for (var i = FEED_LIMIT - 1; i >= 0; i--) {
      var s = live[i % live.length];
      feed.push({ t: new Date(now - (i + 1) * 3500), sensor: s.id, room: s.room, temp: +(s.temp + (Math.random() - 0.5) * 0.4).toFixed(1) });
    }
    feed.reverse();
  })();
  var live = { paused: false, lastAt: Date.now() };

  /* ---------------- toasts ---------------- */
  function toast(message, opts) {
    opts = opts || {};
    var bad = !!opts.bad;
    var el = h("div", { class: "toast" + (bad ? " bad" : ""), role: bad ? "alert" : "status" },
      h("div", { class: "msg" },
        h("span", { text: (bad ? "✕ " : "✓ ") + message }),
        h("button", { type: "button", "data-dismiss": true, "aria-label": "Dismiss", text: "×" })),
      opts.detail ? h("pre", { text: opts.detail }) : null);
    $("#toasts").append(el);
    setTimeout(function () { el.remove(); }, bad || opts.detail ? 20000 : 5000);
    return el;
  }
  window.addEventListener("unhandledrejection", function (e) {
    toast("Something went wrong. Nothing was saved.", { bad: true, detail: String(e.reason) });
  });
  window.addEventListener("offline", function () {
    toast("Network is down. Changes will not be sent until it is back.", { bad: true });
  });

  /* ---------------- theme ---------------- */
  function currentTheme() { return root.getAttribute("data-theme") || "system"; }
  function syncTheme() {
    var cur = currentTheme();
    $$("[data-theme-set]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-theme-set") === cur)); });
  }
  function setTheme(mode) {
    if (mode === "light" || mode === "dark") root.setAttribute("data-theme", mode);
    else root.removeAttribute("data-theme");
    try {
      if (mode === "light" || mode === "dark") localStorage.setItem("theme", mode);
      else localStorage.removeItem("theme");
    } catch (e) { /* storage blocked: theme still applies for this page */ }
    syncTheme();
  }

  /* ---------------- drawer + account drop-up ---------------- */
  function setMenu(open, returnFocus) {
    var t = $(".menu-toggle");
    root.classList.toggle("menu-open", open);
    t.setAttribute("aria-expanded", String(open));
    t.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (open) { var first = $(".nav a"); if (first) setTimeout(function () { first.focus(); }, 30); }
    else if (returnFocus) t.focus();
  }
  function closeWho(focusSummary) {
    $$(".who-menu[open]").forEach(function (d) {
      d.open = false;
      if (focusSummary) d.querySelector("summary").focus();
    });
  }

  /* ---------------- busy ---------------- */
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

  /* ---------------- dialogs ---------------- */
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

  /* ---------------- confirm ---------------- */
  var DANGER_WORDS = /delete|remove|clear|power off|revoke|disable|cannot be undone/i;
  function labelOf(el) { return el ? el.textContent.replace(/\s+/g, " ").trim() : ""; }
  function askConfirm(trigger, question) {
    var dlg = $("#confirm-dialog");
    var ok = $("[data-confirm-ok]", dlg), cancel = $("[data-confirm-cancel]", dlg);
    var label = labelOf(trigger);
    var short = label && label.length < 40;
    var danger = !!(trigger && trigger.matches(".danger, .ghost-danger")) || DANGER_WORDS.test(question);
    $("#confirm-title").textContent = short ? "Confirm · " + label : "Confirm";
    ok.textContent = short ? label : "Confirm";
    $("#confirm-message").textContent = question;
    $(".confirm-mark", dlg).textContent = danger ? "!" : "?";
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

  /* ---------------- typed guard + select all ---------------- */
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
    document.dispatchEvent(new CustomEvent("selectionchange:" + name, { detail: n }));
  }

  /* ---------------- delegation ---------------- */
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
    if (t.closest(".nav a")) { setMenu(false); }
    if (t.closest(".who-cell")) { closeWho(false); setMenu(false); }

    var act = t.closest("button[data-action], a[data-action]");
    if (act && !act.form) {
      var name = act.getAttribute("data-action");
      var q = act.getAttribute("data-confirm");
      if (act.tagName === "A") { if (actions[name]) actions[name](act); return; }
      e.preventDefault();
      (q ? askConfirm(act, q) : Promise.resolve(true)).then(function (yes) {
        if (!yes || !actions[name]) return;
        runBusy(act, function () { return actions[name](act); });
      });
    }
  });

  document.addEventListener("submit", function (e) {
    var form = e.target;
    if (form.method === "dialog") return; // the confirm dialog closes itself
    e.preventDefault();
    var submitter = e.submitter || form.querySelector("[type=submit]");
    if (!form.checkValidity()) { form.reportValidity(); return; }
    var name = form.getAttribute("data-action");
    var q = form.getAttribute("data-confirm");
    (q ? askConfirm(submitter, q) : Promise.resolve(true)).then(function (yes) {
      if (!yes || !actions[name]) return;
      runBusy(submitter, function () { return actions[name](form, submitter); }).then(function (res) {
        var dlg = form.closest("dialog");
        if (dlg && !(res && res.error)) dlg.close();
        var guard = form.querySelector("[data-expected]");
        if (guard && !(res && res.error)) { guard.value = ""; syncGuard(guard); }
      });
    });
  });

  document.addEventListener("input", function (e) {
    var t = e.target;
    if (t.matches && t.matches("[data-expected]")) syncGuard(t);
    if (t.closest && t.closest("form.filters")) renderSensorRows();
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
    if (t.closest("form.filters") && t.tagName === "SELECT") renderSensorRows();
  });

  document.addEventListener("reset", function (e) {
    if (e.target.matches("form.filters")) setTimeout(renderSensorRows, 0);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (root.classList.contains("menu-open") && !$("dialog[open]")) { setMenu(false, true); return; }
    if ($(".who-menu[open]")) closeWho(true);
  });

  /* ---------------- actions ---------------- */
  var actions = {
    "toggle-live": function (btn) {
      live.paused = !live.paused;
      btn.setAttribute("aria-pressed", String(live.paused));
      btn.textContent = live.paused ? "Resume" : "Pause";
      syncLiveChrome();
      if (live.paused) toast("Live updates paused. Readings are still recorded, but not shown here.");
      else toast("Live updates resumed.");
    },
    "test-sensor": function (btn) {
      var s = sensorOf(btn.getAttribute("data-id"));
      if (!s) return;
      return wait(900).then(function () {
        if (s.status === "offline") {
          toast(s.id + " did not answer. Check its power and network cable.", { bad: true,
            detail: "connect " + s.address + ": timeout after 5000 ms\nlast seen " + stamp(s.seen) });
          return { error: true };
        }
        toast(s.id + " answered in " + (30 + Math.round(Math.random() * 40)) + " ms. Reading " + temp(s.temp) + ".");
      });
    },
    "remove-sensor": function (btn) {
      var id = btn.getAttribute("data-id");
      return wait(400).then(function () {
        sensors = sensors.filter(function (s) { return s.id !== id; });
        toast(id + " was removed. Its history is kept.");
        renderNav(); render();
      });
    },
    "remove-selected": function () {
      var ids = $$('input[name="sel"]:checked').map(function (b) { return b.value; });
      return wait(400).then(function () {
        sensors = sensors.filter(function (s) { return ids.indexOf(s.id) < 0; });
        toast(plural(ids.length, "sensor was", "sensors were") + " removed. Their history is kept.");
        renderNav(); render();
      });
    },
    "toggle-sync": function (btn) {
      var s = sensorOf(btn.getAttribute("data-id"));
      return wait(300).then(function () {
        s.polling = !s.polling;
        toast(s.polling ? "Polling resumed for " + s.id + "." : "Polling paused for " + s.id + ". The sensor still logs readings, but they are not sent.");
        render();
      });
    },
    "sign-out": function () { toast("Signed out. Sign in again to see live readings."); },
    "save-sensor": function (form) {
      var f = form.elements;
      var original = f.original.value, id = f.name.value.trim().toLowerCase();
      var clash = sensorOf(id);
      return wait(500).then(function () {
        if (clash && id !== original) {
          toast(id + " already exists. Pick another sensor ID.", { bad: true });
          f.name.focus();
          return { error: true };
        }
        var data = { id: id, room: f.room.value, address: f.address.value.trim(), interval: +f.interval.value, high: +f.high.value, enabled: f.enabled.checked };
        if (original) {
          var s = sensorOf(original);
          Object.keys(data).forEach(function (k) { s[k] = data[k]; });
          toast(id + " was saved.");
          renderNav();
          if (route().name === "sensor" && original !== id) { location.hash = "#sensor/" + id; return; }
        } else {
          sensors.push(Object.assign({ status: "connecting", temp: null, offset: 0, delay: 300, polling: true, model: "—", serial: null, firmware: null, installed: new Date().toISOString().slice(0, 10), rows: 0, seen: null }, data));
          toast(id + " was added. Its first reading arrives within " + data.interval + " s.");
          renderNav();
        }
        render();
      });
    },
    "save-calibration": function (form) {
      var s = sensorOf(form.getAttribute("data-id"));
      return wait(500).then(function () {
        s.offset = +form.elements.offset.value; s.high = +form.elements.high.value; s.delay = +form.elements.delay.value;
        toast("Calibration saved for " + s.id + ". Alarm above " + temp(s.high) + ".");
      });
    },
    "clear-readings": function (form) {
      var s = sensorOf(form.getAttribute("data-id"));
      return wait(900).then(function () {
        var n = s.rows; s.rows = 0;
        toast(fmtInt(n) + " readings on " + s.id + " were cleared.");
        var kv = $("[data-slot=rows-count]"); if (kv) kv.textContent = "0";
      });
    },
    "save-alarms": function () { return wait(500).then(function () { toast("Alarm settings saved. They apply to the next reading."); }); },
    "save-sync": function (form) {
      return wait(600).then(function () {
        var key = form.elements.key;
        if (key.value) { settings.apiKeySet = true; key.value = ""; }
        $('label[for="s-key"]').textContent = "API key (" + (settings.apiKeySet ? "set" : "not set") + ")";
        toast("Sync settings saved. The next upload uses them.");
      });
    },
    "save-retention": function () { return wait(500).then(function () { toast("Retention saved. Older readings are deleted tonight at 02:00."); }); },
    "change-password": function (form) {
      var f = form.elements;
      return wait(600).then(function () {
        if (f.new.value !== f.repeat.value) {
          toast("The new passwords do not match. Nothing was changed.", { bad: true });
          return { error: true };
        }
        form.reset();
        toast("Password changed. Your other sessions were signed out.");
      });
    },
    "save-phone": function (form) {
      return wait(500).then(function () {
        settings.phoneSet = !!form.elements.phone.value.trim();
        $('label[for="a-phone"]').textContent = "Phone (" + (settings.phoneSet ? "set" : "not set") + ")";
        toast(settings.phoneSet ? "Phone saved. Alarm SMS will go to it while you are on call." : "Phone cleared. You will not get alarm SMS.");
      });
    },
    "revoke-sessions": function () { return wait(700).then(function () { toast("2 other sessions were signed out."); }); },
    "sign-in": function () {
      return wait(700).then(function () { location.hash = "#dashboard"; toast("Signed in as skeo."); });
    }
  };

  /* ---------------- live data ---------------- */
  function syncLiveChrome() {
    var st = $("#strip-status");
    st.classList.toggle("is-paused", live.paused);
    $("#strip-status-text").textContent = live.paused ? "updates paused" : "system live";
    var b = $("[data-slot=live-badge]");
    if (b) { b.className = "badge " + (live.paused ? "warn" : "online"); b.textContent = live.paused ? "paused" : "live"; }
    var now = $("[data-slot=now]");
    if (now) now.classList.toggle("is-idle", live.paused);
    updateStats();
  }
  function setStatus(s, status) {
    s.status = status;
    $$('[data-status-for="' + CSS.escape(s.id) + '"]').forEach(function (b) { b.className = "badge " + status; b.textContent = status; });
    updateStats();
  }
  function tick() {
    if (live.paused) return;
    var pool = sensors.filter(function (s) { return s.status === "online" && s.polling && s.enabled && s.temp != null; });
    if (!pool.length) return;
    var s = pool[Math.floor(Math.random() * pool.length)];
    var room = roomOf(s.room);
    var drift = (Math.random() - 0.5) * 0.6 + (room.set + 0.3 - s.temp) * 0.2;
    s.temp = +(s.temp + drift).toFixed(1);
    s.seen = new Date();
    settings.readingsToday++;
    var r = { t: s.seen, sensor: s.id, room: s.room, temp: s.temp };
    feed.unshift(r);
    feed.length = Math.min(feed.length, FEED_LIMIT);
    live.lastAt = Date.now();

    var body = $("[data-slot=feed]");
    if (body) {
      var row = feedRow(r); row.classList.add("new-row");
      body.prepend(row);
      while (body.rows.length > FEED_LIMIT) body.lastElementChild.remove();
      $("[data-slot=feed-updated]").textContent = "Updated " + clock(r.t);
      showLatest(r, true);
      renderRooms();
      updateStats();
    }
    $$('[data-temp-for="' + CSS.escape(s.id) + '"]').forEach(function (el) { el.textContent = temp(s.temp); });
  }
  setInterval(tick, 3500);
  // dock-04 finishes connecting after a while, so the in-place badge swap can be seen.
  setTimeout(function () { var d = sensorOf("dock-04"); if (d && d.status === "connecting") setStatus(d, "online"); }, 12000);

  /* ---------------- router ---------------- */
  var ROUTES = {
    dashboard: { title: "Dashboard", section: "monitor", dwg: "csm-001", tpl: "tpl-dashboard", nav: "dashboard", init: initDashboard },
    sensors: { title: "Sensors", section: "equipment", dwg: "csm-002", tpl: "tpl-sensors", nav: "sensors", init: initSensors },
    sensor: { title: "", section: "equipment", dwg: "csm-003", tpl: "tpl-sensor", nav: "sensor", init: initSensor },
    settings: { title: "Settings", section: "configuration", dwg: "csm-004", tpl: "tpl-settings", nav: "settings", init: function () {} },
    account: { title: "Account", section: "you", dwg: "csm-005", tpl: "tpl-account", nav: "account", init: function () {} },
    login: { title: "Sign in", bare: true, tpl: "tpl-login" }
  };
  function route() {
    var raw = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
    var parts = raw.split("/");
    return { raw: raw, name: parts[0] || "dashboard", arg: parts.slice(1).join("/") };
  }
  var firstRender = true;
  function render() {
    var r = route();
    var def = ROUTES[r.name];
    if (def && r.name === "sensor" && !sensorOf(r.arg)) def = null;
    if (def && r.name !== "sensor" && r.arg) def = null;
    closeWho(false); setMenu(false);
    $$("dialog[open]").forEach(function (d) { d.close(); });

    if (!def || def.bare) {
      root.classList.add("is-bare");
      var bare = $("#bare");
      bare.replaceChildren($(def ? "#" + def.tpl : "#tpl-404").content.cloneNode(true));
      var p = $("[data-slot=path]", bare); if (p) p.textContent = "#" + r.raw;
      document.title = (def ? def.title : "Not found") + " · Cold Storage Monitor";
      if (!firstRender) { var f = $("input, a.button", bare); if (f) f.focus(); }
      firstRender = false;
      syncTheme();
      return;
    }
    root.classList.remove("is-bare");
    $("#bare").replaceChildren();
    var title = r.name === "sensor" ? r.arg : def.title;
    document.title = title + " · Cold Storage Monitor";
    $("#strip-dwg").textContent = def.dwg;
    $("#strip-section").textContent = def.section;
    $("#strip-title").textContent = title;
    $("#where-section").textContent = def.section;
    $("#where-title").textContent = title;
    $("#kicker").textContent = def.section;
    $$(".nav a").forEach(function (a) {
      var on = a.getAttribute("href") === "#" + r.raw || a.getAttribute("data-route") === def.nav;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    var view = $("#view");
    view.replaceChildren($("#" + def.tpl).content.cloneNode(true));
    def.init(view, r.arg);
    syncTheme();
    syncLiveChrome();
    if (!firstRender) {
      var h1 = $("h1", view);
      if (h1) { h1.setAttribute("tabindex", "-1"); h1.focus({ preventScroll: true }); }
      window.scrollTo(0, 0);
    }
    firstRender = false;
  }
  window.addEventListener("hashchange", render);

  function renderNav() {
    $$(".nav a.sensor-link").forEach(function (a) { a.remove(); });
    var label = $("#nav-rooms");
    var after = label;
    sensors.forEach(function (s) {
      var a = h("a", { href: "#sensor/" + s.id, class: "sensor-link" }, h("span", { class: "name", text: s.id }));
      after.after(a); after = a;
    });
    label.classList.toggle("hidden", sensors.length === 0);
  }

  /* ---------------- dashboard ---------------- */
  function stat(value, label, mods) {
    var v = h("div", { class: "value" + (mods || "") });
    append(v, value);
    return h("div", { class: "stat" }, v, h("div", { class: "label", text: label }));
  }
  function updateStats() {
    var box = $("[data-slot=stats]");
    if (!box) return;
    var total = sensors.length;
    var online = sensors.filter(function (s) { return s.status === "online"; }).length;
    var alarms = sensors.filter(function (s) { return s.temp != null && s.temp > s.high; }).length;
    var withTemp = sensors.filter(function (s) { return s.temp != null; });
    var warm = withTemp.reduce(function (a, s) { return !a || s.temp - s.high > a.temp - a.high ? s : a; }, null);
    box.replaceChildren(
      stat(total ? online + " / " + total : "—", "Sensors online"),
      stat(warm ? [warm.temp.toFixed(1), h("span", { class: "unit", text: "°C" })] : "—", warm ? "Closest to alarm · " + warm.id : "Closest to alarm"),
      stat(String(alarms), "Alarms open", alarms ? " is-bad" : ""),
      stat(fmtInt(settings.readingsToday), "Readings today"),
      stat(h("span", { class: "badge " + (live.paused ? "warn" : "ok"), text: live.paused ? "paused" : "running" }), "Upload")
    );
  }
  function feedRow(r) {
    var s = sensorOf(r.sensor) || { high: 0 };
    var st = stateOf(s, r.temp);
    return h("tr", {},
      h("td", { class: "mono nowrap", text: clock(r.t) }),
      h("td", {}, h("a", { href: "#sensor/" + r.sensor }, h("strong", { text: r.sensor }))),
      h("td", { class: "mono", text: r.room }),
      h("td", { class: "mono right nowrap", text: temp(r.temp) }),
      h("td", {}, h("span", { class: "badge " + st.cls, text: st.text })));
  }
  function showLatest(r, isNew) {
    var card = $("[data-slot=now]");
    if (!card || !r) return;
    var s = sensorOf(r.sensor) || { high: 0 };
    var room = roomOf(r.room);
    var st = stateOf(s, r.temp);
    $("[data-slot=now-name]").textContent = r.sensor;
    var v = $("[data-slot=now-value]");
    v.textContent = temp(r.temp);
    v.classList.toggle("is-bad", st.cls === "bad");
    $("[data-slot=now-clock]").textContent = clock(r.t);
    $("[data-slot=now-meta]").replaceChildren(
      "room ", h("em", { text: room.id + " · " + room.name }),
      " · setpoint ", h("em", { text: temp(room.set) }),
      " · alarm above ", h("em", { text: temp(s.high) }),
      " · state ", h("em", { text: st.text }));
    var body = $("[data-slot=now-body]");
    if (isNew) { body.classList.remove("is-new"); void body.offsetWidth; body.classList.add("is-new"); }
    card.classList.remove("is-idle");
  }
  function meter(label, val, max, unit) {
    var pct = max ? (val / max) * 100 : 0;
    return h("div", { class: "meter" },
      h("div", { class: "meter-top" }, h("span", { text: label }),
        h("span", { class: "mono" }, h("strong", { text: fmtInt(val) }), " / " + fmtInt(max) + (unit ? " " + unit : ""))),
      h("progress", { class: "bar" + (pct > 85 ? " high" : ""), max: "100", value: pct.toFixed(1), "aria-label": label + " " + Math.round(pct) + "% used" }));
  }
  function renderRooms() {
    var box = $("[data-slot=rooms]");
    if (!box) return;
    box.replaceChildren.apply(box, ROOMS.map(function (room) {
      var list = sensors.filter(function (s) { return s.room === room.id; });
      var temps = list.filter(function (s) { return s.temp != null && s.status === "online"; });
      var main = temps[0];
      var st = main ? stateOf(main, main.temp) : { cls: "plain", text: "no data" };
      return h("div", { class: "item" },
        h("div", { class: "item-head" },
          main ? h("a", { class: "item-name", href: "#sensor/" + main.id, text: room.id }) : h("span", { class: "item-name", text: room.id }),
          h("span", { class: "badge " + st.cls, text: st.text })),
        h("p", { class: "item-addr", text: room.name + " · setpoint " + temp(room.set) }),
        h("div", { class: "meters" }, meter("Pallets", room.pallets, room.cap), meter("Compressor duty", room.duty, 100, "%")),
        h("dl", { class: "kv small" },
          h("dt", { text: "Now" }), h("dd", { text: main ? temp(main.temp) : "—" }),
          h("dt", { text: "Sensors" }), h("dd", { text: list.length ? list.map(function (s) { return s.id; }).join(", ") : "—" }),
          h("dt", { text: "Door" }), h("dd", { class: room.door === "closed" ? "" : "bad-text", text: room.door })));
    }));
  }
  function initDashboard(view) {
    updateStats();
    var body = $("[data-slot=feed]", view);
    if (feed.length) feed.forEach(function (r) { body.append(feedRow(r)); });
    else body.append(h("tr", {}, h("td", { colspan: "5", class: "empty", text: "No readings yet. Readings appear here as sensors report." })));
    $("[data-slot=feed-count]", view).textContent = "Last " + FEED_LIMIT + " readings";
    $("[data-slot=feed-updated]", view).textContent = "Updated " + (feed[0] ? clock(feed[0].t) : "—");
    var btn = $('[data-action="toggle-live"]', view);
    btn.setAttribute("aria-pressed", String(live.paused));
    btn.textContent = live.paused ? "Resume" : "Pause";
    showLatest(feed[0], false);
    renderRooms();
  }

  /* ---------------- sensors ---------------- */
  function editFill(s) {
    return JSON.stringify({ original: s.id, name: s.id, room: s.room, address: s.address, interval: s.interval, high: s.high.toFixed(1), enabled: s.enabled });
  }
  function renderSensorRows() {
    var body = $("tbody[data-slot=rows]");
    if (!body) return;
    var f = $("form.filters");
    var q = f.elements.q.value.trim().toLowerCase(), room = f.elements.room.value, state = f.elements.state.value;
    var list = sensors.filter(function (s) {
      return (!q || s.id.indexOf(q) >= 0 || s.address.indexOf(q) >= 0) && (!room || s.room === room) && (!state || s.status === state);
    });
    var rows = list.map(function (s) {
      var r = roomOf(s.room);
      return h("tr", { class: s.status === "offline" ? "is-failed" : null },
        h("td", { class: "check" }, h("input", { type: "checkbox", name: "sel", value: s.id, "aria-label": "Select " + s.id })),
        h("td", { class: "name-cell" }, h("a", { href: "#sensor/" + s.id }, h("strong", { text: s.id }))),
        h("td", { class: "nowrap" }, h("span", { class: "mono", text: s.room }), h("span", { class: "muted", text: " · " + r.name })),
        h("td", { class: "mono", text: s.address }),
        h("td", { class: "mono right nowrap", "data-temp-for": s.id, text: s.status === "offline" ? "—" : temp(s.temp) }),
        h("td", {}, h("span", { class: "badge " + s.status, "data-status-for": s.id, text: s.status })),
        h("td", { class: "actions" },
          h("button", { type: "button", class: "small", "data-action": "test-sensor", "data-id": s.id }, "Test ", h("span", { class: "spinner", hidden: true })),
          h("button", { type: "button", class: "small", "data-open": "sensor-dialog", "data-title": "Edit " + s.id, "data-fill": editFill(s) }, "Edit"),
          h("button", { type: "button", class: "small ghost-danger", "data-action": "remove-sensor", "data-id": s.id, "data-confirm": "Remove " + s.id + "? Its history is kept." }, "Remove")));
    });
    if (!rows.length) {
      var msg = sensors.length
        ? h("td", { colspan: "7", class: "empty" }, "No sensors match these filters. ", h("button", { type: "button", class: "small", "data-action": "clear-filters" }, "Clear filters"))
        : h("td", { colspan: "7", class: "empty" }, "No sensors yet. Add one with ", h("button", { type: "button", class: "small primary", "data-open": "sensor-dialog", "data-reset": true, "data-title": "Add sensor", "data-fill": addFill() }, "Add sensor"), " above.");
      rows = [h("tr", {}, msg)];
    }
    body.replaceChildren.apply(body, rows);
    $("[data-slot=count]").textContent = plural(sensors.length, "sensor", "sensors") + " · " + sensors.filter(function (s) { return s.status === "online"; }).length + " online";
    $("[data-slot=foot-count]").textContent = list.length === sensors.length ? plural(list.length, "row", "rows") : list.length + " of " + plural(sensors.length, "row", "rows");
    syncToggleAll("sel");
  }
  actions["clear-filters"] = function () { $("form.filters").reset(); };
  function addFill() { return JSON.stringify({ original: "", name: "", room: "FR-01", address: "", interval: 30, high: "-15.0", enabled: true }); }
  document.addEventListener("selectionchange:sel", function (e) {
    var n = e.detail;
    var btn = $("[data-slot=remove-selected]");
    if (!btn) return;
    btn.disabled = n === 0;
    var ids = $$('input[name="sel"]:checked').map(function (b) { return b.value; });
    btn.setAttribute("data-confirm", n === 1 ? "Remove " + ids[0] + "? Its history is kept." : "Remove " + n + " sensors (" + ids.join(", ") + ")? Their history is kept.");
    $("[data-slot=foot-sel]").textContent = n + " selected";
  });
  function initSensors(view) {
    $("[data-slot=add]", view).setAttribute("data-fill", addFill());
    renderSensorRows();
  }

  /* ---------------- one sensor ---------------- */
  function initSensor(view, id) {
    var s = sensorOf(id);
    var room = roomOf(s.room);
    var shown = s.polling ? s.status : "warn";
    $("[data-slot=name]", view).textContent = s.id;
    var badge = $("[data-slot=badge]", view);
    badge.className = "badge " + shown;
    badge.textContent = s.polling ? s.status : "paused";
    if (s.polling) badge.setAttribute("data-status-for", s.id);
    $("[data-slot=address]", view).textContent = s.address;
    ["test", "test2", "sync"].forEach(function (k) { $("[data-slot=" + k + "]", view).setAttribute("data-id", s.id); });
    var sync = $("[data-slot=sync]", view);
    sync.textContent = s.polling ? "Pause polling" : "Resume polling";
    if (s.polling) sync.setAttribute("data-confirm", "Pause polling " + s.id + "? The sensor keeps logging, but the dashboard stops updating for " + room.id + ".");
    var edit = $("[data-slot=edit]", view);
    edit.setAttribute("data-title", "Edit " + s.id);
    edit.setAttribute("data-fill", editFill(s));

    var banner = $("[data-slot=banner]", view);
    if (s.status === "offline") banner.replaceChildren(h("div", { class: "banner bad", role: "alert", text: s.id + " has not answered since " + clock(s.seen) + ". " + room.id + " readings come from its other sensors until it is back." }));
    else if (s.status === "connecting") banner.replaceChildren(h("div", { class: "banner warn", text: s.id + " is connecting. Readings resume once it answers." }));
    else if (!s.polling) banner.replaceChildren(h("div", { class: "banner warn", text: "Polling is paused. The sensor still logs readings; they are sent when polling resumes." }));

    var facts = [
      ["Sensor ID", s.id], ["Room", room.id + " · " + room.name], ["Address", s.address],
      ["Model", s.model], ["Serial", s.serial], ["Firmware", s.firmware], ["Installed", s.installed],
      ["Poll interval", s.interval + " s"], ["Now", temp(s.status === "offline" ? null : s.temp)],
      ["Alarm above", temp(s.high)], ["Offset", (s.offset > 0 ? "+" : "") + s.offset.toFixed(1) + " °C"],
      ["Last seen", s.seen ? stamp(s.seen) : null], ["Stored readings", fmtInt(s.rows)]
    ];
    $("[data-slot=facts]", view).replaceChildren.apply($("[data-slot=facts]", view), facts.reduce(function (acc, kv) {
      var dd = h("dd", { text: kv[1] == null || kv[1] === "" ? "—" : kv[1] });
      if (kv[0] === "Now") dd.setAttribute("data-temp-for", s.id);
      if (kv[0] === "Stored readings") dd.setAttribute("data-slot", "rows-count");
      return acc.concat([h("dt", { text: kv[0] }), dd]);
    }, []));
    var margin = s.temp == null ? 0 : Math.max(0, Math.min(100, ((s.temp - room.set + 6) / ((s.high - room.set) + 6)) * 100));
    $("[data-slot=meters]", view).replaceChildren(
      meter("Room pallets", room.pallets, room.cap),
      meter("Compressor duty", room.duty, 100, "%"),
      h("div", { class: "meter" },
        h("div", { class: "meter-top" }, h("span", { text: "Toward alarm" }), h("span", { class: "mono" }, h("strong", { text: temp(s.status === "offline" ? null : s.temp) }), " / " + temp(s.high))),
        h("progress", { class: "bar" + (margin > 85 ? " high" : ""), max: "100", value: margin.toFixed(1), "aria-label": "Temperature " + Math.round(margin) + "% of the way to the alarm" })));

    var cal = $('form[data-action="save-calibration"]', view);
    cal.setAttribute("data-id", s.id);
    fillForm(cal, { offset: s.offset.toFixed(1), high: s.high.toFixed(1), delay: s.delay });

    $("[data-slot=danger-text]", view).textContent = "Deletes every stored reading for " + s.id + ". Alarms and the audit log are kept. Refused while an alarm is open in " + room.id + ".";
    var dform = $("[data-slot=danger-form]", view);
    dform.setAttribute("data-id", s.id);
    dform.setAttribute("data-confirm", "Clear all readings on " + s.id + "? This cannot be undone.");
    var input = $("[data-slot=danger-input]", view);
    input.setAttribute("placeholder", "type " + s.id);
    input.setAttribute("data-expected", s.id);
    input.setAttribute("aria-label", "Type " + s.id + " to confirm clearing its readings");
  }

  /* ---------------- boot ---------------- */
  function boot() {
    if (!location.hash) history.replaceState(null, "", "#dashboard");
    renderNav();
    render();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
