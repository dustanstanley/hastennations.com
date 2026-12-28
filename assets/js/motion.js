/* Developing photos, the landing stamp, and scroll movement for browsers that
   cannot run it from CSS alone. Does nothing when a visitor prefers less motion. */
(function () {
  'use strict';

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;

  var html = document.documentElement;
  var builtIn = Boolean(window.CSS && CSS.supports && CSS.supports('animation-timeline: view()'));

  /* Lay a high-contrast ink print over each [data-develop] photo. It fades away
     as the photo scrolls in, so the color seems to develop. ------------------ */
  function layInk() {
    document.querySelectorAll('[data-develop]:not([data-inked])').forEach(function (frame) {
      var photo = frame.querySelector('img');
      if (!photo) return;
      frame.setAttribute('data-inked', '');
      var ink = document.createElement('div');
      var copy = photo.cloneNode();
      ink.className = 'develop__ink';
      ink.setAttribute('aria-hidden', 'true');
      copy.removeAttribute('id');
      copy.alt = '';
      ink.appendChild(copy);
      frame.appendChild(ink);
      if (!builtIn) developer.observe(frame);
    });
  }

  var developer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      developer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -30% 0px' });

  /* The stamp waits out of sight, then lands ---------------------------------- */
  var presser = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.remove('is-waiting');
      entry.target.classList.add('is-landing');
      presser.unobserve(entry.target);
    });
  }, { threshold: 0.6 });

  function readyStamps() {
    document.querySelectorAll('.stamp:not([data-ready])').forEach(function (stamp) {
      stamp.setAttribute('data-ready', '');
      stamp.classList.add('is-waiting');
      presser.observe(stamp);
    });
  }

  /* The opening: the ridge between the two photos follows the mouse ------------- */
  (function () {
    var stage = document.querySelector('.opening__stage');
    if (!stage || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var style = getComputedStyle(html);
    var read = function (name) { return parseFloat(style.getPropertyValue(name)) || 0; };
    var rest = read('--ridge-rest');
    var top = read('--ridge-top');
    var bottom = read('--ridge-bottom');
    var goal = rest;
    var now = rest;
    var last = 0;
    var moving = false;

    function step(time) {
      var gap = last ? Math.min(64, time - last) : 16;
      last = time;
      now += (goal - now) * (1 - Math.exp(-gap / 140));
      if (Math.abs(goal - now) < 0.05) { now = goal; moving = false; last = 0; }
      stage.style.setProperty('--reach', now.toFixed(2) + '%');
      if (moving) requestAnimationFrame(step);
    }
    function aim(value) {
      goal = value;
      if (!moving) { moving = true; requestAnimationFrame(step); }
    }
    /* Listens on the whole page, because the menu bar covers the top of the photo */
    document.addEventListener('pointermove', function (event) {
      if (event.pointerType !== 'mouse') return;
      var box = stage.getBoundingClientRect();
      if (box.bottom <= 0) return;
      aim(top + (bottom - top) * clamp((event.clientY - box.top) / box.height));
    });
    html.addEventListener('pointerleave', function () { aim(rest); });
  }());

  /* Browsers without scroll-driven animation: track progress by hand ------------ */
  var tracked = [];
  var queued = false;

  function clamp(n) { return Math.min(1, Math.max(0, n)); }

  function progress(el) {
    var view = window.innerHeight;
    if (el.getAttribute('data-progress') === 'page') return window.scrollY / Math.max(1, html.scrollHeight - view);
    var box = el.getBoundingClientRect();
    return -box.top / Math.max(1, box.height - view);
  }
  function update() {
    queued = false;
    var values = tracked.map(function (el) { return clamp(progress(el)); });
    tracked.forEach(function (el, i) { el.style.setProperty('--p', values[i].toFixed(4)); });
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(update); } }

  function scan() {
    layInk();
    readyStamps();
    if (builtIn) return;
    tracked = Array.prototype.slice.call(document.querySelectorAll('[data-progress]'));
    queue();
  }

  if (!builtIn) {
    html.classList.add('scroll-on');
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
  }
  document.addEventListener('csi:load', scan);
  scan();
}());
