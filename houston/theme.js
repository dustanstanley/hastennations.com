/* Dark mode for the Houston pages. Follows the visitor's device until they use
   the switch, then remembers their choice on that device only. */
(function () {
  var root = document.documentElement, key = "houston-theme";
  var device = window.matchMedia("(prefers-color-scheme: dark)");
  var chosen = null, button;

  try { chosen = localStorage.getItem(key); } catch (e) {}
  if (chosen !== "dark" && chosen !== "light") chosen = null;

  function show() {
    var dark = chosen ? chosen === "dark" : device.matches;
    root.setAttribute("data-theme", dark ? "dark" : "light");
    if (button) button.setAttribute("aria-checked", String(dark));
  }
  show();
  if (device.addEventListener) device.addEventListener("change", show);

  document.addEventListener("DOMContentLoaded", function () {
    button = document.createElement("button");
    button.type = "button";
    button.className = "switch";
    button.setAttribute("role", "switch");
    button.setAttribute("aria-label", "Dark mode");
    button.innerHTML =
      '<span class="track" aria-hidden="true"><span class="knob"></span>' +
      '<svg class="sun" viewBox="0 0 16 16"><circle cx="8" cy="8" r="3.2" fill="currentColor"/>' +
      '<path d="M8 .8v2M8 13.2v2M.8 8h2M13.2 8h2M2.9 2.9l1.4 1.4M11.7 11.7l1.4 1.4M2.9 13.1l1.4-1.4M11.7 4.3l1.4-1.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>' +
      '<svg class="moon" viewBox="0 0 16 16"><path d="M13.8 10.2A6.3 6.3 0 0 1 5.8 2.2a6.3 6.3 0 1 0 8 8z" fill="currentColor"/></svg></span>';
    button.addEventListener("click", function () {
      chosen = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      try { localStorage.setItem(key, chosen); } catch (e) {}
      show();
    });
    document.querySelector(".name").appendChild(button);
    show();
  });
})();
