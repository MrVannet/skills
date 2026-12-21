/* Pre-paint theme: runs blocking in <head> so the first frame already has the right theme. */
(function () {
  try {
    var t = localStorage.getItem("theme");
    if (t === "light" || t === "dark") document.documentElement.setAttribute("data-theme", t);
  } catch (e) { /* storage blocked: follow the OS */ }
})();
