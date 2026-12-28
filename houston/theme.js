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
    button.innerHTML = 'Dark <span class="track" aria-hidden="true"><span class="knob"></span></span>';
    button.addEventListener("click", function () {
      chosen = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      try { localStorage.setItem(key, chosen); } catch (e) {}
      show();
    });
    document.querySelector(".name").appendChild(button);
    show();
  });
})();
